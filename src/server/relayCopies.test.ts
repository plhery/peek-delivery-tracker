import { describe, expect, it } from 'vitest';
import { lateScans, relayCopies, relayRepeats } from './relayCopies';

/** A stored scan: its id, the carrier that stored it, its stage, when it happened and when a check stored it. */
const scan = (id: string, source: string, stage: string, occurred_at: string, created_at = '2026-09-10T08:00:00Z') => ({
  id, stage, occurred_at, created_at, provider_event_id: `${source}:${id}`,
});

/** A parcel DHL handed over to Swiss Post. */
const handedOver = (tracking_events: object[]) => ({
  carrier: 'dhl', carrier_data: { original_carrier: 'dhl', active_tracking_carrier: 'swiss-post' }, tracking_events,
});

describe('relayCopies', () => {
  it('pairs each scan the earlier carrier tells again with the new carrier\'s, at the same stage within a minute', () => {
    expect(relayCopies(handedOver([
      // DHL drops the seconds of Swiss Post's scans.
      scan('arrived', 'swiss-post', 'in_transit', '2026-09-09T14:23:38Z'),
      scan('arrived-copy', 'dhl', 'in_transit', '2026-09-09T14:23:00Z'),
      scan('customs', 'swiss-post', 'customs', '2026-09-09T14:25:38Z'),
      scan('customs-copy', 'dhl', 'customs', '2026-09-09T14:25:00Z'),
      // Chronopost tells DPD's scans after them, and a whole minute counts.
      scan('round', 'swiss-post', 'out_for_delivery', '2026-09-10T06:15:00Z'),
      scan('round-copy', 'dhl', 'out_for_delivery', '2026-09-10T06:16:00Z'),
      scan('app', 'app', 'pending', '2026-09-09T14:23:30Z'),
    ]))).toEqual(new Map([['arrived-copy', 'arrived'], ['customs-copy', 'customs'], ['round-copy', 'round']]));
  });

  it('leaves a scan of another stage, or more than a minute away, on its own', () => {
    expect(relayCopies(handedOver([
      scan('customs', 'swiss-post', 'customs', '2026-09-09T13:15:11Z'),
      scan('exchange', 'dhl', 'in_transit', '2026-09-09T13:15:04Z'),
      scan('sorted', 'swiss-post', 'in_transit', '2026-09-09T15:53:34Z'),
      scan('later', 'dhl', 'in_transit', '2026-09-09T15:54:35Z'),
      // Nor are two scans of the new carrier, or of the earlier one, a pair.
      scan('sorted-again', 'swiss-post', 'in_transit', '2026-09-09T15:53:25Z'),
      scan('later-again', 'dhl', 'in_transit', '2026-09-09T15:54:36Z'),
    ]))).toEqual(new Map());
  });

  it('pairs the same words first where only one of the two carriers keeps seconds', () => {
    const told = (id: string, source: string, occurred_at: string, description: string) =>
      ({ ...scan(id, source, 'in_transit', occurred_at), description });
    // Three scans of one minute: how far a copy lies from the full minute says nothing of which one it tells.
    expect(relayCopies(handedOver([
      told('arrived', 'swiss-post', '2026-09-11T03:20:00Z', 'Arrived at the drop point'),
      told('departed', 'swiss-post', '2026-09-11T03:20:00Z', 'Departed from the sorting centre'),
      told('received', 'swiss-post', '2026-09-11T03:20:00Z', 'Parcel received by Swiss Post'),
      told('arrived-copy', 'dhl', '2026-09-11T03:20:47Z', 'Arrived in the area'),
      told('departed-copy', 'dhl', '2026-09-11T03:20:29Z', 'departed from the sorting centre'),
      told('received-copy', 'dhl', '2026-09-11T03:20:13Z', 'PARCEL RECEIVED BY SWISS POST'),
    ]))).toEqual(new Map([['received-copy', 'received'], ['departed-copy', 'departed'], ['arrived-copy', 'arrived']]));
  });

  it('pairs a copy in the scan\'s own words within a minute, in another stage, when the places do not conflict', () => {
    const told = (id: string, source: string, stage: string, occurred_at: string, description: string, location?: string) =>
      ({ ...scan(id, source, stage, occurred_at), description, location });
    const parcel = (tracking_events: object[]) => ({
      carrier: 'four-px', carrier_data: { original_carrier: 'four-px', active_tracking_carrier: 'post-haste' }, tracking_events,
    });
    // 4PX tells Post Haste's pickup on the next minute, in transit after its own pickup.
    expect(relayCopies(parcel([
      told('picked', 'post-haste', 'accepted', '2026-12-01T22:42:38Z', 'Picked Up'),
      told('picked-copy', 'four-px', 'in_transit', '2026-12-01T22:43:00Z', 'Picked up', 'Airport (MKC)'),
    ]))).toEqual(new Map([['picked-copy', 'picked']]));
    // In other words, more than a minute away, or from a place that conflicts, the rows stay two.
    for (const [at, words, place] of [['2026-12-01T22:43:00Z', 'Picked up by courier', 'Airport (MKC)'],
      ['2026-12-01T22:44:00Z', 'Picked up', 'Airport (MKC)'], ['2026-12-01T22:43:00Z', 'Picked up', 'Wellington, NZ']]) {
      expect(relayCopies(parcel([
        told('picked', 'post-haste', 'accepted', '2026-12-01T22:42:38Z', 'Picked Up', 'Auckland, NZ'),
        told('picked-copy', 'four-px', 'in_transit', at!, words!, place),
      ]))).toEqual(new Map());
    }
  });

  it('pairs a hand-over both carriers tell at the same second, each in its own stage', () => {
    const placed = (id: string, source: string, stage: string, at: string, location?: string) => ({ ...scan(id, source, stage, at), location });
    const parcel = (tracking_events: object[]) => ({
      carrier: 'four-px', carrier_data: { original_carrier: 'four-px', active_tracking_carrier: 'dpd' }, tracking_events,
    });
    expect(relayCopies(parcel([
      // 4PX's "Parcel handed to dpd" and DPD's acceptance; a post office's posting beside a row placed in its country.
      placed('handed', 'four-px', 'in_transit', '2026-10-20T11:08:41Z'),
      placed('accepted', 'dpd', 'accepted', '2026-10-20T11:08:41Z'),
      placed('received', 'four-px', 'in_transit', '2026-10-21T09:20:28Z', 'PL'),
      placed('posted', 'dpd', 'accepted', '2026-10-21T09:20:28Z', 'Post office Lublin'),
      // On a minute's first second, the places share a word.
      placed('office', 'four-px', 'in_transit', '2026-10-22T09:56:00Z', 'Covington, KY, US'),
      placed('office-scan', 'dpd', 'ready_for_pickup', '2026-10-22T09:56:00Z', 'COVINGTON, KY 41011'),
    ]))).toEqual(new Map([['handed', 'accepted'], ['received', 'posted'], ['office', 'office-scan']]));
    // Seconds apart, at places that share no word, or on a minute's first second beside a universal provider's row
    // with no word in common (a carrier keeping minutes gives every scan that second), the two are scans of their own:
    // an arrival measured a minute before the next post registers the data, an order created three seconds after a
    // sort elsewhere.
    expect(relayCopies(parcel([
      placed('measured', 'four-px', 'in_transit', '2026-10-19T12:20:14Z', 'Nancheng'),
      placed('registered', 'dpd', 'registered', '2026-10-19T12:19:15Z'),
      placed('sorted', 'four-px', 'in_transit', '2026-10-16T14:58:49Z'),
      placed('created', 'dpd', 'registered', '2026-10-16T14:58:52Z'),
      placed('depot', 'four-px', 'in_transit', '2026-10-17T02:59:28Z', 'Krostitz'),
      placed('elsewhere', 'dpd', 'exception', '2026-10-17T02:59:28Z', 'Leipzig'),
      placed('minute', 'four-px', 'in_transit', '2026-10-18T08:20:00Z'),
      placed('minute-scan', 'unknown', 'accepted', '2026-10-18T08:20:00Z', 'Lublin'),
    ]))).toEqual(new Map());
  });

  it('pairs two carriers\' rows on a minute\'s first second at a US town that bears a country\'s name', () => {
    // Yanwen tells USPS's acceptance in Queens in transit, without the postcode.
    const parcel = (copyPlace: string) => ({
      carrier: 'yanwen', carrier_data: { original_carrier: 'yanwen', active_tracking_carrier: 'usps' }, tracking_events: [
        { ...scan('accepted', 'usps', 'accepted', '2026-09-09T14:16:00Z'), description: 'Accepted at USPS Facility', location: 'JAMAICA, NY 11434' },
        { ...scan('accepted-copy', 'yanwen', 'in_transit', '2026-09-09T14:16:00Z'), description: 'Accepted at USPS Origin Facility', location: copyPlace },
      ],
    });
    for (const place of ['JAMAICA,NY', 'JAMAICA, NY']) expect(relayCopies(parcel(place))).toEqual(new Map([['accepted-copy', 'accepted']]));
    expect(relayCopies(parcel('LEBANON,IN'))).toEqual(new Map());
  });

  it('pairs two rows on a minute\'s first second that tell the same words, when only one names the place', () => {
    const told = (id: string, source: string, stage: string, description: string, location?: string) =>
      ({ ...scan(id, source, stage, '2026-11-12T09:00:00Z'), description, location });
    const parcel = (tracking_events: object[]) => ({
      carrier: 'la-poste', carrier_data: { original_carrier: 'la-poste', active_tracking_carrier: 'chronopost' }, tracking_events,
    });
    // Both carriers tell the posting in one sentence, each in its own stage.
    expect(relayCopies(parcel([
      told('posted', 'la-poste', 'accepted', 'Parcel handed over.'),
      told('announced', 'chronopost', 'registered', 'parcel handed  over', 'Example Town'),
    ]))).toEqual(new Map([['posted', 'announced']]));
    // In other words, a universal provider's row stays its own.
    expect(relayCopies(parcel([
      told('posted', 'la-poste', 'accepted', 'Parcel handed over'),
      told('announced', 'unknown', 'registered', 'Shipment announced', 'Example Town'),
    ]))).toEqual(new Map());
  });

  it('pairs two carriers\' rows on a minute\'s first second in any stage when one names no place', () => {
    const placed = (id: string, source: string, stage: string, location?: string) =>
      ({ ...scan(id, source, stage, '2026-11-16T17:05:00Z'), location });
    const parcel = (tracking_events: object[]) => ({
      carrier: 'aliexpress', carrier_data: { original_carrier: 'aliexpress', active_tracking_carrier: 'spring-gds' }, tracking_events,
    });
    // AliExpress tells its hand-over with no place, in transit, at the minute of Spring GDS's acceptance; the other
    // way round, a notice of the new carrier's with no place beside the earlier carrier's scan.
    expect(relayCopies(parcel([
      placed('handed', 'aliexpress', 'in_transit'),
      placed('accepted', 'spring-gds', 'accepted', 'Example Town'),
    ]))).toEqual(new Map([['handed', 'accepted']]));
    expect(relayCopies(parcel([
      placed('sorted', 'aliexpress', 'in_transit', 'Example Town'),
      placed('notice', 'spring-gds', 'registered'),
    ]))).toEqual(new Map([['sorted', 'notice']]));
    // A universal provider's row stays its own, and so do places whose names conflict.
    expect(relayCopies(parcel([
      placed('handed', 'aliexpress', 'in_transit'),
      placed('provider', 'unknown', 'accepted', 'Example Town'),
    ]))).toEqual(new Map());
    expect(relayCopies(parcel([
      placed('here', 'aliexpress', 'in_transit', 'Example Town'),
      placed('there', 'spring-gds', 'accepted', 'Other City'),
    ]))).toEqual(new Map());
  });

  it('pairs two carriers\' rows on a minute\'s first second in any stage when both name the same country alone', () => {
    const placed = (id: string, source: string, stage: string, location: string) =>
      ({ ...scan(id, source, stage, '2026-11-16T17:05:00Z'), location });
    const parcel = (tracking_events: object[]) => ({
      carrier: 'dhl', carrier_data: { original_carrier: 'dhl', active_tracking_carrier: 'la-poste' }, tracking_events,
    });
    // La Poste tells DHL's scan at the origin centre as the posting, with the country's code for its name.
    expect(relayCopies(parcel([
      placed('origin', 'dhl', 'in_transit', 'Germany'),
      placed('posted', 'la-poste', 'accepted', 'DE'),
    ]))).toEqual(new Map([['origin', 'posted']]));
    // Another country, a town beside the country, and a universal provider's row are scans of their own.
    for (const [source, location] of [['la-poste', 'FR'], ['la-poste', 'Example Town, DE'], ['unknown', 'DE']] as const) {
      expect(relayCopies(parcel([
        placed('origin', 'dhl', 'in_transit', 'Germany'),
        placed('other', source, 'accepted', location),
      ]))).toEqual(new Map());
    }
  });

  it('pairs a third carrier\'s row with the new carrier\'s at the same second and stage, beside the earlier carrier\'s copy', () => {
    const placed = (id: string, source: string, stage: string, at: string, location?: string) => ({ ...scan(id, source, stage, at), location });
    // EMS carries on a Parcelforce parcel, and Australia Post tells EMS's scans too.
    const parcel = (tracking_events: object[]) => ({
      carrier: 'parcelforce', carrier_data: { original_carrier: 'parcelforce', active_tracking_carrier: 'ems' }, tracking_events,
    });
    expect(relayCopies(parcel([
      placed('accepted', 'ems', 'accepted', '2026-11-13T13:13:00Z', 'Example Town'),
      placed('accepted-post', 'australia-post', 'accepted', '2026-11-13T13:13:00Z', 'EXAMPLE TOWN'),
      placed('accepted-copy', 'parcelforce', 'accepted', '2026-11-13T13:13:33Z', 'Example Town'),
      // Another second, another stage or a place that conflicts stays its own.
      placed('departed', 'ems', 'in_transit', '2026-11-17T02:09:00Z', 'Example Town'),
      placed('departed-later', 'australia-post', 'in_transit', '2026-11-17T02:09:01Z', 'Example Town'),
      placed('departed-other', 'australia-post', 'exception', '2026-11-17T02:09:00Z', 'Example Town'),
      placed('departed-elsewhere', 'australia-post', 'in_transit', '2026-11-17T02:09:00Z', 'Other City'),
    ]))).toEqual(new Map([['accepted-copy', 'accepted'], ['accepted-post', 'accepted']]));
    // The earlier carrier's copy pairs with the new carrier's scan before the third carrier's row of it at that second,
    // whatever the order of their ids and when that row names only the country.
    expect(relayCopies(parcel([
      placed('z-accepted', 'ems', 'accepted', '2026-11-13T13:13:00Z', 'Example Town'),
      placed('a-accepted-post', 'australia-post', 'accepted', '2026-11-13T13:13:00Z', 'United Kingdom'),
      placed('accepted-copy', 'parcelforce', 'accepted', '2026-11-13T13:13:33Z', 'Example Town'),
    ]))).toEqual(new Map([['accepted-copy', 'z-accepted'], ['a-accepted-post', 'z-accepted']]));
  });

  it('puts a scan two sources stored the same under one row first, and pairs that row', () => {
    const told = (id: string, source: string, stage: string, at: string, location = 'Example Town') => ({
      ...scan(id, source, stage, at), description: `Fixture ${stage}`, location,
    });
    // The earlier carrier's acceptance, stored again from a universal provider, and the new carrier's own record of it.
    expect(relayCopies(handedOver([
      told('accepted', 'swiss-post', 'accepted', '2026-09-08T10:00:41Z'),
      told('accepted-copy', 'dhl', 'accepted', '2026-09-08T10:00:00Z'),
      told('accepted-provider', 'unknown', 'accepted', '2026-09-08T10:00:00Z'),
    ]))).toEqual(new Map([['accepted-copy', 'accepted'], ['accepted-provider', 'accepted-copy']]));
    // Another place or other words are another row; so are two carriers' rows, and two universal providers' rows.
    for (const other of [
      told('sorted-elsewhere', 'unknown', 'in_transit', '2026-09-09T10:00:00Z', 'Other City'),
      { ...told('sorted-reworded', 'unknown', 'in_transit', '2026-09-09T10:00:00Z'), description: 'Fixture sorting' },
      told('sorted', 'swiss-post', 'in_transit', '2026-09-09T10:00:00Z'),
    ]) {
      expect(relayCopies(handedOver([told('sorted-copy', 'dhl', 'in_transit', '2026-09-09T10:00:00Z'), other])))
        .toEqual(new Map([['sorted-copy', other.id]]));
    }
    expect(relayCopies(handedOver([
      told('round', 'unknown', 'out_for_delivery', '2026-09-10T07:00:00Z'),
      told('round-again', 'unknown', 'out_for_delivery', '2026-09-10T07:00:00Z'),
    ]))).toEqual(new Map());
  });

  it('pairs a row of a carrier keeping minutes with the other carrier\'s row of that minute, in any stage', () => {
    const placed = (id: string, source: string, stage: string, at: string, location?: string) => ({ ...scan(id, source, stage, at), location });
    const parcel = (tracking_events: object[]) => ({
      carrier: 'poczta-polska', carrier_data: { original_carrier: 'poczta-polska', active_tracking_carrier: 'dhl' }, tracking_events,
    });
    expect(relayCopies(parcel([
      // A post office's posting, and the new carrier's first row stamped to the minute in that country, or at a code.
      placed('posted', 'poczta-polska', 'accepted', '2026-10-23T08:20:59Z', 'Post office Lodz'),
      placed('origin', 'dhl', 'in_transit', '2026-10-23T08:20:00Z', 'Poland'),
      placed('posted-again', 'poczta-polska', 'accepted', '2026-10-23T09:50:34Z', 'Post office Lodz'),
      placed('announced', 'dhl', 'registered', '2026-10-23T09:50:00Z', 'PL12345, PL'),
      // The earlier carrier keeping minutes: its failed delivery beside the new carrier's, filed in transit.
      placed('missed', 'poczta-polska', 'failed_attempt', '2026-10-25T11:28:00Z'),
      placed('not-possible', 'dhl', 'in_transit', '2026-10-25T11:28:40Z', 'Germany'),
    ]))).toEqual(new Map([['posted', 'origin'], ['posted-again', 'announced'], ['missed', 'not-possible']]));
    // Two rows on a minute's first second, one a universal provider's, the next minute's row, and places whose names
    // conflict stay two.
    expect(relayCopies(parcel([
      placed('minutes', 'poczta-polska', 'accepted', '2026-10-23T08:20:00Z'),
      placed('minutes-too', 'unknown', 'in_transit', '2026-10-23T08:20:00Z'),
      placed('before', 'poczta-polska', 'accepted', '2026-10-23T09:49:59Z'),
      placed('next-minute', 'dhl', 'registered', '2026-10-23T09:50:00Z'),
      placed('here', 'poczta-polska', 'accepted', '2026-10-23T10:20:59Z', 'Post office Lodz'),
      placed('there', 'dhl', 'in_transit', '2026-10-23T10:20:00Z', 'Warszawa'),
    ]))).toEqual(new Map());
    // A pair of the same stage comes first: the customs office's two steps of one minute stay apart.
    expect(relayCopies(parcel([
      placed('sent', 'unknown', 'customs', '2026-10-10T11:37:00Z', 'Langley'),
      placed('returned', 'poczta-polska', 'in_transit', '2026-10-10T11:37:01Z'),
      placed('received', 'dhl', 'in_transit', '2026-10-10T11:37:53Z', 'Langley'),
    ]))).toEqual(new Map([['returned', 'received']]));
  });

  it('makes the closest pairs first, and one scan pairs once', () => {
    // Two Swiss Post scans of one minute that DHL tells once stay two rows.
    expect(relayCopies(handedOver([
      scan('first', 'swiss-post', 'in_transit', '2026-09-09T15:27:31Z'),
      scan('second', 'swiss-post', 'in_transit', '2026-09-09T15:27:46Z'),
      scan('copy', 'dhl', 'in_transit', '2026-09-09T15:27:00Z'),
    ]))).toEqual(new Map([['copy', 'first']]));
    // Three scans of a minute against two: each takes its closest free partner, and the one left, at the instant of
    // the copy of Swiss Post's only scan of its minute, goes under that scan too.
    expect(relayCopies(handedOver([
      scan('a', 'dhl', 'in_transit', '2026-09-09T07:48:00Z'),
      scan('b', 'dhl', 'in_transit', '2026-09-09T07:48:00Z'),
      scan('c', 'dhl', 'in_transit', '2026-09-09T07:48:00Z'),
      scan('arrival', 'swiss-post', 'in_transit', '2026-09-09T07:47:00Z'),
      scan('border', 'swiss-post', 'in_transit', '2026-09-09T07:48:00Z'),
    ]))).toEqual(new Map([['a', 'border'], ['b', 'arrival'], ['c', 'border']]));
    // Two scans of one second each carrier tells: each copy goes under the scan in its words, then of its stage.
    const told = (id: string, source: string, stage: string, description: string) => ({
      ...scan(id, source, stage, '2026-09-09T18:38:04Z'), description,
    });
    expect(relayCopies(handedOver([
      told('copy-1', 'dhl', 'in_transit', 'Departed facility'),
      told('copy-2', 'dhl', 'in_transit', 'Accepted at facility'),
      told('accepted', 'swiss-post', 'accepted', 'Accepted at facility'),
      told('departed', 'swiss-post', 'in_transit', 'Departed facility'),
    ]))).toEqual(new Map([['copy-1', 'departed'], ['copy-2', 'accepted']]));
    expect(relayCopies(handedOver([
      told('copy-1', 'dhl', 'in_transit', 'Processed'),
      told('copy-2', 'dhl', 'accepted', 'Processed'),
      told('accepted', 'swiss-post', 'accepted', 'Processed'),
      told('sorted', 'swiss-post', 'in_transit', 'Processed'),
    ]))).toEqual(new Map([['copy-1', 'sorted'], ['copy-2', 'accepted']]));
  });

  it('puts the earlier carrier\'s other rows at the instant of its copy under the new carrier\'s one scan of that minute', () => {
    const placed = (id: string, source: string, at: string, location?: string, stage = 'in_transit') => ({ ...scan(id, source, stage, at), location });
    // DHL tells Swiss Post's platform scan as three steps of one instant.
    expect(relayCopies(handedOver([
      placed('platform', 'swiss-post', '2026-09-09T05:12:37Z', 'Example Town'),
      placed('a-arrived', 'dhl', '2026-09-09T05:12:00Z'),
      placed('b-centre', 'dhl', '2026-09-09T05:12:00Z', 'Example Town'),
      placed('c-departed', 'dhl', '2026-09-09T05:12:00Z'),
      // Another instant is a row of its own, and so is another stage than transit or the scan's.
      placed('d-later', 'dhl', '2026-09-09T05:13:00Z'),
      placed('e-customs', 'dhl', '2026-09-09T05:12:00Z', undefined, 'customs'),
    ]))).toEqual(new Map([['a-arrived', 'platform'], ['b-centre', 'platform'], ['c-departed', 'platform']]));
    // Not when the new carrier has another row in that minute.
    expect(relayCopies(handedOver([
      placed('platform', 'swiss-post', '2026-09-09T05:12:37Z', 'Example Town'),
      placed('platform-again', 'swiss-post', '2026-09-09T05:12:50Z', 'Example Town'),
      placed('a-arrived', 'dhl', '2026-09-09T05:12:00Z'),
      placed('b-centre', 'dhl', '2026-09-09T05:12:00Z'),
      placed('c-departed', 'dhl', '2026-09-09T05:12:00Z'),
    ]))).toEqual(new Map([['a-arrived', 'platform'], ['b-centre', 'platform-again']]));
    // But when the new carrier tells the scan as rows of one instant that each hold a copy, a row in transit goes under
    // its row in transit (Spring GDS tells Royal Mail's customs check and receipt at the hub as three rows).
    const told = (id: string, source: string, stage: string, location: string) => placed(id, source,
      source === 'dhl' ? '2026-09-09T05:12:00Z' : '2026-09-09T05:12:37Z', location, stage);
    expect(relayCopies(handedOver([
      told('checked', 'swiss-post', 'customs', 'Example Hub'),
      told('received', 'swiss-post', 'in_transit', 'Example Hub'),
      told('a-customs', 'dhl', 'customs', 'Switzerland'),
      told('b-arrived', 'dhl', 'in_transit', 'Switzerland'),
      told('c-processed', 'dhl', 'in_transit', 'Switzerland'),
    ]))).toEqual(new Map([['a-customs', 'checked'], ['b-arrived', 'received'], ['c-processed', 'received']]));
    // Not when one of them holds none: the row may tell it.
    expect(relayCopies(handedOver([
      told('checked', 'swiss-post', 'customs', 'Example Hub'),
      told('received', 'swiss-post', 'in_transit', 'Example Hub'),
      told('b-arrived', 'dhl', 'in_transit', 'Switzerland'),
      told('c-processed', 'dhl', 'in_transit', 'Switzerland'),
    ]))).toEqual(new Map([['b-arrived', 'received'], ['c-processed', 'checked']]));
    // Nor when a row names a place another conflicts with, or another country.
    for (const location of ['Other City', 'Switzerland']) {
      expect(relayCopies(handedOver([
        placed('platform', 'swiss-post', '2026-09-09T05:12:37Z', 'Example Town, Germany'),
        placed('a-arrived', 'dhl', '2026-09-09T05:12:00Z'),
        placed('b-centre', 'dhl', '2026-09-09T05:12:00Z', location),
      ])), location).toEqual(new Map([['a-arrived', 'platform']]));
    }
    // A row whose place names a postcode alone conflicts with none (bpost tells CTT's failed delivery twice).
    expect(relayCopies(handedOver([
      placed('platform', 'swiss-post', '2026-09-09T05:12:37Z', 'Example Town'),
      placed('a-arrived', 'dhl', '2026-09-09T05:12:00Z', 'Example Town, 11'),
      placed('b-centre', 'dhl', '2026-09-09T05:12:00Z', '2664'),
    ]))).toEqual(new Map([['a-arrived', 'platform'], ['b-centre', 'platform']]));
    // Nor when the copy keeps seconds of its own: the rows at that second are its carrier's own scans.
    expect(relayCopies(handedOver([
      placed('arrival', 'swiss-post', '2026-09-09T08:40:56Z', 'Example Town'),
      placed('arrival-copy', 'dhl', '2026-09-09T08:41:12Z'),
      placed('round', 'dhl', '2026-09-09T08:41:12Z', undefined, 'out_for_delivery'),
      placed('sorted', 'dhl', '2026-09-09T08:41:12Z'),
    ]))).toEqual(new Map([['arrival-copy', 'arrival']]));
  });

  it('pairs a row cut to the minute with the scan within that minute, not a nearer one of the minute before', () => {
    // La Poste cuts DHL's scans of two minutes running to the minute: 12:05 is DHL's 12:05:38, not its 12:04:38.
    expect(relayCopies({
      carrier: 'la-poste', carrier_data: { original_carrier: 'la-poste', active_tracking_carrier: 'dhl' }, tracking_events: [
        scan('first', 'dhl', 'in_transit', '2026-10-24T12:04:38Z'),
        scan('first-copy', 'la-poste', 'in_transit', '2026-10-24T12:04:00Z'),
        scan('second', 'dhl', 'in_transit', '2026-10-24T12:05:38Z'),
        scan('second-copy', 'la-poste', 'in_transit', '2026-10-24T12:05:00Z'),
      ],
    })).toEqual(new Map([['first-copy', 'first'], ['second-copy', 'second']]));
  });

  it('pairs the new post\'s record of a step the earlier one sent it under that post\'s latest scan of the stage', () => {
    // Slovenská pošta stamps Poczta Polska's posting and departure when their messages arrive, placed in Poland alone.
    const placed = (id: string, source: string, stage: string, at: string, location: string) => ({ ...scan(id, source, stage, at), location });
    const rows = [
      placed('posted', 'poczta-polska', 'accepted', '2026-10-23T07:51:33Z', 'Post office Łódź'),
      placed('posted-message', 'slovenska-posta', 'accepted', '2026-10-23T08:52:09Z', 'Poland'),
      placed('transport', 'poczta-polska', 'in_transit', '2026-10-23T23:44:55Z', 'Transshipment'),
      placed('departed', 'poczta-polska', 'in_transit', '2026-10-24T00:47:33Z', 'Sorting centre Warszawa'),
      placed('departed-message', 'slovenska-posta', 'in_transit', '2026-10-24T02:12:26Z', 'Poland'),
    ];
    const parcel = (tracking_events: object[]) => ({
      carrier: 'poczta-polska', carrier_data: { original_carrier: 'poczta-polska', active_tracking_carrier: 'slovenska-posta' }, tracking_events,
    });
    expect(relayCopies(parcel(rows))).toEqual(new Map([['posted-message', 'posted'], ['departed-message', 'departed']]));
    // The new post's own scans, a town, a step before the earlier post's latest of its stage (the arrival at the office
    // of exchange, ahead of the departure), one over three hours on or whole hours away (one record on two clocks), and
    // a provider's row stay on their own.
    expect(relayCopies(parcel([...rows.slice(0, 4),
      placed('home', 'slovenska-posta', 'in_transit', '2026-10-24T02:12:26Z', 'Slovakia'),
      placed('town', 'slovenska-posta', 'in_transit', '2026-10-24T02:13:26Z', 'Warszawa, Poland'),
      placed('exchange', 'slovenska-posta', 'in_transit', '2026-10-24T00:12:26Z', 'Poland'),
      placed('provider', 'unknown', 'in_transit', '2026-10-24T02:12:26Z', 'Poland'),
    ]))).toEqual(new Map([['posted-message', 'posted']]));
    for (const at of ['2026-10-24T03:48:00Z', '2026-10-24T01:47:33Z', '2026-10-24T02:47:00Z']) {
      expect(relayCopies(parcel([...rows.slice(0, 4), placed('message', 'slovenska-posta', 'in_transit', at, 'Poland')])))
        .toEqual(new Map([['posted-message', 'posted']]));
    }
    // A copy within a minute pairs first.
    expect(relayCopies(parcel([...rows, placed('copy', 'slovenska-posta', 'in_transit', '2026-10-24T00:47:00Z', 'Poland')])))
      .toEqual(new Map([['posted-message', 'posted'], ['departed', 'copy']]));
  });

  it('pairs the earlier carrier\'s placeless row with the new carrier\'s one to three whole hours away, to the second', () => {
    // CTT Express tells CTT's scans an hour early, to the millisecond and with no place.
    const placed = (id: string, source: string, stage: string, at: string, location?: string, created_at?: string) =>
      ({ ...scan(id, source, stage, at, created_at), location });
    const parcel = (tracking_events: object[]) => ({
      carrier: 'ctt-express', carrier_data: { original_carrier: 'ctt-express', active_tracking_carrier: 'ctt' }, tracking_events,
    });
    const rows = [
      placed('announced-early', 'ctt-express', 'registered', '2026-10-20T08:12:31.250Z', undefined, '2026-10-20T10:00:00Z'),
      placed('announced', 'ctt', 'registered', '2026-10-20T09:12:31Z', 'Lisboa', '2026-10-20T09:30:00Z'),
      // In any stage, at a minute's first second when the earlier row keeps milliseconds, and after the scan too.
      placed('round-early', 'ctt-express', 'out_for_delivery', '2026-10-22T07:40:00.004Z'),
      placed('at-office', 'ctt', 'ready_for_pickup', '2026-10-22T08:40:00Z', 'Lisboa'),
      placed('missed', 'ctt', 'failed_attempt', '2026-10-21T10:05:44Z', 'Lisboa'),
      placed('missed-late', 'ctt-express', 'pending', '2026-10-21T13:05:44.120Z'),
    ];
    expect(relayCopies(parcel(rows)))
      .toEqual(new Map([['announced-early', 'announced'], ['round-early', 'at-office'], ['missed-late', 'missed']]));
    // The earlier row stored second announces nothing.
    expect(relayRepeats(parcel(rows.slice(0, 2)))).toEqual(new Set(['announced-early']));
    // A placed row, one on a minute's first second, four hours or a second off whole hours, half an hour away, a
    // provider's row, and a parcel of one carrier stay on their own.
    expect(relayCopies(parcel([
      placed('placed', 'ctt-express', 'in_transit', '2026-10-23T08:12:31.250Z', 'Madrid'),
      placed('sorted', 'ctt', 'in_transit', '2026-10-23T09:12:31Z', 'Lisboa'),
      placed('minute', 'ctt-express', 'in_transit', '2026-10-24T07:40:00Z'),
      placed('minute-scan', 'ctt', 'in_transit', '2026-10-24T08:40:00Z', 'Lisboa'),
      placed('far', 'ctt-express', 'in_transit', '2026-10-25T04:12:31.250Z'),
      placed('off', 'ctt-express', 'in_transit', '2026-10-23T07:12:32.250Z'),
      placed('half', 'ctt-express', 'in_transit', '2026-10-23T08:42:31.250Z'),
      placed('provider', 'unknown', 'in_transit', '2026-10-25T05:12:31Z'),
      placed('far-scan', 'ctt', 'in_transit', '2026-10-25T08:12:31Z', 'Lisboa'),
    ]))).toEqual(new Map());
    expect(relayCopies({ carrier: 'ctt', carrier_data: {}, tracking_events: rows })).toEqual(new Map());
    // A copy within a minute pairs first.
    expect(relayCopies(parcel([...rows.slice(0, 2),
      placed('copy', 'ctt-express', 'registered', '2026-10-20T09:12:00Z')])))
      .toEqual(new Map([['copy', 'announced']]));
  });

  it('pairs the earlier carrier\'s placed row telling the new carrier\'s words in its stage, whole hours away', () => {
    // WanB Express tells J&T Australia's scans two hours early, to the second, placed in the state.
    const told = (id: string, source: string, stage: string, at: string, description: string, location?: string) =>
      ({ ...scan(id, source, stage, at), description, location });
    const parcel = (tracking_events: object[]) => ({
      carrier: 'wanbexpress', carrier_data: { original_carrier: 'wanbexpress', active_tracking_carrier: 'j-and-t-au' }, tracking_events,
    });
    expect(relayCopies(parcel([
      told('round-early', 'wanbexpress', 'out_for_delivery', '2026-11-17T18:39:32Z', 'Out for delivery.', 'VIC, AU'),
      told('round', 'j-and-t-au', 'out_for_delivery', '2026-11-17T20:39:32Z', 'Out for delivery'),
      told('missed-early', 'wanbexpress', 'failed_attempt', '2026-11-18T18:12:28Z', 'Delivery attempted, address unclear', 'VIC, AU'),
      told('missed', 'j-and-t-au', 'failed_attempt', '2026-11-18T20:12:28Z', 'Delivery attempted: address unclear'),
    ]))).toEqual(new Map([['round-early', 'round'], ['missed-early', 'missed']]));
    // Up to 14 hours, placed or not: DHLink reads GOFO's US scans on Beijing's clock.
    expect(relayCopies(parcel([
      told('sorted-early', 'wanbexpress', 'in_transit', '2026-11-16T01:20:05Z', 'Sorted at facility', 'Los Angeles, CA, US'),
      told('sorted', 'j-and-t-au', 'in_transit', '2026-11-16T15:20:05Z', 'Sorted at facility', 'Los Angeles, CA, US'),
      told('loaded-early', 'wanbexpress', 'in_transit', '2026-11-16T03:40:07Z', 'Loaded'),
      told('loaded', 'j-and-t-au', 'in_transit', '2026-11-16T16:40:07Z', 'Loaded'),
      // Past 14 hours, or in other words, two scans.
      told('late', 'wanbexpress', 'in_transit', '2026-11-17T01:20:09Z', 'Departed'),
      told('late-scan', 'j-and-t-au', 'in_transit', '2026-11-17T16:20:09Z', 'Departed'),
      told('other', 'wanbexpress', 'in_transit', '2026-11-18T01:20:09Z', 'Arrived'),
      told('other-scan', 'j-and-t-au', 'in_transit', '2026-11-18T08:20:09Z', 'Departed'),
    ]))).toEqual(new Map([['sorted-early', 'sorted'], ['loaded-early', 'loaded']]));
    // Other words, another stage, a place that conflicts, a second off, or on a minute's first second: two scans.
    expect(relayCopies(parcel([
      told('words', 'wanbexpress', 'in_transit', '2026-11-16T10:00:05Z', 'Arrived at the depot', 'VIC, AU'),
      told('words-scan', 'j-and-t-au', 'in_transit', '2026-11-16T12:00:05Z', 'Departed the depot'),
      told('stage', 'wanbexpress', 'in_transit', '2026-11-17T10:00:05Z', 'Out for delivery', 'VIC, AU'),
      told('stage-scan', 'j-and-t-au', 'out_for_delivery', '2026-11-17T12:00:05Z', 'Out for delivery'),
      told('there', 'wanbexpress', 'in_transit', '2026-11-18T10:00:05Z', 'Arrived', 'Perth, WA, AU'),
      told('there-scan', 'j-and-t-au', 'in_transit', '2026-11-18T12:00:05Z', 'Arrived', 'Melbourne, VIC, AU'),
      told('off', 'wanbexpress', 'in_transit', '2026-11-19T10:00:06Z', 'Sorted', 'VIC, AU'),
      told('off-scan', 'j-and-t-au', 'in_transit', '2026-11-19T12:00:05Z', 'Sorted'),
      told('minute', 'wanbexpress', 'in_transit', '2026-11-20T10:00:00Z', 'Loaded', 'VIC, AU'),
      told('minute-scan', 'j-and-t-au', 'in_transit', '2026-11-20T12:00:00Z', 'Loaded'),
    ]))).toEqual(new Map());
  });

  it('pairs the earlier carrier\'s other rows on the clock its rows in the new carrier\'s words show, in any stage and words', () => {
    // DHLink reads GOFO's US scans on Beijing's clock, 13 hours early in Indiana and 14 in Missouri, and tells some in its own words.
    const told = (id: string, source: string, stage: string, at: string, description: string, location: string) =>
      ({ ...scan(id, source, stage, at), description, location });
    const parcel = (tracking_events: object[]) => ({
      carrier: 'dhlink', carrier_data: { original_carrier: 'dhlink', active_tracking_carrier: 'gofo' }, tracking_events,
    });
    const twins = [
      told('loaded-early', 'dhlink', 'in_transit', '2026-11-21T10:54:45Z', 'Loaded on Vehicle', 'Lebanon, US'),
      told('loaded', 'gofo', 'in_transit', '2026-11-21T23:54:45Z', 'Loaded on Vehicle', 'Lebanon, IN'),
      told('round-early', 'dhlink', 'out_for_delivery', '2026-11-22T00:57:41Z', 'Out for Delivery', 'Saint Louis, US'),
      told('round', 'gofo', 'out_for_delivery', '2026-11-22T14:57:41Z', 'Out for Delivery', 'Saint Louis, MO'),
    ];
    const own = [
      told('picked-early', 'dhlink', 'in_transit', '2026-11-21T06:43:12Z', 'Package picked up by last-mile carrier', 'Lebanon, US'),
      told('arrived', 'gofo', 'in_transit', '2026-11-21T19:43:12Z', 'Arrived at GOFO Regional Hub', 'Lebanon, IN'),
      told('handed-early', 'dhlink', 'out_for_delivery', '2026-11-20T14:15:54Z', 'Out for Delivery', 'Lebanon, US'),
      told('handed', 'gofo', 'in_transit', '2026-11-21T03:15:54Z', 'In Transit to Next Facility', 'Lebanon, IN'),
      told('delivered-early', 'dhlink', 'delivered', '2026-11-22T05:28:37Z', 'Shipment has delivered', 'Saint Louis, US'),
      told('delivered', 'gofo', 'delivered', '2026-11-22T19:28:37Z', 'Delivered, Door/Yard.', 'Saint Louis, MO'),
    ];
    expect(relayCopies(parcel([...twins, ...own]))).toEqual(new Map([
      ['loaded-early', 'loaded'], ['round-early', 'round'],
      ['picked-early', 'arrived'], ['handed-early', 'handed'], ['delivered-early', 'delivered'],
    ]));
    // Without a row in the new carrier's words on that clock, they are two scans each.
    expect(relayCopies(parcel(own))).toEqual(new Map());
    expect(relayCopies(parcel([...twins.slice(0, 2), ...own])))
      .toEqual(new Map([['loaded-early', 'loaded'], ['picked-early', 'arrived'], ['handed-early', 'handed']]));
    // Another clock, a second off, a place that conflicts, or on a minute's first second: two scans.
    expect(relayCopies(parcel([...twins,
      told('twelve', 'dhlink', 'in_transit', '2026-11-23T01:10:00.5Z', 'Sorted', 'Lebanon, US'),
      told('twelve-scan', 'gofo', 'in_transit', '2026-11-23T13:10:00Z', 'Arrived at GOFO Delivery Station', 'Lebanon, IN'),
      told('off', 'dhlink', 'in_transit', '2026-11-24T01:10:06Z', 'Sorted', 'Lebanon, US'),
      told('off-scan', 'gofo', 'in_transit', '2026-11-24T14:10:05Z', 'Arrived at GOFO Delivery Station', 'Lebanon, IN'),
      told('there', 'dhlink', 'in_transit', '2026-11-25T01:10:05Z', 'Sorted', 'Paris, FR'),
      told('there-scan', 'gofo', 'in_transit', '2026-11-25T14:10:05Z', 'Arrived at GOFO Delivery Station', 'Saint Louis, MO'),
      told('minute', 'dhlink', 'in_transit', '2026-11-26T01:10:00Z', 'Sorted', 'Lebanon, US'),
      told('minute-scan', 'gofo', 'in_transit', '2026-11-26T14:10:00Z', 'Arrived at GOFO Delivery Station', 'Lebanon, IN'),
    ]))).toEqual(new Map([['loaded-early', 'loaded'], ['round-early', 'round']]));
  });

  it('pairs with a universal provider\'s row of the new leg, and only in a parcel that was handed over', () => {
    const rows = [
      scan('in-france', 'unknown', 'in_transit', '2026-10-06T05:18:36Z'),
      scan('exchange', 'india-post', 'in_transit', '2026-10-06T05:18:00Z'),
    ];
    const indiaPost = (data: object) => ({ carrier: 'india-post', carrier_data: data, tracking_events: rows });
    expect(relayCopies(indiaPost({ original_carrier: 'india-post', active_tracking_carrier: 'la-poste' })))
      .toEqual(new Map([['exchange', 'in-france']]));
    // Two legs merged into one parcel name the earlier carrier without an active one.
    expect(relayCopies({ ...indiaPost({ original_carrier: 'india-post' }), carrier: 'la-poste' }))
      .toEqual(new Map([['exchange', 'in-france']]));
    expect(relayCopies(indiaPost({}))).toEqual(new Map());
    expect(relayCopies(indiaPost({ original_carrier: 'india-post', active_tracking_carrier: 'india-post' }))).toEqual(new Map());
    expect(relayCopies({ carrier_data: { original_carrier: 'india-post' } })).toEqual(new Map());
  });

  it('pairs a handed-over parcel\'s copy whose place the earlier carrier writes otherwise', () => {
    const placed = (id: string, source: string, stage: string, at: string, location: string) => ({ ...scan(id, source, stage, at), location });
    // JRT tells each of FedEx's scans at its minute, the place written with its region.
    expect(relayCopies({ carrier: 'jrt', carrier_data: { original_carrier: 'jrt', active_tracking_carrier: 'fedex' }, tracking_events: [
      placed('departed', 'fedex', 'in_transit', '2026-10-31T05:36:00Z', 'UTRECHT NL'),
      placed('departed-copy', 'jrt', 'in_transit', '2026-10-31T05:36:00Z', 'UTRECHT, UT, NL'),
      placed('picked-up', 'fedex', 'accepted', '2026-10-30T13:54:00Z', 'UTRECHT NL'),
      placed('picked-up-copy', 'jrt', 'in_transit', '2026-10-30T13:54:00Z', 'UTRECHT, UT, NL'),
    ] })).toEqual(new Map([['departed-copy', 'departed'], ['picked-up-copy', 'picked-up']]));
  });

  it('pairs the earlier carrier\'s copy of a scan in the same second when its place adds the postcode or leaves out the state', () => {
    const told = (id: string, source: string, location: string, stage = 'in_transit') => ({
      ...scan(id, source, stage, '2026-11-14T15:09:03Z'), description: 'Processing at Designated Facility', location,
    });
    const speedX = (earlier: string, location: string, stage?: string) => relayCopies({
      carrier: earlier, carrier_data: { original_carrier: earlier, active_tracking_carrier: 'speedx' },
      tracking_events: [told('facility', 'speedx', 'Testville, NJ'), told('facility-copy', earlier, location, stage)],
    });
    // JS Express and WanB Express tell SpeedX's US scans in its words and second, with the facility's postcode.
    for (const earlier of ['js-express', 'wanbexpress']) {
      expect(speedX(earlier, 'Testville, NJ 00001'), earlier).toEqual(new Map([['facility-copy', 'facility']]));
    }
    // JD Logistics tells them with the town alone, in SpeedX's stage or another; another town's row is another scan.
    for (const stage of ['in_transit', 'accepted']) {
      expect(speedX('jd-logistics', 'Testville', stage), stage).toEqual(new Map([['facility-copy', 'facility']]));
    }
    expect(speedX('jd-logistics', 'Otherville', 'accepted')).toEqual(new Map());
  });

  it('pairs the earlier carrier\'s copy of a scan in the same second when it tells it in another language', () => {
    const told = (id: string, source: string, description: string) => ({
      ...scan(id, source, 'in_transit', '2026-11-14T11:04:35Z'), description,
    });
    // JS Express tells DHL's German parcel-centre scan in English, in the same second and without a place.
    expect(relayCopies({ carrier: 'js-express', carrier_data: { original_carrier: 'js-express', active_tracking_carrier: 'dhl' }, tracking_events: [
      told('sorted', 'dhl', 'Die Sendung wurde im Paketzentrum bearbeitet.'),
      told('sorted-copy', 'js-express', 'The shipment has been processed in the parcel centre.'),
    ] })).toEqual(new Map([['sorted-copy', 'sorted']]));
  });

  it('pairs another carrier\'s row of the parcel\'s scan when no handoff is recorded: same second and place, same stage or off the minute', () => {
    const placed = (id: string, source: string, stage: string, at: string, location?: string) => ({ ...scan(id, source, stage, at), location });
    // BRT's rows stayed when the parcel was corrected to Chronopost, which tells the same scans.
    const corrected = (tracking_events: object[]) => ({
      carrier: 'chronopost', carrier_data: { auto_changed_from: 'brt', active_tracking_carrier: 'chronopost' }, tracking_events,
    });
    expect(relayCopies(corrected([
      placed('sorted', 'chronopost', 'in_transit', '2026-10-15T16:26:17Z', 'UTRECHT NL'),
      placed('sorted-copy', 'brt', 'in_transit', '2026-10-15T16:26:17Z', 'Utrecht, UT, NL'),
      placed('label', 'chronopost', 'registered', '2026-10-15T05:45:00Z'),
      placed('label-copy', 'brt', 'registered', '2026-10-15T05:45:00Z'),
      // Another stage, another second, a place that conflicts or a universal provider's row stays its own.
      placed('accepted', 'chronopost', 'accepted', '2026-10-16T08:00:00Z', 'UTRECHT NL'),
      placed('accepted-other', 'brt', 'in_transit', '2026-10-16T08:00:00Z', 'UTRECHT NL'),
      placed('hub', 'chronopost', 'in_transit', '2026-10-16T13:49:38Z', 'ROTTERDAM NL'),
      placed('hub-later', 'brt', 'in_transit', '2026-10-16T13:49:39Z', 'ROTTERDAM NL'),
      placed('depot', 'chronopost', 'in_transit', '2026-10-17T09:00:12Z', 'ROTTERDAM NL'),
      placed('depot-elsewhere', 'brt', 'in_transit', '2026-10-17T09:00:12Z', 'AMSTERDAM NL'),
      placed('round', 'chronopost', 'out_for_delivery', '2026-10-18T07:10:00Z', 'UTRECHT NL'),
      placed('round-provider', 'unknown', 'out_for_delivery', '2026-10-18T07:10:00Z', 'UTRECHT NL'),
      // Off a minute's first second, BRT's row tells Chronopost's scan in another stage too, after the same stage's pairs.
      placed('collected', 'chronopost', 'accepted', '2026-10-19T08:34:26Z', 'UTRECHT NL'),
      placed('collected-copy', 'brt', 'in_transit', '2026-10-19T08:34:26Z', 'Utrecht, UT, NL'),
      placed('loaded', 'chronopost', 'in_transit', '2026-10-20T06:19:47Z', 'UTRECHT NL'),
      placed('loaded-again', 'brt', 'accepted', '2026-10-20T06:19:47Z', 'UTRECHT NL'),
      placed('loaded-copy', 'brt', 'in_transit', '2026-10-20T06:19:47Z', 'UTRECHT NL'),
    ]))).toEqual(new Map([
      ['label-copy', 'label'], ['sorted-copy', 'sorted'], ['collected-copy', 'collected'], ['loaded-copy', 'loaded'],
    ]));
    // Two rows of the carrier tracking the parcel are no pair, nor two of the other carrier's.
    expect(relayCopies(corrected([
      placed('first', 'chronopost', 'in_transit', '2026-10-15T16:26:17Z', 'UTRECHT NL'),
      placed('again', 'chronopost', 'in_transit', '2026-10-15T16:26:17Z', 'UTRECHT NL'),
      placed('old', 'brt', 'in_transit', '2026-10-14T16:26:17Z', 'UTRECHT NL'),
      placed('old-again', 'brt', 'in_transit', '2026-10-14T16:26:17Z', 'UTRECHT NL'),
    ]))).toEqual(new Map());
    // The row stored second announces nothing: Chronopost's, which came after the correction.
    expect(relayRepeats(corrected([
      { ...placed('sorted', 'chronopost', 'in_transit', '2026-10-15T16:26:17Z', 'UTRECHT NL'), created_at: '2026-10-21T01:08:15Z' },
      { ...placed('sorted-copy', 'brt', 'in_transit', '2026-10-15T16:26:17Z', 'Utrecht, UT, NL'), created_at: '2026-10-20T07:51:20Z' },
    ]))).toEqual(new Set(['sorted']));
  });

  it('pairs the rows of one minute when no handoff is recorded, one carrier keeping minutes and the other seconds', () => {
    // Filed under DPD France and tracked at DPD Germany: both tell the same scans.
    const at = (id: string, source: string, stage: string, time: string, location?: string) => ({ ...scan(id, source, stage, `2026-10-${time}Z`), location });
    const shared = (tracking_events: object[]) => ({ carrier: 'dpd-fr', carrier_data: { active_tracking_carrier: 'dpd-de' }, tracking_events });
    const row = shared([
      at('hub', 'dpd-de', 'in_transit', '12T13:37:52'),
      at('hub-copy', 'dpd-fr', 'in_transit', '12T13:37:00', 'EXAMPLE DEPOT'),
      at('depot', 'dpd-de', 'in_transit', '13T10:54:59'),
      at('depot-problem', 'dpd-fr', 'exception', '13T10:54:00', 'EXAMPLE DEPOT'),
      // The next minute, two rows with seconds, and a delivery that only one of the two tells.
      at('round', 'dpd-de', 'out_for_delivery', '14T06:41:02'),
      at('round-before', 'dpd-fr', 'out_for_delivery', '14T06:40:00'),
      at('loaded', 'dpd-de', 'in_transit', '14T07:10:12'),
      at('loaded-other', 'dpd-fr', 'in_transit', '14T07:10:40'),
      at('tried', 'dpd-de', 'failed_attempt', '14T11:20:31'),
      at('signed', 'dpd-fr', 'delivered', '14T11:20:00'),
    ]);
    expect(relayCopies(row)).toEqual(new Map([['hub-copy', 'hub'], ['depot-problem', 'depot']]));
    // Of a minute's two rows, the one in the scan's stage is its copy; a scan at the copy's own second comes first.
    expect(relayCopies(shared([
      at('sorted', 'dpd-de', 'in_transit', '12T13:37:52'),
      at('accepted-copy', 'dpd-fr', 'accepted', '12T13:37:00'),
      at('sorted-copy', 'dpd-fr', 'in_transit', '12T13:37:00'),
      at('left', 'dpd-de', 'in_transit', '12T18:05:00'),
      at('left-later', 'dpd-de', 'in_transit', '12T18:05:09'),
      at('left-copy', 'dpd-fr', 'in_transit', '12T18:05:00'),
    ]))).toEqual(new Map([['sorted-copy', 'sorted'], ['left-copy', 'left']]));
    // Filed under DPD Germany again: DPD France's rows stay, and the scans both tell are one step each, in one stage.
    expect(relayCopies({ carrier: 'dpd-de', tracking_events: [
      at('hub', 'dpd-de', 'in_transit', '12T13:37:52'),
      at('hub-copy', 'dpd-fr', 'in_transit', '12T13:37:00', 'EXAMPLE DEPOT'),
      at('depot', 'dpd-de', 'in_transit', '13T10:54:59'),
      at('depot-problem', 'dpd-fr', 'exception', '13T10:54:00', 'EXAMPLE DEPOT'),
      at('round', 'dpd-de', 'out_for_delivery', '14T06:41:02'),
      at('round-provider', 'unknown', 'out_for_delivery', '14T06:41:00'),
      at('round-before', 'dpd-fr', 'out_for_delivery', '14T06:40:00'),
    ] })).toEqual(new Map([['hub-copy', 'hub']]));
  });

  it('puts the rows of two other carriers that tell one scan both under it, and announces the one stored first', () => {
    const at = (id: string, source: string, stage: string, occurred: string, stored: string) => ({ ...scan(id, source, stage, occurred, stored) });
    // Spring GDS tracks the parcel; Royal Mail, which delivers it, and AliExpress, which sold it, tell its scans too.
    const spring = (tracking_events: object[]) => ({ carrier: 'spring-gds', carrier_data: { active_tracking_carrier: 'spring-gds' }, tracking_events });
    const round = spring([
      at('round', 'spring-gds', 'out_for_delivery', '2026-10-12T06:41:00Z', '2026-10-12T07:40:00Z'),
      at('round-royal-mail', 'royal-mail', 'out_for_delivery', '2026-10-12T06:41:00Z', '2026-10-12T06:50:00Z'),
      at('round-aliexpress', 'aliexpress', 'out_for_delivery', '2026-10-12T06:41:00Z', '2026-10-12T11:30:00Z'),
    ]);
    expect(relayCopies(round)).toEqual(new Map([['round-aliexpress', 'round'], ['round-royal-mail', 'round']]));
    // Royal Mail's came first: Spring GDS's and AliExpress's rows of the round are no news.
    expect(relayRepeats(round)).toEqual(new Set(['round', 'round-aliexpress']));
    // Two copies stored before the scan: still one announcement.
    expect(relayRepeats(spring([
      at('round', 'spring-gds', 'out_for_delivery', '2026-10-12T06:41:00Z', '2026-10-12T09:00:00Z'),
      at('round-royal-mail', 'royal-mail', 'out_for_delivery', '2026-10-12T06:41:00Z', '2026-10-12T06:50:00Z'),
      at('round-aliexpress', 'aliexpress', 'out_for_delivery', '2026-10-12T06:41:00Z', '2026-10-12T07:10:00Z'),
    ]))).toEqual(new Set(['round', 'round-aliexpress']));
    // AliExpress tells three scans at the second Royal Mail's row of Spring GDS's arrival is under: which one is the copy
    // is not known, so none joins it.
    expect(relayCopies(spring([
      at('arrived', 'spring-gds', 'in_transit', '2026-10-11T23:12:00Z', '2026-10-12T01:00:00Z'),
      at('arrived-royal-mail', 'royal-mail', 'in_transit', '2026-10-11T23:12:00Z', '2026-10-12T01:00:00Z'),
      at('customs-left', 'aliexpress', 'in_transit', '2026-10-11T23:12:00Z', '2026-10-12T11:30:00Z'),
      at('sorting-centre', 'aliexpress', 'in_transit', '2026-10-11T23:12:00Z', '2026-10-12T11:30:00Z'),
      at('arrived-aliexpress', 'aliexpress', 'in_transit', '2026-10-11T23:12:00Z', '2026-10-12T11:30:00Z'),
    ]))).toEqual(new Map([['arrived-royal-mail', 'arrived']]));
  });

  describe('of a United States scan copied with the country alone', () => {
    /** A scan at the time its source states, with its offset. */
    const at = (id: string, source: string, stage: string, time: string, location?: string, created_at?: string) =>
      ({ ...scan(id, source, stage, new Date(time).toISOString(), created_at), time, location });
    const parcel = (tracking_events: object[], original_carrier = 'china-post', active_tracking_carrier = 'usps') =>
      ({ carrier: original_carrier, carrier_data: { original_carrier, active_tracking_carrier }, tracking_events });

    it('pairs the copy, read on New York\'s clock, with the US carrier\'s row of the same wall clock further west', () => {
      const rows = [
        at('arrived-copy', 'china-post', 'in_transit', '2026-12-16T05:14:00-05:00', 'United States', '2026-12-16T10:30:00Z'),
        at('arrived', 'usps', 'in_transit', '2026-12-16T05:14:00-09:00', 'JUNEAU, AK 99801', '2026-12-16T14:30:00Z'),
        at('delivered', 'usps', 'delivered', '2026-12-16T13:41:20-09:00', 'JUNEAU, AK 99801', '2026-12-16T22:50:00Z'),
        at('delivered-copy', 'china-post', 'delivered', '2026-12-16T13:41:00-05:00', 'United States', '2026-12-17T00:10:00Z'),
      ];
      const pairs = new Map([['arrived-copy', 'arrived'], ['delivered-copy', 'delivered']]);
      expect(relayCopies(parcel(rows))).toEqual(pairs);
      // The row stored second announces nothing, whichever it is.
      expect(relayRepeats(parcel(rows))).toEqual(new Set(['arrived', 'delivered-copy']));
      // So it is where no handoff is recorded, and where the copy is the new carrier's: DHL tells USPS's export scans.
      expect(relayCopies({ carrier: 'usps', carrier_data: {}, tracking_events: rows })).toEqual(pairs);
      expect(relayCopies(parcel([
        at('export-copy', 'dhl', 'in_transit', '2026-07-08T15:42:00-04:00', 'Vereinigte Staaten'),
        at('export', 'usps', 'in_transit', '2026-07-08T15:42:00-07:00', 'LOS ANGELES CA DISTRIBUTION CENTER'),
      ], 'usps', 'dhl'))).toEqual(new Map([['export-copy', 'export']]));
    });

    it('pairs a copy that names no place the same way, each with the scan in its words first', () => {
      const told = (id: string, source: string, time: string, description: string, location?: string) =>
        ({ ...at(id, source, 'in_transit', time, location), description });
      expect(relayCopies(parcel([
        told('departed-copy', 'js-express', '2026-12-10T04:21:00-05:00', 'Departed GOFO Regional Hub'),
        told('loaded-copy', 'js-express', '2026-12-10T04:21:00-05:00', 'Loaded on Vehicle'),
        told('a-loaded', 'gofo', '2026-12-10T04:21:00-08:00', 'Loaded on Vehicle', 'EXAMPLE, CA'),
        told('b-departed', 'gofo', '2026-12-10T04:21:00-08:00', 'Departed GOFO Regional Hub', 'EXAMPLE, CA'),
      ], 'js-express', 'gofo'))).toEqual(new Map([['departed-copy', 'b-departed'], ['loaded-copy', 'a-loaded']]));
      // Other words of the scan's stage: Yanwen's of UPS's departure to USPS.
      expect(relayCopies(parcel([
        told('copy', 'yanwen', '2026-12-10T05:36:00-05:00', 'Departed UPS Facility'),
        told('departed', 'usps', '2026-12-10T05:36:00-06:00', 'Departed Shipping Partner Facility', 'EXAMPLE, IL 12345'),
      ], 'yanwen', 'usps'))).toEqual(new Map([['copy', 'departed']]));
    });

    it('puts one copy under one scan and leaves the others steps of their own', () => {
      expect(relayCopies(parcel([
        at('copy-1', 'china-post', 'in_transit', '2026-12-11T21:16:00-05:00', 'United States'),
        at('copy-2', 'china-post', 'in_transit', '2026-12-11T21:16:00-05:00', 'United States'),
        at('customs-copy', 'china-post', 'customs', '2026-12-11T21:16:00-05:00', 'United States'),
        at('processed', 'usps', 'in_transit', '2026-12-11T21:16:00-08:00', 'OAKLAND'),
      ]))).toEqual(new Map([['copy-1', 'processed']]));
      // A scan another row is under already takes no second one.
      expect(relayCopies(parcel([
        at('near-copy', 'china-post', 'in_transit', '2026-12-11T21:16:00-08:00', 'Los Angeles'),
        at('copy', 'china-post', 'in_transit', '2026-12-11T21:16:00-05:00', 'United States'),
        at('processed', 'usps', 'in_transit', '2026-12-11T21:16:00-08:00', 'OAKLAND'),
      ]))).toEqual(new Map([['near-copy', 'processed']]));
    });

    type Told = [source: string, stage: string, time: string, location?: string];
    it.each<[string, Told, Told]>([
      ['another stage', ['china-post', 'customs', '2026-12-11T21:16:00-05:00', 'United States'], ['usps', 'in_transit', '2026-12-11T21:16:00-08:00', 'OAKLAND']],
      ['another minute', ['china-post', 'in_transit', '2026-12-11T21:17:00-05:00', 'United States'], ['usps', 'in_transit', '2026-12-11T21:16:00-08:00', 'OAKLAND']],
      ['another second of that minute', ['china-post', 'in_transit', '2026-12-11T21:16:10-05:00', 'United States'], ['usps', 'in_transit', '2026-12-11T21:16:11-08:00', 'OAKLAND']],
      ['a copy that names a town', ['royal-mail', 'delivered', '2026-12-02T14:26:00-05:00', 'Springfield, United States of America'], ['usps', 'delivered', '2026-12-02T14:26:00-06:00', 'SPRINGFIELD, IL 62701']],
      ['a copy on another clock than New York\'s', ['china-post', 'in_transit', '2026-12-11T21:16:00+08:00', 'United States'], ['usps', 'in_transit', '2026-12-11T21:16:00-08:00', 'OAKLAND']],
      ['New York\'s winter clock in summer', ['china-post', 'in_transit', '2026-07-11T21:16:00-05:00', 'United States'], ['usps', 'in_transit', '2026-07-11T21:16:00-07:00', 'OAKLAND']],
      ['an offset no US clock has that day', ['china-post', 'in_transit', '2026-07-11T21:16:00-04:00', 'United States'], ['usps', 'in_transit', '2026-07-11T21:16:00-09:00', 'JUNEAU, AK 99801']],
      ['a time in UTC', ['china-post', 'in_transit', '2026-12-11T21:16:00-05:00', 'United States'], ['usps', 'in_transit', '2026-12-11T21:16:00Z', 'OAKLAND']],
      ['a US row without a town', ['china-post', 'in_transit', '2026-12-11T21:16:00-05:00', 'United States'], ['usps', 'in_transit', '2026-12-11T21:16:00-08:00', undefined]],
      ['a US row placed in the country alone', ['china-post', 'in_transit', '2026-12-11T21:16:00-05:00', 'United States'], ['usps', 'in_transit', '2026-12-11T21:16:00-08:00', 'UNITED STATES']],
      ['a US carrier\'s row in Canada', ['china-post', 'in_transit', '2026-12-11T21:16:00-05:00', 'United States'], ['usps', 'in_transit', '2026-12-11T21:16:00-08:00', 'VANCOUVER, CANADA']],
      ['another country\'s carrier', ['china-post', 'in_transit', '2026-12-11T21:16:00-05:00', 'United States'], ['canada-post', 'in_transit', '2026-12-11T21:16:00-08:00', 'VANCOUVER']],
      ['two US carriers', ['uniuni', 'in_transit', '2026-12-11T21:16:00-05:00', 'United States'], ['usps', 'in_transit', '2026-12-11T21:16:00-08:00', 'OAKLAND']],
      ['a universal provider\'s row', ['unknown', 'in_transit', '2026-12-11T21:16:00-05:00', 'United States'], ['usps', 'in_transit', '2026-12-11T21:16:00-08:00', 'OAKLAND']],
    ])('pairs nothing with %s', (_, copy, own) => {
      expect(relayCopies(parcel([at('copy', ...copy), at('scan', ...own)], copy[0], own[0]))).toEqual(new Map());
    });
  });
});

