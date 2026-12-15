import { createECDH, generateKeyPairSync, randomBytes, type KeyObject } from 'node:crypto';
import { NextRequest } from 'next/server';
import webpush from 'web-push';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as register } from '../../app/api/public/relay/route';
import { POST as relay } from '../../app/api/public/relay/[handle]/route';
import { APNsError } from './push';
import { openHandle, relayAllowance, relayKey, sealHandle, sentByServer, type RelayTarget } from './pushRelay';

const apps = vi.hoisted(() => ({
  sent: [] as { transport: string; row: Record<string, unknown>; payload: Record<string, unknown>; collapseId?: string }[],
  failure: null as Error | null,
  native: true,
}));
vi.mock('./push', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./push')>();
  const app = (transport: string) => ({
    send: async (row: Record<string, unknown>, payload: Record<string, unknown>, collapseId?: string) => {
      if (apps.failure) throw apps.failure;
      apps.sent.push({ transport, row, payload, collapseId });
    },
    isExpired: (error: unknown) => error instanceof Error && error.message === 'Unregistered',
  });
  return { ...actual, pushServices: () => ({ native: apps.native ? app('apns') : null, fcm: app('fcm') }) };
});

const pem = (key: KeyObject) => key.export({ type: 'pkcs8', format: 'pem' }).toString();
const apnsToken = 'ab'.repeat(32);
const server = webpush.generateVAPIDKeys();
const otherServer = webpush.generateVAPIDKeys();
let network = 0;

/** A phone's Web Push keys, as the app makes them for the server it uses. */
function phoneKeys() {
  const exchange = createECDH('prime256v1');
  exchange.generateKeys();
  return { p256dh: exchange.getPublicKey().toString('base64url'), auth: randomBytes(16).toString('base64url') };
}

async function registered(body: Record<string, unknown>): Promise<Response> {
  network += 1;
  return register(new NextRequest('https://peek.example/api/public/relay', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-real-ip': `198.51.100.${network}` },
    body: JSON.stringify(body),
  }), { params: Promise.resolve({}) });
}

/** An endpoint for a phone of its own, unless the token is given. */
async function endpoint(body: Record<string, unknown> = {}): Promise<string> {
  const response = await registered({
    transport: 'apns', token: randomBytes(32).toString('hex'), environment: 'production', serverKey: server.publicKey, locale: 'fr', ...body,
  });
  expect(response.status).toBe(200);
  return (await response.json()).endpoint;
}

