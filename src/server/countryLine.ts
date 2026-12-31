import 'server-only';

import { isValidS10TrackingNumber, type CarrierId } from 'universal-parcel-scraper';
import { countryName } from 'universal-parcel-scraper/app';
import { locatePlace } from 'universal-parcel-scraper/places';
import type { ApiEventPlace } from '../generated/apiContract';
import { laterAtOneInstant } from '../lib/stages';
import { recordCountryLineServed } from './metrics';
import { isRecord, type JsonObject } from './types';

/**
 * Forwarders based in China that collect every parcel there and whose collection names no place. The catalog's country
 * alone is not enough: YunExpress, JCEX and others based in China also ship from warehouses abroad, and Meiteshun
 * writes its scans in advance.
 */
const COLLECTS_IN_CHINA: ReadonlySet<string> = new Set<CarrierId>(['js-express', 'stone3pl', 'sunyou', 'takesend', 'topyou', 'yanwen']);

/** China as a parcel's start: its forwarders send through Hong Kong and Macao, and name them so. */
const CHINA: ReadonlySet<string> = new Set(['CN', 'HK', 'MO']);

/** The common scans whose words say the parcel is in the country it goes to, and the stages it only has there. */
const ARRIVED: ReadonlySet<unknown> = new Set(['arrived_destination_country', 'arrived_destination_airport']);
const LAST_MILE: ReadonlySet<unknown> = new Set(['out_for_delivery', 'failed_attempt', 'ready_for_pickup', 'delivered']);

/** The stages of a scan that says nothing of where the parcel is: an announcement or a notice. */
const NOT_MOVING: ReadonlySet<unknown> = new Set(['pending', 'registered']);

/** A scan abroad this soon after the collection says the parcel was never in China. */
const FLIGHT_MS = 24 * 60 * 60_000;

/**
 * When the line was added: the hour of the push that brings it, never a later one, or a parcel delivered in between
 * would lose its line. A parcel delivered before keeps its map as it was: the passport follows the places of delivered
 * parcels, and every app would announce a new country for a parcel of weeks ago.
 */
export const LINE_SINCE = Date.parse('2026-12-31T21:00:00Z');

/** A country as a scan's place: its label point, and nothing more precise. */
export function countryPlace(country: string): ApiEventPlace | null {
  try {
    const place = locatePlace(country);
    if (place?.precision !== 'country' || place.country !== country) return null;
    return { latitude: place.latitude, longitude: place.longitude, precision: 'country', country, name: place.name };
  } catch {
    return null;
  }
}

/**
 * The served row with an end of its journey that no scan names as a country, or both, so the map draws a line between
 * them: some forwarders name no place at all, or none before the delivering carrier's own scans.
 *
 * - The start is China, on the first scan that moves the parcel, when one of the forwarders above made it. A place the
 *   carrier names always wins, and there is no start when anything says the parcel comes from elsewhere: a scan before
 *   it, the country its carrier says it was sent from, the postal number on its label, or a scan abroad within a day.
 * - The end is the country the parcel goes to, on the scans from its arrival there on, when it was seen in another
 *   country and none of its scans is placed in that one or, since the arrival, in a third.
 *
 * Only `place` changes, on scans that say nothing of where they were: their words and their place text stay as the
 * carrier wrote them, and a parcel's page shows no place beside them. What follows a scan's place has these countries
 * too, such as the passport. A parcel that goes back to its sender is left as it is, and so is one delivered before
 * `LINE_SINCE`. `shown` are the scans as stored, which say who made each; `count`, whether to count the parcel as
 * shown to its reader.
 */
