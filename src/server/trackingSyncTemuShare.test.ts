// A parcel followed from Temu's "Share tracking" link: Temu's steps until the delivery carrier scans the parcel, then
// that carrier's, whose scans Temu goes on relaying to the minute. The number is the scraper's public sample for
// Speedaf; the steps, places and clocks are invented.
import { describe, expect, it, vi } from 'vitest';
import { IndeterminateError, type CarrierResult } from 'universal-parcel-scraper';
import { STORED_EVENT_IDENTITIES, type SupabaseServiceClient } from './supabase';
import { TrackingSyncService } from './trackingSync';
import type { JsonObject } from './types';

const NUMBER = 'NG020000006117';
const LINK = 'https://share.temu.com/Ab3dEf6hIj9';

function store() {
  const rows = new Map<string, JsonObject>();
  let created = 0;
  const client = {
    listActivePackages: vi.fn().mockResolvedValue([]),
    getPackage: vi.fn().mockResolvedValue(null),
    syncJobQueuedAhead: vi.fn().mockResolvedValue(null),
    listFollowedOneOffPackages: vi.fn().mockResolvedValue([]),
    waitingReleaseChecks: vi.fn().mockResolvedValue([]), finishReleaseChecks: vi.fn().mockResolvedValue(undefined),
    listUnfiledOneOffPackages: vi.fn().mockResolvedValue([]),
    listSyncCandidates: vi.fn().mockResolvedValue([]),
    listUnwatchedPackageIds: vi.fn().mockResolvedValue([]),
    listWaitingPackages: vi.fn().mockResolvedValue(new Map()),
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
    acquireTrackingProvider: vi.fn().mockResolvedValue({ token: 'lease', retry_at: '' }),
    finishTrackingProvider: vi.fn().mockResolvedValue(undefined),
    applyTrackingSync: vi.fn(async (_parcel: JsonObject, _values: JsonObject, events: JsonObject[] = [], descriptions: string[] = [], absorbed: string[] = []) => {
      const ids = events.map((event) => String(event.provider_event_id));
      for (const event of events) {
        const id = String(event.provider_event_id);
        rows.set(id, { ...event, id: rows.get(id)?.id ?? `row-${++created}` });
      }
      for (const [id, row] of rows) if (descriptions.includes(String(row.description))) rows.delete(id);
      for (const id of absorbed) if (!ids.includes(id)) rows.delete(id);
      return true;
    }),
  };
  const identities = () => [...rows.values()].map((row) => ({
    provider_event_id: row.provider_event_id,
    occurred_at: new Date(String(row.occurred_at)).toISOString().replace('.000Z', '+00:00'),
    stage: row.stage, description: row.description, location: row.location,
    time: (row.raw_data as JsonObject | undefined)?.time, provider_code: (row.raw_data as JsonObject | undefined)?.provider_code,
    observed_without_provider_timestamp: (row.raw_data as JsonObject | undefined)?.observed_without_provider_timestamp,
  }));
  return { client, rows, identities };
}

const step = (time: string, provider_code: string, description: string, stage: string): JsonObject => ({ time, provider_code, description, stage, stage_source: 'carrier_map' });
const steps = [
  step('2026-12-14T09:12:00Z', 'Order shipped', 'Your package has left the warehouse.', 'in_transit'),
  step('2026-12-16T03:40:00Z', 'In transit', 'Your package departed from its country of origin.', 'in_transit'),
  step('2026-12-19T11:05:00Z', 'Customs clearance', 'Your package has cleared customs.', 'in_transit'),
];
const relayed = step('2026-12-20T17:58:00Z', 'In transit', 'Package has arrived at the Lagos hub.', 'in_transit');
const temu = (events: JsonObject[]): CarrierResult => {
  const newest = [...events].reverse();
  return { status: 'in_transit', current_stage: 'in_transit', current_stage_source: 'carrier_map', last_status_text: String(newest[0]!.description),
    last_update: String(newest[0]!.time), delivery_carrier: 'speedaf', events: newest } as CarrierResult;
};
const announced = { status: 'pending', current_stage: 'registered', last_status_text: 'Order created', last_update: '2026-12-13T20:00:21Z',
  events: [{ time: '2026-12-13T20:00:21Z', description: 'Order created', stage: 'registered', provider_code: '10' }] } as unknown as CarrierResult;
const scanned = { status: 'in_transit', current_stage: 'in_transit', last_status_text: 'Package has arrived at the Lagos hub.', last_update: '2026-12-20T17:58:41Z',
  events: [{ time: '2026-12-20T17:58:41Z', description: 'Package has arrived at the Lagos hub.', stage: 'in_transit', provider_code: '150', location: 'Lagos' },
    ...(announced.events ?? [])] } as unknown as CarrierResult;

