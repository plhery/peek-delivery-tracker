import { describe, expect, it } from 'vitest';
import { directHistory, providerCopies, providerCopyScans } from './providerCopies';

const scan = (id: string, source: string, occurredAt: string, extra: Record<string, unknown> = {}) => ({
  id, stage: 'in_transit', description: `Scan ${id}`, location: null, occurred_at: occurredAt,
  provider_event_id: `${source}:${id}`, ...extra,
});
const named = { universal_provider: 'ParcelsApp' };
const confirmed = { routing: { confirmed_carrier: 'posti' } };

describe('providerCopies', () => {
  it('leaves out a named provider row copying a confirmed carrier\'s scan, reworded, a zone away or minutes off', () => {
    const row = {
      carrier_data: confirmed,
      tracking_events: [
        scan('c1', 'posti', '2026-10-01T11:09:18Z'),
        scan('c2', 'posti', '2026-10-01T16:48:10Z', { stage: 'registered' }),
        scan('c3', 'posti', '2026-10-02T20:06:44Z', { stage: 'delivered' }),
        // An hour off to the minute, in its own words.
        scan('u1', 'unknown', '2026-10-01T12:09:00Z', { ...named, description: 'Your package is on its way' }),
        // Two minutes off, in the scan's stage.
        scan('u2', 'unknown', '2026-10-01T16:50:00Z', { ...named, stage: 'registered' }),
        // At the scan's minute, read as another stage.
        scan('u3', 'unknown', '2026-10-02T20:06:00Z', { ...named, stage: 'pending' }),
      ],
    };
    expect([...providerCopies(row)].sort()).toEqual(['u1', 'u2', 'u3']);
  });

  it('leaves out a provider\'s copy within an hour in the scan\'s words, alone or followed by its place, and only that', () => {
    const departed = { description: 'Departed  facility', location: 'NORTH HUB' };
    const row = {
      carrier_data: confirmed,
      tracking_events: [
        scan('c1', 'posti', '2026-10-23T06:07:00Z', departed),
        // The time the carrier first gave the departure, with the place after its words.
        scan('u1', 'unknown', '2026-10-23T05:39:00Z', { ...named, description: 'Departed Facility, North Hub', location: 'North Hub' }),
        // Later in the hour, in its words.
        scan('u2', 'unknown', '2026-10-23T07:00:00Z', { ...named, description: 'departed facility' }),
        // Other words, another stage, or over an hour away.
        scan('u3', 'unknown', '2026-10-23T05:40:00Z', { ...named, description: 'Departed facility early' }),
        scan('u4', 'unknown', '2026-10-23T05:41:00Z', { ...named, ...departed, stage: 'customs' }),
        scan('u5', 'unknown', '2026-10-23T07:08:00Z', { ...named, ...departed }),
      ],
    };
    expect(providerCopyScans(row)).toEqual(new Map([['u1', new Set(['c1'])], ['u2', new Set(['c1'])]]));
  });

  it('leaves out a provider\'s copy in the scan\'s words at its place up to three hours before it, and only that', () => {
    const departed = { description: 'Departed facility', location: 'NORTH HUB 00000' };
    const row = {
      carrier_data: confirmed,
      tracking_events: [
        scan('c1', 'posti', '2026-10-23T14:15:00Z', departed),
        // The time the carrier first gave the departure, at its place without the postcode.
        scan('u1', 'unknown', '2026-10-23T11:24:00Z', { ...named, description: 'Departed Facility, North Hub', location: 'North Hub' }),
        scan('u2', 'unknown', '2026-10-23T13:13:00Z', { ...named, ...departed }),
        // Over three hours before it, after it, at another place, with no place, or in other words.
        scan('u3', 'unknown', '2026-10-23T11:14:00Z', { ...named, ...departed }),
        scan('u4', 'unknown', '2026-10-23T15:16:00Z', { ...named, ...departed }),
        scan('u5', 'unknown', '2026-10-23T12:10:00Z', { ...named, description: 'Departed Facility, North Hubs', location: 'North Hubs' }),
        scan('u6', 'unknown', '2026-10-23T12:20:00Z', { ...named, description: 'Departed facility' }),
        scan('u7', 'unknown', '2026-10-23T12:30:00Z', { ...named, description: 'Arrived at facility', location: 'NORTH HUB 00000' }),
      ],
    };
    expect(providerCopyScans(row)).toEqual(new Map([['u1', new Set(['c1'])], ['u2', new Set(['c1'])]]));
  });

  it('leaves out a provider\'s copy of a USPS departure up to a day before it, as USPS re-dates one that far', () => {
    const departed = { description: 'Departed USPS Facility', location: 'EXAMPLE CITY DISTRIBUTION CENTER' };
    const arrived = { description: 'Arrived at USPS Facility', location: departed.location };
    const row = {
      carrier_data: { routing: { confirmed_carrier: 'usps' } },
      tracking_events: [
        scan('c1', 'usps', '2026-11-04T09:08:00Z', departed),
        scan('c2', 'usps', '2026-11-04T09:30:00Z', arrived),
        // The time USPS first gave the departure, ten and a half hours earlier, and a day earlier.
        scan('u1', 'unknown', '2026-11-03T22:34:00Z', { ...named, ...departed }),
        scan('u2', 'unknown', '2026-11-03T09:08:00Z', { ...named, ...departed }),
        // Over a day before it, or another USPS scan over three hours before it.
        scan('u3', 'unknown', '2026-11-03T09:07:00Z', { ...named, ...departed }),
        scan('u4', 'unknown', '2026-11-03T22:37:00Z', { ...named, ...arrived }),
      ],
    };
    expect(providerCopyScans(row)).toEqual(new Map([['u1', new Set(['c1'])], ['u2', new Set(['c1'])]]));
    // Another carrier's departure keeps the three hours.
    const other = {
      carrier_data: confirmed,
      tracking_events: [scan('c1', 'posti', '2026-11-04T09:08:00Z', departed), scan('u1', 'unknown', '2026-11-03T22:34:00Z', { ...named, ...departed })],
    };
    expect(providerCopyScans(other)).toEqual(new Map());
  });

  it('leaves out a provider\'s announcement within an hour of the carrier\'s, in any words, and no other step in other words', () => {
    const row = {
      carrier_data: confirmed,
      tracking_events: [
        scan('c1', 'posti', '2026-10-26T12:44:00Z', { stage: 'registered', description: 'Votre envoi sera bientôt transmis' }),
        scan('c2', 'posti', '2026-10-27T09:10:00Z', { description: 'Trip arrived' }),
        // The announcement in the provider's language.
        scan('u1', 'unknown', '2026-10-26T12:10:00Z', { ...named, stage: 'registered', description: 'Registered' }),
        // Over an hour away, another step in other words, or the next step of the carrier's in its stage.
        scan('u2', 'unknown', '2026-10-26T11:43:00Z', { ...named, stage: 'registered', description: 'Registered' }),
        scan('u3', 'unknown', '2026-10-26T13:20:00Z', { ...named, stage: 'in_transit', description: 'Accepted' }),
        scan('u4', 'unknown', '2026-10-27T08:51:00Z', { ...named, description: 'Bag added to trip' }),
      ],
    };
    expect(providerCopyScans(row)).toEqual(new Map([['u1', new Set(['c1'])]]));
  });

  it('keeps a provider\'s own step, the carrier\'s rows and every row without a confirmed carrier', () => {
    const events = [
      scan('c1', 'posti', '2026-10-01T11:09:18Z'),
      scan('c2', 'posti', '2026-10-03T09:00:00Z'),
      // Another leg's departure, in no stage or time of the carrier's scans.
      scan('u1', 'unknown', '2026-10-02T03:15:00Z', named),
      // An hour and a half away in the same stage, and three hours away in another.
      scan('u2', 'unknown', '2026-10-01T12:39:00Z', named),
      scan('u3', 'unknown', '2026-10-01T14:09:00Z', { ...named, stage: 'customs' }),
      // Peek's own row and a sighting at a scan's minute.
      scan('a1', 'app', '2026-10-01T11:09:00Z'),
      scan('o1', 'unknown', '2026-10-01T11:09:00Z', { ...named, observed: true }),
    ];
    expect(providerCopies({ carrier_data: confirmed, tracking_events: events })).toEqual(new Set());
    const copy = scan('u4', 'unknown', '2026-10-01T11:09:00Z', named);
    expect(providerCopies({ carrier_data: confirmed, tracking_events: [...events, copy] })).toEqual(new Set(['u4']));
    expect(providerCopies({ carrier_data: {}, tracking_events: [...events, copy] })).toEqual(new Set());
    expect(providerCopies({ carrier_data: { routing: { confirmed_carrier: 'unknown' } }, tracking_events: [...events, copy] }))
      .toEqual(new Set());
  });

  it('tells an unnamed provider row from a carrier\'s by the rows the carrier\'s answers held', () => {
    const events = [
      scan('c1', 'posti', '2026-10-01T11:09:18Z'),
      // A row the carrier's scan took over, and one stored before rows named their provider.
      scan('u1', 'unknown', '2026-10-01T15:09:18Z'),
      scan('u2', 'unknown', '2026-10-01T12:09:00Z'),
      scan('c2', 'posti', '2026-10-02T09:00:00Z'),
    ];
    // Without the carrier's history, neither can be told from the carrier's.
    expect(providerCopies({ carrier_data: confirmed, tracking_events: events })).toEqual(new Set());
    const history = { from: '2026-10-01T11:09:18.000Z', to: '2026-10-02T09:00:00.000Z', held: ['unknown:u1'] };
    expect(providerCopies({ carrier_data: { ...confirmed, direct_history: history }, tracking_events: events }))
      .toEqual(new Set(['u2']));
    // Outside the time the carrier's answers covered, an unnamed row stays.
    const before = scan('u3', 'unknown', '2026-10-01T10:09:00Z');
    expect(providerCopies({ carrier_data: { ...confirmed, direct_history: history }, tracking_events: [...events, before] }))
      .toEqual(new Set(['u2']));
  });

  it('leaves out a provider\'s other rows of the minute it read a zone away, and only those', () => {
    // Swiss Post dates a London office's departure on Swiss time; ParcelsApp tells it on London's, twice.
    const events = [
      scan('c1', 'swiss-post', '2026-10-16T15:27:00Z', { description: 'Arrival at the processing point' }),
      scan('c2', 'swiss-post', '2026-10-16T15:57:00Z', { description: 'The consignment has left the border point' }),
      scan('u1', 'unknown', '2026-10-16T16:57:00Z', { ...named, description: 'Departure from office of exchange' }),
      scan('u2', 'unknown', '2026-10-16T16:57:00Z', { ...named, stage: 'pending', description: 'Item has passed a checkpoint' }),
      // Another provider's row of that minute, and the provider's row of another minute, stay.
      scan('u3', 'unknown', '2026-10-16T16:57:00Z', { universal_provider: '17TRACK', stage: 'customs' }),
      scan('u4', 'unknown', '2026-10-16T16:58:00Z', { ...named, stage: 'customs' }),
    ];
    const carrierData = { routing: { confirmed_carrier: 'landmark-global' } };
    expect([...providerCopies({ carrier_data: carrierData, tracking_events: events })].sort()).toEqual(['u1', 'u2']);
    // A copy also close to a carrier's scan keeps the carrier's clock: the provider's other rows of its minute stay.
    const near = scan('c3', 'swiss-post', '2026-10-16T16:50:00Z');
    expect([...providerCopies({ carrier_data: carrierData, tracking_events: [...events, near] })].sort()).toEqual(['u1']);
  });

  it('leaves out a provider\'s twin of its copy, in its words, place and stage whole hours from it, and its rows of that minute', () => {
    // ParcelsApp tells a posting at the carrier's minute, and again on the posting office's wall clock read as UTC.
    const events = [
      scan('c1', 'correos-chile', '2026-10-08T00:12:00Z', { description: 'Dispatched', location: 'Origin' }),
      scan('u1', 'unknown', '2026-10-08T00:12:00Z', { ...named, stage: 'accepted', description: 'Posting', location: 'Office 1' }),
      scan('u2', 'unknown', '2026-10-07T21:12:00Z', { ...named, stage: 'accepted', description: 'Posting', location: 'Office 1' }),
      scan('u3', 'unknown', '2026-10-07T21:12:00Z', { ...named, stage: 'accepted', description: 'Item posted', location: 'Country' }),
      // 90 minutes away, in other words, at another place or in another stage, a provider's row is no twin.
      scan('u4', 'unknown', '2026-10-07T22:42:00Z', { ...named, stage: 'accepted', description: 'Posting', location: 'Office 1' }),
      scan('u5', 'unknown', '2026-10-07T19:12:00Z', { ...named, stage: 'accepted', description: 'Posting', location: 'Office 2' }),
      scan('u6', 'unknown', '2026-10-07T18:12:00Z', { ...named, stage: 'customs', description: 'Posting', location: 'Office 1' }),
      // Another provider's row of the twin's minute stays.
      scan('u7', 'unknown', '2026-10-07T21:12:00Z', { universal_provider: '17TRACK', stage: 'accepted', description: 'Posted' }),
    ];
    const row = { carrier_data: { routing: { confirmed_carrier: 'correos-chile' } }, tracking_events: events };
    expect([...providerCopies(row)].sort()).toEqual(['u1', 'u2', 'u3']);
    // Each repeats the carrier's scan its copy repeats.
    expect(providerCopyScans(row)).toEqual(new Map([['u1', new Set(['c1'])], ['u2', new Set(['c1'])], ['u3', new Set(['c1'])]]));
  });

  it('leaves out a provider\'s row, in any stage, by the shift its copy at the same place shows from the carrier\'s scans', () => {
    // 17TRACK tells the departure three hours early, and the export-unit scan before it on the same clock, as information received.
    const events = [
      scan('c1', 'correos-chile', '2026-10-08T14:18:00Z', { description: 'Ready to leave', location: 'Airport' }),
      scan('c2', 'correos-chile', '2026-10-08T23:28:00Z', { description: 'Left the country', location: 'Airport' }),
      scan('u1', 'unknown', '2026-10-08T20:28:00Z', { universal_provider: '17TRACK', description: 'In transfer', location: 'CL' }),
      scan('u2', 'unknown', '2026-10-08T11:18:00Z', { universal_provider: '17TRACK', stage: 'registered', location: 'CL' }),
      // Another shift, at that place or another, or another provider is no reading of that clock.
      scan('u3', 'unknown', '2026-10-08T12:18:00Z', { universal_provider: '17TRACK', stage: 'registered', location: 'CL' }),
      scan('u4', 'unknown', '2026-10-08T11:19:00Z', { universal_provider: '17TRACK', stage: 'registered', location: 'BR' }),
      scan('u5', 'unknown', '2026-10-08T11:20:00Z', { ...named, stage: 'registered', location: 'CL' }),
    ];
    const row = { carrier_data: { routing: { confirmed_carrier: 'correos-chile' } }, tracking_events: events };
    expect([...providerCopies(row)].sort()).toEqual(['u1', 'u2']);
    // A copy also close to a carrier's scan shows no shift.
    const near = scan('c3', 'correos-chile', '2026-10-08T20:30:00Z');
    expect([...providerCopies({ ...row, tracking_events: [...events, near] })].sort()).toEqual(['u1']);
  });

  it('leaves out a provider\'s copy of a scan the carrier dated by its day, showing the scan\'s wall clock in its words', () => {
    // YunExpress gives the scan a wall clock in no zone; the provider dates it on Shanghai's clock.
    const day = scan('c2', 'yunexpress', '2026-10-11T00:00:01Z', { local_time: '2026-10-11T18:20:00', description: 'Sorted' });
    const events = [scan('c1', 'yunexpress', '2026-10-11T00:00:00Z', { time: '2026-10-11T08:00:00+08:00' }), day,
      scan('u1', 'unknown', '2026-10-11T10:20:00Z', { ...named, description: 'Sorted' }),
      // Other words, or a time that is no zone's reading of the clock, stay.
      scan('u2', 'unknown', '2026-10-11T10:20:00Z', { ...named, description: 'Departed' }),
      scan('u3', 'unknown', '2026-10-11T10:27:00Z', { ...named, description: 'Sorted' })];
    expect(providerCopies({ carrier_data: { routing: { confirmed_carrier: 'yunexpress' } }, tracking_events: events }))
      .toEqual(new Set(['u1']));
  });

  it('leaves out a provider\'s copy of a scan the carrier dated by its day alone, at the start of that day in its words', () => {
    // FedEx dates a pickup by its day alone; Track123 dates its copy at midnight on the town's clock.
    const track123 = { universal_provider: 'Track123', stage: 'accepted', description: 'Picked up' };
    const events = [
      scan('c1', 'fedex', '2026-11-10T21:09:00Z', { stage: 'registered', time: '2026-11-10T15:09:00-06:00' }),
      scan('c2', 'fedex', '2026-11-10T21:09:01Z', { stage: 'accepted', description: 'Picked up', local_time: '2026-11-10' }),
      scan('u1', 'unknown', '2026-11-10T06:00:00Z', { ...track123, location: 'MOKENA, IL, US', local_time: '2026-11-10T00:00:00' }),
      // Another day's start, another time of the day, other words or another stage stay.
      scan('u2', 'unknown', '2026-11-11T06:00:00Z', { ...track123, local_time: '2026-11-11T00:00:00' }),
      scan('u3', 'unknown', '2026-11-10T14:00:00Z', { ...track123, local_time: '2026-11-10T08:00:00' }),
      scan('u4', 'unknown', '2026-11-10T06:00:00Z', { ...track123, description: 'Departed', local_time: '2026-11-10T00:00:00' }),
      scan('u5', 'unknown', '2026-11-10T06:00:00Z', { ...track123, stage: 'in_transit', local_time: '2026-11-10T00:00:00' }),
    ];
    const row = { carrier_data: { routing: { confirmed_carrier: 'fedex' } }, tracking_events: events };
    expect(providerCopyScans(row)).toEqual(new Map([['u1', new Set(['c2'])]]));
  });

  it('leaves out a provider\'s copy dated by the same day alone, in the words and stage of the carrier\'s', () => {
    // USPS dates its label by the day alone; ParcelsApp's copy of it is dated by that day alone too.
    const parcelsApp = { universal_provider: 'ParcelsApp', stage: 'registered', description: 'Shipping Label Created' };
    const events = [
      scan('c1', 'usps', '2026-11-20T00:00:00Z', { stage: 'registered', description: 'Shipping Label Created', local_time: '2026-11-20' }),
      scan('c2', 'usps', '2026-11-21T14:05:00Z', { stage: 'accepted', description: 'USPS in possession of item', time: '2026-11-21T09:05:00-05:00' }),
      scan('u1', 'unknown', '2026-11-20T00:00:01Z', { ...parcelsApp, local_time: '2026-11-20' }),
      // Another day, or other words, stay.
      scan('u2', 'unknown', '2026-11-21T00:00:00Z', { ...parcelsApp, local_time: '2026-11-21' }),
      scan('u3', 'unknown', '2026-11-20T00:00:02Z', { ...parcelsApp, description: 'Pre-Shipment Info Sent', local_time: '2026-11-20' }),
    ];
    const row = { carrier_data: { routing: { confirmed_carrier: 'usps' } }, tracking_events: events };
    expect(providerCopyScans(row)).toEqual(new Map([['u1', new Set(['c1'])]]));
  });

  it('keeps a provider\'s scan beside a scan the carrier dated by its day alone, which the sync timed after it', () => {
    // 17TRACK times the label; FedEx dates its pickup by the day, which the sync puts a second after the label.
    const events = [
      scan('c1', 'fedex', '2026-11-10T21:09:01Z', { stage: 'accepted', description: 'Picked up', local_time: '2026-11-10' }),
      scan('u1', 'unknown', '2026-11-10T21:09:00Z', { universal_provider: '17TRACK', stage: 'registered', description: 'Shipping label created' }),
      scan('u2', 'unknown', '2026-11-10T22:09:01Z', { universal_provider: '17TRACK', stage: 'accepted', description: 'Picked up at origin' }),
      scan('u3', 'unknown', '2026-11-10T21:20:00Z', { universal_provider: '17TRACK', stage: 'accepted', description: 'Picked up' }),
    ];
    const row = { carrier_data: { routing: { confirmed_carrier: 'fedex' } }, tracking_events: events };
    expect(providerCopyScans(row)).toEqual(new Map());
  });

  it('leaves out a provider\'s rows dated by their day alone in a stage the carrier scanned that day as often or more', () => {
    // Japan Post times its posting and export steps; ParcelsApp gives each its day alone, at midnight and a counter.
    const parcelsApp = (id: string, occurredAt: string, stage: string, day: string) =>
      scan(id, 'unknown', occurredAt, { ...named, stage, description: `Step ${id}`, local_time: day });
    const timed = (id: string, occurredAt: string, stage: string, local: string) =>
      scan(id, 'japan-post', occurredAt, { stage, time: occurredAt, local_time: local });
    const events = [
      timed('c1', '2026-11-14T07:10:00Z', 'accepted', '2026-11-14T16:10:00'),
      timed('c2', '2026-11-15T03:19:00Z', 'in_transit', '2026-11-15T12:19:00'),
      timed('c3', '2026-11-15T03:20:00Z', 'in_transit', '2026-11-15T12:20:00'),
      // The provider's pre-advice, a stage the carrier did not scan that day, and a day it did not scan, stay.
      parcelsApp('u1', '2026-11-14T00:00:00Z', 'registered', '2026-11-14'),
      parcelsApp('u2', '2026-11-14T00:00:01Z', 'accepted', '2026-11-14'),
      parcelsApp('u3', '2026-11-15T00:00:00Z', 'in_transit', '2026-11-15'),
      parcelsApp('u4', '2026-11-15T00:00:01Z', 'in_transit', '2026-11-15'),
      parcelsApp('u5', '2026-11-16T00:00:00Z', 'in_transit', '2026-11-16'),
    ];
    const row = { carrier_data: { routing: { confirmed_carrier: 'japan-post' } }, tracking_events: events };
    expect(providerCopyScans(row)).toEqual(new Map([
      ['u2', new Set(['c1'])], ['u3', new Set(['c2', 'c3'])], ['u4', new Set(['c2', 'c3'])],
    ]));
    // More of the provider's rows in a stage that day than the carrier's scans: one is a step of its own, so all stay.
    const more = [...events, parcelsApp('u6', '2026-11-14T00:00:02Z', 'accepted', '2026-11-14')];
    expect([...providerCopies({ ...row, tracking_events: more })].sort()).toEqual(['u3', 'u4']);
    // A carrier's scan dated by its day alone has no time of day to tell the provider's from.
    const untimed = events.map((event) => event.id === 'c1' ? { ...event, time: undefined, local_time: '2026-11-14' } : event);
    expect(providerCopies({ ...row, tracking_events: untimed }).has('u2')).toBe(false);
  });

  it('leaves out a provider\'s copy at the time the carrier first gave a scan it re-dated since', () => {
    // USPS moves a departure on; 17TRACK keeps the time USPS first gave it.
    const track = (id: string, occurredAt: string, stage = 'in_transit') =>
      scan(id, 'unknown', occurredAt, { universal_provider: '17TRACK', stage, description: `Track ${id}` });
    const row = (moved: string) => ({
      carrier_data: { routing: { confirmed_carrier: 'usps' } },
      tracking_events: [
        scan('c1', 'usps', moved, { retimed_from: '2026-11-19T02:10:00-07:00' }),
        scan('c2', 'usps', '2026-11-18T08:00:00Z'),
        track('u1', '2026-11-19T09:10:00Z'),
        // Another stage at that minute, and a row the re-dating's hours from another scan, stay.
        track('u2', '2026-11-19T09:10:00Z', 'out_for_delivery'),
        track('u3', '2026-11-18T04:00:00Z', 'customs'),
      ],
    });
    expect(providerCopyScans(row('2026-11-19T13:26:00Z'))).toEqual(new Map([['u1', new Set(['c1'])]]));
    // Moved on whole hours, the copy still shows no zone the provider read the carrier's other scans in.
    expect(providerCopyScans(row('2026-11-19T13:10:00Z'))).toEqual(new Map([['u1', new Set(['c1'])]]));
  });

  it('reads the day of a carrier\'s scan from its own offset when it has no local time', () => {
    // Poczta Polska gives its time with its offset; ParcelsApp gives the scans of that day their day alone.
    const parcelsApp = (id: string, occurredAt: string, stage: string, day: string) =>
      scan(id, 'unknown', occurredAt, { ...named, stage, description: `Step ${id}`, local_time: day });
    const events = [
      scan('c1', 'poczta-polska', '2026-11-09T15:25:08Z', { stage: 'accepted', time: '2026-11-09T16:25:08+01:00' }),
      scan('c2', 'poczta-polska', '2026-11-11T01:19:19Z', { time: '2026-11-11T02:19:19+01:00' }),
      // A time in UTC alone tells no wall clock's day: 23:30 UTC is the next day in Warsaw.
      scan('c3', 'poczta-polska', '2026-11-12T23:30:00Z', { time: '2026-11-12T23:30:00Z' }),
      parcelsApp('u1', '2026-11-09T00:00:00Z', 'accepted', '2026-11-09'),
      parcelsApp('u2', '2026-11-11T00:00:00Z', 'in_transit', '2026-11-11'),
      parcelsApp('u3', '2026-11-13T00:00:00Z', 'in_transit', '2026-11-13'),
    ];
    const row = { carrier_data: { routing: { confirmed_carrier: 'poczta-polska' } }, tracking_events: events };
    expect(providerCopyScans(row)).toEqual(new Map([['u1', new Set(['c1'])], ['u2', new Set(['c2'])]]));
  });

  it('leaves out a provider\'s copy whole hours from a carrier\'s scan to its second, in any stage and words', () => {
    // ParcelsApp reads a Japanese scan an hour off, as another stage, with a Chinese line added.
    const events = [
      scan('c1', 'ecms-express', '2026-10-21T11:46:56Z', { stage: 'accepted', description: 'Arrived at origin facility.', location: 'NRT' }),
      scan('c2', 'ecms-express', '2026-10-22T15:00:00Z', { stage: 'customs' }),
      scan('u1', 'unknown', '2026-10-21T12:46:56Z', { ...named, description: 'Arrived at origin facility. 已到达', location: 'Narita' }),
      // Three hours away at another second, or a minute's first second hours from a scan on one, is no proof of a
      // reading on another clock: a provider's own step (a delivery office's notice, the out-for-delivery round) stays.
      scan('u2', 'unknown', '2026-10-21T14:46:13Z', named),
      scan('u3', 'unknown', '2026-10-22T17:00:00Z', named),
      scan('u4', 'unknown', '2026-10-21T13:16:56Z', named),
    ];
    const row = { carrier_data: { routing: { confirmed_carrier: 'ecms-express' } }, tracking_events: events };
    expect(providerCopyScans(row)).toEqual(new Map([['u1', new Set(['c1'])]]));
  });

  it('leaves out a provider\'s copy of a scan dated by its day at that scan\'s second or at its wall clock read as UTC', () => {
    const events = [
      scan('c1', 'paack', '2026-10-07T00:00:00Z', { stage: 'registered', description: 'Created', local_time: '2026-10-07T12:09:07' }),
      scan('c2', 'mailamericas', '2026-10-14T00:00:00Z', { description: 'In transit to the airport', local_time: '2026-10-14T11:30:00' }),
      scan('c3', 'mrw', '2026-10-13T00:00:00Z', { stage: 'registered', description: 'Pendiente de recoger', local_time: '2026-10-13T15:14:00' }),
      // An hour off at the wall clock's second, in its own words and stage.
      scan('u1', 'unknown', '2026-10-07T11:09:07Z', { stage: 'accepted', description: 'Shipment registered' }),
      // The wall clock read as UTC, in the scan's stage and other words.
      scan('u2', 'unknown', '2026-10-14T11:30:00Z', { description: 'On the way to the airport' }),
      // The scan's words a zone away, with no stage of its own.
      scan('u3', 'unknown', '2026-10-13T13:14:00Z', { stage: 'pending', description: 'Pendiente de recoger' }),
      // The delivery company's own notice three seconds before, a step of another stage at the wall clock read as
      // UTC, and a sorting scan an hour after a wall clock with no seconds, stay.
      scan('u4', 'unknown', '2026-10-07T12:09:04Z', { stage: 'registered', description: 'We are expecting your parcel' }),
      scan('u5', 'unknown', '2026-10-14T11:30:00Z', { stage: 'customs', description: 'Customs' }),
      scan('u6', 'unknown', '2026-10-14T12:30:16Z', { description: 'Received by sorting center' }),
    ].map((event) => ({ ...event, ...named }));
    expect([...providerCopies({ carrier_data: confirmed, tracking_events: events })].sort()).toEqual(['u1', 'u2', 'u3']);
  });

  it('leaves out a provider\'s row, at any place, by the shift its copies show', () => {
    // ParcelsApp reads Pitney Bowes's customs scans an hour late; its clearance has no place, and the carrier's
    // scan of it is read as another stage. It reads the depot's sorting scan on the same clock.
    const events = [
      scan('c1', 'pitney-bowes', '2026-10-21T07:55:00Z', { stage: 'customs', description: 'Customs Clearance', location: 'IT' }),
      scan('c2', 'pitney-bowes', '2026-10-22T10:42:00Z', { description: 'B2C ClearanceStatus4', location: 'NL' }),
      scan('c3', 'pitney-bowes', '2026-10-23T09:00:00Z', { description: 'Sorted', location: 'NL' }),
      scan('u1', 'unknown', '2026-10-21T08:55:00Z', { ...named, stage: 'customs', description: 'Customs Import submitted' }),
      scan('u2', 'unknown', '2026-10-22T11:42:00Z', { ...named, stage: 'customs', description: 'Customs Import cleared' }),
      scan('u5', 'unknown', '2026-10-23T10:00:00Z', { ...named, stage: 'customs', location: 'Venlo' }),
      // Another shift, with no place or at one, or another provider's row at that shift, stays: a step of its own.
      scan('u3', 'unknown', '2026-10-22T12:42:00Z', { ...named, stage: 'customs' }),
      scan('u6', 'unknown', '2026-10-23T11:00:00Z', { ...named, stage: 'customs', location: 'Venlo' }),
      scan('u4', 'unknown', '2026-10-22T11:42:00Z', { universal_provider: '17TRACK', stage: 'customs' }),
    ];
    const row = { carrier_data: { routing: { confirmed_carrier: 'pitney-bowes' } }, tracking_events: events };
    expect(providerCopyScans(row)).toEqual(new Map([['u1', new Set(['c1'])], ['u2', new Set(['c2'])], ['u5', new Set(['c3'])]]));
  });

  it('leaves out a provider\'s row that tells a scan up to a day later, a customs step up to three, one to one', () => {
    const words = (description: string, extra: Record<string, unknown> = {}) => ({ description, ...extra });
    const row = {
      carrier_data: confirmed,
      tracking_events: [
        scan('c1', 'posti', '2026-12-05T05:57:00Z', words('Departed origin')),
        scan('c2', 'posti', '2026-12-09T20:04:32Z', words('Cleared', { stage: 'customs' })),
        scan('c3', 'posti', '2026-12-10T08:00:00Z', words('Sorted')),
        scan('u1', 'unknown', '2026-12-05T07:37:02Z', { ...named, ...words('Departed origin') }),
        scan('u2', 'unknown', '2026-12-12T12:36:34Z', { ...named, ...words('cleared', { stage: 'customs' }) }),
        scan('c4', 'posti', '2026-12-11T09:00:00Z', words('Out with the driver', { stage: 'out_for_delivery' })),
        // The next day's round, a second row for a scan the provider tells already, and one over a day later.
        scan('u5', 'unknown', '2026-12-12T07:30:00Z', { ...named, ...words('Out with the driver', { stage: 'out_for_delivery' }) }),
        scan('u3', 'unknown', '2026-12-05T17:20:00Z', { ...named, ...words('Departed origin') }),
        scan('u4', 'unknown', '2026-12-11T08:01:00Z', { ...named, ...words('Sorted') }),
        // No provider named.
        scan('u6', 'unknown', '2026-12-10T10:30:00Z', words('Sorted')),
      ],
    };
    expect(providerCopyScans(row)).toEqual(new Map([['u1', new Set(['c1'])], ['u2', new Set(['c2'])]]));
  });

  it('leaves out a problem told up to two days later without the carrier\'s comment in brackets, each row for its own scan', () => {
    const problem = (id: string, at: string, comment = '', extra: Record<string, unknown> = {}) => scan(
      id, id.startsWith('c') ? 'posti' : 'unknown', `2026-12-${at}:00Z`,
      { ...(id.startsWith('c') ? {} : named), stage: 'exception', description: `Incomplete address${comment}`, ...extra },
    );
    const row = {
      carrier_data: confirmed,
      tracking_events: [
        problem('c1', '10T13:00', ' (No house number)'), problem('c2', '11T13:00', ' (No house number)'),
        // Nearest to c2 both: the first can tell c1 instead.
        problem('u1', '12T03:16'), problem('u2', '13T05:01'),
        // Over two days later, and one with a comment of its own.
        problem('c3', '15T13:00', ' (Closed)'), problem('u3', '17T13:01'), problem('u4', '16T09:20', ' (Moved)'),
      ],
    };
    expect(providerCopyScans(row)).toEqual(new Map([['u1', new Set(['c1'])], ['u2', new Set(['c2'])]]));
  });

  it('leaves out the later rows whatever their place once the provider tells three of the scans so', () => {
    // ParcelsApp dates SkyPostal's scans when its hub sends them on, and places them at that hub.
    const told = (n: number) => [
      scan(`c${n}`, 'posti', `2026-12-1${n}T06:00:00Z`, { description: `Step ${n}`, location: `TOWN ${n}` }),
      scan(`u${n}`, 'unknown', `2026-12-1${n}T10:2${n}:00Z`, { ...named, description: `Step ${n}`, location: 'Hub (HUB), Bogota, CO' }),
    ];
    const row = (steps: number[]) => ({ carrier_data: confirmed, tracking_events: steps.flatMap(told) });
    expect([...providerCopies(row([1, 2]))]).toEqual([]);
    expect([...providerCopies(row([1, 2, 3]))]).toEqual(['u1', 'u2', 'u3']);
  });
});

