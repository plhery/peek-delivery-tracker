import { DateTime } from 'luxon';
import { describe, expect, it, vi } from 'vitest';
import type { JsonObject } from './types';
import { datedObservations, filledPlaceholders, handedOverTwins, heldPastFirstStored, misdatedCopies, placelessScans, placesConflict, placeWords, requalifiedPlaces, restatedIdentities, restatedMinutes, retimedScans, rewordedScans, rezonedScans, sameDayScans, sameInstantIdentities, sharedNetworkCopies, sharedScans, storedTwins, strippedMarkup, relayedScans, supersededSnapshots, withHeldClocks, withIdentities, withoutCopyDrift, withStatedClocks } from './eventIdentity';

// New events carry the sync's ISO spelling; stored rows come back from
// PostgREST with an explicit +00:00 offset. Both name the same instant.
// A universal scan names its provider, as the sync's do.
const scan = (id: string, occurredAt: string, description = 'Scan', stage?: string) => ({
  package_id: 'package-1', provider_event_id: id, occurred_at: occurredAt, description, ...(stage ? { stage } : {}),
  ...(id.startsWith('unknown:') ? { raw_data: { universal_provider: 'Ordertracker' } } : {}),
});
const row = (id: string, occurredAt: string, description?: string, stage?: string) => ({
  provider_event_id: id, occurred_at: occurredAt,
  ...(description === undefined ? {} : { description }), ...(stage ? { stage } : {}),
});
const pairs = (map: ReadonlyMap<string, string>) => [...map].sort(([left], [right]) => left.localeCompare(right));

describe('same-instant identity reuse', () => {
  it.each(['unknown', 'swiss-post'])('enriches distinct %s scans sharing an instant without duplicating their identities', (source) => {
    const at = '2026-07-11T18:05:00Z';
    const saved = ['Arrived at sorting centre', 'Departed sorting centre'].map((description, i) => ({
      ...row(`${source}:old-${i}`, at, description, 'in_transit'), location: null,
      raw_data: { provider_code: `SCAN-${i}` },
    }));
    const incoming = saved.map((item, i) => ({
      ...item, provider_event_id: `${source}:located-${i}`, location: 'Example City, France',
    }));
    const expected = incoming.map((item, i) => [item.provider_event_id, saved[i]!.provider_event_id]);
    expect([...sameInstantIdentities(incoming, saved, source)]).toEqual(expected);
    expect([...sameInstantIdentities(incoming, saved.map((item) => ({ ...item, location: 'Example City, France' })), source)])
      .toEqual(expected);
    expect(sameInstantIdentities([incoming[0]!], [saved[0]!, { ...saved[0]!, provider_event_id: `${source}:duplicate` }], source).size)
      .toBe(0);
    expect(sameInstantIdentities([incoming[0]!, { ...incoming[0]!, provider_event_id: `${source}:duplicate` }], [saved[0]!], source).size)
      .toBe(0);
    for (const different of [
      { ...saved[0]!, stage: 'out_for_delivery' },
      { ...saved[0]!, location: 'Another City, France' },
      { ...saved[0]!, observed_without_provider_timestamp: true },
    ]) expect(sameInstantIdentities([incoming[0]!], [different], source).size).toBe(0);
    if (source === 'swiss-post') {
      expect(sameInstantIdentities([incoming[0]!], [{ ...saved[0]!, raw_data: { provider_code: 'OTHER' } }], source).size).toBe(0);
    }
  });

  it("rewords a Swiss Post scan in its owner's language on the row it was stored with", () => {
    const at = '2026-07-11T18:05:00Z';
    const saved = { ...row('swiss-post:english', at, 'Arrived at the sorting centre', 'in_transit'), location: 'Example City',
      raw_data: { provider_code: 'SORT' } };
    const incoming = { ...scan('swiss-post:french', at, 'Arrivée au centre de tri', 'in_transit'), location: 'Example City',
      raw_data: { provider_code: 'SORT' } };
    expect([...sameInstantIdentities([incoming], [saved], 'swiss-post')]).toEqual([['swiss-post:french', 'swiss-post:english']]);
    for (const different of [
      { ...saved, location: 'Another City' },
      { ...saved, raw_data: { provider_code: 'OTHER' } },
      { ...saved, description: 'Arrived at the sorting centre — Revocation' },
    ]) expect(sameInstantIdentities([incoming], [different], 'swiss-post').size).toBe(0);
  });

  it('updates a UPS scan when its location is filled in', () => {
    const at = '2026-07-11T18:05:00Z';
    const saved = { ...row('ups:without-location', at, 'Package collected', 'accepted'), location: null };
    const incoming = { ...scan('ups:with-location', at, 'Package collected', 'accepted'), location: 'Example City, France' };
    expect([...sameInstantIdentities([incoming], [saved], 'ups')])
      .toEqual([['ups:with-location', 'ups:without-location']]);
    for (const different of [
      { ...saved, description: 'Package departed' },
      { ...saved, stage: 'in_transit' },
      { ...saved, location: 'Another City, France' },
      { ...saved, observed_without_provider_timestamp: true },
      { ...saved, provider_event_id: 'unknown:without-location' },
    ]) expect(sameInstantIdentities([incoming], [different], 'ups').size).toBe(0);
    expect(sameInstantIdentities([incoming], [saved, { ...saved, provider_event_id: 'ups:another' }], 'ups').size).toBe(0);
    expect(sameInstantIdentities([incoming, { ...incoming, provider_event_id: 'ups:departure', description: 'Package departed' }],
      [saved], 'ups').size).toBe(0);
  });

  it('keeps an India Post scan restated at the same second and office on its saved identity', () => {
    const at = '2026-07-11T18:05:00Z';
    const incoming = { ...scan('india-post:closed', at, 'Bag Closed', 'in_transit'), location: 'Example GPO',
      raw_data: { provider_code: 'BagOpened' } };
    const saved = { ...row('india-post:bagged', at, 'Item bagged', 'in_transit'), location: 'Example GPO', provider_code: 'ItemBagged' };
    const expected = [['india-post:closed', 'india-post:bagged']];
    // MySpeedPost can change the event type as well as the wording of this scan.
    for (const code of ['BagOpened', 'ItemBagged', 'Unknown', '', undefined]) {
      expect([...sameInstantIdentities([incoming], [{ ...saved, provider_code: code }], 'india-post')]).toEqual(expected);
    }
    for (const location of ['Another GPO', '', undefined]) {
      expect(sameInstantIdentities([incoming], [{ ...saved, location }], 'india-post').size).toBe(0);
    }
    expect(sameInstantIdentities([incoming], [{ ...saved, occurred_at: '2026-07-11T18:05:01Z' }], 'india-post').size).toBe(0);
    expect(sameInstantIdentities([incoming], [saved, { ...saved, provider_event_id: 'india-post:another' }], 'india-post').size).toBe(0);
    expect(sameInstantIdentities([incoming, { ...incoming, provider_event_id: 'india-post:another-new' }], [saved], 'india-post').size).toBe(0);
    expect(sameInstantIdentities([incoming], [{ ...saved, provider_event_id: 'other:bagged' }], 'india-post').size).toBe(0);
  });

  it('matches same-second India Post scans by unique offices and leaves ambiguous offices separate', () => {
    const at = '2026-07-11T18:05:00Z';
    const saved = [
      { ...row('india-post:arrival', at, 'Item arrived'), location: 'Example GPO', provider_code: 'MailArrived' },
      { ...row('india-post:receipt', at, 'Item received'), location: 'Another GPO', provider_code: 'ItemReceived' },
    ];
    const incoming = saved.map(item => ({ ...item, provider_event_id: `${item.provider_event_id}-restated`,
      description: 'Restated scan', provider_code: undefined, raw_data: { provider_code: 'MailArrived' } }));
    const expected = [
      ['india-post:arrival-restated', 'india-post:arrival'],
      ['india-post:receipt-restated', 'india-post:receipt'],
    ];
    expect(pairs(sameInstantIdentities(incoming, saved, 'india-post'))).toEqual(expected);
    expect([...sameInstantIdentities([incoming[0]!, saved[1]!], saved, 'india-post')]).toEqual([expected[0]]);
    expect([...sameInstantIdentities([incoming[0]!], saved, 'india-post')]).toEqual([expected[0]]);
    expect([...sameInstantIdentities(incoming, [...saved, { ...saved[0]!, provider_event_id: 'india-post:another-arrival' }], 'india-post')])
      .toEqual([expected[1]]);
    expect([...sameInstantIdentities([...incoming, { ...incoming[0]!, provider_event_id: 'india-post:another-new-arrival' }], saved, 'india-post')])
      .toEqual([expected[1]]);
    expect([...sameInstantIdentities([{ ...incoming[0]!, location: 'Changed GPO' }, incoming[1]!], saved, 'india-post')])
      .toEqual([expected[1]]);
    // Distinct event codes cannot disambiguate two rows at one second and office.
    const sameOffice = saved.map(item => ({ ...item, location: 'Same GPO' }));
    expect(sameInstantIdentities(incoming.map(item => ({ ...item, location: 'Same GPO' })), sameOffice, 'india-post').size).toBe(0);
  });
  it('gives each reworded scan the one stored identity at its instant', () => {
    const stored = [
      row('dpd:unverified-delivered', '2026-07-16T08:12:00+00:00'),
      row('dpd:unverified-out', '2026-07-16T04:10:45+00:00'),
    ];
    const events = [
      scan('dpd:verified-delivered', '2026-07-16T08:12:00Z', 'Your parcel has been delivered successfully'),
      scan('dpd:verified-out', '2026-07-16T04:10:45Z', 'Your parcel is out for delivery'),
      // Only the verified reply lists the customs scan: nothing to take over.
      scan('dpd:verified-customs', '2026-07-15T14:30:00Z', 'Your parcel cleared customs successfully'),
    ];

    const reused = sameInstantIdentities(events, stored, 'dpd');

    expect([...reused]).toEqual([
      ['dpd:verified-delivered', 'dpd:unverified-delivered'],
      ['dpd:verified-out', 'dpd:unverified-out'],
    ]);
    expect(withIdentities(events, reused).map((event) => event.provider_event_id)).toEqual([
      'dpd:unverified-delivered', 'dpd:unverified-out', 'dpd:verified-customs',
    ]);
    // The computed events are left as they were.
    expect(events[0]?.provider_event_id).toBe('dpd:verified-delivered');
  });

  it('takes over a universal provider copy of the same scan', () => {
    expect([...sameInstantIdentities(
      [scan('dpd:delivered', '2026-07-16T08:12:00Z')],
      [row('unknown:ship24-delivered', '2026-07-16T08:12:00+00:00')],
      'dpd',
    )]).toEqual([['dpd:delivered', 'unknown:ship24-delivered']]);
  });

  it('reuses nothing when an instant has several candidates or several new scans', () => {
    const instant = '2026-07-16T08:12:00Z';
    expect(sameInstantIdentities(
      [scan('dpd:new', instant)],
      [row('dpd:unverified', instant), row('unknown:universal', instant)],
      'dpd',
    ).size).toBe(0);
    expect(sameInstantIdentities(
      [scan('dpd:new-a', instant), scan('dpd:new-b', instant)],
      [row('dpd:unverified', instant)],
      'dpd',
    ).size).toBe(0);
    // A scan listed twice is two new scans at one instant, never one identity twice.
    expect(sameInstantIdentities(
      [scan('dpd:twice', instant), scan('dpd:twice', instant)],
      [row('dpd:unverified', instant)],
      'dpd',
    ).size).toBe(0);
  });

  it('never takes over another carrier or the app', () => {
    const instant = '2026-07-16T08:12:00Z';
    const others = [row('swiss-post:scan', instant), row('app:registered', instant), row('dpd-fr:scan', instant)];
    expect(sameInstantIdentities([scan('dpd:new', instant)], others, 'dpd').size).toBe(0);
    // They are not candidates, so they do not make a DPD candidate ambiguous either.
    expect([...sameInstantIdentities([scan('dpd:new', instant)], [...others, row('dpd:old', instant)], 'dpd')])
      .toEqual([['dpd:new', 'dpd:old']]);
    // Another carrier's scan in a merged batch never takes a DPD identity.
    expect(sameInstantIdentities([scan('dhl:origin', instant)], [row('dpd:old', instant)], 'dpd').size).toBe(0);
  });

  it('does not reuse an observation as a carrier scan identity', () => {
    const instant = '2026-07-16T08:12:00Z';
    const observed = { ...row('dpd:observed', instant, 'Delivered'),
      raw_data: { observed_without_provider_timestamp: true } };
    expect(sameInstantIdentities([scan('dpd:dated', instant, 'Delivered')], [observed], 'dpd').size).toBe(0);
    const incomingObservation = { ...scan('dpd:observed', instant, 'Delivered'),
      raw_data: { observed_without_provider_timestamp: true } };
    expect(sameInstantIdentities([incomingObservation], [row('dpd:dated', instant, 'Delivered')], 'dpd').size).toBe(0);
  });

  it('only applies to a source that opted in', () => {
    const instant = '2026-07-16T08:12:00Z';
    for (const source of ['unknown', 'gls-ch', 'swiss-post']) {
      expect(sameInstantIdentities(
        [scan(`${source}:new`, instant)],
        [row(`${source}:old`, instant), row('dpd:old', instant)],
        source,
      ).size).toBe(0);
    }
  });

  it('keeps an identity that is already stored and never hands it to another scan', () => {
    const instant = '2026-07-16T08:12:00Z';
    const stored = [row('dpd:same', instant), row('unknown:universal', '2026-07-16T04:10:45Z')];
    // The scan whose identity is stored keeps it; the new scan beside it
    // finds no unclaimed candidate at that instant.
    expect(sameInstantIdentities(
      [scan('dpd:same', instant), scan('dpd:reworded', instant)],
      stored,
      'dpd',
    ).size).toBe(0);
    // A stored identity another event of the batch carries is not free, even
    // when that event sits at another instant.
    expect(sameInstantIdentities(
      [scan('dpd:reworded', '2026-07-16T04:10:45Z'), scan('unknown:universal', '2026-07-16T09:00:00Z')],
      stored,
      'dpd',
    ).size).toBe(0);
  });

  it('matches the exact instant only', () => {
    const stored = [row('dpd:unverified', '2026-07-16T08:12:00+00:00')];
    for (const occurredAt of ['2026-07-16T08:12:01Z', '2026-07-16T08:12:00.001Z', '2026-07-16T10:12:00Z', 'not a time']) {
      expect(sameInstantIdentities([scan('dpd:new', occurredAt)], stored, 'dpd').size).toBe(0);
    }
    expect(sameInstantIdentities([scan('dpd:new', '2026-07-16T10:12:00+02:00')], stored, 'dpd').size).toBe(1);
  });
});

describe('scans a source once read on one zone\'s clock', () => {
  // La Poste's 07:50 in Paris, relayed by India Post as India's 07:50 (02:20 UTC).
  const location = 'EXAMPLE EXCHANGE OFFICE 999001';
  const labelled = { provider_event_id: 'india-post:labelled', occurred_at: '2026-07-14T02:20:00+00:00',
    time: '2026-07-14T02:20:00Z', stage: 'in_transit', description: 'Item Received', location, provider_code: 'ItemReceived' };
  const abroad = { package_id: 'package-1', provider_event_id: 'india-post:abroad', occurred_at: '2026-07-14T05:50:00.000Z',
    stage: 'in_transit', description: 'Item received at office of exchange (Inb)', location,
    raw_data: { time: '2026-07-14T07:50:00+02:00', provider_code: 'ItemReceived' } };
  // The same scan stored on its own clock, and a reply that reads it as labelled again.
  const own = { ...labelled, provider_event_id: 'india-post:own', occurred_at: '2026-07-14T05:50:00+00:00', time: '2026-07-14T07:50:00+02:00' };
  const relabelled = { ...abroad, provider_event_id: 'india-post:relabelled', occurred_at: '2026-07-14T02:20:00.000Z',
    raw_data: { time: '2026-07-14T02:20:00Z', provider_code: 'ItemReceived' } };

  it('moves the stored row to the scan\'s own clock in place, and back, whatever the wording', () => {
    expect([...sameInstantIdentities([abroad], [labelled], 'india-post')]).toEqual([['india-post:abroad', 'india-post:labelled']]);
    expect([...sameInstantIdentities([relabelled], [own], 'india-post')]).toEqual([['india-post:relabelled', 'india-post:own']]);
    // A stored row without its time string is read as labelled.
    expect(sameInstantIdentities([abroad], [{ ...labelled, time: undefined }], 'india-post').size).toBe(1);
    // Under a zero offset of its own too.
    const london = { ...abroad, occurred_at: '2026-07-14T07:50:00.000Z', raw_data: { ...abroad.raw_data, time: '2026-07-14T07:50:00+00:00' } };
    expect(sameInstantIdentities([london], [labelled], 'india-post').size).toBe(1);
  });

  it('needs the same provider code, location and wall clock, and a row no scan of the batch carries', () => {
    for (const different of [
      { ...labelled, provider_code: 'ItemDispatched' },
      { ...labelled, provider_code: undefined },
      { ...labelled, location: 'ANOTHER EXCHANGE OFFICE 999001' },
      { ...labelled, occurred_at: '2026-07-14T02:21:00+00:00', time: '2026-07-14T02:21:00Z' },
      { ...labelled, observed_without_provider_timestamp: true },
      { ...labelled, provider_event_id: 'unknown:labelled' },
    ]) expect(sameInstantIdentities([abroad], [different], 'india-post').size).toBe(0);
    const unknownCode = { ...abroad, raw_data: { ...abroad.raw_data, provider_code: 'Unknown' } };
    expect(sameInstantIdentities([unknownCode], [{ ...labelled, provider_code: 'Unknown' }], 'india-post').size).toBe(0);
    expect(sameInstantIdentities([abroad, { ...labelled, package_id: 'package-1' }], [labelled], 'india-post').size).toBe(0);
    // Two scans both labelled, 5 h 30 apart, are two scans.
    const later = { ...relabelled, provider_event_id: 'india-post:later', occurred_at: '2026-07-14T07:50:00.000Z',
      raw_data: { time: '2026-07-14T07:50:00Z', provider_code: 'ItemReceived' } };
    expect(sameInstantIdentities([later], [labelled], 'india-post').size).toBe(0);
    // An offset that is the zone's own is a label.
    const indian = { ...abroad, occurred_at: '2026-07-14T02:20:00.000Z', raw_data: { ...abroad.raw_data, time: '2026-07-14T07:50:00+05:30' } };
    expect(sameInstantIdentities([indian], [{ ...labelled, occurred_at: '2026-07-13T20:50:00+00:00', time: '2026-07-13T20:50:00Z' }], 'india-post').size).toBe(0);
  });

  it('matches a scan and a row that carry no code by their wording instead', () => {
    // Posti's copies of an origin post's scans carry no code.
    const uncoded = { ...labelled, provider_code: undefined };
    const scan = { ...abroad, description: ' item  RECEIVED', raw_data: { time: abroad.raw_data.time } };
    expect([...sameInstantIdentities([scan], [uncoded], 'india-post')]).toEqual([['india-post:abroad', 'india-post:labelled']]);
    expect(sameInstantIdentities([{ ...scan, description: 'Item dispatched' }], [uncoded], 'india-post').size).toBe(0);
    expect(sameInstantIdentities([{ ...scan, description: '' }], [{ ...uncoded, description: '' }], 'india-post').size).toBe(0);
    // A code on one side only is no match.
    expect(sameInstantIdentities([scan], [{ ...uncoded, description: 'Item Received', provider_code: 'ItemReceived' }], 'india-post').size).toBe(0);
  });

  it('keeps ambiguous scans and rows unmatched, and other sources out', () => {
    expect(sameInstantIdentities([abroad], [labelled, { ...labelled, provider_event_id: 'india-post:twin' }], 'india-post').size).toBe(0);
    expect(sameInstantIdentities([abroad, { ...abroad, provider_event_id: 'india-post:twin' }], [labelled], 'india-post').size).toBe(0);
    const dpd = (row: Record<string, unknown>) => ({ ...row, provider_event_id: String(row.provider_event_id).replace('india-post', 'dpd') });
    expect(sameInstantIdentities([dpd(abroad)], [dpd(labelled)], 'dpd').size).toBe(0);
  });

  it('leaves the same-instant match first', () => {
    expect([...sameInstantIdentities([abroad], [labelled, own], 'india-post')]).toEqual([['india-post:abroad', 'india-post:own']]);
  });
});

describe('a wall-clock take-over past when the row was first stored', () => {
  // USPS reads a label's wall clock in UTC, and read later on Pacific time: 8 h after Peek stored the scan.
  const description = 'Shipping Label Created, USPS Awaiting Item';
  const location = 'EXAMPLE CITY, CA 90000';
  const row = { provider_event_id: 'usps:label-utc', occurred_at: '2026-11-04T04:41:00+00:00', time: '2026-11-04T04:41:00Z',
    stage: 'registered', description, location, created_at: '2026-11-04T05:04:16.173+00:00' };
  const pacific = { package_id: 'package-1', provider_event_id: 'usps:label-pacific', occurred_at: '2026-11-04T12:41:00.000Z',
    stage: 'registered', description, location, raw_data: { time: '2026-11-04T04:41:00-08:00', local_time: '2026-11-04T04:41:00',
      time_zone_basis: 'carrier', stage: 'registered' } };
  const takeOver = (scan: JsonObject, stored: JsonObject, carrier = 'usps') => {
    const held = new Map<string, string>();
    const reused = sameInstantIdentities([scan], [stored], carrier, held);
    return { reused, held, persisted: withHeldClocks([scan], [stored], reused, held) };
  };

  it('takes the row over at the row\'s time, its clock keys with it', () => {
    const { reused, held, persisted } = takeOver(pacific, row);
    expect([...reused]).toEqual([['usps:label-pacific', 'usps:label-utc']]);
    expect([...held]).toEqual([['usps:label-pacific', 'usps:label-utc']]);
    expect(persisted).toEqual([{ ...pacific, occurred_at: '2026-11-04T04:41:00Z',
      raw_data: { time: '2026-11-04T04:41:00Z', stage: 'registered' } }]);
    // A scan India Post's labelled clock would move past when its row was stored, too.
    const labelled = { provider_event_id: 'india-post:labelled', occurred_at: '2026-07-14T02:20:00+00:00', time: '2026-07-14T02:20:00Z',
      stage: 'in_transit', description: 'Item Received', location: 'EXAMPLE EXCHANGE OFFICE 999001', provider_code: 'ItemReceived' };
    const abroad = { package_id: 'package-1', provider_event_id: 'india-post:abroad', occurred_at: '2026-07-14T05:50:00.000Z',
      stage: 'in_transit', description: 'Item received at office of exchange (Inb)', location: labelled.location,
      raw_data: { time: '2026-07-14T07:50:00+02:00', provider_code: 'ItemReceived' } };
    expect(takeOver(abroad, { ...labelled, created_at: '2026-07-14T02:30:00+00:00' }, 'india-post').persisted)
      .toEqual([{ ...abroad, occurred_at: '2026-07-14T02:20:00Z', raw_data: { time: '2026-07-14T02:20:00Z', provider_code: 'ItemReceived' } }]);
    expect(takeOver(abroad, { ...labelled, created_at: '2026-07-15T09:00:00+00:00' }, 'india-post').persisted).toEqual([abroad]);
    // The zone the scraper names for a clock goes with it: the row's, or none, never the scan's beside the row's time.
    const zoned = { ...pacific, raw_data: { ...pacific.raw_data, time_zone: 'America/Los_Angeles' } };
    expect(takeOver(zoned, { ...row, time_zone: 'UTC', time_zone_basis: 'carrier' }).persisted[0]!.raw_data)
      .toEqual({ time: '2026-11-04T04:41:00Z', time_zone: 'UTC', time_zone_basis: 'carrier', stage: 'registered' });
    expect(takeOver(zoned, row).persisted[0]!.raw_data).toEqual({ time: '2026-11-04T04:41:00Z', stage: 'registered' });
  });

  it('moves the row within the clocks\' skew of when it was first stored, earlier, or when that is unknown', () => {
    for (const stored of [{ ...row, created_at: '2026-11-04T12:37:00+00:00' }, { ...row, created_at: '2026-11-04T13:00:00Z' },
      { ...row, created_at: undefined }, { ...row, created_at: 'never' }]) {
      const { reused, held, persisted } = takeOver(pacific, stored);
      expect(reused.size).toBe(1);
      expect(held.size).toBe(0);
      expect(persisted).toEqual([pacific]);
    }
    // A row a take-over moved past when it was stored goes back to the earlier clock.
    const moved = { ...row, occurred_at: '2026-11-04T12:41:00+00:00', time: '2026-11-04T04:41:00-08:00' };
    const utc = { ...pacific, provider_event_id: 'usps:label-utc-scan', occurred_at: '2026-11-04T04:41:00.000Z', raw_data: { time: '2026-11-04T04:41:00Z' } };
    expect(takeOver(utc, moved)).toMatchObject({ held: new Map(), persisted: [utc] });
    expect(takeOver(utc, moved).reused.size).toBe(1);
  });

  it('leaves a scan on its own clock when it takes no row over, or another one', () => {
    const held = new Map([['usps:label-pacific', 'usps:label-utc']]);
    expect(withHeldClocks([pacific], [row], new Map(), held)).toEqual([pacific]);
    expect(withHeldClocks([pacific], [row], new Map([['usps:label-pacific', 'usps:other']]), held)).toEqual([pacific]);
    expect(withHeldClocks([pacific], [], new Map([['usps:label-pacific', 'usps:label-utc']]), held)).toEqual([pacific]);
  });
});

describe('a carrier\'s scan that takes over a provider\'s row past when the row was first stored', () => {
  // Ordertracker gave USPS's label at its UTC instant; USPS's own label row, read on the facility's clock, has its wall clock.
  const description = 'Shipping Label Created, USPS Awaiting Item';
  const location = 'EXAMPLE CITY, TX 75000';
  const copy = { provider_event_id: 'unknown:label', occurred_at: '2026-11-08T15:50:00+00:00', stage: 'registered', description, location,
    raw_data: { universal_provider: 'Ordertracker', time: '2026-11-08T15:50:00.000Z' }, created_at: '2026-11-08T21:04:00Z' };
  const own = { package_id: 'package-1', provider_event_id: 'usps:label', occurred_at: '2026-11-08T21:50:00.000Z', stage: 'registered',
    description, location, raw_data: { time: '2026-11-08T15:50:00-06:00', local_time: '2026-11-08T15:50:00', time_zone_basis: 'carrier' } };
  const takeOver = (stored: JsonObject) => {
    const shared = sharedScans([own], [stored]);
    return { reused: shared.reused, persisted: withHeldClocks([own], [stored], shared.reused, heldPastFirstStored([own], [stored], shared.reused)) };
  };

  it('keeps the row\'s time', () => {
    const { reused, persisted } = takeOver(copy);
    expect(pairs(reused)).toEqual([['usps:label', 'unknown:label']]);
    expect(persisted).toEqual([{ ...own, occurred_at: '2026-11-08T15:50:00Z', raw_data: { time: '2026-11-08T15:50:00.000Z' } }]);
  });

  it('moves the row to the scan\'s time stored after it, or when that is unknown', () => {
    for (const stored of [{ ...copy, created_at: '2026-11-08T21:47:00Z' }, { ...copy, created_at: undefined }]) {
      const { reused, persisted } = takeOver(stored);
      expect(reused.size).toBe(1);
      expect(persisted).toEqual([own]);
    }
  });

  it('leaves the pairs held already, and scans that take no stored row over', () => {
    const held = new Map([['usps:other', 'unknown:other']]);
    expect(heldPastFirstStored([own], [copy], new Map(), held)).toEqual(held);
    expect(heldPastFirstStored([own], [], new Map([['usps:label', 'unknown:label']]))).toEqual(new Map());
  });

  // Ordertracker's copy of FedEx's "On the way", stored while FedEx's lookup failed; FedEx lists only its latest
  // "On the way", 13 h on at the same place, on another wall clock.
  const onTheWay = { provider_event_id: 'unknown:copy', occurred_at: '2026-10-28T09:15:00+00:00', stage: 'in_transit',
    description: 'On the way', location: 'EXAMPLE CITY, TN', universal_provider: 'Ordertracker', created_at: '2026-10-28T09:40:00Z' };
  const next = { package_id: 'package-1', provider_event_id: 'fedex:next', occurred_at: '2026-10-28T22:15:00.000Z', stage: 'in_transit',
    description: 'On the way', location: 'EXAMPLE CITY, TN', raw_data: { time: '2026-10-28T17:15:00-05:00' } };

  it('takes no row over for a carrier\'s next scan in the copy\'s words, on another wall clock', () => {
    const shared = sharedScans([next], [onTheWay]);
    expect([...shared.reused, ...shared.skipped]).toEqual([]);
    expect(withHeldClocks([next], [onTheWay], shared.reused, heldPastFirstStored([next], [onTheWay], shared.reused))).toEqual([next]);
  });

  it('keeps the copy beside the carrier\'s row of that later scan: it is no misread of it', () => {
    const stored = { ...next, occurred_at: '2026-10-28T22:15:00+00:00', time: '2026-10-28T17:15:00-05:00', created_at: '2026-10-28T22:30:00Z' };
    expect([...sharedScans([next], [onTheWay, stored]).absorbed]).toEqual([]);
  });

  // A forwarder's scan without an offset of its own, read on the destination's clock though it is on the origin's,
  // lands hours past 17TRACK's copy stored before it. 17TRACK states the wall clock apart from the instant.
  const words = 'Airline arrived at destination country';
  const stated = { provider_event_id: 'unknown:arrived', occurred_at: '2026-11-11T17:29:27+00:00', stage: 'in_transit', description: words,
    location: null, universal_provider: '17TRACK', time: '2026-11-11T17:29:27.000Z', provider_time_iso: '2026-11-12T01:29:27+08:00',
    created_at: '2026-11-11T17:41:56Z' };
  const guessed = { package_id: 'package-1', provider_event_id: 'example-forwarder:arrived', occurred_at: '2026-11-12T00:29:27.000Z',
    stage: 'in_transit', description: words, location: null,
    raw_data: { time: '2026-11-12T01:29:27+01:00', local_time: '2026-11-12T01:29:27', time_zone_basis: 'destination' } };

  it('takes over a copy whose provider states the scan\'s wall clock under another offset, and keeps its instant', () => {
    const shared = sharedScans([guessed], [stated]);
    expect(pairs(shared.reused)).toEqual([['example-forwarder:arrived', 'unknown:arrived']]);
    const [row] = withHeldClocks([guessed], [stated], shared.reused, heldPastFirstStored([guessed], [stated], shared.reused));
    expect((row as JsonObject).occurred_at).toBe('2026-11-11T17:29:27Z');
    // The carrier's row stored at the guessed instant leaves no copy beside it.
    const stored = { ...guessed, occurred_at: '2026-11-12T00:29:27+00:00', time: guessed.raw_data.time, local_time: guessed.raw_data.local_time,
      time_zone_basis: 'destination', created_at: '2026-11-12T00:34:44Z' };
    expect([...sharedScans([guessed], [stated, stored]).absorbed]).toEqual(['unknown:arrived']);
    // Stated on the scan's own offset, it is no misread.
    expect(sharedScans([guessed], [{ ...stated, provider_time_iso: '2026-11-12T01:29:27+01:00' }]).reused.size).toBe(0);
  });
});

describe('a scan whose source\'s feeds put different offsets on its wall clock', () => {
  // DHL Express's customs record: its global portal labels the wall clock +01:00 and gives
  // the record's code, its mobile API reads the clock on the facility's +02:00 and gives none.
  const location = 'EXAMPLE CITY - ITALY';
  const description = 'Customs clearance status updated';
  const portal = { provider_event_id: 'dhl-express:portal', occurred_at: '2026-10-05T10:00:00+00:00', time: '2026-10-05T11:00:00+01:00',
    stage: 'customs', description, location, provider_code: 'RR' };
  const mobile = { package_id: 'package-1', provider_event_id: 'dhl-express:mobile', occurred_at: '2026-10-05T09:00:00.000Z',
    stage: 'customs', description, location, raw_data: { time: '2026-10-05T11:00:00+02:00' } };
  // The record stored from the mobile API, and the portal's answer meeting it.
  const mobileRow = { provider_event_id: 'dhl-express:mobile-row', occurred_at: '2026-10-05T09:00:00+00:00', time: '2026-10-05T11:00:00+02:00',
    stage: 'customs', description, location };
  const portalScan = { ...mobile, provider_event_id: 'dhl-express:portal-scan', occurred_at: '2026-10-05T10:00:00.000Z',
    raw_data: { time: '2026-10-05T11:00:00+01:00', provider_code: 'RR' } };

  it('lets the record from one feed take over the row the other stored, both ways', () => {
    expect([...sameInstantIdentities([mobile], [portal], 'dhl-express')]).toEqual([['dhl-express:mobile', 'dhl-express:portal']]);
    expect([...sameInstantIdentities([portalScan], [mobileRow], 'dhl-express')])
      .toEqual([['dhl-express:portal-scan', 'dhl-express:mobile-row']]);
    // Under UTC's label, in other case and spacing, and with the same code on both sides.
    const utc = { ...portal, occurred_at: '2026-10-05T11:00:00+00:00', time: '2026-10-05T11:00:00Z', description: 'CUSTOMS CLEARANCE  STATUS UPDATED ' };
    expect(sameInstantIdentities([mobile], [utc], 'dhl-express').size).toBe(1);
    expect(sameInstantIdentities([{ ...mobile, raw_data: { ...mobile.raw_data, provider_code: 'RR' } }], [portal], 'dhl-express').size).toBe(1);
  });

  it('needs the same wall clock to the second, location and wording, codes that agree, and a row no scan of the batch carries', () => {
    for (const different of [
      { ...portal, occurred_at: '2026-10-05T10:01:00+00:00', time: '2026-10-05T11:01:00+01:00' },
      { ...portal, occurred_at: '2026-10-05T10:00:30+00:00', time: '2026-10-05T11:00:30+01:00' },
      { ...portal, time: '2026-10-05T11:00:00' },
      { ...portal, time: undefined },
      { ...portal, location: 'ANOTHER CITY - ITALY' },
      { ...portal, location: null },
      { ...portal, description: 'Clearance processing complete at EXAMPLE CITY - ITALY' },
      { ...portal, observed_without_provider_timestamp: true },
      { ...portal, provider_event_id: 'unknown:portal' },
    ]) expect(sameInstantIdentities([mobile], [different], 'dhl-express').size).toBe(0);
    expect(sameInstantIdentities([{ ...mobile, raw_data: { ...mobile.raw_data, provider_code: 'SD' } }], [portal], 'dhl-express').size).toBe(0);
    expect(sameInstantIdentities([{ ...mobile, description: '' }], [{ ...portal, description: '' }], 'dhl-express').size).toBe(0);
    expect(sameInstantIdentities([mobile, { ...portal, package_id: 'package-1' }], [portal], 'dhl-express').size).toBe(0);
    // A scan without an offset of its own has no wall clock to compare.
    expect(sameInstantIdentities([{ ...mobile, raw_data: { time: '2026-10-05T11:00:00' } }], [portal], 'dhl-express').size).toBe(0);
  });

  it('keeps ambiguous scans and rows unmatched, and other sources out', () => {
    expect(sameInstantIdentities([mobile], [portal, { ...portal, provider_event_id: 'dhl-express:twin' }], 'dhl-express').size).toBe(0);
    expect(sameInstantIdentities([mobile, { ...mobile, provider_event_id: 'dhl-express:twin' }], [portal], 'dhl-express').size).toBe(0);
    const as = (source: string, row: Record<string, unknown>) => ({ ...row, provider_event_id: String(row.provider_event_id).replace('dhl-express', source) });
    // A source the scraper's catalog does not know has no policy.
    for (const source of ['example-line', 'example-post']) {
      expect(sameInstantIdentities([as(source, mobile)], [as(source, portal)], source).size).toBe(0);
    }
  });

  it('lets a scan its source words anew as its clock moves take over the row in the earlier wording', () => {
    // USPS's newest step on the clock of the facility the item left, then on the next one's, once a later scan names it.
    const row = { provider_event_id: 'usps:newest', occurred_at: '2026-10-20T09:41:00+00:00', time: '2026-10-20T02:41:00-07:00',
      stage: 'in_transit', description: 'In Transit, Arriving On Time', location: null, created_at: '2026-10-20T10:15:00+00:00' };
    const step = { package_id: 'package-1', provider_event_id: 'usps:step', occurred_at: '2026-10-20T07:41:00.000Z', stage: 'in_transit',
      description: 'In Transit to Next Facility', location: null, raw_data: { time: '2026-10-20T02:41:00-05:00' } };
    const held = new Map<string, string>();
    expect([...sameInstantIdentities([step], [row], 'usps', held)]).toEqual([['usps:step', 'usps:newest']]);
    expect(held.size).toBe(0);
    for (const different of [
      { ...row, occurred_at: '2026-10-20T09:42:00+00:00', time: '2026-10-20T02:42:00-07:00' },
      { ...row, location: 'EXAMPLE CITY CA DISTRIBUTION CENTER' },
      { ...row, description: 'Departed USPS Regional Facility' },
      { ...row, provider_event_id: 'unknown:newest' },
    ]) expect(sameInstantIdentities([step], [different], 'usps').size).toBe(0);
    // Two steps, or two rows, at that wall clock stay as they are.
    expect(sameInstantIdentities([step], [row, { ...row, provider_event_id: 'usps:twin' }], 'usps').size).toBe(0);
    expect(sameInstantIdentities([step, { ...step, provider_event_id: 'usps:twin' }], [row], 'usps').size).toBe(0);
    // A policy that matches no other wording takes none over.
    const as = (source: string, scan: JsonObject, description: string) => ({ ...scan, description, provider_event_id: String(scan.provider_event_id).replace('usps', source) });
    expect(sameInstantIdentities([as('dhl-express', step, 'Processed at EXAMPLE CITY')],
      [as('dhl-express', row, 'Departed Facility in EXAMPLE CITY')], 'dhl-express').size).toBe(0);
  });

  it('leaves the same-instant match first', () => {
    const own = { ...mobileRow, provider_event_id: 'dhl-express:own' };
    expect([...sameInstantIdentities([mobile], [portal, own], 'dhl-express')]).toEqual([['dhl-express:mobile', 'dhl-express:own']]);
  });
});

