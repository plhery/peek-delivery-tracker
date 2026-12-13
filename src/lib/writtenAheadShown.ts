import { useEffect } from 'react';
import { trackAction } from './analytics';

const counted = new Set<string>();

/** Which written-ahead line a card or a parcel's page shows: the pre-written timeline's, or the written step's. */
export type WrittenAheadShown = 'timeline' | 'step';

const ACTIONS = { timeline: 'parcel-written-ahead-shown', step: 'parcel-written-ahead-step-shown' } as const;

/**
 * Counts what a card or a parcel's page says of a carrier that writes its route ahead: `parcel-written-ahead-shown` for
 * its pre-written timeline, not real scans (`writtenAheadOnly`), `parcel-written-ahead-step-shown` for how far that
 * route goes, as no real scan (`writtenAheadStep`). Each at most once a day for each parcel on this page load.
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
