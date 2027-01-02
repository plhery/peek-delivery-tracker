import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as metrics from './metrics';
import { InboxPushNotificationService, ParcelLinkAlertService, WebPushNotificationService } from './push';
import { SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';

// A round is told once, whatever scans say that the parcel is out for delivery on it. Synthetic scans only.

beforeEach(() => {
  vi.spyOn(SupabaseServiceClient.prototype, 'relayScans').mockResolvedValue([]);
  vi.spyOn(SupabaseServiceClient.prototype, 'providerCopyScans').mockResolvedValue([]);
  vi.spyOn(SupabaseServiceClient.prototype, 'archivedPackageIds').mockResolvedValue(new Set());
  vi.spyOn(SupabaseServiceClient.prototype, 'stillPending').mockResolvedValue(true);
});
afterEach(() => vi.restoreAllMocks());

/** `at` on 5 November unless it names its day, on Zurich's clock; stored five minutes later, or at `stored`. */
interface Scan { id: string; stage: string; at: string; stored?: string; source?: string; toPoint?: boolean }
const instant = (at: string) => new Date(`2026-11-${at.includes('T') ? at : `05T${at}`}:00+01:00`);
const storedAt = ({ at, stored }: Scan) => stored ? instant(stored) : new Date(instant(at).getTime() + 5 * 60_000);
const leg: Scan = { id: 'leg', stage: 'in_transit', at: '04T18:00' };
const loaded: Scan = { id: 'loaded', stage: 'out_for_delivery', at: '07:10' };
const left: Scan = { id: 'left', stage: 'out_for_delivery', at: '08:50' };

/** What a reader is told on `channel` when the last of `scans`, or the ones named, are pending: the ids of the scans sent. */
async function told(scans: readonly Scan[], { pending = [scans.at(-1)!.id], channel = 'web', row = {}, estimated, joined = '2026-11-01T08:00:00Z' }: {
  pending?: string[]; channel?: 'web' | 'app' | 'link'; row?: JsonObject; estimated?: string; joined?: string;
} = {}): Promise<string[]> {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const now = Math.max(...scans.filter(({ id }) => pending.includes(id)).map((scan) => storedAt(scan).getTime())) + 1_000;
  const newestFirst = [...scans].sort((a, b) => instant(b.at).getTime() - instant(a.at).getTime());
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', joined]]));
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', instant(newestFirst[0]!.at).toISOString()]]));
  vi.spyOn(client, 'estimateTimes').mockResolvedValue(new Map(estimated ? [['pkg', instant(estimated).toISOString()]] : []));
  vi.spyOn(client, 'recentScans').mockResolvedValue(new Map([['pkg', newestFirst.map((scan) => ({
    id: scan.id, stage: scan.stage as 'delivered', occurredAt: instant(scan.at).toISOString(), storedAt: storedAt(scan).toISOString(),
    stageSource: 'carrier_map', description: scan.id, location: '', source: scan.source ?? 'ups',
    ...scan.toPoint ? { toPoint: true } : {},
  }))]]));
  const rows = scans.filter(({ id }) => pending.includes(id)).map((scan) => ({
    subscription_id: 'receiver', device_id: 'receiver', alert_id: 'receiver', link_id: 'k7Qm2xHd9RtW', endpoint: 'https://push.example/one', preset: 'all',
    package_id: 'pkg', event_id: scan.id, stage: scan.stage, package_stage: scan.stage, occurred_at: instant(scan.at).toISOString(),
    event_created_at: storedAt(scan).toISOString(), event_has_time: true, locale: 'en', timezone: 'Europe/Zurich', ...row,
  }));
  const web = new WebPushNotificationService(client, '', '', '', () => now);
  const app = new InboxPushNotificationService(client, () => now / 1_000);
  const send = channel === 'app' ? vi.spyOn(app, 'send').mockResolvedValue() : vi.spyOn(web, 'send').mockResolvedValue();
  vi.spyOn(client, 'listPendingPushNotifications').mockResolvedValue(rows);
  vi.spyOn(client, 'listPendingNativePushNotifications').mockResolvedValue(rows);
  vi.spyOn(client, 'listPendingParcelLinkAlerts').mockResolvedValue(rows);
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'updateNativePushDevice').mockResolvedValue();
  vi.spyOn(client, 'numberHidingParcels').mockResolvedValue(new Map());
  vi.spyOn(client, 'linkRecipientDetails').mockResolvedValue(new Map());
  const handled = [vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue(), vi.spyOn(client, 'recordNativePushDeliveries').mockResolvedValue(),
    vi.spyOn(client, 'recordParcelLinkAlertDeliveries').mockResolvedValue()];
  await { web, app, link: new ParcelLinkAlertService(web) }[channel].dispatch();
  // Told or not, the batch is handled.
  expect(handled.flatMap((spy) => spy.mock.calls)).toEqual([['receiver', rows.map((event) => event.event_id)]]);
  return send.mock.calls.map(([event]) => String(event.event_id));
}

