import { CARD_CARRIERS } from '../generated/cardCarriers';
import { HIDE_DESTINATION_LEG, PAGES_BY_LANGUAGE, PROVIDERS_WITH_PAGE, SITE_NAMES, WITHOUT_PARCEL_PAGE } from '../generated/commonCarrierPages';
import type { CarrierId } from '../types';
import { activeTrackingCarrierId, carrierInfo, CatalogNeeded, onlyAmazonShows, tracksAutomatically } from './carrierAnswers';
import { catalogLanguage, tagLocale } from './locale';
import { type CarrierPageLink, trackingNumberRows, type NumberRules, trackingPageLinks } from './trackingRows';

/** A parcel's own numbers, and what its carriers' pages are found by. */
type LinkedParcel = Parameters<typeof trackingNumberRows>[1] & { trackingProvider?: string; carrierAnswered?: boolean };

/** What a parcel's whole page asks about carriers, beyond what its card does (`CarrierAnswers`). */
export interface ParcelAnswers {
  /** The number as Peek keeps it. */
  normalizeTrackingNumber(raw: string): string;
  /** Only the reader's own Amazon account shows the parcel. */
  requiresAmazonAccount(carrier: CarrierId, trackingNumber?: string): boolean;
  /** The words on a carrier Peek only links to. */
  carrierTrackingHintKey(id: CarrierId): 'add.amazonAccount' | 'add.autoSync' | 'add.linkSync';
  /** The carrier has a page that shows one parcel. */
  hasParcelPage(id: CarrierId): boolean;
  /** What the carrier calls its site. */
  trackingSiteName(id: CarrierId, locale?: string): string;
  /** The carrier's page doesn't show the parcel's journey in the destination country. */
  hidesDestinationLeg(id: CarrierId, trackingNumber: string): boolean;
  /** One of the carrier's pages, in the reader's language where it has it. */
  localizedCarrierUrl(id: CarrierId, url: string, locale?: string): string;
  parcelTrackingNumbers(parcel: LinkedParcel): ReturnType<typeof trackingNumberRows>;
  /** Where the carriers show the parcel; without the addresses while the catalog, which writes them, is on its way. */
  parcelTrackingLinks(parcel: LinkedParcel, locale?: string): CarrierPageLink[];
}

/** The scraper writes carriers' names and pages in seven languages: Brazilian Portuguese takes the Portuguese ones, the others English. */
export function catalogLocale(locale?: string): string | undefined {
  const language = locale ? tagLocale(locale) : null;
  return language ? catalogLanguage(language) : locale;
}

const own = <Value>(list: Readonly<Partial<Record<string, Value>>>, key: string): Value | undefined => Object.hasOwn(list, key) ? list[key] : undefined;

/** The carrier is on the light list, or the question is the catalog's. */
function listed(id: CarrierId): CarrierId {
  if (!Object.hasOwn(CARD_CARRIERS, id)) throw new CatalogNeeded(id);
  return id;
}

/** A stored number, written as Peek keeps it already but for a slip in its letters, which the catalog corrects. */
function kept(raw: string): string {
  if (!/^[A-Z\d]+$/.test(raw)) throw new CatalogNeeded('how Peek keeps the number');
  return raw;
}

const link = (id: CarrierId, locale: string | undefined, role: CarrierPageLink['role'] = 'active'): CarrierPageLink =>
  ({ carrier: { id }, name: own(SITE_NAMES, listed(id)) ?? carrierInfo(id, locale).name, role });

/** The followed carrier's page, after an earlier one's when the parcel was handed on. */
function carrierLinks(parcel: LinkedParcel, locale: string | undefined): CarrierPageLink[] {
  const active = activeTrackingCarrierId(parcel);
  const { trackingNumber, activeTrackingNumber = trackingNumber } = parcel;
  if (parcel.originalCarrier && parcel.originalTrackingNumber) {
    const trackingUrl = active === parcel.carrier && activeTrackingNumber === trackingNumber ? parcel.trackingUrl : undefined;
    return [
      ...pageLinks({ carrier: active, trackingNumber: activeTrackingNumber, trackingUrl }, locale),
      ...pageLinks({ carrier: parcel.originalCarrier, trackingNumber: parcel.originalTrackingNumber, trackingUrl: parcel.originalTrackingUrl }, locale)
        .map((page) => ({ ...page, role: 'history' as const })),
    ];
  }
  // It may have AliExpress's page and Swiss Post's: its check digit says.
  if (/^L[A-Z]\d{9}CH$/.test(kept(trackingNumber))) throw new CatalogNeeded('which pages show a Swiss postal number');
  if (!WITHOUT_PARCEL_PAGE.includes(listed(active))) return [link(active, locale)];
  if (parcel.trackingUrl) throw new CatalogNeeded(`whether a link is ${active}'s own`);
  return [];
}

