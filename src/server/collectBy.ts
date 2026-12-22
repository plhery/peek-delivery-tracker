import { DateTime } from 'luxon';
import { currentEvent } from '../lib/stages';
import type { ApiPackageRow } from '../generated/apiContract';
import { toParcel } from '../store/apiRepo';
import { deliveringCarrier } from './collectedPickupPoint';
import { isRecord, type JsonObject } from './types';

/** Where a parcel's last day to collect is kept, among its carrier data: a day, as `2026-12-28`. */
export const COLLECT_BY = 'collect_by';

/** Until this hour, a moment to collect by says that the day before is the last one a reader can come. */
const NIGHT_ENDS = 6;

const day = (value: unknown): string | null => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;

/**
 * The last day a parcel can be collected, from what its carrier states (`pickup_deadline`: a day, or a moment). A
 * moment's day is read on the offset it states, a "Z" one on `zone`, the clock of the carrier delivering the parcel; one
 * in the night, midnight included, ends the day before.
 */
export function lastDayToCollect(deadline: unknown, zone: string | DateTime['zone']): string | null {
  if (typeof deadline !== 'string') return null;
  const stated = deadline.trim();
  if (day(stated)) return stated;
  if (!/T\d{2}:\d{2}/.test(stated)) return null;
  const at = DateTime.fromISO(stated, /[+-]\d{2}:?\d{2}$/.test(stated) ? { setZone: true } : { zone });
  if (!at.isValid) return null;
  return (at.hour < NIGHT_ENDS ? at.minus({ days: 1 }) : at).toISODate();
}

/**
 * The last day to collect saved with a check: the one its answer names while the parcel waits. The saved day stays while
 * a universal provider answers for the carrier, since only the carrier names it, and once the parcel was collected or
 * went back, which tells whether it was collected in time; not when the carrier itself waits with no day any more, nor
 * once another carrier delivers the parcel. `data` is the carrier data about to be saved, `stage` the stage saved with it
 * and `carrier` the parcel's carrier after this check.
 */
export function lastDayKept(parcel: JsonObject, data: JsonObject, stage: string, carrier: string, zone: string | DateTime['zone']): string | null {
  const waits = stage === 'ready_for_pickup';
  const named = waits ? lastDayToCollect(data.pickup_deadline, zone) : null;
  if (named) return named;
  const saved = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const relayed = waits && typeof data.tracking_provider === 'string';
  if (!relayed && stage !== 'delivered' && stage !== 'returned') return null;
  return deliveringCarrier(saved, String(parcel.carrier ?? '')) === deliveringCarrier(data, carrier) ? day(saved[COLLECT_BY]) : null;
}

/**
 * The last day to collect a parcel as the apps show it (`pickup_deadline`): while it waits at its pickup point by the
 * scans they show (`served`), up to that day on the delivery carrier's clock (`today`), and, when the carrier states a
 * moment on it, up to that moment. None once the parcel is archived.
 */
export function shownLastDay(row: JsonObject, served: JsonObject, today: string, now = Date.now()): string | null {
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const last = day(data[COLLECT_BY]);
  if (!last || row.archived_at || last < today) return null;
  const moment = typeof data.pickup_deadline === 'string' && data.pickup_deadline.includes('T') ? Date.parse(data.pickup_deadline) : NaN;
  if (moment <= now) return null;
  const parcel = toParcel(served as unknown as ApiPackageRow);
  return currentEvent(parcel.events, parcel.returnHeld)?.stage === 'ready_for_pickup' ? last : null;
}
