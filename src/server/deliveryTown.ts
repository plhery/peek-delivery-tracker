import 'server-only';

import { distanceKm } from '../components/map/route';
import type { ApiPackageRow } from '../generated/apiContract';
import { withoutGeneratedScans } from '../lib/generatedTrack';
import { currentEvent, sortEventsDesc, withoutScansPastDelivery } from '../lib/stages';
import { toParcel } from '../store/apiRepo';
import type { EventPlace, Stage, TrackingEvent } from '../types';
import { recordDeliveryTownServed } from './metrics';
import { onceADay } from './onceADay';
import { isRecord, type JsonObject } from './types';

/** The scans that say a parcel is as good as where it is delivered: its round, a missed attempt, its wait at a pickup point. */
const LAST_MILE: ReadonlySet<Stage> = new Set(['out_for_delivery', 'failed_attempt', 'ready_for_pickup']);

/** A town scan this far from the round's, and newer, is of a parcel that went on to another depot. */
const MOVED_ON_KM = 50;

/**
 * When the town was added: the hour of the push that brings it, never a later one. A delivery before it whose scan names
 * no country either stays as it is: the passport counts a parcel delivered in the country it came from, and every app
 * would announce its stamp for a parcel of weeks ago.
 */
export const TOWN_SINCE = Date.parse('2026-12-31T22:00:00Z');

const counts = onceADay();

/**
 * The served row with a delivery that names no town placed in the town of the parcel's last round, attempt or wait at a
 * pickup point: the map otherwise goes on from the last stop to the middle of the country. Half of such towns are within
 * 5 km of the parcel's address and nine in ten within 40 km; a hub's is not (one in four is farther), so a parcel
 * whose newest towns are all depots' still ends in the country. So does one seen elsewhere since that round, one whose
 * round was in another country than it goes to, and one whose delivery names a place the gazetteer doesn't know.
 *
 * Only `place` changes, as in countryLine.ts: a parcel's page shows no place beside the delivery. The town is in a
 * country the parcel was seen in, so no passport gets a new country. `count` is whether to count the parcel as shown to
 * its reader.
 */
export function withDeliveryTown(row: JsonObject, served: JsonObject, count = true): JsonObject {
  const events = Array.isArray(served.tracking_events) ? served.tracking_events.filter(isRecord) : [];
  if (!events.some((event) => event.stage === 'delivered' && !inTown(event.place))) return served;
  const parcel = toParcel(served as unknown as ApiPackageRow);
  if (currentEvent(parcel.events, parcel.returnHeld)?.stage !== 'delivered') return served;
  const scans = withoutScansPastDelivery(sortEventsDesc(withoutGeneratedScans(parcel.events)));
  const before = scans.findIndex((scan) => scan.stage !== 'delivered');
  if (before < 0) return served;
  const deliveries = scans.slice(0, before);
  const town = roundTown(scans.slice(before));
  if (!town || (parcel.destinationCountry && parcel.destinationCountry.toUpperCase() !== town.country)) return served;
  if (!deliveries.every((scan) => open(scan, town) && (scan.place || Date.parse(scan.occurredAt) >= TOWN_SINCE))) return served;
  if (count && counts(row.id, 'round')) recordDeliveryTownServed('round');
  const placed = new Set(deliveries.map((scan) => scan.id));
  return { ...served, tracking_events: events.map((event) => placed.has(String(event.id)) ? { ...event, place: town } : event) };
}

/**
 * The town of the newest last-mile scan placed in one, newest scan first. Null when a newer scan was in a town far from
 * the round's, or says that the parcel waited in another country or at a place the gazetteer doesn't know. A wait that
 * names nothing keeps the round's town: more than nine in ten of the pickup points that are placed are within 50 km of
 * the round before.
 */
function roundTown(scans: readonly TrackingEvent[]): EventPlace | null {
  const at = scans.findIndex((scan) => LAST_MILE.has(scan.stage) && inTown(scan.place));
  const round = scans[at]?.place;
  const newest = scans.find((scan) => inTown(scan.place))?.place;
  if (!round || !newest || distanceKm(point(round), point(newest)) > MOVED_ON_KM) return null;
  if (scans.slice(0, at).some((scan) => scan.stage === 'ready_for_pickup' && !open(scan, round))) return null;
  const { latitude, longitude, country, name } = round;
  return { latitude, longitude, precision: 'city', country, name };
}

/** Whether a scan's words say nothing of where it was, or its country alone: one whose words name a place keeps to them. */
const silent = ({ location, place }: TrackingEvent): boolean => {
  const words = location?.trim().toLowerCase();
  return !words || words === place?.country.toLowerCase() || words === place?.name.toLowerCase();
};

/** Whether a scan can be placed in the town: it names none, nor another country. */
const open = (scan: TrackingEvent, town: EventPlace): boolean =>
  !inTown(scan.place) && (scan.place?.country ?? town.country) === town.country && silent(scan);

const inTown = (place: unknown): boolean => isRecord(place) && place.precision === 'city';
const point = (place: EventPlace): [number, number] => [place.longitude, place.latitude];
