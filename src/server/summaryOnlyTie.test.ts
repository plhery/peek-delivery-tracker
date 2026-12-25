// A check whose scans call was too slow answers with the carrier's summary alone (`summary_only`), dated at the newest
// scan the parcel already keeps. Swiss Post's summary of a delivery round reads in transit: it must not write a
// status-only row at that scan's instant, which would take the parcel back from out for delivery.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CarrierResult } from 'universal-parcel-scraper';
import { STORED_EVENT_IDENTITIES, type SupabaseServiceClient } from './supabase';
import { TrackingSyncService } from './trackingSync';
import type { JsonObject } from './types';
import { onScreenBut } from '../test/listedParcels';

afterEach(() => vi.restoreAllMocks());

function client() {
  const updatePackage = vi.fn().mockResolvedValue(undefined);
  return {
    listActivePackages: vi.fn().mockResolvedValue([]), getPackage: vi.fn().mockResolvedValue(null),
    syncJobQueuedAhead: vi.fn().mockResolvedValue(null), listFollowedOneOffPackages: vi.fn().mockResolvedValue([]),
    waitingReleaseChecks: vi.fn().mockResolvedValue([]), finishReleaseChecks: vi.fn().mockResolvedValue(undefined),
    listUnfiledOneOffPackages: vi.fn().mockResolvedValue([]), listSyncCandidates: vi.fn().mockResolvedValue([]),
    listWaitingPackages: vi.fn().mockResolvedValue(onScreenBut()), sharedAlertPackageIds: vi.fn().mockResolvedValue(new Set()),
    autoLinkPackages: vi.fn().mockResolvedValue(0), reopenScanAnnouncements: vi.fn(async (_id: string, ids: string[]) => ids.length),
    updatePackage, insertEvents: vi.fn().mockResolvedValue(undefined), deleteEventsByDescriptions: vi.fn().mockResolvedValue(undefined),
    startSyncAttempt: vi.fn().mockResolvedValue(undefined), completeSyncAttempt: vi.fn().mockResolvedValue(true),
    recordTrackingHealth: vi.fn().mockResolvedValue([]), trackingProviderIncidentOpen: vi.fn().mockResolvedValue(false),
    ackTrackingHealth: vi.fn().mockResolvedValue(undefined), previousThinAnswer: vi.fn().mockResolvedValue(null),
    recordTrackingStatusObservations: vi.fn().mockResolvedValue(undefined), closeTrackingStatusObservations: vi.fn().mockResolvedValue(1),
    acquireTrackingProvider: vi.fn().mockResolvedValue({ token: 'lease', retry_at: '' }),
    finishTrackingProvider: vi.fn().mockResolvedValue(undefined),
    applyTrackingSync: vi.fn(async (_parcel: JsonObject, values: JsonObject) => { await updatePackage(_parcel.id, values); return true; }),
  };
}

const ROUND = '2026-12-01T05:13:00Z';
const rows: JsonObject[] = [
  { provider_event_id: 'swiss-post:sorted', occurred_at: '2026-11-30T19:02:00+00:00', stage: 'in_transit', description: 'Sorted' },
  { provider_event_id: 'swiss-post:round', occurred_at: '2026-12-01T05:13:00+00:00', stage: 'out_for_delivery',
    description: 'Loading into delivery vehicle' },
];
const parcel: JsonObject = {
  id: 'summary-only', carrier: 'swiss-post', tracking_number: 'SUMMARYONLY1', current_stage: 'out_for_delivery',
  status: 'out_for_delivery', created_at: '2026-11-29T09:00:00Z', carrier_data: { last_update: ROUND },
  [STORED_EVENT_IDENTITIES]: rows,
};

async function check(result: CarrierResult) {
  const db = client();
  const adapter = { fetch: vi.fn().mockResolvedValue(result), fetchUniversal: vi.fn().mockRejectedValue(new Error('unused')) };
  await new TrackingSyncService(db as unknown as SupabaseServiceClient, adapter, null, () => new Date('2026-12-01T08:25:00Z'))
    .syncPackage(parcel);
  const call = db.applyTrackingSync.mock.calls.at(-1) as unknown as [JsonObject, JsonObject, JsonObject[]] | undefined;
  return { written: call?.[2] ?? [], values: call?.[1] };
}

describe('a summary-only answer at the instant of a stored scan', () => {
  it('writes no status-only row and keeps the parcel out for delivery', async () => {
    const { written, values } = await check({ status: 'in_transit', current_stage: 'in_transit', last_status_text: 'ON_GOING_DELIVERY',
      last_update: ROUND, summary_only: true, events: [] });
    expect(written.filter((row) => row.stage === 'in_transit')).toEqual([]);
    expect(values?.current_stage ?? 'out_for_delivery').toBe('out_for_delivery');
  });

  it('still takes a summary-only answer that moves the parcel on, or is dated after the stored scans', async () => {
    const delivered = await check({ status: 'delivered', current_stage: 'delivered', last_status_text: 'DELIVERED',
      last_update: ROUND, summary_only: true, events: [] });
    expect(delivered.written.map((row) => row.stage)).toEqual(['delivered']);
    expect(delivered.values?.current_stage).toBe('delivered');
    const later = await check({ status: 'exception', current_stage: 'failed_attempt', last_status_text: 'NOT_DELIVERED',
      last_update: '2026-12-01T07:40:00Z', summary_only: true, events: [] });
    expect(later.written.map((row) => [row.stage, row.occurred_at])).toEqual([['failed_attempt', '2026-12-01T07:40:00Z']]);
    expect(later.values?.current_stage).toBe('failed_attempt');
  });

  it('keeps writing a status-only row for an answer that is no summary alone', async () => {
    const { written } = await check({ status: 'in_transit', current_stage: 'in_transit', last_status_text: 'ON_GOING_DELIVERY',
      last_update: ROUND, events: [] });
    expect(written.map((row) => row.stage)).toEqual(['in_transit']);
  });
});