describe('relayRepeats', () => {
  it('names the row of each pair that reached the parcel second, and the copy of a pair stored together', () => {
    expect(relayRepeats(handedOver([
      // DHL told it first; Swiss Post's history came with the handover.
      scan('arrived-copy', 'dhl', 'in_transit', '2026-09-09T14:23:00Z', '2026-09-09T15:30:01Z'),
      scan('arrived', 'swiss-post', 'in_transit', '2026-09-09T14:23:38Z', '2026-09-10T08:00:05Z'),
      // Swiss Post told it first; DHL's copy came with a later check.
      scan('depot', 'swiss-post', 'in_transit', '2026-09-10T04:31:22Z', '2026-09-10T05:00:00Z'),
      scan('depot-copy', 'dhl', 'in_transit', '2026-09-10T04:31:00Z', '2026-09-10T06:00:03Z'),
      // One check stored both.
      scan('delivered', 'swiss-post', 'delivered', '2026-09-10T10:15:26Z', '2026-09-10T10:24:02Z'),
      scan('delivered-copy', 'dhl', 'delivered', '2026-09-10T10:15:00Z', '2026-09-10T10:24:02Z'),
      scan('alone', 'swiss-post', 'in_transit', '2026-09-09T20:00:00Z', '2026-09-10T08:00:05Z'),
    ]))).toEqual(new Set(['arrived', 'depot-copy', 'delivered-copy']));
  });

  it('leaves the news to the other row of a pair stored together when another rule keeps the scan silent', () => {
    const rows = handedOver([
      scan('told', 'swiss-post', 'in_transit', '2026-09-09T14:23:38Z', '2026-09-09T15:30:01Z'),
      scan('told-copy', 'dhl', 'in_transit', '2026-09-09T14:23:00Z', '2026-09-10T08:00:05Z'),
      scan('delivered', 'swiss-post', 'delivered', '2026-09-10T10:15:26Z', '2026-09-10T10:24:02Z'),
      scan('delivered-copy', 'dhl', 'delivered', '2026-09-10T10:15:00Z', '2026-09-10T10:24:02Z'),
    ]);
    // An earlier check told the first scan: its copy is no news even so.
    expect(relayRepeats(rows, new Map([['told', new Set()], ['delivered', new Set(['delivered-copy'])]])))
      .toEqual(new Set(['told-copy', 'delivered']));
  });

  it('gives the news to no row of a pair stored together when the scan its silent row repeats was told before', () => {
    // Swiss Post told the round at an earlier check; the next brings DHL's row of it and a provider's copy.
    const rows = (told: string) => handedOver([
      scan('told', 'swiss-post', told, '2026-09-10T08:00:00Z', '2026-09-10T08:10:00Z'),
      scan('provider', 'unknown', 'out_for_delivery', '2026-09-10T08:00:17Z', '2026-09-10T09:10:00Z'),
      scan('earlier', 'dhl', 'out_for_delivery', '2026-09-10T08:00:17Z', '2026-09-10T09:10:00Z'),
    ]);
    const copies = new Map([['provider', new Set(['told'])]]);
    expect(relayRepeats(rows('out_for_delivery'), copies)).toEqual(new Set(['earlier']));
    // A scan in another stage was another step.
    expect(relayRepeats(rows('in_transit'), copies)).toEqual(new Set(['provider']));
  });

  it('names the routine scan beside a copy that alone tells a problem, however the two came', () => {
    // Chronopost holds the parcel as damaged in the second DPD tells it "on its way".
    const parcel = (tracking_events: object[]) => ({
      carrier: 'chronopost', carrier_data: { original_carrier: 'chronopost', active_tracking_carrier: 'dpd-de' }, tracking_events,
    });
    expect(relayRepeats(parcel([
      scan('held', 'chronopost', 'exception', '2026-10-26T11:31:22Z', '2026-10-26T11:51:00Z'),
      scan('on-its-way', 'dpd-de', 'in_transit', '2026-10-26T11:31:22Z', '2026-10-26T11:51:00Z'),
      // DPD's scan came first; Chronopost's problem is news when it comes.
      scan('missed', 'chronopost', 'failed_attempt', '2026-10-27T09:12:40Z', '2026-10-27T11:00:00Z'),
      scan('round', 'dpd-de', 'in_transit', '2026-10-27T09:12:40Z', '2026-10-27T10:00:00Z'),
      // A problem both tell stays the copy's to repeat.
      scan('damaged', 'chronopost', 'exception', '2026-10-28T08:00:12Z', '2026-10-28T09:00:00Z'),
      scan('damaged-scan', 'dpd-de', 'exception', '2026-10-28T08:00:12Z', '2026-10-28T09:00:00Z'),
      // Beside a customs scan or the delivery round, the problem is the news too.
      scan('refused', 'chronopost', 'exception', '2026-10-29T08:00:12Z', '2026-10-29T09:00:00Z'),
      scan('customs', 'dpd-de', 'customs', '2026-10-29T08:00:12Z', '2026-10-29T09:00:00Z'),
      scan('absent', 'chronopost', 'failed_attempt', '2026-10-30T15:20:41Z', '2026-10-30T16:00:00Z'),
      scan('out', 'dpd-de', 'out_for_delivery', '2026-10-30T15:20:41Z', '2026-10-30T16:00:00Z'),
    ]))).toEqual(new Set(['on-its-way', 'round', 'damaged', 'customs', 'out']));
  });
});

