import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DELETE as LEAVE } from '../../app/api/public/push/subscriptions/route';
import { DELETE, PATCH } from '../../app/api/push/subscriptions/route';
import { POST as status } from '../../app/api/push/subscriptions/status/route';
import { SupabaseAuthenticator } from './auth';
import { captureOperationalError } from './observability';
import { SupabaseServiceClient } from './supabase';

vi.mock('./observability', async (original) => ({ ...await original<typeof import('./observability')>(), captureOperationalError: vi.fn() }));

const owner = '10000000-0000-0000-0000-000000000001';
const endpoint = 'https://fcm.googleapis.com/fcm/send/test-locale';
const request = (body: unknown, authenticated = true) => PATCH(new NextRequest('https://delivery.example/api/push/subscriptions', {
  method: 'PATCH', headers: { 'content-type': 'application/json', ...(authenticated ? { Authorization: 'Bearer test-session' } : {}) },
  body: JSON.stringify(body),
}), { params: Promise.resolve({}) });

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'public-key');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-key');
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(SupabaseAuthenticator.prototype, 'validate').mockResolvedValue({
    id: owner, email: null, authenticatedAt: null, sessionId: null,
  });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

it('changes the language only on the signed-in user’s enabled browser subscription', async () => {
  const write = vi.spyOn(SupabaseServiceClient.prototype, 'request').mockResolvedValue(null);
  expect((await request({ endpoint, locale: 'fr' })).status).toBe(200);
  expect(write).toHaveBeenCalledOnce();
  const [path, options] = write.mock.calls[0];
  const url = new URL(path, 'https://database.example');
  expect(url.searchParams.get('user_id')).toBe(`eq.${owner}`);
  expect(url.searchParams.get('endpoint')).toBe(`eq.${endpoint}`);
  expect(url.searchParams.get('disabled_at')).toBe('is.null');
  expect(options).toMatchObject({ method: 'PATCH', body: { locale: 'fr' } });
  expect(options?.body).toEqual({ locale: 'fr' }); // No re-enable, new cursor, or test notification.
});

it.each([undefined, 'nl', ['fr'], '', null])('rejects invalid language %j without changing the subscription', async (locale) => {
  const write = vi.spyOn(SupabaseServiceClient.prototype, 'request');
  expect((await request({ endpoint, locale })).status).toBe(400);
  expect(write).not.toHaveBeenCalled();
});

it('requires authentication before updating a language', async () => {
  const write = vi.spyOn(SupabaseServiceClient.prototype, 'request');
  expect((await request({ endpoint, locale: 'fr' }, false)).status).toBe(401);
  expect(write).not.toHaveBeenCalled();
});

it.each(['es', 'pt', 'pl'])('stores the new notification locale %s', async (locale) => {
  const write = vi.spyOn(SupabaseServiceClient.prototype, 'request').mockResolvedValue(null);
  expect((await request({ endpoint, locale })).status).toBe(200);
  expect(write.mock.calls[0]?.[1]?.body).toEqual({ locale });
});

const statusRequest = (body: unknown) => status(new NextRequest('https://delivery.example/api/push/subscriptions/status', {
  method: 'POST', headers: { 'content-type': 'application/json', Authorization: 'Bearer test-session' },
  body: JSON.stringify(body),
}), { params: Promise.resolve({}) });

it.each([
  ['delivers to it', [{ disabled_at: null, last_error: null }], { active: true, expired: false }],
  // Its last send failed, as after a key change: the switch shows alerts off, and turning them on subscribes again.
  ['failed its last send', [{ disabled_at: null, last_error: 'Push delivery failed' }], { active: false, expired: false }],
  ['saw it dropped by the push service', [{ disabled_at: '2026-11-20T08:00:00Z', last_error: 'Push endpoint expired' }], { active: false, expired: true }],
  ['holds no row for the account', [], { active: false, expired: false }],
])('reports whether the server still delivers to this browser: it %s', async (_case, stored, state) => {
  const read = vi.spyOn(SupabaseServiceClient.prototype, 'request').mockResolvedValue(stored);
  const response = await statusRequest({ endpoint });
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(state);
  const url = new URL(read.mock.calls[0]![0], 'https://database.example');
  expect(url.searchParams.get('user_id')).toBe(`eq.${owner}`);
  expect(url.searchParams.get('endpoint')).toBe(`eq.${endpoint}`);
  expect(url.searchParams.get('select')).toBe('disabled_at,last_error');
  expect(read.mock.calls[0]![1]?.method ?? 'GET').toBe('GET');
});

it('rejects a status check without a push endpoint', async () => {
  const read = vi.spyOn(SupabaseServiceClient.prototype, 'request');
  expect((await statusRequest({})).status).toBe(400);
  expect(read).not.toHaveBeenCalled();
});

/** The requests the database got: method, table, filters and body. */
const asked = (request: { mock: { calls: Parameters<SupabaseServiceClient['request']>[] } }) => request.mock.calls.map(([path, options]) => {
  const url = new URL(path, 'https://database.example');
  return { method: options?.method ?? 'GET', table: url.pathname.replace('/rest/v1/', ''), where: Object.fromEntries(url.searchParams), body: options?.body };
});
const KEPT_ALERTS = {
  method: 'GET', table: 'parcel_link_alerts', body: undefined,
  where: { select: 'id,parcel_links!inner(packages!inner(user_id))', endpoint: `eq.${endpoint}`, owner: 'is.true', 'parcel_links.packages.user_id': `eq.${owner}` },
};

