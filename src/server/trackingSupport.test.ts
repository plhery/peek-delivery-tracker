import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CarrierResult } from 'universal-parcel-scraper';
import { retainDetectionSupport, trackingSupportContext, trackingSupportEvidence, trackingSupportGap, trackingSupportStart } from './trackingSupport';
import { SupabaseServiceClient } from './supabase';

// A UPS number its check digit confirms.
const number = '1Z0000000012345670';
const parcel = { tracking_number: number, carrier: 'ups' };
// Eight digits and the letter they give, found here and never written down: a made-up valid DNI could be a real person's.
const spanishDni = '27182818' + 'TRWAGMYFPDXBNJZSQVHLCKE'[27182818 % 23];
const progress: CarrierResult = {
  status: 'in_transit', current_stage: 'in_transit', last_update: '2026-09-10T11:00:00Z',
  events: [{ time: '2026-09-10T11:00:00Z', description: 'Departed facility', stage: 'in_transit' }],
};

describe('detection support retention', () => {
  afterEach(() => vi.restoreAllMocks());

  it('records choices separately from a number nobody recognizes, without direct verification', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const retain = vi.spyOn(client, 'recordTrackingSupportObservation').mockResolvedValue(undefined);
    await retainDetectionSupport(client, {
      trackingNumber: '12345678901231', carrier: 'unknown', recognized: ['dpd', 'hermes-de'],
    });
    expect(retain).toHaveBeenCalledExactlyOnceWith(
      '12345678901231', expect.objectContaining({ reasons: ['ambiguous_shape', 'recognition_choice'] }),
      { outcome: 'detection_choice' }, expect.any(Date), expect.stringMatching(/^detection:/),
    );
  });

  it('skips the start of a number the account saved, and records it when the check fails', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const retain = vi.spyOn(client, 'recordTrackingSupportObservation').mockResolvedValue(undefined);
    const saved = vi.spyOn(client, 'savedLongerTrackingNumber').mockResolvedValueOnce(true);
    const typing = { trackingNumber: 'ZZ001234', carrier: 'unknown' } as const;
    await retainDetectionSupport(client, typing, 'owner');
    expect(saved).toHaveBeenCalledExactlyOnceWith('owner', 'ZZ001234');
    expect(retain).not.toHaveBeenCalled();
    saved.mockResolvedValueOnce(false).mockRejectedValueOnce(new Error('database unavailable'));
    await retainDetectionSupport(client, typing, 'owner');
    await retainDetectionSupport(client, typing, 'owner');
    // Without an account there is nothing to check.
    await retainDetectionSupport(client, typing);
    expect(saved).toHaveBeenCalledTimes(3);
    expect(retain).toHaveBeenCalledTimes(3);
  });

  it('skips a pickup code', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const retain = vi.spyOn(client, 'recordTrackingSupportObservation').mockResolvedValue(undefined);
    await retainDetectionSupport(client, { trackingNumber: '204617', carrier: 'unknown' });
    expect(retain).not.toHaveBeenCalled();
  });

  it('skips a shop\'s order number unless carriers recognized it', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const retain = vi.spyOn(client, 'recordTrackingSupportObservation').mockResolvedValue(undefined);
    await retainDetectionSupport(client, { trackingNumber: '3071234567890123', carrier: 'unknown' });
    await retainDetectionSupport(client, { trackingNumber: '92830571946203817468', carrier: 'unknown', recognized: [] });
    expect(retain).not.toHaveBeenCalled();
    await retainDetectionSupport(client, { trackingNumber: '3071234567890123', carrier: 'unknown', recognized: ['tnt', 'dhl-ecommerce'] });
    expect(retain).toHaveBeenCalledOnce();
  });

  it('skips four or five digits unless carriers recognized them', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const retain = vi.spyOn(client, 'recordTrackingSupportObservation').mockResolvedValue(undefined);
    await retainDetectionSupport(client, { trackingNumber: '4821', carrier: 'unknown' });
    await retainDetectionSupport(client, { trackingNumber: '48213', carrier: 'unknown', recognized: [] });
    expect(retain).not.toHaveBeenCalled();
    await retainDetectionSupport(client, { trackingNumber: '48213', carrier: 'unknown', recognized: ['dpd', 'hermes-de'] });
    await retainDetectionSupport(client, { trackingNumber: '4821A', carrier: 'unknown' });
    expect(retain).toHaveBeenCalledTimes(2);
  });

  it('skips a Spanish DNI, a person\'s id no carrier issues', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const retain = vi.spyOn(client, 'recordTrackingSupportObservation').mockResolvedValue(undefined);
    await retainDetectionSupport(client, { trackingNumber: spanishDni, carrier: 'unknown' });
    expect(retain).not.toHaveBeenCalled();
    // Its checks open no case either, while the same digits with another letter do.
    expect(trackingSupportContext(spanishDni, 'unknown').reasons).not.toContain('unknown_shape');
    const other = spanishDni.slice(0, 8) + (spanishDni.endsWith('A') ? 'B' : 'A');
    expect(trackingSupportContext(other, 'unknown').reasons).toContain('unknown_shape');
  });

  it('logs the shape of the submitted number and the actual recognition candidates', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    vi.spyOn(client, 'recordTrackingSupportObservation').mockResolvedValue(undefined);
    await retainDetectionSupport(client, {
      trackingNumber: '0000000046', carrier: 'unknown', asked: ['relais-colis', 'tipsa'], unanswered: ['tipsa'],
    });
    expect(JSON.parse(log.mock.calls[0][0])).toMatchObject({
      event: 'carrier_detection_support', number_pattern: '10 digits', outcome: 'detection_unknown',
      asked_carriers: 'relais-colis,tipsa', unanswered_carriers: 'tipsa', recognized_carriers: '',
    });
  });
});

