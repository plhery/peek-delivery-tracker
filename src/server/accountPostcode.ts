import 'server-only';
import type { StepRecord } from 'universal-parcel-scraper/node';
import { CARRIERS, carrierRequirements, normalizeTrackingNumber } from '../lib/carriers';
import { givenPostcodeCountry, namedPostcodeGoesTo, readsPostcodeCountry, storedPostcodeCountry } from '../lib/postcodeCountry';
import type { CarrierId } from '../types';
import { stepOutcome } from './metrics';
import { withPostcodeCountry } from './postcodeCountry';
import { isRecord, type JsonObject } from './types';
import { packageCarrierValues } from './validation';

/**
 * An account's open parcel filed under a carrier that shows more with the delivery postcode
 * (the catalog's `showsMore`), saved without one, is given the postcode its owner gave their
 * latest parcel: the one given the same carrier first, otherwise the latest this carrier
 * takes. A postcode a carrier refused is left out. It is given once (`account_postcode`): a
 * postcode the owner clears or changes afterwards stays as they left it. A postcode the owner
 * typed and cleared marks the parcel too (`account_postcode` false, set by the database when the
 * postcode is emptied under the same carrier and number), so none is given in its place. The
 * next check asks the carrier with it, as with a postcode the owner typed, and a refused one
 * shows on the parcel page.
 *
 * A parcel a carrier knows but shows only with the delivery postcode, which its check asks the owner for (the router's
 * `input_needed`: GLS Germany's), is filed under that carrier with the postcode its owner last gave that same carrier, as
 * their answer to the ask would file it, when it is filed under no carrier or under that one and holds no postcode, link
 * or phone digits. Only that carrier's: a postcode given another may be another address. Given once and kept as above.
 *
 * The delivery postcode the owner saved in Settings comes first in both, for any carrier that takes it: it is the
 * address they named. The postcodes their parcels were given come after it.
 *
 * A guest's lookup is given, in both cases, the delivery postcode their device keeps (devicePostcode.ts), stored on its
 * link, while that link is the parcel's only one: never an account's, nor another lookup's. Its check asks with it as
 * with one the guest typed, and the guest's page shows it and whether the carrier refused it; a viewer of the link never
 * sees it.
 */

/** carrier_data's mark of a parcel given its owner's postcode. */
export const ACCOUNT_POSTCODE = 'account_postcode';

function showsMorePostcode(carrier: string, number: string): boolean {
  return Object.hasOwn(CARRIERS, carrier) && carrierRequirements(carrier as CarrierId, number)
    .some(({ field, optional, showsMore }) => field === 'dpdPostcode' && optional === true && showsMore === true);
}

/**
 * Where the parcel is given a postcode from: its account's (`account`), or, for a guest's lookup, the delivery postcode
 * the guest's device keeps (`device`); null for neither.
 */
export function postcodeGiver(parcel: JsonObject): 'account' | 'device' | null {
  if (typeof parcel.user_id === 'string') return parcel.one_off === true ? null : 'account';
  return parcel.one_off === true ? 'device' : null;
}

/** The delivery postcode a guest's device keeps, as accountPostcodeFor reads the one saved in Settings. */
export function devicePostcodes(kept: { postcode: string; country: string } | null): JsonObject[] {
  return kept ? [{ settings: true, dpd_postcode: kept.postcode, postcode_country: kept.country }] : [];
}

/** Whether the parcel is an open one given postcodes, saved without one, given none and none cleared. */
function openWithoutPostcode(parcel: JsonObject): boolean {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  return postcodeGiver(parcel) !== null && parcel.archived_at == null
    && !['delivered', 'returned'].includes(String(parcel.current_stage ?? '')) && !String(parcel.dpd_postcode ?? '').trim()
    && data[ACCOUNT_POSTCODE] == null;
}

/** Whether the parcel, filed under `carrier` once checked, is to be given its owner's postcode. */
export function wantsAccountPostcode(parcel: JsonObject, carrier: string): boolean {
  return openWithoutPostcode(parcel) && showsMorePostcode(carrier, String(parcel.tracking_number ?? ''));
}

/** The carrier the parcel's check asked its owner the postcode for, when it is to be given the account's for that carrier. */
export function askedPostcodeCarrier(parcel: JsonObject): string | null {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const asked = isRecord(data.routing) && isRecord(data.routing.input_needed) ? data.routing.input_needed : {};
  const carrier = typeof asked.carrier === 'string' ? asked.carrier : '';
  return asked.field === 'dpdPostcode' && Object.hasOwn(CARRIERS, carrier) && [carrier, 'unknown'].includes(String(parcel.carrier))
    && !parcel.tracking_url && !parcel.phone_digits && openWithoutPostcode(parcel) ? carrier : null;
}

