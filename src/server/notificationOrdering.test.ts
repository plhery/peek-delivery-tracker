import { generateKeyPairSync } from 'node:crypto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import * as metrics from './metrics';
import * as observability from './observability';
import { APNsError, compareNotificationEvents, NativePushNotificationService, WebPushNotificationService } from './push';
import { SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';

const privateKey = generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
beforeEach(() => {
  vi.spyOn(SupabaseServiceClient.prototype, 'relayScans').mockResolvedValue([]);
  vi.spyOn(SupabaseServiceClient.prototype, 'providerCopyScans').mockResolvedValue([]);
  vi.spyOn(SupabaseServiceClient.prototype, 'recentScans').mockResolvedValue(new Map());
  vi.spyOn(SupabaseServiceClient.prototype, 'archivedPackageIds').mockResolvedValue(new Set());
  vi.spyOn(SupabaseServiceClient.prototype, 'stillPending').mockResolvedValue(true);
});
afterEach(() => vi.restoreAllMocks());

/** Web Push counts milliseconds and APNs seconds. */
const clocks = (at: string) => ({ web: () => Date.parse(at), apns: () => Date.parse(at) / 1_000 });

it.each(['web', 'native'] as const)('sends the latest milestone and acknowledges the batch for %s notifications', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const base = { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_created_at: '2026-09-08T12:00:00Z' };
  const events = [
    { ...base, event_id: 'old', stage: 'accepted', occurred_at: '2026-09-07T09:00:00Z' },
    { ...base, event_id: 'latest', stage: 'delivered', occurred_at: '2026-09-08T11:00:00Z' },
  ];
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', '2026-09-08T11:00:00Z']]));
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-09-01T08:00:00Z']]));
  const clock = clocks('2026-09-08T12:00:30Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  if (channel === 'web') {
    vi.spyOn(client, 'listPendingPushNotifications').mockResolvedValue(events);
    const ack = vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue();
    vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
    const service = new WebPushNotificationService(client, '', '', '', clock.web);
    const send = vi.spyOn(service, 'send').mockResolvedValue();
    await service.dispatch();
    expect(send).toHaveBeenCalledWith(events[1]);
    expect(ack).toHaveBeenCalledWith('sub', ['old', 'latest']);
  } else {
    vi.spyOn(client, 'listPendingNativePushNotifications').mockResolvedValue(events);
    const ack = vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
    vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
    const send = vi.spyOn(apns, 'send').mockResolvedValue();
    await apns.dispatch();
    expect(send).toHaveBeenCalledWith(events[1]);
    expect(ack).toHaveBeenCalledWith('device', ['old', 'latest']);
  }
});

it.each(['web', 'native'] as const)('tells the return a batch\'s later scans only carry back, for %s notifications', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const base = { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_created_at: '2026-11-04T19:00:00Z' };
  const events = [
    { ...base, event_id: 'return', stage: 'returned', occurred_at: '2026-11-04T09:00:00Z' },
    { ...base, event_id: 'back', stage: 'in_transit', occurred_at: '2026-11-04T18:00:00Z' },
  ];
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', '2026-11-04T18:00:00Z']]));
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-11-01T08:00:00Z']]));
  const clock = clocks('2026-11-04T19:00:30Z');
  if (channel === 'web') {
    vi.spyOn(client, 'listPendingPushNotifications').mockResolvedValue(events);
    vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue();
    vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
    const service = new WebPushNotificationService(client, '', '', '', clock.web);
    const send = vi.spyOn(service, 'send').mockResolvedValue();
    await service.dispatch();
    expect(send).toHaveBeenCalledWith({ ...events[0], returning: true });
  } else {
    vi.spyOn(client, 'listPendingNativePushNotifications').mockResolvedValue(events);
    vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
    vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
    const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
    const send = vi.spyOn(apns, 'send').mockResolvedValue();
    await apns.dispatch();
    expect(send).toHaveBeenCalledWith({ ...events[0], returning: true });
  }
});

it.each(['web', 'native'] as const)('tells a held return\'s later batch carrying the parcel back as the trip back, for %s notifications', async (channel) => {
  // The return went out in an earlier batch; the parcel, stored as returned and kept on the schedule, moves on its way back.
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const events = [{ subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_created_at: '2026-11-05T19:00:00Z',
    event_id: 'back', stage: 'in_transit', occurred_at: '2026-11-05T18:00:00Z', package_stage: 'returned' }];
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', '2026-11-05T18:00:00Z']]));
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-11-01T08:00:00Z']]));
  const clock = clocks('2026-11-05T19:00:30Z');
  const told = { ...events[0], stage: 'returned', returning: true };
  if (channel === 'web') {
    vi.spyOn(client, 'listPendingPushNotifications').mockResolvedValue(events);
    vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue();
    vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
    const service = new WebPushNotificationService(client, '', '', '', clock.web);
    const send = vi.spyOn(service, 'send').mockResolvedValue();
    await service.dispatch();
    expect(send).toHaveBeenCalledWith(told);
    expect(service.payload(told).title).toBe('Return in progress');
  } else {
    vi.spyOn(client, 'listPendingNativePushNotifications').mockResolvedValue(events);
    vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
    vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
    const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
    const send = vi.spyOn(apns, 'send').mockResolvedValue();
    await apns.dispatch();
    expect(send).toHaveBeenCalledWith(told);
  }
});

it('uses delivery progress for timestamp ties and numeric time for timezone offsets', () => {
  const created = '2026-09-08T12:00:00Z';
  const delivered = { stage: 'delivered', occurred_at: created, event_created_at: created, event_id: 'a' };
  const accepted = { ...delivered, stage: 'accepted', event_id: 'z' };
  expect([accepted, delivered].sort(compareNotificationEvents)[0]).toBe(delivered);
  expect([delivered, accepted].sort(compareNotificationEvents)[0]).toBe(delivered);
  expect(compareNotificationEvents({ ...accepted, occurred_at: '2026-09-08T13:00:00+02:00' }, delivered)).toBeGreaterThan(0);
  expect(compareNotificationEvents({ ...accepted, occurred_at: null }, { ...delivered, occurred_at: 'bad' })).toBeGreaterThan(0);
});

