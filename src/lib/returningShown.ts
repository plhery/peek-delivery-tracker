import { useEffect } from 'react';
import type { ParcelWithEvents } from '../types';
import { trackAction } from './analytics';
import { goesToPickupPoint, returnInProgress, wasSentBack } from './stages';

const counted = new Set<string>();

/** Counts `name` when a card or a parcel's page says it: at most once a day for each parcel on this page load. */
function useShown(name: string, parcelId: string, shown: boolean): void {
  useEffect(() => {
    if (!shown) return;
    const today = new Date();
    const key = `${name}:${parcelId}:${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    if (counted.has(key)) return;
    counted.add(key);
    trackAction(name);
  }, [name, parcelId, shown]);
}

/**
 * Counts `parcel-sent-back-shown` when a card or a parcel's page says it was sent back (`wasSentBack`),
 * `parcel-returning-shown` when it says its return is in progress (`returnInProgress`), and `parcel-to-point-shown` when it
 * says its round goes to a pickup point (`goesToPickupPoint`).
 */
export function useReturningShown(parcel: ParcelWithEvents): void {
  const sentBack = wasSentBack(parcel);
  useShown('parcel-sent-back-shown', parcel.id, sentBack);
  useShown('parcel-returning-shown', parcel.id, !sentBack && returnInProgress(parcel));
  useShown('parcel-to-point-shown', parcel.id, goesToPickupPoint(parcel));
}

/** Counts `parcel-long-wait-shown` when a parcel's page says since when it waits at its pickup point (`longWaitLine`). */
export function useLongWaitShown(parcelId: string, shown: boolean): void {
  useShown('parcel-long-wait-shown', parcelId, shown);
}

/** Counts `parcel-pickup-hours-shown` when a parcel's page says when its pickup point is open (`pickupHoursLine`). */
export function usePickupHoursShown(parcelId: string, shown: boolean): void {
  useShown('parcel-pickup-hours-shown', parcelId, shown);
}

/** Counts `carrier-refusal-shown` when a card or a parcel's page says its carrier can't be checked (`carrierTrouble`). */
export function useRefusalShown(parcelId: string, shown: boolean): void {
  useShown('carrier-refusal-shown', parcelId, shown);
}

/** Forgets what was counted, for tests. */
export function resetReturningShown(): void {
  counted.clear();
}
