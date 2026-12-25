import { describe, expect, it } from 'vitest';
import { parcelAttention } from '../lib/parcelPriority';
import { currentEvent, latestUpdate } from '../lib/stages';
import { toParcel } from '../store/apiRepo';
import { withEventPlaces } from './eventPlaces';
import type { JsonObject } from './types';

const HOUR = 3_600_000;
const HELD = 'The parcel is stored in the parcel center. It cannot be delivered as further address information is needed.';
const STORED = 'The parcel is stored in the parcel center.';
/** A synthetic row `hours` ago in GLS Germany's words, of that carrier unless `extra` says otherwise. */
const row = (id: string, hours: number, stage: string, description: string, extra: JsonObject = {}): JsonObject => ({
  id, package_id: 'parcel', stage, description, location: 'Example Depot', occurred_at: new Date(Date.now() - hours * HOUR).toISOString(),
  provider_event_id: `gls-de:${id}`, point: null, recipient_action: null, stage_source: 'carrier_map', ...extra,
});
const served = (...tracking_events: JsonObject[]) => toParcel(withEventPlaces({
  id: 'parcel', tracking_number: 'TEST00000001', label: null, carrier: 'gls-de', created_at: new Date(Date.now() - 200 * HOUR).toISOString(),
  sync_status: 'ok', expected_delivery: null, archived_at: null, carrier_data: {}, tracking_events,
}) as never);
const headline = (...rows: JsonObject[]) => currentEvent(served(...rows).events)?.id;
const under = (...rows: JsonObject[]) => Object.fromEntries(served(...rows).events.map((event) => [event.id, event.relayOf ?? null]));
const arrival = row('arrival', 80, 'in_transit', 'The parcel has reached the parcel center.');

describe('a problem told again in the opening words of the scan that told it', () => {
  it('stays with the scan that says what the carrier waits for, which the page quotes, for as long as it is told', () => {
    const rows = [arrival, row('held', 78, 'exception', HELD), row('day-one', 54, 'exception', STORED), row('day-two', 30, 'exception', STORED)];
    expect(under(...rows)).toEqual({ arrival: null, held: null, 'day-one': 'held', 'day-two': 'held' });
    const parcel = served(...rows);
    expect(currentEvent(parcel.events)?.description).toBe(HELD);
    expect([parcelAttention(parcel), parcel.deliveryRequest?.scan]).toEqual(['address', 'held']);
    // The reminder is an update of its carrier's all the same.
    expect(latestUpdate(parcel)?.id).toBe('day-one');
  });

  it.each([
    ['Spedizione ferma: indirizzo sconosciuto', 'Spedizione ferma'],
    ['On hold - address incomplete', 'On hold'],
    ['On hold (address incomplete)', 'On hold.'],
    ['包裹滞留，地址不详', '包裹滞留'],
  ])('reads what "%s" says before its reason', (told, again) => {
    for (const location of ['Example Depot', null]) {
      expect(headline(row('held', 40, 'exception', told, { location }), row('again', 20, 'exception', again, { location }))).toBe('held');
    }
  });

  it('reads first words without a stop at a known place only, where the parcel has not moved, and never half a word', () => {
    const next = (first: string, words: string, location: string | null) =>
      headline(row('first', 40, 'exception', first, { location }), row('next', 20, 'exception', words, { location }));
    expect(next('Spedizione ferma per indirizzo sconosciuto', 'Spedizione ferma', 'Example Depot')).toBe('first');
    expect(next('Parcel has been accepted at the branch of dispatch', 'Parcel has been accepted at the branch', null)).toBe('next');
    expect(next('Held in Example-Town', 'Held in Example', 'Example Depot')).toBe('next');
    expect(next('Parcel damaged', 'Parcel dam', 'Example Depot')).toBe('next');
  });

  it('is news in other words, at another place, from another source or once the parcel moved', () => {
    const held = row('held', 40, 'exception', HELD);
    const again = (extra: JsonObject = {}, words = STORED, stage = 'exception') => row('again', 20, stage, words, extra);
    expect(headline(held, again({}, 'The parcel is damaged.'))).toBe('again');
    expect(headline(held, again({ location: 'Other Depot' }))).toBe('again');
    expect(headline(held, again({ provider_event_id: 'dhl:again' }))).toBe('again');
    expect(headline(held, row('moved', 30, 'in_transit', 'The parcel has left the parcel center.'), again())).toBe('again');
    expect(headline(held, again({}, STORED, 'in_transit'))).toBe('again');
    // A courier's second try is a new one, however it is worded.
    expect(headline(row('held', 40, 'failed_attempt', 'Not delivered. Nobody was home.'), row('again', 20, 'failed_attempt', 'Not delivered.'))).toBe('again');
  });

  it('gives way to the parcel moving on', () => {
    expect(headline(row('held', 40, 'exception', HELD), row('again', 20, 'exception', STORED),
      row('round', 2, 'out_for_delivery', 'The parcel is expected to be delivered during the day.'))).toBe('round');
  });
});
