import { useEffect } from 'react';
import { trackAction } from './analytics';

const counted = new Set<string>();

/**
 * Counts `parcel-carrier-estimate-shown` when a parcel's page names a day Peek doubts as the carrier's ("Swiss Post
 * estimate: tomorrow", `carrierEstimate`): at most once a day for each parcel on this page load.
 */
export function useCarrierEstimateShown(parcelId: string, shown: boolean): void {
  useEffect(() => {
    if (!shown) return;
    const today = new Date();
    const key = `${parcelId}:${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    if (counted.has(key)) return;
    counted.add(key);
    trackAction('parcel-carrier-estimate-shown');
  }, [parcelId, shown]);
}

/** Forgets what was counted, for tests. */
export function resetCarrierEstimateShown(): void {
  counted.clear();
}
