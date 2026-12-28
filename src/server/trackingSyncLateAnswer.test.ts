// Postal Ninja asked beside 17TRACK in the first check of a parcel filed under no carrier (`besideAnswer` in
// trackingRouting.ts): what it still tells once 17TRACK has served the check joins the parcel, each scan once.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NoHistoryError, RateLimitedError, TransportError, type CarrierResult } from 'universal-parcel-scraper';
import * as observability from './observability';
import type { CompositePushNotificationService } from './push';
import { STORED_EVENT_IDENTITIES, type SupabaseServiceClient } from './supabase';
import type { RoutedResult } from './trackingRouting';
import { providerEventId, scansMissing, TrackingSyncService } from './trackingSync';
import type { JsonObject } from './types';
import { universalOnlyCarrier } from '../test/universalOnlyCarrier';

const now = new Date('2026-09-10T12:00:00Z');
const NUMBER = 'TEST1234';

type Scan = readonly [time: string, stage: string, description: string];
const answer = (...scans: Scan[]): CarrierResult => ({ status: 'in_transit', current_stage: scans[0][1], last_status_text: scans[0][2],
  last_update: scans[0][0], events: scans.map(([time, stage, description]) => ({ time, stage, description })) }) as CarrierResult;

const DEPARTED: Scan = ['2026-09-10T10:20:11Z', 'in_transit', 'Departed the sorting centre'];
const ACCEPTED: Scan = ['2026-09-09T08:05:42Z', 'accepted', 'Accepted at the origin'];
const seventeen = () => answer(DEPARTED, ACCEPTED);
// Postal Ninja tells the same scans at their instants, in words of its own.
const copies: Scan[] = [[DEPARTED[0], 'in_transit', 'Item has left the sorting centre'], [ACCEPTED[0], 'accepted', 'Item received by the carrier']];
const label: Scan = ['2026-09-07T15:31:09Z', 'registered', 'Label created'];

/** One parcel as the database keeps it, its rows and its revision, and a service whose providers answer when told to. */
function setup(overrides: JsonObject = {}) {
  let parcel: JsonObject | null = { id: 'added', carrier: 'unknown', tracking_number: NUMBER, current_stage: 'pending', sync_status: 'pending',
    last_synced_at: null, tracking_generation: 'one', sync_revision: 0, carrier_data: {}, ...overrides };
  const rows = new Map<string, JsonObject>();
  const read = () => parcel && { ...structuredClone(parcel), [STORED_EVENT_IDENTITIES]: [...rows.values()].map((row) => ({
    ...(row.raw_data as JsonObject), provider_event_id: row.provider_event_id, occurred_at: row.occurred_at, stage: row.stage,
    description: row.description, location: row.location, raw_data: undefined, created_at: now.toISOString() })) };
  const none = (value: unknown) => vi.fn().mockResolvedValue(value);
  const client = {
    getPackage: vi.fn(async () => read()),
    startSyncAttempt: none(undefined), completeSyncAttempt: none(true), recordTrackingHealth: none([]), ackTrackingHealth: none(undefined),
    trackingProviderIncidentOpen: none(false), previousThinAnswer: none(null), recordTrackingRoutingSignals: none(undefined),
    recordTrackingStatusObservations: none(undefined), closeTrackingStatusObservations: none(1), markPrivateScans: none(undefined),
    reopenScanAnnouncements: none(0), autoLinkPackages: none(0),
    acquireTrackingProvider: none({ token: 'lease', retry_at: '2026-09-10T12:01:30Z' }), finishTrackingProvider: none(undefined),
    applyTrackingSync: vi.fn(async (checked: JsonObject, values: JsonObject, events: JsonObject[] = [], ...[, removed = []]: [string[]?, string[]?]) => {
      if (!parcel || checked.tracking_generation !== parcel.tracking_generation) return false;
      if (checked.sync_revision !== parcel.sync_revision) return null;
      for (const event of events) rows.set(String(event.provider_event_id), event);
      for (const id of removed) rows.delete(id);
      parcel = { ...parcel, ...structuredClone(values), sync_revision: Number(parcel.sync_revision) + 1 };
      checked.sync_revision = parcel.sync_revision;
      return true;
    }),
  };
  const asked = new Map<string, { give: (value: CarrierResult) => void; fail: (error: unknown) => void }>();
  const adapter = { fetch: vi.fn().mockRejectedValue(new Error('no carrier to ask')),
    fetchUniversal: vi.fn((source: string) => new Promise<CarrierResult>((give, fail) => { asked.set(source, { give, fail }); })) };
  const notifier = { dispatch: vi.fn().mockResolvedValue({ sent: 0, failed: 0, expired: 0 }) };
  const service = new TrackingSyncService(client as unknown as SupabaseServiceClient, adapter,
    notifier as unknown as CompositePushNotificationService, () => now);
  const provider = (source: string) => vi.waitFor(() => { expect([...asked.keys()]).toContain(source); return asked.get(source)!; });
  return { client, adapter, notifier, rows, asked, provider, refresh: async () => service.syncPackage((await client.getPackage())!, { trigger: 'refresh' }),
    parcel: () => parcel!, change: (values: JsonObject | null) => { parcel = values && { ...parcel, ...values }; },
    /** A check, up to both providers being asked. Ship24 has nothing. */
    check: async (trigger: 'added' | 'refresh' = 'added') => {
      const done = service.syncPackage(read()!, { trigger });
      (await provider('Ship24')).fail(new NoHistoryError('Ship24', 'No history'));
      return { done, seventeen: await provider('17TRACK') };
    },
    /** Each step of the pass a late answer sets off is a promise that settles at once: these turns see it end. */
    settled: async () => { for (let turn = 0; turn < 20; turn++) await new Promise((resolve) => { setImmediate(resolve); }); },
    scans: () => [...rows.values()].map((row) => [new Date(String(row.occurred_at)).toISOString().replace('.000', ''), row.stage, row.description])
      .sort((left, right) => String(right[0]).localeCompare(String(left[0]))),
    provenance: () => (parcel!.carrier_data as JsonObject).tracking_provider,
    routing: () => (parcel!.carrier_data as JsonObject).routing as JsonObject,
  };
}

