import { useEffect } from 'react';
import { trackAction } from './analytics';

/**
 * Where a reader meets the ask for a house number (`addressForm`): Add in the deliveries (`add`), the front door
 * (`door`), a parcel's page (`page`) or the form its button opens (`change`).
 */
export type HouseNumberSpot = 'add' | 'door' | 'page' | 'change';

/** Counts the ask once as it shows. */
export function useHouseNumberShown(shown: boolean, spot: HouseNumberSpot) {
  useEffect(() => { if (shown) trackAction('house-number-shown', undefined, spot); }, [shown, spot]);
}

/** Counts a house number that went with a parcel, never the number itself. */
export function countHouseNumberGiven(spot: HouseNumberSpot) {
  trackAction('house-number-given', undefined, spot);
}
