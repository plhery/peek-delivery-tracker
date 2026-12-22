// A Parcelforce parcel handed over to Royal Mail, whose tracker lists Parcelforce's scans too: Parcelforce, asked
// alongside within a day of the handover, gives each scan at the same instant with the same code as Royal Mail does.
// Each scan is stored once. Invented number, wording, places and clocks.
import { describe, expect, it, vi } from 'vitest';
import type { CarrierResult } from 'universal-parcel-scraper';
import { STORED_EVENT_IDENTITIES, type SupabaseServiceClient } from './supabase';
import { TrackingSyncService } from './trackingSync';
import type { JsonObject } from './types';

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

const NUMBER = 'CH472918368GB';
const scans = [
  { time: '2026-12-14T04:58:57Z', description: 'Out for delivery', location: 'Example Depot', stage: 'out_for_delivery', provider_code: 'EVGPD' },
  { time: '2026-12-13T14:17:07Z', description: 'Item received at hub', location: 'Example Hub', stage: 'in_transit', provider_code: 'EVIAV' },
  { time: '2026-12-13T10:22:24Z', description: 'Label created', stage: 'registered', provider_code: 'EVAIP' },
];
const answer = (events: JsonObject[]): CarrierResult => ({ status: 'out_for_delivery', current_stage: 'out_for_delivery',
  last_status_text: 'Out for delivery', last_update: String(events[0]!.time), events } as CarrierResult);

function checks() {
  const { client, rows, identities } = store();
  const adapter = { fetch: vi.fn<(carrier: string) => Promise<CarrierResult>>(async () => answer(scans)), fetchUniversal: vi.fn().mockRejectedValue(new Error('not asked')) };
  let now = new Date('2026-12-14T08:00:00Z');
  const service = new TrackingSyncService(client as unknown as SupabaseServiceClient, adapter, null, () => now);
  let parcel: JsonObject = { id: 'handed-over', carrier: 'parcelforce', tracking_number: NUMBER, current_stage: 'pending',
    created_at: '2026-12-13T21:30:00Z' };
  return {
    rows, adapter,
    sync: async (at: string, carrierData?: JsonObject) => {
      now = new Date(at);
      if (carrierData) parcel = { ...parcel, carrier_data: { ...(parcel.carrier_data as JsonObject | undefined), ...carrierData } };
      await service.syncPackage({ ...parcel, [STORED_EVENT_IDENTITIES]: identities() });
      parcel = { ...parcel, ...(client.applyTrackingSync.mock.calls.at(-1)![1] as JsonObject) };
    },
  };
}

const handover = { original_carrier: 'parcelforce', original_tracking_number: NUMBER, active_tracking_carrier: 'royal-mail',
  active_tracking_number: NUMBER, handed_over_at: '2026-12-14T09:30:00Z' };

describe('a Parcelforce parcel handed over to Royal Mail', () => {
  it('stores each scan once when Parcelforce, asked alongside, lists the scans Royal Mail does', async () => {
    const { sync, rows, adapter } = checks();
    await sync('2026-12-14T10:34:00Z', handover);
    expect(adapter.fetch.mock.calls.map(([carrier]) => carrier).sort()).toEqual(['parcelforce', 'royal-mail']);
    expect([...rows.values()].map((row) => String(row.provider_event_id).split(':')[0]).sort())
      .toEqual(['royal-mail', 'royal-mail', 'royal-mail']);
    // Parcelforce asked alone again, then both: the rows stay three.
    await sync('2026-12-14T11:40:00Z');
    await sync('2026-12-14T12:45:00Z');
    expect(rows.size).toBe(3);
  });

  it("stores each scan once when Parcelforce's own checks stored the scans before the handover", async () => {
    const { sync, rows } = checks();
    await sync('2026-12-14T09:00:00Z');
    expect([...rows.values()].map((row) => String(row.provider_event_id).split(':')[0])).toEqual(['parcelforce', 'parcelforce', 'parcelforce']);
    await sync('2026-12-14T10:34:00Z', handover);
    expect(rows.size).toBe(3);
  });
});
