import { useEffect } from 'react';
import { trackAction } from './analytics';

const counted = new Set<string>();

/** What a carrier's schedule holds where a card or a parcel's page says it posts one: a step past the scans, or none yet. */
export type WrittenAheadShown = 'timeline' | 'step';

const ACTIONS = { timeline: 'parcel-written-ahead-shown', step: 'parcel-written-ahead-step-shown' } as const;

/**
 * Counts a card or a parcel's page that says the carrier posts a schedule, not real scans:
 * `parcel-written-ahead-step-shown` when that schedule reaches past the scans (`writtenAheadStep`),
 * `parcel-written-ahead-shown` when it doesn't and nothing is confirmed past the order's registration
 * (`writtenAheadOnly`). Each at most once a day for each parcel on this page load.
 */
export function useWrittenAheadShown(parcelId: string, shown: WrittenAheadShown | null): void {
  useEffect(() => {
    if (!shown) return;
    const today = new Date();
    const key = `${shown}:${parcelId}:${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    if (counted.has(key)) return;
    counted.add(key);
    trackAction(ACTIONS[shown]);
  }, [parcelId, shown]);
}

/** Forgets what was counted, for tests. */
export function resetWrittenAheadShown(): void {
  counted.clear();
}
