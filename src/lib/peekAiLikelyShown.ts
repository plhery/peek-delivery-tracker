import { useEffect } from 'react';
import { trackAction } from './analytics';

const counted = new Set<string>();

/**
 * Counts `peek-ai-likely-shown` when a card or a parcel's page adds Peek AI's likeliest day to its words ("by end of
 * next week, most likely Thu 3 Dec"): at most once a day for each parcel on this page load.
 */
export function usePeekAiLikelyShown(parcelId: string, shown: boolean): void {
  useEffect(() => {
    if (!shown) return;
    const today = new Date();
    const key = `${parcelId}:${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    if (counted.has(key)) return;
    counted.add(key);
    trackAction('peek-ai-likely-shown');
  }, [parcelId, shown]);
}

/** Forgets what was counted, for tests. */
export function resetPeekAiLikelyShown(): void {
  counted.clear();
}
