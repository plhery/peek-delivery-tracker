import 'server-only';

import { distanceKm } from '../components/map/route';
import type { ApiPackageRow } from '../generated/apiContract';
import { withoutGeneratedScans } from '../lib/generatedTrack';
import { currentEvent, sortEventsDesc, withoutScansPastDelivery } from '../lib/stages';
import { toParcel } from '../store/apiRepo';
import type { EventPlace, Stage, TrackingEvent } from '../types';
import { countryPlace } from './countryLine';
import { addressTown } from './destinationPlace';
import { recordDeliveryTownServed } from './metrics';
import { onceADay } from './onceADay';
import { parcelPrivateValues, viewerScan } from './privateDetails';
import { isRecord, type JsonObject } from './types';

/** The scans that say a parcel is as good as where it is delivered: its round, a missed attempt, its wait at a pickup point. */
const LAST_MILE: ReadonlySet<Stage> = new Set(['out_for_delivery', 'failed_attempt', 'ready_for_pickup']);

/**
 * A town scan this far from the round's, and newer, is of a parcel that went on to another depot; an address this far
 * from the round is one the parcel was not taken to.
 */
const MOVED_ON_KM = 50;

/** As far as a parcel gets in an hour from the last town it was seen in: an address beyond is not where it was delivered. */
const KM_AN_HOUR = 100;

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
 * With `owner`, on the account's own routes, the town of the address the carrier gives (`homeTown`) comes first, and
 * does after depots alone too. Anyone else gets the round's town as they read it on the round itself (`viewerTown`), or
 * no more than its country, or the address's, on a delivery that names none: a friend's copy of the passport counts the
 * same countries as the owner's.
 *
 * Only `place` changes, as in countryLine.ts: a parcel's page shows no place beside the delivery. The town is in a
 * country the parcel was seen in, or the one its carrier says it goes to. `count` is whether to count the parcel as shown to
 * its reader.
 */
export function withDeliveryTown(row: JsonObject, served: JsonObject,
  { count = true, owner = false }: { count?: boolean; owner?: boolean } = {}): JsonObject {
  const events = Array.isArray(served.tracking_events) ? served.tracking_events.filter(isRecord) : [];
  if (!events.some((event) => event.stage === 'delivered' && !inTown(event.place))) return served;
  const parcel = toParcel(served as unknown as ApiPackageRow);
  if (currentEvent(parcel.events, parcel.returnHeld)?.stage !== 'delivered') return served;
  const scans = withoutScansPastDelivery(sortEventsDesc(withoutGeneratedScans(parcel.events)));
  const before = scans.findIndex((scan) => scan.stage !== 'delivered');
  // Nothing before the delivery; or another scan heads them, as one of the delivery's own second can.
  if (before < 1) return served;
  const deliveries = scans.slice(0, before);
  const last = lastRound(scans.slice(before));
  const round = last && townOf(last.place);
  const home = homeTown(row, served, scans, before, round);
  const seen = home ?? round;
  const town = (owner ? home ?? round : last && viewerTown(row, last)) ?? (seen && countryPlace(seen.country));
  if (!town || (parcel.destinationCountry && parcel.destinationCountry.toUpperCase() !== town.country)) return served;
  if (!deliveries.every((scan) => open(scan, town) && (scan.place || Date.parse(scan.occurredAt) >= TOWN_SINCE))) return served;
  const from = town === home ? 'address' : 'round';
  const placed = new Set(deliveries.filter((scan) => !scan.marked && (inTown(town) || !scan.place)).map((scan) => scan.id));
  if (!placed.size) return served;
  if (count && inTown(town) && counts(row.id, from)) recordDeliveryTownServed(from);
  return { ...served, tracking_events: events.map((event) => placed.has(String(event.id)) ? { ...event, place: town } : event) };
}

/**
 * The town of the newest last-mile scan placed in one, newest scan first. Null when a newer scan was in a town far from
 * the round's, or says that the parcel waited in another country or at a place the gazetteer doesn't know. A wait that
 * names nothing keeps the round's town: more than nine in ten of the pickup points that are placed are within 50 km of
 * the round before.
 */
function lastRound(scans: readonly TrackingEvent[]): TrackingEvent | null {
  const at = scans.findIndex((scan) => LAST_MILE.has(scan.stage) && inTown(scan.place));
  const round = scans[at]?.place;
  const newest = scans.find((scan) => inTown(scan.place))?.place;
  if (!round || !newest || km(round, newest) > MOVED_ON_KM) return null;
  if (scans.slice(0, at).some((scan) => scan.stage === 'ready_for_pickup' && !open(scan, round))) return null;
  return scans[at]!;
}

/** A town as a scan's place, with nothing more than the map needs. */
function townOf(place: unknown): EventPlace | null {
  if (!inTown(place)) return null;
  const { latitude, longitude, country, name } = place as EventPlace;
  return { latitude, longitude, precision: 'city', country, name };
}

/**
 * The town of a scan as anyone but the parcel's owner reads it on the scan itself (privateDetails.ts): none where its
 * place names the recipient or their street, and the town's own point where it gives the postcode of that street.
 */
function viewerTown(row: JsonObject, scan: TrackingEvent): EventPlace | null {
  const { place } = viewerScan({ stage: scan.stage, description: scan.description, location: scan.location ?? null, place: scan.place ?? null },
    parcelPrivateValues(row.carrier_data, row.tracking_events));
  return townOf(place);
}

/**
 * The town of the address the carrier gives, where the parcel's scans allow it: in the country the delivery names or
 * the parcel was last seen in, or the country anyone else gets would be a stop of its own on their map. Null for a
 * parcel that waited at a pickup point, whose town isn't always the address's, and where its last round was elsewhere
 * or its last town is too far for the time it had.
 */
function homeTown(row: JsonObject, served: JsonObject, scans: readonly TrackingEvent[], before: number, round: EventPlace | null): EventPlace | null {
  if (scans.some((scan) => scan.stage === 'ready_for_pickup')) return null;
  if (isRecord(row.carrier_data) && row.carrier_data.pickup_point) return null;
  const home = addressTown(row, served);
  if (!home || scans.find((scan) => scan.place)?.place?.country !== home.country) return null;
  if (round) return round.country === home.country && km(round, home) <= MOVED_ON_KM ? home : null;
  const seen = scans.slice(before).find((scan) => inTown(scan.place));
  if (!seen?.place) return home;
  const hours = (Date.parse(scans[before - 1]!.occurredAt) - Date.parse(seen.occurredAt)) / 3_600_000;
  return km(seen.place, home) <= MOVED_ON_KM + hours * KM_AN_HOUR ? home : null;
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
const km = (a: EventPlace, b: EventPlace): number => distanceKm([a.longitude, a.latitude], [b.longitude, b.latitude]);