it('turns the account’s notifications off here with the alerts it had turned on for parcels now in the account', async () => {
  const database = vi.spyOn(SupabaseServiceClient.prototype, 'request').mockResolvedValue(null)
    .mockResolvedValueOnce(Array.from({ length: 101 }, (_, index) => ({ id: `alert-${index}` })));
  const response = await DELETE(new NextRequest('https://delivery.example/api/push/subscriptions', {
    method: 'DELETE', headers: { 'content-type': 'application/json', Authorization: 'Bearer test-session' }, body: JSON.stringify({ endpoint }),
  }), { params: Promise.resolve({}) });
  expect(response.status).toBe(200);
  const [alerts, first, second, registration] = asked(database);
  expect(alerts).toEqual(KEPT_ALERTS);
  expect([first, second].map((deletion) => [deletion!.method, deletion!.table, deletion!.where.id!.split(',').length])).toEqual([
    ['DELETE', 'parcel_link_alerts', 100], ['DELETE', 'parcel_link_alerts', 1],
  ]);
  expect(registration).toEqual({ method: 'DELETE', table: 'push_subscriptions', where: { user_id: `eq.${owner}`, endpoint: `eq.${endpoint}` }, body: undefined });
});

describe('a browser whose account is no longer signed in there', () => {
  let address = 0;
  const leave = (body: unknown, headers: Record<string, string> = {}) => LEAVE(new NextRequest('https://delivery.example/api/public/push/subscriptions', {
    method: 'DELETE',
    headers: { 'content-type': 'application/json', 'x-real-ip': `192.0.2.${++address}`, ...headers },
    body: JSON.stringify(body),
  }), { params: Promise.resolve({}) });
  /** The account has a registration here, and one alert on a parcel of its own. */
  const stored = (registrations: unknown[] = [{ id: 'subscription-1' }]) => vi.spyOn(SupabaseServiceClient.prototype, 'request')
    .mockImplementation(async (path, options) => options?.method ? null : path.includes('push_subscriptions') ? registrations : [{ id: 'alert-1' }]);

  beforeEach(() => {
    vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('leaves the account’s notifications by its subscription’s address, off but not turned off', async () => {
    const database = stored();
    const response = await leave({ userId: owner, endpoint, replaced: false });
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({ had: true });
    expect(SupabaseAuthenticator.prototype.validate).not.toHaveBeenCalled();
    const [held, alerts, gone, registration] = asked(database);
    expect(held).toEqual({ method: 'GET', table: 'push_subscriptions', where: { user_id: `eq.${owner}`, endpoint: `eq.${endpoint}`, select: 'id' }, body: undefined });
    expect(alerts).toEqual(KEPT_ALERTS);
    // They go first: the account's notifications stand in for them while they are on.
    expect(gone).toMatchObject({ method: 'DELETE', table: 'parcel_link_alerts', where: { id: 'in.(alert-1)' } });
    // As one the push service dropped, so the account's next start here takes it up again.
    expect(registration).toMatchObject({
      method: 'PATCH', table: 'push_subscriptions', where: { user_id: `eq.${owner}`, endpoint: `eq.${endpoint}` },
      body: { disabled_at: expect.any(String), last_error: 'Push endpoint expired' },
    });
    expect(database).toHaveBeenCalledTimes(4);
  });

  it('keeps the alerts on single parcels of an account that had no notifications there, while nobody else signs in', async () => {
    const database = stored([]);
    expect(await (await leave({ userId: owner, endpoint, replaced: false })).json()).toEqual({ had: false });
    expect(asked(database).map(({ method, table }) => `${method} ${table}`)).toEqual(['GET push_subscriptions']);
  });

  it('ends those once another account is signed in there', async () => {
    const database = stored([]);
    expect(await (await leave({ userId: owner, endpoint, replaced: true })).json()).toEqual({ had: false });
    expect(asked(database).map(({ method, table }) => `${method} ${table}`)).toEqual([
      'GET push_subscriptions', 'GET parcel_link_alerts', 'DELETE parcel_link_alerts',
    ]);
    expect(asked(database)[1]).toEqual(KEPT_ALERTS);
  });

  it('keeps the subscription’s address out of the report when the database fails', async () => {
    vi.spyOn(SupabaseServiceClient.prototype, 'request').mockRejectedValue(new Error('database down'));
    expect((await leave({ userId: owner, endpoint, replaced: false })).status).toBeGreaterThanOrEqual(500);
    expect(captureOperationalError).toHaveBeenCalledExactlyOnceWith(expect.any(Error), expect.objectContaining({ withoutRequest: true }));
  });

  it.each([
    ['no account', { endpoint }],
    ['an account that is no id', { userId: 'someone', endpoint }],
    ['no address', { userId: owner }],
    ['an address of no push service', { userId: owner, endpoint: 'https://elsewhere.example/push' }],
    ['a list of addresses', { userId: owner, endpoint: [endpoint] }],
  ])('changes nothing for %s', async (_name, body) => {
    const database = stored();
    expect((await leave(body)).status).toBe(400);
    expect(database).not.toHaveBeenCalled();
  });

  it('is limited by address, refuses another site’s page, and never logs the subscription’s address', async () => {
    const database = stored();
    expect((await leave({ userId: owner, endpoint }, { origin: 'https://elsewhere.example', 'sec-fetch-site': 'cross-site' })).status).toBe(403);
    expect(database).not.toHaveBeenCalled();
    const statuses = [];
    for (let attempt = 0; attempt < 21; attempt += 1) statuses.push((await leave({ userId: owner, endpoint }, { 'x-real-ip': '203.0.113.9' })).status);
    expect(statuses).toEqual([...Array<number>(20).fill(200), 429]);
    const lines = [...vi.mocked(console.log).mock.calls, ...vi.mocked(console.error).mock.calls].map((line) => line.map(String).join(' '));
    expect(lines.some((line) => line.includes('/api/public/push/subscriptions'))).toBe(true);
    for (const line of lines) expect(line).not.toContain('test-locale');
  });
});