describe('a second scan out for delivery on one round', () => {
  it.each(['web', 'app', 'link'] as const)('is no news (%s)', async (channel) => {
    expect(await told([leg, loaded], { channel })).toEqual(['loaded']);
    expect(await told([leg, loaded, left], { channel })).toEqual([]);
  });

  it('counts as skipped', async () => {
    const counted = vi.spyOn(metrics, 'recordAccountPushSent');
    await told([leg, loaded, left]);
    expect(counted.mock.calls).toEqual([['skipped', 'webpush']]);
  });

  it('counts apart from what else is not told, by reader and app', async () => {
    const counted = vi.spyOn(metrics, 'recordRoundAlertSilenced');
    await told([leg, loaded, left]);
    await told([leg, loaded, left], { channel: 'app' });
    await told([leg, loaded, left], { channel: 'link' });
    expect(counted.mock.calls).toEqual([['account', 'web'], ['account', 'android'], ['link', 'web']]);
    counted.mockClear();
    // Told, put away by its account, stored with the parcel's history, and known to an account on the same browser.
    await told([leg, loaded]);
    vi.mocked(SupabaseServiceClient.prototype.archivedPackageIds).mockResolvedValue(new Set(['pkg']));
    await told([leg, loaded, left]);
    await told([leg, loaded, left], { channel: 'link', row: { owner: true } });
    vi.mocked(SupabaseServiceClient.prototype.archivedPackageIds).mockResolvedValue(new Set());
    await told([leg, loaded, { ...left, stored: '09:00' }], { joined: instant('08:57').toISOString() });
    await told([leg, loaded, left], { channel: 'link', row: { account_endpoint: true } });
    expect(counted).not.toHaveBeenCalled();
  });

  it('is told once when one check brings both, or while the first one still waits', async () => {
    expect(await told([leg, { ...loaded, stored: '08:55' }, left], { pending: ['loaded', 'left'] })).toEqual(['left']);
    expect(await told([leg, loaded, left], { pending: ['loaded', 'left'] })).toEqual(['left']);
  });

  it('is no news either when a second carrier dates it before the first', async () => {
    expect(await told([leg, left, { id: 'copy', stage: 'out_for_delivery', at: '08:30', stored: '09:10', source: 'royal-mail' }])).toEqual([]);
  });

  it.each(['in_transit', 'failed_attempt', 'exception', 'ready_for_pickup'])('is news after a scan in another stage (%s)', async (stage) => {
    expect(await told([leg, loaded, { id: 'between', stage, at: '08:00' }, left])).toEqual(['left']);
  });

  it('is news on another day, a van loaded in the evening leaving the next morning', async () => {
    expect(await told([leg, { ...loaded, at: '04T08:00' }, left])).toEqual(['left']);
    expect(await told([leg, { ...loaded, at: '04T19:20' }, left])).toEqual([]);
    expect(await told([leg, loaded, { ...left, at: '19:20' }])).toEqual(['left']);
  });

  it('reads the round on the clock the reader chose, else on the scan\'s own', async () => {
    // 07:10 and 08:50 in Zurich are 18:10 and 19:50 in Fiji, where the second is the next day's round.
    expect(await told([leg, loaded, left], { row: { timezone: 'Pacific/Fiji' } })).toEqual(['left']);
    expect(await told([leg, loaded, left], { row: { timezone_chosen: false, event_time: '2026-11-05T19:50:00+12:00' } })).toEqual(['left']);
  });

  it('counts the days of a round where the van is, not where its reader is', async () => {
    // 10:30 on the 4th and 7:10 on the 5th in Los Angeles, each a morning's round there.
    const [first, second] = [{ ...loaded, at: '04T19:30' }, { ...left, at: '16:10' }];
    expect(await told([leg, first, second], { row: { event_time: '2026-11-05T07:10:00-08:00' } })).toEqual(['left']);
    const again: Scan = { ...left, id: 'again', at: '19:20' };
    expect(await told([leg, first, second, again], { row: { event_time: '2026-11-05T10:20:00-08:00' } })).toEqual([]);
  });

  it('is news once it says that the round goes to a pickup point, but not to the recipient of a wrapped gift', async () => {
    const shop: Scan = { ...left, toPoint: true };
    expect(await told([leg, loaded, shop])).toEqual(['left']);
    expect(await told([leg, { ...loaded, toPoint: true }, shop])).toEqual([]);
    // A plain scan after it is on the same round to the point.
    expect(await told([leg, { ...loaded, toPoint: true }, left])).toEqual([]);
    expect(await told([leg, loaded, shop], { channel: 'link', row: { gift: true } })).toEqual([]);
  });

  it('is news to someone who added the parcel after the first one', async () => {
    expect(await told([leg, { ...loaded, stored: '07:30' }, left], { joined: instant('07:29').toISOString() })).toEqual(['left']);
  });
});

describe('hours the first alert did not have', () => {
  const hours = { expected_delivery: '2026-11-05 10:00-12:00' };

  it.each(['web', 'app', 'link'] as const)('make a second scan news (%s)', async (channel) => {
    expect(await told([leg, loaded, left], { channel, row: hours, estimated: '08:55' })).toEqual(['left']);
    // They may come between the two scans.
    expect(await told([leg, loaded, left], { channel, row: hours, estimated: '08:00' })).toEqual(['left']);
  });

  it('do not once they were told, nor does a day without hours or hours that are over', async () => {
    expect(await told([leg, loaded, left], { row: hours, estimated: '07:15' })).toEqual([]);
    expect(await told([leg, loaded, left], { row: hours })).toEqual([]);
    expect(await told([leg, loaded, left], { row: { expected_delivery: '2026-11-05' }, estimated: '08:55' })).toEqual([]);
    expect(await told([leg, loaded, left], { row: { expected_delivery: '2026-11-05 06:00-08:00' }, estimated: '08:55' })).toEqual([]);
  });

  it('are compared with the last scan told of the round', async () => {
    const again: Scan = { ...left, id: 'again', at: '09:30' };
    expect(await told([leg, loaded, left, again], { row: hours, estimated: '08:55' })).toEqual([]);
    expect(await told([leg, loaded, left, again], { row: hours, estimated: '09:00' })).toEqual(['again']);
  });
});
