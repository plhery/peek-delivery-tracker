import { useShownToday } from './shownToday';

/** Counts `parcel-collect-by-shown` when a card or a parcel's page names the last day to collect it (`parcelCollectBy`). */
export function useCollectByShown(parcelId: string, shown: boolean): void {
  useShownToday('parcel-collect-by-shown', parcelId, shown);
}
