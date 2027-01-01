import 'server-only';

import { isAmazonTrackingNumber } from '../lib/amazon';
import { carrierRequirements, detectCarrierMatch, normalizeTrackingNumber, requirementSatisfied } from '../lib/carriers';
import { checksumRule } from '../lib/doubledDigit';
import { countryOfPostcode, initialPostcodeCountry, sentPostcodeCountry } from '../lib/postcodeCountry';
import {
  carrierNumberInText, certainNumbers, codeFollowsOtherLabel, fromCarrier, labelledCodesInText, labelledNumbersInText,
  linkedNumbersOnce, nonTrackingShape, numberAlone, shipmentWordsOrderNumbers, wholeOfHalves,
  type LabelledCode, type NumberInText, type TextTrust,
} from '../peek/lookup/reading';
import type { ApiShopWait } from '../generated/apiContract';
import { CARRIER_DEFINITIONS, type ShopTrackingLink } from 'universal-parcel-scraper';
import { carrierBrand } from 'universal-parcel-scraper/app';
import type { CarrierId } from '../types';
import { claimAccountTracking } from './accountTrackingBudget';
import { verifyAmazonShippingAddition } from './amazonShippingEligibility';
import { HttpError } from './api';
import { wakeSyncWorker } from './background';
import { noteAddedBy, type AddedBy } from './addedBy';
import { queueCarrierCheck } from './carrierCheck';
import { linkForNumber, withTheirLinks } from './carrierLink';
import { accountLookupCountry, rememberLookupCountry } from './lookupCountry';
import { captureOperationalError, logOperationalEvent } from './observability';
import { reviewDemoCarrier, reviewDemoNumbersInText } from './reviewDemo';
import { settleTypedSupportCases } from './reviewQueues';
import { resolveForEmail, shopLinkNumbers, withShopLinkNumbers, type ShopLinkReading } from './shopLinks';
import { followShopLinksSafely, keepShopWaits, waitableLinks } from './shopWaits';
import { SupabaseError, type SupabaseServiceClient } from './supabase';
import { keptByOwner, markToVerify, type ToVerify } from './toVerify';
import { activeRequirements } from './carriers';
import type { DeliveryPostcode } from './inboundEmail/deliveryPostcode';
import { routingState } from './trackingRouting';
import { isRecord, type JsonObject } from './types';
import { newPackageValues } from './validation';

/**
 * The most numbers one text adds, as many as an account follows at once: an email names a few parcels, but a business
 * sends its day's list. The account's daily allowance and parcel limit stop it sooner, and say so.
 */
export const MOST_NUMBERS_PER_TEXT = 50;
/**
 * The most of a text that is read, in UTF-16 units: far more than a shipping email's words, and a bound on the
 * reading's time, which grows faster than the text.
 */
export const MOST_TEXT_LENGTH = 16_000;

/** What became of one number a text named. */
export type ParcelAddition =
  /**
   * `postcode`: the parcel was given the delivery postcode the text came with (AddingOptions.postcode, emailPostcode),
   * or the one in its carrier's link.
   * `asks`: it was filed under no carrier yet, and its owner is asked for the postcode this carrier needs.
   */
  | {
    trackingNumber: string; carrier: string; outcome: 'added'; packageId: string; jobId: string | null; postcode?: true; asks?: string;
    /** The order without a number (AddingOptions.order) whose place the parcel took. */
    order?: string;
  }
  | {
    trackingNumber: string; carrier: string; outcome: 'known'; packageId: string | null;
    /** The order without a number (AddingOptions.order) that parcel took the place of. */
    order?: string;
  }
  /**
   * Not a number the account can follow, such as an Amazon number only Amazon's own account tracks, or a doubtful code
   * whose carrier already showed another shipment under it (AddingOptions.verify).
   */
  | { trackingNumber: string; carrier: string; outcome: 'refused'; reason: string }
  /** The account's daily allowance, or every account's hourly one, is used up. */
  | { trackingNumber: string; carrier: string; outcome: 'limited'; retryAfter: number | null }
  /** The account follows as many parcels as it may. */
  | { trackingNumber: string; carrier: string; outcome: 'full' }
  | { trackingNumber: string; carrier: string; outcome: 'unavailable' }
  /** Its parcel was deleted for good by the account's owner, and a rule's email adds it no more (AddingOptions.skipDeleted). */
  | { trackingNumber: string; carrier: string; outcome: 'deleted' };

/**
 * A table cell's number glued to the next cell's words, as a table pasted into an email loses the border between them:
 * a line that opens with a number in capitals and digits, ending in a digit, and runs on into a capitalised word
 * ("01234567890128Example Shop", "1Z999AA10123456784Example Shop"). The number is read on its own line.
 */
const GLUED_CELL = /^([ \t]*(?=(?:[A-Z]*\d){8})[0-9A-Z]{9,39}\d)(?=\p{Lu}\p{Ll}{2})/gmu;
/** A label that ends its line, as an email's plain text prints a table: "Sendungsnummer:" and the number below. */
const LABEL_ENDING_ITS_LINE = /:[ \t]*(?:\r?\n[ \t]*){1,2}(?=\S)/g;
/**
 * Bold or italics as an email's plain text marks them, "*Sendungsnummer:* *1234567899*" or "_Numéro de suivi_": the
 * marks around a phrase are dropped for the label reader, which still decides whether the words label a number. A mark
 * inside a word ("VIR_TR") stays.
 */
const EMPHASIS = /(?<![\p{L}\p{N}*_])([*_]{1,2})(?=[^\s*_])([^*_\n]{1,80}?)(?<=[^\s*_])\1(?![\p{L}\p{N}*_])/gu;
/**
 * A label alone on its line without a colon, as a shop's table prints one: "Your parcel number", a blank line, then the
 * number alone on its line, or with values in brackets after it, as GLS Germany prints its TrackID ("Sendungsnummer",
 * then "12345678901 ( ) (Z1AB2C34)"). It is joined as a colon would join it; the label reader still decides whether the
 * words label a tracking number, so an order's, a phone's or a sentence's line stays unread.
 */
const LABEL_LINE_ABOVE_NUMBER = /^([ \t]*\p{L}[^\n\d:]{2,58}?)(?<![.!?])[ \t]*(?:\r?\n[ \t]*){1,2}(?=[A-Za-z0-9 -]*\d)([A-Za-z0-9][A-Za-z0-9 -]{5,40})(?=(?:[ \t]*\([^()\n]{0,40}\))*[ \t]*(?:\r?\n|$))/gmu;
/** What a table's first columns hold beside a tracking number: the order's or the invoice's number, the article, the carrier. */
const OTHER_COLUMN = /order|invoice|reference|item|carrier|courier|commande|facture|référence|transporteur|bestell|auftrag|rechnung|artikel|versand(?:art|dienst)|ordine|fattura|corriere|pedido|factura|encomenda|fatura|zam[óo]wien|faktur|factuur|vervoerder/iu;
/**
 * The value under a table's last column, for a row that prints several: "1001234567 GLS 52817394603" under "Order number
 * Carrier Tracking number" is an order's number and a parcel's, not one number written in groups ("1234 5678 99").
 */
function underLastColumn(header: string, row: string): string {
  const cells = row.trim().split(/ +/);
  const numbers = cells.filter((cell) => /\d/.test(cell)).map((cell) => cell.length).sort((left, right) => right - left);
  return numbers.length > 1 && numbers[0]! >= 8 && numbers[1]! >= 4 && OTHER_COLUMN.test(header) ? cells.at(-1)! : row;
}

