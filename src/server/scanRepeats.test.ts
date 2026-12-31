import { describe, expect, it } from 'vitest';
import { withEventPlaces } from './eventPlaces';
import { repeatedScans, type RepeatScan } from './scanRepeats';
import type { JsonObject } from './types';

/** Synthetic rows, `[id, time, stage, words, extra]`, served as a parcel's: each id with the row it is shown under. */
type Row = [id: string, time: string, stage: string, words: string, extra?: JsonObject];
const parcel = (rows: Row[]) => withEventPlaces({
  id: 'parcel', carrier: 'dhl', tracking_events: rows.map(([id, time, stage, words, extra]) => ({
    id, package_id: 'parcel', stage, description: words, location: 'Example Depot', occurred_at: `2026-12-20T${time}Z`,
    provider_event_id: `dhl:${id}`, point: null, recipient_action: null, ...extra,
  })),
}) as JsonObject & { tracking_events: JsonObject[] };
const served = (rows: Row[]) => parcel(rows).tracking_events;
const under = (rows: Row[]) => Object.fromEntries(served(rows).map(({ id, relay_of }) => [id, relay_of ?? null]));

describe('two rows of one minute and place that read as one line', () => {
  it('shows a scan told under two codes or in two languages once, whatever lies between the two', () => {
    // Both rows are the common "Delivered", which a reader of a third language would read twice.
    expect(under([
      ['one', '11:17:46', 'delivered', 'Delivered'],
      ['two', '11:17:58', 'delivered', 'The shipment has been successfully delivered'],
    ])).toEqual({ one: 'two', two: null });
    expect(under([
      ['one', '09:10:05', 'in_transit', 'Example words no rule reads'],
      ['between', '09:10:20', 'in_transit', 'Other example words'],
      ['two', '09:10:40', 'in_transit', 'Example words  no rule reads'],
    ])).toEqual({ one: 'two', between: null, two: null });
  });

  it('shows two wordings of a scan stored before the carrier was known once, as under its name', () => {
    const early = (id: string) => ({ provider_event_id: `unknown:${id}`, universal_provider: 'Ordertracker' });
    expect(under([
      ['one', '11:17:46', 'delivered', 'Delivered', early('one')],
      ['two', '11:17:58', 'delivered', 'The shipment has been successfully delivered', early('two')],
    ])).toEqual({ one: 'two', two: null });
  });

  it('keeps two scans of other places, minutes, words or carriers', () => {
    const first: Row = ['one', '11:17:46', 'in_transit', 'Arrived at Facility'];
    expect(under([first, ['two', '11:17:58', 'in_transit', 'Arrived at Facility', { location: 'Other Depot' }]])).toEqual({ one: null, two: null });
    expect(under([['one', '11:17:46', 'delivered', 'Delivered'], ['two', '11:18:10', 'delivered', 'The shipment has been successfully delivered']]))
      .toEqual({ one: null, two: null });
    expect(under([first, ['two', '11:17:58', 'in_transit', 'Departed from Facility']])).toEqual({ one: null, two: null });
    expect(under([first, ['two', '11:17:58', 'exception', 'Example of a damaged parcel']])).toEqual({ one: null, two: null });
  });

  it('shows the first scan in the same words under the one that moves the parcel on, never the other way', () => {
    expect(under([['one', '10:00:10', 'accepted', 'Example intake'], ['two', '10:00:40', 'in_transit', 'Example intake']])).toEqual({ one: 'two', two: null });
    expect(under([['one', '10:00:10', 'in_transit', 'Example intake'], ['two', '10:00:40', 'accepted', 'Example intake']])).toEqual({ one: null, two: null });
    expect(under([['one', '10:00:10', 'in_transit', 'Example step'], ['two', '10:00:40', 'out_for_delivery', 'Example step']])).toEqual({ one: null, two: null });
  });

  it('takes along what the older row has under it', () => {
    // An hour's repeats end in two rows of one instant and template: the run's top and the other wording are one line.
    const shown = under([
      ['old', '15:04:00', 'delivered', 'Delivered'],
      ['top', '15:40:10', 'delivered', 'Delivered'],
      ['other', '15:40:30', 'delivered', 'The shipment has been successfully delivered'],
    ]);
    expect(shown).toEqual({ old: 'other', top: 'other', other: null });
  });

  it('announces the first of the two alone, and none beside one stored before', () => {
    const scan = (id: string, time: string, description: string, extra: Partial<RepeatScan> = {}): RepeatScan => ({
      id, source: 'dhl', stage: 'delivered', description, location: '', at: Date.parse(`2026-12-20T${time}Z`), template: 'delivered', ...extra,
    });
    const pair = [scan('one', '11:17:46', 'Delivered'), scan('two', '11:17:58', 'Zugestellt')];
    expect(repeatedScans(pair)).toEqual(['two']);
    expect(repeatedScans(pair, new Set(['one', 'two']))).toEqual(['two']);
    expect(repeatedScans(pair, new Set(['one']))).toEqual(['one']);
    expect(repeatedScans([pair[0]!, scan('two', '11:18:01', 'Zugestellt')])).toEqual([]);
    expect(repeatedScans([pair[0]!, scan('two', '11:17:58', 'Zugestellt', { source: 'correos-spain' })])).toEqual([]);
  });
});

