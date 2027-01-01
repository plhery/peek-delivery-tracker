import { CLIENT_CAPABILITIES_META_KEY, LATEST_PROTOCOL_VERSION, PROTOCOL_VERSION_META_KEY } from '@modelcontextprotocol/server';
import { NextRequest } from 'next/server';
import { neverTellsArrival } from 'universal-parcel-scraper/app';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { stubPeekEnv } from '../test/peekEnv';
import { GET as authorizationServer } from '../../app/.well-known/oauth-authorization-server/route';
import { GET as mcpResource } from '../../app/.well-known/oauth-protected-resource/mcp/route';
import { GET as protectedResource } from '../../app/.well-known/oauth-protected-resource/route';
import { DELETE as deleteAccount } from '../../app/api/account/route';
import { DELETE as disconnect } from '../../app/api/account/assistants/[id]/route';
import { POST as consent } from '../../app/api/account/assistants/consent/route';
import { GET as readAssistants, PATCH as setAssistantsNotify, POST as createToken } from '../../app/api/account/assistants/route';
import * as tokenApi from '../../app/api/parcels/route';
import { GET as tokenParcels } from '../../app/api/parcels/route';
import { POST as orderNumber } from '../../app/api/orders/[orderId]/number/route';
import { GET as listOrders, POST as keepOrder } from '../../app/api/orders/route';
import { DELETE as mcpDelete, GET as mcpGet, POST as mcpPost } from '../../app/mcp/route';
import { GET as homeAssistant } from '../../app/oauth/clients/home-assistant.json/route';
import { POST as register } from '../../app/oauth/register/route';
import { POST as revoke } from '../../app/oauth/revoke/route';
import { POST as token } from '../../app/oauth/token/route';
import { CARRIER_CAPABILITIES } from '../generated/apiContract';
import { guideHref } from '../guides/guideLookup';
import { AMAZON_ACCOUNT_MESSAGE } from '../lib/amazon';
import { localCarrierNames } from '../lib/carriers';
import { amazonAccountMessage } from './amazonGuide';
import { forgetAccountRequests } from './assistants/mcp';
import { newClientId, newSecret, pkceChallenge, secretDigest, type Scope } from './assistants/settings';
import { serverName } from './assistants/tools';
import { SupabaseAuthenticator } from './auth';
import { HttpError } from './api';
import { downloadedFile } from './assistants/noteFile';
import { recordAssistantToolCall, recordEmailDoubtfulParcel, recordParcelOrder, recordParcelShare } from './metrics';
import * as observability from './observability';
import { addParcelsFromText, trackingNumbersInText } from './parcelsFromText';
import * as shopLinks from './shopLinks';
import { SupabaseError, SupabaseServiceClient, type AssistantGrant, type AssistantTokenOwner } from './supabase';

vi.mock('./metrics', async (importOriginal) => ({
  ...await importOriginal<typeof import('./metrics')>(),
  recordAssistantToolCall: vi.fn(),
  recordEmailDoubtfulParcel: vi.fn(),
  recordParcelOrder: vi.fn(),
  recordParcelShare: vi.fn(),
}));
// The file an assistant gives, as Peek would download it: the download itself is tested in noteFile.test.ts.
vi.mock('./assistants/noteFile', () => ({ downloadedFile: vi.fn() }));
vi.mock('./parcelsFromText', async (importOriginal) => ({
  ...await importOriginal<typeof import('./parcelsFromText')>(),
  addParcelsFromText: vi.fn(),
}));
// What Peek AI says of every parcel, null for nothing: its own rules are tested in peekAi.test.ts.
const peekAiSays = vi.hoisted(() => ({ value: null as Record<string, unknown> | null }));
vi.mock('./peekAi', async (importOriginal) => {
  const original = await importOriginal<typeof import('./peekAi')>();
  const { DateTime } = await import('luxon');
  return {
    ...original,
    peekAiCall: () => peekAiSays.value
      && { ai: peekAiSays.value as unknown as import('./peekAi').PeekAi, local: DateTime.now(), carrier: 'ups', features: null, version: 'test' },
  };
});

// Synthetic identifiers, addresses and numbers only: UPS's published sample number and made-up ids.
const userId = '5b000000-0000-4000-a000-0000000000a1';
const otherUser = '5b000000-0000-4000-a000-0000000000b2';
const UPS = '1Z999AA10123456784';
const RECEIVER = 'Synthetic Receiver Name';
const POSTCODE = 'PC-SYNTHETIC-9';
const MODERN = '2026-07-28';
/** Times relative to now, so no parcel looks stalled however late the tests run. */
const ago = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();
const ADDED = ago(72);
const ACCEPTED = ago(48);
const LATEST = ago(1);
const none = { params: Promise.resolve({}) };
const service = SupabaseServiceClient.prototype;

/** The access tokens the mocked database knows, by digest. Each has its own grant, so the per-grant limit starts afresh. */
const owners = new Map<string, AssistantTokenOwner>();
let grants = 0;

function connect(scopes: Scope[], user = userId, kind: 'access' | 'personal' = 'access'): string {
  grants += 1;
  const secret = newSecret(kind);
  owners.set(secretDigest(secret), {
    userId: user,
    grantId: `6c000000-0000-4000-a000-${String(grants).padStart(12, '0')}`,
    scopes,
    kind,
    clientId: kind === 'access' ? newClientId() : null,
    expiresAt: kind === 'access' ? Math.floor(Date.now() / 1_000) + 3_600 : null,
    assistant: kind === 'access' ? 'claude' : 'personal',
  });
  return secret;
}

