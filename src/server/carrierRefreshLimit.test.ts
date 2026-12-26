import { createHash } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { NoHistoryError, type CarrierResult } from 'universal-parcel-scraper';
import type { SupabaseServiceClient } from './supabase';
import { isRefreshDue, isTrackingSyncDue, refreshDueAt, refreshHold, TrackingSyncService, trackingSyncDueAt } from './trackingSync';
import type { JsonObject } from './types';
import { onScreenBut, withListedParcels } from '../test/listedParcels';

// A carrier's catalog limit (tracking.refresh.minMinutes) counts from the parcel's last check, whether or not
// it also sets a wait after a failure: a check late in one clock hour is not followed by another as the next starts.

function client(packages: JsonObject[], lookups: JsonObject[] = []) {
  return withListedParcels({
    listActivePackages: vi.fn().mockResolvedValue(packages),
    getPackage: vi.fn(async (id: string) => [...packages, ...lookups].find((parcel) => parcel.id === id) ?? null),
    syncJobQueuedAhead: vi.fn().mockResolvedValue(null),
    listFollowedOneOffPackages: vi.fn().mockResolvedValue(lookups),
    waitingReleaseChecks: vi.fn().mockResolvedValue([]), finishReleaseChecks: vi.fn().mockResolvedValue(undefined),
    listUnfiledOneOffPackages: vi.fn().mockResolvedValue([]),
    listWaitingPackages: vi.fn().mockResolvedValue(onScreenBut()),
    sharedAlertPackageIds: vi.fn().mockResolvedValue(new Set()),
    autoLinkPackages: vi.fn().mockResolvedValue(0),
    reopenScanAnnouncements: vi.fn(async (_id: string, ids: string[]) => ids.length),
    updatePackage: vi.fn().mockResolvedValue(undefined),
    insertEvents: vi.fn().mockResolvedValue(undefined),
    deleteEventsByDescriptions: vi.fn().mockResolvedValue(undefined),
    startSyncAttempt: vi.fn().mockResolvedValue(undefined),
    completeSyncAttempt: vi.fn().mockResolvedValue(true),
    recordTrackingHealth: vi.fn().mockResolvedValue([]),
    trackingProviderIncidentOpen: vi.fn().mockResolvedValue(false),
    ackTrackingHealth: vi.fn().mockResolvedValue(undefined),
    previousThinAnswer: vi.fn().mockResolvedValue(null),
    recordTrackingStatusObservations: vi.fn().mockResolvedValue(undefined),
    closeTrackingStatusObservations: vi.fn().mockResolvedValue(1),
    applyTrackingSync: vi.fn().mockResolvedValue(true),
  });
}

// Checked late in the 10:00 hour (a backlog), then a run at 11:00:30, 10.5 minutes later.
async function checks(carrier: string, lastSynced = '2026-09-09T10:50:00Z', now = '2026-09-09T11:00:30Z', stage = 'in_transit') {
  const parcel: JsonObject = { id: 'hourly', user_id: 'owner', carrier, tracking_number: 'TEST00000001', current_stage: stage,
    created_at: '2026-09-08T08:00:00Z', last_synced_at: lastSynced, sync_status: 'ok', archived_at: null,
    carrier_data: { last_update: '2026-09-09T09:00:00Z', routing: { version: 1, configured_carrier: carrier, last_event_at: '2026-09-09T09:00:00Z' } } };
  const adapter = { fetch: vi.fn(async (): Promise<CarrierResult> => ({ status: 'in_transit', current_stage: 'in_transit', last_update: '2026-09-09T09:00:00Z' })) };
  const summary = await new TrackingSyncService(client([parcel]) as unknown as SupabaseServiceClient, adapter, null, () => new Date(now)).sync();
  return summary.checked;
}

describe('a carrier asking for at most one check an hour', () => {
  it('Poste Italiane (a limit with a wait after failures) waits a full hour after a late check', async () => {
    expect(await checks('poste-italiane')).toBe(0);
    expect(await checks('poste-italiane', '2026-09-09T10:50:00Z', '2026-09-09T11:50:00Z')).toBe(1);
  });

  it('China Post is not checked twice inside one clock hour', async () => {
    expect(await checks('china-post', '2026-09-09T10:05:00Z', '2026-09-09T10:55:00Z')).toBe(0);
  });

  it('China Post (an hourly limit alone) waits a full hour after a late check', async () => {
    expect(await checks('china-post')).toBe(0);
    expect(await checks('china-post', '2026-09-09T10:50:00Z', '2026-09-09T11:50:00Z')).toBe(1);
  });

  it('Royal Mail (an hourly limit alone) likewise', async () => {
    expect(await checks('royal-mail')).toBe(0);
  });
});

