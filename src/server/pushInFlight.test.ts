// What a dispatch does with a notification it read while the person signs out, the database misses an answer, or a
// phone's own push host is slow.
import { createECDH, generateKeyPairSync, randomBytes } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import webpush from 'web-push';
import * as publicAddress from './publicAddress';
import {
  CompositePushNotificationService, InboxPushNotificationService, NativePushNotificationService, ParcelLinkAlertService, PushDispatchError,
  UnifiedPushNotificationService, WebPushNotificationService,
} from './push';
import { SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';

const now = Date.parse('2026-10-02T12:40:00Z');
const apnsKey = generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
const vapid = webpush.generateVAPIDKeys();
const scan = {
  stage: 'in_transit', location: 'Example Town', occurred_at: '2026-10-02T12:30:00Z', event_created_at: '2026-10-02T12:39:00Z',
  event_has_time: true, locale: 'en',
};

/** What waits in each queue, one scan for each of these receivers, and what was noted of it. */
let waiting: Map<string, JsonObject>;
let client: SupabaseServiceClient;
const receiver = (row: JsonObject) => String(row.subscription_id ?? row.device_id ?? row.alert_id);
const wait = (...rows: JsonObject[]) => { for (const row of rows) waiting.set(receiver(row), { ...scan, event_id: `event-${receiver(row)}`, ...row }); };
const queued = (column: string) => async () => [...waiting.values()].filter((row) => typeof row[column] === 'string');
const noted = async (id: string) => { waiting.delete(id); };

beforeEach(() => {
  waiting = new Map();
  client = new SupabaseServiceClient('https://database.example', 'test');
  vi.spyOn(client, 'listPendingPushNotifications').mockImplementation(queued('subscription_id'));
  vi.spyOn(client, 'listPendingNativePushNotifications').mockImplementation(async (transport = 'apns') => (await queued('device_id')())
    .filter((row) => row.transport === transport));
  vi.spyOn(client, 'listPendingParcelLinkAlerts').mockImplementation(queued('alert_id'));
  vi.spyOn(client, 'stillPending').mockImplementation(async (_queue, row) => waiting.has(receiver(row)));
  vi.spyOn(client, 'recordPushDeliveries').mockImplementation(noted);
  vi.spyOn(client, 'recordNativePushDeliveries').mockImplementation(noted);
  vi.spyOn(client, 'recordParcelLinkAlertDeliveries').mockImplementation(noted);
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'deleteParcelLinkAlert').mockResolvedValue();
  vi.spyOn(client, 'setParcelLinkAlertFailures').mockResolvedValue();
  for (const read of ['numberHidingParcels', 'linkRecipientDetails', 'latestScanTimes', 'packageJoinTimes', 'recentScans', 'nativePushRetries'] as const) {
    vi.spyOn(client, read).mockResolvedValue(new Map() as never);
  }
  vi.spyOn(client, 'relayScans').mockResolvedValue([]);
  vi.spyOn(client, 'providerCopyScans').mockResolvedValue([]);
  vi.spyOn(client, 'archivedPackageIds').mockResolvedValue(new Set());
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

const browsers = () => new WebPushNotificationService(client, 'public-key', 'private-key', 'https://delivery.example', () => now);
const phones = () => new NativePushNotificationService(client, 'TEAM', 'KEY', apnsKey, 'example.app', () => now / 1_000);

const browser = (id: string) => ({ subscription_id: id, package_id: `package-${id}`, endpoint: `https://fcm.googleapis.com/fcm/send/${id}`, label: `Parcel of ${id}` });
const phone = (id: string) => ({ device_id: id, package_id: `package-${id}`, token: id.at(-1)!.repeat(64), environment: 'production', transport: 'apns', label: `Parcel of ${id}` });
const alert = (id: string) => ({
  alert_id: id, link_id: `link-${id}`, package_id: `package-${id}`, endpoint: `https://fcm.googleapis.com/fcm/send/${id}`, preset: 'all', owner: false,
  failures: 0, gift: false, package_stage: 'in_transit', account_endpoint: false,
});

/** Each channel with its sender, two receivers waiting, and the reads of its loop. */
const channels = {
  'a browser': () => {
    const service = browsers();
    wait(browser('one'), browser('two'));
    return { service, sender: service, note: vi.mocked(client.recordPushDeliveries), success: vi.mocked(client.updatePushSubscription) };
  },
  'a phone': () => {
    const service = phones();
    wait(phone('one'), phone('two'));
    return { service, sender: service, note: vi.mocked(client.recordNativePushDeliveries), success: vi.mocked(client.updateNativePushDevice) };
  },
  'a link\'s alert': () => {
    const sender = browsers();
    wait(alert('one'), alert('two'));
    return { service: new ParcelLinkAlertService(sender), sender, note: vi.mocked(client.recordParcelLinkAlertDeliveries), success: null };
  },
} as const;

describe.each(Object.entries(channels))('the notifications of %s', (_name, channel) => {
  const spy = (sender: object) => vi.spyOn(sender as WebPushNotificationService, 'send').mockResolvedValue();

  it('are not sent once their queue no longer has them, though the dispatch had read it', async () => {
    const { service, sender } = channel();
    const send = spy(sender);
    // Signed out, turned off, muted or taken over by somebody else while the first send is under way.
    send.mockImplementationOnce(async () => { waiting.delete('two'); });
    expect(await service.dispatch()).toEqual({ attempted: 1, sent: 1, failed: 0, expired: 0 });
    expect(send).toHaveBeenCalledOnce();
    expect(waiting.size).toBe(0);
  });

  it('wait for the next dispatch when it cannot be read whether they are still wanted', async () => {
    const { service, sender } = channel();
    const send = spy(sender);
    vi.mocked(client.stillPending).mockRejectedValueOnce(new Error('unreachable'));
    await expect(service.dispatch()).rejects.toThrow('unreachable');
    expect(send).not.toHaveBeenCalled();
    expect(await service.dispatch()).toMatchObject({ sent: 2, failed: 0 });
  });

  it('are sent once and count as sent when the database misses the first note of it', async () => {
    const { service, sender, note } = channel();
    const send = spy(sender);
    note.mockRejectedValueOnce(new Error('unreachable'));
    expect(await service.dispatch()).toEqual({ attempted: 2, sent: 2, failed: 0, expired: 0 });
    expect(await service.dispatch()).toMatchObject({ attempted: 0 });
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('fail the dispatch when one cannot be noted at all, once the others are told', async () => {
    const { service, sender, note } = channel();
    const send = spy(sender);
    const missed = new Error('unreachable');
    note.mockRejectedValueOnce(missed).mockRejectedValueOnce(missed);
    const error = await service.dispatch().catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(PushDispatchError);
    expect(error).toMatchObject({ errors: [missed], summary: { attempted: 2, sent: 2, failed: 0 } });
    expect(send).toHaveBeenCalledTimes(2);
    expect([...waiting.keys()]).toEqual(['one']);
  });

  it('are not marked failed when only the date of the last success cannot be written', async () => {
    const { service, sender, success } = channel();
    if (!success) return;
    spy(sender);
    success.mockRejectedValueOnce(new Error('unreachable'));
    expect(await service.dispatch()).toMatchObject({ sent: 2, failed: 0 });
    expect(success.mock.calls.map(([, values]) => values.last_error)).toEqual([null, null]);
  });
});

describe('a push host a phone chose', () => {
  const host = 'https://slow.example.org/up/';
  const keys = () => {
    const ecdh = createECDH('prime256v1');
    ecdh.generateKeys();
    return { p256dh: ecdh.getPublicKey().toString('base64url'), auth: randomBytes(16).toString('base64url') };
  };
  const unifiedpush = () => new UnifiedPushNotificationService(client, vapid.publicKey, vapid.privateKey, 'https://delivery.example', () => now / 1_000);
  const viewer = (id: string, address = `${host}${id}`) => {
    const { p256dh, auth } = keys();
    return { ...alert(id), endpoint: null, app_transport: 'unifiedpush', app_token: 'T'.repeat(43), app_endpoint: address, app_p256dh: p256dh, app_auth: auth };
  };
  const device = (id: string) => ({ ...phone(id), transport: 'unifiedpush', endpoint: `${host}${id}`, ...keys() });

  it('is asked after everybody else, and holds a dispatch up for one slow answer at most', async () => {
    vi.useFakeTimers({ now });
    const web = browsers();
    const order: string[] = [];
    vi.spyOn(web, 'send').mockImplementation(async (row) => { order.push(receiver(row)); });
    const post = vi.spyOn(publicAddress, 'postToPublicEndpoint').mockImplementation(async (address) => {
      order.push(String(address).slice(host.length));
      await new Promise((resolve) => { setTimeout(resolve, 14_000); });
      return 201;
    });
    const up = unifiedpush();
    const push = new CompositePushNotificationService(web, null, new ParcelLinkAlertService(web, null, null, up), null, null, up);
    wait(device('phone-one'), device('phone-two'), ...Array.from({ length: 10 }, (_, index) => viewer(`viewer-${index}`)), alert('friend'), browser('account'));
    const dispatch = push.dispatch();
    await vi.advanceTimersByTimeAsync(14_000);
    expect(await dispatch).toMatchObject({ attempted: 3, sent: 3, failed: 0 });
    expect(order).toEqual(['account', 'phone-one', 'friend']);
    // Those left are told by the next dispatches, an account's phone first.
    expect(waiting.size).toBe(11);
    const next = push.dispatch();
    await vi.advanceTimersByTimeAsync(14_000);
    await next;
    expect(order.at(-1)).toBe('phone-two');
    const last = push.dispatch();
    await vi.advanceTimersByTimeAsync(14_000);
    await last;
    expect(order.at(-1)).toBe('viewer-0');
    expect(post).toHaveBeenCalledTimes(3);
  });

  it('is asked after the browsers among the alerts of links, and after the phones without a host', async () => {
    const web = browsers();
    const order: string[] = [];
    vi.spyOn(web, 'send').mockImplementation(async (row) => { order.push(receiver(row)); });
    vi.spyOn(client, 'putPushInbox').mockImplementation(async (_token, _key, _data, id) => { order.push(String(id)); });
    vi.spyOn(publicAddress, 'postToPublicEndpoint').mockImplementation(async (address) => { order.push(String(address).slice(host.length)); return 201; });
    const up = unifiedpush();
    const inbox = new InboxPushNotificationService(client, () => now / 1_000);
    wait(viewer('viewer-0'), alert('friend'), device('phone-one'), { ...phone('phone-two'), transport: 'inbox' });
    const push = new CompositePushNotificationService(web, null, new ParcelLinkAlertService(web, null, null, up), null, null, up, inbox);
    expect(await push.dispatch()).toMatchObject({ sent: 4, failed: 0 });
    expect(order).toEqual(['phone-two', 'phone-one', 'friend', 'viewer-0']);
  });

  it('is asked for every phone in one dispatch while it answers fast', async () => {
    const post = vi.spyOn(publicAddress, 'postToPublicEndpoint').mockResolvedValue(201);
    const up = unifiedpush();
    const push = new CompositePushNotificationService(null, null, new ParcelLinkAlertService(null, null, null, up), null, null, up);
    wait(device('phone-one'), ...Array.from({ length: 10 }, (_, index) => viewer(`viewer-${index}`)));
    expect(await push.dispatch()).toMatchObject({ attempted: 11, sent: 11 });
    expect(post).toHaveBeenCalledTimes(11);
  });

  it('is asked after the others once it failed to answer, so that its silence takes no other phone\'s turn', async () => {
    vi.useFakeTimers({ now });
    const silent = ['silent-one', 'silent-two'];
    const order: string[] = [];
    vi.spyOn(publicAddress, 'postToPublicEndpoint').mockImplementation(async (address) => {
      const id = String(address).slice(host.length);
      order.push(id);
      if (!silent.includes(id)) return 201;
      await new Promise((resolve) => { setTimeout(resolve, 15_000); });
      throw new DOMException('The operation was aborted due to timeout', 'TimeoutError');
    });
    const up = new UnifiedPushNotificationService(client, vapid.publicKey, vapid.privateKey, 'https://delivery.example', () => Date.now() / 1_000);
    const dispatch = async () => {
      const summary = up.dispatch();
      await vi.advanceTimersByTimeAsync(15_000);
      return summary;
    };
    wait(...silent.map(device));
    await dispatch();
    await dispatch();
    expect(order).toEqual(silent);
    // Their waits are over, and a phone that answers has news too.
    await vi.advanceTimersByTimeAsync(60_000);
    wait(device('phone-one'));
    expect(await dispatch()).toMatchObject({ attempted: 2, sent: 1, failed: 1 });
    expect(order.slice(2)).toEqual(['phone-one', 'silent-one']);
  });

  it('puts away or ends only the address it says is gone', async () => {
    vi.spyOn(publicAddress, 'postToPublicEndpoint').mockResolvedValue(410);
    const up = unifiedpush();
    wait(device('phone-one'), viewer('viewer-0'));
    expect(await up.dispatch()).toMatchObject({ expired: 1 });
    expect(client.updateNativePushDevice).toHaveBeenCalledExactlyOnceWith('phone-one',
      { disabled_at: expect.any(String), last_error: expect.any(String) }, `${host}phone-one`);
    expect(await new ParcelLinkAlertService(null, null, null, up).dispatch()).toMatchObject({ expired: 1 });
    expect(client.deleteParcelLinkAlert).toHaveBeenCalledExactlyOnceWith('viewer-0', `${host}viewer-0`);
  });
});