it("announces the newest of one instant and stage in its source's order, not by row id", () => {
  const created = '2026-09-08T12:00:00Z';
  const arrived = { stage: 'in_transit', occurred_at: created, event_created_at: created, event_id: 'z', tie_order: 0 };
  const departed = { ...arrived, event_id: 'a', tie_order: 1 };
  expect([arrived, departed].sort(compareNotificationEvents)[0]).toBe(departed);
  expect([departed, arrived].sort(compareNotificationEvents)[0]).toBe(departed);
  // Delivery progress still comes first, and a scan stored before the order loses to one with it.
  expect([{ ...arrived, stage: 'out_for_delivery' }, departed].sort(compareNotificationEvents)[0]).toMatchObject({ stage: 'out_for_delivery' });
  // A clearance and a scan in transit go by their source's order: the clearance listed first came first.
  expect([{ ...arrived, stage: 'customs' }, departed].sort(compareNotificationEvents)[0]).toBe(departed);
  const stored = { ...departed, tie_order: 0 };
  expect([{ ...arrived, tie_order: null }, stored].sort(compareNotificationEvents)[0]).toBe(stored);
});

it.each(['web', 'native'] as const)('records a backfilled older scan as handled without announcing it for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const base = { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_created_at: '2026-09-24T09:55:00Z' };
  // A carrier change stored the customs scan after the parcel was already delivered.
  const backfill = [{ ...base, event_id: 'customs', stage: 'customs', occurred_at: '2026-09-23T15:23:40Z' }];
  const latest = vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', '2026-09-24T08:37:04Z']]));
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-09-01T08:00:00Z']]));
  const clock = clocks('2026-09-24T10:00:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  const ack = channel === 'web'
    ? vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue()
    : vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  if (channel === 'web') {
    vi.spyOn(client, 'listPendingPushNotifications').mockResolvedValue(backfill);
    vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  } else {
    vi.spyOn(client, 'listPendingNativePushNotifications').mockResolvedValue(backfill);
    vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  }
  expect(await service.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
  expect(latest).toHaveBeenCalledWith(['pkg']);
  expect(send).not.toHaveBeenCalled();
  expect(ack).toHaveBeenCalledWith(channel === 'web' ? 'sub' : 'device', ['customs']);

  // The parcel's newest scan is news, and so is one within an hour of it
  // (clock skew); a failed lookup announces as before.
  latest.mockResolvedValueOnce(new Map([['pkg', '2026-09-23T15:23:40Z']]))
    .mockResolvedValueOnce(new Map([['pkg', '2026-09-23T16:15:00Z']]))
    .mockRejectedValueOnce(new Error('down'));
  await service.dispatch();
  await service.dispatch();
  await service.dispatch();
  expect(send).toHaveBeenCalledTimes(3);
});

it.each(['web', 'native'] as const)('records what a parcel already showed when it was added as handled, and announces what follows, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const joined = '2026-10-05T10:00:00Z';
  const scan = (occurred_at: string, event_created_at: string, event_has_time = true) => ({
    subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: 'scan', stage: 'in_transit', occurred_at, event_created_at, event_has_time,
  });
  const clock = clocks('2026-10-05T12:30:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  const ack = channel === 'web' ? vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue() : vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  const joins = vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', joined]]));
  // Each batch is the parcel's newest scan, as a first history always is.
  const announced = async (event: ReturnType<typeof scan>) => {
    pending.mockResolvedValueOnce([event]);
    vi.spyOn(client, 'latestScanTimes').mockResolvedValueOnce(new Map([['pkg', event.occurred_at]]));
    send.mockClear(); ack.mockClear();
    await service.dispatch();
    expect(ack).toHaveBeenCalledExactlyOnceWith(channel === 'web' ? 'sub' : 'device', ['scan']);
    return send.mock.calls.length === 1;
  };
  // The check that runs as the parcel is added stores what the carrier already had.
  expect(await announced(scan('2026-10-04T18:00:00Z', '2026-10-05T10:00:01Z'))).toBe(false);
  expect(await announced(scan('2026-10-05T00:00:00Z', '2026-10-05T10:00:02Z', false))).toBe(false);
  // A scan from well before the add is old news whenever it arrives.
  expect(await announced(scan('2026-09-20T10:00:00Z', '2026-10-05T11:00:00Z'))).toBe(false);
  // A first history that arrives later, from the hours before the add, is news.
  expect(await announced(scan('2026-10-05T09:30:00Z', '2026-10-05T10:50:00Z'))).toBe(true);
  // A day without a clock may have ended less than a day before the add.
  expect(await announced(scan('2026-10-04T00:00:00Z', '2026-10-05T12:00:00Z', false))).toBe(true);
  // So is a scan made after the add, even one the first check stores.
  expect(await announced(scan('2026-10-05T10:02:00Z', '2026-10-05T10:03:00Z'))).toBe(true);
  // Without the join time every batch is announced, as before.
  joins.mockRejectedValueOnce(new Error('down'));
  expect(await announced(scan('2026-10-04T18:00:00Z', '2026-10-05T10:00:01Z'))).toBe(true);
  expect(joins).toHaveBeenCalledWith(['pkg']);
});

it.each(['web', 'native'] as const)('records a batch whose newest scan is more than a day old as handled without announcing it, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-10-08T07:10:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  const ack = channel === 'web' ? vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue() : vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-09-01T08:00:00Z']]));
  const announced = async (occurred_at: string, event_has_time = true) => {
    const event = {
      subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: 'scan', stage: 'in_transit',
      occurred_at, event_created_at: '2026-10-08T07:10:00Z', event_has_time,
    };
    pending.mockResolvedValueOnce([event]);
    vi.spyOn(client, 'latestScanTimes').mockResolvedValueOnce(new Map([['pkg', occurred_at]]));
    send.mockClear(); ack.mockClear();
    await service.dispatch();
    expect(ack).toHaveBeenCalledExactlyOnceWith(channel === 'web' ? 'sub' : 'device', ['scan']);
    return send.mock.calls.length === 1;
  };
  // A leg a provider reports days late is the parcel's newest scan, but no longer news.
  expect(await announced('2026-10-06T14:01:20Z')).toBe(false);
  expect(await announced('2026-10-07T07:20:00Z')).toBe(true);
  // A day without a clock has no age to judge.
  expect(await announced('2026-10-05T00:00:00Z', false)).toBe(true);
});

