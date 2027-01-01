import 'server-only';

import { carrierRequirements, isCatalogCarrier } from '../../lib/carriers';
import type { CarrierId } from '../../types';
import { accountPostcodeFor, askedPostcodeCarrier, postcodeCleared, waitsForPickupPostcode, type FittingPostcode } from '../accountPostcode';
import { withPostcodeCountry } from '../postcodeCountry';
import { isRecord, type JsonObject } from '../types';
import { packageCarrierValues } from '../validation';
import type { ShopParcelRow } from './parcel';

type Given = Pick<ShopParcelRow, 'postcode' | 'phone_last4' | 'country'>;

/**
 * The postcode a shop gave, as `carrier` takes it for `number`, or null when it does not take it. A shop names the country
 * the parcel goes to, so the postcode is read as from there first, then as one of the carrier's own.
 */
export function shopPostcode(carrier: string, number: string, { postcode, country }: Given): FittingPostcode | null {
  if (!postcode || !isCatalogCarrier(carrier)) return null;
  return accountPostcodeFor(carrier, number, [
    ...(country ? [{ settings: true, dpd_postcode: postcode, postcode_country: country }] : []),
    { carrier, dpd_postcode: postcode, postcode_country: country ? { postcode, country } : undefined },
  ]);
}

function lists(carrier: string, number: string, field: 'dpdPostcode' | 'phoneDigits'): boolean {
  return isCatalogCarrier(carrier) && carrierRequirements(carrier, number).some((requirement) => requirement.field === field);
}

function shopPhone(carrier: string, number: string, digits: string | null): string | null {
  if (!digits || !lists(carrier, number, 'phoneDigits')) return null;
  try {
    return packageCarrierValues({ carrier, phoneDigits: digits }, number).phoneDigits;
  } catch {
    return null;
  }
}

/** What of a shop's details a new parcel's carrier is told: a postcode or a phone's digits only where it reads them. */
export function newPackageInputs(carrier: string, number: string, given: Given): { postcode: FittingPostcode | null; phone: string | null } {
  return {
    postcode: lists(carrier, number, 'dpdPostcode') ? shopPostcode(carrier, number, given) : null,
    phone: shopPhone(carrier, number, given.phone_last4),
  };
}

/** What a carrier change takes from carrier_data (change_owned_package_carrier). */
const CHANGED_CARRIER_FORGETS = ['active_tracking_carrier', 'active_tracking_number', 'swiss_post_ready', 'auto_changed_from',
  'auto_changed_to', 'auto_changed_at'];

/**
 * The write that gives a shop's package what the shop gave and its carrier wants, or null when it has it all: the carrier
 * the shop named since the last check, the postcode of the carrier its last check asked it for, and the one its own carrier
 * reads. A postcode no carrier wants stays with the parcel.
 */
export function shopInputsWrite(stored: JsonObject, parcel: ShopParcelRow): JsonObject | null {
  const number = String(stored.tracking_number ?? '');
  const filed = String(stored.carrier ?? 'unknown');
  const named = parcel.input_changed && parcel.carrier && parcel.carrier !== filed ? parcel.carrier : null;
  // `askedPostcodeCarrier` reads a reader's parcel: this one is given to it as an account's.
  const asked = named ? null : askedPostcodeCarrier({ ...stored, user_id: parcel.customer_id });
  const carrier = named ?? asked ?? filed;
  const moved = carrier !== filed;
  const held = typeof stored.dpd_postcode === 'string' && stored.dpd_postcode ? stored.dpd_postcode : null;
  const wanted = asked !== null || lists(carrier, number, 'dpdPostcode')
    || (!postcodeCleared(stored) && waitsForPickupPostcode(stored, carrier));
  const chosen = wanted && (!held || moved || parcel.input_changed) ? shopPostcode(carrier, number, parcel) : null;
  const postcode = chosen && (moved || chosen.postcode !== held) ? chosen : null;
  const digits = typeof stored.phone_digits === 'string' && stored.phone_digits ? stored.phone_digits : null;
  const given = shopPhone(carrier, number, parcel.phone_last4);
  const phone = given && (moved || given !== digits) ? given : null;
  if (!moved && !postcode && !phone) return null;

  const data: JsonObject = postcode ? withPostcodeCountry(stored.carrier_data, postcode.postcode, postcode.country)
    : moved ? withPostcodeCountry(stored.carrier_data, null, null) : { ...(isRecord(stored.carrier_data) ? stored.carrier_data : {}) };
  if (postcode) {
    delete data.dpd_postcode_verified;
    if (isRecord(data.routing)) {
      const routing: JsonObject = { ...data.routing };
      delete routing.postcode_refused;
      if (routing.confirmed_carrier === carrier) routing.confirmed_postcode = postcode.postcode;
      data.routing = routing;
    }
  }
  if (moved) for (const key of CHANGED_CARRIER_FORGETS) delete data[key];
  return {
    ...(moved ? { carrier: carrier as CarrierId, tracking_url: null } : {}),
    ...(postcode ? { dpd_postcode: postcode.postcode } : moved ? { dpd_postcode: null } : {}),
    ...(phone ? { phone_digits: phone } : moved ? { phone_digits: null } : {}),
    carrier_data: data, last_synced_at: null, sync_status: 'pending', sync_error: null,
  };
}
