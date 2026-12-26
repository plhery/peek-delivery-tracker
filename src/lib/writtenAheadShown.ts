import { useShownToday } from './shownToday';

/** What a carrier's schedule holds where a card or a parcel's page says it posts one: a step past the scans, or none yet. */
export type WrittenAheadShown = 'timeline' | 'step';

/**
 * Counts a card or a parcel's page that says the carrier posts a schedule, not real scans:
 * `parcel-written-ahead-step-shown` when that schedule reaches past the scans (`writtenAheadStep`),
 * `parcel-written-ahead-shown` when it doesn't and nothing is confirmed past the order's registration
 * (`writtenAheadOnly`).
 */
export function useWrittenAheadShown(parcelId: string, shown: WrittenAheadShown | null): void {
  useShownToday(shown === 'step' ? 'parcel-written-ahead-step-shown' : 'parcel-written-ahead-shown', parcelId, shown !== null);
}
