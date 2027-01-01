import 'server-only';

import { requiresAmazonAccount } from '../../lib/amazon';
import { shapeCarrier } from '../../lib/carrierPicker';
import { carrierInfo, carrierRequirements, carrierTrackingNumber, detectCarrierMatch, isCatalogCarrier, normalizeTrackingNumber, unrecognizedTrackingNumber } from '../../lib/carriers';
import { printedPostcode } from '../../lib/postcodeCountry';
import type { CarrierId } from '../../types';
import { HttpError } from '../api';
import { withPostcodeCountry } from '../postcodeCountry';
import { isRecord, type JsonObject } from '../types';
import { newPackageValues } from '../validation';
import { asksCarrier } from './carriers';
import { ShopApiError } from './errors';
import { newPackageInputs, shopPostcode } from './inputs';
import { newId, type KeyMode } from './keys';
import { missingInputs, NEW_STATE, possibleCarriers, shopParcel, type ShopParcel, type ShopParcelRow, type TestParcel } from './parcel';
import { MOST_PARCELS_A_CALL } from './settings';

/** What a shop may send of a parcel (docs/SHOP_API.md). */
const FIELDS = ['number', 'reference', 'carrier', 'postcode', 'phone_last4', 'country', 'shipped_at', 'label'] as const;
type Field = typeof FIELDS[number];

/** An item of `register_api_parcels`: what was given, and nothing of what was not. */
export type RegisterItem = JsonObject;

const TEST_NUMBERS: Readonly<Record<string, TestParcel>> = {
  PEEKTESTJOURNEY: 'journey', PEEKTESTPICKUP: 'pickup', PEEKTESTPOSTCODE: 'postcode', PEEKTESTNOTHING: 'nothing',
};

/** The test parcel a number stands for, however its parts are joined. */
export function testParcelOf(number: string): TestParcel | null {
  return TEST_NUMBERS[number.toUpperCase().replace(/[^A-Z]/g, '')] ?? null;
}

function invalid(field: Field, message: string, code = `invalid_${field}`): ShopApiError {
  return new ShopApiError(422, code, message, { field });
}

/** A given text, trimmed; null when it was given empty or as null, which takes back an earlier one. */
function text(value: unknown, field: Field, most: number): string | null {
  if (value === null) return null;
  if (typeof value !== 'string' && typeof value !== 'number') throw invalid(field, `Send ${field} as text.`);
  // Half an emoji, as cutting a text in two leaves, is one the database refuses, and the whole request with it.
  const written = String(value).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\p{Surrogate}/gu, '').trim();
  if ([...written].length > most) throw invalid(field, `${field} can be ${most} characters at most.`);
  return written || null;
}

function given(value: JsonObject): Record<Field, string | null | undefined> {
  const unknown = Object.keys(value).find((key) => !(FIELDS as readonly string[]).includes(key));
  if (unknown !== undefined) {
    throw new ShopApiError(422, 'unknown_field', `Peek doesn't know the field "${unknown.slice(0, 40)}". It takes ${FIELDS.join(', ')}.`, { field: unknown.slice(0, 40) });
  }
  const read = (field: Field, most: number) => (value[field] === undefined ? undefined : text(value[field], field, most));
  const fields = {
    number: read('number', 80), reference: read('reference', 200), carrier: read('carrier', 60), postcode: read('postcode', 16),
    phone_last4: read('phone_last4', 30), country: read('country', 2), shipped_at: read('shipped_at', 40), label: read('label', 120),
  };
  if (fields.carrier) {
    fields.carrier = fields.carrier.toLowerCase();
    if (fields.carrier === 'unknown' || !isCatalogCarrier(fields.carrier)) {
      throw invalid('carrier', `Peek has no carrier with the id "${fields.carrier}". GET /v1/carriers lists them all. Leave it out and Peek works it out.`);
    }
  }
  if (fields.postcode) {
    fields.postcode = printedPostcode(fields.postcode);
    if (!/^[A-Z0-9][A-Z0-9 -]{1,11}$/.test(fields.postcode)) throw invalid('postcode', 'This is not a postcode.');
  }
  if (fields.phone_last4) {
    const digits = fields.phone_last4.replace(/\D/g, '');
    if (digits.length < 4) throw invalid('phone_last4', 'Send the last four digits of the phone number.');
    fields.phone_last4 = digits.slice(-4);
  }
  if (fields.country) {
    const country = fields.country.toUpperCase();
    fields.country = country === 'UK' ? 'GB' : country;
    if (!/^[A-Z]{2}$/.test(country)) throw invalid('country', 'Send the country as two letters, such as FR.');
  }
  if (fields.shipped_at) {
    const at = /^\d{4}-\d{2}-\d{2}(?:[T ].+)?$/.test(fields.shipped_at) ? Date.parse(fields.shipped_at) : Number.NaN;
    if (!(at >= Date.UTC(2000, 0, 1) && at < Date.UTC(2100, 0, 1))) throw invalid('shipped_at', 'Send the day it shipped as 2027-01-14, or the time as 2027-01-14T09:30:00Z.');
    fields.shipped_at = new Date(at).toISOString();
  }
  return fields;
}