it.each(['web', 'native'] as const)('records the scans of an archived parcel as handled without announcing them, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-10-08T07:10:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  const ack = channel === 'web' ? vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue() : vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-09-01T08:00:00Z']]));
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', '2026-10-08T07:00:00Z']]));
  const archived = vi.mocked(client.archivedPackageIds).mockResolvedValue(new Set(['pkg']));
  // Put away while it waited at a pickup point, the parcel is collected: its daily check says nothing.
  pending.mockResolvedValue([{
    subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: 'collected', stage: 'delivered',
    occurred_at: '2026-10-08T07:00:00Z', event_created_at: '2026-10-08T07:10:00Z', event_has_time: true,
  }]);
  expect(await service.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
  expect(archived).toHaveBeenCalledWith(['pkg']);
  expect(send).not.toHaveBeenCalled();
  expect(ack).toHaveBeenCalledExactlyOnceWith(channel === 'web' ? 'sub' : 'device', ['collected']);
  // Off the list it is news.
  archived.mockResolvedValueOnce(new Set());
  await service.dispatch();
  expect(send).toHaveBeenCalledOnce();
});

it.each(['web', 'native'] as const)('sends nothing and leaves the scans pending while the archive cannot be read, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-10-08T07:10:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  const ack = channel === 'web' ? vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue() : vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-09-01T08:00:00Z']]));
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', '2026-10-08T07:00:00Z']]));
  const archived = vi.mocked(client.archivedPackageIds);
  // Until a dispatch records them, the queue keeps listing the scans.
  pending.mockResolvedValue([
    { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: 'collected', stage: 'delivered',
      occurred_at: '2026-10-08T07:00:00Z', event_created_at: '2026-10-08T07:10:00Z', event_has_time: true },
    { subscription_id: 'sub', device_id: 'device', package_id: 'other', event_id: 'moving', stage: 'in_transit',
      occurred_at: '2026-10-08T07:05:00Z', event_created_at: '2026-10-08T07:10:00Z', event_has_time: true },
  ]);
  const outage = new Error('The delivery database is unreachable');
  archived.mockRejectedValueOnce(outage);
  await expect(service.dispatch()).rejects.toBe(outage);
  expect(send).not.toHaveBeenCalled();
  expect(ack).not.toHaveBeenCalled();

  // The next dispatch reads it: the parcel put away is handled silently, the other one is told.
  archived.mockResolvedValueOnce(new Set(['pkg']));
  expect(await service.dispatch()).toMatchObject({ attempted: 1, sent: 1 });
  expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ event_id: 'moving' }));
  expect(ack.mock.calls).toEqual([[channel === 'web' ? 'sub' : 'device', ['collected']], [channel === 'web' ? 'sub' : 'device', ['moving']]]);
});

it.each(['web', 'native'] as const)('records the row of a relay pair that reached the parcel second as handled without announcing it, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-09-09T15:45:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  const ack = channel === 'web' ? vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue() : vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-09-01T08:00:00Z']]));
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', '2026-09-09T15:40:38Z']]));
  // DHL handed the parcel over to Swiss Post and tells its scans again.
  const stored = (id: string, source: string, stage: string, occurred_at: string, created_at: string) => ({
    id, stage, occurred_at, created_at, provider_event_id: `${source}:${id}`,
  });
  const scans = [
    // Swiss Post's scan was announced; DHL's copy comes with a later check.
    stored('arrived', 'swiss-post', 'in_transit', '2026-09-09T15:10:51Z', '2026-09-09T15:12:00Z'),
    stored('arrived-copy', 'dhl', 'in_transit', '2026-09-09T15:10:00Z', '2026-09-09T15:30:00Z'),
    // DHL's copy came first, then Swiss Post's own, with a scan DHL never told.
    stored('sorted-copy', 'dhl', 'in_transit', '2026-09-09T15:40:00Z', '2026-09-09T15:41:00Z'),
    stored('sorted', 'swiss-post', 'in_transit', '2026-09-09T15:40:38Z', '2026-09-09T15:44:00Z'),
    stored('customs', 'swiss-post', 'customs', '2026-09-09T15:20:00Z', '2026-09-09T15:44:00Z'),
  ];
  const handoffs = vi.mocked(client.relayScans).mockResolvedValue([{
    id: 'pkg', carrier: 'dhl', carrier_data: { original_carrier: 'dhl', active_tracking_carrier: 'swiss-post' }, tracking_events: scans,
  }]);
  const dispatched = async (...ids: string[]) => {
    pending.mockResolvedValueOnce(ids.map((id) => {
      const { stage, occurred_at, created_at } = scans.find((scan) => scan.id === id)!;
      return { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: id, stage, occurred_at, event_created_at: created_at };
    }));
    send.mockClear(); ack.mockClear();
    await service.dispatch();
    expect(ack).toHaveBeenCalledExactlyOnceWith(channel === 'web' ? 'sub' : 'device', ids);
    return send.mock.calls.map(([event]) => event.event_id);
  };
  // Within an hour of the parcel's newest scan, yet no news.
  expect(await dispatched('arrived-copy')).toEqual([]);
  expect(handoffs).toHaveBeenCalledWith(['pkg']);
  expect(await dispatched('sorted')).toEqual([]);
  // The rest of the batch is announced as ever, and so is the row that came first.
  expect(await dispatched('sorted', 'customs')).toEqual(['customs']);
  expect(await dispatched('sorted-copy')).toEqual(['sorted-copy']);
  // A failed lookup announces as before.
  handoffs.mockRejectedValueOnce(new Error('down'));
  expect(await dispatched('sorted')).toEqual(['sorted']);
  // A parcel no carrier handed over, filed under BRT before a correction to DPD Netherlands: DPD's row of the scan
  // BRT's told first is no news, and is news without BRT's.
  const copy = stored('handed-copy', 'brt', 'in_transit', '2026-09-09T15:42:17Z', '2026-09-09T15:43:00Z');
  const handed = stored('handed', 'dpd-nl', 'in_transit', '2026-09-09T15:42:17Z', '2026-09-09T15:44:30Z');
  scans.push(handed);
  const corrected = (tracking_events: object[]) => [{
    id: 'pkg', carrier: 'dpd-nl', carrier_data: { original_carrier: null, active_tracking_carrier: 'dpd-nl' }, tracking_events,
  }];
  handoffs.mockResolvedValueOnce(corrected([copy, handed]));
  expect(await dispatched('handed')).toEqual([]);
  handoffs.mockResolvedValueOnce(corrected([handed]));
  expect(await dispatched('handed')).toEqual(['handed']);
});

