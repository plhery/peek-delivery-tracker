// A lookup's first check asks the carrier its parcel is handed to, or a provider, after the parcel's own carrier has
// answered. The parcel's page shows that answer meanwhile; the parcel, its scans and its messages must not know of it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CarrierResult } from 'universal-parcel-scraper';
import { NoHistoryError } from 'universal-parcel-scraper';
import { onScreenBut, withListedParcels } from '../test/listedParcels';
import { earlyOutcome, withEarlyAnswer, type EarlyAnswer } from './earlyAnswer';
import * as metrics from './metrics';
import { publicParcelResponse } from './publicParcels';
import { STORED_EVENT_IDENTITIES, type SupabaseServiceClient } from './supabase';
import { TrackingSyncService } from './trackingSync';
import type { JsonObject } from './types';

const feature = vi.hoisted(() => ({ on: true }));
vi.mock('./earlyAnswer', async (actual) => {
  const real = await actual<typeof import('./earlyAnswer')>();
  return { ...real, get SHOWS_EARLY_ANSWER() { return feature.on; } };
});

const NOW = new Date('2026-09-10T12:00:00Z');
const scan = (time: string, description: string, stage: string) => ({ time, description, stage });
const arrived = scan('2026-09-09T10:00:00+02:00', 'Arrived in destination country', 'in_transit');
const collected = scan('2026-09-07T09:00:00+02:00', 'Collected from the sender', 'accepted');
const answer = (events: ReturnType<typeof scan>[], more: Partial<CarrierResult> = {}): CarrierResult => ({
  status: events[0]!.stage, current_stage: events[0]!.stage, last_status_text: events[0]!.description, last_update: events[0]!.time, events, ...more,
} as CarrierResult);
const handedOver = (events = [arrived, collected]) => answer(events, { delivery_carrier: 'swiss-post' } as Partial<CarrierResult>);

/** Peek's own row, which every parcel holds from the start. */
const added = { id: 'added', provider_event_id: 'app:pending', stage: 'pending', description: 'Tracking added', location: null, occurred_at: '2026-09-10T11:59:00+00:00' };
const lookup = (more: JsonObject = {}): JsonObject => ({ id: 'parcel', user_id: null, one_off: true, carrier: 'dhl', tracking_number: 'LF999999987DE',
  tracking_generation: 'generation', current_stage: 'pending', last_synced_at: null, last_status_text: null, sync_status: 'pending',
  created_at: '2026-09-10T11:59:00Z', carrier_data: {}, [STORED_EVENT_IDENTITIES]: [added], ...more });

/** One check of `parcel`: DHL answers at once, and Swiss Post as the test lets it (`land`). */
function checked(parcel: JsonObject, origin: CarrierResult, kept: () => Promise<boolean> = async () => true) {
  const keepEarlyAnswer = vi.fn<(parcel: JsonObject, answer: EarlyAnswer) => Promise<boolean>>(kept);
  const endEarlyAnswer = vi.fn<(parcel: JsonObject) => Promise<boolean | null>>().mockResolvedValue(true);
  const applyTrackingSync = vi.fn<(parcel: JsonObject, values: JsonObject, events?: JsonObject[], descriptions?: string[]) => Promise<boolean>>().mockResolvedValue(true);
  const client = { ...withListedParcels({
    listActivePackages: vi.fn().mockResolvedValue([]), getPackage: vi.fn().mockResolvedValue(null),
    syncJobQueuedAhead: vi.fn().mockResolvedValue(null), listFollowedOneOffPackages: vi.fn().mockResolvedValue([]),
    listUnfiledOneOffPackages: vi.fn().mockResolvedValue([]), waitingReleaseChecks: vi.fn().mockResolvedValue([]),
    finishReleaseChecks: vi.fn().mockResolvedValue(undefined), listWaitingPackages: vi.fn().mockResolvedValue(onScreenBut()),
    sharedAlertPackageIds: vi.fn().mockResolvedValue(new Set()), autoLinkPackages: vi.fn().mockResolvedValue(0),
    reopenScanAnnouncements: vi.fn(async (_id: string, ids: string[]) => ids.length),
    startSyncAttempt: vi.fn().mockResolvedValue(undefined), completeSyncAttempt: vi.fn().mockResolvedValue(true),
    recordTrackingHealth: vi.fn().mockResolvedValue([]), trackingProviderIncidentOpen: vi.fn().mockResolvedValue(false),
    ackTrackingHealth: vi.fn().mockResolvedValue(undefined), previousThinAnswer: vi.fn().mockResolvedValue(null),
    recordTrackingStatusObservations: vi.fn().mockResolvedValue(undefined), closeTrackingStatusObservations: vi.fn().mockResolvedValue(1),
  }), applyTrackingSync, keepEarlyAnswer, endEarlyAnswer };
  let land!: (delivery: CarrierResult | Error) => void;
  const partner = new Promise<CarrierResult>((resolve, reject) => {
    land = (delivery) => { if (delivery instanceof Error) reject(delivery); else resolve(delivery); };
  });
  const adapter = { fetch: vi.fn((asked: string): Promise<CarrierResult> => asked === 'dhl' ? Promise.resolve(structuredClone(origin))
    : asked === 'swiss-post' ? partner : Promise.reject(new NoHistoryError(asked, 'No history'))) };
  const service = new TrackingSyncService(client as unknown as SupabaseServiceClient, adapter, null, () => NOW);
  const done = service.syncPackage(parcel);
  return { client, land, done, keepEarlyAnswer, endEarlyAnswer, applyTrackingSync,
    partnerAsked: () => vi.waitFor(() => expect(adapter.fetch.mock.calls.map(([asked]) => asked)).toContain('swiss-post')),
    /** What the check wrote and told, without its own clock's readings. */
    written: () => JSON.parse(JSON.stringify({ writes: applyTrackingSync.mock.calls, attempts: client.completeSyncAttempt.mock.calls.length,
      health: client.recordTrackingHealth.mock.calls.length, reopened: client.reopenScanAnnouncements.mock.calls })) as { writes: [JsonObject, JsonObject, JsonObject[]?][] } };
}

