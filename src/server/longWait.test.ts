import { describe, expect, it } from 'vitest';
import { COLLECT_BY } from './collectBy';
import { withEventPlaces } from './eventPlaces';
import type { JsonObject } from './types';

const DAY = 86_400_000;
const at = (days: number) => new Date(Date.now() + days * DAY);
const scan = (id: string, stage: string, days: number, fields: JsonObject = {}): JsonObject => ({
  id, package_id: 'p1', stage, description: `${stage} ${id}`, location: null, occurred_at: at(days).toISOString(), provider_event_id: `swiss-post:${id}`, ...fields,
});
const row = (scans: JsonObject[], fields: JsonObject = {}): JsonObject => ({
  id: 'p1', carrier: 'swiss-post', tracking_number: 'TEST00000001', expected_delivery: null, archived_at: null, carrier_data: {}, tracking_events: scans, ...fields,
});
const waitingSince = (scans: JsonObject[], fields?: JsonObject) => withEventPlaces(row(scans, fields)).waiting_scan;

describe('waiting_scan', () => {
  const waits = [scan('sent', 'in_transit', -40), scan('waits', 'ready_for_pickup', -22)];

  it('names the scan since which a parcel waits, once three weeks passed without another', () => {
    expect(waitingSince(waits)).toBe('waits');
    expect(waitingSince([scan('sent', 'in_transit', -40), scan('waits', 'ready_for_pickup', -20.9)])).toBeUndefined();
  });

  it('counts the three weeks from the last reminder, and the wait from the first scan at the point', () => {
    const reminder = (days: number) => [scan('sent', 'in_transit', -60), scan('waits', 'ready_for_pickup', -50), scan('problem', 'exception', -45), scan('reminder', 'ready_for_pickup', days)];
    expect(waitingSince(reminder(-30))).toBe('waits');
    expect(waitingSince(reminder(-3))).toBeUndefined();
    // A run of one update is served as its newest scan, which names the first (`first_of_run`).
    expect(waitingSince([waits[0]!, ...[-35, -34, -33].map((days) => scan(`same${days}`, 'ready_for_pickup', days, { description: 'Waiting for you' }))])).toBe('same-35');
  });

  it('names the scan that told the point first, minutes before the one its line shows', () => {
    const minutes = (count: number) => -30 + count / 1_440;
    const shop = (id: string, days: number, description: string) => scan(id, 'ready_for_pickup', days, { description, location: 'SAMPLEVILLE' });
    expect(waitingSince([waits[0]!, shop('shop', minutes(0), 'Ready for pickup'), shop('told', minutes(6), 'Your parcel is ready for pickup')])).toBe('shop');
  });

  it('starts again at a second point', () => {
    expect(waitingSince([scan('first', 'ready_for_pickup', -60), scan('moved', 'in_transit', -55), scan('second', 'ready_for_pickup', -40)])).toBe('second');
  });

  it('ends with the parcel\'s next scan, and is not said of an archived or a delivered one', () => {
    for (const stage of ['in_transit', 'out_for_delivery', 'exception', 'returned', 'delivered']) expect(waitingSince([...waits, scan('next', stage, -1)])).toBeUndefined();
    expect(waitingSince(waits, { archived_at: at(-1).toISOString() })).toBeUndefined();
    expect(waitingSince(waits, { marked_delivered_at: at(-1).toISOString() })).toBeUndefined();
  });

  it('waits for the last day to collect the carrier names', () => {
    const day = (days: number) => at(days).toISOString().slice(0, 10);
    expect(waitingSince(waits, { carrier_data: { [COLLECT_BY]: day(5) } })).toBeUndefined();
    expect(waitingSince(waits, { carrier_data: { [COLLECT_BY]: day(-5) } })).toBe('waits');
  });
});
