import { useShownToday } from './shownToday';

/**
 * Counts `peek-ai-likely-shown` when a card or a parcel's page adds Peek AI's likeliest day to its words ("by end of
 * next week, most likely Thu 3 Dec").
 */
export function usePeekAiLikelyShown(parcelId: string, shown: boolean): void {
  useShownToday('peek-ai-likely-shown', parcelId, shown);
}