/** Both orders: Postal Ninja's answer after 17TRACK has served the check, and before 17TRACK answers. */
async function firstCheck(order: 'after' | 'before', track: CarrierResult, ninja: CarrierResult) {
  const test = setup();
  const { done, seventeen: track17 } = await test.check();
  const beside = await test.provider('Postal Ninja');
  if (order === 'before') {
    beside.give(ninja);
    await test.settled();
    // The check still waits for 17TRACK, which goes first.
    expect(test.rows.size).toBe(0);
  }
  track17.give(track);
  const summary = await done;
  expect(summary).toMatchObject({ checked: 1, updated: 1, errors: 0 });
  const served = structuredClone(test.parcel());
  if (order === 'after') {
    // Served without waiting for Postal Ninja.
    expect(test.provenance()).toBe('17TRACK');
    expect(test.rows.size).toBe(track.events!.length);
    expect(test.parcel()).toMatchObject({ sync_status: 'ok' });
    beside.give(ninja);
  }
  await test.settled();
  return { test, served };
}

describe('Postal Ninja\'s answer after 17TRACK served a first check', () => {
  beforeEach(() => { vi.stubEnv('TRACKING_ENABLE_POSTAL_NINJA', 'true'); });
  afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });
  const newer: Scan = ['2026-09-10T11:42:37Z', 'out_for_delivery', 'With the courier'];
  const stored = (...scans: Scan[]) => scans.map((scan) => [...scan]);

  it.each(['after', 'before'] as const)('adds the scans 17TRACK lacks, once, and leaves the rest as it was: %s', async (order) => {
    const { test, served } = await firstCheck(order, seventeen(), answer(...copies, label));
    expect(test.scans()).toEqual(stored(DEPARTED, ACCEPTED, label));
    expect({ ...test.parcel(), sync_revision: 0 }).toEqual({ ...served, sync_revision: 0 });
    expect(test.routing().failures).not.toHaveProperty('Postal Ninja');
    // It is no check of the parcel.
    expect(test.client.startSyncAttempt).toHaveBeenCalledOnce();
    expect(test.client.applyTrackingSync.mock.calls.map(([, values]) => values.sync_status)).toEqual(['syncing', 'ok', undefined]);
    expect(test.notifier.dispatch).toHaveBeenCalledTimes(2);
  });

  it.each(['after', 'before'] as const)('takes the stage and the words from a newer scan, and nothing else 17TRACK told: %s', async (order) => {
    const facts = { reported_carriers: ['Synthetic Post'], service_name: 'Economy', weight_kg: 1.2, expected_delivery: '2026-09-12' };
    const { test, served } = await firstCheck(order, { ...seventeen(), ...facts }, { ...answer(newer, ...copies), reported_carriers: ['Other Express'] });
    expect(test.scans()).toEqual(stored(newer, DEPARTED, ACCEPTED));
    const told = { last_status_text: newer[2], last_update: '2026-09-10T11:42:37.000Z' };
    // 17TRACK stays the one the next check asks.
    expect({ ...test.parcel(), sync_revision: 0 }).toEqual({ ...served, sync_revision: 0, current_stage: 'out_for_delivery', last_status_text: newer[2],
      carrier_data: { ...served.carrier_data as JsonObject, ...told, routing: { ...(served.carrier_data as JsonObject).routing as JsonObject, last_event_at: told.last_update } } });
    expect(test.parcel().carrier_data).toMatchObject({ tracking_provider: '17TRACK', reported_carriers: ['Synthetic Post'], service_name: 'Economy',
      routing: { preferred_provider: '17TRACK' } });
  });

  it('never takes the parcel back a step, nor on after its delivery', async () => {
    const back: Scan = [newer[0], 'accepted', 'Received at the counter'];
    const { test } = await firstCheck('after', seventeen(), answer(back, ...copies));
    expect(test.scans()).toEqual(stored(back, DEPARTED, ACCEPTED));
    expect(test.parcel()).toMatchObject({ current_stage: 'in_transit', last_status_text: DEPARTED[2] });
    const round: Scan = [DEPARTED[0], 'out_for_delivery', 'On the van'];
    const { test: van } = await firstCheck('after', answer(round, ACCEPTED), answer([newer[0], 'in_transit', 'Back in the depot'], [round[0], 'out_for_delivery', 'Out'], copies[1]));
    expect(van.scans()).toEqual(stored([newer[0], 'in_transit', 'Back in the depot'], round, ACCEPTED));
    expect(van.parcel()).toMatchObject({ current_stage: 'out_for_delivery', last_status_text: 'On the van' });
    const delivery: Scan = [DEPARTED[0], 'delivered', 'Delivered'];
    const { test: over } = await firstCheck('after', answer(delivery, ACCEPTED), answer([newer[0], 'returned', 'Sent back'], [delivery[0], 'delivered', 'Item delivered'], copies[1]));
    expect(over.scans()).toEqual(stored([newer[0], 'returned', 'Sent back'], delivery, ACCEPTED));
    expect(over.parcel()).toMatchObject({ current_stage: 'delivered', last_status_text: 'Delivered' });
    // Back with its sender, which some call delivered.
    const { test: home } = await firstCheck('after', answer([DEPARTED[0], 'returned', 'Sent back'], ACCEPTED), answer([newer[0], 'delivered', 'Delivered'], ...copies));
    expect(home.scans()[0]).toEqual([newer[0], 'delivered', 'Delivered']);
    expect(home.parcel()).toMatchObject({ current_stage: 'returned', last_status_text: 'Sent back' });
  });

  it('keeps the stage and the words of 17TRACK\'s newest scan when it adds only older ones', async () => {
    const between: Scan = ['2026-09-10T03:47:29Z', 'in_transit', 'Left the airport'];
    const { test, served } = await firstCheck('after', seventeen(), answer(copies[0], between, copies[1]));
    expect(test.scans()).toEqual(stored(DEPARTED, between, ACCEPTED));
    expect({ ...test.parcel(), sync_revision: 0 }).toEqual({ ...served, sync_revision: 0 });
  });

  const notice: Scan = ['2026-09-10T11:50:21Z', 'registered', 'Details updated'];
  it.each([
    ['more than a label', 'Postal Ninja', 'out_for_delivery', [label], [newer]],
    ['a step before the label', 'Postal Ninja', 'in_transit', [notice], [DEPARTED]],
    ['a step and a notice after it', 'Postal Ninja', 'in_transit', [label], [notice, DEPARTED]],
    ['more than a departure', '17TRACK', 'out_for_delivery', [DEPARTED], [newer]],
    ['an acceptance after a departure', '17TRACK', 'in_transit', [ACCEPTED], [[newer[0], 'accepted', 'Taken in'], DEPARTED]],
  ] as [string, string, string, Scan[], Scan[]][])('leaves the parcel to who has its movement in the next checks: %s', async (_told, server, stage, track, own) => {
    const { test } = await firstCheck('after', answer(...track), answer(...own, [track[0][0], track[0][1], 'In other words']));
    expect(test.parcel()).toMatchObject({ current_stage: stage, carrier_data: { tracking_provider: '17TRACK', routing: { preferred_provider: server } } });
    // The newest scan of either, which an older current one doesn't take back.
    expect(test.routing().last_event_at).toBe(new Date(Math.max(...[...own, ...track].map(([time]) => Date.parse(time)))).toISOString());
    test.adapter.fetchUniversal.mockClear().mockImplementation(async (source: string) => {
      if (source === 'Ship24') throw new NoHistoryError(source, 'No history');
      return source === '17TRACK' ? answer(...track) : answer(...own, ...track);
    });
    for (const at of ['2026-09-10T15:00:00Z', '2026-09-11T09:00:00Z', '2026-09-12T14:00:00Z']) {
      test.adapter.fetchUniversal.mockClear();
      const again = new TrackingSyncService(test.client as unknown as SupabaseServiceClient, test.adapter, null, () => new Date(at));
      expect(await again.syncPackage((await test.client.getPackage())!, { trigger: 'refresh' })).toMatchObject({ checked: 1, errors: 0 });
      // The last one asked served it.
      expect(test.adapter.fetchUniversal.mock.calls.at(-1)![0]).toBe(server);
      expect(test.provenance()).toBe(server);
      expect(test.parcel()).toMatchObject({ current_stage: stage, sync_status: 'ok', sync_error: null });
      expect(test.rows.size).toBe(track.length + own.length);
    }
  });

  it('expects no delivery of a parcel it says is on its way back', async () => {
    const { test, served } = await firstCheck('after', { ...seventeen(), expected_delivery: '2026-09-12' }, answer([newer[0], 'returned', 'Sent back'], ...copies));
    expect(served.expected_delivery).toBeTruthy();
    // Followed for three days, as any return.
    expect(test.parcel()).toMatchObject({ current_stage: 'returned', expected_delivery: null, carrier_data: { return_followed_until: '2026-09-13T12:00:00.000Z' } });
  });

  it('adds what no clock can make one scan: another stage a quarter of an hour off, or whole days earlier', async () => {
    const customs: Scan = ['2026-09-10T11:05:11Z', 'customs', 'Customs clearance'];
    const days: Scan = ['2026-09-07T08:05:42Z', 'registered', 'Label created'];
    const { test } = await firstCheck('after', seventeen(), answer(customs, ...copies, days));
    expect(test.scans()).toEqual(stored(customs, DEPARTED, ACCEPTED, days));
  });

  it('adds scans before a delivery that 17TRACK tells too, with others after it', async () => {
    const delivery: Scan = ['2026-09-09T16:22:18Z', 'delivered', 'Delivered'];
    const { test } = await firstCheck('after', answer(DEPARTED, delivery, ACCEPTED), answer(...copies, [delivery[0], 'delivered', 'Item delivered'], label));
    expect(test.scans()).toEqual(stored(DEPARTED, delivery, ACCEPTED, label));
  });

  it.each(['after', 'before'] as const)('writes nothing when it tells the same scans, or fewer: %s', async (order) => {
    for (const ninja of [answer(...copies), answer(copies[0]), answer(copies[1])]) {
      const { test } = await firstCheck(order, seventeen(), ninja);
      expect(test.scans()).toEqual(stored(DEPARTED, ACCEPTED));
      // The opening mark and the answer, of the first check alone.
      expect(test.client.applyTrackingSync).toHaveBeenCalledTimes(2);
      expect(test.notifier.dispatch).toHaveBeenCalledOnce();
    }
  });

  describe('never stores a scan again', () => {
    const moved = (minutes: number, [time, stage, description]: Scan): Scan =>
      [new Date(Date.parse(time) + minutes * 60_000).toISOString().replace('.000', ''), stage, `${description} again`];
    const day = (date: string, [, stage, description]: Scan): Scan => [date, stage, description];
    it.each([
      ['every scan two hours early', seventeen(), [moved(-120, DEPARTED), moved(-120, ACCEPTED)]],
      ['every scan an hour late, with one of its own', seventeen(), [moved(60, DEPARTED), moved(60, ACCEPTED), label]],
      ['one scan eight hours early', answer(DEPARTED), [moved(-480, DEPARTED)]],
      ['one scan an hour late, in another stage', answer(DEPARTED), [[moved(60, DEPARTED)[0], 'customs', 'Customs clearance']]],
      // It lists a scan once for each service that reports it, each on its own clock.
      ['a second service an hour late, to the minute', seventeen(), [...copies, moved(60 - 11 / 60, DEPARTED), moved(60, ACCEPTED)]],
      ['a second service on a clock of half hours', seventeen(), [...copies, moved(330, DEPARTED), moved(330, ACCEPTED)]],
      ['a second service in another stage', seventeen(), [...copies, [moved(-120, DEPARTED)[0], 'customs', 'Customs clearance']]],
      ['a stored scan it does not tell, near one of its own', seventeen(), [copies[1], ['2026-09-10T08:03:00Z', 'in_transit', 'On its way']]],
      // Either dates a scan by its day alone, wherever that day starts.
      ['the evening of a day 17TRACK gives alone', answer(DEPARTED, day('2026-09-08', ACCEPTED)), [copies[0], ['2026-09-09T02:05:42Z', 'accepted', 'Received']]],
      ['the same day, that Postal Ninja starts with a scan', answer(DEPARTED, day('2026-09-08', ACCEPTED)),
        [copies[0], ['2026-09-09T02:05:42Z', 'accepted', 'Received'], ['2026-09-08T00:01:12Z', 'accepted', 'Handed in']]],
      ['the day of a scan 17TRACK times', seventeen(), [...copies, day('2026-09-07', label)]],
    ] as [string, CarrierResult, Scan[]][])('%s', async (_name, track, ninja) => {
      for (const order of ['after', 'before'] as const) {
        const { test, served } = await firstCheck(order, track, answer(...ninja));
        expect(test.rows.size).toBe(track.events!.length);
        expect(test.parcel()).toEqual(served);
      }
    });

    it('that both its services tell and 17TRACK lacks', async () => {
      const { test } = await firstCheck('after', seventeen(), answer(...copies, label, moved(-120, label)));
      expect(test.scans()).toEqual(stored(DEPARTED, ACCEPTED, label));
    });

    it.each([
      ['at the same time', newer, newer[0], newer[1]],
      ['to the minute', newer, '2026-09-10T11:42:00Z', newer[1]],
      ['to the second', ['2026-09-10T11:42:00Z', newer[1], newer[2]], newer[0], newer[1]],
      ['in another stage', newer, newer[0], 'ready_for_pickup'],
    ] as [string, Scan, string, string][])('when 17TRACK tells the scans it added at the next check, %s', async (_how, added, time, stage) => {
      const { test } = await firstCheck('after', seventeen(), answer(added, ...copies, label));
      expect(test.rows.size).toBe(4);
      const next = answer([time, stage, 'Out for delivery'], DEPARTED, ACCEPTED, [label[0], label[1], 'Label printed']);
      for (const [told, now_] of [[seventeen(), added[1]], [next, stage], [next, stage]] as const) {
        test.change({ last_synced_at: '2026-09-10T11:00:00Z' });
        test.adapter.fetchUniversal.mockImplementation(async (source: string) => {
          if (source !== '17TRACK') throw new NoHistoryError(source, 'No history');
          return told;
        });
        const again = new TrackingSyncService(test.client as unknown as SupabaseServiceClient, test.adapter, null, () => now);
        expect(await again.syncPackage((await test.client.getPackage())!, { trigger: 'refresh' })).toMatchObject({ checked: 1, errors: 0 });
        expect(test.scans().map(([, given]) => given)).toEqual([now_, DEPARTED[1], ACCEPTED[1], label[1]]);
        expect(test.parcel()).toMatchObject({ current_stage: now_, sync_status: 'ok' });
      }
    });
  });

  describe('17TRACK\'s next answer beside rows of Postal Ninja\'s', () => {
    /** The parcel's rows and what the next check, which 17TRACK serves, makes of them: each row's identity with its words. */
    async function nextCheck(rows: Record<string, readonly [provider: string, ...Scan]>, next: CarrierResult, by = '17TRACK') {
      const test = setup({ current_stage: 'in_transit', sync_status: 'ok', last_synced_at: '2026-09-10T08:00:00Z', ...by === 'carrier' ? { carrier: 'swiss-post' } : {} });
      if (by === 'carrier') test.adapter.fetch.mockResolvedValue(next);
      for (const [id, [provider, time, stage, description]] of Object.entries(rows)) {
        test.rows.set(`unknown:${id}`, { provider_event_id: `unknown:${id}`, occurred_at: new Date(time).toISOString(), stage, description, location: null,
          raw_data: { ...id === 'undated' ? { observed_without_provider_timestamp: true } : { time }, universal_provider: provider } });
      }
      test.adapter.fetchUniversal.mockImplementation(async (source: string) => {
        if (source !== by) throw new NoHistoryError(source, 'No history');
        return next;
      });
      expect(await test.refresh()).toMatchObject({ checked: 1, errors: 0 });
      return [...test.rows].map(([id, row]) => [id in rows || id.slice(8) in rows ? id.slice(8) : 'new', row.stage, row.description]);
    }

    it('gives a row to the nearest of its scans, and stores the others', async () => {
      const row = ['Postal Ninja', newer[0], 'customs', 'Customs clearance'] as const;
      expect(await nextCheck({ row }, answer(['2026-09-10T11:43:05Z', 'out_for_delivery', 'On the van'], ['2026-09-10T11:42:37Z', 'in_transit', 'Taken in'], DEPARTED)))
        .toEqual([['row', 'in_transit', 'Taken in'], ['new', 'out_for_delivery', 'On the van'], ['new', DEPARTED[1], DEPARTED[2]]]);
    });

    it('gives a scan one row of the two in its minute, the nearest', async () => {
      const [row, next] = [['Postal Ninja', newer[0], 'customs', 'Customs clearance'], ['Postal Ninja', '2026-09-10T11:43:09Z', 'accepted', 'Taken in']] as const;
      expect(await nextCheck({ row, next }, answer(['2026-09-10T11:42:41Z', 'out_for_delivery', 'On the van'], DEPARTED)))
        .toEqual([['row', 'out_for_delivery', 'On the van'], ['next', 'accepted', 'Taken in'], ['new', DEPARTED[1], DEPARTED[2]]]);
    });

    it('keeps a row further along than the scan of its minute, and the step a minute or two after a scan', async () => {
      for (const stage of ['out_for_delivery', 'failed_attempt', 'ready_for_pickup', 'exception']) {
        const row = ['Postal Ninja', newer[0], stage, 'The further step'] as const;
        // To the minute, in a stage that says less.
        expect(await nextCheck({ row }, answer(['2026-09-10T11:42:00Z', 'in_transit', 'Arrived'], DEPARTED)), stage)
          .toEqual([['row', stage, 'The further step'], ['new', DEPARTED[1], DEPARTED[2]]]);
        // 17TRACK tells the step before, and not yet this one.
        expect(await nextCheck({ row }, answer(['2026-09-10T11:41:17Z', 'in_transit', 'Arrived'], DEPARTED)), stage)
          .toEqual([['row', stage, 'The further step'], ['new', 'in_transit', 'Arrived'], ['new', DEPARTED[1], DEPARTED[2]]]);
      }
    });

    it('keeps a delivery beside a scan in another stage, and gives it to the scan of its own', async () => {
      const row = ['Postal Ninja', newer[0], 'delivered', 'Delivered'] as const;
      expect(await nextCheck({ row }, answer([newer[0], 'in_transit', 'Completed'], DEPARTED))).toEqual([['row', 'delivered', 'Delivered'], ['new', DEPARTED[1], DEPARTED[2]]]);
      expect(await nextCheck({ row }, answer(['2026-09-10T11:43:00Z', 'in_transit', 'Completed'], ['2026-09-10T11:42:00Z', 'delivered', 'Handed over'], DEPARTED)))
        .toEqual([['row', 'delivered', 'Handed over'], ['new', 'in_transit', 'Completed'], ['new', DEPARTED[1], DEPARTED[2]]]);
      expect(await nextCheck({ row }, answer([newer[0], 'returned', 'Back with the sender'], DEPARTED))).toEqual([['row', 'returned', 'Back with the sender'], ['new', DEPARTED[1], DEPARTED[2]]]);
    });

    it('leaves a stage Postal Ninja gave without a time', async () => {
      const undated = ['Postal Ninja', newer[0], 'customs', 'Customs clearance'] as const;
      expect(await nextCheck({ undated }, answer([newer[0], 'out_for_delivery', 'On the van'], DEPARTED))).toContainEqual(['undated', 'customs', 'Customs clearance']);
    });

    it('leaves a row it already tells, in its own words or in others, and the row next to it', async () => {
      const row = ['Postal Ninja', newer[0], 'customs', 'Customs clearance'] as const;
      const later: Scan = ['2026-09-10T11:43:09Z', 'out_for_delivery', 'On the van'];
      for (const words of ['Customs clearance', 'Cleared']) {
        const id = words === 'Cleared' ? 'row' : providerEventId('unknown', newer[0], '', words).slice(8);
        expect(await nextCheck({ [id]: row }, answer(later, [newer[0], 'customs', words], DEPARTED)))
          .toEqual([[id, 'customs', 'Customs clearance'], ['new', later[1], later[2]], ['new', DEPARTED[1], DEPARTED[2]]]);
        expect(await nextCheck({ [id]: row, next: ['Postal Ninja', later[0], 'accepted', 'Taken in'] }, answer([newer[0], 'customs', words], DEPARTED)))
          .toEqual([[id, 'customs', 'Customs clearance'], ['next', 'accepted', 'Taken in'], ['new', DEPARTED[1], DEPARTED[2]]]);
      }
    });

    it('leaves a row whose words the answer gives without their markup, and the scan next to it', async () => {
      const row = ['Postal Ninja', newer[0], 'customs', 'Customs <b>clearance</b>'] as const;
      expect(await nextCheck({ row }, answer(['2026-09-10T11:43:09Z', 'out_for_delivery', 'On the van'], [newer[0], 'customs', 'Customs clearance'], DEPARTED)))
        .toEqual([['row', 'customs', 'Customs clearance'], ['new', 'out_for_delivery', 'On the van'], ['new', DEPARTED[1], DEPARTED[2]]]);
    });

    it('is for the scans of another provider: Postal Ninja\'s own, and a carrier\'s, are stored as before', async () => {
      const row = ['Postal Ninja', newer[0], 'customs', 'Customs clearance'] as const;
      for (const by of ['Postal Ninja', 'carrier']) {
        expect(await nextCheck({ row }, answer(['2026-09-10T11:43:09Z', 'out_for_delivery', 'On the van'], DEPARTED), by)).toHaveLength(3);
      }
    });

    it('lacks no scan of an answer whose scans the rows tell', () => {
      const parcel = { id: 'added', carrier: 'unknown', tracking_number: NUMBER, carrier_data: {}, [STORED_EVENT_IDENTITIES]: [{ provider_event_id: 'unknown:row',
        occurred_at: newer[0], time: newer[0], stage: 'customs', description: 'Customs clearance', location: null, universal_provider: 'Postal Ninja' }] };
      const told = { result: { ...answer([newer[0], 'out_for_delivery', 'On the van']), tracking_provider: '17TRACK' }, sourceCarrierId: 'unknown' };
      expect(scansMissing(parcel, told as unknown as RoutedResult)).toBe(0);
    });

    it('stores a scan a minute away', async () => {
      const row = ['Postal Ninja', newer[0], 'customs', 'Customs clearance'] as const;
      expect(await nextCheck({ row }, answer(['2026-09-10T11:43:37Z', 'out_for_delivery', 'On the van'], DEPARTED))).toHaveLength(3);
    });

    it('stores two steps of one day apart that both give by the day alone', async () => {
      const row = ['Postal Ninja', '2026-09-08', 'accepted', 'Handed in'] as const;
      expect(await nextCheck({ row }, answer(DEPARTED, ['2026-09-08', 'customs', 'Customs clearance']))).toHaveLength(3);
    });

    it('leaves a row beside one that already holds the scan, or of another provider', async () => {
      const own = providerEventId('unknown', DEPARTED[0], '', DEPARTED[2]);
      const beside = ['Postal Ninja', '2026-09-10T10:20:46Z', 'customs', 'Customs clearance'] as const;
      expect(await nextCheck({ [own.slice(8)]: ['17TRACK', ...DEPARTED], beside }, answer(DEPARTED)))
        .toEqual([[own.slice(8), DEPARTED[1], DEPARTED[2]], ['beside', 'customs', 'Customs clearance']]);
      expect(await nextCheck({ own: ['17TRACK', DEPARTED[0], DEPARTED[1], 'Departed the <b>sorting centre</b>'], beside }, answer(DEPARTED)))
        .toEqual([['own', DEPARTED[1], DEPARTED[2]], ['beside', 'customs', 'Customs clearance']]);
      const other = ['Ship24', newer[0], 'customs', 'Customs clearance'] as const;
      expect(await nextCheck({ other }, answer([newer[0], 'out_for_delivery', 'On the van'], DEPARTED))).toHaveLength(3);
    });

    it('leaves it as it is when the answer gives a stage without a time', async () => {
      const row = ['Postal Ninja', '2026-09-10T11:59:30Z', 'customs', 'Customs clearance'] as const;
      expect(await nextCheck({ row }, { ...answer(DEPARTED), current_stage: 'out_for_delivery', last_status_text: 'With the courier' } as CarrierResult))
        .toContainEqual(['row', 'customs', 'Customs clearance']);
    });
  });

  it('leaves out what may be about another parcel, or has a clock it only guesses', async () => {
    const earlier: Scan[] = [['2025-08-10T09:14:03Z', 'delivered', 'Delivered to the neighbour'], ['2025-08-08T07:31:55Z', 'in_transit', 'Departed']];
    // An earlier parcel of the number alone, delivered or not, and before this one's scans.
    for (const ninja of [answer(...earlier), answer(earlier[1]), answer(...copies, ...earlier)]) {
      const { test } = await firstCheck('after', seventeen(), ninja);
      expect(test.scans()).toEqual(stored(DEPARTED, ACCEPTED));
    }
    const { test } = await firstCheck('after', seventeen(), { ...answer(...copies), timezone: 'UTC', events: [
      { local_time: '2026-09-10T11:42:37', stage: 'out_for_delivery', description: 'With the courier' },
      { time: '2026-09-07T15:31:09Z', time_zone: 'Asia/Shanghai', time_zone_basis: 'neighbour', stage: 'registered', description: 'Label created' },
      ...answer(...copies).events!] } as CarrierResult);
    expect(test.scans()).toEqual(stored(DEPARTED, ACCEPTED));
  });

  it('leaves out a stage without a time, and a scan dated later than now', async () => {
    const tomorrow: Scan = ['2026-09-12T08:14:52Z', 'out_for_delivery', 'Delivery planned'];
    for (const ninja of [{ ...answer(...copies), current_stage: 'out_for_delivery', last_status_text: 'With the courier' }, answer(tomorrow, ...copies)]) {
      const { test, served } = await firstCheck('after', seventeen(), ninja as CarrierResult);
      expect(test.scans()).toEqual(stored(DEPARTED, ACCEPTED));
      expect(test.parcel()).toEqual(served);
    }
  });

  it('marks a scan that names a detail only its reader gets', async () => {
    const { test } = await firstCheck('after', { ...seventeen(), signed_by: 'SYNTHETIC NAME' } as CarrierResult,
      answer([newer[0], 'delivered', 'Signed by SYNTHETIC NAME'], ...copies));
    expect([...test.rows.values()].filter((row) => (row.raw_data as JsonObject).private_words === true).map((row) => row.description)).toEqual(['Signed by SYNTHETIC NAME']);
  });

  it('leaves a parcel its reader changed or removed, or that a carrier has now', async () => {
    for (const change of [null, { tracking_number: 'TEST9999' }, { carrier_data: {} }, { sync_status: 'pending', last_synced_at: null },
      { carrier: 'swiss-post' }]) {
      const test = setup();
      const { done, seventeen: track17 } = await test.check();
      const beside = await test.provider('Postal Ninja');
      track17.give(seventeen());
      await done;
      test.change(change);
      const writes = test.client.applyTrackingSync.mock.calls.length;
      beside.give(answer(...copies, label));
      await test.settled();
      expect(test.client.applyTrackingSync).toHaveBeenCalledTimes(writes);
      expect(test.rows.size).toBe(2);
    }
  });

  it('waits for a check of the parcel under way, and adds to what that one stored', async () => {
    const test = setup();
    const { done, seventeen: track17 } = await test.check();
    const beside = await test.provider('Postal Ninja');
    track17.give(seventeen());
    await done;
    test.change({ last_synced_at: '2026-09-10T11:00:00Z' });
    test.asked.clear();
    const refresh = test.refresh();
    const next = await test.provider('17TRACK');
    beside.give(answer(...copies, label));
    await test.settled();
    expect(test.rows.size).toBe(2);
    next.give(answer(newer, DEPARTED, ACCEPTED));
    expect(await refresh).toMatchObject({ checked: 1, updated: 1 });
    await test.settled();
    expect(test.scans()).toEqual(stored(newer, DEPARTED, ACCEPTED, label));
    expect(test.parcel()).toMatchObject({ current_stage: 'out_for_delivery', last_status_text: newer[2] });
  });

  it('changes nothing of the answer served when Postal Ninja fails, or its scans can\'t be stored', async () => {
    const reported = vi.spyOn(observability, 'captureOperationalError').mockReturnValue(null);
    for (const refused of [false, true, 'later']) {
      const test = setup();
      const { done, seventeen: track17 } = await test.check();
      const late = await test.provider('Postal Ninja');
      track17.give(seventeen());
      await done;
      const served = structuredClone(test.parcel());
      if (refused === 'later') late.fail(new RateLimitedError('Postal Ninja', 60_000));
      else if (refused) {
        test.client.applyTrackingSync.mockRejectedValueOnce(new Error('refused'));
        late.give(answer(...copies, label));
      } else late.fail(new TransportError('Postal Ninja', 'down'));
      await test.settled();
      expect(test.parcel()).toEqual(served);
      expect(reported).toHaveBeenCalledTimes(refused === true ? 1 : 0);
      reported.mockClear();
    }
  });

  it('is asked after 17TRACK, as before, in every check but the first, and for a parcel filed under a carrier', async () => {
    const synced = { last_synced_at: '2026-09-10T09:00:00Z' };
    for (const [overrides, trigger] of [[{}, 'refresh'], [synced, 'added'], [{ carrier: universalOnlyCarrier().id }, 'added']] as const) {
      const test = setup(overrides);
      const { done, seventeen: track17 } = await test.check(trigger);
      await test.settled();
      expect(test.adapter.fetchUniversal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
      track17.give(seventeen());
      await done;
      expect(test.adapter.fetchUniversal).toHaveBeenCalledTimes(2);
    }
  });
});
