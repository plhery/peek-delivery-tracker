import 'server-only';

import { isRecord, type JsonObject } from './types';

/**
 * When Peek last heard from the parcel's carrier, served as `checked_at`: the last check a source answered with
 * something that counts (routing's `last_success_at`), else `last_synced_at` for a parcel whose routing state records no
 * answer. `last_synced_at` says when Peek last asked: every check moves it, one that every source failed included.
 * Null while the parcel waits for a check (`last_synced_at` is null), and never later than `last_synced_at`.
 */
export function checkedAt(row: JsonObject): string | null {
  const synced = typeof row.last_synced_at === 'string' && Number.isFinite(Date.parse(row.last_synced_at)) ? row.last_synced_at : null;
  if (synced === null) return null;
  const routing = isRecord(row.carrier_data) && isRecord(row.carrier_data.routing) ? row.carrier_data.routing : null;
  const answered = typeof routing?.last_success_at === 'string' ? routing.last_success_at : null;
  return answered !== null && Date.parse(answered) <= Date.parse(synced) ? answered : synced;
}
