import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('./metrics', { spy: true });
import * as metrics from './metrics';
import { countryPlace as countryEnd, routeFromEvents } from '../components/map/route';
import type { ApiPackageRow } from '../generated/apiContract';
import { passportStatistics } from '../lib/passport';
import { toParcel } from '../store/apiRepo';
import { withEventPlaces } from './eventPlaces';

type Scan = [day: number, stage: string, location?: string | null, more?: Record<string, unknown>];
const DEPOT: Scan = [2, 'in_transit', 'Paris, FR'];
const ROUND: Scan = [4, 'out_for_delivery', 'Lyon, FR'];
const DELIVERED: Scan = [5, 'delivered'];

let parcels = 0;
function row(scans: Scan[], { data = { destination_country: 'FR' } as Record<string, unknown>, ...extra }: Record<string, unknown> & { data?: Record<string, unknown> } = {}) {
  parcels += 1;
  return {
    id: `parcel-${parcels}`, carrier: 'dpd-fr', tracking_number: 'TESTDPD0001', carrier_data: data,
    tracking_events: scans.map(([day, stage, location = null, more = {}], index) => ({
      id: `scan-${index}`, package_id: `parcel-${parcels}`, stage, description: 'Scan', location,
      occurred_at: `2027-02-${String(day).padStart(2, '0')}T08:30:15Z`, provider_event_id: `dpd-fr:${parcels}-${index}`, ...more,
    })), ...extra,
  };
}
const serve = (stored: ReturnType<typeof row>, options = {}) => withEventPlaces(stored, { peekAi: false, ...options }) as unknown as ApiPackageRow;
const deliveredIn = (stored: ReturnType<typeof row>, options = {}) =>
  serve(stored, options).tracking_events!.filter((event) => event.stage === 'delivered').map((event) => event.place?.name ?? null);

