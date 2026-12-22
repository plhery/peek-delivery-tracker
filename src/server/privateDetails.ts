import 'server-only';
import { hasPrivateDeliveryDetails } from 'universal-parcel-scraper';
import { trackingPlace } from 'universal-parcel-scraper/app';
import { locatePlace } from 'universal-parcel-scraper/places';
import { isRecord } from './types';

/** What a viewer reads of a delivery: who took it, where it was left and with what code are the recipient's. */
export const VIEWER_DELIVERY_DESCRIPTION = 'Delivered';

/** The recipient details a carrier gave, which only the parcel's owner reads. */
export const PRIVATE_CARRIER_DATA = ['signed_by', 'receiver_name', 'receiver_address', 'pickup_code'] as const;

interface Scan {
  stage: string;
  description: string;
  location: string | null;
  place?: unknown;
  /** The common scan a carrier's words are, whose words a reader of another language reads instead of the description. */
  template?: unknown;
}

/**
 * What tells a viewer's text apart from the owner's: the recipient details the parcel's carrier data holds,
 * each of three characters or more, found whatever their case. Of an address, only its street
 * (`streetLines`): a viewer reads the scans made in its town.
 */
export function privateValues(carrierData: unknown): string[] {
  if (!isRecord(carrierData)) return [];
  return PRIVATE_CARRIER_DATA.flatMap((key) => {
    const value = carrierData[key];
    if (typeof value !== 'string') return [];
    return key === 'receiver_address' ? streetLines(value) : [value];
  }).map((value) => value.trim().toLocaleLowerCase()).filter((value) => value.length >= 3);
}

/**
 * An address without its town: the street comes first and the postcode and town last, on their own line, or on one line
 * with the street, whose last parts are cut while each is a town, its postcode, its state or its country. A town nobody
 * can place stays in that line.
 */
function streetLines(address: string): string[] {
  const lines = address.split('\n').map((line) => line.trim()).filter(Boolean);
  if (lines.length > 1) return lines.slice(0, -1);
  const parts = (lines[0] ?? '').split(/(,|\s-\s)/);
  let after = '';
  while (parts.length > 0 && isTownPart(parts.at(-1)!, after)) after = `, ${parts.splice(-2).at(-1)!.trim()}${after}`;
  return parts.length > 0 ? [parts.join('')] : [];
}

/**
 * Whether a part of an address is a town, a postcode that is a whole town's or that a viewer never reads
 * (STREET_POSTCODE), a state or a country. The parts after it tell which town of that name it is.
 */
function isTownPart(part: string, after: string): boolean {
  const words = part.replace(STREET_POSTCODE, '').replace(/(?<![\p{L}\d-])\d{4,6}(?![\p{L}\d-])/gu, '').replace(/\s+/g, ' ').trim();
  if (!words || /^[A-Z]{2,3}$/.test(words)) return true;
  const read = trackingPlace(words);
  if (read.country && !read.place) return true;
  // The town's name and nothing else: "London Road" is placed in London too.
  const place = locatePlace(words + after);
  return place?.precision === 'city' && place.name.toLocaleLowerCase() === words.toLocaleLowerCase();
}

/** Whether a text names the recipient or what lets someone else collect the parcel or find its door. */
export function namesRecipient(text: string, values: readonly string[]): boolean {
  if (hasPrivateDeliveryDetails(text)) return true;
  const lower = text.toLocaleLowerCase();
  return values.some((value) => lower.includes(value));
}

/** So many digits, together or in groups, that are the whole number. */
const digits = (least: number, most: number) => String.raw`\d(?:[\s.-]?\d){${least - 1},${most - 1}}(?![\p{L}\d])`;
/** The words that say a phone number follows, in the languages couriers' scans name one in. */
const PHONE_LABEL = String.raw`(?:(?:联系|聯繫|聯絡)?(?:电话|電話|手机|手機)(?:号码|號碼)?`
  + String.raw`|(?<!\p{L})(?:contact|(?:tele)?phone|mobile|cell|tel|telefon[oeu]?|tel[eé]fono|t[eé]l[eé]phone|tél|celular|m[oó]vil|handy|whats ?app|(?:no\.? ?)?hp)\.?(?:\s+(?:number|no\.?))?)`;
