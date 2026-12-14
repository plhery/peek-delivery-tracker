import { NextRequest } from 'next/server';
import { generateKeyPairSync } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  apiRoute,
  clientNetwork,
  clientSite,
  expectedFailure,
  HttpError,
  json,
  parseUuid,
  readJsonBody,
  readJsonObject,
} from './api';
import { SupabaseAuthError, SupabaseAuthenticator } from './auth';
import { fetchBounded, parseJsonBytes } from 'universal-parcel-scraper/node';
import { RateLimiter } from './rateLimit';
import {
  APNsError,
  DeliveryLiveActivityNotificationService,
  NativePushNotificationService,
  notificationExpectedDelivery,
  notificationText,
  pushServices,
  WebPushNotificationService,
} from './push';
import {
  authConfiguration,
  deliveryServiceConfigured,
  pageSupabaseOrigins,
  serviceClient,
} from './runtime';
import * as observability from './observability';
import { databaseUnavailable } from './observability';
import { SettingError } from './settingError';
import { SupabaseClient, type SupabaseError } from './supabase';
import {
  deleteLiveActivityDevice,
  deleteLiveActivityUpdateToken,
  liveActivityDevice,
  liveActivityUpdateToken,
  nativePushDevice,
  newPackageValues,
  notificationPreferences,
  notificationPreferencesResponse,
  packageLabel,
  packageCarrierValues,
  pushEndpoint,
  pushSubscription,
} from './validation';

