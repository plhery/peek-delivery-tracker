import 'server-only';

import { ON_ITS_WAY } from './destinationPlace';
import { recordPointAheadServed } from './metrics';
import { onceADay } from './onceADay';
import { isRecord, type JsonObject } from './types';

const counts = onceADay();

/**
 * Counts a parcel served with the pickup point it is on its way to, which its page names in a line of its details
 * ("Pickup point"), once a day, by its carrier. The server counts it rather than the pages, so the versions of the apps
 * already installed count too.
 */
export function countPointAhead({ id, carrier, carrier_data: data }: JsonObject, stage: unknown): void {
  if (!isRecord(data) || typeof data.pickup_point !== 'string' || !data.pickup_point.trim() || !ON_ITS_WAY.has(stage as string)) return;
  const by = data.active_tracking_carrier ?? carrier;
  if (counts(id, '')) recordPointAheadServed(typeof by === 'string' ? by : 'unknown');
}