// Purolator's catalog entry is Temu's: 3 hours between two checks, an hour after one the carrier failed.
describe('a carrier with a longer interval than its wait after a failure', () => {
  const parcel = (extra: JsonObject = {}, routing: JsonObject = {}): JsonObject => ({ id: 'spaced', user_id: 'owner', carrier: 'temu-order',
    tracking_number: 'PO-211-01234567890123456', current_stage: 'in_transit', created_at: '2026-09-08T08:00:00Z', last_synced_at: '2026-09-09T10:00:15Z',
    sync_status: 'ok', archived_at: null, ...extra, carrier_data: { last_update: '2026-09-09T09:00:00Z',
      routing: { version: 1, configured_carrier: 'temu-order', last_event_at: '2026-09-09T09:00:00Z', ...routing } } });
  const refused = { failures: { 'temu-order': { kind: 'verification', count: 1, retry_at: '2026-09-09T11:00:15Z' } }, next_check_at: '2026-09-09T11:00:15Z' };
  it.each([
    { name: 'answered', checked: parcel(), before: '2026-09-09T12:55:00Z', due: '2026-09-09T13:00:15Z' },
    { name: 'answered, out for delivery', checked: parcel({ current_stage: 'out_for_delivery' }), before: '2026-09-09T12:55:00Z', due: '2026-09-09T13:00:15Z' },
    { name: 'refused, showing it', checked: parcel({ sync_status: 'error' }, refused), before: '2026-09-09T10:55:00Z', due: '2026-09-09T11:00:15Z' },
    { name: 'refused, still waiting', checked: parcel({ sync_status: 'waiting' }, refused), before: '2026-09-09T10:55:00Z', due: '2026-09-09T11:00:15Z' },
    { name: 'a number it does not know', checked: parcel({ sync_status: 'waiting' }, { failures: { 'temu-order': { kind: 'not_found', count: 1,
      retry_at: '2026-09-09T11:00:15Z' } } }), before: '2026-09-09T12:55:00Z', due: '2026-09-09T13:00:15Z' },
  ])('$name', ({ checked, before, due }) => {
    expect(trackingSyncDueAt(checked, new Date(before))).toBeGreaterThan(Date.parse(before));
    expect(trackingSyncDueAt(checked, new Date(due))).toBeLessThanOrEqual(Date.parse(due));
  });
});

describe('a carrier with a shorter interval out for delivery', () => {
  it('Poste Italiane checks a parcel out for delivery today every 10 minutes, any other every 30', async () => {
    expect(await checks('poste-italiane', '2026-09-09T10:50:00Z', '2026-09-09T11:00:30Z', 'out_for_delivery')).toBe(1);
    expect(await checks('poste-italiane', '2026-09-09T10:56:00Z', '2026-09-09T11:00:30Z', 'out_for_delivery')).toBe(0);
    expect(await checks('poste-italiane', '2026-09-09T10:50:00Z', '2026-09-09T11:00:30Z')).toBe(0);
    // A round from an earlier day is over: the 30 minutes hold.
    expect(await checks('poste-italiane', '2026-09-10T10:50:00Z', '2026-09-10T11:00:30Z', 'out_for_delivery')).toBe(0);
  });

  it('lets a refresh by hand through once its 10 minutes have passed', () => {
    const parcel = (stage: string): JsonObject => ({ carrier: 'poste-italiane', current_stage: stage, sync_status: 'ok',
      last_synced_at: '2026-09-09T10:50:00Z', carrier_data: { last_update: '2026-09-09T09:00:00Z' } });
    const now = new Date('2026-09-09T11:00:30Z');
    expect(trackingSyncDueAt(parcel('out_for_delivery'), now)).toBeLessThanOrEqual(now.getTime());
    expect(trackingSyncDueAt(parcel('in_transit'), now)).toBeGreaterThan(now.getTime());
  });
});