it.each(['web', 'native'] as const)('records a provider\'s copy the timeline leaves out as handled without announcing it, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-10-08T15:26:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  const ack = channel === 'web' ? vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue() : vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-10-01T08:00:00Z']]));
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', '2026-10-08T15:20:00Z']]));
  // Posti's scan was announced; while its lookup was down, a provider stored it again an hour off, in its own words.
  const stored = (id: string, source: string, stage: string, occurred_at: string, created_at: string, extra = {}) => ({
    id, stage, occurred_at, created_at, provider_event_id: `${source}:${id}`, ...extra,
  });
  const scans = [
    stored('sorted', 'posti', 'in_transit', '2026-10-08T13:20:00Z', '2026-10-08T13:30:00Z'),
    stored('copy', 'unknown', 'in_transit', '2026-10-08T14:20:00Z', '2026-10-08T15:25:00Z', { universal_provider: 'Ordertracker' }),
    stored('out', 'unknown', 'out_for_delivery', '2026-10-08T15:20:00Z', '2026-10-08T15:25:00Z', { universal_provider: 'Ordertracker' }),
  ];
  const copies = vi.mocked(client.providerCopyScans).mockResolvedValue([{
    id: 'pkg', carrier_data: { routing: { confirmed_carrier: 'posti' } }, tracking_events: scans,
  }]);
  const dispatched = async (...ids: string[]) => {
    pending.mockResolvedValueOnce(ids.map((id) => {
      const { stage, occurred_at, created_at } = scans.find((scan) => scan.id === id)!;
      return { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: id, stage, occurred_at, event_created_at: created_at };
    }));
    send.mockClear(); ack.mockClear();
    await service.dispatch();
    expect(ack).toHaveBeenCalledExactlyOnceWith(channel === 'web' ? 'sub' : 'device', ids);
    return send.mock.calls.map(([event]) => event.event_id);
  };
  expect(await dispatched('copy')).toEqual([]);
  expect(copies).toHaveBeenLastCalledWith(['pkg']);
  // The provider's own news in the same batch is announced as ever.
  expect(await dispatched('copy', 'out')).toEqual(['out']);
  // A failed lookup announces as before.
  copies.mockRejectedValueOnce(new Error('down'));
  expect(await dispatched('copy')).toEqual(['copy']);
});

it.each(['web', 'native'] as const)('records the carrier\'s row of a scan a provider\'s copy told before as handled, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-10-08T15:26:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  const ack = channel === 'web' ? vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue() : vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-10-01T08:00:00Z']]));
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', '2026-10-08T14:20:10Z']]));
  // A provider told Posti's sort first, and it was announced; Posti's own answer brings the scan hours later.
  const stored = (id: string, source: string, stage: string, occurred_at: string, created_at: string, extra = {}) => ({
    id, stage, occurred_at, created_at, provider_event_id: `${source}:${id}`, ...extra,
  });
  const scans = [
    stored('copy', 'unknown', 'in_transit', '2026-10-08T14:20:10Z', '2026-10-08T14:25:00Z', { universal_provider: 'Ship24' }),
    stored('sorted', 'posti', 'in_transit', '2026-10-08T14:20:07Z', '2026-10-08T15:25:00Z'),
    stored('out', 'posti', 'out_for_delivery', '2026-10-08T14:20:00Z', '2026-10-08T15:25:00Z'),
  ];
  const copies = vi.mocked(client.providerCopyScans).mockResolvedValue([{
    id: 'pkg', carrier_data: { routing: { confirmed_carrier: 'posti' } }, tracking_events: scans,
  }]);
  const dispatched = async (...ids: string[]) => {
    pending.mockResolvedValueOnce(ids.map((id) => {
      const { stage, occurred_at, created_at } = scans.find((scan) => scan.id === id)!;
      return { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: id, stage, occurred_at, event_created_at: created_at };
    }));
    send.mockClear(); ack.mockClear();
    await service.dispatch();
    expect(ack).toHaveBeenCalledExactlyOnceWith(channel === 'web' ? 'sub' : 'device', ids);
    return send.mock.calls.map(([event]) => event.event_id);
  };
  // A batch of the carrier's rows alone still reads the parcel's copies.
  expect(await dispatched('sorted')).toEqual([]);
  expect(copies).toHaveBeenLastCalledWith(['pkg']);
  // Waited for with the copy, the carrier's row is the scan's news.
  expect(await dispatched('copy', 'sorted')).toEqual(['sorted']);
  // A row of the copy's minute in another stage tells what the copy did not.
  expect(await dispatched('out')).toEqual(['out']);
  copies.mockRejectedValueOnce(new Error('down'));
  expect(await dispatched('sorted')).toEqual(['sorted']);
});

it.each(['web', 'native'] as const)('announces once a delivery one carrier dates by its day alone and the other then tells with its hour, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-12-18T18:10:25Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  if (channel === 'web') vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue();
  else vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-12-08T08:00:00Z']]));
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', '2026-12-18T14:13:00Z']]));
  const day = {
    id: 'day', stage: 'delivered', provider_event_id: 'ceska-posta:day', occurred_at: '2026-12-17T23:00:01Z',
    created_at: '2026-12-18T14:50:00Z', local_time: '2026-12-18',
  };
  const timed = {
    id: 'timed', stage: 'delivered', provider_event_id: 'yunexpress:timed', occurred_at: '2026-12-18T14:13:00Z',
    created_at: '2026-12-18T18:10:00Z', time: '2026-12-18T15:13:00+01:00',
  };
  const dispatched = async (scans: readonly (Omit<typeof day, 'local_time'> & { local_time?: string })[], ...ids: string[]) => {
    vi.mocked(client.relayScans).mockResolvedValue([{
      id: 'pkg', carrier: 'yunexpress', carrier_data: { original_carrier: 'yunexpress', active_tracking_carrier: 'ceska-posta' }, tracking_events: scans,
    }]);
    pending.mockResolvedValueOnce(scans.filter(({ id }) => ids.includes(id)).map(({ id, occurred_at, created_at }) => ({
      subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: id, stage: 'delivered', occurred_at, event_created_at: created_at,
    })));
    send.mockClear();
    await service.dispatch();
    return send.mock.calls.map(([event]) => event.event_id);
  };
  expect(await dispatched([day, timed], 'timed')).toEqual([]);
  // A device that still waits for both is told once, with the hour.
  expect(await dispatched([day, timed], 'day', 'timed')).toEqual(['timed']);
  // Of another day by its own calendar, or from the source that gave the day, it is news.
  expect(await dispatched([{ ...day, local_time: '2026-12-17' }, timed], 'timed')).toEqual(['timed']);
  expect(await dispatched([{ ...day, provider_event_id: 'yunexpress:day' }, timed], 'timed')).toEqual(['timed']);
  // The sync dates the one known by its day a second after the timed one: whichever comes second is no news.
  const placed = { ...day, occurred_at: '2026-12-18T14:13:01Z' };
  expect(await dispatched([placed, timed], 'timed')).toEqual([]);
  const later = { ...placed, created_at: '2026-12-18T21:00:00Z' };
  expect(await dispatched([later, timed], 'day')).toEqual([]);
  expect(await dispatched([later, timed], 'day', 'timed')).toEqual(['timed']);
});