/** Whether the owner cleared the parcel's postcode: none of the account's is given in its place. */
export function postcodeCleared(parcel: JsonObject): boolean {
  return isRecord(parcel.carrier_data) && parcel.carrier_data[ACCOUNT_POSTCODE] === false;
}

/**
 * A postcode as a carrier takes it for a number, and the country it is from; `settings` when it is the delivery
 * postcode its owner saved in Settings (or a guest's device keeps), `device` when it is a guest's device's.
 */
export interface FittingPostcode { postcode: string; country: string | null; settings?: true; device?: true }

/** Whether the row is the delivery postcode saved in Settings (SupabaseServiceClient.accountPostcodes). */
const savedInSettings = (row: JsonObject) => row.settings === true;

/** The postcode as `carrier` takes it for `number`, checked as from `country`, or null when it does not take it. */
function fitting(carrier: string, number: string, postcode: string, country: string | null): FittingPostcode | null {
  try {
    const values = packageCarrierValues({ carrier, dpdPostcode: postcode, dpdPostcodeCountry: country ?? '' }, number);
    return values.dpdPostcode ? { postcode: values.dpdPostcode, country: values.dpdPostcodeCountry } : null;
  } catch {
    // A postcode this carrier does not take, such as a Swiss one where five digits are asked.
    return null;
  }
}

/**
 * The postcode its owner gave their parcels that `carrier` takes for `number`, from `given`, newest parcel first
 * (SupabaseServiceClient.accountPostcodes): the delivery postcode saved in Settings first, then the one given the same
 * carrier, otherwise the latest this carrier takes, as the Add sheet offers it (src/lib/postcodeMemory.ts). A postcode a
 * carrier refused is left out. Each is checked as from the country it was given from (`givenPostcodeCountry`; the one
 * saved in Settings, from its own, which the carrier must serve: `namedPostcodeGoesTo`); a carrier whose lookup reads the
 * country takes none whose country is not known.
 */
export function accountPostcodeFor(carrier: string, number: string, given: readonly JsonObject[]): FittingPostcode | null {
  const saved = given.find(savedInSettings);
  const postcode = typeof saved?.dpd_postcode === 'string' ? saved.dpd_postcode : '';
  const country = typeof saved?.postcode_country === 'string' ? saved.postcode_country : null;
  const fromSettings = postcode && country && Object.hasOwn(CARRIERS, carrier) && namedPostcodeGoesTo(carrier as CarrierId, number, country)
    ? fitting(carrier, number, postcode, country) : null;
  if (fromSettings) return { ...fromSettings, settings: true };
  const seen = new Set<string>();
  const readsCountry = Object.hasOwn(CARRIERS, carrier) && readsPostcodeCountry(carrier as CarrierId, number);
  const fits = given.filter((row) => !savedInSettings(row)).flatMap((row) => {
    const from = String(row.carrier);
    const postcode = typeof row.dpd_postcode === 'string' ? row.dpd_postcode.trim() : '';
    const refused = row.dpd_postcode_verified === false || (isRecord(row.postcode_refused) && row.postcode_refused.carrier === from);
    if (!postcode || refused || !Object.hasOwn(CARRIERS, from)) return [];
    const country = givenPostcodeCountry(from as CarrierId, storedPostcodeCountry({ postcode_country: row.postcode_country }, postcode));
    if (!country && readsCountry) return [];
    // An account's parcels often repeat one address: each is checked once, at its newest.
    const key = JSON.stringify([from, postcode, country]);
    if (seen.has(key)) return [];
    seen.add(key);
    const fit = fitting(carrier, number, postcode, country);
    return fit ? [{ from, ...fit }] : [];
  });
  const chosen = fits.find(({ from }) => from === carrier) ?? fits[0];
  return chosen ? { postcode: chosen.postcode, country: chosen.country } : null;
}

/** Whether the postcode `accountPostcodeFor` chooses for `carrier` and `number` from `given` is the one saved in Settings. */
export function settingsPostcodeChosen(carrier: string, number: string, given: readonly JsonObject[]): boolean {
  return accountPostcodeFor(carrier, number, given.filter(savedInSettings))?.settings === true;
}

/**
 * The write that gives the parcel its owner's postcode, from `given`, their parcels' postcodes
 * newest parcel first (SupabaseServiceClient.accountPostcodes), or null when none of them fits
 * its carrier. The postcode is checked as from the country it was given with, and keeps it
 * where this carrier's lookup reads it.
 */