describe('a scan its source dates in two feeds, to the minute and to the second', () => {
  // DPD Germany's app service dates a scan to the minute in its own words; its guest API dates
  // it to the second, with DPD's code and no place (synthetic wording and place).
  const app = (id: string, time: string, extra: JsonObject = {}) => ({ provider_event_id: `dpd-de:${id}`, occurred_at: time,
    stage: 'out_for_delivery', description: 'Paket ist in Zustellung', location: 'Example Depot', ...extra });
  const guestRow = { provider_event_id: 'dpd-de:guest', occurred_at: '2026-10-20T08:15:37.000Z', stage: 'out_for_delivery',
    description: 'Out for delivery', location: '', raw_data: { provider_code: '13' } };
  const appScan = app('app', '2026-10-20T08:15:00.000Z');

  it('lets one feed\'s scan take over the row the other stored less than a minute away', () => {
    expect([...sameInstantIdentities([appScan], [guestRow], 'dpd-de')]).toEqual([['dpd-de:app', 'dpd-de:guest']]);
  });

  it('needs less than a minute, the policy\'s match, a row no scan of the batch carries, one match each way and a source that opts in', () => {
    expect(sameInstantIdentities([app('late', '2026-10-20T08:16:37.000Z')], [guestRow], 'dpd-de').size).toBe(0);
    expect(sameInstantIdentities([app('stage', '2026-10-20T08:15:00.000Z', { stage: 'in_transit' })], [guestRow], 'dpd-de').size).toBe(0);
    expect(sameInstantIdentities([appScan, guestRow], [guestRow], 'dpd-de').size).toBe(0);
    expect(sameInstantIdentities([appScan, app('again', '2026-10-20T08:15:59.000Z')], [guestRow], 'dpd-de').size).toBe(0);
    const other = (row: JsonObject) => ({ ...row, provider_event_id: String(row.provider_event_id).replace('dpd-de:', 'dhl-express:') });
    expect(sameInstantIdentities([other(appScan)], [other(guestRow)], 'dhl-express').size).toBe(0);
  });
});

describe("the earlier carrier's copies of the scans a handover's answer lists", () => {
  // Royal Mail's answer for a Parcelforce parcel lists Parcelforce's scans at the same instant with the same code (synthetic).
  const scan = (source: string, name: string, occurredAt: string, code: string, extra: JsonObject = {}) => ({
    package_id: 'package-1', provider_event_id: `${source}:${name}`, occurred_at: occurredAt, stage: 'in_transit',
    description: 'Item received at hub', location: 'Example Hub', raw_data: { provider_code: code }, ...extra });
  const royal = [scan('royal-mail', 'hub', '2026-12-13T14:17:07Z', 'EVIAV'),
    scan('royal-mail', 'round', '2026-12-14T04:58:57Z', 'EVGPD', { stage: 'out_for_delivery', description: 'Out for delivery' })];
  const parcelforce = [scan('parcelforce', 'hub', '2026-12-13T14:17:07Z', 'EVIAV'),
    scan('parcelforce', 'round', '2026-12-14T04:58:57Z', 'EVGPD', { stage: 'out_for_delivery', description: 'Out for delivery' }),
    scan('parcelforce', 'collected', '2026-12-12T09:00:00Z', 'EVPPA', { stage: 'accepted', description: 'Collected' })];

  it('leaves out each scan the answering carrier lists too, and keeps the rest', () => {
    expect([...sharedNetworkCopies(parcelforce, royal, 'royal-mail', 'parcelforce')]).toEqual(['parcelforce:hub', 'parcelforce:round']);
    expect([...sharedNetworkCopies(royal, parcelforce, 'parcelforce', 'royal-mail')]).toEqual(['royal-mail:hub', 'royal-mail:round']);
  });

  it("needs the same instant and code (Royal Mail's policy), one match each way, and carriers whose policy shares rows", () => {
    // Worded otherwise, so that only the policy could pair them: a copy to the letter is one scan whatever its code.
    const reworded = { description: 'Item received at the hub' };
    for (const different of [
      { occurred_at: '2026-12-13T14:17:08Z' }, { raw_data: { provider_code: 'EVDAC' }, ...reworded }, { raw_data: {}, ...reworded },
    ]) expect(sharedNetworkCopies([{ ...parcelforce[0]!, ...different }], royal, 'royal-mail', 'parcelforce').size).toBe(0);
    expect(sharedNetworkCopies([{ ...parcelforce[0]!, raw_data: { provider_code: 'EVDAC' } }], royal, 'royal-mail', 'parcelforce'))
      .toEqual(new Set(['parcelforce:hub']));
    expect(sharedNetworkCopies(parcelforce, [...royal, { ...royal[0]!, provider_event_id: 'royal-mail:again' }], 'royal-mail', 'parcelforce'))
      .toEqual(new Set(['parcelforce:round']));
    const other = (row: JsonObject) => ({ ...row, provider_event_id: String(row.provider_event_id).replace('royal-mail:', 'dhl:') });
    expect(sharedNetworkCopies(parcelforce.map((row) => ({ ...row, ...reworded })), royal.map(other), 'dhl', 'parcelforce').size).toBe(0);
    expect(sharedNetworkCopies(parcelforce, royal.map(other), 'dhl', 'parcelforce')).toEqual(new Set(['parcelforce:hub', 'parcelforce:round']));
    expect(sharedNetworkCopies(royal, royal, 'royal-mail', 'royal-mail').size).toBe(0);
  });
});

describe("a handed-over parcel's scans two carriers give to the letter", () => {
  // DPD Group and DPD Germany read one system and give a scan at the same instant, stage, wording and place (synthetic).
  const scan = (source: string, name: string, extra: JsonObject = {}) => ({
    package_id: 'package-1', provider_event_id: `${source}:${name}`, occurred_at: '2026-12-14T18:11:02Z', stage: 'in_transit',
    description: 'At parcel delivery centre.', location: 'Example Hub (DE)', raw_data: { provider_code: '05' }, ...extra });
  const different: JsonObject[] = [{ occurred_at: '2026-12-14T18:11:03Z' }, { stage: 'out_for_delivery' },
    { description: 'Left parcel delivery centre.' }, { location: 'Other Hub (DE)' }];

  it("leaves out the earlier carrier's copy whatever the policy, apart from case and spacing", () => {
    const copy = scan('dpd-group', 'hub', { description: ' at parcel  delivery centre. ', location: 'EXAMPLE HUB (DE)' });
    expect([...sharedNetworkCopies([copy], [scan('dpd-de', 'hub')], 'dpd-de', 'dpd-group')]).toEqual(['dpd-group:hub']);
  });

  it('takes a place with its country after it for the same place without it', () => {
    // DHLink names the country after the place that GOFO, its US last mile, gives without it (synthetic).
    const hub = (source: string, location: string) => scan(source, 'hub', { location });
    for (const [earlier, later] of [['Example Town, NJ, US', 'Example Town, NJ'], ['Example Town, NJ, United States', 'EXAMPLE TOWN, NJ']]) {
      expect([...sharedNetworkCopies([hub('dhlink', earlier!)], [hub('gofo', later!)], 'gofo', 'dhlink')]).toEqual(['dhlink:hub']);
    }
    expect([...handedOverTwins([hub('gofo', 'Example Town, NJ')], [scan('dhlink', 'stored', { location: 'Example Town, NJ, US' })], 'gofo', 'dhlink')])
      .toEqual([['gofo:hub', 'dhlink:stored']]);
    // Another country, another town, a country for a town or for no place at all is another place.
    for (const [earlier, later] of [['Example Town, NJ, US', 'Example Town, NJ, CA'], ['Example Town, NJ, US', 'Other Town, NJ'],
      ['Example Town, US', 'US'], ['US', '']]) {
      expect(sharedNetworkCopies([hub('dhlink', earlier!)], [hub('gofo', later!)], 'gofo', 'dhlink').size).toBe(0);
    }
  });

  it('needs the same instant, stage, wording and place, and one twin each way', () => {
    for (const change of different) {
      expect(sharedNetworkCopies([scan('dpd-group', 'hub', change)], [scan('dpd-de', 'hub')], 'dpd-de', 'dpd-group').size).toBe(0);
    }
    expect(sharedNetworkCopies([scan('dpd-group', 'hub')], [scan('dpd-de', 'hub'), scan('dpd-de', 'again')], 'dpd-de', 'dpd-group').size)
      .toBe(0);
    expect(sharedNetworkCopies([scan('dpd-group', 'hub'), scan('dpd-group', 'again')], [scan('dpd-de', 'hub')], 'dpd-de', 'dpd-group').size)
      .toBe(0);
    expect(sharedNetworkCopies([scan('dpd-de', 'hub')], [scan('dpd-de', 'hub')], 'dpd-de', 'dpd-de').size).toBe(0);
  });

  it("lets the delivery carrier's scan take over the earlier carrier's row of it", () => {
    expect([...handedOverTwins([scan('dpd-de', 'hub')], [scan('dpd-group', 'stored')], 'dpd-de', 'dpd-group')])
      .toEqual([['dpd-de:hub', 'dpd-group:stored']]);
    for (const change of different) {
      expect(handedOverTwins([scan('dpd-de', 'hub', change)], [scan('dpd-group', 'stored')], 'dpd-de', 'dpd-group').size).toBe(0);
    }
    // Not a parcel of one carrier, a row the batch carries, a scan already stored, nor the earlier carrier's scan.
    expect(handedOverTwins([scan('dpd-de', 'hub')], [scan('dpd-group', 'stored')], 'dpd-de', null).size).toBe(0);
    expect(handedOverTwins([scan('dpd-de', 'hub'), scan('dpd-group', 'stored')], [scan('dpd-group', 'stored')], 'dpd-de', 'dpd-group').size)
      .toBe(0);
    expect(handedOverTwins([scan('dpd-de', 'hub')], [scan('dpd-group', 'stored'), scan('dpd-de', 'hub')], 'dpd-de', 'dpd-group').size)
      .toBe(0);
    expect(handedOverTwins([scan('dpd-group', 'hub')], [scan('dpd-de', 'stored')], 'dpd-de', 'dpd-group').size).toBe(0);
  });

  it("finds the earlier carrier's scans a row of the carrier tracking the parcel now tells to the letter", () => {
    expect([...storedTwins([scan('dpd-group', 'hub'), scan('dpd-group', 'late', { occurred_at: '2026-12-15T06:00:00Z' })],
      [scan('dpd-de', 'stored')], 'dpd-de')]).toEqual(['dpd-group:hub']);
    expect(storedTwins([scan('dpd-group', 'hub', { observed_without_provider_timestamp: true })], [scan('dpd-de', 'stored')], 'dpd-de').size)
      .toBe(0);
  });
});

describe('a scan its source restates with or without its milliseconds', () => {
  // Royal Mail first dated a locker drop-off to the millisecond, then to the second (synthetic place).
  const description = 'Sender advised item dropped off at parcel locker';
  const location = 'Example Delivery Office RM Parcel Locker';
  const row = { provider_event_id: 'royal-mail:precise', occurred_at: '2026-10-23T15:31:18.092+00:00', time: '2026-10-23T16:31:18.092+01:00',
    stage: 'accepted', description, location, raw_data: { provider_code: 'LOPPA' } };
  const scan = { package_id: 'package-1', provider_event_id: 'royal-mail:whole', occurred_at: '2026-10-23T15:31:18.000Z',
    stage: 'accepted', description, location, raw_data: { time: '2026-10-23T16:31:18+01:00', provider_code: 'LOPPA' } };

  it('takes over the row of that second, both ways', () => {
    expect([...sameInstantIdentities([scan], [row], 'royal-mail')]).toEqual([['royal-mail:whole', 'royal-mail:precise']]);
    const precise = { ...row, package_id: 'package-1', provider_event_id: 'royal-mail:again' };
    const whole = { ...scan, provider_event_id: 'royal-mail:stored', occurred_at: '2026-10-23T15:31:18+00:00' };
    expect([...sameInstantIdentities([precise], [whole], 'royal-mail')]).toEqual([['royal-mail:again', 'royal-mail:stored']]);
  });

  it("takes over the other brand's row: one tracker answers for Royal Mail and Parcelforce", () => {
    const again = { ...row, package_id: 'package-1' };
    expect([...sameInstantIdentities([{ ...again, provider_event_id: 'parcelforce:again' }], [row], 'parcelforce')])
      .toEqual([['parcelforce:again', 'royal-mail:precise']]);
    expect([...sameInstantIdentities([{ ...again, provider_event_id: 'royal-mail:again' }], [{ ...row, provider_event_id: 'parcelforce:stored' }], 'royal-mail')])
      .toEqual([['royal-mail:again', 'parcelforce:stored']]);
  });

  it('needs one time to be that whole second, the same place and wording, the code the policy requires, and one match', () => {
    for (const different of [
      { ...row, occurred_at: '2026-10-23T15:31:19.092+00:00' },
      { ...row, occurred_at: '2026-10-23T15:31:17.092+00:00' },
      { ...row, location: 'Another Delivery Office' },
      { ...row, description: 'Item collected from parcel locker' },
      { ...row, raw_data: { provider_code: 'EVDAV' } },
      { ...row, raw_data: {} },
      { ...row, observed_without_provider_timestamp: true },
      { ...row, provider_event_id: 'unknown:precise' },
    ]) expect(sameInstantIdentities([scan], [different], 'royal-mail').size).toBe(0);
    // Two times with milliseconds of their own are two scans.
    expect(sameInstantIdentities([{ ...scan, occurred_at: '2026-10-23T15:31:18.500Z' }], [row], 'royal-mail').size).toBe(0);
    expect(sameInstantIdentities([{ ...scan, raw_data: { provider_code: 'Unknown' } }], [{ ...row, raw_data: { provider_code: 'Unknown' } }], 'royal-mail').size)
      .toBe(0);
    expect(sameInstantIdentities([scan], [row, { ...row, provider_event_id: 'royal-mail:twin' }], 'royal-mail').size).toBe(0);
    expect(sameInstantIdentities([scan, { ...scan, provider_event_id: 'royal-mail:twin' }], [row], 'royal-mail').size).toBe(0);
  });

  it('leaves a source without a policy out, and lets codes that agree do for one that requires none', () => {
    const as = (source: string, value: Record<string, unknown>) => ({ ...value, provider_event_id: String(value.provider_event_id).replace('royal-mail', source) });
    expect(sameInstantIdentities([as('example-carrier', scan)], [as('example-carrier', row)], 'example-carrier').size).toBe(0);
    expect(sameInstantIdentities([as('dhl-express', scan)], [as('dhl-express', { ...row, raw_data: {} })], 'dhl-express').size).toBe(1);
    expect(sameInstantIdentities([as('dhl-express', scan)], [as('dhl-express', { ...row, raw_data: { provider_code: 'OTHER' } })], 'dhl-express').size)
      .toBe(0);
  });
});

describe('rows an earlier take-over left under an old identity', () => {
  const at = '2026-09-27T02:03:08+08:00';
  const instant = '2026-09-26T18:03:08+00:00';
  // AliExpress first stored the town in brackets; its policy moved it to the place, in place.
  const scan = { provider_event_id: 'aliexpress:current', occurred_at: '2026-09-26T18:03:08.000Z', stage: 'in_transit',
    description: 'Processing at sorting center', location: 'Example Town', raw_data: { time: at } };
  const saved = { provider_event_id: 'aliexpress:bracketed', occurred_at: instant, stage: 'in_transit',
    description: 'Processing at sorting center', location: 'Example Town', time: at };

  it('lets a scan take over the row whose time, place and wording it carries', () => {
    expect(pairs(restatedIdentities([scan], [saved]))).toEqual([['aliexpress:current', 'aliexpress:bracketed']]);
    expect(pairs(restatedIdentities([scan], [{ ...saved, description: ' Processing at sorting center ', location: 'Example Town ' }])))
      .toEqual([['aliexpress:current', 'aliexpress:bracketed']]);
  });

  it('needs the same source, instant, time, place and wording', () => {
    for (const row of [
      { ...saved, provider_event_id: 'swiss-post:bracketed' },
      { ...saved, provider_event_id: 'app:pending' },
      { ...saved, occurred_at: '2026-09-26T18:03:09+00:00' },
      { ...saved, time: '2026-09-26T18:03:08Z' },
      { ...saved, time: undefined },
      { ...saved, location: 'Other Town' },
      { ...saved, description: 'Departed from sorting center' },
      { ...saved, observed_without_provider_timestamp: true },
    ]) expect(restatedIdentities([scan], [row]).size).toBe(0);
  });

  it('leaves a scan stored under its own identity, a row the batch carries, and two alike rows alone', () => {
    expect(restatedIdentities([scan], [saved, { ...saved, provider_event_id: 'aliexpress:current' }]).size).toBe(0);
    expect(restatedIdentities([scan, { ...scan, provider_event_id: 'aliexpress:bracketed' }], [saved]).size).toBe(0);
    expect(restatedIdentities([scan], [saved, { ...saved, provider_event_id: 'aliexpress:copy' }]).size).toBe(0);
  });
});

describe('a scan dated by its day alone, whose place in the day moves', () => {
  // BRT's page dates a delivery round by its day; the scans of that day move its instant from check to check.
  const at = (id: string, time: string, occurred: string, extra: JsonObject = {}): JsonObject => ({
    provider_event_id: `brt:${id}`, occurred_at: occurred, stage: 'out_for_delivery', description: 'IN CONSEGNA', location: 'EXAMPLE DEPOT',
    raw_data: time.length === 10 ? { local_time: time } : { time }, ...extra,
  });
  const scan = at('day', '2026-12-15', '2026-12-15T07:47:54.000Z');
  const row = at('stored', '2026-12-15', '2026-12-14T23:00:00+00:00', { created_at: '2026-12-15T06:00:00Z' });
  // The DPD group's answer gives the same round to the second.
  const clocked = at('clocked', '2026-12-15T08:47:53+01:00', '2026-12-15T07:47:53+00:00', { created_at: '2026-12-15T08:00:00Z' });

  it('takes over the row of its day, wording and place, whatever the instant', () => {
    const held = new Map<string, string>();
    expect(pairs(sameDayScans([scan], [row], held))).toEqual([['brt:day', 'brt:stored']]);
    expect(held.size).toBe(0);
    // Of twins already stored, the first.
    expect(pairs(sameDayScans([scan], [at('later', '2026-12-15', '2026-12-15T09:00:00+00:00', { created_at: '2026-12-15T10:00:00Z' }), row])))
      .toEqual([['brt:day', 'brt:stored']]);
  });

  it('leaves the clock of a row that has one, but not a midnight that stood for the day', () => {
    const held = new Map<string, string>();
    expect(pairs(sameDayScans([scan], [clocked], held))).toEqual([['brt:day', 'brt:clocked']]);
    expect([...held]).toEqual([['brt:day', 'brt:clocked']]);
    expect(pairs(heldPastFirstStored([scan], [clocked], new Map([['brt:day', 'brt:clocked']])))).toEqual([['brt:day', 'brt:clocked']]);
    const midnight = at('midnight', '2026-12-15T00:00:00+01:00', '2026-12-14T23:00:00+00:00');
    held.clear();
    expect(pairs(sameDayScans([scan], [midnight], held))).toEqual([['brt:day', 'brt:midnight']]);
    expect(held.size).toBe(0);
    expect(heldPastFirstStored([scan], [midnight], new Map([['brt:day', 'brt:midnight']])).size).toBe(0);
  });

  it('takes over a row a release read in another stage, after the rows in the stage of a scan', () => {
    // DHL dates a refusal by its day: stored as the return, now read as the start of the way back.
    const returned = { ...row, provider_event_id: 'brt:returned', stage: 'returned' };
    const back = { ...scan, stage: 'exception' };
    expect(pairs(sameDayScans([back], [returned]))).toEqual([['brt:day', 'brt:returned']]);
    expect(pairs(sameDayScans([back], [returned, { ...row, stage: 'exception', created_at: '2026-12-15T09:00:00Z' }]))).toEqual([['brt:day', 'brt:stored']]);
    // The scan in the row's stage keeps it, though the other comes first.
    expect(pairs(sameDayScans([{ ...back, provider_event_id: 'brt:other' }, scan], [row]))).toEqual([['brt:day', 'brt:stored']]);
  });

  it('needs the same source, day, wording, place and code', () => {
    for (const other of [
      { ...row, provider_event_id: 'gls-it:stored' },
      { ...row, provider_event_id: 'app:stored' },
      at('stored', '2026-12-14', '2026-12-13T23:00:00+00:00'),
      // An evening in UTC may be the next day on the carrier's clock.
      at('stored', '2026-12-15T23:30:00Z', '2026-12-15T23:30:00+00:00'),
      { ...row, description: 'CONSEGNA RINVIATA' },
      { ...row, location: 'OTHER DEPOT' },
      { ...row, raw_data: { local_time: '2026-12-15', observed_without_provider_timestamp: true } },
    ]) expect(sameDayScans([scan], [other]).size).toBe(0);
    expect(sameDayScans([{ ...scan, provider_code: 'A' }], [{ ...row, provider_code: 'B' }]).size).toBe(0);
    // A scan with its own clock is matched by it.
    expect(sameDayScans([at('timed', '2026-12-15T10:00:00+01:00', '2026-12-15T09:00:00.000Z')], [row]).size).toBe(0);
  });

  it('leaves a scan stored under its own identity and a row the batch carries, so two rounds of a day stay two', () => {
    expect(sameDayScans([scan], [scan, row]).size).toBe(0);
    expect(sameDayScans([scan, clocked], [clocked]).size).toBe(0);
    const second = at('second', '2026-12-15T14:10:00+01:00', '2026-12-15T13:10:00+00:00', { created_at: '2026-12-15T14:00:00Z' });
    expect(pairs(sameDayScans([scan], [clocked, second]))).toEqual([['brt:day', 'brt:clocked']]);
    // Two scans of one day, each its row.
    expect(pairs(sameDayScans([scan, { ...scan, provider_event_id: 'brt:other' }], [clocked, second])))
      .toEqual([['brt:day', 'brt:clocked'], ['brt:other', 'brt:second']]);
  });
});

describe('rows stored with a placeholder of the carrier\'s template left in', () => {
  const occurred = '2026-10-21T07:41:00.000Z';
  // An adapter left bpost's placeholder for its locker's name unfilled; its fix fills it in.
  const saved = { provider_event_id: 'bpost:placeholder', occurred_at: '2026-10-21T07:41:00+00:00', stage: 'in_transit',
    description: 'Item available at the {{bboxRebrand}}', location: '' };
  const scan = { provider_event_id: 'bpost:filled', occurred_at: occurred, stage: 'ready_for_pickup',
    description: 'Item available at the bbox locker', location: '' };

  it('lets the scan that fills the placeholder in take the row over', () => {
    expect(pairs(filledPlaceholders([scan], [saved]))).toEqual([['bpost:filled', 'bpost:placeholder']]);
    expect(pairs(filledPlaceholders([{ ...scan, description: 'Item available at the  Parcel Locker ' }], [saved])))
      .toEqual([['bpost:filled', 'bpost:placeholder']]);
    const deadline = { ...saved, provider_event_id: 'swiss-post:placeholder', description: 'Registered for collection — Deadline to {{valueParameter}}' };
    expect(pairs(filledPlaceholders([{ ...scan, provider_event_id: 'swiss-post:filled', description: 'Registered for collection — Deadline to 28.10.2026' }], [deadline])))
      .toEqual([['swiss-post:filled', 'swiss-post:placeholder']]);
  });

  it('needs the same source, instant and place, and the template\'s other words', () => {
    for (const row of [
      { ...saved, provider_event_id: 'dhl:placeholder' },
      { ...saved, provider_event_id: 'app:pending' },
      { ...saved, occurred_at: '2026-10-21T07:41:01+00:00' },
      { ...saved, location: 'Example Town' },
      { ...saved, description: 'Item on its way to the {{bboxRebrand}}' },
      { ...saved, description: 'Item available at the bbox locker' },
      { ...saved, observed_without_provider_timestamp: true },
    ]) expect(filledPlaceholders([scan], [row]).size).toBe(0);
    for (const event of [
      { ...scan, description: 'Item available at the ' },
      { ...scan, description: 'Item available at the {{bboxRebrand}}' },
      { ...scan, description: 'Item ready at the bbox locker' },
    ]) expect(filledPlaceholders([event], [saved]).size).toBe(0);
  });

  it('leaves a scan stored under its own identity, a row the batch carries, and two alike scans or rows alone', () => {
    expect(filledPlaceholders([scan], [saved, { ...scan }]).size).toBe(0);
    expect(filledPlaceholders([scan, { ...saved }], [saved]).size).toBe(0);
    expect(filledPlaceholders([scan, { ...scan, provider_event_id: 'bpost:other', description: 'Item available at the Parcel Locker' }], [saved]).size).toBe(0);
    expect(filledPlaceholders([scan], [saved, { ...saved, provider_event_id: 'bpost:copy' }]).size).toBe(0);
  });
});

describe('rows stored with a place the source now names with a part more or less', () => {
  // A release added the state to the carrier's town; another source names the country in one answer and no place in the next.
  const saved = { provider_event_id: 'correios-br:town', occurred_at: '2026-10-21T07:41:00+00:00', stage: 'in_transit',
    description: 'Object in transit', location: 'Example Town' };
  const scan = { provider_event_id: 'correios-br:town-state', occurred_at: '2026-10-21T07:41:00.000Z', stage: 'in_transit',
    description: 'Object in transit', location: 'Example Town, EX' };

  it('lets the scan whose place gains or loses a part take the row over', () => {
    expect(pairs(requalifiedPlaces([scan], [saved]))).toEqual([['correios-br:town-state', 'correios-br:town']]);
    expect(pairs(requalifiedPlaces([{ ...saved, provider_event_id: 'correios-br:again' }], [{ ...scan }])))
      .toEqual([['correios-br:again', 'correios-br:town-state']]);
    const country = { ...saved, provider_event_id: 'dhl:country', location: 'Examplia', provider_code: 'PU' };
    expect(pairs(requalifiedPlaces([{ ...country, provider_event_id: 'dhl:none', location: '' }], [country])))
      .toEqual([['dhl:none', 'dhl:country']]);
    expect(pairs(requalifiedPlaces([{ ...scan, location: '  example  town , EX ' }], [saved])))
      .toEqual([['correios-br:town-state', 'correios-br:town']]);
    const ordertracker = { raw_data: { universal_provider: 'Ordertracker' } };
    expect(pairs(requalifiedPlaces([{ ...scan, ...ordertracker, provider_event_id: 'unknown:town-state' }], [{ ...saved, ...ordertracker, provider_event_id: 'unknown:town' }])))
      .toEqual([['unknown:town-state', 'unknown:town']]);
  });

  it('lets a release that reads the place in the words and their stage anew take the row over', () => {
    // A transit scan stored without a place; a release reads the bracketed place and maps the words to an acceptance.
    const words = '[Example Town XYZ] Consignment received at transit point';
    const placeless = { provider_event_id: 'jetspeed:none', occurred_at: '2026-11-20T02:15:00+00:00', stage: 'in_transit',
      description: words, location: '' };
    const placed = { ...placeless, provider_event_id: 'jetspeed:town', stage: 'accepted', location: 'Example Town XYZ' };
    expect(pairs(requalifiedPlaces([placed], [placeless]))).toEqual([['jetspeed:town', 'jetspeed:none']]);
    // Still one to one: the answer listing the placeless scan too keeps both rows.
    expect(requalifiedPlaces([placed, { ...placeless }], [placeless]).size).toBe(0);
  });

  it('needs the same source, instant and wording, codes that agree, and a place whose parts it keeps', () => {
    for (const row of [
      { ...saved, provider_event_id: 'dhl:town' },
      { ...saved, provider_event_id: 'app:pending' },
      // Two universal providers' copies are matched by the copy rules, which weigh the carrier's own scan.
      { ...saved, provider_event_id: 'unknown:town', raw_data: { universal_provider: '17TRACK' } },
      { ...saved, occurred_at: '2026-10-21T07:41:01+00:00' },
      { ...saved, description: 'Object posted' },
      { ...saved, description: '' },
      { ...saved, provider_code: 'MD1' },
      { ...saved, observed_without_provider_timestamp: true },
      // As many parts as the scan: another place, not a qualifier ("Other Town, EX" beside "Example Town, EX").
      { ...saved, location: 'Other Town, EX' },
      { ...saved, location: 'Example Town, EX' },
      // One part more that drops one of the scan's: another place.
      { ...saved, location: 'Example Town, OT, Examplia' },
      { ...saved, location: 'Example' },
    ]) expect(requalifiedPlaces([{ ...scan, provider_code: 'TA' }], [row]).size, JSON.stringify(row)).toBe(0);
  });

  it('leaves a scan stored under its own identity, a row the batch carries, and two alike scans or rows alone', () => {
    expect(requalifiedPlaces([scan], [saved, { ...scan }]).size).toBe(0);
    expect(requalifiedPlaces([scan, { ...saved }], [saved]).size).toBe(0);
    // The same answer naming the scan's place twice is the source's own repetition, not a restatement.
    expect(requalifiedPlaces([scan, { ...scan, provider_event_id: 'correios-br:region', location: 'Example Town, Region, EX' }], [saved]).size).toBe(0);
    expect(requalifiedPlaces([scan], [saved, { ...saved, provider_event_id: 'correios-br:copy', location: 'EX' }]).size).toBe(0);
  });
});

describe('rows stored with the HTML an adapter left in their words', () => {
  // An adapter stored a link around the carrier's note; its fix gives the words alone and reads their stage.
  const saved = { provider_event_id: 'yunexpress:markup', occurred_at: '2026-10-15T02:41:00+00:00', stage: 'in_transit',
    description: "1 item has been transferred to 0000 (example) <b><a href='/Contact?tracNum=REF0000'>CARD LEFT</a></b>", location: '' };
  const scan = { provider_event_id: 'yunexpress:clean', occurred_at: '2026-10-15T02:41:00.000Z', stage: 'failed_attempt',
    description: '1 item has been transferred to 0000 (example) CARD LEFT', location: '' };

  it('lets the scan that gives the words without the markup take the row over, in any stage', () => {
    expect(pairs(strippedMarkup([scan], [saved]))).toEqual([['yunexpress:clean', 'yunexpress:markup']]);
    expect(pairs(strippedMarkup([{ ...scan, description: 'Delivered to the front door' }], [{ ...saved, description: 'Delivered<br/>to the front door<br>' }])))
      .toEqual([['yunexpress:clean', 'yunexpress:markup']]);
  });

  it('needs the same source, instant and place, codes that agree, a tag in the row and none in the scan', () => {
    for (const row of [
      { ...saved, provider_event_id: 'couriersplease:markup' },
      { ...saved, occurred_at: '2026-10-15T02:41:01+00:00' },
      { ...saved, location: 'Example Town' },
      { ...saved, provider_code: 'CL' },
      { ...saved, observed_without_provider_timestamp: true },
      // An airport code in angle brackets is the carrier's words, not markup.
      { ...saved, description: 'Departed <BOG> 1 item has been transferred to 0000 (example) CARD LEFT' },
      { ...saved, description: '1 item has been transferred to 0000 (example) CARD LEFT' },
      // Words beyond the markup's: another scan.
      { ...saved, description: "1 item has been transferred to 0000 (example) <a href='/x'>CARD LEFT</a> again" },
    ]) expect(strippedMarkup([{ ...scan, provider_code: 'DL' }], [row]).size, JSON.stringify(row)).toBe(0);
    expect(strippedMarkup([{ ...scan, description: '<b>1 item has been transferred to 0000 (example) CARD LEFT</b>' }], [saved]).size).toBe(0);
  });

  it('leaves a scan stored under its own identity, a row the batch carries, and two alike rows alone', () => {
    expect(strippedMarkup([scan], [saved, { ...scan }]).size).toBe(0);
    expect(strippedMarkup([scan, { ...saved }], [saved]).size).toBe(0);
    expect(strippedMarkup([scan], [saved, { ...saved, provider_event_id: 'yunexpress:copy', description: `<i>${scan.description}</i>` }]).size).toBe(0);
  });
});