beforeEach(() => {
  forgetAccountRequests();
  stubPeekEnv();
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'test-public');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
  vi.stubEnv('CANONICAL_ORIGIN', 'https://peek.example');
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(SupabaseAuthenticator.prototype, 'validate').mockResolvedValue({
    id: userId, email: 'alex@example.com', authenticatedAt: new Date(), sessionId: '7d000000-0000-4000-a000-000000000001',
  });
  vi.spyOn(service, 'assistantToken').mockImplementation(async (digest) => owners.get(digest) ?? null);
  vi.spyOn(service, 'parcelsAddedByAssistant').mockResolvedValue(0);
  vi.spyOn(service, 'assistantAddedNotify').mockResolvedValue(true);
  // The account's days are this machine's, as `dayFromToday` counts them.
  vi.spyOn(service, 'accountReader').mockResolvedValue({ timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, showPeekAi: true });
  // A refusal looks among the account's parcels for the words it was given, and a number followed already in the archive.
  vi.spyOn(service, 'listAccountPackages').mockResolvedValue([]);
  vi.spyOn(service, 'archivedAccountPackages').mockResolvedValue(new Set());
  vi.spyOn(service, 'clearToVerify').mockResolvedValue(false);
  vi.spyOn(service, 'deletedParcelFacts').mockResolvedValue({ stage: null, addedBy: null, addedByAssistant: null });
  vi.spyOn(service, 'accountPackageShared').mockResolvedValue(false);
  vi.spyOn(service, 'refreshChecks').mockResolvedValue(new Map());
  // list_parcels lists the account's orders and shop waits too: none unless a test keeps some with orders().
  const request = service.request;
  vi.spyOn(service, 'request').mockImplementation(async function (this: SupabaseServiceClient, path, init) {
    return /^\/rest\/v1\/(?:parcel_orders|shop_waits)\?/.test(String(path)) ? [] : request.call(this, path, init);
  });
  peekAiSays.value = null;
  vi.mocked(addParcelsFromText).mockReset();
  vi.mocked(recordAssistantToolCall).mockClear();
  vi.mocked(recordParcelOrder).mockClear();
  vi.mocked(recordParcelShare).mockClear();
  vi.mocked(downloadedFile).mockReset();
  owners.clear();
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

// The MCP endpoint, as a 2025-era client (stateless, no envelope) or a 2026-07-28 one (per-request envelope) calls it.

let ids = 0;

function mcpRequest(secret: string | null, method: string, params: Record<string, unknown> = {}, era: 'legacy' | 'modern' = 'legacy', extra: Record<string, string> = {}) {
  const headers: Record<string, string> = { accept: 'application/json, text/event-stream', 'content-type': 'application/json', ...extra };
  if (secret) headers.authorization = `Bearer ${secret}`;
  if (era === 'modern') {
    headers['mcp-protocol-version'] = MODERN;
    headers['mcp-method'] = method;
    if (typeof params.name === 'string') headers['mcp-name'] = params.name;
    params = { ...params, _meta: { [PROTOCOL_VERSION_META_KEY]: MODERN, [CLIENT_CAPABILITIES_META_KEY]: {} } };
  } else if (method !== 'initialize') {
    headers['mcp-protocol-version'] = LATEST_PROTOCOL_VERSION;
  }
  ids += 1;
  return new NextRequest('https://peek.example/mcp', { method: 'POST', headers, body: JSON.stringify({ jsonrpc: '2.0', id: ids, method, params }) });
}

function mcp(...values: Parameters<typeof mcpRequest>): Promise<Response> {
  return mcpPost(mcpRequest(...values), none);
}

interface RpcAnswer {
  result?: {
    tools?: Array<{ name: string }>;
    structuredContent?: Record<string, unknown>;
    content?: Array<{ type: string; text: string }>;
    isError?: boolean;
    [key: string]: unknown;
  };
  error?: { code: number; message: string };
}

/** The JSON-RPC answer, whether it came as JSON or as one event of a stream. */
async function rpc(response: Response): Promise<RpcAnswer> {
  const text = await response.text();
  if (!(response.headers.get('content-type') ?? '').startsWith('text/event-stream')) return JSON.parse(text);
  const messages = text.split('\n').filter((line) => line.startsWith('data:')).map((line) => line.slice(5).trim()).filter(Boolean).map((data) => JSON.parse(data));
  return messages.find((message) => 'result' in message || 'error' in message);
}

async function call(secret: string, name: string, args: Record<string, unknown> = {}, era: 'legacy' | 'modern' = 'legacy') {
  const response = await mcp(secret, 'tools/call', { name, arguments: args }, era);
  expect(response.status).toBe(200);
  return rpc(response);
}

/** A stored parcel row, as the database gives it to the server, with a receiver and a postcode that must not reach an assistant. */
function stored(index: number, stage: string, options: {
  archived?: boolean; trackingNumber?: string; label?: string; carrier?: string; sender?: string; expected?: string; latest?: string; shop?: string;
} = {}) {
  const id = `7d000000-0000-4000-a000-${String(index).padStart(12, '0')}`;
  return {
    id,
    tracking_number: options.trackingNumber ?? `SYNTHETIC${index}`,
    label: options.label ?? `Synthetic parcel ${index}`,
    carrier: options.carrier ?? 'ups',
    created_at: ADDED,
    sync_status: 'ok',
    archived_at: options.archived ? ago(2) : null,
    expected_delivery: options.expected ?? null,
    dpd_postcode: POSTCODE,
    ...(options.shop ? { shop_name: options.shop } : {}),
    carrier_data: { receiver_name: RECEIVER, sender_name: options.sender ?? 'Example Shop' },
    tracking_events: [
      { id: `${id}-0`, package_id: id, stage: 'accepted', description: 'Parcel received', location: 'Example Depot', occurred_at: ACCEPTED, provider_event_id: `carrier:${index}:0` },
      { id: `${id}-1`, package_id: id, stage, description: 'Latest scan', location: 'Example Hub', occurred_at: options.latest ?? LATEST, provider_event_id: `carrier:${index}:1` },
    ],
  };
}

/** A day from today on this machine's clock, as the `today` and `week` lists read it for the account. */
function dayFromToday(days: number): string {
  const date = new Date(Date.now() + days * 86_400_000);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** The account's orders without a number, in a database that keeps each new one and each change; another account has none. */
function orders(...kept: Array<{ id: string; label: string; note: string | null; created_at: string } & Record<string, unknown>>) {
  return vi.spyOn(service, 'request').mockImplementation(async (path, init) => {
    if (String(path).startsWith('/rest/v1/parcel_orders?')) {
      const params = new URLSearchParams(String(path).split('?')[1]);
      if (params.get('user_id') !== `eq.${userId}`) return [];
      const method = (init as { method?: string } | undefined)?.method;
      if (method !== 'PATCH' && method !== 'DELETE') {
        return params.get('archived_at') === 'is.null' ? kept.filter((order) => !order.archived_at) : kept;
      }
      const order = kept.find(({ id }) => params.get('id') === `eq.${id}`);
      if (!order) return [];
      if (method === 'DELETE') return kept.splice(kept.indexOf(order), 1).map(({ id }) => ({ id }));
      return [Object.assign(order, (init as { body: object }).body)];
    }
    if (path === '/rest/v1/rpc/keep_account_order') {
      const body = (init as { body: {
        p_label: string; p_note: string | null; p_shop_name: string | null; p_ordered_on: string | null; p_stage: string | null;
        p_shop_order?: string;
      } }).body;
      // The order kept under the same number, as the database answers it, with what it lacked.
      const key = (number: unknown) => String(number ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      const same = body.p_shop_order ? kept.find((order) => order.shop_order && key(order.shop_order) === key(body.p_shop_order)) : undefined;
      if (same) {
        return Object.assign(same, {
          note: same.note ?? body.p_note, shop_name: same.shop_name ?? body.p_shop_name, ordered_on: same.ordered_on ?? body.p_ordered_on,
          stage: same.stage ?? body.p_stage,
        });
      }
      const order = {
        id: `7e000000-0000-4000-a000-00000000000${kept.length + 1}`, label: body.p_label, note: body.p_note, created_at: ADDED,
        shop_name: body.p_shop_name, ordered_on: body.p_ordered_on, stage: body.p_stage, stage_at: body.p_stage ? ADDED : null,
        ...body.p_shop_order ? { shop_order: body.p_shop_order } : {},
      };
      kept.push(order);
      return order;
    }
    if (path === '/rest/v1/rpc/set_account_order_archived') {
      const body = (init as { body: { p_user_id: string; p_order_id: string; p_archived: boolean } }).body;
      const order = body.p_user_id === userId ? kept.find(({ id }) => id === body.p_order_id) : undefined;
      if (!order) return { id: null, label: null };
      order.archived_at = body.p_archived ? (order.archived_at ?? ADDED) : null;
      return order;
    }
    if (String(path).startsWith('/rest/v1/shop_waits?')) return [];
    throw new Error(`Unexpected request ${String(path)}`);
  });
}
const SHOES = { id: '7e000000-0000-4000-a000-000000000001', label: 'Shoes from Example Shop', note: 'Size 42', created_at: ADDED };
const ADDED_ID = '7d000000-0000-4000-a000-0000000000aa';

describe('the MCP endpoint', () => {
  it('asks for a token, and says when the one given is unknown', async () => {
    const challenge = 'Bearer resource_metadata="https://peek.example/.well-known/oauth-protected-resource/mcp", scope="parcels:read parcels:write parcels:edit"';
    const anonymous = await mcp(null, 'tools/list');
    expect(anonymous.status).toBe(401);
    expect(anonymous.headers.get('www-authenticate')).toBe(challenge);
    expect(service.assistantToken).not.toHaveBeenCalled();

    const unknown = newSecret('access');
    const refused = await mcp(unknown, 'tools/list');
    expect(refused.status).toBe(401);
    expect(refused.headers.get('www-authenticate')).toBe(`${challenge}, error="invalid_token"`);
    expect(service.assistantToken).toHaveBeenCalledWith(secretDigest(unknown));
  });

  it('makes a network that presents 600 unknown tokens in a minute wait before any other is looked up', async () => {
    vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
    const from = (ip: string) => ({ 'cf-connecting-ip': ip });
    for (let index = 0; index < 600; index += 1) {
      expect((await mcp(newSecret('access'), 'tools/list', {}, 'legacy', from('203.0.113.7'))).status).toBe(401);
    }
    const lookups = vi.mocked(service.assistantToken).mock.calls.length;
    expect((await mcp(newSecret('access'), 'tools/list', {}, 'legacy', from('203.0.113.7'))).status).toBe(401);
    const waiting = await mcp(connect(['parcels:read']), 'tools/list', {}, 'legacy', from('203.0.113.7'));
    expect(waiting.status).toBe(429);
    expect(Number(waiting.headers.get('retry-after'))).toBeGreaterThan(0);
    expect(service.assistantToken).toHaveBeenCalledTimes(lookups + 1);
    expect((await mcp(connect(['parcels:read']), 'tools/list', {}, 'legacy', from('198.51.100.9'))).status).toBe(200);
  });

  it('still serves a token issued or found valid lately while its shared network waits', async () => {
    vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
    const shared = { 'cf-connecting-ip': '203.0.113.20' };
    const seen = connect(['parcels:read']);
    expect((await mcp(seen, 'tools/list', {}, 'legacy', shared)).status).toBe(200);
    vi.spyOn(service, 'redeemAssistantCode').mockResolvedValue({ userId, grantId: '6c000000-0000-4000-a000-0000000000f4', scopes: ['parcels:read'] });
    const issued = await (await token(new NextRequest('https://peek.example/oauth/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'authorization_code', code: newSecret('code'), redirect_uri: 'https://assistant.example.com/callback', code_verifier: 'v'.repeat(64), client_id: newClientId() }).toString(),
    }), none)).json() as { access_token: string };
    owners.set(secretDigest(issued.access_token), {
      userId, grantId: '6c000000-0000-4000-a000-0000000000f4', scopes: ['parcels:read'], kind: 'access', clientId: newClientId(), expiresAt: Math.floor(Date.now() / 1_000) + 3_600,
      assistant: 'other',
    });

    for (let index = 0; index <= 600; index += 1) await mcp(newSecret('access'), 'tools/list', {}, 'legacy', shared);
    expect((await mcp(connect(['parcels:read']), 'tools/list', {}, 'legacy', shared)).status).toBe(429);
    expect((await mcp(seen, 'tools/list', {}, 'legacy', shared)).status).toBe(200);
    expect((await mcp(issued.access_token, 'tools/list', {}, 'legacy', shared)).status).toBe(200);
    // Revoked since, it is looked up and refused.
    owners.delete(secretDigest(seen));
    expect((await mcp(seen, 'tools/list', {}, 'legacy', shared)).status).toBe(401);
  });

  it('counts an IPv6 /48\'s unknown tokens together, whichever of its /64s they come from', async () => {
    vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
    const from = (ip: string) => ({ 'cf-connecting-ip': ip });
    for (let index = 0; index < 600; index += 1) {
      expect((await mcp(newSecret('access'), 'tools/list', {}, 'legacy', from(`2001:db8:5500:${index.toString(16)}::1`))).status).toBe(401);
    }
    expect((await mcp(newSecret('access'), 'tools/list', {}, 'legacy', from('2001:db8:5500:ffff::1'))).status).toBe(401);
    expect((await mcp(connect(['parcels:read']), 'tools/list', {}, 'legacy', from('2001:db8:5500:fffe::1'))).status).toBe(429);
    expect((await mcp(connect(['parcels:read']), 'tools/list', {}, 'legacy', from('2001:db8:5501::1'))).status).toBe(200);
  });

  it('takes a personal token only while personal tokens are on', async () => {
    const personal = connect(['parcels:read'], userId, 'personal');
    const refused = await mcp(personal, 'tools/list');
    expect(refused.status).toBe(401);
    expect(refused.headers.get('www-authenticate')).toContain('error="invalid_token"');
    vi.stubEnv('PERSONAL_TOKENS', 'on');
    expect((await mcp(personal, 'tools/list')).status).toBe(200);
  });

  it('limits each grant to 120 requests a minute', async () => {
    const secret = connect(['parcels:read'], otherUser);
    for (let index = 0; index < 120; index += 1) expect((await mcp(secret, 'tools/list')).status).toBe(200);
    const limited = await mcp(secret, 'tools/list');
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get('retry-after'))).toBeGreaterThan(0);
    expect((await mcp(connect(['parcels:read'], otherUser), 'tools/list')).status).toBe(200);
  });

  it('limits an account\'s grants to 240 requests a minute together, and no other account\'s', async () => {
    const each = [connect(['parcels:read'], otherUser), connect(['parcels:read'], otherUser), connect(['parcels:read'], otherUser)];
    for (let index = 0; index < 240; index += 1) expect((await mcp(each[index % 3]!, 'tools/list')).status).toBe(200);
    const limited = await mcp(each[0]!, 'tools/list');
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get('retry-after'))).toBeGreaterThan(0);
    expect((await mcp(connect(['parcels:read']), 'tools/list')).status).toBe(200);
  });

  it('lists every tool to every grant, each request on its own, each naming the scope it needs', async () => {
    const reader = connect(['parcels:read']);
    const writer = connect(['parcels:read', 'parcels:write']);
    const started = await mcp(reader, 'initialize', { protocolVersion: LATEST_PROTOCOL_VERSION, capabilities: {}, clientInfo: { name: 'example-client', version: '1.0.0' } });
    expect(started.status).toBe(200);
    const initialized = (await rpc(started)).result!;
    // The tool list never changes, so a client has no stream to open for it: Peek refuses `subscriptions/listen`.
    expect(initialized).toMatchObject({ protocolVersion: LATEST_PROTOCOL_VERSION, serverInfo: { name: 'peek-parcel-tracker', title: 'Peek Parcel Tracker', version: '1.13.0' }, capabilities: { tools: { listChanged: false } } });
    const discovered = await mcp(reader, 'server/discover', {}, 'modern');
    expect(discovered.status).toBe(200);
    expect((await rpc(discovered)).result).toMatchObject({ capabilities: { tools: { listChanged: false } } });
    // The instructions send the model to Peek's own tools alone, never to another connector.
    expect(initialized.instructions).toContain('add_parcels');
    expect(initialized.instructions).not.toMatch(/gmail|connector|plugin/i);
    // The instructions say where an Amazon parcel's number is, that the app's import comes first, and what the assistant
    // needs to do it itself: a browser it opens pages and clicks in, where the user is signed in or can sign in themselves.
    // amazon_import_steps says the rest: a client may keep only the start of a server's instructions.
    expect(initialized.instructions).toContain('only inside the user\'s Amazon account, under Your Orders, then Track package');
    expect(initialized.instructions).toContain('don\'t search the user\'s emails for Amazon orders');
    expect(initialized.instructions).toMatch(/order number .* is never one: never send it/);
    expect(initialized.instructions).toContain('The best way to add them is Import from shops, in the Settings of Peek\'s app: suggest it first. Doing it yourself takes a browser you can open pages and click in, where the user is signed in to Amazon or can sign in themselves');
    expect(initialized.instructions).toContain('Call amazon_import_steps before you start: it says which browsers fit, what to tell the user when you have none, and the steps');
    expect(initialized.instructions).toContain('On Amazon, only read: never buy, cancel, return or change anything');
    expect(initialized.instructions).toContain('never type the user\'s Amazon password or ask for it in the chat');
    expect((initialized.instructions as string).length).toBeLessThan(4096);
    const listed = async (secret: string, era?: 'legacy' | 'modern') => {
      const response = await mcp(secret, 'tools/list', {}, era);
      expect(response.status).toBe(200);
      const tools = (await rpc(response)).result!.tools! as Array<{ name: string; _meta?: { securitySchemes?: unknown } }>;
      return Object.fromEntries(tools.map(({ name, _meta }) => [name, _meta?.securitySchemes]));
    };
    const write = [{ type: 'oauth2', scopes: ['parcels:write'] }];
    const edit = [{ type: 'oauth2', scopes: ['parcels:edit'] }];
    const read = [{ type: 'oauth2', scopes: ['parcels:read'] }];
    const schemes = {
      add_parcels: write,
      keep_order: write,
      add_order_number: write,
      update_order: edit,
      amazon_import_steps: write,
      rename_parcel: edit,
      set_parcel_note: edit,
      remove_email_note: edit,
      add_parcel_file: edit,
      remove_parcel_file: edit,
      change_carrier: edit,
      set_parcel_notifications: edit,
      share_parcel: edit,
      stop_sharing_parcel: edit,
      archive_parcel: edit,
      restore_parcel: edit,
      answer_same_parcel: edit,
      delete_parcel: edit,
      remove_order: edit,
      stop_shop_wait: edit,
      get_parcel: read,
      list_parcels: read,
      check_parcel: read,
      report_tracking_difference: read,
      find_carriers: read,
    };
    expect(await listed(reader)).toEqual(schemes);
    expect(await listed(writer)).toEqual(schemes);
    expect(await listed(reader, 'modern')).toEqual(schemes);
  });

  it('lists these tools, marks those that delete or overwrite something, and serves a token API that only reads', async () => {
    const response = await mcp(connect(['parcels:read', 'parcels:write']), 'tools/list');
    const tools = (await rpc(response)).result!.tools! as Array<{
      name: string; annotations?: { readOnlyHint?: boolean; destructiveHint?: boolean; idempotentHint?: boolean };
    }>;
    expect(tools.map(({ name }) => name).sort()).toEqual([
      'add_order_number', 'add_parcel_file', 'add_parcels', 'amazon_import_steps', 'answer_same_parcel', 'archive_parcel', 'change_carrier',
      'check_parcel', 'delete_parcel', 'find_carriers', 'get_parcel', 'keep_order', 'list_parcels', 'remove_email_note', 'remove_order',
      'remove_parcel_file', 'rename_parcel', 'report_tracking_difference', 'restore_parcel', 'set_parcel_note', 'set_parcel_notifications',
      'share_parcel', 'stop_sharing_parcel', 'stop_shop_wait', 'update_order',
    ]);
    // A new name, note, carrier, shop or stage replaces the old one, as an order's does when it is kept again under its
    // title or updated; a parcel deleted, a file or an email's list removed, an order without a number removed or
    // turned into its parcel, a wait or a link stopped is gone; a merge or its undo changes which parcels there are;
    // and a link shared shows a parcel to whoever has it, which stopping it can't take back from those who read it.
    // Nothing else is lost, and every call may be repeated.
    expect(tools.filter(({ annotations }) => annotations?.destructiveHint !== false).map(({ name }) => name).sort())
      .toEqual([
        'add_order_number', 'answer_same_parcel', 'change_carrier', 'delete_parcel', 'keep_order', 'remove_email_note', 'remove_order',
        'remove_parcel_file', 'rename_parcel', 'set_parcel_note', 'share_parcel', 'stop_sharing_parcel', 'stop_shop_wait', 'update_order',
      ]);
    // A check queues work and may bring scans and their notifications, so it is no read.
    expect(tools.filter(({ annotations }) => annotations?.readOnlyHint).map(({ name }) => name).sort())
      .toEqual(['amazon_import_steps', 'find_carriers', 'get_parcel', 'list_parcels']);
    // The calls that reach outside the account: those that read a link the caller gives, and the share, which shows a
    // parcel to people outside it.
    expect(tools.filter(({ annotations }) => (annotations as { openWorldHint?: boolean } | undefined)?.openWorldHint).map(({ name }) => name).sort())
      .toEqual(['add_order_number', 'add_parcel_file', 'add_parcels', 'share_parcel']);
    for (const { annotations } of tools) expect(annotations?.idempotentHint).toBe(true);
    expect(Object.keys(tokenApi).filter((name) => /^[A-Z]+$/.test(name))).toEqual(['GET']);
  });

  it('takes one message a request: no batch of calls, and no stream to listen on', async () => {
    const list = vi.spyOn(service, 'listAccountPackages').mockResolvedValue([]);
    const secret = connect(['parcels:read']);
    const batch = (size: number) => mcpPost(new NextRequest('https://peek.example/mcp', {
      method: 'POST',
      headers: { accept: 'application/json, text/event-stream', 'content-type': 'application/json', 'mcp-protocol-version': LATEST_PROTOCOL_VERSION, authorization: `Bearer ${secret}` },
      body: JSON.stringify(Array.from({ length: size }, (_, index) => ({ jsonrpc: '2.0', id: index + 1, method: 'tools/call', params: { name: 'list_parcels', arguments: {} } }))),
    }), none);
    const refused = await batch(100);
    expect(refused.status).toBe(400);
    expect(await refused.json()).toMatchObject({ jsonrpc: '2.0', id: null, error: { code: -32600 } });
    expect(list).not.toHaveBeenCalled();

    const listen = await mcp(secret, 'subscriptions/listen', { notifications: { toolsListChanged: true } }, 'modern');
    expect(listen.status).toBe(400);
    expect(listen.headers.get('content-type')).toMatch(/^application\/json/);
    expect((await listen.json()).error).toMatchObject({ code: -32601 });

    // One message still goes through, whatever it holds.
    expect((await call(secret, 'list_parcels')).result!.structuredContent).toMatchObject({ total: 0 });
    expect(list).toHaveBeenCalledTimes(1);
    const broken = await mcpPost(new NextRequest('https://peek.example/mcp', {
      method: 'POST',
      headers: { accept: 'application/json, text/event-stream', 'content-type': 'application/json', 'mcp-protocol-version': LATEST_PROTOCOL_VERSION, authorization: `Bearer ${secret}` },
      body: '{"jsonrpc":',
    }), none);
    expect(broken.status).toBe(400);
    expect((await broken.json()).error).toMatchObject({ code: -32700 });
  });

  it('answers a 2026-07-28 client in JSON', async () => {
    const response = await mcp(connect(['parcels:read']), 'tools/list', {}, 'modern');
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toMatch(/^application\/json/);
  });

  it('lists the account\'s parcels without the receiver\'s name or postcode, or a sender who can be a private person', async () => {
    const list = vi.spyOn(service, 'listAccountPackages').mockResolvedValue([
      stored(1, 'in_transit'), stored(2, 'delivered'), stored(3, 'in_transit', { archived: true }),
    ]);
    const secret = connect(['parcels:read']);
    const answer = await call(secret, 'list_parcels');
    expect(list).toHaveBeenCalledWith(userId, { note: true });
    expect(answer.result!.structuredContent).toEqual({
      total: 1,
      status: 'active',
      sort: 'expected',
      parcels: [{
        id: '7d000000-0000-4000-a000-000000000001',
        name: 'Synthetic parcel 1',
        carrier: 'UPS',
        trackingNumber: 'SYNTHETIC1',
        status: 'in_transit',
        statusText: 'Latest scan',
        needsAttention: null,
        expectedDelivery: null,
        deliveredAt: null,
        lastUpdate: { time: LATEST, description: 'Latest scan', location: 'Example Hub' },
        pickupPoint: null,
        sender: null,
        archived: false,
        addedAt: ADDED,
      }],
    });
    const all = await call(secret, 'list_parcels', { status: 'all', limit: 2 }, 'modern');
    expect(all.result!.structuredContent).toMatchObject({ total: 3 });
    expect(all.result!.structuredContent!.parcels).toHaveLength(2);
    for (const text of [JSON.stringify(answer), JSON.stringify(all)]) {
      expect(text).not.toContain(RECEIVER);
      expect(text).not.toContain(POSTCODE);
    }
  });

  it('gives the last day to collect a parcel only while it waits and its carrier names one', async () => {
    const ready = (index: number, day: string | null) => {
      const parcel = stored(index, 'ready_for_pickup');
      return { ...parcel, carrier_data: { ...parcel.carrier_data, ...(day ? { collect_by: day } : {}) } };
    };
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([ready(1, dayFromToday(5)), ready(2, null), ready(3, dayFromToday(-3))]);
    const answer = await call(connect(['parcels:read']), 'list_parcels');
    const days = (answer.result!.structuredContent!.parcels as { trackingNumber: string; lastDayToCollect?: string }[])
      .map(({ trackingNumber, lastDayToCollect }) => [trackingNumber, lastDayToCollect]);
    expect(Object.fromEntries(days)).toEqual({ SYNTHETIC1: dayFromToday(5), SYNTHETIC2: undefined, SYNTHETIC3: undefined });
  });

  it('says when the carrier picked by hand refuses the number and another carrier has its news', async () => {
    const picked = { ...stored(1, 'in_transit'), carrier: 'inpost', carrier_data: { sender_name: 'Example Shop',
      active_tracking_carrier: 'aliexpress', routing: { served_elsewhere: { picked: 'inpost', carrier: 'aliexpress' } } } };
    // Picked again since: the warning was of the carrier picked before.
    const moved = { ...stored(2, 'in_transit'), carrier: 'dpd', carrier_data: { routing: { served_elsewhere: { picked: 'inpost', carrier: 'aliexpress' } } } };
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([picked, moved]);
    const answer = await call(connect(['parcels:read']), 'list_parcels');
    const parcels = (answer.result!.structuredContent as { parcels: Record<string, unknown>[] }).parcels;
    expect(parcels.find((parcel) => parcel.id === picked.id)).toMatchObject({ carrier: 'InPost',
      carrierWarning: 'You picked InPost, but only AliExpress / Cainiao has news about this parcel.' });
    expect(parcels.find((parcel) => parcel.id === moved.id)).not.toHaveProperty('carrierWarning');
  });

  it('says the carrier has a wrong address, and never that Peek asks for one', async () => {
    const wrong = stored(1, 'failed_attempt');
    const scans = wrong.tracking_events as Array<Record<string, unknown>>;
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([
      { ...wrong, tracking_events: scans.map((scan) => scan.stage === 'failed_attempt' ? { ...scan, description: 'Wrong address' } : scan) },
    ]);
    const attention = await call(connect(['parcels:read']), 'list_parcels', { status: 'attention' });
    expect(attention.result!.structuredContent).toMatchObject({ total: 1, parcels: [{ id: wrong.id, needsAttention: 'carrier_has_wrong_address' }] });
  });

  it('says a parcel is on its way back to its sender from the scan that says so, and lists it among those that need the user', async () => {
    const back = stored(1, 'in_transit');
    const scans = back.tracking_events as Array<Record<string, unknown>>;
    const returning = { ...back, tracking_events: scans.map((scan) => scan.stage === 'in_transit' ? { ...scan, return_state: 'under_way' } : scan) };
    const moving = stored(2, 'in_transit');
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([returning, moving]);
    const secret = connect(['parcels:read']);
    const attention = await call(secret, 'list_parcels', { status: 'attention' });
    expect(attention.result!.structuredContent).toMatchObject({ total: 1, parcels: [{ id: back.id, needsAttention: 'returning', expectedDelivery: null }] });
    expect(JSON.stringify(attention)).not.toContain('return_state');
    const active = await call(secret, 'list_parcels', { status: 'active' });
    expect(active.result!.structuredContent).toMatchObject({ total: 2 });
  });

  it('says a parcel was sent back where its carrier never says when the sender has it', async () => {
    const silent = Object.keys(CARRIER_CAPABILITIES).find(neverTellsArrival)!;
    const told = stored(1, 'returned');
    const sent = { ...told, carrier: silent, tracking_events: told.tracking_events.map((event, at) => ({ ...event, provider_event_id: `${silent}:${at}` })) };
    const home = stored(2, 'returned');
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([sent, home]);
    const answer = await call(connect(['parcels:read']), 'list_parcels', { status: 'all' });
    const parcels = (answer.result!.structuredContent as { parcels: Record<string, unknown>[] }).parcels;
    expect(parcels.find((parcel) => parcel.id === sent.id)).toMatchObject({ status: 'returned', sentBack: true });
    expect(parcels.find((parcel) => parcel.id === home.id)).toMatchObject({ status: 'returned' });
    expect(parcels.find((parcel) => parcel.id === home.id)).not.toHaveProperty('sentBack');
  });

  it('says a round goes to a pickup point where its carrier says so', async () => {
    const out = (index: number, description: string) => {
      const row = stored(index, 'out_for_delivery');
      return { ...row, carrier: 'dpd-de', tracking_events: row.tracking_events.map((event, at) => ({ ...event, provider_event_id: `dpd-de:${at}`,
        ...event.stage === 'out_for_delivery' ? { description, occurred_at: new Date(Date.now() - 60_000).toISOString() } : {} })) };
    };
    const [point, door] = [out(1, 'Transfer to Pickup parcelshop by DPD driver.'), out(2, 'Out for delivery')];
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([point, door]);
    const answer = await call(connect(['parcels:read']), 'list_parcels');
    const parcels = (answer.result!.structuredContent as { parcels: Record<string, unknown>[] }).parcels;
    expect(parcels.find((parcel) => parcel.id === point.id)).toMatchObject({ status: 'out_for_delivery', toPickupPoint: true });
    expect(parcels.find((parcel) => parcel.id === door.id)).toMatchObject({ status: 'out_for_delivery' });
    expect(parcels.find((parcel) => parcel.id === door.id)).not.toHaveProperty('toPickupPoint');
  });

  it('says when a tracking service or the carrier needs the delivery postcode, as the app asks for it, and never the postcode', async () => {
    const asking = (index: number, carrier: string, routing: Record<string, unknown>, postcode: string | null = null) => {
      const base = stored(index, 'pending');
      return { ...base, carrier, dpd_postcode: postcode, sync_status: 'waiting', tracking_events: [], carrier_data: { ...base.carrier_data, routing } };
    };
    // A new Swiss Post parcel its carrier has no news of yet, which Ship24 needs the postcode to look up.
    const swiss = { ...asking(1, 'swiss-post', { provider_input_needed: { provider: 'Ship24', field: 'dpdPostcode' } }), tracking_number: 'RR471035825CH' };
    // One whose own postcode Ship24 was given and found nothing with.
    const refused = asking(2, 'dpd-de', { provider_input_needed: { provider: 'Ship24', field: 'dpdPostcode', refused_postcode: POSTCODE } }, POSTCODE);
    // One under no carrier whose number DPD recognised and can't look up without the postcode.
    const recognised = asking(3, 'unknown', { input_needed: { carrier: 'dpd-de', field: 'dpdPostcode' } });
    // An archived one is asked about no more, as on its page.
    const archived = { ...asking(4, 'swiss-post', { provider_input_needed: { provider: 'Ship24', field: 'dpdPostcode' } }), archived_at: ago(2) };
    const moving = stored(5, 'in_transit');
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([swiss, refused, recognised, archived, moving]);
    const secret = connect(['parcels:read']);

    const all = await call(secret, 'list_parcels', { status: 'all' });
    const listed = (answer: RpcAnswer) => answer.result!.structuredContent!.parcels as Array<Record<string, unknown>>;
    const of = (row: { id: string }) => listed(all).find((parcel) => parcel.id === row.id);
    expect(of(swiss)).toMatchObject({ needsAttention: 'postcode_needed', postcodeAsk: {
      askedBy: 'Ship24',
      carrierId: 'swiss-post',
      says: 'Ship24 needs the delivery postcode to look up this parcel. Ask the user for it and send it to change_carrier with carrier "swiss-post".',
    } });
    expect(of(refused)).toMatchObject({ needsAttention: 'postcode_refused', postcodeAsk: { askedBy: 'Ship24', carrierId: 'dpd-de', refused: true } });
    expect(of(recognised)).toMatchObject({ needsAttention: 'postcode_needed', postcodeAsk: { askedBy: 'DPD Germany', carrierId: 'dpd-de' } });
    expect(of(archived)).not.toHaveProperty('postcodeAsk');
    expect(of(moving)).toMatchObject({ needsAttention: null });
    expect(of(moving)).not.toHaveProperty('postcodeAsk');
    // The parcels asked about need the user.
    const attention = await call(secret, 'list_parcels', { status: 'attention' });
    expect(listed(attention).map((parcel) => parcel.id).sort()).toEqual([swiss.id, refused.id, recognised.id].sort());

    ownParcel(swiss);
    const one = await call(secret, 'get_parcel', { parcel: 'RR471035825CH' });
    expect(one.result!.structuredContent).toMatchObject({ needsAttention: 'postcode_needed', postcodeAsk: { askedBy: 'Ship24', carrierId: 'swiss-post' } });
    for (const text of [JSON.stringify(all), JSON.stringify(attention), JSON.stringify(one)]) {
      expect(text).not.toContain(POSTCODE);
      expect(text).not.toContain(RECEIVER);
    }
  });

  it('gives the newest scan as the status line, as the apps head the parcel, and the saved one for a parcel without scans', async () => {
    // Handed over: the saved summary is the delivery carrier's, older than the earlier carrier's latest scan.
    const handedOver = { ...stored(5, 'in_transit'), last_status_text: 'Announced to the delivery carrier' };
    const unscanned = { ...stored(6, 'pending'), last_status_text: 'Label created', tracking_events: [] };
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([handedOver, unscanned]);
    const answer = await call(connect(['parcels:read']), 'list_parcels', { status: 'all' });
    const parcels = answer.result!.structuredContent!.parcels as Array<{ id: string }>;
    expect(parcels.find((parcel) => parcel.id === handedOver.id)).toMatchObject({ statusText: 'Latest scan', lastUpdate: { description: 'Latest scan' } });
    expect(parcels.find((parcel) => parcel.id === unscanned.id)).toMatchObject({ statusText: 'Label created', lastUpdate: null });
  });

  it('says who marked a parcel as delivered, and the stage of a step without words, never an empty line', async () => {
    const marked = { ...stored(63, 'in_transit'), last_status_text: 'Latest scan', marked_delivered_at: ago(1) };
    const base = stored(64, 'out_for_delivery');
    const unworded = { ...base, last_status_text: 'Parcel received',
      tracking_events: [base.tracking_events[0]!, { ...base.tracking_events[1]!, description: 'Tracking update' }] };
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([marked, unworded]);
    vi.spyOn(service, 'getOwnedPackage').mockResolvedValue(marked);
    const secret = connect(['parcels:read']);
    const list = await call(secret, 'list_parcels', { status: 'all' });
    const parcels = list.result!.structuredContent!.parcels as Array<{ id: string }>;
    const words = 'Marked as delivered by the user';
    expect(parcels.find((parcel) => parcel.id === marked.id)).toMatchObject({ status: 'delivered', statusText: words, lastUpdate: { description: words } });
    expect(parcels.find((parcel) => parcel.id === unworded.id))
      .toMatchObject({ status: 'out_for_delivery', statusText: 'Out for delivery', lastUpdate: { description: 'Out for delivery' } });
    const read = await call(secret, 'get_parcel', { parcel: marked.id });
    expect((read.result!.structuredContent!.history as Array<{ description: string }>).map(({ description }) => description))
      .toEqual([words, 'Latest scan', 'Parcel received']);
  });

  it('says of a parcel no carrier scanned yet where its lookup stands, as the app does, not that its tracking was added', async () => {
    const added = (index: number, more: Record<string, unknown>) => ({
      ...stored(index, 'pending'), ...more,
      tracking_events: [{
        id: `added-${index}`, package_id: stored(index, 'pending').id, stage: 'pending', description: 'Tracking added', location: null,
        occurred_at: ADDED, provider_event_id: 'app:pending',
      }],
    });
    const saidOf = async (parcel: ReturnType<typeof added>) => {
      vi.spyOn(service, 'listAccountPackages').mockResolvedValue([parcel]);
      const { parcels } = (await call(connect(['parcels:read']), 'list_parcels')).result!.structuredContent as { parcels: Array<{ statusText: string }> };
      return parcels[0]!.statusText;
    };
    expect(await saidOf(added(61, { sync_status: 'waiting' }))).toBe('Waiting for UPS');
    expect(await saidOf(added(62, { sync_status: 'waiting', carrier: 'unknown' }))).toBe('No tracking history yet');
    expect(await saidOf(added(63, { sync_status: 'pending' }))).toBe('Checking for updates');
  });

  it('gives a delivery window with the hour it starts, and a scan\'s bare country code as the country\'s name', async () => {
    const parcel = stored(64, 'in_transit', { trackingNumber: UPS, expected: `${dayFromToday(2)}T14:00:00+01:00` });
    const from = `${dayFromToday(2)}T10:00:00+01:00`;
    const windowed = {
      ...parcel, carrier_data: { ...parcel.carrier_data, expected_delivery_from: from },
      tracking_events: [{ ...parcel.tracking_events[0]!, location: 'Marseille, FR' }, { ...parcel.tracking_events[1]!, location: 'FR' }],
    };
    ownParcel(windowed);
    const answer = (await call(connect(['parcels:read']), 'get_parcel', { parcel: UPS })).result!.structuredContent!;
    expect(answer).toMatchObject({ expectedDelivery: parcel.expected_delivery, expectedDeliveryFrom: from, lastUpdate: { location: 'France' } });
    expect((answer.history as Array<{ location: string }>).map(({ location }) => location)).toEqual(['France', 'Marseille, FR']);

    ownParcel(parcel);
    expect((await call(connect(['parcels:read']), 'get_parcel', { parcel: UPS })).result!.structuredContent).not.toHaveProperty('expectedDeliveryFrom');
  });

  it('dates a status Peek saw at a check by that day in the account\'s timezone, never by the check\'s time', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-18T09:00:00Z'));
    onTestFinished(() => { vi.useRealTimers(); });
    const base = stored(65, 'delivered', { trackingNumber: UPS });
    const parcel = { ...base, tracking_events: [
      { ...base.tracking_events[0]!, occurred_at: '2026-11-16T09:12:00Z' },
      // Seen at half past ten in the evening of the 17th in New York.
      { ...base.tracking_events[1]!, occurred_at: '2026-11-18T03:30:40Z', observed: true },
    ] };
    ownParcel(parcel);
    vi.mocked(service.accountReader).mockResolvedValue({ timeZone: 'America/New_York', showPeekAi: true });
    const answer = (await call(connect(['parcels:read']), 'get_parcel', { parcel: UPS })).result!.structuredContent!;
    expect(answer).toMatchObject({ status: 'delivered', deliveredAt: '2026-11-17', lastUpdate: { time: '2026-11-17' } });
    expect((answer.history as Array<{ time: string }>).map(({ time }) => time)).toEqual(['2026-11-17', '2026-11-16T09:12:00Z']);
  });

  it('gives an expected day only while the parcel\'s page shows one', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    // The evening of 18 November in New York, the 19th on the server.
    vi.setSystemTime(new Date('2026-11-19T02:00:00Z'));
    onTestFinished(() => { vi.useRealTimers(); });
    vi.mocked(service.accountReader).mockResolvedValue({ timeZone: 'America/New_York', showPeekAi: true });
    const windowed = (index: number, stage: Parameters<typeof stored>[1], expected: string) => {
      const parcel = stored(index, stage, { expected });
      return { ...parcel, carrier_data: { ...parcel.carrier_data, expected_delivery_from: '2026-11-16' } };
    };
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([
      windowed(1, 'in_transit', '2026-11-18'), windowed(2, 'in_transit', '2026-11-17'), windowed(3, 'failed_attempt', '2026-11-20'),
      windowed(4, 'ready_for_pickup', '2026-11-20'), windowed(5, 'delivered', '2026-11-20'), windowed(6, 'out_for_delivery', '2026-11-18'),
      windowed(7, 'in_transit', '2026-11-18T20:00:00-05:00'),
    ]);
    const { parcels } = (await call(connect(['parcels:read']), 'list_parcels', { status: 'all' })).result!.structuredContent as {
      parcels: { id: string; expectedDelivery: string | null; expectedDeliveryFrom?: string }[];
    };
    const shown = Object.fromEntries(parcels.map((parcel) => [Number(parcel.id.slice(-2)), [parcel.expectedDelivery, parcel.expectedDeliveryFrom]]));
    const none = [null, undefined];
    expect(shown).toEqual({
      1: ['2026-11-18', '2026-11-16'], 2: none, 3: none, 4: none, 5: none, 6: ['2026-11-18', '2026-11-16'], 7: ['2026-11-18T20:00:00-05:00', '2026-11-16'],
    });
  });

  it('lists as due today or this week only a parcel it gives that expected day for, or one on today\'s round', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-18T12:00:00Z'));
    onTestFinished(() => { vi.useRealTimers(); });
    vi.mocked(service.accountReader).mockResolvedValue({ timeZone: 'Europe/Paris', showPeekAi: true });
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([
      stored(31, 'in_transit', { expected: '2026-11-18' }), stored(32, 'failed_attempt', { expected: '2026-11-18' }),
      stored(33, 'ready_for_pickup', { expected: '2026-11-20' }), stored(34, 'exception', { expected: '2026-11-20' }),
      stored(35, 'in_transit', { expected: '2026-11-20' }), stored(36, 'out_for_delivery', { expected: '2026-11-17', latest: '2026-11-18T07:00:00Z' }),
      // The evening of the 18th in New York is the 19th in Paris, whose reader the page tells so.
      stored(37, 'in_transit', { expected: '2026-11-18T20:00:00-05:00' }),
    ]);
    const secret = connect(['parcels:read']);
    const due = async (status: string) => ((await call(secret, 'list_parcels', { status })).result!.structuredContent!.parcels as {
      id: string; expectedDelivery: string | null; status: string;
    }[]).sort((one, other) => one.id.localeCompare(other.id));
    const [today, week] = [await due('today'), await due('week')];
    expect(today.map(({ id }) => Number(id.slice(-2)))).toEqual([31, 36]);
    expect(week.map(({ id }) => Number(id.slice(-2)))).toEqual([31, 35, 36, 37]);
    expect(week.filter(({ expectedDelivery }) => !expectedDelivery).map(({ status }) => status)).toEqual(['out_for_delivery']);
  });

  it('gives the point a parcel waits at, and once it is delivered the point it was collected from', async () => {
    const at = (index: number, stage: string) => {
      const parcel = stored(index, stage);
      return { ...parcel, carrier_data: { ...parcel.carrier_data, pickup_point: 'Kiosk Example' } };
    };
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([at(1, 'in_transit'), at(2, 'ready_for_pickup'), at(3, 'delivered'), stored(4, 'delivered')]);
    const { parcels } = (await call(connect(['parcels:read']), 'list_parcels', { status: 'all' })).result!.structuredContent as {
      parcels: { id: string; pickupPoint: string | null; collectedFrom?: string }[];
    };
    expect(Object.fromEntries(parcels.map((parcel) => [Number(parcel.id.slice(-2)), [parcel.pickupPoint, parcel.collectedFrom]]))).toEqual({
      1: ['Kiosk Example', undefined], 2: ['Kiosk Example', undefined], 3: [null, 'Kiosk Example'], 4: [null, undefined],
    });
  });

  it('names the carrier the parcel\'s page names: the one it was added under, when it was handed on under another number', async () => {
    const base = stored(66, 'in_transit', { trackingNumber: UPS });
    const handedOn = { ...base, carrier: 'dhl', carrier_data: { ...base.carrier_data, original_carrier: 'yanwen' } };
    ownParcel(handedOn);
    expect((await call(connect(['parcels:read']), 'get_parcel', { parcel: UPS })).result!.structuredContent).toMatchObject({ carrier: 'Yanwen' });
  });

  it("gives Peek AI's estimate as Peek AI's, and none to an account that switched it off", async () => {
    peekAiSays.value = { says: 'by_day', why: 'no_date', day: '2026-11-24', sure: 0.85, days: [{ day: '2026-11-24', p: 0.6 }] };
    const parcel = stored(7, 'in_transit');
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([parcel]);
    vi.spyOn(service, 'getOwnedPackage').mockResolvedValue(parcel);
    const listed = async () => (await call(connect(['parcels:read']), 'list_parcels')).result!.structuredContent!.parcels as Record<string, unknown>[];
    expect((await listed())[0]!.peekAi).toEqual({ says: 'by_day', why: 'no_date', sure: 0.85, day: '2026-11-24' });
    vi.mocked(service.accountReader).mockResolvedValue({ timeZone: null, showPeekAi: false });
    expect((await listed())[0]).not.toHaveProperty('peekAi');
    expect((await call(connect(['parcels:read']), 'get_parcel', { parcel: parcel.id })).result!.structuredContent).not.toHaveProperty('peekAi');
  });

  it('says which parcels have the user\'s note, finds them by its words, and reads it with its files\' names in get_parcel', async () => {
    const noted = {
      ...stored(21, 'in_transit', { label: 'Synthetic boots' }),
      package_notes: { body: 'Return by Friday, size 42' },
      package_files: [{ id: '7f000000-0000-4000-a000-000000000021', name: 'Receipt.jpg', content_type: 'image/jpeg', size: 1_024, created_at: ago(3) }],
    };
    const filed = { ...stored(22, 'in_transit'), package_notes: null, package_files: [{ id: '7f000000-0000-4000-a000-000000000022', name: 'Warranty card.pdf', content_type: 'application/pdf', size: 2_048, created_at: ago(3) }] };
    const plain = { ...stored(23, 'in_transit'), package_notes: null, package_files: [] };
    const list = vi.spyOn(service, 'listAccountPackages').mockResolvedValue([noted, filed, plain]);
    const owned = vi.spyOn(service, 'getOwnedPackage').mockImplementation(async (id) => (id === noted.id ? noted : null));
    const secret = connect(['parcels:read']);

    const listed = await call(secret, 'list_parcels');
    expect(list).toHaveBeenCalledWith(userId, { note: true });
    const parcels = listed.result!.structuredContent!.parcels as Array<Record<string, unknown>>;
    expect(Object.fromEntries(parcels.map((parcel) => [parcel.id, parcel.hasNote ?? false])))
      .toEqual({ [noted.id]: true, [filed.id]: true, [plain.id]: false });
    // A list says there is a note, never what it says.
    expect(JSON.stringify(listed)).not.toMatch(/Friday|Receipt|Warranty/);

    const search = async (words: string) => ((await call(secret, 'list_parcels', { search: words })).result!.structuredContent!.parcels as Array<{ id: string }>)
      .map(({ id }) => id);
    expect(await search('friday')).toEqual([noted.id]);
    expect(await search('Warranty')).toEqual([filed.id]);

    const read = await call(secret, 'get_parcel', { parcel: noted.id });
    expect(owned).toHaveBeenCalledWith(noted.id, userId, { note: true });
    expect(read.result!.structuredContent).toMatchObject({
      id: noted.id, note: 'Return by Friday, size 42', files: [{ id: '7f000000-0000-4000-a000-000000000021', name: 'Receipt.jpg', type: 'image/jpeg', size: 1_024 }],
    });
    expect(JSON.stringify(read)).not.toMatch(/api\/files|package_notes|package_files/);
  });

  it('says which parcels an email left its block on, and gives the block in get_parcel beside the note, never a removed one', async () => {
    const block = { items: [{ name: 'Synthetic wool socks', quantity: 2, variant: 'Forest Green' }], order: 'EX-4821', pickupCode: '4821', returnDays: 30 };
    const emailed = { ...stored(24, 'in_transit'), package_notes: null, package_files: [], package_email_notes: { note: block, removed: false } };
    const removed = { ...stored(25, 'in_transit'), package_notes: null, package_files: [], package_email_notes: { note: block, removed: true } };
    const plain = { ...stored(26, 'in_transit'), package_notes: null, package_files: [], package_email_notes: null };
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([emailed, removed, plain]);
    vi.spyOn(service, 'getOwnedPackage').mockImplementation(async (id) => [emailed, removed, plain].find((row) => row.id === id) ?? null);
    const secret = connect(['parcels:read']);

    const listed = await call(secret, 'list_parcels');
    const parcels = listed.result!.structuredContent!.parcels as Array<Record<string, unknown>>;
    expect(Object.fromEntries(parcels.map((parcel) => [parcel.id, [parcel.hasEmailNote ?? false, parcel.hasNote ?? false]])))
      .toEqual({ [emailed.id]: [true, false], [removed.id]: [false, false], [plain.id]: [false, false] });
    // A list says there is a block, never what it says, and finds no parcel by its words.
    expect(JSON.stringify(listed)).not.toMatch(/socks|EX-4821|4821/);
    expect((await call(secret, 'list_parcels', { search: 'socks' })).result!.structuredContent!.total).toBe(0);

    const read = async (row: { id: string }) => (await call(secret, 'get_parcel', { parcel: row.id })).result!.structuredContent!;
    expect(await read(emailed)).toMatchObject({ id: emailed.id, note: null, files: [], emailNote: block });
    expect(await read(removed)).toMatchObject({ emailNote: null });
    expect(JSON.stringify(await read(removed))).not.toMatch(/socks|EX-4821/);
    expect(await read(plain)).toMatchObject({ emailNote: null });
  });

  it('answers "my latest delivered parcel", "what arrives this week" and "the one from a shop" in one call each', async () => {
    const parcels = [
      stored(11, 'delivered', { latest: ago(30) }),
      // Archived by hand after its delivery, which is the latest.
      stored(12, 'delivered', { latest: ago(5), archived: true, label: 'Synthetic lamp' }),
      stored(13, 'in_transit', { expected: dayFromToday(2), carrier: 'evri-uk', sender: 'Synthetic Furniture' }),
      stored(14, 'in_transit', { expected: dayFromToday(10), latest: ago(3) }),
      stored(15, 'out_for_delivery', { expected: dayFromToday(0), latest: ago(2) }),
      stored(16, 'in_transit', { expected: dayFromToday(-1) }),
    ];
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue(parcels);
    const secret = connect(['parcels:read']);
    const listed = async (args: Record<string, unknown>) => {
      const content = (await call(secret, 'list_parcels', args)).result!.structuredContent as {
        total: number; status: string; sort: string; parcels: Array<{ id: string; deliveredAt: string | null; archived: boolean }>;
      };
      return { ...content, ids: content.parcels.map(({ id }) => Number(id.slice(-2))) };
    };

    const latest = await listed({ status: 'delivered', limit: 1 });
    expect(latest).toMatchObject({ total: 2, status: 'delivered', sort: 'delivered', ids: [12] });
    expect(latest.parcels[0]).toMatchObject({ deliveredAt: parcels[1]!.tracking_events[1]!.occurred_at, archived: true });
    // A day that has passed comes after those to come.
    expect(await listed({})).toMatchObject({ total: 4, sort: 'expected', ids: [15, 13, 14, 16] });
    expect(await listed({ status: 'week' })).toMatchObject({ total: 2, sort: 'expected', ids: [15, 13] });
    expect(await listed({ status: 'today' })).toMatchObject({ ids: [15] });
    // Out for delivery today without a day of its own, it comes today all the same.
    vi.mocked(service.listAccountPackages).mockResolvedValue([...parcels, stored(17, 'out_for_delivery', { latest: ago(0) })]);
    expect((await listed({ status: 'today' })).ids).toEqual([15, 17]);
    expect((await listed({ status: 'week' })).ids).toEqual([15, 13, 17]);
    vi.mocked(service.listAccountPackages).mockResolvedValue(parcels);
    expect(await listed({ search: 'furniture' })).toMatchObject({ status: 'all', sort: 'updated', ids: [13], parcels: [{ sender: 'Synthetic Furniture' }] });
    // UPS takes parcels from anyone: their sender is neither named nor searched.
    expect(await listed({ search: 'example shop' })).toMatchObject({ total: 0 });
    expect(await listed({ search: 'LAMP' })).toMatchObject({ ids: [12] });
    expect(await listed({ search: 'lamp', status: 'active' })).toMatchObject({ total: 0, ids: [] });
    // By the name Peek shows the carrier under in the user's language, too.
    vi.mocked(service.listAccountPackages).mockResolvedValue([...parcels, stored(18, 'in_transit', { carrier: 'unknown' })]);
    expect(await listed({ search: '未知快递' })).toMatchObject({ total: 1, ids: [18] });
    vi.mocked(service.listAccountPackages).mockResolvedValue(parcels);
    expect((await listed({ status: 'all', sort: 'delivered' })).ids.slice(0, 2)).toEqual([12, 11]);
    expect((await listed({ sort: 'updated' })).ids).toEqual([13, 16, 15, 14]);
    expect((await call(secret, 'list_parcels', { sort: 'cheapest' })).result).toMatchObject({ isError: true });
  });

  it('reads today and the week in the user\'s timezone: the one given, else the account\'s', async () => {
    // 20:30 in Zurich on 18 November is already the 19th in Auckland, and the 25th is the last day of Auckland's week.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-18T19:30:00Z'));
    onTestFinished(() => { vi.useRealTimers(); });
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([
      stored(21, 'in_transit', { expected: '2026-11-18' }),
      stored(22, 'in_transit', { expected: '2026-11-19' }),
      stored(23, 'in_transit', { expected: '2026-11-25' }),
    ]);
    const reader = vi.spyOn(service, 'accountReader').mockResolvedValue({ timeZone: null, showPeekAi: true });
    const secret = connect(['parcels:read']);
    const ids = async (args: Record<string, unknown>) => ((await call(secret, 'list_parcels', args)).result!.structuredContent!.parcels as Array<{ id: string }>)
      .map(({ id }) => Number(id.slice(-2)));

    expect(await ids({ status: 'today' })).toEqual([21]);
    expect(await ids({ status: 'week' })).toEqual([21, 22]);
    expect(reader).toHaveBeenCalledWith(userId);
    reader.mockResolvedValue({ timeZone: 'Pacific/Auckland', showPeekAi: true });
    expect(await ids({ status: 'today' })).toEqual([22]);
    expect(await ids({ status: 'week' })).toEqual([22, 23]);
    expect(await ids({ status: 'today', timeZone: 'Europe/Zurich' })).toEqual([21]);
    // They are sorted by the same days: 07:00 on the 19th in Tokyo is 23:00 on the 18th in Zurich.
    vi.mocked(service.listAccountPackages).mockResolvedValue([
      stored(24, 'in_transit', { expected: '2026-11-19' }), stored(25, 'in_transit', { expected: '2026-11-19T07:00:00+09:00', latest: ago(9) }),
    ]);
    expect(await ids({ timeZone: 'Europe/Zurich' })).toEqual([25, 24]);
    expect(await ids({ timeZone: 'Pacific/Auckland' })).toEqual([24, 25]);
    expect((await call(secret, 'list_parcels', { status: 'today', timeZone: 'Mars/Olympus' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('timezone') }],
    });
  });

  it('reads who took a returned parcel back in the words of its stage', async () => {
    const parcels = ['Returned to sender, taken by Ann Example', '退回件已由示例签收'].map((words, at) => {
      const base = stored(at + 1, 'returned');
      const newest = base.tracking_events.length - 1;
      return { ...base, last_status_text: words, tracking_events: base.tracking_events.map((event, index) => index === newest ? { ...event, description: words } : event) };
    });
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue(parcels);
    vi.spyOn(service, 'getOwnedPackage').mockImplementation(async (id) => parcels.find((parcel) => parcel.id === id) ?? null);
    const secret = connect(['parcels:read']);
    const answers = [await call(secret, 'list_parcels', { status: 'all' })];
    for (const { id } of parcels) answers.push(await call(secret, 'get_parcel', { parcel: id }));
    for (const answer of answers) {
      expect(answer.result!.structuredContent).toBeTruthy();
      expect(JSON.stringify(answer)).not.toMatch(/Ann Example|示例/);
    }
    expect(answers[1]!.result!.structuredContent!.history).toContainEqual(expect.objectContaining({ status: 'returned', description: 'Returned to sender' }));
  });

  it('reads a scan marked for a courier\'s name in its stage\'s words once the answer names the courier no more', async () => {
    const base = stored(9, 'out_for_delivery');
    const parcel = { ...base, last_status_text: 'On its way with Ben Sample', carrier_data: { sender_name: 'Example Shop' },
      tracking_events: [base.tracking_events[0]!, { ...base.tracking_events[1]!, description: 'On its way with Ben Sample', private_words: true }] };
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([parcel]);
    vi.spyOn(service, 'getOwnedPackage').mockResolvedValue(parcel);
    const secret = connect(['parcels:read']);
    const list = await call(secret, 'list_parcels', { status: 'all' });
    const read = await call(secret, 'get_parcel', { parcel: parcel.id });
    // Its time, its stage and its place stay.
    expect(read.result!.structuredContent!.history).toContainEqual({ time: LATEST, status: 'out_for_delivery', description: 'Out for delivery', location: 'Example Hub' });
    for (const text of [JSON.stringify(list), JSON.stringify(read)]) expect(text).not.toMatch(/Ben Sample|private_/);
  });

  it('reads the scans as a link\'s viewer does: no recipient, signatory, code or door in any text', async () => {
    // Synthetic wording: a delivery that names who took it, a scan and a place that name the receiver, a status line
    // that names the signatory, and a scan with a collection code.
    const base = stored(7, 'in_transit');
    const named = { ...base, last_status_text: 'Handed to Synthetic Signatory',
      carrier_data: { ...base.carrier_data, signed_by: 'Synthetic Signatory' },
      tracking_events: [
        ...base.tracking_events,
        { ...base.tracking_events[1]!, id: `${base.id}-2`, description: `Notice left for ${RECEIVER}`, occurred_at: ago(30), provider_event_id: 'carrier:7:2' },
        { ...base.tracking_events[1]!, id: `${base.id}-3`, description: 'Sorted', location: `${RECEIVER}'s street`, occurred_at: ago(20), provider_event_id: 'carrier:7:3' },
        { ...base.tracking_events[1]!, id: `${base.id}-4`, description: 'Ready, collection code 4815', occurred_at: ago(10), provider_event_id: 'carrier:7:4' },
      ] };
    const delivered = stored(8, 'delivered');
    delivered.tracking_events[1] = { ...delivered.tracking_events[1]!, description: 'Delivered, signed by Synthetic Signatory' };
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([named, delivered]);
    vi.spyOn(service, 'getOwnedPackage').mockImplementation(async (id) => (id === named.id ? named : null));
    const secret = connect(['parcels:read']);
    const list = await call(secret, 'list_parcels', { status: 'all' });
    const parcels = list.result!.structuredContent!.parcels as Array<{ id: string }>;
    expect(parcels.find((parcel) => parcel.id === delivered.id)).toMatchObject({ statusText: 'Delivered', lastUpdate: { description: 'Delivered' } });
    expect(parcels.find((parcel) => parcel.id === named.id)).toMatchObject({ statusText: 'Latest scan' });
    const read = await call(secret, 'get_parcel', { parcel: named.id });
    // A scan that names them reads its stage's name instead, and a place that does is left out.
    expect(read.result!.structuredContent!.history).toEqual([
      { time: LATEST, status: 'in_transit', description: 'Latest scan', location: 'Example Hub' },
      { time: expect.any(String), status: 'in_transit', description: 'In transit', location: 'Example Hub' },
      { time: expect.any(String), status: 'in_transit', description: 'Sorted', location: null },
      { time: expect.any(String), status: 'in_transit', description: 'In transit', location: 'Example Hub' },
      { time: ACCEPTED, status: 'accepted', description: 'Parcel received', location: 'Example Depot' },
    ]);
    for (const text of [JSON.stringify(list), JSON.stringify(read)]) {
      expect(text).not.toContain(RECEIVER);
      expect(text).not.toContain('Signatory');
      expect(text).not.toContain('4815');
    }
  });

  it('keeps a scan that names a code in the status and what the parcel needs, in words of its stage', async () => {
    // Synthetic wording: the newest scan says the parcel waits at a pickup point, with the code that collects it.
    const base = stored(17, 'in_transit', { trackingNumber: UPS });
    const waiting = { ...base, current_stage: 'ready_for_pickup', last_status_text: 'Ready, collection code 4815',
      tracking_events: [
        ...base.tracking_events,
        { ...base.tracking_events[1]!, id: `${base.id}-2`, stage: 'ready_for_pickup', description: 'Ready, collection code 4815',
          location: 'Example Locker', occurred_at: ago(0.5), provider_event_id: 'carrier:17:2' },
      ] };
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([waiting]);
    ownParcel(waiting);
    const secret = connect(['parcels:read']);

    const attention = await call(secret, 'list_parcels', { status: 'attention' });
    expect(attention.result!.structuredContent).toMatchObject({ total: 1, parcels: [{ id: waiting.id, status: 'ready_for_pickup', needsAttention: expect.anything() }] });
    const read = await call(secret, 'get_parcel', { parcel: UPS });
    expect(read.result!.structuredContent).toMatchObject({
      status: 'ready_for_pickup', statusText: 'Ready for pickup',
      lastUpdate: { description: 'Ready for pickup', location: 'Example Locker' },
    });
    expect((read.result!.structuredContent!.history as Array<{ status: string; description: string }>)[0])
      .toMatchObject({ status: 'ready_for_pickup', description: 'Ready for pickup', location: 'Example Locker' });
    for (const text of [JSON.stringify(attention), JSON.stringify(read)]) expect(text).not.toContain('4815');
  });

  it('reads a scan the earlier carrier also told once, its other words as also', async () => {
    // A handed-over parcel: the earlier carrier tells the new carrier's scans in its own language, at the same second
    // and a few seconds off, and once a few seconds off in words that show no language, which may be a scan of its own.
    // Synthetic wording.
    const minute = Math.floor(Date.now() / 60_000) * 60_000;
    const at = (hours: number, second: number) => new Date(minute - hours * 3_600_000 + second * 1_000).toISOString();
    const base = stored(9, 'in_transit');
    const event = (id: number, source: string, description: string, occurred: string, location: string | null) => ({
      id: `${base.id}-${id}`, package_id: base.id, stage: 'in_transit', description, location, occurred_at: occurred, provider_event_id: `${source}:9:${id}`,
    });
    const handed = { ...base, carrier: 'yanwen',
      carrier_data: { ...base.carrier_data, original_carrier: 'yanwen', active_tracking_carrier: 'la-poste' },
      tracking_events: [
        { ...base.tracking_events[0]!, provider_event_id: 'yanwen:9:0' },
        event(2, 'la-poste', 'Votre colis est arrivé sur notre site', at(5, 5), 'Example Hub'),
        event(3, 'yanwen', 'Arrived at the delivery facility', at(5, 5), 'Example Hub'),
        event(4, 'la-poste', 'Votre colis est en cours d\'acheminement', at(2, 20), 'Example Hub'),
        event(5, 'yanwen', 'Parcel departed the facility', at(2, 41), null),
        event(6, 'la-poste', 'Votre colis est en cours de traitement', at(3, 10), 'Example Hub'),
        event(7, 'yanwen', 'Import scan', at(3, 30), null),
      ] };
    vi.spyOn(service, 'getOwnedPackage').mockImplementation(async (id) => (id === handed.id ? handed : null));
    const read = await call(connect(['parcels:read']), 'get_parcel', { parcel: handed.id });
    expect(read.result!.structuredContent!.history).toEqual([
      { time: at(2, 20), status: 'in_transit', description: 'Votre colis est en cours d\'acheminement', location: 'Example Hub' },
      { time: at(3, 10), status: 'in_transit', description: 'Votre colis est en cours de traitement', location: 'Example Hub', also: ['Import scan'] },
      { time: at(5, 5), status: 'in_transit', description: 'Votre colis est arrivé sur notre site', location: 'Example Hub' },
      { time: ACCEPTED, status: 'accepted', description: 'Parcel received', location: 'Example Depot' },
    ]);
  });

  it('gives the words told under a scan with their day when that is another one', async () => {
    // A parcel left at the depot, and what its carrier told about it that day and two days later. Synthetic wording.
    const base = stored(8, 'exception');
    const event = (id: number, description: string, occurred: string, relayOf?: number) => ({
      id: `${base.id}-${id}`, package_id: base.id, stage: 'exception', description, location: 'Example Depot', occurred_at: occurred,
      provider_event_id: `gls:8:${id}`, ...relayOf ? { relay_of: `${base.id}-${relayOf}` } : {},
    });
    const kept = { ...base, tracking_events: [
      event(1, 'The address is incomplete.', '2026-12-08T09:00:00.000Z'),
      event(2, 'The parcel is kept at the depot.', '2026-12-08T09:05:00.000Z', 1),
      event(3, 'The recipient has been asked for the address.', '2026-12-10T08:00:00.000Z', 1),
    ] };
    vi.spyOn(service, 'getOwnedPackage').mockImplementation(async (id) => (id === kept.id ? kept : null));
    const read = await call(connect(['parcels:read']), 'get_parcel', { parcel: kept.id });
    expect(read.result!.structuredContent!.history).toEqual([{
      time: '2026-12-08T09:00:00.000Z', status: 'exception', description: 'The address is incomplete.', location: 'Example Depot',
      also: expect.arrayContaining(['The parcel is kept at the depot.', 'The recipient has been asked for the address. (2026-12-10)']),
    }]);
  });

  it('adds parcels from a text for the caller\'s own account, with the write scope only', async () => {
    vi.mocked(addParcelsFromText).mockResolvedValue([
      { trackingNumber: UPS, carrier: 'ups', outcome: 'added', packageId: '7d000000-0000-4000-a000-0000000000aa', jobId: null },
      { trackingNumber: 'SYNTHETIC2', carrier: 'ups', outcome: 'refused', reason: 'not followed' },
    ]);
    const writer = connect(['parcels:write']);
    const answer = await call(writer, 'add_parcels', { text: `Shipped with UPS: ${UPS}`, name: '  Example Shop ', shop: 'amazon.fr' });
    // A text an assistant sends may be a number alone, or name one whose carrier Peek can't tell, as the Add sheet
    // takes a typed one. A known shop's name is kept in its own spelling.
    expect(addParcelsFromText).toHaveBeenCalledExactlyOnceWith(expect.any(SupabaseServiceClient), userId, `Shipped with UPS: ${UPS}`, 'Example Shop', [], {
      trust: 'sent', onWaiting: expect.any(Function), addedBy: { by: 'assistant', assistant: 'claude' }, shop: 'Amazon',
    });
    expect(answer.result!.content![0]!.text).not.toContain('looking for the carrier');
    expect(answer.result!.structuredContent).toEqual({
      parcels: [
        { trackingNumber: UPS, carrier: 'UPS', outcome: 'added', id: '7d000000-0000-4000-a000-0000000000aa' },
        { trackingNumber: 'SYNTHETIC2', carrier: 'UPS', outcome: 'refused', reason: 'not followed' },
      ],
    });
    expect(answer.result!.content![0]!.text).toContain(`${UPS} (UPS): added`);
    // The parcel added, not the one refused, starts unseen and is announced with the assistant's name.
    expect(service.parcelsAddedByAssistant).toHaveBeenCalledExactlyOnceWith(userId, owners.get(secretDigest(writer))!.grantId, ['7d000000-0000-4000-a000-0000000000aa']);

    expect(addParcelsFromText).toHaveBeenCalledTimes(1);
  });

  it('counts each tool call by the kind of assistant, the tool and how it ended, never the account', async () => {
    vi.spyOn(service, 'getOwnedPackage').mockResolvedValue(null);
    const reader = connect(['parcels:read']);
    await call(reader, 'find_carriers', { search: 'UPS' });
    await call(reader, 'get_parcel', { parcel: '7d000000-0000-4000-a000-0000000000ff' });
    await call(reader, 'add_parcels', { text: UPS });
    await mcp(reader, 'tools/list');
    expect(vi.mocked(recordAssistantToolCall).mock.calls).toEqual([
      ['claude', 'find_carriers', 'ok'],
      ['claude', 'get_parcel', 'refused'],
      ['claude', 'add_parcels', 'scope'],
    ]);
    expect(addParcelsFromText).not.toHaveBeenCalled();
  });

  it('counts apart a list or a search that found nothing, and arguments the tool does not take', async () => {
    const reader = connect(['parcels:read']);
    await call(reader, 'list_parcels', { status: 'today' });
    await call(reader, 'find_carriers', { search: 'no carrier is called this' });
    const invalid = (await call(reader, 'get_parcel', { id: UPS })).result!;
    expect(invalid).toMatchObject({ isError: true });
    // What is missing, and that the argument given in its place is none of the tool's.
    expect(invalid.content![0]!.text).toMatch(/parcel: .*get_parcel takes no "id", which changed nothing here: it takes parcel\.$/);
    expect(vi.mocked(recordAssistantToolCall).mock.calls).toEqual([
      ['claude', 'list_parcels', 'empty'],
      ['claude', 'find_carriers', 'empty'],
      ['claude', 'get_parcel', 'invalid'],
    ]);
  });

  it('names an argument the tool does not take beside the answer, rather than dropping it without a word', async () => {
    const reader = connect(['parcels:read']);
    const listed = (await call(reader, 'list_parcels', { filter: 'delivered', _meta: { any: 1 } })).result!;
    expect(listed.structuredContent).toMatchObject({ status: 'active', parcels: [] });
    expect(listed.content!.slice(1)).toEqual([{
      type: 'text', text: 'list_parcels takes no "filter", which changed nothing here: it takes status, sort, search, limit, timeZone.',
    }]);
    const refused = (await call(reader, 'find_carriers', { query: 'UPS' })).result!;
    expect(refused).toMatchObject({ isError: true, content: [
      { text: 'Give a carrier\'s name or country as search, a tracking number as trackingNumber, or both.' },
      { text: 'find_carriers takes no "query", which changed nothing here: it takes search, trackingNumber.' },
    ] });
    // Known arguments say nothing more, nor does the filler some clients send a tool that takes none.
    expect((await call(reader, 'list_parcels', { status: 'all' })).result!.content).toHaveLength(1);
    expect((await call(connect(['parcels:write']), 'amazon_import_steps', { random_string: 'x' })).result!.content).toHaveLength(1);
  });

  it('reports a fault of its own, and tells the assistant what to do rather than the error\'s words', async () => {
    const report = vi.spyOn(observability, 'captureOperationalError').mockReturnValue(null);
    const fault = new SupabaseError('the database said something of its own');
    vi.spyOn(service, 'listAccountPackages').mockRejectedValue(fault);
    const answer = (await call(connect(['parcels:read']), 'list_parcels')).result!;
    expect(answer).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('Try once more in a minute') }] });
    expect(JSON.stringify(answer)).not.toContain('the database said');
    expect(report).toHaveBeenCalledExactlyOnceWith(fault, { component: 'assistants', operation: 'list_parcels' });
    expect(recordAssistantToolCall).toHaveBeenCalledExactlyOnceWith('claude', 'list_parcels', 'failed');
  });

  it('says what to give for a parcel it can\'t find: the ids of those the words fit, or that an id is gone', async () => {
    const lamp = stored(71, 'in_transit', { trackingNumber: 'SYNTHETIC71', label: 'Desk lamp' });
    const shade = stored(72, 'in_transit', { trackingNumber: 'SYNTHETIC72', label: 'Lamp shade' });
    vi.spyOn(service, 'accountTrackingNumbers').mockResolvedValue(new Map());
    vi.spyOn(service, 'getOwnedPackage').mockResolvedValue(null);
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([lamp, shade, stored(73, 'in_transit', { label: 'Shoes' })]);
    const secret = connect(['parcels:read', 'parcels:edit']);
    const refusedFor = async (name: string, parcel: string, by = secret) => {
      const { result } = await call(by, name, { parcel });
      expect(result).toMatchObject({ isError: true });
      return result!;
    };

    const several = await refusedFor('get_parcel', ' lamp ');
    expect(several.structuredContent).toEqual({ parcels: expect.arrayContaining([
      { id: lamp.id, name: 'Desk lamp', trackingNumber: 'SYNTHETIC71' }, { id: shade.id, name: 'Lamp shade', trackingNumber: 'SYNTHETIC72' },
    ]) });
    expect(several.content![0]!.text).toContain('these hold the words "lamp"');
    expect(several.content![0]!.text).toContain(`"Desk lamp", SYNTHETIC71 (${lamp.id})`);
    expect((await refusedFor('archive_parcel', 'desk lamp')).content![0]!.text).toContain('this one holds the words "desk lamp"');
    // Nothing fits: how a parcel is named, and what adds a number.
    const unknown = (await refusedFor('check_parcel', '1Z999AA10123456785')).content![0]!.text;
    expect(unknown).toContain('No such parcel in this Peek account.');
    expect(unknown).toContain('add_parcels follows a number');
    // An id no parcel has any more is not worth asking for again.
    expect((await refusedFor('get_parcel', '7d000000-0000-4000-a000-0000000000ff')).content![0]!.text).toContain('Asking again finds nothing either');
    // A grant that may not see the parcels is told none of their names.
    const blind = await refusedFor('archive_parcel', 'lamp', connect(['parcels:edit']));
    expect(blind).not.toHaveProperty('structuredContent');
    expect(JSON.stringify(blind)).not.toContain('Desk lamp');
  });

  it('says that an order without a number is one, where only a parcel will do', async () => {
    orders({ ...SHOES });
    vi.spyOn(service, 'accountTrackingNumbers').mockResolvedValue(new Map());
    vi.spyOn(service, 'getOwnedPackage').mockResolvedValue(null);
    const secret = connect(['parcels:read', 'parcels:edit']);
    for (const parcel of [SHOES.label, SHOES.id]) {
      expect((await call(secret, 'share_parcel', { parcel })).result).toMatchObject({
        isError: true, content: [{ text: `"${SHOES.label}" is an order without a tracking number, and this takes a parcel: once the shop sends its number, add_order_number makes it one.` }],
      });
    }
  });

  it('says when a number the user follows already is in their archive', async () => {
    vi.mocked(addParcelsFromText).mockResolvedValue([
      { trackingNumber: UPS, carrier: 'ups', outcome: 'known', packageId: ADDED_ID },
      { trackingNumber: 'SYNTHETIC9', carrier: 'ups', outcome: 'known', packageId: '7d000000-0000-4000-a000-0000000000ad' },
    ]);
    vi.mocked(service.archivedAccountPackages).mockResolvedValue(new Set([ADDED_ID]));
    const answer = (await call(connect(['parcels:write']), 'add_parcels', { text: UPS })).result!;
    expect(service.archivedAccountPackages).toHaveBeenCalledExactlyOnceWith(userId, [ADDED_ID, '7d000000-0000-4000-a000-0000000000ad']);
    const [away, listed] = answer.structuredContent!.parcels as Array<Record<string, unknown>>;
    expect(away).toMatchObject({ id: ADDED_ID, outcome: 'known', archived: true });
    expect(listed).not.toHaveProperty('archived');
    expect(answer.content![0]!.text).toContain(`${UPS} (UPS): already followed, in the archive: restore_parcel brings it back\nSYNTHETIC9 (UPS): already followed\n`);
  });

  it('adds parcels with the delivery postcode the assistant gives, and says which took it, never the postcode', async () => {
    // A synthetic DPD Germany number, whose carrier takes a postcode, and UPS's sample, whose carrier takes none.
    const DPD = '09981234567452';
    vi.mocked(addParcelsFromText).mockResolvedValue([
      { trackingNumber: DPD, carrier: 'dpd-de', outcome: 'added', packageId: '7d000000-0000-4000-a000-0000000000ab', jobId: null, postcode: true },
      { trackingNumber: UPS, carrier: 'ups', outcome: 'added', packageId: '7d000000-0000-4000-a000-0000000000ac', jobId: null },
    ]);
    const writer = connect(['parcels:write']);
    const text = `DPD: ${DPD}\nUPS: ${UPS}`;
    const answer = await call(writer, 'add_parcels', { text, postcode: '10115', postcodeCountry: 'DE' });
    expect(addParcelsFromText).toHaveBeenCalledExactlyOnceWith(expect.any(SupabaseServiceClient), userId, text, '', [], {
      trust: 'sent', onWaiting: expect.any(Function), addedBy: { by: 'assistant', assistant: 'claude' }, postcode: { postcode: '10115', country: 'DE' },
    });
    expect(answer.result!.structuredContent).toEqual({ parcels: [
      { trackingNumber: DPD, carrier: 'DPD Germany', outcome: 'added', id: '7d000000-0000-4000-a000-0000000000ab', withPostcode: true },
      { trackingNumber: UPS, carrier: 'UPS', outcome: 'added', id: '7d000000-0000-4000-a000-0000000000ac' },
    ] });
    expect(answer.result!.content![0]!.text).toContain(`${DPD} (DPD Germany): added, with the delivery postcode\n${UPS} (UPS): added\n`);
    expect(JSON.stringify(answer)).not.toContain('10115');
    // An empty postcode is none given, as assistants fill in what they leave out.
    await call(writer, 'add_parcels', { text, carrier: 'dpd-de', postcode: ' ' });
    expect(addParcelsFromText).toHaveBeenLastCalledWith(expect.any(SupabaseServiceClient), userId, text, '', ['dpd-de'], {
      trust: 'named', onWaiting: expect.any(Function), addedBy: { by: 'assistant', assistant: 'claude' },
    });
  });

  it('announces nothing when no parcel was added, and still answers when the announcement fails', async () => {
    vi.mocked(addParcelsFromText).mockResolvedValue([{ trackingNumber: UPS, carrier: 'ups', outcome: 'known', packageId: '7d000000-0000-4000-a000-0000000000aa' }]);
    const writer = connect(['parcels:write']);
    expect((await call(writer, 'add_parcels', { text: UPS })).result!.content![0]!.text).toContain(`${UPS} (UPS): already followed`);
    expect(service.parcelsAddedByAssistant).not.toHaveBeenCalled();

    vi.mocked(addParcelsFromText).mockResolvedValue([{ trackingNumber: UPS, carrier: 'ups', outcome: 'added', packageId: '7d000000-0000-4000-a000-0000000000aa', jobId: null }]);
    vi.mocked(service.parcelsAddedByAssistant).mockRejectedValueOnce(new SupabaseError('Supabase POST request failed (503)', 503));
    expect((await call(writer, 'add_parcels', { text: UPS })).result!.content![0]!.text).toContain(`${UPS} (UPS): added`);
  });

  it('tells the assistant where an Amazon order\'s tracking number is, and never to send its order number', async () => {
    vi.stubEnv('GUIDE_PAGES', 'on');
    const writer = connect(['parcels:write']);
    const tools = (await rpc(await mcp(writer, 'tools/list'))).result!.tools! as Array<{ name: string; description: string }>;
    // For a client that keeps the tools but not the instructions: the app's import, what doing it itself takes, and the
    // tool that says the rest.
    const description = tools.find(({ name }) => name === 'add_parcels')!.description;
    expect(description).toContain('Never send an Amazon order number, and don\'t search the user\'s emails for Amazon orders');
    expect(description).toContain('Your Orders, then Track package');
    expect(description).toContain('The best way to add them is Import from shops, in the Settings of Peek\'s app; doing it yourself takes a browser you can open pages and click in, where the user is signed in to Amazon or can sign in themselves');
    expect(description).toContain('Call amazon_import_steps before you try');
    vi.spyOn(service, 'getAuthAccount').mockResolvedValue({ email: null, emailConfirmed: false, locale: null });
    vi.mocked(addParcelsFromText).mockResolvedValue([]);
    const none = await call(writer, 'add_parcels', { text: 'Your Example Shop order has shipped.' });
    expect(none.result!.structuredContent).toEqual({ parcels: [] });
    const text = none.result!.content![0]!.text;
    expect(text).toContain('Amazon account: Your Orders, then Track package');
    expect(text).toContain('numbers the text labels as a tracking number and a number sent alone as the text');
    expect(text).toContain(`Peek's guide shows where: https://peek.example${guideHref('en', 'amazon-orders')}`);
    expect(text).not.toContain('Claude in Chrome');
  });

  it('answers a text about an Amazon order that holds no number with what the import takes', async () => {
    vi.stubEnv('GUIDE_PAGES', 'on');
    vi.spyOn(service, 'getAuthAccount').mockResolvedValue({ email: null, emailConfirmed: false, locale: null });
    vi.mocked(addParcelsFromText).mockResolvedValue([]);
    const writer = connect(['parcels:write']);
    // An Amazon email, or its order number, in the shape Amazon's help gives: made-up digits.
    for (const text of ['Your Amazon.fr order has shipped and is running late.', 'Order 123-1234567-1234567']) {
      const answer = (await call(writer, 'add_parcels', { text })).result!;
      expect(answer.structuredContent).toEqual({ parcels: [] });
      const told = answer.content![0]!.text;
      expect(told, text).toContain('Amazon\'s emails hold no tracking number');
      expect(told, text).toContain('The best way to bring Amazon orders into Peek is Import from shops');
      expect(told, text).toContain('Doing it yourself takes two things: a browser you can open pages and click in, and the user signed in to Amazon in it, or able to sign in there themselves');
      expect(told, text).toContain('When you have no browser that fits, don\'t start');
      expect(told, text).toContain(`Peek's guide shows where: https://peek.example${guideHref('en', 'amazon-orders')}`);
    }
  });

  it('says what an Amazon import takes and its steps before the assistant tries, and changes nothing', async () => {
    vi.stubEnv('GUIDE_PAGES', 'on');
    vi.spyOn(service, 'getAuthAccount').mockResolvedValue({ email: null, emailConfirmed: false, locale: 'fr' });
    const french = `https://peek.example${guideHref('fr', 'amazon-orders')}`;
    const writer = connect(['parcels:write']);
    const tools = (await rpc(await mcp(writer, 'tools/list'))).result!.tools! as Array<{ name: string; description: string }>;
    expect(tools.find(({ name }) => name === 'amazon_import_steps')!.description)
      .toContain('Call it first whenever the user asks you to import, add or follow their Amazon orders, before you browse, search their emails or call add_parcels');
    const answer = (await call(writer, 'amazon_import_steps', {})).result!;
    const steps = answer.content![0]!.text;
    expect(answer.structuredContent).toEqual({ guide: french, steps });
    // The app's import comes first, then what doing it itself takes, what to tell the user without it, and the steps.
    const order = [
      'only inside the user\'s Amazon account',
      'The best way to bring Amazon orders into Peek is Import from shops, in the Settings of Peek\'s app on iPhone, iPad, Mac and Android',
      'Suggest it first, and offer to do it yourself when you have a browser that fits',
      'Doing it yourself takes two things: a browser you can open pages and click in, and the user signed in to Amazon in it, or able to sign in there themselves',
      'When you have no browser that fits, don\'t start',
      `Give the user Peek's guide, which shows where with pictures: ${french}`,
      'With a browser that fits, open Your Orders',
      'On Amazon, only read: never buy, cancel, return or change anything',
    ].map((words) => steps.indexOf(words));
    expect(order.every((index) => index >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((first, second) => first - second));
    // Which browsers Amazon lets through changes: no product is named and none ruled out, and the assistant stops when
    // Amazon refuses rather than work around it.
    expect(steps).toContain('Judge by what your own tools can do');
    expect(steps).toContain('A browser on the user\'s own computer is the surest; one that runs elsewhere, such as in a cloud, may work, but Amazon often turns those away');
    expect(steps).toContain('When it refuses the sign-in or blocks the page, don\'t retry or work around it: tell the user as below');
    expect(steps).not.toMatch(/chatgpt|claude|codex|\bdots?\b/i);
    expect(steps).toContain('never type their Amazon password or ask for it in the chat');
    // Reading the open tabs doesn't reach the page, nor does a browser the user can't sign in to.
    expect(steps).toContain('reading the tabs the user has open, since each tracking ID is behind its own button; web search and page fetching; and a browser the user can\'t sign in to');
    // An assistant that can't says so, why, and what the user can do, the quickest first, instead of trying.
    expect(steps).toContain('that you can\'t open their Amazon orders from here, and why in a few words (for example, that you have no browser in this chat, or that Amazon refused it)');
    expect(steps).toContain('Import from shops in Peek\'s app; or, without the app, open Your Orders, then Track package on each parcel on its way, and paste each Tracking ID here, for you to add, or into Peek');
    // An assistant that browses the user's Amazon site reads each shipment's carrier and tracking ID, and changes nothing.
    expect(steps).toContain('the Amazon site the user uses (amazon.fr, .de, .it, .es, .co.uk, .nl, .com and so on: every Amazon site works the same way)');
    expect(steps).toContain('at /gp/css/order-history (on amazon.de, for example,');
    expect(steps).toContain('If Amazon asks to sign in, or for a code or a CAPTCHA, ask the user to do it there themselves, and go on once they have');
    expect(steps).toContain('Each package on its way or just delivered has its own Track package button');
    expect(steps).toContain('That page names the carrier after "Delivery By" and shows the "Tracking ID", with labels in the site\'s language');
    // The tracking ID is added whatever its shape; Amazon names the carrier by a name or a code, which the assistant passes on.
    expect(steps).toContain('Send each tracking ID to add_parcels, alone as the text, with the item or "Amazon" as the name: Peek adds it and looks for its carrier');
    expect(steps).toContain('When find_carriers knows the carrier by the name Amazon writes, which may be a code such as VIR_TR, give its id as the carrier in the same call');
    expect(steps).toContain('tell the user Amazon tracks that one only in their Amazon account, with the guide link add_parcels answers with, and that Import from shops follows it');
    expect(steps).toContain('If Amazon turns your browser away or shows an error, or anything else stops you before the end, say which parcels you added and give the next steps above for the rest');
    expect(addParcelsFromText).not.toHaveBeenCalled();
    // Importing is adding: a grant that may only see parcels is asked to sign in again before it starts.
    expect((await call(connect(['parcels:read']), 'amazon_import_steps', {})).result).toMatchObject({ isError: true });
  });

  it('follows a number whose shape Peek can\'t tell with the carrier the assistant names by its id', async () => {
    vi.mocked(addParcelsFromText).mockResolvedValue([
      { trackingNumber: 'SYNTHETIC7', carrier: 'jp-home', outcome: 'added', packageId: '7d000000-0000-4000-a000-0000000000ab', jobId: null },
    ]);
    const writer = connect(['parcels:write']);
    const answer = await call(writer, 'add_parcels', { text: 'SYNTHETIC7', name: 'Sofa', carrier: 'jp-home' });
    expect(addParcelsFromText).toHaveBeenCalledExactlyOnceWith(expect.any(SupabaseServiceClient), userId, 'SYNTHETIC7', 'Sofa', ['jp-home'], { trust: 'named', onWaiting: expect.any(Function), addedBy: { by: 'assistant', assistant: 'claude' } });
    expect(answer.result!.structuredContent).toEqual({
      parcels: [{ trackingNumber: 'SYNTHETIC7', carrier: 'JP HOME', outcome: 'added', id: '7d000000-0000-4000-a000-0000000000ab' }],
    });
    // A name is no id: find_carriers gives it, with the other name it found the carrier by.
    expect((await call(writer, 'add_parcels', { text: 'SYNTHETIC7', carrier: 'VIR_TR' })).result)
      .toMatchObject({ isError: true, content: [{ text: expect.stringContaining('find_carriers') }] });
    expect(addParcelsFromText).toHaveBeenCalledTimes(1);
    const found = (await call(connect(['parcels:read']), 'find_carriers', { search: 'VIR_TR' })).result!.structuredContent;
    expect(found).toMatchObject({ total: 1, carriers: [{ id: 'jp-home', name: 'JP HOME', alsoCalled: 'VIR Transport' }] });
    // An empty carrier is none given.
    await call(writer, 'add_parcels', { text: 'SYNTHETIC7', carrier: ' ' });
    expect(addParcelsFromText).toHaveBeenLastCalledWith(expect.any(SupabaseServiceClient), userId, 'SYNTHETIC7', '', [], { trust: 'sent', onWaiting: expect.any(Function), addedBy: { by: 'assistant', assistant: 'claude' } });
  });

  it('says Peek waits for a shop whose tracking page names no parcel yet', async () => {
    vi.mocked(addParcelsFromText).mockImplementation(async (_service, _user, _text, _label, _carriers, options) => {
      options?.onWaiting?.([{
        id: '7d000000-0000-4000-a000-0000000000ae', platform: 'parcellab', platform_name: 'parcelLab', shop_name: 'H&M',
        label: 'Coat', created_at: '2026-11-26T00:00:00.000Z', expires_at: '2026-12-10T00:00:00.000Z', expired_at: null,
      }]);
      return [];
    });
    const answer = (await call(connect(['parcels:write']), 'add_parcels', { text: 'https://hm.delivery-status.com/?orderNo=x', name: 'Coat' })).result!;
    const waiting = [{ id: '7d000000-0000-4000-a000-0000000000ae', shop: 'H&M', via: 'parcelLab', title: 'Coat', until: '2026-12-10T00:00:00.000Z' }];
    expect(answer.structuredContent).toEqual({ parcels: [], waiting });
    expect(answer.isError).toBeFalsy();
    expect(answer.content![0]!.text).toMatch(/^H&M: the shop's tracking page names no parcel yet/);
    expect(JSON.stringify(answer)).not.toContain('orderNo');
  });

  it('keeps the note given with a shop\'s link that names no parcel yet, and sets the order\'s wait no end', async () => {
    vi.mocked(addParcelsFromText).mockImplementation(async (_service, _user, _text, _label, _carriers, options) => {
      options?.onWaiting?.([{
        id: '7d000000-0000-4000-a000-0000000000ae', platform: 'parcellab', platform_name: 'parcelLab', shop_name: 'H&M', order_id: SHOES.id,
        label: 'Coat', created_at: '2026-11-26T00:00:00.000Z', expires_at: '2026-12-10T00:00:00.000Z', expired_at: null,
      }]);
      return [];
    });
    const answer = (await call(connect(['parcels:write']), 'add_parcels', { text: 'https://hm.delivery-status.com/?orderNo=x', name: 'Coat', note: ' Size 42 ' })).result!;
    expect(vi.mocked(addParcelsFromText).mock.calls[0]![5]).toMatchObject({ orderNote: 'Size 42' });
    expect(answer.structuredContent).toEqual({ parcels: [], waiting: [{ id: '7d000000-0000-4000-a000-0000000000ae', shop: 'H&M', via: 'parcelLab', title: 'Coat', order: SHOES.id }] });
    expect(answer.content![0]!.text).not.toContain('14 days');
  });

  it('adds a number whose carrier Peek can\'t tell, and says it is looking for the carrier', async () => {
    vi.mocked(addParcelsFromText).mockResolvedValue([
      { trackingNumber: 'SYNTHETIC8', carrier: 'unknown', outcome: 'added', packageId: '7d000000-0000-4000-a000-0000000000ac', jobId: null },
      { trackingNumber: 'SYNTHETIC9', carrier: 'unknown', outcome: 'known', packageId: '7d000000-0000-4000-a000-0000000000ad' },
    ]);
    const answer = (await call(connect(['parcels:write']), 'add_parcels', { text: 'Tracking ID: SYNTHETIC8, SYNTHETIC9' })).result!;
    expect(answer.structuredContent).toMatchObject({ parcels: [{ carrier: 'Unknown carrier', outcome: 'added' }, { carrier: 'Unknown carrier', outcome: 'known' }] });
    expect(answer.content![0]!.text).toContain('SYNTHETIC8 (Unknown carrier): added');
    expect(answer.content![0]!.text).toContain('Peek is looking for the carrier of the parcels added under "Unknown carrier"');
    // One followed already is not being looked for anew.
    vi.mocked(addParcelsFromText).mockResolvedValue([
      { trackingNumber: 'SYNTHETIC9', carrier: 'unknown', outcome: 'known', packageId: '7d000000-0000-4000-a000-0000000000ad' },
    ]);
    expect((await call(connect(['parcels:write']), 'add_parcels', { text: 'SYNTHETIC9' })).result!.content![0]!.text).not.toContain('looking for the carrier');
  });


  it('keeps an order without a number for the caller\'s own account, once a title, with the write scope only', async () => {
    const request = orders();
    const writer = connect(['parcels:write']);
    const kept = await call(writer, 'keep_order', { title: '  Shoes from Example Shop ', note: 'Size 42' });
    expect(kept.result!.structuredContent).toEqual({ order: { id: SHOES.id, title: SHOES.label, note: 'Size 42' }, outcome: 'kept' });
    expect(kept.result!.content![0]!.text).toContain('give it with add_order_number');
    expect(request).toHaveBeenCalledWith('/rest/v1/rpc/keep_account_order', {
      method: 'POST', body: { p_user_id: userId, p_label: 'Shoes from Example Shop', p_note: 'Size 42', p_shop_name: null, p_ordered_on: null, p_stage: null },
    });
    // An assistant that calls again keeps no second order of that title.
    const again = await call(writer, 'keep_order', { title: 'shoes from example shop' });
    // Kept before, it says what it holds only to a grant that may read.
    expect(again.result!.structuredContent).toEqual({ order: { id: SHOES.id, title: SHOES.label }, outcome: 'known' });
    expect(vi.mocked(recordParcelOrder).mock.calls).toEqual([['kept', 'assistant']]);
    const reader = await call(connect(['parcels:read']), 'keep_order', { title: 'Lamp' });
    expect(reader.result).toMatchObject({ isError: true });
    expect(request.mock.calls.filter(([path]) => path === '/rest/v1/rpc/keep_account_order')).toHaveLength(1);
  });

  it('gives an order kept without a note the one given with its title again, and leaves a note it has', async () => {
    orders({ ...SHOES, note: null });
    const writer = connect(['parcels:read', 'parcels:write']);
    const given = await call(writer, 'keep_order', { title: SHOES.label, note: 'Gift for Sam' });
    expect(given.result!.structuredContent).toMatchObject({ order: { id: SHOES.id, note: 'Gift for Sam' }, outcome: 'updated' });
    const again = await call(writer, 'keep_order', { title: SHOES.label, note: 'Another note' });
    expect(again.result!.structuredContent).toMatchObject({ order: { id: SHOES.id, note: 'Gift for Sam' }, outcome: 'known' });
  });

  it('keeps an order with its shop, the day it was ordered and its stage, and moves its stage along', async () => {
    const request = orders();
    const writer = connect(['parcels:read', 'parcels:write', 'parcels:edit']);
    const kept = await call(writer, 'keep_order', { title: 'Desk lamp', shop: ' temu ', ordered: '2026-12-01', stage: 'preparing' });
    // A known shop is kept in its own spelling.
    expect(request).toHaveBeenCalledWith('/rest/v1/rpc/keep_account_order', {
      method: 'POST', body: { p_user_id: userId, p_label: 'Desk lamp', p_note: null, p_shop_name: 'Temu', p_ordered_on: '2026-12-01', p_stage: 'preparing' },
    });
    const id = '7e000000-0000-4000-a000-000000000001';
    expect(kept.result!.structuredContent).toEqual({
      order: { id, title: 'Desk lamp', note: null, shop: 'Temu', ordered: '2026-12-01', stage: 'preparing' }, outcome: 'kept',
    });
    const shipped = await call(writer, 'update_order', { order: 'desk lamp', stage: 'shipped', shop: 'Corner Lamp Shop' });
    expect(shipped.result!.structuredContent).toEqual({
      order: { id, title: 'Desk lamp', note: null, shop: 'Corner Lamp Shop', ordered: '2026-12-01', stage: 'shipped' },
    });
    expect(request).toHaveBeenCalledWith(expect.stringContaining('/rest/v1/parcel_orders?'), expect.objectContaining({
      method: 'PATCH', body: { shop_name: 'Corner Lamp Shop', stage: 'shipped', stage_at: expect.any(String) },
    }));
    const nothing = await call(writer, 'update_order', { order: id });
    expect(nothing.result).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('Nothing to change') }] });
    // Delivered, it lists with the parcels delivered.
    await call(writer, 'update_order', { order: id, stage: 'delivered' });
    const listed = async (status: string) => (await call(writer, 'list_parcels', { status })).result!.structuredContent as { orders?: unknown[] };
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([]);
    expect((await listed('active')).orders ?? []).toEqual([]);
    expect((await listed('delivered')).orders).toMatchObject([{ id, stage: 'delivered' }]);
    // The edit scope changes an order; the write scope alone keeps one.
    const writeOnly = await call(connect(['parcels:write']), 'update_order', { order: id, stage: 'cancelled' });
    expect(writeOnly.result).toMatchObject({ isError: true });
  });

  it('names the day an order was placed as the tool does when it can\'t be one', async () => {
    orders({ ...SHOES });
    const writer = connect(['parcels:write', 'parcels:edit']);
    expect((await call(writer, 'keep_order', { title: 'Lamp', ordered: '2019-02-30' })).result).toMatchObject({
      isError: true, content: [{ text: 'Not kept: ordered must be a recent day, as YYYY-MM-DD.' }],
    });
    expect((await call(writer, 'update_order', { order: SHOES.id, ordered: '2019-01-01' })).result).toMatchObject({
      isError: true, content: [{ text: 'Not changed: ordered must be a recent day, as YYYY-MM-DD.' }],
    });
  });

  it('keeps an order under its shop\'s number, and answers the order an import kept under it already', async () => {
    // The app's import kept the order under its first item's name, with its number and nothing else.
    const imported = { id: '7e000000-0000-4000-a000-000000000001', label: 'Tapis de yoga', note: null, created_at: ADDED,
      shop_name: 'Amazon', shop_order: '402-0000000-0000081', stage: 'ordered' };
    const request = orders(imported);
    const writer = connect(['parcels:read', 'parcels:write', 'parcels:edit']);
    const same = await call(writer, 'keep_order', {
      title: 'Comics and games', note: 'Locker pickup', shop: 'Amazon', orderNumber: ' 402-0000000-0000081 ', ordered: '2026-12-18',
    });
    expect(request).toHaveBeenCalledWith('/rest/v1/rpc/keep_account_order', {
      method: 'POST', body: {
        p_user_id: userId, p_label: 'Comics and games', p_note: 'Locker pickup', p_shop_name: 'Amazon', p_ordered_on: '2026-12-18',
        p_stage: null, p_shop_order: '402-0000000-0000081',
      },
    });
    expect(same.result!.structuredContent).toEqual({
      order: {
        id: imported.id, title: 'Tapis de yoga', note: 'Locker pickup', shop: 'Amazon', orderNumber: '402-0000000-0000081',
        ordered: '2026-12-18', stage: 'ordered',
      },
      outcome: 'known',
    });
    expect(same.result!.content![0]!.text).toContain('rename_parcel gives it the title "Comics and games"');
    expect(vi.mocked(recordParcelOrder).mock.calls).toEqual([['matched', 'assistant']]);
    // Another number is another order; a number without a digit is refused.
    const other = await call(writer, 'keep_order', { title: 'Desk lamp', shop: 'Amazon', orderNumber: '402-0000000-0000082' });
    expect(other.result!.structuredContent).toMatchObject({ order: { title: 'Desk lamp', orderNumber: '402-0000000-0000082' }, outcome: 'kept' });
    const refused = await call(writer, 'keep_order', { title: 'Mug', orderNumber: 'ABCDE' });
    expect(refused.result).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('orderNumber must be') }] });
    // update_order gives an order its number, or forgets it.
    const given = await call(writer, 'update_order', { order: 'desk lamp', orderNumber: '402-0000000-0000083' });
    expect(given.result!.structuredContent).toMatchObject({ order: { orderNumber: '402-0000000-0000083' } });
    const forgot = await call(writer, 'update_order', { order: 'desk lamp', forget: ['orderNumber'] });
    expect((forgot.result!.structuredContent as { order: Record<string, unknown> }).order.orderNumber).toBeUndefined();
  });

  it('gives an order its one number by its id or its title, and the parcel takes its place', async () => {
    orders({ ...SHOES });
    vi.mocked(addParcelsFromText).mockResolvedValue([
      { trackingNumber: UPS, carrier: 'ups', outcome: 'added', packageId: ADDED_ID, jobId: null, order: SHOES.id },
    ]);
    const writer = connect(['parcels:write']);
    const answer = await call(writer, 'add_order_number', { order: ' shoes from example shop', trackingNumber: UPS });
    expect(addParcelsFromText).toHaveBeenCalledExactlyOnceWith(expect.any(SupabaseServiceClient), userId, UPS, '', [], {
      trust: 'sent', addedBy: { by: 'assistant', assistant: 'claude' }, order: { id: SHOES.id },
    });
    expect(answer.result!.structuredContent).toEqual({
      parcel: { trackingNumber: UPS, carrier: 'UPS', outcome: 'added', id: ADDED_ID },
      order: { id: SHOES.id, title: SHOES.label, filled: true },
    });
    expect(answer.result!.content![0]!.text).toContain(`${UPS} (UPS): added, in the place of the order "Shoes from Example Shop".`);
    expect(service.parcelsAddedByAssistant).toHaveBeenCalledExactlyOnceWith(userId, owners.get(secretDigest(writer))!.grantId, [ADDED_ID]);
    expect(vi.mocked(recordParcelOrder).mock.calls).toEqual([['numbered', 'assistant']]);

    vi.mocked(addParcelsFromText).mockResolvedValue([{ trackingNumber: UPS, carrier: 'ups', outcome: 'known', packageId: ADDED_ID }]);
    const known = await call(writer, 'add_order_number', { order: SHOES.id, trackingNumber: UPS, carrier: 'ups' });
    expect(vi.mocked(addParcelsFromText).mock.lastCall?.[5]).toMatchObject({ trust: 'named', order: { id: SHOES.id } });
    expect(known.result!.content![0]!.text).toContain('already followed; the order "Shoes from Example Shop" stays.');
    expect(recordParcelOrder).toHaveBeenCalledTimes(1);

    vi.mocked(addParcelsFromText).mockResolvedValue([{ trackingNumber: UPS, carrier: 'ups', outcome: 'known', packageId: ADDED_ID, order: SHOES.id }]);
    const joined = await call(writer, 'add_order_number', { order: SHOES.id, trackingNumber: UPS });
    expect(joined.result!.structuredContent).toMatchObject({ parcel: { outcome: 'known', id: ADDED_ID }, order: { id: SHOES.id, filled: true } });
    expect(joined.result!.content![0]!.text).toContain('already followed, in the place of the order "Shoes from Example Shop".');
    expect(vi.mocked(recordParcelOrder).mock.lastCall).toEqual(['joined', 'assistant']);
    expect(service.parcelsAddedByAssistant).toHaveBeenCalledTimes(1);
  });

  it('tells a grant that may not read nothing an order or a parcel holds that it did not say itself', async () => {
    const held = { ...SHOES, note: 'Hide from Sam', shop_name: 'Example Shop', shop_order: 'AB-1234-5678', stage: 'preparing' };
    const parcel = {
      ...stored(41, 'in_transit', { trackingNumber: UPS }), package_notes: { body: 'Hide from Sam' },
      package_files: [{ id: '8e000000-0000-4000-a000-000000000001', name: 'Example receipt.pdf', content_type: 'application/pdf', size: 1234, created_at: ADDED }],
    };
    ownParcel(parcel);
    const editor = connect(['parcels:write', 'parcels:edit']);
    for (const [tool, args] of [
      ['keep_order', { title: held.label }], ['rename_parcel', { parcel: held.label, name: held.label }], ['update_order', { order: held.id, stage: 'ordered' }],
      ['archive_parcel', { parcel: held.label }], ['restore_parcel', { parcel: held.id }],
    ] as const) {
      orders({ ...held });
      const { result } = await call(editor, tool, args);
      expect(result!.isError, tool).toBeFalsy();
      expect(result!.structuredContent, tool).toMatchObject({ order: { id: held.id, title: held.label } });
      expect(JSON.stringify(result), tool).not.toMatch(/Hide from Sam|AB-1234-5678|preparing/);
    }
    const file = await call(editor, 'remove_parcel_file', { parcel: UPS, file: 'Invoice.pdf' });
    expect(file.result).toMatchObject({ isError: true, content: [{ text: 'No one file on this parcel\'s note is "Invoice.pdf".' }] });
    const wrong = await call(editor, 'delete_parcel', { parcel: parcel.id, trackingNumber: 'SYNTHETIC42' });
    expect(wrong.result).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('that is not this parcel\'s tracking number') }] });
    expect(JSON.stringify([file, wrong])).not.toMatch(/Example receipt|1Z999/);
  });

  it('gives an order no number on a guess: one number a call, and the orders listed when none is the one named', async () => {
    orders({ ...SHOES });
    const writer = connect(['parcels:write']);
    const two = await call(writer, 'add_order_number', { order: SHOES.label, trackingNumber: `${UPS}\n1Z999AA10123456793` });
    expect(two.result).toMatchObject({ isError: true, content: [{ text: 'An order takes one tracking number: give one number a call.' }] });
    const none = await call(writer, 'add_order_number', { order: SHOES.label, trackingNumber: 'next week' });
    expect(none.result).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('No tracking number found') }] });
    const other = await call(connect(['parcels:read', 'parcels:write']), 'add_order_number', { order: 'Boots', trackingNumber: UPS });
    expect(other.result).toMatchObject({
      isError: true,
      content: [{ text: `No one order is "Boots". The user's orders without a tracking number: "${SHOES.label}" (${SHOES.id}).` }],
      structuredContent: { orders: [{ id: SHOES.id, title: SHOES.label, note: 'Size 42' }] },
    });
    // A token that may add parcels and not read them is told of no order it didn't name.
    const unread = await call(writer, 'add_order_number', { order: 'Boots', trackingNumber: UPS });
    expect(unread.result).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('No one order is "Boots". Give the id') }] });
    expect(JSON.stringify(unread.result)).not.toContain(SHOES.label);
    expect(JSON.stringify(unread.result)).not.toContain(SHOES.id);
    expect(addParcelsFromText).not.toHaveBeenCalled();
  });

  it('gives an order the one number a shop\'s link leads to, as add_parcels reads it', async () => {
    orders({ ...SHOES });
    const writer = connect(['parcels:write']);
    const link = 'https://hm.delivery-status.com/pl/?orderNo=9900000000001&s=0000aaaa1111bbbb2222cccc3333dddd';
    const [number] = trackingNumbersInText(UPS);
    const page = vi.spyOn(shopLinks, 'shopLinkNumbers').mockResolvedValue({ numbers: [number!], unresolved: [] });
    vi.mocked(addParcelsFromText).mockResolvedValue([{ trackingNumber: UPS, carrier: 'ups', outcome: 'added', packageId: ADDED_ID, jobId: null, order: SHOES.id }]);
    expect((await call(writer, 'add_order_number', { order: SHOES.label, trackingNumber: link })).result!.structuredContent)
      .toMatchObject({ parcel: { outcome: 'added' }, order: { filled: true } });
    expect(vi.mocked(addParcelsFromText).mock.lastCall![2]).toBe(link);
    // Not shipped yet: the order stays, and no second one is kept for the link.
    vi.mocked(addParcelsFromText).mockClear();
    page.mockResolvedValue({ numbers: [], unresolved: [{ platform: 'parcellab', shop: 'hm', reason: 'no_tracking_yet', link: { platform: 'parcellab', shop: 'hm', url: link } }] });
    expect((await call(writer, 'add_order_number', { order: SHOES.label, trackingNumber: link })).result)
      .toMatchObject({ isError: true, content: [{ text: expect.stringContaining('names no parcel yet') }] });
    expect(addParcelsFromText).not.toHaveBeenCalled();
  });

  it('names itself after the site and what it does, and Parcel Tracker alone where the site sets no name', async () => {
    vi.stubEnv('SITE_NAME', '');
    const reader = connect(['parcels:read']);
    const started = await mcp(reader, 'initialize', { protocolVersion: LATEST_PROTOCOL_VERSION, capabilities: {}, clientInfo: { name: 'example-client', version: '1.0.0' } });
    const initialized = (await rpc(started)).result! as { serverInfo: unknown; instructions: string };
    expect(initialized.serverInfo).toMatchObject({ name: 'parcel-tracker', title: 'Parcel Tracker' });
    expect(serverName('Colis à suivre')).toBe('colis-a-suivre');
    expect(serverName('…')).toBe('parcel-tracker');
  });

  it('names no guide on a site that serves none', async () => {
    vi.stubEnv('GUIDE_PAGES', '');
    const writer = connect(['parcels:write']);
    const started = await mcp(writer, 'initialize', { protocolVersion: LATEST_PROTOCOL_VERSION, capabilities: {}, clientInfo: { name: 'example-client', version: '1.0.0' } });
    const { instructions } = (await rpc(started)).result! as { instructions: string };
    expect(instructions).not.toContain('guide');
    const steps = (await call(writer, 'amazon_import_steps', {})).result!;
    expect(steps.structuredContent).toMatchObject({ guide: null });
    expect(steps.content![0]!.text).toContain('tell the user Amazon tracks that one only in their Amazon account, and that Import from shops follows it. If Amazon turns your browser away');
    expect(steps.content![0]!.text).not.toContain('guide');
    vi.mocked(addParcelsFromText).mockResolvedValue([]);
    const none = await call(writer, 'add_parcels', { text: 'Your Example Shop order has shipped.' });
    expect(none.result!.content![0]!.text).toMatch(/Your Orders, then Track package\.$/);
    vi.mocked(addParcelsFromText).mockResolvedValue([{ trackingNumber: 'TBA999999999980', carrier: 'amazon-logistics', outcome: 'refused' as const, reason: amazonAccountMessage() }]);
    const refused = await call(writer, 'add_parcels', { text: 'Tracking ID: TBA999999999980' });
    expect(refused.result!.structuredContent).toMatchObject({ parcels: [{ reason: AMAZON_ACCOUNT_MESSAGE }] });
  });

  it('links the Amazon guide in the language the account last used, read once a request', async () => {
    vi.stubEnv('GUIDE_PAGES', 'on');
    const auth = vi.spyOn(service, 'getAuthAccount').mockResolvedValue({ email: null, emailConfirmed: false, locale: 'de-CH' });
    const english = `https://peek.example${guideHref('en', 'amazon-orders')}`;
    const german = `https://peek.example${guideHref('de', 'amazon-orders')}`;
    expect(german).not.toBe(english);
    const writer = connect(['parcels:write']);
    vi.mocked(addParcelsFromText).mockResolvedValue([]);
    expect((await call(writer, 'add_parcels', { text: 'Your Example Shop order has shipped.' })).result!.content![0]!.text).toContain(german);
    // Synthetic Amazon numbers, as the public routes' tests use.
    vi.mocked(addParcelsFromText).mockResolvedValue(['TBA999999999980', 'TBA999999999998'].map((trackingNumber) => (
      { trackingNumber, carrier: 'amazon-logistics', outcome: 'refused' as const, reason: amazonAccountMessage() })));
    const refused = await call(writer, 'add_parcels', { text: 'Tracking IDs: TBA999999999980, TBA999999999998' });
    const reasons = (refused.result!.structuredContent!.parcels as Array<{ reason: string }>).map(({ reason }) => reason);
    expect(reasons).toEqual(Array(2).fill(amazonAccountMessage().replace(english, german)));
    expect(auth).toHaveBeenCalledTimes(2);
  });

  it('answers a call outside the token\'s scopes with the challenge that asks for a new sign-in', async () => {
    const list = vi.spyOn(service, 'listAccountPackages').mockResolvedValue([]);
    const owned = vi.spyOn(service, 'getOwnedPackage').mockResolvedValue(null);
    const archive = vi.spyOn(service, 'setAccountPackageArchived').mockResolvedValue(true);
    const update = vi.spyOn(service, 'updateAccountPackage').mockResolvedValue(true);
    const change = vi.spyOn(service, 'changeAccountPackageCarrier').mockResolvedValue(true);
    const note = vi.spyOn(service, 'setAccountPackageNote').mockResolvedValue(true);
    const challenge = (description: string) => 'Bearer resource_metadata="https://peek.example/.well-known/oauth-protected-resource/mcp", '
      + `scope="parcels:read parcels:write parcels:edit", error="insufficient_scope", error_description="${description}"`;
    const reader = connect(['parcels:read']);
    const writes = [['add_parcels', { text: UPS }]] as const;
    const edits = [
      ['archive_parcel', { parcel: UPS }], ['restore_parcel', { parcel: UPS }], ['rename_parcel', { parcel: UPS, name: 'Sofa' }],
      ['change_carrier', { parcel: UPS, carrier: 'dhl' }], ['set_parcel_notifications', { parcel: UPS, notifications: false }],
      ['set_parcel_note', { parcel: UPS, note: 'Size 42' }], ['add_parcel_file', { parcel: UPS, link: 'https://files.example/receipt.pdf' }],
      ['remove_parcel_file', { parcel: UPS, file: 'receipt.pdf' }], ['remove_email_note', { parcel: UPS }],
      ['share_parcel', { parcel: UPS }], ['stop_sharing_parcel', { parcel: UPS }], ['remove_order', { order: 'Shoes' }],
      ['delete_parcel', { parcel: UPS, trackingNumber: UPS }], ['answer_same_parcel', { parcel: UPS, answer: 'merge' }],
      ['stop_shop_wait', { wait: '7d000000-0000-4000-a000-0000000000b1' }],
    ] as const;
    for (const era of ['legacy', 'modern'] as const) {
      for (const [name, args] of writes) {
        expect((await call(reader, name, args, era)).result).toMatchObject({
          isError: true,
          content: [{ type: 'text', text: expect.stringContaining('allow it to add parcels') }],
          _meta: { 'mcp/www_authenticate': [challenge('This connection may not add parcels')] },
        });
      }
      for (const [name, args] of edits) {
        expect((await call(reader, name, args, era)).result).toMatchObject({
          isError: true,
          content: [{ type: 'text', text: expect.stringContaining('allow it to change their name, note, shop, carrier or notifications, share them') }],
          _meta: { 'mcp/www_authenticate': [challenge('This connection may not edit, archive or delete parcels')] },
        });
      }
    }
    // A grant that may see and add parcels, as those made before editing had a scope of its own, may not edit, archive or delete them.
    const earlier = connect(['parcels:read', 'parcels:write']);
    for (const [name, args] of edits) {
      expect((await call(earlier, name, args)).result).toMatchObject({
        isError: true, _meta: { 'mcp/www_authenticate': [challenge('This connection may not edit, archive or delete parcels')] },
      });
    }
    expect(owned).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
    expect(change).not.toHaveBeenCalled();
    expect(note).not.toHaveBeenCalled();
    const writer = connect(['parcels:write']);
    const reads = [
      ['list_parcels', {}], ['get_parcel', { parcel: UPS }], ['check_parcel', { parcel: UPS }], ['find_carriers', { search: 'UPS' }],
      ['report_tracking_difference', { parcel: UPS, differs: ['status'], what: 'ups.com says delivered' }],
    ] as const;
    for (const [name, args] of reads) {
      expect((await call(writer, name, args)).result).toMatchObject({
        isError: true,
        _meta: { 'mcp/www_authenticate': [challenge('This connection may not see parcels')] },
      });
    }
    expect(addParcelsFromText).not.toHaveBeenCalled();
    expect(list).not.toHaveBeenCalled();
    expect(archive).not.toHaveBeenCalled();
    // A tool Peek doesn't have is still a protocol error.
    expect((await call(reader, 'empty_trash', { parcel: UPS })).error).toMatchObject({ code: -32602 });
  });

  it('masks the embedded postcode in a C Chez Vous parcel detail', async () => {
    const parcel = { ...stored(4, 'in_transit', { trackingNumber: 'ABCDEFGHIJK54321' }), carrier: 'c-chez-vous' };
    vi.spyOn(service, 'getOwnedPackage').mockResolvedValue(parcel);
    const read = await call(connect(['parcels:read']), 'get_parcel', { parcel: parcel.id });
    expect(read.result!.structuredContent).toMatchObject({ id: parcel.id, trackingNumber: 'ABCDEFGHIJK•••••' });
    expect(JSON.stringify(read)).not.toContain('54321');
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([parcel]);
    const list = await call(connect(['parcels:read']), 'list_parcels', { search: '54321' });
    expect(list.result!.structuredContent).toMatchObject({ total: 0 });
  });

  it('reads and archives only the caller\'s own parcels, by id or by tracking number', async () => {
    const parcel = stored(4, 'in_transit', { trackingNumber: UPS });
    const known = vi.spyOn(service, 'accountTrackingNumbers').mockResolvedValue(new Map([[UPS, parcel.id]]));
    const owned = vi.spyOn(service, 'getOwnedPackage').mockImplementation(async (id, owner) => (id === parcel.id && owner === userId ? parcel : null));
    const archive = vi.spyOn(service, 'setAccountPackageArchived').mockResolvedValue(true);
    const secret = connect(['parcels:read', 'parcels:edit']);

    const read = await call(secret, 'get_parcel', { parcel: parcel.id.toUpperCase() });
    expect(read.result!.structuredContent).toMatchObject({ id: parcel.id, trackingNumber: UPS, status: 'in_transit' });
    expect((read.result!.structuredContent!.history as Array<{ status: string }>).map((event) => event.status)).toEqual(['in_transit', 'accepted']);
    expect(JSON.stringify(read)).not.toContain(RECEIVER);

    expect((await call(secret, 'archive_parcel', { parcel: ` ${UPS.toLowerCase()} ` })).result!.structuredContent).toEqual({ id: parcel.id, archived: true });
    expect(known).toHaveBeenCalledWith(userId, [UPS]);
    expect(owned).toHaveBeenCalledWith(parcel.id, userId);
    expect(archive).toHaveBeenCalledExactlyOnceWith(userId, parcel.id, true);

    const elsewhere = await call(secret, 'get_parcel', { parcel: '7d000000-0000-4000-a000-0000000000ff' });
    expect(elsewhere.result).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('No such parcel or order in this Peek account.') }] });
    const other = await call(connect(['parcels:read', 'parcels:edit'], otherUser), 'archive_parcel', { parcel: parcel.id });
    expect(other.result).toMatchObject({ isError: true });
    expect(archive).toHaveBeenCalledTimes(1);
  });

  /** One parcel of the caller's, found by its id or tracking number; any other account's call finds nothing. */
  function ownParcel(parcel: Omit<ReturnType<typeof stored>, 'dpd_postcode'> & { dpd_postcode: string | null }) {
    vi.spyOn(service, 'accountTrackingNumbers').mockImplementation(async (owner, numbers) => (
      new Map(owner === userId && numbers.includes(parcel.tracking_number) ? [[parcel.tracking_number, parcel.id]] : [])
    ));
    return vi.spyOn(service, 'getOwnedPackage').mockImplementation(async (id, owner) => (id === parcel.id && owner === userId ? parcel : null));
  }

  function otherAccount(): string {
    return connect(['parcels:read', 'parcels:write', 'parcels:edit'], otherUser);
  }

  it('restores an archived parcel within the account\'s limit', async () => {
    const parcel = stored(5, 'delivered', { trackingNumber: UPS, archived: true });
    ownParcel(parcel);
    const restore = vi.spyOn(service, 'setAccountPackageArchived').mockResolvedValue(true);
    const secret = connect(['parcels:read', 'parcels:edit']);

    expect((await call(secret, 'restore_parcel', { parcel: UPS })).result!.structuredContent).toEqual({ id: parcel.id, archived: false });
    expect(restore).toHaveBeenCalledExactlyOnceWith(userId, parcel.id, false);

    restore.mockRejectedValueOnce(new SupabaseError('Parcel limit reached', 400, 'P0001'));
    expect((await call(secret, 'restore_parcel', { parcel: parcel.id })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('as many parcels as it may') }],
    });
    expect((await call(otherAccount(), 'restore_parcel', { parcel: parcel.id })).result).toMatchObject({ isError: true });
    expect(restore).toHaveBeenCalledTimes(2);
  });

  it('leaves a parcel on the list as it is when asked to restore it', async () => {
    const parcel = stored(6, 'in_transit');
    ownParcel(parcel);
    const restore = vi.spyOn(service, 'setAccountPackageArchived').mockResolvedValue(true);
    const answered = await call(connect(['parcels:edit']), 'restore_parcel', { parcel: parcel.id });
    expect(answered.result!.structuredContent).toEqual({ id: parcel.id, archived: false });
    expect(restore).not.toHaveBeenCalled();
  });

  it('renames the caller\'s own parcel, or clears its name', async () => {
    const parcel = stored(7, 'in_transit', { trackingNumber: UPS });
    ownParcel(parcel);
    const update = vi.spyOn(service, 'updateAccountPackage').mockResolvedValue(true);
    const secret = connect(['parcels:edit']);

    expect((await call(secret, 'rename_parcel', { parcel: UPS, name: '  Sofa  ' })).result!.structuredContent).toEqual({ id: parcel.id, name: 'Sofa' });
    expect(update).toHaveBeenLastCalledWith(userId, parcel.id, { label: 'Sofa' });
    expect((await call(secret, 'rename_parcel', { parcel: parcel.id, name: '' })).result!.structuredContent).toEqual({ id: parcel.id, name: null });
    expect(update).toHaveBeenLastCalledWith(userId, parcel.id, { label: '' });
    // Characters as the app counts them: 80 emoji are a name, 81 are not.
    expect((await call(secret, 'rename_parcel', { parcel: parcel.id, name: '📦'.repeat(80) })).result!.structuredContent).toMatchObject({ id: parcel.id });
    expect((await call(secret, 'rename_parcel', { parcel: parcel.id, name: '📦'.repeat(81) })).result).toMatchObject({
      isError: true, content: [{ text: 'Parcel names can be at most 80 characters' }],
    });
    expect(update).toHaveBeenCalledTimes(3);
    // A name the reader gives keeps a parcel an email added to verify (toVerify.ts).
    expect(service.clearToVerify).toHaveBeenCalledTimes(3);
    expect(service.clearToVerify).toHaveBeenLastCalledWith(userId, parcel.id);

    orders();
    expect((await call(otherAccount(), 'rename_parcel', { parcel: parcel.id, name: 'Mine' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('No such parcel or order in this Peek account.') }],
    });
    expect(update).toHaveBeenCalledTimes(3);
    expect(service.clearToVerify).toHaveBeenCalledTimes(3);
  });

  it('changes the shop of the caller\'s own parcel, or forgets it, and leaves its stage to its carrier', async () => {
    const parcel = stored(9, 'in_transit', { trackingNumber: UPS });
    ownParcel(parcel);
    orders();
    const update = vi.spyOn(service, 'updateAccountPackage').mockResolvedValue(true);
    const secret = connect(['parcels:edit']);

    // A known shop is kept in its own spelling.
    const named = (await call(secret, 'update_order', { order: UPS, shop: ' amazon.fr ' })).result!;
    expect(named.structuredContent).toEqual({ parcel: { id: parcel.id, shop: 'Amazon' } });
    expect(update).toHaveBeenLastCalledWith(userId, parcel.id, { shop_name: 'Amazon' });
    expect(service.clearToVerify).toHaveBeenLastCalledWith(userId, parcel.id);
    expect((await call(secret, 'update_order', { order: parcel.id, shop: '' })).result!.structuredContent)
      .toEqual({ parcel: { id: parcel.id, shop: null } });
    expect(update).toHaveBeenLastCalledWith(userId, parcel.id, { shop_name: null });
    // A parcel's stage is its carrier's.
    expect((await call(secret, 'update_order', { order: UPS, shop: 'Temu', stage: 'delivered' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('its stage comes from its carrier\'s scans') }],
    });
    expect((await call(secret, 'update_order', { order: UPS })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('Nothing to change') }],
    });
    expect((await call(otherAccount(), 'update_order', { order: parcel.id, shop: 'Mine' })).result).toMatchObject({ isError: true });
    expect(update).toHaveBeenCalledTimes(2);
  });

  it('writes the private note on the caller\'s own parcel, replaces it, or deletes it', async () => {
    const parcel = stored(8, 'in_transit', { trackingNumber: UPS });
    ownParcel(parcel);
    const write = vi.spyOn(service, 'setAccountPackageNote').mockResolvedValue(true);
    const secret = connect(['parcels:edit']);

    // The note as the app stores it (`packageNote`): its lines kept, the spaces around it dropped.
    expect((await call(secret, 'set_parcel_note', { parcel: UPS, note: '  Size 42\r\nGate code 1234  ' })).result!.structuredContent)
      .toEqual({ id: parcel.id, note: 'Size 42\nGate code 1234' });
    expect(write).toHaveBeenLastCalledWith(userId, parcel.id, 'Size 42\nGate code 1234');
    expect((await call(secret, 'set_parcel_note', { parcel: parcel.id, note: '   ' })).result!.structuredContent).toEqual({ id: parcel.id, note: null });
    expect(write).toHaveBeenLastCalledWith(userId, parcel.id, null);
    // Characters as the app counts them: 1,000 emoji are a note, 1,001 are not.
    expect((await call(secret, 'set_parcel_note', { parcel: parcel.id, note: '📦'.repeat(1000) })).result!.structuredContent).toMatchObject({ id: parcel.id });
    expect((await call(secret, 'set_parcel_note', { parcel: parcel.id, note: '📦'.repeat(1001) })).result).toMatchObject({
      isError: true, content: [{ text: 'Notes can be at most 1,000 characters' }],
    });
    expect(write).toHaveBeenCalledTimes(3);
    // A note keeps a parcel an email added to verify, as the app's note does (toVerify.ts).
    expect(service.clearToVerify).toHaveBeenCalledTimes(3);
    expect(service.clearToVerify).toHaveBeenLastCalledWith(userId, parcel.id);

    orders();
    expect((await call(otherAccount(), 'set_parcel_note', { parcel: parcel.id, note: 'Mine' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('No such parcel or order in this Peek account.') }],
    });
    // The database's own check answers as the app's does, and a parcel gone since is none.
    write.mockRejectedValueOnce(new SupabaseError('Notes can be at most 1,000 characters', 400, '22023'));
    expect((await call(secret, 'set_parcel_note', { parcel: parcel.id, note: 'Size 42' })).result).toMatchObject({
      isError: true, content: [{ text: 'Notes can be at most 1,000 characters' }],
    });
    write.mockResolvedValueOnce(false);
    expect((await call(secret, 'set_parcel_note', { parcel: parcel.id, note: 'Size 42' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('No such parcel in this Peek account.') }],
    });
    expect(write).toHaveBeenCalledTimes(5);
    expect(service.clearToVerify).toHaveBeenCalledTimes(3);
  });

  it('lists the orders without a number with the parcels on their way, and names one or writes its note', async () => {
    const parcel = stored(8, 'in_transit', { trackingNumber: UPS });
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([parcel]);
    ownParcel(parcel);
    const request = orders({ ...SHOES });
    const secret = connect(['parcels:read', 'parcels:edit']);

    expect((await call(secret, 'list_parcels', {})).result!.structuredContent).toMatchObject({
      total: 1, orders: [{ id: SHOES.id, title: SHOES.label, note: 'Size 42' }],
    });
    // A search finds an order by its title or its note; a list of parcels delivered or archived has none.
    expect((await call(secret, 'list_parcels', { search: 'size 42' })).result!.structuredContent).toMatchObject({ total: 0, orders: [{ id: SHOES.id }] });
    expect((await call(secret, 'list_parcels', { search: 'lamp' })).result!.structuredContent).not.toHaveProperty('orders');
    // The shop's number for it finds it too, however it is written.
    orders({ ...SHOES, shop_order: '402-0000000-0000081' });
    expect((await call(secret, 'list_parcels', { search: '402 0000000 0000081' })).result!.structuredContent).toMatchObject({ orders: [{ id: SHOES.id }] });
    expect((await call(secret, 'list_parcels', { search: '402-0000000-0000099' })).result!.structuredContent).not.toHaveProperty('orders');
    orders({ ...SHOES });
    expect((await call(secret, 'list_parcels', { status: 'delivered' })).result!.structuredContent).not.toHaveProperty('orders');

    // No parcel answers to the order's id or title, so the order takes the change.
    expect((await call(secret, 'rename_parcel', { parcel: SHOES.id, name: ' Boots ' })).result!.structuredContent)
      .toEqual({ order: { id: SHOES.id, title: 'Boots', note: 'Size 42' } });
    expect(request).toHaveBeenCalledWith(expect.stringMatching(/^\/rest\/v1\/parcel_orders\?.*user_id=eq\./), {
      method: 'PATCH', body: { label: 'Boots' }, prefer: 'return=representation',
    });
    expect((await call(secret, 'set_parcel_note', { parcel: 'boots', note: 'Size 43' })).result!.structuredContent)
      .toEqual({ order: { id: SHOES.id, title: 'Boots', note: 'Size 43' } });
    expect((await call(secret, 'set_parcel_note', { parcel: SHOES.id, note: '  ' })).result!.structuredContent)
      .toEqual({ order: { id: SHOES.id, title: 'Boots', note: null } });
    expect((await call(secret, 'rename_parcel', { parcel: SHOES.id, name: '' })).result).toMatchObject({
      isError: true, content: [{ text: 'An order needs a title' }],
    });
    expect((await call(otherAccount(), 'rename_parcel', { parcel: SHOES.id, name: 'Mine' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('No such parcel or order in this Peek account.') }],
    });
    expect(request.mock.calls.filter(([, init]) => (init as { method?: string } | undefined)?.method === 'PATCH')).toHaveLength(3);
    // An order is no parcel: nothing marks it to verify.
    expect(service.clearToVerify).not.toHaveBeenCalled();
  });

  it('archives, restores and deletes an order without a number by its id or its title, as the app does, and never a parcel', async () => {
    const parcel = stored(8, 'in_transit', { trackingNumber: UPS });
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([parcel]);
    ownParcel(parcel);
    const boots = { id: '7e000000-0000-4000-a000-000000000002', label: 'Boots', note: null, created_at: ADDED };
    const request = orders({ ...SHOES }, { ...boots });
    const archive = vi.spyOn(service, 'setAccountPackageArchived').mockResolvedValue(true);
    const secret = connect(['parcels:read', 'parcels:edit']);
    const removals = () => request.mock.calls.filter(([, init]) => (init as { method?: string } | undefined)?.method === 'DELETE');

    // An order is archived as a parcel is: off the list, among the archived, and back again.
    expect((await call(secret, 'archive_parcel', { parcel: SHOES.id })).result!.structuredContent)
      .toEqual({ order: { id: SHOES.id, title: SHOES.label, note: 'Size 42', archived: true } });
    expect(archive).not.toHaveBeenCalled();
    expect((await call(secret, 'list_parcels', {})).result!.structuredContent).toMatchObject({ orders: [{ id: boots.id }] });
    expect((await call(secret, 'list_parcels', { status: 'archived' })).result!.structuredContent)
      .toMatchObject({ orders: [{ id: SHOES.id, archived: true }] });
    expect((await call(secret, 'restore_parcel', { parcel: 'shoes from example shop' })).result!.structuredContent)
      .toEqual({ order: { id: SHOES.id, title: SHOES.label, note: 'Size 42' } });
    expect((await call(secret, 'list_parcels', { status: 'archived' })).result!.structuredContent).not.toHaveProperty('orders');
    await call(secret, 'archive_parcel', { parcel: SHOES.label });

    // Deleted for good, the answer gives back the title and note, which keep_order can keep again; an archived order too.
    const removed = await call(secret, 'remove_order', { order: ' shoes from example shop' });
    expect(removed.result!.structuredContent).toEqual({
      order: { id: SHOES.id, title: SHOES.label, note: 'Size 42', archived: true }, removed: true, deleted: true,
    });
    expect(removed.result!.content![0]!.text).toContain(`Deleted the order "${SHOES.label}" from Peek. To keep it again, give keep_order what this answer holds.`);
    expect(request).toHaveBeenCalledWith(`/rest/v1/parcel_orders?id=eq.${SHOES.id}&user_id=eq.${userId}&select=id`, {
      method: 'DELETE', prefer: 'return=representation',
    });

    // Once gone, the user's other orders are listed; a parcel with a number is archived, never deleted.
    expect((await call(secret, 'remove_order', { order: SHOES.id })).result).toMatchObject({
      isError: true,
      content: [{ text: `No one order is "${SHOES.id}". The user's orders without a tracking number: "Boots" (${boots.id}).` }],
      structuredContent: { orders: [{ id: boots.id, title: 'Boots', note: null }] },
    });
    expect((await call(secret, 'remove_order', { order: UPS })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('not an order: archive_parcel puts it away') }],
    });
    expect((await call(otherAccount(), 'remove_order', { order: boots.id })).result).toMatchObject({
      isError: true, content: [{ text: 'The user keeps no order without a tracking number.' }],
    });
    expect((await call(otherAccount(), 'archive_parcel', { parcel: boots.id })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('No such parcel or order in this Peek account.') }],
    });
    expect(removals()).toHaveLength(1);
    // delete_parcel deletes an order too, with no tracking number to give.
    expect((await call(secret, 'delete_parcel', { parcel: boots.id })).result!.structuredContent)
      .toMatchObject({ order: { id: boots.id }, deleted: true });
    expect(removals()).toHaveLength(2);
  });

  it('reads an order by its title, and says whether a parcel is shared, notified and one of two numbers', async () => {
    const twin = stored(31, 'in_transit', { trackingNumber: 'SYNTHETIC31' });
    const parcel = {
      ...stored(30, 'in_transit', { trackingNumber: UPS }), notifications_muted: true, email_muted: false,
      carrier_data: {
        ...stored(30, 'in_transit').carrier_data, same_parcel_as: twin.id,
        merged_package_id: '7d000000-0000-4000-a000-000000000032', merged_tracking_number: 'SYNTHETIC32', merged_at: ago(5), merged_reason: 'scans',
      },
    };
    vi.spyOn(service, 'getOwnedPackage').mockImplementation(async (id, owner) => (owner === userId ? [parcel, twin].find((row) => row.id === id) ?? null : null));
    vi.spyOn(service, 'accountTrackingNumbers').mockResolvedValue(new Map());
    const shared = vi.spyOn(service, 'accountPackageShared').mockResolvedValue(true);
    orders({ ...SHOES, shop_name: 'Temu', stage: 'preparing' });
    const secret = connect(['parcels:read']);

    expect((await call(secret, 'get_parcel', { parcel: parcel.id })).result!.structuredContent).toMatchObject({
      id: parcel.id, shared: true, notifications: false, emails: true,
      sameParcelAs: { id: twin.id, trackingNumber: 'SYNTHETIC31', name: twin.label },
      mergedParcel: { trackingNumber: 'SYNTHETIC32', name: null, by: 'scans' },
    });
    expect(shared).toHaveBeenCalledWith(userId, parcel.id);
    expect((await call(secret, 'get_parcel', { parcel: ' shoes from example shop' })).result!.structuredContent).toEqual({
      order: { id: SHOES.id, title: SHOES.label, note: 'Size 42', shop: 'Temu', stage: 'preparing' },
    });
    expect((await call(otherAccount(), 'get_parcel', { parcel: SHOES.label })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('No such parcel or order in this Peek account.') }],
    });
  });

  it('merges two numbers of one parcel or keeps them apart, and undoes a merge, as the parcel\'s page does', async () => {
    const parcel = stored(33, 'in_transit', { trackingNumber: UPS });
    const kept = stored(34, 'in_transit');
    vi.spyOn(service, 'getOwnedPackage').mockImplementation(async (id, owner) => (owner === userId ? [parcel, kept].find((row) => row.id === id) ?? null : null));
    vi.spyOn(service, 'accountTrackingNumbers').mockImplementation(async (owner, numbers) => (
      new Map(owner === userId && numbers.includes(UPS) ? [[UPS, parcel.id]] : [])
    ));
    const answered = vi.spyOn(service, 'answerAccountSameParcel').mockResolvedValue(kept.id);
    const secret = connect(['parcels:read', 'parcels:edit']);

    expect((await call(secret, 'answer_same_parcel', { parcel: UPS, answer: 'merge' })).result!.structuredContent).toEqual({
      id: parcel.id, answer: 'merge', kept: { id: kept.id, trackingNumber: kept.tracking_number, name: kept.label },
    });
    expect(answered).toHaveBeenLastCalledWith(userId, parcel.id, 'merge');
    // One that may not read the parcels learns nothing of the other: its id alone.
    const blind = connect(['parcels:edit']);
    expect((await call(blind, 'answer_same_parcel', { parcel: UPS, answer: 'merge' })).result!.structuredContent)
      .toEqual({ id: parcel.id, answer: 'merge', kept: { id: kept.id } });
    expect((await call(blind, 'answer_same_parcel', { parcel: UPS, answer: 'undo' })).result!.structuredContent)
      .toEqual({ id: parcel.id, answer: 'undo', putBack: { id: kept.id } });
    answered.mockResolvedValueOnce(true);
    expect((await call(secret, 'answer_same_parcel', { parcel: parcel.id, answer: 'keep_both' })).result!.structuredContent)
      .toEqual({ id: parcel.id, answer: 'keep_both' });
    answered.mockResolvedValueOnce(null);
    expect((await call(secret, 'answer_same_parcel', { parcel: parcel.id, answer: 'merge' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('no longer finds another parcel') }],
    });
    answered.mockResolvedValueOnce(null);
    expect((await call(secret, 'answer_same_parcel', { parcel: parcel.id, answer: 'undo' })).result).toMatchObject({
      isError: true, content: [{ text: 'No second number is merged into this parcel.' }],
    });
    answered.mockRejectedValueOnce(new SupabaseError('duplicate key', 409, '23505'));
    expect((await call(secret, 'answer_same_parcel', { parcel: parcel.id, answer: 'undo' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('among the user\'s parcels again') }],
    });
    expect((await call(otherAccount(), 'answer_same_parcel', { parcel: parcel.id, answer: 'merge' })).result).toMatchObject({ isError: true });
    expect(answered).toHaveBeenCalledTimes(7);
  });

  it('deletes the caller\'s own parcel for good only when its tracking number confirms it, and gives what re-adds it', async () => {
    const parcel = { ...stored(35, 'in_transit', { trackingNumber: UPS, label: 'Sofa' }), package_notes: { body: 'Gate code 1234' }, package_files: [] };
    const owned = ownParcel(parcel);
    const deleted = vi.spyOn(service, 'deleteAccountPackage').mockResolvedValue(true);
    orders({ ...SHOES });
    const secret = connect(['parcels:read', 'parcels:edit']);

    // Another parcel's number, or a guess, deletes nothing.
    expect((await call(secret, 'delete_parcel', { parcel: parcel.id, trackingNumber: 'SYNTHETIC36' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining(`this parcel's tracking number is ${UPS}`) }],
    });
    expect(deleted).not.toHaveBeenCalled();

    const answer = (await call(secret, 'delete_parcel', { parcel: parcel.id, trackingNumber: ` ${UPS.toLowerCase()} ` })).result!;
    expect(answer.structuredContent).toEqual({
      id: parcel.id, deleted: true, trackingNumber: UPS, carrier: 'ups', carrierName: 'UPS', name: 'Sofa', note: 'Gate code 1234',
    });
    expect(answer.content![0]!.text).toContain('To follow it again, give add_parcels its number with carrier "ups"');
    expect(owned).toHaveBeenCalledWith(parcel.id, userId, { note: true });
    expect(deleted).toHaveBeenCalledExactlyOnceWith(userId, parcel.id);
    // Added three days ago and never marked to verify: neither logged nor counted as the app's Delete would.
    expect(recordEmailDoubtfulParcel).not.toHaveBeenCalled();
    expect(vi.mocked(console.log).mock.calls.flat().join('\n')).not.toContain('parcel_deleted_soon');

    // A parcel deleted without its number is not; another account's parcel is none.
    expect((await call(secret, 'delete_parcel', { parcel: parcel.id })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining(`Nothing deleted: this parcel's tracking number is ${UPS}`) }],
    });
    expect((await call(otherAccount(), 'delete_parcel', { parcel: parcel.id, trackingNumber: UPS })).result).toMatchObject({ isError: true });
    // Deleting is an edit: a grant that may only see and add parcels is asked to connect again.
    expect((await call(connect(['parcels:read', 'parcels:write']), 'delete_parcel', { parcel: parcel.id, trackingNumber: UPS })).result)
      .toMatchObject({ isError: true, content: [{ text: expect.stringContaining('may not edit, archive or delete parcels') }] });
    expect(deleted).toHaveBeenCalledTimes(1);
  });

  it('logs a parcel deleted within a day of its add, and counts one an email added to verify', async () => {
    const parcel = { ...stored(37, 'in_transit', { trackingNumber: UPS }), created_at: ago(2), package_notes: null, package_files: [] };
    ownParcel(parcel);
    vi.spyOn(service, 'deleteAccountPackage').mockResolvedValue(true);
    vi.mocked(service.clearToVerify).mockResolvedValueOnce(true);
    vi.mocked(recordEmailDoubtfulParcel).mockClear();
    vi.mocked(service.deletedParcelFacts).mockResolvedValueOnce({ stage: 'in_transit', addedBy: 'email', addedByAssistant: null });

    expect((await call(connect(['parcels:edit']), 'delete_parcel', { parcel: UPS, trackingNumber: UPS })).result!.structuredContent)
      .toMatchObject({ deleted: true, note: null });
    expect(recordEmailDoubtfulParcel).toHaveBeenCalledExactlyOnceWith('reader_deleted');
    const logged = vi.mocked(console.log).mock.calls.flat().map(String).find((line) => line.includes('parcel_deleted_soon'));
    expect(JSON.parse(logged!)).toMatchObject({
      user_id: userId, package_id: parcel.id, minutes: 120, carrier: 'ups', stage: 'in_transit', added_by: 'email',
    });
    expect(JSON.parse(logged!)).not.toHaveProperty('added_by_assistant');
    expect(service.deletedParcelFacts).toHaveBeenCalledWith(parcel.id);
    expect(logged).not.toContain(UPS);
  });

  it('lists the shops Peek waits for, and stops a wait by its id', async () => {
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([]);
    const open = {
      id: '7d000000-0000-4000-a000-0000000000b1', platform: 'shopify', shop: 'example-shop.myshopify.com', label: 'Lamp',
      created_at: ago(24), expires_at: '2026-12-20T00:00:00.000Z', expired_at: null,
    };
    const ended = { ...open, id: '7d000000-0000-4000-a000-0000000000b2', label: 'Rug', expired_at: ago(1) };
    const waits = [open, ended];
    const request = vi.spyOn(service, 'request').mockImplementation(async (path, init) => {
      if (String(path).startsWith('/rest/v1/parcel_orders?')) return [];
      if (!String(path).startsWith('/rest/v1/shop_waits?')) throw new Error(`Unexpected request ${String(path)}`);
      const params = new URLSearchParams(String(path).split('?')[1]);
      if (params.get('user_id') !== `eq.${userId}`) return [];
      if ((init as { method?: string } | undefined)?.method !== 'DELETE') return waits;
      const found = waits.find(({ id }) => params.get('id') === `eq.${id}`);
      return found ? waits.splice(waits.indexOf(found), 1).map(({ id }) => ({ id })) : [];
    });
    const secret = connect(['parcels:read', 'parcels:edit']);
    const listed = async (status?: string) => (await call(secret, 'list_parcels', status ? { status } : {})).result!.structuredContent as { waiting?: Array<{ id: string }> };

    const [first, ...rest] = (await listed()).waiting!;
    expect(rest).toEqual([]);
    expect(first).toMatchObject({ id: open.id, via: 'Shopify', title: 'Lamp', until: open.expires_at });
    expect(first).not.toHaveProperty('ranOut');
    expect((await listed('all')).waiting).toMatchObject([{ id: open.id }, { id: ended.id, title: 'Rug', ranOut: ended.expired_at }]);
    expect(await listed('delivered')).not.toHaveProperty('waiting');

    expect((await call(secret, 'stop_shop_wait', { wait: open.id.toUpperCase() })).result!.structuredContent).toEqual({ id: open.id, stopped: true });
    expect(request).toHaveBeenCalledWith(`/rest/v1/shop_waits?id=eq.${open.id}&user_id=eq.${userId}&followed_at=is.null&select=id%2Corder_id`, { method: 'DELETE', prefer: 'return=representation' });
    expect((await call(secret, 'stop_shop_wait', { wait: open.id })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('No such wait') }],
    });
    expect((await call(otherAccount(), 'stop_shop_wait', { wait: ended.id })).result).toMatchObject({ isError: true });
    expect((await listed('all')).waiting).toMatchObject([{ id: ended.id }]);
  });

  it('says that the order kept for a shop\'s link stays once Peek stops waiting for it', async () => {
    const wait = '7d000000-0000-4000-a000-0000000000b3';
    const kept = orders({ ...SHOES });
    const answered = kept.getMockImplementation()!;
    kept.mockImplementation(async (path, init) => (String(path).startsWith('/rest/v1/shop_waits?') ? [{ id: wait, order_id: SHOES.id }] : answered(path, init)));
    const answer = (await call(connect(['parcels:edit']), 'stop_shop_wait', { wait })).result!;
    expect(answer.structuredContent).toEqual({ id: wait, stopped: true, order: { id: SHOES.id, title: SHOES.label } });
    expect(answer.content![0]!.text).toContain(`The order "${SHOES.label}" it kept for this link stays`);
  });

  it('writes the note given with add_parcels on each parcel it adds, never on one the user follows already', async () => {
    vi.mocked(addParcelsFromText).mockResolvedValue([
      { trackingNumber: UPS, carrier: 'ups', outcome: 'added', packageId: ADDED_ID, jobId: null },
      { trackingNumber: 'SYNTHETIC9', carrier: 'unknown', outcome: 'known', packageId: '7d000000-0000-4000-a000-0000000000ad' },
    ]);
    const write = vi.spyOn(service, 'setAccountPackageNote').mockResolvedValue(true);
    const writer = connect(['parcels:write']);

    await call(writer, 'add_parcels', { text: `${UPS} SYNTHETIC9`, note: '  Size 42  ' });
    expect(write).toHaveBeenCalledExactlyOnceWith(userId, ADDED_ID, 'Size 42');
    expect((await call(writer, 'add_parcels', { text: UPS, note: '📦'.repeat(1001) })).result).toMatchObject({
      isError: true, content: [{ text: 'Notes can be at most 1,000 characters' }],
    });
    await call(writer, 'add_parcels', { text: UPS, note: '' });
    expect(write).toHaveBeenCalledTimes(1);
  });

  it('takes the news given again with a kept title, and changes or forgets an order\'s title, note, day and stage', async () => {
    const request = orders({ ...SHOES, shop_name: 'Temu', ordered_on: '2026-12-01', stage: 'ordered', stage_at: ADDED });
    const editor = connect(['parcels:read', 'parcels:write', 'parcels:edit']);
    const patches = () => request.mock.calls.filter(([, init]) => (init as { method?: string } | undefined)?.method === 'PATCH')
      .map(([, init]) => (init as { body: object }).body);

    // What is already so changes nothing, and the note stays the user's.
    const again = await call(editor, 'keep_order', { title: SHOES.label, note: 'Size 43', shop: 'temu', stage: 'ordered' });
    expect(again.result!.structuredContent).toMatchObject({ order: { id: SHOES.id, note: 'Size 42', stage: 'ordered' }, outcome: 'known' });
    const moved = await call(editor, 'keep_order', { title: SHOES.label, stage: 'shipped' });
    expect(moved.result!.structuredContent).toMatchObject({ order: { id: SHOES.id, stage: 'shipped' }, outcome: 'updated' });
    expect(patches()).toEqual([{ stage: 'shipped', stage_at: expect.any(String) }]);

    const forgot = await call(editor, 'update_order', { order: SHOES.id, title: 'Running shoes', note: 'Size 43', forget: ['ordered', 'stage'] });
    expect(forgot.result!.structuredContent).toEqual({ order: { id: SHOES.id, title: 'Running shoes', note: 'Size 43', shop: 'Temu' } });
    expect(patches().at(-1)).toEqual({ label: 'Running shoes', note: 'Size 43', ordered_on: null, stage: null, stage_at: null });
    // An empty title or note is none given.
    expect((await call(editor, 'update_order', { order: SHOES.id, title: '', note: '' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('Nothing to change') }],
    });
    expect(patches()).toHaveLength(2);
  });

  it('checks the caller\'s own parcel now, as the app\'s refresh does, and answers once the check ends', async () => {
    const parcel = stored(8, 'in_transit', { trackingNumber: UPS });
    const owned = ownParcel(parcel);
    const job = '8e000000-0000-4000-a000-000000000002';
    const enqueue = vi.spyOn(service, 'enqueueSyncJob').mockResolvedValue({ row: { id: job }, queued: true } as Awaited<ReturnType<typeof service.enqueueSyncJob>>);
    const jobs = vi.spyOn(service, 'getSyncJobs').mockResolvedValueOnce([{ id: job, state: 'running' }])
      .mockResolvedValue([{ id: job, state: 'succeeded', result: { errors: 0 } }]);
    const scanned = { ...parcel, tracking_events: [...parcel.tracking_events, {
      id: `${parcel.id}-2`, package_id: parcel.id, stage: 'out_for_delivery', description: 'Out for delivery', location: 'Example Hub',
      occurred_at: ago(0.5), provider_event_id: 'carrier:8:2',
    }] };
    owned.mockResolvedValueOnce(parcel).mockResolvedValueOnce(scanned);
    const secret = connect(['parcels:read']);

    expect((await call(secret, 'check_parcel', { parcel: UPS })).result!.structuredContent).toMatchObject({
      id: parcel.id, status: 'out_for_delivery', check: 'done', news: true,
    });
    expect(enqueue).toHaveBeenCalledExactlyOnceWith({ userId, packageId: parcel.id, reason: 'refresh' });
    expect(jobs).toHaveBeenCalledTimes(2);
    expect(jobs).toHaveBeenLastCalledWith([job], userId);

    // A source that answered with an error fails the check, as the app reads it; the parcel stays as it was.
    jobs.mockResolvedValue([{ id: job, state: 'succeeded', result: { errors: 1 } }]);
    expect((await call(secret, 'check_parcel', { parcel: parcel.id })).result!.structuredContent).toMatchObject({ check: 'failed', news: false });
    enqueue.mockRejectedValueOnce(new SupabaseError('The durable sync job could not be queued'));
    expect((await call(secret, 'check_parcel', { parcel: parcel.id })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('could not start the check') }],
    });
    expect((await call(otherAccount(), 'check_parcel', { parcel: parcel.id })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('No such parcel in this Peek account.') }],
    });
    expect(enqueue).toHaveBeenCalledTimes(3);
  });

  it('leaves a parcel checked a moment ago, or within the hour after 30 checks on request in a day, and says until when', async () => {
    const at = Date.now();
    const parcel = { ...stored(9, 'in_transit', { trackingNumber: UPS }), last_synced_at: new Date(at - 60_000).toISOString() };
    ownParcel(parcel).mockResolvedValue(parcel);
    const enqueue = vi.spyOn(service, 'enqueueSyncJob');
    const secret = connect(['parcels:read']);

    expect((await call(secret, 'check_parcel', { parcel: parcel.id })).result!.structuredContent).toMatchObject({
      id: parcel.id, check: 'held', news: false, held: 'Peek checked this parcel less than 2 minutes ago.',
      checkAgain: new Date(at + 60_000).toISOString(),
    });

    const checked = { ...parcel, last_synced_at: new Date(at - 20 * 60_000).toISOString() };
    ownParcel(checked).mockResolvedValue(checked);
    vi.mocked(service.refreshChecks).mockResolvedValue(new Map([[parcel.id, Array.from({ length: 30 }, (_, index) => at - (20 + index * 30) * 60_000)]]));
    expect((await call(secret, 'check_parcel', { parcel: parcel.id })).result!.structuredContent).toMatchObject({
      check: 'held', held: expect.stringContaining('at most once an hour'), checkAgain: new Date(at + 40 * 60_000).toISOString(),
    });
    expect(enqueue).not.toHaveBeenCalled();
    expect(vi.mocked(service.refreshChecks)).toHaveBeenLastCalledWith([parcel.id], expect.any(Date));
    expect(vi.mocked(recordAssistantToolCall)).toHaveBeenLastCalledWith(expect.any(String), 'check_parcel', 'ok');
  });

  it('shares the caller\'s own parcel through one link, changes what it shows, wraps it as a gift, and stops it', async () => {
    const parcel = stored(8, 'in_transit', { trackingNumber: UPS, label: 'Birthday lamp', shop: 'Amazon' });
    ownParcel(parcel);
    const LINK = 'AbCdEfGhJkMn';
    let live: Record<string, unknown> | null = null;
    const request = vi.spyOn(service, 'request').mockImplementation(async (path, init) => {
      if (String(path).startsWith('/rest/v1/parcel_orders?')) return [];
      const body = (init as { body: Record<string, unknown> }).body;
      if (path === '/rest/v1/rpc/share_account_package') {
        const created = !live;
        live = {
          id: LINK, created_at: ADDED,
          show_number: body.p_show_number ?? live?.show_number ?? false, gift: body.p_gift ?? live?.gift ?? false,
          gift_words: body.p_gift_words ?? live?.gift_words ?? null,
        };
        return { ...live, created };
      }
      if (path === '/rest/v1/rpc/stop_account_package_share') {
        const stopped = live !== null;
        live = null;
        return stopped;
      }
      throw new Error(`Unexpected request ${String(path)}`);
    });
    const secret = connect(['parcels:read', 'parcels:edit']);
    const share = async (args: Record<string, unknown>) => (await call(secret, 'share_parcel', { parcel: UPS, ...args })).result!;

    const made = await share({});
    expect(made.structuredContent).toEqual({
      id: parcel.id, link: `https://peek.example/p/${LINK}`, showNumber: false, showName: false, showShop: false, gift: false, created: true,
    });
    expect(made.content![0]!.text).toContain(`Shared: https://peek.example/p/${LINK}`);
    expect(request).toHaveBeenLastCalledWith('/rest/v1/rpc/share_account_package', { method: 'POST', body: {
      p_user_id: userId, p_package_id: parcel.id, p_show_number: null, p_gift: null, p_gift_words: null,
    } });
    // The name rides in the link's address, as the share sheet puts it there; the database never keeps it.
    expect((await share({ showNumber: true, showName: true })).structuredContent).toEqual({
      id: parcel.id, link: `https://peek.example/p/${LINK}#n=Birthday%20lamp`, showNumber: true, showName: true, showShop: false, gift: false, created: false,
    });
    // So does the shop it came from, after the name.
    expect((await share({ showName: true, showShop: true })).structuredContent).toMatchObject({
      link: `https://peek.example/p/${LINK}#n=Birthday%20lamp&s=Amazon`, showName: true, showShop: true,
    });
    expect((await share({ showShop: true })).structuredContent).toMatchObject({ link: `https://peek.example/p/${LINK}#s=Amazon`, showShop: true });

    // A gift's note wraps the link, and its words are kept with it; what a later call leaves out stays.
    expect((await share({ giftNote: ' Happy\nbirthday! ', giftFrom: 'Sam', showName: true })).structuredContent).toEqual({
      id: parcel.id, link: `https://peek.example/p/${LINK}`, showNumber: true, showName: true, showShop: false, gift: true,
      giftNote: 'Happy birthday!', giftFrom: 'Sam', giftNoteNow: false, created: false,
    });
    expect(request.mock.calls.slice(-2).map(([, init]) => (init as { body: Record<string, unknown> }).body)).toEqual([
      { p_user_id: userId, p_package_id: parcel.id, p_show_number: null, p_gift: true, p_gift_words: null },
      { p_user_id: userId, p_package_id: parcel.id, p_show_number: null, p_gift: null, p_gift_words: { name: 'Birthday lamp', note: 'Happy birthday!', from: 'Sam' } },
    ]);
    // One that may not read the parcels hears back only the words it gives.
    const blind = async (args: Record<string, unknown>) => (await call(connect(['parcels:edit']), 'share_parcel', { parcel: UPS, ...args })).result!;
    const unread = await blind({});
    expect(unread.structuredContent).toMatchObject({ gift: true, giftNoteNow: false });
    expect(JSON.stringify(unread)).not.toMatch(/Happy|Sam/);
    const given = (await blind({ giftFrom: 'Sam' })).structuredContent;
    expect(given).toMatchObject({ giftFrom: 'Sam' });
    expect(given).not.toHaveProperty('giftNote');
    expect((await share({ giftNoteNow: true })).structuredContent).toMatchObject({ giftNote: 'Happy birthday!', giftFrom: 'Sam', giftNoteNow: true });
    expect(live!.gift_words).toEqual({ name: 'Birthday lamp', note: 'Happy birthday!', from: 'Sam', early: true });
    // A gift keeps its shop with its words, released with its name.
    expect((await share({ showShop: true })).structuredContent).toMatchObject({ link: `https://peek.example/p/${LINK}`, showShop: true, giftNoteNow: true });
    expect(live!.gift_words).toEqual({ name: 'Birthday lamp', note: 'Happy birthday!', from: 'Sam', shop: 'Amazon', early: true });
    expect((await share({ showShop: false })).structuredContent).toMatchObject({ showShop: false });
    expect(live!.gift_words).toEqual({ name: 'Birthday lamp', note: 'Happy birthday!', from: 'Sam', early: true });
    expect(await share({ gift: false, giftNote: 'Hi' })).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('gift link') }] });
    expect(await share({ giftNote: 'x'.repeat(281) })).toMatchObject({ isError: true, content: [{ text: 'A gift\'s note can be at most 280 characters' }] });
    expect((await call(otherAccount(), 'share_parcel', { parcel: parcel.id })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('No such parcel in this Peek account.') }],
    });

    expect((await call(secret, 'stop_sharing_parcel', { parcel: UPS })).result!.structuredContent).toEqual({ id: parcel.id, stopped: true });
    const again = await call(secret, 'stop_sharing_parcel', { parcel: parcel.id });
    expect(again.result).toMatchObject({ structuredContent: { id: parcel.id, stopped: false }, content: [{ text: expect.stringContaining('was not shared') }] });
    expect(vi.mocked(recordParcelShare).mock.calls).toEqual([
      ['account', 'started'], ...Array.from({ length: 9 }, () => ['account', 'changed']), ['account', 'stopped'],
    ]);
    // Sharing keeps a parcel an email added to verify, as the app's share does (toVerify.ts).
    expect(service.clearToVerify).toHaveBeenCalledTimes(10);
  });

  it('removes what an email listed for the caller\'s own parcel, and only a list there is', async () => {
    const block = { items: [{ name: 'Synthetic wool socks', quantity: 2, variant: 'Forest Green' }], order: 'EX-4821', pickupCode: '4821', returnDays: 30 };
    const parcel = {
      ...stored(8, 'in_transit', { trackingNumber: UPS }), package_notes: null, package_files: [],
      package_email_notes: { note: block, removed: false } as { note: typeof block; removed: boolean } | null,
    };
    ownParcel(parcel);
    const remove = vi.spyOn(service, 'removeAccountPackageEmailNote').mockImplementation(async () => {
      parcel.package_email_notes = { note: block, removed: true };
      return true;
    });
    const secret = connect(['parcels:read', 'parcels:edit']);

    expect((await call(secret, 'remove_email_note', { parcel: UPS })).result!.structuredContent).toEqual({ id: parcel.id, removed: true });
    expect(remove).toHaveBeenCalledExactlyOnceWith(userId, parcel.id);
    // Removing keeps a parcel an email added to verify, as the app's edits do (toVerify.ts).
    expect(service.clearToVerify).toHaveBeenCalledExactlyOnceWith(userId, parcel.id);
    expect((await call(secret, 'get_parcel', { parcel: UPS })).result!.structuredContent).toMatchObject({ emailNote: null });
    // Removed already, or never listed: nothing is removed, so a later email may still list its details.
    for (const notes of [parcel.package_email_notes, null]) {
      parcel.package_email_notes = notes;
      const none = await call(secret, 'remove_email_note', { parcel: parcel.id });
      expect(none.result).toMatchObject({ structuredContent: { id: parcel.id, removed: false }, content: [{ text: expect.stringContaining('No email listed') }] });
    }
    expect(remove).toHaveBeenCalledOnce();

    parcel.package_email_notes = { note: block, removed: false };
    expect((await call(otherAccount(), 'remove_email_note', { parcel: parcel.id })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('No such parcel in this Peek account.') }],
    });
    // A parcel gone between the read and the removal is none.
    remove.mockResolvedValueOnce(false);
    expect((await call(secret, 'remove_email_note', { parcel: UPS })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('No such parcel in this Peek account.') }],
    });
    expect(remove).toHaveBeenCalledTimes(2);
    expect(service.clearToVerify).toHaveBeenCalledOnce();
  });

  it('tells Peek what the carrier\'s own website shows otherwise, kept with the number and not the account, once', async () => {
    const parcel = stored(8, 'in_transit', { trackingNumber: UPS });
    ownParcel(parcel);
    vi.spyOn(service, 'getAuthAccount').mockResolvedValue({ email: null, emailConfirmed: false, locale: 'fr-CH' });
    const kept: Array<Record<string, unknown>> = [];
    const record = vi.spyOn(service, 'recordParcelFeedback').mockImplementation(async (feedback) => {
      if (kept.some(({ id }) => id === feedback.id)) return 'replaced';
      kept.push(feedback);
      return 'stored';
    });
    const secret = connect(['parcels:read']);
    const report = {
      parcel: UPS, differs: ['pickup_point', 'time_or_place', 'scans'],
      what: '  ups.com names another pickup point, Example Kiosk.\u0007\nPeek shows the depot.  ',
    };

    expect((await call(secret, 'report_tracking_difference', report)).result).toMatchObject({
      structuredContent: { id: parcel.id, reported: true }, content: [{ text: expect.stringContaining('Peek\'s team will look at it') }],
    });
    // A reader's "this is wrong", from a chat: the reasons a reader picks, the words without control characters.
    expect(record).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      id: expect.stringMatching(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/),
      tracking_number: UPS, carrier: 'ups', answer: 'wrong', reasons: ['steps', 'time_place'],
      note: 'ups.com names another pickup point, Example Kiosk.\nPeek shows the depot.',
      carrier_name: null, tracking_page: null, page_said: null, asked: 'chat', via: 'account', app: 'assistant', app_build: null, locale: 'fr',
    }));
    expect(JSON.stringify(kept)).not.toContain(userId);
    // The same report again, as a call repeated, is the one kept.
    expect((await call(secret, 'report_tracking_difference', { ...report, differs: ['scans', 'pickup_point'] })).result).toMatchObject({
      structuredContent: { id: parcel.id, reported: false }, content: [{ text: 'This report was sent already.' }],
    });
    expect(kept).toHaveLength(1);
    expect((await call(secret, 'report_tracking_difference', { ...report, differs: ['delivered'] })).result!.structuredContent)
      .toEqual({ id: parcel.id, reported: true });
    expect(kept[1]).toMatchObject({ reasons: ['arrived'] });
    expect(kept[1]!.id).not.toBe(kept[0]!.id);

    record.mockResolvedValueOnce('full');
    expect((await call(secret, 'report_tracking_difference', { ...report, what: 'ups.com says delivered' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('many reports') }],
    });
    expect((await call(secret, 'report_tracking_difference', { ...report, what: '\u0007 ' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('Say what the carrier\'s website shows') }],
    });
    expect((await call(secret, 'report_tracking_difference', { ...report, differs: [] })).result).toMatchObject({ isError: true });
    expect((await call(otherAccount(), 'report_tracking_difference', report)).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('No such parcel in this Peek account.') }],
    });
    // A Peek whose operator reads no answers takes no reports either.
    vi.stubEnv('PARCEL_FEEDBACK', '');
    expect((await call(secret, 'report_tracking_difference', report)).result).toMatchObject({
      isError: true, content: [{ text: 'This Peek takes no reports.' }],
    });
    expect(record).toHaveBeenCalledTimes(4);
  });

  it('adds a photo or PDF to the caller\'s own parcel\'s note, once, within its limits, and removes one', async () => {
    const PDF = new TextEncoder().encode('%PDF-1.4 synthetic');
    const FILE = '7f000000-0000-4000-a000-000000000001';
    const parcel = { ...stored(8, 'in_transit', { trackingNumber: UPS }), package_files: [] as Array<Record<string, unknown>> };
    ownParcel(parcel);
    vi.mocked(downloadedFile).mockResolvedValue({ bytes: PDF, type: 'application/pdf', name: 'Receipt.pdf' });
    const request = vi.spyOn(service, 'request').mockImplementation(async (path, init) => {
      if (String(path).startsWith('/rest/v1/parcel_orders?')) return [];
      if (path === '/rest/v1/rpc/add_account_package_file') {
        const body = (init as { body: Record<string, unknown> }).body;
        const file = { id: FILE, name: body.p_name, content_type: body.p_content_type, size: Buffer.from(String(body.p_content), 'base64').byteLength, created_at: ADDED };
        parcel.package_files.push(file);
        return file;
      }
      if (String(path).startsWith('/rest/v1/package_files?')) {
        const params = new URLSearchParams(String(path).split('?')[1]);
        const kept = parcel.package_files.filter((file) => params.get('id') !== `eq.${file.id}` || params.get('user_id') !== `eq.${userId}`);
        const removed = parcel.package_files.length - kept.length;
        parcel.package_files = kept;
        return removed ? [{ id: FILE }] : [];
      }
      throw new Error(`Unexpected request ${String(path)}`);
    });
    const secret = connect(['parcels:read', 'parcels:edit']);
    const given = { download_url: 'https://files.example/download/file_1', file_id: 'file_1', file_name: 'Receipt.pdf' };

    const added = await call(secret, 'add_parcel_file', { parcel: UPS, file: given });
    expect(added.result!.structuredContent).toEqual({
      id: parcel.id, file: { id: FILE, name: 'Receipt.pdf', type: 'application/pdf', size: PDF.byteLength }, outcome: 'added',
    });
    expect(downloadedFile).toHaveBeenCalledExactlyOnceWith('https://files.example/download/file_1', 'Receipt.pdf');
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/add_account_package_file', { method: 'POST', timeoutMs: 60_000, body: {
      p_user_id: userId, p_package_id: parcel.id, p_name: 'Receipt.pdf', p_content_type: 'application/pdf',
      p_content: Buffer.from(PDF).toString('base64'), p_thumbnail: null, p_width: null, p_height: null,
    } });
    expect(service.clearToVerify).toHaveBeenCalledExactlyOnceWith(userId, parcel.id);
    // The same file again, as a call repeated, is the one kept.
    expect((await call(secret, 'add_parcel_file', { parcel: UPS, link: 'https://files.example/Receipt.pdf' })).result!.structuredContent)
      .toMatchObject({ file: { id: FILE }, outcome: 'known' });
    expect(request).toHaveBeenCalledOnce();
    expect((await call(secret, 'get_parcel', { parcel: UPS })).result!.structuredContent).toMatchObject({
      files: [{ id: FILE, name: 'Receipt.pdf', type: 'application/pdf', size: PDF.byteLength }],
    });

    for (const args of [{}, { file: given, link: 'https://files.example/Receipt.pdf' }]) {
      expect((await call(secret, 'add_parcel_file', { parcel: UPS, ...args })).result).toMatchObject({
        isError: true, content: [{ text: 'Give the photo or PDF either as file or as link.' }],
      });
    }
    vi.mocked(downloadedFile).mockRejectedValueOnce(new HttpError(415, 'Peek takes photos (JPEG, PNG or WebP) and PDFs'));
    expect((await call(secret, 'add_parcel_file', { parcel: UPS, link: 'https://files.example/photo.heic' })).result).toMatchObject({
      isError: true, content: [{ text: 'Peek takes photos (JPEG, PNG or WebP) and PDFs' }],
    });
    vi.mocked(downloadedFile).mockResolvedValueOnce({ bytes: PDF, type: 'application/pdf', name: 'Invoice.pdf' });
    request.mockRejectedValueOnce(new SupabaseError('The account\'s 200 MB for files are used', 400, 'PF002'));
    expect((await call(secret, 'add_parcel_file', { parcel: UPS, link: 'https://files.example/Invoice.pdf' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('200 MB') }],
    });
    parcel.package_files.push(...Array.from({ length: 4 }, (_, index) => ({ ...parcel.package_files[0], id: `7f000000-0000-4000-a000-00000000001${index}`, name: `Page ${index}.pdf` })));
    vi.mocked(downloadedFile).mockResolvedValueOnce({ bytes: PDF, type: 'application/pdf', name: 'Invoice.pdf' });
    expect((await call(secret, 'add_parcel_file', { parcel: UPS, link: 'https://files.example/Invoice.pdf' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('up to 5 files') }],
    });
    // The last one sent again, its answer lost, is the one kept, in a full note too.
    expect((await call(secret, 'add_parcel_file', { parcel: UPS, link: 'https://files.example/Receipt.pdf' })).result!.structuredContent)
      .toMatchObject({ file: { id: FILE }, outcome: 'known' });
    parcel.package_files.splice(1);
    expect(downloadedFile).toHaveBeenCalledTimes(6);

    expect((await call(secret, 'remove_parcel_file', { parcel: UPS, file: 'Invoice.pdf' })).result).toMatchObject({
      isError: true, content: [{ text: `No one file on this parcel's note is "Invoice.pdf". Its files: "Receipt.pdf" (${FILE}).` }],
    });
    expect((await call(otherAccount(), 'remove_parcel_file', { parcel: parcel.id, file: FILE })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('No such parcel in this Peek account.') }],
    });
    expect((await call(secret, 'remove_parcel_file', { parcel: UPS, file: 'receipt.pdf' })).result!.structuredContent).toEqual({
      id: parcel.id, removed: { id: FILE, name: 'Receipt.pdf', type: 'application/pdf', size: PDF.byteLength },
    });
    expect(request).toHaveBeenLastCalledWith(
      `/rest/v1/package_files?id=eq.${FILE}&package_id=eq.${parcel.id}&user_id=eq.${userId}&select=id`,
      { method: 'DELETE', prefer: 'return=representation' },
    );
    expect((await call(secret, 'remove_parcel_file', { parcel: UPS, file: FILE })).result).toMatchObject({
      isError: true, content: [{ text: 'This parcel\'s note has no photo or PDF.' }],
    });
  });

  it('takes 20 files a minute from an account\'s assistants together, as the app\'s', async () => {
    const PDF = new TextEncoder().encode('%PDF-1.4 synthetic');
    const FILE = '7f000000-0000-4000-a000-000000000001';
    vi.spyOn(service, 'getOwnedPackage').mockImplementation(async (_, owner) => (owner === otherUser
      ? { ...stored(9, 'in_transit', { trackingNumber: UPS }), package_files: [{ id: FILE, name: 'Receipt.pdf', content_type: 'application/pdf', size: PDF.byteLength, created_at: ADDED }] } as never
      : null));
    vi.mocked(downloadedFile).mockResolvedValue({ bytes: PDF, type: 'application/pdf', name: 'Receipt.pdf' });
    const each = [connect(['parcels:edit'], otherUser), connect(['parcels:edit'], otherUser)];
    const send = async (index: number) => (await call(each[index % 2]!, 'add_parcel_file', { parcel: '7d000000-0000-4000-a000-000000000009', link: 'https://files.example/Receipt.pdf' })).result!;
    for (let index = 0; index < 20; index += 1) expect((await send(index)).structuredContent).toMatchObject({ outcome: 'known' });
    expect(await send(20)).toMatchObject({ isError: true, content: [{ text: 'Too many files at once: send this one again in a minute.' }] });
    expect(downloadedFile).toHaveBeenCalledTimes(20);
  });

  it('takes a file shared in ChatGPT as the Apps SDK hands it', async () => {
    const response = await mcp(connect(['parcels:edit']), 'tools/list');
    const tools = (await rpc(response)).result!.tools! as Array<{ name: string; inputSchema: { properties: Record<string, { properties?: object; required?: string[] }> }; _meta?: Record<string, unknown> }>;
    const tool = tools.find(({ name }) => name === 'add_parcel_file')!;
    expect(tool._meta).toMatchObject({ 'openai/fileParams': ['file'] });
    expect(Object.keys(tool.inputSchema.properties.file!.properties!).sort()).toEqual(['download_url', 'file_id', 'file_name', 'mime_type']);
    expect(tool.inputSchema.properties.file!.required!.sort()).toEqual(['download_url', 'file_id']);
  });

  it('changes the carrier of the caller\'s own parcel and checks it again, as the edit sheet does', async () => {
    const parcel = { ...stored(8, 'in_transit', { trackingNumber: UPS }), dpd_postcode: null };
    ownParcel(parcel);
    const change = vi.spyOn(service, 'changeAccountPackageCarrier').mockResolvedValue(true);
    const enqueue = vi.spyOn(service, 'enqueueSyncJob').mockResolvedValue({ row: { id: '8e000000-0000-4000-a000-000000000001' }, queued: true } as Awaited<ReturnType<typeof service.enqueueSyncJob>>);
    const secret = connect(['parcels:read', 'parcels:edit']);

    const changed = await call(secret, 'change_carrier', { parcel: UPS, carrier: 'dhl' });
    expect(changed.result!.structuredContent).toEqual({ id: parcel.id, carrier: 'DHL', carrierId: 'dhl', checking: true });
    expect(change).toHaveBeenCalledExactlyOnceWith(userId, parcel.id, 'dhl', null, null, null);
    expect(enqueue).toHaveBeenCalledExactlyOnceWith({ userId, packageId: parcel.id, reason: 'changed' });

    // The carrier it has already: nothing to change or check.
    expect((await call(secret, 'change_carrier', { parcel: UPS, carrier: 'ups' })).result!.structuredContent).toMatchObject({ carrierId: 'ups', checking: false });
    for (const carrier of ['no-such-carrier', 'unknown']) {
      expect((await call(secret, 'change_carrier', { parcel: UPS, carrier })).result).toMatchObject({
        isError: true, content: [{ text: expect.stringContaining('find_carriers') }],
      });
    }
    change.mockRejectedValueOnce(new SupabaseError('Invalid delivery postcode', 400, '22023'));
    expect((await call(secret, 'change_carrier', { parcel: UPS, carrier: 'dhl' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('Invalid delivery postcode') }],
    });
    expect((await call(otherAccount(), 'change_carrier', { parcel: parcel.id, carrier: 'dhl' })).result).toMatchObject({ isError: true });
    expect(change).toHaveBeenCalledTimes(2);
    expect(enqueue).toHaveBeenCalledTimes(1);
  });

  it('keeps the parcel\'s postcode for a carrier that takes one, and checks no archived parcel', async () => {
    const parcel = { ...stored(9, 'in_transit', { trackingNumber: 'SYNTHETIC0009', archived: true }), carrier: 'dpd-fr', dpd_postcode: '10115' };
    ownParcel(parcel);
    const change = vi.spyOn(service, 'changeAccountPackageCarrier').mockResolvedValue(true);
    const enqueue = vi.spyOn(service, 'enqueueSyncJob');
    const secret = connect(['parcels:edit']);

    expect((await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'dpd-de' })).result!.structuredContent)
      .toMatchObject({ carrierId: 'dpd-de', checking: false });
    expect(change).toHaveBeenLastCalledWith(userId, parcel.id, 'dpd-de', null, '10115', null);
    await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'dpd-de', postcode: '' });
    expect(change).toHaveBeenLastCalledWith(userId, parcel.id, 'dpd-de', null, null, null);
    // A carrier that takes no postcode is given none.
    await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'hermes-de' });
    expect(change).toHaveBeenLastCalledWith(userId, parcel.id, 'hermes-de', null, null, null);
    // DHL reads one it doesn't ask for: its own parcel keeps it, and another's isn't given to it.
    const dhl = { ...parcel, carrier: 'dhl', tracking_number: '00340434161094000001', tracking_url: 'https://www.dhl.de/1' };
    ownParcel(dhl);
    await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'dhl', trackingLink: '' });
    expect(change).toHaveBeenLastCalledWith(userId, parcel.id, 'dhl', null, '10115', null);
    ownParcel({ ...dhl, carrier: 'dpd-de' });
    await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'dhl' });
    expect(change).toHaveBeenLastCalledWith(userId, parcel.id, 'dhl', null, null, null);
    expect(enqueue).not.toHaveBeenCalled();
  });

  it('keeps the private link of the parcel\'s own carrier, and gives a tracking service the postcode it asks for beside it', async () => {
    const link = 'https://tracking.app.planzer.ch/delivery/info?deliveryNumber=49361725&t=synthetic-token-0';
    const base = stored(20, 'in_transit', { trackingNumber: '528170049361725' });
    const parcel = { ...base, carrier: 'planzer', tracking_url: link, dpd_postcode: null };
    ownParcel(parcel);
    const change = vi.spyOn(service, 'changeAccountPackageCarrier').mockResolvedValue(true);
    vi.spyOn(service, 'enqueueSyncJob').mockResolvedValue({ row: { id: '8e000000-0000-4000-a000-000000000004' }, queued: true } as Awaited<ReturnType<typeof service.enqueueSyncJob>>);
    const secret = connect(['parcels:read', 'parcels:edit']);

    expect((await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'planzer' })).result!.structuredContent)
      .toMatchObject({ carrierId: 'planzer', checking: false });
    expect(change).not.toHaveBeenCalled();

    const give = vi.spyOn(service, 'setAccountProviderPostcode').mockResolvedValue(true);
    const asked = { ...parcel, carrier_data: { ...base.carrier_data, routing: { provider_input_needed: { provider: 'Ship24', field: 'dpdPostcode' } } } };
    ownParcel(asked);
    expect((await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'planzer', postcode: '8001' })).result!.structuredContent)
      .toMatchObject({ carrierId: 'planzer', postcodeFor: 'Ship24' });
    expect(give).toHaveBeenCalledExactlyOnceWith(userId, parcel.id, '8001');

    // The link is one carrier's own: another carrier is given none.
    await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'swiss-post' });
    expect(change).toHaveBeenCalledExactlyOnceWith(userId, parcel.id, 'swiss-post', null, null, null);
  });

  it('gives a tracking service the postcode it asks for where the app\'s "Add postcode" saves it, and checks the parcel again', async () => {
    const base = stored(19, 'pending', { trackingNumber: 'RR471035825CH' });
    const asked = { ...base, carrier: 'swiss-post', dpd_postcode: null, sync_status: 'waiting', tracking_events: [],
      carrier_data: { ...base.carrier_data, routing: { provider_input_needed: { provider: 'Ship24', field: 'dpdPostcode' } } } };
    ownParcel(asked);
    const give = vi.spyOn(service, 'setAccountProviderPostcode').mockResolvedValue(true);
    const change = vi.spyOn(service, 'changeAccountPackageCarrier').mockResolvedValue(true);
    const enqueue = vi.spyOn(service, 'enqueueSyncJob').mockResolvedValue({ row: { id: '8e000000-0000-4000-a000-000000000003' }, queued: true } as Awaited<ReturnType<typeof service.enqueueSyncJob>>);
    const secret = connect(['parcels:read', 'parcels:edit']);

    const given = await call(secret, 'change_carrier', { parcel: asked.id, carrier: 'swiss-post', postcode: ' 8001 ' });
    expect(given.result!.structuredContent).toEqual({ id: asked.id, carrier: 'Swiss Post', carrierId: 'swiss-post', postcodeFor: 'Ship24', checking: true });
    expect(JSON.stringify(given)).not.toContain('8001');
    expect(give).toHaveBeenCalledExactlyOnceWith(userId, asked.id, '8001');
    expect(enqueue).toHaveBeenCalledExactlyOnceWith({ userId, packageId: asked.id, reason: 'changed' });

    // What is no postcode is refused, by Peek or by the database.
    expect((await call(secret, 'change_carrier', { parcel: asked.id, carrier: 'swiss-post', postcode: 'not one' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('not a delivery postcode') }],
    });
    give.mockRejectedValueOnce(new SupabaseError('Invalid delivery postcode', 400, '22023'));
    expect((await call(secret, 'change_carrier', { parcel: asked.id, carrier: 'swiss-post', postcode: '8001' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('not a delivery postcode') }],
    });
    expect((await call(otherAccount(), 'change_carrier', { parcel: asked.id, carrier: 'swiss-post', postcode: '8001' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('No such parcel in this Peek account.') }],
    });

    // A parcel under no carrier keeps it to give the tracking service its postcode.
    const unknown = { ...asked, carrier: 'unknown' };
    ownParcel(unknown);
    expect((await call(secret, 'change_carrier', { parcel: asked.id, carrier: 'unknown', postcode: '8001' })).result!.structuredContent)
      .toMatchObject({ carrierId: 'unknown', postcodeFor: 'Ship24' });
    expect(give).toHaveBeenCalledTimes(3);
    expect(change).not.toHaveBeenCalled();

    // Where nothing asks, a carrier that takes no postcode is given none, as before.
    ownParcel({ ...asked, carrier_data: base.carrier_data });
    expect((await call(secret, 'change_carrier', { parcel: asked.id, carrier: 'swiss-post', postcode: '8001' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('not used for this carrier') }],
    });
    expect(give).toHaveBeenCalledTimes(3);
  });

  it('keeps the country a kept postcode was given with, or takes another', async () => {
    // Synthetic Belgian postcode for a Spring GDS parcel, as its carrier takes postcodes from abroad.
    const base = stored(18, 'in_transit', { trackingNumber: '3SABCD826405193' });
    const parcel = { ...base, carrier: 'ups', dpd_postcode: '1000',
      carrier_data: { ...base.carrier_data, postcode_country: { postcode: '1000', country: 'BE' } } };
    ownParcel(parcel);
    const change = vi.spyOn(service, 'changeAccountPackageCarrier').mockResolvedValue(true);
    vi.spyOn(service, 'enqueueSyncJob').mockResolvedValue({ row: { id: '8e000000-0000-4000-a000-000000000002' }, queued: true } as Awaited<ReturnType<typeof service.enqueueSyncJob>>);
    const write = vi.spyOn(service, 'updatePackageAtGeneration').mockResolvedValue(true);
    const readBack = vi.spyOn(service, 'getPackage');
    const secret = connect(['parcels:edit']);

    // The row the change stores holds the postcode with the country the change kept: nothing to write after it.
    const after = { ...parcel, carrier: 'spring-gds', tracking_generation: 'generation-1' };
    vi.mocked(service.getOwnedPackage).mockResolvedValueOnce(parcel);
    readBack.mockResolvedValueOnce(after);
    expect((await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'spring-gds' })).result!.structuredContent).toMatchObject({ carrierId: 'spring-gds' });
    expect(change).toHaveBeenLastCalledWith(userId, parcel.id, 'spring-gds', null, '1000', null);
    expect(write).not.toHaveBeenCalled();
    // The same postcode given again keeps its country too: the parcel holds all of it already.
    vi.mocked(service.getOwnedPackage).mockResolvedValueOnce(after);
    expect((await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'spring-gds', postcode: '1000' })).result!.structuredContent)
      .toMatchObject({ checking: false });
    // A new postcode takes the country given with it.
    const moved = { ...after, dpd_postcode: '1050', carrier_data: {}, tracking_generation: 'generation-2' };
    vi.mocked(service.getOwnedPackage).mockResolvedValueOnce(after);
    readBack.mockResolvedValueOnce(moved);
    await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'spring-gds', postcode: '1050', postcodeCountry: 'be' });
    expect(change).toHaveBeenLastCalledWith(userId, parcel.id, 'spring-gds', null, '1050', null);
    expect(write).toHaveBeenLastCalledWith(parcel.id, 'generation-2', expect.objectContaining({
      carrier_data: expect.objectContaining({ postcode_country: { postcode: '1050', country: 'BE' } }),
    }));
    // Another postcode saved since this change keeps its own country.
    write.mockClear();
    vi.mocked(service.getOwnedPackage).mockResolvedValueOnce(moved);
    readBack.mockResolvedValueOnce({ ...moved, dpd_postcode: '75001', tracking_generation: 'generation-3' });
    await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'spring-gds', postcode: '1060', postcodeCountry: 'be' });
    expect(write).not.toHaveBeenCalled();
  });

  it('takes the last digits of the recipient\'s phone for a carrier that reads them, and keeps them unless given others', async () => {
    const parcel = { ...stored(19, 'in_transit', { trackingNumber: 'JMX000000000001' }), carrier: 'ups', dpd_postcode: null, phone_digits: null as string | null };
    ownParcel(parcel);
    const change = vi.spyOn(service, 'changeAccountPackageCarrier').mockResolvedValue(true);
    vi.spyOn(service, 'enqueueSyncJob').mockResolvedValue({ row: { id: '8e000000-0000-4000-a000-000000000003' }, queued: true } as Awaited<ReturnType<typeof service.enqueueSyncJob>>);
    const write = vi.spyOn(service, 'updatePackage').mockResolvedValue(undefined);
    const secret = connect(['parcels:edit']);

    const found = (await call(connect(['parcels:read']), 'find_carriers', { search: 'J&T Express Mexico' })).result!.structuredContent as {
      carriers: Array<{ id: string; inputs?: Array<{ input: string }> }>;
    };
    expect(found.carriers.find(({ id }) => id === 'j-and-t-mx')?.inputs).toEqual([expect.objectContaining({ input: 'phoneDigits' })]);
    await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'j-and-t-mx', phoneDigits: ' 0123 ' });
    expect(change).toHaveBeenLastCalledWith(userId, parcel.id, 'j-and-t-mx', null, null, '0123');
    expect(write).not.toHaveBeenCalled();
    expect((await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'j-and-t-mx', phoneDigits: '12a4' })).result).toMatchObject({
      isError: true, content: [{ text: expect.stringContaining('last four digits') }],
    });

    // Stored digits stay for a carrier that reads them, and a call that changes nothing changes nothing.
    Object.assign(parcel, { carrier: 'j-and-t-mx', phone_digits: '0123' });
    expect((await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'j-and-t-mx' })).result!.structuredContent).toMatchObject({ checking: false });
    await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'j-and-t-cn' });
    expect(change).toHaveBeenLastCalledWith(userId, parcel.id, 'j-and-t-cn', null, null, null);
    // A carrier that reads none forgets them.
    await call(secret, 'change_carrier', { parcel: parcel.id, carrier: 'ups' });
    expect(change).toHaveBeenLastCalledWith(userId, parcel.id, 'ups', null, null, null);
    expect(change).toHaveBeenCalledTimes(3);
  });

  it('turns a parcel\'s notifications and emails off or on, for the caller\'s own parcel only', async () => {
    const parcel = stored(10, 'in_transit', { trackingNumber: UPS });
    ownParcel(parcel);
    const update = vi.spyOn(service, 'updateAccountPackage').mockResolvedValue(true);
    const secret = connect(['parcels:edit']);

    // A grant that may not read hears back what it set, not the parcel's other setting; one that may read hears both.
    expect((await call(secret, 'set_parcel_notifications', { parcel: UPS, notifications: false })).result!.structuredContent)
      .toEqual({ id: parcel.id, notifications: false });
    expect((await call(connect(['parcels:read', 'parcels:edit']), 'set_parcel_notifications', { parcel: UPS, notifications: false }))
      .result!.structuredContent).toEqual({ id: parcel.id, notifications: false, emails: true });
    expect(update).toHaveBeenLastCalledWith(userId, parcel.id, { notifications_muted: true });
    expect((await call(secret, 'set_parcel_notifications', { parcel: UPS, notifications: true, emails: false })).result!.structuredContent)
      .toEqual({ id: parcel.id, notifications: true, emails: false });
    expect(update).toHaveBeenLastCalledWith(userId, parcel.id, { notifications_muted: false, email_muted: true });
    expect((await call(secret, 'set_parcel_notifications', { parcel: UPS })).result).toMatchObject({ isError: true });
    expect((await call(otherAccount(), 'set_parcel_notifications', { parcel: parcel.id, emails: false })).result).toMatchObject({ isError: true });
    expect(update).toHaveBeenCalledTimes(3);
  });

  it('finds carriers by name, country or number from the catalog, asking none', async () => {
    const fetched = vi.spyOn(globalThis, 'fetch');
    const secret = connect(['parcels:read']);
    const found = async (args: Record<string, unknown>) => (await call(secret, 'find_carriers', args)).result!.structuredContent as {
      total: number; carriers: Array<{ id: string; name: string; inputs?: Array<{ input: string; optional: boolean }>; fitsNumber?: boolean }>;
    };

    expect((await found({ search: 'Colissimo' })).carriers[0]).toMatchObject({ id: 'la-poste' });
    // By the name Peek shows a carrier under in another writing, too.
    for (const id of ['swiss-post', 'fedex', 'zto'] as const) {
      for (const name of localCarrierNames(id)) expect((await found({ search: name })).carriers.map((carrier) => carrier.id), name).toContain(id);
    }
    expect((await found({ trackingNumber: UPS })).carriers).toEqual([expect.objectContaining({ id: 'ups', fitsNumber: true })]);
    const german = await found({ search: 'Germany' });
    expect(german.carriers.length).toBeLessThanOrEqual(10);
    expect(german.total).toBeGreaterThanOrEqual(german.carriers.length);
    expect(german.carriers.find(({ id }) => id === 'gls-de')?.inputs).toEqual([{ input: 'postcode', optional: false }]);
    expect((await call(secret, 'find_carriers', {})).result).toMatchObject({ isError: true });
    expect(fetched).not.toHaveBeenCalled();
  });

  it('opens no stream and ends no session, and is not there where assistants are switched off', async () => {
    for (const handler of [mcpGet, mcpDelete]) {
      const response = handler();
      expect(response.status).toBe(405);
      expect(response.headers.get('allow')).toBe('POST');
    }
    vi.stubEnv('ASSISTANTS', 'off');
    for (const handler of [mcpGet, mcpDelete]) expect(handler().status).toBe(404);
  });

  it('keeps a comma or a quote in a tracking number within that number', async () => {
    const asked: unknown[] = [];
    vi.spyOn(service as unknown as { request: (path: string, init?: { body?: unknown }) => Promise<unknown> }, 'request')
      .mockImplementation(async (path: string, init?: { body?: unknown }) => {
        if (path === '/rest/v1/rpc/account_tracking_numbers') asked.push(init?.body);
        return [];
      });
    const lookup = await call(connect(['parcels:read']), 'get_parcel', { parcel: 'SYNTHETICA","SYNTHETICB' });
    expect(lookup.result).toMatchObject({ isError: true });
    expect(asked).toEqual([{ p_user_id: expect.any(String), p_numbers: ['SYNTHETICA","SYNTHETICB'] }]);
  });

  it('refuses another site\'s page', async () => {
    const secret = connect(['parcels:read']);
    expect((await mcpPost(mcpRequest(secret, 'tools/list', {}, 'legacy', { origin: 'https://attacker.example.net' }), none)).status).toBe(403);
    expect((await mcpPost(mcpRequest(secret, 'tools/list', {}, 'legacy', { 'sec-fetch-site': 'cross-site' }), none)).status).toBe(403);
  });
});

