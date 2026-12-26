import { describe, expect, it } from 'vitest';
import { withEventPlaces } from './eventPlaces';
import type { JsonObject } from './types';

const scan = (stage: string, occurred_at: string) => ({
  id: `e-${stage}`, package_id: 'p1', stage, description: stage, location: null, occurred_at, provider_event_id: `swiss-post:${stage}`,
});

/** A Swiss Post parcel, the carrier's clock Zurich's. */
function row(fields: JsonObject = {}): JsonObject {
  return {
    id: 'p1', carrier: 'swiss-post', tracking_number: 'TEST00000001', expected_delivery: null, archived_at: null,
    carrier_data: {}, tracking_events: [scan('in_transit', '2026-11-19T15:00:00Z')], ...fields,
  };
}

const served = (fields: JsonObject = {}) => withEventPlaces(row(fields)).delivery_round_ends_at;
const dayOver = (fields: JsonObject = {}) => withEventPlaces(row(fields)).delivery_round_over_at;
const out = (occurredAt: string) => [scan('in_transit', '2026-11-19T15:00:00Z'), scan('out_for_delivery', occurredAt)];

describe('delivery_round_ends_at', () => {
  it('ends the round with the day of the scan that took the parcel out, on the carrier\'s clock', () => {
    // 07:10 in Zurich on the 20th: the round is over at Zurich's midnight.
    expect(served({ tracking_events: out('2026-11-20T06:10:00Z') })).toBe('2026-11-21T00:00:00+01:00');
    // 00:30 on the 21st in Zurich, still the 20th in UTC: the round is the 21st's.
    expect(served({ tracking_events: out('2026-11-20T23:30:00Z') })).toBe('2026-11-22T00:00:00+01:00');
    // The round's day ends with it.
    expect(dayOver({ tracking_events: out('2026-11-20T06:10:00Z') })).toBe('2026-11-21T00:00:00+01:00');
  });

  it('reads the day on the clock the carrier declared, not UTC\'s', () => {
    // 22:00 on the 20th in New York, the 21st in UTC.
    expect(served({ carrier_data: { timezone: 'America/New_York' }, tracking_events: out('2026-11-21T03:00:00Z') }))
      .toBe('2026-11-21T00:00:00-05:00');
  });

  it('ends the round on the clock of the place the scan names, not on a forwarder\'s home clock', () => {
    // JCEX keeps China's clock: its round out of a Virginia depot at 06:33 New York time ends at New York's midnight.
    const jcex = (location: string, fields: JsonObject = {}) => withEventPlaces(row({ carrier: 'jcex', ...fields, tracking_events: [
      { ...scan('in_transit', '2026-11-29T03:54:00Z'), provider_event_id: 'jcex:transit', location },
      { ...scan('out_for_delivery', '2026-11-29T11:33:00Z'), provider_event_id: 'jcex:ofd', location },
    ] }));
    expect(jcex('Richmond, VA, US', { carrier_data: { destination_country: 'US' } }).delivery_round_ends_at).toBe('2026-11-30T00:00:00-05:00');
    expect(jcex('Richmond, VA, US').delivery_round_over_at).toBe('2026-11-30T00:00:00-05:00');
    // A place outside the parcel's destination is no clock for its round: the carrier's stays.
    expect(jcex('Richmond, VA, US', { carrier_data: { destination_country: 'CA' } }).delivery_round_ends_at).toBe('2026-11-30T00:00:00+08:00');
    // Without a place, the carrier's clock.
    expect(jcex('').delivery_round_ends_at).toBe('2026-11-30T00:00:00+08:00');
    // XYL's round in France at 16:50 China time, 09:50 in Paris.
    expect(withEventPlaces(row({ carrier: 'xyl-ships', carrier_data: { destination_country: 'FR' }, tracking_events: [
      { ...scan('in_transit', '2026-11-28T06:00:00Z'), provider_event_id: 'xyl-ships:hub', location: 'Lyon, FR' },
      { ...scan('out_for_delivery', '2026-11-29T08:50:00Z'), provider_event_id: 'xyl-ships:ofd', location: 'Lyon, FR' },
    ] })).delivery_round_ends_at).toBe('2026-11-30T00:00:00+01:00');
  });

  it('reads a round placed by its country alone on the clock of the newest town there, or the country\'s', () => {
    // JS Express names only the US for its round: the parcel last showed in Los Angeles, so 16:59 there ends at its midnight.
    const us = (earlier: string) => withEventPlaces(row({ carrier: 'js-express', carrier_data: { destination_country: 'US' }, tracking_events: [
      { ...scan('in_transit', '2026-11-27T00:08:38Z'), provider_event_id: 'js-express:hub', location: earlier },
      { ...scan('out_for_delivery', '2026-11-30T00:59:03Z'), provider_event_id: 'js-express:ofd', location: 'US' },
    ] })).delivery_round_ends_at;
    expect(us('Los Angeles, CA, US')).toBe('2026-11-30T00:00:00-08:00');
    // With no town in the US, the country's main clock.
    expect(us('')).toBe('2026-11-30T00:00:00-05:00');
    // Speedaf keeps France's clock but states Réunion's +04:00 for a round there that names no place.
    const reunion = (time: string) => withEventPlaces(row({ carrier: 'speedaf', carrier_data: { destination_country: 'RE' }, tracking_events: [
      { ...scan('in_transit', '2026-11-25T18:16:03Z'), provider_event_id: 'speedaf:hub' },
      { ...scan('out_for_delivery', '2026-11-25T19:16:04Z'), provider_event_id: 'speedaf:ofd', time },
    ] })).delivery_round_ends_at;
    expect(reunion('2026-11-25T23:16:04+04:00')).toBe('2026-11-26T00:00:00+04:00');
    // A UTC instant states no clock: the carrier's stays.
    expect(reunion('2026-11-25T19:16:04Z')).toBe('2026-11-26T00:00:00+01:00');
    // Kun Express, a forwarder that doesn't serve Czechia, states its China time for a round there that names no place:
    // 12:35 in Prague ends at Prague's midnight, not at 17:00 there.
    expect(withEventPlaces(row({ carrier: 'kun-express', carrier_data: { destination_country: 'CZ' }, tracking_events: [
      { ...scan('in_transit', '2026-11-26T18:09:00Z'), provider_event_id: 'kun-express:hub' },
      { ...scan('out_for_delivery', '2026-11-27T11:35:12Z'), provider_event_id: 'kun-express:ofd', time: '2026-11-27T19:35:12+08:00' },
    ] })).delivery_round_ends_at).toBe('2026-11-28T00:00:00+01:00');
  });

  it('ends a round scanned in the evening with the next day: the van leaves in the morning', () => {
    const ca = (time: string, fields: JsonObject = {}, carrier = 'js-express') => withEventPlaces(row({ carrier, carrier_data: { destination_country: 'CA' }, tracking_events: [
      { ...scan('in_transit', '2026-11-19T15:00:00Z'), provider_event_id: `${carrier}:hub`, location: 'Toronto, ON, CA' },
      { ...scan('out_for_delivery', new Date(time).toISOString()), provider_event_id: `${carrier}:ofd`, location: 'Toronto, ON, CA', time, ...fields },
    ] }));
    // 19:00 in Toronto on the 20th: the 21st's round, for the list and the widgets too.
    expect(ca('2026-11-20T19:00:00-05:00').delivery_round_ends_at).toBe('2026-11-22T00:00:00-05:00');
    expect(ca('2026-11-20T19:00:00-05:00').delivery_round_over_at).toBe('2026-11-22T00:00:00-05:00');
    // Before that, the day's own.
    expect(ca('2026-11-20T18:59:59-05:00').delivery_round_ends_at).toBe('2026-11-21T00:00:00-05:00');
    // The hour is the place's, not that of a forwarder's clock: 21:00 in China is 08:00 in Toronto.
    expect(ca('2026-11-20T21:00:00+08:00').delivery_round_ends_at).toBe('2026-11-21T00:00:00-05:00');
    // Where no town or region is known, the hour can be another place's.
    expect(served({ tracking_events: out('2026-11-20T20:00:00Z') })).toBe('2026-11-21T00:00:00+01:00');
    // A scan dated by its day alone, or by the check that saw it, gives no hour.
    expect(ca('2026-11-20T19:00:00-05:00', { time: '2026-11-20' }).delivery_round_ends_at).toBe('2026-11-21T00:00:00-05:00');
    expect(ca('2026-11-20T19:00:00-05:00', { observed: true }).delivery_round_ends_at).toBe('2026-11-21T00:00:00-05:00');
    // China Post's relayed round lasts longer already.
    expect(ca('2026-11-20T20:00:00-05:00', {}, 'china-post').delivery_round_ends_at).toBe('2026-11-24T00:00:00-05:00');
  });

  it('is left out for a parcel whose newest scan is not out for delivery, or that is archived', () => {
    expect(served()).toBeUndefined();
    expect(served({ tracking_events: [...out('2026-11-20T06:10:00Z'), scan('delivered', '2026-11-20T11:00:00Z')] })).toBeUndefined();
    expect(served({ tracking_events: [...out('2026-11-20T06:10:00Z'), scan('failed_attempt', '2026-11-20T11:00:00Z')] })).toBeUndefined();
    expect(served({ archived_at: '2026-11-21T08:00:00Z', tracking_events: out('2026-11-20T06:10:00Z') })).toBeUndefined();
    expect(dayOver()).toBeUndefined();
    expect(dayOver({ archived_at: '2026-11-21T08:00:00Z', tracking_events: out('2026-11-20T06:10:00Z') })).toBeUndefined();
  });
  it('ends a China Post round three days after its own: the relay leaves out the destination post\'s attempts', () => {
    const china = (events: JsonObject[], fields: JsonObject = {}) => served({ carrier: 'china-post', tracking_events: events, ...fields });
    const round = (source: string) => ({ ...scan('out_for_delivery', '2026-11-20T08:00:00Z'), provider_event_id: `${source}:ofd` });
    const [relayed, own, destination] = [round('unknown'), round('china-post'), round('la-poste')];
    const before = scan('in_transit', '2026-11-19T15:00:00Z');
    expect(china([before, relayed], { carrier_data: { timezone: 'Europe/Paris' } })).toBe('2026-11-24T00:00:00+01:00');
    // Its day is over that night: the apps stop showing it out for delivery then, and flag it three days later.
    expect(withEventPlaces(row({ carrier: 'china-post', tracking_events: [before, relayed], carrier_data: { timezone: 'Europe/Paris' } }))
      .delivery_round_over_at).toBe('2026-11-21T00:00:00+01:00');
    expect(china([before, own], { carrier_data: { timezone: 'Europe/Paris' } })).toBe('2026-11-24T00:00:00+01:00');
    // The destination post's own scan, or a parcel handed to it, keeps the day's round.
    expect(china([before, destination], { carrier_data: { timezone: 'Europe/Paris' } })).toBe('2026-11-21T00:00:00+01:00');
    expect(china([before, relayed], { carrier_data: { timezone: 'Europe/Paris', original_carrier: 'china-post', active_tracking_carrier: 'la-poste' } }))
      .toBe('2026-11-21T00:00:00+01:00');
  });
});
