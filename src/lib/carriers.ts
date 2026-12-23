/** Browser-safe carrier data and detection come from the scraper's public API. */
import {
  activeRequirements,
  carriedLink,
  carrierInfo as scraperCarrierInfo,
  carrierRequirements as scraperRequirements,
  type CarrierId,
  type CarrierInputField as ScraperInputField,
  type CarrierInputRequirement as ScraperInputRequirement,
  detectCarrierMatch,
  isPhoneNumber,
  isPlaceholderNumber,
  localizedCarrierUrl as scraperCarrierUrl,
  normalizeTrackingNumber,
  parseTrackingInput as scraperParseTrackingInput,
  type TrackingInputMatch,
  validTrackingNumber,
} from 'universal-parcel-scraper';
import { catalogLanguage, tagLocale } from './locale';
import type { MessageKey } from './messages';
import type { DeliveryAddress, Stage } from '../types';
import {
  activeTrackingCarrierId,
  capabilityUrlAddress,
  capabilityUrlFromAddress,
  capabilityUrlTakesAddress,
  displayedCarrierId,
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
  CARRIERS,
  SELECTABLE_CARRIERS,
  MAX_RECOGNITIONS,
  requirementSatisfied,
  tracksAutomatically,
} from 'universal-parcel-scraper';
export {
  activeTrackingCarrierId,
  carrierTrackingHintKey,
  displayedCarrierId,
  recognitionAskedCarriers,
} from 'universal-parcel-scraper/app';

/** The scraper writes carriers' names and pages in seven languages: Brazilian Portuguese takes the Portuguese ones, the others English. */
function catalogLocale(locale?: string): string | undefined {
  const language = locale ? tagLocale(locale) : null;
  return language ? catalogLanguage(language) : locale;
}

/** A carrier, named in the reader's own language where the catalog has it, as the unknown carrier's name, else as `catalogLocale` says. */
export function carrierInfo(id: CarrierId, locale?: string) {
  const own = scraperCarrierInfo(id, (locale && tagLocale(locale)) || locale);
  return own === scraperCarrierInfo(id) ? scraperCarrierInfo(id, catalogLocale(locale)) : own;
}

export function localizedCarrierUrl(carrierId: CarrierId, url: string, locale?: string): string {
  return scraperCarrierUrl(carrierId, url, catalogLocale(locale));
}

/**
 * Each carrier's page under its own number: the followed page under the first number, and an earlier or a named
 * delivering carrier's under the number it gave the parcel. A page with no number of its own is `loose`, and follows them.
 */
export function trackingLinksByNumber(numbers: ReturnType<typeof parcelTrackingNumbers>, links: readonly ParcelTrackingLink[]) {
  const rows = numbers.map((entry) => ({ ...entry, links: [] as ParcelTrackingLink[] }));
  const loose: ParcelTrackingLink[] = [];
  for (const link of links) {
    const row = link.role === 'active' ? rows[0] : rows.slice(1).find((entry) => !entry.tracksAs && !entry.merged && entry.carrier === link.carrier.id);
    (row?.links ?? loose).push(link);
  }
  return { numbers: rows, loose };
}

/**
 * What a carrier's page is to the parcel, said beside its link: not ready yet, or an earlier journey. Under its own
 * number (`own`) a link needs no more words, unless its carrier does not know the number yet (`deliveryUnlisted`): its
 * page then opens on nothing, or on the carrier's home page (Colis Privé).
 */
