import { useEffect } from 'react';
import { trackAction } from './analytics';

/** Counts once per parcel, as its page says that its carrier found no parcel with the postcode given. Never the postcode. */
export function usePostcodeRefusedShown(parcelId: string, shown: boolean) {
  useEffect(() => { if (shown) trackAction('postcode-refused-shown'); }, [parcelId, shown]);
}
