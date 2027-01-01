import 'server-only';

import { CARRIER_DEFINITIONS, type CarrierId } from 'universal-parcel-scraper';
import { pointPlace, type EventPlace } from 'universal-parcel-scraper/places';
import { distanceKm } from '../components/map/route';
import { romanisesPlace } from '../lib/scanPlace';
import { captureOperationalError } from './observability';
import { newestFirst } from './stageNotices';
import { isRecord, type JsonObject } from './types';

/** Two places this near one another can be one town, or a town and its quarter: "Neukölln" is 5 km from the middle of Berlin. */
const THERE_KM = 10;
/** This near they are, whatever their names. Zabrze is 8 km from Gliwice. */
const SAME_TOWN_KM = 2;

let reported = false;

/** The towns of the points served last: an open list asks for its parcels every 30 seconds, and each search costs about half a millisecond. */
const towns = new Map<string, EventPlace | null>();
const TOWNS_KEPT = 5_000;

/** The town of a pickup point, by the name and address its carrier gives, or null when they leave a doubt. */
export function townOfPoint(point: string, countries: readonly string[]): EventPlace | null {
  const key = JSON.stringify([point, countries]);
  let town = towns.get(key);
  if (town !== undefined) return town;
  town = pointPlace(point, { countries });
  if (towns.size >= TOWNS_KEPT) towns.delete(towns.keys().next().value!);
  towns.set(key, town);
  return town;
}

/**
 * The served row with the parcel's wait at a pickup point placed in the point's own town, by the address its carrier
 * gives (`pickup_point`): the scan that says it waits there often names the depot it left (GLS, UPS), the country alone
 * (La Poste) or nothing (Mondial Relay, DPD Poland), so the map ended elsewhere. For a parcel that waits still, or that
 * was collected right after. Moved with the last scan of the wait are the others of that wait, the messages told since
 * (`pending`) and the collection, each only where it names no town, and no other country, or the town the wait's scans
 * name. A scan with the carrier's own coordinates, in the point's town or a quarter of it, or shown by its place's name
 * (`namedByPlace`) keeps its place. Only a town the address leaves no doubt of (`pointPlace`), in the country the parcel
 * is sent to, or else the one it waits in and no other likely one: a wrong dot is worse than no dot.
 */