describe('a parcel announced more than once before anyone has it', () => {
  // The line its sender booked with, and the carrier that delivers it: both rows are the common "Shipment information received".
  const booked: Row = ['booked', '08:00:00', 'registered', 'Order placed',
    { provider_event_id: 'aliexpress:booked', location: 'Example City', occurred_at: '2026-12-18T08:00:00Z' }];
  const told: Row = ['told', '14:20:00', 'registered', 'The instruction data for this shipment have been provided by the sender to DHL electronically'];
  const taken: Row = ['taken', '18:00:00', 'accepted', 'Example intake'];

  it('shows two carriers\' announcements as one line, whatever lies between their times and places', () => {
    expect(under([booked, told, taken])).toEqual({ booked: 'told', told: null, taken: null });
    expect(under([booked, told])).toEqual({ booked: 'told', told: null });
  });

  it('shows one carrier\'s two wordings minutes apart as one line, with what each has under it', () => {
    expect(under([
      ['first', '14:20:00', 'registered', 'Shipment information received', { provider_event_id: 'yunexpress:first' }],
      ['again', '14:21:30', 'registered', 'Shipment information received', { provider_event_id: 'yunexpress:again' }],
      ['other', '14:26:00', 'registered', 'Parcel information received', { provider_event_id: 'yunexpress:other' }],
      taken,
    ])).toEqual({ first: 'other', again: 'other', other: null, taken: null });
  });

  it('keeps a label and the sender\'s data, and an announcement told once the parcel moved', () => {
    expect(under([['label', '14:10:00', 'registered', 'Label created'], told, taken])).toEqual({ label: null, told: null, taken: null });
    expect(under([['label', '14:10:00', 'registered', 'Label created'], booked, told])).toEqual({ label: null, booked: 'told', told: null });
    expect(under([booked, ['taken', '10:00:00', 'accepted', 'Example intake'], told])).toEqual({ booked: null, taken: null, told: null });
  });

  it('leaves Peek\'s own rows and registrations in words no rule reads', () => {
    const added: Row = ['added', '07:00:00', 'pending', 'Tracking added', { provider_event_id: 'app:added', occurred_at: '2026-12-17T07:00:00Z' }];
    expect(under([added, booked, told])).toEqual({ added: null, booked: 'told', told: null });
    expect(under([['words', '09:00:00', 'registered', 'Example words no rule reads'], booked, told])).toEqual({ words: null, booked: 'told', told: null });
  });

  it('keeps the shown line\'s own time over weeks, and says since when it was told', () => {
    // The older line sat, so the line says since that one's first row.
    const early = (id: string, day: string): Row => ['early-' + id, '08:00:00', 'registered', 'Order placed',
      { provider_event_id: `aliexpress:${id}`, occurred_at: `2026-11-${day}T08:00:00Z` }];
    const rows = served([early('one', '16'), early('two', '18'), told]);
    expect(rows.map(({ id, occurred_at, relay_of, first_of_run }) => [id, occurred_at, relay_of ?? null, first_of_run ?? null])).toEqual([
      ['early-one', '2026-11-16T08:00:00Z', 'told', null],
      ['early-two', '2026-11-18T08:00:00Z', 'told', 'early-one'],
      ['told', '2026-12-20T14:20:00Z', null, 'early-one'],
    ]);
    expect(rows[1]!.description).toBe('Order placed');
    // Told again an hour on or less, it says nothing of it; nor does a scan that moved on in its minute.
    const since = (list: Row[]) => served(list).flatMap(({ id, first_of_run }) => first_of_run ? [[id, first_of_run]] : []);
    const again = (time: string): Row => ['again', time, 'registered', 'Parcel information received', { provider_event_id: 'yunexpress:again' }];
    const once: Row = ['once', '08:00:00', 'registered', 'Shipment information received', { provider_event_id: 'yunexpress:once' }];
    expect(since([once, again('09:00:00')])).toEqual([]);
    expect(since([once, again('09:00:01')])).toEqual([['again', 'once']]);
    // The shown carrier told it itself before the other did: the oldest of them all says since when.
    const sat = (id: string, day: string): Row => [id, '08:00:00', 'registered', 'Shipment information received', { provider_event_id: `yunexpress:${id}`, occurred_at: `2026-12-${day}T08:00:00Z` }];
    expect(since([sat('sat', '10'), sat('sits', '12')])).toEqual([['sits', 'sat']]);
    expect(since([sat('sat', '10'), ['between', '08:00:00', 'registered', 'Order placed', { provider_event_id: 'aliexpress:between', occurred_at: '2026-12-11T08:00:00Z' }], sat('sits', '12')]))
      .toEqual([['sits', 'sat']]);
  });

  it('shows the one of two at one instant that the apps list first, in whichever order the rows are read', () => {
    const one: Row = ['one', '14:20:00', 'registered', 'Order placed', { provider_event_id: 'aliexpress:one' }];
    const two: Row = ['two', '14:20:00', 'registered', 'Shipment information received', { provider_event_id: 'yunexpress:two' }];
    expect([under([one, two]), under([two, one])]).toEqual([{ one: 'two', two: null }, { one: 'two', two: null }]);
  });

  it('announces each and marks the parcel\'s news as the later arrives', () => {
    const stored = (row: Row, stored_at: string): Row => [row[0], row[1], row[2], row[3], { ...row[4], stored_at }];
    expect(parcel([stored(booked, '2026-12-18T09:00:00Z'), stored(told, '2026-12-20T15:00:00Z')]).news_at).toBe('2026-12-20T15:00:00Z');
    const scan = (id: string, source: string, at: string): RepeatScan => ({ id, source, stage: 'registered', description: id, location: '',
      at: Date.parse(at), template: 'shipment_info_received' });
    expect(repeatedScans([scan('booked', 'aliexpress', '2026-12-18T08:00:00Z'), scan('told', 'dhl', '2026-12-20T14:20:00Z')])).toEqual([]);
    expect(repeatedScans([scan('booked', 'dhl', '2026-12-20T14:15:00Z'), scan('told', 'dhl', '2026-12-20T14:20:00Z')])).toEqual([]);
  });
});

