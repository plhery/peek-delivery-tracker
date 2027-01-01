import { AMAZON_NUMBER, CARD_CARRIERS } from '../generated/cardCarriers';
import type { CarrierId, TrackingEvent } from '../types';
import type { CarrierInfo } from './carriers';
import { catalogLanguage, tagLocale } from './locale';
import { StillToCome } from './stillToCome';

/** What a card shows of a carrier. */
export type CardCarrier = Pick<CarrierInfo, 'id' | 'name' | 'color'>;

/** What tells who has a parcel, and who shows it. */
interface CarriedParcel {
  carrier: CarrierId;
  trackingNumber: string;
  trackingSource?: CarrierId;
  originalCarrier?: CarrierId;
}

/** What the rules of a parcel's status and card ask about carriers. */
export interface CarrierAnswers {
  carrierInfo(id: CarrierId, locale?: string): CardCarrier;
  /** Its Latin name, where the reader sees another (`latinNameBeside`). */
  latinName(id: CarrierId, locale?: string): string | undefined;
  /** The catalog has the carrier. */
  isCarrier(id: CarrierId): boolean;
  /** Peek follows its parcels, and doesn't only link to it. */
  tracksAutomatically(id: CarrierId): boolean;
  /** It delivers in China alone. */
  inChinaAlone(id: CarrierId): boolean;
  /** The carrier followed for the parcel. */
  activeTrackingCarrierId(parcel: CarriedParcel): CarrierId;
  /** The number as the carrier writes it. */
  formatTrackingNumber(number: string, carrier: CarrierId): string;
}

let catalogCame: () => void;
const catalogArrival = new Promise<void>((resolve) => { catalogCame = resolve; });
let fetchCatalog = () => {};

/** What fetches the catalog for a page held back by `CatalogNeeded`. */
export function fetchCatalogWith(fetchIt: () => void): void {
  fetchCatalog = fetchIt;
}

/** Only the whole catalog can tell. A page that asks as it draws waits for the catalog. */
export class CatalogNeeded extends StillToCome {
  constructor(question: string) {
    super(`The carrier catalog is needed: ${question}`, catalogArrival, fetchCatalog);
    this.name = 'CatalogNeeded';
  }
}

function row(id: CarrierId) {
  const found = Object.hasOwn(CARD_CARRIERS, id) ? CARD_CARRIERS[id] : undefined;
  if (!found) throw new CatalogNeeded(id);
  return found;
}

/**
 * A carrier's Latin name (`displayName`), where `shown` is the name it has in the reader's own writing: ZTO Express for
 * 中通快递. None for a name that Peek translates, as the unknown carrier's: that one is given in English too.
 */
export function latinNameBeside(shown: string, { displayName, displayNames }: {
  displayName: string;
  displayNames?: Readonly<Partial<Record<string, string>>>;
}): string | undefined {
  return shown === displayName || !displayNames || displayNames.en ? undefined : displayName;
}

/** Only the reader's own Amazon account shows the parcel. */
export const onlyAmazonShows = (carrier: CarrierId, trackingNumber = '') => carrier !== 'amazon-shipping'
  && (carrier === 'amazon-logistics' || AMAZON_NUMBER.test(trackingNumber.replace(/[\s.-]/g, '').toUpperCase()));

/**
 * The answers of the carriers that have a page on Peek, which most parcels are with, and of no carrier: the same words as
 * the catalog's, from a list a hundred times lighter. Any other question throws `CatalogNeeded`. Only a number kept with
 * a slip in its letters reads as typed until the catalog, which corrects it, is here.
 */
export const LIGHT_ANSWERS: CarrierAnswers = {
  carrierInfo(id, locale) {
    const [name, color, more] = row(id);
    const language = locale ? tagLocale(locale) : null;
    return { id, name: (language && (more?.names?.[language] ?? more?.names?.[catalogLanguage(language)])) || name, color };
  },
  latinName(id, locale) {
    const { name } = this.carrierInfo(id, locale);
    return id === 'unknown' || name === row(id)[0] ? undefined : row(id)[0];
  },
  isCarrier: (id) => !!row(id),
  tracksAutomatically: (id) => !row(id)[2]?.linkOnly,
  inChinaAlone: (id) => !!row(id)[2]?.inChina,
  activeTrackingCarrierId({ carrier, trackingNumber, trackingSource }) {
    if (onlyAmazonShows(carrier, trackingNumber)) return 'amazon-logistics';
    if (trackingSource) return trackingSource;
    // A Swiss postal number may be AliExpress's: its check digit says.
    if (/^L[A-Z]\d{9}CH$/i.test(trackingNumber.replace(/[\s.-]/g, ''))) throw new CatalogNeeded('who follows a Swiss postal number');
    return carrier;
  },
  formatTrackingNumber(number, carrier) {
    if (carrier === 'postlogistics' || !/^[A-Z\d]+$/.test(number)) throw new CatalogNeeded(`how ${carrier} writes the number`);
    if (/^99990\d{8}$/.test(number)) return `${number.slice(0, 3)}.${number.slice(3, 5)}.${number.slice(5)}`;
    if (/^\d{18}$/.test(number)) return `${number.slice(0, 2)}.${number.slice(2, 4)}.${number.slice(4, 10)}.${number.slice(10)}`;
    return number;
  },
};

let answers = LIGHT_ANSWERS;

/** The whole catalog answers from now on: `carriers.ts` calls this as it loads. */
export function answerFromCatalog(catalog: CarrierAnswers): void {
  answers = catalog;
  catalogCame();
}

/**
 * What a parcel's status and card ask the carrier catalog, for the modules a parcel's page starts with. The catalog
 * (`carriers.ts`) answers wherever it is loaded, as on the server and on any screen but that page, which draws its card
 * while the catalog is on its way (docs/ARCHITECTURE.md). `landingScripts.test.ts` holds everything else to it.
 */
export const carrierInfo: CarrierAnswers['carrierInfo'] = (id, locale) => answers.carrierInfo(id, locale);
export const latinName: CarrierAnswers['latinName'] = (id, locale) => answers.latinName(id, locale);
export const isCarrier: CarrierAnswers['isCarrier'] = (id) => answers.isCarrier(id);
export const tracksAutomatically: CarrierAnswers['tracksAutomatically'] = (id) => answers.tracksAutomatically(id);
export const inChinaAlone: CarrierAnswers['inChinaAlone'] = (id) => answers.inChinaAlone(id);
export const activeTrackingCarrierId: CarrierAnswers['activeTrackingCarrierId'] = (parcel) => answers.activeTrackingCarrierId(parcel);
export const formatTrackingNumber: CarrierAnswers['formatTrackingNumber'] = (number, carrier) => answers.formatTrackingNumber(number, carrier);

/** The carrier whose words a scan is in, where the server names it (`TrackingEvent.carrier`), else the parcel's, `carrier`. */
export function scanCarrier(scan: Pick<TrackingEvent, 'carrier'> | null | undefined, carrier: CardCarrier, locale?: string): CardCarrier {
  return scan?.carrier ? carrierInfo(scan.carrier, locale) : carrier;
}

/** The carrier shown: the one the parcel was added under when it was handed on under another number, else the one followed. */
export function displayedCarrierId(parcel: CarriedParcel): CarrierId {
  return parcel.originalCarrier ?? activeTrackingCarrierId(parcel);
}