const originalEnvironment = {
  SUPABASE_URL: process.env.SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  VAPID_PUBLIC_KEY: process.env.VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY: process.env.VAPID_PRIVATE_KEY,
  VAPID_SUBJECT: process.env.VAPID_SUBJECT,
  CANONICAL_ORIGIN: process.env.CANONICAL_ORIGIN,
  APNS_TEAM_ID: process.env.APNS_TEAM_ID,
  APNS_KEY_ID: process.env.APNS_KEY_ID,
  APNS_PRIVATE_KEY: process.env.APNS_PRIVATE_KEY,
  APNS_BUNDLE_ID: process.env.APNS_BUNDLE_ID,
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  for (const [key, value] of Object.entries(originalEnvironment)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe('server runtime configuration', () => {
  it('distinguishes an intentionally absent service from malformed configuration', () => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_PUBLISHABLE_KEY;
    delete process.env.SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    expect(authConfiguration()).toBeNull();
    expect(serviceClient()).toBeNull();
    expect(deliveryServiceConfigured()).toBe(false);

    process.env.SUPABASE_URL = 'not-a-url';
    process.env.SUPABASE_PUBLISHABLE_KEY = 'public-key';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-key';
    expect(() => authConfiguration()).toThrow('required');
    expect(() => serviceClient()).toThrow('required');
    expect(deliveryServiceConfigured()).toBe(false);
  });

  it('lets pages reach the built-in or runtime public Supabase origin, never the address inside the server', () => {
    process.env.SUPABASE_URL = 'http://supabase.internal:8000/';
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://auth.example.com/';
    expect(pageSupabaseOrigins()).toEqual(['https://auth.example.com']);

    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    expect(pageSupabaseOrigins()).toEqual([]);

    expect(pageSupabaseOrigins({
      SUPABASE_URL: 'http://supabase.internal:8000/',
      SUPABASE_PUBLISHABLE_KEY: 'public-key',
    } as unknown as NodeJS.ProcessEnv)).toEqual([]);

    expect(pageSupabaseOrigins({
      SUPABASE_URL: 'http://supabase.internal:8000/',
      SUPABASE_PUBLIC_URL: 'https://auth.example.com/',
      SUPABASE_PUBLISHABLE_KEY: 'public-key',
    } as unknown as NodeJS.ProcessEnv)).toEqual(['https://auth.example.com']);
  });

  it('normalizes valid origins and reuses the service client', () => {
    process.env.SUPABASE_URL = 'http://supabase.internal:8000/';
    process.env.SUPABASE_PUBLISHABLE_KEY = 'public-key';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-key';

    expect(authConfiguration()).toEqual({
      url: 'http://supabase.internal:8000',
      publishableKey: 'public-key',
    });
    const first = serviceClient();
    expect(first).not.toBeNull();
    expect(serviceClient()).toBe(first);
    expect(deliveryServiceConfigured()).toBe(true);
  });
});

describe('API request boundaries', () => {
  it('adds request tracing and privacy headers to public handlers', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const route = apiRoute(async () => json({ ok: true }), {
      authenticated: false,
      loadService: false,
    });
    const response = await route(
      new NextRequest('https://delivery.example/health'),
      { params: Promise.resolve({}) },
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.get('x-request-id')).toMatch(/^[0-9a-f]{32}$/);
    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it('logs a 5xx request at error unless its route marks the failure as expected', async () => {
    const output = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const options = { authenticated: false, loadService: false };
    const send = (handler: () => Promise<Response>) => apiRoute(handler, options)(
      new NextRequest('https://delivery.example/api/example'),
      { params: Promise.resolve({}) },
    );
    await send(async () => expectedFailure(json({ ok: false }, 503)));
    await send(async () => json({ ok: false }, 503));
    await send(async () => { throw new Error('synthetic failure'); });
    const requests = (calls: unknown[][]) => calls.map(([line]) => JSON.parse(String(line)))
      .filter((line) => line.event === 'http_request')
      .map((line) => [line.level, line.status]);
    expect(requests(output.mock.calls)).toEqual([['info', 503]]);
    expect(requests(errors.mock.calls)).toEqual([['error', 503], ['error', 500]]);
  });

  it('logs the client\'s address with each request behind a trusted proxy', async () => {
    vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
    const output = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    await apiRoute(async () => json({ ok: true }), { authenticated: false, loadService: false })(
      new NextRequest('https://delivery.example/api/example', { headers: { 'cf-connecting-ip': '203.0.113.7' } }),
      { params: Promise.resolve({}) },
    );
    expect(output.mock.calls.map(([line]) => JSON.parse(String(line))).find((line) => line.event === 'http_request'))
      .toMatchObject({ status: 200, client_ip: '203.0.113.7' });
  });

  it('counts an IPv6 client as its /64 and every other address as itself', () => {
    expect(clientNetwork('198.51.100.7')).toBe('198.51.100.7');
    expect(clientNetwork('::ffff:198.51.100.7')).toBe('198.51.100.7');
    // The same address in hex, or written out in full.
    expect(clientNetwork('::ffff:c633:6407')).toBe('198.51.100.7');
    expect(clientNetwork('::FFFF:C633:6407')).toBe('198.51.100.7');
    expect(clientNetwork('0:0:0:0:0:ffff:198.51.100.7')).toBe('198.51.100.7');
    expect(clientNetwork('::ffff:0:c633:6407')).toBe('0:0:0:0::/64');
    expect(clientNetwork('2001:db8:1:2:aaaa:bbbb:cccc:dddd')).toBe('2001:db8:1:2::/64');
    expect(clientNetwork('2001:0DB8:0001:0002::1')).toBe('2001:db8:1:2::/64');
    expect(clientNetwork('2001:db8::1')).toBe('2001:db8:0:0::/64');
    expect(clientNetwork('2001:db8:1:2:3:4:5::')).toBe('2001:db8:1:2::/64');
    expect(clientNetwork('::1')).toBe('0:0:0:0::/64');
    // Without a trusted proxy every caller shares the placeholder, and one counter.
    expect(clientNetwork('untrusted')).toBe('untrusted');
    expect(clientNetwork('unknown')).toBe('unknown');
  });

  it('names the /48 of an IPv6 client, and of no other address', () => {
    expect(clientSite('2001:db8:1:2:aaaa:bbbb:cccc:dddd')).toBe('2001:db8:1::/48');
    expect(clientSite('2001:0DB8:0001:ffff::1')).toBe('2001:db8:1::/48');
    expect(clientSite('2001:db8::1')).toBe('2001:db8:0::/48');
    expect(clientSite('::1')).toBe('0:0:0::/48');
    for (const address of ['198.51.100.7', '::ffff:198.51.100.7', '::ffff:c633:6407', 'untrusted', 'unknown']) {
      expect(clientSite(address)).toBeNull();
    }
  });

  it('refuses a write without sign-in that a page of another site sends', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const handler = vi.fn(async () => json({ ok: true }));
    const open = apiRoute(handler, { authenticated: false, loadService: false });
    const send = (headers: Record<string, string>, init: { method?: string; body?: BodyInit } = { body: '{}' }) => open(
      new NextRequest('https://delivery.example/core-test/write', { method: 'POST', ...init, headers }),
      { params: Promise.resolve({}) },
    );
    const asJson = { 'content-type': 'application/json' };

    // The site's own pages, and apps and scripts, which send neither header.
    for (const headers of [
      { ...asJson, 'sec-fetch-site': 'same-origin', origin: 'https://delivery.example' },
      { ...asJson, 'sec-fetch-site': 'none' },
      { ...asJson, origin: 'https://delivery.example' },
      { ...asJson, origin: 'https://Delivery.Example', host: 'delivery.example' },
      { ...asJson, origin: 'https://delivery.example', host: 'internal:3000', 'x-forwarded-host': 'delivery.example' },
      { 'content-type': 'application/json; charset=utf-8' },
      asJson,
    ]) expect((await send(headers)).status, JSON.stringify(headers)).toBe(200);
    expect(handler).toHaveBeenCalledTimes(7);

    // What a browser sends for a page elsewhere, with or without Sec-Fetch-Site.
    for (const headers of [
      { ...asJson, 'sec-fetch-site': 'cross-site', origin: 'https://elsewhere.example' },
      { ...asJson, 'sec-fetch-site': 'same-site', origin: 'https://other.delivery.example' },
      { ...asJson, 'sec-fetch-site': 'cross-site' },
      { ...asJson, origin: 'https://elsewhere.example' },
      { ...asJson, origin: 'https://elsewhere.example', host: 'internal:3000', 'x-forwarded-host': 'delivery.example' },
      { ...asJson, origin: 'null' },
    ]) {
      const refused = await send(headers);
      expect(refused.status, JSON.stringify(headers)).toBe(403);
      await expect(refused.json()).resolves.toEqual({ error: 'Requests from other sites are not accepted' });
    }

    // The bodies a page can send elsewhere unasked are never JSON.
    for (const headers of [
      { 'content-type': 'text/plain;charset=UTF-8' },
      { 'content-type': 'application/x-www-form-urlencoded' },
      { 'content-type': 'application/jsonp' },
    ]) expect((await send(headers)).status, JSON.stringify(headers)).toBe(415);
    expect((await send({ 'content-length': '2' }, { body: new Uint8Array([123, 125]) })).status).toBe(415);
    expect(handler).toHaveBeenCalledTimes(7);

    // A write without a body declares nothing, and a read is anyone's to make.
    expect((await send({ 'sec-fetch-site': 'same-origin' }, { method: 'DELETE' })).status).toBe(200);
    expect((await send({ 'sec-fetch-site': 'cross-site' }, { method: 'DELETE' })).status).toBe(403);
    expect((await send({ 'sec-fetch-site': 'cross-site', origin: 'https://elsewhere.example' }, { method: 'GET' })).status).toBe(200);
  });

  it('leaves a signed-in request to its token, wherever it comes from', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    process.env.SUPABASE_URL = 'https://database.example';
    process.env.SUPABASE_PUBLISHABLE_KEY = 'public-key';
    vi.spyOn(SupabaseAuthenticator.prototype, 'validate').mockResolvedValue({
      id: '10000000-0000-0000-0000-000000000009', email: null, authenticatedAt: null, sessionId: null,
    });
    const route = apiRoute(async () => json({ ok: true }), { loadService: false });
    const response = await route(new NextRequest('https://delivery.example/core-test/signed-in', {
      method: 'POST', body: '{}',
      headers: { authorization: 'Bearer core-test', 'sec-fetch-site': 'cross-site', origin: 'https://elsewhere.example' },
    }), { params: Promise.resolve({}) });
    expect(response.status).toBe(200);
  });

  it('admits signed-in requests by network: the addresses of an IPv6 /64 share one allowance', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
    process.env.SUPABASE_URL = 'https://database.example';
    process.env.SUPABASE_PUBLISHABLE_KEY = 'public-key';
    const fetcher = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({ msg: 'invalid JWT' }, { status: 401 }));
    const route = apiRoute(async () => json({ ok: true }), { loadService: false });
    // Each request presents a token of its own, so only the address allowance can fill.
    let sent = 0;
    const send = (address: string) => route(new NextRequest('https://delivery.example/core-test/admission', {
      headers: { authorization: `Bearer core-test-${sent += 1}`, 'cf-connecting-ip': address },
    }), { params: Promise.resolve({}) });
    const statuses = new Set<number>();
    for (let host = 0; host < 900; host += 1) statuses.add((await send(`2001:db8:6:6:${host.toString(16)}::1`)).status);
    expect([...statuses]).toEqual([401]);
    const refused = await send('2001:db8:6:6:ffff:ffff:ffff:ffff');
    expect(refused.status).toBe(429);
    expect(refused.headers.get('retry-after')).toBeTruthy();
    // Another /64, and an IPv4 address, keep their own.
    expect((await send('2001:db8:6:7::1')).status).toBe(401);
    expect((await send('198.51.100.66')).status).toBe(401);
    // None of those tokens could be one Auth issues: Auth was never asked.
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('shares a named allowance across a route\'s addresses and reports refusals', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const onLimited = vi.fn();
    const call = (route: ReturnType<typeof apiRoute>, path: string) => route(
      new NextRequest(`https://delivery.example${path}`), { params: Promise.resolve({}) },
    );
    const shared = apiRoute(async () => json({ ok: true }), {
      authenticated: false, loadService: false,
      publicRateLimit: { limit: 2, window: 60, bucket: 'core-test-shared', onLimited },
    });
    expect((await call(shared, '/api/public/parcels/firstLink234')).status).toBe(200);
    expect((await call(shared, '/api/public/parcels/secondLink23')).status).toBe(200);
    const refused = await call(shared, '/api/public/parcels/thirdLink234');
    expect(refused.status).toBe(429);
    expect(refused.headers.get('retry-after')).toBeTruthy();
    expect(onLimited).toHaveBeenCalledOnce();

    // Without a name, each address keeps its own allowance.
    const separate = apiRoute(async () => json({ ok: true }), {
      authenticated: false, loadService: false, publicRateLimit: { limit: 1, window: 60 },
    });
    expect((await call(separate, '/core-test/one')).status).toBe(200);
    expect((await call(separate, '/core-test/two')).status).toBe(200);
    expect((await call(separate, '/core-test/one')).status).toBe(429);
  });

  it('returns a service error for malformed authentication configuration', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    process.env.SUPABASE_URL = 'not-a-url';
    process.env.SUPABASE_PUBLISHABLE_KEY = 'public-key';
    delete process.env.SUPABASE_ANON_KEY;
    const route = apiRoute(async () => json({ unreachable: true }), { loadService: false });
    const response = await route(
      new NextRequest('https://delivery.example/api/packages', {
        headers: { Authorization: 'Bearer token' },
      }),
      { params: Promise.resolve({}) },
    );

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      error: 'Supabase authentication is not configured',
    });
  });

  it('accepts only bounded JSON objects', async () => {
    await expect(readJsonObject(new Request('https://delivery.example/api', {
      method: 'POST',
      body: '{"ok":true}',
    }))).resolves.toEqual({ ok: true });
    await expect(readJsonObject(new Request('https://delivery.example/api', {
      method: 'POST',
      body: '[]',
    }))).rejects.toThrow('JSON object');
    await expect(readJsonObject(new Request('https://delivery.example/api', {
      method: 'POST',
      headers: { 'Content-Length': '16385' },
      body: '{}',
    }))).rejects.toThrow('request size');
    await expect(readJsonObject(new Request('https://delivery.example/api', {
      method: 'POST',
      headers: { 'Content-Length': '1e1' },
      body: '{}',
    }))).rejects.toThrow('request size');
  });

  it('stream-limits chunked JSON bodies and cancels oversized input', async () => {
    const encoder = new TextEncoder();
    const streamed = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode('{"ok":'));
        controller.enqueue(encoder.encode('true}'));
        controller.close();
      },
    });
    await expect(readJsonObject(new Request('https://delivery.example/api', {
      method: 'POST',
      body: streamed,
      duplex: 'half',
    } as RequestInit & { duplex: 'half' }))).resolves.toEqual({ ok: true });

    let cancelled = false;
    let chunk = 0;
    const oversized = new ReadableStream<Uint8Array>({
      pull(controller) {
        controller.enqueue(encoder.encode(chunk === 0 ? 'x'.repeat(16_384) : 'x'));
        chunk += 1;
      },
      cancel() {
        cancelled = true;
      },
    });
    await expect(readJsonObject(new Request('https://delivery.example/api', {
      method: 'POST',
      body: oversized,
      duplex: 'half',
    } as RequestInit & { duplex: 'half' }))).rejects.toThrow('request size');
    expect(cancelled).toBe(true);
  });

  it('rejects invalid UTF-8 before parsing streamed JSON', async () => {
    let cancelled = false;
    const invalidUtf8 = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(Uint8Array.from([0xff]));
      },
      cancel() {
        cancelled = true;
      },
    });
    await expect(readJsonObject(new Request('https://delivery.example/api', {
      method: 'POST',
      body: invalidUtf8,
      duplex: 'half',
    } as RequestInit & { duplex: 'half' }))).rejects.toThrow('valid JSON object');
    expect(cancelled).toBe(true);
  });

  it('returns the bytes it read with the object they hold', async () => {
    const sent = new TextEncoder().encode('{"label":"café"}');
    const chunks = [sent.subarray(0, 13), sent.subarray(13)];
    const { raw, value } = await readJsonBody(new Request('https://delivery.example/api', {
      method: 'POST',
      body: new ReadableStream<Uint8Array>({
        pull(controller) {
          const chunk = chunks.shift();
          if (chunk) controller.enqueue(chunk);
          else controller.close();
        },
      }),
      duplex: 'half',
    } as RequestInit & { duplex: 'half' }));
    expect(value).toEqual({ label: 'café' });
    expect(Buffer.from(raw)).toEqual(Buffer.from(sent));
  });

  it('refuses a body at once while a clone of it is left unread', async () => {
    const encoder = new TextEncoder();
    // A teed branch only finishes cancelling once the other branch is cancelled or read to the end.
    const refuse = (body: Uint8Array[], headers: Record<string, string> = {}) => {
      const request = new Request('https://delivery.example/api', {
        method: 'POST',
        headers,
        body: new ReadableStream<Uint8Array>({
          pull(controller) {
            const chunk = body.shift();
            if (chunk) controller.enqueue(chunk);
            else controller.close();
          },
        }),
        duplex: 'half',
      } as RequestInit & { duplex: 'half' });
      request.clone();
      return readJsonBody(request);
    };
    await expect(refuse([encoder.encode('{}')], { 'Content-Length': '16385' })).rejects.toThrow('request size');
    await expect(refuse([encoder.encode('x'.repeat(16_384)), encoder.encode('x')])).rejects.toThrow('request size');
    await expect(refuse([Uint8Array.from([0x7b, 0xff]), encoder.encode('}')])).rejects.toThrow('valid JSON object');
  });

  it('normalizes UUIDs and rejects route-shaped junk', () => {
    expect(parseUuid('AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAAAA', 'package id'))
      .toBe('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
    expect(() => parseUuid('../package', 'package id')).toThrow(HttpError);
  });
});