describe('a universal provider row to the minute of a scan its provider now gives to the second', () => {
  // An answer listed one scan twice in a minute and the minute's copy was kept; a release keeps the second's now.
  const saved = { provider_event_id: 'unknown:minute', occurred_at: '2026-10-28T09:14:00+00:00', stage: 'in_transit',
    description: 'Departed from sorting center', location: '', universal_provider: 'Ordertracker' };
  const scan = { provider_event_id: 'unknown:second', occurred_at: '2026-10-28T09:14:37.000Z', stage: 'in_transit',
    description: 'Departed from sorting center', location: 'Example Town', raw_data: { universal_provider: 'Ordertracker' } };

  it('lets the scan to the second take the row over, its place the same or added', () => {
    expect(pairs(restatedMinutes([scan], [saved]))).toEqual([['unknown:second', 'unknown:minute']]);
    expect(pairs(restatedMinutes([{ ...scan, description: ' departed  from Sorting Center ' }], [{ ...saved, location: 'example town' }])))
      .toEqual([['unknown:second', 'unknown:minute']]);
    expect(pairs(restatedMinutes([{ ...scan, location: '' }], [saved]))).toEqual([['unknown:second', 'unknown:minute']]);
  });

  it('needs the same provider, the row at the scan minute to the second, the same wording and stage, and codes that agree', () => {
    for (const row of [
      { ...saved, universal_provider: '17TRACK' },
      { ...saved, provider_event_id: 'dhl:minute', universal_provider: undefined },
      { ...saved, occurred_at: '2026-10-28T09:13:00+00:00' },
      { ...saved, occurred_at: '2026-10-28T09:14:12+00:00' },
      { ...saved, location: 'Other Town' },
      { ...saved, stage: 'customs' },
      { ...saved, description: 'Arrived at sorting center' },
      { ...saved, provider_code: 'DP' },
      { ...saved, observed_without_provider_timestamp: true },
    ]) expect(restatedMinutes([{ ...scan, provider_code: 'AR' }], [row]).size, JSON.stringify(row)).toBe(0);
    // A scan to the whole minute restates no row, and an unnamed scan none of a provider's.
    expect(restatedMinutes([{ ...scan, occurred_at: '2026-10-28T09:14:00.000Z' }], [{ ...saved, occurred_at: '2026-10-28T09:14:00+00:00' }]).size).toBe(0);
    expect(restatedMinutes([{ ...scan, raw_data: {} }], [{ ...saved, universal_provider: undefined }]).size).toBe(0);
    // A scan dated by its day alone has no minute to restate.
    expect(restatedMinutes([scan], [{ ...saved, time: '2026-10-28' }]).size).toBe(0);
  });

  it('leaves a scan stored under its own identity, a row the batch carries, and two alike rows or scans alone', () => {
    expect(restatedMinutes([scan], [saved, { ...scan, universal_provider: 'Ordertracker' }]).size).toBe(0);
    expect(restatedMinutes([scan, { ...saved, raw_data: { universal_provider: 'Ordertracker' } }], [saved]).size).toBe(0);
    expect(restatedMinutes([scan], [saved, { ...saved, provider_event_id: 'unknown:minute-again' }]).size).toBe(0);
    expect(restatedMinutes([scan, { ...scan, provider_event_id: 'unknown:second-again', occurred_at: '2026-10-28T09:14:52.000Z' }], [saved]).size).toBe(0);
  });
});

describe('a scan its source rewords', () => {
  // A carrier rewrote a failed attempt when it delivered the parcel, and lists only the new words (synthetic wording and times).
  const at = (id: string, time: string, description: string, stage: string, extra: JsonObject = {}) => ({
    provider_event_id: id, occurred_at: new Date(time).toISOString(), stage, description, location: '', raw_data: { time }, ...extra,
  });
  const out = at('dpd-uk:out', '2026-10-27T09:42:00Z', 'Your parcel is out for delivery', 'out_for_delivery');
  const missed = at('dpd-uk:missed', '2026-10-27T15:18:00Z', 'We were unable to deliver your parcel today', 'failed_attempt');
  const reworded = at('dpd-uk:missed-reworded', '2026-10-27T15:18:00Z', 'We called but you were not in', 'failed_attempt');
  const delivered = at('dpd-uk:delivered', '2026-10-28T10:34:00Z', 'Your parcel has been delivered', 'delivered');
  const stored = [out, missed];

  it('takes over the row of the old words the answer no longer lists, which then shows the new ones', () => {
    const matched = rewordedScans([out, reworded, delivered], stored);
    expect(pairs(matched)).toEqual([['dpd-uk:missed-reworded', 'dpd-uk:missed']]);
    expect(withIdentities([reworded], matched, stored)[0]).toMatchObject({ provider_event_id: 'dpd-uk:missed', description: reworded.description });
  });

  it('keeps a row the answer still lists: the source tells both scans', () => {
    expect(rewordedScans([out, missed, reworded, delivered], stored).size).toBe(0);
  });

  it('pairs two scans of one instant and stage with the rows of their own words when a release renames their place', () => {
    // Two notices sent in one minute, stored under the link's text as their place, then under the pickup point's name.
    const notice = (id: string, description: string, location: string) => ({
      ...at(id, '2026-12-03T12:10:00Z', description, 'ready_for_pickup'), location,
    });
    const rows = [notice('dpd-fr:sms-link', 'The recipient is told by text message', 'See the point'),
      notice('dpd-fr:email-link', 'The recipient is told by email', 'See the point')];
    const sms = notice('dpd-fr:sms', 'The recipient is told by text message', 'Pickup point');
    const email = notice('dpd-fr:email', 'The recipient is told by email', 'Pickup point');
    expect(pairs(rewordedScans([email, sms], rows))).toEqual([['dpd-fr:email', 'dpd-fr:email-link'], ['dpd-fr:sms', 'dpd-fr:sms-link']]);
    expect(withIdentities([sms], rewordedScans([sms, email], rows), rows)[0])
      .toMatchObject({ provider_event_id: 'dpd-fr:sms-link', location: 'Pickup point' });
    // Beside a scan the release also reworded, the one in its own words still takes its row; the other is a scan of its own.
    const texted = notice('dpd-fr:texted', 'A text message tells the recipient', 'Pickup point');
    expect(pairs(rewordedScans([email, texted], rows))).toEqual([['dpd-fr:email', 'dpd-fr:email-link']]);
    // Two scans in the same words cannot tell their rows apart, nor can one scan two rows in its words.
    expect(rewordedScans([sms, { ...sms, provider_event_id: 'dpd-fr:sms-again' }], [rows[0]!, { ...rows[0]!, provider_event_id: 'dpd-fr:sms-twice' }]).size).toBe(0);
    expect(rewordedScans([sms], [rows[0]!, { ...rows[0]!, provider_event_id: 'dpd-fr:sms-twice' }]).size).toBe(0);
    // A row the answer still lists stays its own scan.
    expect(pairs(rewordedScans([sms, email, rows[0]!], rows))).toEqual([['dpd-fr:email', 'dpd-fr:email-link']]);
  });

  it('takes over the row of a scan whose place alone the source renamed', () => {
    // A carrier names its depot by another town in a later answer: same words, same code (synthetic town names).
    const coded = { ...missed, location: 'Example Town, EX', raw_data: { ...missed.raw_data, provider_code: '48' } };
    const renamed = { ...coded, provider_event_id: 'dpd-uk:missed-renamed', location: 'Other Town, EX' };
    expect(pairs(rewordedScans([out, renamed], [out, coded]))).toEqual([['dpd-uk:missed-renamed', 'dpd-uk:missed']]);
    expect(withIdentities([renamed], rewordedScans([renamed], [coded]), [coded])[0])
      .toMatchObject({ provider_event_id: 'dpd-uk:missed', location: 'Other Town, EX' });
  });

  it('needs the same source, instant and stage, and codes that agree', () => {
    const coded = [out, { ...missed, raw_data: { ...missed.raw_data, provider_code: 'MISSED' } }];
    expect(rewordedScans([out, { ...reworded, raw_data: { ...reworded.raw_data, provider_code: 'MISSED' } }], coded).size).toBe(1);
    for (const scan of [
      { ...reworded, provider_event_id: 'dpd:missed-reworded' },
      { ...reworded, occurred_at: '2026-10-27T15:19:00.000Z' },
      { ...reworded, stage: 'exception' },
      { ...reworded, raw_data: { ...reworded.raw_data, provider_code: 'OTHER' } },
    ]) {
      expect(rewordedScans([out, scan, delivered], coded).size).toBe(0);
    }
  });

  it('takes over, in another stage, a row of the same code: a scan read in another language that a newer release stages anew', () => {
    // Stored in English as a transit scan; a later check in Polish reads the same code as the acceptance (synthetic wording).
    const english = at('inpost:english', '2026-11-10T18:25:58.561Z', 'Accepted at the logistics centre', 'in_transit',
      { raw_data: { time: '2026-11-10T18:25:58.561Z', provider_code: 'MMD.1001' } });
    const polish = at('inpost:polish', '2026-11-10T18:25:58.561Z', 'Przyjeta w centrum logistycznym', 'accepted',
      { raw_data: { time: '2026-11-10T18:25:58.561Z', provider_code: 'MMD.1001' } });
    expect(pairs(rewordedScans([polish], [english]))).toEqual([['inpost:polish', 'inpost:english']]);
    expect(withIdentities([polish], rewordedScans([polish], [english]), [english])[0])
      .toMatchObject({ provider_event_id: 'inpost:english', stage: 'accepted', description: polish.description });
    // Without a code on both, or with another one, a scan in another stage is a scan of its own.
    expect(rewordedScans([{ ...polish, raw_data: { time: polish.raw_data.time } }], [english]).size).toBe(0);
    expect(rewordedScans([{ ...polish, raw_data: { ...polish.raw_data, provider_code: 'MMD.1002' } }], [english]).size).toBe(0);
  });

  it('takes over, in any stage, a row that had no stage of its own: a release gives the words in English and maps them', () => {
    // Stored as the fallback while no map read the carrier's words; the next release renders and stages them.
    const unread = at('meso:unread', '2026-10-27T15:18:00Z', '等待清关', 'in_transit', { stage_source: 'none' });
    const rendered = at('meso:rendered', '2026-10-27T15:18:00Z', 'Awaiting customs clearance', 'customs');
    expect(pairs(rewordedScans([rendered], [unread]))).toEqual([['meso:rendered', 'meso:unread']]);
    // The same as a raw field, as a batch row carries it.
    expect(rewordedScans([rendered], [{ ...unread, stage_source: undefined, raw_data: { time: '2026-10-27T15:18:00Z', stage_source: 'none' } }]).size).toBe(1);
    // A row in a stage of its own still needs the same stage.
    expect(rewordedScans([rendered], [{ ...unread, stage_source: 'carrier_map' }]).size).toBe(0);
    // Beside a row of the scan's stage at that instant, neither is taken.
    expect(rewordedScans([rendered], [unread, at('meso:customs', '2026-10-27T15:18:00Z', 'Customs', 'customs')]).size).toBe(0);
  });

  it('leaves two new scans or two rows of one instant and stage alone, and scans and rows another rule matched', () => {
    const second = at('dpd-uk:missed-second', '2026-10-27T15:18:00Z', 'Calling card left', 'failed_attempt');
    expect(rewordedScans([out, reworded, second, delivered], stored).size).toBe(0);
    expect(rewordedScans([out, reworded, delivered], [...stored, second]).size).toBe(0);
    expect(rewordedScans([out, reworded, delivered], stored, new Map([['dpd-uk:other', 'dpd-uk:missed']])).size).toBe(0);
    expect(rewordedScans([out, reworded, delivered], stored, new Map([['dpd-uk:missed-reworded', 'dpd-uk:elsewhere']])).size).toBe(0);
  });

  it('takes over a scan that gains a note after its words, by its day alone or beside another of its minute', () => {
    const noted = (row: JsonObject, note: string) => ({ ...row, provider_event_id: `${String(row.provider_event_id)}-noted`, description: `${String(row.description)} (${note})` });
    const day = (row: JsonObject) => ({ ...row, occurred_at: '2026-10-27T00:00:00.000Z', raw_data: { time: '2026-10-27' } });
    const rows = [day(missed), day(out)];
    expect(pairs(rewordedScans([day(noted(missed, 'Nobody home')), rows[1]!], rows))).toEqual([['dpd-uk:missed-noted', 'dpd-uk:missed']]);
    expect(withIdentities([day(noted(missed, 'Nobody home'))], rewordedScans([day(noted(missed, 'Nobody home'))], rows), rows)[0])
      .toMatchObject({ provider_event_id: 'dpd-uk:missed', description: 'We were unable to deliver your parcel today (Nobody home)' });
    // The day's order gave the stored row, or the scan, a time of that day.
    expect(rewordedScans([day(noted(missed, 'Nobody home'))], [{ ...day(missed), occurred_at: '2026-10-27T09:12:01.000Z' }]).size).toBe(1);
    // Two attempts of one minute that both gain one.
    const second = { ...missed, provider_event_id: 'dpd-uk:second', description: 'Calling card left' };
    expect(pairs(rewordedScans([noted(missed, 'Nobody home'), noted(second, 'Front door')], [missed, second])))
      .toEqual([['dpd-uk:missed-noted', 'dpd-uk:missed'], ['dpd-uk:second-noted', 'dpd-uk:second']]);
    // The answer still lists the words without the note, or they only begin alike.
    expect(rewordedScans([day(noted(missed, 'Nobody home')), day(missed)], rows).size).toBe(0);
    expect(rewordedScans([day({ ...second, provider_event_id: 'dpd-uk:cards', description: 'Calling cards left' })], [day({ ...second, description: 'Calling card' })]).size).toBe(0);
    // One day's scan is not the scan at that day's midnight.
    expect(rewordedScans([day(noted(missed, 'Nobody home'))], [{ ...missed, occurred_at: '2026-10-27T00:00:00.000Z', raw_data: { time: '2026-10-27T00:00:00Z' } }]).size).toBe(0);
  });

  it('leaves universal and app rows and observations, and a scan dated by its day alone in other words', () => {
    const universal = (row: JsonObject) => ({ ...row, provider_event_id: String(row.provider_event_id).replace('dpd-uk:', 'unknown:') });
    expect(rewordedScans([universal(out), universal(reworded)], [universal(out), universal(missed)]).size).toBe(0);
    expect(rewordedScans([out, { ...reworded, observed_without_provider_timestamp: true }], stored).size).toBe(0);
    const day = (row: JsonObject) => ({ ...row, occurred_at: '2026-10-27T00:00:00.000Z', raw_data: { time: '2026-10-27' } });
    expect(rewordedScans([out, day(reworded)], [out, day(missed)]).size).toBe(0);
  });
});

describe('a scan its carrier tells with its place in one answer and without it in another', () => {
  // A delivery told bare minutes after it, then with its place and other seconds (synthetic place and times).
  const at = (time: string, id: string, extra: JsonObject = {}) => ({
    provider_event_id: `fedex:${id}`, occurred_at: new Date(time).toISOString(), stage: 'delivered', description: 'Delivered',
    location: null, provider_code: 'DL', created_at: '2026-12-01T20:40:00Z', raw_data: { time }, ...extra,
  });
  const bare = at('2026-12-01T14:20:47-06:00', 'bare');
  const placed = at('2026-12-01T14:20:25-06:00', 'placed', { location: 'EXAMPLE TOWN, US', description: 'Delivered. Left at the door' });
  const pairs = (scan: JsonObject, row: JsonObject, source = 'fedex') => {
    const { reused, skipped } = placelessScans([scan], [row], source);
    return { reused: [...reused], skipped: [...skipped] };
  };

  it('takes over the bare row with the place, and adds nothing bare to the row with the place', () => {
    expect(pairs(placed, bare)).toEqual({ reused: [['fedex:placed', 'fedex:bare']], skipped: [] });
    expect(pairs(bare, placed)).toEqual({ reused: [], skipped: [['fedex:bare', 'fedex:placed']] });
    // Correos Express's second feed reads on Madrid's clock a scan its page places in Portugal.
    expect(pairs(at('2026-12-01T14:20:47+01:00', 'bare'), at('2026-12-01T14:20:00+00:00', 'placed', { location: 'EXAMPLE TOWN' })).skipped).toHaveLength(1);
  });

  it('leaves another minute, code, stage or source, two places or none, a scan with no code, and a row the answer lists', () => {
    const none = { reused: [], skipped: [] };
    expect(pairs(at('2026-12-01T14:21:02-06:00', 'bare'), placed)).toEqual(none);
    expect(pairs({ ...bare, provider_code: 'OD' }, placed)).toEqual(none);
    expect(pairs({ ...bare, stage: 'in_transit' }, placed)).toEqual(none);
    expect(pairs({ ...bare, location: 'OTHER TOWN, US' }, placed)).toEqual(none);
    expect(pairs(bare, { ...placed, location: '' })).toEqual(none);
    expect(pairs({ ...bare, provider_code: null }, { ...placed, provider_code: null })).toEqual(none);
    expect(pairs(bare, placed, 'ups')).toEqual(none);
    expect(placelessScans([bare, placed], [placed], 'fedex').skipped.size).toBe(0);
    // Two bare scans of the minute: which one the row tells is unknown.
    expect(placelessScans([bare, at('2026-12-01T14:20:51-06:00', 'other')], [placed], 'fedex').skipped.size).toBe(0);
    expect(placelessScans([bare], [placed], 'fedex', new Map([['fedex:other', 'fedex:placed']])).skipped.size).toBe(0);
  });
});

describe('a scan a release reads on another clock', () => {
  // A release reads a carrier's US scans on the town's clock, not Beijing's (synthetic place and times).
  const at = (time: string, id: string, extra: JsonObject = {}) => ({
    provider_event_id: id, occurred_at: new Date(time).toISOString(), stage: 'in_transit', description: 'Arrived at facility',
    location: 'EXAMPLE TOWN, US', created_at: '2026-11-07T17:11:00Z', raw_data: { time }, ...extra,
  });
  const beijing = at('2026-11-06T08:42:39+08:00', 'huaya-express:beijing');
  const town = at('2026-11-06T08:42:39-05:00', 'huaya-express:town');
  const label = at('2026-11-01T10:00:00+08:00', 'huaya-express:label', { stage: 'registered', description: 'Label created' });

  it('takes over the row of the old offset the answer no longer lists', () => {
    expect([...rezonedScans([label, town], [label, beijing], 'huaya-express')]).toEqual([['huaya-express:town', 'huaya-express:beijing']]);
  });

  it('leaves a row the answer still lists, other wording, place or stage, another wall clock, and other sources', () => {
    expect(rezonedScans([label, beijing, town], [label, beijing], 'huaya-express').size).toBe(0);
    expect(rezonedScans([{ ...town, description: 'Departed facility' }], [beijing], 'huaya-express').size).toBe(0);
    expect(rezonedScans([{ ...town, location: 'OTHER TOWN, US' }], [beijing], 'huaya-express').size).toBe(0);
    expect(rezonedScans([{ ...town, stage: 'out_for_delivery' }], [beijing], 'huaya-express').size).toBe(0);
    expect(rezonedScans([at('2026-11-06T09:42:39-05:00', 'huaya-express:hour-on')], [beijing], 'huaya-express').size).toBe(0);
    const universal = (row: JsonObject) => ({ ...row, provider_event_id: String(row.provider_event_id).replace('huaya-express:', 'unknown:') });
    expect(rezonedScans([universal(town)], [universal(beijing)], 'unknown').size).toBe(0);
    expect(rezonedScans([town], [beijing], 'yanwen').size).toBe(0);
    expect(rezonedScans([town], [beijing], 'huaya-express', new Map([['huaya-express:other', 'huaya-express:beijing']])).size).toBe(0);
  });

  it('takes over the carrier\'s row stored before the parcel had its carrier, and leaves a provider\'s copy', () => {
    const unnamed = { ...beijing, provider_event_id: 'unknown:beijing' };
    expect([...rezonedScans([town], [unnamed], 'huaya-express')]).toEqual([['huaya-express:town', 'unknown:beijing']]);
    expect(rezonedScans([town], [{ ...unnamed, universal_provider: 'Ordertracker' }], 'huaya-express').size).toBe(0);
    expect(rezonedScans([town], [{ ...unnamed, description: 'Departed facility' }], 'huaya-express').size).toBe(0);
  });

  it('takes over the row of a release that also gave or dropped the place, or misread the offset it turned the clock with', () => {
    // China Post's scan read on the place's zone with the place, then on the carrier's without it.
    expect([...rezonedScans([{ ...beijing, location: null }], [{ ...town, provider_event_id: 'huaya-express:town-placed' }], 'huaya-express')])
      .toEqual([['huaya-express:beijing', 'huaya-express:town-placed']]);
    expect([...rezonedScans([town], [{ ...beijing, location: '' }], 'huaya-express')]).toEqual([['huaya-express:town', 'huaya-express:beijing']]);
    // JRT's partner departure read on Beijing time an hour early, then on the town's zone; and an hour and a half apart.
    const early = at('2026-11-06T20:42:39+08:00', 'huaya-express:early');
    expect([...rezonedScans([town], [early], 'huaya-express')]).toEqual([['huaya-express:town', 'huaya-express:early']]);
    expect(rezonedScans([town], [at('2026-11-06T20:12:39+08:00', 'huaya-express:early')], 'huaya-express').size).toBe(1);
  });

  it('takes over the row of a scan whose place the source now names in full, read on that place\'s clock', () => {
    // JCEX's flight arrival: "US" on New York's clock, then the airport's city on its own.
    const country = at('2026-11-06T08:42:39-05:00', 'huaya-express:country', { location: 'US' });
    const city = at('2026-11-06T08:42:39-06:00', 'huaya-express:city');
    expect([...rezonedScans([city], [country], 'huaya-express')]).toEqual([['huaya-express:city', 'huaya-express:country']]);
    // Two passages through one place stay two, and so do two places at one wall clock.
    expect(rezonedScans([at('2026-11-06T14:10:00-06:00', 'huaya-express:again')], [country], 'huaya-express').size).toBe(0);
    expect(rezonedScans([city], [{ ...country, location: 'OTHER TOWN, US' }], 'huaya-express').size).toBe(0);
  });

  it('leaves a re-read row of another place, wording or code, not in whole quarter hours, over three hours apart, or on one offset', () => {
    const early = at('2026-11-06T20:42:39+08:00', 'huaya-express:early');
    expect(rezonedScans([{ ...town, location: 'OTHER TOWN, US' }], [early], 'huaya-express').size).toBe(0);
    expect(rezonedScans([{ ...town, location: null }], [early], 'huaya-express').size).toBe(0);
    expect(rezonedScans([{ ...town, description: 'Departed facility' }], [early], 'huaya-express').size).toBe(0);
    expect(rezonedScans([{ ...town, provider_code: 'B' }], [{ ...early, provider_code: 'A' }], 'huaya-express').size).toBe(0);
    expect(rezonedScans([town], [at('2026-11-06T20:43:39+08:00', 'huaya-express:early')], 'huaya-express').size).toBe(0);
    expect(rezonedScans([town], [at('2026-11-06T17:42:39+08:00', 'huaya-express:early')], 'huaya-express').size).toBe(0);
    expect(rezonedScans([town], [at('2026-11-06T07:42:39-05:00', 'huaya-express:early')], 'huaya-express').size).toBe(0);
    // Both with a place, or both without, at one wall clock: another place is another scan.
    expect(rezonedScans([{ ...town, location: 'OTHER TOWN, US' }], [beijing], 'huaya-express').size).toBe(0);
  });

  it('takes over the rows of two scans or more a release moved by as many hours', () => {
    // PostNord's scans in China, read in UTC from Swedish clocks, then on China's (synthetic times).
    const china = (time: string, id: string, description: string, extra: JsonObject = {}) =>
      at(time, `postnord:${id}`, { description, location: 'China', raw_data: { time, provider_code: 'STOPPED' }, ...extra });
    const stored = [china('2026-11-04T06:15:00Z', 'held', 'Import documents are missing'),
      china('2026-11-03T10:40:00Z', 'customs', 'The shipment item is being customs cleared', { stage: 'customs' }),
      china('2026-11-02T18:25:00Z', 'arrived', 'The shipment item has arrived at the country of destination')];
    const read = [china('2026-11-04T07:15:00+08:00', 'held-again', 'Import documents are missing'),
      china('2026-11-03T11:40:00+08:00', 'customs-again', 'The shipment item is being customs cleared', { stage: 'customs' }),
      china('2026-11-02T19:25:00+08:00', 'arrived-again', 'The shipment item has arrived at the country of destination')];
    expect([...rezonedScans(read, stored, 'postnord')]).toEqual([['postnord:held-again', 'postnord:held'],
      ['postnord:customs-again', 'postnord:customs'], ['postnord:arrived-again', 'postnord:arrived']]);
    // The same label on both, as a system that writes its own clock leaves them.
    const relabelled = read.map((scan) => ({ ...scan, raw_data: { ...scan.raw_data, time: new Date(scan.occurred_at).toISOString() } }));
    expect(rezonedScans(relabelled, stored, 'postnord').size).toBe(3);
    // One alone, a row the answer still lists, another shift each, other places or codes, days alone: scans of their own.
    expect(rezonedScans(read.slice(0, 1), stored, 'postnord').size).toBe(0);
    expect(rezonedScans([...read.slice(0, 2), stored[0]!], stored, 'postnord').size).toBe(0);
    expect(rezonedScans([read[0]!, china('2026-11-03T12:40:00+08:00', 'customs-again', 'The shipment item is being customs cleared', { stage: 'customs' })],
      stored, 'postnord').size).toBe(0);
    expect(rezonedScans(read.map((scan) => ({ ...scan, location: 'Hong Kong' })), stored, 'postnord').size).toBe(0);
    expect(rezonedScans(read.map((scan) => ({ ...scan, raw_data: { ...scan.raw_data, provider_code: 'EN_ROUTE' } })), stored, 'postnord').size).toBe(0);
    // Once one is past when its row was first stored, all keep their rows' times, so the next check finds them together.
    const held = new Map<string, string>();
    const early = stored.map((row) => ({ ...row, created_at: '2026-11-04T06:20:00Z' }));
    const later = [china('2026-11-04T22:15:00+08:00', 'held-later', 'Import documents are missing'),
      china('2026-11-04T02:40:00+08:00', 'customs-later', 'The shipment item is being customs cleared', { stage: 'customs' })];
    expect(rezonedScans(later, early, 'postnord', new Map(), held).size).toBe(2);
    expect([...held]).toEqual([['postnord:held-later', 'postnord:held'], ['postnord:customs-later', 'postnord:customs']]);
  });

  it('takes over the rows of two scans or more a carrier moved by as many hours when it dropped their place', () => {
    // MailAmericas' origin warehouse, on China's clock with its place, then on the destination's without one (synthetic times).
    const warehouse = (time: string, id: string, description: string, location: string | null, code: string) =>
      at(time, `mailamericas:${id}`, { description, location, raw_data: { time, provider_code: code } });
    const stored = [warehouse('2026-11-04T18:20:00+08:00', 'in', 'Origin warehouse: Received', 'CHN', 'WH-1'),
      warehouse('2026-11-04T18:27:00+08:00', 'out', 'Origin warehouse: Left', 'CHN', 'WH-3')];
    const read = [warehouse('2026-11-04T05:20:00+08:00', 'in-again', 'Origin warehouse: Received', null, 'WH-1'),
      warehouse('2026-11-04T05:27:00+08:00', 'out-again', 'Origin warehouse: Left', null, 'WH-3')];
    const taken = [['mailamericas:in-again', 'mailamericas:in'], ['mailamericas:out-again', 'mailamericas:out']];
    expect([...rezonedScans(read, stored, 'mailamericas')]).toEqual(taken);
    // One alone is the carrier's next scan, and so are two that did not move alike.
    expect(rezonedScans(read.slice(0, 1), stored, 'mailamericas').size).toBe(0);
    expect(rezonedScans([read[0]!, warehouse('2026-11-04T06:27:00+08:00', 'out-again', 'Origin warehouse: Left', null, 'WH-3')],
      stored, 'mailamericas').size).toBe(0);
    // Another place is another scan.
    expect(rezonedScans(read.map((scan) => ({ ...scan, location: 'ESP' })), stored, 'mailamericas').size).toBe(0);
  });

  it('leaves a later scan told in two languages at one instant', () => {
    const told = (time: string, id: string, description: string) => at(time, `jrt:${id}`, { description, location: 'Guangzhou, CN' });
    const both = (time: string, id: string) => [told(time, `${id}-en`, 'On the way'), told(time, `${id}-zh`, '途中')];
    expect(rezonedScans(both('2026-11-05T15:40:00+08:00', 'later'), both('2026-11-05T10:10:00+08:00', 'earlier'), 'jrt').size).toBe(0);
  });

  it('leaves the scans of a carrier that tells one step each day in the same words', () => {
    const step = (time: string, id: string) => at(time, `usps:${id}`, { description: 'In Transit to Next Facility', location: null });
    // The answer lists the latest two steps; whole hours lie between some of the four, never the same twice.
    expect(rezonedScans([step('2026-11-05T09:10:00-05:00', 'a'), step('2026-11-05T21:10:00-05:00', 'b')],
      [step('2026-11-05T00:10:00-05:00', 'c'), step('2026-11-05T02:10:00-05:00', 'd')], 'usps').size).toBe(0);
  });

  it('matches one to one', () => {
    const twin = at('2026-11-06T08:42:39-06:00', 'huaya-express:twin');
    expect(rezonedScans([town, twin], [beijing], 'huaya-express').size).toBe(0);
  });

  it('keeps the row\'s time when the scan is dated past when the row was first stored', () => {
    const held = new Map<string, string>();
    const late = { ...beijing, created_at: '2026-11-06T01:00:00Z' };
    expect(rezonedScans([town], [late], 'huaya-express', new Map(), held).size).toBe(1);
    expect([...held]).toEqual([['huaya-express:town', 'huaya-express:beijing']]);
  });
});

