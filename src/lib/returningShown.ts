import type { ParcelWithEvents } from '../types';
import { useShownToday } from './shownToday';
import { goesToPickupPoint, returnInProgress, wasSentBack } from './stages';

/**
 * Counts `parcel-sent-back-shown` when a card or a parcel's page says it was sent back (`wasSentBack`),
 * `parcel-returning-shown` when it says its return is in progress (`returnInProgress`), and `parcel-to-point-shown` when it
 * says its round goes to a pickup point (`goesToPickupPoint`).
 */
export function useReturningShown(parcel: ParcelWithEvents): void {
  const sentBack = wasSentBack(parcel);
  useShownToday('parcel-sent-back-shown', parcel.id, sentBack);
  useShownToday('parcel-returning-shown', parcel.id, !sentBack && returnInProgress(parcel));
  useShownToday('parcel-to-point-shown', parcel.id, goesToPickupPoint(parcel));
}

/** Counts `parcel-long-wait-shown` when a parcel's page says since when it waits at its pickup point (`longWaitLine`). */
export function useLongWaitShown(parcelId: string, shown: boolean): void {
  useShownToday('parcel-long-wait-shown', parcelId, shown);
}

/** Counts `parcel-pickup-hours-shown` when a parcel's page says when its pickup point is open (`pickupHoursLine`). */
export function usePickupHoursShown(parcelId: string, shown: boolean): void {
  useShownToday('parcel-pickup-hours-shown', parcelId, shown);
}

/** Counts `parcel-step-name-shown` when a parcel's history names a step above words in another language than the reader's (`stepsAbove`). */
export function useStepNameShown(parcelId: string, shown: boolean): void {
  useShownToday('parcel-step-name-shown', parcelId, shown);
}

/** Counts `parcel-local-name-shown` when a parcel's page names its carrier in the reader's own writing (`latinName`). */
export function useLocalNameShown(parcelId: string, shown: boolean): void {
  useShownToday('parcel-local-name-shown', parcelId, shown);
}

/** Counts `parcel-return-reason-shown` when a parcel's page says why it goes or went back to its sender (`returnReason`). */
export function useReturnReasonShown(parcelId: string, shown: boolean): void {
  useShownToday('parcel-return-reason-shown', parcelId, shown);
}

/** Counts `carrier-refusal-shown` when a card or a parcel's page says its carrier can't be checked (`carrierTrouble`). */
export function useRefusalShown(parcelId: string, shown: boolean): void {
  useShownToday('carrier-refusal-shown', parcelId, shown);
}
