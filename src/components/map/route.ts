import { geoDistance } from 'd3-geo';
import { withoutGeneratedScans } from '../../lib/generatedTrack';
import { formatUnit } from '../../lib/units';
import { sortEventsDesc, withoutScansPastDelivery } from '../../lib/stages';
import type { EventPlace, Stage, TrackingEvent } from '../../types';
import type { Coordinate } from './geography';

export type Precision = 'city' | 'country';

/** A located place. Country-level places sit on the country's label point. */
export interface Place {
  id: string;
  name: string;
  /** The facility's own name, longer than its town's: "Zürich-Mülligen". */
  site?: string;
  country: string;
  coordinate: Coordinate;
  precision: Precision;
  /**
   * What the map writes beside a place it only estimates, the town where the account's parcels are usually delivered:
   * "Near Lyon". The summary names the town itself.
   */
  estimate?: string;
}

export interface Scan {
  at: string;
  description: string;
  stage: Stage;
  place?: Place;
}

export interface Stop {
  id: string;
  place: Place;
  scans: Scan[];
}

export interface Leg {
  id: string;
  from: Stop;
  to: Stop;
  km: number;
}

export type Scale = 'world' | 'region' | 'local' | 'city' | 'point' | 'none';
export type MapMode = 'journey' | 'now';

export interface Route {
  stops: Stop[];
  legs: Leg[];
  origin?: Stop;
  current?: Stop;
  /**
   * False when the newest scan has no place, so the last stop is only the last known one. A delivery is where its
   * scan was placed: a later delivery scan with no place doesn't make it unknown, and one for a whole country doesn't
   * put it at a facility there.
   */
  latestLocated: boolean;
  /**
   * When newer scans with no place have likely taken the parcel on from its last stop, so the way left measured from
   * there no longer holds: at once after a customs scan, a day after one that moves it on (in transit, out for
   * delivery…). Labels, notices and information received leave it there. Unset while no such scan follows the stop.
   */
  movedOnAt?: number;
  /** Where the parcel is headed, until it gets there; where a delivery with no place happened, its country included. */
  destination?: Place;
  remainingKm?: number;
  km: number;
  countries: string[];
  extentKm: number;
  scale: Scale;
  /** The newest stops close to the current one: what the "now" camera frames. */
  near: Stop[];
}

const EARTH_KM = 6371;
/** Places closer than this to the current one belong to the "now" view. */
export const NEAR_KM = 400;

export const distanceKm = (a: Coordinate, b: Coordinate) => geoDistance(a, b) * EARTH_KM;

/** A server-located scan as a map place; scans a kilometre apart are the same stop. */
export function placeFromEvent(place: EventPlace): Place {
  return {
    id: `${place.latitude.toFixed(2)},${place.longitude.toFixed(2)}`,
    name: place.name,
    site: place.site,
    country: place.country,
    coordinate: [place.longitude, place.latitude],
    precision: place.precision,
  };
}

/** What to call a place: its town on a card, the facility itself on the opened map, which has the room; an estimate as such. */
export const placeName = (place: Place, sites: boolean) => place.estimate ?? ((sites && place.site) || place.name);

/** A country as a destination, drawn at its label point. */
export function countryPlace(country: string, name: string, coordinate: Coordinate): Place {
  return { id: country, name, country, coordinate, precision: 'country' };
}

/** The newest scan or, when the newest scans are deliveries, all of those. */
function newestScans(scans: readonly Scan[]): readonly Scan[] {
  let start = scans.length - 1;
  while (start > 0 && scans[start].stage === 'delivered' && scans[start - 1].stage === 'delivered') start -= 1;
  return scans.slice(Math.max(start, 0));
}

const DAY_MS = 86_400_000;
/** How long after a scan with no place the parcel has likely left its last stop; the stages missing leave it there. */
const MOVES_ON_AFTER: Partial<Record<Stage, number>> = {
  customs: 0, in_transit: DAY_MS, out_for_delivery: DAY_MS, ready_for_pickup: DAY_MS, failed_attempt: DAY_MS, exception: DAY_MS,
};

function movedOnAt(scans: readonly Scan[]): number | undefined {
  let moved: number | undefined;
  for (let index = scans.length - 1; index >= 0 && !scans[index].place; index -= 1) {
    const after = MOVES_ON_AFTER[scans[index].stage];
    if (after === undefined) continue;
    // A scan whose time can't be read may be of any age.
    const at = Date.parse(scans[index].at);
    moved = Math.min(moved ?? Infinity, Number.isNaN(at) ? -Infinity : at + after);
  }
  return moved;
}

