import { describe, expect, it, vi } from 'vitest';
import type { EventPlace, Stage, TrackingEvent } from '../../types';
import { buildRoute, countryPlace, defaultMode, flag, formatKm, hasNearView, placeFromEvent, placeName, remainingKmAt, routeFromEvents, type Place, type Scan } from './route';

const city = (name: string, country: string, longitude: number, latitude: number): Place => ({
  id: name, name, country, coordinate: [longitude, latitude], precision: 'city',
});
const kyoto = city('Kyoto', 'JP', 135.77, 35.01);
const leipzig = city('Leipzig', 'DE', 12.37, 51.34);
const basel = city('Basel', 'CH', 7.59, 47.56);
const zurich = city('Zürich', 'CH', 8.54, 47.38);
const bern = city('Bern', 'CH', 7.45, 46.95);
const mulligen = city('Mülligen', 'CH', 8.46, 47.39);
const scan = (place?: Place, stage: Stage = 'in_transit'): Scan => ({ at: '2026-09-28T10:00:00Z', description: 'Scan', stage, place });

describe('buildRoute', () => {
  it('turns scans into stops, legs and distances', () => {
    const route = buildRoute([scan(kyoto), scan(kyoto), scan(), scan(leipzig), scan(basel), scan(zurich)]);
    expect(route.stops.map((stop) => stop.place.name)).toEqual(['Kyoto', 'Leipzig', 'Basel', 'Zürich']);
    expect(route.stops[0].scans).toHaveLength(2);
    expect(route.legs).toHaveLength(3);
    expect(route.km).toBeGreaterThan(9000);
    expect(route.countries).toEqual(['JP', 'DE', 'CH']);
    expect(route.scale).toBe('world');
    expect(route.origin?.place).toBe(kyoto);
    expect(route.current?.place).toBe(zurich);
    expect(route.latestLocated).toBe(true);
    // Leipzig is 530 km from Zürich, so only the Swiss stops are "near".
    expect(route.near.map((stop) => stop.place.name)).toEqual(['Basel', 'Zürich']);
  });

  it('keeps country-only scans honest', () => {
    const germany = countryPlace('DE', 'Germany', [10.4, 51.1]);
    const china = countryPlace('CN', 'China', [106.34, 32.5]);
    // A country after a city in it adds nothing; a city after its country replaces it.
    expect(buildRoute([scan(leipzig), scan(germany)]).stops).toHaveLength(1);
    const upgraded = buildRoute([scan(china), scan(city('Shenzhen', 'CN', 114.06, 22.54))]);
    expect(upgraded.stops).toHaveLength(1);
    expect(upgraded.stops[0].place.name).toBe('Shenzhen');
    expect(buildRoute([scan(china), scan(countryPlace('CH', 'Switzerland', [7.46, 46.72])), scan()]).latestLocated).toBe(false);
  });

  it('puts a parcel where its delivery was placed, and nowhere else', () => {
    // A later delivery scan with no place, such as another source's copy, leaves the parcel delivered in Bern.
    expect(buildRoute([scan(zurich), scan(bern, 'delivered'), scan(undefined, 'delivered')]).latestLocated).toBe(true);
    // A delivery the map can't place happened somewhere after the last stop it can.
    expect(buildRoute([scan(zurich), scan(bern, 'out_for_delivery'), scan(undefined, 'delivered')]).latestLocated).toBe(false);
    // Once something follows the delivery, only that newest scan says where the parcel is.
    expect(buildRoute([scan(zurich), scan(bern, 'delivered'), scan(undefined, 'returned')]).latestLocated).toBe(false);
  });

  it('delivers a parcel in its destination country when no delivery scan places it', () => {
    const switzerland = countryPlace('CH', 'Switzerland', [7.46, 46.72]);
    const hub: Place = { ...zurich, site: 'Zürich-Mülligen' };
    // The delivery has no place: the hub, even in the country the parcel was going to, is only where it was last seen.
    for (const scans of [[scan(kyoto), scan(hub), scan(undefined, 'delivered')], [scan(hub), scan(bern, 'out_for_delivery'), scan(undefined, 'delivered')]]) {
      const route = buildRoute(scans, switzerland);
      expect(route.latestLocated).toBe(false);
      expect(route.destination).toBe(switzerland);
    }
    // A delivery scan for the whole country doesn't put the parcel at the hub either.
    const countrywide = buildRoute([scan(kyoto), scan(hub), scan(countryPlace('CH', 'Switzerland', [8.23, 46.8]), 'delivered')], switzerland);
    expect(countrywide.current?.place).toBe(hub);
    expect(countrywide.latestLocated).toBe(false);
    expect(countrywide.destination).toBe(switzerland);
    // Going to another country, or nowhere known.
    const seychelles = countryPlace('SC', 'Seychelles', [55.45, -4.62]);
    expect(buildRoute([scan(hub), scan(undefined, 'delivered')], seychelles).destination).toBe(seychelles);
    expect(buildRoute([scan(hub), scan(undefined, 'delivered')]).latestLocated).toBe(false);
    // A delivery scan in Bern puts the delivery there, and the journey ends.
    const placed = buildRoute([scan(hub), scan(bern, 'delivered'), scan(undefined, 'delivered')], switzerland);
    expect(placed.latestLocated).toBe(true);
    expect(placed.destination).toBeUndefined();
    // Any other scan with no place: the parcel is in the country it was going to, last seen at the hub.
    const travelling = buildRoute([scan(hub), scan()], switzerland);
    expect(travelling.latestLocated).toBe(false);
    expect(travelling.destination).toBeUndefined();
  });

  it('ends where the parcel was delivered or given back, whatever country it was said to go to', () => {
    const slovakia = countryPlace('SK', 'Slovakia', [19.5, 48.7]);
    const milan = city('Milan', 'IT', 9.19, 45.46);
    const delivered = buildRoute([scan(leipzig), scan(milan, 'out_for_delivery'), scan(milan, 'delivered')], slovakia);
    expect([delivered.current?.place, delivered.latestLocated, delivered.destination, delivered.remainingKm]).toEqual([milan, true, undefined, undefined]);
    expect(delivered.countries).toEqual(['DE', 'IT']);
    // Before the delivery, and where no scan places it, the country is all that says where the parcel goes.
    expect(buildRoute([scan(leipzig), scan(milan, 'out_for_delivery')], slovakia).destination).toBe(slovakia);
    expect(buildRoute([scan(leipzig), scan(milan), scan(undefined, 'delivered')], slovakia).destination).toBe(slovakia);
    // A delivery told for the whole of Italy was there, not at the hub in Milan nor in Slovakia.
    const italy = countryPlace('IT', 'Italy', [12.6, 42.8]);
    const countrywide = buildRoute([scan(leipzig), scan(milan), scan(italy, 'delivered')], slovakia);
    expect([countrywide.current?.place, countrywide.latestLocated, countrywide.destination]).toEqual([milan, false, italy]);
    // Refused in Milan and handed back to its sender in Leipzig: the route ends there, not at the first delivery.
    const back = buildRoute([scan(leipzig), scan(milan, 'delivered'), scan(milan), scan(leipzig, 'delivered')], slovakia);
    expect([back.current?.place, back.destination]).toEqual([leipzig, undefined]);
  });

  it('knows when newer scans with no place have likely taken the parcel on from its last stop', () => {
    const switzerland = countryPlace('CH', 'Switzerland', [7.46, 46.72]);
    const start = Date.UTC(2026, 8, 28);
    const hours = (count: number) => start + count * 3_600_000;
    const at = (count: number, place?: Place, stage: Stage = 'in_transit'): Scan => ({ ...scan(place, stage), at: new Date(hours(count)).toISOString() });
    // A day after the first scan with no place that moves it on, the way left from Kyoto no longer holds.
    const moving = buildRoute([at(0, kyoto), at(2), at(6)], switzerland);
    expect(moving.movedOnAt).toBe(hours(26));
    expect(remainingKmAt(moving, new Date(hours(25)))).toBe(moving.remainingKm);
    expect(remainingKmAt(moving, new Date(hours(26)))).toBeUndefined();
    // A customs scan says it at once: the parcel is at a border.
    expect(buildRoute([at(0, kyoto), at(2), at(6, undefined, 'customs')], switzerland).movedOnAt).toBe(hours(6));
    // A label, a notice or information received leaves the parcel at its stop.
    const announced = buildRoute([at(0, kyoto), at(2, undefined, 'registered'), at(3, undefined, 'pending')], switzerland);
    expect(announced.movedOnAt).toBeUndefined();
    expect(remainingKmAt(announced, new Date(hours(400)))).toBe(announced.remainingKm);
    // A scan the map places again measures the way left from there.
    const placedAgain = buildRoute([at(0, kyoto), at(2), at(40, leipzig)], switzerland);
    expect(placedAgain.movedOnAt).toBeUndefined();
    expect(remainingKmAt(placedAgain, new Date(hours(400)))).toBe(placedAgain.remainingKm);
    // A scan whose time can't be read may be of any age.
    expect(buildRoute([at(0, kyoto), { ...scan(), at: 'soon' }], switzerland).movedOnAt).toBe(-Infinity);
  });

  it('draws the remaining leg until the parcel reaches its destination', () => {
    const switzerland = countryPlace('CH', 'Switzerland', [7.46, 46.72]);
    const travelling = buildRoute([scan(kyoto), scan(leipzig)], switzerland);
    expect(travelling.destination).toBe(switzerland);
    expect(travelling.remainingKm).toBeGreaterThan(500);
    expect(buildRoute([scan(kyoto), scan(basel)], switzerland).destination).toBeUndefined();
    expect(buildRoute([scan(bern)], city('Bern centre', 'CH', 7.451, 46.949)).destination).toBeUndefined();
  });

  it('draws the remaining leg to the town the parcel is addressed to until it is within 15 km of it', () => {
    const lausanne = placeFromEvent({ latitude: 46.52, longitude: 6.633, precision: 'city', country: 'CH', name: 'Lausanne' });
    // In the country already: the town still lies some 80 km on.
    const travelling = buildRoute([scan(kyoto), scan(bern)], lausanne);
    expect(travelling.destination).toBe(lausanne);
    expect(travelling.remainingKm).toBeGreaterThan(60);
    expect(buildRoute([scan(kyoto), scan(city('Renens', 'CH', 6.588, 46.539))], lausanne).destination).toBeUndefined();
  });

  it('names the scale of each journey', () => {
    expect(buildRoute([]).scale).toBe('none');
    expect(buildRoute([scan(zurich)]).scale).toBe('point');
    expect(buildRoute([scan(zurich), scan(mulligen)]).scale).toBe('city');
    expect(buildRoute([scan(bern), scan(zurich)]).scale).toBe('local');
    expect(buildRoute([scan(leipzig), scan(zurich)]).scale).toBe('region');
  });
});