/** A tracking service that gave the scans, or the carriers. */
function pageLinks(parcel: LinkedParcel, locale: string | undefined): CarrierPageLink[] {
  if (onlyAmazonShows(parcel.carrier, parcel.trackingNumber)) return [{ ...link('amazon-logistics', locale), name: carrierInfo('amazon-logistics', locale).name }];
  const links = carrierLinks(parcel, locale);
  const provider = parcel.carrierAnswered ? undefined : parcel.trackingProvider;
  if (!provider) return links;
  if (!PROVIDERS_WITH_PAGE.includes(provider)) throw new CatalogNeeded(`whether ${provider} has a page`);
  return [{ carrier: { id: 'unknown' }, name: provider, role: 'active' }, ...links.filter(({ role }) => role !== 'active')];
}

/** A carrier's page goes by the name its reader sees the carrier under (`displayNames`); a page with a name of its own keeps it. */
export const underShownName = (locale?: string) => <Link extends CarrierPageLink>(page: Link): Link =>
  page.name === carrierInfo(page.carrier.id, catalogLocale(locale)).name ? { ...page, name: carrierInfo(page.carrier.id, locale).name } : page;

const LIGHT_RULES: NumberRules<LinkedParcel, CarrierPageLink> = {
  normalizeTrackingNumber: kept,
  trackingNumbers(parcel) {
    const followed = { carrier: activeTrackingCarrierId(parcel), number: parcel.activeTrackingNumber ?? parcel.trackingNumber };
    const first = { carrier: parcel.originalCarrier ?? parcel.carrier, number: parcel.originalTrackingNumber ?? parcel.trackingNumber };
    return followed.number === first.number ? [followed] : [followed, first];
  },
  trackingLinks: pageLinks,
};

/** A number's digits, the letter O read as a zero. */
const digits = (number: string) => number.replaceAll('O', '0').replaceAll(/\D/g, '');

/** The answers for the carriers that have a page on Peek, as `LIGHT_ANSWERS` has a card's. Any other question throws `CatalogNeeded`. */
export const LIGHT_PARCEL_ANSWERS: ParcelAnswers = {
  normalizeTrackingNumber: kept,
  requiresAmazonAccount: onlyAmazonShows,
  carrierTrackingHintKey: (id) => onlyAmazonShows(id) ? 'add.amazonAccount' : tracksAutomatically(id) ? 'add.autoSync' : 'add.linkSync',
  hasParcelPage: (id) => !WITHOUT_PARCEL_PAGE.includes(listed(id)),
  trackingSiteName: (id, locale) => link(id, locale).name,
  hidesDestinationLeg(id) {
    if (HIDE_DESTINATION_LEG.includes(listed(id))) throw new CatalogNeeded(`which journeys ${id} hides`);
    return false;
  },
  localizedCarrierUrl(id, url, locale) {
    const pages = own(PAGES_BY_LANGUAGE, listed(id));
    if (!pages) return url;
    const page = own(pages, url);
    if (!page) throw new CatalogNeeded(`${id}'s pages in each language`);
    return own(page, catalogLocale(locale) ?? '') ?? url;
  },
  parcelTrackingNumbers(parcel) {
    const rows = trackingNumberRows(LIGHT_RULES, parcel);
    const canonical = rows.find(({ tracksAs }) => tracksAs)?.number;
    // The carrier's own may be the one kept, its letters right: they are then one number.
    if (canonical && rows.some(({ number, tracksAs }) => !tracksAs && digits(number) === digits(canonical))) throw new CatalogNeeded('whether two numbers are one');
    return rows;
  },
  parcelTrackingLinks: (parcel, locale) => trackingPageLinks(LIGHT_RULES, parcel, catalogLocale(locale)).map(underShownName(locale)),
};

let answers = LIGHT_PARCEL_ANSWERS;

/** The whole catalog answers from now on: `carriers.ts` calls this as it loads. */
export function answerParcelsFromCatalog(catalog: ParcelAnswers): void {
  answers = catalog;
}

/**
 * What a parcel's whole page asks about carriers. The page draws its history, its buttons and its map without waiting for the
 * catalog (`carriers.ts`), which comes last; wherever the catalog is loaded, it answers (carrierAnswers.ts).
 */
export const normalizeTrackingNumber: ParcelAnswers['normalizeTrackingNumber'] = (raw) => answers.normalizeTrackingNumber(raw);
export const requiresAmazonAccount: ParcelAnswers['requiresAmazonAccount'] = (carrier, number) => answers.requiresAmazonAccount(carrier, number);
export const carrierTrackingHintKey: ParcelAnswers['carrierTrackingHintKey'] = (id) => answers.carrierTrackingHintKey(id);
export const hasParcelPage: ParcelAnswers['hasParcelPage'] = (id) => answers.hasParcelPage(id);
export const trackingSiteName: ParcelAnswers['trackingSiteName'] = (id, locale) => answers.trackingSiteName(id, locale);
export const hidesDestinationLeg: ParcelAnswers['hidesDestinationLeg'] = (id, number) => answers.hidesDestinationLeg(id, number);
export const localizedCarrierUrl: ParcelAnswers['localizedCarrierUrl'] = (id, url, locale) => answers.localizedCarrierUrl(id, url, locale);
export const parcelTrackingNumbers: ParcelAnswers['parcelTrackingNumbers'] = (parcel) => answers.parcelTrackingNumbers(parcel);
export const parcelTrackingLinks: ParcelAnswers['parcelTrackingLinks'] = (parcel, locale) => answers.parcelTrackingLinks(parcel, locale);
