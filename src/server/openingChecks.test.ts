import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CarrierResult } from 'universal-parcel-scraper';
import type { SupabaseServiceClient } from './supabase';
import { askedFor, scheduledCheck } from './trackingAudit';
import { accountOnScreen, isAccountOpenedSyncDue, openingChecks, TrackingSyncService } from './trackingSync';
import type { JsonObject } from './types';
import { withListedParcels } from '../test/listedParcels';

// Synthetic parcels only. An account whose apps open after a while away gets the checks the schedule then owes its
// parcels out for delivery or expected today brought forward, and the run counts each as its own next check.

afterEach(() => { vi.restoreAllMocks(); });

const parcel = (id: string, values: JsonObject = {}): JsonObject => ({
  id, user_id: 'account', one_off: false, carrier: 'la-poste', tracking_number: `TEST000${id.length}`,
  created_at: '2026-09-03T09:00:00Z', last_synced_at: '2026-09-04T09:00:00Z', sync_status: 'ok', archived_at: null,
  current_stage: 'in_transit', expected_delivery: null, carrier_data: { last_update: '2026-09-04T08:00:00Z' }, ...values,
});
const delivering = (id: string, values: JsonObject = {}) => parcel(id, { current_stage: 'out_for_delivery', ...values });
const expected = (id: string, values: JsonObject = {}) => parcel(id, { expected_delivery: '2026-09-04', ...values });

describe('the parcels an opening brings a check forward for', () => {
  const now = new Date('2026-09-04T10:05:00Z');

  it('takes those out for delivery today, then those expected today, the longest unchecked first', () => {
    const chosen = openingChecks([
      parcel('moving'),
      expected('expected-old', { last_synced_at: '2026-09-04T08:00:00Z' }),
      delivering('delivering', { last_synced_at: '2026-09-04T09:30:00Z' }),
      expected('expected-new', { last_synced_at: '2026-09-04T09:40:00Z' }),
      delivering('yesterday', { carrier_data: { last_update: '2026-09-03T08:00:00Z' } }),
    ], now);
    expect(chosen.map((row) => row.id)).toEqual(['delivering', 'expected-old', 'expected-new']);
  });

  it('leaves those the schedule would not check now that they are on screen, and those archived', () => {
    // Checked in the current 10 minutes: the next run would not check it either.
    expect(isAccountOpenedSyncDue(expected('fresh', { last_synced_at: '2026-09-04T10:01:00Z' }), now)).toBe(false);
    expect(isAccountOpenedSyncDue(expected('stale'), now)).toBe(true);
    expect(isAccountOpenedSyncDue(expected('archived', { archived_at: '2026-09-04T09:00:00Z' }), now)).toBe(false);
    expect(openingChecks([expected('fresh', { last_synced_at: '2026-09-04T10:01:00Z' })], now)).toEqual([]);
  });

  it('takes five at most', () => {
    expect(openingChecks(Array.from({ length: 7 }, (_, index) => expected(`p${index}`)), now)).toHaveLength(5);
  });

  it('counts the apps on screen for 15 minutes after they read the parcels', () => {
    expect(accountOnScreen(null, now)).toBe(false);
    expect(accountOnScreen(new Date('2026-09-04T09:51:00Z'), now)).toBe(true);
    expect(accountOnScreen(new Date('2026-09-04T09:50:00Z'), now)).toBe(false);
  });
});

describe('a check an opening brought forward', () => {
  it('asks as the schedule does, though its trigger is the opening', () => {
    expect(askedFor({ trigger: 'opened' })).toBe(true);
    expect(askedFor({ trigger: 'opened', onSchedule: true })).toBe(false);
    expect(scheduledCheck({ trigger: 'opened', onSchedule: true })).toBe(true);
    expect(scheduledCheck({ trigger: 'opened' })).toBe(false);
  });

  function fake(rows: JsonObject[]) {
    return withListedParcels({
      listActivePackages: vi.fn(async () => rows),
      getPackage: vi.fn(async (id: string) => rows.find((row) => row.id === id) ?? null),
      syncJobQueuedAhead: vi.fn().mockResolvedValue(null),
      listFollowedOneOffPackages: vi.fn().mockResolvedValue([]),
      waitingReleaseChecks: vi.fn().mockResolvedValue([]), finishReleaseChecks: vi.fn().mockResolvedValue(undefined),
      listUnfiledOneOffPackages: vi.fn().mockResolvedValue([]),
      listUnwatchedPackageIds: vi.fn().mockResolvedValue([]),
      listWaitingPackages: vi.fn(async () => new Map(rows.map((row) => [String(row.id), 'on_screen']))),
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
      applyTrackingSync: vi.fn(async (row: JsonObject, values: JsonObject) => {
        // The stored parcel takes what the check wrote, as the next run reads it.
        Object.assign(rows.find((stored) => stored.id === row.id)!, values);
        return true;
      }),
    });
  }

  /** One account's parcel expected today, checked at 09:40; an opening at 10:09:30, and the runs at 10:10 and 10:20. */
  async function openedThenRuns(open: boolean) {
    const rows = [expected('due', { last_synced_at: '2026-09-04T09:40:00Z' })];
    const db = fake(rows);
    let now = new Date('2026-09-04T10:09:30Z');
    const adapter = { fetch: vi.fn(async () => ({ status: 'in_transit', current_stage: 'in_transit', last_update: '2026-09-04T08:00:00Z' }) as CarrierResult) };
    const sync = new TrackingSyncService(db as unknown as SupabaseServiceClient, adapter, null, () => now, null, { readerLane: true });
    if (open) await expect(sync.syncPackage(rows[0], { trigger: 'opened' })).resolves.toMatchObject({ checked: 1 });
    else await sync.syncPackage(rows[0], { trigger: 'scheduled' });
    expect(adapter.fetch).toHaveBeenCalledOnce();
    expect(rows[0].last_synced_at).toBe('2026-09-04T10:09:30.000Z');
    now = new Date('2026-09-04T10:10:05Z');
    await sync.sync();
    const atTen = adapter.fetch.mock.calls.length;
    now = new Date('2026-09-04T10:20:05Z');
    await sync.sync();
    return { atTen, atTwenty: adapter.fetch.mock.calls.length };
  }

  it('stands in for the next run\'s check, and for no later one', async () => {
    expect(await openedThenRuns(true)).toEqual({ atTen: 1, atTwenty: 2 });
  });

  it('where a check made in the same minute by anything else leaves the run its own in the next window', async () => {
    expect(await openedThenRuns(false)).toEqual({ atTen: 2, atTwenty: 3 });
  });

  it('is dropped when the schedule would not check the parcel now', async () => {
    const rows = [expected('fresh', { last_synced_at: '2026-09-04T10:01:00Z' })];
    const adapter = { fetch: vi.fn() };
    const sync = new TrackingSyncService(fake(rows) as unknown as SupabaseServiceClient, adapter, null,
      () => new Date('2026-09-04T10:05:00Z'), null, { readerLane: true });
    await expect(sync.syncPackage(rows[0], { trigger: 'opened' })).resolves.toMatchObject({ checked: 0 });
    expect(adapter.fetch).not.toHaveBeenCalled();
  });
});