/**
 * The tracking numbers a text names: those a carrier claims with certainty, read as the Add sheet reads a pasted
 * message (`numbersInText`) with its guards that a shop's order number is never one, nor a page's name a link ends
 * with (`certainNumbers`), and after them those the text's own label calls a tracking number though their shape proves no
 * carrier (`labelledNumbersInText`). Each once, at most MOST_NUMBERS_PER_TEXT, from the first MOST_TEXT_LENGTH of the
 * text. A label alone on its line names the number on the next, a number glued to the next cell's words stands on
 * its own (GLUED_CELL), and one printed in two halves is read whole (`halvesJoined`). A link that names a printed
 * number's parcel by another value adds no number (`linkedNumbersOnce`), and the number takes it when the carrier is
 * asked with it (`withTheirLinks`).
 *
 * `carriers` are those the text's writer is, when it is a carrier's own email: a number whose shape proved no
 * carrier is then theirs (`fromCarrier`), and when no number was read, the one that stands without a label in
 * their shape is taken (`carrierNumberInText`). In any other text, a number right after a carrier's name in that
 * carrier's shape is that carrier's (`numbersAfterNames`), and a line or sentence that names the carrier ("Transporteur :
 * Mondial Relay", "expédiée par Mondial Relay", "Delivery by: FedEx") names it for a number whose shape fits it and
 * others (`fromCarrierLine`).
 * When nothing else was read, a number a tracking label stands before is the one carrier's the text comes from or names,
 * though no carrier is known to write numbers so (`numbersOfNamedCarrier`), and last a carrier's barcode inside a shop's
 * link is taken (`numbersInLinks`): a number the text prints always comes before one a link holds.
 *
 * `trust` is for a text someone chose to send, as an assistant does (`TextTrust`). A shop's email that labels a number
 * as short as an order's names one of the couriers it fits (`unnamedShortNumber`), and the number it calls its order's is
 * none though a shipment's word stands before it too (`shipmentWordsOrderNumbers`).
 */
export function trackingNumbersInText(text: string, carriers: readonly CarrierId[] = [], trust?: TextTrust): NumberInText[] {
  const read = readPart(text);
  const certain = certainNumbers(read);
  const named = new Set(certain.map(({ normalized }) => normalized));
  const joined = labelsJoined(read);
  let labelled = labelledNumbersInText(joined, trust);
  if (!trust && !carriers.length) {
    const orders = shipmentWordsOrderNumbers(joined, labelled.map(({ normalized }) => normalized));
    labelled = labelled.filter((number) => !unnamedShortNumber(number, read) && !orders.has(number.normalized));
  }
  const numbers = [...certain];
  for (const number of [...carriers.length ? [] : numbersAfterNames(joined), ...labelled]) {
    if (named.has(number.normalized)) continue;
    named.add(number.normalized);
    numbers.push(number);
  }
  if (!numbers.length) {
    const bare = carrierNumberInText(read, carriers) ?? (trust ? numberAlone(read, trust === 'named') : null);
    if (bare) numbers.push(bare);
  }
  const values = carriers.length ? [] : carrierValues(read);
  const lines = carriersOf(values);
  if (!numbers.length) numbers.push(...numbersOfNamedCarrier(joined, carriers.length ? carriers : lines));
  if (!numbers.length) numbers.push(...numbersInLinks(read));
  const labels = carriers.length || values.some((value) => namesInLine(value).size) ? []
    : carriersOf([...read.matchAll(CARRIER_LABEL)].map((found) => found[1]!));
  const ofCarriers = halvesJoined(joined, numbers).map((number) => fromCarrier(number, carriers));
  return withTheirLinks(linkedNumbersOnce(ofCarriers)
    .map((number) => fromCarrierLine(number, number.match.confidence === 'none' || !labels.length ? lines : labels)), ofCarriers)
    .slice(0, MOST_NUMBERS_PER_TEXT);
}