describe('a case held for a carrier recognition asks through a browser', () => {
  afterEach(() => vi.restoreAllMocks());

  // A 12-digit number: FedEx's shape, which recognition asks FedEx about only through a browser.
  it.each([
    { name: 'FedEx was not asked, as when a provider already tracks the number', asked: undefined, unanswered: undefined, held: true },
    { name: 'FedEx could not answer', asked: ['fedex'], unanswered: ['fedex'], held: true },
    { name: 'FedEx answered it does not know the number', asked: ['fedex'], unanswered: undefined, held: false },
  ] as const)('holds the case when $name: $held', async ({ asked, unanswered, held }) => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const retain = vi.spyOn(client, 'recordTrackingSupportObservation').mockResolvedValue(undefined);
    await retainDetectionSupport(client, { trackingNumber: '123456789012', carrier: 'unknown',
      ...(asked ? { asked: [...asked] } : {}), ...(unanswered ? { unanswered: [...unanswered] } : {}) });
    expect(retain.mock.calls[0][1].browser_pending).toBe(held || undefined);
  });

  it('counts the progress of a carrier that dates its scans by the day alone, up to today on its clock', () => {
    const parcel = { tracking_number: 'RR123456785CZ', carrier: 'ceska-posta' };
    const now = new Date('2026-12-18T09:00:00Z');
    const answer = (day: string) => ({ status: 'in_transit', current_stage: 'ready_for_pickup', last_update_local: day,
      events: [{ local_time: day, description: 'Item ready for pickup', stage: 'ready_for_pickup' }] }) as CarrierResult;
    expect(trackingSupportEvidence(parcel, answer('2026-12-16'), 'ceska-posta', 'updated', false, now).support_direct_progress).toBe(true);
    // A day still ahead there is no scan yet.
    expect(trackingSupportEvidence(parcel, answer('2026-12-19'), 'ceska-posta', 'updated', false, now).support_direct_progress).toBe(false);
  });

  it('settles it when such a carrier tracks the number directly and leaves no gap', () => {
    const fedex = { tracking_number: '123456789012', carrier: 'fedex' };
    expect(trackingSupportEvidence(fedex, progress, 'fedex', 'updated', false).support_settled).toBe(true);
    // DHL is asked over HTTP: its progress on a number recognition missed is a gap.
    expect(trackingSupportEvidence({ ...fedex, carrier: 'dhl' }, progress, 'dhl', 'updated', false).support_settled).toBe(false);
    // A number whose shape no rule claims stays a gap whoever tracks it.
    expect(trackingSupportEvidence({ tracking_number: 'ZZTEST1234', carrier: 'fedex' }, progress, 'fedex', 'updated', false)
      .support_settled).toBe(false);
    expect(trackingSupportEvidence(fedex, progress, 'fedex', 'waiting', false).support_settled).toBe(false);
  });
});

