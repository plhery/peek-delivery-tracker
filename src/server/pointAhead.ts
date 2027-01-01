import 'server-only';

import { ON_ITS_WAY } from './destinationPlace';
import { recordPointAheadServed } from './metrics';
import { isRecord, type JsonObject } from './types';

/** The parcels counted today, by id; a list left open asks for its parcels every 30 seconds. */
const counted = new Map<string, string>();
const COUNTED_PARCELS = 50_000;

/**
 * Counts a parcel served with the pickup point it is on its way to, which its page names in a line of its details
 * ("Pickup point"), once a day, by its carrier. The server counts it rather than the pages, so the versions of the apps
 * already installed count too.
 */
export function countPointAhead({ id, carrier, carrier_data: data }: JsonObject, stage: unknown): void {
  if (!isRecord(data) || typeof data.pickup_point !== 'string' || !data.pickup_point.trim() || !ON_ITS_WAY.has(stage as string)) return;
  const parcel = typeof id === 'string' ? id : '';
  const day = new Date().toISOString().slice(0, 10);
  if (parcel && counted.get(parcel) === day) return;
  if (parcel) {
    counted.delete(parcel);
    counted.set(parcel, day);
    if (counted.size > COUNTED_PARCELS) counted.delete(counted.keys().next().value!);
  }
  const by = data.active_tracking_carrier ?? carrier;
  recordPointAheadServed(typeof by === 'string' ? by : 'unknown');
}
