import { activeRequirements, carrierDefinition, carrierInfo, normalizeTrackingNumber } from 'universal-parcel-scraper';
import postcodes from '../../shared/postcode-examples.json';
import { carrierRequirements, catalogCarrier, pickupPostcodeField, type CarrierInputRequirement, type FormRequirement } from './carriers';
import type { CarrierId } from '../types';

/**
 * A delivery postcode can be from another country than the carrier's own: a
 * parcel PostNL delivers in Belgium has a Belgian one. The reader names the
 * country beside the postcode, and the lookup sends it with the postcode. A
 * postcode from the carrier's home country goes without one, as it always has.
 */

/** ISO 3166-1 countries, and Kosovo. */
export const COUNTRIES: readonly string[] = (
  'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ '
  + 'CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR '
  + 'GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP '
  + 'KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT '
  + 'MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW '
  + 'SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG '
  + 'UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'
).split(' ');

const EXAMPLES: Readonly<Record<string, string>> = postcodes.examples;
/** The forms one country alone writes its postcodes in, such as Portugal's 1234-567 and the Netherlands' 1234 AB. */
const FORMS = Object.entries(postcodes.forms).map(([country, form]) => ({ country, form: new RegExp(form) }));

const MAX_POSTCODE_LENGTH = 12;
/** The shape any country's postcode takes, as the server's check reads it. */
export const ANY_POSTCODE = '^(?=.{3,12}$)(?=.*[0-9])[A-Za-z0-9]+(?:[ \\-][A-Za-z0-9]+)*$';

/**
 * The postcode field for a carrier that asked for the postcode itself: the one its catalog entry lists for the number,
 * else the one it reads all the same (`pickupPostcodeField`), taking any country's as DHL then does.
 */
export function askedPostcodeField(carrierId: CarrierId, trackingNumber: string): CarrierInputRequirement | undefined {
  const listed = carrierRequirements(carrierId, trackingNumber).find(({ field }) => field === 'dpdPostcode');
  const pickup = listed ? undefined : pickupPostcodeField(carrierId, trackingNumber);
  return listed ?? (pickup && { ...pickup, pattern: ANY_POSTCODE, maxLength: MAX_POSTCODE_LENGTH, inputMode: 'text', placeholder: '' });
}

/** The country a postcode given for the carrier is from unless the reader names another. */
export function homePostcodeCountry(carrierId: CarrierId): string | null {
  return carrierInfo(carrierId).countries[0] ?? null;
}

/** Whether the carrier's lookup takes any country's postcode for this number, not only the shapes of its own countries. */
export function takesAnyPostcode(carrierId: CarrierId, trackingNumber: string): boolean {
  return activeRequirements(catalogCarrier(carrierId), normalizeTrackingNumber(trackingNumber))
    .some(({ field, validator }) => field === 'postcode' && validator === 'internationalPostcode');
}

/** Whether the carrier's lookup reads the country of a postcode given for any of its numbers. */
export function mayReadPostcodeCountry(carrierId: CarrierId): boolean {
  return carrierInfo(carrierId).capabilities.tracking.requirements.some(({ readsCountry }) => readsCountry === true);
}

/**
 * The country of a postcode given to the carrier: the one recorded with it. Otherwise, where the carrier's lookup reads
 * the country, its home, as only another country is recorded (`homeUnrecorded`; false for a postcode this browser kept
 * before it kept countries, whose country is then not known). Where its lookup reads the postcode alone, its home only
 * when none of its fields takes any country's postcode: one that does says nothing of the country, so it is not known.
 */
export function givenPostcodeCountry(carrierId: CarrierId, country: string | null | undefined, homeUnrecorded = true): string | null {
  if (country) return country;
  if (mayReadPostcodeCountry(carrierId)) return homeUnrecorded ? homePostcodeCountry(carrierId) : null;
  const { requirements = [], pickupInput } = carrierDefinition(catalogCarrier(carrierId)).tracking;
  const anyCountry = [...requirements, ...pickupInput ? [pickupInput] : []]
    .some(({ field, validator }) => field === 'postcode' && validator === 'internationalPostcode');
  return anyCountry ? null : homePostcodeCountry(carrierId);
}

/** Whether the carrier's lookup reads the country of the postcode given for this number (the catalog's `readsCountry`). */
export function readsPostcodeCountry(carrierId: CarrierId, trackingNumber: string): boolean {
  return carrierRequirements(carrierId, trackingNumber).some(({ field, readsCountry }) => field === 'dpdPostcode' && readsCountry === true);
}

/**
 * The countries a postcode for this number can be named from: any, or the carrier's own when its check reads their
 * shapes. Only its home where its lookup reads the postcode alone, so the reader is not asked which.
 */
export function postcodeCountries(carrierId: CarrierId, trackingNumber: string): readonly string[] {
  if (!readsPostcodeCountry(carrierId, trackingNumber)) return carrierInfo(carrierId).countries.slice(0, 1);
  return takesAnyPostcode(carrierId, trackingNumber) ? COUNTRIES : carrierInfo(carrierId).countries;
}

/** A postcode as carriers print it: trimmed, in capitals, with single spaces. */
export function printedPostcode(postcode: string): string {
  return postcode.trim().toUpperCase().replace(/\s+/g, ' ');
}

/**
 * Whether a printed postcode has the shape of one in any country, as the database keeps the delivery postcode saved in
 * Settings: 3 to 12 capitals and digits, a digit among them, groups apart by a space or a hyphen.
 */
