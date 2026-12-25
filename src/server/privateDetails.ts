import 'server-only';
import { hasPrivateDeliveryDetails, inferStage } from 'universal-parcel-scraper';
import { senderMayBePrivate as namesPeople, trackingPlace } from 'universal-parcel-scraper/app';
import { locatePlace } from 'universal-parcel-scraper/places';
import { isRecord } from './types';

/** What a viewer reads of a delivery: who took it, where it was left and with what code are the recipient's. */
export const VIEWER_DELIVERY_DESCRIPTION = 'Delivered';

/** The recipient's details, the courier's and the note for the delivery that a carrier gave, which only the parcel's owner reads. */
export const PRIVATE_CARRIER_DATA = [
  'signed_by', 'receiver_name', 'receiver_address', 'pickup_code', 'courier_name', 'courier_phone', 'delivery_note',
] as const;

/**
 * Whether a stored parcel's sender (`sender_name`) can be a private person, whose name its owner alone reads. The scraper
 * knows the carriers that name firms alone, but the parcel doesn't keep which carrier named its sender: one of those it
 * was followed at that can name a person is enough.
 */
export function senderMayBePrivate(parcel: { carrier?: unknown; carrier_data?: unknown }): boolean {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  return [parcel.carrier, data.original_carrier, data.active_tracking_carrier, data.auto_changed_from]
    .some((carrier, at) => (at === 0 || (carrier && carrier !== 'unknown')) && namesPeople(String(carrier)));
}

interface Scan {
  stage: string;
  description: string;
  location: string | null;
  place?: unknown;
  /** How the place's words read. */
  written_place?: unknown;
  /** The common scan a carrier's words are, whose words a reader of another language reads instead of the description. */
  template?: unknown;
  /** The scan it is shown under, as another carrier's copy of it. */
  relay_of?: unknown;
}

/**
 * What tells a viewer's text apart from the owner's: the recipient details the parcel's carrier data holds,
 * each of three characters or more, or a name of two in Chinese, Japanese or Korean, found whatever their case. Of an
 * address, only its street (`streetLines`): a viewer reads the scans made in its town.
 */
export function privateValues(carrierData: unknown): string[] {
  if (!isRecord(carrierData)) return [];
  return PRIVATE_CARRIER_DATA.flatMap((key) => {
    const value = carrierData[key];
    if (typeof value !== 'string') return [];
    const values = (key === 'receiver_address' ? streetLines(value) : [value]).map((part) => part.trim().toLocaleLowerCase());
    return values.filter((part) => part.length >= 3 || (key !== 'receiver_address' && SHORT_NAME.test(part)));
  });
}

/** A whole name in two characters, as many are in Chinese, Japanese and Korean. */
const SHORT_NAME = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]{2}$/u;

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

/** A letter or digit of a script that puts spaces between words: a name in Chinese, Japanese, Korean or Thai stands against the words beside it. */
const WORD_CHARACTER = String.raw`(?![\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}])[\p{L}\p{M}\p{N}]`;
const ENDS_IN_WORD = new RegExp(`${WORD_CHARACTER}$`, 'u');
const STARTS_IN_WORD = new RegExp(`^${WORD_CHARACTER}`, 'u');

/** Whether a text holds a value in whole words: "Ana" is in "Left with Ana", not in "Guatemalana". */
function holdsValue(text: string, value: string): boolean {
  for (let at = text.indexOf(value); at >= 0; at = text.indexOf(value, at + 1)) {
    if (!ENDS_IN_WORD.test(text.slice(Math.max(0, at - 2), at)) && !STARTS_IN_WORD.test(text.slice(at + value.length))) return true;
  }
  return false;
}

/** Whether a text names the recipient, the courier, or what lets someone else collect the parcel or find its door. */
function namesRecipient(text: string, values: readonly string[]): boolean {
  if (hasPrivateDeliveryDetails(text)) return true;
  const lower = text.toLocaleLowerCase();
  return values.some((value) => holdsValue(lower, value));
}

/** So many digits, together or in groups, that are the whole number. */
const digits = (least: number, most: number) => String.raw`\d(?:[\s.-]?\d){${least - 1},${most - 1}}(?![\p{L}\d])`;
/** The words that say a phone number follows, in the languages couriers' scans name one in. */
const PHONE_LABEL = String.raw`(?:(?:联系|聯繫|聯絡)?(?:电话|電話|手机|手機)(?:号码|號碼)?`
  + String.raw`|(?<!\p{L})(?:contact|(?:tele)?phone|mobile|cell|tel|telefon[oeu]?|tel[eé]fono|t[eé]l[eé]phone|tél|celular|m[oó]vil|cont[aá]ct[ae]nos al|handy|whats ?app|(?:no\.? ?)?hp)\.?(?:\s+(?:number|no\.?))?)`;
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

