/** Browser-safe carrier data and detection come from the scraper's public API. */
import {
  activeRequirements,
  carriedLink,
  carrierInfo as scraperCarrierInfo,
  carrierRequirements as scraperRequirements,
  CARRIER_DEFINITIONS,
  CARRIER_IDS,
  type CarrierId,
  type CarrierInfo,
  type CarrierInputField as ScraperInputField,
  type CarrierInputRequirement as ScraperInputRequirement,
  detectCarrierMatch,
  formatTrackingNumber,
  isPhoneNumber,
  isPlaceholderNumber,
  localizedCarrierUrl as scraperCarrierUrl,
  normalizeTrackingNumber,
  parseTrackingInput as scraperParseTrackingInput,
  pickupRequirement,
  requiresAmazonAccount,
  tracksAutomatically as scraperTracksAutomatically,
  type TrackingInputMatch,
  validTrackingNumber,
} from 'universal-parcel-scraper';
import { answerFromCatalog, latinNameBeside } from './carrierAnswers';
import { tagLocale } from './locale';
import type { MessageKey } from './messages';
import { answerParcelsFromCatalog, catalogLocale, underShownName } from './parcelAnswers';
import { trackingNumberRows, trackingPageLinks, type NumberRules } from './trackingRows';
import type { DeliveryAddress } from '../types';
import {
  activeTrackingCarrierId,
  capabilityUrlAddress,
  capabilityUrlFromAddress,
  capabilityUrlTakesAddress,
  carrierTrackingHintKey,
  parcelTrackingLinks as scraperTrackingLinks,
  parcelTrackingNumbers as scraperTrackingNumbers,
  type ParcelTrackingLink,
} from 'universal-parcel-scraper/app';

export type {
  CarrierCapabilities,
  CarrierInfo,
  CarrierTrackingMode,
} from 'universal-parcel-scraper';
export type { ParcelTrackingLink } from 'universal-parcel-scraper/app';
export {
  MAX_RECOGNITIONS,
  requirementSatisfied,
} from 'universal-parcel-scraper';
export {
  activeTrackingCarrierId,
  carrierTrackingHintKey,
  displayedCarrierId,
  recognitionAskedCarriers,
} from 'universal-parcel-scraper/app';
export { deliveringCarrierId, deliveryLineKey, SCHEDULED_DELIVERIES, scheduledDelivery, writtenDelivery } from './deliveringCarrier';
export { trackingLinkNote, trackingLinksByNumber } from './trackingRows';

/** Whether the catalog has a carrier of this id. */
export function isCatalogCarrier(id: string): id is CarrierId {
  return Object.hasOwn(CARRIER_DEFINITIONS, id);
}

/**
 * The carrier as this catalog has it: `unknown` for one added since the page was built, which a tab left open, or a first
 * visit after an update, meets in a reader's parcels.
 */
export const catalogCarrier = (id: CarrierId): CarrierId => (isCatalogCarrier(id) ? id : 'unknown');

/** Whether Peek follows the carrier's parcels by itself, and doesn't only link to its site. */
export const tracksAutomatically = (id: CarrierId): boolean => scraperTracksAutomatically(catalogCarrier(id));

/**
 * The carriers a reader can choose from. The app asks this function and `isCatalogCarrier`, not the scraper's `CARRIERS`
 * and `SELECTABLE_CARRIERS`: a table read anywhere in it, on the server too, is built each time a browser loads the catalog.
 */
export function selectableCarriers(locale?: string): ListedCarrier[] {
  return CARRIER_IDS.filter((id) => CARRIER_DEFINITIONS[id].selectable).map((id) => listedCarrier(id, locale));
}

/** A carrier, named in the reader's own language where the catalog has it, as the unknown carrier's name, else as `catalogLocale` says. */
export function carrierInfo(id: CarrierId, locale?: string) {
  const own = scraperCarrierInfo(id, (locale && tagLocale(locale)) || locale);
  return own === scraperCarrierInfo(id) ? scraperCarrierInfo(id, catalogLocale(locale)) : own;
}

/** The carrier's Latin name, where a reader of `locale` sees its name in their own writing: "ZTO Express" for 中通快递. None for a carrier newer than the open page. */
export function latinName(id: CarrierId, locale?: string): string | undefined {
  const known = Object.hasOwn(CARRIER_DEFINITIONS, id) ? CARRIER_DEFINITIONS[id] : null;
  return known ? latinNameBeside(carrierInfo(id, locale).name, known) : undefined;
}

