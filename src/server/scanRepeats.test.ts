import { describe, expect, it } from 'vitest';
import { withEventPlaces } from './eventPlaces';
import { repeatedScans, type RepeatScan } from './scanRepeats';
import type { JsonObject } from './types';

/** Synthetic rows, `[id, time, stage, words, extra]`, served as a parcel's: each id with the row it is shown under. */
type Row = [id: string, time: string, stage: string, words: string, extra?: JsonObject];
const served = (rows: Row[]) => (withEventPlaces({
  id: 'parcel', carrier: 'dhl', tracking_events: rows.map(([id, time, stage, words, extra]) => ({
    id, package_id: 'parcel', stage, description: words, location: 'Example Depot', occurred_at: `2026-12-20T${time}Z`,
    provider_event_id: `dhl:${id}`, point: null, recipient_action: null, ...extra,
  })),
}) as { tracking_events: JsonObject[] }).tracking_events;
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
