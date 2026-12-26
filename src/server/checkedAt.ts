import 'server-only';

import { isRecord, type JsonObject } from './types';

/**
 * When Peek last heard from the parcel's carrier, served as `checked_at`: the last check a source answered with
 * something that counts (routing's `last_success_at`) or a carrier answered by listing the parcel without a scan yet
 * (`listed_at`), whichever is later, else `last_synced_at` for a parcel whose routing state records neither.
 * `last_synced_at` says when Peek last asked: every check moves it, one that every source failed included.
 * Null while the parcel waits for a check (`last_synced_at` is null), and never later than `last_synced_at`.
 */
export function checkedAt(row: JsonObject): string | null {
  const instant = (value: unknown) => typeof value === 'string' && Number.isFinite(Date.parse(value)) ? value : null;
  const synced = instant(row.last_synced_at);
  if (synced === null) return null;
  const routing = isRecord(row.carrier_data) && isRecord(row.carrier_data.routing) ? row.carrier_data.routing : null;
  const [answered, listed] = [instant(routing?.last_success_at), instant(routing?.listed_at)];
  const heard = answered !== null && listed !== null ? (Date.parse(listed) > Date.parse(answered) ? listed : answered) : answered ?? listed;
  return heard !== null && Date.parse(heard) <= Date.parse(synced) ? heard : synced;
}
