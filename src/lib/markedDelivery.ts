import type { ParcelWithEvents, TrackingEvent } from '../types';
import { currentStage } from './stages';

/**
 * A parcel its owner marked as delivered, which its carrier never said. The mark is the owner's word, never a scan:
 * the parcel shows it as one more step, delivered at the mark's moment and flagged `marked`, so every reader of the
 * parcel's stage reads it as delivered. The step is made from the mark each time the parcel is read and is never
 * stored, sent or counted as news. The carrier's word wins: a row that delivers or returns the parcel, or any scan
 * after the mark, takes it away (the server for an account's parcel, `markOvertaken` for one kept on this device).
 */
export function withDeliveryMark<T extends ParcelWithEvents>(parcel: T, markedAt: string | null | undefined): T {
  const events = parcel.events.some((event) => event.marked) ? parcel.events.filter((event) => !event.marked) : parcel.events;
  const at = markedAt && Number.isFinite(Date.parse(markedAt)) ? markedAt : undefined;
  if (!at) {
    if (events === parcel.events && parcel.markedDeliveredAt === undefined) return parcel;
    const unmarked = { ...parcel, events };
    delete unmarked.markedDeliveredAt;
    return unmarked;
  }
  const step: TrackingEvent = { id: markedStepId(parcel.id), parcelId: parcel.id, stage: 'delivered', description: '', occurredAt: at, marked: true };
  return { ...parcel, markedDeliveredAt: at, events: [...events, step] };
}

export const markedStepId = (parcelId: string) => `marked-delivered:${parcelId}`;

/**
 * What its carrier said overtook a mark: its last row delivers or returns the parcel, or a row is newer than the mark.
 * One the marked copy (`known`) holds already doesn't count: its carrier dated it ahead before the parcel was marked.
 */
export function markOvertaken(events: readonly TrackingEvent[], markedAt: string, known: readonly TrackingEvent[] = []): boolean {
  const at = Date.parse(markedAt);
  if (!Number.isFinite(at)) return true;
  let last: TrackingEvent | null = null;
  for (const event of events) {
    if (event.marked) continue;
    const when = Date.parse(event.occurredAt);
    if (when > at && !known.some((row) => row.stage === event.stage && row.occurredAt === event.occurredAt)) return true;
    if (!last || when >= Date.parse(last.occurredAt)) last = event;
  }
  return last?.stage === 'delivered' || last?.stage === 'returned';
}

/**
 * Whether the reader may mark the parcel as delivered, or take the mark back: one of their own, kept on their list, with
 * a number, which its carrier has not delivered or returned.
 */
export function markable(parcel: ParcelWithEvents): boolean {
  return !parcel.archivedAt && !!parcel.trackingNumber.trim() && markableStage(parcel);
}

/** Whether the parcel's steps leave it to be marked, or it is marked: its carrier has not delivered or returned it. */
export function markableStage(parcel: ParcelWithEvents): boolean {
  if (parcel.markedDeliveredAt) return true;
  const stage = currentStage(parcel.events, parcel.returnHeld);
  return stage !== 'delivered' && stage !== 'returned';
}
