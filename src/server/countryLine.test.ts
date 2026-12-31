import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('./metrics', { spy: true });
import * as metrics from './metrics';
import { routeFromEvents, countryPlace as countryEnd } from '../components/map/route';
import { toParcel } from '../store/apiRepo';
import type { ApiPackageRow } from '../generated/apiContract';
import { LINE_SINCE } from './countryLine';
import { withEventPlaces } from './eventPlaces';
import { publicParcelResponse, viewerParcel } from './publicParcels';
import { SupabaseServiceClient } from './supabase';

type Scan = [day: number, stage: string, description: string, more?: Record<string, unknown>];
type Served = { tracking_events: { id: string; location: string | null; description: string; place?: { country: string; precision: string } | null }[] };

/** Yanwen's own wording, from its pickup in China to the local carrier; it names no place for any of them. */
const COLLECTED: Scan = [3, 'accepted', 'Yanwen Pickup Scan'];
const OUTBOUND: Scan = [4, 'in_transit', 'Yanwen facility - Outbound'];
const FLIGHT: Scan = [6, 'in_transit', 'Port of departure - Departure'];
const LANDED: Scan = [8, 'in_transit', 'Port of destination - Arrival'];
const HANDED: Scan = [9, 'in_transit', 'Pick up by local carrier at destination port'];

let parcels = 0;
function row(scans: Scan[], { source = 'yanwen', data = { destination_country: 'DE' } as Record<string, unknown>, ...extra }: Record<string, unknown> & { source?: string; data?: Record<string, unknown> } = {}) {
  parcels += 1;
  return {
    id: `parcel-${parcels}`, carrier: 'yanwen', tracking_number: 'TESTYW0001', carrier_data: data,
    tracking_events: scans.map(([day, stage, description, more = {}], index) => ({
      id: `scan-${index}`, package_id: `parcel-${parcels}`, stage, description, location: null,
      occurred_at: `2027-02-${String(day).padStart(2, '0')}T08:30:15Z`, provider_event_id: `${source}:${parcels}-${index}`, ...more,
    })), ...extra,
  };
}
const serve = (stored: ReturnType<typeof row>, options = {}) => withEventPlaces(stored, { peekAi: false, ...options }) as unknown as Served;
/** The country of each scan's place in time order, a town's with its precision. */
const countries = (served: Served) => [...served.tracking_events].sort((a, b) => a.id.localeCompare(b.id))
  .map(({ place }) => (place ? (place.precision === 'country' ? place.country : `${place.country} town`) : null));

