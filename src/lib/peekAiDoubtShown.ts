import { useShownToday } from './shownToday';

/** Counts `peek-ai-doubt-shown` when a card or a parcel's page marks the carrier's date with Peek AI's "?" ("maybe after that day"). */
export function usePeekAiDoubtShown(parcelId: string, shown: boolean): void {
  useShownToday('peek-ai-doubt-shown', parcelId, shown);
}
