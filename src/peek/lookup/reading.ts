import {
  CARRIER_DEFINITIONS, followsTaxLabel, keywordNumberMatchInText, namedOnlyCarriers, recognizedNumberInText, TRACKING_CANDIDATE_PATTERNS,
  validTrackingNumber,
} from 'universal-parcel-scraper';
import {
  type CarrierDetection,
  carrierInfo,
  detectCarrierMatch,
  isValidS10TrackingNumber,
  normalizeTrackingNumber,
  parseTrackingInput,
  type TrackingInputMatch,
} from '../../lib/carriers';
import { checksumRule, doubledDigitReadings } from '../../lib/doubledDigit';
import type { Translate } from '../../lib/messages';
import type { CarrierId } from '../../types';
import rules from '../../../shared/reading.json';

/** One tracking number a text names, with what its shape says about the carrier. */
export interface NumberInText {
  /** The number without spaces, dots or dashes: what makes two spellings the same number. */
  normalized: string;
  match: TrackingInputMatch;
  /** Set on a number printed in two halves and on each half, where the text can mean one parcel or two (`wholeOfHalves`). */
  either?: {
    /** The numbers it can't be added with: the halves of the whole one, or the whole of a half. */
    not: string[];
    /** Whether check digits make it the likelier reading. */
    likely: boolean;
  };
}

/** What the field's text holds. */
export interface Reading {
  /** The one number the Add sheet's parser reads out of the text; its `trackingNumber` is empty when there is none. */
  match: TrackingInputMatch;
  /** Every number the text names with certainty, in the order written. Two or more make the visitor choose. */
  numbers: NumberInText[];
  /** The shop whose order number the text is, which no carrier can track. */
  order: OrderShop | null;
}

/** A shop whose order numbers the door tells from tracking numbers. */
export type OrderShop = 'amazon' | 'mercadolibre' | 'shein' | 'shopee' | 'temu';

