import { useShownToday } from './shownToday';

/**
 * Counts `parcel-round-over-shown` when a card or a parcel's page names the day of a delivery round that is over with no
 * delivery recorded ("Out for delivery on Fri 4 Dec").
 */
export function useRoundOverShown(parcelId: string, roundOver: boolean): void {
  useShownToday('parcel-round-over-shown', parcelId, roundOver);
}