/**
 * A phone number in a scan's words: after such a word, with a country's prefix or an area's zero, a Chinese mobile, or
 * the last thing in brackets. A longer number, or one with none of these, can be the parcel's.
 */
const PHONES = new RegExp([
  String.raw`${PHONE_LABEL}\s*[:：]?\s*(?:\(\+?\d{1,4}\)\s?${digits(5, 12)}|\+?${digits(8, 15)})`,
  String.raw`(?<![\p{L}\d.-])(?:\+${digits(8, 15)}|(?=\(?0[1-9])(?!\d\d[.-]\d{1,2}[.-](?:19|20)\d\d)(?:\(0\d{1,4}\)\s?${digits(5, 9)}|${digits(9, 12)})|1[3-9]\d{9}(?!\d))`,
  String.raw`(?<=[(（【][^()（）【】]{0,60})(?<!\d)\d{9,11}(?=\s*[)）】])`,
].map((phone) => String.raw`[\s,，;；:：]*${phone}`).join('|'), 'giu');

/** Words without the phone numbers they give: a courier's or a pickup point's keeper's, which the parcel's owner can call. */
function withoutPhones(text: string): string {
  const cut = text.replace(PHONES, '');
  return cut === text ? text : cut.replace(/\s*[(（【]\s*[)）】]/g, '').replace(/\s+(?=[.,，。])/g, '').trim();
}

/** A postcode no other country writes so, which names a street or a few doors: "ZZ9 9ZZ" in Britain, "X9X 9X9" in Canada. */
const STREET_POSTCODE = /(?<![A-Z\d])(?:[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}|[A-Z]\d[A-Z] ?\d[A-Z]\d)(?![A-Z\d])/gi;
/** Those whose shape another country's place can share, read only where the scan is in that country. */
const STREET_POSTCODES: Record<string, RegExp> = {
  BR: /(?<!\d)\d{5}-\d{3}(?!\d)/g,
  IE: /(?<![A-Z\d])[A-Z]\d[\dW] ?[A-Z\d]{4}(?![A-Z\d])/gi,
  JP: /〒?(?<!\d)\d{3}-\d{4}(?!\d)/g,
  NL: /(?<![A-Z\d])\d{4} ?[A-Z]{2}(?![A-Z\d])/gi,
  PT: /(?<!\d)\d{4}-\d{3}(?!\d)/g,
  // A ZIP Code's last four digits: the first five are a town's or a borough's.
  US: /(?<=(?<!\d)\d{5})-\d{4}(?!\d)/g,
};

interface ViewerPlace { location: string | null; place: unknown }

/**
 * A scan's place without the postcode that leads to the recipient's street: the rest of its words with its point,
 * or, where nothing else names the town, that town with its own point. An answer without either names nothing.
 */
function withoutStreetPostcode(location: string, place: unknown): ViewerPlace {
  const shared = Object.values(STREET_POSTCODES).some((postcode) => location.search(postcode) >= 0);
  if (!shared && location.search(STREET_POSTCODE) < 0) return { location, place };
  const point = isRecord(place) ? place : locatePlace(location);
  const country = typeof point?.country === 'string' ? point.country : '';
  const cut = [STREET_POSTCODE, STREET_POSTCODES[country]].reduce((text, postcode) => postcode ? text.replace(postcode, '') : text, location);
  if (cut === location) return { location, place };
  const rest = cut.replace(/[([【]\s*[)\]】]/g, '').split(',').map((part) => part.replace(/\s+/g, ' ').trim()).filter(Boolean).join(', ');
  if (trackingPlace(rest).place) return { location: rest, place };
  const town = point?.precision === 'city' && typeof point.name === 'string' ? `${point.name}, ${country}` : '';
  const centre = town ? locatePlace(town) : null;
  return centre?.precision === 'city' ? { location: town, place: centre } : { location: rest || null, place: null };
}

