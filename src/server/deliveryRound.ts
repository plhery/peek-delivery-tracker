import 'server-only';

import { DateTime } from 'luxon';
import { CARRIER_DEFINITIONS, type CarrierId } from 'universal-parcel-scraper';
import { placeTimeZone, type EventPlace } from 'universal-parcel-scraper/places';
import type { ApiTrackingEventRow } from '../generated/apiContract';
import { currentEvent } from '../lib/stages';
import { toEvent } from '../store/apiRepo';
import { deliveringCarrier, deliveryDayEnd } from './trackingSync';
import { isRecord, type JsonObject } from './types';

/**
 * Carriers whose "out for delivery", as they or a relay copy it, is the destination post's round with that post's
 * attempts and pickup notices left out: the parcel often comes days later with no scan between. Such a round ends
 * that many days after its own day, unless the destination post's own scan took the parcel out.
 */
const RELAYED_ROUND_DAYS: Readonly<Partial<Record<string, number>>> = { 'china-post': 3 };

/**
 * The hour from which a scan out for delivery is the next day's round: a depot loads its vans the evening before, and
 * hardly any parcel scanned that late is delivered before midnight.
 */
export const EVENING_HOUR = 19;

/**
 * When the round a parcel went out on is over (`delivery_round_ends_at`): the end of the day of its newest scan, out
 * for delivery, on the clock where that scan was (`roundZone`), or of the next day when that clock read evening
 * (`EVENING_HOUR`), or for a carrier that relays the destination post's round (`RELAYED_ROUND_DAYS`) some days later;
 * and when that day is over (`delivery_round_over_at`).
 * The apps say the parcel has had no tracking update since that scan once the round's end has passed, whatever the
 * device's clock, and stop showing it out for delivery (widgets) once its day has. None unless the
 * newest scan the apps show (`served`, the row as withEventPlaces serves it, read by the apps' own `currentEvent`) is
 * out for delivery, nor for an archived parcel.
 */
export function deliveryRound(row: JsonObject, served: JsonObject): { ends: string; over: string } | null {
  if (row.archived_at || !Array.isArray(served.tracking_events)) return null;
  const events = served.tracking_events.filter(isRecord).map((event) => toEvent(event as unknown as ApiTrackingEventRow));
  const held = isRecord(served.carrier_data) && served.carrier_data.return_held === true ? true : undefined;
  const current = currentEvent(events, held);
  if (current?.stage !== 'out_for_delivery') return null;
  // The scans served leave out their source: the stored row has it.
  const stored = Array.isArray(row.tracking_events) ? row.tracking_events.filter(isRecord).find((scan) => scan.id === current.id) : undefined;
  const shown = served.tracking_events.filter(isRecord);
  const clock = roundZone(row, shown.find((scan) => scan.id === current.id), shown, stored?.time);
  const at = clock ? DateTime.fromISO(current.occurredAt, { zone: clock.zone }) : null;
  const days = relayedRoundDays(row, stored);
  // No hour to read in a scan dated by its day alone or by the check that saw it, nor on a country's main clock, which
  // can be hours off. A relayed round lasts longer already.
  const evening = clock?.local === true && !current.day && !current.observed && !days && at !== null && at.hour >= EVENING_HOUR;
  const over = at?.isValid ? at.startOf('day').plus({ days: evening ? 2 : 1 }).toISO({ suppressMilliseconds: true }) : deliveryDayEnd(row, current.occurredAt);
  if (!over) return null;
  const ends = days ? DateTime.fromISO(over, { setZone: true }).plus({ days }).toISO({ suppressMilliseconds: true }) : over;
  return { ends: ends ?? over, over };
}

/** A time stating its offset: not a "Z", a UTC instant, nor "-00:00", an unknown one. */
const STATED_OFFSET = /T[\d:.]+(?:\+\d{2}:?\d{2}|-(?!00:?00$)\d{2}:?\d{2})$/;

/**
 * The clock of the place where the scan that took the parcel out was (`scan`, as served, beside the parcel's other
 * `served` scans), in the parcel's destination country when that is known. Its round ends at midnight there, not on
 * the clock of the carrier delivering it (`deliveryDayEnd`), nor on the offset the scan states, which may be the
 * origin's. A forwarder keeps its home clock (JCEX's and XYL's China time for a round in the US or in France), which
 * would end the round in the reader's morning.
 * - When the apps place the scan in a town or a region, that place's clock.
 * - Otherwise, the clock of the newest scan up to it placed in a town or a region of that country, or of the
 *   destination when the scan has no place. A country with several clocks then keeps the right one: Los Angeles's,
 *   not New York's.
 * - Otherwise, the country's main clock: when the scan names that country; when it names no place and the carrier
 *   delivering the parcel doesn't serve that country, so that its clock is another country's (Kun Express's China time
 *   for a round in Czechia); or when `stated`, the time it was given, has the offset that clock keeps then (Speedaf's
 *   +04:00 in Réunion, a country Speedaf serves).
 * Null when none of these applies. `local` when a town or a region gave the clock, not a country alone.
 */
function roundZone(row: JsonObject, scan: JsonObject | undefined, served: readonly JsonObject[], stated: unknown): { zone: string; local: boolean } | null {
  const placeOf = (event: JsonObject | undefined) => isRecord(event?.place) && typeof event.place.country === 'string'
    ? event.place as unknown as EventPlace : null;
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const destination = typeof data.destination_country === 'string' ? data.destination_country.toUpperCase() : '';
  const own = placeOf(scan);
  const country = own?.country.toUpperCase() ?? destination;
  if (!scan || !country || (own && destination && country !== destination)) return null;
  const fine = (place: EventPlace | null): place is EventPlace => place !== null && place.country.toUpperCase() === country
    && (place.precision === 'city' || Boolean(place.region));
  const clock = (zone: string | null, local: boolean) => zone === null ? null : { zone, local };
  if (fine(own)) return clock(placeTimeZone(own), true);
  const at = Date.parse(String(scan.occurred_at));
  const time = (event: JsonObject) => Date.parse(String(event.occurred_at));
  const before = served.filter((event) => fine(placeOf(event)) && time(event) <= at).sort((a, b) => time(b) - time(a))[0];
  if (before) return clock(placeTimeZone(placeOf(before)!), true);
  const main = placeTimeZone({ country, precision: 'country', latitude: 0, longitude: 0, name: country });
  if (own || !main) return clock(main, false);
  const homes = CARRIER_DEFINITIONS[deliveringCarrier(row) as CarrierId]?.countries ?? [];
  if (!homes.some((home) => home.toUpperCase() === country)) return clock(main, false);
  const offset = typeof stated === 'string' && STATED_OFFSET.test(stated) ? DateTime.fromISO(stated, { setZone: true }) : null;
  return offset?.isValid && offset.offset === DateTime.fromMillis(at, { zone: main }).offset ? clock(main, false) : null;
}

/**
 * The days a relayed round lasts after its own (`RELAYED_ROUND_DAYS`): for a parcel filed under such a carrier and not
 * handed to another, whose scan out for delivery is that carrier's or a provider's copy, not another carrier's own.
 */
function relayedRoundDays(row: JsonObject, scan: JsonObject | undefined): number {
  const days = RELAYED_ROUND_DAYS[String(row.carrier)];
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const active = typeof data.active_tracking_carrier === 'string' ? data.active_tracking_carrier : '';
  if (!days || (active && active !== row.carrier)) return 0;
  const source = String(scan?.provider_event_id ?? '').split(':')[0]!;
  return source !== row.carrier && source !== 'unknown' && CARRIER_DEFINITIONS[source as CarrierId] ? 0 : days;
}
