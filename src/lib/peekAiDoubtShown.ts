import { useEffect } from 'react';
import { trackAction } from './analytics';

const counted = new Set<string>();

/**
 * Counts `peek-ai-doubt-shown` when a card or a parcel's page marks the carrier's date with Peek AI's "?" ("maybe
 * later"): at most once a day for each parcel on this page load.
 */
export function usePeekAiDoubtShown(parcelId: string, shown: boolean): void {
  useEffect(() => {
    if (!shown) return;
    const today = new Date();
    const key = `${parcelId}:${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    if (counted.has(key)) return;
    counted.add(key);
    trackAction('peek-ai-doubt-shown');
  }, [parcelId, shown]);
}

/** Forgets what was counted, for tests. */
export function resetPeekAiDoubtShown(): void {
  counted.clear();
}
