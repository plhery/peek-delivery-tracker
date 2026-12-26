import { carrierRequirements, pickupPostcodeField, requirementSatisfied, type FormRequirement } from './carriers';
import { askedPostcodeField } from './postcodeCountry';
import type { CarrierId, ParcelWithEvents } from '../types';

/**
 * Whether the parcel's page asks for the delivery postcode, with which its carrier names the place where the parcel waits
 * (DHL). The server says so while the place is unknown and it can ask for it (`pickupPostcodeAsked`).
 */
export function waitsForPickupPostcode(parcel: ParcelWithEvents): boolean {
  return parcel.pickupPostcodeAsked === true && !parcel.dpdPostcode && Boolean(pickupPostcodeField(parcel.carrier, parcel.trackingNumber));
}

/** Whether `carrier` asked for the delivery postcode to show the parcel, or refused the one it was given. */
function asksPostcode(parcel: ParcelWithEvents, carrier: CarrierId): boolean {
  return (parcel.inputNeeded?.carrier === carrier && parcel.inputNeeded.field === 'dpdPostcode')
    || (carrier === parcel.carrier && (parcel.syncError === 'carrier:input_required' || parcel.syncError === 'carrier:invalid_input'));
}

/**
 * What the carrier change asks for `carrier`: what its catalog entry lists, and a postcode it reads without listing it
 * (DHL's) once it asked for it. Under the parcel's own, also the postcode that names the place where it waits, while it
 * waits without one or once it was given: a field left out of the form would forget it.
 */
export function parcelRequirements(parcel: ParcelWithEvents, carrier: CarrierId): FormRequirement[] {
  const fields: FormRequirement[] = carrierRequirements(carrier, parcel.trackingNumber);
  const listed = fields.some(({ field }) => field === 'dpdPostcode');
  const asked = !listed && asksPostcode(parcel, carrier) ? askedPostcodeField(carrier, parcel.trackingNumber) : undefined;
  if (carrier !== parcel.carrier) return asked ? [...fields, asked] : fields;
  const waits = waitsForPickupPostcode(parcel);
  if (listed) {
    return waits ? fields.map((requirement) => requirement.field === 'dpdPostcode' ? { ...requirement, pickup: true } : requirement) : fields;
  }
  if (asked) return [...fields, waits ? { ...asked, pickup: true } : asked];
  const field = waits || parcel.dpdPostcode ? pickupPostcodeField(carrier, parcel.trackingNumber) : undefined;
  if (!field) return fields;
  // A postcode given when DHL asked for it can be another country's, which the place's own field doesn't take.
  const fits = !parcel.dpdPostcode || requirementSatisfied(field, parcel.dpdPostcode);
  return [...fields, { ...(fits ? field : askedPostcodeField(carrier, parcel.trackingNumber) ?? field), pickup: true }];
}