it.each([
  ['web', false], ['native', false], ['web', true], ['native', true],
] as const)('announces once a delivery the earlier carrier and a provider standing in for the delivery carrier tell in one check, for %s, told by the delivery carrier before: %s', async (channel, told) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-10-08T15:26:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  if (channel === 'web') vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue();
  else vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-10-01T08:00:00Z']]));
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', '2026-10-08T15:20:17Z']]));
  // La Poste handed the parcel over to Posti, whose lookup is down: the provider's row is a copy of La Poste's in the
  // timeline, and La Poste's the copy of the pair.
  const row = (id: string, provider_event_id: string, extra = {}) => ({
    id, stage: 'delivered', occurred_at: '2026-10-08T15:20:17Z', created_at: '2026-10-08T15:25:00Z', provider_event_id, ...extra,
  });
  const fresh = [row('provider', 'unknown:1', { universal_provider: '17TRACK' }), row('earlier', 'la-poste:1')];
  const scans = [...told ? [row('told', 'posti:1', { occurred_at: '2026-10-08T15:20:00Z', created_at: '2026-10-08T15:22:00Z' })] : [], ...fresh];
  vi.mocked(client.relayScans).mockResolvedValue([{
    id: 'pkg', carrier: 'la-poste', carrier_data: { original_carrier: 'la-poste', active_tracking_carrier: 'posti' }, tracking_events: scans,
  }]);
  vi.mocked(client.providerCopyScans).mockResolvedValue([{
    id: 'pkg', carrier_data: { routing: { confirmed_carrier: 'posti' } }, tracking_events: scans,
  }]);
  pending.mockResolvedValueOnce(fresh.map(({ id, stage, occurred_at, created_at }) => ({
    subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: id, stage, occurred_at, event_created_at: created_at,
  })));
  await service.dispatch();
  expect(send.mock.calls.map(([event]) => event.event_id)).toEqual(told ? [] : ['earlier']);
});

it.each(['web', 'native'] as const)('records an earlier carrier\'s scan told after a later one as handled without announcing it, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-10-08T15:26:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  const ack = channel === 'web' ? vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue() : vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-10-01T08:00:00Z']]));
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', '2026-10-08T14:40:00Z']]));
  // Chronopost handed the parcel over to DPD Germany, and is asked again for its late scans.
  const stored = (id: string, source: string, stage: string, occurred_at: string, created_at: string) => ({
    id, stage, occurred_at, created_at, provider_event_id: `${source}:${id}`,
  });
  const scans = [
    // DPD's scan was announced; Chronopost's scan from before it comes with a later check.
    stored('received', 'dpd-de', 'in_transit', '2026-10-08T14:24:00Z', '2026-10-08T14:30:00Z'),
    stored('late', 'chronopost', 'in_transit', '2026-10-08T14:12:00Z', '2026-10-08T15:25:00Z'),
    stored('newer', 'chronopost', 'out_for_delivery', '2026-10-08T14:40:00Z', '2026-10-08T15:25:00Z'),
  ];
  const handoffs = vi.mocked(client.relayScans).mockResolvedValue([{
    id: 'pkg', carrier: 'chronopost', carrier_data: { original_carrier: 'chronopost', active_tracking_carrier: 'dpd-de' }, tracking_events: scans,
  }]);
  const dispatched = async (...ids: string[]) => {
    pending.mockResolvedValueOnce(ids.map((id) => {
      const { stage, occurred_at, created_at } = scans.find((scan) => scan.id === id)!;
      return { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: id, stage, occurred_at, event_created_at: created_at };
    }));
    send.mockClear(); ack.mockClear();
    await service.dispatch();
    expect(ack).toHaveBeenCalledExactlyOnceWith(channel === 'web' ? 'sub' : 'device', ids);
    return send.mock.calls.map(([event]) => event.event_id);
  };
  // Within an hour of the parcel's newest scan, yet older than one it had announced.
  expect(await dispatched('late')).toEqual([]);
  // A scan newer than everything stored before it is announced as ever.
  expect(await dispatched('late', 'newer')).toEqual(['newer']);
  expect(await dispatched('newer')).toEqual(['newer']);
  // A failed lookup announces as before.
  handoffs.mockRejectedValueOnce(new Error('down'));
  expect(await dispatched('late')).toEqual(['late']);
});

it.each(['web', 'native'] as const)('records a forwarder\'s timed step after the delivery carrier\'s scan as handled, and announces the scan before it, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-12-04T10:20:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  const ack = channel === 'web' ? vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue() : vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-12-01T08:00:00Z']]));
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', '2026-12-04T10:09:00Z']]));
  // iMile sorted the parcel hours before the customs release TopYou writes by its timetable.
  const scans = [
    { id: 'sorted', source: 'imile', occurred_at: '2026-12-04T06:13:21Z', description: 'Arrived at the sorting centre', location: 'Frankfurt, Germany' },
    { id: 'cleared', source: 'topyou', occurred_at: '2026-12-04T10:09:00Z', description: 'Shipment completed the customs clearance process at destination', location: null },
  ].map(({ source, ...scan }) => ({ ...scan, stage: 'in_transit', created_at: '2026-12-04T10:15:00Z', provider_event_id: `${source}:${scan.id}` }));
  vi.mocked(client.relayScans).mockResolvedValue([{
    id: 'pkg', carrier: 'topyou', carrier_data: { original_carrier: 'topyou', active_tracking_carrier: 'imile', destination_country: 'DE' }, tracking_events: scans,
  }]);
  vi.mocked(client.recentScans).mockResolvedValue(new Map([['pkg', scans.map((scan) => ({
    id: scan.id, stage: 'in_transit' as const, occurredAt: scan.occurred_at, storedAt: scan.created_at, description: scan.description,
    source: scan.provider_event_id.split(':')[0]!, parcelCarrier: 'topyou',
  })).reverse()]]));
  const dispatched = async (...ids: string[]) => {
    pending.mockResolvedValueOnce(ids.map((id) => {
      const { stage, occurred_at, created_at } = scans.find((scan) => scan.id === id)!;
      return { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: id, stage, occurred_at, event_created_at: created_at };
    }));
    send.mockClear(); ack.mockClear();
    await service.dispatch();
    expect(ack).toHaveBeenCalledExactlyOnceWith(channel === 'web' ? 'sub' : 'device', ids);
    return send.mock.calls.map(([event]) => event.event_id);
  };
  expect(await dispatched('sorted', 'cleared')).toEqual(['sorted']);
  expect(await dispatched('cleared')).toEqual([]);
});

