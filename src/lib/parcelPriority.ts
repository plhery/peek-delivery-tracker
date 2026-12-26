import type { ApiDeliveryRequest } from '../generated/apiContract';
import { openDeliveryRequest } from './deliveryRequest';
import { generatedScans } from './generatedTrack';
import { currentEvent, currentStage, latestUpdate, returnInProgress } from './stages';
import { awaitedCarrier, liveEstimateDay, parcelIsUnannounced } from './parcelStatus';
import type { ParcelWithEvents, RecipientAction } from '../types';

const DAY = 86_400_000;

export type ParcelAttention =
  | 'returning'
  | 'sync_error'
  | 'failed_attempt'
  | `customs_${RecipientAction}`
  | ApiDeliveryRequest['kind']
  | 'ready_for_pickup'
  | 'exception'
  | 'customs'
  | 'generated'
  | 'stalled'
  | 'not_announced';

export interface PrioritizedParcels {
  attention: Array<{ parcel: ParcelWithEvents; reason: ParcelAttention }>;
  arrivingToday: ParcelWithEvents[];
  onTheWay: ParcelWithEvents[];
}

function dateKey(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The day a carrier's estimate names, as it wrote it. The reader's own is `liveEstimateDay`. */
export function expectedDeliveryDay(value: string | undefined): string | null {
  const match = /^(\d{4}-\d{2}-\d{2})(?:$|[ T])/.exec(value?.trim() ?? '');
  return match?.[1] ?? null;
}

export function parcelAttention(
  parcel: ParcelWithEvents,
  now: number = Date.now(),
): ParcelAttention | null {
  const current = currentEvent(parcel.events, parcel.returnHeld);
  // Its reader has the parcel, by their own word (markedDelivery.ts).
  if (current?.marked) return null;
  // On its way back to its sender, whatever its newest scan says.
  if (returnInProgress(parcel)) return 'returning';
  // The carrier waits on the recipient until a later scan says it moved on.
  if (current?.recipientAction) return `customs_${current.recipientAction}`;
  // Or for the right address, over the scans that leave it waiting.
  const request = openDeliveryRequest(parcel, now);
  if (request) return request.kind;
  switch (current?.stage) {
    case 'failed_attempt': return 'failed_attempt';
    case 'ready_for_pickup': return 'ready_for_pickup';
    case 'exception': return 'exception';
    case 'customs': return 'customs';
  }
  // Made-up moves say nothing of where the parcel is, whether the latest check failed or how old they are.
  if (generatedScans(parcel.events).length) return 'generated';
  // A parcel with no scans whose carrier could not be reached says it waits for that carrier.
  if (parcel.syncStatus === 'error' && !awaitedCarrier(parcel)) return 'sync_error';

  const latest = latestUpdate(parcel);
  const latestTime = latest ? new Date(latest.occurredAt).getTime() : NaN;
  if (
    Number.isFinite(latestTime)
    && ['registered', 'accepted', 'in_transit'].includes(current?.stage ?? '')
    && now - latestTime >= 4 * DAY
  ) {
    return 'stalled';
  }
  // Out for delivery on a day that has ended on the parcel's clock, with no scan since: that round is over.
  const roundEnds = Date.parse(parcel.deliveryRoundEndsAt ?? '');
  if (current?.stage === 'out_for_delivery' && Number.isFinite(roundEnds) && now >= roundEnds) return 'stalled';

  const created = new Date(parcel.createdAt).getTime();
  if (
    parcelIsUnannounced(parcel)
    && Number.isFinite(created)
    && now - created >= 2 * DAY
  ) {
    return 'not_announced';
  }
  return null;
}

/**
 * The day a parcel sorts by, soonest first: the one its page expects it (`liveEstimateDay`), on this device's calendar,
 * as `parcelArrivesToday` reads it. No day comes last, and so does one that had passed at `now`: a carrier may still name
 * it, and the reader is no longer shown it.
 */
function sortDay(parcel: ParcelWithEvents, now: number): string {
  return liveEstimateDay(parcel, now) ?? '9999-99-99';
}

export function compareParcelPriority(
  first: ParcelWithEvents,
  second: ParcelWithEvents,
  now: number,
): number {
  const firstDay = sortDay(first, now);
  const secondDay = sortDay(second, now);
  if (firstDay !== secondDay) return firstDay.localeCompare(secondDay);
  const firstUpdate = currentEvent(first.events, first.returnHeld)?.occurredAt ?? first.createdAt;
  const secondUpdate = currentEvent(second.events, second.returnHeld)?.occurredAt ?? second.createdAt;
  return secondUpdate.localeCompare(firstUpdate);
}

/**
 * Whether the parcel is out for delivery on a round whose day has not ended on the parcel's clock
 * (`deliveryRoundOverAt`), or on this device's when the server named none: it arrives today, whichever day its
 * estimate named.
 */
export function parcelOnDeliveryRound(parcel: ParcelWithEvents, now = Date.now()): boolean {
  const current = currentEvent(parcel.events, parcel.returnHeld);
  if (current?.stage !== 'out_for_delivery' || returnInProgress(parcel)) return false;
  const over = Date.parse(parcel.deliveryRoundOverAt ?? parcel.deliveryRoundEndsAt ?? '');
  if (Number.isFinite(over)) return now < over;
  const sent = new Date(current.occurredAt);
  return !Number.isNaN(sent.getTime()) && dateKey(sent) === dateKey(new Date(now));
}

/** Whether a parcel comes today: the day its page expects it is today, or it is on today's delivery round. */
export function parcelArrivesToday(parcel: ParcelWithEvents, now = Date.now()): boolean {
  return liveEstimateDay(parcel, now) === dateKey(new Date(now)) || parcelOnDeliveryRound(parcel, now);
}

export function prioritizeActiveParcels(
  parcels: ParcelWithEvents[],
  now: number = Date.now(),
  compare: (first: ParcelWithEvents, second: ParcelWithEvents) => number = (
    (first, second) => compareParcelPriority(first, second, now)
  ),
): PrioritizedParcels {
  const attention: PrioritizedParcels['attention'] = [];
  const arrivingToday: ParcelWithEvents[] = [];
  const onTheWay: ParcelWithEvents[] = [];

  for (const parcel of parcels) {
    const reason = parcelAttention(parcel, now);
    if (reason) attention.push({ parcel, reason });
    else if (parcelArrivesToday(parcel, now)) arrivingToday.push(parcel);
    else onTheWay.push(parcel);
  }

  attention.sort((first, second) => compare(first.parcel, second.parcel));
  arrivingToday.sort(compare);
  onTheWay.sort(compare);
  return { attention, arrivingToday, onTheWay };
}

export function isActiveParcel(parcel: ParcelWithEvents): boolean {
  const stage = currentStage(parcel.events, parcel.returnHeld);
  return !parcel.archivedAt && (stage === null || (stage !== 'delivered' && stage !== 'returned'));
}

/** Next up describes an arrival or pickup; tracking problems have their own notices. */
export function nextPriorityParcel(parcels: ParcelWithEvents[], now = Date.now()): ParcelWithEvents | null {
  const today = dateKey(new Date(now));
  const candidates = parcels.filter((parcel) => {
    if (!isActiveParcel(parcel)) return false;
    const reason = parcelAttention(parcel, now);
    return !reason || reason === 'ready_for_pickup'
      || (reason === 'sync_error' && currentStage(parcel.events, parcel.returnHeld) === 'out_for_delivery');
  });
  const urgency = (parcel: ParcelWithEvents) => {
    if (currentStage(parcel.events, parcel.returnHeld) === 'ready_for_pickup') return 0;
    return currentStage(parcel.events, parcel.returnHeld) === 'out_for_delivery'
      || liveEstimateDay(parcel, now) === today ? 1 : 2;
  };
  // Next up draws the parcel's route: of two due the same day, the one with places to draw goes first.
  const unplaced = (parcel: ParcelWithEvents) => parcel.events.some((event) => event.place) ? 0 : 1;
  return candidates.sort((a, b) => urgency(a) - urgency(b) || sortDay(a, now).localeCompare(sortDay(b, now))
    || unplaced(a) - unplaced(b) || compareParcelPriority(a, b, now))[0] ?? null;
}