describe('camera views', () => {
  it('offers the close-up only when part of the journey is far away', () => {
    const world = buildRoute([scan(kyoto), scan(basel), scan(zurich)]);
    expect(hasNearView(world)).toBe(true);
    expect(hasNearView(buildRoute([scan(bern), scan(zurich)]))).toBe(false);
    // The way still to go counts too, when it leads out of the close-up.
    expect(hasNearView(buildRoute([scan(kyoto)], countryPlace('CH', 'Switzerland', [7.46, 46.72])))).toBe(true);
    expect(hasNearView(buildRoute([scan(bern)], zurich))).toBe(false);
    expect(defaultMode(world, 'in_transit')).toBe('journey');
    expect(defaultMode(world, 'out_for_delivery')).toBe('now');
    expect(defaultMode(world, 'ready_for_pickup')).toBe('now');
    expect(defaultMode(world, 'delivered')).toBe('journey');
    expect(defaultMode(buildRoute([scan(bern), scan(zurich)]), 'out_for_delivery')).toBe('journey');
  });
});

describe('routeFromEvents', () => {
  const place = (name: string, latitude: number, longitude: number, country: string, precision: EventPlace['precision'] = 'city'): EventPlace => ({
    latitude, longitude, country, name, precision,
  });
  const event = (at: string, located?: EventPlace): TrackingEvent => ({
    id: at, parcelId: 'parcel', stage: 'in_transit', description: 'Scan', occurredAt: at, place: located,
  });

  it('orders scans by time and names countries in the reader’s language', () => {
    const route = routeFromEvents([
      event('2026-09-28T08:00:00Z', place('Zürich', 47.37, 8.55, 'CH')),
      event('2026-09-20T08:00:00Z', place('China', 32.5, 106.34, 'CN', 'country')),
      event('2026-09-24T08:00:00Z'),
    ], undefined, (code) => (code === 'CN' ? 'Chine' : code));
    expect(route.stops.map((stop) => stop.place.name)).toEqual(['Chine', 'Zürich']);
    expect(route.latestLocated).toBe(true);
    expect(placeFromEvent(place('Zürich', 47.3667, 8.55, 'CH'))).toMatchObject({ id: '47.37,8.55', coordinate: [8.55, 47.3667] });
    expect(routeFromEvents([event('2026-09-20T08:00:00Z', place('China', 32.5, 106.34, 'CN', 'country'))]).stops[0].place.name).toBe('China');
  });

  it('ends a generated track where the parcel really was last', () => {
    // A new place every 23 h 55 min 11 s: no network moves a parcel so.
    const villages = ['Exampleton', 'Sampleby', 'Testford', 'Mockham'].map((name, step) => ({
      ...event(new Date(Date.parse('2026-10-01T09:00:00Z') + step * 86_111_000).toISOString(), place(name, 52 + step / 10, -1, 'GB')),
      location: name,
    }));
    const route = routeFromEvents([event('2026-09-28T08:00:00Z', place('Shenzhen', 22.54, 114.06, 'CN')), ...villages]);
    expect(route.stops.map((stop) => stop.place.name)).toEqual(['Shenzhen', 'Exampleton']);
  });

  it('orders scans of one second by delivery progress, as the journal does', () => {
    const at = '2026-09-28T08:00:00Z';
    const route = routeFromEvents([
      { ...event(at, place('Zürich', 47.37, 8.55, 'CH')), id: 'a' },
      { ...event(at, place('Bern', 46.95, 7.45, 'CH')), id: 'b', stage: 'accepted' },
    ]);
    expect(route.stops.map((stop) => stop.place.name)).toEqual(['Bern', 'Zürich']);
    expect(route.current?.place.name).toBe('Zürich');
  });

  it('ends at a delivery the round’s next scans leave standing', () => {
    const bern = place('Bern', 46.95, 7.45, 'CH');
    const scans = [event('2026-09-28T08:00:00Z', place('Zürich', 47.37, 8.55, 'CH')), { ...event('2026-09-28T12:00:00Z', bern), stage: 'delivered' as const }];
    // Within the hour, a shelf in another town and a scan with no place are the round's own bookkeeping.
    const stands = routeFromEvents([...scans, event('2026-09-28T12:12:00Z', place('Thun', 46.76, 7.63, 'CH')), event('2026-09-28T12:20:00Z')]);
    expect([stands.current?.place.name, stands.latestLocated, stands.movedOnAt]).toEqual(['Bern', true, undefined]);
    // An hour or more after it, the carrier has the parcel on its way again.
    expect(routeFromEvents([...scans, event('2026-09-28T19:00:00Z', place('Thun', 46.76, 7.63, 'CH'))]).current?.place.name).toBe('Thun');
  });

  it('calls a facility by its town on a card and by its own name on the opened map', () => {
    const centre = placeFromEvent({ ...place('Zürich', 47.3959, 8.4695, 'CH'), site: 'Zürich-Mülligen' });
    expect([placeName(centre, false), placeName(centre, true)]).toEqual(['Zürich', 'Zürich-Mülligen']);
    const town = placeFromEvent(place('Zürich', 47.37, 8.55, 'CH'));
    expect([placeName(town, false), placeName(town, true)]).toEqual(['Zürich', 'Zürich']);
  });
});

describe('formatting', () => {
  it('rounds distances the way a journey is told, in the reader’s locale', () => {
    expect(formatKm(0.2)).toBe('1 km');
    expect(formatKm(8.4)).toBe('8 km');
    expect(formatKm(447)).toBe('450 km');
    expect(formatKm(9321)).toBe('9,300 km');
    expect(formatKm(9321, 'de-CH')).toMatch(/^9.300 km$/);
    expect(formatKm(0.2, 'en', 'mi')).toBe('1 mi');
    expect(formatKm(447, 'en', 'mi')).toBe('280 mi');
    // A browser that formats no units (Pale Moon) gets the number and the unit's symbol.
    const NumberFormat = Intl.NumberFormat;
    const plain = vi.spyOn(Intl, 'NumberFormat').mockImplementation(function (locale, options) {
      if (options?.style === 'unit') throw new RangeError('invalid value unit for option style');
      return new NumberFormat(locale, options);
    } as typeof Intl.NumberFormat);
    expect(formatKm(9321)).toBe('9,300 km');
    expect(formatKm(447, 'en', 'mi')).toBe('280 mi');
    plain.mockRestore();
    expect(flag('CH')).toBe('🇨🇭');
  });
});