describe('the order routes, for a Peek token', () => {
  function send(route: typeof keepOrder, secret: string, path: string, body?: unknown) {
    return route(new NextRequest(`https://peek.example${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `Bearer ${secret}`, ...body === undefined ? {} : { 'content-type': 'application/json' } },
      ...body === undefined ? {} : { body: JSON.stringify(body) },
    }), none);
  }
  const numbered = (secret: string, body: unknown, id = SHOES.id) => orderNumber(new NextRequest(`https://peek.example/api/orders/${id}/number`, {
    method: 'POST', headers: { authorization: `Bearer ${secret}`, 'content-type': 'application/json' }, body: JSON.stringify(body),
  }), { params: Promise.resolve({ orderId: id }) });

  it('lists and keeps the account\'s orders and gives one its number, as a script does with a personal token', async () => {
    vi.stubEnv('PERSONAL_TOKENS', 'on');
    const request = orders({ ...SHOES });
    const secret = connect(['parcels:read', 'parcels:write'], userId, 'personal');
    const listed = await send(listOrders, secret, '/api/orders');
    expect(listed.status).toBe(200);
    expect(await listed.json()).toEqual({ orders: [SHOES] });
    const kept = await send(keepOrder, secret, '/api/orders', { label: 'Desk lamp', note: 'Blue' });
    expect(kept.status).toBe(201);
    expect(await kept.json()).toMatchObject({ label: 'Desk lamp', note: 'Blue' });
    expect(request).toHaveBeenCalledWith('/rest/v1/rpc/keep_account_order', {
      method: 'POST', body: { p_user_id: userId, p_label: 'Desk lamp', p_note: 'Blue', p_shop_name: null, p_ordered_on: null, p_stage: null },
    });

    vi.mocked(addParcelsFromText).mockResolvedValue([
      { trackingNumber: UPS, carrier: 'ups', outcome: 'added', packageId: ADDED_ID, jobId: null, order: SHOES.id },
    ]);
    const added = await numbered(secret, { trackingNumber: ` ${UPS} `, carrier: 'unknown' });
    expect(added.status).toBe(201);
    expect(await added.json()).toEqual({ packageId: ADDED_ID });
    expect(addParcelsFromText).toHaveBeenCalledExactlyOnceWith(expect.any(SupabaseServiceClient), userId, UPS, '', [], {
      trust: 'sent', addedBy: { by: 'assistant', assistant: 'personal' }, order: { id: SHOES.id },
    });
    expect(vi.mocked(recordParcelOrder).mock.calls).toEqual([['kept', 'api'], ['numbered', 'api']]);
    expect(vi.mocked(recordAssistantToolCall).mock.calls).toEqual([
      ['personal', 'api_orders', 'ok'], ['personal', 'api_keep_order', 'ok'], ['personal', 'api_order_number', 'ok'],
    ]);

    vi.mocked(addParcelsFromText).mockResolvedValue([{ trackingNumber: UPS, carrier: 'ups', outcome: 'known', packageId: ADDED_ID }]);
    const twice = await numbered(secret, { trackingNumber: UPS });
    expect(twice.status).toBe(409);
    expect(await twice.json()).toEqual({ error: 'This tracking number is already in your delivery box', packageId: ADDED_ID });
    vi.mocked(addParcelsFromText).mockResolvedValue([{ trackingNumber: UPS, carrier: 'ups', outcome: 'known', packageId: ADDED_ID, order: SHOES.id }]);
    const joined = await numbered(secret, { trackingNumber: UPS });
    expect(joined.status).toBe(200);
    expect(await joined.json()).toEqual({ packageId: ADDED_ID });
    expect(vi.mocked(recordParcelOrder).mock.lastCall).toEqual(['joined', 'api']);
    const elsewhere = await numbered(secret, { trackingNumber: UPS }, '7e000000-0000-4000-a000-0000000000ff');
    expect(elsewhere.status).toBe(404);
    expect((await numbered(secret, { trackingNumber: `${UPS} 1Z999AA10123456793` })).status).toBe(400);
    expect((await numbered(secret, {})).status).toBe(400);
    expect(addParcelsFromText).toHaveBeenCalledTimes(3);
  });

  it('lets a token that may only read list the orders and nothing more, and takes no personal token while those are off', async () => {
    const request = orders({ ...SHOES });
    const reader = connect(['parcels:read']);
    expect((await send(listOrders, reader, '/api/orders')).status).toBe(200);
    const refused = await send(keepOrder, reader, '/api/orders', { label: 'Desk lamp' });
    expect(refused.status).toBe(403);
    expect(refused.headers.get('www-authenticate')).toBe('Bearer error="insufficient_scope", scope="parcels:write"');
    expect((await numbered(reader, { trackingNumber: UPS })).status).toBe(403);
    vi.stubEnv('PERSONAL_TOKENS', '');
    const personal = connect(['parcels:read', 'parcels:write'], userId, 'personal');
    expect((await send(keepOrder, personal, '/api/orders', { label: 'Desk lamp' })).status).toBe(401);
    expect(request.mock.calls.filter(([path]) => path === '/rest/v1/rpc/keep_account_order')).toHaveLength(0);
    expect(addParcelsFromText).not.toHaveBeenCalled();
  });
});