// The limit holds on the hourly cadences too: a parcel a provider alone answers for, and a lookup nobody has answered
// for yet. The last check landed 12 minutes before the parcel's next hour opens (its own minute, parcelWindowStart),
// and the run comes 30 s into it.
describe('a carrier asking for at most one check an hour, on the hourly cadences', () => {
  const number = 'LZ123456785CN';
  const opens = Date.parse('2026-09-09T11:00:00Z') + (createHash('sha256').update(number).digest().readUInt32BE(0) % 60) * 60_000;
  const at = (ms: number) => new Date(ms).toISOString();
  const routing = (carrier: string, extra: JsonObject): JsonObject => ({ version: 1, configured_carrier: carrier,
    consecutive_failures: 0, probe_cursor: 0, discovery_cursor: 0, failures: {}, ...extra });
  async function asked(packages: JsonObject[], lookups: JsonObject[] = []) {
    const fetch = vi.fn(async (carrier: string): Promise<CarrierResult> => { throw new NoHistoryError(carrier); });
    const fetchUniversal = vi.fn(async (): Promise<CarrierResult> => { throw new NoHistoryError('provider'); });
    const fake = client(packages, lookups);
    fake.listWaitingPackages.mockResolvedValue(new Map([...packages, ...lookups].map((parcel) => [String(parcel.id), 'on_screen'])));
    await new TrackingSyncService(fake as unknown as SupabaseServiceClient, { fetch, fetchUniversal }, null,
      () => new Date(opens + 30_000)).sync();
    return fetch.mock.calls.map(([carrier]) => carrier);
  }

  it('China Post, for a parcel 17TRACK alone answers for', async () => {
    expect(await asked([{ id: 'served', user_id: 'owner', carrier: 'china-post', tracking_number: number, current_stage: 'in_transit',
      created_at: '2026-09-01T08:00:00Z', last_synced_at: at(opens - 12 * 60_000), sync_status: 'ok', archived_at: null,
      carrier_data: { last_update: '2026-09-09T08:00:00Z', tracking_provider: '17TRACK', routing: routing('china-post', {
        last_success_at: at(opens - 12 * 60_000), last_event_at: '2026-09-09T08:00:00Z', preferred_provider: '17TRACK',
        direct_retry_at: at(opens - 60_000), failures: { 'china-post': { kind: 'transport', count: 1, retry_at: at(opens - 60_000) } } }) } }]))
      .toEqual([]);
  });

  it.each(['china-post', 'royal-mail'])('%s, for a lookup nobody has answered for yet', async (carrier) => {
    expect(await asked([], [{ id: 'lookup', user_id: null, one_off: true, carrier, tracking_number: number, current_stage: 'pending',
      created_at: at(opens - 30 * 60_000), last_synced_at: at(opens - 12 * 60_000), sync_status: 'waiting', archived_at: null,
      carrier_data: { routing: routing(carrier, { failures: { [carrier]: { kind: 'no_history', count: 1, retry_at: at(opens - 60_000) } } }) } }]))
      .toEqual([]);
  });
});

