import { useEffect } from 'react';
import { trackAction } from './analytics';

const counted = new Set<string>();

/**
 * Counts `parcel-written-ahead-shown` when a card or a parcel's page says the carrier posts a pre-written timeline, not
 * real scans (`writtenAheadOnly`): at most once a day for each parcel on this page load.
 */
export function useWrittenAheadShown(parcelId: string, shown: boolean): void {
  useEffect(() => {
    if (!shown) return;
    const today = new Date();
    const key = `${parcelId}:${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    if (counted.has(key)) return;
    counted.add(key);
    trackAction('parcel-written-ahead-shown');
  }, [parcelId, shown]);
}

/** Forgets what was counted, for tests. */
export function resetWrittenAheadShown(): void {
  counted.clear();
}