describe('the OAuth endpoints', () => {
  function form(path: string, values: Record<string, string>, type = 'application/x-www-form-urlencoded') {
    return new NextRequest(`https://peek.example${path}`, { method: 'POST', headers: { 'content-type': type }, body: new URLSearchParams(values).toString() });
  }

  it('describe the server and the resource', async () => {
    for (const [handler, resource] of [[protectedResource, 'https://peek.example'], [mcpResource, 'https://peek.example/mcp']] as const) {
      const response = handler();
      expect(response.status).toBe(200);
      expect(response.headers.get('cache-control')).toBe('public, max-age=3600');
      expect(await response.json()).toMatchObject({ resource, authorization_servers: ['https://peek.example'] });
    }
    expect(await authorizationServer().json()).toMatchObject({ issuer: 'https://peek.example', token_endpoint: 'https://peek.example/oauth/token' });
  });

  it('publish the Home Assistant integration\'s client document at the address it names as its id', async () => {
    const response = homeAssistant();
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toMatch(/^application\/json/);
    expect(response.headers.get('cache-control')).toBe('public, max-age=3600');
    expect(await response.json()).toEqual({
      client_id: 'https://peek.example/oauth/clients/home-assistant.json',
      client_name: 'Home Assistant',
      client_uri: 'https://peek.example/assistants',
      redirect_uris: ['https://my.home-assistant.io/redirect/oauth'],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
      scope: 'parcels:read parcels:write parcels:edit',
    });
  });

  it('trade a code for tokens from a form, and refuse JSON with an OAuth error', async () => {
    const redeem = vi.spyOn(service, 'redeemAssistantCode').mockResolvedValue({ userId, grantId: '6c000000-0000-4000-a000-0000000000f1', scopes: ['parcels:read'] });
    const verifier = 'v'.repeat(64);
    const response = await token(form('/oauth/token', {
      grant_type: 'authorization_code', code: newSecret('code'), redirect_uri: 'https://assistant.example.com/callback', code_verifier: verifier, client_id: newClientId(),
    }), none);
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toMatchObject({ token_type: 'Bearer', scope: 'parcels:read' });
    expect(redeem).toHaveBeenCalledWith(expect.objectContaining({ challenge: pkceChallenge(verifier) }));

    const json = await token(new NextRequest('https://peek.example/oauth/token', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }), none);
    expect(json.status).toBe(400);
    expect((await json.json()).error).toBe('invalid_request');
  });

  it('name each refusal\'s OAuth error in its request line', async () => {
    const output = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(service, 'refreshAssistantTokens').mockResolvedValue(null);
    await token(form('/oauth/token', { grant_type: 'refresh_token', refresh_token: newSecret('refresh'), client_id: newClientId() }), none);
    await token(new NextRequest('https://peek.example/oauth/token', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }), none);
    await token(form('/oauth/token', { grant_type: 'password', client_id: newClientId() }), none);
    const requests = output.mock.calls.map(([line]) => JSON.parse(String(line)))
      .filter((line) => line.event === 'http_request')
      .map(({ route, status, error_code }) => ({ route, status, error_code }));
    expect(requests).toEqual([
      { route: '/oauth/token', status: 400, error_code: 'invalid_grant' },
      { route: '/oauth/token', status: 400, error_code: 'invalid_request' },
      { route: '/oauth/token', status: 400, error_code: 'unsupported_grant_type' },
    ]);
  });

  it('register a client from JSON only', async () => {
    const stored = vi.spyOn(service, 'registerAssistantClient').mockResolvedValue(undefined);
    const response = await register(new NextRequest('https://peek.example/oauth/register', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ client_name: 'Example Assistant', redirect_uris: ['https://assistant.example.com/callback'] }),
    }), none);
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ client_name: 'Example Assistant', token_endpoint_auth_method: 'none' });
    expect((await register(form('/oauth/register', { redirect_uris: 'https://assistant.example.com/callback' }), none)).status).toBe(415);
    expect(stored).toHaveBeenCalledTimes(1);
  });

  it('register 20 clients an hour from one IPv6 /48, whichever of its /64s they come from', async () => {
    vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
    vi.spyOn(service, 'registerAssistantClient').mockResolvedValue(undefined);
    const from = (ip: string) => register(new NextRequest('https://peek.example/oauth/register', {
      method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': ip },
      body: JSON.stringify({ client_name: 'Example Assistant', redirect_uris: ['https://assistant.example.com/callback'] }),
    }), none);
    for (let index = 0; index < 20; index += 1) expect((await from(`2001:db8:4400:${index.toString(16)}::1`)).status).toBe(201);
    expect((await from('2001:db8:4400:ff::1')).status).toBe(429);
    expect((await from('2001:db8:4401::1')).status).toBe(201);
    expect((await from('192.0.2.10')).status).toBe(201);
  });

  it('take a token back', async () => {
    const revoked = vi.spyOn(service, 'revokeAssistantToken').mockResolvedValue(undefined);
    const secret = newSecret('refresh');
    expect((await revoke(form('/oauth/revoke', { token: secret }), none)).status).toBe(200);
    expect(revoked).toHaveBeenCalledWith(secretDigest(secret), null);
  });

  it('and the MCP endpoint are not there where assistants are switched off', async () => {
    vi.stubEnv('ASSISTANTS', 'off');
    expect((await mcp(connect(['parcels:read']), 'tools/list')).status).toBe(404);
    for (const handler of [protectedResource, mcpResource, authorizationServer, homeAssistant]) expect(handler().status).toBe(404);
    expect((await token(form('/oauth/token', { grant_type: 'refresh_token' }), none)).status).toBe(404);
    expect((await revoke(form('/oauth/revoke', { token: 'x' }), none)).status).toBe(404);
    expect((await register(new NextRequest('https://peek.example/oauth/register', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ redirect_uris: ['https://assistant.example.com/callback'] }),
    }), none)).status).toBe(404);
    // Nor are they without the canonical origin, their issuer.
    vi.stubEnv('ASSISTANTS', '');
    vi.stubEnv('CANONICAL_ORIGIN', '');
    expect(protectedResource().status).toBe(404);
  });
});