describe('a scan its carrier moves a little', () => {
  // A carrier moved a departure an hour later and lists only the later time (synthetic place and times).
  const place = 'EXAMPLE CITY DISTRIBUTION CENTER';
  const at = (time: string, id: string, description = 'Departed Facility', extra: JsonObject = {}) => ({
    provider_event_id: id, occurred_at: new Date(time).toISOString(), stage: 'in_transit', description, location: place,
    raw_data: { time }, ...extra,
  });
  const label = at('2026-10-21T17:45:00-07:00', 'usps:label', 'Shipping Label Created', { stage: 'registered' });
  const arrived = at('2026-10-22T21:56:00-07:00', 'usps:arrived', 'Arrived at Facility');
  const departed = at('2026-10-23T01:55:00-07:00', 'usps:departed');
  const later = at('2026-10-23T03:00:00-07:00', 'usps:departed-later');
  const stored = [label, arrived, departed];
  // The same scans from another carrier, which re-dates none of them past three hours or past their storing.
  const of = (source: string, ...rows: JsonObject[]) =>
    rows.map((row) => ({ ...row, provider_event_id: String(row.provider_event_id).replace(/^usps:/, `${source}:`) }));

  it('takes over the row the answer no longer lists, up to three hours later', () => {
    expect(pairs(retimedScans([label, arrived, later], stored, 'usps'))).toEqual([['usps:departed-later', 'usps:departed']]);
    const threeHours = at('2026-10-23T04:55:00-07:00', 'usps:three-hours');
    expect(pairs(retimedScans([label, arrived, threeHours], stored, 'usps'))).toEqual([['usps:three-hours', 'usps:departed']]);
    // Codes that agree, wording and place apart from case and spacing.
    expect(pairs(retimedScans([label, arrived, { ...later, description: ' departed  facility', raw_data: { time: later.raw_data.time, provider_code: 'DEP' } }],
      [label, arrived, { ...departed, raw_data: { ...departed.raw_data, provider_code: 'DEP' } }], 'usps'))).toEqual([['usps:departed-later', 'usps:departed']]);
  });

  it('keeps a row the answer still lists: the carrier tells both scans', () => {
    expect(retimedScans([label, arrived, departed, later], stored, 'usps').size).toBe(0);
  });

  it('keeps a row the next round of the same scan replaces: a carrier listing only the latest of a run shows another scan', () => {
    // TNT scans a parcel held at its depot each working day and lists only the latest scan.
    expect(retimedScans(of('tnt', label, arrived, at('2026-10-23T04:56:00-07:00', 'usps:over-three-hours')), of('tnt', ...stored), 'tnt').size).toBe(0);
    expect(retimedScans(of('tnt', label, arrived, at('2026-10-24T00:21:00-07:00', 'usps:next-day')), of('tnt', ...stored), 'tnt').size).toBe(0);
    // A USPS scan other than a departure, over three hours on, is the next one too.
    const sorted = at('2026-10-23T01:55:00-07:00', 'usps:sorted', 'Processed through Facility');
    expect(retimedScans([label, arrived, at('2026-10-23T04:56:00-07:00', 'usps:sorted-later', 'Processed through Facility')], [label, arrived, sorted], 'usps').size).toBe(0);
  });

  it('takes over the row the answer no longer lists, up to an hour earlier', () => {
    // USPS moved a facility arrival a minute earlier and listed only the earlier time.
    const minute = at('2026-10-23T01:54:00-07:00', 'usps:minute-earlier');
    expect(pairs(retimedScans([label, arrived, minute], stored, 'usps'))).toEqual([['usps:minute-earlier', 'usps:departed']]);
    const hour = at('2026-10-23T00:55:00-07:00', 'usps:hour-earlier');
    expect(pairs(retimedScans([label, arrived, hour], stored, 'usps'))).toEqual([['usps:hour-earlier', 'usps:departed']]);
    expect(retimedScans([label, arrived, at('2026-10-23T00:54:00-07:00', 'usps:over-an-hour-earlier')], stored, 'usps').size).toBe(0);
    // Nor past a scan of the carrier, nor with no older scan of the carrier in the answer.
    const sorted = at('2026-10-23T01:30:00-07:00', 'usps:sorted', 'Processed at Facility');
    expect(retimedScans([label, arrived, sorted, at('2026-10-23T01:20:00-07:00', 'usps:before-sorting')], [...stored, sorted], 'usps').size).toBe(0);
    expect(retimedScans([minute], stored, 'usps').size).toBe(0);
  });

  it('takes over a row stored with no stage of its own, whatever its stage', () => {
    // A notice keeps the stage of the scan before it: an older release stored this one pending.
    const notice = (time: string, id: string, stage: string) => at(time, id, 'Notice sent', { stage, raw_data: { time, provider_code: 'NT', stage_source: 'none' } });
    const before = at('2026-10-23T01:50:00-07:00', 'chronopost:ready', 'Ready at pickup point', { stage: 'ready_for_pickup' });
    const scans = of('chronopost', label, arrived, before);
    const row = notice('2026-10-23T01:55:30-07:00', 'chronopost:notice', 'pending');
    const earlier = notice('2026-10-23T01:55:27-07:00', 'chronopost:notice-earlier', 'ready_for_pickup');
    expect(pairs(retimedScans([...scans, earlier], [...scans, row], 'chronopost'))).toEqual([['chronopost:notice-earlier', 'chronopost:notice']]);
    // A row with a stage of its own keeps it apart.
    const staged = { ...row, raw_data: { ...row.raw_data, stage_source: 'carrier_map' } };
    expect(retimedScans([...scans, earlier], [...scans, staged], 'chronopost').size).toBe(0);
  });

  it('needs the same wording, place and stage, and codes that agree', () => {
    for (const scan of [
      { ...later, description: 'Departed Post Office' },
      { ...later, location: 'OTHER CITY DISTRIBUTION CENTER' },
      { ...later, stage: 'out_for_delivery' },
      { ...later, raw_data: { ...later.raw_data, provider_code: 'OTHER' } },
    ]) {
      const rows = [label, arrived, { ...departed, raw_data: { ...departed.raw_data, provider_code: 'DEP' } }];
      expect(retimedScans([label, arrived, { ...scan, raw_data: { provider_code: 'DEP', ...scan.raw_data } }], rows, 'usps').size).toBe(0);
    }
  });

  it('needs nothing of the carrier between the two, and an older scan of the carrier in the answer', () => {
    // A scan between them makes the later one the next visit.
    const between = at('2026-10-23T02:30:00-07:00', 'usps:between', 'Arrived at Facility');
    expect(retimedScans([label, arrived, between, later], stored, 'usps').size).toBe(0);
    expect(retimedScans([label, arrived, later], [...stored, between], 'usps').size).toBe(0);
    // An answer that starts after the row may be a shorter window of the history.
    expect(retimedScans([later], stored, 'usps').size).toBe(0);
  });

  it('leaves a later scan past when the row was first stored a scan of its own', () => {
    // DHL Express lists only a facility's latest "Processed at": the later one is the next scan, not the first moved.
    const storedAt = (createdAt: string | undefined) => of('dhl-express', label, arrived, { ...departed, created_at: createdAt });
    const answer = of('dhl-express', label, arrived, later);
    expect(retimedScans(answer, storedAt('2026-10-23T09:10:00+00:00'), 'dhl-express').size).toBe(0);
    // Within five minutes of the storing, stored after the later time, or when the storing is unknown, it moves.
    for (const createdAt of ['2026-10-23T09:56:00+00:00', '2026-10-23T10:30:00Z', undefined, 'never']) {
      expect(pairs(retimedScans(answer, storedAt(createdAt), 'dhl-express'))).toEqual([['dhl-express:departed-later', 'dhl-express:departed']]);
    }
    // Earlier, it moves whenever the row was stored.
    const hour = of('dhl-express', label, arrived, at('2026-10-23T00:55:00-07:00', 'usps:hour-earlier'));
    expect(pairs(retimedScans(hour, storedAt('2026-10-23T09:00:00Z'), 'dhl-express'))).toEqual([['dhl-express:hour-earlier', 'dhl-express:departed']]);
  });

  it('takes a USPS departure re-dated up to a day on over its row, past when the row was first stored', () => {
    // USPS withdrew a "Departed USPS Facility" and listed it again ten and a half hours on.
    const storedRow = { ...departed, description: 'Departed USPS Facility', created_at: '2026-10-23T09:10:00Z' };
    const rows = [label, arrived, storedRow];
    const redated = (time: string, id: string) => at(time, id, 'Departed USPS Facility');
    expect(pairs(retimedScans([label, arrived, redated('2026-10-23T12:25:00-07:00', 'usps:redated')], rows, 'usps')))
      .toEqual([['usps:redated', 'usps:departed']]);
    expect(pairs(retimedScans([label, arrived, redated('2026-10-24T01:55:00-07:00', 'usps:day-on')], rows, 'usps')))
      .toEqual([['usps:day-on', 'usps:departed']]);
    // Not over a day on, nor past a scan of USPS between the two, nor while the answer still lists the row.
    expect(retimedScans([label, arrived, redated('2026-10-24T01:56:00-07:00', 'usps:over-a-day')], rows, 'usps').size).toBe(0);
    const between = at('2026-10-23T08:00:00-07:00', 'usps:between', 'Arrived at USPS Facility');
    expect(retimedScans([label, arrived, between, redated('2026-10-23T12:25:00-07:00', 'usps:redated')], [...rows, between], 'usps').size).toBe(0);
    expect(retimedScans([label, arrived, storedRow, redated('2026-10-23T12:25:00-07:00', 'usps:redated')], rows, 'usps').size).toBe(0);
    // Another carrier's departure keeps the three hours and the first storing.
    expect(retimedScans(of('dhl-express', label, arrived, redated('2026-10-23T12:25:00-07:00', 'usps:redated')), of('dhl-express', ...rows), 'dhl-express').size).toBe(0);
  });

  it('takes a BRT departure re-dated a day on to the minute over its row, past the DPD milestones between', () => {
    // BRT listed a parcel's departure from its first depot at 21:00, and the next day only one at 21:00 that day, with
    // the DPD network's hand-over of the parcel BRT sent abroad between the two (synthetic depot and times).
    const brt = (time: string, id: string, description: string, extra: JsonObject = {}) =>
      ({ ...at(time, `brt:${id}`, description), location: 'EXAMPLE DEPOT', ...extra });
    const booked = brt('2026-12-01T12:00:00+01:00', 'booked', 'BOOKED', { stage: 'accepted' });
    const departed = brt('2026-12-01T21:00:00+01:00', 'departed', 'DEPARTED', { created_at: '2026-12-02T10:44:00Z' });
    const handed = brt('2026-12-02T18:15:49+01:00', 'handed', 'The parcel was handed over', {
      location: null, raw_data: { time: '2026-12-02T18:15:49+01:00', provider_code: 'PARCEL_HANDED' },
    });
    const stored = [booked, departed, handed];
    const redated = (time: string, id: string, description = 'DEPARTED') => brt(time, id, description);
    expect(pairs(retimedScans([booked, handed, redated('2026-12-02T21:00:00+01:00', 'redated')], stored, 'brt')))
      .toEqual([['brt:redated', 'brt:departed']]);
    // In Italian too.
    const partita = { ...departed, description: 'PARTITA' };
    expect(pairs(retimedScans([booked, handed, redated('2026-12-02T21:00:00+01:00', 'redated', 'PARTITA')], [booked, partita, handed], 'brt')))
      .toEqual([['brt:redated', 'brt:departed']]);
    // Not a minute off a day, nor hours on, nor past a scan at BRT's depots between the two.
    for (const time of ['2026-12-02T21:01:00+01:00', '2026-12-02T20:59:00+01:00', '2026-12-02T07:00:00+01:00']) {
      expect(retimedScans([booked, handed, redated(time, 'other')], stored, 'brt').size).toBe(0);
    }
    const arrived = brt('2026-12-02T09:00:00+01:00', 'arrived', 'ARRIVED');
    expect(retimedScans([booked, arrived, handed, redated('2026-12-02T21:00:00+01:00', 'redated')], [...stored, arrived], 'brt').size).toBe(0);
    // Another of BRT's scans, or another carrier's departure, keeps the three hours and the first storing.
    const sorted = { ...departed, description: 'SORTED' };
    expect(retimedScans([booked, handed, redated('2026-12-02T21:00:00+01:00', 'sorted', 'SORTED')], [booked, sorted, handed], 'brt').size).toBe(0);
    const dpd = (rows: JsonObject[]) => rows.map((row) => ({ ...row, provider_event_id: String(row.provider_event_id).replace(/^brt:/, 'dpd:') }));
    expect(retimedScans(dpd([booked, handed, redated('2026-12-02T21:00:00+01:00', 'redated')]), dpd(stored), 'dpd').size).toBe(0);
  });

  it('keeps the time the row was first stored with while the row shows another', () => {
    const moved = retimedScans([label, arrived, later], stored, 'usps');
    const [row] = withIdentities([later], moved, stored, moved);
    expect(row).toMatchObject({ provider_event_id: 'usps:departed', raw_data: { time: later.raw_data.time, retimed_from: departed.raw_data.time } });
    // Another take-over leaves no mark of its own.
    expect(withIdentities([later], moved, stored)[0]!.raw_data).toEqual(later.raw_data);
    // The next check meets the row under its old identity and keeps the mark; a second move keeps the first time.
    const rows = [label, arrived, row!];
    expect(withIdentities([later], restatedIdentities([label, arrived, later], rows), rows)[0]!.raw_data)
      .toMatchObject({ retimed_from: departed.raw_data.time });
    const again = at('2026-10-23T04:00:00-07:00', 'usps:departed-again');
    const movedAgain = retimedScans([label, arrived, again], rows, 'usps');
    expect(withIdentities([again], movedAgain, rows, movedAgain)[0]).toMatchObject({
      provider_event_id: 'usps:departed', raw_data: { time: again.raw_data.time, retimed_from: departed.raw_data.time },
    });
    // Back at its first time, the row needs no mark.
    expect(withIdentities([departed], new Map(), rows)[0]!.raw_data).toEqual(departed.raw_data);
  });

  it('leaves two alike scans or rows, other sources, observations, days alone and matched scans alone', () => {
    expect(retimedScans([label, arrived, later, at('2026-10-23T03:30:00-07:00', 'usps:departed-again')], stored, 'usps').size).toBe(0);
    expect(retimedScans([label, arrived, later], [...stored, at('2026-10-23T01:56:00-07:00', 'usps:departed-twice')], 'usps').size).toBe(0);
    const universal = (row: JsonObject) => ({ ...row, provider_event_id: String(row.provider_event_id).replace('usps:', 'unknown:') });
    expect(retimedScans([label, arrived, later].map(universal), stored.map(universal), 'unknown').size).toBe(0);
    expect(retimedScans([label, arrived, later], stored, 'fedex').size).toBe(0);
    expect(retimedScans([label, arrived, later], [label, arrived, { ...departed, provider_event_id: 'fedex:departed' }], 'usps').size).toBe(0);
    expect(retimedScans([label, arrived, later], [label, arrived, { ...departed, observed_without_provider_timestamp: true }], 'usps').size).toBe(0);
    const days = [label, arrived, { ...departed, occurred_at: '2026-10-23T00:00:00.000Z', raw_data: { time: '2026-10-23' } }];
    expect(retimedScans([label, arrived, { ...later, occurred_at: '2026-10-23T01:00:00.000Z' }], days, 'usps').size).toBe(0);
    expect(retimedScans([label, arrived, later], stored, 'usps', new Map([['usps:departed-later', 'unknown:copy']])).size).toBe(0);
    expect(retimedScans([label, arrived, later], stored, 'usps', new Map([['usps:other', 'usps:departed']])).size).toBe(0);
  });
});