const LINK = /https?:\/\/[^\s<>"']+/gi;
/**
 * A percent escape, as a link encoded inside another link prints its "=" ("%3D") or "/" ("%2F"). The two characters
 * after the "%" are no part of the number that follows: "%3D" before nine digits reads as WeDo's digit, letter and
 * nine digits.
 */
const PERCENT_ESCAPE = /%[0-9A-F]{2}/gi;
/**
 * An underscore at a word's edge, as a mail app's plain text marks a link's words ("_1234567890[https://…]") or
 * italics ("_Sendungsnummer:_"): no part of the number it touches, which only reads as a word of its own once the mark
 * is gone. One inside a word ("VIR_TR", "utm_source") stays.
 */
const EDGE_UNDERSCORE = /(?<![\p{L}\p{N}_])_+(?=[\p{L}\p{N}])|(?<=[\p{L}\p{N}])_+(?![\p{L}\p{N}_])/gu;
/**
 * A shop's order label, in the door's languages and a few more: "Order #", "Bestelling", "Bestellnummer:", "N° de
 * commande :", "número de pedido", "nr zamówienia". A number right after one is the order's, whatever carrier its
 * shape fits, as DTDC's "N" and eight digits. "Encomenda" is left out: it names a parcel in Brazil.
 */
const ORDER_WORDS = String.raw`orders?|ordre|bestellung|bestelling|bestell|bestel|best[äa]llning|bestilling|auftrag|commande|ordine|pedido|orden|zam[óo]wieni[ae]|objedn[áa]vk[ay]|tilaus|rendel[ée]s|comand[aă]|заказа?`;
const ORDER_NUMBER_WORDS = String.raw`numbers?|no|nr|nummer|numero|num[ée]ro|n[úu]mero|numer|n[°º]|n\.?º|id|ref|reference|č|номер|szám`;
const ORDER_LABEL = new RegExp(String.raw`(?<![\p{L}0-9])(?:(?:${ORDER_NUMBER_WORDS})[\s.]*(?:(?:de|du|del|do|da|di|of)\s+|d['’]\s*)?)?`
  + String.raw`(?:${ORDER_WORDS})(?:s?(?:nummer|nr|numero|szám))?(?:[\s.\-/]*(?:${ORDER_NUMBER_WORDS})(?![\p{L}]))*[\s.]*[:#]?\s*$`, 'iu');
/** A tracking number's label, in the door's languages: words for tracking with one for its number. */
const TRACKING_NUMBER_WORDS = [
  String.raw`track(?:ing)?[\s-]*(?:numbers?|no\.?|nr\.?|codes?|id)`,
  String.raw`(?:sendungs(?:verfolgungs)?|tracking|zendings?|track\s*(?:&|and|en)\s*trace)[\s-]*(?:nummer|nr\.?|code)`,
  String.raw`(?:num[ée]ro|n[°º]|code)\s+de\s+suivi`,
  String.raw`(?:n[úu]mero|c[óo]digo|n[°º])\s+de\s+(?:seguimiento|rastreo|gu[íi]a|env[íi]o|rastreio|rastreamento|seguimento)`,
  String.raw`(?:numero|codice)\s+(?:di\s+)?(?:tracciamento|tracking|spedizione)`,
  String.raw`numer\s+(?:śledzenia|przesyłki)`,
  String.raw`трек(?:инг)?[\s-]?(?:номер|код)`, String.raw`номер\s+(?:для\s+)?отслеживания`,
].join('|');
/**
 * A tracking number's label that names the order it is for: "Tracking number for your order:", "Numéro de suivi de votre
 * commande :", "Die Sendungsnummer Ihrer Bestellung lautet". The number after it is the parcel's. The order's own number
 * may follow its word instead ("Tracking number for order 12345: …"), or a second label ("Tracking code and order:"),
 * and both stay as written.
 */
const TRACKING_LABEL_OF_ORDER = new RegExp(String.raw`(?<![\p{L}\d])(${TRACKING_NUMBER_WORDS})`
  + String.raw`(?:\s+(?!(?:and|or|und|oder|et|ou|y|o|e|i|en|lub|и|или|${ORDER_NUMBER_WORDS})(?!\p{L}))\p{L}{1,10}){0,3}\s+(?:\p{L}{1,4}['’])?`
  + String.raw`(?:${ORDER_WORDS})(?=\s*[:：]|\s+(?:is|est|es|ist|lautet|è|é|jest)\s)`, 'giu');
/** A line whose tracking number's label no longer names its order (TRACKING_LABEL_OF_ORDER). */
const withoutLabelsOrder = (line: string) => line.replace(TRACKING_LABEL_OF_ORDER, '$1');
/**
 * A line's words: without its links, without the underscores that mark its words' edges, and without the order a
 * tracking number's label names.
 */
const lineWords = (line: string) => withoutLabelsOrder(line.replace(LINK, ' ')
  .replace(EDGE_UNDERSCORE, (marks) => ' '.repeat(marks.length)));
/** Whether the number starting at `index` of a line follows an order's label on it (ORDER_LABEL). */
function followsOrderLabel(line: string, index: number): boolean {
  return ORDER_LABEL.test(line.slice(Math.max(0, index - 48), index));
}
/**
 * A phone's label: "Tel.:", "Telefon", "Fon", "Fax", "Mobil", or an address footer's one letter, "T:", "F." or "M:",
 * with a country's code after it if any ("+49 (0)"). A number right after one is the phone's, whatever courier's
 * shape its digits fit, as NACEX's four digits, a slash and eight, which is how Germany writes an area code and a
 * number.
 */
const PHONE_LABEL = new RegExp(String.raw`(?<![\p{L}\d])(?:(?:t[eé]l(?:[eé]fono|[eé]phone|efon[eo]?|efoon)?|phone|fon|fax|hotline|mobile?|handy|whatsapp)\s*[.:]{0,2}|[tfm]\s*[.:]{1,2})`
  + String.raw`\s*(?:\+[\d\s()]*)?$`, 'iu');
/** Whether the number starting at `index` of a line follows a phone's label on it (PHONE_LABEL). */
function followsPhoneLabel(line: string, index: number): boolean {
  return PHONE_LABEL.test(line.slice(Math.max(0, index - 32), index));
}
/** Whether a number's check digit adds up for the one carrier its shape names: hardly any shop's own number passes. */
function checkDigitProves(number: string, detection: CarrierDetection): boolean {
  return detection.confidence === 'high' && checksumRule(detection, detection.carrier as CarrierId, normalizeTrackingNumber(number)) !== null;
}
/** Whether the number starting at `index` of a line is another number's, by the label before it: a tax number's, an order's or a phone's. */
const followsOtherLabel = (line: string, index: number) => followsTaxLabel(line, index) || followsOrderLabel(line, index)
  || followsPhoneLabel(line, index);
/** Each country's IBAN length (ISO 13616), for the countries whose shops and carriers print one. */
const IBAN_LENGTHS: Readonly<Record<string, number>> = {
  AD: 24, AT: 20, BE: 16, BG: 22, CH: 21, CY: 28, CZ: 24, DE: 22, DK: 18, EE: 20, ES: 24, FI: 18, FO: 18, FR: 27,
  GB: 22, GI: 23, GL: 18, GR: 27, HR: 21, HU: 28, IE: 22, IS: 26, IT: 27, LI: 21, LT: 20, LU: 20, LV: 21, MC: 27,
  MT: 31, NL: 18, NO: 15, PL: 28, PT: 25, RO: 24, SE: 24, SI: 19, SK: 24, SM: 27,
};
const IBAN_START = /\b[A-Z]{2}\d{2}/g;
/** An IBAN's check digits hold when, its first four characters moved to its end and its letters read as 10 to 35, 97 leaves 1. */
function ibanChecks(iban: string): boolean {
  let rest = 0;
  for (const char of iban.slice(4) + iban.slice(0, 4)) {
    const value = parseInt(char, 36);
    rest = (value > 9 ? rest * 100 + value : rest * 10 + value) % 97;
  }
  return rest === 1;
}
/**
 * A line without its bank account numbers, each set apart by spaces. An IBAN printed in groups of four
 * ("BE68 5390 0754 7034") starts with a country, two digits and ten more, which is the shape of Amazon's numbers,
 * and a shop's footer prints one after its bank's name, which is no label the readers know. Only an IBAN as long as
 * its country's, whose check digits hold, is set apart.
 */
function withoutBankAccounts(line: string): string {
  let out = line;
  for (const start of line.matchAll(IBAN_START)) {
    const length = IBAN_LENGTHS[start[0].slice(0, 2)];
    if (!length) continue;
    let index = start.index, taken = '';
    while (index < line.length && taken.length < length) {
      const char = line[index]!;
      if (/[A-Z0-9]/.test(char)) taken += char;
      // One space between groups of four.
      else if (char !== ' ' || taken.length % 4 !== 0 || !/[A-Z0-9]/.test(line[index + 1] ?? '')) break;
      index += 1;
    }
    if (taken.length === length && !/[A-Za-z0-9]/.test(line[index] ?? '') && ibanChecks(taken)) {
      out = out.slice(0, start.index) + ' '.repeat(index - start.index) + out.slice(index);
    }
  }
  return out;
}
/** The two-letter codes a US address writes before its ZIP code: the states, DC, the territories and military mail. */
const US_STATES = 'AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK'
  + '|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC|PR|VI|GU|AS|MP|AA|AE|AP';
/**
 * A US address's state and ZIP+4 ("Springfield, IL 62704-1234 US"): with the country after it, its letters and nine
 * digits read as a UPU number ("IL627041234US") whenever the ninth digit happens to be the check digit.
 */
const US_STATE_ZIP = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${US_STATES})[ \t]+\d{5}-\d{4}(?![\p{L}\p{N}-])`, 'gu');
/** A line without its bank accounts (withoutBankAccounts) and US states with their ZIP+4, no part of a parcel's number. */
const withoutAccounts = (line: string) => withoutBankAccounts(line).replace(US_STATE_ZIP, (zip) => ' '.repeat(zip.length));
/**
 * Whether a number read out of a link's own text stands in it once its percent escapes are set apart: whole, with no
 * letter or digit either side, and written in one case. A run cut out of a mailing tool's encoded value, after a
 * tracking word the encoding happened to spell, mixes cases and runs on from its letters.
 */
const standsInLink = (link: string, number: string) => {
  const plain = link.replace(PERCENT_ESCAPE, ' ');
  const upper = plain.toUpperCase(), wanted = number.toUpperCase();
  for (let at = upper.indexOf(wanted); at >= 0; at = upper.indexOf(wanted, at + 1)) {
    const written = plain.slice(at, at + wanted.length);
    const whole = !/[\p{L}\p{N}]/u.test(plain[at - 1] ?? '') && !/[\p{L}\p{N}]/u.test(plain[at + wanted.length] ?? '');
    if (whole && !(/\p{Ll}/u.test(written) && /\p{Lu}/u.test(written))) return true;
  }
  return false;
};
/**
 * A host name, which a link's words may put after a tracking word ("clicktracking-ab1.email-example.com", a mailing
 * tool's click domain): names joined by dots, the last of letters alone. A carrier's number written with dots ends in
 * digits or in a country after them.
 */
const HOST_NAME = /^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i;
/** Each shop's order number, tried in turn and read without regard to case. The iPhone reads the same file. */
const ORDER_NUMBERS = rules.shops.map(({ shop, pattern }) => ({ shop: shop as OrderShop, pattern: new RegExp(pattern, 'i') }));

/** The shop whose order number a text holds. */
const orderShop = (text: string) => ORDER_NUMBERS.find(({ pattern }) => pattern.test(text))?.shop ?? null;

/**
 * Order numbers as a lookup stores them, without hyphens: the door can't tell these from a carrier's numbers before
 * the carriers are asked, but a parcel no carrier answered for is most likely one.
 */
const STORED_ORDER_NUMBERS = rules.storedOrders.map(({ shop, pattern }) => ({ shop: shop as StoredOrderShop, pattern: new RegExp(pattern) }));

/**
 * Shein's package number as a lookup stores it, which a parcel page tells from tracking numbers once no carrier
 * answered for one: Paack answers some in Spain.
 */
const SHEIN_PACKAGE = new RegExp(rules.sheinPackage.pattern);

/**
 * A shop's order reference as a lookup stores it, which a parcel page tells from tracking numbers once no carrier
 * answered for one: 20 digits that start 92, unless the last is the GS1 check digit of the others, as USPS's are. The
 * iPhone and Android read the same rule.
 */
const ORDER_REFERENCE = new RegExp(rules.orderReference.pattern);

/** Whether a number's last digit is the GS1 check digit of the others: mod 10, weights 3 and 1 from the right. */
function gs1CheckDigitHolds(digits: string): boolean {
  const body = digits.slice(0, -1);
  let sum = 0;
  for (let index = 0; index < body.length; index += 1) sum += Number(body[body.length - 1 - index]) * (index % 2 === 0 ? 3 : 1);
  return (10 - (sum % 10)) % 10 === Number(digits.at(-1));
}

/** Whether 10 digits are a DHL Express waybill's: the last is what the nine before it leave when divided by 7. */
const dhlExpressCheckDigitHolds = (digits: string) => Number(digits.slice(0, -1)) % 7 === Number(digits.at(-1));

/** The check digits that leave an unanswered order number's shape alone, by the name `unlessCheckDigit` gives. */
const CHECK_DIGITS: Record<string, (digits: string) => boolean> = { gs1: gs1CheckDigitHolds, 'dhl-express': dhlExpressCheckDigitHolds };

const isOrderReference = (normalized: string) => ORDER_REFERENCE.test(normalized)
  && !(rules.orderReference.unlessCheckDigit === 'gs1' && gs1CheckDigitHolds(normalized));

/**
 * Order numbers only a parcel's own note tells from tracking numbers, once no carrier answered for one. A text's reader
 * doesn't leave them out (`nonTrackingShape`): one an email or an assistant gives as a tracking number is looked up.
 */
const UNANSWERED_ORDERS = rules.unansweredOrders.map(({ shop, pattern, unlessCheckDigit }) => ({
  shop: shop as StoredOrderShop | null, pattern: new RegExp(pattern), unlessCheckDigit,
}));

/** A shop whose order numbers a parcel page tells from tracking numbers once no carrier answered for one. */
export type StoredOrderShop = OrderShop | 'aliexpress' | 'mercadolibre' | 'tiktok' | 'douglas' | 'pinduoduo' | 'ikea'
  | 'zara' | 'mediamarkt' | 'elcorteingles' | 'cdiscount' | 'leroymerlin' | 'lidl' | 'apple';

/** Shops by the name a page writes. */
export const SHOP_NAMES: Record<StoredOrderShop, string> = {
  amazon: 'Amazon', aliexpress: 'AliExpress', mercadolibre: 'Mercado Libre', shein: 'Shein', shopee: 'Shopee', temu: 'Temu',
  tiktok: 'TikTok Shop', douglas: 'Douglas', pinduoduo: 'Pinduoduo', ikea: 'IKEA', zara: 'Zara', mediamarkt: 'MediaMarkt',
  elcorteingles: 'El Corte Inglés', cdiscount: 'Cdiscount', leroymerlin: 'Leroy Merlin', lidl: 'Lidl', apple: 'Apple',
};

/** The names a shop goes by in one language: Mercado Libre is Mercado Livre in Brazil, MediaMarkt MediaWorld in Italy. */
const LOCAL_SHOP_NAMES: Partial<Record<string, Partial<Record<StoredOrderShop, string>>>> = {
  'pt-br': { mercadolibre: 'Mercado Livre' }, it: { mediamarkt: 'MediaWorld' },
};

/** A shop by the name a page in this language writes. */
export const shopName = (shop: StoredOrderShop, locale?: string) => (locale && LOCAL_SHOP_NAMES[locale]?.[shop]) || SHOP_NAMES[shop];

/** What a looked-up number no carrier answered for looks like instead of a tracking number. */
export type NonTrackingShape = { kind: 'order'; shop: StoredOrderShop } | { kind: 'sheinPackage' } | { kind: 'orderReference' }
  | { kind: 'container' } | MistypedNumber | { kind: 'short' };

/** A number that starts like one carrier's numbers and is one character short of their length or one over it, or one digit off a post's. */
export interface MistypedNumber {
  kind: 'mistyped';
  carrier: CarrierId;
  change: 'missing' | 'extra';
  /** The number is a digit off the international postal shape the post's numbers have (`postalDigitOff`). */
  postal?: true;
  /** With a character too many: the carrier's number a digit typed twice would have been (`undoubled`). */
  suggestion?: string;
}

/** Tracking numbers have 8 characters or more, but for a few carriers' own. */
const SHORTEST_TRACKING_NUMBER = 8;

/** ISO 6346's letter values: 10 for A and up from there, leaving out 11, 22 and 33. */
const CONTAINER_LETTER_VALUES = Array.from({ length: 29 }, (_, index) => 10 + index).filter((value) => value % 11 !== 0);

/**
 * Whether a normalized number is a shipping container's (ISO 6346): its owner's three letters, U for a freight
 * container, six digits and a check digit that adds up. No carrier issues one for a parcel.
 */
export function isContainerNumber(normalized: string): boolean {
  if (!/^[A-Z]{3}U[0-9]{7}$/.test(normalized)) return false;
  let sum = 0;
  for (let index = 0; index < 10; index += 1) {
    const value = index < 4 ? CONTAINER_LETTER_VALUES[normalized.charCodeAt(index) - 65] : Number(normalized[index]);
    sum += value * 2 ** index;
  }
  return sum % 11 % 10 === Number(normalized[10]);
}

/** A character, digit or class of a detection rule, taken once or a set number of times. */
const RULE_PART = String.raw`(?:\\d|\[[^\]\\]+\]|[A-Z0-9])(?:\{\d+\})?`;
/**
 * A high-confidence detection rule of one length, written as such parts (`^1Z[A-Z0-9]{16}$`, `^JTAU\d{12}$`), and
 * at most leaving out some numbers of that length (`^JTDE(?!\d{2}00)\d{12}$`). A rule of several lengths, with a
 * lookahead that sets the length or with alternatives doesn't say how long its carrier's numbers are.
 */
const ONE_LENGTH_RULE = new RegExp(String.raw`^\^(?:${RULE_PART}|\(\?!(?:${RULE_PART})+\))+\$$`);

/** The characters a rule spells out at its start, not counting one a count follows. */
function spelledStart(pattern: string): string {
  const start = /^\^([A-Z0-9]*)/.exec(pattern)?.[1] ?? '';
  return pattern[start.length + 1] === '{' ? start.slice(0, -1) : start;
}

interface LengthRule {
  carrier: CarrierId;
  start: string;
  pattern: RegExp;
}

let lengthRules: readonly LengthRule[] | undefined;
/**
 * The rules a number can be one character off: of one length, spelling out at least two characters at their start,
 * one of them a letter, so that a number starting with them is most likely that carrier's. A rule that also reads the
 * number as typed is left out.
 */
function oneLengthRules(): readonly LengthRule[] {
  lengthRules ??= Object.entries(CARRIER_DEFINITIONS).flatMap(([carrier, definition]) => definition.detectionRules.flatMap((rule) => {
    const start = spelledStart(rule.pattern);
    return rule.confidence === 'high' && !rule.rawPattern && ONE_LENGTH_RULE.test(rule.pattern) && start.length >= 2 && /[A-Z]/.test(start)
      ? [{ carrier: carrier as CarrierId, start, pattern: new RegExp(rule.pattern) }] : [];
  }));
  return lengthRules;
}

const CHARACTERS = [...'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

/** Whether leaving out one character after the rule's start, or adding one, makes the number fit the rule. */
function oneCharacterOff(number: string, rule: LengthRule): MistypedNumber['change'] | null {
  if (!number.startsWith(rule.start) || rule.pattern.test(number)) return null;
  for (let index = rule.start.length; index <= number.length; index += 1) {
    const before = number.slice(0, index);
    const after = number.slice(index);
    if (after && rule.pattern.test(before + after.slice(1))) return 'extra';
    if (CHARACTERS.some((character) => rule.pattern.test(before + character + after))) return 'missing';
  }
  return null;
}

/** The international postal shape (S10) with a digit too few or too many: two letters, 8 or 10 digits, two letters. */
const POSTAL_DIGIT_OFF = /^([A-Z]{2})(\d{8}|\d{10})([A-Z]{2})$/;

/**
 * The post a number is one digit off the international postal shape of: two letters, eight digits and a check digit,
 * two letters. Each reading with a digit put back, or taken out, whose check digit adds up is that one post's.
 */
function postalDigitOff(normalized: string): MistypedNumber | null {
  const [, start, digits, end] = POSTAL_DIGIT_OFF.exec(normalized) ?? [];
  if (!start || !digits || !end) return null;
  const change = digits.length === 8 ? 'missing' : 'extra';
  const readings = Array.from({ length: digits.length + 1 }, (_, index) => change === 'missing'
    ? [...'0123456789'].map((digit) => digits.slice(0, index) + digit + digits.slice(index))
    : [digits.slice(0, index) + digits.slice(index + 1)]).flat().map((read) => start + read + end);
  const posts = new Set(readings.filter(isValidS10TrackingNumber).map((reading) => {
    const detection = detectCarrierMatch(reading);
    return detection.confidence === 'high' ? detection.carrier : 'unknown';
  }));
  const [post] = posts;
  return posts.size === 1 && post !== 'unknown' && post !== 'intl-post' ? { kind: 'mistyped', carrier: post, change, postal: true } : null;
}

const POSTAL_CHECKSUMS = new Set(['s10', 's10-serial']);

/**
 * The carrier's number with one of two identical neighbouring digits left out, when that is the one such reading whose
 * check digit adds up for it: a digit typed twice. A carrier whose numbers have no check digit gets none, and so do the
 * posts' international numbers (S10) and those that start with their serial: the ones looked up with what read as a
 * digit typed twice were right as typed.
 */
function undoubled(normalized: string, carrier: CarrierId): string | null {
  const readings = doubledDigitReadings(normalized).filter((reading) => {
    const detection = detectCarrierMatch(reading);
    const rule = detection.confidence === 'high' && detection.carrier === carrier ? checksumRule(detection, carrier, reading) : null;
    return rule?.confidence === 'high' && !POSTAL_CHECKSUMS.has(rule.checksum!);
  });
  return readings.length === 1 ? readings[0] : null;
}

/**
 * A number that starts like one carrier's numbers but is one character short of their length or one over it, or is
 * one digit off a post's international shape: it may be mistyped. Only when no high-confidence rule takes the number
 * as it is, and the rules it is one character off are one carrier's. One over, it names the number a digit typed twice
 * would have been, when its check digit says so.
 */
export function mistypedNumber(normalized: string): MistypedNumber | null {
  if (detectCarrierMatch(normalized).confidence === 'high') return null;
  const found = oneLengthRules().flatMap((rule) => {
    const change = oneCharacterOff(normalized, rule);
    return change ? [{ kind: 'mistyped' as const, carrier: rule.carrier, change }] : [];
  });
  if (!found.length) return postalDigitOff(normalized);
  const [first] = found;
  if (!found.every(({ carrier }) => carrier === first.carrier)) return null;
  const suggestion = first.change === 'extra' ? undoubled(normalized, first.carrier) : null;
  return suggestion ? { ...first, suggestion } : first;
}

/**
 * Whether a normalized number no carrier answered for looks like a shop's order number, Shein's package number, an
 * order reference no shop is named for, or a shipping container's, starts like one carrier's numbers with one character
 * too few or too many, or a post's with one digit, or is shorter than tracking numbers are: the parcel page says so
 * instead of waiting for a carrier.
 */
export function nonTrackingShape(normalized: string): NonTrackingShape | null {
  const shop = orderShop(normalized) ?? STORED_ORDER_NUMBERS.find(({ pattern }) => pattern.test(normalized))?.shop;
  if (shop) return { kind: 'order', shop };
  if (SHEIN_PACKAGE.test(normalized)) return { kind: 'sheinPackage' };
  if (isOrderReference(normalized)) return { kind: 'orderReference' };
  if (isContainerNumber(normalized)) return { kind: 'container' };
  return mistypedNumber(normalized) ?? (normalized.length < SHORTEST_TRACKING_NUMBER ? { kind: 'short' } : null);
}

/**
 * What a parcel's own note says of a number no carrier answered for: `nonTrackingShape`'s, or a shop's order number by
 * a shape that keeps no text's number from being looked up (`unansweredOrders`).
 */
export function unansweredShape(normalized: string): NonTrackingShape | null {
  const order = UNANSWERED_ORDERS.find(({ pattern, unlessCheckDigit }) => pattern.test(normalized)
    && !(unlessCheckDigit && CHECK_DIGITS[unlessCheckDigit]?.(normalized)));
  if (order) return order.shop ? { kind: 'order', shop: order.shop } : { kind: 'orderReference' };
  return nonTrackingShape(normalized);
}

/** The shops whose order numbers `unansweredShape` knows, by the id a carrier of the same name has. */
const SHOPS_WITH_ORDERS: ReadonlySet<string> = new Set([...rules.shops, ...rules.storedOrders, ...rules.unansweredOrders].flatMap(({ shop }) => shop ?? []));

/**
 * `unansweredShape` for a parcel filed under `carrier`: under none, any shape; under the shop itself, which readers can
 * choose as a carrier too (AliExpress), only that shop's order number. Any other carrier may still answer for its number.
 * While its first check runs (`checked` false), a number under no carrier is read by the shapes no carrier uses alone
 * (`nonTrackingShape`): the others fit some carriers' numbers too.
 */
export function unansweredParcelShape(normalized: string, carrier: string, checked: boolean): NonTrackingShape | null {
  if (carrier !== 'unknown' && !SHOPS_WITH_ORDERS.has(carrier)) return null;
  const shape = (checked || carrier !== 'unknown' ? unansweredShape : nonTrackingShape)(normalized);
  return carrier === 'unknown' || (shape?.kind === 'order' && shape.shop === carrier) ? shape : null;
}

/** What a parcel says about its number's shape, where it would say that no carrier knows the number yet. */
export function nonTrackingNote(shape: NonTrackingShape, t: Translate, locale?: string): string {
  if (shape.kind === 'order' && shape.shop === 'mercadolibre') return t('link.notTracking.mercadolibre');
  if (shape.kind === 'order' && shape.shop === 'tiktok') return t('link.notTracking.tiktok');
  if (shape.kind === 'sheinPackage') return t('link.notTracking.sheinPackage');
  if (shape.kind === 'orderReference') return t('link.notTracking.orderReference');
  if (shape.kind === 'order') return t('link.notTracking.order', { shop: shopName(shape.shop, locale) });
  if (shape.kind === 'mistyped' && shape.suggestion) {
    return t('link.notTracking.extraSuggested', { carrier: carrierInfo(shape.carrier, locale).name, number: shape.suggestion });
  }
  if (shape.kind === 'mistyped') {
    const key = shape.postal ? (shape.change === 'missing' ? 'link.notTracking.digitMissing' : 'link.notTracking.digitExtra')
      : shape.change === 'missing' ? 'link.notTracking.missing' : 'link.notTracking.extra';
    return t(key, { carrier: carrierInfo(shape.carrier, locale).name });
  }
  return t(shape.kind === 'container' ? 'link.notTracking.container' : 'link.notTracking.short');
}

const EVERY_ORDER_NUMBER = ORDER_NUMBERS.map(({ pattern }) => new RegExp(pattern.source, 'gi'));
/** A line without its order numbers, so that no part of one is read as a tracking number. */
const withoutOrders = (line: string) => EVERY_ORDER_NUMBER.reduce((rest, order) => rest.replace(order, ' '), line);

/** A percent escape however often its link was encoded again inside another one: "%3D", "%253D". */
const NESTED_ESCAPE = /%(?:25)*[0-9A-F]{2}/gi;
/**
 * Whether a number read out of a text or a link is only a part of a shop's order number there: a carrier's shape claims
 * the 14 digits of some of Amazon's "402-0000000-0000000" and "D01-0000000-0000000" for certain.
 */
function partOfOrder(text: string, number: string): boolean {
  const part = normalizeTrackingNumber(number), plain = text.replace(NESTED_ESCAPE, ' ');
  return EVERY_ORDER_NUMBER.some((order) => (plain.match(order) ?? []).some((written) => {
    // A pattern takes the character before the number too, a link's "=" for one.
    const whole = normalizeTrackingNumber(written.replace(/^[^A-Z0-9]/i, ''));
    return whole.length > part.length && whole.includes(part);
  }));
}
/** What the parser reads in a text or a link, a part of a shop's order number set aside for what else it names. */
function parseBesideOrders(text: string): TrackingInputMatch {
  const parsed = parseTrackingInput(text), number = parsed.trackingNumber;
  return number && text.includes(number) && partOfOrder(text, number) ? parseBesideOrders(text.split(number).join('')) : parsed;
}

/**
 * The most distinct links and candidates one text is read for, the first ones in the order written. An email names a
 * few dozen links, and 16 KB of dense prose about seven hundred words; a paste of thousands would hold the server's
 * thread for seconds.
 */
export const MOST_LINKS_READ = 100;
export const MOST_CANDIDATES_READ = 1_000;
/** The candidate shapes, copied once: reading a text through them leaves each copy as it was. */
const CANDIDATE_PATTERNS = TRACKING_CANDIDATE_PATTERNS.map((pattern) => new RegExp(pattern.source, pattern.flags));

/**
 * Every tracking number in a text that one carrier claims with certainty,
 * the rule the parser itself applies to prose. Links count through their own
 * number; each line is read on its own, so numbers on neighbouring lines
 * never run together. A link or a candidate met again reads as it did the
 * first time, so each is read once: detection reads a candidate in capitals.
 * A number written before its carrier's link takes what the link alone holds,
 * the token of a private page and the delivery postcode.
 * A candidate holds a digit: some carriers' shapes also fit a word,
 * "additional" for one, and a word in a message is not a number. A percent
 * escape is no part of a number, in a link the parser read as text or in the
 * rest of one an email's text wrapped onto the next line. A number after a
 * tax or company-number label ("VAT: BE0123456789") or inside a bank
 * account's IBAN is a business's, which Amazon's shape also fits, one
 * after an order's label is the shop's order number unless its check
 * digit proves it the carrier's ("Track your order: 1Z999AA10123456784"),
 * one after a phone's label ("T: 0421/38475926") is the phone's, and a US
 * state with its ZIP+4 ("IL 62704-1234 US") is an address.
 */
export function numbersInText(text: string): NumberInText[] {
  const found = new Map<string, NumberInText>();
  const keep = (match: TrackingInputMatch) => {
    const normalized = normalizeTrackingNumber(match.trackingNumber);
    const first = found.get(normalized)?.match;
    if (normalized && !first) found.set(normalized, { normalized, match });
    else if (first?.source === 'text' && match.source === 'link' && match.carrier === first.carrier && (match.trackingUrl || match.postcode)) {
      found.set(normalized, { normalized, match: { ...first, trackingUrl: match.trackingUrl, postcode: match.postcode } });
    }
  };
  const links = new Set<string>();
  const detections = new Map<string, CarrierDetection>();
  const detection = (candidate: string) => {
    const key = candidate.toUpperCase();
    let known = detections.get(key);
    if (!known && detections.size < MOST_CANDIDATES_READ) {
      known = detectCarrierMatch(candidate);
      detections.set(key, known);
    }
    return known;
  };
  for (const line of text.split(/\r?\n/)) {
    for (const link of line.match(LINK) ?? []) {
      if (links.has(link) || links.size >= MOST_LINKS_READ) continue;
      links.add(link);
      const match = parseBesideOrders(link);
      if (!match.trackingNumber) continue;
      if (match.source === 'link' || (standsInLink(link, match.trackingNumber) && !HOST_NAME.test(match.trackingNumber))) keep(match);
    }
    const prose = withoutAccounts(lineWords(line)).replace(SHIPPING_DATE, ' ').replace(PERCENT_ESCAPE, ' ');
    const candidates: { index: number; end: number; text: string; detection: CarrierDetection }[] = [];
    for (const pattern of CANDIDATE_PATTERNS) {
      for (const hit of prose.matchAll(pattern)) {
        const candidate = hit[0].trim();
        if (!/\d/.test(candidate)) continue;
        const ordered = followsOrderLabel(prose, hit.index);
        if (!ordered && followsOtherLabel(prose, hit.index)) continue;
        const detected = detection(candidate);
        if (detected?.confidence !== 'high' || (ordered && !checkDigitProves(candidate, detected)) || partOfOrder(prose, candidate)) continue;
        const index = hit.index, end = index + hit[0].length;
        // A shape inside another certain one is the same number read twice.
        if (!candidates.some((other) => index < other.end && end > other.index)) candidates.push({ index, end, text: candidate, detection: detected });
      }
    }
    for (const candidate of candidates.sort((left, right) => left.index - right.index)) {
      keep({ trackingNumber: candidate.text, source: 'text', ...candidate.detection });
    }
  }
  return [...found.values()];
}

/**
 * How a number read out of a text is detected: a shape that fits words and references as often as tracking numbers,
 * such as R+L's two letters and seven digits, names its carrier only for a number given on its own.
 */
const IN_TEXT = { inText: true } as const;

/** A date that opens a candidate, or is all of it: "2026-09-30 23" of "2026-09-30 23:59". */
const OPENING_DATE = /^(?:\d{1,2}([./-])\d{1,2}\1\d{4}|\d{4}([./-])\d{1,2}\2\d{1,2})(?=\s|$)/;

/** Words that introduce a tracking number in the door's languages. */
const NUMBER_WORDS = new RegExp(rules.numberWords, 'i');

/**
 * A number in prose whose shape fits a carrier without proving one: "Track it
 * with DHL: 1234567899". The parser leaves these alone, since a phone number
 * can look the same; the door takes one when the text holds no other
 * candidate, or when only one stands on a line that speaks of tracking. The
 * carriers are then asked, and the visitor sees which number was read. A
 * candidate holds a digit: some shapes also fit a word, and a word in a
 * message is not a number.
 */
function uncertainNumberInText(text: string): TrackingInputMatch | null {
  const candidates = new Map<string, { match: TrackingInputMatch; introduced: boolean }>();
  for (const line of text.split(/\r?\n/)) {
    const prose = withoutOrders(withoutAccounts(lineWords(line)).replace(SHIPPING_DATE, ' '));
    for (const pattern of TRACKING_CANDIDATE_PATTERNS) {
      for (const hit of prose.matchAll(new RegExp(pattern.source, pattern.flags))) {
        const candidate = hit[0].trim();
        if (!/\d/.test(candidate) || OPENING_DATE.test(candidate) || followsOtherLabel(prose, hit.index)) continue;
        const detection = detectCarrierMatch(candidate, IN_TEXT);
        if (detection.confidence !== 'low') continue;
        const normalized = normalizeTrackingNumber(candidate);
        const known = candidates.get(normalized);
        candidates.set(normalized, {
          match: { trackingNumber: candidate, source: 'text', ...detection },
          introduced: Boolean(known?.introduced) || NUMBER_WORDS.test(prose),
        });
      }
    }
  }
  const all = [...candidates.values()];
  const introduced = all.filter((candidate) => candidate.introduced);
  return all.length === 1 ? all[0].match : introduced.length === 1 ? introduced[0].match : null;
}

/** The most labels read on one line: a row of a shipping email names a parcel or two. */
const MOST_LABELS_PER_LINE = 4;

/** A date written year first ("2026-11-12"), which a label such as "Date d'envoi :" may stand before. */
const YEAR_FIRST_DATE = /^\d{4}([./-])\d{1,2}\1\d{1,2}$/;

// Shipping-date labels contain words that can also introduce a parcel number.
const SHIPPING_DATE = /\b(?:date\s+d['’]envoi|fecha\s+de\s+env[ií]o|shipping\s+date|ship\s+date)\s*[:：-]?\s*\d{8}\b/giu;

/** A character as a regular expression reads it literally. */
const literal = (char: string) => char.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');

/**
 * Where a number the label reader read starts and ends in the text: it joins a number printed in groups ("1234 5678
 * 9012").
 */
function numberSpan(prose: string, number: string): [number, number] {
  const printed = new RegExp([...number].map(literal).join('\\s?'));
  const found = printed.exec(prose);
  return found ? [found.index, found.index + found[0].length] : [prose.length, prose.length];
}

/** The most numbers one label gives, as a business's email lists a day's parcels: "Tracking number(s): A, B, C". */
const MOST_NUMBERS_PER_LABEL = 20;
/** What parts the numbers of a list: a comma, a semicolon, a stroke, an ampersand or a word for "and". */
const LIST_SEPARATOR = String.raw`\s*(?:[,;/&+](?:\s*(?:and|und|et|y|e|en|i|и|та)(?=\s))?|(?<=\s)(?:and|und|et|y|e|en|i|и|та)(?=\s))\s*`;

/** The shortest number read out of a list its writer parted with spaces alone: a number's own groups are shorter. */
export const SHORTEST_BETWEEN_SPACES = 10;

/**
 * Whether a space alone parts a number from the next: each is longer than the groups a number is printed in and fits a
 * carrier, and no carrier claims the first and the groups after it, in the order written, as one with certainty.
 */
function partedBySpace(groups: string[]): boolean {
  return groups.slice(0, 2).every((each) => each.length >= SHORTEST_BETWEEN_SPACES && detectCarrierMatch(each, IN_TEXT).confidence !== 'none')
    && groups.every((_, last) => !last || detectCarrierMatch(groups.slice(0, last + 1).join(' ')).confidence !== 'high');
}

/**
 * How much of a text parts a label's number from the next one it gives ("1234567899, 9987654321"), or 0 when none
 * follows. The next is printed exactly as the first is, its digits, letters and groups in the same places, so a count,
 * a price or a phone number after it is none; nor is a number that opens with a 0 where the first does not. With
 * `spaced`, a space alone parts two that can only be two (`partedBySpace`).
 */
function separatorBeforeNext(printed: string, rest: string, spaced: boolean): number {
  const alike = [...printed].map((char, index) => {
    if (/\d/.test(char)) return index ? String.raw`\d` : char === '0' ? '0' : '[1-9]';
    return /\p{L}/u.test(char) ? String.raw`\p{L}` : /\s/.test(char) ? String.raw`\s` : `[${literal(char)}]`;
  }).join('');
  const parted = (by: string) => new RegExp(String.raw`^(${by})${alike}(?![\p{L}\d]|[.\-]\d)`, 'iu').exec(rest)?.[1]!.length ?? 0;
  const separator = parted(LIST_SEPARATOR);
  if (separator || !spaced || /\s/.test(printed)) return separator;
  const space = parted(String.raw`\s+`);
  if (!space) return 0;
  // Three such groups can be one number of thirty digits or more, whatever the last ones open with.
  const [after] = new RegExp(String.raw`^(?:\s+[\p{L}\d]{1,${printed.length}}(?![\p{L}\d])){1,3}`, 'iu').exec(rest) ?? [''];
  return partedBySpace([printed, ...after.trim().split(/\s+/)]) ? space : 0;
}

/** A number a label stands right before, and the line's words up to it. */
interface LabelRead {
  match: TrackingInputMatch;
  /** The line's words before the number, its label last. */
  before: string;
  /** Its label gave another number before it. */
  listed: boolean;
}

/**
 * The numbers labels stand right before, as the parser reads one (`keywordNumberMatchInText`), at most
 * MOST_LABELS_PER_LINE on each line, in the order written, and after each those its label lists ("Tracking number(s):
 * 1234567899, 9987654321"). Order numbers, bank accounts, shipping dates and links are no part of a line's words. With
 * `spaced`, a space alone can part a list's numbers.
 */
function* labelReads(text: string, spaced = false): Generator<LabelRead> {
  for (const line of text.split(/\r?\n/)) {
    let prose = withoutOrders(withoutAccounts(lineWords(line)).replace(SHIPPING_DATE, ' '));
    for (let label = 0; label < MOST_LABELS_PER_LINE; label += 1) {
      const match = keywordNumberMatchInText(prose);
      if (!match) break;
      const [start, end] = numberSpan(prose, match.trackingNumber);
      const before = prose.slice(0, start);
      yield { match, before, listed: false };
      // A list's next number is read as the first one is, with its label put right before it.
      let printed = prose.slice(start, end);
      prose = prose.slice(end);
      for (let listed = 1; listed < MOST_NUMBERS_PER_LABEL && printed; listed += 1) {
        const parted = separatorBeforeNext(printed, prose, spaced);
        const number = prose.slice(parted, parted + printed.length);
        const next = parted ? keywordNumberMatchInText(before + prose.slice(parted)) : undefined;
        if (!next || normalizeTrackingNumber(next.trackingNumber) !== normalizeTrackingNumber(number)) break;
        yield { match: next, before, listed: true };
        prose = prose.slice(parted + printed.length);
        printed = number;
      }
    }
  }
}

/**
 * The numbers a text's own words call tracking numbers, whose shape fits a carrier without proving one:
 * "Sendungsnummer 1234567899", "Votre colis 01234567890123 arrive demain". Most couriers' numbers are plain
 * digits, which only such a label tells from an order number or a phone number, so a shipping email is read for
 * them. The label stands right before its number, as the parser reads one (`keywordNumberMatchInText`); the number
 * is as long as tracking numbers are and is no shop's order number. The carriers are then asked. A label that names
 * a carrier or a brand ("DPD tracking number:", "FedEx:") narrows them to the one the number fits. Numbers a carrier
 * claims with certainty by their shape alone are `numbersInText`'s.
 *
 * A text someone chose to send (`trust`) may label a number whose shape fits no carrier: it is taken too, for the
 * universal providers to look for.
 */
export function labelledNumbersInText(text: string, trust?: TextTrust): NumberInText[] {
  const found = new Map<string, NumberInText>();
  for (const { match } of labelReads(text)) {
    if (found.size >= MOST_CANDIDATES_READ) break;
    const number = match.trackingNumber;
    const normalized = normalizeTrackingNumber(number);
    if (!normalized || found.has(normalized) || YEAR_FIRST_DATE.test(number.trim())) continue;
    if (trust === 'named' ? neverTracked(normalized) : nonTrackingShape(normalized)) continue;
    const shape = detectCarrierMatch(number, IN_TEXT).confidence;
    if (shape === 'low' || (trust && shape === 'none')) found.set(normalized, { normalized, match });
  }
  return [...found.values()];
}

/**
 * The numbers one tracking label lists, when it lists several: "Tracking number(s): 1234567899, 9987654321". Their
 * shapes prove no carrier, or `numbersInText` has them; the label says they are all parcels' as it does of one alone.
 * A space alone parts them too: whoever pasted the text sees the list, as no one does for an email's.
 */
export function listedNumbersInText(text: string): NumberInText[] {
  const lists: Map<string, NumberInText>[] = [];
  for (const { match, listed } of labelReads(text, true)) {
    if (!listed) lists.push(new Map());
    const normalized = normalizeTrackingNumber(match.trackingNumber);
    if (match.confidence !== 'none' && !nonTrackingShape(normalized)) lists.at(-1)!.set(normalized, { normalized, match });
  }
  return [...new Map(lists.filter((list) => list.size > 1).flatMap((list) => [...list])).values()];
}

/** The numbers carriers claim in a text, and where they are no several, those one of its tracking labels lists after them. */
export function withListedNumbers(certain: NumberInText[], text: string): NumberInText[] {
  if (certain.length > 1) return certain;
  return [...new Map([...certain, ...listedNumbersInText(text)].map((number) => [number.normalized, number])).values()];
}

/** One of two groups a number may be printed in: ten characters or more, a digit among them. */
const HALF = String.raw`(?=[A-Z\d]*\d)[A-Z\d]{10,17}`;
/** Two such groups with only a space between them, and no third one after them. */
const HALVES = new RegExp(String.raw`(?<![\p{L}\d]|\d[.\-])(${HALF})[^\S\r\n]+(${HALF})(?![\p{L}\d]|[.\-]\d|[^\S\r\n]+${HALF})`, 'giu');

/** Whether a number's check digit adds up for a carrier its shape fits. */
function checkDigitHolds(number: string): boolean {
  const detection = detectCarrierMatch(number);
  return [detection.carrier, ...detection.candidates]
    .some((carrier) => carrier !== 'unknown' && checksumRule(detection, carrier as CarrierId, normalizeTrackingNumber(number)) !== null);
}

/**
 * The numbers of a text that prints one, or two of one length, as two groups side by side ("384756102938
 * 384756102949"), when the groups joined fit a carrier: the whole number alone where a carrier claims it with
 * certainty, unless one claims a half so and no check digit settles it; else the whole and the halves in `numbers`, for
 * the reader to choose. Check digits tell which reading is the likelier, and the halves come first only where theirs
 * hold and the whole's does not. Null for any other text, for a number pasted twice, and for two certain numbers.
 */
export function wholeOfHalves(text: string, numbers: readonly NumberInText[]): NumberInText[] | null {
  const hits = [...text.matchAll(HALVES)].map(([printed, first, second]) => ({ printed, halves: [first!.toUpperCase(), second!.toUpperCase()] }))
    .filter(({ halves: [first, second] }) => first!.length === second!.length && first !== second);
  if (!hits.length) return null;
  const read = numbers.length > 1 ? NOTHING : parse(text);
  const named = numbers.length > 1 ? numbers : [{ normalized: normalizeTrackingNumber(read.trackingNumber), match: read }];
  const hit = hits.find(({ halves }) => named.length <= halves.length && named.every(({ normalized }, index) => normalized === halves[index]));
  const whole = hit && numberAlone(hit.printed);
  if (!whole || whole.match.confidence === 'none') return null;
  const certain = hit.halves.filter((half) => detectCarrierMatch(half!).confidence === 'high').length;
  if (certain === 2) return null;
  whole.match.source = named[0]!.match.source;
  const one = checkDigitHolds(whole.normalized);
  if (whole.match.confidence === 'high' && (one || !certain)) return [whole];
  const two = !one && named.length > 1 && named.every(({ normalized }) => checkDigitHolds(normalized));
  const halves = named.map((half) => ({ ...half, either: { not: [whole.normalized], likely: two } }));
  whole.either = { not: halves.map(({ normalized }) => normalized), likely: one };
  return two ? [...halves, whole] : [whole, ...halves];
}

/** A code a tracking or parcel label stands right before, whatever its length and shape (`labelledCodesInText`). */
export interface LabelledCode {
  normalized: string;
  /** Its label is a tracking one ("Tracking number", "N° de suivi", "Trackingnummer", a waybill's), not only a parcel's or a shipment's. */
  tracking: boolean;
  /** A pickup's, a PIN's or a locker's word stands in its label: the code opens a locker or a counter's shelf. */
  pickup: boolean;
  /**
   * The carrier its label's line names ("Airmee tracking number:"), when the code fits a shape that carrier gives only
   * beside its name (`namedOnlyCarriers`, Airmee's six letters and digits).
   */
  carrier?: CarrierId;
}

/** A code `labelledCodesInText` reads: four to forty letters and digits. */
const CODE = /^[A-Z0-9]{4,40}$/;
/** How far before a code its label is read: the label, a carrier's name and the separators. */
const LABEL_REACH = 48;
/** Where a label's phrase starts: after a sentence's end, a dash or a column's bar. */
const PHRASE_BREAK = /^.*(?:[.!?](?=\s)|\s[–—|•-]\s)/su;
/** A tracking label's words, in the languages the parser reads labels in, and a carrier's own words for its number (waybill, AWB, guía). */
const TRACKING_LABEL = /track|trace|suivi|verfolg|seguimiento|rastreo|rastreio|rastreamento|tracciamento|śledz|sledz|waybill|awb|gu[ií]a|трек|отслеж|идентификатор|шпи|运单|運單|快递单|快遞單|追踪|追蹤|跟踪|跟蹤/iu;
/** A pickup's words: a locker's or a counter's code is no parcel's number. */
const PICKUP_LABEL = /pick[\s-]?up|collect|abhol|retrait|ritiro|recogida|recolha|levantamento|odbi[oó]r|afhaal|(?<!\p{L})pin(?!\p{L})|locker|packstation|paczkomat|取件|自提/iu;

/**
 * Every code a tracking or parcel label stands right before, as `labelledNumbersInText` reads them, whatever carrier
 * its shape fits or none, of four to forty letters and digits (CODE): what a shipping email's labels call its
 * parcel's number. A shop's order number by its shape, a container's, a SHEIN package's or a carrier's number a
 * character off is none. Each once, with what its label says and the carrier it names (`LabelledCode`).
 */
export function labelledCodesInText(text: string): LabelledCode[] {
  const found = new Map<string, LabelledCode>();
  for (const { match, before } of labelReads(text)) {
    if (found.size >= MOST_CANDIDATES_READ) break;
    const number = match.trackingNumber;
    const normalized = normalizeTrackingNumber(number);
    if (!CODE.test(normalized) || found.has(normalized)) continue;
    if (YEAR_FIRST_DATE.test(number.trim())) continue;
    const shape = nonTrackingShape(normalized);
    if (shape && shape.kind !== 'short') continue;
    const label = before.slice(-LABEL_REACH).replace(PHRASE_BREAK, '');
    const carrier = match.confidence === 'high' ? namedOnlyCarriers(normalized, [match.carrier as CarrierId])[0] : undefined;
    found.set(normalized, { normalized, tracking: TRACKING_LABEL.test(label), pickup: PICKUP_LABEL.test(label), ...carrier ? { carrier } : {} });
  }
  return [...found.values()];
}

/**
 * A customer's or an invoice's label: "Kundennummer:", "Customer no.", "N° client :", "Invoice #". A code after one is
 * the shop's own.
 */
const ACCOUNT_LABEL = new RegExp(String.raw`(?<![\p{L}\d])(?:(?:n[°º]|num[eé]ro|n[uú]mero|numer|number|no)[\s.]*(?:de\s+|du\s+|of\s+)?)?`
  + String.raw`(?:customer|client|kunden|klant|cliente|invoice|rechnungs?|facture|factura|fattura|factuur|faktura)\p{L}*`
  + String.raw`(?:[\s.\-/]*(?:numbers?|nummer|nr|no|n[°º]|num[eé]ro|n[uú]mero|numer|id|ref)(?!\p{L}))*[\s.]*[:#]?\s*$`, 'iu');

/**
 * Whether a code stands, anywhere in a text, after an order's, a customer's, an invoice's, a tax number's or a phone's
 * label: it is then that number, whatever label stands before it elsewhere.
 */
export function codeFollowsOtherLabel(text: string, normalized: string): boolean {
  const printed = new RegExp(String.raw`(?<![A-Za-z0-9])${[...normalized].map(literal).join('[\\s.-]?')}(?![A-Za-z0-9])`, 'gi');
  for (const line of text.split(/\r?\n/).map(withoutLabelsOrder)) {
    for (const found of line.matchAll(printed)) {
      if (followsOtherLabel(line, found.index) || ACCOUNT_LABEL.test(line.slice(Math.max(0, found.index - LABEL_REACH), found.index))) return true;
    }
  }
  return false;
}

/** A tracking number's own label: one that says tracking (TRACKING_LABEL), or "Sendungsnummer" and its like (TRACKING_NUMBER_WORDS). */
const SURE_LABEL = new RegExp(`${TRACKING_LABEL.source}|${TRACKING_NUMBER_WORDS}`, 'iu');

/**
 * Which of a text's numbers it gives as its order's or its customer's (`codeFollowsOtherLabel`) while only a word for a
 * shipment or a parcel labels them elsewhere, as a shop's subject does: "Shipment W4820175936" over "Order number:
 * W4820175936". A tracking number's own label (SURE_LABEL), wherever it stands, is believed. The text's labels are read
 * once for all of them.
 */
export function shipmentWordsOrderNumbers(text: string, normalized: readonly string[]): Set<string> {
  const orders = new Set(normalized.filter((number) => codeFollowsOtherLabel(text, number)));
  if (!orders.size) return orders;
  for (const { match, before } of labelReads(text)) {
    if (SURE_LABEL.test(before.slice(-LABEL_REACH).replace(PHRASE_BREAK, ''))) orders.delete(normalizeTrackingNumber(match.trackingNumber));
  }
  return orders;
}

/**
 * How far a text is read beyond an email's, when someone chose to send it, as an assistant does. `sent` takes a
 * number the text labels, or the one the whole text is, though its shape fits no carrier, as the Add sheet takes
 * a typed one: the universal providers then look for it. `named` is for a sender who names the carrier, as a
 * shop's tracking page does: the number may then be shorter than most, or a character off another carrier's.
 */
export type TextTrust = 'sent' | 'named';

/** Whether a normalized number is one no carrier tracks whoever names it: a shop's order number or a shipping container's. */
function neverTracked(normalized: string): boolean {
  const shape = nonTrackingShape(normalized);
  return shape?.kind === 'order' || shape?.kind === 'container';
}

/** A date as a carrier prints one: "14.11.2026", "2026-11-14". */
const PRINTED_DATE = /^(?:\d{1,2}([./-])\d{1,2}\1\d{2,4}|\d{4}([./-])\d{1,2}\2\d{1,2})$/;

/**
 * A page's name at a link's end, which the parser reads as a number after a tracking word in it: "your-parcel-2" in a
 * carrier's help page "…/help/track-your-parcel-2", "tracking-help95" in "…/package-tracking-help95". Words in small
 * letters joined by hyphens, and a short number at the end: no carrier writes its number so.
 */
const PAGE_NAME = /^(?:\p{Ll}+\d{0,2}-)*\p{Ll}+-?\d{1,4}$/u;

/** Whether a number is a page's name (PAGE_NAME): one word alone ("help95") only where no carrier claims it. */
const isPageName = ({ trackingNumber, carrier }: TrackingInputMatch) => PAGE_NAME.test(trackingNumber)
  && (trackingNumber.includes('-') || carrier === 'unknown');

/** The numbers of a message a parcel can be added by: `numbersInText` without a shop's order number or a page's name. */
export function certainNumbers(text: string): NumberInText[] {
  return numbersInText(text)
    .filter(({ normalized, match }) => nonTrackingShape(normalized)?.kind !== 'order' && !isPageName(match));
}

/** The shortest part of a text's number that a link may name its parcel by: Planzer's shipment half. */
const SHORTEST_LINKED_PART = 8;

/**
 * A text's numbers with a link's read once when it names a parcel the text prints, by part of the printed number or
 * by a value that holds it: Planzer's emails print `reference.shipment` and link the shipment alone, and a DPD link
 * adds the check digit. The printed number stays, with the link's carrier when the text named none.
 */
export function linkedNumbersOnce(numbers: readonly NumberInText[]): NumberInText[] {
  const printed = numbers.filter(({ match }) => match.source !== 'link');
  const surer = new Map<NumberInText, NumberInText>();
  const read = numbers.filter((link) => {
    if (link.match.source !== 'link') return true;
    const number = printed.find(({ normalized }) => {
      const [shorter, longer] = normalized.length < link.normalized.length ? [normalized, link.normalized] : [link.normalized, normalized];
      return shorter.length >= SHORTEST_LINKED_PART && shorter.length < longer.length && longer.includes(shorter);
    });
    if (!number) return true;
    if (number.match.carrier === 'unknown' && link.match.confidence === 'high') surer.set(number, link);
    return false;
  });
  return read.map((number) => {
    const link = surer.get(number);
    return link ? { ...number, match: { ...link.match, trackingNumber: number.match.trackingNumber } } : number;
  });
}

/**
 * The number a text is, when it is one tracking number and nothing else, as the Add sheet takes a number typed on its
 * own, whatever carrier its shape fits or none: one word, or groups that each hold a digit ("1234 5678 9012"), so no
 * sentence; no link, no date, no shop's order number and no shipping container's. It is as long as tracking numbers
 * are, unless its sender names the carrier (`named`).
 */
export function numberAlone(text: string, named = false): NumberInText | null {
  const whole = text.trim();
  if (!whole || whole.includes('://') || whole.split(/\s+/).some((group) => !/\d/.test(group))) return null;
  if (PRINTED_DATE.test(whole) || orderShop(whole) || !validTrackingNumber(whole)) return null;
  const normalized = normalizeTrackingNumber(whole);
  if (!normalized || (named ? neverTracked(normalized) : nonTrackingShape(normalized))) return null;
  return { normalized, match: { trackingNumber: whole, source: 'number', ...detectCarrierMatch(whole) } };
}

/** A line that gives a phone number, whose digits can fit a courier's shape. */
const PHONE_LINE = /(?:^|[^\p{L}])(?:t[eé]l(?:[eé]fono|[eé]phone|efon)?|phone|fax|hotline|mobile|handy|whatsapp)(?![\p{L}])|☎|📞/iu;

/**
 * The one number of a carrier's own email that stands without a label: "Votre colis\n01234567890123". An email
 * from a carrier is about its parcel, so a number in that carrier's shape is most likely the parcel's, where a
 * shop's email could mean an order or a customer by it. Taken only when the text holds exactly one such number,
 * no shop's order number, no date and not on a line that gives a phone number; two leave the choice open, and
 * none is read.
 */
export function carrierNumberInText(text: string, carriers: readonly CarrierId[]): NumberInText | null {
  if (!carriers.length) return null;
  const found = new Map<string, NumberInText>();
  for (const line of text.split(/\r?\n/)) {
    if (PHONE_LINE.test(line)) continue;
    const prose = withoutOrders(withoutAccounts(lineWords(line)).replace(SHIPPING_DATE, ' '));
    for (const pattern of CANDIDATE_PATTERNS) {
      for (const hit of prose.matchAll(pattern)) {
        const candidate = hit[0].trim();
        // "+41 44 123 45 67": a number after a plus sign is a phone's.
        if (!/\d/.test(candidate) || PRINTED_DATE.test(candidate) || followsOrderLabel(prose, hit.index)
          || /\+[\d\s()]*$/.test(prose.slice(Math.max(0, hit.index - 8), hit.index + 1))) continue;
        const normalized = normalizeTrackingNumber(candidate);
        if (!normalized || found.has(normalized) || nonTrackingShape(normalized)) continue;
        if (found.size >= MOST_CANDIDATES_READ) return null;
        const detection = detectCarrierMatch(candidate, IN_TEXT);
        if (detection.confidence !== 'low' || !detection.candidates.some((carrier) => carriers.includes(carrier))) continue;
        found.set(normalized, { normalized, match: { trackingNumber: candidate, source: 'text', ...detection } });
      }
    }
  }
  return found.size === 1 ? [...found.values()][0]! : null;
}

/**
 * A number read from a carrier's own email, with that carrier named where the number's shape proved none: the
 * first of the sender's carriers the shape fits, or the sender's only carrier. A number a carrier claims with
 * certainty stays that carrier's.
 */
export function fromCarrier(number: NumberInText, carriers: readonly CarrierId[]): NumberInText {
  if (number.match.confidence === 'high' || !carriers.length) return number;
  const carrier = number.match.candidates.find((candidate) => carriers.includes(candidate)) ?? (carriers.length === 1 ? carriers[0]! : null);
  return carrier ? { ...number, match: { ...number.match, carrier } } : number;
}

const NOTHING = parseTrackingInput('');

/**
 * The number the parser reads out of a text. It knows no shop's order number, and would take "PO-000" from
 * "Parcel PO-000 12345678901234567", so its rules for prose run again on the text without its order numbers, and
 * the whole text stays its last resort.
 */
function parse(text: string): TrackingInputMatch {
  const first = parseTrackingInput(text);
  const parsed = first.source === 'link' ? parseBesideOrders(text) : first;
  if (parsed.source !== 'text' || !orderShop(text)) return parsed;
  const prose = withoutOrders(text);
  const recognized = recognizedNumberInText(prose);
  if (recognized) return { trackingNumber: recognized, source: 'text', ...detectCarrierMatch(recognized, IN_TEXT) };
  const labelled = keywordNumberMatchInText(prose);
  if (labelled) return labelled;
  const whole = text.trim();
  return !whole.includes('://') && validTrackingNumber(whole) ? { trackingNumber: whole, source: 'number', ...detectCarrierMatch(whole) } : NOTHING;
}

// The same text is read several times on its way through an event and a render.
const read = new Map<string, Reading>();

/**
 * Reads the field: the number the parser finds, the others beside it, and whose order number it is instead. The
 * iPhone's Add sheet reads text the same way, and replays the examples in shared/reading.json.
 */
export function readText(text: string): Reading {
  const known = read.get(text);
  if (known) return known;
  const parsed = parse(text);
  const named = withListedNumbers(numbersInText(text), text);
  const numbers = wholeOfHalves(text, named) ?? named;
  const match = numbers !== named && numbers.length === 1 ? numbers[0]!.match
    : parsed.trackingNumber ? parsed : uncertainNumberInText(text) ?? parsed;
  const order = match.confidence === 'high' ? null : orderShop(match.trackingNumber || text);
  const reading: Reading = { match, numbers: numbers.length > 1 ? numbers : [], order };
  if (read.size >= 16) read.delete(read.keys().next().value!);
  read.set(text, reading);
  return reading;
}

/** Typing a number sets it in the label's monospace; a message or a link reads as prose. */
export function looksLikeNumber(text: string): boolean {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  if (!tokens.length || text.includes('://')) return false;
  return tokens.length === 1 || tokens.every((token) => /\d/.test(token));
}

/** Letters a scanner or a tired eye reads where a label prints a digit, and the other way around. */
const DIGIT_FOR: Record<string, string | undefined> = rules.lookalikes.digitForLetter;
const LETTER_FOR: Record<string, string | undefined> = rules.lookalikes.letterForDigit;

export interface CheckDigitTrouble {
  /** The number with a lookalike letter read as its digit (or back), when that one adds up. */
  suggestion: string | null;
}

/**
 * A postal number (2 letters, 9 digits, 2 letters) whose check digit does not
 * add up. A letter standing where a digit belongs has one likely correction;
 * a wrong digit has many, each as likely as the next, so none is offered.
 * Carriers that reuse the shape without the check digit exist, so this is a
 * question to the visitor, never a refusal.
 */
export function checkDigitTrouble(number: string): CheckDigitTrouble | null {
  const value = normalizeTrackingNumber(number);
  if (!/^[A-Z0-9]{13}$/.test(value) || isValidS10TrackingNumber(value)) return null;
  // A shape a carrier's rule claims without the postal check digit, as Chronopost's MK…FR, is that carrier's number.
  const detection = detectCarrierMatch(value);
  if (detection.confidence === 'high' || detection.candidates.length > 0) return null;
  const postal = [...value].map((character, index) => {
    const digit = index >= 2 && index <= 10;
    if (digit) return /\d/.test(character) ? character : DIGIT_FOR[character];
    return /[A-Z]/.test(character) ? character : LETTER_FOR[character];
  });
  if (postal.some((character) => character === undefined)) return null;
  const read = postal.join('');
  if (read === value) return { suggestion: null };
  return isValidS10TrackingNumber(read) ? { suggestion: read } : null;
}
