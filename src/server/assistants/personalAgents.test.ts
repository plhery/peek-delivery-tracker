import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from '../../../app/.well-known/poppy.json/route';
import { config } from '../../../proxy';
import { metricsText } from '../metrics';
import { authorizationServerMetadata, protectedResourceMetadata } from './oauth';
import { assistantSettings } from './settings';

const read = (headers: Record<string, string> = {}, host = 'peek.example') =>
  GET(new NextRequest(`https://${host}/.well-known/poppy.json`, { headers: { host, ...headers } }));

beforeEach(() => {
  vi.stubEnv('CANONICAL_ORIGIN', 'https://peek.example');
  vi.stubEnv('LEGACY_HOSTS', 'old.example');
  vi.stubEnv('ASSISTANTS', '');
  vi.stubEnv('SITE_NAME', 'Peek');
  vi.stubEnv('TURNSTILE_SITE_KEY', 'test-site-key');
  vi.stubEnv('TURNSTILE_SECRET_KEY', 'test-server-secret');
  vi.stubEnv('TURNSTILE_HOSTNAMES', 'peek.example');
});
afterEach(() => { vi.unstubAllEnvs(); });

describe('the document personal agents read', () => {
  it('leads them to the MCP server and its sign-in, and asks them not to browse', async () => {
    const response = read();
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toMatch(/^application\/json/);
    expect(response.headers.get('cache-control')).toBe('public, max-age=3600');
    const document = await response.json();
    expect(document).toEqual({
      protocol_version: '1.0',
      organization: { name: 'Peek', domain: 'peek.example', logo_uri: 'https://peek.example/icons/icon-512.png' },
      auth: {
        scopes: { 'parcels:read': expect.any(String), 'parcels:write': expect.any(String), 'parcels:edit': expect.any(String) },
        scope_hints: {
          'parcels:read': { changes: 'none', personal_data: true },
          'parcels:write': { changes: 'reversible', personal_data: true },
          'parcels:edit': { changes: 'irreversible', personal_data: true },
        },
      },
      apis: [{ type: 'mcp', url: 'https://peek.example/mcp', description: expect.stringContaining('their own Peek account') }],
      web: { disabled: true },
    });
    // What the protocol has an agent check before it uses the document.
    const settings = assistantSettings()!;
    const site = `https://${document.organization.domain}`;
    expect(protectedResourceMetadata(settings, settings.issuer)).toMatchObject({ resource: site, authorization_servers: [settings.issuer] });
    const server = authorizationServerMetadata(settings);
    expect(server.protected_resources).toEqual(expect.arrayContaining([site, document.apis[0].url]));
    // And what it needs to sign its person in.
    expect(server).toMatchObject({
      authorization_endpoint: `${site}/oauth/authorize`, token_endpoint: `${site}/oauth/token`, revocation_endpoint: `${site}/oauth/revoke`,
      grant_types_supported: ['authorization_code', 'refresh_token'], scopes_supported: Object.keys(document.auth.scopes),
      token_endpoint_auth_methods_supported: expect.arrayContaining(['private_key_jwt']),
      token_endpoint_auth_signing_alg_values_supported: expect.arrayContaining(['ES256', 'PS384']),
    });
  });

  it('leaves browsing open where lookups check no browser', async () => {
    for (const name of ['TURNSTILE_SITE_KEY', 'TURNSTILE_SECRET_KEY', 'TURNSTILE_HOSTNAMES']) vi.stubEnv(name, '');
    expect(await read().json()).not.toHaveProperty('web');
  });

  it('sends a host the site had before to the canonical one, which the document names', () => {
    const response = read({}, 'old.example');
    expect(response.status).toBe(308);
    expect(response.headers.get('location')).toBe('https://peek.example/.well-known/poppy.json');
  });

  it('does not exist where no assistant connects, or without HTTPS', () => {
    vi.stubEnv('ASSISTANTS', 'off');
    expect(read().status).toBe(404);
    vi.stubEnv('ASSISTANTS', '');
    vi.stubEnv('CANONICAL_ORIGIN', 'http://localhost:3000');
    expect(read().status).toBe(404);
    expect(read().headers.get('cache-control')).toBe('no-store');
  });

  it('counts its readers, Muse apart', async () => {
    const counts = async () => {
      await metricsText();
      const text = await metricsText();
      return ['muse', 'other'].map((agent) =>
        Number(new RegExp(`^personal_agent_document_total\\{agent="${agent}"\\} (\\d+)`, 'm').exec(text)?.[1] ?? 0));
    };
    const before = await counts();
    read({ 'User-Agent': 'Muse-PersonalAgent/0.3' });
    read({ 'User-Agent': 'curl/8.7.1' });
    read();
    expect((await counts()).map((value, index) => value - before[index]!)).toEqual([1, 2]);
  });

  it('is left alone by the page proxy', () => {
    const pages = new RegExp(`^${config.matcher[0].source}$`);
    expect(pages.test('/.well-known/poppy.json')).toBe(false);
    expect(pages.test('/.well-known/poppy')).toBe(true);
  });
});