describe('the town of a delivery no scan places', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2027-02-20T10:00:00Z') });
    vi.mocked(metrics.recordDeliveryTownServed).mockClear();
  });
  afterEach(() => { vi.useRealTimers(); });

  it('is the town of its last round, attempt or wait at a pickup point, and the map ends there', () => {
    const stored = row([DEPOT, ROUND, DELIVERED]);
    expect(deliveredIn(stored)).toEqual(['Lyon']);
    expect(metrics.recordDeliveryTownServed).toHaveBeenCalledExactlyOnceWith('round');
    const route = routeFromEvents(toParcel(serve(stored)).events, countryEnd('FR', 'France', [2, 47]));
    expect(route.stops.map((stop) => stop.place.name)).toEqual(['Paris', 'Lyon']);
    expect(route.destination).toBeUndefined();
    for (const stage of ['failed_attempt', 'ready_for_pickup']) expect(deliveredIn(row([DEPOT, [4, stage, 'Lyon, FR'], DELIVERED]))).toEqual(['Lyon']);
    // The scan says nothing more than its carrier did.
    expect(serve(stored).tracking_events!.at(-1)).toMatchObject({ location: null });
  });

  it('is no depot\'s, nor that of a round the parcel left for elsewhere', () => {
    expect(deliveredIn(row([DEPOT, DELIVERED]))).toEqual([null]);
    expect(deliveredIn(row([ROUND, [4, 'in_transit', 'Marseille, FR', { occurred_at: '2027-02-04T19:00:00Z' }], DELIVERED]))).toEqual([null]);
    // Back at the depot next door for the night.
    expect(deliveredIn(row([ROUND, [4, 'in_transit', 'Villeurbanne, FR', { occurred_at: '2027-02-04T19:00:00Z' }], DELIVERED]))).toEqual(['Lyon']);
    // Left at a pickup point after the round: one no one could place, and one its scan doesn't name.
    const left = (shop: string | null) => deliveredIn(row([DEPOT, [3, 'failed_attempt', 'Lyon, FR'], [4, 'ready_for_pickup', shop], DELIVERED]));
    expect([left('Relais Zzyzx'), left('BE'), left(null), left('FR')]).toEqual([[null], [null], ['Lyon'], ['Lyon']]);
  });

  it('leaves a delivery that names a place, one abroad, and a parcel that isn\'t delivered', () => {
    expect(deliveredIn(row([ROUND, [5, 'delivered', 'Grenoble, FR']]))).toEqual(['Grenoble']);
    expect(deliveredIn(row([ROUND, [5, 'delivered', 'Relais Zzyzx']]))).toEqual([null]);
    expect(deliveredIn(row([ROUND, DELIVERED], { data: { destination_country: 'BE' } }))).toEqual([null]);
    expect(deliveredIn(row([ROUND, DELIVERED, [9, 'returned', 'Returned to sender']]))).toEqual([null]);
    expect(metrics.recordDeliveryTownServed).not.toHaveBeenCalled();
  });

  it('places every row of the delivery, without a destination too', () => {
    expect(deliveredIn(row([DEPOT, ROUND, DELIVERED, [5, 'delivered', null, { occurred_at: '2027-02-05T08:31:00Z' }]], { data: {} }))).toEqual(['Lyon', 'Lyon']);
  });

  it('is the town of the address on the owner\'s own map, after depots alone too', () => {
    const data = { destination_country: 'FR', receiver_address: '1 rue de l\'Exemple\n38200 Vienne' };
    const stored = row([DEPOT, ROUND, DELIVERED], { data });
    expect(deliveredIn(stored, { destination: true })).toEqual(['Vienne']);
    expect(metrics.recordDeliveryTownServed).toHaveBeenCalledExactlyOnceWith('address');
    expect(deliveredIn(stored)).toEqual(['Lyon']);
    const depots = row([DEPOT, DELIVERED], { data });
    expect(deliveredIn(depots, { destination: true })).toEqual(['Vienne']);
    expect(deliveredIn(depots)).toEqual(['France']);
    expect(serve(depots, { destination: true })).not.toHaveProperty('destination_place');
  });

  it('is not the address\'s town for a parcel collected at a pickup point, nor beside no other place', () => {
    const data = { destination_country: 'FR', receiver_address: '38000 Grenoble' };
    const deliveries = (scans: Scan[], more = {}) => deliveredIn(row(scans, { data: { ...data, ...more } }), { destination: true });
    expect(deliveries([DEPOT, [4, 'ready_for_pickup', 'Lyon, FR'], DELIVERED])).toEqual(['Lyon']);
    expect(deliveries([DEPOT, [4, 'ready_for_pickup'], DELIVERED])).toEqual([null]);
    expect(deliveries([DEPOT, DELIVERED], { pickup_point: 'Relais Exemple' })).toEqual([null]);
    expect(deliveries([[4, 'out_for_delivery'], DELIVERED])).toEqual([null]);
    expect(deliveries([DEPOT, DELIVERED], { receiver_address: '10115 Berlin' })).toEqual([null]);
  });

  it('is the town of the address on the way from abroad, once the delivery is in its country', () => {
    const data = { destination_country: 'FR', receiver_address: '38200 Vienne' };
    const stored = row([[2, 'in_transit', 'Frankfurt, DE'], DELIVERED], { data });
    expect(deliveredIn(stored, { destination: true })).toEqual(['Vienne']);
    expect(deliveredIn(stored)).toEqual(['France']);
    expect(deliveredIn(row([[2, 'in_transit', 'Frankfurt, DE'], DELIVERED], { data: { destination_country: 'FR' } }))).toEqual(['France']);
  });

  it('is not an address the parcel was not taken to: far from its last round, or from its last town for the time it had', () => {
    const data = { destination_country: 'FR', receiver_address: '13001 Marseille' };
    const owned = (scans: Scan[]) => deliveredIn(row(scans, { data }), { destination: true });
    expect(owned([DEPOT, ROUND, DELIVERED])).toEqual(['Lyon']);
    expect(owned([[2, 'in_transit', 'Lyon, FR'], [4, 'out_for_delivery', 'Aubagne, FR'], DELIVERED])).toEqual(['Marseille']);
    expect(owned([DEPOT, DELIVERED])).toEqual(['Marseille']);
    expect(owned([[5, 'in_transit', 'Paris, FR', { occurred_at: '2027-02-05T06:30:00Z' }], DELIVERED])).toEqual([null]);
  });

  it('counts the same countries in a friend\'s copy of the passport, which has the address\'s country and not its town', () => {
    const stored = row([DEPOT, DELIVERED], { data: { destination_country: 'FR', receiver_address: '38000 Grenoble' } });
    const [owner, friend] = [serve(stored, { destination: true }), serve(stored)];
    expect(metrics.recordDeliveryTownServed).toHaveBeenCalledExactlyOnceWith('address');
    expect(passportStatistics([toParcel(friend)])).toEqual(passportStatistics([toParcel(owner)]));
    expect(passportStatistics([toParcel(friend)]).domesticDeliveryCount).toBe(1);
    // Its map is the one it had: the country adds nothing after a town of it, and a parcel last seen abroad gets neither.
    const map = (parcel: ApiPackageRow) => routeFromEvents(toParcel(parcel).events, countryEnd('FR', 'France', [2, 47]));
    expect(map(friend)).toEqual({ ...map(serve(stored, { line: false })), stops: map(friend).stops, near: map(friend).near, origin: map(friend).origin, current: map(friend).current });
    expect(map(friend).stops.map((stop) => stop.place.name)).toEqual(['Paris']);
    const abroad = row([ROUND, [4, 'in_transit', 'Geneva, CH', { occurred_at: '2027-02-04T19:00:00Z' }], DELIVERED],
      { data: { destination_country: 'FR', receiver_address: '69001 Lyon' } });
    for (const options of [{}, { destination: true }]) expect(deliveredIn(abroad, options)).toEqual([null]);
  });

  it('is the round\'s town for anyone but the owner only as they read it on the round', () => {
    const places = (town: string, data: Record<string, unknown>) => {
      const stored = row([DEPOT, [4, 'out_for_delivery', town], DELIVERED], { data });
      return [serve(stored, { destination: true }), serve(stored)].map((parcel) => parcel.tracking_events!.at(-1)!.place);
    };
    // A place that names the recipient or their street is left out of a link's page, with its town.
    const named = { destination_country: 'FR', receiver_name: 'Rosa Example', receiver_address: '12 Example Street\n69001 Lyon' };
    for (const town of ['Rosa Example, Lyon, FR', '12 Example Street, Lyon, FR']) {
      expect(places(town, named)).toMatchObject([{ name: 'Lyon' }, { name: 'France', precision: 'country' }]);
    }
    expect(places('Lyon, FR', named)).toMatchObject([{ name: 'Lyon' }, { name: 'Lyon' }]);
    // The postcode of a street gives a point of its own: a link's page has the town's.
    const [owner, viewer] = places('SW1A 1AA, GB', { destination_country: 'GB' });
    expect([owner!.name, viewer!.name]).toEqual(['London', 'London']);
    expect(viewer!.latitude).not.toBe(owner!.latitude);
    expect(places('London, GB', { destination_country: 'GB' })[1]).toEqual(viewer);
  });

  it('serves a parcel whose newest row is another scan of the delivery\'s own second, and counts no step its owner marked', () => {
    const data = { receiver_address: '13001 Marseille' };
    const second = { description: 'Scan', occurred_at: '2027-02-05T08:30:15Z' };
    const tied = row([[3, 'delivered', 'Paris, FR'], [5, 'returned', 'Marseille, FR', second], [5, 'in_transit', 'Strasbourg, FR', second],
      [5, 'delivered', null, second], [5, 'delivered', 'CN', second]], { data });
    expect(deliveredIn(tied, { destination: true })).toEqual(deliveredIn(tied, { line: false }));
    const marked = row([[2, 'in_transit', 'Marseille, FR'], DELIVERED, [8, 'in_transit', 'Marseille, FR']], { data, marked_delivered_at: '2027-02-09T08:00:00Z' });
    expect(deliveredIn(marked, { destination: true })).toEqual([null]);
    expect(metrics.recordDeliveryTownServed).not.toHaveBeenCalled();
  });

  it('leaves the passport of a parcel delivered before the town was added', () => {
    const old = { occurred_at: '2026-12-01T08:30:15Z' };
    const round: Scan = [4, 'out_for_delivery', 'Lyon, FR', { occurred_at: '2026-11-30T08:30:15Z' }];
    const depot: Scan = [2, 'in_transit', 'Paris, FR', { occurred_at: '2026-11-29T08:30:15Z' }];
    const stored = row([depot, round, [5, 'delivered', null, old]]);
    expect(deliveredIn(stored)).toEqual([null]);
    expect(passportStatistics([toParcel(serve(stored))]).domesticDeliveryCount).toBe(0);
    // A scan that names its country counts already: its town changes the map alone.
    const country = row([depot, round, [5, 'delivered', 'FR', old]]);
    expect(deliveredIn(country)).toEqual(['Lyon']);
    const served = serve(country);
    const before = serve(country, { line: false });
    expect(passportStatistics([toParcel(served)])).toEqual(passportStatistics([toParcel(before)]));
  });

  it('adds nothing to a wrapped gift\'s page, and counts a parcel once a day, as its reader sees it', () => {
    const stored = row([DEPOT, ROUND, DELIVERED]);
    expect(deliveredIn(stored, { line: false })).toEqual([null]);
    expect(deliveredIn(stored, { line: 'uncounted' })).toEqual(['Lyon']);
    expect(metrics.recordDeliveryTownServed).not.toHaveBeenCalled();
    serve(stored);
    serve(stored);
    expect(metrics.recordDeliveryTownServed).toHaveBeenCalledOnce();
    vi.setSystemTime(new Date('2027-02-21T10:00:00Z'));
    serve(stored);
    expect(metrics.recordDeliveryTownServed).toHaveBeenCalledTimes(2);
  });
});