/** Its names in every language that has one of its own. */
export const localCarrierNames = (id: CarrierId): string[] => Object.values(CARRIER_DEFINITIONS[id]?.displayNames ?? {});

/** A carrier as the pickers list and search it, with its `latinName` where it has one. */
export interface ListedCarrier extends CarrierInfo {
  latinName?: string;
}

export function listedCarrier(id: CarrierId, locale?: string): ListedCarrier {
  const carrier = carrierInfo(id, locale);
  const latin = latinName(id, locale);
  return latin ? { ...carrier, latinName: latin } : carrier;
}

// A parcel's status and card ask about carriers through `carrierAnswers.ts`: from here on, the catalog answers them.
answerFromCatalog({
  carrierInfo,
  latinName,
  isCarrier: (id) => scraperCarrierInfo(id).id === id,
  tracksAutomatically,
  inChinaAlone: (id) => scraperCarrierInfo(id).countries.join() === 'CN',
  activeTrackingCarrierId,
  formatTrackingNumber,
});

export function localizedCarrierUrl(carrierId: CarrierId, url: string, locale?: string): string {
  return scraperCarrierUrl(carrierId, url, catalogLocale(locale));
}

/**
 * The app's API, database and clients call a carrier's postcode input `dpdPostcode`:
 * DPD was the first carrier to ask for one. The scraper calls it `postcode`.
 */
/** The inputs the apps ask a reader for, under the app's names: the scraper's postcode is the stored `dpdPostcode`. */
export type CarrierInputField = 'trackingUrl' | 'dpdPostcode' | 'phoneDigits';
export type CarrierInputRequirement = Omit<ScraperInputRequirement, 'field'> & { field: CarrierInputField };

/** The scraper's input fields the apps ask for. A field the scraper adds stays unasked until the apps take it. */
const APP_INPUT_FIELDS: ReadonlySet<string> = new Set(['trackingUrl', 'postcode', 'phoneDigits']);

/** Whether the apps ask for this scraper input field. */
export function appAsksInput(field: string): boolean {
  return APP_INPUT_FIELDS.has(field);
}

/** The app's name for a scraper input field the apps ask for (`appAsksInput`). */
export function appInputField(field: ScraperInputField): CarrierInputField {
  return (field === 'postcode' ? 'dpdPostcode' : field) as CarrierInputField;
}

/**
 * A carrier's requirements for a number as the apps ask them one by one: all of them, unless one is a field a parcel is
 * never sent with alone (trans-o-flex's house number, which goes with the postcode as an address: `addressForm`). Then
 * only a link is asked, since part of an address finds nothing and a shipper's link can carry the rest.
 */
export function askableRequirements<T extends { field: string }>(requirements: readonly T[]): T[] {
  return requirements.some(({ field }) => !APP_INPUT_FIELDS.has(field))
    ? requirements.filter(({ field }) => field === 'trackingUrl') : [...requirements];
}

/** Whether the carrier needs an input the apps don't ask yet for this number, so no ask of theirs can complete its lookup. */
export function needsUnaskedInput(carrierId: string, trackingNumber: string): boolean {
  return activeRequirements(carrierId, trackingNumber).some(({ field }) => !APP_INPUT_FIELDS.has(field));
}

/**
 * The postcode the carrier's lookup reads for this number: the one its catalog entry lists to be asked for, else the one
 * it reads all the same (`pickupInput`: DHL, which names with it where a parcel waits, and asks for it itself for a
 * number several shipments share).
 */
export function postcodeInputs(carrierId: string, trackingNumber: string): ReturnType<typeof activeRequirements> {
  const listed = activeRequirements(carrierId, trackingNumber).filter(({ field }) => field === 'postcode');
  if (listed.length > 0) return listed;
  const pickup = pickupRequirement(carrierId, trackingNumber);
  return pickup?.field === 'postcode' ? [pickup] : [];
}

// One object per catalog requirement, as the scraper returns: callers may compare them.
const appRequirements = new WeakMap<ScraperInputRequirement, CarrierInputRequirement>();

/**
 * What the forms ask for with this carrier and number, under the app's field names. `link` is the carrier's own, pasted
 * with the number: an input it stands for is not asked, as the postcode beside a Mondial Relay link that names the shop.
 */
export function carrierRequirements(carrierId: CarrierId, trackingNumber: string, link?: string): CarrierInputRequirement[] {
  return askableRequirements(scraperRequirements(catalogCarrier(carrierId), trackingNumber, link)).map(named);
}

