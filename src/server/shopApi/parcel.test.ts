import { describe, expect, it } from 'vitest';
import type { JsonObject } from '../types';
import { callbackFor, checkedState, missingInputs, NEW_STATE, payloadInOrder, possibleCarriers, routeOf, shopParcel, type ShopParcelState } from './parcel';
import { sampleParcel } from './testParcels';
import { parcelRow } from './testing';

const NOW = Date.parse('2027-01-14T12:00:00Z');

const scan = (id: string, at: string, stage: string, description: string, more: JsonObject = {}): JsonObject => ({
  id, occurred_at: at, time: at, local_time: null, description, stage, location: null, source: 'carrier', source_kind: 'carrier', observed: false, ...more,
});

const stored = (events: JsonObject[], more: JsonObject = {}): JsonObject => ({
  id: 'p1', tracking_number: 'JVGL9999999980', carrier: 'dhl-ecommerce-nl', created_at: '2027-01-10T08:00:00+00:00', saved_stage: null, tracking_events: events, ...more,
});

describe('a parcel as the API gives it', () => {
  it('gives each scan by its carrier\'s clock where that is known', () => {
    const state = checkedState(stored([
      scan('1', '2027-01-13T17:02:00+00:00', 'in_transit', 'Sorted', { local_time: '2027-01-13T18:02:00' }),
      scan('2', '2027-01-14T06:41:00+00:00', 'out_for_delivery', 'With the driver', { local_time: '2027-01-14T07:41:00' }),
      scan('3', '2027-01-12T09:00:00+00:00', 'in_transit', 'Collected'),
      scan('5', '2027-01-11T00:00:00+00:00', 'in_transit', 'Announced', { time: '11.01.2027' }),
      scan('4', '2027-01-10T08:00:00+00:00', 'pending', 'Tracking added'),
    ]), { shipped_at: null }, NOW);
    expect(state).toMatchObject({ status: 'out_for_delivery', carrier: 'dhl-ecommerce-nl', needs: [] });
    expect(state.scans.map(({ at }) => at)).toEqual(['2027-01-14T07:41:00+01:00', '2027-01-13T18:02:00+01:00', '2027-01-12T09:00:00Z', '2027-01-11']);
  });

  it('leaves out what is another person\'s: the recipient, who signed, where it was left', () => {
    const given = JSON.stringify(shopParcel(parcelRow({ state: checkedState(stored([
      scan('1', '2027-01-14T06:41:00+00:00', 'delivered', 'Delivered. Signed by: A. SAMPLE', { details: { signed_by: 'A. SAMPLE' } }),
    ], { recipient_name: 'Ada Sample', delivery_address: '1 Sample Street', details: { recipient: 'Ada Sample', signed_by: 'A. SAMPLE' } }), { shipped_at: null }, NOW) })));
    expect(given).not.toMatch(/sample/i);
  });

  it('takes the scans of an earlier parcel out when it knows the day this one shipped', () => {
    const events = [scan('1', '2026-06-01T09:00:00+00:00', 'delivered', 'Delivered')];
    expect(checkedState(stored(events), { shipped_at: '2027-01-10T00:00:00+00:00' }, NOW)).toMatchObject({ status: 'pending', scans: [] });
    expect(checkedState(stored(events), { shipped_at: null }, NOW).status).toBe('delivered');
  });

  it('puts the scans whose place is known on its map, oldest first', () => {
    const route = routeOf(stored([
      scan('1', '2027-01-14T06:41:00+00:00', 'in_transit', 'Sorted', { location: 'Basel, Switzerland' }),
      scan('2', '2027-01-13T17:02:00+00:00', 'in_transit', 'Collected', { location: 'Hamburg, Germany' }),
      scan('3', '2027-01-13T19:02:00+00:00', 'in_transit', 'On its way'),
    ]), { shipped_at: null });
    expect(route.map(({ text, place }) => [text, place.name, place.country])).toEqual([['Collected', 'Hamburg', 'DE'], ['Sorted', 'Basel', 'CH']]);
  });

  it('asks for what the carrier wants, and for the carrier once a day has passed', () => {
    const gls = stored([], { carrier: 'gls-de', tracking_number: '123459999981' });
    expect(checkedState(gls, { shipped_at: null }, NOW).needs).toEqual(['postcode']);
    expect(checkedState({ ...gls, dpd_postcode: '10115' }, { shipped_at: null }, NOW).needs).toEqual([]);
    expect(missingInputs('gls-de', '123459999981', { postcode: '10115' })).toEqual([]);
    const unknown = stored([], { carrier: 'unknown', tracking_number: '123456789012', created_at: '2027-01-14T10:00:00+00:00' });
    expect(possibleCarriers('123456789012').length).toBeGreaterThan(0);
    expect(checkedState(unknown, { shipped_at: null }, NOW)).toMatchObject({ carrier: null, needs: [] });
    expect(checkedState({ ...unknown, created_at: '2027-01-12T10:00:00+00:00' }, { shipped_at: null }, NOW).needs).toEqual(['carrier']);
  });

  it('keeps the order of its fields whatever the database made of it', () => {
    const data = sampleParcel(new Date(NOW));
    const shuffled = Object.fromEntries(Object.entries(data).reverse()) as unknown as typeof data;
    expect(JSON.stringify(payloadInOrder({ type: 'parcel.updated', timestamp: 'x', data: shuffled }).data)).toBe(JSON.stringify(data));
  });
});

describe('the call a change makes', () => {
  const state = (changes: Partial<ShopParcelState> = {}): ShopParcelState => ({
    ...NEW_STATE, status: 'in_transit', scans: [{ at: '2027-01-13T18:02:00+01:00', place: 'Basel', status: 'in_transit', text: 'Sorted' }], ...changes,
  });
  it('tells what a shop acts on, and nothing else', () => {
    const was = state();
    expect(callbackFor(was, state(), null)).toBeNull();
    expect(callbackFor(was, state({ scans: [{ ...was.scans[0]!, text: 'Sorted in Basel' }] }), null)).toBeNull();
    expect(callbackFor(was, state({ carrier: 'dhl', carriers: ['dhl'] }), null)).toBeNull();
    expect(callbackFor(was, state({ status: 'out_for_delivery' }), null)).toBe('parcel.updated');
    expect(callbackFor(was, state({ expected: '2027-01-15' }), null)).toBe('parcel.updated');
    expect(callbackFor(state({ expected: '2027-01-13' }), state(), null)).toBeNull();
    expect(callbackFor(was, state({ needs: ['postcode'] }), null)).toBe('parcel.needs_input');
    expect(callbackFor(state({ needs: ['postcode'] }), state({ needs: ['postcode'] }), null)).toBeNull();
    expect(callbackFor(was, state(), 'silent')).toBe('parcel.ended');
  });
});