export function buildRoute(scans: readonly Scan[], destination?: Place): Route {
  const newest = newestScans(scans);
  const delivered = newest.at(-1)?.stage === 'delivered';
  const stops: Stop[] = [];
  for (const scan of scans) {
    const place = scan.place;
    if (!place) continue;
    const last = stops.at(-1);
    if (last?.place.id === place.id) {
      last.scans.push(scan);
    } else if (last && last.place.country === place.country && place.precision === 'country') {
      // "Germany" after Hamburg adds nothing to the map.
      last.scans.push(scan);
    } else if (last && last.place.country === place.country && last.place.precision === 'country') {
      // A city makes an earlier country-level scan precise.
      last.place = place;
      last.scans.push(scan);
    } else {
      stops.push({ id: `${place.id}:${stops.length}`, place, scans: [scan] });
    }
  }
  const legs = stops.slice(1).map((stop, index) => ({
    id: `${stops[index].id}>${stop.id}`,
    from: stops[index],
    to: stop,
    km: distanceKm(stops[index].place.coordinate, stop.place.coordinate),
  }));
  const current = stops.at(-1);
  // A delivery scan for the whole country doesn't put the parcel at the facility it merged into.
  const latestLocated = newest.some((scan) => scan.place && (!delivered || scan.place.id === current?.place.id));
  // A placed delivery ends the route, whatever country the parcel was said to go to. One no scan places happened in that
  // country, or in the one its scan names, not at the last stop seen there.
  const arrived = current && destination && (delivered ? latestLocated : current.place.id === destination.id
    || (destination.precision === 'country' && current.place.country === destination.country)
    || distanceKm(current.place.coordinate, destination.coordinate) < 15);
  const elsewhere = delivered ? newest.find((scan) => scan.place && scan.place.country !== destination?.country)?.place : undefined;
  const remaining = current && destination && !arrived ? elsewhere ?? destination : undefined;
  const points = [...stops.map((stop) => stop.place.coordinate), ...(remaining ? [remaining.coordinate] : [])];
  let extentKm = 0;
  for (const a of points) for (const b of points) extentKm = Math.max(extentKm, distanceKm(a, b));
  const near: Stop[] = [];
  for (const stop of [...stops].reverse()) {
    if (!current || distanceKm(stop.place.coordinate, current.place.coordinate) > NEAR_KM) break;
    near.unshift(stop);
  }
  return {
    stops,
    legs,
    origin: stops[0],
    current,
    latestLocated,
    movedOnAt: movedOnAt(scans),
    destination: remaining,
    remainingKm: current && remaining ? distanceKm(current.place.coordinate, remaining.coordinate) : undefined,
    km: legs.reduce((sum, leg) => sum + leg.km, 0),
    countries: [...new Set(stops.map((stop) => stop.place.country))],
    extentKm,
    scale: !points.length ? 'none'
      : points.length === 1 ? 'point'
        : extentKm > 2500 ? 'world'
          : extentKm > 400 ? 'region'
            : extentKm > 30 ? 'local' : 'city',
    near,
  };
}

/**
 * A parcel's scans, oldest first, as a route; country-only places take the reader's name for the country. A generated
 * track's places are left out, and so are the scans past a delivery that stands: the route ends where the parcel really
 * was last.
 */
export function routeFromEvents(events: readonly TrackingEvent[], destination?: Place, countryName?: (code: string) => string): Route {
  const scans = [...withoutScansPastDelivery(sortEventsDesc(withoutGeneratedScans(events)))].reverse()
    .map((event) => {
      const place = event.place ? placeFromEvent(event.place) : undefined;
      if (place?.precision === 'country' && countryName) place.name = countryName(place.country);
      return { at: event.occurredAt, description: event.description, stage: event.stage, place };
    });
  return buildRoute(scans, destination);
}

/** How far is left at `time`, measured from the last stop: unknown once newer scans have likely taken the parcel on. */
export function remainingKmAt(route: Route, time: Date): number | undefined {
  return route.movedOnAt !== undefined && time.getTime() >= route.movedOnAt ? undefined : route.remainingKm;
}

/** Both views only make sense when part of the journey, travelled or still to go, lies outside the close-up. */
export function hasNearView(route: Route): boolean {
  return route.near.length < route.stops.length || (route.remainingKm ?? 0) >= NEAR_KM;
}

/** The camera follows the parcel: the whole trip while it travels, a close-up for the last mile. */
export function defaultMode(route: Route, stage?: Stage): MapMode {
  if (!hasNearView(route)) return 'journey';
  return stage === 'out_for_delivery' || stage === 'ready_for_pickup' || stage === 'failed_attempt' ? 'now' : 'journey';
}

/** The unit a journey's length is told in. */
export type DistanceUnit = 'km' | 'mi';

/** A distance in kilometres, rounded as a journey is told, in kilometres or miles: "8 km", "450 km", "9,300 km", "280 mi". */
export function formatKm(km: number, languageTag = 'en', unit: DistanceUnit = 'km'): string {
  const distance = unit === 'mi' ? km / 1.609344 : km;
  const step = distance < 100 ? 1 : distance < 1000 ? 10 : 100;
  const rounded = Math.round(distance / step) * step;
  return formatUnit(Math.max(rounded, 1), unit === 'mi' ? 'mile' : 'kilometer', languageTag, 0);
}

export function flag(code: string): string {
  return [...code].map((letter) => String.fromCodePoint(letter.charCodeAt(0) + 127397)).join('');
}