describe('authentication validation', () => {
  const userId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

  function token(payload: Record<string, unknown>): string {
    return [
      Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url'),
      Buffer.from(JSON.stringify(payload)).toString('base64url'),
      'signature',
    ].join('.');
  }

  it('validates a non-anonymous Supabase user and current-session claims', async () => {
    const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({
      id: userId,
      email: 'owner@example.com',
      is_anonymous: false,
    }), { status: 200 }));
    const auth = new SupabaseAuthenticator('https://supabase.example', 'public-key');
    const accessToken = token({
      sub: userId,
      exp: Math.floor(Date.now() / 1_000) + 3_600,
      session_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      amr: [{ method: 'otp', timestamp: 1_787_000_000 }],
    });
    const user = await auth.validate(accessToken);

    expect(user).toMatchObject({
      id: userId,
      email: 'owner@example.com',
      sessionId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    });
    expect(user.authenticatedAt?.toISOString()).toBe('2026-08-17T20:53:20.000Z');
    await expect(auth.validate(accessToken)).resolves.toEqual(user);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('keeps an accepted token\'s answer until the token expires, a minute at most', async () => {
    let now = Date.parse('2026-11-08T10:00:00Z');
    const fetcher = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({ id: userId, email: 'owner@example.com' }));
    const auth = new SupabaseAuthenticator('https://supabase.example', 'public-key', { clock: () => now });

    const brief = token({ sub: userId, exp: now / 1_000 + 30 });
    await auth.validate(brief);
    now += 29_000;
    await auth.validate(brief);
    expect(fetcher).toHaveBeenCalledTimes(1);
    // Past its expiry the token is Auth's to judge again, inside the minute or not.
    now += 2_000;
    fetcher.mockResolvedValueOnce(Response.json({ msg: 'token is expired' }, { status: 401 }));
    await expect(auth.validate(brief)).rejects.toBeInstanceOf(SupabaseAuthError);
    expect(fetcher).toHaveBeenCalledTimes(2);

    const lasting = token({ sub: userId, exp: now / 1_000 + 3_600 });
    await auth.validate(lasting);
    now += 59_000;
    await auth.validate(lasting);
    expect(fetcher).toHaveBeenCalledTimes(3);
    now += 2_000;
    await auth.validate(lasting);
    expect(fetcher).toHaveBeenCalledTimes(4);
  });

  it('asks Auth every time about a token without a usable expiry', async () => {
    const now = Date.parse('2026-11-08T10:00:00Z');
    const fetcher = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({ id: userId, email: 'owner@example.com' }));
    const auth = new SupabaseAuthenticator('https://supabase.example', 'public-key', { clock: () => now });
    const tokens = [
      token({ sub: userId }),
      token({ sub: userId, exp: String(now / 1_000 + 3_600) }),
      token({ sub: userId, exp: null }),
      // Accepted by Auth, yet past by this server's clock.
      token({ sub: userId, exp: now / 1_000 - 5 }),
      // Its claims name another account than the one Auth answered for.
      token({ sub: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', exp: now / 1_000 + 3_600 }),
    ];
    for (const accessToken of tokens) {
      await auth.validate(accessToken);
      await auth.validate(accessToken);
    }
    expect(fetcher).toHaveBeenCalledTimes(tokens.length * 2);
  });

  it('says whether the Auth server has confirmed the account\'s address', async () => {
    const answer = (confirmed: unknown) => new Response(JSON.stringify({
      id: userId, email: 'owner@example.com', is_anonymous: false, email_confirmed_at: confirmed,
    }), { status: 200 });
    const fetcher = vi.spyOn(globalThis, 'fetch');
    const auth = new SupabaseAuthenticator('https://supabase.example', 'public-key');
    for (const [confirmed, expected] of [['2026-09-01T08:00:00Z', true], [null, false], ['', false], [true, false]] as const) {
      fetcher.mockResolvedValueOnce(answer(confirmed));
      await expect(auth.validate(token({ sub: userId }), false)).resolves.toMatchObject({ emailConfirmed: expected });
    }
    fetcher.mockResolvedValueOnce(new Response(JSON.stringify({ id: userId, email: 'owner@example.com' }), { status: 200 }));
    await expect(auth.validate(token({ sub: userId }), false)).resolves.toMatchObject({ emailConfirmed: false });
  });

  it('rejects anonymous, malformed, and oversized tokens', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({
      id: userId,
      is_anonymous: true,
    }), { status: 200 }));
    const auth = new SupabaseAuthenticator('https://supabase.example', 'public-key');
    await expect(auth.validate(token({ sub: userId }))).rejects.toBeInstanceOf(SupabaseAuthError);
    await expect(auth.validate('token')).rejects.toBeInstanceOf(SupabaseAuthError);
    await expect(auth.validate('x'.repeat(16_385))).rejects.toBeInstanceOf(SupabaseAuthError);
  });

  it('refuses a token Auth could not have issued without asking Auth', async () => {
    const fetcher = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({ id: userId }));
    const auth = new SupabaseAuthenticator('https://supabase.example', 'public-key');
    const segment = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
    const header = segment({ alg: 'ES256', kid: 'synthetic', typ: 'JWT' });
    const claims = segment({ sub: userId, exp: 2_000_000_000 });
    for (const malformed of [
      'token',
      // A personal token and an assistant's access token, sent to a route that takes a sign-in.
      `peek_pat_${'A'.repeat(43)}`,
      `peek_at_${'A'.repeat(43)}`,
      `${header}.${claims}`,
      `${header}.${claims}.signature.extra`,
      `${header}.${claims}.`,
      `${header}.${claims}.sig nature`,
      `${header}.${claims}.sig+nature/`,
      `${segment({ typ: 'JWT' })}.${claims}.signature`,
      `${segment(['ES256'])}.${claims}.signature`,
      `not-json.${claims}.signature`,
      `${header}.${segment({ exp: 2_000_000_000 })}.signature`,
      `${header}.${segment({ sub: 'someone', exp: 2_000_000_000 })}.signature`,
      `${header}.${segment([userId])}.signature`,
    ]) await expect(auth.validate(malformed), malformed).rejects.toBeInstanceOf(SupabaseAuthError);
    expect(fetcher).not.toHaveBeenCalled();
    // Padded segments are still a token Auth may have issued, and so is one in upper case.
    await auth.validate(`${header}==.${segment({ sub: userId.toUpperCase() })}.signature`);
    await auth.validate(`${header}.${claims}.signature`);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});

