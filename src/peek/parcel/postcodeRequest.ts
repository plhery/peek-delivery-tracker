import type { PostcodeAskReason } from '../../lib/analytics';
import type { CarrierId, ParcelWithEvents } from '../../types';

/**
 * Why the postcode is asked for: another carrier holds the parcel (`other`), its own carrier can't find it without one
 * (`own`), a carrier the number points to may have it and can't be asked without one (`suggested`), its own carrier
 * refused the one it holds (`refused`) or could not check it (`unverified`), a tracking service asks for it
 * (`provider`), or its own carrier tells more with one (`more`), or where the parcel waits (`pickup`). Sent as the `reason` of the prompt's events.
 */
export type PostcodeAsk = PostcodeAskReason;

/** A postcode the owner of a lookup is asked for: the carrier it goes to, why, and the one given already, if any. */
export interface PostcodeRequest {
  carrier: CarrierId;
  ask: PostcodeAsk;
  /** The postcode the parcel holds, which was refused or could not be checked: the sheet doesn't offer it again. */
  given?: string;
}

/**
 * What the owner of a lookup is asked to give a postcode for, as an account's parcel page asks: the postcode another
 * carrier, its own or one the number points to asks for (`asked`), else a tracking service's ask, else the postcode the
 * parcel's own carrier refused or could not check.
 */
export function postcodeRequest(
  parcel: ParcelWithEvents,
  asked: { carrier: CarrierId; ask: 'other' | 'own' | 'suggested' } | null,
): PostcodeRequest | null {
  if (asked) return asked;
  const provider = parcel.providerInputNeeded;
  if (provider) return { carrier: parcel.carrier, ask: 'provider', ...provider.refusedPostcode ? { given: provider.refusedPostcode } : {} };
  if (!parcel.dpdPostcode?.trim() || (!parcel.postcodeRefused && parcel.dpdPostcodeVerified !== false)) return null;
  return { carrier: parcel.carrier, ask: parcel.postcodeRefused ? 'refused' : 'unverified', given: parcel.dpdPostcode };
}
