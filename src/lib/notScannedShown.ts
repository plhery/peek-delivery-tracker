import type { NotScannedReason } from './analytics';
import { useShownToday } from './shownToday';

/**
 * Counts `parcel-not-scanned-shown` when a parcel's page says what is known of one no carrier has scanned
 * (`notScannedLine`), or to ask the seller of one announced three weeks ago (`announcedLong`), as `reason`.
 */
export function useNotScannedShown(parcelId: string, reason: NotScannedReason | null): void {
  useShownToday('parcel-not-scanned-shown', parcelId, reason !== null, reason ?? undefined);
}