describe('the parcels a token reads as JSON', () => {
  // Personal tokens are off: an assistant's access token reads the parcels without them.
  beforeEach(() => { vi.stubEnv('PERSONAL_TOKENS', ''); });

  function read(secret: string | null, query = '') {
    const headers: Record<string, string> = secret ? { authorization: `Bearer ${secret}` } : {};
    return tokenParcels(new NextRequest(`https://peek.example/api/parcels${query}`, { headers }), none);
  }

  it('gives a read token what list_parcels gives, without the receiver\'s name or postcode', async () => {
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([
      stored(1, 'in_transit'), stored(2, 'delivered'), stored(3, 'in_transit', { archived: true }),
    ]);
    const secret = connect(['parcels:read']);
    const response = await read(secret);
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(recordAssistantToolCall).toHaveBeenCalledExactlyOnceWith('claude', 'api_parcels', 'ok');
    const body = await response.json();
    expect(body).toEqual((await call(secret, 'list_parcels')).result!.structuredContent);
    expect(body).toMatchObject({ total: 1, parcels: [{ name: 'Synthetic parcel 1', carrier: 'UPS', status: 'in_transit' }] });
    expect(await (await read(secret, '?status=delivered&sort=updated&search=synthetic')).json())
      .toEqual((await call(secret, 'list_parcels', { status: 'delivered', sort: 'updated', search: 'synthetic' })).result!.structuredContent);
    const all = await (await read(secret, '?status=all&limit=2')).json();
    expect(all.total).toBe(3);
    expect(all.parcels).toHaveLength(2);
    for (const text of [JSON.stringify(body), JSON.stringify(all)]) {
      expect(text).not.toContain(RECEIVER);
      expect(text).not.toContain(POSTCODE);
    }
  });

  it('refuses a bad query, a missing or unknown token, and a token that may only write', async () => {
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([]);
    const reader = connect(['parcels:read']);
    for (const query of ['?status=lost', '?sort=cheapest', `?search=${'x'.repeat(101)}`, '?limit=0', '?limit=51', '?limit=2.5', '?timeZone=Mars/Olympus']) {
      expect((await read(reader, query)).status, query.slice(0, 20)).toBe(400);
    }
    const anonymous = await read(null);
    expect(anonymous.status).toBe(401);
    expect(anonymous.headers.get('www-authenticate')).toContain('Bearer resource_metadata=');
    expect((await read(newSecret('access'))).status).toBe(401);
    const writer = await read(connect(['parcels:write']));
    expect(writer.status).toBe(403);
    expect(writer.headers.get('www-authenticate')).toBe('Bearer error="insufficient_scope", scope="parcels:read"');
    expect(service.listAccountPackages).not.toHaveBeenCalled();
    // Only a call from a known assistant counts: a bad query and an unknown token name none.
    expect(recordAssistantToolCall).toHaveBeenCalledExactlyOnceWith('claude', 'api_parcels', 'scope');
  });

  it('shares each grant\'s 120 requests a minute with the MCP endpoint', async () => {
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([]);
    const secret = connect(['parcels:read'], otherUser);
    for (let index = 0; index < 120; index += 1) expect((await read(secret)).status).toBe(200);
    expect((await mcp(secret, 'tools/list')).status).toBe(429);
  });

  it('takes a personal token only while personal tokens are on', async () => {
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([]);
    const personal = connect(['parcels:read'], userId, 'personal');
    const refused = await read(personal);
    expect(refused.status).toBe(401);
    expect(refused.headers.get('www-authenticate')).toContain('error="invalid_token"');
    expect(service.listAccountPackages).not.toHaveBeenCalled();
    vi.stubEnv('PERSONAL_TOKENS', 'on');
    expect((await read(personal)).status).toBe(200);
  });

  it('is not there where assistants are switched off', async () => {
    vi.spyOn(service, 'listAccountPackages').mockResolvedValue([]);
    const secret = connect(['parcels:read']);
    vi.stubEnv('ASSISTANTS', 'off');
    expect((await read(secret)).status).toBe(404);
    vi.stubEnv('PERSONAL_TOKENS', 'on');
    expect((await read(connect(['parcels:read'], userId, 'personal'))).status).toBe(404);
    expect(service.listAccountPackages).not.toHaveBeenCalled();
  });
});