it.each(['web', 'native'] as const)('records a carrier\'s notice in the stage of its scan before it as handled, and announces that scan, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-11-05T14:05:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  const ack = channel === 'web' ? vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue() : vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-11-01T08:00:00Z']]));
  // DPD Poland's parcel reached a pickup point, and the carrier mailed the recipient hours later.
  const scans = [
    { id: 'point', stage: 'ready_for_pickup', occurredAt: '2026-11-05T09:00:00Z', created: '2026-11-05T12:40:00Z', stageSource: 'carrier_map' },
    { id: 'mail', stage: 'ready_for_pickup', occurredAt: '2026-11-05T12:30:00Z', created: '2026-11-05T12:40:00Z', stageSource: 'none' },
    { id: 'collected', stage: 'delivered', occurredAt: '2026-11-05T14:00:00Z', created: '2026-11-05T14:02:00Z', stageSource: 'carrier_map' },
  ] as const;
  let stored: readonly string[] = [];
  const kept = () => scans.filter((scan) => stored.includes(scan.id)).reverse();
  const recent = vi.mocked(client.recentScans).mockImplementation(async () => new Map([['pkg', kept().map(({ id, stage, occurredAt, stageSource }) => ({
    id, stage, occurredAt, stageSource, description: '', source: 'dpd-pl',
  }))]]));
  vi.spyOn(client, 'latestScanTimes').mockImplementation(async () => new Map([['pkg', kept()[0]!.occurredAt]]));
  const dispatched = async (...ids: string[]) => {
    stored = [...new Set([...stored, ...ids])];
    pending.mockResolvedValueOnce(ids.map((id) => {
      const { stage, occurredAt, created } = scans.find((scan) => scan.id === id)!;
      return { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: id, stage, occurred_at: occurredAt, event_created_at: created };
    }));
    send.mockClear(); ack.mockClear();
    await service.dispatch();
    expect(ack).toHaveBeenCalledExactlyOnceWith(channel === 'web' ? 'sub' : 'device', ids);
    return send.mock.calls.map(([event]) => event.event_id);
  };
  // One check brings both: the pickup point is announced, though the notice after it is the parcel's newest scan.
  expect(await dispatched('point', 'mail')).toEqual(['point']);
  // A later check brings the notice: no news.
  stored = ['point'];
  expect(await dispatched('mail')).toEqual([]);
  // The delivery after it is news as ever, and a failed lookup announces as before.
  expect(await dispatched('collected')).toEqual(['collected']);
  stored = ['point'];
  recent.mockRejectedValueOnce(new Error('down'));
  expect(await dispatched('mail')).toEqual(['mail']);
});

it.each(['web', 'native'] as const)('announces a carrier\'s repeated scan once, though a copy stamped earlier comes later, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-11-05T12:30:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  if (channel === 'web') vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue(); else vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-11-01T08:00:00Z']]));
  // Synthetic rows: one failed delivery the carrier sends again, each time with its own seconds.
  const scans = [
    { id: 'told', occurredAt: '2026-11-05T12:02:00Z', created: '2026-11-05T12:05:00Z' },
    { id: 'earlier', occurredAt: '2026-11-05T12:00:00Z', created: '2026-11-05T12:20:00Z' },
    { id: 'again', occurredAt: '2026-11-05T12:01:00Z', created: '2026-11-05T12:20:00Z' },
  ] as const;
  let stored: readonly string[] = [];
  const kept = () => scans.filter((scan) => stored.includes(scan.id)).sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  vi.mocked(client.recentScans).mockImplementation(async () => new Map([['pkg', kept().map(({ id, occurredAt }) => ({
    id, stage: 'failed_attempt' as const, occurredAt, stageSource: 'carrier_map', description: 'Delivery attempted', location: 'Depot', source: 'jt-au',
  }))]]));
  vi.spyOn(client, 'latestScanTimes').mockImplementation(async () => new Map([['pkg', kept()[0]!.occurredAt]]));
  const dispatched = async (...ids: string[]) => {
    stored = [...new Set([...stored, ...ids])];
    pending.mockResolvedValueOnce(ids.map((id) => {
      const { occurredAt, created } = scans.find((scan) => scan.id === id)!;
      return { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: id, stage: 'failed_attempt', occurred_at: occurredAt, event_created_at: created };
    }));
    send.mockClear();
    await service.dispatch();
    return send.mock.calls.map(([event]) => event.event_id);
  };
  expect(await dispatched('told')).toEqual(['told']);
  // A later check stores copies stamped before the scan it announced: no news.
  expect(await dispatched('earlier', 'again')).toEqual([]);
});

it.each(['web', 'native'] as const)('announces nothing for a repeat of a scan the carrier gave under two codes at one instant, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-11-13T07:30:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  if (channel === 'web') vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue(); else vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-11-01T08:00:00Z']]));
  // Synthetic FAN Courier rows: a delivery round under two codes at one second, then the round's code told again
  // within the hour.
  const scans = [
    { id: 'first', occurredAt: '2026-11-13T05:55:05Z', created: '2026-11-13T06:20:00Z', description: 'Fixture round' },
    { id: 'other', occurredAt: '2026-11-13T05:55:05Z', created: '2026-11-13T06:20:00Z', description: 'Fixture other code' },
    { id: 'later', occurredAt: '2026-11-13T06:49:23Z', created: '2026-11-13T07:20:00Z', description: 'Fixture round' },
  ] as const;
  let stored: readonly string[] = [];
  const kept = () => scans.filter((scan) => stored.includes(scan.id)).sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  vi.mocked(client.recentScans).mockImplementation(async () => new Map([['pkg', kept().map(({ id, occurredAt, description }) => ({
    id, occurredAt, description, stage: 'out_for_delivery' as const, stageSource: 'carrier_map', location: 'Depot', source: 'fan-courier',
  }))]]));
  vi.spyOn(client, 'latestScanTimes').mockImplementation(async () => new Map([['pkg', kept()[0]!.occurredAt]]));
  const dispatched = async (...ids: string[]) => {
    stored = [...new Set([...stored, ...ids])];
    pending.mockResolvedValueOnce(ids.map((id) => {
      const { occurredAt, created } = scans.find((scan) => scan.id === id)!;
      return { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: id, stage: 'out_for_delivery', occurred_at: occurredAt, event_created_at: created };
    }));
    send.mockClear();
    await service.dispatch();
    return send.mock.calls.map(([event]) => event.event_id);
  };
  expect(await dispatched('first', 'other')).toHaveLength(1);
  // The round told again is no news, though the other code's row of its instant sorts between them by id.
  expect(await dispatched('later')).toEqual([]);
});