describe('lateScans', () => {
  it('names the earlier carrier\'s scans that reached the parcel after a later one was stored', () => {
    // A parcel Chronopost handed over to DPD Germany, then told a scan of its own late.
    const chronopost = (data: object, tracking_events: object[]) => ({ carrier: 'chronopost', carrier_data: data, tracking_events });
    const handoff = { original_carrier: 'chronopost', active_tracking_carrier: 'dpd-de' };
    const rows = [
      // The handoff's check stored both histories, older scans with newer ones.
      scan('sorted', 'chronopost', 'in_transit', '2026-10-08T09:00:00Z', '2026-10-08T14:30:00Z'),
      scan('received', 'dpd-de', 'in_transit', '2026-10-08T14:24:00Z', '2026-10-08T14:30:00Z'),
      scan('late', 'chronopost', 'in_transit', '2026-10-08T14:12:00Z', '2026-10-08T15:25:00Z'),
      // Newer than anything stored before it, and Peek's own rows date no scan.
      scan('added', 'app', 'pending', '2026-10-08T14:50:00Z', '2026-10-08T14:50:00Z'),
      scan('newer', 'chronopost', 'in_transit', '2026-10-08T14:40:00Z', '2026-10-08T15:25:00Z'),
      // The new carrier's own scans are never late.
      scan('depot', 'dpd-de', 'in_transit', '2026-10-08T14:20:00Z', '2026-10-08T16:25:00Z'),
    ];
    expect(lateScans(chronopost(handoff, rows))).toEqual(new Set(['late']));
    expect(lateScans(chronopost({}, rows))).toEqual(new Set());
    expect(lateScans({ carrier_data: handoff })).toEqual(new Set());
  });
});
