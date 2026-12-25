import { useEffect } from 'react';
import { trackAction, type AnalyticsOutcome } from './analytics';

/** Why a parcel's page asks for phone digits: its carrier refused those given, or shows its scans only with them and got none. */
export type DigitsAsk = 'refused' | 'more';

/** Counts once per parcel, as its page asks, that it does. Never the digits. */
export function useDigitsAskShown(ask: DigitsAsk, parcelId: string, shown: boolean) {
  useEffect(() => { if (shown) trackAction(`phone-digits-${ask}-shown`); }, [ask, parcelId, shown]);
}

/** Counts the digits given for the ask, or that they could not be sent. Never the digits. */
export function countDigitsGiven(ask: DigitsAsk, outcome: Extract<AnalyticsOutcome, 'success' | 'error'>) {
  trackAction(`phone-digits-${ask}-given`, outcome);
}
