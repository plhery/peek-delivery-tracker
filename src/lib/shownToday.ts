import { useEffect } from 'react';
import { trackAction, type AnalyticsReason } from './analytics';

const counted = new Set<string>();

/**
 * Counts `name` when a card or a parcel's page says something of a parcel, with its `reason` when it has one: at most once
 * a day for each parcel and reason on this page load.
 */
export function useShownToday(name: string, parcelId: string, shown: boolean, reason?: AnalyticsReason): void {
  useEffect(() => {
    if (!shown) return;
    const today = new Date();
    const key = `${name}:${reason ?? ''}:${parcelId}:${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    if (counted.has(key)) return;
    counted.add(key);
    if (reason) trackAction(name, undefined, undefined, reason); else trackAction(name);
  }, [name, parcelId, shown, reason]);
}

/** Forgets what was counted, for tests. */
export function resetShownToday(): void {
  counted.clear();
}