/** A carrier's words as a viewer reads them: without a phone number, which alone is no reason to lose them, and none (`''`) when they name the recipient or such a detail. */
function viewerWords(text: string, values: readonly string[]): string {
  const words = withoutPhones(text);
  return hasPrivateDeliveryDetails(text) || namesRecipient(words, values) ? '' : words;
}

/** What the words of a parcel's handover read as on their own: the general rules know nothing of some a carrier's own map stages. */
const HANDOVER_STAGES: ReadonlySet<string> = new Set(['returned', 'delivered', 'accepted', 'pending']);

/**
 * Whether the words of a `returned` scan are those of the handover to the sender, which carriers write as they write a
 * delivery: with who took the parcel. The carrier data can't tell that name apart: it says who signed for a delivery to
 * the recipient, never for a return. A scan of the way back, or one that says why the parcel went back, keeps its words.
 */
function tellsReturnHandover(text: string, stage: unknown): boolean {
  return stage === 'returned' && HANDOVER_STAGES.has(inferStage(text, 'pending'));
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
 * code it took. Any other scan that names the recipient or such a detail (`viewerWords`), that hands the parcel back
 * to its sender (`tellsReturnHandover`), or whose words were a phone number alone, keeps its moment and stage and loses
 * its words (`''`): the apps name it by its stage, as a scan its carrier gave no words for. The common scan the replaced
 * words were (`template`) goes with them. One that gives a phone number beside other words, as a courier's, loses the
 * number (`withoutPhones`). A place that names such a detail goes, with the point it was found at, and any other loses
 * the postcode that leads to the recipient's street and names the town (`withoutStreetPostcode`). The owner reads every
 * scan as the carrier wrote it.
 */
export function viewerScan<T extends Scan>(scan: T, values: readonly string[] = []): T {
  const description = scan.stage === 'delivered' ? VIEWER_DELIVERY_DESCRIPTION
    : tellsReturnHandover(scan.description, scan.stage) ? '' : viewerWords(scan.description, values);
  const shown = scan.location === null ? null : viewerPlace(scan.location, scan.place ?? null, values);
  const moved = shown !== null && shown.location !== scan.location;
  if (description === scan.description && !moved) return scan;
  const kept = description !== scan.description && (description === '' || scan.stage === 'delivered') ? withoutTemplate(scan) : scan;
  const read = { ...kept, description, ...(moved ? { location: shown.location, ...('place' in scan ? { place: shown.place } : {}) } : {}) };
  // How the place's words read goes with them.
  if (moved) delete read.written_place;
  return read;
}

/**
 * The scans a viewer reads, in their order. One that loses its words stays for its stage, so the history has no hole,
 * except a notice in no stage (`pending`) and another scan's copy (`relay_of`), which have nothing else to say.
 */
export function viewerScans<T extends Scan>(scans: readonly T[], values: readonly string[] = []): T[] {
  return scans.flatMap((scan) => {
    const shown = viewerScan(scan, values);
    return shown.description === '' && scan.description !== '' && (scan.stage === 'pending' || scan.relay_of) ? [] : [shown];
  });
}

/**
 * Every scan in its order as `viewerScan` reads it, one that loses its words in those of its stage (`stageWords`). An
 * assistant reads the owner's parcel this way: the parcel's status and what it needs follow every scan, while the
 * recipient's details stay out.
 */
export function redactedScans<T extends Scan>(scans: readonly T[], stageWords: (stage: string) => string, values: readonly string[] = []): T[] {
  return scans.map((scan) => {
    const shown = viewerScan(scan, values);
    return shown.description === '' && scan.description !== '' ? { ...shown, description: stageWords(scan.stage) } : shown;
  });
}

/** A carrier's status line as a viewer reads it: none for a parcel handed to its recipient or back to its sender, or one that names the recipient; without a phone number. */
export function viewerStatusText(text: string | null, stage: unknown, values: readonly string[] = []): string | null {
  return text === null || stage === 'delivered' || tellsReturnHandover(text, stage) ? null : viewerWords(text, values) || null;
}