function named(requirement: ScraperInputRequirement): CarrierInputRequirement {
  let own = appRequirements.get(requirement);
  if (!own) {
    own = { ...requirement, field: appInputField(requirement.field) };
    appRequirements.set(requirement, own);
  }
  return own;
}

/**
 * The delivery postcode of a carrier that names the place where a parcel waits only to a reader who gives it, and shows
 * nothing more with it before (the catalog's `pickupInput`: DHL's branch or Packstation). `carrierRequirements` leaves it
 * out: a form asks for it once the parcel waits (`pickupPostcode.ts`), never as it is added.
 */
export function pickupPostcodeField(carrierId: CarrierId, trackingNumber: string): CarrierInputRequirement | undefined {
  const requirement = pickupRequirement(catalogCarrier(carrierId), normalizeTrackingNumber(trackingNumber));
  return requirement?.field === 'postcode' ? named(requirement) : undefined;
}

/** The pasted link when it stands for an input the carrier would ask for (`carrierRequirements`): it then goes with the parcel. */
export function standInLink(carrierId: CarrierId, trackingNumber: string, link: string | undefined): string | undefined {
  return link && carrierRequirements(carrierId, trackingNumber, link).length < carrierRequirements(carrierId, trackingNumber).length
    ? link : undefined;
}

/** What the web's forms ask for: the app's own inputs, and a house number, which the server writes into the carrier's own link (`addressForm`). */
export type FormField = CarrierInputField | 'houseNumber';
export type FormRequirement = Omit<ScraperInputRequirement, 'field'> & {
  field: FormField;
  /** A postcode and a house number asked together: the carrier finds nothing with one of the two. */
  together?: true;
  /** A postcode asked for the place where the parcel waits (`pickupPostcode.ts`). */
  pickup?: true;
};

/** Whether the carrier's link takes the delivery address for this number, with or without the dashes and spaces it was typed with. */
const takesAddress = (carrierId: CarrierId, trackingNumber: string) => capabilityUrlTakesAddress(carrierId, normalizeTrackingNumber(trackingNumber));

/** What a form holds of a delivery address: what the reader typed, nothing for a field they left alone. */
export interface TypedAddress {
  postcode?: string;
  houseNumber?: string;
}

/** The fields for a carrier that shows a parcel only with its delivery postcode and house number (`addressForm`). */
export interface AddressForm {
  /** Both fields, or the house number alone for a number that carries its postcode: optional, until one of them is filled. */
  requirements: FormRequirement[];
  /** What the postcode's field starts from: what was typed, else the link's, else nothing, so that one given before may fill it. */
  postcode: string | undefined;
  houseNumber: string;
  /** Whether the parcel's link already carries the address, so an add need not ask for it. */
  given: boolean;
  /**
   * What goes with the parcel, for what the postcode's field ends up with: a typed address once it is complete, else
   * the link the parcel has, and neither once the link's house number was taken out.
   */
  details(postcode: string): { deliveryAddress?: DeliveryAddress; trackingUrl?: string };
}

/**
 * The delivery postcode and house number, for a carrier that shows a parcel only with both (trans-o-flex). Peek has no
 * house number of its own: the server writes the two into the carrier's tracking link, as its shippers send it, which
 * the parcel keeps for that carrier's lookup alone and never shows on a shared link. The phones' apps mirror it
 * (`CarrierAddressForm`); the server and assistants ask for the link (`askableRequirements`). Null for any other carrier or number.
 */
export function addressForm(carrierId: CarrierId, typedNumber: string, link: string | undefined, typed: TypedAddress): AddressForm | null {
  if (!takesAddress(carrierId, typedNumber)) return null;
  const trackingNumber = normalizeTrackingNumber(typedNumber);
  const carried = link ? capabilityUrlAddress(carrierId, trackingNumber, link) : null;
  const postcode = typed.postcode ?? (carried?.postcode || undefined);
  const houseNumber = typed.houseNumber ?? carried?.houseNumber ?? '';
  const fields = scraperRequirements(carrierId, trackingNumber).filter(({ field }) => field === 'postcode' || field === 'houseNumber');
  const beside = fields.length > 1;
  // A field emptied again, or put back as the link has it, changes nothing.
  const differs = (now = '', before = '') => now.trim() !== before.trim();
  const changed = (beside && differs(postcode, carried?.postcode)) || differs(houseNumber, carried?.houseNumber);
  // A postcode the number carries is no field, and none of the reader's: only what the form shows is wanted together.
  const started = changed && Boolean((beside && postcode?.trim()) || houseNumber.trim());
  return {
    requirements: fields.map((requirement) => ({
      ...requirement,
      field: requirement.field === 'postcode' ? 'dpdPostcode' : 'houseNumber',
      optional: !started,
      ...(beside ? { together: true } : {}),
    })),
    postcode,
    houseNumber,
    given: Boolean(carried?.houseNumber && (carried.postcode || !beside)),
    // Complete as the server judges it, with the same check.
    details: (value) => changed && capabilityUrlFromAddress(carrierId, trackingNumber, { postcode: value, houseNumber })
      ? { deliveryAddress: { ...(beside ? { postcode: value.trim() } : {}), houseNumber: houseNumber.trim() } }
      : changed && carried?.houseNumber ? {} : { trackingUrl: link },
  };
}