/** The fields that were given, for the database to keep and to tell from those that were not. */
function kept(fields: Record<Field, string | null | undefined>): JsonObject {
  return Object.fromEntries(Object.entries(fields).filter(([field, value]) => field !== 'number' && value !== undefined));
}

function packageOf(number: string, fields: Record<Field, string | null | undefined>): { row: JsonObject; carrier: string } {
  const country = fields.country ?? null;
  // The carrier the number's shape names for certain, as Add fills it in for a reader.
  const shape = shapeCarrier(detectCarrierMatch(number));
  const carrier = fields.carrier ?? shape ?? 'unknown';
  const normalized = normalizeTrackingNumber(number);
  if (requiresAmazonAccount(carrier, normalized)) {
    throw invalid('number', 'Only the buyer\'s Amazon account shows this parcel, so Peek can\'t follow it.', 'not_supported');
  }
  if (carrier !== 'unknown' && !asksCarrier(carrier)) {
    throw invalid(fields.carrier ? 'carrier' : 'number', `This parcel is with ${carrierInfo(carrier as CarrierId).name}, and Peek can't read that carrier itself, so it can't follow it for a shop.`, 'not_supported');
  }
  const required = carrier === 'unknown' ? [] : carrierRequirements(carrier as CarrierId, normalized).filter(({ optional }) => !optional).map(({ field }) => field);
  let values: ReturnType<typeof newPackageValues>;
  try {
    values = newPackageValues({ trackingNumber: number, carrier: required.length ? 'unknown' : carrier, label: '' }, country);
    // A form waits for what its carrier cannot do without. A shop's parcel is taken without it, and says that it needs it.
    if (required.length) values = { ...values, carrier, trackingNumber: carrierTrackingNumber(number, carrier) };
  } catch (error) {
    if (error instanceof HttpError) throw invalid('number', `${error.message.replace(/\.$/, '')}.`);
    throw error;
  }
  if (!values.trackingUrl && required.includes('trackingUrl')) {
    throw invalid('carrier', `${carrierInfo(values.carrier as CarrierId).name} shows a parcel only to whoever has its private link, so Peek can't follow it from the number.`, 'not_supported');
  }
  const details = { postcode: fields.postcode ?? null, phone_last4: fields.phone_last4 ?? null, country };
  if (fields.carrier && details.postcode && missingInputs(values.carrier, normalized, {}).includes('postcode')
    && !shopPostcode(values.carrier, values.trackingNumber, details)) {
    throw invalid('postcode', `${carrierInfo(values.carrier as CarrierId).name} doesn't take this postcode. If it isn't a local one, send the country with it.`);
  }
  const inputs = newPackageInputs(values.carrier, values.trackingNumber, details);
  return {
    carrier: values.carrier,
    row: {
      tracking_number: values.trackingNumber, carrier: values.carrier,
      carrier_named_by: values.carrier === 'unknown' ? 'none' : fields.carrier ? 'reader' : 'format',
      tracking_url: values.trackingUrl || null, dpd_postcode: inputs.postcode?.postcode ?? null, phone_digits: inputs.phone,
      carrier_data: {
        ...withPostcodeCountry({}, inputs.postcode?.postcode, inputs.postcode?.country), add_recognition_pending: true,
        ...(country ? { lookup_country_hint: country } : {}),
      },
      unrecognized_number: unrecognizedTrackingNumber(number) ? values.carrier === 'unknown' ? 'automatic' : 'picked' : null,
    },
  };
}

