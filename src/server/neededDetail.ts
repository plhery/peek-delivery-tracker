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