describe('directHistory', () => {
  it('keeps the time a carrier\'s dated scans cover and the universal rows they hold, with the earlier answers\'', () => {
    const scans = [
      scan('c1', 'posti', '2026-10-01T11:09:18Z'),
      scan('c2', 'posti', '2026-10-02T09:00:00Z'),
      scan('c3', 'posti', '2026-10-02T10:00:00Z', { raw_data: { observed_without_provider_timestamp: true } }),
    ];
    const persisted = [{ ...scans[0], provider_event_id: 'unknown:u1' }, scans[1], scans[2]];
    const previous = { from: '2026-09-30T08:00:00.000Z', to: '2026-10-01T11:09:18.000Z', held: ['unknown:u0', 'unknown:gone'] };
    const stored = [{ provider_event_id: 'unknown:u0' }, { provider_event_id: 'unknown:u1' }];
    expect(directHistory(scans, persisted, previous, stored)).toEqual({
      from: '2026-09-30T08:00:00.000Z', to: '2026-10-02T09:00:00.000Z', held: ['unknown:u0', 'unknown:u1'],
    });
    expect(directHistory(scans, persisted, undefined, stored)).toEqual({
      from: '2026-10-01T11:09:18.000Z', to: '2026-10-02T09:00:00.000Z', held: ['unknown:u1'],
    });
  });

  it('is none for a check that stores no carrier\'s dated scan', () => {
    const universal = [scan('u1', 'unknown', '2026-10-01T11:09:18Z', named), scan('a1', 'app', '2026-10-01T10:00:00Z')];
    expect(directHistory(universal, universal, undefined, [])).toBeNull();
    expect(directHistory([], [], { from: '2026-10-01T00:00:00Z', to: '2026-10-02T00:00:00Z', held: [] }, [])).toBeNull();
  });
});