describe('the account\'s assistants', () => {
  const connection: AssistantGrant = {
    id: '6c000000-0000-4000-a000-0000000000c1', kind: 'personal', name: 'Home script', redirectHost: null,
    scopes: ['parcels:read'], createdAt: '2026-11-03T10:00:00.000Z', lastUsedAt: null,
  };

  function signedIn(method: string, path = '/api/account/assistants', body?: unknown) {
    return new NextRequest(`https://peek.example${path}`, {
      method,
      headers: { Authorization: 'Bearer assistants-test', ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  }

  it('are not there where assistants are switched off', async () => {
    const read = vi.spyOn(service, 'assistantGrants').mockResolvedValue([connection]);
    vi.stubEnv('ASSISTANTS', 'off');
    expect((await readAssistants(signedIn('GET'), none)).status).toBe(404);
    vi.stubEnv('PERSONAL_TOKENS', 'on');
    expect((await createToken(signedIn('POST', undefined, { name: 'Home script', scopes: ['parcels:read'] }), none)).status).toBe(404);
    expect(read).not.toHaveBeenCalled();
  });

  it('lists the connections, the address to connect to and whether what they add is notified', async () => {
    const read = vi.spyOn(service, 'assistantGrants').mockResolvedValue([connection]);
    const notify = vi.spyOn(service, 'assistantAddedNotify').mockResolvedValue(true);
    const response = await readAssistants(signedIn('GET'), none);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ connections: [connection], mcpUrl: 'https://peek.example/mcp', notifyAdded: true });
    expect(read).toHaveBeenCalledWith(userId);
    expect(notify).toHaveBeenCalledWith(userId);
  });

  it('switches the notification of the parcels they add', async () => {
    vi.spyOn(service, 'assistantGrants').mockResolvedValue([connection]);
    const save = vi.spyOn(service, 'setAssistantAddedNotify').mockResolvedValue(false);
    const response = await setAssistantsNotify(signedIn('PATCH', undefined, { notifyAdded: false }), none);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ connections: [connection], mcpUrl: 'https://peek.example/mcp', notifyAdded: false });
    expect(save).toHaveBeenCalledExactlyOnceWith(userId, false);
    for (const payload of [{}, { notifyAdded: 'no' }, { notifyAdded: null }]) {
      expect((await setAssistantsNotify(signedIn('PATCH', undefined, payload), none)).status, JSON.stringify(payload)).toBe(400);
    }
    vi.stubEnv('ASSISTANTS', 'off');
    expect((await setAssistantsNotify(signedIn('PATCH', undefined, { notifyAdded: true }), none)).status).toBe(404);
    expect(save).toHaveBeenCalledOnce();
  });

  it('makes no personal token while personal tokens are off', async () => {
    const create = vi.spyOn(service, 'createPersonalToken').mockResolvedValue(connection);
    expect((await createToken(signedIn('POST', undefined, { name: 'Home script', scopes: ['parcels:read'] }), none)).status).toBe(404);
    expect(create).not.toHaveBeenCalled();
  });

  it('makes a personal token, shown once and stored as its digest', async () => {
    vi.stubEnv('PERSONAL_TOKENS', 'on');
    const create = vi.spyOn(service, 'createPersonalToken').mockResolvedValue(connection);
    const response = await createToken(signedIn('POST', undefined, { name: '  Home\nscript ', scopes: ['parcels:write', 'parcels:read'] }), none);
    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.connection).toEqual(connection);
    expect(body.token).toMatch(/^peek_pat_[A-Za-z0-9_-]{43}$/);
    expect(create).toHaveBeenCalledExactlyOnceWith(userId, 'Home script', ['parcels:read', 'parcels:write'], secretDigest(body.token));
    expect(JSON.stringify(create.mock.calls)).not.toContain(body.token);
  });

  it('refuses a token without a name or a known scope, and an eleventh one', async () => {
    vi.stubEnv('PERSONAL_TOKENS', 'on');
    const create = vi.spyOn(service, 'createPersonalToken').mockResolvedValue(connection);
    for (const payload of [
      { scopes: ['parcels:read'] }, { name: ' \u0000 ', scopes: ['parcels:read'] }, { name: 'Home script' }, { name: 'Home script', scopes: [] },
      { name: 'Home script', scopes: 'parcels:read' }, { name: 'Home script', scopes: ['parcels:read', 'parcels:delete'] },
    ]) expect((await createToken(signedIn('POST', undefined, payload), none)).status, JSON.stringify(payload)).toBe(400);
    expect(create).not.toHaveBeenCalled();
    create.mockRejectedValue(new SupabaseError('ten tokens', 400, 'P0001'));
    expect((await createToken(signedIn('POST', undefined, { name: 'Home script', scopes: ['parcels:read'] }), none)).status).toBe(409);
  });

  it('disconnects one, even where assistants are switched off since', async () => {
    const revokeGrant = vi.spyOn(service, 'revokeAssistantGrant').mockResolvedValue(true);
    const route = (id: string) => ({ params: Promise.resolve({ id }) });
    expect((await disconnect(signedIn('DELETE', `/api/account/assistants/${connection.id}`), route(connection.id.toUpperCase()))).status).toBe(204);
    expect(revokeGrant).toHaveBeenCalledWith(userId, connection.id);
    vi.stubEnv('ASSISTANTS', 'off');
    expect((await disconnect(signedIn('DELETE', `/api/account/assistants/${connection.id}`), route(connection.id))).status).toBe(204);
    revokeGrant.mockResolvedValue(false);
    expect((await disconnect(signedIn('DELETE', `/api/account/assistants/${connection.id}`), route(connection.id))).status).toBe(404);
    expect((await disconnect(signedIn('DELETE', '/api/account/assistants/nope'), route('nope'))).status).toBe(400);
    expect(revokeGrant).toHaveBeenCalledTimes(3);
  });

  it('take the owner\'s consent while assistants can connect', async () => {
    const client = { id: newClientId(), name: 'Example Assistant', uri: null, redirectUris: ['https://assistant.example.com/callback'] };
    vi.spyOn(service, 'assistantClient').mockResolvedValue(client);
    const open = vi.spyOn(service, 'openAssistantCode').mockResolvedValue(undefined);
    const query = new URLSearchParams({
      response_type: 'code', client_id: client.id, code_challenge: pkceChallenge('v'.repeat(64)), code_challenge_method: 'S256', state: 'state-123',
    }).toString();
    const path = '/api/account/assistants/consent';

    const response = await consent(signedIn('POST', path, { query, approve: true, scopes: ['parcels:read'] }), none);
    expect(response.status).toBe(200);
    const redirect = new URL((await response.json()).redirect);
    expect(redirect.searchParams.get('code')).toMatch(/^peek_ac_/);
    expect(redirect.searchParams.get('iss')).toBe('https://peek.example');
    expect(open).toHaveBeenCalledWith(expect.objectContaining({ userId, scopes: ['parcels:read'] }));

    for (const payload of [{ query, approve: 'yes' }, { query: 42, approve: true }, { query, approve: true, scopes: 'parcels:read' }, { query: 'x'.repeat(8_001), approve: true }]) {
      expect((await consent(signedIn('POST', path, payload), none)).status, JSON.stringify(payload).slice(0, 80)).toBe(400);
    }
    vi.stubEnv('ASSISTANTS', 'off');
    expect((await consent(signedIn('POST', path, { query, approve: true }), none)).status).toBe(404);
    expect(open).toHaveBeenCalledTimes(1);
  });

  describe('with Auth asked about each token', () => {
    const START = Date.parse('2026-11-08T10:00:00Z');
    let issued = 0;

    /**
     * An access token as Auth issues them, unsigned: the fake Auth below answers for it. Each one is new, so no answer
     * is cached. Without a sign-in time its `amr` names none.
     */
    function accessToken(signedInAt: number | null, expiresAt: number): string {
      issued += 1;
      const part = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
      return [part({ alg: 'HS256', typ: 'JWT' }), part({
        sub: userId, exp: Math.floor(expiresAt / 1_000), jti: `synthetic-${issued}`,
        session_id: '7d000000-0000-4000-a000-000000000001',
        amr: signedInAt === null ? ['otp'] : [{ method: 'otp', timestamp: Math.floor(signedInAt / 1_000) }],
      }), 'signature'].join('.');
    }

    /** A refusal that asks for a sign-in now, which keeps the session, rather than one that ends it. */
    const signInAgain = (error: string) => ({ error, code: 'recent_sign_in' });

    /** Auth, accepting the tokens of sessions still open. */
    function authServer(open: Set<string>) {
      return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
        expect(String(input)).toBe('https://database.example/auth/v1/user');
        const bearer = new Headers(init?.headers).get('authorization')?.replace(/^Bearer /, '') ?? '';
        return open.has(bearer)
          ? Response.json({ id: userId, email: 'alex@example.com', email_confirmed_at: '2026-11-01T00:00:00Z' })
          : Response.json({ msg: 'invalid JWT' }, { status: 401 });
      });
    }

    function withToken(token: string, method: string, path = '/api/account/assistants', body?: unknown) {
      return new NextRequest(`https://peek.example${path}`, {
        method,
        headers: { Authorization: `Bearer ${token}`, ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
    }

    beforeEach(() => {
      vi.mocked(SupabaseAuthenticator.prototype.validate).mockRestore();
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(START);
    });
    afterEach(() => { vi.useRealTimers(); });

    it('serve a read from a checked token only until the token expires', async () => {
      vi.spyOn(service, 'assistantGrants').mockResolvedValue([connection]);
      const token = accessToken(START - 3_600_000, START + 30_000);
      const open = new Set([token]);
      const auth = authServer(open);
      expect((await readAssistants(withToken(token, 'GET'), none)).status).toBe(200);
      // Signed out elsewhere: the answer Auth gave holds while the token lasts…
      open.delete(token);
      vi.setSystemTime(START + 29_000);
      expect((await readAssistants(withToken(token, 'GET'), none)).status).toBe(200);
      expect(auth).toHaveBeenCalledOnce();
      // …and not past its expiry, inside the minute or not.
      vi.setSystemTime(START + 31_000);
      expect((await readAssistants(withToken(token, 'GET'), none)).status).toBe(401);
      expect(auth).toHaveBeenCalledTimes(2);
    });

    it('make a personal token only for a session Auth confirms now, signed in within ten minutes', async () => {
      vi.stubEnv('PERSONAL_TOKENS', 'on');
      const create = vi.spyOn(service, 'createPersonalToken').mockResolvedValue(connection);
      const make = (token: string) => createToken(withToken(token, 'POST', undefined, { name: 'Home script', scopes: ['parcels:read'] }), none);
      const recent = accessToken(START - 60_000, START + 3_600_000);
      const old = accessToken(START - 11 * 60_000, START + 3_600_000);
      const brief = accessToken(START - 60_000, START + 30_000);
      const open = new Set([recent, old, brief]);
      const auth = authServer(open);

      expect((await make(recent)).status).toBe(201);
      // Once for the request, from then on from what Auth said, and once afresh for the token.
      expect(auth).toHaveBeenCalledTimes(2);
      open.delete(recent);
      vi.setSystemTime(START + 5_000);
      const signedOut = await make(recent);
      expect(signedOut.status).toBe(401);
      expect(await signedOut.json()).toEqual({ error: 'Sign in again before making a personal token' });
      const stale = await make(old);
      expect(stale.status).toBe(401);
      expect(await stale.json()).toEqual(signInAgain('Sign in again before making a personal token'));
      // A token that says no sign-in time can't show a recent one either.
      const undated = accessToken(null, START + 3_600_000);
      open.add(undated);
      expect(await (await make(undated)).json()).toEqual(signInAgain('Sign in again before making a personal token'));

      expect((await make(brief)).status).toBe(201);
      open.delete(brief);
      vi.setSystemTime(START + 31_000);
      expect((await make(brief)).status).toBe(401);
      expect(create).toHaveBeenCalledTimes(2);
    });

    it('grant an assistant only for a session Auth confirms now, signed in within ten minutes to allow', async () => {
      const client = { id: newClientId(), name: 'Example Assistant', uri: null, redirectUris: ['https://assistant.example.com/callback'] };
      vi.spyOn(service, 'assistantClient').mockResolvedValue(client);
      const grant = vi.spyOn(service, 'openAssistantCode').mockResolvedValue(undefined);
      const query = new URLSearchParams({
        response_type: 'code', client_id: client.id, code_challenge: pkceChallenge('v'.repeat(64)), code_challenge_method: 'S256', state: 'state-123',
      }).toString();
      const answer = (token: string, approve: boolean) => consent(withToken(token, 'POST', '/api/account/assistants/consent', { query, approve, scopes: ['parcels:read'] }), none);
      const recent = accessToken(START - 60_000, START + 3_600_000);
      const old = accessToken(START - 11 * 60_000, START + 3_600_000);
      const brief = accessToken(START - 60_000, START + 30_000);
      const open = new Set([recent, old, brief]);
      authServer(open);

      expect((await answer(recent, true)).status).toBe(200);
      open.delete(recent);
      vi.setSystemTime(START + 5_000);
      const signedOut = await answer(recent, true);
      expect(signedOut.status).toBe(401);
      expect(await signedOut.json()).toEqual({ error: 'Sign in again before connecting an assistant' });
      // Refusing grants nothing: it needs a session Auth confirms, however old its sign-in.
      const ended = await answer(recent, false);
      expect(ended.status).toBe(401);
      expect(await ended.json()).toEqual({ error: 'Authentication is required' });
      const refused = await answer(old, false);
      expect(refused.status).toBe(200);
      expect(new URL((await refused.json()).redirect).searchParams.get('error')).toBe('access_denied');
      const stale = await answer(old, true);
      expect(stale.status).toBe(401);
      expect(await stale.json()).toEqual(signInAgain('Sign in again before connecting an assistant'));

      expect((await answer(brief, true)).status).toBe(200);
      open.delete(brief);
      vi.setSystemTime(START + 31_000);
      expect((await answer(brief, true)).status).toBe(401);
      expect(grant).toHaveBeenCalledTimes(2);
    });

    it('delete the account only for a session Auth confirms now, signed in within ten minutes', async () => {
      const deleted = vi.spyOn(service, 'deleteAuthUser').mockResolvedValue(undefined);
      vi.spyOn(service, 'appleSubjects').mockResolvedValue([]);
      const remove = (token: string) => deleteAccount(withToken(token, 'DELETE', '/api/account', { confirmation: 'Alex@Example.com' }), none);
      const recent = accessToken(START - 60_000, START + 3_600_000);
      const old = accessToken(START - 11 * 60_000, START + 3_600_000);
      const ahead = accessToken(START + 2 * 60_000, START + 3_600_000);
      const ending = accessToken(START - 60_000, START + 3_600_000);
      const open = new Set([recent, old, ahead, ending]);
      authServer(open);

      // An older sign-in, or one ahead of this server's clock, keeps its session and is asked for a new one; the
      // iPhone and Android apps read any 401 alike.
      for (const token of [old, ahead]) {
        const stale = await remove(token);
        expect(stale.status).toBe(401);
        expect(await stale.json()).toEqual(signInAgain('Sign in again before permanently deleting your account'));
      }
      // A session ended since its token was checked is refused plainly, which signs out.
      const mistyped = withToken(ending, 'DELETE', '/api/account', { confirmation: 'someone@else.example' });
      expect((await deleteAccount(mistyped, none)).status).toBe(400);
      open.delete(ending);
      vi.setSystemTime(START + 5_000);
      const signedOut = await remove(ending);
      expect(signedOut.status).toBe(401);
      expect(await signedOut.json()).toEqual({ error: 'Sign in again before permanently deleting your account' });
      expect(deleted).not.toHaveBeenCalled();

      expect((await remove(recent)).status).toBe(200);
      expect(deleted).toHaveBeenCalledExactlyOnceWith(userId);
    });
  });
});