describe('scans a carrier and a universal provider both report', () => {
  // A carrier's Eastern scans, stored from its own lookup.
  const carrier = [
    row('gofo:delivered', '2026-01-04T21:58:30+00:00', 'Delivered'),
    row('gofo:out', '2026-01-04T12:59:03+00:00', 'Out for Delivery'),
    row('gofo:label', '2026-01-02T12:30:00+00:00', 'Shipping Label Created', 'registered'),
  ];

  it('leaves out a universal copy at the same instant or read in the wrong zone', () => {
    const shared = sharedScans([
      // Pacific offsets on Eastern clocks put these three hours late.
      scan('unknown:delivered', '2026-01-05T00:58:30Z', 'Delivered'),
      scan('unknown:out', '2026-01-04T15:59:03Z', 'OUT FOR  delivery'),
      scan('unknown:label', '2026-01-02T12:30:00Z', 'Label created', 'registered'),
      scan('unknown:exception', '2026-01-03T21:10:00Z', 'Delivery Exception, Business Closed.'),
    ], carrier);

    expect(pairs(shared.skipped)).toEqual([
      ['unknown:delivered', 'gofo:delivered'], ['unknown:label', 'gofo:label'], ['unknown:out', 'gofo:out'],
    ]);
    expect(shared.reused.size).toBe(0);
    expect([...shared.shifted].sort()).toEqual(['unknown:delivered', 'unknown:out']);
  });

  it('lets the carrier take over the universal copy stored while its lookup was down', () => {
    const stored = [
      ...carrier.slice(2),
      row('unknown:out', '2026-01-04T15:59:03+00:00', 'Out for Delivery'),
      row('unknown:exception', '2026-01-03T23:10:00+00:00',
        'Delivery Exception, Business Closed. For Delivery Issues & Tracking Support, Contact GOFO at +1 000 000-0000 or support@example.com'),
    ];
    const events = [
      scan('gofo:out', '2026-01-04T12:59:03Z', 'Out for Delivery'),
      scan('gofo:exception', '2026-01-03T21:10:00Z', 'Delivery Exception, Business Closed.'),
      scan('gofo:label', '2026-01-02T12:30:00Z', 'Shipping Label Created'),
    ];
    const shared = sharedScans(events, stored);

    expect(pairs(shared.reused)).toEqual([['gofo:exception', 'unknown:exception'], ['gofo:out', 'unknown:out']]);
    expect(shared.skipped.size).toBe(0);
    expect(withIdentities(events, shared.reused).map((event) => event.provider_event_id))
      .toEqual(['unknown:out', 'unknown:exception', 'gofo:label']);
    // A carrier never takes over another carrier's row.
    expect(sharedScans([scan('dhl:out', '2026-01-04T12:59:03Z', 'Out for Delivery')], carrier).reused.size).toBe(0);
  });

  it('never lets a universal reply move or reword a row a carrier corrected', () => {
    const corrected = [row('unknown:out', '2026-01-04T12:59:03+00:00', 'Out for Delivery')];
    const late = sharedScans([scan('unknown:out', '2026-01-04T15:59:03Z', 'Out for Delivery')], corrected);
    expect(pairs(late.skipped)).toEqual([['unknown:out', 'unknown:out']]);
    expect([...late.shifted]).toEqual(['unknown:out']);
    const sameInstant = sharedScans([scan('unknown:out', '2026-01-04T12:59:03Z', 'With delivery courier')], corrected);
    expect(pairs(sameInstant.skipped)).toEqual([['unknown:out', 'unknown:out']]);
    expect(sameInstant.reused.size + sameInstant.shifted.size).toBe(0);
    // A carrier's scan whose own identity is stored is left to the upsert.
    const own = sharedScans([scan('gofo:out', '2026-01-04T12:59:03Z', 'Out for Delivery')], [row('gofo:out', '2026-01-04T12:59:03+00:00', 'Out for Delivery')]);
    expect(own.skipped.size + own.reused.size).toBe(0);
  });

  it('matches whole quarter hours up to 14 hours away, times to the minute with the same wording only', () => {
    const stored = [row('gofo:out', '2026-01-04T12:00:00+00:00', 'Out for Delivery')];
    const skipped = (occurredAt: string, description = 'Out for Delivery') => sharedScans(
      [scan('unknown:out', occurredAt, description)], stored,
    ).skipped.size;
    // A copy with seconds of its own meets a carrier's scan in whole minutes at the copy's minute.
    for (const occurredAt of ['2026-01-04T12:45:00Z', '2026-01-04T17:30:00Z', '2026-01-05T02:00:00Z', '2026-01-03T22:00:00Z', '2026-01-04T13:00:01Z']) {
      expect(skipped(occurredAt), occurredAt).toBe(1);
    }
    for (const occurredAt of ['2026-01-04T12:20:00Z', '2026-01-05T02:15:00Z', '2026-01-03T21:45:00Z', '2026-01-04T13:01:01Z', 'not a time']) {
      expect(skipped(occurredAt), occurredAt).toBe(0);
    }
    // A carrier's scan with seconds is compared to the second.
    expect(sharedScans([scan('unknown:out', '2026-01-04T13:00:30Z', 'Out for Delivery')],
      [row('gofo:out', '2026-01-04T12:00:30+00:00', 'Out for Delivery')]).skipped.size).toBe(1);
    expect(sharedScans([scan('unknown:out', '2026-01-04T13:00:01Z', 'Out for Delivery')],
      [row('gofo:out', '2026-01-04T12:00:30+00:00', 'Out for Delivery')]).skipped.size).toBe(0);
    for (const description of ['Out for delivery today', 'Delivered', '']) expect(skipped('2026-01-04T15:00:00Z', description)).toBe(0);
    // A trailing sentence counts only after a finished one.
    expect(sharedScans([scan('unknown:x', '2026-01-04T15:00:00Z', 'Out for Delivery. Call us')],
      [row('gofo:x', '2026-01-04T12:00:00+00:00', 'Out for Delivery.')]).skipped.size).toBe(1);
    // So does a detail after an arrow (17TRACK's), but not a word run on.
    expect(skipped('2026-01-04T13:00:00Z', 'Out for Delivery -> Your item is out for delivery')).toBe(1);
    expect(skipped('2026-01-04T13:00:00Z', 'Out for Delivery->Your item')).toBe(0);
  });

  it('reads wording followed by its place after a comma as the same wording', () => {
    // 17TRACK's label on the scan's own offset; Ordertracker's on its wall clock as UTC, five hours on, its place in its words.
    const stored = [{ ...row('unknown:label', '2026-01-02T02:39:00+00:00', 'Shipping Label Created', 'registered'),
      location: 'EXAMPLE TOWN, ST 00000' }];
    const skipped = (description: string, location?: string) => sharedScans([{
      ...scan('unknown:label-copy', '2026-01-01T21:39:00Z', description, 'registered'), ...(location ? { location } : {}),
    }], stored).skipped.size;
    expect(skipped('Shipping Label Created, EXAMPLE TOWN, ST 00000', 'EXAMPLE TOWN, ST 00000')).toBe(1);
    expect(skipped('Shipping Label Created, Example Town, ST 00000')).toBe(1);
    // Other words after the comma, or another place, are another scan.
    expect(skipped('Shipping Label Created, USPS Awaiting Item', 'EXAMPLE TOWN, ST 00000')).toBe(0);
    expect(skipped('Shipping Label Created, OTHER TOWN, ST 00000')).toBe(0);
  });

  it('matches the same wording dated to the minute the other scan falls in, without a clock offset', () => {
    const precise = row('ups:label', '2026-01-02T21:25:25+00:00', 'Label Created', 'registered');
    const late = sharedScans([scan('unknown:label', '2026-01-02T21:25:00Z', 'label created')], [precise]);
    expect(pairs(late.skipped)).toEqual([['unknown:label', 'ups:label']]);
    expect(late.shifted.size).toBe(0);
    // The carrier's scan takes over the copy stored to the minute, which then keeps its second.
    const early = sharedScans([scan('ups:label', '2026-01-02T21:25:25Z', 'Label Created')],
      [row('unknown:label', '2026-01-02T21:25:00+00:00', 'Label Created')]);
    expect(pairs(early.reused)).toEqual([['ups:label', 'unknown:label']]);
    expect(early.shifted.size).toBe(0);
    const again = sharedScans([scan('unknown:label', '2026-01-02T21:25:00Z', 'Label Created')],
      [row('unknown:label', '2026-01-02T21:25:25+00:00', 'Label Created')]);
    expect(pairs(again.skipped)).toEqual([['unknown:label', 'unknown:label']]);
    expect(again.shifted.size).toBe(0);
  });

  it('leaves out a copy of a scan the carrier dated by its day alone, without a clock offset', () => {
    // USPS's day alone starts at midnight in New York; a provider copies the scan an hour into that day.
    const printed = { ...row('usps:printed', '2026-01-04T05:00:00+00:00', 'Shipping Label Printed at Post Office', 'registered'),
      raw_data: { local_time: '2026-01-04' } };
    const late = sharedScans([scan('unknown:printed', '2026-01-04T06:00:00Z', printed.description, 'registered')], [printed]);
    expect(pairs(late.skipped)).toEqual([['unknown:printed', 'usps:printed']]);
    expect(late.shifted.size).toBe(0);
    // Nor has such a copy a clock.
    const day = { ...scan('unknown:printed', '2026-01-04T06:00:00Z', printed.description, 'registered'),
      raw_data: { universal_provider: '17TRACK', local_time: '2026-01-04' } };
    expect(sharedScans([day], [{ ...printed, raw_data: {} }]).shifted.size).toBe(0);
    // A scan with a clock still shows one.
    expect([...sharedScans([scan('unknown:printed', '2026-01-04T06:00:00Z', printed.description, 'registered')],
      [{ ...printed, raw_data: {} }]).shifted]).toEqual(['unknown:printed']);
  });

  it('matches the same wording dated to the second the other scan falls in', () => {
    // Nova Poshta keeps milliseconds; Ordertracker's copy of its scan keeps whole seconds.
    const copy = row('unknown:customs', '2026-01-07T03:15:23+00:00', 'Placed at the customs terminal', 'customs');
    const own = sharedScans([scan('nova-poshta:customs', '2026-01-07T03:15:23.164Z', 'Placed at the customs terminal', 'customs')], [copy]);
    expect(pairs(own.reused)).toEqual([['nova-poshta:customs', 'unknown:customs']]);
    expect(own.shifted.size).toBe(0);
    const late = sharedScans([scan('unknown:customs', '2026-01-07T03:15:23Z', 'Placed at the customs terminal', 'customs')],
      [row('nova-poshta:customs', '2026-01-07T03:15:23.164+00:00', 'Placed at the customs terminal', 'customs')]);
    expect(pairs(late.skipped)).toEqual([['unknown:customs', 'nova-poshta:customs']]);
    // The next second, or two times that both carry milliseconds, are other scans.
    for (const at of ['2026-01-07T03:15:24.164Z', '2026-01-07T03:15:23.500Z']) {
      const shared = sharedScans([scan('nova-poshta:customs', at, 'Placed at the customs terminal', 'customs')],
        [row('unknown:customs', '2026-01-07T03:15:23.164+00:00', 'Placed at the customs terminal', 'customs')]);
      expect(shared.reused.size, at).toBe(0);
    }
  });

  it('leaves a minute apart, other wording, both to the second, or two rows in the minute alone', () => {
    const matched = (at: string, description = 'Label Created', rows = [row('ups:label', '2026-01-02T21:25:25+00:00', 'Label Created')]) => {
      const shared = sharedScans([scan('unknown:label', at, description)], rows);
      return shared.skipped.size + shared.reused.size;
    };
    expect(matched('2026-01-02T21:25:00Z')).toBe(1);
    for (const at of ['2026-01-02T21:26:00Z', '2026-01-02T21:24:00Z', '2026-01-02T21:25:40Z']) expect(matched(at), at).toBe(0);
    expect(matched('2026-01-02T21:25:00Z', 'Picked up')).toBe(0);
    expect(matched('2026-01-02T21:25:00Z', 'Label Created', [
      row('ups:label', '2026-01-02T21:25:25+00:00', 'Label Created'), row('ups:again', '2026-01-02T21:25:50+00:00', 'Label Created'),
    ])).toBe(0);
    // A row at the scan's own instant, or one the batch shows at its own instant, is not a copy's twin.
    expect(matched('2026-01-02T21:25:00Z', 'Label Created', [
      row('ups:label', '2026-01-02T21:25:25+00:00', 'Label Created'), row('ups:other', '2026-01-02T21:25:00+00:00', 'Picked up'),
    ])).toBe(0);
    expect(sharedScans([scan('unknown:label', '2026-01-02T21:25:00Z', 'Label Created'),
      scan('unknown:other', '2026-01-02T21:25:25Z', 'Ready')], [row('ups:label', '2026-01-02T21:25:25+00:00', 'Label Created')])
      .skipped.has('unknown:label')).toBe(false);
    // Two carriers' scans are not a copy.
    expect(sharedScans([scan('dpd:label', '2026-01-02T21:25:00Z', 'Label Created')],
      [row('ups:label', '2026-01-02T21:25:25+00:00', 'Label Created')]).reused.size).toBe(0);
  });

  it('matches another provider\'s row of the same wording at the next whole minute, whichever arrives first', () => {
    const named = (event: JsonObject, provider: string) => ({ ...event, raw_data: { universal_provider: provider } });
    const ship24 = named(row('unknown:ship24', '2026-01-03T13:40:01+00:00', 'Delivered', 'delivered'), 'Ship24');
    const copy = (at: string, description = 'Delivered', stage = 'delivered', provider = '17TRACK') => (
      named(scan('unknown:17track', at, description, stage), provider));
    const late = sharedScans([copy('2026-01-03T13:41:00Z')], [ship24]);
    expect(pairs(late.skipped)).toEqual([['unknown:17track', 'unknown:ship24']]);
    expect(late.shifted.size).toBe(0);
    const early = sharedScans([named(scan('unknown:ship24', '2026-01-03T13:40:01Z', 'Delivered', 'delivered'), 'Ship24')],
      [named(row('unknown:17track', '2026-01-03T13:41:00+00:00', 'Delivered', 'delivered'), '17TRACK')]);
    expect(pairs(early.skipped)).toEqual([['unknown:ship24', 'unknown:17track']]);
    expect(early.shifted.size).toBe(0);
    // A minute or more away, a time with seconds after the row's minute, other words or stage, or the same provider stay apart.
    const matched = (event: JsonObject, rows: JsonObject[] = [ship24]) => {
      const shared = sharedScans([event], rows);
      return shared.skipped.size + shared.reused.size;
    };
    for (const at of ['2026-01-03T13:41:01Z', '2026-01-03T13:42:00Z']) expect(matched(copy(at)), at).toBe(0);
    expect(matched(copy('2026-01-03T13:41:00Z', 'Delivery attempted'))).toBe(0);
    expect(matched(copy('2026-01-03T13:41:00Z', 'Delivered', 'in_transit'))).toBe(0);
    expect(matched(copy('2026-01-03T13:41:00Z', 'Delivered', 'delivered', 'Ship24'))).toBe(0);
    expect(matched(copy('2026-01-03T13:41:00Z'), [ship24,
      named(row('unknown:ordertracker', '2026-01-03T13:40:30+00:00', 'Delivered', 'delivered'), 'Ordertracker')])).toBe(0);
    // A carrier's scan is not a provider's row of it.
    expect(matched(copy('2026-01-03T13:41:00Z'), [row('dhl:delivered', '2026-01-03T13:40:01+00:00', 'Delivered', 'delivered')]))
      .toBe(0);
  });

  // A carrier's own scans, and a universal provider's own wording of them, unclassified and two hours early.
  const registered = scan('paack:registered', '2026-01-06T10:50:30Z', 'Shipment registered', 'registered');
  const accepted = scan('paack:accepted', '2026-01-06T16:38:19Z', 'Shipment accepted', 'accepted');
  const received = scan('unknown:received', '2026-01-06T08:50:30Z', 'Order details received', 'pending');
  const centre = scan('unknown:centre', '2026-01-06T14:38:19Z', 'In the distribution centre', 'pending');
  const stored = (event: ReturnType<typeof scan>) => row(String(event.provider_event_id),
    event.occurred_at.replace('Z', '+00:00'), event.description, event.stage);

  it('matches other wording on a clock a zone off, whichever source arrives first', () => {
    const late = sharedScans([received, centre], [registered, accepted].map(stored));
    expect(pairs(late.skipped)).toEqual([['unknown:centre', 'paack:accepted'], ['unknown:received', 'paack:registered']]);
    expect([...late.shifted].sort()).toEqual(['unknown:centre', 'unknown:received']);

    const early = sharedScans([registered, accepted], [received, centre].map(stored));
    expect(pairs(early.reused)).toEqual([['paack:accepted', 'unknown:centre'], ['paack:registered', 'unknown:received']]);
    expect([...early.shifted].sort()).toEqual(['paack:accepted', 'paack:registered']);
    // Classified alike, and some hours later.
    expect(sharedScans([{ ...centre, stage: 'accepted', occurred_at: '2026-01-07T03:38:19Z' }], [stored(accepted)]).skipped.size)
      .toBe(1);
  });

  it('leaves other wording a zone off alone without seconds, a stage that agrees or a carrier on one side', () => {
    const matched = (events: ReturnType<typeof scan>[], rows = [stored(accepted)]) => {
      const shared = sharedScans(events, rows);
      return shared.skipped.size + shared.reused.size;
    };
    // Times to the minute: two scans of a day often fall whole quarter hours apart.
    expect(matched([{ ...centre, occurred_at: '2026-01-06T14:38:00Z' }],
      [stored({ ...accepted, occurred_at: '2026-01-06T16:38:00Z' })])).toBe(0);
    for (const stage of ['in_transit', 'delivered']) expect(matched([{ ...centre, stage }]), stage).toBe(0);
    // Not a zone's offset: 20 minutes, a quarter or half hour (a carrier's follow-up scan), over 14 hours.
    for (const occurredAt of ['2026-01-06T16:18:19Z', '2026-01-06T16:23:19Z', '2026-01-06T16:08:19Z', '2026-01-07T06:53:19Z']) {
      expect(matched([{ ...centre, occurred_at: occurredAt }]), occurredAt).toBe(0);
    }
    // Two copies, or two carriers' scans, are not a carrier's clock against a provider's.
    expect(matched([centre], [stored({ ...accepted, provider_event_id: 'unknown:accepted' })])).toBe(0);
    expect(matched([{ ...accepted, provider_event_id: 'dpd:accepted', occurred_at: centre.occurred_at }])).toBe(0);
    // Two rows a zone away, or a row already at the scan's instant.
    expect(matched([centre], [stored(accepted), stored({ ...accepted, provider_event_id: 'paack:again', occurred_at: '2026-01-06T17:38:19Z' })]))
      .toBe(0);
    expect(pairs(sharedScans([centre], [stored(accepted), stored({ ...registered, occurred_at: centre.occurred_at, stage: 'in_transit' })]).skipped))
      .toEqual([['unknown:centre', 'paack:registered']]);
  });

  // A copy and a carrier's scan, either one stored: the same wording four hours apart, then other wording two hours apart to the second.
  const placed = <T extends object>(event: T, location: string) => ({ ...event, location });
  const matchedIn = (scanAt: string, rowAt: string) => {
    const shared = [
      sharedScans([placed(scan('unknown:departed', '2026-01-04T12:00:00Z', 'Departed facility'), scanAt)],
        [placed(row('gofo:departed', '2026-01-04T08:00:00+00:00', 'Departed facility'), rowAt)]),
      sharedScans([placed(scan('gofo:departed', '2026-01-04T12:00:00Z', 'Departed facility'), scanAt)],
        [placed(row('unknown:departed', '2026-01-04T08:00:00+00:00', 'Departed facility'), rowAt)]),
      sharedScans([placed(centre, scanAt)], [placed(stored(accepted), rowAt)]),
      sharedScans([placed(accepted, scanAt)], [placed(stored(centre), rowAt)]),
    ];
    return shared.map(({ skipped, reused }) => skipped.size + reused.size);
  };

  it('keeps a scan from another place a zone off, in any wording and whichever source arrives first', () => {
    expect(matchedIn('Lyon, France', 'Paris, France')).toEqual([0, 0, 0, 0]);
    expect(matchedIn('Lyon Saint-Exupéry', 'PARIS NORD (FR)')).toEqual([0, 0, 0, 0]);
  });

  it('still matches a zone off with no place, a country only, or the same place written otherwise', () => {
    for (const [scanAt, rowAt] of [['', 'Paris, France'], ['Lyon', ''], ['France', 'Lyon, FR'], ['PARIS', 'Paris CDG'],
      ['Paris, FR', 'paris (75)'], ['ZUERICH, CH', 'Zürich Mülligen'], ['Hub City, EX', 'HUB CITY EX US'], ['深圳市', 'Shenzhen']]) {
      expect(matchedIn(scanAt!, rowAt!), `${scanAt} / ${rowAt}`).toEqual([1, 1, 1, 1]);
    }
  });

  it('never moves a row the batch shows at its own instant', () => {
    // The provider reports the carrier's scan at its real time too: the other scan is its own.
    const sameTime = scan('unknown:accepted', accepted.occurred_at, 'Accepted', 'accepted');
    expect(pairs(sharedScans([centre, sameTime], [stored(accepted)]).skipped)).toEqual([['unknown:accepted', 'paack:accepted']]);
    // A row a carrier took over stays with that carrier's scan, not a later scan whose seconds agree.
    const taken = row('unknown:sorted', '2026-01-06T10:00:07+00:00', 'Sorted', 'in_transit');
    const shared = sharedScans([scan('gofo:sorted', '2026-01-06T10:00:07Z', 'Sorted', 'in_transit'),
      scan('gofo:loaded', '2026-01-06T12:00:07Z', 'Loaded', 'in_transit')], [taken]);
    expect(pairs(shared.reused)).toEqual([['gofo:sorted', 'unknown:sorted']]);
    expect(shared.shifted.size).toBe(0);
  });

  it('matches other wording at the same instant, in whatever stage the provider reads it', () => {
    const skipped = (stage?: string) => sharedScans(
      [scan('unknown:label', '2026-01-02T12:30:00Z', 'Label created', stage)], carrier,
    ).skipped.size;
    expect(skipped('registered')).toBe(1);
    // A copy in wording the provider left unclassified.
    expect(skipped('pending')).toBe(1);
    // A copy the provider reads as another stage: shown, it would look like a second scan.
    expect(skipped('in_transit')).toBe(1);
    expect(skipped('exception')).toBe(1);
    expect(skipped()).toBe(0);
  });

  it('matches a carrier\'s translated scan and an unclassified copy at the same instant, whichever arrives first', () => {
    const instant = '2026-01-09T19:28:00Z';
    const own = scan('la-poste:deposited', instant, 'Votre envoi a été déposé chez notre partenaire postal', 'accepted');
    const copy = scan('unknown:deposited', instant, 'Your shipment has been deposited with postal partner', 'pending');
    const storedRow = (event: ReturnType<typeof scan>) => row(String(event.provider_event_id), event.occurred_at, event.description, event.stage);
    expect(pairs(sharedScans([own], [storedRow(copy)]).reused)).toEqual([['la-poste:deposited', 'unknown:deposited']]);
    expect(pairs(sharedScans([copy], [storedRow(own)]).skipped)).toEqual([['unknown:deposited', 'la-poste:deposited']]);
    // A copy in another classified stage too: the carrier's scan takes it over.
    expect(pairs(sharedScans([{ ...own, stage: 'in_transit' }], [storedRow({ ...copy, stage: 'registered' })]).reused))
      .toEqual([['la-poste:deposited', 'unknown:deposited']]);
    // Two new scans at the instant: the copy is one of them, and the first takes it over.
    expect(pairs(sharedScans([own, scan('la-poste:other', instant, 'Votre envoi est en transit', 'in_transit')], [storedRow(copy)]).reused))
      .toEqual([['la-poste:deposited', 'unknown:deposited']]);
  });

  it('takes over the copy at an instant that words the scan under a heading, absorbing another provider\'s wording', () => {
    const instant = '2026-01-13T16:48:40Z';
    const stored = [
      row('unknown:cainiao', instant, 'Delivery attempt failure,Can\'t contact with customer', 'failed_attempt'),
      row('unknown:headed', instant, 'Delivery Attempt Failure. Your shipment delivery attempt failed [Recipient not at home]', 'failed_attempt'),
    ];
    const shared = sharedScans([scan('ecoscooting:failed', instant, 'Your shipment delivery attempt failed [Recipient not at home]', 'failed_attempt')], stored);
    expect(pairs(shared.reused)).toEqual([['ecoscooting:failed', 'unknown:headed']]);
    expect([...shared.absorbed]).toEqual(['unknown:cainiao']);
    // A heading that is no sentence of its own, or other wording, is not the scan's: the first copy is taken over instead.
    for (const description of ['Attempt failed [Recipient not at home]', 'Second attempt. Your shipment delivery attempt failed']) {
      const other = sharedScans([scan('ecoscooting:failed', instant, 'Your shipment delivery attempt failed [Recipient not at home]', 'failed_attempt')],
        [stored[0]!, row('unknown:x', instant, description, 'failed_attempt')]);
      expect(pairs(other.reused), description).toEqual([['ecoscooting:failed', 'unknown:cainiao']]);
      expect([...other.absorbed], description).toEqual(['unknown:x']);
    }
  });

  it('matches other wording dated to the minute the other scan falls in, in any stage, one to one', () => {
    const copy = { ...row('unknown:arrived', '2026-01-13T12:27:00+00:00', 'Arrived at FedEx location', 'in_transit'), location: 'Fort Worth, TX, US' };
    const own = scan('fedex:arrived', '2026-01-13T12:27:03Z', 'At local FedEx facility', 'in_transit');
    const early = sharedScans([own], [copy]);
    expect(pairs(early.reused)).toEqual([['fedex:arrived', 'unknown:arrived']]);
    expect(early.shifted.size).toBe(0);
    const late = sharedScans([{ ...scan('unknown:arrived', '2026-01-13T12:27:00Z', 'Arrived at FedEx location', 'in_transit'), location: 'Fort Worth, TX, US' }],
      [row('fedex:arrived', '2026-01-13T12:27:03+00:00', 'At local FedEx facility', 'in_transit')]);
    expect(pairs(late.skipped)).toEqual([['unknown:arrived', 'fedex:arrived']]);
    // FedEx's scan a universal lookup gave in FedEx's codes names no provider: the carrier's row. Another provider's row is a copy.
    const viaLookup = row('unknown:facility', '2026-01-13T12:27:03+00:00', 'At local FedEx facility', 'in_transit');
    const lateCopy = { ...scan('unknown:arrived', '2026-01-13T12:27:00Z', 'Arrived at FedEx location', 'in_transit'), location: 'Fort Worth, TX, US' };
    expect(pairs(sharedScans([lateCopy], [viaLookup]).skipped)).toEqual([['unknown:arrived', 'unknown:facility']]);
    expect(sharedScans([lateCopy], [{ ...viaLookup, universal_provider: 'Track123' }]).skipped.size).toBe(0);
    const matched = (events: (ReturnType<typeof scan> & { location?: string })[], rows: ReturnType<typeof row>[] = [copy]) => {
      const shared = sharedScans(events, rows);
      return shared.reused.size + shared.skipped.size;
    };
    // In another stage too; not from another place, or with two scans or two rows in the minute.
    expect(matched([{ ...own, stage: 'out_for_delivery' }])).toBe(1);
    expect(matched([{ ...own, location: 'Memphis, TN' }])).toBe(0);
    expect(matched([own, scan('fedex:sorted', '2026-01-13T12:27:41Z', 'Sorted', 'in_transit')])).toBe(0);
    expect(matched([own], [copy, row('unknown:sorted', '2026-01-13T12:27:00+00:00', 'Sorted', 'in_transit')])).toBe(0);
    // Both to the second: two scans.
    expect(matched([own], [{ ...copy, occurred_at: '2026-01-13T12:27:30+00:00' }])).toBe(0);
  });

  it('matches a provider\'s copy to the second of a carrier\'s scan to the minute in other wording, whichever arrives first', () => {
    // Shiprocket gives the minute; 17TRACK adds seconds of its own and words the scan its own way.
    const hub = { location: 'Example Hub, IN' };
    const own = { ...row('shiprocket:hub', '2026-10-18T06:12:00+00:00', 'Shipment reached the hub', 'in_transit'), ...hub };
    const copy = { ...scan('unknown:hub', '2026-10-18T06:12:37Z', 'Arrival at sorting facility', 'in_transit'), ...hub };
    const late = sharedScans([copy], [own]);
    expect(pairs(late.skipped)).toEqual([['unknown:hub', 'shiprocket:hub']]);
    expect(late.shifted.size).toBe(0);
    const early = sharedScans([{ ...scan('shiprocket:hub', '2026-10-18T06:12:00Z', own.description, 'in_transit'), ...hub }],
      [{ ...row('unknown:hub', '2026-10-18T06:12:37+00:00', copy.description, 'in_transit'), ...hub }]);
    expect(pairs(early.reused)).toEqual([['shiprocket:hub', 'unknown:hub']]);
    expect(early.shifted.size).toBe(0);
    // Not from another place, nor with a second row in the minute.
    expect(sharedScans([{ ...copy, location: 'Other Town, IN' }], [own]).skipped.size).toBe(0);
    expect(sharedScans([copy], [own, { ...own, provider_event_id: 'shiprocket:sorted', description: 'Sorted' }]).skipped.size).toBe(0);
  });

  it('keeps a provider\'s copy that names the town of a carrier\'s scan that names none, in its minute', () => {
    // China Post's preview words a step bare and to the minute; 17TRACK adds seconds and the office's town. Invented words.
    const bare = scan('china-post:transit', '2026-11-20T19:02:00Z', 'In transit', 'in_transit');
    const copy = { ...row('unknown:transit', '2026-11-20T19:02:12+00:00', 'Departed from the sorting centre', 'in_transit'),
      location: 'Example Town', universal_provider: '17TRACK' };
    const kept = sharedScans([bare], [copy]);
    expect(pairs(kept.skipped)).toEqual([['china-post:transit', 'unknown:transit']]);
    expect(kept.reused.size + kept.absorbed.size + kept.shifted.size).toBe(0);
    // The provider's next answer finds its own row as it was.
    const again = sharedScans([{ ...scan('unknown:transit', copy.occurred_at, copy.description, 'in_transit'), location: copy.location,
      raw_data: { universal_provider: '17TRACK' } }], [copy]);
    expect(again.skipped.size + again.reused.size + again.absorbed.size).toBe(0);
    // A scan that names a town, a copy that names a country alone, in another stage or no provider's, is taken over.
    for (const [own, other] of [[{ ...bare, location: 'Example Town' }, copy], [bare, { ...copy, location: 'CN' }],
      [bare, { ...copy, stage: 'pending' }], [bare, { ...copy, universal_provider: undefined }]] as const) {
      expect(pairs(sharedScans([own], [other]).reused)).toEqual([['china-post:transit', 'unknown:transit']]);
    }
  });

  it('keeps a provider\'s copy that names the town of a carrier\'s scan that names none, at its instant', () => {
    const at = '2026-11-23T11:08:00.000Z';
    const bare = scan('china-post:arrived', at, 'Arrived in the destination country', 'in_transit');
    const copy = { ...row('unknown:arrived', at, 'Arrived at the sorting centre', 'in_transit'), location: 'Example Town',
      universal_provider: '17TRACK' };
    const kept = sharedScans([bare], [copy]);
    expect(pairs(kept.skipped)).toEqual([['china-post:arrived', 'unknown:arrived']]);
    expect(kept.reused.size + kept.absorbed.size).toBe(0);
  });

  it('lets one provider\'s copy with the town tell a carrier\'s bare scan and absorbs another provider\'s', () => {
    const at = '2026-12-24T07:00:00.000Z';
    const bare = scan('ups:arrived', at, 'Arrived at facility', 'in_transit');
    const worded = { ...row('unknown:worded', at, 'Arrived at facility', 'in_transit'), location: 'Example Town', universal_provider: '17TRACK' };
    const other = { ...worded, provider_event_id: 'unknown:other', description: 'Arrival', universal_provider: 'Ship24' };
    for (const second of [other, { ...other, location: '' }]) {
      for (const stored of [[worded, second], [second, worded]]) {
        const shared = sharedScans([bare], stored);
        expect(pairs(shared.skipped)).toEqual([['ups:arrived', 'unknown:worded']]);
        expect([...shared.absorbed]).toEqual(['unknown:other']);
        expect(shared.reused.size).toBe(0);
      }
    }
    // Its copy in another stage stays: with no carrier's row at the instant, the provider's next answer would bring it back as news.
    const round = { ...other, provider_event_id: 'unknown:round', description: 'With the courier', stage: 'out_for_delivery' };
    const shared = sharedScans([bare], [worded, round]);
    expect(pairs(shared.skipped)).toEqual([['ups:arrived', 'unknown:worded']]);
    expect(shared.absorbed.size + shared.reused.size).toBe(0);
    expect([...sharedScans([{ ...bare, location: 'Example Town' }], [worded, round]).absorbed]).toEqual(['unknown:round']);
  });

  it('stores a carrier\'s bare scan where the page leaves its fuller copy out beside another of the carrier\'s scans', () => {
    // The carrier tells the delivery and the signature in one second, the signature without its place.
    const at = '2026-12-24T10:15:40.000Z';
    const signed = scan('ups:signed', at, 'Signed for', 'delivered');
    const delivered = { ...scan('ups:delivered', at, 'Delivered', 'delivered'), location: 'Example Town' };
    const copy = { ...row('unknown:delivered', at, 'Package delivered', 'delivered'), location: 'Example Town', universal_provider: 'Ship24' };
    for (const answer of [[signed, delivered], [delivered, signed]]) {
      const shared = sharedScans(answer, [copy]);
      expect(pairs(shared.reused)).toEqual([[answer[0]!.provider_event_id, 'unknown:delivered']]);
      expect(shared.skipped.size + shared.absorbed.size).toBe(0);
    }
    // A copy in the bare scan's words, beside a notice later in the minute or one stored already.
    const notice = scan('ups:notice', '2026-12-24T10:15:58.000Z', 'The sender was told', 'delivered');
    const worded = { ...copy, description: 'Signed for' };
    for (const [answer, stored] of [[[signed, notice], [worded]],
      [[signed], [worded, row('ups:notice', notice.occurred_at, notice.description, 'delivered')]]] as const) {
      const shared = sharedScans(answer, stored);
      expect(pairs(shared.reused)).toEqual([['ups:signed', 'unknown:delivered']]);
      expect(shared.skipped.size).toBe(0);
    }
    // A scan of its stage minutes away hides the copy too, and the scan that takes that copy over hides the next one.
    const [sorted, left, sent] = ['Sorted', 'Left the depot', 'Sent on'].map((words, index) => (
      scan(`ups:${index}`, `2026-12-24T09:${10 + index * 12}:07.000Z`, words, 'in_transit')));
    const towns = [left!, sent!].map((event, index) => ({ ...copy, ...event, provider_event_id: `unknown:${index}`, location: 'Example Town' }));
    const chain = sharedScans([sent!, left!, sorted!], towns);
    expect(pairs(chain.reused)).toEqual([['ups:1', 'unknown:0'], ['ups:2', 'unknown:1']]);
    expect(chain.skipped.size).toBe(0);
    // Once it holds its copy's row, the carrier's next scan in its words a day later stands to lose its own copy
    // (`copiesAmong`), unless the two are in different towns.
    const again = [scan('ups:first', '2026-12-23T15:14:05.000Z', 'Departed', 'in_transit'), scan('ups:loaded', '2026-12-23T15:14:50.000Z', 'Loaded', 'in_transit'),
      scan('ups:next', '2026-12-24T13:03:36.000Z', 'Departed', 'in_transit')];
    const departed = [again[0]!, again[2]!].map((event, index) => ({ ...copy, ...event, provider_event_id: `unknown:${index}`, location: `Town ${index}` }));
    const days = sharedScans(again, departed);
    expect(pairs(days.reused)).toEqual([['ups:first', 'unknown:0'], ['ups:next', 'unknown:1']]);
    expect(days.skipped.size).toBe(0);
    const named = [{ ...again[0]!, location: 'Example Town' }, again[2]!];
    expect(pairs(sharedScans(named, [{ ...departed[1]!, location: 'Second Harbour' }]).skipped)).toEqual([['ups:next', 'unknown:1']]);
    // A scan that names the country alone is in no other town, and the timeline leaves such a copy out only at the scan's place.
    const abroad = again.map((event) => ({ ...event, location: 'FR' }));
    expect(pairs(sharedScans(abroad, [{ ...departed[1]!, location: 'Lyon, FR' }]).skipped)).toEqual([['ups:next', 'unknown:1']]);
    // Once a provider tells three of the carrier's scans later, the timeline leaves its copies out wherever they are.
    const day = (id: string, date: string, location?: string) => ['Departed', 'Arrived', 'Sorted'].map((words, index) => (
      { ...scan(`${id}:${index}`, `${date}T0${index + 2}:1${index}:2${index}.000Z`, words, 'in_transit'), location }));
    const [first, next] = [day('ups:first', '2026-12-24', 'Paris'), day('ups:next', '2026-12-24')
      .map((event, index) => ({ ...event, occurred_at: `2026-12-24T1${index}:2${index}:3${index}.000Z` }))];
    const lyon = next.map((event, index) => ({ ...copy, ...event, provider_event_id: `unknown:${index}`, location: 'Lyon' }));
    expect(pairs(sharedScans([...first, ...next], lyon).reused)).toEqual([0, 1, 2].map((index) => [`ups:next:${index}`, `unknown:${index}`]));
    expect(pairs(sharedScans([...first.slice(1), ...next.slice(1)], lyon.slice(1)).skipped)).toEqual([1, 2].map((index) => [`ups:next:${index}`, `unknown:${index}`]));
    // The timeline leaves out a copy at the minute the carrier first gave a scan it has re-dated since, too.
    const loaded = { ...scan('ups:loaded', '2026-12-24T08:03:30.000Z', 'Loaded', 'in_transit'), raw_data: {} };
    const moved = { ...scan('ups:moved', '2026-12-24T09:10:52.000Z', 'Departed', 'in_transit'), raw_data: {} };
    const truck = { ...copy, occurred_at: loaded.occurred_at, provider_event_id: 'unknown:truck', description: 'On the truck', stage: 'in_transit' };
    const redated = (first?: string) => sharedScans([moved, loaded], [{ ...moved, raw_data: { ...(first ? { retimed_from: first } : {}) } }, truck]);
    expect(pairs(redated('2026-12-24T08:03:52.000Z').reused)).toEqual([['ups:loaded', 'unknown:truck']]);
    expect(pairs(redated().skipped)).toEqual([['ups:loaded', 'unknown:truck']]);
    // So it does where the scan takes over a row that keeps its time: one stored before the scan's misread clock, or one `heldClocks` names.
    const kept = { ...moved, provider_event_id: 'ups:row', occurred_at: '2026-12-24T08:03:52.000Z' };
    const taking = new Map([['ups:moved', 'ups:row']]);
    const stood = (createdAt: string, held?: ReadonlyMap<string, string>) => sharedScans([moved, loaded], [{ ...kept, created_at: createdAt }, truck], taking, null, held);
    expect(pairs(stood('2026-12-24T08:30:00.000Z').reused)).toEqual([['ups:loaded', 'unknown:truck']]);
    expect(pairs(stood('2026-12-24T09:30:00.000Z', taking).reused)).toEqual([['ups:loaded', 'unknown:truck']]);
    expect(pairs(stood('2026-12-24T09:30:00.000Z').skipped)).toEqual([['ups:loaded', 'unknown:truck']]);
    // Beside a scan of another stage minutes away, or another bare scan whose own copy stands, the copy keeps its row and its town.
    const later = { ...notice, occurred_at: '2026-12-24T10:16:02.000Z', stage: 'in_transit' };
    expect(pairs(sharedScans([signed, later], [worded]).skipped)).toEqual([['ups:signed', 'unknown:delivered']]);
    const round = scan('ups:round', at, 'On its round', 'out_for_delivery');
    const both = sharedScans([round, signed], [copy, { ...copy, provider_event_id: 'unknown:round', description: 'With the courier', stage: 'out_for_delivery' }]);
    expect(pairs(both.skipped)).toEqual([['ups:round', 'unknown:round'], ['ups:signed', 'unknown:delivered']]);
    expect(both.reused.size).toBe(0);
  });

  it('matches a provider\'s copy to the minute that names the carrier\'s place in another language, whichever arrives first', () => {
    // Poczta Polska keeps seconds and words its scans in Polish; Ordertracker keeps the minute and translates both.
    const own = { ...row('poczta-polska:sent', '2026-10-24T00:58:46+00:00', 'Wysłano z Polski', 'in_transit'), location: 'Sortownia Warszawa' };
    const copy = { ...scan('unknown:sent', '2026-10-24T00:58:00Z', 'Sending the package from Poland', 'in_transit'), location: 'Warsaw Sorting Centre' };
    expect(pairs(sharedScans([copy], [own]).skipped)).toEqual([['unknown:sent', 'poczta-polska:sent']]);
    const early = sharedScans([{ ...scan('poczta-polska:sent', '2026-10-24T00:58:46Z', own.description, 'in_transit'), location: own.location }],
      [{ ...row('unknown:sent', '2026-10-24T00:58:00+00:00', copy.description, 'in_transit'), location: copy.location }]);
    expect(pairs(early.reused)).toEqual([['poczta-polska:sent', 'unknown:sent']]);
    // Another town is another place.
    expect(sharedScans([{ ...copy, location: 'Krakow Sorting Centre' }], [own]).skipped.size).toBe(0);
  });

  it('matches other wording in the second the other scan falls in, one of them to the whole second, whichever arrives first', () => {
    // CTT Express keeps milliseconds; Ordertracker keeps the whole second and words the scan its own way, unclassified.
    const at = { location: 'Example Customs Centre' };
    const own = row('ctt-express:waiting', '2026-01-21T08:20:57.063+00:00', 'Pendiente de recepción en CTT Express', 'registered');
    const copy = { ...scan('unknown:waiting', '2026-01-21T08:20:57Z', 'Waiting for entry at CTT. The shipment details were received.', 'pending'), ...at };
    const late = sharedScans([copy], [own]);
    expect(pairs(late.skipped)).toEqual([['unknown:waiting', 'ctt-express:waiting']]);
    expect(late.shifted.size).toBe(0);
    const early = sharedScans([scan('ctt-express:waiting', '2026-01-21T08:20:57.063Z', own.description, 'registered')],
      [{ ...row('unknown:waiting', '2026-01-21T08:20:57+00:00', copy.description, 'pending'), ...at }]);
    expect(pairs(early.reused)).toEqual([['ctt-express:waiting', 'unknown:waiting']]);
    expect(early.shifted.size).toBe(0);
    const matched = (event: JsonObject, rows: JsonObject[] = [own], relaying: string | null = null) => {
      const shared = sharedScans([event], rows, new Map(), relaying);
      return shared.skipped.size + shared.reused.size;
    };
    // Not the next second, two times that both keep milliseconds, another place, a second row in the second, or a relay.
    expect(matched({ ...copy, occurred_at: '2026-01-21T08:20:58Z' })).toBe(0);
    expect(matched({ ...copy, occurred_at: '2026-01-21T08:20:57.500Z' })).toBe(0);
    expect(matched(copy, [{ ...own, location: 'Madrid' }])).toBe(0);
    expect(matched(copy, [own, row('ctt-express:sorted', '2026-01-21T08:20:57.800+00:00', 'Clasificado', 'in_transit')])).toBe(0);
    expect(matched(copy, [own], 'ctt-express')).toBe(0);
  });

  it('leaves out every copy to the whole second of the one row a carrier holds in that second', () => {
    // Ship24 copies a CTT Express scan in CTT Express's words and in CTT Portugal's, both without the milliseconds.
    const own = row('ctt-express:sent', '2026-01-21T16:40:50.767+00:00', 'Enviado', 'in_transit');
    const spanish = scan('unknown:sent', '2026-01-21T16:40:50Z', 'Enviado', 'in_transit');
    const portuguese = { ...scan('unknown:arrived', '2026-01-21T16:40:50Z', 'Em trânsito - Chegou ao centro operacional', 'in_transit'),
      location: 'Example Customs Centre' };
    expect(pairs(sharedScans([spanish, portuguese], [own]).skipped))
      .toEqual([['unknown:arrived', 'ctt-express:sent'], ['unknown:sent', 'ctt-express:sent']]);
    const skipped = (rows: JsonObject[]) => sharedScans([spanish, portuguese], rows).skipped.size;
    // Not the next second, nor another place.
    expect(skipped([{ ...own, occurred_at: '2026-01-21T16:40:51.200+00:00' }])).toBe(0);
    // With two of the carrier's rows in the second, the copy in the carrier's words still matches its own.
    expect(pairs(sharedScans([spanish, portuguese], [own, row('ctt-express:sorted', '2026-01-21T16:40:50.900+00:00', 'Clasificado', 'in_transit')]).skipped))
      .toEqual([['unknown:sent', 'ctt-express:sent']]);
    expect(sharedScans([portuguese], [{ ...own, location: 'Madrid' }]).skipped.size).toBe(0);
    // An earlier carrier's relay keeps only the copy in its own words out.
    expect(pairs(sharedScans([spanish, portuguese], [own], new Map(), 'ctt-express').skipped)).toEqual([['unknown:sent', 'ctt-express:sent']]);
  });

  it('leaves out a provider\'s copy to the minute of the one carrier scan in that minute, answered in the same check', () => {
    // Ordertracker's "Departed country of origin" of 23:11, beside Royal Mail's "Item Leaving the UK" of 23:11:14 in the same answer.
    const own = scan('royal-mail:left', '2026-10-05T23:11:14Z', 'Item Leaving the UK', 'in_transit');
    const stored = row('royal-mail:left', '2026-10-05T23:11:14+00:00', 'Item Leaving the UK', 'in_transit');
    const copy = scan('unknown:departed', '2026-10-05T23:11:00Z', 'Departed country of origin', 'in_transit');
    const earlier = row('royal-mail:accepted', '2026-10-04T10:00:00+00:00', 'We have your item', 'accepted');
    expect(pairs(sharedScans([own, copy], [earlier, stored]).skipped)).toEqual([['unknown:departed', 'royal-mail:left']]);
    // The carrier's scan new to the parcel as well.
    expect(pairs(sharedScans([own, copy], [earlier]).skipped)).toEqual([['unknown:departed', 'royal-mail:left']]);
    const skipped = (events: JsonObject[], rows: JsonObject[] = [earlier, stored], relaying: string | null = null) => (
      sharedScans(events, rows, new Map(), relaying).skipped.size);
    // Another stage, a copy within the minute but not on it, another place: another scan.
    expect(skipped([own, { ...copy, stage: 'delivered' }])).toBe(0);
    expect(skipped([own, { ...copy, occurred_at: '2026-10-05T23:11:05Z' }])).toBe(0);
    expect(skipped([{ ...own, location: 'Coventry' }, { ...copy, location: 'Madrid' }],
      [earlier, { ...stored, location: 'Coventry' }])).toBe(0);
    // Two carrier scans in the minute, or two of the provider's copies meeting one: no one to one pair.
    expect(skipped([own, scan('royal-mail:customs', '2026-10-05T23:11:40Z', 'Customs check', 'in_transit'), copy])).toBe(0);
    expect(skipped([own, copy, scan('unknown:sorted', '2026-10-05T23:11:00Z', 'Sorted', 'in_transit')])).toBe(0);
    // An earlier carrier's relay is no such scan.
    expect(skipped([own, copy], [earlier, stored], 'royal-mail')).toBe(0);
  });

  it('meets a scan or row dated by its day alone at its own instant only, not in its minute or second', () => {
    // FedEx dates its pickup by the day, a second after 17TRACK's label of that minute; Ordertracker dates its copy alike.
    const pickup = { ...scan('fedex:pickup', '2026-10-30T19:12:01Z', 'Picked up', 'accepted'), raw_data: { time: '2026-10-30' } };
    const label = { ...row('unknown:label', '2026-10-30T19:12:00+00:00', 'Shipment information sent to FedEx', 'registered'),
      raw_data: { universal_provider: '17TRACK' } };
    const copy = { ...row('unknown:pickup', '2026-10-30T19:12:01+00:00', 'Picked up', 'accepted'),
      raw_data: { universal_provider: 'Ordertracker', time: '2026-10-30' } };
    expect(sharedScans([pickup], [label]).reused.size).toBe(0);
    expect(sharedScans([pickup], [{ ...label, description: 'Picked up', stage: 'accepted' }]).reused.size).toBe(0);
    expect(pairs(sharedScans([pickup], [label, copy]).reused)).toEqual([['fedex:pickup', 'unknown:pickup']]);
    // Nor does a provider's scan so dated meet a carrier's row in its minute, or one so dated a copy in its minute.
    const late = { ...scan('unknown:transit', '2026-10-25T01:00:01Z', 'In transit to next facility', 'in_transit'),
      raw_data: { universal_provider: 'Ordertracker', time: '2026-10-24' } };
    const facility = { ...row('usps:arrived', '2026-10-25T01:00:00+00:00', 'Arrived at USPS regional facility', 'in_transit'), location: 'Example, CO' };
    expect(sharedScans([late], [facility]).skipped.size).toBe(0);
    expect(sharedScans([scan('unknown:label', '2026-10-30T19:12:00Z', 'Shipment information sent to FedEx', 'registered')],
      [{ ...row('fedex:pickup', '2026-10-30T19:12:01+00:00', 'Picked up', 'accepted'), raw_data: { time: '2026-10-30' } }]).skipped.size).toBe(0);
    // Nor in the second: a day dated a second after a scan with milliseconds keeps them.
    const sorted = { ...row('ctt-express:sorted', '2026-01-21T08:20:58.063+00:00', 'Clasificado', 'in_transit'), raw_data: { time: '2026-01-21' } };
    expect(sharedScans([scan('unknown:sorted', '2026-01-21T08:20:58Z', 'Sorted', 'in_transit')], [sorted]).skipped.size).toBe(0);
    expect(sharedScans([scan('unknown:sorted', '2026-01-21T08:20:58Z', 'Sorted', 'in_transit')], [{ ...sorted, raw_data: {} }]).skipped.size).toBe(1);
  });

  describe('scans both sources date by the day alone', () => {
    // Peek dates the first scan of such a day at its start on the source's clock, and the next ones a second later each.
    const told = (id: string, second: number, description: string, stage: string, provider?: string, start = '2026-12-04T23:00') => ({
      ...scan(id, `${start}:0${second}Z`, description, stage),
      raw_data: { local_time: '2026-12-05', ...(provider ? { universal_provider: provider } : {}) } });
    const round = told('colis-prive:round', 0, 'Votre colis est en cours de livraison', 'out_for_delivery');
    const signed = told('colis-prive:delivered', 1, 'Votre colis a été livré', 'delivered');
    const delivery = told('unknown:delivered', 0, 'Delivered', 'delivered', 'Ordertracker');

    it('keeps a delivery beside the round that starts the same day', () => {
      const first = sharedScans([delivery], [round]);
      expect([first.skipped.size, first.reused.size]).toEqual([0, 0]);
      const late = sharedScans([round], [delivery]);
      expect([late.reused.size, late.absorbed.size]).toEqual([0, 0]);
      const again = sharedScans([round], [round, delivery]);
      expect([again.reused.size, again.absorbed.size]).toEqual([0, 0]);
    });

    it('tells a step the day sees once in one row, wherever either source puts it in the day', () => {
      expect(pairs(sharedScans([delivery], [round, signed]).skipped)).toEqual([['unknown:delivered', 'colis-prive:delivered']]);
      expect(pairs(sharedScans([round, signed], [delivery]).reused)).toEqual([['colis-prive:delivered', 'unknown:delivered']]);
      const both = sharedScans([round, signed], [round, signed, delivery]);
      expect([...both.absorbed]).toEqual(['unknown:delivered']);
      expect(both.shifted.size).toBe(0);
    });

    it('is one scan in the same words, on two clocks that start the day hours apart', () => {
      const customs = told('israel-post:customs', 1, 'Arrived at customs', 'customs');
      const copy = told('unknown:customs', 0, 'Arrived at customs', 'in_transit', '17TRACK', '2026-12-04T15:00');
      expect(pairs(sharedScans([copy], [customs]).skipped)).toEqual([['unknown:customs', 'israel-post:customs']]);
      expect([...sharedScans([customs], [customs, copy]).absorbed]).toEqual(['unknown:customs']);
      const nextDay = { ...copy, raw_data: { ...copy.raw_data, local_time: '2026-12-06' }, occurred_at: '2026-12-05T15:00:00Z' };
      expect(sharedScans([nextDay], [customs]).skipped.size).toBe(0);
    });

    it('keeps two scans in other words that a day can see twice, and those of a source that tells the step twice', () => {
      const leaving = told('aliexpress:left', 1, 'Left the origin country', 'in_transit');
      expect(sharedScans([told('unknown:leaving', 0, 'Leaving the origin country', 'in_transit', '17TRACK')], [leaving]).skipped.size).toBe(0);
      const rounds = [round, told('colis-prive:second', 1, 'Seconde tournée', 'out_for_delivery')];
      const copy = told('unknown:round', 2, 'Out for delivery', 'out_for_delivery', '17TRACK');
      expect(sharedScans([copy], rounds).skipped.size).toBe(0);
    });

    it('is no copy of a scan with a clock, whose seconds only keep the order of the day', () => {
      const clocked = scan('colis-prive:sorted', '2026-12-05T04:00:01Z', 'Colis trié', 'in_transit');
      expect(sharedScans([told('unknown:arrived', 1, 'Arrived', 'in_transit', 'Ordertracker')], [clocked]).skipped.size).toBe(0);
    });
  });

  describe('several rows in other wording in the scan\'s minute or second', () => {
    // Ordertracker dates two Chronopost scans to the minute and adds the reason to one; Chronopost dates both to the second.
    const hub = { location: 'Example Hub' };
    const moving = "Colis en cours d'acheminement";
    const delayed = "Colis retardé durant l'acheminement";
    const reason = `${delayed}. Livraison reportée de 24h`;
    const copies = [
      { ...row('unknown:moving', '2026-01-23T20:45:00+00:00', moving, 'in_transit'), ...hub },
      { ...row('unknown:delayed', '2026-01-23T20:45:00+00:00', reason, 'in_transit'), ...hub },
    ];
    const scans = [
      { ...scan('chronopost:moving', '2026-01-23T20:45:38Z', moving, 'in_transit'), ...hub },
      { ...scan('chronopost:delayed', '2026-01-23T20:45:38Z', delayed, 'in_transit'), ...hub },
    ];
    const own = scans.map((event) => ({ ...row(event.provider_event_id, '2026-01-23T20:45:38+00:00', event.description, event.stage), ...hub }));

    it('match the one whose wording opens with every word of the other\'s, whichever arrives first', () => {
      expect(pairs(sharedScans(scans, copies).reused))
        .toEqual([['chronopost:delayed', 'unknown:delayed'], ['chronopost:moving', 'unknown:moving']]);
      const late = sharedScans([{ ...scan('unknown:delayed', '2026-01-23T20:45:00Z', reason, 'in_transit'), ...hub }], own);
      expect(pairs(late.skipped)).toEqual([['unknown:delayed', 'chronopost:delayed']]);
      // A copy in the carrier's own second, left out beside the carrier's rows there, repeats that one too.
      const twin = sharedScans([{ ...scan('unknown:delayed', '2026-01-23T20:45:38Z', reason, 'in_transit'), ...hub }], own);
      expect(pairs(twin.skipped)).toEqual([['unknown:delayed', 'chronopost:delayed']]);
    });

    it('stay unmatched when two open alike, or none opens with every word', () => {
      const reasons = [...copies, { ...copies[1]!, provider_event_id: 'unknown:again', description: `${delayed}. Raison : météo` }];
      expect(pairs(sharedScans(scans, reasons).reused)).toEqual([['chronopost:moving', 'unknown:moving']]);
      const fewer = [copies[0]!, { ...copies[1]!, description: "Colis retardé à l'agence" }];
      expect(pairs(sharedScans(scans, fewer).reused)).toEqual([['chronopost:moving', 'unknown:moving']]);
    });

    // Ordertracker gives two Austrian Post scans of one minute in English, dated to that minute.
    const tied = (id: string, description: string, order: number, stage = 'in_transit') => {
      const copy = scan(id, '2026-01-24T05:18:00.000Z', description, stage);
      return { ...copy, raw_data: { ...copy.raw_data, tie_order: order } };
    };
    const english = [tied('unknown:transit', 'Package in transit', 0), tied('unknown:arrived', 'Accepted in the destination country', 1)];
    const german = [row('austrian-post:arrived', '2026-01-24T05:18:09+00:00', 'Sendung im Zielland angekommen', 'in_transit'),
      row('austrian-post:transit', '2026-01-24T05:18:11+00:00', 'Sendung in Zustellung an Partner', 'in_transit')];

    it('pairs a long series of ambiguous minutes without rescanning the history for every peer', () => {
      let reads = 0;
      const copies = Array.from({ length: 48 }, (_, minute) => english.map((event) => ({
        ...event, provider_event_id: event.provider_event_id + minute,
        occurred_at: new Date(Date.UTC(2026, 0, 24, 5, minute)).toISOString(),
      }))).flat();
      const history = Array.from({ length: 48 }, (_, minute) => german.map((event, index) => ({
        ...event, provider_event_id: event.provider_event_id + minute,
        get occurred_at() { reads++; return new Date(Date.UTC(2026, 0, 24, 5, minute, 9 + index)).toISOString(); },
      }))).flat();
      expect(sharedScans(copies, history).skipped.size).toBe(96);
      expect(reads).toBeLessThan(200_000);
    });

    it('pair as many scans of one source with them from the oldest when each pair\'s stages agree', () => {
      expect(pairs(sharedScans(english, german).skipped))
        .toEqual([['unknown:arrived', 'austrian-post:transit'], ['unknown:transit', 'austrian-post:arrived']]);
      // The carrier's scans take over the copies stored first.
      const carrier = german.map((own) => scan(String(own.provider_event_id), String(own.occurred_at), own.description, own.stage));
      expect(pairs(sharedScans(carrier, english.map((copy) => ({ ...row(copy.provider_event_id, '2026-01-24T05:18:00+00:00', copy.description, copy.stage), raw_data: copy.raw_data }))).reused))
        .toEqual([['austrian-post:arrived', 'unknown:transit'], ['austrian-post:transit', 'unknown:arrived']]);
      // Scans of one instant pair by delivery progress first.
      const progress = [tied('unknown:accepted', 'Accepted', 1, 'accepted'), tied('unknown:moving', 'Moving', 0)];
      const rows = [{ ...german[0]!, stage: 'accepted' }, german[1]!];
      expect(pairs(sharedScans(progress, rows).skipped))
        .toEqual([['unknown:accepted', 'austrian-post:arrived'], ['unknown:moving', 'austrian-post:transit']]);
    });

    it('stay unmatched in pairs whose stages disagree, or with fewer or more scans than rows', () => {
      const backwards = [{ ...german[0]!, stage: 'out_for_delivery' }, { ...german[1]!, stage: 'accepted' }];
      expect(sharedScans([tied('unknown:accepted', 'Accepted', 0, 'accepted'), tied('unknown:out', 'Out for delivery', 1, 'out_for_delivery')], backwards).skipped.size).toBe(0);
      expect(sharedScans([english[0]!], german).skipped.size).toBe(0);
      expect(sharedScans([...english, tied('unknown:again', 'Item processed', 2)], german).skipped.size).toBe(0);
    });
  });

  it('keeps every scan a carrier repeats in a minute, and an earlier carrier\'s relay of a delivery scan', () => {
    // The provider repeats a delivery a few seconds apart and shows both.
    const repeated = sharedScans([scan('unknown:first', '2026-01-14T10:37:00Z', 'Delivered', 'delivered'),
      scan('unknown:again', '2026-01-14T10:37:41Z', 'Delivered', 'delivered')],
    [row('unknown:first', '2026-01-14T10:37:00+00:00', 'Delivered', 'delivered')]);
    expect(repeated.skipped.size + repeated.reused.size).toBe(0);
    // A copy to the minute meets the delivery scan and the earlier carrier's relay of it.
    const relayed = sharedScans([scan('unknown:hub', '2026-01-11T21:11:00Z', 'Arrival at regional hub', 'in_transit')], [
      { ...row('gofo:hub', '2026-01-11T21:11:25+00:00', 'Arrived at GOFO Regional Hub', 'in_transit'), location: 'Springfield Gardens, NY' },
      { ...row('nova-poshta:hub', '2026-01-11T21:11:25.412+00:00', 'Arrived at the depot', 'in_transit'), location: 'Springfield Gardens, NY' },
    ]);
    expect(relayed.skipped.size).toBe(0);
    // An earlier carrier's relay to the minute or the millisecond, against a copy of the delivery scan.
    const copy = { ...row('unknown:customs', '2026-01-05T17:11:33+00:00', 'Import formalities complete', 'in_transit'), location: 'FR' };
    const relay = { ...scan('india-post:inbound', '2026-01-05T17:11:00Z', 'Send item to domestic location (Inb)', 'in_transit'), location: 'Office' };
    expect(sharedScans([relay], [copy], new Map(), 'india-post').reused.size).toBe(0);
    expect(sharedScans([{ ...relay, occurred_at: '2026-01-05T17:11:33.412Z' }], [copy], new Map(), 'india-post').reused.size).toBe(0);
    expect(sharedScans([{ ...scan('unknown:customs', copy.occurred_at, copy.description, 'in_transit'), location: 'FR' }],
      [{ ...row('india-post:inbound', '2026-01-05T17:11:00+00:00', relay.description, 'in_transit'), location: 'Office' }],
      new Map(), 'india-post').skipped.size).toBe(0);
    // With no handoff, a carrier's scan to the minute, or in the copy's second, is the one the copy repeats.
    expect(sharedScans([relay], [copy]).reused.size).toBe(1);
    expect(sharedScans([{ ...relay, occurred_at: '2026-01-05T17:11:33.412Z' }], [copy]).reused.size).toBe(1);
  });

  it('matches a zone off when only one of the times keeps milliseconds', () => {
    const own = scan('vinted-go:dropped', '2026-01-15T19:09:46.031Z', 'Parcel dropped off', 'accepted');
    const copy = row('unknown:dropped', '2026-01-15T17:09:46+00:00', 'Parcel dropped off', 'accepted');
    const shared = sharedScans([own], [copy]);
    expect(pairs(shared.reused)).toEqual([['vinted-go:dropped', 'unknown:dropped']]);
    expect([...shared.shifted]).toEqual(['vinted-go:dropped']);
    // Other wording, a stage that agrees, either way round.
    expect(pairs(sharedScans([scan('unknown:dropped', '2026-01-15T17:09:46Z', 'Handed in', 'pending')],
      [row('vinted-go:dropped', '2026-01-15T19:09:46.031+00:00', 'Parcel dropped off', 'accepted')]).skipped))
      .toEqual([['unknown:dropped', 'vinted-go:dropped']]);
    // Two times with their own milliseconds stay two scans.
    expect(sharedScans([own], [{ ...copy, occurred_at: '2026-01-15T17:09:46.500+00:00' }]).reused.size).toBe(0);
  });

  it('keeps ambiguous scans and rows unmatched', () => {
    const instant = '2026-01-04T12:00:00Z';
    // Two rows at the instant, neither worded alike.
    expect(sharedScans([scan('unknown:a', instant, 'Scan')],
      [row('gofo:a', instant, 'Sorted'), row('gofo:b', instant, 'Loaded')]).skipped.size).toBe(0);
    // One row, two new scans: only the one worded alike matches.
    expect(pairs(sharedScans([scan('unknown:a', instant, 'Loaded'), scan('unknown:b', instant, 'Sorted')],
      [row('gofo:a', instant, 'Loaded')]).skipped)).toEqual([['unknown:a', 'gofo:a']]);
    expect(sharedScans([scan('unknown:a', instant, 'Arrived'), scan('unknown:b', instant, 'Sorted')],
      [row('gofo:a', instant, 'Loaded')]).skipped.size).toBe(0);
    // Two shifted rows worded alike, or two scans for one row.
    expect(sharedScans([scan('unknown:a', '2026-01-04T15:00:00Z', 'Loaded')],
      [row('gofo:a', '2026-01-04T13:00:00+00:00', 'Loaded'), row('gofo:b', '2026-01-04T14:00:00+00:00', 'Loaded')]).skipped.size).toBe(0);
    expect(sharedScans([scan('unknown:a', '2026-01-04T15:00:00Z', 'Loaded'), scan('unknown:b', '2026-01-04T16:00:00Z', 'Loaded')],
      [row('gofo:a', '2026-01-04T13:00:00+00:00', 'Loaded')]).skipped.size).toBe(0);
  });

  it('never matches the app, rows this batch carries or took over, or observed transitions', () => {
    const instant = '2026-01-04T12:00:00Z';
    expect(sharedScans([scan('unknown:a', instant, 'Registered')], [row('app:registered', instant, 'Registered')]).skipped.size).toBe(0);
    // The row the batch already carries is not a copy's twin.
    expect(sharedScans([scan('unknown:a', instant, 'Loaded'), scan('gofo:a', '2026-01-04T09:00:00Z', 'Loaded')],
      [row('gofo:a', '2026-01-04T09:00:00+00:00', 'Loaded')]).skipped.size).toBe(0);
    // A row DPD's own rule took over is not offered again.
    expect(sharedScans([scan('dpd:b', instant, 'Delivered')], [row('unknown:a', instant, 'Delivered')],
      new Map([['dpd:a', 'unknown:a']])).reused.size).toBe(0);
    const observed = { ...scan('unknown:observed', instant, 'Delivered'),
      raw_data: { universal_provider: 'Ordertracker', observed_without_provider_timestamp: true } };
    expect(sharedScans([observed], [row('gofo:delivered', instant, 'Delivered')]).skipped.size).toBe(0);
    expect(sharedScans([scan('unknown:a', instant, 'Delivered')], []).skipped.size).toBe(0);
  });

  it('retains real provider scans when the stored matching row is only an observation', () => {
    const observed = { ...row('mrw:observed', '2026-09-25T12:00:00Z', 'Delivered', 'delivered'),
      raw_data: { observed_without_provider_timestamp: true } };
    expect(sharedScans([scan('unknown:dated', '2026-09-25T12:00:00Z', 'Delivered', 'delivered')],
      [observed]).skipped.size).toBe(0);
    expect(sharedScans([scan('unknown:dated', '2026-09-25T10:00:00Z', 'Delivered', 'delivered')],
      [observed]).skipped.size).toBe(0);
  });
});

