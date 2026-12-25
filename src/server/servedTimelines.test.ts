import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import * as observability from './observability';
import * as places from 'universal-parcel-scraper/places';
vi.mock('universal-parcel-scraper/places', { spy: true });
import { withEventPlaces } from './eventPlaces';
import type { JsonObject } from './types';

/** The timelines the server keeps are read from the stored row alone: a parcel is served as if it were read afresh. */
const located = vi.mocked(places.placesForEvents);
let parcels = 0;

function parcel(fields: JsonObject = {}): JsonObject {
  const scan = (id: string, stage: string, occurred_at: string, more: JsonObject = {}) => ({
    id, package_id: 'p1', stage, description: `Step ${id}`, location: null, occurred_at,
    provider_event_id: `swiss-post:${id}`, stored_at: occurred_at, ...more,
  });
  return {
    id: 'p1', carrier: 'swiss-post', tracking_number: `TEST${String(parcels).padStart(8, '0')}`, expected_delivery: '2026-11-21', archived_at: null,
    carrier_data: { destination_country: 'CH', pickup_point: 'Sample shop' },
    tracking_events: [
      scan('accepted', 'accepted', '2026-11-19T09:00:00Z', { location: 'Zürich' }),
      scan('copy', 'in_transit', '2026-11-19T21:15:00Z', { universal_provider: 'Ship24', provider_event_id: 'unknown:copy', location: 'Bern, Switzerland' }),
      scan('sorted', 'in_transit', '2026-11-19T21:15:00Z', { location: 'Bern' }),
    ],
    ...fields,
  };
}

const events = (row: JsonObject) => row.tracking_events as JsonObject[];

beforeEach(() => {
  parcels += 1;
  located.mockClear();
  vi.useFakeTimers({ now: new Date('2026-11-20T12:00:00Z'), toFake: ['Date', 'performance'] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it('serves an unchanged row as it did, without placing its scans again', () => {
  const row = parcel();
  const first = structuredClone(withEventPlaces(row));
  expect(events(first).map(({ place }) => (place as JsonObject | null)?.name)).toEqual(['Zürich', 'Bern', 'Bern']);
  expect(located).toHaveBeenCalledOnce();
  expect(withEventPlaces(parcel())).toEqual(first);
  expect(withEventPlaces(parcel(), { destination: true, peekAi: false })).toEqual(first);
  expect(located).toHaveBeenCalledOnce();
});

it('reads a row again once anything of it changed', () => {
  withEventPlaces(parcel());
  const [accepted, copy, sorted] = events(parcel()) as [JsonObject, JsonObject, JsonObject];
  const moved = withEventPlaces(parcel({ tracking_events: [accepted, copy, { ...sorted, location: 'Lausanne' }] }));
  expect((events(moved).at(-1)!.place as JsonObject).name).toBe('Lausanne');
  expect(withEventPlaces(parcel({ label: 'Shoes' })).label).toBe('Shoes');
  expect(events(withEventPlaces(parcel({ tracking_events: [accepted] })))).toHaveLength(1);
  expect((withEventPlaces(parcel({ carrier_data: { destination_country: 'FR' } })).carrier_data as JsonObject).destination_country).toBe('FR');
  expect(located).toHaveBeenCalledTimes(5);
});

it('gives each reader rows of its own', () => {
  const first = withEventPlaces(parcel());
  const before = structuredClone(first);
  first.carrier = 'ups';
  events(first)[0]!.description = 'Changed';
  events(first).pop();
  expect(withEventPlaces(parcel())).toEqual(before);
});

it('keeps up with the clock for a row that did not change', () => {
  expect(withEventPlaces(parcel())).not.toHaveProperty('expected_delivery_passed');
  vi.setSystemTime(new Date('2026-11-23T12:00:00Z'));
  expect(withEventPlaces(parcel())).toHaveProperty('expected_delivery_passed');
  expect(located).toHaveBeenCalledOnce();
});

it('tries again to place the scans it could not', () => {
  vi.spyOn(observability, 'captureOperationalError').mockReturnValue(null);
  located.mockImplementationOnce(() => { throw new Error('gazetteer down'); });
  expect(events(withEventPlaces(parcel())).some(({ place }) => place)).toBe(false);
  expect(events(withEventPlaces(parcel())).every(({ place }) => place)).toBe(true);
});

it('lets go of a timeline nobody asked for in a quarter of an hour, and keeps one that is asked for', () => {
  withEventPlaces(parcel());
  const other = parcel({ id: 'p2' });
  withEventPlaces(other);
  expect(located).toHaveBeenCalledTimes(2);
  vi.advanceTimersByTime(10 * 60_000);
  withEventPlaces(parcel());
  vi.advanceTimersByTime(10 * 60_000);
  withEventPlaces(parcel());
  expect(located).toHaveBeenCalledTimes(2);
  withEventPlaces(other);
  expect(located).toHaveBeenCalledTimes(3);
});
