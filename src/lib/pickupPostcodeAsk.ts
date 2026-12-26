import { useEffect } from 'react';
import { trackAction, type AnalyticsOutcome } from './analytics';

/** Counts once per parcel, as an account's page asks for the postcode that names where the parcel waits (DHL), that it does. */
export function usePickupPostcodeAskShown(parcelId: string, shown: boolean) {
  useEffect(() => { if (shown) trackAction('pickup-postcode-shown'); }, [parcelId, shown]);
}

/** Counts a postcode given for that ask, or that it could not be sent. Never the postcode. */
export function countPickupPostcodeGiven(outcome: Extract<AnalyticsOutcome, 'success' | 'error'>) {
  trackAction('pickup-postcode-given', outcome);
}