export function trackingLinkNote(link: Pick<ParcelTrackingLink, 'role'>, parcel: { deliveryUnlisted?: boolean }, own: boolean):
  'detail.sourceWaiting' | 'detail.sourceHistory' | null {
  if (link.role === 'waiting') return !own || parcel.deliveryUnlisted ? 'detail.sourceWaiting' : null;
  return own || link.role === 'active' ? null : 'detail.sourceHistory';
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

// One object per catalog requirement, as the scraper returns: callers may compare them.
const appRequirements = new WeakMap<ScraperInputRequirement, CarrierInputRequirement>();

/** What the forms ask for with this carrier and number, under the app's field names. */
export function carrierRequirements(carrierId: CarrierId, trackingNumber: string): CarrierInputRequirement[] {
  return askableRequirements(scraperRequirements(carrierId, trackingNumber)).map((requirement) => {
    let named = appRequirements.get(requirement);
    if (!named) {
      named = { ...requirement, field: appInputField(requirement.field) };
      appRequirements.set(requirement, named);
    }
    return named;
  });
}

/** What the web's forms ask for: the app's own inputs, and a house number, which the server writes into the carrier's own link (`addressForm`). */
export type FormField = CarrierInputField | 'houseNumber';
export type FormRequirement = Omit<ScraperInputRequirement, 'field'> & {
  field: FormField;
  /** A postcode and a house number asked together: the carrier finds nothing with one of the two. */
  together?: true;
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
export function requirementHelpKey(carrierId: CarrierId, requirement: Pick<FormRequirement, 'field' | 'optional' | 'together'>): MessageKey | null {
  if (requirement.field === 'trackingUrl') return 'add.requirement.trackingUrlHelp';
  if (requirement.field === 'phoneDigits') return 'add.requirement.phoneDigitsHelp';
  if (requirement.field === 'houseNumber') return requirement.together ? 'add.requirement.addressHelp' : 'add.requirement.houseNumberHelp';
  if (requirement.together) return null;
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

/** What the followed carrier says about who delivers: a catalog carrier, and the number it gave the parcel; and where the parcel goes. */
interface NamedDelivery {
  destinationCountry?: string;
  deliveryCarrier?: CarrierId;
  deliveryTrackingNumber?: string;
  deliveryAnnounced?: boolean;
}

/**
 * The carrier the followed one names as delivering, while the parcel is not followed there yet: the carrier shown, or
 * the one it was handed to, which can hand it on in turn (DHL eCommerce Spain gives CTT Express the last mile). Once it
 * is followed there, the scraper's helpers describe both carriers.
 */
function namedDelivery(parcel: Parameters<typeof scraperTrackingNumbers>[0] & NamedDelivery) {
  const carrier = parcel.deliveryCarrier;
  if (!carrier || carrier === displayedCarrierId(parcel) || carrier === activeTrackingCarrierId(parcel) || carrierInfo(carrier).id !== carrier) return null;
  const number = parcel.deliveryTrackingNumber;
  return { carrier, number: number && !scraperTrackingNumbers(parcel).some((held) => held.number === number) ? number : undefined };
}

/** A carrier at home in China alone, on a parcel that goes elsewhere: it sends the parcel off, and another delivers it. */
function sendsAbroad(carrier: CarrierId, destination: string | undefined): boolean {
  return !!destination && destination !== 'CN' && carrierInfo(carrier).countries.join() === 'CN';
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

/**
 * Who delivers when it isn't the carrier shown: the one the followed carrier names, else the one the parcel was handed
 * to. One that only sends the parcel off (`sendsAbroad`) is nobody the reader waits for.
 */
export function deliveringCarrierId(parcel: Parameters<typeof namedDelivery>[0]): CarrierId | null {
  return [namedDelivery(parcel)?.carrier, activeTrackingCarrierId(parcel)].find((carrier) => carrier
    && carrier !== displayedCarrierId(parcel) && !sendsAbroad(carrier, parcel.destinationCountry)) ?? null;
}

/** The carrier its carrier names as delivering lists the parcel without a scan of its own: announced there only. */
function deliveryOnlyAnnounced(parcel: Parameters<typeof namedDelivery>[0]): boolean {
  const named = namedDelivery(parcel);
  return !!parcel.deliveryAnnounced && !!named && named.carrier === deliveringCarrierId(parcel);
}

/**
 * The words of the card's line on who delivers (`deliveringCarrierId`): announced there and not received yet while the
 * carrier its carrier names lists the parcel without a scan of its own, else who delivers. A parcel delivered or
 * returned waits for no partner: a carrier that writes its delivered step on a schedule (GZYL) keeps the flag after
 * delivery only to say so (`scheduledDelivery`).
 */
export function deliveryLineKey(parcel: Parameters<typeof namedDelivery>[0], stage: Stage | null | undefined):
  'parcel.deliveryAnnounced' | 'parcel.deliveryCarrier' {
  return deliveryOnlyAnnounced(parcel) && stage !== 'delivered' && stage !== 'returned' ? 'parcel.deliveryAnnounced' : 'parcel.deliveryCarrier';
}

/**
 * Carriers whose tracker writes the delivered step on a fixed schedule, with no signature or delivering carrier behind
 * it: GZYL, and Xinghe Freight, whose parcels GZYL's tracker writes in its own words.
 */
export const SCHEDULED_DELIVERIES: ReadonlySet<CarrierId> = new Set<CarrierId>(['gzyl', 'xinghe-freight']);

/**
 * Whether the parcel's delivered status is such a scheduled step: the reader is told so, and to ask the seller if
 * nothing came. A carrier it was handed to delivers for real, but not one that has it only as announced: the server
 * keeps that flag after a scheduled delivery (`delivery_announced`).
 */
export function scheduledDelivery(parcel: Parameters<typeof deliveringCarrierId>[0], stage: Stage | null | undefined): boolean {
  return stage === 'delivered' && SCHEDULED_DELIVERIES.has(displayedCarrierId(parcel))
    && (!deliveringCarrierId(parcel) || deliveryOnlyAnnounced(parcel));
}

/**
 * Whether the carrier that writes the parcel's route ahead (`writtenAheadBy`) shows on its site a delivery it wrote in
 * advance whose time has come (`writtenAheadEvents`), while no scan says the parcel arrived or went back: the reader is
 * told it is no real scan, and to ask the seller if nothing came, as for a scheduled delivery.
 */
export function writtenDelivery(parcel: { writtenAheadBy?: CarrierId; writtenAheadEvents?: readonly { stage: Stage }[] },
  stage: Stage | null | undefined): boolean {
  return !!parcel.writtenAheadBy && stage !== 'delivered' && stage !== 'returned'
    && !!parcel.writtenAheadEvents?.some((step) => step.stage === 'delivered');
}

/**
 * Distinct numbers, the followed one first, then the named delivering carrier's own, and last the number the followed
 * carrier tracks the parcel by when it is none of them. That one is `tracksAs`: a reference the carrier's search
 * resolved to a parcel, or a number typed with more or less than the carrier's own, shown so the reader can tell
 * which parcel the carrier answered for. A number merged into the parcel as the same parcel comes after them, as `merged`.
 */
export function parcelTrackingNumbers(parcel: Parameters<typeof scraperTrackingNumbers>[0] & NamedDelivery
  & { canonicalTrackingNumber?: string; mergedParcel?: { trackingNumber: string } }) {
  const named = namedDelivery(parcel);
  const numbers: { carrier: CarrierId; number: string; tracksAs?: true; merged?: true }[] = named?.number
    ? [...scraperTrackingNumbers(parcel), { carrier: named.carrier, number: named.number }] : scraperTrackingNumbers(parcel);
  const listed = (value: string) => numbers.some(({ number }) => normalizeTrackingNumber(number) === normalizeTrackingNumber(value));
  const canonical = parcel.canonicalTrackingNumber;
  if (canonical && !listed(canonical)) numbers.push({ carrier: numbers[0]!.carrier, number: canonical, tracksAs: true });
  const merged = parcel.mergedParcel?.trackingNumber;
  if (merged && !listed(merged)) numbers.push({ carrier: numbers[0]!.carrier, number: merged, merged: true });
  return numbers;
}

/** The followed carrier's page first, and then the named delivering carrier's, for its own number. */
export function parcelTrackingLinks(parcel: Parameters<typeof scraperTrackingLinks>[0] & NamedDelivery, locale?: string): ParcelTrackingLink[] {
  const catalog = catalogLocale(locale);
  const links = scraperTrackingLinks(parcel, catalog);
  const named = namedDelivery(parcel);
  if (!named?.number) return links;
  // The parcel is not followed there yet.
  return [...links, ...scraperTrackingLinks({ carrier: named.carrier, trackingNumber: named.number }, catalog)
    .filter((link) => link.carrier.id === named.carrier)
    .map((link) => ({ ...link, active: false, ready: false, role: 'waiting' as const }))];
}
