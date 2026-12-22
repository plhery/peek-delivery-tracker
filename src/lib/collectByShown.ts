import { useEffect } from 'react';
import { trackAction } from './analytics';

const counted = new Set<string>();

/**
 * Counts `parcel-collect-by-shown` when a card or a parcel's page names the last day to collect it (`parcelCollectBy`):
 * at most once a day for each parcel on this page load.
 */
export function useCollectByShown(parcelId: string, shown: boolean): void {
  useEffect(() => {
    if (!shown) return;
    const today = new Date();
    const key = `${parcelId}:${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    if (counted.has(key)) return;
    counted.add(key);
    trackAction('parcel-collect-by-shown');
  }, [parcelId, shown]);
}

/** Forgets what was counted, for tests. */
export function resetCollectByShown(): void {
  counted.clear();
}