describe('tracking support context', () => {
  it('keeps an unknown shape visible even when a carrier was selected manually', () => {
    expect(trackingSupportContext('zz-test 1234', 'ups')).toEqual({
      tracking_number: 'ZZTEST1234', configured_carrier: 'ups',
      detection_carrier: 'unknown', detection_confidence: 'none',
      detection_candidates: [], reasons: ['unknown_shape'],
    });
  });

  it('gives six digits filed under no carrier no reason: a pickup code, not a shape detection misses', () => {
    expect(trackingSupportContext('204 617', 'unknown')).toMatchObject({ detection_carrier: 'unknown', reasons: [] });
    // A carrier picked by hand takes them as its number.
    expect(trackingSupportContext('204617', 'pannon-xp').reasons).toContain('unknown_shape');
    expect(trackingSupportContext('2046170', 'unknown').reasons).not.toEqual([]);
  });

  it('gives four or five digits filed under no carrier no reason, until a carrier is picked or answers for them', () => {
    for (const short of ['4821', '48 213']) {
      expect(trackingSupportContext(short, 'unknown')).toMatchObject({ detection_carrier: 'unknown', reasons: [] });
      expect(trackingSupportContext(short, 'pannon-xp').reasons).toContain('unknown_shape');
      expect(trackingSupportContext(short, 'unknown', 'pannon-xp').reasons).toEqual(['unknown_shape']);
    }
    // A letter makes a shape detection could learn, and so does a seventh digit.
    expect(trackingSupportContext('4821A', 'unknown').reasons).toEqual(['unknown_shape']);
    expect(trackingSupportContext('4821305', 'unknown').reasons).not.toEqual([]);
  });

  it('gives a shop\'s order number no reason, filed under no carrier or under the shop, until a carrier answers for it', () => {
    // Synthetic: an AliExpress order number, which has as many digits as some carriers' numbers.
    const order = '3071234567890123';
    for (const carrier of ['unknown', 'aliexpress']) {
      expect(trackingSupportContext(order, carrier)).toMatchObject({ detection_carrier: 'unknown', reasons: [] });
      expect(trackingSupportGap(order, carrier, null)).toEqual({});
    }
    expect(trackingSupportContext('92830571946203817468', 'unknown').reasons).toEqual([]);
    // Another carrier picked by hand, or one that tracked the number, leaves its shape to learn.
    expect(trackingSupportContext(order, 'canada-post').reasons).toContain('carrier_mismatch');
    expect(trackingSupportContext(order, 'unknown', 'canada-post').reasons).toContain('ambiguous_shape');
    // So does a number of as many digits that is no shop's.
    expect(trackingSupportContext('4071234567890123', 'unknown').reasons).toContain('ambiguous_shape');
  });

  it('gives the token of an Amazon order\'s share link no unknown shape: the number comes from the link, not a label', () => {
    const token = ['C0FFEE00', 'DEADBEEF', '0C0FFEE0', 'DEADBEEF'].join('');
    expect(trackingSupportContext(token, 'amazon-order', 'amazon-order').reasons).toEqual([]);
    expect(trackingSupportContext(token, 'amazon-order').reasons).not.toContain('unknown_shape');
    // Filed under a carrier that prints its numbers, the same characters stay a shape detection misses.
    expect(trackingSupportContext(token, 'ups').reasons).toContain('unknown_shape');
  });

  it('records ambiguous numbers without treating a plausible selected carrier as a mismatch', () => {
    expect(trackingSupportContext('123456789012', 'fedex')).toMatchObject({
      detection_carrier: 'unknown', detection_confidence: 'low',
      detection_candidates: expect.arrayContaining(['fedex']), reasons: ['ambiguous_shape'],
    });
  });

  it('finds no ambiguity once the filed carrier, one of those the shape fits, tracked the number', () => {
    expect(trackingSupportContext('123456789012', 'fedex', 'fedex').reasons).toEqual([]);
    // Another carrier settles nothing.
    expect(trackingSupportContext('123456789012', 'fedex', 'dhl').reasons).toEqual(['ambiguous_shape']);
    expect(trackingSupportContext('zz-test 1234', 'ups', 'ups').reasons).toEqual(['unknown_shape']);
  });

  it('keeps an ambiguous shape open while detection offers only other carriers, though the filed carrier tracked it', () => {
    // A synthetic reference offered only to other carriers stays a gap after a direct answer.
    expect(trackingSupportContext('HL123456789RV', 'dhl')).toMatchObject({
      detection_carrier: 'unknown', detection_candidates: expect.not.arrayContaining(['dhl']),
      reasons: ['ambiguous_shape', 'carrier_mismatch'],
    });
    expect(trackingSupportContext('HL123456789RV', 'dhl', 'dhl').reasons).toEqual(['ambiguous_shape']);
    expect(trackingSupportGap('HL123456789RV', 'dhl', 'dhl')).toEqual({ support_gap_reason: 'ambiguous_shape' });
    expect(trackingSupportGap('HL123456789RV', 'dhl', null)).toEqual({ support_gap_reason: 'ambiguous_shape', support_carrier_mismatch: true });
  });

  it('leaves an ambiguous shape to the end of the check, which opens it only when the filed carrier did not confirm the number', () => {
    expect(trackingSupportStart('123456789012', 'fedex').reasons).toEqual([]);
    expect(trackingSupportStart('HL123456789RV', 'dhl').reasons).toEqual([]);
    expect(trackingSupportGap('123456789012', 'fedex', 'fedex')).toEqual({});
    expect(trackingSupportGap('123456789012', 'fedex', null)).toEqual({ support_gap_reason: 'ambiguous_shape' });
    // A parcel left under no carrier keeps it, whoever confirmed the number.
    expect(trackingSupportGap('123456789012', 'unknown', 'fedex')).toEqual({ support_gap_reason: 'ambiguous_shape' });
    expect(trackingSupportGap('ZZTEST1234', 'unknown', null)).toEqual({});
  });

  it('leaves a carrier the shape does not fit to the end of the check, which opens it only when nothing it fits confirmed the number', () => {
    // A destination post filed for an S10 item its own post confirms is where it belongs.
    expect(trackingSupportContext('RR123456785CN', 'montenegro-post').reasons).toContain('carrier_mismatch');
    expect(trackingSupportStart('RR123456785CN', 'montenegro-post').reasons).not.toContain('carrier_mismatch');
    expect(trackingSupportGap('RR123456785CN', 'montenegro-post', 'china-post')).not.toHaveProperty('support_carrier_mismatch');
    expect(trackingSupportGap('RR123456785CN', 'montenegro-post', 'montenegro-post')).not.toHaveProperty('support_carrier_mismatch');
    expect(trackingSupportGap('RR123456785CN', 'montenegro-post', null)).toMatchObject({ support_carrier_mismatch: true });
    // China Post down in the check leaves it undecided.
    expect(trackingSupportGap('RR123456785CN', 'montenegro-post', null, (carrier) => carrier === 'china-post'))
      .toMatchObject({ support_carrier_mismatch: true, support_gap_undecided: true });
  });

  it('leaves the gap undecided when a carrier that could settle it failed its lookup in the check', () => {
    const failed = (down: string[]) => (carrier: string) => down.includes(carrier);
    // A shape Janio and AliExpress both issue, filed under Janio, which was rate limited.
    expect(trackingSupportGap('JNCN000000000001', 'janio', null, failed(['janio'])))
      .toEqual({ support_gap_reason: 'ambiguous_shape', support_gap_undecided: true });
    // Filed under no carrier, any carrier of the shape could have settled it.
    expect(trackingSupportGap('JNCN000000000001', 'unknown', null, failed(['janio'])))
      .toEqual({ support_gap_reason: 'ambiguous_shape', support_gap_undecided: true });
    // The filed carrier answered and did not confirm it: another carrier's outage changes nothing.
    expect(trackingSupportGap('JNCN000000000001', 'janio', null, failed(['aliexpress']))).toEqual({ support_gap_reason: 'ambiguous_shape' });
    // A carrier the shape does not fit settles nothing.
    expect(trackingSupportGap('JNCN000000000001', 'unknown', null, failed(['usps']))).toEqual({ support_gap_reason: 'ambiguous_shape' });
    expect(trackingSupportGap('JNCN000000000001', 'janio', 'janio', failed(['janio']))).toEqual({});
  });

  it('keeps a generic postal match unresolved without assigning its issuer to a carrier', () => {
    expect(trackingSupportContext('CE123456785FI', 'intl-post')).toMatchObject({
      detection_carrier: 'intl-post', detection_confidence: 'high', reasons: ['generic_postal'],
    });
    expect(trackingSupportContext('CE123456785FI', 'royal-mail').reasons)
      .toEqual(['generic_postal']);
  });

  it('leaves no generic postal gap once the carrier the parcel is filed under tracked the number', () => {
    // The post its suffix names, or another carrier that carries S10 numbers.
    expect(trackingSupportContext('CE123456785FI', 'posti', 'posti').reasons).toEqual([]);
    expect(trackingSupportContext('CE123456785FI', 'royal-mail', 'royal-mail').reasons).toEqual([]);
    // Another carrier's confirmation leaves the filed one's gap.
    expect(trackingSupportContext('CE123456785FI', 'royal-mail', 'posti').reasons).toEqual(['generic_postal']);
    // A check settles it at its end, from the carrier it filed the parcel under and the one that confirmed the number.
    expect(trackingSupportStart('CE123456785FI', 'posti', null).reasons).toEqual([]);
    expect(trackingSupportGap('CE123456785FI', 'posti', 'posti')).toEqual({});
    expect(trackingSupportGap('CE123456785FI', 'posti', null)).toEqual({ support_gap_reason: 'generic_postal' });
    expect(trackingSupportGap('CE123456785FI', 'royal-mail', 'posti')).toEqual({ support_gap_reason: 'generic_postal' });
  });

  it('leaves a generic postal gap undecided while the filed carrier\'s lookup failed', () => {
    const failed = (carriers: string[]) => (carrier: string) => carriers.includes(carrier);
    expect(trackingSupportGap('RR123456785UZ', 'uzbekistan-post', null, failed(['uzbekistan-post'])))
      .toEqual({ support_gap_reason: 'generic_postal', support_gap_undecided: true });
    // Another carrier's outage changes nothing: the number is the filed carrier's to confirm.
    expect(trackingSupportGap('RR123456785UZ', 'uzbekistan-post', null, failed(['usps'])))
      .toEqual({ support_gap_reason: 'generic_postal' });
    expect(trackingSupportGap('RR123456785UZ', 'uzbekistan-post', 'uzbekistan-post', failed(['uzbekistan-post']))).toEqual({});
  });

  it('does not report a direct-adapter gap for Royal Mail', () => {
    expect(trackingSupportContext('RR123456785GB', 'royal-mail')).toMatchObject({
      detection_carrier: 'royal-mail', detection_confidence: 'high', reasons: [],
    });
  });

  it('records a carrier whose tracking still depends on providers', () => {
    expect(trackingSupportContext('ZZTEST1234', 'shipup')).toMatchObject({
      detection_carrier: 'unknown', reasons: ['unknown_shape', 'no_direct_adapter'],
    });
  });

  it('records no direct-adapter gap for a link-only carrier, which Peek reads from the shop\'s link by design', () => {
    expect(trackingSupportContext('PT1234567890', 'amazon-logistics')).toMatchObject({ detection_carrier: 'amazon-logistics', reasons: [] });
  });

  it('records no direct-adapter gap for a carrier with no tracker of its own, but any other gap', () => {
    expect(trackingSupportContext('YHC123456789012CN', 'tiptop')).toMatchObject({ detection_carrier: 'tiptop', reasons: [] });
    expect(trackingSupportContext('DHHL12345678CN', 'starintlship')).toMatchObject({ detection_carrier: 'starintlship', reasons: [] });
    expect(trackingSupportContext('JXCYI0123456789YQ', 'juxi-express')).toMatchObject({ detection_carrier: 'juxi-express', reasons: [] });
    expect(trackingSupportContext('ZZTEST1234', 'tiptop').reasons).toEqual(['unknown_shape']);
  });

  it('records a wrong selected carrier separately from the ambiguous shape', () => {
    expect(trackingSupportContext('HL123456789RV', 'dhl')).toMatchObject({
      detection_candidates: ['chronopost'], reasons: ['ambiguous_shape', 'carrier_mismatch'],
    });
  });

  it('takes Amazon Shipping for the Amazon Logistics number detection names', () => {
    expect(trackingSupportContext('ES1234567890', 'amazon-shipping')).toMatchObject({
      detection_carrier: 'amazon-logistics', reasons: [],
    });
  });

  it('finds no mismatch for a parcel its carrier or its local carrier tracked by this number', () => {
    // An origin's number that names its local carrier.
    const local = 'CNPRT12345678901234567890';
    expect(trackingSupportContext(local, 'aliexpress').reasons).toEqual(['carrier_mismatch']);
    expect(trackingSupportContext(local, 'aliexpress', 'aliexpress').reasons).toEqual([]);
    expect(trackingSupportContext(local, 'aliexpress', 'ecoscooting').reasons).toEqual([]);
    // Another carrier the number does not name proves nothing.
    expect(trackingSupportContext(local, 'aliexpress', 'dhl').reasons).toEqual(['carrier_mismatch']);
  });

  it('does not turn a recognized UPS shape into a format case when the carrier is unavailable', () => {
    expect(trackingSupportContext(number, 'ups')).toMatchObject({
      detection_carrier: 'ups', detection_confidence: 'high', reasons: [],
    });
  });
});