const page = (parcel: JsonObject, early: unknown) => publicParcelResponse(withEarlyAnswer({
  link: { id: 'k7Qm2xHd9RtW', created_at: '2026-09-10T11:59:00Z', forget_at: null, owner: true, show_number: true },
  package: { ...parcel, sync_status: 'syncing', tracking_events: [added] },
}, early), { available: false, vapidPublicKey: null }).package;

const counted = vi.fn<typeof metrics.recordEarlyAnswer>();
beforeEach(() => { feature.on = true; counted.mockClear(); vi.spyOn(metrics, 'recordEarlyAnswer').mockImplementation(counted); });
afterEach(() => { vi.restoreAllMocks(); });

const delivery = answer([scan('2026-09-10T07:00:00+02:00', 'Loaded into delivery vehicle', 'out_for_delivery')]);

describe('the first answer, early', () => {
  it('shows a lookup its carrier\'s answer while the first check asks the delivery carrier, and stores nothing of it', async () => {
    const parcel = lookup();
    const check = checked(parcel, handedOver());
    await check.partnerAsked();
    expect(check.keepEarlyAnswer).toHaveBeenCalledOnce();
    // The check has written its opening mark alone.
    expect(check.applyTrackingSync.mock.calls.map(([, values]) => values.sync_status)).toEqual(['syncing']);
    const shown = page(parcel, check.keepEarlyAnswer.mock.calls[0]![1]);
    expect(shown).toMatchObject({ last_status_text: 'Arrived in destination country', sync_status: 'syncing', last_synced_at: null });
    expect(shown.tracking_events.map(({ stage, description }) => [stage, description]))
      .toEqual(expect.arrayContaining([['in_transit', 'Arrived in destination country'], ['accepted', 'Collected from the sender']]));
    expect(shown.tracking_events).toHaveLength(2);
    expect(check.endEarlyAnswer).not.toHaveBeenCalled();

    check.land(delivery);
    await check.done;
    const saved = check.applyTrackingSync.mock.calls.at(-1)!;
    expect(saved[1]).toMatchObject({ current_stage: 'out_for_delivery', sync_status: 'ok' });
    expect(saved[2]).toHaveLength(3);
    expect(check.endEarlyAnswer).toHaveBeenCalledOnce();
    expect(check.applyTrackingSync.mock.invocationCallOrder.at(-1)!).toBeLessThan(check.endEarlyAnswer.mock.invocationCallOrder[0]!);
    expect(counted).toHaveBeenCalledExactlyOnceWith('newer', true, expect.any(Number));
  });

  it.each([
    ['the delivery carrier answers', () => delivery],
    ['the delivery carrier has nothing', () => new NoHistoryError('swiss-post', 'No history')],
    ['the delivery carrier fails', () => new Error('Connection reset')],
  ])('writes the same parcel, scans and messages with and without it when %s', async (_when, landing) => {
    const run = async (on: boolean, kept?: () => Promise<boolean>) => {
      feature.on = on;
      const check = checked(lookup(), handedOver(), kept);
      await check.partnerAsked();
      check.land(landing());
      await check.done;
      expect(check.keepEarlyAnswer).toHaveBeenCalledTimes(on ? 1 : 0);
      return check;
    };
    const without = await run(false);
    expect(without.endEarlyAnswer).not.toHaveBeenCalled();
    expect(without.written().writes.at(-1)![2]!.length).toBeGreaterThan(0);
    const same = without.written();
    expect((await run(true)).written()).toEqual(same);
    expect(counted).toHaveBeenCalledOnce();
    // Nor when it could not be kept, which counts nothing.
    const failing = await run(true, () => Promise.reject(new Error('Database unavailable')));
    expect(failing.written()).toEqual(same);
    expect(failing.endEarlyAnswer).not.toHaveBeenCalled();
    expect(counted).toHaveBeenCalledOnce();
  });

  it('tells the end that left it as it was from the one that added scans', async () => {
    const same = checked(lookup(), handedOver());
    await same.partnerAsked();
    same.land(new NoHistoryError('swiss-post', 'No history'));
    await same.done;
    expect(counted).toHaveBeenLastCalledWith('same', true, expect.any(Number));
    const more = checked(lookup(), handedOver());
    more.endEarlyAnswer.mockResolvedValue(false);
    await more.partnerAsked();
    more.land(answer([scan('2026-09-10T07:00:00+02:00', 'Arrived at the delivery office', 'in_transit')]));
    await more.done;
    expect(counted).toHaveBeenLastCalledWith('more', false, expect.any(Number));
  });

  it.each([
    ['an account\'s parcel', { user_id: 'owner' }, handedOver()],
    ['a parcel an earlier check has answered for', { last_synced_at: '2026-09-10T11:59:30Z' }, handedOver()],
    ['a parcel with a stage', { current_stage: 'registered' }, handedOver()],
    ['a parcel with stored scans', { [STORED_EVENT_IDENTITIES]: [added, { provider_event_id: 'dhl:earlier', stage: 'accepted', description: 'Collected',
      location: null, occurred_at: '2026-09-07T07:00:00+00:00' }] }, handedOver()],
    ['a delivery', {}, handedOver([scan('2026-09-10T09:00:00+02:00', 'Delivered', 'delivered'), arrived])],
    ['a return', {}, handedOver([scan('2026-09-10T09:00:00+02:00', 'Returned to the sender', 'returned'), arrived])],
  ])('keeps none for %s', async (_what, more, origin) => {
    const check = checked(lookup(more), origin);
    check.land(delivery);
    await check.done;
    expect(check.applyTrackingSync).toHaveBeenCalled();
    expect(check.keepEarlyAnswer).not.toHaveBeenCalled();
    expect(counted).not.toHaveBeenCalled();
  });

  it('leaves out a scan dated after the check', async () => {
    const check = checked(lookup(), handedOver([scan('2026-09-12T10:00:00+02:00', 'Arrives at the depot', 'in_transit'), arrived]));
    await check.partnerAsked();
    expect(check.keepEarlyAnswer.mock.calls[0]?.[1].events.map((row) => row.description)).toEqual(['Arrived in destination country']);
    check.land(delivery);
    await check.done;
  });
});

describe('what a check\'s end made of the early answer', () => {
  const row = (id: string, at: string) => ({ provider_event_id: id, occurred_at: at });
  const first = row('dhl:first', '2026-09-09T08:00:00Z');
  const early: EarlyAnswer = { stage: 'in_transit', text: null, events: [first] };
  it.each([
    ['same', 'in_transit', [first]],
    ['more', 'in_transit', [first, row('swiss-post:next', '2026-09-10T08:00:00Z')]],
    ['newer', 'out_for_delivery', [first, row('swiss-post:next', '2026-09-10T08:00:00Z')]],
    ['changed', 'registered', [first]],
    ['changed', 'customs', [row('swiss-post:before', '2026-09-08T08:00:00Z')]],
    ['lost', 'pending', []],
    ['lost', 'in_transit', []],
  ] as const)('reads %s', (outcome, stage, rows) => {
    expect(earlyOutcome(early, stage, rows)).toBe(outcome);
  });

  it('changes nothing of a page for an answer it cannot read', () => {
    const found = { link: {}, package: { current_stage: 'pending', tracking_events: [] } };
    for (const answered of [null, 'text', {}, { stage: 'in_transit' }]) expect(withEarlyAnswer(found, answered)).toBe(found);
  });
});