it.each(['web', 'native'] as const)('announces a delivery round once, however its carrier words it at a later check, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-11-13T07:30:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  if (channel === 'web') vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue(); else vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-11-01T08:00:00Z']]));
  // Synthetic rows: a forwarder keeps each wording USPS gives a round, all at the round's instant.
  const scans = [
    { id: 'window', occurredAt: '2026-11-13T05:55:00Z', created: '2026-11-13T06:20:00Z', description: 'Out for Delivery, Expected Delivery by 9:00pm' },
    { id: 'plain', occurredAt: '2026-11-13T05:55:00Z', created: '2026-11-13T07:20:00Z', description: 'Out for Delivery' },
    { id: 'narrowed', occurredAt: '2026-11-13T05:55:00Z', created: '2026-11-13T07:25:00Z', description: 'Out for Delivery, Expected Delivery between 2:00pm and 4:00pm' },
  ] as const;
  let stored: readonly string[] = [];
  vi.mocked(client.recentScans).mockImplementation(async () => new Map([['pkg', scans.filter((scan) => stored.includes(scan.id)).map(({ id, occurredAt, description }) => ({
    id, occurredAt, description, stage: 'out_for_delivery' as const, stageSource: 'carrier_map', location: 'Example Town, US', source: 'jcex',
  }))]]));
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', scans[0].occurredAt]]));
  const dispatched = async (...ids: string[]) => {
    stored = [...new Set([...stored, ...ids])];
    pending.mockResolvedValueOnce(ids.map((id) => {
      const { occurredAt, created } = scans.find((scan) => scan.id === id)!;
      return { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: id, stage: 'out_for_delivery', occurred_at: occurredAt, event_created_at: created };
    }));
    send.mockClear();
    await service.dispatch();
    return send.mock.calls.map(([event]) => event.event_id);
  };
  expect(await dispatched('window')).toEqual(['window']);
  expect(await dispatched('plain', 'narrowed')).toEqual([]);
});

it.each(['web', 'native'] as const)('announces two providers\' rows of one scan once, whichever comes first, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-11-05T12:30:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  if (channel === 'web') vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue(); else vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-11-01T08:00:00Z']]));
  // Synthetic rows: Ordertracker gives to the minute the scan 17TRACK gives to the second, each in its own check.
  const scans = [
    { id: 'minute', provider: 'Ordertracker', occurredAt: '2026-11-05T12:02:00Z', created: '2026-11-05T12:05:00Z' },
    { id: 'second', provider: '17TRACK', occurredAt: '2026-11-05T12:02:26Z', created: '2026-11-05T12:20:00Z' },
    { id: 'next', provider: '17TRACK', occurredAt: '2026-11-05T12:10:00Z', created: '2026-11-05T12:20:00Z' },
  ] as const;
  let stored: readonly string[] = [];
  const kept = () => scans.filter((scan) => stored.includes(scan.id)).sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  vi.mocked(client.recentScans).mockImplementation(async () => new Map([['pkg', kept().map(({ id, provider, occurredAt }) => ({
    id, stage: 'in_transit' as const, occurredAt, stageSource: 'carrier_map', description: `Fixture ${id}`, location: 'Depot',
    source: `unknown/${provider}`,
  }))]]));
  vi.spyOn(client, 'latestScanTimes').mockImplementation(async () => new Map([['pkg', kept()[0]!.occurredAt]]));
  const dispatched = async (...ids: string[]) => {
    stored = [...new Set([...stored, ...ids])];
    pending.mockResolvedValueOnce(ids.map((id) => {
      const { occurredAt, created } = scans.find((scan) => scan.id === id)!;
      return { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: id, stage: 'in_transit', occurred_at: occurredAt, event_created_at: created };
    }));
    send.mockClear();
    await service.dispatch();
    return send.mock.calls.map(([event]) => event.event_id);
  };
  expect(await dispatched('minute')).toEqual(['minute']);
  // The other provider's row of that scan, 26 s later, is no news; its next scan is.
  expect(await dispatched('second')).toEqual([]);
  expect(await dispatched('next')).toEqual(['next']);
});

it.each(['web', 'native'] as const)('records a scan its carrier published after a newer one as handled, a problem aside, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-11-05T08:00:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  if (channel === 'web') vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue(); else vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-11-01T08:00:00Z']]));
  // Synthetic UPS rows: out for delivery told at 06:51, then the depot scan before it, published 40 min late, another
  // source's scan at a pickup point, and a failed attempt the carrier also publishes late; a forecast stored ahead of its time is no news it had.
  type Row = { id: string; stage: 'in_transit' | 'out_for_delivery' | 'ready_for_pickup' | 'failed_attempt'; occurredAt: string; created: string; source?: string };
  const scans: Row[] = [
    { id: 'forecast', stage: 'in_transit', occurredAt: '2026-11-05T09:00:00Z', created: '2026-11-05T06:00:00Z' },
    { id: 'out', stage: 'out_for_delivery', occurredAt: '2026-11-05T06:40:00Z', created: '2026-11-05T06:50:00Z' },
    { id: 'depot', stage: 'in_transit', occurredAt: '2026-11-05T06:00:00Z', created: '2026-11-05T07:20:00Z' },
    { id: 'relayed', stage: 'ready_for_pickup', occurredAt: '2026-11-05T06:10:00Z', created: '2026-11-05T07:25:00Z', source: 'unknown/17TRACK' },
    { id: 'attempt', stage: 'failed_attempt', occurredAt: '2026-11-05T06:30:00Z', created: '2026-11-05T07:30:00Z' },
  ];
  let stored: readonly string[] = [];
  const kept = () => scans.filter((scan) => stored.includes(scan.id)).sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  vi.mocked(client.recentScans).mockImplementation(async () => new Map([['pkg', kept().map(({ id, stage, occurredAt, created, source }) => ({
    id, stage, occurredAt, storedAt: created, stageSource: 'carrier_map', description: `Fixture ${id}`, location: `Fixture ${id} place`,
    source: source ?? 'ups',
  }))]]));
  vi.spyOn(client, 'latestScanTimes').mockImplementation(async () => new Map([['pkg', '2026-11-05T06:40:00Z']]));
  const dispatched = async (...ids: string[]) => {
    stored = [...new Set([...stored, ...ids])];
    pending.mockResolvedValueOnce(ids.map((id) => {
      const { stage, occurredAt, created } = scans.find((scan) => scan.id === id)!;
      return { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: id, stage, occurred_at: occurredAt, event_created_at: created };
    }));
    send.mockClear();
    await service.dispatch();
    return send.mock.calls.map(([event]) => event.event_id);
  };
  stored = ['forecast'];
  expect(await dispatched('out')).toEqual(['out']);
  // Within the hour the clocks of two sources may differ by: UPS's own late scan is old news, another source's isn't.
  expect(await dispatched('depot')).toEqual([]);
  expect(await dispatched('relayed')).toEqual(['relayed']);
  expect(await dispatched('attempt')).toEqual(['attempt']);
});

