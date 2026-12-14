import 'server-only';
import { SupabaseError, type SupabaseServiceClient } from './supabase';
import { deliveryPostcodeValue, type DeliveryPostcodeValue } from './validation';

/*
 * A guest's delivery postcode (docs/ROUTING.md, Postcodes on a parcel link): the one their device keeps in its Settings,
 * as an account saves one in its own. The device sends it with each request it makes with a lookup's owner key, in
 * `X-Peek-Postcode`: `<country> <postcode>`, an ISO 3166-1 code then the postcode, or `none` once cleared. The lookup's
 * link keeps it (parcel_links.delivery_postcode) and no answer shows it. While the lookup is its parcel's only one, the
 * parcel's check gives it as it gives an account's (accountPostcode.ts). An app from before it sends no header, and the
 * link keeps what it had.
 */

/** The postcode the request's device keeps, null when it keeps none, undefined when the request says nothing readable. */
export function devicePostcode(request: Pick<Request, 'headers'>): DeliveryPostcodeValue | null | undefined {
  const header = request.headers.get('x-peek-postcode')?.trim();
  if (header === undefined || header === '') return undefined;
  if (header.toLowerCase() === 'none') return null;
  const named = /^([A-Za-z]{2})\s+(\S.{0,16})$/.exec(header);
  if (!named) return undefined;
  try {
    return deliveryPostcodeValue({ country: named[1], postcode: named[2] }) ?? undefined;
  } catch {
    // A postcode the server does not read leaves the link's as it was.
    return undefined;
  }
}

/**
 * Keeps on the link the postcode the request's device keeps, for the holder of its owner key (`keyHash`). A failure
 * leaves the link's as it was: the request goes on.
 */
export async function keepDevicePostcode(service: SupabaseServiceClient, linkId: string, keyHash: string | null,
  request: Pick<Request, 'headers'>): Promise<void> {
  const value = devicePostcode(request);
  if (value === undefined || !keyHash) return;
  try {
    await service.setParcelLinkDeliveryPostcode(linkId, keyHash, value);
  } catch (error) {
    if (!(error instanceof SupabaseError)) throw error;
  }
}