describe('a scan told as one common scan in two stages', () => {
  // iMile's own words: both are the common "Arrived at facility".
  const imile = (id: string, time: string, stage: string, words: string, extra: JsonObject = {}): Row => [id, time, stage, words, { provider_event_id: `imile:${id}`, ...extra }];
  const received = imile('received', '10:15:40', 'accepted', 'Your order has been received.');
  const arrived = imile('arrived', '10:16:10', 'in_transit', 'Your order has arrived at Example Center');

  it('shows the first under the one that moves the parcel on within the minute after it', () => {
    expect(under([received, arrived])).toEqual({ received: 'arrived', arrived: null });
  });

  it('keeps two that are apart, step back, go past transit or come from two sources', () => {
    expect(under([received, imile('arrived', '10:16:50', 'in_transit', 'Your order has arrived at Example Center')])).toEqual({ received: null, arrived: null });
    expect(under([received, [...arrived.slice(0, 4), { ...arrived[4], location: 'Other Depot' }] as unknown as Row])).toEqual({ received: null, arrived: null });
    expect(under([imile('arrived', '10:15:40', 'in_transit', 'Your order has arrived at Example Center'), imile('received', '10:16:10', 'accepted', 'Your order has been received.')]))
      .toEqual({ arrived: null, received: null });
    expect(under([received, imile('arrived', '10:16:10', 'out_for_delivery', 'Your order has arrived at Example Center')])).toEqual({ received: null, arrived: null });
    expect(under([received, ['between', '10:15:55', 'in_transit', 'Example words no rule reads', { provider_event_id: 'imile:between' }], arrived]))
      .toEqual({ received: null, between: null, arrived: null });
  });

  it('shows both under one line when the forwarder\'s copies are on top', () => {
    // 4PX tells iMile's two scans in its own words, a stage on, at their seconds: each pair is served in iMile's words.
    const copy = (id: string, time: string, words: string): Row => [id, time, 'in_transit', words, { provider_event_id: `four-px:${id}` }];
    const rows = [received, arrived, copy('received-copy', '10:15:40', '【Example Center】received.'), copy('arrived-copy', '10:16:10', '【Example Center】arrived.')];
    const shown = (withEventPlaces({
      id: 'parcel', carrier: 'four-px', carrier_data: { original_carrier: 'four-px', active_tracking_carrier: 'imile' },
      tracking_events: rows.map(([id, time, stage, words, extra]) => ({
        id, package_id: 'parcel', stage, description: words, location: 'Example Center', occurred_at: `2026-12-20T${time}Z`,
        point: null, recipient_action: null, ...extra,
      })),
    }) as { tracking_events: JsonObject[] }).tracking_events.filter(({ relay_of }) => relay_of === undefined);
    expect(shown.map(({ occurred_at, description }) => [occurred_at, description]))
      .toEqual([['2026-12-20T10:16:10Z', 'Your order has arrived at Example Center']]);
  });

  it('keeps two copies in the same words that the carrier\'s own scans tell apart', () => {
    // 4PX writes one sentence, a stage on, for iMile's pickup and its receipt half a minute later.
    const copy = (id: string, time: string): Row => [id, time, 'in_transit', 'Example Center: parcel handled.', { provider_event_id: `four-px:${id}` }];
    const collected = imile('collected', '10:15:10', 'accepted', 'Shipment picked up');
    const shown = (rows: Row[]) => (withEventPlaces({
      id: 'parcel', carrier: 'four-px', carrier_data: { original_carrier: 'four-px', active_tracking_carrier: 'imile' },
      tracking_events: rows.map(([id, time, stage, words, extra]) => ({
        id, package_id: 'parcel', stage, description: words, location: 'Example Center', occurred_at: `2026-12-20T${time}Z`,
        point: null, recipient_action: null, ...extra,
      })),
    }) as { tracking_events: JsonObject[] }).tracking_events.filter(({ relay_of }) => relay_of === undefined).map(({ id, description }) => [id, description]);
    const copies = [copy('collected-copy', '10:15:10'), copy('received-copy', '10:15:40')];
    expect(shown([collected, received, ...copies])).toEqual([['collected-copy', 'Shipment picked up'], ['received-copy', 'Your order has been received.']]);
    expect(shown(copies)).toEqual([['received-copy', 'Example Center: parcel handled.']]);
  });

  it('announces both', () => {
    const scan = (id: string, stage: string, at: string): RepeatScan => ({ id, source: 'imile', stage, description: id, location: '',
      at: Date.parse(`2026-12-20T${at}Z`), template: 'arrived_facility' });
    expect(repeatedScans([scan('received', 'accepted', '10:15:10'), scan('arrived', 'in_transit', '10:15:40')])).toEqual([]);
  });
});