/** What a server running Peek sends a UnifiedPush endpoint: an encrypted notice signed with its VAPID key. */
async function sent(at: string, message = '{"title":"Livré"}', keys = server, options: webpush.RequestOptions = {}) {
  const details = webpush.generateRequestDetails({ endpoint: at, keys: phoneKeys() }, message, {
    TTL: 86_400,
    urgency: 'high',
    topic: 'parcel-collapse',
    vapidDetails: { subject: 'mailto:peek@example.com', publicKey: keys.publicKey, privateKey: keys.privateKey },
    ...options,
  });
  const response = await relay(new NextRequest(details.endpoint, {
    method: 'POST',
    headers: details.headers as Record<string, string>,
    body: details.body.byteLength ? new Uint8Array(details.body) : null,
  }), { params: Promise.resolve({ handle: new URL(at).pathname.split('/').pop()! }) });
  return { response, body: details.body };
}

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'public-key');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
  vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
  vi.stubEnv('CANONICAL_ORIGIN', '');
  vi.stubEnv('PUSH_RELAY_REFUSED_KEYS', '');
  vi.stubEnv('APNS_PRIVATE_KEY', pem(generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey));
  vi.stubEnv('FCM_PRIVATE_KEY', pem(generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey));
  apps.sent = [];
  apps.failure = null;
  apps.native = true;
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe('the endpoint', () => {
  it('holds the phone and the one server that may send to it, sealed so that only this relay reads it', () => {
    const target: RelayTarget = { transport: 'apns', token: apnsToken, environment: 'development', serverKey: server.publicKey, locale: 'de' };
    const key = relayKey('apns')!;
    const handle = sealHandle(target, key);
    expect(handle).toMatch(/^a[A-Za-z0-9_-]+$/);
    expect(handle).not.toContain(apnsToken);
    expect(openHandle(handle, () => key)).toEqual(target);
    expect(sealHandle(target, key)).not.toBe(handle);
    // Another credential, another transport's letter, or a changed character opens nothing.
    expect(openHandle(handle, () => randomBytes(32))).toBeNull();
    expect(openHandle(`f${handle.slice(1)}`, () => key)).toBeNull();
    // The one before the last: all six of its bits are the seal's, so the bytes change whatever the handle ends with.
    expect(openHandle(`${handle.slice(0, -2)}${handle.at(-2) === 'A' ? 'B' : 'A'}${handle.at(-1)}`, () => key)).toBeNull();
    expect(openHandle('a', () => key)).toBeNull();
    expect(openHandle('x' + handle.slice(1), () => key)).toBeNull();
    // Nor does another spelling of the same bytes.
    const sealed = Buffer.from(handle.slice(1), 'base64url');
    const respelled = ['A', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'.split('').map((last) => `-${last}`)]
      .map((change) => change.startsWith('-') ? handle.slice(0, -1) + change.slice(1) : handle + change)
      .find((spelling) => spelling !== handle && Buffer.from(spelling.slice(1), 'base64url').equals(sealed));
    expect(respelled).toBeDefined();
    expect(openHandle(respelled!, () => key)).toBeNull();
  });

  it('is given to an app for its APNs or FCM token and the server key it got from that server', async () => {
    const at = await endpoint();
    expect(at).toMatch(/^https:\/\/peek\.example\/api\/public\/relay\/a[A-Za-z0-9_-]+$/);
    expect((await registered({ transport: 'fcm', token: 'f'.repeat(40) + ':abc', serverKey: server.publicKey, locale: 'en' })).status).toBe(200);
    for (const wrong of [
      { transport: 'web' },
      { serverKey: 'not-a-key' },
      { serverKey: Buffer.alloc(65, 4).toString('base64url') },
      { token: 'zz' },
      { environment: 'staging' },
      { locale: 'xx' },
    ]) {
      const response = await registered({
        transport: 'apns', token: apnsToken, environment: 'production', serverKey: server.publicKey, locale: 'fr', ...wrong,
      });
      expect(response.status, JSON.stringify(wrong)).toBe(400);
    }
    apps.native = false;
    expect((await registered({ transport: 'apns', token: apnsToken, environment: 'production', serverKey: server.publicKey, locale: 'fr' })).status).toBe(503);
  });
});

describe('a message', () => {
  it('reaches the phone unread, with the line it shows when it can’t open it', async () => {
    const at = await endpoint({ token: apnsToken, environment: 'development' });
    const { response, body } = await sent(at);
    expect(response.status).toBe(201);
    expect(apps.sent).toHaveLength(1);
    const [{ transport, row, payload, collapseId }] = apps.sent;
    expect(transport).toBe('apns');
    expect(row).toEqual({ token: apnsToken, environment: 'development' });
    expect(collapseId).toBe('parcel-collapse');
    expect(Buffer.from(payload.sealed as string, 'base64url').equals(body)).toBe(true);
    expect(payload.aps).toEqual({
      alert: { title: expect.any(String), body: expect.stringMatching(/^[A-ZÀ-Ý]/) }, sound: 'default', badge: 1, 'mutable-content': 1,
    });
    expect(JSON.stringify(payload)).not.toContain('Livré');
  });

  it('goes to an Android phone as FCM data', async () => {
    const response = await registered({ transport: 'fcm', token: 'f'.repeat(40), serverKey: server.publicKey, locale: 'en' });
    const { response: relayed, body } = await sent((await response.json()).endpoint);
    expect(relayed.status).toBe(201);
    expect(apps.sent[0]!.transport).toBe('fcm');
    expect(apps.sent[0]!.row).toEqual({ token: 'f'.repeat(40), environment: 'production' });
    expect(Buffer.from(apps.sent[0]!.payload.sealed as string, 'base64url').equals(body)).toBe(true);
  });

  it('comes only from the server the endpoint was made for, for this relay, within a day', async () => {
    const at = await endpoint();
    expect((await sent(at, undefined, otherServer)).response.status).toBe(403);
    const vapid = (audience: string, expiration?: number) => webpush.getVapidHeaders(
      audience, 'mailto:peek@example.com', server.publicKey, server.privateKey, 'aes128gcm', expiration,
    ).Authorization;
    expect(await sentByServer(vapid('https://peek.example'), server.publicKey, 'https://peek.example')).toBe(true);
    expect(await sentByServer(vapid('https://relay.example'), server.publicKey, 'https://peek.example')).toBe(false);
    const now = Date.now();
    expect(await sentByServer(vapid('https://peek.example', Math.floor(now / 1_000) + 3_600), server.publicKey,
      'https://peek.example', now + 2 * 86_400_000)).toBe(false);
    expect(await sentByServer(null, server.publicKey, 'https://peek.example')).toBe(false);
    expect(await sentByServer('WebPush abc', server.publicKey, 'https://peek.example')).toBe(false);
    vi.stubEnv('PUSH_RELAY_REFUSED_KEYS', `other,${server.publicKey}`);
    expect((await sent(at)).response.status).toBe(403);
    expect(apps.sent).toEqual([]);
  });

  it('goes as the line alone when it is too large to pass on', async () => {
    const at = await endpoint();
    expect((await sent(at, 'x'.repeat(2_700))).response.status).toBe(201);
    const streamed = new ReadableStream<Uint8Array>({ start(controller) { controller.enqueue(new Uint8Array(3_000)); controller.close(); } });
    const signed = webpush.getVapidHeaders('https://peek.example', 'mailto:peek@example.com', server.publicKey, server.privateKey, 'aes128gcm');
    const unsized = await relay(new NextRequest(at, {
      method: 'POST', body: streamed, duplex: 'half', headers: { authorization: signed.Authorization, 'content-encoding': 'aes128gcm' },
    } as ConstructorParameters<typeof NextRequest>[1]), { params: Promise.resolve({ handle: new URL(at).pathname.split('/').pop()! }) });
    expect(unsized.status).toBe(201);
    expect(apps.sent).toHaveLength(2);
    for (const { payload } of apps.sent) expect(payload).not.toHaveProperty('sealed');
  });

  it('is answered as a push service answers: unknown endpoint, dropped phone, busy, too many for one phone', async () => {
    const token = randomBytes(32).toString('hex');
    const at = await endpoint({ token });
    expect((await sent(`${at.slice(0, -4)}AAAA`)).response.status).toBe(404);
    apps.failure = new Error('Unregistered');
    expect((await sent(at)).response.status).toBe(410);
    apps.failure = new Error('InternalServerError');
    expect((await sent(at)).response.status).toBe(502);
    apps.failure = new APNsError(429, 'TooManyRequests');
    const busy = (await sent(at)).response;
    expect([busy.status, busy.headers.get('retry-after')]).toEqual([429, '60']);
    apps.failure = null;
    // A phone's endpoints share its allowance, and the sends APNs refused count too.
    const again = await endpoint({ token });
    const statuses: number[] = [];
    for (let count = 0; count < 100; count += 1) statuses.push((await sent(count % 2 ? again : at)).response.status);
    expect(statuses.filter((status) => status === 201)).toHaveLength(97);
    expect(statuses.at(-1)).toBe(429);
  });

  it('waits while this server can’t send to that app, rather than end the endpoint', async () => {
    const at = await endpoint();
    apps.native = false;
    expect((await sent(at)).response.status).toBe(503);
    apps.native = true;
    vi.stubEnv('APNS_PRIVATE_KEY', '');
    expect((await sent(at)).response.status).toBe(503);
    expect(apps.sent).toEqual([]);
  });
});

describe('the relay’s allowance', () => {
  const limits = {
    phone: { limit: 100, window: 86_400 },
    server: { limit: 100, window: 3_600 },
    addressShare: { limit: 2, window: 3_600 },
    relay: { limit: 5, window: 3_600 },
  };
  let now = 0;
  let phone = 0;
  /** A message to a phone of its own, from a server key of its own, as a flood through self-made endpoints sends. */
  const own = () => {
    phone += 1;
    return { transport: 'apns' as const, token: `token-${phone}`, serverKey: `key-${phone}` };
  };

  it('keeps each address’s share of the hour once a few addresses have reached the ceiling', () => {
    const allowance = relayAllowance(limits, () => now);
    const flood = ['192.0.2.1', '192.0.2.2'].flatMap((network) => Array.from({ length: 4 }, () => allowance(own(), network)));
    // The first address's share and the rest of the ceiling, then the second address's share alone.
    expect(flood.map((wait) => wait === 0)).toEqual([true, true, true, true, true, true, false, false]);
    expect(flood.at(-1)).toBe(3_600);
    // A server elsewhere still sends its own share, and is held back beyond it; so is a sender whose address isn't known.
    expect([allowance(own(), '2001:db8:1:1::/64'), allowance(own(), '2001:db8:1:1::/64'), allowance(own(), '2001:db8:1:1::/64')])
      .toEqual([0, 0, 3_600]);
    expect(allowance(own(), null)).toBe(3_600);
    now += 3_600;
    expect(allowance(own(), null)).toBe(0);
  });

  it('still holds a server and a phone to their own limits within an address’s share', () => {
    const allowance = relayAllowance({ ...limits, server: { limit: 1, window: 3_600 }, addressShare: { limit: 10, window: 3_600 } }, () => now);
    const target = own();
    expect([allowance(target, '192.0.2.3'), allowance(target, '192.0.2.3')]).toEqual([0, 3_600]);
  });
});