describe('a carrier\'s scan whose zone the scraper deduced', () => {
  // A wall clock in no zone, dated on a neighbouring scan's Pacific clock; a provider's copy states the carrier's
  // Mountain offset and adds seconds of its own. Wording and clocks are invented.
  const wording = 'In Transit to Next Facility';
  const deduced = { ...scan('usps:transit', '2026-01-14T17:40:00Z', wording, 'in_transit'), raw_data: {
    time: '2026-01-14T09:40:00-08:00', local_time: '2026-01-14T09:40:00', time_zone: 'America/Los_Angeles', time_zone_basis: 'neighbour' } };
  const stored = { ...row('usps:transit', '2026-01-14T17:40:00+00:00', wording, 'in_transit'),
    time: '2026-01-14T09:40:00-08:00', local_time: '2026-01-14T09:40:00', time_zone_basis: 'neighbour' };
  const stating = { provider_time_iso: '2026-01-14T09:40:18-07:00', time_provenance: 'carrier_reported' };
  const copy = (provenance = 'carrier_reported') => ({ ...scan('unknown:transit', '2026-01-14T16:40:18Z', wording, 'in_transit'),
    location: 'US', raw_data: { universal_provider: '17TRACK', ...stating, time_provenance: provenance } });
  const storedCopy = { ...row('unknown:transit', '2026-01-14T16:40:18+00:00', wording, 'in_transit'), location: 'US',
    universal_provider: '17TRACK', ...stating };

  it('leaves out a copy whose offset the provider inferred, as a clock offset', () => {
    const inferred = sharedScans([copy('provider_inferred')], [stored]);
    expect(pairs(inferred.skipped)).toEqual([['unknown:transit', 'usps:transit']]);
    expect(inferred.reused.size).toBe(0);
    expect([...inferred.shifted]).toEqual(['unknown:transit']);
  });

  it('shows no clock offset of a stored copy stating the offset of the carrier\'s scan that takes it over', () => {
    const taking = sharedScans([deduced], [storedCopy]);
    expect(pairs(taking.reused)).toEqual([['usps:transit', 'unknown:transit']]);
    expect(taking.shifted.size).toBe(0);
    // One whose offset the provider inferred still shows one.
    const inferred = sharedScans([deduced], [{ ...storedCopy, time_provenance: 'provider_inferred' }]);
    expect(pairs(inferred.reused)).toEqual([['usps:transit', 'unknown:transit']]);
    expect([...inferred.shifted]).toEqual(['usps:transit']);
  });

  it('lets a copy stating the carrier\'s offset take the row over, and the carrier\'s next scans keep that offset', () => {
    const taking = sharedScans([copy()], [stored]);
    expect(pairs(taking.reused)).toEqual([['unknown:transit', 'usps:transit']]);
    expect(taking.skipped.size + taking.shifted.size).toBe(0);
    const taken = { ...row('usps:transit', '2026-01-14T16:40:18+00:00', wording, 'in_transit'), location: 'US', ...stating };
    const [restated] = withStatedClocks([deduced], [taken]);
    expect(restated).toMatchObject({ provider_event_id: 'usps:transit', occurred_at: '2026-01-14T16:40:00Z',
      raw_data: { time: '2026-01-14T09:40:00-07:00', local_time: '2026-01-14T09:40:00', time_zone_basis: 'stated' } });
    expect(restated!.raw_data).not.toHaveProperty('time_zone');
    // The row the restated scan rewrote keeps the offset once no copy states it.
    const kept = { ...row('usps:transit', '2026-01-14T16:40:00+00:00', wording, 'in_transit'),
      time: '2026-01-14T09:40:00-07:00', local_time: '2026-01-14T09:40:00', time_zone_basis: 'stated' };
    expect(withStatedClocks([deduced], [kept])[0]).toMatchObject({ occurred_at: '2026-01-14T16:40:00Z' });
    expect(sharedScans([copy()], [kept]).skipped.size).toBe(1);
  });

  it('takes the offset of a copy stored first, then that copy\'s row within its minute', () => {
    const events = withStatedClocks([deduced], [storedCopy]);
    expect(events[0]).toMatchObject({ occurred_at: '2026-01-14T16:40:00Z' });
    const shared = sharedScans(events, [storedCopy]);
    expect(pairs(shared.reused)).toEqual([['usps:transit', 'unknown:transit']]);
    expect(shared.shifted.size).toBe(0);
  });

  it('keeps the deduced zone without one stated offset for its wall clock and wording', () => {
    for (const witness of [{ ...storedCopy, time_provenance: 'provider_inferred' }, { ...storedCopy, description: 'Arrived at Facility' },
      { ...storedCopy, provider_time_iso: '2026-01-14T09:41:18-07:00' }]) {
      expect(withStatedClocks([deduced], [witness])[0]).toBe(deduced);
    }
    const disagreeing = { ...storedCopy, provider_event_id: 'unknown:other', occurred_at: '2026-01-14T15:40:18+00:00',
      provider_time_iso: '2026-01-14T09:40:18-06:00' };
    expect(withStatedClocks([deduced], [storedCopy, disagreeing])[0]).toBe(deduced);
    // A provider's own scan, or a carrier's scan in a stated zone, has no deduced zone to replace.
    const universal = { ...deduced, provider_event_id: 'unknown:transit' };
    expect(withStatedClocks([universal], [storedCopy])[0]).toBe(universal);
    const placed = { ...deduced, raw_data: { time: '2026-01-14T09:40:00-08:00' } };
    expect(withStatedClocks([placed], [storedCopy])[0]).toBe(placed);
  });

  it.each([
    // HYWL's own scan on China's clock; 17TRACK marks its "+00:00" as the carrier's, and the copy is read on China's clock.
    ['a provider offset the copy\'s reading set aside', 'hywl:sorted', 'Asia/Shanghai', '+08:00', '2026-01-14T10:00:00+00:00'],
    // A destination post's scan Swiss Post relays: 17TRACK gives Swiss Post's offset, the copy is read on the destination's.
    ['the relaying carrier\'s offset', 'usps:arrived', 'America/New_York', '-05:00', '2026-01-14T10:00:00+01:00'],
  ])('keeps the deduced zone against %s', (_case, id, zone, offset, reported) => {
    const wall = '2026-01-14T10:00:00';
    const instant = new Date(`${wall}${offset}`).toISOString().replace('.000Z', 'Z');
    const own = { ...scan(id, instant, wording, 'in_transit'), raw_data: {
      time: `${wall}${offset}`, local_time: wall, time_zone: zone, time_zone_basis: 'neighbour' } };
    const copied = { ...row(`unknown:${id}`, instant, wording, 'in_transit'), universal_provider: '17TRACK',
      time: `${wall}${offset}`, provider_time_iso: reported, time_provenance: 'carrier_reported' };
    expect(withStatedClocks([own], [copied])[0]).toBe(own);
  });

  it('keeps the clock of the scan\'s own place against a copy that states the airport\'s summer offset in December', () => {
    const own = { ...scan('js-express:arrived', '2026-12-10T14:05:00Z', 'Arrived at the airport', 'in_transit'), location: 'JFK',
      raw_data: { time: '2026-12-10T09:05:00-05:00', local_time: '2026-12-10T09:05:00', time_zone: 'America/New_York',
        time_zone_basis: 'place' } };
    const copied = { ...row('unknown:arrived', '2026-12-10T13:05:00+00:00', 'Arrived at the airport', 'in_transit'), location: 'JFK',
      universal_provider: '17TRACK', provider_time_iso: '2026-12-10T09:05:00-04:00', time_provenance: 'carrier_reported' };
    expect(withStatedClocks([own], [copied])[0]).toBe(own);
    // The copy is the scan's own, an hour off: it takes no row of its own, nor the scan's.
    const kept = { ...row('js-express:arrived', '2026-12-10T14:05:00+00:00', 'Arrived at the airport', 'in_transit'), location: 'JFK',
      ...own.raw_data };
    const copy = { ...copied, raw_data: { universal_provider: '17TRACK', provider_time_iso: copied.provider_time_iso,
      time_provenance: 'carrier_reported' } };
    const shared = sharedScans([copy], [kept]);
    expect(pairs(shared.skipped)).toEqual([['unknown:arrived', 'js-express:arrived']]);
    expect(shared.reused.size).toBe(0);
  });
});

describe('every copy at a carrier scan\'s instant', () => {
  const placed = <T extends object>(event: T, location: string) => ({ ...event, location });
  const named = <T extends object>(event: T, provider: string) => ({ ...event, universal_provider: provider });

  it('lets a lone scan take over one copy and absorb the others, two providers or one provider twice', () => {
    // InPost: two providers' pending copies of one locker scan.
    const instant = '2026-01-14T18:18:43.000Z';
    const stored = [row('unknown:store', instant, 'Received at the local store', 'pending'),
      named(row('unknown:stored', instant, 'Parcel Stored by Customer', 'pending'), 'Ship24')];
    const lone = sharedScans([scan('inpost:sent', instant, 'Sent through Parcel Locker', 'accepted')], stored);
    expect(pairs(lone.reused)).toEqual([['inpost:sent', 'unknown:store']]);
    expect([...lone.absorbed]).toEqual(['unknown:stored']);
    // Speedaf: one provider's three readings of one scan; the one in the same stage is taken over.
    const at = '2026-01-14T09:19:55.000Z';
    const three = sharedScans([scan('speedaf:received', at, 'Received in【Site】', 'in_transit')], [
      named(row('unknown:leaving', at, 'Leaving customs', 'pending'), 'Ordertracker'),
      row('unknown:local', at, 'Received by local delivery company', 'in_transit'),
      row('unknown:site', at, 'Received in Site', 'in_transit'),
    ]);
    expect(pairs(three.reused)).toEqual([['speedaf:received', 'unknown:local']]);
    expect([...three.absorbed].sort()).toEqual(['unknown:leaving', 'unknown:site']);
  });

  it('absorbs the copies a carrier scan already stored left beside it', () => {
    // Geodis: the carrier's scan is stored, and so are two copies a provider wrote first.
    const instant = '2026-01-13T07:45:00.000Z';
    const own = placed(scan('geodis-pl:inbound', instant, 'Inbound Scan From Driver to Terminal', 'in_transit'), 'EXAMPLE TOWN');
    const shared = sharedScans([own], [row('geodis-pl:inbound', instant, own.description, 'in_transit'),
      row('unknown:unloaded', instant, 'Shipment Unloaded in Collection Terminal', 'in_transit'),
      placed(row('unknown:entrance', instant, 'Entrance to the terminal from the driver', 'in_transit'), 'EXAMPLE TOWN')]);
    expect(shared.reused.size).toBe(0);
    expect([...shared.absorbed].sort()).toEqual(['unknown:entrance', 'unknown:unloaded']);
  });

  it('keeps each of several carrier scans at one instant, and absorbs the copies of them', () => {
    // FedEx: two scans of its own in one minute, and a provider's two copies.
    const instant = '2026-01-08T19:52:00.000Z';
    const scans = [placed(scan('fedex:departed', instant, 'Departed FedEx hub', 'in_transit'), 'EXAMPLE TOWN NL'),
      placed(scan('fedex:way', instant, 'On the way', 'in_transit'), 'EXAMPLE TOWN NL')];
    const copies = [placed(row('unknown:departed', instant, 'Departed FedEx Location', 'in_transit'), 'Example Town, GE, NL'),
      placed(row('unknown:transit', instant, 'In Transit', 'in_transit'), 'Example Town, GE, NL')];
    const stored = scans.map((event) => placed(row(String(event.provider_event_id), instant, event.description, 'in_transit'), event.location));
    const healed = sharedScans(scans, [...stored, ...copies]);
    expect([...healed.absorbed].sort()).toEqual(['unknown:departed', 'unknown:transit']);
    expect(healed.reused.size).toBe(0);
    // New, each scan takes over one copy.
    const fresh = sharedScans(scans, copies);
    expect(pairs(fresh.reused)).toEqual([['fedex:departed', 'unknown:departed'], ['fedex:way', 'unknown:transit']]);
    expect(fresh.absorbed.size).toBe(0);
  });

  it('absorbs a copy in another classified stage, and keeps a row from another place, another instant, or one the batch writes', () => {
    // Austrian Post: the provider adds a gateway in another town and calls the handover an acceptance.
    const instant = '2026-01-16T01:15:00.000Z';
    const scans = [placed(scan('austrian-post:consolidated', instant, 'Konsolidierung für Export', 'in_transit'), 'Example Hub'),
      placed(scan('austrian-post:handed', instant, 'Übergabe an Kooperationspartner', 'in_transit'), 'Example Hub')];
    const stored = [...scans.map((event) => placed(row(String(event.provider_event_id), instant, event.description, 'in_transit'), 'Example Hub')),
      placed(row('unknown:gateway', instant, 'Departed from outbound gateway facility', 'in_transit'), 'Othertown, Austria'),
      placed(row('unknown:handed', instant, 'Item handed over to subcontractor', 'accepted'), 'Example, Austria'),
      placed(row('unknown:consolidated', instant, 'Transit unit consolidation', 'in_transit'), 'Example, Austria'),
      row('unknown:later', '2026-01-16T01:16:00.000Z', 'Transit unit consolidation', 'in_transit')];
    expect([...sharedScans(scans, stored).absorbed].sort()).toEqual(['unknown:consolidated', 'unknown:handed']);
    // The provider's own row in this batch stays, and so does a copy of an observation or an unclassified scan.
    expect([...sharedScans([...scans, scan('unknown:consolidated', instant, 'Transit unit consolidation', 'in_transit')], stored).absorbed])
      .toEqual(['unknown:handed']);
    const claimed = (shared: ReturnType<typeof sharedScans>) => shared.reused.size + shared.absorbed.size;
    expect(claimed(sharedScans([scans[0]!], [stored.at(-2)!]))).toBe(1);
    const observed = { ...scans[0]!, raw_data: { observed_without_provider_timestamp: true } };
    expect(claimed(sharedScans([observed], [stored.at(-2)!]))).toBe(0);
    expect(claimed(sharedScans([{ ...scans[0]!, stage: undefined }], [stored.at(-2)!]))).toBe(0);
  });

  // Ship24 gives a Poste Italiane scan twice at its instant: in Poste Italiane's words, and in capitals at the
  // province's main town, a place that shares no word with the carrier's.
  const told = '2026-11-12T11:05:00.000Z';
  const posted = placed(row('poste-italiane:accepted', told, 'Spedizione accettata', 'accepted'), 'Favara (AG), IT');
  const inWords = named(placed(scan('unknown:words', told, 'Spedizione accettata', 'accepted'), 'Favara (AG), IT'), 'Ship24');
  const inCapitals = named(placed(scan('unknown:capitals', told, 'SPEDIZIONE ACCETTATA IN UFFICIO', 'accepted'), 'Agrigento'), 'Ship24');

  it('leaves out a provider\'s second copy of a carrier\'s scan at its instant, from any place and in any words', () => {
    expect(pairs(sharedScans([inWords, inCapitals], [posted]).skipped))
      .toEqual([['unknown:capitals', 'poste-italiane:accepted'], ['unknown:words', 'poste-italiane:accepted']]);
    // Once the carrier took the provider's copy over, the row keeps the carrier's words and names no provider.
    const takenOver = placed(row('unknown:words', told, 'Spedizione accettata', 'accepted'), 'Favara (AG), IT');
    expect(pairs(sharedScans([inWords, inCapitals], [takenOver]).skipped)).toEqual([['unknown:capitals', 'unknown:words']]);
    const skipped = (events: JsonObject[], stored: JsonObject[] = [posted]) => pairs(sharedScans(events, stored).skipped)
      .map(([id]) => id);
    // Alone, the lone copy in the scan's stage repeats it already. In another stage, from another provider, or beside
    // two of the carrier's rows, the second copy stays.
    expect(skipped([inCapitals])).toEqual(['unknown:capitals']);
    expect(skipped([inWords, { ...inCapitals, stage: 'in_transit' }])).toEqual(['unknown:words']);
    expect(skipped([inWords, named(inCapitals, 'Ordertracker')])).toEqual(['unknown:words']);
    expect(skipped([inWords, inCapitals], [posted, placed(row('poste-italiane:sorted', told, 'In lavorazione', 'accepted'), 'Favara (AG), IT')]))
      .toEqual(['unknown:words']);
  });

  it('leaves out a provider\'s copy of another provider\'s row at its instant, its place spelled another way', () => {
    // One provider's row names the place in its script or by the country's code; another's copy of that scan spells
    // it out, beside its own wording of the scan in the next minute (synthetic places and times).
    const copy = (id: string, at: string, description: string, location: string, extra: JsonObject = {}) => ({
      provider_event_id: `unknown:${id}`, occurred_at: at, stage: 'in_transit', description, location,
      raw_data: { universal_provider: 'Ordertracker', time: at }, ...extra,
    });
    const coded = { provider_event_id: 'unknown:coded', occurred_at: '2026-11-21T13:36:45+00:00', stage: 'in_transit',
      description: 'Departed from sort facility', location: 'Example Region, EX',
      raw_data: { time: '2026-11-21T21:36:45+08:00', local_time: '2026-11-21T21:36:45' } };
    const spelled = copy('spelled', '2026-11-21T13:36:45.000Z', 'Departed from sort facility', 'Example Region, Republic of Examplia');
    const ownWords = copy('own-words', '2026-11-21T13:37:00.000Z', 'Package left the sorting centre', 'Examplia, Examplia');
    expect(pairs(sharedScans([spelled, ownWords], [coded]).skipped)).toEqual([['unknown:spelled', 'unknown:coded']]);
    const script = { ...coded, provider_event_id: 'unknown:script', location: '示例市',
      raw_data: { universal_provider: '17TRACK', provider_code: 'InTransit_CustomsReleased', time: '2026-11-21T13:36:45.000Z' } };
    const latin = copy('latin', '2026-11-21T13:36:45.000Z', 'Departed from sort facility', 'Example City, Example Province 00000');
    expect(pairs(sharedScans([latin], [script]).skipped)).toEqual([['unknown:latin', 'unknown:script']]);
  });

  it('absorbs a provider\'s second copy once the carrier\'s scan takes its first over, from any place and in any words', () => {
    const scanned = placed(scan('poste-italiane:accepted', told, 'Spedizione accettata', 'accepted'), 'Favara (AG), IT');
    const stored = [{ ...inWords, package_id: undefined }, { ...inCapitals, package_id: undefined }];
    const shared = sharedScans([scanned], stored);
    expect(pairs(shared.reused)).toEqual([['poste-italiane:accepted', 'unknown:words']]);
    expect([...shared.absorbed]).toEqual(['unknown:capitals']);
    // In another stage, from another provider, or beside another of the carrier's scans, it stays.
    const absorbed = (events: JsonObject[], rows: JsonObject[]) => sharedScans(events, rows).absorbed.size;
    expect(absorbed([scanned], [stored[0]!, { ...stored[1]!, stage: 'in_transit' }])).toBe(0);
    expect(absorbed([scanned], [stored[0]!, named(stored[1]!, 'Ordertracker')])).toBe(0);
    expect(absorbed([scanned, placed(scan('poste-italiane:sorted', told, 'In lavorazione', 'accepted'), 'Favara (AG), IT')], stored))
      .toBe(0);
  });

  it('folds a copy dated to a minute that holds several of the carriers\' steps by its words alone', () => {
    // Russian Post dispatches a parcel in two scans of one minute, to the second; HayPost, the next carrier, relays the
    // bagging to the minute under a row it took over; Ordertracker tells the departure to the minute at the exchange office.
    const minute = '2026-11-16T06:00:00';
    const prepared = placed(row('russian-post:prepared', `${minute.slice(0, -2)}22+00:00`, 'Prepared for shipment', 'in_transit'), 'Moscow PCI');
    const released = placed(row('russian-post:released', `${minute.slice(0, -2)}23+00:00`, 'Released from the country', 'in_transit'), 'Moscow PCI');
    const bagged = placed(row('unknown:bagged', `${minute}+00:00`, 'Insert item into bag (Otb)', 'in_transit'), 'Moscow');
    const departed = named(placed(scan('unknown:departed', `${minute}Z`, 'Departed country of origin', 'in_transit'), 'RUMRVA'), 'Ordertracker');
    const bagCopy = named(placed(scan('unknown:bag-copy', `${minute}Z`, 'Insert item into bag (Otb)', 'in_transit'), 'Moscow'), 'Ordertracker');
    const stored = [prepared, released, bagged];
    // The copy in the relay's words is the same step; the departure, alone or beside it, may be Russian Post's other step.
    expect(pairs(sharedScans([bagCopy, departed], stored).skipped)).toEqual([['unknown:bag-copy', 'unknown:bagged']]);
    expect(sharedScans([departed], stored).skipped.size).toBe(0);
    // With the minute's one row, the lone copy in its stage repeats it, and a second copy beside a copy in its words too.
    expect(pairs(sharedScans([departed], [bagged]).skipped)).toEqual([['unknown:departed', 'unknown:bagged']]);
    expect(pairs(sharedScans([bagCopy, departed], [bagged]).skipped))
      .toEqual([['unknown:bag-copy', 'unknown:bagged'], ['unknown:departed', 'unknown:bagged']]);
    // The carrier's scan of that minute takes the copy in its words over and leaves the provider's other row.
    const bagging = placed(scan('haypost:bagged', `${minute}Z`, 'Insert item into bag (Otb)', 'in_transit'), 'Moscow');
    const providerRows = [{ ...bagCopy, package_id: undefined }, { ...departed, package_id: undefined }];
    const fromCarrier = sharedScans([bagging], [prepared, released, ...providerRows]);
    expect(pairs(fromCarrier.reused)).toEqual([['haypost:bagged', 'unknown:bag-copy']]);
    expect(fromCarrier.absorbed.size).toBe(0);
    expect([...sharedScans([bagging], providerRows).absorbed]).toEqual(['unknown:departed']);
  });

  it('leaves out a provider\'s later copies of a scan a carrier holds, so absorbed copies do not come back', () => {
    const instant = '2026-01-09T08:45:32.000Z';
    const carrier = row('speedaf:accepted', instant, 'Guangzhou warehouse', 'accepted');
    const copy = (id: string, description: string, stage: string) => scan(id, instant, description, stage);
    const shared = sharedScans([copy('unknown:a', 'Arrived at departure transport hub', 'pending'),
      copy('unknown:b', 'Guangzhou warehouse, International logistics', 'pending'),
      copy('unknown:c', 'Departed', 'in_transit'), scan('unknown:d', instant, 'Unclassified')], [carrier]);
    // The copy in another stage too; not an unclassified one.
    expect(pairs(shared.skipped)).toEqual([['unknown:a', 'speedaf:accepted'], ['unknown:b', 'speedaf:accepted'], ['unknown:c', 'speedaf:accepted']]);
    // A row the carrier took over names no provider and keeps the carrier's words: the provider's copies stay out, its own too.
    const takenOver = row('unknown:a', instant, 'Guangzhou warehouse', 'accepted');
    const again = sharedScans([copy('unknown:a', 'Arrived at departure transport hub', 'pending'),
      copy('unknown:b', 'Guangzhou warehouse, International logistics', 'pending')], [takenOver]);
    expect(pairs(again.skipped)).toEqual([['unknown:a', 'unknown:a'], ['unknown:b', 'unknown:a']]);
    // The carrier's place too; a row in the provider's own words and place, stored before rows named it, takes its rewrite.
    const placedCopy = { ...copy('unknown:a', 'Guangzhou warehouse', 'accepted'), location: 'Guangzhou, GD, CN' };
    expect(pairs(sharedScans([placedCopy], [{ ...takenOver, location: 'GUANGZHOU CN' }]).skipped)).toEqual([['unknown:a', 'unknown:a']]);
    expect(sharedScans([placedCopy], [{ ...takenOver, location: 'Guangzhou, GD, CN' }]).skipped.size).toBe(0);
    // Another provider's row is no carrier's.
    expect(sharedScans([copy('unknown:b', 'Guangzhou warehouse, International logistics', 'pending'),
      copy('unknown:e', 'Sorted', 'pending')], [named(takenOver, 'Ship24')]).skipped.size).toBe(0);
  });
});

describe('rows only a universal provider wrote', () => {
  // A provider first read a warehouse's clock as UTC, eight hours late; a scraper fix reads it on the warehouse's own.
  const named = <T extends object>(value: T, provider = 'Ordertracker') => ({ ...value, universal_provider: provider });
  const late = named(row('unknown:sorted', '2026-01-03T21:15:42+00:00', 'Arrived at sorting center'));
  const sorted = scan('unknown:sorted', '2026-01-03T13:15:42Z', 'Arrived at sorting center');

  it('moves its own row to the provider\'s corrected clock, unless a carrier or another provider wrote it, or it predates the name', () => {
    const moved = sharedScans([sorted], [late]);
    expect(pairs(moved.reused)).toEqual([['unknown:sorted', 'unknown:sorted']]);
    expect(moved.skipped.size).toBe(0);
    expect([...moved.shifted]).toEqual(['unknown:sorted']);
    // A row a carrier took over, or one stored before rows named their provider, names none.
    for (const stored of [row('unknown:sorted', '2026-01-03T21:15:42+00:00', 'Arrived at sorting center'), named(late, 'Ship24')]) {
      const kept = sharedScans([sorted], [stored]);
      expect(kept.reused.size).toBe(0);
      expect(pairs(kept.skipped)).toEqual([['unknown:sorted', 'unknown:sorted']]);
      expect([...kept.shifted]).toEqual(['unknown:sorted']);
    }
  });

  it('leaves the provider\'s next scan a zone shift away, past when its own row was first stored, a scan of its own', () => {
    // Ordertracker lists only a carrier's latest "In Transit": the next, 13 h on, replaced the first after Peek stored it.
    const first = { ...named(row('unknown:first', '2026-11-04T11:07:00+00:00', 'In Transit', 'in_transit')), location: 'Example Town, TX, US' };
    const next = { ...scan('unknown:next', '2026-11-05T00:07:00Z', 'In Transit', 'in_transit'), location: 'Example Town, TX, US' };
    const storedAt = (createdAt: string | undefined) => [{ ...first, created_at: createdAt }];
    const kept = sharedScans([next], storedAt('2026-11-04T14:04:37+00:00'));
    expect(kept.reused.size + kept.skipped.size + kept.absorbed.size + kept.shifted.size).toBe(0);
    // Within the clocks' skew of its storing, before it, or unknown, it may be the row on a corrected clock.
    for (const createdAt of ['2026-11-05T00:03:00+00:00', '2026-11-05T01:00:00Z', undefined]) {
      expect(pairs(sharedScans([next], storedAt(createdAt)).reused)).toEqual([['unknown:next', 'unknown:first']]);
    }
  });

  it('tells two towns of one state apart, so the provider\'s scan at the next one a zone shift away is a scan of its own', () => {
    // Ordertracker's FedEx "In Transit" at Sierra Blanca, then at Hankamer 13 h on: the state they share names neither town.
    const first = { ...named(row('unknown:first', '2026-11-04T11:07:00+00:00', 'In Transit', 'in_transit')), location: 'Sierra Blanca, TX, US' };
    const next = { ...scan('unknown:next', '2026-11-05T00:07:00Z', 'In Transit', 'in_transit'), location: 'Hankamer, TX, US' };
    expect(placesConflict(placeWords(first), placeWords(next))).toBe(true);
    for (const createdAt of [undefined, '2026-11-05T00:03:00+00:00']) {
      const kept = sharedScans([next], [{ ...first, created_at: createdAt }]);
      expect(kept.reused.size + kept.skipped.size + kept.absorbed.size + kept.shifted.size).toBe(0);
    }
    // The town in other words, or the state alone, names no other place; a province is dropped like a state.
    for (const location of ['HANKAMER, TX', 'Hankamer, TX 77560', 'TX, US']) expect(placesConflict(placeWords({ location }), placeWords(next))).toBe(false);
    expect(placesConflict(placeWords({ location: 'SCARBOROUGH - ON - CANADA' }), placeWords({ location: 'Toronto, ON, CA' }))).toBe(true);
    expect(placeWords({ location: 'Sydney, NSW, AU' })).toEqual(['sydney']);
    // A US town with a country's name is a town when its state follows, and the country's name alone is none.
    for (const location of ['JAMAICA,NY', 'JAMAICA, NY, US']) expect(placeWords({ location })).toEqual(['jamaica']);
    expect(placeWords({ location: 'JAMAICA NY DISTRIBUTION CENTER' })).toContain('jamaica');
    expect(placeWords({ location: 'Lebanon, IN' })).toEqual(['lebanon']);
    for (const location of ['JAMAICA', 'Kingston, JAMAICA']) expect(placeWords({ location })).not.toContain('jamaica');
    expect(placeWords({ location: 'Berlin Germany, DE' })).toEqual(['berlin']);
    expect(placeWords({ location: 'INDIA IN' })).toEqual([]);
    // A postcode alone names no town to tell apart.
    expect(placesConflict(['2664'], placeWords(next))).toBe(false);
    expect(placesConflict(['2664'], ['2665'])).toBe(false);
  });

  it('keeps the earlier row beside the next scan in its words on the check after, though the answer no longer shows it', () => {
    // The answer lists the label and the newest "In Transit" only, at the same town: the first is not a stale copy of it.
    const town = 'Example Town, TX, US';
    const label = { ...named(row('unknown:label', '2026-11-04T08:00:30+00:00', 'Label created', 'registered')), location: town,
      created_at: '2026-11-04T09:00:00Z' };
    const first = { ...named(row('unknown:first', '2026-11-04T11:07:00+00:00', 'In Transit', 'in_transit')), location: town,
      created_at: '2026-11-04T14:04:37Z' };
    const next = { ...named(row('unknown:next', '2026-11-05T00:07:00+00:00', 'In Transit', 'in_transit')), location: town,
      created_at: '2026-11-05T00:24:00Z' };
    const answer = [{ ...scan('unknown:label', '2026-11-04T08:00:30Z', 'Label created', 'registered'), location: town },
      { ...scan('unknown:next', '2026-11-05T00:07:00Z', 'In Transit', 'in_transit'), location: town }];
    expect([...sharedScans(answer, [label, first, next]).absorbed]).toEqual([]);
  });

  it('takes over a row its provider alone wrote across an offset, not within the minute', () => {
    // The fix changed the time the identity hashes, so the scan meets its old row under another identity.
    const unnamed = row('unknown:departed-late', '2026-01-04T02:30:10+00:00', 'Departed from sorting center');
    const departed = named(unnamed);
    const corrected = scan('unknown:departed', '2026-01-03T18:30:10Z', 'Departed from sorting center');
    const moved = sharedScans([corrected], [departed]);
    expect(pairs(moved.reused)).toEqual([['unknown:departed', 'unknown:departed-late']]);
    expect(moved.skipped.size).toBe(0);
    expect([...moved.shifted]).toEqual(['unknown:departed']);
    expect(withIdentities([corrected], moved.reused, [departed])).toMatchObject([
      { provider_event_id: 'unknown:departed-late', occurred_at: '2026-01-03T18:30:10Z', raw_data: { universal_provider: 'Ordertracker' } },
    ]);
    // A copy to the minute is no clock fix, and an unnamed row stays where it is.
    const minuted = sharedScans([scan('unknown:departed', '2026-01-04T02:30:00Z', 'Departed from sorting center')], [departed]);
    expect(pairs(minuted.skipped)).toEqual([['unknown:departed', 'unknown:departed-late']]);
    expect(minuted.reused.size).toBe(0);
    expect(pairs(sharedScans([corrected], [unnamed]).skipped)).toEqual([['unknown:departed', 'unknown:departed-late']]);
  });

  it('lets a scan a fix now classifies take over the row its provider alone wrote unclassified, at its instant', () => {
    // A Russian Post delivery through Ordertracker, stored pending before the scraper read its words as a delivery.
    const at = '2026-01-05T00:19:54+00:00';
    const place = { location: 'EXAMPLE TOWN' };
    const pending = named({ ...row('unknown:handed', at, 'Handed to the addressee by the postman', 'pending'), ...place });
    const delivered = { ...scan('unknown:delivered', '2026-01-05T00:19:54Z', 'Delivered', 'delivered'), ...place };
    const taken = sharedScans([delivered], [pending]);
    expect(pairs(taken.reused)).toEqual([['unknown:delivered', 'unknown:handed']]);
    expect(taken.skipped.size + taken.shifted.size).toBe(0);
    expect(withIdentities([delivered], taken.reused, [pending])).toMatchObject([
      { provider_event_id: 'unknown:handed', stage: 'delivered', description: 'Delivered' },
    ]);
    // Another provider's row, a row with no provider's name, or the scan from another place is a copy, left out.
    for (const stored of [named(pending, 'Ship24'), { ...pending, universal_provider: undefined }]) {
      const kept = sharedScans([delivered], [stored]);
      expect(kept.reused.size).toBe(0);
      expect(pairs(kept.skipped)).toEqual([['unknown:delivered', 'unknown:handed']]);
    }
    const elsewhere = sharedScans([{ ...delivered, location: 'OTHER CITY' }], [pending]);
    expect(elsewhere.reused.size).toBe(0);
    expect(pairs(elsewhere.skipped)).toEqual([['unknown:delivered', 'unknown:handed']]);
    // A scan the provider still gives unclassified, or a row it classified, keeps its row as it is.
    expect(sharedScans([{ ...delivered, stage: 'pending' }], [pending]).reused.size).toBe(0);
    expect(sharedScans([delivered], [{ ...pending, stage: 'in_transit' }]).reused.size).toBe(0);
  });

  it('leaves the scan out when another row at the corrected instant already holds it', () => {
    // A carrier's own row of the scan stands where the provider's row would move.
    const carrier = row('speedaf:sorted', '2026-01-03T13:15:42+00:00', 'Arrived at sorting center');
    const twinned = sharedScans([sorted], [late, carrier]);
    expect(twinned.reused.size).toBe(0);
    expect(pairs(twinned.skipped)).toEqual([['unknown:sorted', 'unknown:sorted']]);
    expect([...twinned.shifted]).toEqual(['unknown:sorted']);
    expect([...twinned.absorbed]).toEqual(['unknown:sorted']);
    // Another scan's row there does not hold it.
    const other = row('speedaf:weighed', '2026-01-03T13:15:42+00:00', 'Weighed', 'accepted');
    const moved = sharedScans([sorted], [late, other]);
    expect(pairs(moved.reused)).toEqual([['unknown:sorted', 'unknown:sorted']]);
    expect(moved.absorbed.size).toBe(0);
  });

  it('drops its row on the old clock under another identity once another row holds the scan at the corrected instant', () => {
    // The provider read a hub on the wrong clock, three hours late, beside the scan another leg copied right.
    const hub = 'Carteret, NJ';
    const at = <T extends object>(value: T) => ({ ...value, location: hub });
    const label = scan('unknown:label', '2026-01-01T07:38:40Z', 'Shipping label created');
    const arrived = { ...scan('unknown:arrived', '2026-01-03T00:42:33Z', 'Arrived at origin hub'), location: hub };
    const right = named(at(row('unknown:arrived', '2026-01-03T00:42:33+00:00', 'Arrived at origin hub')));
    const stale = named(at(row('unknown:arrived-late', '2026-01-03T03:42:33+00:00', 'Arrived at origin hub')));
    expect([...sharedScans([label, arrived], [right, stale]).absorbed]).toEqual(['unknown:arrived-late']);
    // It stays while the answer shows its instant, does not reach back past it, or nothing else holds the scan.
    const again = { ...scan('unknown:again', '2026-01-03T03:42:33Z', 'Arrived at origin hub'), location: hub };
    expect(sharedScans([label, arrived, again], [right, stale]).absorbed.size).toBe(0);
    expect(sharedScans([arrived], [right, stale]).absorbed.size).toBe(0);
    expect(sharedScans([label, arrived], [stale]).absorbed.size).toBe(0);
    // Nor does a row another provider wrote, one that names none, or one at another place.
    for (const kept of [named(stale, 'Ship24'), at(row('unknown:arrived-late', '2026-01-03T03:42:33+00:00', 'Arrived at origin hub')),
      { ...stale, location: 'Eastvale, CA' }]) {
      expect(sharedScans([label, arrived], [right, kept]).absorbed.size).toBe(0);
    }
  });

  it('names the provider on its new rows and the rows it named, never on a row a carrier or an earlier release wrote', () => {
    const scans = [sorted, scan('unknown:new', '2026-01-03T15:00:00Z', 'Loaded'), scan('unknown:copy', '2026-01-03T16:00:00Z', 'Sorted')];
    const stored = [late, row('unknown:taken', '2026-01-03T16:00:00+00:00', 'Sorted')];
    const persisted = withIdentities(scans, new Map([['unknown:copy', 'unknown:taken']]), stored);
    expect(persisted.map((event) => [event.provider_event_id, (event.raw_data as Record<string, unknown>).universal_provider])).toEqual([
      ['unknown:sorted', 'Ordertracker'], ['unknown:new', 'Ordertracker'], ['unknown:taken', undefined],
    ]);
  });
});