/**
 * Where a scan was made as a viewer reads it: nothing for a place that names the recipient or such a detail
 * (`namesRecipient`), and any other without the postcode of the recipient's street (`withoutStreetPostcode`).
 */
function viewerPlace(location: string, place: unknown, values: readonly string[]): ViewerPlace {
  return namesRecipient(location, values) ? { location: null, place: null } : withoutStreetPostcode(location, place);
}

/** A place's words alone as a viewer reads them (`viewerPlace`), for an alert. */
export function viewerLocation(location: string, values: readonly string[] = []): string | null {
  return viewerPlace(location, null, values).location;
}

/** A scan whose words are replaced, without the common scan the carrier's words were: its words would be read instead. */
export function withoutTemplate<T extends { template?: unknown }>(scan: T): T {
  const kept = { ...scan };
  delete kept.template;
  return kept;
}

/**
 * A scan as someone other than the parcel's owner reads it, as a shared link's viewers do. A delivery reads
 * VIEWER_DELIVERY_DESCRIPTION, since carriers word it with who took the parcel, where it was left or the
 * code it took; the common scan its words were (`template`) goes with them. Any other scan that names the recipient
 * or such a detail (`namesRecipient`) is left out, and so is a place that does, with the point it was found at. One
 * that gives a phone number, as a courier's, loses the number (`withoutPhones`). A
 * place loses the postcode that leads to the recipient's street, and names the town (`withoutStreetPostcode`). The
 * owner reads every scan as the carrier wrote it.
 */
export function viewerScan<T extends Scan>(scan: T, values: readonly string[] = []): T | null {
  const delivered = scan.stage === 'delivered';
  if (!delivered && namesRecipient(scan.description, values)) return null;
  const shown = scan.location === null ? null : viewerPlace(scan.location, scan.place ?? null, values);
  const moved = shown !== null && shown.location !== scan.location;
  const reworded = delivered && scan.description !== VIEWER_DELIVERY_DESCRIPTION;
  const description = delivered ? VIEWER_DELIVERY_DESCRIPTION : withoutPhones(scan.description);
  // Words that were a phone number alone. A scan its carrier gave no words for (`''`, which the apps name by its stage) stays.
  if (!description && scan.description) return null;
  if (description === scan.description && !moved) return scan;
  return {
    ...(reworded ? withoutTemplate(scan) : scan),
    description,
    ...(moved ? { location: shown.location, ...('place' in scan ? { place: shown.place } : {}) } : {}),
  };
}

/** The scans a viewer reads, in their order. */
export function viewerScans<T extends Scan>(scans: readonly T[], values: readonly string[] = []): T[] {
  return scans.flatMap((scan) => viewerScan(scan, values) ?? []);
}

/**
 * The scans in their order as `viewerScans` reads them, except that a scan it leaves out stays, in words of its stage
 * (`stageWords`) and without its place. An assistant reads the owner's parcel this way: the parcel's status and what
 * it needs follow every scan, while the recipient's details stay out.
 */
export function redactedScans<T extends Scan>(scans: readonly T[], stageWords: (stage: string) => string, values: readonly string[] = []): T[] {
  return scans.map((scan) => viewerScan(scan, values)
    ?? { ...withoutTemplate(scan), description: stageWords(scan.stage), location: null, ...('place' in scan ? { place: null } : {}) });
}

/** A carrier's status line as a viewer reads it: none for a delivered parcel, or one that names the recipient; without a phone number. */
export function viewerStatusText(text: string | null, stage: unknown, values: readonly string[] = []): string | null {
  return text === null || stage === 'delivered' || namesRecipient(text, values) ? null : withoutPhones(text) || null;
}