export function withPickupPlace(row: JsonObject, served: JsonObject): JsonObject {
  const data = isRecord(served.carrier_data) ? served.carrier_data : {};
  if (typeof data.pickup_point !== 'string' || !Array.isArray(served.tracking_events)) return served;
  const events = served.tracking_events.filter(isRecord);
  // A row shown under another, such as another carrier's copy, tells that one's step.
  const stages = new Map(events.map((event) => [event.id, event.stage]));
  const stageOf = (event: JsonObject) => stages.get(event.relay_of) ?? event.stage;
  const scans = events.sort(newestFirst);
  const last = scans.findIndex((event) => stageOf(event) === 'ready_for_pickup');
  // Taken out again, held up or back at a depot, it has left the point: a leg there and back would be a guess.
  if (last < 0 || scans.slice(0, last).some((event) => !['delivered', 'pending'].includes(stageOf(event) as string))) return served;
  const before = scans.findIndex((event, index) => index > last && !['ready_for_pickup', 'pending'].includes(stageOf(event) as string));
  const waits = scans.slice(last, before < 0 ? undefined : before).filter((event) => stageOf(event) === 'ready_for_pickup');
  const wait = waits[0]!;
  // Told delivered in the very minute it began to wait: which came first is not known.
  if (before >= 0 && stageOf(scans[before]!) === 'delivered' && scans[before]!.occurred_at === waits.at(-1)!.occurred_at) return served;
  const first = scans.indexOf(waits.at(-1)!);
  const [since, earlier] = [scans.slice(0, last), scans.slice(first + 1)];
  const townIn = (among: readonly JsonObject[]) => among.map(placeOf).find((place) => place?.precision === 'city');
  // Where its scans have the parcel wait, which the last of them may leave out, and where it came from.
  const from = townIn(waits);
  const cameFrom = townIn(earlier);
  const waitCountry = waits.map(placeOf).find(Boolean)?.country;
  try {
    const at = (countries: readonly string[]) => townOfPoint(data.pickup_point as string, [...new Set(countries)]);
    const carriers = [data.active_tracking_carrier, row.carrier].filter((carrier): carrier is string => typeof carrier === 'string');
    const destination = typeof data.destination_country === 'string' && data.destination_country;
    const place = at(destination ? [destination] : [...scans.slice(last).flatMap((event) => placeOf(event)?.country ?? []),
      ...carriers.flatMap((carrier) => CARRIER_DEFINITIONS[carrier as CarrierId]?.countries ?? [])]);
    if (!place || (!destination && waitCountry && !at([waitCountry]))) return served;
    const collections = since.filter((event) => stageOf(event) === 'delivered').map(placeOf);
    // Delivered where it came from, by a wait that names no town: the door there, or a point whose collection its depot tells.
    if (!from && cameFrom && !sameTown(cameFrom, place) && collections.some((own) => isTown(own, cameFrom))) return served;
    // Another row of the delivery names a third town: one without a town is there too.
    const elsewhere = collections.some((own) => own?.precision === 'city' && !near(own, place) && !isTown(own, from));
    const points = (Array.isArray(row.tracking_events) ? row.tracking_events : []).flatMap((event) =>
      isRecord(event) && isRecord(event.point) ? [event.point as unknown as Spot] : []);
    const pointWords = data.pickup_point.split(/[\s,;()]+/);
    const moves = (event: JsonObject): boolean => {
      const own = placeOf(event);
      const stage = stageOf(event);
      if (namedByPlace(event.location) && !(/^\d+$/.test(event.location) && pointWords.includes(event.location))) return false;
      if (own?.precision !== 'city') {
        if (stage === 'delivered' && elsewhere) return false;
        // A message without a place stays without one.
        return own ? event === wait || own.country === place.country || own.country === waitCountry : stage !== 'pending';
      }
      if (sameTown(own, place) || points.some((point) => near(own, point))) return false;
      // A quarter of the point's town, or the next town, where the parcel already was before: its depot's.
      if (near(own, place) && !earlier.some((scan) => isTown(placeOf(scan), own))) return false;
      return event === wait || isTown(own, from ?? (stage === 'pending' ? cameFrom : undefined));
    };
    const moved = new Set(moves(wait) ? scans.slice(0, first + 1).filter(moves) : []);
    if (!moved.size) return served;
    return { ...served, tracking_events: served.tracking_events.map((event) => moved.has(event) ? { ...event, place } : event) };
  } catch (error) {
    // A map is a nice extra: the parcel still loads without one.
    if (!reported) captureOperationalError(error, { component: 'api', operation: 'locate_pickup_place' });
    reported = true;
    return served;
  }
}

type Spot = Pick<EventPlace, 'latitude' | 'longitude'>;

const near = (a: Spot, b: Spot, within = THERE_KM) => distanceKm([a.longitude, a.latitude], [b.longitude, b.latitude]) <= within;
const sameTown = (a: EventPlace, b: EventPlace) => near(a, b, a.name === b.name ? THERE_KM : SAME_TOWN_KM);
const isTown = (place: EventPlace | null, town: EventPlace | null | undefined) => place?.precision === 'city' && Boolean(town) && sameTown(place, town!);
const placeOf = (event: JsonObject): EventPlace | null => isRecord(event.place) ? event.place as unknown as EventPlace : null;

/** Whether a scan's words are shown by the name of its place, which has to stay theirs: another script's, or a postcode alone ("1012 AB"). */
const namedByPlace = (location: unknown): location is string => typeof location === 'string' && (romanisesPlace(location) || (/\d/.test(location) && !/\p{L}{3}/u.test(location)));