it.each(['web', 'native'] as const)('records a notice in transit its carrier\'s map says keeps the stage as handled, for %s', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-11-05T14:05:00Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const send = vi.spyOn(service, 'send').mockResolvedValue();
  if (channel === 'web') vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue(); else vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue();
  const pending = channel === 'web' ? vi.spyOn(client, 'listPendingPushNotifications') : vi.spyOn(client, 'listPendingNativePushNotifications');
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-11-01T08:00:00Z']]));
  // Synthetic Royal Mail rows: a depot scan, a retention stored as a notice in its stage, and a scan no rule reads.
  const scans: { id: string; stage: 'in_transit'; occurredAt: string; stageSource: string; kept?: boolean }[] = [
    { id: 'depot', stage: 'in_transit', occurredAt: '2026-11-05T09:00:00Z', stageSource: 'carrier_map' },
    { id: 'retention', stage: 'in_transit', occurredAt: '2026-11-05T11:00:00Z', stageSource: 'none', kept: true },
    { id: 'unread', stage: 'in_transit', occurredAt: '2026-11-05T12:00:00Z', stageSource: 'none' },
  ];
  let stored: readonly string[] = [];
  const kept = () => scans.filter((scan) => stored.includes(scan.id)).reverse();
  vi.mocked(client.recentScans).mockImplementation(async () => new Map([['pkg', kept().map((scan) => ({
    ...scan, description: `Fixture ${scan.id}`, location: `Fixture ${scan.id} place`, source: 'royal-mail',
  }))]]));
  vi.spyOn(client, 'latestScanTimes').mockImplementation(async () => new Map([['pkg', kept()[0]!.occurredAt]]));
  const dispatched = async (...ids: string[]) => {
    stored = [...new Set([...stored, ...ids])];
    pending.mockResolvedValueOnce(ids.map((id) => {
      const { stage, occurredAt } = scans.find((scan) => scan.id === id)!;
      return { subscription_id: 'sub', device_id: 'device', package_id: 'pkg', event_id: id, stage, occurred_at: occurredAt,
        event_created_at: '2026-11-05T13:00:00Z' };
    }));
    send.mockClear();
    await service.dispatch();
    return send.mock.calls.map(([event]) => event.event_id);
  };
  expect(await dispatched('depot', 'retention')).toEqual(['depot']);
  stored = ['depot'];
  expect(await dispatched('retention')).toEqual([]);
  // A scan no rule reads is news that the parcel moves.
  expect(await dispatched('unread')).toEqual(['unread']);
});

it.each(['web', 'native'] as const)('counts each batch by what became of it, for %s notifications', async (channel) => {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const clock = clocks('2026-10-08T12:00:30Z');
  const apns = new NativePushNotificationService(client, 'team', 'key', privateKey, 'app', clock.apns);
  const service = channel === 'web' ? new WebPushNotificationService(client, '', '', '', clock.web) : apns;
  const batch = (to: string, package_id: string, occurred_at: string) => ({
    subscription_id: to, device_id: to, package_id, event_id: `${to}-${package_id}`, stage: 'in_transit', occurred_at, event_created_at: '2026-10-08T12:00:00Z',
  });
  const pending = [
    batch('sent', 'pkg', '2026-10-08T11:00:00Z'),
    // A backfilled scan, hours older than the parcel's newest.
    batch('sent', 'backfilled', '2026-10-08T03:00:00Z'),
    batch('gone', 'pkg', '2026-10-08T11:00:00Z'),
    batch('down', 'pkg', '2026-10-08T11:00:00Z'),
  ];
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', '2026-10-08T11:00:00Z'], ['backfilled', '2026-10-08T11:00:00Z']]));
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-10-01T08:00:00Z'], ['backfilled', '2026-10-01T08:00:00Z']]));
  vi.spyOn(client, channel === 'web' ? 'listPendingPushNotifications' : 'listPendingNativePushNotifications').mockResolvedValue(pending);
  vi.spyOn(client, channel === 'web' ? 'recordPushDeliveries' : 'recordNativePushDeliveries').mockResolvedValue();
  vi.spyOn(client, channel === 'web' ? 'updatePushSubscription' : 'updateNativePushDevice').mockResolvedValue();
  const gone = channel === 'web' ? Object.assign(new Error('Gone'), { statusCode: 410 }) : new APNsError(410, 'Unregistered');
  const down = channel === 'web' ? Object.assign(new Error('Unavailable'), { statusCode: 503 }) : new APNsError(503, 'ServiceUnavailable');
  vi.spyOn(service, 'send').mockImplementation(async (row: JsonObject) => {
    if (row.subscription_id === 'gone') throw gone;
    if (row.subscription_id === 'down') throw down;
  });
  vi.spyOn(observability, 'logOperationalEvent').mockReturnValue(undefined);
  const counted = vi.spyOn(metrics, 'recordAccountPushSent');
  expect(await service.dispatch()).toEqual({ attempted: 3, sent: 1, failed: 1, expired: 1 });
  const transport = channel === 'web' ? 'webpush' : 'apns';
  expect([...counted.mock.calls].sort()).toEqual([['expired', transport], ['failed', transport], ['sent', transport], ['skipped', transport]]);
});