describe('the two ends of a journey no scan places', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2027-02-20T10:00:00Z') });
    vi.mocked(metrics.recordCountryLineServed).mockClear();
  });
  afterEach(() => { vi.useRealTimers(); });

  it('starts in China with the forwarder\'s collection and ends in the destination country from the arrival on', () => {
    const served = serve(row([[1, 'registered', 'Shipment information received'], COLLECTED, OUTBOUND, FLIGHT, LANDED, HANDED]));
    expect(countries(served)).toEqual([null, 'CN', null, null, 'DE', 'DE']);
    // Nothing is written beside a scan: the apps show a place only with the carrier's text.
    expect(served.tracking_events.every((event) => event.location === null)).toBe(true);
    expect(served.tracking_events[1]).not.toHaveProperty('written_place');
    expect(metrics.recordCountryLineServed).toHaveBeenCalledExactlyOnceWith('both');
  });

  it('is the route the apps draw: from China, then to the destination until the parcel is there', () => {
    const route = (scans: Scan[]) => {
      const parcel = toParcel(serve(row(scans)) as unknown as ApiPackageRow);
      return routeFromEvents(parcel.events, countryEnd('DE', 'Germany', [10, 51]));
    };
    const away = route([COLLECTED, OUTBOUND]);
    expect(away.stops.map((stop) => stop.place.country)).toEqual(['CN']);
    expect(away.destination?.country).toBe('DE');
    const there = route([COLLECTED, OUTBOUND, FLIGHT, LANDED, HANDED]);
    expect(there.stops.map((stop) => stop.place.country)).toEqual(['CN', 'DE']);
    expect(there.destination).toBeUndefined();
    expect(there.latestLocated).toBe(true);
  });

  it('keeps the start once the delivering carrier names its towns, and adds no end beside them', () => {
    const town: Scan = [10, 'in_transit', 'Sorted', { location: 'Berlin, DE', provider_event_id: 'dhl:1' }];
    expect(countries(serve(row([COLLECTED, FLIGHT, LANDED, town])))).toEqual(['CN', null, null, 'DE town']);
    // Without a destination too: the town says that the parcel went abroad.
    expect(countries(serve(row([COLLECTED, FLIGHT, LANDED, town], { data: {} })))).toEqual(['CN', null, null, 'DE town']);
    expect(metrics.recordCountryLineServed).toHaveBeenCalledWith('start');
  });

  it('gives way to a start the carrier names, with the end alone', () => {
    const named: Scan = [4, 'in_transit', 'Arrived at the origin facility', { location: 'Shenzhen, CN' }];
    expect(countries(serve(row([COLLECTED, named, FLIGHT, LANDED])))).toEqual([null, 'CN town', null, 'DE']);
    expect(metrics.recordCountryLineServed).toHaveBeenCalledExactlyOnceWith('end');
    // Hong Kong and Macao, as the forwarders name them, are such a start too.
    expect(countries(serve(row([COLLECTED, [5, 'in_transit', 'Departed', { location: 'Hong Kong' }], LANDED])))).toEqual([null, 'HK', 'DE']);
  });

  it('starts on the scan that came first, of those of one second', () => {
    const tied = (tie: number): Record<string, unknown> => ({ tie_order: tie });
    const stored = row([[3, 'in_transit', 'Processing information input', tied(1)], [3, 'accepted', 'Yanwen Pickup Scan', tied(0)], OUTBOUND]);
    expect(countries(serve(stored))).toEqual([null, 'CN', null]);
  });

  it('has no start when anything says the parcel comes from elsewhere', () => {
    const started = (scans: Scan[], extra = {}) => countries(serve(row(scans, extra)))[0];
    const plain = [COLLECTED, OUTBOUND, FLIGHT];
    expect(started(plain)).toBe('CN');
    // The country the carrier says it was sent from, and the post whose number the label bears.
    expect(started(plain, { data: { destination_country: 'DE', origin_country: 'GB' } })).toBeNull();
    expect(started(plain, { tracking_number: 'UA528471935MV' })).toBeNull();
    expect(started(plain, { tracking_number: 'UA528471935CN' })).toBe('CN');
    // An announcement from a third country; one from the delivering carrier's office at the destination says nothing.
    const announced = (location: string): Scan => [1, 'registered', 'Shipping Order Created', { location }];
    expect(countries(serve(row([announced('Carteret, NJ, US'), ...plain])))[1]).toBeNull();
    expect(countries(serve(row([announced('Berlin, DE'), ...plain])))[1]).toBe('CN');
    // A scan abroad within a day of the collection: the forwarder handed it over there.
    const abroad: Scan = [3, 'in_transit', 'Received', { location: 'Gardena, CA, US', occurred_at: '2027-02-03T19:36:24Z' }];
    expect(countries(serve(row([COLLECTED, abroad], { data: { destination_country: 'US' } })))).toEqual([null, 'US town']);
  });

  it('starts only with a forwarder that collects in China, or a copy of its scan', () => {
    const first = (source: string, extra = {}) => countries(serve(row([COLLECTED, OUTBOUND], { source, ...extra })))[0];
    expect(first('unknown')).toBe('CN');
    expect(first('unknown', { carrier: 'yunexpress' })).toBeNull();
    // Based in China, with warehouses abroad.
    expect(first('yunexpress', { carrier: 'yunexpress' })).toBeNull();
    expect(first('dhl')).toBeNull();
  });

  it('draws nothing within China, to a country no one names, or for a parcel that goes back', () => {
    expect(countries(serve(row([COLLECTED, OUTBOUND], { data: { destination_country: 'CN' } })))).toEqual([null, null]);
    expect(countries(serve(row([COLLECTED, OUTBOUND, LANDED], { data: {} })))).toEqual([null, null, null]);
    expect(countries(serve(row([COLLECTED, LANDED, [12, 'returned', 'Returned to sender']])))).toEqual([null, null, null]);
    // On its way back in another stage.
    const back = serve(row([COLLECTED, LANDED, [12, 'in_transit', 'On its way back', { return_state: 'under_way' }]]));
    expect(back).toHaveProperty('return_scan', 'scan-2');
    expect(countries(back)).toEqual([null, null, null]);
    expect(metrics.recordCountryLineServed).not.toHaveBeenCalled();
  });

  it('ends any journey that was seen abroad, on the first scan at the destination, unless a later one was elsewhere', () => {
    const start: Scan = [2, 'in_transit', 'Arrived', { location: 'Istanbul, TR' }];
    const round: Scan = [9, 'out_for_delivery', 'Out for delivery'];
    const other = { carrier: 'dhl-ecommerce', source: 'dhl-ecommerce' };
    expect(countries(serve(row([start, round, [9, 'delivered', 'Delivered', { occurred_at: '2027-02-09T12:00:00Z' }]], other)))).toEqual(['TR town', 'DE', 'DE']);
    expect(countries(serve(row([start, round, [10, 'in_transit', 'Arrived', { location: 'Vienna, AT' }]], other)))).toEqual(['TR town', null, 'AT town']);
    // China too, as any other destination.
    expect(countries(serve(row([[2, 'in_transit', 'Arrived', { location: 'London, GB' }], round], { ...other, data: { destination_country: 'CN' } })))).toEqual(['GB town', 'CN']);
    // Nowhere abroad: the round says nothing the map would draw.
    expect(countries(serve(row([[2, 'in_transit', 'Arrived'], round], other)))).toEqual([null, null]);
  });

  it('leaves a scan whose place text no one could locate, and a wrapped gift\'s page', () => {
    const office: Scan = [9, 'in_transit', 'Processed', { location: 'Depot Zzyzx 12' }];
    expect(countries(serve(row([COLLECTED, FLIGHT, LANDED, office])))).toEqual(['CN', null, 'DE', null]);
    expect(countries(serve(row([COLLECTED, FLIGHT, LANDED]), { line: false }))).toEqual([null, null, null]);
    expect(metrics.recordCountryLineServed).toHaveBeenCalledOnce();
  });

  it('counts no parcel that is read for something other than its page', () => {
    expect(countries(serve(row([COLLECTED, FLIGHT, LANDED]), { line: 'uncounted' }))).toEqual(['CN', null, 'DE']);
    expect(metrics.recordCountryLineServed).not.toHaveBeenCalled();
  });

  it('counts a link\'s parcel as its page shows it, not as its metadata and preview image are built', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const found = { link: { id: 'k7Qm2xHd9RtW', created_at: '2027-02-01T08:00:00Z', forget_at: null }, package: row([COLLECTED, FLIGHT, LANDED]) };
    vi.spyOn(client, 'publicParcel').mockResolvedValue(found);
    const viewed = await viewerParcel(client, 'k7Qm2xHd9RtW');
    const doubted = viewed.status === 'shown' && viewed.doubted();
    expect(doubted).toBe(false);
    expect(viewed.status === 'shown' && countries(viewed.parcel.package as unknown as Served)).toEqual(['CN', null, 'DE']);
    expect(metrics.recordCountryLineServed).not.toHaveBeenCalled();
    publicParcelResponse(found, { available: true, vapidPublicKey: 'B' });
    expect(metrics.recordCountryLineServed).toHaveBeenCalledExactlyOnceWith('both');
  });

  it('leaves a parcel delivered before the line was added, whose passport would announce a new country', () => {
    const at = (minutes: number) => ({ occurred_at: new Date(LINE_SINCE + minutes * 60_000).toISOString() });
    const early: Scan[] = [[1, 'accepted', 'Yanwen Pickup Scan', at(-20 * 24 * 60)], [2, 'in_transit', 'Port of destination - Arrival', at(-9 * 24 * 60)]];
    expect(countries(serve(row([...early, [3, 'delivered', 'Delivered', at(-1)]])))).toEqual([null, null, null]);
    expect(countries(serve(row([...early, [3, 'delivered', 'Delivered', at(1)]])))).toEqual(['CN', 'DE', 'DE']);
    expect(LINE_SINCE).toBeLessThan(vi.getRealSystemTime());
    // Marked by its owner.
    expect(countries(serve(row(early, { marked_delivered_at: at(-1).occurred_at })))).toEqual([null, null]);
    expect(countries(serve(row(early, { marked_delivered_at: at(1).occurred_at })))).toEqual(['CN', 'DE']);
  });

  it('counts the start alone when the scans at the destination name a place the gazetteer doesn\'t know', () => {
    expect(countries(serve(row([COLLECTED, FLIGHT, [LANDED[0], LANDED[1], LANDED[2], { location: 'Depot Zzyzx 12' }]])))).toEqual(['CN', null, null]);
    expect(metrics.recordCountryLineServed).toHaveBeenCalledExactlyOnceWith('start');
  });

  it('counts a parcel once a day for what was added', () => {
    const stored = row([COLLECTED, OUTBOUND]);
    serve(stored);
    serve(stored);
    expect(metrics.recordCountryLineServed).toHaveBeenCalledExactlyOnceWith('start');
    vi.setSystemTime(new Date('2027-02-21T10:00:00Z'));
    serve(stored);
    expect(metrics.recordCountryLineServed).toHaveBeenCalledTimes(2);
  });
});
