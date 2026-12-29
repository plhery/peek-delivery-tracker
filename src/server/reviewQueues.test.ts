import { afterEach, describe, expect, it, vi } from 'vitest';
import manifest from '../../package.json';
import * as observability from './observability';
import {
  deployedVersion,
  MAX_REPLAYED_OBSERVATIONS,
  REPLAYED_CASES_AT_ONCE,
  replayReviewQueues,
  replaySupportCase,
  ReviewQueueReplay,
  settleTypedSupportCases,
  statusMapClosings,
} from './reviewQueues';
import { SupabaseError, SupabaseServiceClient } from './supabase';
import { isRecord, type JsonObject } from './types';

const scraper = `universal-parcel-scraper@${manifest.dependencies['universal-parcel-scraper']}`;
const HANDED = "DPD's map leaves it unmapped on purpose: it moves the parcel in transit without a milestone of its own.";
const NOTICE = 'A notice to the recipient, not a scan: it keeps the stage the parcel already had.';

/** Open wording as the review queue keeps it; the keys are synthetic. */
const observation = (key: string, carrier: string, code: string | null, description: string, extra: Record<string, string> = {}) => ({
  observation_key: key.repeat(64), carrier, provider_code: code, description_normalized: description,
  chosen_stage: 'in_transit', last_seen_version: 'v0', ...extra,
});
const OPEN_OBSERVATIONS = [
  observation('1', 'dpd', 'PARCEL_HANDED', 'parcel handed to dpd'),
  observation('2', 'dpd', 'DLO', 'your parcel is out for delivery', { chosen_stage: 'out_for_delivery' }),
  observation('3', 'tnt', 'RES', 'shipment delivered in good condition', { chosen_stage: 'pending' }),
  observation('4', 'chronopost', 'SM', 'destinataire informé par sms ou mail'),
  observation('5', 'dpd', null, 'your parcel is on its way'),
  // Unknown to every map.
  observation('6', 'ctt', '99', 'estado interno 99'),
  // This version saw it unmapped: its map covers it only sometimes.
  observation('7', 'dpd', 'DEY', 'delivered', { last_seen_version: 'v1' }),
];

function fakeClient(claims: Array<'claimed' | 'running' | 'done' | Error> = ['claimed']) {
  const claim = vi.fn();
  for (const answer of claims) {
    if (answer instanceof Error) claim.mockRejectedValueOnce(answer);
    else claim.mockResolvedValueOnce(answer);
  }
  return {
    claimTrackingReviewRun: claim.mockResolvedValue('done'),
    listOpenTrackingSupportCases: vi.fn().mockResolvedValue([
      // A Royal Mail shape the configured carrier now tracks directly.
      { id: 'case-royal', tracking_number: 'RR123456785GB', configured_carrier: 'royal-mail' },
      // Still ambiguous.
      { id: 'case-ambiguous', tracking_number: '123456789012', configured_carrier: 'fedex' },
      // The tracking platform still depends on universal providers.
      { id: 'case-adapter', tracking_number: 'ZZTEST1234', configured_carrier: 'shipup' },
    ]),
    fixReplayedTrackingSupportCases: vi.fn().mockResolvedValue(1),
    // The ambiguous case's parcel is still on its way.
    trackingNumberStages: vi.fn(async (numbers: string[]) => new Map(numbers.map((number) => [number, ['in_transit']]))),
    // No saved parcel for the numbers of the cases left open.
    trackingNumberParcels: vi.fn(async (): Promise<Map<string, JsonObject[]>> => new Map()),
    ignoreReplayedTrackingSupportCases: vi.fn(async (_version: string, cases: unknown[]) => cases.length),
    listOpenTrackingStatusObservations: vi.fn().mockResolvedValue(OPEN_OBSERVATIONS),
    closeTrackingStatusObservations: vi.fn(async (_version: string, closing: { keys: string[] }) => closing.keys.length),
    expireTrackingStatusObservations: vi.fn().mockResolvedValue(1),
    finishTrackingReviewRun: vi.fn().mockResolvedValue(undefined),
  };
}

const SUMMARY = {
  cases_replayed: 3, cases_fixed: 1, cases_ignored: 0, observations_replayed: 7, observations_mapped: 2, observations_ignored: 3,
  observations_expired: 1,
};

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('cases on the start of a number just saved', () => {
  afterEach(() => vi.restoreAllMocks());

  it('closes those only detection saw within the hour, and logs a failure without the number', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const ignore = vi.spyOn(client, 'ignoreTypedTrackingSupportCases').mockResolvedValueOnce(1).mockRejectedValueOnce(new Error('timeout'));
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const now = new Date('2026-10-22T12:00:00Z');
    await settleTypedSupportCases(client, 'ZZ00123456', now);
    expect(ignore).toHaveBeenCalledExactlyOnceWith('ZZ00123456', new Date('2026-10-22T11:00:00Z'), deployedVersion(), expect.stringContaining('typed'));
    await settleTypedSupportCases(client, 'ZZ00123456', now);
    expect(log).toHaveBeenCalledOnce();
    expect(String(log.mock.calls[0][0])).not.toContain('ZZ00123456');
  });

  it('matches a number saved with its hyphens, a Tiui folio, as detection read it while it was typed', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const ignore = vi.spyOn(client, 'ignoreTypedTrackingSupportCases').mockResolvedValue(1);
    await settleTypedSupportCases(client, '24-61-7035', new Date('2026-10-22T12:00:00Z'));
    expect(ignore).toHaveBeenCalledExactlyOnceWith('24617035', expect.any(Date), deployedVersion(), expect.any(String));
  });
});