function parcelFollowed(values: JsonObject = {}) {
  const { client, rows, identities } = store();
  let answers: Record<string, CarrierResult | Error> = {};
  const adapter = { fetch: vi.fn(async (carrier: string): Promise<CarrierResult> => {
    const answer = answers[carrier] ?? new Error(`${carrier} was not to be asked`);
    if (answer instanceof Error) throw answer;
    return answer;
  }), fetchUniversal: vi.fn().mockRejectedValue(new Error('not asked')) };
  let now = new Date('2026-12-19T12:00:00Z');
  const service = new TrackingSyncService(client as unknown as SupabaseServiceClient, adapter, null, () => now);
  let parcel: JsonObject = { id: 'temu-parcel', carrier: 'temu-order', tracking_number: NUMBER, tracking_url: LINK, current_stage: 'pending',
    created_at: '2026-12-19T11:59:00Z', ...values };
  return {
    rows, adapter, parcel: () => parcel,
    refile: (next: JsonObject) => { parcel = { ...parcel, ...next }; },
    sync: async (at: string, given: Record<string, CarrierResult | Error>) => {
      now = new Date(at);
      answers = given;
      adapter.fetch.mockClear();
      const outcome = await service.syncPackage({ ...parcel, [STORED_EVENT_IDENTITIES]: identities() });
      const applied = client.applyTrackingSync.mock.calls.at(-1);
      if (applied) parcel = { ...parcel, ...(applied[1] as JsonObject) };
      return outcome;
    },
  };
}
const asked = (adapter: { fetch: { mock: { calls: unknown[][] } } }) => adapter.fetch.mock.calls.map((call) => String(call[0]));
const timeline = (rows: Map<string, JsonObject>) => [...rows.values()]
  .sort((left, right) => Date.parse(String(left.occurred_at)) - Date.parse(String(right.occurred_at)))
  .map((row) => `${String(row.provider_event_id).split(':')[0]} ${String(row.occurred_at).slice(0, 16)} ${String(row.stage)}`);

const temuSteps = ['temu-order 2026-12-14T09:12 in_transit', 'temu-order 2026-12-16T03:40 in_transit', 'temu-order 2026-12-19T11:05 in_transit'];
const wholeTrip = ['speedaf 2026-12-13T20:00 registered', ...temuSteps, 'temu-order 2026-12-20T17:58 in_transit', 'speedaf 2026-12-20T17:58 in_transit'];
const handedOver = { original_carrier: 'temu-order', original_tracking_url: LINK, active_tracking_carrier: 'speedaf', active_tracking_number: NUMBER };

describe('a parcel followed from the Share tracking link of Temu', () => {
  it('shows the steps of Temu until the delivery carrier scans it, then follows that carrier', async () => {
    const one = parcelFollowed();
    await one.sync('2026-12-19T12:00:00Z', { 'temu-order': temu(steps), speedaf: announced });
    // The delivery carrier only announces the parcel: it is asked, and Temu's steps stay the parcel's.
    expect(asked(one.adapter)).toEqual(['temu-order', 'speedaf']);
    expect(timeline(one.rows)).toEqual(temuSteps);
    expect(one.parcel()).toMatchObject({ carrier: 'temu-order', tracking_url: LINK, current_stage: 'in_transit', carrier_data: { active_tracking_carrier: 'temu-order' } });

    await one.sync('2026-12-20T20:00:00Z', { 'temu-order': temu([...steps, relayed]), speedaf: scanned });
    expect(timeline(one.rows)).toEqual(wholeTrip);
    expect(one.parcel()).toMatchObject({ current_stage: 'in_transit', carrier_data: handedOver });

    // Another check stores nothing again.
    const again = await one.sync('2026-12-21T02:00:00Z', { 'temu-order': temu([...steps, relayed]), speedaf: scanned });
    expect(again).toMatchObject({ unchanged: 1, errors: 0 });
    expect(timeline(one.rows)).toEqual(wholeTrip);
  });

  it('gives a parcel followed by its number the steps before its first scan, and keeps its own scans', async () => {
    const one = parcelFollowed({ carrier: 'speedaf', tracking_url: null });
    await one.sync('2026-12-20T20:00:00Z', { speedaf: scanned });
    expect(timeline(one.rows)).toEqual(['speedaf 2026-12-13T20:00 registered', 'speedaf 2026-12-20T17:58 in_transit']);
    // The phone read the parcel's link on the shop's page: change_owned_package_carrier.
    one.refile({ carrier: 'temu-order', tracking_url: LINK, last_synced_at: null, sync_status: 'pending' });
    await one.sync('2026-12-20T21:00:00Z', { 'temu-order': temu([...steps, relayed]), speedaf: scanned });
    expect(timeline(one.rows)).toEqual(wholeTrip);
    expect(one.parcel()).toMatchObject({ current_stage: 'in_transit', carrier_data: handedOver });
  });

  it('goes on with the delivery carrier once the link no longer opens', async () => {
    const gone = new IndeterminateError('Temu', 'Temu no longer opens the tracking link', { reason: 'session_rejected' });
    const one = parcelFollowed();
    await one.sync('2026-12-19T12:00:00Z', { 'temu-order': temu(steps), speedaf: announced });
    // Before the first scan: the carrier Temu named is asked all the same.
    await one.sync('2027-01-04T12:00:00Z', { 'temu-order': gone, speedaf: { ...scanned } });
    expect(asked(one.adapter)).toEqual(['temu-order', 'speedaf']);
    expect(timeline(one.rows)).toEqual(['speedaf 2026-12-13T20:00 registered', ...temuSteps, 'speedaf 2026-12-20T17:58 in_transit']);
    expect(one.parcel()).toMatchObject({ carrier_data: handedOver });
    // And after it, whatever Temu answers.
    expect(await one.sync('2027-01-08T12:00:00Z', { 'temu-order': gone, speedaf: scanned })).toMatchObject({ unchanged: 1, errors: 0 });
  });
});