export function anyCountryPostcode(postcode: string): boolean {
  return /^(?=.{3,12}$)(?=.*\d)[A-Z0-9]+(?:[ -][A-Z0-9]+)*$/.test(postcode);
}

/**
 * Whether a postcode named as from `country`, as the delivery postcode saved in Settings is, may go to the carrier for
 * this number: from a country its field offers where its lookup reads the country; where it reads the postcode alone,
 * from any country when its field takes any country's, otherwise from one of its own (any, for a carrier the catalog
 * gives none). Its shape is the field's to check.
 */
export function namedPostcodeGoesTo(carrierId: CarrierId, trackingNumber: string, country: string): boolean {
  if (readsPostcodeCountry(carrierId, trackingNumber)) return postcodeCountries(carrierId, trackingNumber).includes(country);
  const own = carrierInfo(carrierId).countries;
  return own.length === 0 || own.includes(country) || takesAnyPostcode(carrierId, trackingNumber);
}

/** The one country whose postcodes are written as this one is (1234-567, 1234 AB); none for a form several share. */
export function postcodeFormCountry(postcode: string | null | undefined): string | null {
  const printed = printedPostcode(postcode ?? '');
  return FORMS.find(({ form }) => form.test(printed))?.country ?? null;
}

/** The digits a country's postcodes are also written with, beside its example's: the US ZIP+4, Portugal's and the Netherlands' first four. */
const OTHER_DIGITS: Readonly<Record<string, number>> = { US: 9, PT: 4, NL: 4 };
/** A postcode's letters and digits, without the letters of its country some write before the digits (D-10115, LV-1050). */
const postcodeSigns = (postcode: string) => printedPostcode(postcode).replace(/[ -]/g, '').replace(/^[A-Z]{1,3}(?=\d+$)/, '');

/**
 * Whether a postcode can be one of `country`: not when its form is another country's alone, nor when it has not the
 * digits of the country's example, or has none of its letters. Four digits are no German postcode. True for a country
 * without an example.
 */
export function postcodeMayBeFrom(postcode: string, country: string): boolean {
  const own = postcodeFormCountry(postcode);
  if (own) return own === country;
  if (!Object.hasOwn(EXAMPLES, country)) return true;
  const signs = postcodeSigns(postcode), example = postcodeSigns(EXAMPLES[country]!);
  const digits = /^\d+$/.test(signs);
  if (digits && signs.length === OTHER_DIGITS[country]) return true;
  return /^\d+$/.test(example) ? digits && signs.length === example.length : !digits;
}

/**
 * The country of a postcode given for this number: the one whose form it has, where the field can name it, as no other
 * country's lookup finds it; otherwise `named`, the reader's choice or the one the field started on.
 */
export function countryOfPostcode(carrierId: CarrierId, trackingNumber: string, postcode: string | null | undefined, named: string | null): string | null {
  const own = postcodeFormCountry(postcode);
  return own && readsPostcodeCountry(carrierId, trackingNumber) && postcodeCountries(carrierId, trackingNumber).includes(own) ? own : named;
}

/**
 * The country a postcode field starts on: the first of `known` the carrier
 * takes a postcode from (the one given before, the parcel's destination, the
 * device's country), otherwise the carrier's home.
 */
export function initialPostcodeCountry(
  carrierId: CarrierId,
  trackingNumber: string,
  known: readonly (string | null | undefined)[],
): string | null {
  const countries = postcodeCountries(carrierId, trackingNumber);
  return known.find((code): code is string => Boolean(code) && countries.includes(code!)) ?? homePostcodeCountry(carrierId);
}

/** The country sent with the postcode: none for the carrier's home country. */
export function sentPostcodeCountry(carrierId: CarrierId, country: string | null | undefined): string | undefined {
  return country && country !== homePostcodeCountry(carrierId) ? country : undefined;
}

// One field per requirement and country, so callers may compare them as they compare requirements.
const foreignFields = new WeakMap<FormRequirement, Map<string, FormRequirement>>();

/**
 * The postcode field for a postcode from `country`. The carrier's own field
 * when it takes only its own countries' shapes or reads the postcode alone.
 * Otherwise its own for its home country, with room for a longer postcode from
 * abroad, whose form names its country (`countryOfPostcode`), and any
 * country's shape for another, with that country's example or none.
 */
export function postcodeFieldFor(
  requirement: FormRequirement,
  carrierId: CarrierId,
  trackingNumber: string,
  country: string | null | undefined,
): FormRequirement {
  if (requirement.field !== 'dpdPostcode'
    || !takesAnyPostcode(carrierId, trackingNumber) || !readsPostcodeCountry(carrierId, trackingNumber)) return requirement;
  const foreign = sentPostcodeCountry(carrierId, country);
  if (!foreign && requirement.maxLength === MAX_POSTCODE_LENGTH) return requirement;
  let fields = foreignFields.get(requirement);
  if (!fields) foreignFields.set(requirement, fields = new Map());
  let field = fields.get(foreign ?? '');
  if (!field) {
    field = !foreign ? { ...requirement, maxLength: MAX_POSTCODE_LENGTH }
      : { ...requirement, pattern: ANY_POSTCODE, maxLength: MAX_POSTCODE_LENGTH, inputMode: 'text',
        placeholder: Object.hasOwn(EXAMPLES, foreign) ? EXAMPLES[foreign] : '' };
    fields.set(foreign ?? '', field);
  }
  return field;
}

export { storedPostcodeCountry } from './postcodeStored';
