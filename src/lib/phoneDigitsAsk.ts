import { useEffect } from 'react';
import { trackAction, type AnalyticsOutcome } from './analytics';

/** Counts once per parcel, as its page says so, that its carrier refused the phone digits given. Never the digits. */
export function useDigitsRefusedShown(parcelId: string, shown: boolean) {
  useEffect(() => { if (shown) trackAction('phone-digits-refused-shown'); }, [parcelId, shown]);
}

/** Counts other digits given for refused ones, or that they could not be sent. Never the digits. */
export function countDigitsGiven(outcome: Extract<AnalyticsOutcome, 'success' | 'error'>) {
  trackAction('phone-digits-refused-given', outcome);
}
