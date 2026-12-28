import { collectedFromPickupPoint, scansToDelivery } from '../lib/stages';
import type { Stage } from '../types';
import { placesApart } from './eventIdentity';
import { isRecord, type JsonObject } from './types';

const ON_THE_MOVE: ReadonlySet<string> = new Set<Stage>(['in_transit', 'customs', 'out_for_delivery', 'failed_attempt', 'returned']);

const named = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';

/**
 * The carrier delivering the parcel a saved result tells of: the partner a
 * handoff reached (`active_tracking_carrier`), else the carrier its routing
 * asked, else the parcel's own. Changing a parcel's carrier drops the partner
 * and leaves the routing, so a result saved before still names its carrier.
 */
export function deliveringCarrier(data: JsonObject, carrier: string): string {
  if (named(data.active_tracking_carrier)) return data.active_tracking_carrier;
  const routed = isRecord(data.routing) ? data.routing.configured_carrier : undefined;
  return named(routed) ? routed : carrier;
}

/** Whether a new answer gives only the name of the saved point, which has its address too. */
function onlyNames(point: string, saved: string): boolean {
  const [name, ...address] = saved.split('\n');
  const plain = (text: string) => text.normalize('NFC').trim().toLowerCase();
  return address.some((line) => line.trim() !== '') && plain(point) === plain(name!);
}

/**
 * Whether the parcel left its pickup point since the scans stored before were read, and so waits at another one: a scan
 * of this check moves it after the newest stored scan that had it wait, or after them all when none did, or has it wait
 * in another place after that one.
 */
function leftSince(stored: readonly JsonObject[], events: readonly JsonObject[]): boolean {
  const at = (scan: JsonObject) => Date.parse(String(scan.occurred_at ?? '')) || 0;
  const waits = stored.filter((scan) => scan.stage === 'ready_for_pickup');
  const waited = Math.max(0, ...(waits.length ? waits : stored).map(at));
  const waiting = waits.find((scan) => at(scan) === waited);
  return events.some((scan) => at(scan) > waited && (ON_THE_MOVE.has(String(scan.stage))
    || (waiting !== undefined && scan.stage === 'ready_for_pickup' && placesApart(waiting, scan))));
}

/**
 * The pickup point kept from the saved result when the new one names none:
 * most carriers name the point only while the parcel waits there, and a
 * universal provider answering in the carrier's place never does. It is kept
 * for a parcel that still waits there while such a provider answers and the
 * carrier does not (`leftSince`), and for a delivered one that was collected
 * there, when
 *
 * - the parcel is delivered and was collected there: its last movement before
 *   the delivery, in the saved scans and the new ones, made it ready for
 *   pickup, or, when no scan moved it, the saved stage was ready for pickup.
 *   Taken back out for delivery after it waited, it was brought to the door;
 * - the same carrier delivers it: the parcel's own, or the partner a handoff
 *   reached, even through a universal provider. A partner reached since, or a
 *   carrier the owner or a correction chose instead, never takes the point.
 *
 * `data` is the carrier data about to be saved, `stage` the stage saved with
 * it, `carrier` the parcel's carrier after this check, `stored` its scans
 * before it and `events` those it brings. A point the new
 * result names itself wins, so the answer is then undefined, as it is whenever
 * the point is not kept. A bare name is no other point: some carriers give the
 * address only while the parcel waits, or from a directory that can fail, so
 * the saved point of that name stays with its address, waiting or collected.
 */
export function collectedPickupPoint(
  parcel: JsonObject,
  data: JsonObject,
  stage: string,
  carrier: string,
  stored: readonly JsonObject[],
  events: readonly JsonObject[] = [],
): string | undefined {
  const saved = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const point = saved.pickup_point;
  if (!named(point)) return undefined;
  if (deliveringCarrier(saved, String(parcel.carrier ?? '')) !== deliveringCarrier(data, carrier)) return undefined;
  if (named(data.pickup_point)) return onlyNames(data.pickup_point, point) ? point : undefined;
  if (stage === 'ready_for_pickup') {
    return parcel.current_stage === stage && typeof data.tracking_provider === 'string' && data.carrier_answered !== true
      && !leftSince(stored, events) ? point : undefined;
  }
  if (stage !== 'delivered') return undefined;
  const collected = collectedFromPickupPoint(scansToDelivery([...stored, ...events].map((scan) => ({
    id: String(scan.provider_event_id ?? ''), stage: String(scan.stage ?? '') as Stage, occurredAt: String(scan.occurred_at ?? ''),
  }))));
  return (collected ?? parcel.current_stage === 'ready_for_pickup') ? point : undefined;
}
