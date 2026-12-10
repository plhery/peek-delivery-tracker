import { useEffect } from 'react';
import { trackAction } from './analytics';

const counted = new Set<string>();

/**
 * Counts `parcel-round-over-shown` when a card or a parcel's page names the day of a delivery round that is over with no
 * delivery recorded ("Out for delivery on Fri 4 Dec"): at most once a day for each parcel on this page load.
 */
export function useRoundOverShown(parcelId: string, roundOver: boolean): void {
  useEffect(() => {
    if (!roundOver) return;
    const today = new Date();
    const key = `${parcelId}:${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    if (counted.has(key)) return;
    counted.add(key);
    trackAction('parcel-round-over-shown');
  }, [parcelId, roundOver]);
}

/** Forgets what was counted, for tests. */
export function resetRoundOverShown(): void {
  counted.clear();
}