export function accountPostcodeWrite(parcel: JsonObject, given: readonly JsonObject[]): JsonObject | null {
  const carrier = String(parcel.carrier);
  if (!wantsAccountPostcode(parcel, carrier)) return null;
  const chosen = accountPostcodeFor(carrier, String(parcel.tracking_number ?? ''), given);
  return chosen ? givenPostcodeWrite(parcel, carrier, chosen) : null;
}

/** What a carrier change takes from carrier_data (change_owned_package_carrier). */
const CHANGED_CARRIER_FORGETS = ['active_tracking_carrier', 'active_tracking_number', 'swiss_post_ready', 'auto_changed_from',
  'auto_changed_to', 'auto_changed_at'];

/**
 * The write that files the parcel its check asked the postcode for under the asking carrier, with the postcode its
 * owner last gave that carrier, from `given` as above, or null when they gave it none that fits.
 */
export function askedPostcodeWrite(parcel: JsonObject, given: readonly JsonObject[]): JsonObject | null {
  const carrier = askedPostcodeCarrier(parcel);
  if (!carrier) return null;
  const chosen = accountPostcodeFor(carrier, String(parcel.tracking_number ?? ''),
    given.filter((row) => savedInSettings(row) || row.carrier === carrier));
  if (!chosen) return null;
  const write = givenPostcodeWrite(parcel, carrier, chosen);
  if (parcel.carrier === carrier) return write;
  // As a carrier change files it: what an earlier leg left goes.
  const data = { ...write.carrier_data as JsonObject };
  for (const key of CHANGED_CARRIER_FORGETS) delete data[key];
  return { ...write, carrier, carrier_data: data };
}

/** The write that gives the parcel, filed under `carrier`, the account's postcode `chosen`, marked as given. */
function givenPostcodeWrite(parcel: JsonObject, carrier: string, chosen: FittingPostcode): JsonObject {
  const data = withPostcodeCountry(parcel.carrier_data, chosen.postcode, chosen.country);
  data[ACCOUNT_POSTCODE] = true;
  // As for a postcode the owner types: their input for the confirmed carrier replaces the saved one.
  if (isRecord(data.routing) && data.routing.confirmed_carrier === carrier) {
    data.routing = { ...data.routing, confirmed_postcode: chosen.postcode };
  }
  return { dpd_postcode: chosen.postcode, carrier_data: data, last_synced_at: null, sync_status: 'pending', sync_error: null };
}

/*
 * A parcel another carrier hands to PostNL under a number its domestic tracker holds (a 3S barcode, or a
 * postal item from abroad) shows there, with its delivery slot, only with the delivery postcode; without it,
 * PostNL's international tracker answers, later and without the slot. An account's parcel is looked up
 * there with the postcode its owner typed for it, for that leg (`universal_input`) or for the parcel, and
 * otherwise with the account's, as the Add sheet offers it, unless the owner cleared the parcel's. The domestic tracker answers a wrong postcode
 * as an unknown barcode, and the international one then answers: that miss is kept (`handoff_postcode`). It answers
 * a barcode it does not know yet alike, as one just handed over can be, so the account's postcode that missed is sent
 * once more HANDOFF_POSTCODE_RETRY_MS later, and not again for that number after a second miss. A postcode the owner
 * typed is sent whatever it missed. Nobody is told of a miss, as nobody gave the account's postcode for this leg. A
 * guest's parcel is asked with the postcode they typed for it, and otherwise with the delivery postcode their device
 * keeps, while theirs is its only link, never with an account's. The parcel is marked before it is asked (`device`,
 * hold_link_delivery_postcode), and no other lookup joins it from then on: its scans were found with that postcode.
 */

/** carrier_data's record of the postcode a handoff's carrier was last asked with, and whether it found the parcel. */
export const HANDOFF_POSTCODE = 'handoff_postcode';

/** The carriers whose lookup says in a step of its own whether a postcode found the parcel: PostNL's domestic tracker. */
const POSTCODE_STEPS: Readonly<Record<string, string>> = { 'spring-gds': 'domestic' };

/** How long after a miss the account's postcode is sent once more: PostNL's domestic tracker may not have known the barcode yet. */
export const HANDOFF_POSTCODE_RETRY_MS = 6 * 60 * 60_000;

/**
 * `at`: when the lookup was made. `misses`: how many lookups in a row the postcode missed; a mark kept before either was
 * recorded reads as one miss made long ago. `device`: a guest's device's postcode was sent, at this lookup or an
 * earlier one of the same carrier and number.
 */