/**
 * Where a form keeps what was typed for a carrier: with the carrier, and apart beside a pasted link that may bring an
 * address (`addressForm`), which nothing typed before it, perhaps for another parcel, may replace.
 */
export function typedInputsKey(carrierId: CarrierId, trackingNumber: string, pastedLink: string | undefined): string {
  return pastedLink && takesAddress(carrierId, trackingNumber) ? `${carrierId} ${pastedLink}` : carrierId;
}

/** The one carrier among a number's candidates that shows it only with the delivery address's house number (trans-o-flex's barcodes). */
export function houseNumberCandidate(candidates: readonly CarrierId[], trackingNumber: string): CarrierId | undefined {
  const fitting = candidates.filter((id) => takesAddress(id, trackingNumber));
  return fitting.length === 1 ? fitting[0] : undefined;
}

/**
 * The one carrier among a number's candidates that shows it with the last 4 digits of a phone and asks for nothing
 * else (J&T China's JT numbers, which its tracker cannot confirm without them).
 */
export function phoneDigitsCandidate(candidates: readonly CarrierId[], trackingNumber: string): CarrierId | undefined {
  const fitting = candidates.filter((id) => {
    const requirements = carrierRequirements(id, trackingNumber);
    return requirements.length === 1 && requirements[0].field === 'phoneDigits' && requirements[0].optional === true;
  });
  return fitting.length === 1 ? fitting[0] : undefined;
}

/**
 * What an optional postcode gives, by the adapter that asks for it; DPD's line when it only shows more.
 * GLS's own tracker and Asendia's show no scans without it, the others no parcel at all, or PostNL none
 * sent within the Netherlands; DHL needs it only for a number several shipments share, Canpar for some
 * shorter numbers.
 */
const OPTIONAL_POSTCODE_HELP: Readonly<Partial<Record<string, MessageKey>>> = {
  'gls-de': 'add.requirement.glsPostcodeOptionalHelp',
  asendia: 'add.requirement.glsPostcodeOptionalHelp',
  'arrow-xl': 'add.requirement.postcodeOnlyOptionalHelp',
  paack: 'add.requirement.postcodeOnlyOptionalHelp',
  xdp: 'add.requirement.postcodeOnlyOptionalHelp',
  dx: 'add.requirement.postcodeOnlyOptionalHelp',
  relaytech: 'add.requirement.postcodeOnlyOptionalHelp',
  trunkrs: 'add.requirement.postcodeOnlyOptionalHelp',
  'gebrueder-weiss': 'add.requirement.postcodeOnlyOptionalHelp',
  'a-tu-hora-express': 'add.requirement.postcodeOnlyOptionalHelp',
  'spring-gds': 'add.requirement.postnlPostcodeOptionalHelp',
  dhl: 'add.requirement.dhlPostcodeOptionalHelp',
  canpar: 'add.requirement.canparPostcodeOptionalHelp',
};

/**
 * The line under a carrier's input. An optional postcode says what it gives (`OPTIONAL_POSTCODE_HELP`); phone digits
 * and a house number say why they are asked and where they go. A postcode asked together with a house number leaves
 * the line to that field, for both.
 */