describe('tracking support evidence', () => {
  it.each(['updated', 'unchanged'])('verifies accepted direct progress with a source timestamp when %s', (outcome) => {
    expect(trackingSupportEvidence(parcel, progress, 'ups', outcome, false)).toEqual({
      support_lookup_number: number, support_provider: null, support_direct_progress: true, support_settled: true,
    });
  });

  it('keeps successful provider tracking from verifying a direct fix', () => {
    expect(trackingSupportEvidence(parcel, { ...progress, tracking_provider: 'Ship24' }, 'unknown', 'updated', false))
      .toEqual({ support_lookup_number: number, support_provider: 'Ship24', support_direct_progress: false, support_settled: false });
    expect(trackingSupportEvidence(parcel, { ...progress, tracking_provider: 'Ship24' }, 'ups', 'updated', false)
      .support_direct_progress).toBe(false);
  });

  it.each(['waiting', 'error', 'superseded'])('does not verify a direct result whose persistence outcome is %s', outcome => {
    expect(trackingSupportEvidence(parcel, progress, 'ups', outcome, false).support_direct_progress).toBe(false);
  });

  it('does not verify a label-only result, preserved summary, or undated progress', () => {
    const label: CarrierResult = {
      status: 'pending', current_stage: 'registered', last_update: '2026-09-10T11:00:00Z',
      events: [{ time: '2026-09-10T11:00:00Z', description: 'Label created', stage: 'registered' }],
    };
    expect(trackingSupportEvidence(parcel, label, 'ups', 'updated', false).support_direct_progress).toBe(false);
    expect(trackingSupportEvidence(parcel, progress, 'ups', 'updated', true).support_direct_progress).toBe(false);
    expect(trackingSupportEvidence(parcel, { status: 'in_transit', current_stage: 'in_transit' }, 'ups', 'updated', false)
      .support_direct_progress).toBe(false);
  });

  it('counts persisted Royal Mail history as direct progress', () => {
    const royalParcel = { tracking_number: 'RR123456785GB', carrier: 'royal-mail' };
    expect(trackingSupportEvidence(royalParcel, progress, 'royal-mail', 'updated', false)).toEqual({
      support_lookup_number: royalParcel.tracking_number, support_provider: null, support_direct_progress: true, support_settled: true,
    });
  });

  it('does not count a universal-only carrier as a direct fix without a provider label', () => {
    expect(trackingSupportEvidence(parcel, progress, 'intl-post', 'updated', false).support_direct_progress).toBe(false);
  });

  it('binds handoff evidence to the delivery number so it cannot verify the original number', () => {
    const deliveryNumber = '990000000000000001';
    const handoff = {
      original_carrier: 'ups', active_tracking_carrier: 'swiss-post', active_tracking_number: deliveryNumber,
    };
    for (const [input, result] of [
      [parcel, { ...progress, ...handoff }],
      [{ ...parcel, carrier_data: handoff }, progress],
    ] as const) {
      const evidence = trackingSupportEvidence(input, result, 'swiss-post', 'updated', false);
      expect(evidence).toEqual({
        support_lookup_number: deliveryNumber, support_provider: null, support_direct_progress: true, support_settled: true,
      });
      expect(evidence.support_lookup_number).not.toBe(input.tracking_number);
    }
  });
});
