import { useEffect } from 'react';
import { trackAction } from './analytics';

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

/** Counts `parcel-returning-shown` when a card or a parcel's page says its return is in progress (`returnInProgress`). */
export function useReturningShown(parcelId: string, shown: boolean): void {
  useShown('parcel-returning-shown', parcelId, shown);
}

/** Counts `carrier-refusal-shown` when a card or a parcel's page says its carrier can't be checked (`carrierTrouble`). */
export function useRefusalShown(parcelId: string, shown: boolean): void {
  useShown('carrier-refusal-shown', parcelId, shown);
}

/** Forgets what was counted, for tests. */
export function resetReturningShown(): void {
  counted.clear();
}