export interface HandoffPostcodeMark {
  carrier: string; number: string; postcode: string; country: string | null; found: boolean; at?: string; misses?: number;
  device?: true;
}

/** Whether an account's parcel, or a guest's lookup, is asked at `carrier`, which it is handed to under `number`, with a postcode. */
export function wantsHandoffPostcode(parcel: JsonObject, carrier: string, number: string): boolean {
  return postcodeGiver(parcel) !== null && Object.hasOwn(POSTCODE_STEPS, carrier)
    && Object.hasOwn(CARRIERS, carrier)
    && carrierRequirements(carrier as CarrierId, number).some(({ field }) => field === 'dpdPostcode');
}

/** The parcel's record of the postcode `carrier` was asked with for `number`, if it has one. */
export function handoffPostcodeMark(parcel: JsonObject, carrier: string, number: string): HandoffPostcodeMark | null {
  const mark = isRecord(parcel.carrier_data) ? parcel.carrier_data[HANDOFF_POSTCODE] : null;
  if (!isRecord(mark) || mark.carrier !== carrier || typeof mark.number !== 'string' || typeof mark.postcode !== 'string'
    || typeof mark.found !== 'boolean' || normalizeTrackingNumber(mark.number) !== normalizeTrackingNumber(number)) return null;
  return { carrier, number: mark.number, postcode: mark.postcode, country: typeof mark.country === 'string' ? mark.country : null,
    found: mark.found, ...(typeof mark.at === 'string' ? { at: mark.at } : {}),
    ...(typeof mark.misses === 'number' && Number.isFinite(mark.misses) ? { misses: mark.misses } : {}),
    ...(mark.device === true ? { device: true } : {}) };
}

/** The mark a lookup with `asked`'s postcode leaves, after `previous`, the parcel's mark for that carrier and number. */
export function nextHandoffPostcodeMark(previous: HandoffPostcodeMark | null, asked: Omit<HandoffPostcodeMark, 'at' | 'misses'>,
  at: Date): HandoffPostcodeMark {
  const device = asked.device || previous?.device ? { device: true as const } : {};
  if (asked.found) return { ...asked, ...device, at: at.toISOString() };
  const before = previous && !previous.found && previous.postcode === asked.postcode ? previous.misses ?? 1 : 0;
  return { ...asked, ...device, at: at.toISOString(), misses: before + 1 };
}

/**
 * Whether the parcel's mark keeps `postcode` from being sent now: it missed, and either missed again after the
 * one more try HANDOFF_POSTCODE_RETRY_MS later, or that try is not due yet.
 */
export function handoffPostcodeMissed(mark: HandoffPostcodeMark | null, postcode: string, now: Date): boolean {
  if (!mark || mark.found || mark.postcode !== postcode) return false;
  if ((mark.misses ?? 1) > 1) return true;
  const at = Date.parse(mark.at ?? '');
  return Number.isFinite(at) && now.getTime() < at + HANDOFF_POSTCODE_RETRY_MS;
}

/**
 * The postcode its owner typed for the parcel that `carrier` takes for `number`: the one given to the
 * universal providers for that number, else the parcel's own, each from the country it was given with.
 */
export function typedHandoffPostcode(parcel: JsonObject, carrier: string, number: string): FittingPostcode | null {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const input = isRecord(data.universal_input) ? data.universal_input : null;
  const leg = input && typeof input.number === 'string' && typeof input.postcode === 'string' && input.postcode.trim()
    && normalizeTrackingNumber(input.number) === normalizeTrackingNumber(number) ? input.postcode.trim() : '';
  const own = typeof parcel.dpd_postcode === 'string' ? parcel.dpd_postcode.trim() : '';
  for (const postcode of [leg, own]) {
    const fit = postcode ? fitting(carrier, number, postcode, storedPostcodeCountry(data, postcode) ?? null) : null;
    if (fit) return fit;
  }
  return null;
}

/**
 * What the steps of a lookup with a postcode say of it: found the parcel (true), missed it while the carrier still
 * answered for the number (false), or neither, as when the step failed or nobody knew the number (null).
 */
export function handoffPostcodeFound(carrier: string, steps: readonly StepRecord[], answered: boolean): boolean | null {
  const step = POSTCODE_STEPS[carrier];
  const record = [...steps].reverse().find((candidate) => candidate.carrier === carrier && candidate.step === step);
  if (!record) return null;
  if (record.outcome === 'ok') return true;
  return answered && stepOutcome(record.outcome, record.error) === 'no_history' ? false : null;
}
