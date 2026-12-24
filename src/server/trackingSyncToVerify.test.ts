// A parcel an email added from a doubtful code (toVerify.ts): the check that brings its first scans confirms it, which
// clears its mark in the same write, or finds another shipment's scans and deletes it before anything is stored.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CarrierResult } from 'universal-parcel-scraper';
import * as metrics from './metrics';
import * as observability from './observability';
import type { SupabaseServiceClient } from './supabase';
import { TrackingSyncService } from './trackingSync';
import type { JsonObject } from './types';

function store(deleted: boolean) {
  return {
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
    applyTrackingSync: vi.fn().mockResolvedValue(true),
    deleteContradictedParcel: vi.fn().mockResolvedValue(deleted),
  };
}

// Invented wording; the email came on 1 December.
const answer = (time: string): CarrierResult => ({ status: 'in_transit', current_stage: 'in_transit',
  last_status_text: 'In transito', last_update: time, events: [{ time, description: 'In transito', stage: 'in_transit' }] });
const marked = { id: 'from-email', carrier: 'poste-italiane', tracking_number: 'RA314159265IT', current_stage: 'pending',
  created_at: '2026-12-01T09:00:00Z', tracking_generation: 'generation-1', verify_until: '2026-12-08T09:00:00Z',
  verify_context: { email_at: '2026-12-01T07:00:00.000Z' } };

async function check(parcel: JsonObject, result: CarrierResult, { deleted = true } = {}) {
  const client = store(deleted);
  // A parcel filed under no carrier is the universal providers' to find.
  const adapter = parcel.carrier === 'unknown'
    ? { fetch: vi.fn().mockRejectedValue(new Error('not asked')), fetchUniversal: vi.fn().mockResolvedValue(result) }
    : { fetch: vi.fn().mockResolvedValue(result), fetchUniversal: vi.fn().mockRejectedValue(new Error('not asked')) };
  const service = new TrackingSyncService(client as unknown as SupabaseServiceClient, adapter, null, () => new Date('2026-12-02T12:00:00Z'));
  const summary = await service.syncPackage(parcel);
  const written = client.applyTrackingSync.mock.calls.filter(([, , events]) => Array.isArray(events) && events.length > 0);
  return { client, summary, written };
}

describe('the first answer of a parcel to verify', () => {
  afterEach(() => { vi.restoreAllMocks(); });

  it('deletes the parcel before storing scans another shipment shows', async () => {
    const counted = vi.spyOn(metrics, 'recordEmailDoubtfulParcel');
    const { client, summary, written } = await check(marked, answer('2026-09-14T10:00:00+02:00'));
    expect(client.deleteContradictedParcel).toHaveBeenCalledExactlyOnceWith('from-email', 'generation-1');
    expect(written).toEqual([]);
    expect(summary).toMatchObject({ superseded: 1, updated: 0, errors: 0 });
    expect(counted).toHaveBeenCalledExactlyOnceWith('contradicted');
  });

  it('clears the mark in the write that stores the scans that confirm it', async () => {
    const counted = vi.spyOn(metrics, 'recordEmailDoubtfulParcel');
    const { client, summary, written } = await check(marked, answer('2026-12-02T08:00:00+01:00'));
    expect(client.deleteContradictedParcel).not.toHaveBeenCalled();
    expect(written).toHaveLength(1);
    expect(written[0]![1]).toMatchObject({ verify_until: null, current_stage: 'in_transit' });
    expect(summary).toMatchObject({ updated: 1 });
    expect(counted).toHaveBeenCalledExactlyOnceWith('confirmed');
  });

  it('stores the scans of a parcel another sender sends, and logs that it is not the email\'s shop', async () => {
    const logged = vi.spyOn(observability, 'logOperationalEvent');
    const { client, written } = await check({ ...marked, verify_context: { ...marked.verify_context, shop: 'Example Market' } },
      { ...answer('2026-12-02T08:00:00+01:00'), sender_name: 'Sample Ceramics' });
    expect(client.deleteContradictedParcel).not.toHaveBeenCalled();
    expect(written[0]![1]).toMatchObject({ verify_until: null, current_stage: 'in_transit' });
    expect(logged).toHaveBeenCalledWith('email_doubtful_parcel_other_sender', { package_id: 'from-email', carrier: 'poste-italiane' });
  });

  it('checks a parcel filed under no carrier against the provider that finds it', async () => {
    const counted = vi.spyOn(metrics, 'recordEmailDoubtfulParcel');
    const unfiled = { ...marked, carrier: 'unknown', tracking_number: 'K7Q2MZ4P' };
    const other = await check(unfiled, answer('2026-09-14T10:00:00+02:00'));
    expect(other.client.deleteContradictedParcel).toHaveBeenCalledExactlyOnceWith('from-email', 'generation-1');
    expect(other.written).toEqual([]);
    expect(counted).toHaveBeenCalledExactlyOnceWith('contradicted');
    counted.mockClear();
    const its = await check(unfiled, answer('2026-12-02T08:00:00+01:00'));
    expect(its.client.deleteContradictedParcel).not.toHaveBeenCalled();
    expect(its.written[0]![1]).toMatchObject({ verify_until: null, current_stage: 'in_transit' });
    expect(counted).toHaveBeenCalledExactlyOnceWith('confirmed');
  });

  it('keeps a parcel its reader kept, clearing its mark, though its answer shows another shipment', async () => {
    const counted = vi.spyOn(metrics, 'recordEmailDoubtfulParcel');
    const { client, written } = await check(marked, answer('2026-09-14T10:00:00+02:00'), { deleted: false });
    expect(client.deleteContradictedParcel).toHaveBeenCalledOnce();
    expect(written).toHaveLength(1);
    expect(written[0]![1]).toMatchObject({ verify_until: null });
    expect(counted).not.toHaveBeenCalled();
  });

  it('leaves a parcel without a mark as it was', async () => {
    const { client, written } = await check({ ...marked, verify_until: null, verify_context: null }, answer('2026-09-14T10:00:00+02:00'));
    expect(client.deleteContradictedParcel).not.toHaveBeenCalled();
    expect(written).toHaveLength(1);
    expect(written[0]![1]).not.toHaveProperty('verify_until');
  });

  it('keeps the mark through an answer without scans', async () => {
    const { client } = await check(marked, { status: 'unknown', current_stage: 'pending', events: [] } as CarrierResult);
    expect(client.deleteContradictedParcel).not.toHaveBeenCalled();
    for (const [, values] of client.applyTrackingSync.mock.calls) expect(values).not.toHaveProperty('verify_until');
  });
});