// A refresh by hand asks the carrier once the parcel's last check is 2 minutes old, whatever the carrier's limit: a
// USPS parcel refreshed 12 minutes after its last check, as USPS texted its owner a new scan, asked nothing until the
// carrier's 30 minutes were up. Its limit spaces out the checks nobody asked for.
describe('a refresh by hand within a carrier\'s own limit', () => {
  it.each([['royal-mail', 60], ['china-post', 60], ['spring-gds', 30], ['usps', 30]])('asks %s again within its %i minutes, 2 minutes after the last check', async (carrier) => {
    const last = Date.parse('2026-09-09T10:00:00Z');
    const parcel: JsonObject = { id: 'refreshed', user_id: 'owner', carrier, tracking_number: 'LZ123456785CN', current_stage: 'in_transit',
      created_at: '2026-09-08T08:00:00Z', last_synced_at: new Date(last).toISOString(), sync_status: 'ok', archived_at: null,
      carrier_data: { last_update: '2026-09-09T09:00:00Z', routing: { version: 1, configured_carrier: carrier, last_event_at: '2026-09-09T09:00:00Z' } } };
    const refresh = async (after: number, trigger: 'refresh' | 'opened' = 'refresh', checked: JsonObject = parcel) => {
      const fetch = vi.fn(async (): Promise<CarrierResult> => ({ status: 'in_transit', current_stage: 'in_transit', last_update: '2026-09-09T09:00:00Z' }));
      const summary = await new TrackingSyncService(client([checked]) as unknown as SupabaseServiceClient, { fetch }, null,
        () => new Date(last + after * 60_000)).syncPackage(checked, { trigger });
      return { checked: summary.checked, asked: fetch.mock.calls.length };
    };
    expect(await refresh(1.9)).toEqual({ checked: 0, asked: 0 });
    expect(await refresh(2)).toEqual({ checked: 1, asked: 1 });
    expect(await refresh(12)).toEqual({ checked: 1, asked: 1 });
    // After a failed check, which waits longer still on the schedule.
    expect(await refresh(2, 'refresh', { ...parcel, sync_status: 'error' })).toEqual({ checked: 1, asked: 1 });
    // A check nobody asked for keeps the carrier's limit.
    expect(await refresh(12, 'opened')).toEqual({ checked: 0, asked: 0 });
  });

  it('keeps 2 minutes between checks of a carrier that sets no limit, and asks a parcel never checked at once', async () => {
    const at = (minutes: number) => new Date(Date.parse('2026-09-09T10:00:00Z') + minutes * 60_000);
    const parcel: JsonObject = { carrier: 'fedex', last_synced_at: at(0).toISOString(), sync_status: 'ok' };
    expect(isTrackingSyncDue(parcel, at(1))).toBe(true);
    expect(isRefreshDue(parcel, at(1))).toBe(false);
    expect(refreshDueAt(parcel)).toBe(at(2).getTime());
    expect(isRefreshDue({ ...parcel, last_synced_at: null }, at(0))).toBe(true);
  });

  // An agent that refreshed one parcel every 3 minutes, day and night, asked its carrier as often.
  it('spaces a parcel\'s refreshes an hour apart once they checked it 30 times in the last day', () => {
    const at = (minutes: number) => new Date(Date.parse('2026-09-09T10:00:00Z') + minutes * 60_000);
    const parcel: JsonObject = { carrier: 'fedex', last_synced_at: at(0).toISOString(), sync_status: 'ok' };
    const everyThree = (count: number, from = 0) => Array.from({ length: count }, (_, index) => at(from - index * 3).getTime());
    expect(refreshHold(parcel, at(1), everyThree(29))).toEqual({ until: at(2).getTime(), reason: 'recent' });
    expect(refreshHold(parcel, at(2), everyThree(29))).toBeNull();
    expect(refreshHold(parcel, at(2), everyThree(30))).toEqual({ until: at(60).getTime(), reason: 'daily' });
    expect(refreshDueAt(parcel, at(2), everyThree(30))).toBe(at(60).getTime());
    expect(isRefreshDue(parcel, at(60), everyThree(30))).toBe(true);
    // Those older than a day no longer count.
    expect(refreshHold(parcel, at(2), everyThree(30, -24 * 60 - 1))).toBeNull();
    expect(refreshHold({ ...parcel, last_synced_at: null }, at(2), everyThree(30))).toBeNull();
  });
});

// Every parcel of such a carrier came due at once as each of its intervals opened, so a run asked it for all of them
// back to back and it answered the later ones with 429s.
describe('a carrier that spaces its lookups out', () => {
  it('has each number\'s interval open at a minute of its own, so its parcels come apart', async () => {
    // Two numbers whose half hours open at :01/:31 and :28/:58, both last checked as the 09:30 half hour opened.
    const parcels: JsonObject[] = ['TEST0002', 'TEST0003'].map((number, i) => ({ id: `p${i}`, user_id: `owner${i}`, carrier: 'aliexpress',
      tracking_number: number, current_stage: 'in_transit', created_at: '2026-09-08T08:00:00Z', last_synced_at: '2026-09-09T09:30:20Z',
      sync_status: 'ok', archived_at: null, carrier_data: { last_update: '2026-09-09T09:00:00Z',
        routing: { version: 1, configured_carrier: 'aliexpress', last_event_at: '2026-09-09T09:00:00Z' } } }));
    const asked: Record<string, string[]> = {};
    // A run every 2 minutes, from 10:00:30 to 11:00:30.
    for (let minute = 0; minute <= 60; minute += 2) {
      const now = new Date(Date.parse('2026-09-09T10:00:30Z') + minute * 60_000);
      const adapter = { fetch: vi.fn(async (): Promise<CarrierResult> => ({ status: 'in_transit', current_stage: 'in_transit', last_update: '2026-09-09T09:00:00Z' })) };
      await new TrackingSyncService(client(parcels) as unknown as SupabaseServiceClient, adapter, null, () => now).sync();
      for (const [, number] of adapter.fetch.mock.calls as unknown as Array<[string, string]>) {
        (asked[number] ??= []).push(now.toISOString().slice(11, 19));
        parcels.find((parcel) => parcel.tracking_number === number)!.last_synced_at = now.toISOString();
      }
    }
    // Both catch up in the first run. TEST0003 then keeps to its own minute. TEST0002's half hour opens just after
    // that check, so it waits out the carrier's interval (less a run's spread) until its own minute comes round.
    // Before, both were asked at 10:00:30, 10:30:30 and 11:00:30.
    expect(asked).toEqual({ TEST0002: ['10:00:30', '10:26:30', '10:52:30'], TEST0003: ['10:00:30', '10:28:30', '10:58:30'] });
  });
});