export function requirementHelpKey(carrierId: CarrierId, requirement: Pick<FormRequirement, 'field' | 'optional' | 'together' | 'pickup'>): MessageKey | null {
  if (requirement.field === 'trackingUrl') return 'add.requirement.trackingUrlHelp';
  if (requirement.field === 'phoneDigits') return 'add.requirement.phoneDigitsHelp';
  if (requirement.field === 'houseNumber') return requirement.together ? 'add.requirement.addressHelp' : 'add.requirement.houseNumberHelp';
  if (requirement.together) return null;
  if (requirement.pickup) return 'detail.postcodeNamesPickup';
  if (!requirement.optional) return 'add.requirement.dpdPostcodeHelp';
  const adapter = carrierInfo(carrierId).capabilities.tracking.adapter;
  return (adapter ? OPTIONAL_POSTCODE_HELP[adapter] : undefined) ?? 'add.requirement.dpdPostcodeOptionalHelp';
}

/**
 * What a form keeps of a typed value: the digits of a numeric field, single
 * spaces in a postcode. Letters keep their case, so the caret stays in place.
 */
export function typedRequirementValue(
  requirement: Pick<FormRequirement, 'field' | 'inputMode' | 'maxLength'>,
  raw: string,
): string {
  if (requirement.inputMode === 'numeric') return raw.replace(/\D/g, '').slice(0, requirement.maxLength);
  return requirement.field === 'dpdPostcode' ? raw.replace(/\s+/g, ' ').trimStart() : raw;
}
export type {
  CarrierDetection,
  DetectionConfidence,
  TrackingInputMatch,
} from 'universal-parcel-scraper';
export {
  carrierTrackingNumber,
  detectCarrier,
  detectCarrierMatch,
  formatTrackingNumber,
  isPlanzerSharedTrackingNumber,
  isValidS10TrackingNumber,
  normalizeTrackingNumber,
  supportsSwissPostHandoff,
  validTrackingNumber,
} from 'universal-parcel-scraper';

/**
 * The shapes a number is kept in, normalized, as the packages table allows them: four to forty letters and digits,
 * with one underscore inside as the scraper's gate allows (Obibox writes its parcel counter after one), or NACEX's
 * agency/shipment composite with its slash. The scraper's gate (`validTrackingNumber`) decides the rest. Every gate a
 * number passes, detection's and the add's alike, reads this one, so none refuses a number another takes, but for the
 * unrecognised IDs Add takes unasked (`unrecognizedTrackingNumber`).
 */
export const KEPT_NUMBER_SHAPE = /^(?=.{4,40}$)(?:[A-Z0-9]+(?:_[A-Z0-9]+)?|\d{4}\/\d{8})$/;

/**
 * An ID typed alone that no carrier's rule recognises and the scraper's gate refuses for holding no digit: 6 to 40
 * Latin letters and nothing else, in either case. Add takes it all the same, under no carrier or the one the reader
 * picks, and counts it (`packages.unrecognized_number`); nobody is asked about it before it is added. Fewer letters
 * make words and abbreviations rather than IDs, and the scraper takes letters alone from six when a carrier issues
 * them so (GLS's Track IDs). A space, a link or any other character still makes no number.
 */
export function unrecognizedTrackingNumber(raw: string): boolean {
  const token = raw.trim();
  return /^[A-Za-z]{6,40}$/.test(token) && !validTrackingNumber(token);
}

/** Whether a number may be added: one the scraper's gate takes in a kept shape, or one Add takes unrecognised. */
export function addableTrackingNumber(raw: string): boolean {
  return (KEPT_NUMBER_SHAPE.test(normalizeTrackingNumber(raw)) && validTrackingNumber(raw)) || unrecognizedTrackingNumber(raw);
}

