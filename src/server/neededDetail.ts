import 'server-only';

import { carrierRequirements } from '../lib/carriers';
import { numberToCheck } from '../lib/messages';
import type { CarrierId } from '../types';
import { isRecord, type JsonObject } from './types';

export type NeededDetail = 'postcode' | 'phone_digits';

/**
 * What a carrier waits for from the parcel's owner before the parcel can show a first scan (`needs_detail`): the delivery
 * postcode the parcel's carrier, or another one holding it, asked for on its last answer (`routing.input_needed`), or the
 * last 4 digits of a phone, without which the catalog says that its carrier shows nothing. The apps name it as the
 * parcel's status, as its page asks for it: waiting, or a failed update, would say that there is nothing to do. Null
 * before the first check, once the detail is given, for a number to check, an archived parcel and one with a scan.
 */
export function neededDetail(row: JsonObject, stage: unknown = row.current_stage): NeededDetail | null {
  if (stage !== 'pending' || row.archived_at != null || row.last_synced_at == null
    || (row.sync_status !== 'waiting' && row.sync_status !== 'error')
    || numberToCheck(typeof row.sync_error === 'string' ? row.sync_error : null)) return null;
  const routing = isRecord(row.carrier_data) && isRecord(row.carrier_data.routing) ? row.carrier_data.routing : {};
  const asked = isRecord(routing.input_needed) ? routing.input_needed : null;
  if (asked?.field === 'dpdPostcode' && (asked.carrier !== row.carrier || !String(row.dpd_postcode ?? '').trim())) return 'postcode';
  const digits = !row.phone_digits && carrierRequirements(String(row.carrier) as CarrierId, String(row.tracking_number ?? ''))
    .some(({ field }) => field === 'phoneDigits');
  return digits ? 'phone_digits' : null;
}

/**
 * Carriers that show a parcel only with its delivery postcode, and answer a wrong one as they answer a number they don't
 * know. (Any carrier's own word that it refuses the postcode is stored: `routing.postcode_refused`.)
 */
const POSTCODE_OR_NUMBER: ReadonlySet<unknown> = new Set<CarrierId>(['mondial-relay', 'gls-es', 'paack']);

/** How long a new parcel may take to reach its carrier's tracker before the postcode is named too. */
const POSTCODE_NAMED_AFTER_MS = 2 * 24 * 60 * 60_000;

/**
 * Whether a parcel its carrier finds nothing for may have the wrong postcode (`POSTCODE_OR_NUMBER`): two days after it was
 * added, the carrier's newest answer still knows no such parcel. Its owner is then told that the carrier found none with
 * that postcode, as of one it refuses, and can change it. Worked out as the parcel is served and never stored: the
 * postcode may well be right, so the parcel is checked as often as before and the postcode offered for the next one.
 */
export function postcodeFindsNothing(row: JsonObject, stage: unknown = row.current_stage, now = Date.now()): boolean {
  if (!POSTCODE_OR_NUMBER.has(row.carrier) || stage !== 'pending' || row.archived_at != null || row.last_synced_at == null
    || !String(row.dpd_postcode ?? '').trim() || !(now - Date.parse(String(row.created_at)) >= POSTCODE_NAMED_AFTER_MS)) return false;
  const routing = isRecord(row.carrier_data) && isRecord(row.carrier_data.routing) ? row.carrier_data.routing : {};
  const answer = isRecord(routing.failures) ? routing.failures[String(row.carrier)] : null;
  return isRecord(answer) && (answer.kind === 'not_found' || (answer.kind === 'no_history' && answer.listed !== true && answer.withheld !== true))
    && carrierRequirements(row.carrier as CarrierId, String(row.tracking_number ?? ''), typeof row.tracking_url === 'string' ? row.tracking_url : undefined)
      .some(({ field }) => field === 'dpdPostcode');
}