describe('a provider\'s copy a whole number of hours from the carrier\'s row', () => {
  // UPS dates its scans to the second; a provider kept the minute of its customs scan, read 11 h late.
  const place = { location: 'Louisville, KY, US', stage: 'customs', raw_data: { provider_code: 'XC' } };
  const own = { ...row('ups:customs', '2026-01-04T12:09:15+00:00', 'Clearing agency'), ...place };
  const copy = { ...row('unknown:customs', '2026-01-04T23:09:00+00:00', 'Clearing agency'), ...place, universal_provider: 'Ordertracker' };
  const ownScan = { ...scan('ups:customs', '2026-01-04T12:09:15Z', 'Clearing agency'), ...place };
  const read = (id: string, at: string) => ({ ...scan(id, at, 'Clearing agency'), ...place, universal_provider: 'Ordertracker' });

  it('goes with any check, and its provider\'s copy at that time stays out', () => {
    expect([...sharedScans([ownScan], [own, copy]).absorbed]).toEqual(['unknown:customs']);
    expect([...sharedScans([scan('unknown:other', '2026-01-05T08:00:00Z', 'Delivered')], [own, copy]).absorbed]).toEqual(['unknown:customs']);
    // The carrier's row reaches the parcel in this check.
    expect([...sharedScans([ownScan], [copy]).absorbed]).toEqual(['unknown:customs']);
    const again = sharedScans([read('unknown:customs', '2026-01-04T23:09:00Z')], [own, copy]);
    expect(pairs(again.skipped)).toEqual([['unknown:customs', 'ups:customs']]);
    expect([...again.absorbed]).toEqual(['unknown:customs']);
    const later = sharedScans([read('unknown:late', '2026-01-04T23:09:00Z')], [own]);
    expect(pairs(later.skipped)).toEqual([['unknown:late', 'ups:customs']]);
  });

  it('stays when it may be a scan of its own', () => {
    const kept = (rows: JsonObject[]) => sharedScans([ownScan], rows).absorbed.size;
    expect(kept([own, { ...copy, location: 'Philadelphia, PA, US' }])).toBe(0);
    expect(kept([own, { ...copy, description: 'Import scan' }])).toBe(0);
    expect(kept([own, { ...copy, raw_data: { provider_code: 'XD' } }])).toBe(0);
    // Seconds of its own, or not a whole number of hours, or more than 14 h away.
    expect(kept([own, { ...copy, occurred_at: '2026-01-04T23:09:30+00:00' }])).toBe(0);
    expect(kept([own, { ...copy, occurred_at: '2026-01-04T22:39:00+00:00' }])).toBe(0);
    expect(kept([own, { ...copy, occurred_at: '2026-01-05T03:09:00+00:00' }])).toBe(0);
    // The carrier has a scan of its own at the copy's minute, or two copies match one row.
    expect(kept([own, copy, { ...own, provider_event_id: 'ups:customs-again', occurred_at: '2026-01-04T23:09:40+00:00' }])).toBe(0);
    expect(kept([own, copy, { ...copy, provider_event_id: 'unknown:customs-again', occurred_at: '2026-01-04T21:09:00+00:00' }])).toBe(0);
    // An earlier release's row that names no provider holds the scan at the copy's minute, or is the only row a whole number of hours away.
    expect(kept([own, copy, { ...own, provider_event_id: 'unknown:legacy', occurred_at: '2026-01-04T23:09:00+00:00' }])).toBe(0);
    const delivered = scan('unknown:other', '2026-01-05T08:00:00Z', 'Delivered');
    expect(sharedScans([delivered], [{ ...own, provider_event_id: 'unknown:legacy' }, copy]).absorbed.size).toBe(0);
    // A copy that names no provider may be the carrier's row an earlier release wrote.
    expect(kept([own, { ...copy, universal_provider: undefined }])).toBe(0);
    // A row the batch's carrier scan takes over is that scan's.
    expect(sharedScans([{ ...scan('ups:other', '2026-01-04T23:09:00Z', 'Clearing agency'), ...place }], [own, copy]).absorbed.size).toBe(0);
    // The provider reads the scan at the carrier's minute too, or still at the copy's under another identity.
    expect(sharedScans([ownScan, read('unknown:read', '2026-01-04T12:09:00Z')], [own, copy]).absorbed.has('unknown:customs')).toBe(false);
    expect(sharedScans([read('unknown:customs-again', '2026-01-04T23:09:00Z')], [own, copy]).absorbed.size).toBe(0);
  });
});

describe('a provider\'s copies on a clock read in another zone', () => {
  // A carrier gives India's wall clock to the minute; a provider read it as US Eastern and added seconds of its own.
  const hub = { location: 'Example Hub, MH' };
  const own = (id: string, at: string, description: string, stage = 'in_transit') => ({ ...row(`shiprocket:${id}`, at, description, stage), ...hub });
  const copy = (id: string, at: string, description: string, stage = 'in_transit', provider = '17TRACK') =>
    ({ ...row(`unknown:${id}`, at, description, stage), ...hub, universal_provider: provider });
  const carrier = [
    own('booked', '2026-10-13T04:04:00+00:00', 'Shipment booked', 'registered'),
    own('picked', '2026-10-13T08:56:00+00:00', 'Picked up', 'accepted'),
    own('hub', '2026-10-13T12:33:00+00:00', 'Reached hub'),
    own('sorted', '2026-10-13T13:05:00+00:00', 'Sorted'),
  ];
  const booked = copy('booked', '2026-10-13T13:34:01+00:00', 'Shipment booked', 'registered');
  const sorted = copy('sorted', '2026-10-13T22:35:21+00:00', 'Sorted');
  // Read as another stage, or in other words.
  const picked = copy('picked', '2026-10-13T18:26:21+00:00', 'Picked up');
  const reached = copy('hub', '2026-10-13T22:03:41+00:00', 'Arrived at hub');
  const delivered = scan('shiprocket:delivered', '2026-10-16T10:00:00Z', 'Delivered', 'delivered');
  const left = (stored: JsonObject[]) => [...sharedScans([delivered], [...carrier, ...stored]).absorbed].sort();

  it('go once two of the provider\'s copies show the shift, in any wording or stage at the carrier row\'s place', () => {
    expect(left([booked, sorted, picked, reached])).toEqual(['unknown:booked', 'unknown:hub', 'unknown:picked', 'unknown:sorted']);
    // Another provider's copies of the same rows go too.
    const again = [copy('booked-again', '2026-10-13T13:34:00+00:00', 'Shipment booked', 'registered', 'Ship24'),
      copy('sorted-again', '2026-10-13T22:35:00+00:00', 'Sorted', 'in_transit', 'Ship24')];
    expect(left([booked, sorted, ...again])).toEqual(['unknown:booked', 'unknown:booked-again', 'unknown:sorted', 'unknown:sorted-again']);
  });

  it('stay when the shift is one copy\'s, or nothing the carrier holds sits there', () => {
    expect(left([booked, picked, reached])).toEqual([]);
    expect(left([booked, sorted, copy('extra', '2026-10-13T23:30:06+00:00', 'Out of hub')])).toEqual(['unknown:booked', 'unknown:sorted']);
    // Another place, or a carrier row at the copy's own minute and place.
    expect(left([booked, sorted, { ...reached, location: 'Other Hub, MH' }])).toEqual(['unknown:booked', 'unknown:sorted']);
    expect(left([booked, sorted, reached, own('late', '2026-10-13T22:03:00+00:00', 'Departed hub')])).toEqual(['unknown:booked', 'unknown:sorted']);
    // Two shifts shown as often: neither is the provider's clock.
    const early = [copy('picked', '2026-10-13T16:26:21+00:00', 'Picked up', 'accepted'), copy('hub', '2026-10-13T20:03:41+00:00', 'Reached hub')];
    expect(left([booked, sorted, ...early])).toEqual([]);
  });

  it('go across the misread zone\'s summer-time change, each at its side\'s shift, once three copies show the two', () => {
    // US Eastern leaves summer time on 1 November: the shift goes from 9 h 30 to 10 h 30.
    const winter = (day: string) => [own('hub', `${day}T12:33:00+00:00`, 'Reached hub'), own('sorted', `${day}T13:05:00+00:00`, 'Sorted')];
    const copies = (day: string) => [copy('hub', `${day}T23:03:41+00:00`, 'Reached hub'), copy('sorted', `${day}T23:35:21+00:00`, 'Sorted')];
    const summer = [booked, copy('picked', '2026-10-13T18:26:21+00:00', 'Picked up', 'accepted')];
    const after = scan('shiprocket:delivered', '2026-11-04T10:00:00Z', 'Delivered', 'delivered');
    const gone = (day: string, stored: JsonObject[]) => [...sharedScans([after], [carrier[0]!, carrier[1]!, ...winter(day), ...stored]).absorbed].sort();
    expect(gone('2026-11-02', [...summer, copies('2026-11-02')[1]!])).toEqual(['unknown:booked', 'unknown:picked', 'unknown:sorted']);
    expect(gone('2026-11-02', [...summer, ...copies('2026-11-02')]))
      .toEqual(['unknown:booked', 'unknown:hub', 'unknown:picked', 'unknown:sorted']);
    // No zone changes its offset between 13 and 15 October: two shifts an hour apart are no clock.
    expect(gone('2026-10-15', [...summer, ...copies('2026-10-15')])).toEqual([]);
    // Nor are they when one copy on each side shows them.
    expect(gone('2026-11-02', [booked, copies('2026-11-02')[1]!])).toEqual([]);
    // Nor across a change of no zone the provider can have misread: India's clock at 9 h 30, then at 8 h 30, would be
    // a zone moving from -04:00 to -03:00 in November, though US and European zones change then.
    const ahead = (day: string) => [copy('hub', `${day}T21:03:41+00:00`, 'Reached hub'), copy('sorted', `${day}T21:35:21+00:00`, 'Sorted')];
    expect(gone('2026-11-02', [...summer, ...ahead('2026-11-02')])).toEqual([]);
  });

  it('take a new copy after the misread zone\'s change at its new shift, once the copies before it show the clock', () => {
    const stored = [carrier[0]!, carrier[1]!, own('hub', '2026-11-02T12:33:00+00:00', 'Reached hub'),
      booked, copy('picked', '2026-10-13T18:26:21+00:00', 'Picked up', 'accepted')];
    const arrived = (at: string) => ({ ...copy('hub', at, 'Arrived at hub'), package_id: 'package-1' });
    // US Eastern left summer time on 1 November: 10 h 30 from the carrier's row, in the provider's own words.
    expect([...sharedScans([arrived('2026-11-02T23:03:41Z')], stored).skipped]).toEqual([['unknown:hub', 'shiprocket:hub']]);
    // Half an hour off is no zone's change.
    expect(sharedScans([arrived('2026-11-02T22:33:41Z')], stored).skipped.size).toBe(0);
  });
});

describe('a provider\'s copies on a zone it guessed for a carrier\'s wall clocks', () => {
  // A carrier labels a relayed scan's wall clock UTC and its own scans +08:00; a provider guessed Shanghai for the
  // relayed clock, 8 h early, beside a later scan in the same words.
  const wording = 'The Shipment Is In Transit';
  const own = (id: string, at: string, time: string, description = wording) =>
    ({ ...row(`topyou:${id}`, `${at}+00:00`, description, 'in_transit'), time });
  const carrier = [
    own('customs', '2026-03-04T13:56:39', '2026-03-04T21:56:39+08:00', 'Departed from customs'),
    own('earlier', '2026-03-04T17:06:00', '2026-03-05T01:06:00+08:00'),
    own('transit', '2026-03-06T04:02:00', '2026-03-06T04:02:00Z'),
    own('next', '2026-03-06T06:02:00', '2026-03-06T06:02:00Z'),
  ];
  const guessed = { universal_provider: 'Ship24', time_zone: 'Asia/Shanghai', time_zone_basis: 'carrier' };
  const copy = (id: string, at: string) => ({ ...row(`unknown:${id}`, `${at}+00:00`, wording, 'in_transit'), time: `${at}.000Z`, ...guessed });
  const copies = [copy('transit', '2026-03-05T20:02:00'), copy('next', '2026-03-05T22:02:00')];
  const direct = carrier.map((item) => ({ ...item, package_id: 'package-1', occurred_at: item.occurred_at.replace('+00:00', 'Z') }));
  const answer = (items: readonly JsonObject[]) => items.map(({ time_zone, time_zone_basis, universal_provider, ...item }) => ({
    ...item, package_id: 'package-1', occurred_at: String(item.occurred_at).replace('+00:00', 'Z'),
    raw_data: { universal_provider, time_zone, time_zone_basis },
  }));

  it('go beside the carrier\'s scans on the guessed zone\'s own offset, and stay out', () => {
    expect([...sharedScans(direct, [...carrier, ...copies]).absorbed].sort()).toEqual(['unknown:next', 'unknown:transit']);
    expect(pairs(sharedScans(answer(copies), carrier).skipped)).toEqual([['unknown:next', 'topyou:next'], ['unknown:transit', 'topyou:transit']]);
    // Copies that name no zone go at the shift both show, which the carrier's +08:00 scans are not at.
    const unzoned = copies.map((item) => ({ ...item, time_zone: undefined, time_zone_basis: undefined }));
    expect([...sharedScans(direct, [...carrier, ...unzoned]).absorbed].sort()).toEqual(['unknown:next', 'unknown:transit']);
  });

  it('pair one copy with the row a whole number of hours away that the guessed zone reads it on', () => {
    const [only] = copies;
    expect([...sharedScans(direct, [...carrier, only!]).absorbed]).toEqual(['unknown:transit']);
    expect(pairs(sharedScans(answer([only!]), carrier).skipped)).toEqual([['unknown:transit', 'topyou:transit']]);
    // A zone the provider stated, or none, leaves two rows in the copy's words a whole number of hours away.
    for (const basis of [{ time_zone_basis: 'stated' }, { time_zone: undefined }]) {
      expect(sharedScans(direct, [...carrier, { ...only!, ...basis }]).absorbed.size).toBe(0);
    }
  });
});

describe('a provider\'s copies on a carrier\'s wall clocks under another offset', () => {
  // A carrier gives its US scans their own offsets, its town in brackets; a provider gave the wall clocks as UTC, in its own words and places.
  const own = (id: string, at: string, time: string, description: string, values: JsonObject = {}) =>
    ({ ...row(`aliexpress:${id}`, at, description, 'in_transit'), raw_data: { time }, ...values });
  const copy = (id: string, time: string, description: string, values: JsonObject = {}) => ({
    ...row(`unknown:${id}`, time.replace('.000Z', '+00:00'), description, 'in_transit'), location: 'Usa, Example City',
    raw_data: { universal_provider: 'Ordertracker', time }, ...values,
  });
  const carrier = [
    own('sorted', '2026-10-22T22:49:00+00:00', '2026-10-22T18:49:00-04:00', '[USA,Example City] Arrived at sorting center'),
    own('relabelled', '2026-10-23T02:09:00+00:00', '2026-10-22T22:09:00-04:00', '[USA,Example City] Tracking number changed'),
    own('depot', '2026-10-24T17:33:00+00:00', '2026-10-24T12:33:00-05:00', 'Arrived at delivery center'),
  ];
  const sorted = copy('sorted', '2026-10-22T18:49:00.000Z', 'At sorting center');
  const relabelled = copy('relabelled', '2026-10-22T22:09:00.000Z', 'Package relabeled');
  const depot = copy('depot', '2026-10-24T12:33:00.000Z', 'Arrived at delivery center', { location: 'Usa, Other Town' });
  const delivered = { ...scan('aliexpress:delivered', '2026-10-25T15:00:00Z', 'Delivered', 'delivered'), raw_data: { time: '2026-10-25T10:00:00-05:00' } };
  const left = (stored: JsonObject[], events: JsonObject[] = [delivered]) => [...sharedScans(events, stored).absorbed].sort();
  const asScan = (stored: JsonObject) => ({ ...stored, package_id: 'package-1', occurred_at: String(stored.occurred_at).replace('+00:00', 'Z') });

  it('go with any check once the provider reads two of them so, in any wording and place', () => {
    expect(left([...carrier, sorted, relabelled, depot])).toEqual(['unknown:depot', 'unknown:relabelled', 'unknown:sorted']);
    // The batch carries the carrier's scans, already stored, and the provider's next copy of one stays out.
    expect(left([...carrier, sorted, relabelled], carrier.map(asScan))).toEqual(['unknown:relabelled', 'unknown:sorted']);
    const again = sharedScans([asScan(sorted)], [...carrier, relabelled]);
    expect(pairs(again.skipped)).toEqual([['unknown:sorted', 'aliexpress:sorted']]);
    // One copy alone goes when its wording opens alike.
    expect(left([...carrier, depot])).toEqual(['unknown:depot']);
  });

  it('are taken over by the carrier\'s scans that reach the parcel after them', () => {
    const shared = sharedScans(carrier.map(asScan), [sorted, relabelled, depot]);
    expect(pairs(shared.reused)).toEqual([
      ['aliexpress:depot', 'unknown:depot'], ['aliexpress:relabelled', 'unknown:relabelled'], ['aliexpress:sorted', 'unknown:sorted'],
    ]);
    expect([...shared.shifted].sort()).toEqual(['aliexpress:depot', 'aliexpress:relabelled', 'aliexpress:sorted']);
    expect(shared.absorbed.size).toBe(0);
  });

  it('stay when one copy alone shows the clock in other wording, or another stage, minute or place', () => {
    expect(left([...carrier, sorted])).toEqual([]);
    expect(left([...carrier, sorted, { ...relabelled, stage: 'delivered' }])).toEqual([]);
    expect(left([...carrier, sorted, { ...relabelled, raw_data: { universal_provider: 'Ordertracker', time: '2026-10-22T22:10:00.000Z' },
      occurred_at: '2026-10-22T22:10:00+00:00' }])).toEqual([]);
    expect(left([{ ...carrier[0]!, location: 'Example City' }, carrier[1]!, carrier[2]!, { ...sorted, location: 'Usa, Elsewhere' }, relabelled]))
      .toEqual([]);
    // Another provider's copy of the carrier's scan is not the reader's, nor is a copy that names no provider.
    expect(left([...carrier, relabelled, { ...sorted, raw_data: { universal_provider: '17TRACK', time: '2026-10-22T18:49:00.000Z' } }]))
      .toEqual([]);
    expect(left([...carrier, relabelled, { ...sorted, raw_data: { time: '2026-10-22T18:49:00.000Z' } }])).toEqual([]);
    // A copy at the carrier's own instant shows no other clock.
    expect(left([...carrier, sorted, { ...relabelled, raw_data: { universal_provider: 'Ordertracker', time: '2026-10-22T22:09:00-04:00' },
      occurred_at: '2026-10-23T02:09:00+00:00' }])).toEqual([]);
  });
});

describe('a provider\'s scans on a clock whole hours off another provider\'s', () => {
  // One provider dated a post's scans right; the other read the post's summer time as London's, an hour late, in words of its own.
  const theirs = (id: string, at: string, description: string, values: JsonObject = {}) => ({
    ...row(`unknown:early-${id}`, at, description, 'in_transit'), location: 'United Kingdom',
    raw_data: { universal_provider: 'Ordertracker' }, ...values,
  });
  const ours = (id: string, at: string, description: string, values: JsonObject = {}) => ({
    ...scan(`unknown:late-${id}`, at, description, 'in_transit'), raw_data: { universal_provider: '17TRACK' }, ...values,
  });
  const stored = [
    theirs('received', '2026-10-22T01:21:00+00:00', 'The item is received by the post'),
    theirs('processed', '2026-10-22T01:22:00+00:00', 'The item is processed at the sorting center'),
    theirs('transport', '2026-10-22T01:23:00+00:00', 'The item is on transport to the country of destination'),
    theirs('at-centre', '2026-10-22T02:21:00+00:00', 'The item is at the sorting center'),
    theirs('sorted', '2026-10-22T02:21:00+00:00', 'The item is processed at the sorting center'),
  ];
  const received = ours('received', '2026-10-22T02:21:00Z', 'RECEIVED BY PARTNER CARRIER');
  const processed = ours('processed', '2026-10-22T02:22:00Z', 'PROCESSED INTERNATIONAL FREIGHT DEPOT');
  const transit = ours('transit', '2026-10-22T02:23:00Z', 'IN TRANSIT');
  const depot = ours('depot', '2026-10-22T03:21:00Z', 'RECEIVED INTERNATIONAL FREIGHT DEPOT');
  const sorted = ours('sorted', '2026-10-22T03:21:00Z', 'PROCESSED INTERNATIONAL FREIGHT DEPOT');
  const departed = ours('departed', '2026-10-22T03:40:41Z', 'DEPARTED SITE');
  const answer = [received, processed, transit, depot, sorted, departed];
  const left = (events: JsonObject[], rows: JsonObject[] = stored) => [...sharedScans(events, rows).skipped.keys()].sort();

  it('stay out with the shift flagged, one at the instant of the other provider\'s own scans too', () => {
    const shared = sharedScans(answer, stored);
    const copies = ['unknown:late-depot', 'unknown:late-processed', 'unknown:late-received', 'unknown:late-sorted', 'unknown:late-transit'];
    expect([...shared.skipped.keys()].sort()).toEqual(copies);
    expect([...shared.shifted].sort()).toEqual(copies);
    expect(shared.skipped.get('unknown:late-received')).toBe('unknown:early-received');
    expect(shared.skipped.get('unknown:late-transit')).toBe('unknown:early-transport');
    expect(['unknown:early-at-centre', 'unknown:early-sorted']).toContain(shared.skipped.get('unknown:late-depot'));
    expect(shared.reused.size + shared.absorbed.size).toBe(0);
  });

  it('stay out when the provider that came first read the clock right, whichever provider it is', () => {
    // China Post's scans as 17TRACK dated them, and Ordertracker's copies in whole minutes on China's wall clock read as UTC.
    const china = [
      { ...theirs('posted', '2026-10-10T07:55:49+00:00', 'Posted', { stage: 'accepted' }), raw_data: { universal_provider: '17TRACK' } },
      { ...theirs('sorting', '2026-10-10T11:55:37+00:00', 'Sorted, ready to leave'), raw_data: { universal_provider: '17TRACK' } },
      { ...theirs('export', '2026-10-10T13:58:35+00:00', 'Handed to export customs', { stage: 'customs' }),
        raw_data: { universal_provider: '17TRACK' } },
    ];
    const copy = (id: string, at: string, description: string, stage: string) =>
      ({ ...scan(`unknown:${id}`, at, description, stage), location: null });
    expect(left([copy('posting', '2026-10-10T15:55:00Z', 'Posting/Collection', 'accepted'),
      copy('departed', '2026-10-10T19:55:00Z', 'Departed office of exchange', 'in_transit'),
      copy('customs', '2026-10-10T21:58:00Z', 'Presented to export customs', 'customs')], china))
      .toEqual(['unknown:customs', 'unknown:departed', 'unknown:posting']);
  });

  it('are kept when one scan alone shows the shift, when as many meet the other\'s instants, or in another stage or place', () => {
    const flagged = (events: JsonObject[], rows: JsonObject[] = stored) => [...sharedScans(events, rows).shifted].sort();
    expect(flagged([received, departed])).toEqual([]);
    expect(flagged([processed])).toEqual([]);
    // Two scans at the other provider's own instants weigh as much as two at the shift.
    expect(flagged([ours('a', '2026-10-22T01:21:00Z', 'Arrived'), ours('b', '2026-10-22T01:22:00Z', 'Sorted'), transit, depot])).toEqual([]);
    expect(flagged([processed, { ...transit, stage: 'delivered' }])).toEqual([]);
    expect(flagged([processed, transit].map((item) => ({ ...item, location: 'Amsterdam' })),
      stored.map((item) => ({ ...item, location: 'Example City' })))).toEqual([]);
    // A provider's own rows, and scans at whole hours, show no other provider's clock.
    expect(flagged([processed, transit], stored.map((item) => ({ ...item, raw_data: { universal_provider: '17TRACK' } })))).toEqual([]);
    expect(flagged([ours('x', '2026-10-22T03:00:00Z', 'Arrived at hub'), ours('y', '2026-10-22T05:00:00Z', 'Arrived at hub')],
      [theirs('x', '2026-10-22T02:00:00+00:00', 'Hub'), theirs('y', '2026-10-22T04:00:00+00:00', 'Hub')])).toEqual([]);
  });

  it('stay out on both sides of a summer-time change, each at its side\'s shift', () => {
    // New York's wall clock read as UTC: 4 h early in summer time, 5 h after 1 November.
    const right = (id: string, at: string, description: string) =>
      ({ ...theirs(id, at, description), location: 'Example City, NY', raw_data: { universal_provider: '17TRACK' } });
    const utc = (id: string, at: string, description: string) => ({ ...ours(id, at, description), raw_data: { universal_provider: 'Ordertracker' } });
    const rows = [right('a', '2026-10-30T14:21:00+00:00', 'Arrived at facility'), right('b', '2026-10-30T18:42:00+00:00', 'Departed facility'),
      right('c', '2026-11-02T15:13:00+00:00', 'Arrived at hub'), right('d', '2026-11-02T20:07:00+00:00', 'Left hub')];
    const copies = [utc('a', '2026-10-30T10:21:00Z', 'ARRIVED AT USPS FACILITY'), utc('b', '2026-10-30T14:42:00Z', 'DEPARTED USPS FACILITY'),
      utc('c', '2026-11-02T10:13:00Z', 'ARRIVED AT REGIONAL HUB'), utc('d', '2026-11-02T15:07:00Z', 'IN TRANSIT TO NEXT FACILITY')];
    expect(left(copies, rows)).toEqual(['unknown:late-a', 'unknown:late-b', 'unknown:late-c', 'unknown:late-d']);
    // One scan on each side shows no clock.
    expect(left([copies[0]!, copies[3]!], rows)).toEqual([]);
  });
});

describe('a stage change the sync saw without a time', () => {
  const sighting = { ...row('dpd-uk:observed', '2026-10-20T16:11:32.240+00:00', 'Order details received', 'registered'),
    location: null, observed_without_provider_timestamp: true };
  const dated = (values: JsonObject = {}) => ({ ...scan('dpd-uk:registered', '2026-09-22T18:09:00Z', 'Order details received', 'registered'),
    time: '2026-09-22T19:09:00+01:00', ...values });
  const none = { reused: new Map<string, string>(), skipped: new Map<string, string>() };
  /** Each sighting a scan dates: the scan that takes its row over, or `absorbed`. */
  const dating = (events: JsonObject[], stored: JsonObject[] = [sighting], matches: Parameters<typeof datedObservations>[2] = none) => {
    const found = datedObservations(events, stored, matches);
    return [...[...found.reused].map(([scanId, row]) => [row, scanId]), ...[...found.absorbed].map((row) => [row, 'absorbed']),
      ...[...found.skipped].map((row) => [row, 'skipped'])];
  };

  it('is dated by the earlier carrier\'s relay that no scan of the batch dates, and gives the relay no row', () => {
    // A provider's sighting in the words the earlier carrier relays the delivery carrier's scan in.
    const universal = { ...sighting, provider_event_id: 'unknown:observed', universal_provider: 'Ship24' };
    const relays = { ...none, relays: [dated({ provider_event_id: 'wanbexpress:relay' })] };
    expect(dating([], [universal], relays)).toEqual([['unknown:observed', 'absorbed']]);
    expect(dating([], [universal])).toEqual([]);
    // A scan of the batch dating it comes first, and takes its row over.
    expect(dating([dated()], [universal], relays)).toEqual([['unknown:observed', 'dpd-uk:registered']]);
    // A relay in other words dates nothing.
    expect(dating([], [universal], { ...none, relays: [dated({ provider_event_id: 'wanbexpress:relay', description: 'Registered' })] })).toEqual([]);
  });

  it('is the scan one source dates with the same stage, wording, code and place', () => {
    expect(dating([dated()])).toEqual([['dpd-uk:observed', 'dpd-uk:registered']]);
    // A place where the sighting names none.
    expect(dating([dated({ location: 'London' })])).toEqual([['dpd-uk:observed', 'dpd-uk:registered']]);
    // The wall clock it kept, in the scan's zone or another.
    const clocked = (local: string) => dating([dated()], [{ ...sighting, local_time: local }]).length;
    expect(clocked('2026-09-22T19:09:00')).toBe(1);
    expect(clocked('2026-09-22T18:09:00')).toBe(1);
    expect(clocked('2026-09-22')).toBe(1);
    expect(clocked('2026-09-22T19:10:00')).toBe(0);
    expect(clocked('2026-09-25')).toBe(0);
  });

  it('takes the row over only for a scan new to the parcel, from its source or dating a provider\'s sighting', () => {
    // A provider's copy of a carrier's sighting would leave the carrier's row holding the provider's clock.
    expect(dating([dated({ provider_event_id: 'unknown:registered', raw_data: { universal_provider: 'Ordertracker' } })]))
      .toEqual([['dpd-uk:observed', 'absorbed']]);
    expect(dating([dated()], [{ ...sighting, provider_event_id: 'unknown:observed' }])).toEqual([['unknown:observed', 'dpd-uk:registered']]);
    // Stored already, or holding another row.
    expect(dating([dated()], [sighting, dated()])).toEqual([['dpd-uk:observed', 'absorbed']]);
    expect(dating([dated()], [sighting], { ...none, reused: new Map([['dpd-uk:registered', 'unknown:copy']]) }))
      .toEqual([['dpd-uk:observed', 'absorbed']]);
    expect(dating([dated()], [sighting], { ...none, skipped: new Map([['dpd-uk:registered', 'ups:twin']]) }))
      .toEqual([['dpd-uk:observed', 'absorbed']]);
    // A scan dated to the day alone could not find the row again.
    expect(dating([dated({ time: undefined, local_time: '2026-09-22' })])).toEqual([['dpd-uk:observed', 'absorbed']]);
    // One scan takes one row over.
    expect(dating([dated()], [sighting, { ...sighting, provider_event_id: 'dpd-uk:observed-again' }]))
      .toEqual([['dpd-uk:observed', 'dpd-uk:registered'], ['dpd-uk:observed-again', 'absorbed']]);
  });

  it('is a stored row too when it kept the time of day, whether stored or new', () => {
    const clocked = { ...sighting, local_time: '2026-09-22T19:09:00' };
    // A provider dated the scan before the carrier's answer on local clocks was seen.
    expect(dating([], [clocked, dated()])).toEqual([['dpd-uk:observed', 'absorbed']]);
    expect(dating([clocked], [dated()])).toEqual([['dpd-uk:observed', 'skipped']]);
    expect(dating([clocked], [clocked, dated()])).toEqual([['dpd-uk:observed', 'absorbed'], ['dpd-uk:observed', 'skipped']]);
    // Without the time of day, a stage seen twice in the same words may be two scans.
    expect(dating([], [sighting, dated()])).toEqual([]);
    expect(dating([{ ...sighting, local_time: '2026-09-22' }], [dated()])).toEqual([]);
    expect(dating([clocked], [dated({ occurred_at: '2026-09-22T18:10:00Z' })])).toEqual([]);
  });

  it('is the newest scan before it, of its stage, in words its source no longer gives', () => {
    const reworded = (values: JsonObject = {}) => dated({ description: 'Order data received', ...values });
    // The scan takes the row over, so the change is not announced again.
    expect(dating([reworded()])).toEqual([['dpd-uk:observed', 'dpd-uk:registered']]);
    expect(dating([reworded({ provider_event_id: 'dpd-uk:booked', occurred_at: '2026-09-20T10:00:00Z', description: 'Label printed' }), reworded()]))
      .toEqual([['dpd-uk:observed', 'dpd-uk:registered']]);
    // Stored already, holding another row, dated by its day alone or one of two at that instant: the sighting goes.
    expect(dating([reworded()], [sighting, reworded()])).toEqual([['dpd-uk:observed', 'absorbed']]);
    expect(dating([reworded()], [sighting], { ...none, reused: new Map([['dpd-uk:registered', 'unknown:copy']]) }))
      .toEqual([['dpd-uk:observed', 'absorbed']]);
    expect(dating([reworded({ time: undefined, local_time: '2026-09-22' })])).toEqual([['dpd-uk:observed', 'absorbed']]);
    expect(dating([reworded(), reworded({ provider_event_id: 'dpd-uk:again', description: 'Booked' })])).toEqual([['dpd-uk:observed', 'absorbed']]);
    // One scan takes one row over.
    expect(dating([reworded()], [sighting, { ...sighting, provider_event_id: 'dpd-uk:observed-again' }]))
      .toEqual([['dpd-uk:observed', 'dpd-uk:registered'], ['dpd-uk:observed-again', 'absorbed']]);
    const left = (events: JsonObject[], stored: JsonObject[] = [sighting]) => dating(events, stored).length;
    // The answer still gives its words, in another row or stage.
    expect(left([reworded(), dated({ provider_event_id: 'dpd-uk:again', stage: 'accepted', occurred_at: '2026-10-20T17:00:00Z' })])).toBe(0);
    // A scan of another stage came between, the only scan of its stage came after it, or none came.
    expect(left([reworded(), reworded({ provider_event_id: 'dpd-uk:picked', occurred_at: '2026-09-23T08:00:00Z', stage: 'accepted' })])).toBe(0);
    expect(left([reworded({ occurred_at: '2026-10-20T17:00:00Z' })])).toBe(0);
    expect(left([])).toBe(0);
    // Another source's answer, or another universal provider's.
    expect(left([reworded({ provider_event_id: 'dpd:registered' })])).toBe(0);
    expect(left([reworded({ provider_event_id: 'unknown:registered', universal_provider: 'Ship24' })],
      [{ ...sighting, provider_event_id: 'unknown:observed', universal_provider: 'Ordertracker' }])).toBe(0);
    // Another code.
    expect(left([reworded({ provider_code: '02' })], [{ ...sighting, provider_code: '01' }])).toBe(0);
  });

  it('stays when no one scan dates it', () => {
    const left = (events: JsonObject[], values: JsonObject = {}) => dating(events, [{ ...sighting, ...values }]).length;
    expect(left([dated({ stage: 'accepted' })])).toBe(0);
    expect(left([dated({ raw_data: { provider_code: '02' } })], { provider_code: '01' })).toBe(0);
    expect(left([dated({ location: 'London' })], { location: 'Leeds' })).toBe(0);
    expect(left([dated({ occurred_at: '2026-10-20T17:00:00Z' })])).toBe(0);
    expect(left([dated({ location: 'London' }), dated({ provider_event_id: 'dpd-uk:again', location: 'Leeds' })])).toBe(0);
    expect(left([dated({ raw_data: { observed_without_provider_timestamp: true } })])).toBe(0);
    expect(left([dated()], { observed_without_provider_timestamp: undefined })).toBe(0);
  });
});