/** A pasted text's links, with their scheme or without, as a text message writes `airm.ee/…`. */
const PASTED_LINK = /(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}\/[^\s<>"']*/gi;
/** How many of a text's links are read in the place of the address they write into themselves. */
const MOST_CARRIED_LINKS = 8;

/**
 * The scraper's reading of a number, link or shipping message, and, when that finds no number, its reading of the text
 * with each link that writes the address it opens into itself put in that address's place, as an email's links are
 * read (the scraper's `carriedLink`): an Airmee `airm.ee` short link names its parcel only by the page it opens.
 */
export function parseTrackingInput(input: string): TrackingInputMatch {
  const parsed = scraperParseTrackingInput(input);
  if (parsed.trackingNumber) return parsed;
  let carried = input;
  for (const link of new Set((input.match(PASTED_LINK) ?? []).slice(0, MOST_CARRIED_LINKS))) {
    const page = carriedLink(/^https?:\/\//i.test(link) ? link : `https://${link}`);
    if (page) carried = carried.split(link).join(page);
  }
  if (carried === input) return parsed;
  const read = scraperParseTrackingInput(carried);
  return read.trackingNumber ? read : parsed;
}

/** What Add reads in its field: the scraper's reading, or, when that finds no number, an unrecognised ID typed alone. */
export function readTrackingInput(input: string): TrackingInputMatch & { unrecognized?: true } {
  const parsed = parseTrackingInput(input);
  return parsed.trackingNumber || !unrecognizedTrackingNumber(input) ? parsed
    : { ...parsed, trackingNumber: input.trim(), source: 'number', unrecognized: true };
}

/**
 * A number no carrier issues, which nobody is asked about and Add holds back: a placeholder, such as the app's demo
 * number, or a mobile number as dialled in the reader's `country`.
 */
export function notTrackingNumber(normalized: string, country: string | null): boolean {
  return isPlaceholderNumber(normalized) || isPhoneNumber(normalized, country);
}

/**
 * Six digits and nothing else, normalized: no carrier's detection claims one, and those looked up turned out to be
 * the codes that open a parcel locker or collect a parcel at a pickup point. Nobody is asked about one, and only a
 * carrier picked by hand takes it as a tracking number.
 */
export function isPickupCode(normalized: string): boolean {
  return /^\d{6}$/.test(normalized);
}

/**
 * The one carrier a number's shape and check digit name, when it is not the parcel's own and the reader can choose
 * it; null when no single carrier claims the number.
 */
export function carrierClaimingNumber(trackingNumber: string, carrierId: CarrierId): CarrierId | null {
  const match = detectCarrierMatch(trackingNumber);
  return match.confidence === 'high' && match.carrier !== carrierId && !['unknown', 'intl-post'].includes(match.carrier)
    && carrierInfo(match.carrier).capabilities.selectable ? match.carrier : null;
}

/** A parcel's numbers that Add knows it by (`parcelNumbers`). */
interface HeldNumbers {
  id: string;
  trackingNumber: string;
  activeTrackingNumber?: string;
  originalTrackingNumber?: string;
  deliveryTrackingNumber?: string;
  canonicalTrackingNumber?: string;
}

/**
 * The parcels by each number they go by, as `normalizeTrackingNumber` writes it: their own, the carrier's they were
 * handed to and the one they were added under, the number the carrier named as delivering gave them, and the one their
 * carrier tracks them by. The first parcel listed keeps a number two share.
 */
export function parcelNumbers(parcels: readonly HeldNumbers[]): Map<string, string> {
  const held = new Map<string, string>();
  for (const parcel of parcels) {
    for (const number of [parcel.trackingNumber, parcel.activeTrackingNumber, parcel.originalTrackingNumber,
      parcel.deliveryTrackingNumber, parcel.canonicalTrackingNumber]) {
      const key = number ? normalizeTrackingNumber(number) : '';
      if (key && !held.has(key)) held.set(key, parcel.id);
    }
  }
  return held;
}

type NumberedParcel = Parameters<typeof scraperTrackingLinks>[0];
const SCRAPER_RULES: NumberRules<NumberedParcel, ParcelTrackingLink> = {
  normalizeTrackingNumber, trackingNumbers: scraperTrackingNumbers, trackingLinks: scraperTrackingLinks,
};

/** A parcel's distinct numbers, each with the carrier it is one of (`trackingNumberRows`). */
export const parcelTrackingNumbers = (parcel: Parameters<typeof trackingNumberRows<NumberedParcel>>[1]) => trackingNumberRows(SCRAPER_RULES, parcel);

/** The followed carrier's page first, and then the named delivering carrier's, for its own number. */
export const parcelTrackingLinks = (parcel: NumberedParcel & Parameters<typeof trackingNumberRows>[1], locale?: string): ParcelTrackingLink[] =>
  trackingPageLinks(SCRAPER_RULES, parcel, catalogLocale(locale)).map(underShownName(locale));

// A parcel's page asks the rest through `parcelAnswers.ts`, which draws without the catalog too.
answerParcelsFromCatalog({
  normalizeTrackingNumber, requiresAmazonAccount, carrierTrackingHintKey, localizedCarrierUrl, parcelTrackingNumbers, parcelTrackingLinks,
  hasParcelPage: (id) => !!scraperCarrierInfo(id).trackingUrl,
  trackingSiteName(id, locale) {
    const carrier = carrierInfo(id, locale);
    return carrier.trackingSiteName ?? carrier.name;
  },
  hidesDestinationLeg: (id, number) => !!scraperCarrierInfo(id).hidesDestinationLeg?.(number),
});