describe('review queue replay', () => {
  it('names the scraper the app pins and, in an image, the app commit', () => {
    expect(deployedVersion({})).toBe(scraper);
    expect(deployedVersion({ IMAGE_COMMIT: 'not-a-commit' })).toBe(scraper);
    expect(deployedVersion({ IMAGE_COMMIT: `${'A1'.repeat(20)}\n` })).toBe(`${scraper} app@a1a1a1a1a1a1`);
    expect(deployedVersion({ IMAGE_COMMIT: 'a'.repeat(40) }).length).toBeLessThanOrEqual(100);
  });

  it('resolves a case only when detection and adapters leave no gap', () => {
    expect(replaySupportCase('RR123456785GB', 'royal-mail'))
      .toBe('Replay found no gap: detection names royal-mail with high confidence.');
    expect(replaySupportCase('123456789012', 'fedex')).toBeNull();
    expect(replaySupportCase('ZZTEST1234', 'shipup')).toBeNull();
    expect(replaySupportCase('CE123456785FI', null)).toBeNull();
    // An S10 number the carrier it is filed under tracked directly, whichever post its suffix names.
    expect(replaySupportCase('CE123456785FI', 'royal-mail')).toBeNull();
    expect(replaySupportCase('CE123456785FI', 'royal-mail', 'royal-mail'))
      .toBe('Replay found no gap: royal-mail, the carrier it is filed under, tracks this S10 number directly.');
    // Filed under the origin, verified directly by the local carrier the number names.
    expect(replaySupportCase('CNPRT12345678901234567890', 'aliexpress')).toBeNull();
    expect(replaySupportCase('CNPRT12345678901234567890', 'aliexpress', 'ecoscooting')).not.toBeNull();
    // An ambiguous shape its filed carrier tracked directly.
    expect(replaySupportCase('123456789012', 'fedex', 'fedex'))
      .toBe('Replay found no gap: fedex, one of the carriers its shape fits, tracks the number directly.');
    // A shape offered only to other carriers stays open, even after a direct answer.
    expect(replaySupportCase('HL123456789RV', 'dhl', 'dhl')).toBeNull();
    expect(replaySupportCase('HL123456789RV', 'dhl')).toBeNull();
  });

  it("fixes a case its parcel's latest check left without a reason", async () => {
    const client = fakeClient();
    client.listOpenTrackingSupportCases.mockResolvedValue([
      { id: 'case-settled', tracking_number: '123456789012', configured_carrier: 'fedex', reasons: [] },
      { id: 'case-ambiguous', tracking_number: '123456789012', configured_carrier: 'fedex', reasons: ['ambiguous_shape'] },
      { id: 'case-recognition', tracking_number: '123456789012', configured_carrier: 'fedex', reasons: ['recognition_unknown'] },
    ]);
    await replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1');
    expect(client.fixReplayedTrackingSupportCases).toHaveBeenCalledExactlyOnceWith('v1', [{
      id: 'case-settled', configured_carrier: 'fedex', note: 'Replay found no gap: the latest check of its parcel gave no reason.',
    }]);
  });

  it('ignores a pickup code filed under no carrier instead of fixing it', async () => {
    const client = fakeClient();
    client.listOpenTrackingSupportCases.mockResolvedValue([
      { id: 'case-pickup', tracking_number: '204617', configured_carrier: 'unknown', reasons: ['unknown_shape'] },
      // A carrier picked by hand takes six digits as its number.
      { id: 'case-picked', tracking_number: '204618', configured_carrier: 'pannon-xp', reasons: ['unknown_shape'] },
    ]);
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1'))
      .resolves.toMatchObject({ cases_replayed: 2, cases_fixed: 0, cases_ignored: 1 });
    expect(client.fixReplayedTrackingSupportCases).not.toHaveBeenCalled();
    expect(client.trackingNumberParcels).toHaveBeenCalledExactlyOnceWith(['204618']);
    expect(client.ignoreReplayedTrackingSupportCases).toHaveBeenCalledExactlyOnceWith('v1', [{ id: 'case-pickup',
      note: 'Six digits filed under no carrier: a pickup code, not a tracking number. The apps ask for the parcel’s tracking number instead.', revision: expect.any(Object) }]);
  });

  it('ignores a shop\'s order number no carrier answered for, under no carrier or under the shop', async () => {
    const client = fakeClient();
    // Synthetic AliExpress order numbers.
    client.listOpenTrackingSupportCases.mockResolvedValue([
      { id: 'case-order', tracking_number: '3071234567890123', configured_carrier: 'unknown', reasons: ['ambiguous_shape', 'recognition_unknown'] },
      { id: 'case-shop', tracking_number: '3071234567890124', configured_carrier: 'aliexpress', reasons: ['ambiguous_shape', 'carrier_mismatch'] },
      { id: 'case-picked', tracking_number: '3071234567890125', configured_carrier: 'canada-post', reasons: ['carrier_mismatch'] },
    ]);
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1'))
      .resolves.toMatchObject({ cases_replayed: 3, cases_fixed: 0, cases_ignored: 2 });
    expect(client.fixReplayedTrackingSupportCases).not.toHaveBeenCalled();
    const note = 'A shop’s order number that no carrier answered for, not a tracking number. Its parcel says where the tracking number is.';
    expect(client.ignoreReplayedTrackingSupportCases).toHaveBeenCalledExactlyOnceWith('v1', [
      { id: 'case-order', note, revision: expect.any(Object) }, { id: 'case-shop', note, revision: expect.any(Object) }]);
  });

  it('ignores four or five digits filed under no carrier that no carrier answered for', async () => {
    const client = fakeClient();
    client.listOpenTrackingSupportCases.mockResolvedValue([
      { id: 'case-four', tracking_number: '4821', configured_carrier: 'unknown', reasons: ['unknown_shape'] },
      { id: 'case-five', tracking_number: '48213', configured_carrier: null, reasons: ['recognition_unknown', 'unknown_shape'] },
      { id: 'case-picked', tracking_number: '48214', configured_carrier: 'pannon-xp', reasons: ['unknown_shape'] },
      { id: 'case-answered', tracking_number: '48215', configured_carrier: 'unknown', direct_verified_carrier: 'pannon-xp', reasons: ['unknown_shape'] },
    ]);
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1'))
      .resolves.toMatchObject({ cases_replayed: 4, cases_fixed: 0, cases_ignored: 2 });
    expect(client.fixReplayedTrackingSupportCases).not.toHaveBeenCalled();
    const note = 'Four or five digits filed under no carrier, which no carrier answered for: too short a number for detection to learn its shape.';
    expect(client.ignoreReplayedTrackingSupportCases).toHaveBeenCalledExactlyOnceWith('v1', [
      { id: 'case-four', note, revision: expect.any(Object) }, { id: 'case-five', note, revision: expect.any(Object) }]);
  });

  it('closes a case only as replay read it', async () => {
    const client = fakeClient();
    const read = { configured_carrier: 'unknown', direct_verified_carrier: null, last_outcome: 'waiting', reasons: ['unknown_shape'],
      last_seen: '2026-11-18T21:40:00.123456+00:00', seen_count: 3 };
    client.listOpenTrackingSupportCases.mockResolvedValue([{ id: 'case-pickup', tracking_number: '204617', ...read }]);
    await replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1');
    expect(client.ignoreReplayedTrackingSupportCases).toHaveBeenCalledExactlyOnceWith('v1', [expect.objectContaining({ id: 'case-pickup', revision: read })]);
  });

  it('ignores a case only its carrier could confirm once every parcel with the number has finished', async () => {
    const client = fakeClient();
    client.listOpenTrackingSupportCases.mockResolvedValue([
      { id: 'case-delivered', tracking_number: '123456789012', configured_carrier: 'fedex', reasons: ['ambiguous_shape'] },
      { id: 'case-saved-twice', tracking_number: '123456789023', configured_carrier: 'fedex', reasons: ['ambiguous_shape'] },
      { id: 'case-deleted', tracking_number: '123456789001', configured_carrier: 'fedex', reasons: ['ambiguous_shape'] },
      // Detection could still learn these: they stay open.
      { id: 'case-unknown', tracking_number: '123456789012', configured_carrier: 'unknown', reasons: ['ambiguous_shape'] },
      { id: 'case-adapter', tracking_number: 'ZZTEST1234', configured_carrier: 'shipup', reasons: ['unknown_shape', 'no_direct_adapter'] },
      // A shape detection offers only other carriers for, delivered after its carrier tracked it.
      { id: 'case-not-offered', tracking_number: 'HL123456789RV', configured_carrier: 'dhl',
        direct_verified_carrier: 'dhl', reasons: ['ambiguous_shape'] },
    ]);
    client.trackingNumberStages.mockResolvedValue(new Map([
      ['123456789012', ['delivered']], ['123456789023', ['delivered', 'in_transit']], ['HL123456789RV', ['delivered']],
    ]));
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1'))
      .resolves.toMatchObject({ cases_replayed: 6, cases_ignored: 1 });
    expect(client.trackingNumberStages).toHaveBeenCalledExactlyOnceWith(['123456789012', '123456789023', '123456789001']);
    expect(client.ignoreReplayedTrackingSupportCases).toHaveBeenCalledExactlyOnceWith('v1', [{ id: 'case-delivered',
      note: 'Its parcel was delivered before fedex, one of the carriers its shape fits, confirmed the number directly: no check is left to confirm it.', revision: expect.any(Object) }]);
  });

  it('ignores a case whose parcels are all one-off lookups that left the schedule before anyone answered', async () => {
    const client = fakeClient();
    const lookup = (values: JsonObject = {}): JsonObject => ({ one_off: true, carrier: 'unknown', current_stage: 'pending',
      created_at: '2026-09-10T05:00:00Z', carrier_data: {}, ...values });
    client.listOpenTrackingSupportCases.mockResolvedValue(['unseen', 'recent', 'account', 'answered', 'deleted', 'alerted'].map((name, index) => ({
      id: `case-${name}`, tracking_number: `12345678900${index}`, configured_carrier: 'unknown', reasons: ['ambiguous_shape', 'recognition_unknown'],
      // The deleted parcel's last check had an answer.
      last_outcome: 'updated',
    })));
    client.trackingNumberParcels.mockResolvedValue(new Map([
      ['123456789000', [lookup(), lookup({ created_at: '2026-09-09T05:00:00Z', archived_at: '2026-09-09T06:00:00Z' }),
        // An alert keeps a lookup checked daily for 30 days after it was added, and only then.
        lookup({ created_at: '2026-08-01T05:00:00Z', parcel_links: [{ shared: true, parcel_link_alerts: [{ owner: false }] }] }),
        // Someone else's alert on a link that is not shared reaches nobody.
        lookup({ parcel_links: [{ shared: false, parcel_link_alerts: [{ owner: false }] }] })]],
      // Still in the schedule: added less than 6 hours ago.
      ['123456789001', [lookup({ created_at: '2026-09-10T07:00:00Z' })]],
      // An account's parcel is still checked.
      ['123456789002', [lookup(), lookup({ one_off: false })]],
      ['123456789003', [lookup({ carrier_data: { routing: { version: 1, last_success_at: '2026-09-10T06:00:00Z' } } })]],
      ['123456789005', [lookup({ parcel_links: [{ shared: false, parcel_link_alerts: [{ owner: true }] }] })]],
    ]));
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1', new Date('2026-09-10T12:00:00Z')))
      .resolves.toMatchObject({ cases_replayed: 6, cases_ignored: 1 });
    expect(client.trackingNumberParcels).toHaveBeenCalledExactlyOnceWith(
      ['123456789000', '123456789001', '123456789002', '123456789003', '123456789004', '123456789005']);
    expect(client.ignoreReplayedTrackingSupportCases).toHaveBeenCalledExactlyOnceWith('v1', [{ id: 'case-unseen',
      note: 'Every parcel with the number is a one-off lookup that left the schedule before any carrier or provider answered for it: no check is left to update the case.', revision: expect.any(Object) }]);
  });

  it('ignores a case a check opened before it filed the parcel under the carrier that tracked the number', async () => {
    const client = fakeClient();
    const filed = (number: string, carrier: string, confirmed: string | null): JsonObject => ({ tracking_number: number, one_off: true,
      carrier, current_stage: 'info_received', created_at: '2026-09-10T05:00:00Z',
      carrier_data: { routing: { version: 1, ...(confirmed ? { confirmed_carrier: confirmed, confirmed_number: number } : {}) } } });
    // Made-up 12-digit numbers: FedEx's check digit holds for the first two, so recognition asks FedEx only through a browser.
    client.listOpenTrackingSupportCases.mockResolvedValue(['314159265355', '123456789012', '271828182845'].map((number) => ({
      id: `case-${number}`, tracking_number: number, configured_carrier: 'unknown', reasons: ['ambiguous_shape'], last_outcome: 'unchanged',
    })));
    client.trackingNumberParcels.mockResolvedValue(new Map([
      ['314159265355', [filed('314159265355', 'fedex', 'fedex')]],
      // Filed under FedEx, which has not confirmed the number.
      ['123456789012', [filed('123456789012', 'fedex', null)]],
      // Filed under a carrier the shape does not fit, which tracked it: detection has the shape to learn.
      ['271828182845', [filed('271828182845', 'royal-mail', 'royal-mail')]],
    ]));
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1', new Date('2026-09-10T12:00:00Z')))
      .resolves.toMatchObject({ cases_replayed: 3, cases_ignored: 1 });
    expect(client.ignoreReplayedTrackingSupportCases).toHaveBeenCalledExactlyOnceWith('v1', [
      { id: 'case-314159265355', note: 'Its parcel was filed under fedex, one of the carriers its shape fits, once fedex tracked the number: no gap left.', revision: expect.any(Object) },
    ]);
  });

  it('ignores a case filed under the carrier that tracked the number when its shape fits that carrier', async () => {
    const client = fakeClient();
    const parcel = (number: string, carrier: string, confirmed: boolean, oneOff = true): JsonObject => ({ tracking_number: number,
      one_off: oneOff, carrier, current_stage: 'registered', created_at: '2026-09-10T05:00:00Z',
      carrier_data: { routing: { version: 1, ...(confirmed ? { confirmed_carrier: carrier, confirmed_number: number } : {}) } } });
    // Made-up 12-digit numbers: FedEx's check digit holds for the first two. Only announced, no parcel had a check that verifies a case.
    client.listOpenTrackingSupportCases.mockResolvedValue([['314159265355', 'fedex'], ['123456789012', 'fedex'], ['271828182845', 'royal-mail']]
      .map(([number, carrier]) => ({ id: `case-${number}`, tracking_number: number, configured_carrier: carrier,
        reasons: ['recognition_unknown'], last_outcome: 'unchanged' })));
    client.trackingNumberParcels.mockResolvedValue(new Map([
      // An account's parcel and a one-off lookup.
      ['314159265355', [parcel('314159265355', 'fedex', true, false), parcel('314159265355', 'fedex', true)]],
      // One of its parcels FedEx has not confirmed.
      ['123456789012', [parcel('123456789012', 'fedex', true), parcel('123456789012', 'fedex', false)]],
      // Filed under a carrier the shape does not fit, which tracked it: detection has the shape to learn.
      ['271828182845', [parcel('271828182845', 'royal-mail', true)]],
    ]));
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1', new Date('2026-09-10T12:00:00Z')))
      .resolves.toMatchObject({ cases_replayed: 3, cases_ignored: 1 });
    expect(client.ignoreReplayedTrackingSupportCases).toHaveBeenCalledExactlyOnceWith('v1', [
      { id: 'case-314159265355', note: 'Its parcel is filed under fedex, one of the carriers its shape fits, and fedex tracked the number: no gap left.', revision: expect.any(Object) },
    ]);
  });

  it('ignores an S10 case once the carrier it is filed under tracked the number, whichever post its suffix names', async () => {
    const client = fakeClient();
    const parcel = (number: string, carrier: string, confirmed: boolean): JsonObject => ({ tracking_number: number, one_off: true,
      carrier, current_stage: 'in_transit', created_at: '2026-09-10T05:00:00Z',
      carrier_data: { routing: { version: 1, ...(confirmed ? { confirmed_carrier: carrier, confirmed_number: number } : {}) } } });
    // Made-up S10 numbers with Lithuania's suffix: detection leaves them to international post.
    client.listOpenTrackingSupportCases.mockResolvedValue([['RA123456785LT', 'lietuvos-pastas'], ['RA876543216LT', 'lietuvos-pastas'],
      ['RA111111115LT', 'royal-mail']].map(([number, carrier]) => ({ id: `case-${number}`, tracking_number: number,
      configured_carrier: carrier, reasons: ['generic_postal'], last_outcome: 'unchanged' })));
    client.trackingNumberParcels.mockResolvedValue(new Map([
      ['RA123456785LT', [parcel('RA123456785LT', 'lietuvos-pastas', true)]],
      // Not confirmed yet.
      ['RA876543216LT', [parcel('RA876543216LT', 'lietuvos-pastas', false)]],
      // Filed under another post than its suffix names, which tracked it.
      ['RA111111115LT', [parcel('RA111111115LT', 'royal-mail', true)]],
    ]));
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1', new Date('2026-09-10T12:00:00Z')))
      .resolves.toMatchObject({ cases_replayed: 3, cases_ignored: 2 });
    expect(client.ignoreReplayedTrackingSupportCases).toHaveBeenCalledExactlyOnceWith('v1', [
      { id: 'case-RA123456785LT', note: 'Its parcel is filed under lietuvos-pastas, and lietuvos-pastas tracked this S10 number: no gap left.', revision: expect.any(Object) },
      { id: 'case-RA111111115LT', note: 'Its parcel is filed under royal-mail, and royal-mail tracked this S10 number: no gap left.', revision: expect.any(Object) },
    ]);
  });

  it('keeps a case open while detection offers only other carriers, though the carrier it is filed under tracked the number', async () => {
    const client = fakeClient();
    const parcel = (number: string, data: JsonObject): JsonObject => ({ tracking_number: number, one_off: true, carrier: 'seur',
      current_stage: 'in_transit', created_at: '2026-09-10T05:00:00Z', carrier_data: { ...data,
        routing: { version: 1, confirmed_carrier: 'seur', confirmed_number: number, ...(isRecord(data.routing) ? data.routing : {}) } } });
    // Made-up 12-digit numbers: several carriers issue the shape, SEUR not among those detection lists.
    const numbers = ['314159265355', '123456789012', '271828182845', '161803398874'];
    client.listOpenTrackingSupportCases.mockResolvedValue(numbers.map((number) => ({ id: `case-${number}`, tracking_number: number,
      configured_carrier: 'seur', reasons: ['ambiguous_shape'], last_outcome: 'unchanged' })));
    client.trackingNumberParcels.mockResolvedValue(new Map([
      // Swapped from no carrier, filed under the carrier a provider named, swapped from another carrier, and filed by its owner.
      ['314159265355', [parcel('314159265355', { auto_changed_from: 'unknown', auto_changed_to: 'seur' })]],
      ['123456789012', [parcel('123456789012', { routing: { discovered_carrier: 'seur' } })]],
      ['271828182845', [parcel('271828182845', { auto_changed_from: 'correos-express', auto_changed_to: 'seur' })]],
      ['161803398874', [parcel('161803398874', {})]],
    ]));
    // However routing or its owner filed the parcel: detection has the shape to learn.
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1', new Date('2026-09-10T12:00:00Z')))
      .resolves.toMatchObject({ cases_replayed: 4, cases_ignored: 0 });
    expect(client.ignoreReplayedTrackingSupportCases).not.toHaveBeenCalled();
  });

  it('ignores a case on a reference its carrier resolves to a barcode of its own that fits that carrier', async () => {
    const client = fakeClient();
    const supportCase = (number: string, carrier: string, verified: string | null): JsonObject => ({ id: `case-${number}`,
      tracking_number: number, configured_carrier: carrier, direct_verified_carrier: verified,
      reasons: ['unknown_shape', 'recognition_unknown'], last_outcome: 'unchanged' });
    const parcel = (number: string, barcode: string | null): JsonObject => ({ tracking_number: number, one_off: true,
      carrier: 'hermes-de', current_stage: 'accepted', created_at: '2026-09-10T05:00:00Z',
      carrier_data: { ...(barcode ? { canonical_tracking_number: barcode } : {}),
        routing: { version: 1, confirmed_carrier: 'hermes-de', confirmed_number: number } } });
    // Made-up references of a shape detection does not know, and 14-digit barcodes: only 90000000001000 holds Hermes Germany's check digit.
    client.listOpenTrackingSupportCases.mockResolvedValue([
      supportCase('ZZ31415926535897', 'hermes-de', 'hermes-de'),
      // A barcode Hermes's shape does not fit, and no barcode at all.
      supportCase('ZZ27182818284590', 'hermes-de', 'hermes-de'),
      supportCase('ZZ10009999999980', 'hermes-de', 'hermes-de'),
      // Filed under another carrier than its parcel.
      supportCase('ZZ19999999999980', 'dpd-de', 'dpd-de'),
    ]);
    client.trackingNumberParcels.mockResolvedValue(new Map([
      ['ZZ31415926535897', [parcel('ZZ31415926535897', '90000000001000')]],
      ['ZZ27182818284590', [parcel('ZZ27182818284590', '19999999999980')]],
      ['ZZ10009999999980', [parcel('ZZ10009999999980', null)]],
      ['ZZ19999999999980', [parcel('ZZ19999999999980', '90000000001000')]],
    ]));
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1', new Date('2026-09-10T12:00:00Z')))
      .resolves.toMatchObject({ cases_replayed: 4, cases_ignored: 1 });
    expect(client.ignoreReplayedTrackingSupportCases).toHaveBeenCalledExactlyOnceWith('v1', [{ id: 'case-ZZ31415926535897',
      note: 'hermes-de resolves the number to a barcode of its own, one its shape fits, and tracks that: no gap left.', revision: expect.any(Object) }]);
  });

  it('ignores a case whose parcels are gone once a check of one got no answer, not one only detection saw', async () => {
    const client = fakeClient();
    const unfiled = (name: string, index: number, values: JsonObject): JsonObject => ({
      id: `case-${name}`, tracking_number: `12345678900${index}`, configured_carrier: 'unknown', reasons: ['unknown_shape'], ...values,
    });
    client.listOpenTrackingSupportCases.mockResolvedValue([
      unfiled('unanswered', 0, { last_outcome: 'waiting' }),
      // The Add sheet's recognition alone saw it: detection could still learn the shape.
      unfiled('detection', 1, { last_outcome: 'detection_unknown' }),
      unfiled('answered', 2, { last_outcome: 'unchanged' }),
      unfiled('verified', 3, { last_outcome: 'waiting', direct_verified_carrier: 'fedex' }),
      // Its lookup is still followed.
      unfiled('saved', 4, { last_outcome: 'waiting' }),
    ]);
    client.trackingNumberParcels.mockResolvedValue(new Map([
      ['123456789004', [{ one_off: true, carrier: 'unknown', current_stage: 'pending', created_at: '2026-09-10T11:00:00Z', carrier_data: {} }]],
    ]));
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1', new Date('2026-09-10T12:00:00Z')))
      .resolves.toMatchObject({ cases_replayed: 5, cases_ignored: 1 });
    expect(client.ignoreReplayedTrackingSupportCases).toHaveBeenCalledExactlyOnceWith('v1', [{ id: 'case-unanswered',
      note: 'No parcel with the number is saved any more, and its last check got no answer for it: no check is left to update the case.', revision: expect.any(Object) }]);
  });

  it('fixes the resolved open cases once and records the outcome for the version', async () => {
    const client = fakeClient();
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1')).resolves.toEqual(SUMMARY);
    expect(client.claimTrackingReviewRun).toHaveBeenCalledExactlyOnceWith('v1', 600);
    expect(client.listOpenTrackingSupportCases).toHaveBeenCalledExactlyOnceWith(REPLAYED_CASES_AT_ONCE, null);
    expect(client.fixReplayedTrackingSupportCases).toHaveBeenCalledExactlyOnceWith('v1', [{
      id: 'case-royal', configured_carrier: 'royal-mail',
      note: 'Replay found no gap: detection names royal-mail with high confidence.',
    }]);
    expect(client.finishTrackingReviewRun).toHaveBeenCalledExactlyOnceWith('v1', SUMMARY);
  });

  it('reads every open case, some at a time, whatever it closes on the way', async () => {
    const client = fakeClient();
    const open = Array.from({ length: REPLAYED_CASES_AT_ONCE * 2 + 3 }, (_, index) => ({
      id: `case-${String(index).padStart(4, '0')}`, tracking_number: 'RR123456785GB', configured_carrier: 'royal-mail' }));
    client.listOpenTrackingSupportCases.mockImplementation(async (limit: number, after: string | null) =>
      open.filter(({ id }) => after === null || id > after).slice(0, limit));
    client.fixReplayedTrackingSupportCases.mockImplementation(async (_version: string, cases: unknown[]) => cases.length);
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1')).resolves
      .toMatchObject({ cases_replayed: open.length, cases_fixed: open.length });
    expect(client.listOpenTrackingSupportCases.mock.calls.map(([, after]) => after)).toEqual([null, 'case-0099', 'case-0199']);
    expect(client.fixReplayedTrackingSupportCases.mock.calls.flatMap(([, cases]) => cases.map(({ id }: { id: string }) => id)))
      .toEqual(open.map(({ id }) => id));
    expect(client.finishTrackingReviewRun).toHaveBeenCalledOnce();
  });

  it("closes the open wording the scraper's carrier maps stage or leave unmapped on purpose", async () => {
    const client = fakeClient();
    await replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1');
    expect(client.listOpenTrackingStatusObservations).toHaveBeenCalledExactlyOnceWith(MAX_REPLAYED_OBSERVATIONS);
    expect(client.closeTrackingStatusObservations.mock.calls).toEqual([
      ['v1', { resolution: 'ignored', note: HANDED, keys: ['1'.repeat(64)] }],
      ['v1', { resolution: 'mapped', note: 'The carrier status map gives it out_for_delivery.', keys: ['2'.repeat(64)] }],
      // A stage its sightings did not have says their stored scans may need a repair.
      ['v1', {
        resolution: 'mapped', note: 'The carrier status map gives it delivered; it was last seen as pending.',
        keys: ['3'.repeat(64)],
      }],
      ['v1', { resolution: 'ignored', note: NOTICE, keys: ['4'.repeat(64)] }],
      ['v1', {
        resolution: 'ignored', note: "The label of IN_TRANSIT, which DPD's map leaves unmapped on purpose.",
        keys: ['5'.repeat(64)],
      }],
    ]);
  });

  it('expires the carrier wording no check has shown for 8 days', async () => {
    const client = fakeClient();
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1', new Date('2026-09-10T12:00:00Z')))
      .resolves.toMatchObject({ observations_expired: 1 });
    expect(client.expireTrackingStatusObservations).toHaveBeenCalledExactlyOnceWith('v1', new Date('2026-09-02T12:00:00Z'));
    expect(client.expireTrackingStatusObservations.mock.invocationCallOrder[0])
      .toBeGreaterThan(client.closeTrackingStatusObservations.mock.invocationCallOrder.at(-1)!);
  });

  it('counts the rows a closing found still open, and closes nothing without an answer', async () => {
    const client = fakeClient();
    client.closeTrackingStatusObservations.mockResolvedValue(0);
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1')).resolves.toMatchObject({
      observations_replayed: 7, observations_mapped: 0, observations_ignored: 0,
    });
    client.listOpenTrackingStatusObservations.mockResolvedValue([observation('6', 'ctt', '99', 'estado interno 99')]);
    client.closeTrackingStatusObservations.mockClear();
    await replayReviewQueues(client as unknown as SupabaseServiceClient, 'v2');
    expect(client.closeTrackingStatusObservations).not.toHaveBeenCalled();
  });

  it('groups closings by resolution and note, and keeps only the gaps unless asked for mappings', () => {
    const handed = [observation('a', 'dpd', 'PARCEL_HANDED', 'parcel handed to dpd'),
      observation('b', 'dpd', 'IN_TRANSIT', 'paket unterwegs')];
    expect(statusMapClosings([...OPEN_OBSERVATIONS, ...handed])).toEqual([
      { resolution: 'ignored', note: HANDED, keys: ['1'.repeat(64), 'a'.repeat(64), 'b'.repeat(64)] },
      { resolution: 'ignored', note: NOTICE, keys: ['4'.repeat(64)] },
      { resolution: 'ignored', note: "The label of IN_TRANSIT, which DPD's map leaves unmapped on purpose.", keys: ['5'.repeat(64)] },
    ]);
    // Without a version, nothing says the wording was seen unmapped by this one.
    expect(statusMapClosings(OPEN_OBSERVATIONS, { mapped: true }).map(({ keys }) => keys[0]![0]))
      .toEqual(['1', '2', '3', '4', '5', '7']);
    expect(statusMapClosings([{ ...OPEN_OBSERVATIONS[1]!, observation_key: '' }], { mapped: true })).toEqual([]);
  });

  it('names no other stage when it closes a hand-over the universal map reads as accepted and the sync filed in transit', () => {
    const handover = { observation_key: 'h'.repeat(64), carrier: 'unknown', provider_code: null,
      description_normalized: 'parcel handed', chosen_stage: 'in_transit' };
    expect(statusMapClosings([handover], { mapped: true })).toEqual([
      { resolution: 'mapped', note: 'The carrier status map gives it accepted.', keys: ['h'.repeat(64)] },
    ]);
  });

  it('names no repair when it closes a scan its map stages that the scraper holds at pending on purpose', () => {
    const filed = { observation_key: 'f'.repeat(64), carrier: 'aliexpress', provider_code: 'CC_IM_START',
      description_normalized: 'import customs clearance started', chosen_stage: 'pending', stage_source: 'none' };
    expect(statusMapClosings([filed], { mapped: true })).toEqual([{ resolution: 'mapped',
      note: 'The carrier status map gives it customs; the scraper holds it at pending where it moves nothing.', keys: ['f'.repeat(64)] }]);
    expect(statusMapClosings([{ ...filed, stage_source: 'wording:provider' }], { mapped: true })).toEqual([{ resolution: 'mapped',
      note: 'The carrier status map gives it customs; it was last seen as pending.', keys: ['f'.repeat(64)] }]);
  });

  it('leaves the cases alone while another server replays them or once one did', async () => {
    for (const state of ['running', 'done'] as const) {
      const client = fakeClient([state]);
      await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1')).resolves.toBe(state);
      expect(client.listOpenTrackingSupportCases).not.toHaveBeenCalled();
      expect(client.finishTrackingReviewRun).not.toHaveBeenCalled();
    }
  });

  it('finishes a replay that resolved nothing without writing cases', async () => {
    const client = fakeClient();
    client.listOpenTrackingSupportCases.mockResolvedValue([
      { id: 'case-ambiguous', tracking_number: '123456789012', configured_carrier: 'fedex' },
    ]);
    await expect(replayReviewQueues(client as unknown as SupabaseServiceClient, 'v1'))
      .resolves.toMatchObject({ cases_replayed: 1, cases_fixed: 0 });
    expect(client.fixReplayedTrackingSupportCases).not.toHaveBeenCalled();
  });

  it('runs a minute after startup, waits for another server, and stops once done', async () => {
    vi.useFakeTimers();
    const logged = vi.spyOn(observability, 'logOperationalEvent').mockImplementation(() => undefined);
    const client = fakeClient(['running', 'claimed']);
    const replay = new ReviewQueueReplay(client as unknown as SupabaseServiceClient, 'v1');
    replay.start();
    replay.start();
    await vi.advanceTimersByTimeAsync(59_000);
    expect(client.claimTrackingReviewRun).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(client.claimTrackingReviewRun).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(5 * 60_000);
    expect(client.claimTrackingReviewRun).toHaveBeenCalledTimes(2);
    expect(logged).toHaveBeenCalledExactlyOnceWith('review_queues_replayed', { version: 'v1', ...SUMMARY });
    replay.start();
    await vi.advanceTimersByTimeAsync(60 * 60_000);
    expect(client.claimTrackingReviewRun).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('retries a failed replay, reporting it once and never a database outage', async () => {
    vi.useFakeTimers();
    const logged = vi.spyOn(observability, 'logOperationalEvent').mockImplementation(() => undefined);
    const captured = vi.spyOn(observability, 'captureOperationalError').mockReturnValue(null);
    const outage = new SupabaseError('Supabase request failed', 503);
    const client = fakeClient([outage, new Error('replay failed'), new Error('replay failed'), 'done']);
    const replay = new ReviewQueueReplay(client as unknown as SupabaseServiceClient, 'v1');
    replay.start();
    await vi.advanceTimersByTimeAsync(60_000 + 3 * 5 * 60_000);
    expect(client.claimTrackingReviewRun).toHaveBeenCalledTimes(4);
    expect(logged.mock.calls.filter(([event]) => event === 'review_queue_replay_failed')).toEqual([
      ['review_queue_replay_failed', { version: 'v1', error_type: 'SupabaseError' }, 'error'],
      ['review_queue_replay_failed', { version: 'v1', error_type: 'Error' }, 'error'],
      ['review_queue_replay_failed', { version: 'v1', error_type: 'Error' }, 'error'],
    ]);
    expect(captured).toHaveBeenCalledExactlyOnceWith(expect.any(Error), { component: 'review-queues', operation: 'replay' });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not run once stopped', async () => {
    vi.useFakeTimers();
    const client = fakeClient();
    const replay = new ReviewQueueReplay(client as unknown as SupabaseServiceClient, 'v1');
    replay.start();
    replay.stop();
    await vi.advanceTimersByTimeAsync(60 * 60_000);
    expect(client.claimTrackingReviewRun).not.toHaveBeenCalled();
  });
});