describe('input validation', () => {
  it('normalizes package input and enforces carrier-specific fields', () => {
    expect(newPackageValues({
      trackingNumber: '44.99 999999-99999980',
      label: '  Shoes  ',
      carrier: 'unknown',
      trackingUrl: '',
      dpdPostcode: '',
    })).toMatchObject({
      trackingNumber: '449999999999999980',
      label: 'Shoes',
      carrier: 'quickpac',
    });
    expect(newPackageValues({
      trackingNumber: '2103/11207088',
      label: 'NACEX parcel',
      carrier: 'nacex',
      trackingUrl: '',
      dpdPostcode: '',
    })).toMatchObject({
      trackingNumber: '2103/11207088',
      label: 'NACEX parcel',
      carrier: 'nacex',
      trackingUrl: null,
      dpdPostcode: null,
    });
    expect(() => newPackageValues({
      trackingNumber: '2103/1120708',
      label: 'NACEX parcel',
      carrier: 'nacex',
      trackingUrl: '',
      dpdPostcode: '',
    })).toThrow('letters and numbers');
    // A Tiui folio keeps its hyphens, which Tiui's tracker needs; the same shape under another carrier does not.
    expect(newPackageValues({ trackingNumber: ' 24 - 61-7035 ', label: '', carrier: 'tiui', trackingUrl: '', dpdPostcode: '' })
      .trackingNumber).toBe('24-61-7035');
    expect(newPackageValues({ trackingNumber: '24-61-7035', label: '', carrier: 'seino', trackingUrl: '', dpdPostcode: '' })
      .trackingNumber).toBe('24617035');
    // A DPD Germany shipment id pasted by hand is stored as the 14-digit parcel number inside it, as the email path reads it.
    for (const trackingNumber of ['B2C0999999999998020261208', 'b2c0999999999998020261208', '09999999999980']) {
      expect(newPackageValues({ trackingNumber, label: '', carrier: 'dpd-de', trackingUrl: '', dpdPostcode: '' })
        .trackingNumber).toBe('09999999999980');
    }
    // The add reads a number as detection does: a label's bracketed SSCC is the twenty digits behind the brackets.
    expect(newPackageValues({ trackingNumber: '(00) 3 4043438 1234567890', label: '', carrier: 'unknown', trackingUrl: '', dpdPostcode: '' })
      .trackingNumber).toBe('00340434381234567890');
    // One underscore inside, as Obibox writes its parcel counter, is kept; two are not a number.
    expect(newPackageValues({ trackingNumber: 'xptest1000000000_1', label: '', carrier: 'unknown', trackingUrl: '', dpdPostcode: '' })
      .trackingNumber).toBe('XPTEST1000000000_1');
    expect(() => newPackageValues({ trackingNumber: 'XPTEST_1000000000_1', label: '', carrier: 'unknown', trackingUrl: '', dpdPostcode: '' }))
      .toThrow('letters and numbers');
    // Every lookup refuses a placeholder, such as the app's demo number, under any carrier.
    for (const [trackingNumber, carrier] of [['123EXAMPLE', 'unknown'], ['123 example', 'nacex'], ['RR123456785CH', 'swiss-post']]) {
      expect(() => newPackageValues({ trackingNumber, label: '', carrier, trackingUrl: '', dpdPostcode: '' })).toThrow('not a real tracking number');
    }
    // So is a mobile number as dialled in the reader's country; dialled elsewhere it may be a tracking number.
    const phone = { trackingNumber: '0981 000 001', label: '', carrier: 'unknown', trackingUrl: '', dpdPostcode: '' };
    expect(() => newPackageValues(phone, 'PY')).toThrow('not a real tracking number');
    expect(newPackageValues(phone, 'CH').trackingNumber).toBe('0981000001');
    expect(newPackageValues({
      trackingNumber: '06080000000001',
      label: 'Parcel',
      carrier: 'dpd',
      trackingUrl: '',
      dpdPostcode: '',
    })).toMatchObject({ carrier: 'dpd', trackingUrl: null, dpdPostcode: null });
    expect(() => newPackageValues({
      trackingNumber: '06080000000001',
      label: 'Parcel',
      carrier: 'dpd',
      trackingUrl: '',
      dpdPostcode: '80/4',
    })).toThrow('valid delivery postcode');
    // DPD delivers abroad too: another country's postcode is kept as that country writes it.
    expect(newPackageValues({
      trackingNumber: '06080000000001',
      label: 'Parcel',
      carrier: 'dpd',
      trackingUrl: '',
      dpdPostcode: ' sw1a  1aa ',
    })).toMatchObject({ carrier: 'dpd', dpdPostcode: 'SW1A 1AA' });
    expect(newPackageValues({
      trackingNumber: '76434219',
      label: 'Relay parcel',
      carrier: 'mondial-relay',
      trackingUrl: '',
      dpdPostcode: '59650',
    })).toMatchObject({
      trackingNumber: '76434219',
      carrier: 'mondial-relay',
      dpdPostcode: '59650',
    });
    expect(() => newPackageValues({
      trackingNumber: '76434219',
      label: 'Relay parcel',
      carrier: 'mondial-relay',
      trackingUrl: '',
      dpdPostcode: '59/65',
    })).toThrow('valid delivery postcode');
    // Mondial Relay delivers across Europe: a Belgian or Dutch recipient's postcode is kept as written.
    expect(newPackageValues({
      trackingNumber: '76434219',
      label: 'Relay parcel',
      carrier: 'mondial-relay',
      trackingUrl: '',
      dpdPostcode: ' 1012  ab ',
    })).toMatchObject({ carrier: 'mondial-relay', dpdPostcode: '1012 AB' });
    // The 10- and 12-digit forms carry the brand and need no postcode.
    expect(newPackageValues({
      trackingNumber: '1276434219',
      label: 'Relay parcel',
      carrier: 'mondial-relay',
      trackingUrl: '',
      dpdPostcode: '',
    })).toMatchObject({ carrier: 'mondial-relay', dpdPostcode: null });
    expect(newPackageValues({
      trackingNumber: '999999999916',
      label: 'GLS parcel',
      carrier: 'gls-ch',
      trackingUrl: '',
      dpdPostcode: '8000',
    })).toMatchObject({
      carrier: 'gls-ch',
      dpdPostcode: '8000',
    });
    expect(newPackageValues({
      trackingNumber: '23457789',
      label: 'Heppner shipment',
      carrier: 'heppner',
      trackingUrl: '',
      dpdPostcode: '1201',
    })).toMatchObject({
      carrier: 'heppner',
      dpdPostcode: '1201',
    });
    expect(newPackageValues({
      trackingNumber: 'PAACK12345',
      label: 'Paack parcel',
      carrier: 'paack',
      trackingUrl: '',
      dpdPostcode: '1234 567',
    })).toMatchObject({
      carrier: 'paack',
      dpdPostcode: '1234567',
    });
    expect(() => newPackageValues({
      trackingNumber: 'PAACK12345',
      label: 'Paack parcel',
      carrier: 'paack',
      trackingUrl: '',
      dpdPostcode: '12--345',
    })).toThrow('valid delivery postcode');
    expect(() => newPackageValues({
      trackingNumber: 'PAACK12345',
      label: 'Paack parcel',
      carrier: 'paack',
      trackingUrl: '',
      dpdPostcode: '12 - 345',
    })).toThrow('valid delivery postcode');
    expect(() => newPackageValues({
      trackingNumber: 'PAACK12345',
      label: 'Paack parcel',
      carrier: 'paack',
      trackingUrl: '',
      dpdPostcode: 'ABC',
    })).toThrow('valid delivery postcode');
    expect(() => newPackageValues({
      trackingNumber: 'lette',
      label: 'Parcel',
      carrier: 'unknown',
      trackingUrl: '',
      dpdPostcode: '',
    })).toThrow('6 to 40 letters alone');
  });

  it('takes letters alone for a number from 6 letters, as one ID typed alone', () => {
    const lettersOnly = (trackingNumber: string) => newPackageValues({
      trackingNumber, label: 'Parcel', carrier: 'unknown', trackingUrl: '', dpdPostcode: '',
    });
    // Six letters are a GLS Track ID.
    expect(lettersOnly(' abcdef ').trackingNumber).toBe('ABCDEF');
    // Eight letters are also a Loggi tracking code.
    expect(lettersOnly(' abcdefgh ').trackingNumber).toBe('ABCDEFGH');
    // No carrier claims these, but an ID typed alone is the reader's.
    expect(lettersOnly('confirmation').trackingNumber).toBe('CONFIRMATION');
    for (const word of ['lette', 'abc def', 'abc-def']) {
      expect(() => lettersOnly(word)).toThrow('6 to 40 letters alone');
    }
  });

  it("builds the link a carrier's tracker reads the letter case from, from the id as typed", () => {
    // Made-up order ids in the case 7 Hours Express's records keep.
    const link = (id: string) => `https://api.7hoursexpress.com/tracking/?objectId=${id}`;
    const add = (carrier: string, trackingNumber: string, trackingUrl = '') =>
      newPackageValues({ trackingNumber, label: '', carrier, trackingUrl, dpdPostcode: '' });
    expect(add('7hours-express', ' Qm7tVx2KpL ')).toMatchObject({ trackingNumber: 'QM7TVX2KPL', trackingUrl: link('Qm7tVx2KpL') });
    expect(add('7hours-express', 'KwTzQvLpRm')).toMatchObject({ trackingNumber: 'KWTZQVLPRM', trackingUrl: link('KwTzQvLpRm') });
    // A link given is the one kept.
    expect(add('7hours-express', 'qm7tvx2kpl', `${link('Qm7tVx2KpL')}&language=en`).trackingUrl).toBe(link('Qm7tVx2KpL'));
    // No carrier, or one whose link the id alone cannot make: no link.
    expect(add('unknown', 'Qm7tVx2KpL').trackingUrl).toBeNull();
    expect(add('dhl', 'Qm7tVx2KpL').trackingUrl).toBeNull();
    // A carrier changed on a saved parcel has only the number in capitals, which names no order.
    expect(packageCarrierValues({ carrier: '7hours-express' }, 'QM7TVX2KPL').trackingUrl).toBeNull();
  });

  it('counts user-visible characters and trims package labels', () => {
    expect(packageLabel({ label: '  Coffee  ' })).toBe('Coffee');
    expect(() => packageLabel({ label: '😀'.repeat(81) })).toThrow('80 characters');
    expect(() => packageLabel({ label: 42 })).toThrow('text');
  });

  it('validates carrier corrections against the existing tracking number', () => {
    for (const dpdPostcode of ['8000', '01067']) {
      expect(newPackageValues({ trackingNumber: '123456589018', label: '', carrier: 'gls-de', dpdPostcode }))
        .toMatchObject({ carrier: 'gls-de', dpdPostcode });
      expect(packageCarrierValues({ carrier: 'gls-de', dpdPostcode }, '123456589018'))
        .toMatchObject({ carrier: 'gls-de', dpdPostcode });
    }
    expect(packageCarrierValues({ carrier: 'gls-de', dpdPostcode: '1012 ab' }, '123456589018'))
      .toMatchObject({ carrier: 'gls-de', dpdPostcode: '1012 AB' });
    expect(() => packageCarrierValues({ carrier: 'gls-de', dpdPostcode: '80/0' }, '123456589018'))
      .toThrow('valid delivery postcode');
    expect(packageCarrierValues({
      carrier: 'mondial-relay',
      dpdPostcode: '59650',
    }, '76434219')).toEqual({
      carrier: 'mondial-relay',
      trackingUrl: null,
      dpdPostcode: '59650',
      dpdPostcodeCountry: null,
      phoneDigits: null,
    });
    expect(() => packageCarrierValues({ carrier: 'mondial-relay' }, '76434219'))
      .toThrow('requires the delivery postcode');
    expect(packageCarrierValues({ carrier: 'dpd' }, '06080000000001'))
      .toEqual({ carrier: 'dpd', trackingUrl: null, dpdPostcode: null, dpdPostcodeCountry: null, phoneDigits: null });
    expect(packageCarrierValues({ carrier: 'dpd', dpdPostcode: '8000' }, '06080000000001'))
      .toMatchObject({ dpdPostcode: '8000' });
    expect(packageCarrierValues({ carrier: 'dpd', dpdPostcode: '75001' }, '06080000000001'))
      .toMatchObject({ dpdPostcode: '75001' });
    expect(() => packageCarrierValues({ carrier: 'dpd-de', dpdPostcode: '8000' }, '06080000000001'))
      .toThrow('postcode');
    expect(() => packageCarrierValues({ carrier: 'gls-ch' }, '999999999916'))
      .toThrow('four-digit');
    expect(() => packageCarrierValues({ carrier: 42 }, '76434219'))
      .toThrow('Carrier must be text');
    expect(packageCarrierValues({ carrier: 'ups' }, '449999999999999980'))
      .toMatchObject({ carrier: 'quickpac' });
  });

  it('takes the last four phone digits only for a carrier that reads them', () => {
    for (const carrier of ['j-and-t-mx', 'j-and-t-cn']) {
      expect(packageCarrierValues({ carrier, phoneDigits: ' 0123 ' }, 'JMX000000000001')).toMatchObject({ carrier, phoneDigits: '0123' });
      expect(packageCarrierValues({ carrier }, 'JMX000000000001')).toMatchObject({ carrier, phoneDigits: null });
      for (const phoneDigits of ['123', '12345', '12a4']) {
        expect(() => packageCarrierValues({ carrier, phoneDigits }, 'JMX000000000001'), phoneDigits).toThrow('last four digits');
      }
    }
    expect(newPackageValues({ trackingNumber: 'JMX000000000001', label: '', carrier: 'j-and-t-mx', phoneDigits: '4321' }))
      .toMatchObject({ carrier: 'j-and-t-mx', phoneDigits: '4321' });
    expect(() => packageCarrierValues({ carrier: 'dpd', phoneDigits: '1234' }, '06080000000001')).toThrow('not used');
    expect(() => packageCarrierValues({ carrier: 'j-and-t-mx', phoneDigits: 1234 }, 'JMX000000000001')).toThrow('must be text');
  });

  it('takes the country of a postcode from abroad, and keeps it only when it is not the carrier’s home and its lookup reads it', () => {
    const postnl = (dpdPostcode: string, dpdPostcodeCountry?: unknown) =>
      packageCarrierValues({ carrier: 'spring-gds', dpdPostcode, dpdPostcodeCountry }, '3SABCD826405193');
    expect(postnl('1000', 'BE')).toMatchObject({ carrier: 'spring-gds', dpdPostcode: '1000', dpdPostcodeCountry: 'BE' });
    expect(newPackageValues({ trackingNumber: '3SABCD826405193', label: '', carrier: 'spring-gds', dpdPostcode: '1000',
      dpdPostcodeCountry: 'BE' })).toMatchObject({ dpdPostcode: '1000', dpdPostcodeCountry: 'BE' });
    // The home country, none or a blank one leave the postcode as it always went.
    for (const country of ['NL', undefined, '', ' ']) {
      expect(postnl('1012 ab', country)).toMatchObject({ dpdPostcode: '1012 AB', dpdPostcodeCountry: null });
    }
    expect(packageCarrierValues({ carrier: 'spring-gds', dpdPostcodeCountry: 'BE' }, '3SABCD826405193'))
      .toMatchObject({ dpdPostcode: null, dpdPostcodeCountry: null });
    for (const country of ['ZZ', 'Belgium', 'be1']) {
      expect(() => postnl('1000', country)).toThrow('takes no delivery postcode from that country');
    }
    expect(() => postnl('1000', 32)).toThrow('must be text');
    // A carrier that checks its own countries' postcodes takes only those, and one whose lookup reads the postcode
    // alone keeps no country.
    expect(packageCarrierValues({ carrier: 'gls-ch', dpdPostcode: '9490', dpdPostcodeCountry: 'LI' }, '999999999916'))
      .toMatchObject({ dpdPostcode: '9490', dpdPostcodeCountry: null });
    expect(() => packageCarrierValues({ carrier: 'gls-ch', dpdPostcode: '8000', dpdPostcodeCountry: 'DE' }, '999999999916'))
      .toThrow('takes no delivery postcode from that country');
    expect(packageCarrierValues({ carrier: 'dpd', dpdPostcode: '75001', dpdPostcodeCountry: 'FR' }, '06080000000001'))
      .toMatchObject({ dpdPostcode: '75001', dpdPostcodeCountry: null });
  });

  it('allowlists browser push services without accepting lookalike hosts', () => {
    expect(pushEndpoint('https://fcm.googleapis.com/fcm/send/id'))
      .toBe('https://fcm.googleapis.com/fcm/send/id');
    expect(pushEndpoint('https://region.notify.windows.com/push/id'))
      .toBe('https://region.notify.windows.com/push/id');
    for (const endpoint of [
      'http://fcm.googleapis.com/push',
      'https://fcm.googleapis.com.evil.example/push',
      'https://user:password@fcm.googleapis.com/push',
      'https://fcm.googleapis.com:444/push',
    ]) expect(() => pushEndpoint(endpoint)).toThrow('valid push endpoint');
  });

  it('validates Web Push key material and APNs registrations', () => {
    const publicKey = Buffer.concat([Buffer.from([4]), Buffer.alloc(64)]).toString('base64url');
    const auth = Buffer.alloc(16).toString('base64url');
    expect(pushSubscription({
      endpoint: 'https://web.push.apple.com/Q123',
      keys: { p256dh: publicKey, auth },
    })).toMatchObject({ p256dh: publicKey, auth });
    expect(() => pushSubscription({
      endpoint: 'https://web.push.apple.com/Q123',
      keys: { p256dh: Buffer.alloc(65).toString('base64url'), auth },
    })).toThrow('encryption keys');

    expect(nativePushDevice({
      token: 'AB'.repeat(32),
      installationId: 'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAAAA',
      environment: 'development',
      locale: 'de',
      deviceName: '  iPhone  ',
      sendTest: true,
    })).toMatchObject({
      token: 'ab'.repeat(32),
      installationId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      locale: 'de',
      deviceName: 'iPhone',
    });
    expect(() => nativePushDevice({ token: 'xyz' }, false)).toThrow('APNs');

    expect(liveActivityDevice({
      installationId: 'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAAAA',
      token: 'CD'.repeat(32),
      environment: 'production',
      locale: 'fr',
    })).toEqual({
      installationId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      token: 'cd'.repeat(32),
      environment: 'production',
      locale: 'fr',
    });
    expect(liveActivityUpdateToken({
      installationId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      activityId: 'activity-123',
      parcelId: 'BBBBBBBB-BBBB-4BBB-8BBB-BBBBBBBBBBBB',
      token: 'EF'.repeat(32),
      environment: 'development',
      locale: 'it',
    })).toMatchObject({
      activityId: 'activity-123',
      parcelId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      token: 'ef'.repeat(32),
    });
    expect(deleteLiveActivityDevice({
      installationId: 'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAAAA',
    })).toEqual({ installationId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' });
    expect(deleteLiveActivityUpdateToken({
      installationId: 'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAAAA',
      activityId: 'activity-123',
    })).toMatchObject({ activityId: 'activity-123' });
    expect(() => liveActivityUpdateToken({
      installationId: 'nope',
      activityId: '../activity',
      parcelId: 'nope',
      token: '00',
      environment: 'development',
      locale: 'en',
    })).toThrow(HttpError);
  });

  it('rejects incomplete quiet hours, duplicates, and invalid timezones', () => {
    expect(notificationPreferences({
      enabledStages: ['delivered'],
      quietHoursStart: '22:00',
      quietHoursEnd: '07:00',
      timezone: 'Europe/Zurich',
    })).toMatchObject({ enabledStages: ['delivered'], timezone: 'Europe/Zurich' });
    expect(() => notificationPreferences({
      enabledStages: ['delivered', 'delivered'],
      quietHoursStart: null,
      quietHoursEnd: null,
      timezone: 'Europe/Zurich',
    })).toThrow('valid notification');
    expect(() => notificationPreferences({
      enabledStages: ['delivered'],
      quietHoursStart: '22:00',
      quietHoursEnd: null,
      timezone: 'Europe/Zurich',
    })).toThrow('both quiet-hour');
    expect(() => notificationPreferences({
      enabledStages: ['delivered'],
      quietHoursStart: null,
      quietHoursEnd: null,
      timezone: 'Moon/Base',
    })).toThrow('timezone');
  });

  it('reads the delivery email as a switch, and keeps the stored choice when it is left out', () => {
    const saved = { enabledStages: ['delivered'], quietHoursStart: null, quietHoursEnd: null, timezone: 'Europe/Zurich' };
    // What released apps send: the four fields they know.
    expect(notificationPreferences(saved)).toEqual({ ...saved, emailOnDelivery: null, markNewUpdates: null, clock: null, distance: null, showPeekAi: null, advanced: null });
    expect(notificationPreferences({ ...saved, emailOnDelivery: null, emailAvailable: true })).toMatchObject({ ...saved, emailOnDelivery: null });
    expect(notificationPreferences({ ...saved, emailOnDelivery: true })).toMatchObject({ ...saved, emailOnDelivery: true });
    expect(notificationPreferences({ ...saved, emailOnDelivery: false })).toMatchObject({ ...saved, emailOnDelivery: false });
    expect(notificationPreferences({ ...saved, markNewUpdates: false })).toEqual({ ...saved, emailOnDelivery: null, markNewUpdates: false, clock: null, distance: null, showPeekAi: null, advanced: null });
    expect(notificationPreferences({ ...saved, showPeekAi: false })).toMatchObject({ markNewUpdates: null, showPeekAi: false });
    for (const showPeekAi of ['off', 0, {}]) {
      expect(() => notificationPreferences({ ...saved, showPeekAi })).toThrow('Peek AI must be true or false');
    }
    expect(notificationPreferences({ ...saved, clock: '12', distance: 'mi' })).toMatchObject({ clock: '12', distance: 'mi' });
    for (const emailOnDelivery of ['on', 1, 0, {}]) {
      expect(() => notificationPreferences({ ...saved, emailOnDelivery })).toThrow('Email on delivery must be true or false');
    }
    const row = { enabled_stages: ['delivered'], quiet_hours_start: '22:00:00', quiet_hours_end: '07:30:00', timezone: 'Europe/Paris' };
    expect(notificationPreferencesResponse({ ...row, email_on_delivery: true, email_enabled_at: '2026-10-03T08:00:00Z' }, true)).toEqual({
      enabledStages: ['delivered'], quietHoursStart: '22:00', quietHoursEnd: '07:30', timezone: 'Europe/Paris',
      emailOnDelivery: true, emailAvailable: true, markNewUpdates: false, showPeekAi: true, advanced: {}, deliveryPostcode: null,
    });
    expect(notificationPreferencesResponse({ ...row, show_peek_ai: false }, true)).toMatchObject({ showPeekAi: false });
    expect(notificationPreferencesResponse({ ...row, mark_new_updates: false }, true)).toMatchObject({ markNewUpdates: false });
    // A row from before the email, and a value that is not a switch, read as never chosen.
    expect(notificationPreferencesResponse(row, false)).toMatchObject({ emailOnDelivery: null, emailAvailable: false });
    expect(notificationPreferencesResponse({ ...row, email_on_delivery: 'true' }, true)).toMatchObject({ emailOnDelivery: null });
  });
});

describe('native notification boundaries', () => {
  function privateKey(curve: 'prime256v1' | 'secp384r1'): string {
    return generateKeyPairSync('ec', { namedCurve: curve }).privateKey.export({
      type: 'pkcs8',
      format: 'pem',
    }).toString();
  }

  it('requires a valid P-256 APNs key and reuses short-lived provider tokens', async () => {
    expect(() => new NativePushNotificationService(
      {} as never,
      'TEAM',
      'KEY',
      'not-a-key',
      'com.example.delivery',
    )).toThrow('P-256');
    expect(() => new NativePushNotificationService(
      {} as never,
      'TEAM',
      'KEY',
      privateKey('secp384r1'),
      'com.example.delivery',
    )).toThrow('P-256');

    const service = new NativePushNotificationService(
      {} as never,
      'TEAM',
      'KEY',
      privateKey('prime256v1'),
      'com.example.delivery',
      () => 1_787_500_000,
    );
    const first = await service.providerToken();
    expect(await service.providerToken()).toBe(first);
    expect(JSON.parse(Buffer.from(first.split('.')[0]!, 'base64url').toString('utf8')))
      .toEqual({ alg: 'ES256', kid: 'KEY' });
  });

  it('bounds notification text by Unicode characters', () => {
    expect(notificationText(`  ${'😀'.repeat(5)}  `, 4)).toBe('😀😀😀…');
  });

  it('keeps delivery estimates in transit notifications and marks changes', () => {
    const now = Date.UTC(2026, 7, 25, 12);
    const web = new WebPushNotificationService(
      {} as never,
      'public-key',
      'private-key',
      'https://delivery.example',
      () => now,
    );
    const row = {
      label: 'Coffee grinder',
      package_id: 'package-1',
      stage: 'in_transit',
      location: 'Zürich',
      expected_delivery: '2026-08-26',
      expected_delivery_changed: true,
      timezone: 'Europe/Zurich',
    };

    expect(web.payload(row)).toMatchObject({
      title: 'On its way',
      body: 'Coffee grinder · now arriving tomorrow\nZürich',
    });
    expect(web.payload({ ...row, expected_delivery_changed: false })).toMatchObject({
      body: 'Coffee grinder · arriving tomorrow\nZürich',
    });
    expect(notificationExpectedDelivery(
      '2026-08-26 09:00–12:00',
      'fr',
      'Europe/Zurich',
      now,
    )).toBe('demain, 09:00–12:00');
  });

  it('keeps the hours of a same-day slot across the autumn clock change', () => {
    expect(notificationExpectedDelivery('2026-10-25T03:30:00+01:00', 'en', 'Europe/Zurich',
      Date.UTC(2026, 9, 24, 12), '2026-10-25T01:30:00+02:00', '', true)).toContain('01:30–03:30');
  });

  it('localizes native estimates and preserves them before a long location', () => {
    const now = Date.UTC(2026, 7, 25, 12);
    const native = new NativePushNotificationService(
      {} as never,
      'TEAM',
      'KEY',
      privateKey('prime256v1'),
      'com.example.delivery',
      () => now / 1_000,
    );
    const payload = native.eventPayload({
      locale: 'de',
      label: 'Paket',
      package_id: 'package-1',
      stage: 'in_transit',
      location: 'Z'.repeat(300),
      expected_delivery: '2026-08-26',
      expected_delivery_changed: true,
      timezone: 'Europe/Zurich',
    });
    const alert = (payload.aps as Record<string, unknown>).alert as Record<string, unknown>;
    const body = String(alert.body);

    expect(body).toMatch(/^Paket · neuer Liefertermin: morgen\nZ+…$/);
    expect([...body].length).toBeLessThanOrEqual(220);
  });

  it('builds parcel-stable ActivityKit start, update, and graceful end payloads', () => {
    const now = Date.UTC(2026, 7, 25, 12) / 1_000;
    const native = new NativePushNotificationService(
      {} as never,
      'TEAM',
      'KEY',
      privateKey('prime256v1'),
      'com.example.delivery',
      () => now,
    );
    const live = new DeliveryLiveActivityNotificationService({} as never, native);
    const row = {
      locale: 'de',
      label: 'Laufschuhe',
      package_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      carrier: 'swiss-post',
      stage: 'out_for_delivery',
      location: 'Zürich',
      expected_delivery: '2026-08-25 14:00–16:00',
      timezone: 'Europe/Zurich',
    };

    expect(live.deliveryKind({ ...row, update_token: '' })).toBe('start');
    expect(live.deliveryKind({ ...row, update_token: 'ab'.repeat(32) })).toBe('update');
    expect(live.deliveryKind({ ...row, stage: 'delivered', update_token: 'ab'.repeat(32) }))
      .toBe('end');

    const start = live.payload(row, 'start');
    expect(start).toMatchObject({
      aps: {
        timestamp: now,
        event: 'start',
        'relevance-score': 0.8,
        'attributes-type': 'DeliveryActivityAttributes',
        attributes: { parcelID: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' },
        'input-push-token': 1,
        'stale-date': now + 1_800,
        'content-state': {
          languageCode: 'de',
          parcel: {
            id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
            label: 'Laufschuhe',
            carrier: 'Swiss Post',
            status: 'In Zustellung',
            detail: 'heute, 14:00–16:00',
            phase: 'out_for_delivery',
          },
        },
      },
    });
    expect(JSON.stringify(start)).not.toContain('trackingNumber');

    const delivered = live.payload({ ...row, stage: 'delivered' }, 'end');
    expect(delivered).toMatchObject({
      aps: {
        event: 'end',
        'relevance-score': 1,
        'dismissal-date': now + 1_800,
        alert: { title: 'Angekommen', body: 'Laufschuhe · zugestellt\nZürich' },
        'content-state': {
          parcel: { status: 'Zugestellt', detail: 'Zugestellt', phase: 'delivered' },
        },
      },
    });
  });

  it('collapses superseded ActivityKit events into the newest state and acknowledges all', async () => {
    const rows = [
      {
        device_id: 'device-1',
        package_id: 'package-1',
        event_id: 'event-1',
        event_created_at: '2026-08-25T12:00:00.000Z',
        update_token_id: 'token-1',
        update_token: 'ab'.repeat(32),
        stage: 'out_for_delivery',
      },
      {
        device_id: 'device-1',
        package_id: 'package-1',
        event_id: 'event-2',
        event_created_at: '2026-08-25T12:05:00.000Z',
        update_token_id: 'token-1',
        update_token: 'ab'.repeat(32),
        stage: 'out_for_delivery',
      },
    ];
    const client = {
      listPendingLiveActivityEvents: vi.fn().mockResolvedValue(rows),
      recordLiveActivityDeliveries: vi.fn().mockResolvedValue(undefined),
      updateLiveActivityToken: vi.fn().mockResolvedValue(undefined),
    };
    const native = new NativePushNotificationService(
      client as never,
      'TEAM',
      'KEY',
      privateKey('prime256v1'),
      'com.example.delivery',
    );
    const live = new DeliveryLiveActivityNotificationService(client as never, native);
    const send = vi.spyOn(live, 'send').mockResolvedValue(undefined);

    await expect(live.dispatch()).resolves.toEqual({
      attempted: 1,
      sent: 1,
      failed: 0,
      expired: 0,
    });
    expect(send).toHaveBeenCalledOnce();
    expect(send).toHaveBeenCalledWith(rows[1], 'update');
    expect(client.recordLiveActivityDeliveries).toHaveBeenCalledWith([
      {
        deviceId: 'device-1',
        eventId: 'event-1',
        packageId: 'package-1',
        deliveryKind: 'update',
        eventCreatedAt: '2026-08-25T12:00:00.000Z',
      },
      {
        deviceId: 'device-1',
        eventId: 'event-2',
        packageId: 'package-1',
        deliveryKind: 'update',
        eventCreatedAt: '2026-08-25T12:05:00.000Z',
      },
    ]);
  });

  it('starts no Live Activity for a scan out for delivery on a round that is over', async () => {
    const now = Date.parse('2026-11-24T12:00:00Z');
    const start = (packageId: string, occurredAt: string, eventHasTime = true, eventTime?: string) => ({
      device_id: 'device-1',
      package_id: packageId,
      event_id: `${packageId}-scan`,
      event_created_at: '2026-11-24T11:59:00.000Z',
      push_to_start_token: 'cd'.repeat(32),
      stage: 'out_for_delivery',
      occurred_at: occurredAt,
      event_has_time: eventHasTime,
      ...eventTime ? { event_time: eventTime } : {},
    });
    // A parcel just added whose newest scan went out three days ago, one out this morning, one dated by its day alone
    // yesterday, one out yesterday evening in Paris, its day over at midnight there, and one out this morning in Tokyo,
    // yesterday in UTC.
    const rows = [
      start('added', '2026-11-21T08:10:00Z'),
      start('today', '2026-11-24T07:30:00Z'),
      start('dated', '2026-11-23T00:00:00Z', false),
      start('evening', '2026-11-23T16:00:00Z', true, '2026-11-23T17:00:00+01:00'),
      start('tokyo', '2026-11-23T23:00:00Z', true, '2026-11-24T08:00:00+09:00'),
    ];
    const client = {
      listPendingLiveActivityEvents: vi.fn().mockResolvedValue(rows),
      recordLiveActivityDeliveries: vi.fn().mockResolvedValue(undefined),
      updateLiveActivityDevice: vi.fn().mockResolvedValue(undefined),
    };
    const native = new NativePushNotificationService(
      client as never,
      'TEAM',
      'KEY',
      privateKey('prime256v1'),
      'com.example.delivery',
      () => now / 1_000,
    );
    const live = new DeliveryLiveActivityNotificationService(client as never, native);
    const send = vi.spyOn(live, 'send').mockResolvedValue(undefined);

    await expect(live.dispatch()).resolves.toMatchObject({ attempted: 3, sent: 3 });
    expect(send.mock.calls.map(([row, kind]) => [row.package_id, kind]))
      .toEqual([['today', 'start'], ['dated', 'start'], ['tokyo', 'start']]);
    // Recorded as handled, the old scan is not read again, and blocks no start for a later round.
    expect(client.recordLiveActivityDeliveries).toHaveBeenCalledWith([
      expect.objectContaining({ packageId: 'added', deliveryKind: 'update' }),
    ]);
    expect(client.recordLiveActivityDeliveries).toHaveBeenCalledWith([
      expect.objectContaining({ packageId: 'evening', deliveryKind: 'update' }),
    ]);
  });

  it('suppresses only the native alert that a Live Activity successfully replaced', async () => {
    const liveRow = {
      device_id: 'device-1',
      package_id: 'package-1',
      event_id: 'event-1',
      event_created_at: '2026-08-25T12:00:00.000Z',
      stage: 'out_for_delivery',
      live_activity_delivered: true,
    };
    const suppressedClient = {
      listPendingNativePushNotifications: vi.fn().mockResolvedValue([liveRow]),
      recordNativePushDeliveries: vi.fn().mockResolvedValue(undefined),
      archivedPackageIds: vi.fn().mockResolvedValue(new Set()),
    };
    const suppressed = new NativePushNotificationService(
      suppressedClient as never,
      'TEAM',
      'KEY',
      privateKey('prime256v1'),
      'com.example.delivery',
    );
    const suppressedSend = vi.spyOn(suppressed, 'send').mockResolvedValue(undefined);

    await expect(suppressed.dispatch()).resolves.toEqual({
      attempted: 0,
      sent: 0,
      failed: 0,
      expired: 0,
    });
    expect(suppressedSend).not.toHaveBeenCalled();
    expect(suppressedClient.recordNativePushDeliveries)
      .toHaveBeenCalledWith('device-1', ['event-1']);

    const fallbackClient = {
      listPendingNativePushNotifications: vi.fn().mockResolvedValue([{
        ...liveRow,
        live_activity_delivered: false,
      }]),
      recordNativePushDeliveries: vi.fn().mockResolvedValue(undefined),
      updateNativePushDevice: vi.fn().mockResolvedValue(undefined),
      archivedPackageIds: vi.fn().mockResolvedValue(new Set()),
    };
    const fallback = new NativePushNotificationService(
      fallbackClient as never,
      'TEAM',
      'KEY',
      privateKey('prime256v1'),
      'com.example.delivery',
    );
    const fallbackSend = vi.spyOn(fallback, 'send').mockResolvedValue(undefined);

    await expect(fallback.dispatch()).resolves.toMatchObject({ attempted: 1, sent: 1 });
    expect(fallbackSend).toHaveBeenCalledOnce();
  });

  it('logs what the push service said about a send that failed, and leaves the scan to the next dispatch', async () => {
    const logged = vi.spyOn(observability, 'logOperationalEvent').mockReturnValue(undefined);
    const row = {
      device_id: 'device-1',
      subscription_id: 'subscription-1',
      package_id: 'package-1',
      event_id: 'event-1',
      event_created_at: '2026-08-25T12:00:00.000Z',
      stage: 'in_transit',
    };
    const devices = {
      listPendingNativePushNotifications: vi.fn().mockResolvedValue([row]),
      recordNativePushDeliveries: vi.fn().mockResolvedValue(undefined),
      updateNativePushDevice: vi.fn().mockResolvedValue(undefined),
      archivedPackageIds: vi.fn().mockResolvedValue(new Set()),
    };
    const native = new NativePushNotificationService(
      devices as never,
      'TEAM',
      'KEY',
      privateKey('prime256v1'),
      'com.example.delivery',
    );
    vi.spyOn(native, 'send').mockRejectedValue(new APNsError(503, 'ServiceUnavailable'));

    await expect(native.dispatch()).resolves.toEqual({ attempted: 1, sent: 0, failed: 1, expired: 0 });
    expect(devices.recordNativePushDeliveries).not.toHaveBeenCalled();
    expect(devices.updateNativePushDevice).toHaveBeenCalledExactlyOnceWith('device-1', { last_error: 'APNs delivery failed' });
    expect(logged).toHaveBeenCalledExactlyOnceWith('push_delivery_failed', {
      channel: 'native', transport: 'apns', status: 503, reason: 'ServiceUnavailable', error_type: 'APNsError',
    }, 'warning');

    const subscriptions = {
      listPendingPushNotifications: vi.fn().mockResolvedValue([row]),
      recordPushDeliveries: vi.fn().mockResolvedValue(undefined),
      updatePushSubscription: vi.fn().mockResolvedValue(undefined),
      archivedPackageIds: vi.fn().mockResolvedValue(new Set()),
    };
    const web = new WebPushNotificationService(subscriptions as never, 'public', 'private', 'mailto:test@example.com');
    vi.spyOn(web, 'send').mockRejectedValue(Object.assign(new Error('Received unexpected response code'), {
      name: 'WebPushError', statusCode: 503,
    }));

    await expect(web.dispatch()).resolves.toEqual({ attempted: 1, sent: 0, failed: 1, expired: 0 });
    expect(subscriptions.recordPushDeliveries).not.toHaveBeenCalled();
    expect(logged).toHaveBeenLastCalledWith('push_delivery_failed', {
      channel: 'web', status: 503, reason: null, error_type: 'WebPushError',
    }, 'warning');
  });

  it('rejects incomplete Web Push credentials during service startup', () => {
    process.env.VAPID_PUBLIC_KEY = 'public-key-without-private-key';
    delete process.env.VAPID_PRIVATE_KEY;
    expect(() => pushServices({} as never)).toThrow('configured together');
  });

  it('names the Web Push setting a server cannot start with', () => {
    process.env.VAPID_PUBLIC_KEY = 'not-a-public-key';
    process.env.VAPID_PRIVATE_KEY = 'not-a-private-key';
    delete process.env.VAPID_SUBJECT;
    // A site served over HTTP is no subject push services take: it names a contact instead.
    process.env.CANONICAL_ORIGIN = 'http://peek.example.com';
    expect(() => pushServices({} as never)).toThrow(SettingError);
    expect(() => pushServices({} as never)).toThrow('VAPID_SUBJECT, or CANONICAL_ORIGIN when it is unset, must be a mailto: address or an https: URL other than localhost');
    // Apple refuses a localhost subject, which web-push only warns about.
    for (const subject of ['https://localhost:3000', 'https://peek.localhost']) {
      process.env.VAPID_SUBJECT = subject;
      expect(() => pushServices({} as never)).toThrow('an https: URL other than localhost');
    }
    process.env.VAPID_SUBJECT = 'mailto:peek@example.com';
    expect(() => pushServices({} as never)).toThrow('VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY must be a VAPID key pair in URL-safe base64');
  });
});

describe('outbound request boundaries', () => {
  it('enforces declared and streamed carrier response limits', async () => {
    await expect(fetchBounded('https://carrier.example', {}, {
      provider: 'Carrier',
      maxBytes: 4,
      fetcher: vi.fn().mockResolvedValue(new Response('12345')),
    })).rejects.toThrow('unexpectedly large');
    await expect(fetchBounded('https://carrier.example', {}, {
      provider: 'Carrier',
      maxBytes: 4,
      fetcher: vi.fn().mockResolvedValue(new Response('12345', {
        headers: { 'Content-Length': '5' },
      })),
    })).rejects.toThrow('unexpectedly large');
    expect(parseJsonBytes(Buffer.from('{"ok":true}'), 'Carrier')).toEqual({ ok: true });
    expect(() => parseJsonBytes(Buffer.from('<html>'), 'Carrier')).toThrow('invalid tracking');
  });

  it('cancels rejected carrier response bodies', async () => {
    let cancelled = false;
    const body = new ReadableStream({
      cancel() {
        cancelled = true;
      },
    });

    await expect(fetchBounded('https://carrier.example', {}, {
      provider: 'Carrier',
      fetcher: vi.fn().mockResolvedValue(new Response(body, { status: 503 })),
    })).rejects.toMatchObject({ status: 503 });
    expect(cancelled).toBe(true);
  });

  it('maps database transport, status, and payload failures', async () => {
    const client = new SupabaseClient('https://supabase.example', 'service-key');
    const fetcher = vi.spyOn(globalThis, 'fetch');
    fetcher.mockResolvedValueOnce(new Response(JSON.stringify([{ id: 'one' }]), { status: 200 }));
    await expect(client.request('/rest/v1/packages')).resolves.toEqual([{ id: 'one' }]);
    expect(fetcher.mock.calls[0]?.[1]?.redirect).toBe('error');
    expect(new Headers(fetcher.mock.calls[0]?.[1]?.headers).get('authorization'))
      .toBe('Bearer service-key');

    fetcher.mockResolvedValueOnce(new Response('{broken', { status: 200 }));
    await expect(client.request('/rest/v1/packages')).rejects.toThrow('invalid JSON');
    fetcher.mockResolvedValueOnce(new Response(JSON.stringify({ code: '23505' }), { status: 409 }));
    await expect(client.request('/rest/v1/packages')).rejects.toMatchObject({
      status: 409,
      code: '23505',
    });
    fetcher.mockRejectedValueOnce(new Error('offline'));
    await expect(client.request('/rest/v1/packages')).rejects.toThrow('unreachable');
  });

  it('reads a database that did not answer, or whose answer was cut off, as unreachable', async () => {
    const client = new SupabaseClient('https://supabase.example', 'service-key');
    const fetcher = vi.spyOn(globalThis, 'fetch');
    const offline = new Error('offline');
    const cut = new TypeError('terminated');
    fetcher.mockRejectedValueOnce(offline);
    fetcher.mockResolvedValueOnce(new Response(new ReadableStream({
      pull(controller) { controller.error(cut); },
    }), { status: 200 }));
    for (const cause of [offline, cut]) {
      const failure = await client.request('/rest/v1/packages').catch((error: unknown) => error);
      expect(failure).toMatchObject({
        name: 'SupabaseError', message: 'The delivery database is unreachable', code: 'unreachable', cause,
      });
      expect((failure as SupabaseError).status).toBeUndefined();
      expect(databaseUnavailable(failure)).toBe(true);
    }
    fetcher.mockResolvedValueOnce(new Response(JSON.stringify({ message: 'upstream' }), { status: 503 }));
    const gateway = await client.request('/rest/v1/packages').catch((error: unknown) => error);
    expect(gateway).toMatchObject({ status: 503, code: undefined });
    expect(databaseUnavailable(gateway)).toBe(true);
    fetcher.mockResolvedValueOnce(new Response(JSON.stringify({ code: '55000' }), { status: 500 }));
    expect(databaseUnavailable(await client.request('/rest/v1/packages').catch((error: unknown) => error))).toBe(false);
  });
});

describe('rate limiting', () => {
  it('uses a sliding window and validates policies', () => {
    let now = 0;
    const limiter = new RateLimiter(2, () => now);
    expect(limiter.retryAfter('account', { limit: 2, window: 10 })).toBe(0);
    expect(limiter.retryAfter('account', { limit: 2, window: 10 })).toBe(0);
    expect(limiter.retryAfter('account', { limit: 2, window: 10 })).toBe(10);
    now = 10;
    expect(limiter.retryAfter('account', { limit: 2, window: 10 })).toBe(0);
    expect(() => limiter.retryAfter('account', { limit: 0, window: 10 })).toThrow('positive');
  });

  it('keeps each key\'s own window when another key makes room', () => {
    let now = 0;
    const limiter = new RateLimiter(2, () => now);
    expect(limiter.retryAfter('slow', { limit: 1, window: 300 })).toBe(0);
    now = 100;
    expect(limiter.retryAfter('gone', { limit: 1, window: 60 })).toBe(0);
    now = 200;
    // A third key with a short window: only the key whose own window has passed is forgotten.
    expect(limiter.retryAfter('fast', { limit: 1, window: 60 })).toBe(0);
    expect(limiter.retryAfter('slow', { limit: 1, window: 300 })).toBe(100);
    expect(limiter.retryAfter('gone', { limit: 1, window: 60 })).toBe(0);
  });

  it('forgets the key used least recently when every key still counts', () => {
    let now = 0;
    const limiter = new RateLimiter(2, () => now);
    expect(limiter.retryAfter('first', { limit: 1, window: 60 })).toBe(0);
    now = 1;
    expect(limiter.retryAfter('second', { limit: 1, window: 60 })).toBe(0);
    now = 2;
    // A refused request is a use too: `first` is now the fresher of the two.
    expect(limiter.retryAfter('first', { limit: 1, window: 60 })).toBe(58);
    now = 3;
    expect(limiter.retryAfter('third', { limit: 1, window: 60 })).toBe(0);
    expect(limiter.retryAfter('first', { limit: 1, window: 60 })).toBe(57);
    expect(limiter.retryAfter('second', { limit: 1, window: 60 })).toBe(0);
  });
});

describe('Amazon Logistics addition policy', () => {
  it.each(['amazon-logistics', 'unknown', 'ups'])('rejects retail FR codes even when submitted as %s', (carrier) => {
    expect(() => newPackageValues({ trackingNumber: 'fr 3000-000001', carrier }))
      .toThrow(expect.objectContaining({ status: 400, message: expect.stringContaining('Amazon account') }));
  });
  it('rejects manually selected Amazon Logistics and carrier changes', () => {
    expect(() => newPackageValues({ trackingNumber: '12347678', carrier: 'amazon-logistics' }))
      .toThrow('Amazon account');
    expect(() => packageCarrierValues({ carrier: 'ups' }, 'FR3000000001')).toThrow('Amazon account');
  });
});