export function withCountryLine(row: JsonObject, served: JsonObject, shown: readonly JsonObject[], count = true): JsonObject {
  const events = Array.isArray(served.tracking_events) ? served.tracking_events.filter(isRecord) : [];
  if (!events.length || events.some((event) => event.stage === 'returned')) return served;
  if (events.some((event) => event.stage === 'delivered' && at(event) < LINE_SINCE) || Date.parse(String(served.marked_delivered_at)) < LINE_SINCE) return served;
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const destination = countryCode(data.destination_country);
  const placed = new Map<unknown, ApiEventPlace>();
  const countryOf = (event: JsonObject) => placed.get(event.id)?.country
    ?? (isRecord(event.place) ? countryCode(event.place.country) : null);

  const moving = events.filter((event) => !NOT_MOVING.has(event.stage) && Number.isFinite(at(event)))
    .sort((a, b) => at(a) - at(b) || laterAtOneInstant({ stage: b.stage, tie: b.tie_order }, { stage: a.stage, tie: a.tie_order }));
  const abroad = (destination !== null && !CHINA.has(destination)) || moving.some((event) => !CHINA.has(countryOf(event) ?? 'CN'));
  const china = abroad && startsInChina(row, data, events, moving, shown) ? countryPlace('CN') : null;
  if (china) placed.set(moving[0]!.id, china);

  const arrival = moving.findIndex((event) => ARRIVED.has(isRecord(event.template) ? event.template.id : null) || LAST_MILE.has(event.stage));
  const bare = arrival < 0 ? [] : moving.slice(arrival).filter(unplaced);
  const there = destination !== null && bare.length > 0 && !events.some((event) => countryOf(event) === destination)
    && moving.slice(0, arrival).some(countryOf) && !moving.slice(arrival).some(countryOf) ? countryPlace(destination) : null;
  if (there) for (const event of bare) placed.set(event.id, there);

  if (!placed.size) return served;
  if (count) countLine(row, china ? there ? 'both' : 'start' : 'end');
  return { ...served, tracking_events: events.map((event) => placed.has(event.id) ? { ...event, place: placed.get(event.id) } : event) };
}

/** Whether the parcel's first moving scan is its collection in China, by a forwarder that names no place for it. */
function startsInChina(row: JsonObject, data: JsonObject, events: readonly JsonObject[], moving: readonly JsonObject[],
  shown: readonly JsonObject[]): boolean {
  const first = moving[0];
  if (!first || !unplaced(first)) return false;
  const sources = new Map(shown.map((event) => [event.id, String(event.provider_event_id ?? '').split(':')[0]!]));
  const source = sources.get(first.id);
  if (!COLLECTS_IN_CHINA.has(source === 'unknown' ? String(row.carrier) : source ?? '')) return false;
  const inChina = (event: JsonObject) => isRecord(event.place) && CHINA.has(String(event.place.country));
  if (events.some(inChina)) return false;
  const sentFrom = countryCode(data.origin_country) ?? postalCountry(row.tracking_number);
  if (sentFrom && !CHINA.has(sentFrom)) return false;
  // Before the collection, only announcements: one names the forwarder's office in China, or the delivering carrier's at the destination.
  const destination = countryCode(data.destination_country);
  const named = (event: JsonObject) => isRecord(event.written_place) ? countryCode(event.written_place.country) : null;
  if (events.some((event) => at(event) <= at(first) && !CHINA.has(named(event) ?? 'CN') && named(event) !== destination)) return false;
  const next = moving.find((event) => isRecord(event.place));
  return !next || at(next) - at(first) >= FLIGHT_MS;
}

/** The country whose post issued a parcel's number, when it is one of the international postal form. */
function postalCountry(number: unknown): string | null {
  if (typeof number !== 'string' || !isValidS10TrackingNumber(number)) return null;
  const code = number.slice(-2).toUpperCase();
  return countryName(code, 'en') === code ? null : code;
}

function at(event: JsonObject): number {
  return Date.parse(String(event.occurred_at));
}

/** A scan that says nothing of where it was: one whose words name a place the gazetteer doesn't know keeps to them. */
function unplaced(event: JsonObject): boolean {
  return !isRecord(event.place) && !(typeof event.location === 'string' && event.location.trim());
}

function countryCode(value: unknown): string | null {
  return typeof value === 'string' && /^[A-Za-z]{2}$/.test(value) ? value.toUpperCase() : null;
}

/** The parcels counted today; a list left open asks for its parcels every 30 seconds. */
const counted = new Map<string, string>();
const COUNTED_PARCELS = 50_000;

/** Counts a parcel served with an end of its journey Peek added, once a day, by the end. */
function countLine(row: JsonObject, end: 'start' | 'end' | 'both'): void {
  const parcel = typeof row.id === 'string' ? row.id : '';
  const day = `${new Date().toISOString().slice(0, 10)}|${end}`;
  if (parcel && counted.get(parcel) === day) return;
  if (parcel) {
    counted.delete(parcel);
    counted.set(parcel, day);
    if (counted.size > COUNTED_PARCELS) counted.delete(counted.keys().next().value!);
  }
  recordCountryLineServed(end);
}
