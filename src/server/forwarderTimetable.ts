/**
 * A forwarder's timetable, once another carrier has the parcel.
 *
 * Some forwarders write their customs, flight and transit steps a fixed number of hours after the row before, whether
 * or not the parcel took them (`timetabled`: TopYou). Until another carrier scans the parcel they are all its reader
 * has. One dated after a scan that shows the parcel in the delivery carrier's hands tells of a step the parcel has
 * behind it (a customs release a day after the arrival at iMile's sorting centre), so the timeline leaves it out and
 * push says nothing of it. The steps dated before that scan stay.
 */
import { classifyWording } from 'universal-parcel-scraper';
import { timetabled } from 'universal-parcel-scraper/app';
import { placesForEvents } from 'universal-parcel-scraper/places';
import { captureOperationalError } from './observability';
import { isRecord, type JsonObject } from './types';

/** Sources that are no carrier's: Peek's own rows and the universal providers', whose copies may be the forwarder's rows. */
const NO_CARRIER = new Set(['', 'app', 'unknown']);
/**
 * Stages that show no parcel in the carrier's hands: its data alone, or customs, where the forwarder's steps may still
 * be to come (Correios lists the declaration sent to customs before the parcel has left China).
 */
const NOT_IN_HAND: ReadonlySet<unknown> = new Set([undefined, null, 'pending', 'registered', 'customs']);
/** The stages a parcel reaches on its delivery round or after it. */
const LAST_MILE: ReadonlySet<unknown> = new Set(['out_for_delivery', 'failed_attempt', 'ready_for_pickup', 'delivered']);

let reported = false;

/** The ids of the parcel's rows a forwarder wrote by its timetable and dated after another carrier had the parcel. */
export function outdatedTimetable(row: JsonObject): Set<string> {
  const events = Array.isArray(row.tracking_events) ? row.tracking_events.filter(isRecord) : [];
  const planned = events.filter((event) => timetabled(source(event), words(event)));
  const outdated = new Set<string>();
  for (const forwarder of new Set(planned.map(source))) {
    const since = inHandsSince(row, events.filter((event) => source(event) !== forwarder));
    for (const step of planned) {
      if (source(step) === forwarder && Date.parse(String(step.occurred_at)) > since) outdated.add(String(step.id));
    }
  }
  return outdated;
}

/**
 * When the other carriers' scans first show the parcel in their hands: the first on the last mile or placed in the
 * country it is going to, or else their second one. The first alone may say no more than that the parcel is on its way
 * to them (DHL's and Ecoscooting's come three to ten days before the next). Infinity when none does.
 */
function inHandsSince(row: JsonObject, events: readonly JsonObject[]): number {
  const scans = events.filter((event) => !NO_CARRIER.has(source(event)) && !NOT_IN_HAND.has(event.stage)
    && classifyWording(words(event)).stage !== 'customs' && Number.isFinite(Date.parse(String(event.occurred_at))))
    .sort((a, b) => Date.parse(String(a.occurred_at)) - Date.parse(String(b.occurred_at)));
  const first = scans[0];
  const shown = first && (LAST_MILE.has(first.stage) || atDestination(row, first)) ? first : scans[1];
  return shown ? Date.parse(String(shown.occurred_at)) : Infinity;
}

/** Whether the scan's text places it in the country the parcel is going to. Without the gazetteer it is not. */
function atDestination(row: JsonObject, scan: JsonObject): boolean {
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  if (typeof data.destination_country !== 'string' || typeof scan.location !== 'string') return false;
  try {
    const [place] = placesForEvents([scan.location], {
      destinationCountry: data.destination_country,
      carriers: [data.active_tracking_carrier, row.carrier].filter((carrier): carrier is string => typeof carrier === 'string'),
    });
    return place?.country === data.destination_country.toUpperCase();
  } catch (error) {
    if (!reported) captureOperationalError(error, { component: 'api', operation: 'locate_forwarder_timetable' });
    reported = true;
    return false;
  }
}

function source(event: JsonObject): string {
  return typeof event.provider_event_id === 'string' ? event.provider_event_id.split(':')[0]! : '';
}

function words(event: JsonObject): string {
  return typeof event.description === 'string' ? event.description : '';
}