describe('one step a carrier tells twice within minutes', () => {
  // USPS's own words: its hub and the post office there each take the parcel in, and both are the common "Arrived at facility".
  const usps = (id: string, time: string, words: string, stage = 'in_transit', extra: JsonObject = {}): Row =>
    [id, time, stage, words, { provider_event_id: `usps:${id}`, ...extra }];
  const hub = usps('hub', '06:02:00', 'Arrived at USPS Facility');
  const office = usps('office', '06:13:00', 'Arrived at Post Office');

  it('shows the first under the one right after it, up to a quarter of an hour on', () => {
    expect(under([hub, office])).toEqual({ hub: 'office', office: null });
    expect(under([hub, usps('office', '06:17:00', 'Arrived at Post Office')])).toEqual({ hub: 'office', office: null });
    expect(under([hub, usps('office', '06:17:01', 'Arrived at Post Office')])).toEqual({ hub: null, office: null });
    // Its own words stay under the line, which says nothing of an hour that did not pass.
    expect(served([hub, office]).map(({ description, first_of_run }) => [description, first_of_run ?? null]))
      .toEqual([['Arrived at USPS Facility', null], ['Arrived at Post Office', null]]);
  });

  it('starts a line again a quarter of an hour after its first scan, however close the next ones come', () => {
    const later = usps('later', '06:24:00', 'Arrived at Hub');
    const last = usps('last', '06:33:00', 'Arrived at Post Office');
    expect(under([hub, office, later, last])).toEqual({ hub: 'office', office: null, later: 'last', last: null });
  });

  it('keeps two that another scan parts, at two places or none, or of two sources', () => {
    expect(under([hub, usps('between', '06:08:00', 'Example words no rule reads'), office])).toEqual({ hub: null, between: null, office: null });
    expect(under([hub, usps('between', '06:08:00', 'Example of a missed delivery', 'failed_attempt'), office])).toEqual({ hub: null, between: null, office: null });
    expect(under([hub, usps('office', '06:13:00', 'Arrived at Post Office', 'in_transit', { location: 'Other Depot' })])).toEqual({ hub: null, office: null });
    const nowhere = { location: null };
    expect(under([usps('hub', '06:02:00', 'Arrived at USPS Facility', 'in_transit', nowhere), usps('office', '06:13:00', 'Arrived at Post Office', 'in_transit', nowhere)]))
      .toEqual({ hub: null, office: null });
    expect(under([hub, usps('office', '06:13:00', 'Arrived at Post Office', 'in_transit', { provider_event_id: 'yunexpress:office' })])).toEqual({ hub: null, office: null });
  });

  it('keeps two hubs of one city, each named by its code', () => {
    const ekart = (id: string, time: string, words: string): Row => [id, time, 'in_transit', words, { provider_event_id: `ekart:${id}` }];
    const mother = ekart('mother', '06:02:00', 'Received at MotherHub_XYZ_RTM');
    expect(under([mother, ekart('local', '06:13:00', 'Received at SampleHub_XYZ_PL')])).toEqual({ mother: null, local: null });
    expect(under([mother, ekart('again', '06:13:00', 'Received at the MotherHub_XYZ_RTM')])).toEqual({ mother: 'again', again: null });
  });

  it('keeps two departures, attempts, customs steps, problems and deliveries', () => {
    for (const [stage, words] of [['in_transit', 'Departed USPS Facility'], ['failed_attempt', 'Notice Left'], ['customs', 'Inbound Into Customs'],
      ['exception', 'Held in Customs'], ['delivered', 'Delivered']] as const) {
      expect(under([usps('one', '06:02:00', words, stage), usps('two', '06:13:00', `${words}.`, stage)]), words).toEqual({ one: null, two: null });
    }
  });

  it('shows a round told again as one, with no place named', () => {
    const round = (id: string, time: string, words: string): Row => [id, time, 'out_for_delivery', words, { provider_event_id: `dhl-ecommerce-nl:${id}`, location: null }];
    expect(under([round('handed', '09:01:00', 'Handed over to the courier'), round('out', '09:04:00', 'Out for delivery with the courier')]))
      .toEqual({ handed: 'out', out: null });
  });

  it('announces each and marks the parcel\'s news as the later arrives', () => {
    const stored = (row: Row, stored_at: string): Row => [row[0], row[1], row[2], row[3], { ...row[4], stored_at }];
    expect(parcel([stored(hub, '2026-12-20T06:05:00Z'), stored(office, '2026-12-20T06:20:00Z')]).news_at).toBe('2026-12-20T06:20:00Z');
    const scan = (id: string, at: string): RepeatScan => ({ id, source: 'usps', stage: 'in_transit', description: id, location: 'Example Depot',
      at: Date.parse(`2026-12-20T${at}Z`), template: 'arrived_facility' });
    expect(repeatedScans([scan('hub', '06:02:00'), scan('office', '06:13:00')])).toEqual([]);
  });
});