const WEB_LINK = /https?:\/\/[^\s<>"']+/gi;
/** What stands between a link's parts, those of an address written inside it too, percent-encoded once or more. */
const BETWEEN_LINK_PARTS = /[/?&=#:;,|]|%(?:25)*[0-9A-F]{2}/i;
/** A link's part with capital letters and digits, as long as a parcel's barcode: no word, and none of a shop's numbers. */
const LETTERED_BARCODE = /^(?=[0-9]*[A-Z])(?=(?:[A-Z]*[0-9]){8})[A-Z0-9]{12,24}$/;

/**
 * The parcels' numbers a shop's links hold where its text prints none: "Track your parcel" opens the shop's own page,
 * "…/parcel/H00RVA0538924343", or a mailing tool's link with that page inside. A link holds many of a shop's own ids,
 * and a run of digits passes for a carrier's by chance, so a whole part is taken only when it holds letters and a
 * check digit proves it the number of the carrier its shape prefers.
 */
function numbersInLinks(text: string): NumberInText[] {
  const found = new Map<string, NumberInText>();
  for (const link of text.match(WEB_LINK) ?? []) {
    for (const part of link.split(BETWEEN_LINK_PARTS)) {
      if (!LETTERED_BARCODE.test(part) || found.has(part) || nonTrackingShape(part)) continue;
      const detection = detectCarrierMatch(part);
      if (!detection.preferred.some((carrier) => checksumRule(detection, carrier, part))) continue;
      found.set(part, { normalized: part, match: { trackingNumber: part, source: 'text', ...detection } });
    }
  }
  return [...found.values()];
}

/**
 * A text's numbers, or the one they are the halves of (`wholeOfHalves`): a carrier claims it with certainty, or its check
 * digit holds. Where nothing tells, they stay as read, as nobody is there to choose.
 */
function halvesJoined(text: string, numbers: NumberInText[]): NumberInText[] {
  const whole = wholeOfHalves(text, numbers)?.[0];
  return whole && whole.either?.likely !== false && numbers.length && numbers.every(({ normalized }) => normalized !== whole.normalized
    && whole.normalized.includes(normalized)) ? [whole] : numbers;
}

/**
 * A line that names the carrier, as a shop's or a seller's tool writes it under the parcel's number: "Transporteur :
 * Mondial Relay - Point Relais", "Carrier: DHL eCommerce", "Versanddienstleister: Hermes". Its name is read after
 * the label.
 */
const CARRIER_LINE = /^[\s*_>]*(?:shipping\s+|delivery\s+)?(?:carrier|courier|transporteur|versanddienstleister|paketdienst|zusteller|corriere|vettore|transportista|transportadora|vervoerder|bezorger|przewo[źz]nik|kurier|dopravce)[\s*_]*[:：]\s*(.+)$/iu;

/** The words a shop writes for having sent a parcel, before the word for "by". */
const SHIPPED = [
  'shipped', 'sent', 'dispatched', 'delivered', 'carried', 'expédi\\p{L}*', 'envoy\\p{L}*', 'livr\\p{L}*', 'achemin\\p{L}*',
  'versendet', 'verschickt', 'versandt', 'geliefert', 'zugestellt', 'spedit\\p{L}*', 'consegnat\\p{L}*', 'inviat\\p{L}*',
  'enviad\\p{L}*', 'entregad\\p{L}*', 'despachad\\p{L}*', 'entregue', 'verzonden', 'verstuurd', 'bezorgd', 'geleverd',
  'wysłan\\p{L}*', 'dostarczon\\p{L}*', 'nadan\\p{L}*',
].join('|');
/** The words for "by" before a carrier's name. */
const BY = 'by|with|via|through|par|avec|mit|durch|con|tramite|por|com|pela|pelo|met|door|przez';
/**
 * A sentence that says who carries the parcel, as a shop's shipping email writes it, across a line's wrap: "il sera
 * expédié par Mondial Relay", "will be shipped with DHL eCommerce". Its name is read after the word for "by", to the
 * sentence's end. A verb after the name ("wird mit Hermes versendet") is not read.
 */
const SHIPPED_BY = new RegExp(String.raw`(?<![\p{L}])(?:${SHIPPED})\s+(?:${BY})\s+([^\n.!?,;:()]{2,40})`, 'giu');

/** The spaces within a line, French's before a colon among them. */
const GAP = String.raw` \t\u00a0\u202f`;
/**
 * A line whose label says who carries the parcel in other words than CARRIER_LINE's: "Delivery by: FedEx", "Shipped
 * with: DPD UK", "Delivery company: InPost". What such a label holds can also be a day or a service ("Delivery by: Sat 3
 * Jan"), so it is read when no carrier line or sentence names a carrier or a group of them, and only to choose among
 * the carriers a number's shape fits.
 */
const CARRIER_LABEL = new RegExp(String.raw`^[${GAP}*_>•-]*(?:(?:${SHIPPED}|${[
  'ship', 'shipping', 'shipment', 'delivery', 'envoi', 'versand', 'lieferung', 'zustellung', 'spedizione', 'consegna', 'envío',
  'envio', 'entrega', 'verzending', 'bezorging', 'levering', 'wysyłka', 'dostawa',
].join('|')})[${GAP}]+(?:${BY})|(?:shipping|delivery|courier)[${GAP}]+(?:company|partner|provider|service))[${GAP}*_]*[:：](.+)$`, 'gimu');

type CarrierName = { carrier: CarrierId | null; name: RegExp };

/** The carriers' names and aliases by their first word: each its carrier's, or a group's name ("GLS") that stands for several. */
let namesByFirstWord: Map<string, { carrier: CarrierId | null; words: string[] }[]> | undefined;
/** The expressions of the names looked up so far, by first word: writing all 18,000 at once held the server for most of a second. */
const expressionsByFirstWord = new Map<string, readonly CarrierName[]>();

/** The names and aliases that open with a word (namesByFirstWord). */
function carrierNames(firstWord: string): readonly CarrierName[] {
  if (!namesByFirstWord) {
    namesByFirstWord = new Map();
    for (const [id, definition] of Object.entries(CARRIER_DEFINITIONS)) {
      if (id === 'unknown') continue;
      const names = [definition.displayName, ...(definition.aliases ?? []), ...Object.values(definition.displayNames ?? {})];
      for (const written of new Set(names.filter((each): each is string => Boolean(each)))) {
        const words = written.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
        if (!words.length) continue;
        const named = namesByFirstWord.get(words[0]!) ?? [];
        named.push({ carrier: compact(written) === carrierBrand(id) ? null : id as CarrierId, words });
        namesByFirstWord.set(words[0]!, named);
      }
    }
  }
  const first = firstWord.toLowerCase();
  const named = namesByFirstWord.get(first);
  if (!named) return [];
  const written = expressionsByFirstWord.get(first) ?? named.map(({ carrier, words }) => ({
    carrier, name: new RegExp(String.raw`^${words.join(String.raw`[\s.-]?`)}(?![\p{L}\p{N}])`, 'iu'),
  }));
  expressionsByFirstWord.set(first, written);
  return written;
}

/** What a carrier line's words name, each by its longest name or alias ("Express Mondial Relay - Point Relais"): carriers, and null for a group. */
function namesInLine(value: string): Set<CarrierId | null> {
  const named = new Set<CarrierId | null>();
  let end = 0;
  for (const word of value.matchAll(/[\p{L}\p{N}]+/gu)) {
    if (word.index < end) continue;
    const rest = value.slice(word.index);
    let longest = '';
    const carriers = new Set<CarrierId | null>();
    for (const { carrier, name } of carrierNames(word[0])) {
      const found = name.exec(rest)?.[0] ?? '';
      if (!found || found.length < longest.length) continue;
      if (found.length > longest.length) carriers.clear();
      longest = found;
      carriers.add(carrier);
    }
    for (const carrier of carriers) named.add(carrier);
    end = word.index + longest.length;
  }
  return named;
}

/**
 * The carrier a carrier line's name stands for: the one carrier its words name, when no other name stands beside it and
 * the name is no group's ("GLS", "DPD" and "DHL" stand for several countries' units, "DHL eCommerce" for one).
 */
function carrierOfLine(value: string): CarrierId | null {
  const [carrier, ...others] = namesInLine(value);
  return carrier && !others.length ? carrier : null;
}

/** What stands after the words for the carrier in a text's carrier lines (CARRIER_LINE) and sentences (SHIPPED_BY). */
function carrierValues(text: string): string[] {
  return [...text.split(/\r?\n/).map((line) => CARRIER_LINE.exec(line)?.[1]), ...[...text.matchAll(SHIPPED_BY)].map((found) => found[1])]
    .filter((value) => value !== undefined);
}

/** The carriers that values name (`carrierOfLine`), each once. */
function carriersOf(values: readonly string[]): CarrierId[] {
  const carriers = new Set<CarrierId>();
  for (const value of values) {
    const carrier = carrierOfLine(value);
    if (carrier) carriers.add(carrier);
  }
  return [...carriers];
}

/**
 * A number whose shape fits several carriers and proved none, with the one a carrier line of its text names among
 * them: an eight-digit number may be Mondial Relay's or another courier's, and the seller's line says which. A number
 * whose shape fits none, which only a text someone chose to send gives here, is the one carrier's its lines name.
 */
function fromCarrierLine(number: NumberInText, carriers: readonly CarrierId[]): NumberInText {
  if (number.match.confidence === 'high' || number.match.carrier !== 'unknown' || !carriers.length) return number;
  const named = number.match.confidence === 'none' ? carriers : number.match.candidates.filter((candidate) => carriers.includes(candidate));
  return named.length === 1 ? { ...number, match: { ...number.match, carrier: named[0]! } } : number;
}

/** A number of capitals and digits a carrier may have given though its shape is none Peek knows: ten characters or more, six of them digits. */
const NAMED_CARRIERS_NUMBER = /^(?=(?:[A-Z]*\d){6})[A-Z0-9]{10,40}$/;

/**
 * The numbers a tracking label stands right before though their shape fits no carrier's, in a text that says whose they
 * are: the one carrier that wrote it, or the one its carrier lines name ("Carrier: Veho", then "Tracking number:" and a
 * barcode in the sender's own format). A label alone may stand before anything, and a carrier's name alone names no
 * number; the two together do. A locker's code, or one that an order's or a customer's label stands before too, is none.
 */
function numbersOfNamedCarrier(text: string, carriers: readonly CarrierId[]): NumberInText[] {
  const [carrier, ...others] = carriers;
  if (!carrier || others.length) return [];
  return labelledCodesInText(text).flatMap(({ normalized, tracking, pickup }) => {
    if (!tracking || pickup || !NAMED_CARRIERS_NUMBER.test(normalized) || nonTrackingShape(normalized)
      || detectCarrierMatch(normalized, { inText: true }).confidence !== 'none' || codeFollowsOtherLabel(text, normalized)) return [];
    return [{ normalized, match: { trackingNumber: normalized, source: 'text', carrier, confidence: 'low', candidates: [carrier], preferred: [] } }];
  });
}

/** A number of capitals and digits, both, after a space, a colon, "#" or an opening bracket, and no part of a longer code. */
const NUMBER_AFTER_WORDS = /(?<![^\s:#(])(?=\d*[A-Z])(?=[A-Z]*\d)[A-Z0-9]{8,40}(?![\p{L}\p{N}_/-])/gu;
/** The most of a line before a number that is read for a carrier's name. */
const MOST_NAME_LENGTH = 60;

/**
 * The numbers that stand right after a carrier's name and fit its shape, though the shape alone proves no carrier: "Track
 * your order", then "View details on Speedaf PK482917305164". The name says whose the number is, so it needs no label,
 * and an order's words earlier on the line don't make it an order's. Only a number of letters and digits: digits alone
 * after a name can be a phone's, an order's or a postcode. A group's name ("GLS") names no carrier.
 */
function numbersAfterNames(text: string): NumberInText[] {
  const numbers: NumberInText[] = [];
  for (const line of text.split(/\r?\n/)) {
    for (const hit of line.matchAll(NUMBER_AFTER_WORDS)) {
      const carrier = carrierEnding(line.slice(Math.max(0, hit.index - MOST_NAME_LENGTH), hit.index).replace(/\s*[:#(–-]?\s*$/, ''));
      const normalized = carrier && normalizeTrackingNumber(hit[0]);
      if (!normalized || nonTrackingShape(normalized)) continue;
      const detection = detectCarrierMatch(hit[0], { inText: true });
      if (detection.confidence !== 'low' || !detection.candidates.includes(carrier)) continue;
      numbers.push({ normalized, match: { trackingNumber: hit[0], source: 'text', ...detection, carrier } });
    }
  }
  return numbers;
}

/** The one carrier whose name or alias ends a text, by the longest that does ("DHL eCommerce", not "eCommerce"). */
function carrierEnding(text: string): CarrierId | null {
  for (const word of text.matchAll(/[\p{L}\p{N}]+/gu)) {
    const rest = text.slice(word.index);
    const named = new Set(carrierNames(word[0]).filter(({ name }) => name.exec(rest)?.[0] === rest).map(({ carrier }) => carrier));
    const [carrier, ...others] = named;
    if (named.size) return others.length ? null : carrier!;
  }
  return null;
}

/**
 * The quoting marks a line opens with, as a plain-text part quotes the email it carries: "> Tracking Number", "> >" and
 * the number on a quoted line below. They are read as the lines they quote.
 */
const QUOTE_MARKS = /^[ \t]*(?:>[ \t]?)+/gm;

/**
 * The part of a text that is read, without quoting marks (QUOTE_MARKS) and with a number glued to the next cell's words
 * set on its own line (GLUED_CELL).
 */
const readPart = (text: string) => text.slice(0, MOST_TEXT_LENGTH).replace(QUOTE_MARKS, '').replace(GLUED_CELL, '$1\n');

/** A text as the label reader reads it: without bold marks, and with a label that ends its line joined to its number. */
const labelsJoined = (read: string) => read.replace(EMPHASIS, '$2').replace(LABEL_ENDING_ITS_LINE, ': ')
  .replace(LABEL_LINE_ABOVE_NUMBER, (_, label: string, row: string) => `${label}: ${underLastColumn(label, row)}`);

/**
 * The codes a text's tracking and parcel labels stand before, whatever their shape, read where `trackingNumbersInText`
 * reads its labelled numbers (`labelledCodesInText`): those it leaves unread are an email's doubtful codes
 * (inboundEmail/shortCodes.ts).
 */
export function labelledCodes(text: string): LabelledCode[] {
  return labelledCodesInText(labelsJoined(readPart(text)));
}

/** The longest labelled number that a shop's email must back with a courier's name: an order's or a shop's own shipment's length. */
const MOST_SHORT_LABELLED = 8;

/** A text's letters and digits only, lowercased: "Mondial Relay" and mondialrelay.fr alike. */
const compact = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

/**
 * Whether a labelled number is as short as a shop's own shipment or order number ("Shipment Number: 48291736" in its
 * notice that a pre-order is packed) and the text names none of the couriers whose shape it fits: no courier is then
 * likely to know it. A courier's 8-digit number in a shop's email comes with the courier's name or link.
 */
function unnamedShortNumber(number: NumberInText, text: string): boolean {
  if (number.normalized.length > MOST_SHORT_LABELLED) return false;
  const words = compact(text);
  const { candidates = [] } = detectCarrierMatch(number.normalized, { inText: true });
  return !candidates.some((carrier) => {
    const definition = CARRIER_DEFINITIONS[carrier];
    return definition && [definition.displayName, ...definition.aliases ?? []].some((name) => {
      const short = compact(name);
      return short.length > 2 && words.includes(short);
    });
  });
}

/**
 * The carriers that are a marketplace's own logistics: an email names their number beside the last-mile carrier's for
 * one package, and their tracker follows the whole journey and names the next leg itself (AliExpress's, Cainiao's).
 */
const MARKETPLACE_LOGISTICS: ReadonlySet<string> = new Set(['aliexpress']);

/** An email's two numbers for one package: the marketplace's logistics number and the last-mile carrier's. */
export interface TwinNumbers {
  earlier: NumberInText;
  later: NumberInText;
}

/**
 * The twins among a text's numbers: exactly two numbers, one a marketplace's logistics number and the other a last-mile
 * carrier's, or none. A text that names more numbers, or two of either kind, may name several packages.
 */
export function twinNumbers(numbers: readonly NumberInText[]): TwinNumbers | null {
  if (numbers.length !== 2) return null;
  const [first, second] = numbers as [NumberInText, NumberInText];
  const marketplace = (number: NumberInText) => MARKETPLACE_LOGISTICS.has(number.match.carrier);
  if (marketplace(first) === marketplace(second)) return null;
  return marketplace(first) ? { earlier: first, later: second } : { earlier: second, later: first };
}

/** A value of a pair (NUMBER_PAIR): 8 to 40 letters and digits with a digit. */
const PAIR_VALUE = String.raw`((?=[A-Za-z]*\d)[A-Za-z0-9]{8,40})`;
/** The label the second value of a " / " pair may come with: "Tracking ID", "Tracking number:", "Shipment no.". */
const PAIR_LABEL = String.raw`(?:[Tt]racking|[Ss]hipment)[ \t]+(?:I[Dd]|id|[Nn]umber|[Nn]o\.?)[ \t]*:?[ \t]*`;
/**
 * Two values on one line of a carrier's own email that name one parcel: joined by " / ", as Chronopost names a parcel
 * by its own number and the DPD number it came under, and DHL eCommerce a shipment and its last-mile carrier's number
 * ("<id> / Tracking ID <number>"), or the second in brackets after the first, as GLS Germany prints its parcel number
 * and its TrackID, an empty "( )" (a copy button) between them. Apart from a link's path.
 */
const NUMBER_PAIR = new RegExp(String.raw`(?<![\p{L}\p{N}/._-])${PAIR_VALUE}(?:[ \t]+\/[ \t]+(?:${PAIR_LABEL})?${PAIR_VALUE}(?![\p{L}\p{N}/_-])`
  + String.raw`|(?:[ \t]*\([ \t]*\))?[ \t]*\(${PAIR_VALUE}\))`, 'gu');

/** Two values a carrier's own email names one parcel by (numberPairs). */
export type NumberPair = readonly [string, string];

/** The pairs of a text's values (NUMBER_PAIR) of which one at least is among its numbers, in capitals. */
export function numberPairs(text: string, numbers: readonly NumberInText[]): NumberPair[] {
  const read = new Set(numbers.map(({ normalized }) => normalized));
  return [...text.slice(0, MOST_TEXT_LENGTH).matchAll(NUMBER_PAIR)]
    .map(([, first = '', slashed, bracketed]) => [first.toUpperCase(), (slashed ?? bracketed ?? '').toUpperCase()] as const)
    .filter(([first, second]) => first !== second && (read.has(first) || read.has(second)));
}

/** A text's number that the account follows under the other value of its pair: the parcel, and the number it holds. */
interface PairedNumber {
  number: string;
  packageId: string;
  held: string;
}

/**
 * The numbers of a text that its pairs (numberPairs) tie to a parcel the account follows: the pair's other value is a
 * number the account follows, under any carrier, or holds the number of such a parcel. A pair whose values both are, or
 * neither is, ties none.
 */
async function pairedNumbers(
  service: SupabaseServiceClient,
  userId: string,
  numbers: readonly NumberInText[],
  pairs: readonly NumberPair[],
  known: ReadonlyMap<string, string>,
): Promise<PairedNumber[]> {
  const read = new Set(numbers.map(({ normalized }) => normalized));
  const values = [...new Set(pairs.flat())].filter((value) => !known.has(value));
  const asked = values.length ? await service.accountTrackingNumbers(userId, values) : new Map<string, string>();
  const longer = values.filter((value) => !asked.has(value) && value.length > SHORTEST_HELD_NUMBER);
  const parcels = longer.length ? await service.accountParcelNumbers(userId) : [];
  const holder = (value: string): Omit<PairedNumber, 'number'> | null => {
    const id = known.get(value) ?? asked.get(value);
    if (id) return { packageId: id, held: value };
    if (!longer.includes(value)) return null;
    const parcel = parcels.find(({ trackingNumber }) =>
      trackingNumber.length >= SHORTEST_HELD_NUMBER && trackingNumber.length < value.length && value.includes(trackingNumber));
    return parcel ? { packageId: parcel.id, held: parcel.trackingNumber } : null;
  };
  return pairs.flatMap(([first, second]) => {
    const [one, other] = [holder(first), holder(second)];
    if (one && !other && read.has(second)) return [{ number: second, ...one }];
    if (other && !one && read.has(first)) return [{ number: first, ...other }];
    return [];
  });
}

/** Keeps a pair for the parcel that follows its package. A failure is reported, and the email's parcels stay. */
async function keepTwins(service: SupabaseServiceClient, userId: string, packageId: string, earlier: string, later: string): Promise<void> {
  try {
    await service.recordTwinNumbers(userId, packageId, earlier, later);
  } catch (error) {
    if (!(error instanceof SupabaseError)) throw error;
    captureOperationalError(error, { component: 'packages', operation: 'record_twin_numbers' });
  }
}

/**
 * Queues the first check of a parcel just added to an account. A queue that fails marks the parcel, whose next
 * refresh tries again.
 */
export async function queueFirstCheck(service: SupabaseServiceClient, userId: string, packageId: string): Promise<string | null> {
  try {
    const job = await service.enqueueSyncJob({ userId, packageId, reason: 'added' });
    wakeSyncWorker();
    return typeof job.row.id === 'string' ? job.row.id : null;
  } catch (error) {
    if (!(error instanceof SupabaseError)) throw error;
    await service.updatePackage(packageId, {
      sync_status: 'error',
      sync_error: 'The first tracking check could not be queued. Try again shortly.',
    });
    return null;
  }
}

/**
 * Keeps the private link a text gives for a parcel the account follows already, and checks the parcel with it. Only a
 * parcel still on its way, with the carrier the link is of. A link the parcel has is replaced only where the carrier is
 * asked without one too, since the newest message's token is the one that still opens. A failure is reported, and the
 * parcel stays as it was.
 */
async function keepCarrierLink(
  service: SupabaseServiceClient, userId: string, packageId: string, carrier: string, trackingUrl: string,
): Promise<void> {
  const text = (value: unknown): string => (typeof value === 'string' ? value : '');
  try {
    const parcel = await service.getPackage(packageId);
    if (!parcel || parcel.carrier !== carrier || parcel.archived_at != null
      || parcel.current_stage === 'delivered' || parcel.current_stage === 'returned') return;
    // Handed over to another carrier: that one is asked now, and the link is not its own.
    const active = isRecord(parcel.carrier_data) ? parcel.carrier_data.active_tracking_carrier : null;
    if (active && active !== carrier) return;
    const number = text(parcel.tracking_number);
    const url = linkForNumber(carrier, number, trackingUrl, text(parcel.dpd_postcode), text(parcel.phone_digits));
    if (!url || url === parcel.tracking_url) return;
    if (parcel.tracking_url && !activeRequirements(carrier, number).some(({ field, optional }) => field === 'trackingUrl' && optional)) return;
    if (!await service.changeAccountPackageCarrier(userId, packageId, carrier, url, text(parcel.dpd_postcode) || null, text(parcel.phone_digits) || null)) return;
    logOperationalEvent('package_link_kept', { package_id: packageId, carrier, replaced: Boolean(parcel.tracking_url) });
    await queueCarrierCheck(service, userId, packageId);
  } catch (error) {
    if (!(error instanceof SupabaseError)) throw error;
    captureOperationalError(error, { component: 'packages', operation: 'keep_carrier_link' });
  }
}

function retryAfter(error: HttpError): number | null {
  const value = Number(new Headers(error.headers).get('Retry-After'));
  return Number.isFinite(value) && value > 0 ? value : null;
}

/** How a text's numbers are added. */
export interface AddingOptions {
  /**
   * False to add no number the account doesn't follow yet, as for an email that says its parcel was delivered: only
   * those it follows are then reported.
   */
  addNew?: boolean;
  /** Mail delivery can retry a temporary eligibility lookup without claiming another allowance. */
  retryEligibility?: boolean;
  /** How far the text is read beyond an email's (trackingNumbersInText). */
  trust?: TextTrust;
  /** An email's ParcelDelivery metadata: carrier hints for exact numbers already read. */
  parcelCarriers?: ReadonlyMap<string, CarrierId>;
  /** Called when `parcelCarriers` names the carrier of a number the text leaves unknown. */
  onParcelCarrier?: () => void;
  /**
   * True for an email, whose two numbers for one package (`twinNumbers`) are followed as one parcel: the account's
   * under either number, else the marketplace's number alone, added. The pair is kept for that parcel, so either
   * number finds it later, and two parcels the account follows under them merge (`package_twin_numbers`).
   */
  twins?: boolean;
  /**
   * For an email: the values a carrier's own email names one parcel by (numberPairs). A number whose pair's other value
   * the account follows, under any carrier, or that holds the number of a parcel it follows, is that parcel, and the
   * pair is kept for it as an email's twins are.
   */
  pairs?: readonly NumberPair[];
  /**
   * Called with the waits kept for the text's shop links that name no parcel yet (shopWaits.ts), which the account
   * then waits for. A text's links wait only when `addNew` holds.
   */
  onWaiting?: (waits: ApiShopWait[]) => void;
  /** The private note that comes with the text, kept with the order that stands for such a link. */
  orderNote?: string;
  /**
   * An email's mailing-tool redirects worded like tracking or like viewing the order (InboundMail.redirectLinks),
   * followed to the carrier's or the shop platform's link when the text names no parcel with a sure carrier.
   */
  redirectLinks?: readonly ShopTrackingLink[];
  /**
   * True for an email that confirms an order (inboundEmail/orderConfirmation.ts): its redirects lead to the order's
   * page, as a Shopify shop's "View your order", which names the parcels once the shop ships, and a wait asks it then.
   */
  orderConfirmation?: boolean;
  /**
   * Called with how many of `redirectLinks` were followed, one click each at the shop's mailing tool, when the text
   * named no parcel with a sure carrier and some were there to follow.
   */
  onRedirects?: (outcome: RedirectOutcome, links: number) => void;
  /**
   * Called when a redirect was followed after an earlier one named a parcel (ShopLinkReading.nextLinks), with the
   * numbers only those later redirects named, before any is added.
   */
  onNextLinks?: (numbers: readonly string[]) => void;
  /**
   * The delivery postcode, and the country it is from ("" for the carrier's own), that comes with the text, as an
   * assistant gives it: each parcel whose carrier takes a postcode is added with it, as the Add sheet sends the one
   * typed in its carrier's field. A postcode its carrier refuses refuses the parcel, as the sheet does; a carrier that
   * takes none is given none.
   */
  postcode?: { postcode: string; country: string };
  /**
   * For an email: the delivery postcode it gives (deliveryPostcode.ts), or null for none, as for a shop's link. A
   * number whose carrier finds a parcel only with its postcode (GLS Germany's) is added with it, as the Add sheet adds
   * one typed in that carrier's field, unless its carrier's own link holds the parcel's. Without one, or with one that
   * field refuses, the number is filed under no carrier yet, and its owner is asked for the postcode that carrier needs
   * (`routing.input_needed`), as when a carrier asks a check for it: the database files a parcel under such a carrier
   * only with its postcode.
   */
  emailPostcode?: DeliveryPostcode | null;
  /** How the text came in (addedBy.ts): each parcel it adds, and each shop's wait it keeps, says so. */
  addedBy?: AddedBy;
  /**
   * An order without a number (parcelOrders.ts) that the text's number fills, as the number the reader gives it later:
   * the parcel takes the order's place, with its note, named `label`, or as the order when there is none or
   * `keepTitle` holds. Only a text that names one number fills it: the numbers of any other are added as they are and the
   * order stays. A number the account follows already gives the order to that parcel (joinAccountOrder). An order gone
   * meanwhile leaves the number added as any other, or `deleted` with the order where the number came for it alone
   * (`only`).
   */
  order?: { id: string; keepTitle?: boolean; only?: boolean };
  /**
   * For an email that adds a parcel from a doubtful code: what it says of it (toVerify.ts). Each parcel it adds, but
   * an order it fills, is marked to verify, and the carrier's first answer with scans is checked against it. One such
   * an answer contradicted in the last 90 days (accountContradictedNumbers) is not added again.
   */
  verify?: ToVerify;
  /**
   * For an email a rule sent on: a number whose parcel the account's owner deleted for good in the last 90 days
   * (accountDeletedNumbers) is not added again, and neither is the other number of its pair (`twins`, `pairs`). Adding
   * by hand is unaffected, and a number the account follows again is followed as any other.
   */
  skipDeleted?: boolean;
  /**
   * The shop the parcels were bought from, as stored (lib/shops.ts `shopName`), as an assistant or an email names it:
   * each parcel the text adds, and each it names that the account follows without a shop yet, is marked with it. A
   * failure leaves them added without it, and is reported.
   */
  shop?: string | null;
}

/**
 * Whether the carrier's own form asks for the delivery postcode beside this number, and for nothing else: it finds the
 * parcel only with it, or shows little without it (GLS Germany).
 */
export function needsPostcodeOnly(carrier: string, number: string): boolean {
  const required = activeRequirements(carrier, number).filter(({ optional }) => optional !== true);
  return required.length > 0 && required.every(({ field }) => field === 'postcode');
}

/**
 * The delivery postcode the carrier's own link gives beside this number, where the carrier takes it. It is this
 * parcel's own, so it goes ahead of any other, as in Add (`linkedPostcode`, src/lib/postcodeMemory.ts).
 */
function linkPostcode({ normalized, match }: NumberInText, country: string | null): DeliveryPostcode | null {
  if (!match.postcode) return null;
  const carrier = match.carrier as CarrierId;
  const requirement = carrierRequirements(carrier, normalized, match.trackingUrl).find(({ field }) => field === 'dpdPostcode');
  if (!requirement || !requirementSatisfied(requirement, match.postcode)) return null;
  const from = countryOfPostcode(carrier, normalized, match.postcode, initialPostcodeCountry(carrier, normalized, [country]));
  return { postcode: match.postcode.trim().toUpperCase(), country: sentPostcodeCountry(carrier, from) ?? '' };
}

/**
 * Asks the owner of a parcel filed under no carrier for the delivery postcode `carrier` needs (`routing.input_needed`),
 * as a check does once that carrier asks for it. A failure leaves the parcel to its checks, and is reported.
 */
async function askPostcode(service: SupabaseServiceClient, parcel: JsonObject, carrier: string): Promise<void> {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const routing = { ...routingState(parcel), input_needed: { carrier, field: 'dpdPostcode' } };
  try {
    await service.updatePackage(String(parcel.id), { carrier_data: { ...data, routing } });
  } catch (error) {
    if (!(error instanceof SupabaseError)) throw error;
    captureOperationalError(error, { component: 'packages', operation: 'ask_postcode' });
  }
}

/** The shortest number of a parcel's that a longer value of a text's is taken to hold (followedNumbers, pairedNumbers). */
const SHORTEST_HELD_NUMBER = 10;

/** One value holds the other, the shorter of them a number of its own: a my.dpd.de link's value and DPD's number. */
const holds = (longer: string, shorter: string) =>
  shorter.length >= SHORTEST_HELD_NUMBER && shorter.length < longer.length && longer.includes(shorter);

/**
 * Which of a text's numbers the account already follows, with its parcel's id: those it follows under them
 * (`accountTrackingNumbers`), and, with the same carrier, a longer value that holds the number of a parcel it follows
 * or a number that a parcel's longer value holds, as a my.dpd.de link's value holds DPD's 14-digit number between
 * letters and a date: a parcel added under that whole value is the one its number names. An open parcel is preferred,
 * then the newest. With a carrier's email's pairs (numberPairs), a number is also the parcel its pair's other value
 * names (pairedNumbers).
 */
export async function followedNumbers(
  service: SupabaseServiceClient,
  userId: string,
  numbers: readonly NumberInText[],
  pairs: readonly NumberPair[] = [],
): Promise<Map<string, string>> {
  const known = await service.accountTrackingNumbers(userId, numbers.map(({ normalized }) => normalized));
  const rest = numbers.filter(({ normalized, match }) =>
    !known.has(normalized) && match.carrier !== 'unknown' && normalized.length >= SHORTEST_HELD_NUMBER);
  if (rest.length) {
    const parcels = await service.accountParcelNumbers(userId);
    for (const { normalized, match } of rest) {
      const held = parcels.find(({ carrier, trackingNumber }) => carrier === match.carrier
        && (holds(normalized, trackingNumber) || holds(trackingNumber, normalized)));
      if (held) known.set(normalized, held.id);
    }
  }
  if (pairs.length) {
    for (const { number, packageId } of await pairedNumbers(service, userId, numbers, pairs, known)) known.set(number, packageId);
  }
  return known;
}

/**
 * Adds the numbers to an account, each as the Add sheet would, with the same daily allowance, parcel limit and
 * first check. A number the account already follows (followedNumbers) is left as it is and costs nothing, but for its
 * carrier's private link the text gives, which the parcel keeps (`keepCarrierLink`). Once the
 * allowance or the parcel limit stops one, the numbers after it are not tried. No request of the reader's comes with a
 * text, so the numbers are added as from the country the account's latest parcel was looked up from
 * (`accountLookupCountry`).
 */
export async function addNumbersToAccount(
  service: SupabaseServiceClient,
  userId: string,
  numbers: readonly NumberInText[],
  label: string,
  {
    addNew = true, retryEligibility = false, twins = false, pairs = [], postcode, emailPostcode, addedBy, order, verify, skipDeleted = false,
    shop,
  }: AddingOptions = {},
): Promise<ParcelAddition[]> {
  const filling = order && numbers.length === 1 ? order : undefined;
  const known = await followedNumbers(service, userId, numbers);
  const demos = numbers.some(({ normalized }) => reviewDemoCarrier(userId, normalized));
  const pair = twins && !demos ? twinNumbers(numbers) : null;
  // A carrier's email's number whose pair's other value the account follows: that parcel, which keeps the pair.
  const paired = twins && !demos && pairs.length ? await pairedNumbers(service, userId, numbers, pairs, known) : [];
  for (const { number, packageId } of paired) known.set(number, packageId);
  // A parcel an email added in doubt: a text that gives its number for certain keeps it.
  if (!verify) await Promise.all([...new Set(known.values())].map((packageId) => keptByOwner(service, userId, packageId)));
  // The parcel that follows the pair's package: the account's under either number, else the one the marketplace's
  // number adds, tried first.
  let twin = pair ? known.get(pair.earlier.normalized) ?? known.get(pair.later.normalized) ?? null : null;
  const unfollowed = numbers.flatMap(({ normalized }) => (known.has(normalized) ? [] : [normalized]));
  const deleted = skipDeleted && addNew && !twin && unfollowed.length
    ? await service.accountDeletedNumbers(userId, [...new Set([...unfollowed, ...pairs.flat()])])
    : new Set<string>();
  // A pair is one package: one of its numbers deleted is the other's too.
  for (const both of [...pair ? [[pair.earlier.normalized, pair.later.normalized]] : [], ...pairs]) {
    if (both.some((number) => deleted.has(number))) for (const number of both) deleted.add(number);
  }
  const contradicted = verify && addNew && unfollowed.length
    ? await service.accountContradictedNumbers(userId, unfollowed)
    : new Set<string>();
  const additions: ParcelAddition[] = [];
  /** The answer for a number the account follows as this parcel, which takes the place of the order it was given to. */
  const followed = async (trackingNumber: string, carrier: string, packageId: string | null): Promise<ParcelAddition> => {
    const joined = filling && packageId && await service.joinAccountOrder(userId, filling.id, packageId, filling.keepTitle ? '' : label);
    return { trackingNumber, carrier, outcome: 'known', packageId, ...joined ? { order: filling.id } : {} };
  };
  let stopped: ParcelAddition | null = null;
  // Read once, for the first number to add.
  let country: Promise<string | null> | undefined;
  for (const number of pair ? [pair.earlier, pair.later] : numbers) {
    const { normalized, match } = number;
    // A review demo number is filed under its scenario's carrier, costs no allowance and is never checked (reviewDemo.ts).
    const demo = reviewDemoCarrier(userId, normalized);
    // An Amazon-shaped number is Amazon Shipping's when Amazon Shipping's tracker follows it, as the Add sheet's
    // detection decides; otherwise only the buyer's Amazon account tracks it, and it is refused.
    const amazon = !demo && isAmazonTrackingNumber(normalized);
    const carrier = demo ?? (amazon ? 'amazon-shipping' : match.carrier);
    if (known.has(normalized)) {
      additions.push(await followed(normalized, carrier, known.get(normalized) ?? null));
      continue;
    }
    if (twin) {
      additions.push({ trackingNumber: normalized, carrier, outcome: 'known', packageId: twin });
      continue;
    }
    if (!addNew) continue;
    if (deleted.has(normalized)) {
      additions.push({ trackingNumber: normalized, carrier, outcome: 'deleted' });
      continue;
    }
    if (contradicted.has(normalized)) {
      additions.push({ trackingNumber: normalized, carrier, outcome: 'refused', reason: 'Its carrier shows another shipment under this code' });
      continue;
    }
    if (stopped) {
      additions.push({ ...stopped, trackingNumber: normalized, carrier } as ParcelAddition);
      continue;
    }
    let values;
    country ??= accountLookupCountry(service, userId);
    const withPostcode = !demo && postcode !== undefined
      && carrierRequirements(carrier as CarrierId, normalized).some(({ field }) => field === 'dpdPostcode');
    // An email's number whose carrier needs its postcode: the email's, else none, and the owner is asked for it.
    const askable = !demo && emailPostcode !== undefined && needsPostcodeOnly(carrier, normalized);
    const given = (demo ? null : linkPostcode(number, await country)) ?? (withPostcode ? postcode : askable ? emailPostcode : null);
    let asks: string | undefined;
    try {
      values = newPackageValues({
        trackingNumber: match.trackingNumber, label, carrier, trackingUrl: demo ? '' : match.trackingUrl ?? '',
        ...given ? { dpdPostcode: given.postcode, dpdPostcodeCountry: given.country } : {},
      }, await country);
    } catch (error) {
      if (!(error instanceof HttpError)) throw error;
      try {
        if (!askable) throw error;
        values = newPackageValues({ trackingNumber: match.trackingNumber, label, carrier: 'unknown' }, await country);
        asks = carrier;
      } catch (refusal) {
        if (!(refusal instanceof HttpError)) throw refusal;
        additions.push({ trackingNumber: normalized, carrier, outcome: 'refused', reason: refusal.message });
        continue;
      }
    }
    const trackingNumber = values.trackingNumber;
    // Amazon Shipping's check comes before the allowance, so a number it refuses, or an email sent again while it
    // can't answer, costs none.
    try {
      if (!demo) {
        const verify = () => verifyAmazonShippingAddition(values.carrier, trackingNumber);
        await verify().catch((error: unknown) => {
          if (retryEligibility && error instanceof HttpError && error.status === 503) return verify();
          throw error;
        });
      }
    } catch (error) {
      if (!(error instanceof HttpError)) throw error;
      additions.push(error.status === 400
        ? { trackingNumber, carrier: amazon ? 'amazon-logistics' : values.carrier, outcome: 'refused', reason: error.message }
        : { trackingNumber, carrier: values.carrier, outcome: 'unavailable' });
      continue;
    }
    try {
      if (!demo) await claimAccountTracking(service, userId, 'lookup');
    } catch (error) {
      if (!(error instanceof HttpError) || error.status !== 429) throw error;
      stopped = { trackingNumber, carrier: values.carrier, outcome: 'limited', retryAfter: retryAfter(error) };
      additions.push(stopped);
      continue;
    }
    let packageId: string;
    let filled: string | undefined;
    try {
      const create = () => service.createAccountPackage(userId, trackingNumber, values.label, values.carrier, values.trackingUrl, values.dpdPostcode);
      if (filling) {
        try {
          packageId = await service.addAccountOrderNumber(userId, filling.id, trackingNumber, filling.keepTitle ? '' : values.label,
            values.carrier, values.trackingUrl, values.dpdPostcode);
          filled = filling.id;
        } catch (error) {
          if (!(error instanceof SupabaseError && error.code === 'P0002')) throw error;
          if (filling.only) {
            additions.push({ trackingNumber, carrier: values.carrier, outcome: 'deleted' });
            continue;
          }
          packageId = await create();
        }
      } else {
        packageId = await create();
      }
    } catch (error) {
      if (error instanceof SupabaseError && error.code === 'P0001') {
        stopped = { trackingNumber, carrier: values.carrier, outcome: 'full' };
        additions.push(stopped);
        continue;
      }
      if (error instanceof SupabaseError && error.status === 409) {
        // Added elsewhere since the numbers were read.
        const parcels = await service.accountTrackingNumbers(userId, [normalized]);
        additions.push(await followed(trackingNumber, values.carrier, parcels.get(normalized) ?? null));
        continue;
      }
      throw error;
    }
    known.set(normalized, packageId);
    if (number === pair?.earlier) twin = packageId;
    if (addedBy) await noteAddedBy(service, userId, packageId, addedBy);
    if (verify && !demo && !filled) await markToVerify(service, userId, packageId, verify);
    if (demo) {
      additions.push({ trackingNumber, carrier: values.carrier, outcome: 'added', packageId, jobId: null, ...filled ? { order: filled } : {} });
      continue;
    }
    // Marked new as the Add sheet marks it, so its first check asks a second batch of carriers when the first knows
    // none of them. A reload that fails leaves it unmarked, not unchecked.
    const parcel = await service.getPackage(packageId).catch((error: unknown) => {
      if (!(error instanceof SupabaseError)) throw error;
      captureOperationalError(error, { component: 'packages', operation: 'remember_lookup_country' });
      return null;
    });
    if (parcel) await rememberLookupCountry(service, parcel, await country, values.dpdPostcodeCountry);
    if (parcel && asks) await askPostcode(service, parcel, asks);
    await settleTypedSupportCases(service, trackingNumber);
    const jobId = await queueFirstCheck(service, userId, packageId);
    additions.push({ trackingNumber, carrier: values.carrier, outcome: 'added', packageId, jobId,
      ...values.dpdPostcode ? { postcode: true as const } : {}, ...asks ? { asks } : {}, ...filled ? { order: filled } : {} });
  }
  if (pair && twin) await keepTwins(service, userId, twin, pair.earlier.normalized, pair.later.normalized);
  for (const { normalized, match } of numbers) {
    const followed = match.trackingUrl && additions.find(({ trackingNumber, outcome }) => trackingNumber === normalized && outcome === 'known');
    if (followed && 'packageId' in followed && followed.packageId) await keepCarrierLink(service, userId, followed.packageId, match.carrier, match.trackingUrl!);
  }
  for (const { number, packageId, held } of paired) await keepTwins(service, userId, packageId, held, number);
  if (shop) await markShop(service, userId, additions, shop);
  return additions;
}

/** Marks the parcels a text added or named with the shop they were bought from (`AddingOptions.shop`). */
async function markShop(service: SupabaseServiceClient, userId: string, additions: readonly ParcelAddition[], shop: string): Promise<void> {
  const ids = [...new Set(additions.flatMap((addition) => ((addition.outcome === 'added' || addition.outcome === 'known') && addition.packageId
    ? [addition.packageId] : [])))];
  try {
    await service.markParcelShop(userId, ids, shop);
  } catch (error) {
    captureOperationalError(error, { component: 'packages', operation: 'mark_shop' });
  }
}

/** What became of an email's mailing-tool redirects: followed, in an order confirmation or another email. */
export type RedirectOutcome = 'followed' | 'followed_order_confirmation';

/**
 * The numbers `addParcelsFromText` adds from a text, in its order, and the shop links that named none yet. Following a
 * redirect counts as the reader's click: one is followed only for a parcel the text leaves unnamed, or its carrier
 * unsure, only among `redirectLinks`. `redirects` says how many were followed. `addedBy` counts the text's shop links
 * by what brought it; a dry run, without it, counts none.
 */
export async function parcelNumbersInText(
  userId: string,
  text: string,
  carriers: readonly CarrierId[] = [],
  { trust, redirectLinks = [], orderConfirmation, addedBy, parcelCarriers, onParcelCarrier }: Pick<
    AddingOptions, 'trust' | 'redirectLinks' | 'orderConfirmation' | 'addedBy' | 'parcelCarriers' | 'onParcelCarrier'
  > = {},
): Promise<{
  numbers: NumberInText[];
  unresolved: ShopLinkReading['unresolved'];
  resolved?: ShopLinkReading['resolved'];
  pairs: NumberPair[];
  nextLinks?: string[];
  redirects?: { outcome: RedirectOutcome; links: number };
}> {
  const demos = reviewDemoNumbersInText(userId, text.slice(0, MOST_TEXT_LENGTH));
  const named = new Set(demos.map(({ normalized }) => normalized));
  const read = trackingNumbersInText(text, carriers, trust).filter(({ normalized }) => !named.has(normalized));
  const redirects = read.some(({ match }) => match.confidence === 'high') ? [] : redirectLinks;
  const links = await shopLinkNumbers(text.slice(0, MOST_TEXT_LENGTH), trust ? undefined : resolveForEmail, redirects, addedBy?.by);
  const followed = { outcome: orderConfirmation ? 'followed_order_confirmation' as const : 'followed' as const, links: links.clicks ?? 0 };
  const linked = links.numbers.filter(({ normalized }) => !named.has(normalized));
  let hinted = false;
  const resolved = withShopLinkNumbers(read, linked, links.orderIds).map((number) => {
    const carrier = parcelCarriers?.get(number.normalized);
    if (!carrier || number.match.carrier !== 'unknown') return number;
    hinted = true;
    return fromCarrier(number, [carrier]);
  });
  if (hinted) onParcelCarrier?.();
  const numbers = [...demos, ...resolved].slice(0, MOST_NUMBERS_PER_TEXT);
  // A carrier's own email's values joined by " / ", or one in brackets after the other, name one parcel.
  const pairs = carriers.length ? numberPairs(text, numbers) : [];
  return {
    numbers, unresolved: links.unresolved, pairs,
    ...links.resolved ? { resolved: links.resolved } : {},
    ...links.nextLinks ? { nextLinks: links.nextLinks } : {},
    ...followed.links ? { redirects: followed } : {},
  };
}

/**
 * Reads a text's tracking numbers and adds them to the account (addNumbersToAccount), named `label`. `carriers`
 * are those the text's writer is, for a carrier's own email (trackingNumbersInText). In a review demo account the
 * text's demo numbers come first (reviewDemo.ts). A shop's tracking-page link adds the parcels its platform names
 * (shopLinkNumbers), after the text's own numbers, and is kept with them (followShopLinks); one that names none yet, as
 * before the shop ships, is kept with an order that waits for its parcels when the text adds no parcel of its own
 * (keepShopWaits).
 */
export async function addParcelsFromText(
  service: SupabaseServiceClient,
  userId: string,
  text: string,
  label: string,
  carriers: readonly CarrierId[] = [],
  options: AddingOptions = {},
): Promise<ParcelAddition[]> {
  const { numbers, unresolved, resolved, pairs, nextLinks, redirects } = await parcelNumbersInText(userId, text, carriers, options);
  if (redirects) options.onRedirects?.(redirects.outcome, redirects.links);
  if (nextLinks) options.onNextLinks?.(nextLinks);
  // A link that names no parcel yet waits, unless the text names the parcel itself.
  const waiting = options.addNew !== false && !numbers.length ? waitableLinks(unresolved) : [];
  if (waiting.length) {
    try {
      const said = { ...options.orderNote ? { note: options.orderNote } : {}, ...options.shop ? { shop: options.shop } : {} };
      options.onWaiting?.((await keepShopWaits(service, userId, waiting, label, { ...options.addedBy ? { addedBy: options.addedBy } : {}, said })).waits);
    } catch (error) {
      captureOperationalError(error, { component: 'shop_links', operation: 'keep_wait' });
    }
  }
  if (!numbers.length) return [];
  const additions = await addNumbersToAccount(service, userId, numbers, label, { ...options, pairs });
  if (resolved && options.addNew !== false) {
    await followShopLinksSafely(service, userId, resolved, additions, label, options.addedBy ? { addedBy: options.addedBy } : {});
  }
  return additions;
}