/** One parcel of a request as the database takes it, or a refusal that says what is wrong with it. */
export function registerItem(value: unknown, mode: KeyMode): RegisterItem {
  if (!isRecord(value)) throw new ShopApiError(422, 'invalid_parcel', 'Send each parcel as an object, such as { "number": "1234567899" }.');
  const fields = given(value);
  const number = fields.number;
  if (!number) throw invalid('number', 'Send the parcel\'s tracking number.');
  const test = testParcelOf(number);
  if (test) {
    return {
      ...kept(fields), id: newId('pcl'), number: `PEEK-TEST-${test.toUpperCase()}`, number_key: `PEEKTEST${test.toUpperCase()}`, test,
      state: { ...NEW_STATE, carriers: test === 'nothing' ? [] : ['dhl'] },
    };
  }
  if (mode === 'test') {
    throw invalid('number', 'This is a test key, and it only takes test numbers, such as PEEK-TEST-JOURNEY. Use your live key for real parcels.', 'test_key');
  }
  const { row, carrier } = packageOf(number, fields);
  const known = carrier !== 'unknown';
  const carriers = known ? [carrier] : possibleCarriers(number);
  return {
    ...kept(fields), id: newId('pcl'), number: row.tracking_number, number_key: normalizeTrackingNumber(number), package: row,
    state: {
      ...NEW_STATE, carrier: known ? carrier : null, carriers,
      needs: known ? missingInputs(carrier, String(row.tracking_number), { postcode: row.dpd_postcode as string | null, phone_last4: row.phone_digits as string | null })
        : carriers.length ? [] : ['carrier'],
    },
  };
}

/** The parcels of a request: one, or a list. */
export function requestedParcels(body: unknown): { list: boolean; parcels: unknown[] } {
  const list = Array.isArray(body) ? body : isRecord(body) && Array.isArray(body.parcels) ? body.parcels : null;
  if (!list) return { list: false, parcels: [body] };
  if (!list.length) throw new ShopApiError(422, 'no_parcels', 'The list is empty.');
  if (list.length > MOST_PARCELS_A_CALL) throw new ShopApiError(422, 'too_many_parcels', `Send ${MOST_PARCELS_A_CALL} parcels at most in one call.`);
  return { list: true, parcels: list };
}

export type Registered = { parcel: ShopParcel; created: boolean } | { refusal: ShopApiError };

const REFUSALS: Readonly<Record<string, () => ShopApiError>> = {
  gone: () => new ShopApiError(404, 'not_found', 'There is no parcel with this id.'),
  no_credit: () => new ShopApiError(402, 'no_parcels_left', 'Your pack is empty, so this parcel was not added. The ones you already sent carry on.'),
  month_limit: () => new ShopApiError(429, 'month_limit', 'That is more parcels than Peek can take from you this month. Write to us and we\'ll see what we can do.'),
  input_limit: () => new ShopApiError(422, 'changed_too_often', 'This parcel\'s details were changed too many times.'),
  test_limit: () => new ShopApiError(429, 'test_limit', 'That was 200 test parcels today. More tomorrow.'),
  invalid: () => invalid('number', 'Peek can\'t use this number.'),
};

/** What `register_api_parcels` answered for one parcel. */
export function registered(result: { outcome: string; parcel: ShopParcelRow | null }): Registered {
  if ((result.outcome === 'created' || result.outcome === 'existing' || result.outcome === 'updated') && result.parcel) {
    return { parcel: shopParcel(result.parcel), created: result.outcome === 'created' };
  }
  return { refusal: (REFUSALS[result.outcome] ?? REFUSALS.invalid)!() };
}
