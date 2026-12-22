// USPS refuses every route in spells (TRAWL's sessions and the browser alike): scheduled checks rest it for a moment
// after five lookups in a row end without its answer, and wait for the rest's end without asking the universal providers.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChallengeError, IndeterminateError, NoHistoryError, NotFoundError, RateLimitedError, TransportError, type CarrierResult } from 'universal-parcel-scraper';
import { CarrierRests, carrierRests, RATE_REST_MAX_MS, RATE_REST_MS, REST_AFTER, REST_MS } from './carrierRests';
import * as metrics from './metrics';
import * as monitoring from './observability';
import { RoutingDeferred, TrackingRouter } from './trackingRouting';
import { TrackingSyncService } from './trackingSync';
import type { SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';

vi.mock(import('universal-parcel-scraper'), async importOriginal => ({ ...await importOriginal() }));
beforeEach(() => {
  vi.spyOn(monitoring, 'reportRoutingEvent').mockImplementation(() => undefined);
  vi.spyOn(monitoring, 'logOperationalEvent').mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

const start = Date.parse('2026-09-10T12:00:00Z');
const challenge = () => new ChallengeError('USPS', 'Tracking challenged');
const selfPaced = () => new RateLimitedError('USPS', 60_000, 'TRAWL rests its sessions', { reason: 'self_paced' });
const refuse = (rests: CarrierRests, times: number, at = start, error: () => Error = challenge) => {
  for (let index = 0; index < times; index++) rests.noteLookup('usps', error(), at);
};

describe('a carrier\'s rest', () => {
  it('starts after five lookups in a row without an answer and ends three minutes later', () => {
    const rests = new CarrierRests();
    refuse(rests, REST_AFTER - 1);
    expect(rests.rests('usps', start)).toBe(false);
    rests.noteLookup('usps', selfPaced(), start);
    expect(rests.rests('usps', start)).toBe(true);
    expect(rests.rests('usps', start + REST_MS - 1)).toBe(true);
    expect(rests.rests('usps', start + REST_MS)).toBe(false);
    expect(REST_AFTER).toBe(5);
    expect(REST_MS).toBe(3 * 60_000);
  });

  it('rests again when the first lookup after the rest is refused, and an answer ends the streak', () => {
    const rests = new CarrierRests();
    refuse(rests, REST_AFTER);
    const later = start + REST_MS;
    rests.noteLookup('usps', new IndeterminateError('USPS', 'Maintenance page', { reason: 'maintenance_page' }), later);
    expect(rests.rests('usps', later + REST_MS - 1)).toBe(true);
    // A reader's check answered during the rest: it ends at once, and four refusals start none.
    rests.noteLookup('usps', undefined, later + 60_000);
    expect(rests.rests('usps', later + 60_000)).toBe(false);
    refuse(rests, REST_AFTER - 1, later + 2 * 60_000);
    expect(rests.rests('usps', later + 2 * 60_000)).toBe(false);
  });

  it('takes "not found" and "no history" for answers', () => {
    for (const answer of [new NotFoundError('USPS'), new NoHistoryError('USPS', 'No history')]) {
      const rests = new CarrierRests();
      refuse(rests, REST_AFTER - 1);
      rests.noteLookup('usps', answer, start);
      refuse(rests, REST_AFTER - 1);
      expect(rests.rests('usps', start)).toBe(false);
    }
  });

  it('neither counts nor ends the streak on a transport error', () => {
    const rests = new CarrierRests();
    refuse(rests, REST_AFTER - 1);
    rests.noteLookup('usps', new TransportError('USPS', 'socket hang up'), start);
    expect(rests.rests('usps', start)).toBe(false);
    refuse(rests, 1);
    expect(rests.rests('usps', start)).toBe(true);
  });

  it('never rests another carrier', () => {
    const rests = new CarrierRests();
    for (let index = 0; index < 20; index++) rests.noteLookup('ups', challenge(), start);
    expect(rests.rests('ups', start)).toBe(false);
  });
});

// Royal Mail's API turns away a share of every caller's reads in its busy hours and names no wait: its 429 is the
// carrier's state, and only one that names a wait holds back its other parcels.
describe('a carrier\'s rest after its own rate limit', () => {
  const limited = (retryAfterMs?: number) => new RateLimitedError('Royal Mail', retryAfterMs);

  it('leaves Royal Mail\'s other parcels on their schedule after a 429 that names no wait', () => {
    const rests = new CarrierRests();
    for (let index = 0; index < 10; index++) rests.noteLookup('royal-mail', limited(), start + index * 1_000);
    expect(rests.until('royal-mail', start + 10_000)).toBe(0);
    expect(monitoring.logOperationalEvent).not.toHaveBeenCalled();
    // Nor does it end or lengthen the rest of one that did.
    rests.noteLookup('royal-mail', limited(5 * 60_000), start);
    rests.noteLookup('royal-mail', limited(), start + 4 * 60_000);
    expect(rests.until('royal-mail', start + 4 * 60_000)).toBe(start + 5 * 60_000);
  });

  it('rests Royal Mail for the wait its 429 names, two minutes at least and a quarter of an hour at most', () => {
    expect(RATE_REST_MS).toBe(2 * 60_000);
    expect(RATE_REST_MAX_MS).toBe(15 * 60_000);
    for (const [retryAfter, rest] of [[30_000, RATE_REST_MS], [5 * 60_000, 5 * 60_000],
      [60 * 60_000, RATE_REST_MAX_MS]] as const) {
      const rests = new CarrierRests();
      rests.noteLookup('royal-mail', limited(retryAfter), start);
      expect(rests.until('royal-mail', start)).toBe(start + rest);
      expect(rests.rests('royal-mail', start + rest)).toBe(false);
    }
    expect(monitoring.logOperationalEvent).toHaveBeenCalledWith('carrier_rest_started',
      { carrier: 'royal-mail', reason: 'rate_limited', rest_ms: RATE_REST_MS });
  });

  it('keeps the later end when 429s overlap, and an answer meanwhile does not end it', () => {
    const rests = new CarrierRests();
    rests.noteLookup('royal-mail', limited(10 * 60_000), start);
    rests.noteLookup('royal-mail', limited(60_000), start + 60_000);
    rests.noteLookup('royal-mail', undefined, start + 2 * 60_000);
    expect(rests.until('royal-mail', start + 2 * 60_000)).toBe(start + 10 * 60_000);
    expect(monitoring.logOperationalEvent).toHaveBeenCalledOnce();
  });

  it('rests it for no other failure, nor for our own pacing, and rests no carrier whose 429 limits the number asked', () => {
    const rests = new CarrierRests();
    for (const error of [challenge(), new TransportError('Royal Mail', 'socket hang up'),
      new RateLimitedError('Royal Mail', 60_000, 'Paced', { reason: 'self_paced' })]) {
      rests.noteLookup('royal-mail', error, start);
    }
    expect(rests.rests('royal-mail', start)).toBe(false);
    rests.noteLookup('dpd-uk', new RateLimitedError('DPD UK', 60_000), start);
    expect(rests.rests('dpd-uk', start)).toBe(false);
  });
});

const usps = (routing: JsonObject = {}): JsonObject => ({
  id: 'usps-parcel', carrier: 'usps', tracking_number: '9400100000000000000000', current_stage: 'in_transit',
  sync_status: 'ok', last_synced_at: '2026-09-10T10:00:00.000Z', user_id: 'owner', one_off: false,
  carrier_data: { routing: { version: 1, configured_carrier: 'usps', confirmed_carrier: 'usps', confirmed_number: '9400100000000000000000',
    last_success_at: '2026-09-10T10:00:00.000Z', last_event_at: '2026-09-10T09:00:00.000Z', failures: {}, probe_cursor: 0, discovery_cursor: 0, ...routing } },
});
const providerAnswer: CarrierResult = { status: 'in_transit', current_stage: 'in_transit', last_update: '2026-09-10T11:30:00Z',
  events: [{ time: '2026-09-10T11:30:00Z', description: 'Arrived at USPS Regional Facility', stage: 'in_transit' }] };

describe('the router during a rest', () => {
  function router(restsUntil?: (carrier: string) => number, at = start, pacedTurn?: (carrier: string, free: number) => number) {
    const direct = vi.fn();
    const universal = vi.fn().mockResolvedValue(providerAnswer);
    const health = {
      acquireTrackingProvider: vi.fn().mockResolvedValue({ token: 'lease', retry_at: '2026-09-10T12:01:30Z' }),
      finishTrackingProvider: vi.fn().mockResolvedValue(undefined),
    };
    return { direct, universal,
      router: new TrackingRouter({ direct, universal, health, now: () => new Date(at), wait: vi.fn().mockResolvedValue(undefined),
        ...(restsUntil ? { restsUntil } : {}), ...(pacedTurn ? { pacedTurn } : {}) }) };
  }
  async function deferred(run: ReturnType<typeof router>, parcel: JsonObject): Promise<RoutingDeferred> {
    try { await run.router.fetch(parcel, true); }
    catch (error) { if (error instanceof RoutingDeferred) return error; throw error; }
    throw new Error('Expected the check to be deferred');
  }
  beforeEach(() => { vi.spyOn(metrics, 'recordRestDeferred').mockImplementation(() => undefined); });

  it('defers the check to the rest\'s end, asking neither USPS nor a provider and counting no failure', async () => {
    const run = router((carrier) => carrier === 'usps' ? start + REST_MS : 0);
    // An account's parcel nothing has answered for over an hour waits all the same.
    const rested = await deferred(run, usps({ consecutive_failures: 1 }));
    expect(run.direct).not.toHaveBeenCalled();
    expect(run.universal).not.toHaveBeenCalled();
    expect(rested).toMatchObject({ attempted: 0, routing: { consecutive_failures: 1, next_check_at: new Date(start + REST_MS).toISOString(),
      slot_minute: 3, paced_turn: true } });
    expect(rested.routing.failures.usps).toBeUndefined();
    expect(rested.routing.direct_retry_at).toBeUndefined();
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('carrier_rested', expect.objectContaining({ provider: 'usps' }));
    expect(metrics.recordRestDeferred).toHaveBeenCalledWith('usps');
  });

  it('brings the check back at the turn it is given, a run apart from the others the carrier deferred', async () => {
    const pacedTurn = vi.fn().mockReturnValue(start + REST_MS + 4 * 60_000);
    const rested = await deferred(router(() => start + REST_MS, start, pacedTurn), usps());
    expect(pacedTurn).toHaveBeenCalledWith('usps', start + REST_MS);
    expect(rested.routing).toMatchObject({ next_check_at: new Date(start + REST_MS + 4 * 60_000).toISOString(), slot_minute: 7,
      paced_turn: true });
  });

  it('asks the carrier at the check its rest deferred', async () => {
    const rested = await deferred(router((carrier) => carrier === 'usps' ? start + REST_MS : 0), usps());
    const run = router(() => 0, start + REST_MS);
    run.direct.mockResolvedValue({ result: providerAnswer, sourceCarrierId: 'usps', swissPostReady: null, handoffFallbackErrorType: null });
    await run.router.fetch(usps(rested.routing as unknown as JsonObject), true);
    expect(run.direct).toHaveBeenCalled();
    expect(run.universal).not.toHaveBeenCalled();
  });

  it('asks the carrier when the check is given no rest', async () => {
    const run = router();
    run.direct.mockResolvedValue({ result: providerAnswer, sourceCarrierId: 'usps', swissPostReady: null, handoffFallbackErrorType: null });
    await run.router.fetch(usps(), true);
    expect(run.direct).toHaveBeenCalled();
  });
});

describe('checks during a spell of USPS refusals', () => {
  function fakeClient() {
    const client = {
      listActivePackages: vi.fn().mockResolvedValue([]),
      getPackage: vi.fn(async (): Promise<JsonObject | null> => null),
      syncJobQueuedAhead: vi.fn().mockResolvedValue(null),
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
      acquireTrackingProvider: vi.fn().mockResolvedValue({ token: 'lease', retry_at: '2026-09-10T12:01:30Z' }),
      finishTrackingProvider: vi.fn().mockResolvedValue(undefined),
    };
    return { ...client, applyTrackingSync: vi.fn(async (parcel: JsonObject, values: JsonObject) => {
      await client.updatePackage(parcel.id, values); return true;
    }) };
  }

  it('rests USPS for scheduled checks only, and reads it again once the rest is over', async () => {
    let now = start;
    // Each test starts from an answer: the streak is the server's, kept across checks.
    carrierRests.noteLookup('usps', undefined, now);
    const adapter = { fetch: vi.fn(async () => { throw challenge(); }), fetchUniversal: vi.fn(async () => providerAnswer) };
    const service = new TrackingSyncService(fakeClient() as unknown as SupabaseServiceClient, adapter, null, () => new Date(now));
    // Readers' checks meet five refusals in a row.
    for (let index = 0; index < REST_AFTER; index++) await service.syncPackage(usps(), { trigger: 'refresh' });
    expect(adapter.fetch).toHaveBeenCalledTimes(REST_AFTER);
    adapter.fetch.mockClear();
    adapter.fetchUniversal.mockClear();

    await service.syncPackage(usps(), { trigger: 'scheduled' });
    expect(adapter.fetch).not.toHaveBeenCalled();
    expect(adapter.fetchUniversal).not.toHaveBeenCalled();
    // A release's re-check and a reader's still read USPS.
    await service.syncPackage(usps(), { trigger: 'release' });
    expect(adapter.fetch, 'release').toHaveBeenCalledTimes(1);
    await service.syncPackage(usps(), { trigger: 'refresh' });
    expect(adapter.fetch, 'refresh').toHaveBeenCalledTimes(2);

    adapter.fetch.mockClear();
    now += REST_MS;
    await service.syncPackage(usps(), { trigger: 'scheduled' });
    expect(adapter.fetch).toHaveBeenCalledTimes(1);
    carrierRests.noteLookup('usps', undefined, now);
  });

  it('records a rested check as one that asked nobody: skipped, with no failure and no health sample', async () => {
    const now = start;
    carrierRests.noteLookup('usps', undefined, now);
    const client = fakeClient();
    const adapter = { fetch: vi.fn(async () => { throw challenge(); }),
      fetchUniversal: vi.fn(async () => { throw new TransportError('17TRACK', 'socket hang up'); }) };
    const service = new TrackingSyncService(client as unknown as SupabaseServiceClient, adapter, null, () => new Date(now));
    for (let index = 0; index < REST_AFTER; index++) await service.syncPackage(usps(), { trigger: 'refresh' });
    adapter.fetch.mockClear();
    adapter.fetchUniversal.mockClear();
    client.recordTrackingHealth.mockClear();

    await service.syncPackage(usps(), { trigger: 'scheduled' });
    expect(adapter.fetch).not.toHaveBeenCalled();
    expect(adapter.fetchUniversal).not.toHaveBeenCalled();
    expect(client.recordTrackingHealth).not.toHaveBeenCalled();
    expect(client.completeSyncAttempt.mock.calls.at(-1)?.[1]).toMatchObject({ outcome: 'skipped', lookups: {} });
    carrierRests.noteLookup('usps', undefined, now);
  });
});
