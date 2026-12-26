import type { ParcelWithEvents, TrackingEvent } from '../types';
import { parcelStage, returnInProgress } from './stages';

/** The scan that says why a parcel goes or went back to its sender (`returnReasonScan`), where its history holds it. */
export function returnReason(parcel: ParcelWithEvents): TrackingEvent | null {
  return parcel.returnReasonScan && (returnInProgress(parcel) || parcelStage(parcel) === 'returned')
    ? parcel.events.find((event) => event.id === parcel.returnReasonScan) ?? null : null;
}