describe('a provider\'s copy dated by its day alone', () => {
  // UPS times its shipping partner's step; Ordertracker dates its copy by the day and adds the place to its words.
  const timed = (values: JsonObject = {}) => ({ ...scan('ups:departed', '2026-11-06T15:43:00Z', 'Departed Shipping Partner Facility', 'in_transit'),
    location: 'Example Town, CA', raw_data: { time: '2026-11-06T07:43:00-08:00' }, ...values });
  const kept = (values: JsonObject = {}) => ({ ...row('ups:departed', '2026-11-06T15:43:00+00:00', 'Departed Shipping Partner Facility', 'in_transit'),
    location: 'Example Town, CA', time: '2026-11-06T07:43:00-08:00', ...values });
  const copy = (values: JsonObject = {}) => ({ ...scan('unknown:departed', '2026-11-06T00:00:00Z', 'Departed Shipping Partner Facility, Example Town, CA', 'in_transit'),
    location: 'Example Town, CA', raw_data: { universal_provider: 'Ordertracker', time: '2026-11-06' }, ...values });
  const copied = (values: JsonObject = {}) => ({ ...row('unknown:departed', '2026-11-06T00:00:00+00:00', 'Departed Shipping Partner Facility, Example Town, CA', 'in_transit'),
    location: 'Example Town, CA', time: '2026-11-06', universal_provider: 'Ordertracker', ...values });
  const none = { reused: new Map<string, string>(), skipped: new Map<string, string>() };
  const found = (events: JsonObject[], stored: JsonObject[], matches: Parameters<typeof datedObservations>[2] = none) => {
    const dated = datedObservations(events, stored, matches);
    return { reused: pairs(dated.reused), absorbed: [...dated.absorbed], skipped: [...dated.skipped] };
  };
  const left = (events: JsonObject[], stored: JsonObject[]) => Object.values(found(events, stored)).flat().length;

  it('is the carrier\'s timed scan of its step, which takes the copy\'s row over', () => {
    expect(found([timed()], [copied()])).toEqual({ reused: [['ups:departed', 'unknown:departed']], absorbed: [], skipped: [] });
    // In the scan's own words (Ship24's), too.
    expect(found([timed()], [copied({ description: 'Departed Shipping Partner Facility', universal_provider: 'Ship24' })]).reused)
      .toEqual([['ups:departed', 'unknown:departed']]);
    // A scan stated in UTC falls on the copy's day on its carrier's home clock: a USPS evening is the next day in UTC.
    const evening = { occurred_at: '2026-11-07T03:00:00Z', raw_data: { time: '2026-11-07T03:00:00Z' } };
    expect(found([timed({ ...evening, provider_event_id: 'usps:departed' })], [copied()]).reused).toEqual([['usps:departed', 'unknown:departed']]);
    // A carrier the catalog gives no home clock has only the one the scan states.
    expect(left([timed(evening)], [copied()])).toBe(0);
  });

  it('names the scan\'s place, or that place without its postcode', () => {
    const coded = { location: 'Example Town, CA 00000' };
    expect(found([timed(coded)], [copied()]).reused).toEqual([['ups:departed', 'unknown:departed']]);
    expect(found([copy()], [kept(coded)]).skipped).toEqual(['unknown:departed']);
    // Another postcode, a copy that keeps a postcode the scan lacks, or a place that was a postcode alone are other places.
    expect(left([timed(coded)], [copied({ location: 'Example Town, CA 00001' })])).toBe(0);
    expect(left([timed()], [copied({ location: 'Example Town, CA 00000' })])).toBe(0);
    // A copy that names no place still goes once the carrier's day holds its step (below), but takes no row over.
    expect(found([timed({ location: '00000' })], [copied({ location: null, description: 'Departed Shipping Partner Facility' })]))
      .toEqual({ reused: [], absorbed: ['unknown:departed'], skipped: [] });
  });

  it('goes once the carrier holds the scan', () => {
    const gone = { reused: [], absorbed: ['unknown:departed'], skipped: [] };
    // The carrier's scan stored, in the batch or not.
    expect(found([timed()], [copied(), kept()])).toEqual(gone);
    expect(found([], [copied(), kept()])).toEqual(gone);
    // The scan holding another row, or the copy's row going with the check.
    expect(found([timed()], [copied()], { ...none, reused: new Map([['ups:departed', 'unknown:timed']]) })).toEqual(gone);
    expect(found([timed()], [copied()], { ...none, absorbed: new Set(['unknown:departed']) })).toEqual(gone);
    // One scan takes one copy's row over, and another provider's copy goes.
    expect(found([timed()], [copied(), copied({ provider_event_id: 'unknown:ship24', universal_provider: 'Ship24' })]))
      .toEqual({ reused: [['ups:departed', 'unknown:departed']], absorbed: ['unknown:ship24'], skipped: [] });
  });

  it('is left out of a provider\'s answer once the carrier holds the scan', () => {
    expect(found([copy()], [kept()])).toEqual({ reused: [], absorbed: [], skipped: ['unknown:departed'] });
    // Its row stored beside the carrier's goes too, but not the row the carrier's scan took over.
    expect(found([copy()], [kept(), copied()])).toEqual({ reused: [], absorbed: ['unknown:departed'], skipped: ['unknown:departed'] });
    expect(found([copy()], [kept({ provider_event_id: 'unknown:departed' })]))
      .toEqual({ reused: [], absorbed: [], skipped: ['unknown:departed'] });
    // A copy another rule matched to another row stays that row's.
    expect(found([copy()], [kept()], { ...none, skipped: new Map([['unknown:departed', 'unknown:other']]) }).skipped).toEqual([]);
  });

  it('stays beside another step, place or day', () => {
    expect(left([timed({ stage: 'out_for_delivery' })], [copied()])).toBe(0);
    expect(left([timed({ location: 'Other Town, CA' })], [copied()])).toBe(0);
    expect(left([timed({ description: 'Arrived at Shipping Partner Facility' })], [copied()])).toBe(0);
    expect(left([timed({ occurred_at: '2026-11-07T15:43:00Z', raw_data: { time: '2026-11-07T07:43:00-08:00' } })], [copied()])).toBe(0);
    expect(left([timed({ raw_data: { time: '2026-11-06T07:43:00-08:00', provider_code: 'DP' } })], [copied({ provider_code: 'XX' })])).toBe(0);
    expect(left([copy({ stage: 'out_for_delivery' })], [kept()])).toBe(0);
    // Peek's own rows and a provider's timed scan are no carrier's.
    expect(left([timed({ provider_event_id: 'app:departed' })], [copied()])).toBe(0);
    expect(left([timed({ provider_event_id: 'unknown:timed', raw_data: { universal_provider: 'Ship24', time: '2026-11-06T07:43:00-08:00' } })],
      [copied()])).toBe(0);
    // Nor does a copy with a clock take the carrier's row, or a carrier's own day row the rule of a provider's copy.
    expect(left([copy({ raw_data: { universal_provider: 'Ordertracker', time: '2026-11-06T07:43:00-08:00' } })], [kept()])).toBe(0);
    expect(left([timed()], [copied({ provider_event_id: 'usps:departed', universal_provider: undefined })])).toBe(0);
  });

  it('goes when it tells two of the carrier\'s scans, or another of the provider\'s copies tells the same', () => {
    const gone = { reused: [], absorbed: ['unknown:departed'], skipped: [] };
    const again = { provider_event_id: 'ups:again', occurred_at: '2026-11-06T19:10:00Z', raw_data: { time: '2026-11-06T11:10:00-08:00' } };
    expect(found([timed(), timed(again)], [copied()])).toEqual(gone);
    expect(found([copy()], [kept(), kept({ ...again, occurred_at: '2026-11-06T19:10:00+00:00', time: '2026-11-06T11:10:00-08:00' })]))
      .toEqual({ reused: [], absorbed: [], skipped: ['unknown:departed'] });
    expect(found([timed()], [copied(), copied({ provider_event_id: 'unknown:again' })]).absorbed)
      .toEqual(['unknown:departed', 'unknown:again']);
  });

  describe('of a pick-up the carrier scanned that day, stored while the parcel had no carrier', () => {
    // DPD scans the pick-up and the depot's sorting minutes apart; Ordertracker's copy names neither place nor time.
    const dpd = (id: string, at: string, time: string, stage: string) => ({
      ...row(`dpd-nl:${id}`, at, `DPD scan ${id}`, stage), location: 'Example Depot', time,
    });
    const day = [dpd('pickup', '2026-11-30T12:54:24+00:00', '2026-11-30T13:54:24+01:00', 'accepted'),
      dpd('sorted', '2026-11-30T13:01:24+00:00', '2026-11-30T14:01:24+01:00', 'in_transit')];
    const pickup = (values: JsonObject = {}) => ({ ...row('unknown:pickup', '2026-11-29T23:00:00+00:00', 'Picked up by the driver', 'accepted'),
      location: null, local_time: '2026-11-30', universal_provider: 'Ordertracker', ...values });

    it('goes when the carrier scanned its step or a later one on the way', () => {
      expect(found([], [pickup(), ...day]).absorbed).toEqual(['unknown:pickup']);
      expect(found([], [pickup({ location: 'Example Depot' }), day[1]!]).absorbed).toEqual(['unknown:pickup']);
      expect(found(day.map(({ time, ...scan }) => ({ ...scan, raw_data: { time } })), [pickup()]).absorbed).toEqual(['unknown:pickup']);
      // The sorting scan alone holds the pick-up before it; a registration's copy goes before either.
      expect(found([], [pickup(), day[1]!]).absorbed).toEqual(['unknown:pickup']);
      expect(found([], [pickup({ stage: 'registered' }), day[0]!]).absorbed).toEqual(['unknown:pickup']);
    });

    it('stays when it says more than the carrier\'s day, or of another carrier\'s leg', () => {
      // A later step than the carrier's, a step off the way, or customs beside a scan in transit.
      expect(left([], [pickup({ stage: 'in_transit' }), day[0]!])).toBe(0);
      expect(left([], [pickup({ stage: 'exception' }), ...day])).toBe(0);
      expect(left([], [pickup({ stage: 'customs' }), ...day])).toBe(0);
      // Another day, another place, a step no map read, or a carrier the copy names as another.
      expect(left([], [pickup({ local_time: '2026-11-29' }), ...day])).toBe(0);
      expect(left([], [pickup({ location: 'Other Depot' }), ...day])).toBe(0);
      // At the scan's place in other words, the copy may be another step there: an arrival beside the departure.
      expect(left([], [pickup({ location: 'Example Depot' }), day[0]!])).toBe(0);
      expect(left([], [pickup({ stage_source: 'none' }), ...day])).toBe(0);
      expect(left([], [pickup({ reporting_carrier: 'BRT' }), ...day])).toBe(0);
      expect(found([], [pickup({ reporting_carrier: 'DPD Netherlands' }), ...day]).absorbed).toEqual(['unknown:pickup']);
      // Before the carrier is known, no scan of the carrier's holds it.
      expect(left([pickup()], [])).toBe(0);
    });
  });
});

describe('an earlier carrier relaying the delivery carrier\'s scans', () => {
  const at = (id: string, occurredAt: string, description: string, location: string, stage = 'in_transit') => ({
    ...scan(id, occurredAt, description, stage), location,
  });
  const delivery = [
    at('gofo:hub', '2026-01-11T21:11:25Z', 'Arrived at GOFO Regional Hub', 'Springfield Gardens, NY'),
    at('gofo:station', '2026-01-14T09:31:13Z', 'Arrived at GOFO Delivery Station', 'Hollywood, FL'),
  ];

  it('finds its copy of a delivery scan in the same second and place, in any wording', () => {
    const relays = [
      at('nova-poshta:hub', '2026-01-11T21:11:25Z', 'Arrived at the depot', 'Springfield Gardens, NY'),
      at('nova-poshta:station', '2026-01-14T09:31:13.412Z', 'Arrived at the address depot', 'Hollywood, FL'),
      // A copy with no place, or a pending one, is still a copy.
      at('nova-poshta:bare', '2026-01-11T21:11:25Z', 'Arrived at the depot', '', 'pending'),
      // So is one in another stage, which relayCopies.ts pairs too (an origin may call the partner's return an exception).
      at('nova-poshta:customs', '2026-01-11T21:11:25Z', 'Customs clearance in progress', 'Springfield Gardens, NY', 'customs'),
    ];
    expect([...relayedScans(relays, delivery)]).toEqual(['nova-poshta:hub', 'nova-poshta:station', 'nova-poshta:bare', 'nova-poshta:customs']);
    // On a minute's first second, a scan in another stage relays one whose place shares a word with its own.
    const minute = [at('gofo:sort', '2026-01-12T08:20:00Z', 'Processed at GOFO Sort Center', 'Miami, FL', 'accepted')];
    expect([...relayedScans([at('nova-poshta:sort', '2026-01-12T08:20:00Z', 'Sorted', 'Miami Gardens, FL')], minute)])
      .toEqual(['nova-poshta:sort']);
    // So does one that names no place, as relayCopies.ts pairs them (AliExpress's hand-over beside Spring GDS's
    // acceptance).
    expect([...relayedScans([at('nova-poshta:minute', '2026-01-12T08:20:00Z', 'Sorted', '')], minute)])
      .toEqual(['nova-poshta:minute']);
    // One of the two keeps minutes only, the other seconds: in that minute, in any stage, from places whose names do
    // not conflict, as relayCopies.ts pairs them. A postcode or an office number names no other place.
    const minutes = [
      at('nova-poshta:to-the-minute', '2026-01-14T09:31:00Z', 'Customs clearance in progress', 'Hollywood, FL', 'customs'),
      at('nova-poshta:to-the-second', '2026-01-12T08:20:41Z', 'Sorted', '00011'),
    ];
    expect([...relayedScans(minutes, [...delivery, ...minute.map((row) => ({ ...row, location: '00022' }))])])
      .toEqual(['nova-poshta:to-the-minute', 'nova-poshta:to-the-second']);
  });

  it('leaves its own scans: another second, another place, or an observation', () => {
    const own = [
      at('nova-poshta:handover', '2026-01-11T21:01:29Z', 'Transferred to delivery partner GoFo Express', 'Jamaica, NY'),
      at('nova-poshta:hub', '2026-01-11T21:11:26Z', 'Arrived at the depot', 'Springfield Gardens, NY'),
      at('nova-poshta:lviv', '2026-01-11T21:11:25Z', 'Left the sorting center', 'Lviv'),
      at('nova-poshta:lviv-customs', '2026-01-11T21:11:25Z', 'Customs clearance in progress', 'Lviv', 'customs'),
      { ...at('nova-poshta:seen', '2026-01-11T21:11:25Z', 'In transit', 'Springfield Gardens, NY'), observed_without_provider_timestamp: true },
      // Nor is a minute's first second and a scan with seconds one when their places' names conflict, or in the
      // next minute.
      at('nova-poshta:lviv-minute', '2026-01-14T09:31:00Z', 'Left the sorting center', 'Lviv'),
      at('nova-poshta:next-minute', '2026-01-14T09:32:00Z', 'Arrived at the address depot', 'Hollywood, FL'),
      at('nova-poshta:minute-before', '2026-01-12T08:19:59Z', 'Sorted', 'Miami, FL'),
    ];
    const minute = [...delivery, at('gofo:sort', '2026-01-12T08:20:00Z', 'Processed at GOFO Sort Center', 'Miami, FL', 'accepted')];
    expect(relayedScans(own, minute).size).toBe(0);
    expect(relayedScans(delivery, []).size).toBe(0);
  });
});

describe('newest-event times set by copies read in the wrong zone', () => {
  const at = (iso: string) => Date.parse(iso);
  const none = { reused: new Map<string, string>(), skipped: new Map<string, string>() };
  const twin = row('gofo:out', '2026-01-04T12:59:03+00:00', 'Out for Delivery');
  const copy = scan('unknown:out', '2026-01-04T15:59:03Z', 'Out for Delivery');
  const skipped = { reused: new Map<string, string>(), skipped: new Map([['unknown:out', 'gofo:out']]) };

  it('reads a skipped copy at its stored twin instant', () => {
    const late = at('2026-01-04T15:59:03Z');
    expect(withoutCopyDrift(late, [copy], [twin], skipped)).toBe(at('2026-01-04T12:59:03Z'));
    // A newer scan of the batch, or a time the batch rows do not carry, still counts.
    expect(withoutCopyDrift(late, [copy, scan('unknown:new', '2026-01-04T14:00:00Z', 'Arrived')], [twin], skipped))
      .toBe(at('2026-01-04T14:00:00Z'));
    expect(withoutCopyDrift(late, [copy], [twin], skipped, { also: [at('2026-01-04T14:30:00Z')] })).toBe(at('2026-01-04T14:30:00Z'));
    // The router caps a future-dated copy at the time of the check: the copy still explains it.
    expect(withoutCopyDrift(at('2026-01-04T15:00:00Z'), [copy], [twin], skipped)).toBe(at('2026-01-04T12:59:03Z'));
  });

  it('keeps a time the copies do not explain', () => {
    expect(withoutCopyDrift(at('2026-01-04T16:30:00Z'), [copy], [twin], skipped)).toBe(at('2026-01-04T16:30:00Z'));
    expect(withoutCopyDrift(at('2026-01-04T12:00:00Z'), [copy], [twin], skipped)).toBe(at('2026-01-04T12:00:00Z'));
    expect(withoutCopyDrift(at('2026-01-04T15:59:03Z'), [copy], [twin], none)).toBe(at('2026-01-04T15:59:03Z'));
    expect(withoutCopyDrift(Number.NaN, [copy], [twin], skipped)).toBeNaN();
  });

  it('reads a copy the carrier took over at the carrier scan instant', () => {
    const stored = [row('gofo:label', '2026-01-02T12:30:00+00:00', 'Shipping Label Created'), row('unknown:out', '2026-01-04T15:59:03+00:00', 'Out for Delivery')];
    const takeover = { reused: new Map([['gofo:out', 'unknown:out']]), skipped: new Map<string, string>() };
    const events = [scan('gofo:out', '2026-01-04T12:59:03Z', 'Out for Delivery'), scan('gofo:label', '2026-01-02T12:30:00Z', 'Shipping Label Created')];
    expect(withoutCopyDrift(at('2026-01-04T15:59:03Z'), events, stored, takeover, { withStored: true })).toBe(at('2026-01-04T12:59:03Z'));
    // A stored scan newer than the corrected one keeps the watermark there.
    const newer = [...stored, row('unknown:sorted', '2026-01-04T14:10:00+00:00', 'Sorted')];
    expect(withoutCopyDrift(at('2026-01-04T15:59:03Z'), events, newer, takeover, { withStored: true })).toBe(at('2026-01-04T14:10:00Z'));
    // A stage change stamped when the sync saw it is not a scan time.
    const observed = { ...scan('gofo:observed', '2026-01-05T11:00:00.123Z', 'Out for Delivery'), raw_data: { observed_without_provider_timestamp: true } };
    expect(withoutCopyDrift(at('2026-01-04T15:59:03Z'), [...events, observed], stored, takeover, { withStored: true })).toBe(at('2026-01-04T12:59:03Z'));
    // Nor is the time a stored row was first seen, its provider giving it no instant (UPU's wall clocks).
    const seen = [...stored, { ...row('unknown:upu', '2026-01-05T11:00:00.123+00:00', 'Departure from outward office of exchange'),
      raw_data: { observed_without_provider_timestamp: true } }];
    expect(withoutCopyDrift(at('2026-01-04T15:59:03Z'), events, seen, takeover, { withStored: true })).toBe(at('2026-01-04T12:59:03Z'));
    // Nor is the time the parcel was added, after its newest scan.
    const added = [...stored, row('app:pending', '2026-01-04T14:40:00.123+00:00', 'Tracking added')];
    expect(withoutCopyDrift(at('2026-01-04T15:59:03Z'), events, added, takeover, { withStored: true })).toBe(at('2026-01-04T12:59:03Z'));
  });

  it('brings back a time copies are known to have set, once their rows moved', () => {
    // The provider's copy already sits at the carrier's instant: the carrier's scan meets it, and no copy claims the excess.
    const stored = [row('gofo:label', '2026-01-02T12:30:00+00:00', 'Shipping Label Created'), row('gofo:out', '2026-01-04T12:59:03+00:00', 'Out for Delivery')];
    const events = [scan('gofo:out', '2026-01-04T12:59:03Z', 'Out for Delivery')];
    const late = at('2026-01-04T15:59:03Z');
    expect(withoutCopyDrift(late, events, stored, none, { withStored: true })).toBe(late);
    expect(withoutCopyDrift(late, events, stored, none, { withStored: true, explained: [late] })).toBe(at('2026-01-04T12:59:03Z'));
    // A newer stored scan still holds it, and a time past what is explained stands.
    const newer = [...stored, row('unknown:sorted', '2026-01-04T14:10:00+00:00', 'Sorted')];
    expect(withoutCopyDrift(late, events, newer, none, { withStored: true, explained: [late] })).toBe(at('2026-01-04T14:10:00Z'));
    expect(withoutCopyDrift(late, events, stored, none, { withStored: true, explained: [at('2026-01-04T15:00:00Z')] })).toBe(late);
  });
});

describe('a provider\'s copies a carrier\'s answer cannot tell from its own scans', () => {
  const at = (iso: string) => Date.parse(iso);
  const checked = at('2026-01-05T12:00:00Z');
  // Swiss Post's scan at a London office of exchange, and Ordertracker's copy of it, its wall clock read as UTC in winter time.
  const office = { ...row('swiss-post:export', '2026-01-04T10:05:00+00:00', 'Departure from the office of exchange', 'in_transit'),
    location: 'LON E ET BEA' };
  const copy = { ...row('unknown:export', '2026-01-04T11:05:00+00:00', 'Dispatched from the country of origin', 'in_transit'),
    location: 'LONDON BPI', universal_provider: 'Ordertracker', created_at: '2026-01-04T12:00:00+00:00' };
  const misdated = (scans: JsonObject[], stored: JsonObject[], checkedAt = checked) => Object.fromEntries(misdatedCopies(scans, stored, checkedAt));

  it('counts a copy whole hours late, in any wording, at the carrier\'s scan', () => {
    expect(misdated([], [office, copy])).toEqual({ 'unknown:export': at('2026-01-04T10:05:00Z') });
    expect(misdated([scan('unknown:export', copy.occurred_at, copy.description, 'in_transit')], [office])).toEqual({ 'unknown:export': at('2026-01-04T10:05:00Z') });
    // A copy later in the carrier's minute (17TRACK's seconds), or a copy with no place.
    const minute = row('usps:arrived', '2026-01-04T09:12:00+00:00', 'Arrived at USPS Regional Facility', 'in_transit');
    expect(misdated([scan('unknown:arrived', '2026-01-04T09:12:41Z', 'Arrived at USPS Facility')], [minute]))
      .toEqual({ 'unknown:arrived': at('2026-01-04T09:12:00Z') });
    expect(misdated([], [office, { ...copy, location: null }])).toEqual({ 'unknown:export': at('2026-01-04T10:05:00Z') });
  });

  it('leaves a copy from another place, stage or gap, one earlier than the scan, a carrier\'s row and an unnamed one', () => {
    for (const other of [
      { ...copy, location: 'LYON' },
      { ...copy, stage: 'delivered' },
      { ...copy, occurred_at: '2026-01-04T11:20:00+00:00' },
      { ...copy, occurred_at: '2026-01-04T09:05:00+00:00' },
      { ...copy, universal_provider: undefined },
      { ...copy, provider_event_id: 'royal-mail:export' },
    ]) expect(misdated([], [office, other]), JSON.stringify(other)).toEqual({});
    expect(misdated([], [copy])).toEqual({});
  });

  it('reads no zone into a copy a carrier\'s scan in its own minute dates', () => {
    // UPS's notice and Ordertracker's unclassified copy of it, to the minute, 12 h after UPS's arrival at the same place.
    const arrived = { ...row('ups:arrived', '2026-01-04T05:01:00+00:00', 'Arrived at Facility', 'in_transit'), location: 'Hubtown' };
    const notice = { ...row('ups:notice', '2026-01-04T17:01:45+00:00', 'The receiver name is incorrect', 'in_transit'), location: 'Hubtown' };
    const relayed = { ...scan('unknown:notice', '2026-01-04T17:01:00Z', 'The receiver name is incorrect'), location: 'Hubtown' };
    expect(misdated([relayed], [arrived, notice])).toEqual({});
    expect(misdated([relayed], [arrived])).toEqual({ 'unknown:notice': at('2026-01-04T05:01:00Z') });
  });

  it('reads no zone into a copy whose provider copied the carrier\'s scan in its own minute', () => {
    // FedEx's arrival at a hub, the provider's copy of it to the minute, and its copy of the release there an hour on.
    const arrived = { ...row('fedex:arrived', '2026-01-04T21:14:00+00:00', 'Arrived at FedEx hub', 'in_transit'), location: 'HUBTOWN, XX' };
    const copied = { ...scan('unknown:arrived', '2026-01-04T21:14:00Z', 'Arrived at hub', 'in_transit'), location: 'Hubtown' };
    const released = { ...scan('unknown:released', '2026-01-04T22:14:00Z', 'Departed hub', 'in_transit'), location: 'Hubtown' };
    expect(misdated([copied, released], [arrived])).toEqual({});
    expect(misdated([released], [arrived])).toEqual({ 'unknown:released': at('2026-01-04T21:14:00Z') });
    // Another provider's copy, or one of another place, tells nothing of this provider's clock.
    const elsewhere = { ...copied, location: 'Lyon' };
    const other = { ...copied, raw_data: { universal_provider: 'Ship24' } };
    for (const copy of [elsewhere, other]) {
      expect(misdated([copy, released], [arrived]), JSON.stringify(copy)).toEqual({ 'unknown:released': at('2026-01-04T21:14:00Z') });
    }
  });

  it('reads no zone into a copy of a scan the carrier dated by its day alone, nor into such a copy', () => {
    // USPS's day alone starts at midnight in New York; a provider copies the scan an hour into that day.
    const printed = { ...row('usps:printed', '2026-01-04T05:00:00+00:00', 'Shipping Label Printed at Post Office', 'registered'),
      raw_data: { local_time: '2026-01-04' } };
    const copied = scan('unknown:printed', '2026-01-04T06:00:00Z', printed.description, 'registered');
    expect(misdated([copied], [printed])).toEqual({});
    const label = row('usps:label', '2026-01-04T02:00:00+00:00', 'Shipping Label Created', 'registered');
    expect(misdated([{ ...copied, raw_data: { ...copied.raw_data, local_time: '2026-01-04' } }], [label])).toEqual({});
    expect(misdated([copied], [label])).toEqual({ 'unknown:printed': at('2026-01-04T02:00:00Z') });
  });

  it('counts a copy dated past the check that first returned it at no instant', () => {
    const ahead = { ...copy, occurred_at: '2026-01-04T12:30:00+00:00' };
    expect(misdated([], [ahead])).toEqual({ 'unknown:export': Number.NaN });
    // A new copy is first returned by this check; a few minutes of clock drift pass.
    expect(misdated([scan('unknown:ahead', '2026-01-05T12:30:00Z', 'Arrived')], [])).toEqual({ 'unknown:ahead': Number.NaN });
    expect(misdated([scan('unknown:ahead', '2026-01-05T12:04:00Z', 'Arrived')], [])).toEqual({});
    expect(misdated([], [{ ...ahead, created_at: undefined }])).toEqual({});
  });

  it('lets the carrier\'s own scan stand for a watermark the copy set', () => {
    const stored = [office, copy];
    const counts = misdatedCopies([], stored, checked);
    const none = { reused: new Map<string, string>(), skipped: new Map<string, string>() };
    expect(withoutCopyDrift(at('2026-01-04T11:05:00Z'), [], stored, none, { withStored: true, misdated: counts })).toBe(at('2026-01-04T10:05:00Z'));
    expect(withoutCopyDrift(at('2026-01-04T11:05:00Z'), [], stored, none, { withStored: true })).toBe(at('2026-01-04T11:05:00Z'));
    // A copy dated past the check (capped there by the router) leaves the newest scan before it.
    const ahead = [office, { ...copy, occurred_at: '2026-01-04T14:00:00+00:00' }];
    expect(withoutCopyDrift(at('2026-01-04T12:00:00Z'), [], ahead, none, { withStored: true, misdated: misdatedCopies([], ahead, checked) }))
      .toBe(at('2026-01-04T10:05:00Z'));
  });
});

describe('a status snapshot its carrier restates later', () => {
  // A carrier dates its status by its own time beside its scans, and restates the same status later with no scan
  // between (synthetic wording and times).
  const at = (time: string, id: string, description = 'Manifested', extra: JsonObject = {}) => ({
    provider_event_id: id, occurred_at: new Date(time).toISOString(), stage: 'registered', description, location: null,
    raw_data: { time, summary_snapshot: true }, ...extra,
  });
  const first = at('2026-11-19T22:40:56+05:30', 'delhivery:first');
  const again = at('2026-11-20T09:54:32+05:30', 'delhivery:again');

  it('takes over the earlier snapshot\'s row, however much later', () => {
    expect(pairs(supersededSnapshots([again], [first], 'delhivery'))).toEqual([['delhivery:again', 'delhivery:first']]);
    // As the sync loads stored rows: the flag beside the row, not in its raw data.
    const loaded = { ...first, raw_data: undefined, summary_snapshot: true };
    expect(pairs(supersededSnapshots([again], [loaded], 'delhivery'))).toEqual([['delhivery:again', 'delhivery:first']]);
  });

  it('keeps the earlier row past a scan of the carrier between, or in other words, stage or leg', () => {
    const scan = at('2026-11-20T02:00:00+05:30', 'delhivery:scan', 'Shipment picked up', { stage: 'accepted', raw_data: { time: '2026-11-20T02:00:00+05:30' } });
    expect(supersededSnapshots([again], [first, scan], 'delhivery').size).toBe(0);
    expect(supersededSnapshots([again, scan], [first], 'delhivery').size).toBe(0);
    expect(supersededSnapshots([{ ...again, description: 'In transit', stage: 'in_transit' }], [first], 'delhivery').size).toBe(0);
    expect(supersededSnapshots([{ ...again, stage: 'accepted' }], [first], 'delhivery').size).toBe(0);
    expect(supersededSnapshots([{ ...again, raw_data: { ...again.raw_data, provider_leg: 'return' } }], [first], 'delhivery').size).toBe(0);
  });

  it('keeps an earlier row that is no snapshot, one the answer still lists, and another source\'s', () => {
    expect(supersededSnapshots([again], [{ ...first, raw_data: { time: first.raw_data.time } }], 'delhivery').size).toBe(0);
    expect(supersededSnapshots([first, again], [first], 'delhivery').size).toBe(0);
    expect(supersededSnapshots([again], [first], 'dhl').size).toBe(0);
    // Nor does an earlier snapshot take over a later row.
    expect(supersededSnapshots([first], [again], 'delhivery').size).toBe(0);
  });
});

describe('matching a long history', () => {
  const history = (source: string, provider?: string) => Array.from({ length: 40 }, (_, index) => {
    const at = new Date(Date.parse('2026-12-01T06:13:00Z') + index * 3.1 * 3_600_000 + (provider ? 37 * 60_000 : 0)).toISOString();
    return { provider_event_id: `${source}:${index}`, occurred_at: at, time: at, stage: 'in_transit', description: `Scan ${index}`,
      location: ['Lyon, FR', 'Leipzig, DE', 'Madrid, ES'][index % 3], ...provider ? { universal_provider: provider } : {} };
  });

  it('reads each scan\'s time a time or two, not for every row it is compared with', () => {
    const read = vi.spyOn(DateTime, 'fromISO');
    try {
      sharedScans(history('ups'), history('unknown', '17TRACK'));
      expect(read.mock.calls.length).toBeLessThanOrEqual(160);
    } finally {
      read.mockRestore();
    }
  });
});
