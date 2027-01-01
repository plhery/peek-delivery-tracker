/**
 * What the carrier pickers show: search over names, other names and
 * countries, the A–Z sections, the carriers someone used before, and what the
 * Add sheet's carrier check has found so far. `CarrierPicker.swift` mirrors it.
 */
import type { CarrierPages } from 'universal-parcel-scraper/pages';
import type { ApiCarrierDetectionResponse } from '../generated/apiContract';
import type { Translate } from '../i18n';
import type { CarrierId } from '../types';
import { carrierInfo, notTrackingNumber, parseTrackingInput, recognitionAskedCarriers, type CarrierDetection, type ListedCarrier } from './carriers';
import { deviceRegion } from './postcodeExample';
import { nameList } from './format';

const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

/** Lower case without accents, one character for each character, so a match can be highlighted. */
export function foldForSearch(value: string): string {
  return Array.from(value, (character) => {
    const folded = character.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
    return folded.length === 1 ? folded : character;
  }).join('');
}

interface Folded {
  /** `foldForSearch` of the text. */
  text: string;
  /** Its letters and digits alone. */
  compact: string;
}

const foldedTexts = new Map<string, Folded>();

/**
 * A name, other name or country name folded once: each keystroke searches every carrier's, about two thousand
 * carriers, and folding them again each time held a phone's typing back.
 */
function folded(value: string): Folded {
  let entry = foldedTexts.get(value);
  if (!entry) {
    const text = foldForSearch(value);
    entry = { text, compact: Array.from(text).filter((character) => LETTER_OR_DIGIT.test(character)).join('') };
    if (foldedTexts.size >= 50_000) foldedTexts.clear();
    foldedTexts.set(value, entry);
  }
  return entry;
}

function compact(value: string): string {
  return folded(value).compact;
}

const isHighSurrogate = (code: number) => code >= 0xd800 && code <= 0xdbff;
const isLowSurrogate = (code: number) => code >= 0xdc00 && code <= 0xdfff;

/** The first match of `query` in `text` that starts a word, else -1 (code point index). */
function wordStart(text: string, query: string): number {
  for (let at = text.indexOf(query); at >= 0; at = text.indexOf(query, at + 1)) {
    const end = at + query.length;
    // A match counts from one whole character to another, never from or to the middle of a surrogate pair.
    if (isLowSurrogate(text.charCodeAt(at)) && isHighSurrogate(text.charCodeAt(at - 1))) continue;
    if (isHighSurrogate(text.charCodeAt(end - 1)) && isLowSurrogate(text.charCodeAt(end))) continue;
    const before = Array.from(text.slice(Math.max(0, at - 2), at)).at(-1);
    if (before === undefined || !LETTER_OR_DIGIT.test(before)) return Array.from(text.slice(0, at)).length;
  }
  return -1;
}

function codePointIndex(text: string, query: string): number {
  const found = text.indexOf(query);
  return found < 0 ? -1 : Array.from(text.slice(0, found)).length;
}

export interface CarrierSearchResult {
  carrier: ListedCarrier;
  /** Code point range of the query in the name, when the name itself matched. */
  highlight?: readonly [number, number];
  /** The other name that matched, when only that name did. */
  alias?: string;
  score: number;
}

interface Query {
  /** The query folded, without the spaces around it. */
  text: string;
  /** Its letters and digits alone. */
  compact: string;
  /** Its length in code points. */
  length: number;
}

type Match = Omit<CarrierSearchResult, 'carrier'>;

/** The query at the start of a name or of a word in it. */
function matchStart(written: string, { text, compact: squeezed, length }: Query): Match | null {
  const { text: name, compact: compactName } = folded(written);
  const lit = (start: number, score: number) => ({ highlight: [start, start + length] as const, score });
  // A query that is the name's whole first word, punctuation aside, comes before one that only
  // starts it: "jt" lists J&T before JTL Express.
  if (name.startsWith(text)) return lit(0, LETTER_OR_DIGIT.test(Array.from(name)[length] ?? '') ? 0.25 : 0);
  const word = wordStart(name, text);
  if (word > 0) return lit(word, 1);
  if (squeezed && compactName.startsWith(squeezed)) {
    return { score: compact(name.split(/\s/u)[0] ?? '') === squeezed ? 0 : 1.5 };
  }
  return null;
}

/** The query anywhere in a name. */
function matchInside(written: string, { text, compact: squeezed, length }: Query): Match | null {
  const { text: name, compact: compactName } = folded(written);
  const inside = codePointIndex(name, text);
  if (inside > 0) return { highlight: [inside, inside + length], score: 3 };
  return squeezed.length > 1 && compactName.includes(squeezed) ? { score: 3.5 } : null;
}

function matchCarrier(
  carrier: ListedCarrier,
  query: Query,
  countryNames: (code: string) => readonly string[],
): Match | null {
  const { text, compact: squeezed } = query;
  // The Latin name, which stands under a name in the reader's own writing, is searched like that name.
  const named = (match: typeof matchStart) => {
    const latin = carrier.latinName ? match(carrier.latinName, query) : null;
    return match(carrier.name, query) ?? (latin && { score: latin.score });
  };
  const start = named(matchStart);
  if (start) return start;
  for (const alias of carrier.aliases) {
    const other = folded(alias);
    if (wordStart(other.text, text) >= 0 || (squeezed && other.compact.startsWith(squeezed))) {
      return { alias, score: 2 };
    }
  }
  const inside = named(matchInside);
  if (inside) return inside;
  const alias = carrier.aliases.find((candidate) => folded(candidate).text.includes(text));
  if (alias) return { alias, score: 4 };
  const country = carrier.countries.some((code) =>
    countryNames(code).some((countryName) => wordStart(folded(countryName).text, text) >= 0));
  return country ? { score: 5 } : null;
}

const collators = new Map<string, Intl.Collator>();
function collator(languageTag: string): Intl.Collator {
  let value = collators.get(languageTag);
  if (!value) {
    value = new Intl.Collator(languageTag, { sensitivity: 'base', numeric: true });
    collators.set(languageTag, value);
  }
  return value;
}

/** A web address as someone pastes it, with or without its scheme; the first group is its host. */
const ADDRESS = /^(?:https?:\/\/)?((?:[\p{L}\p{N}-]+\.)+\p{L}{2,})(?::\d+)?(?:[/?#]\S*)?$/iu;
const bareHost = (host: string) => host.toLowerCase().replace(/^www\./, '');

type PagesOf = (id: CarrierId) => CarrierPages;
const hostsOf = new WeakMap<readonly ListedCarrier[], { pages: PagesOf; hosts: ReadonlyMap<CarrierId, readonly string[]> }>();

/** The hosts of each carrier's own pages: its tracking page, the page to type a number in and its help page. */
function carrierHosts(carriers: readonly ListedCarrier[], carrierPages: PagesOf): ReadonlyMap<CarrierId, readonly string[]> {
  const kept = hostsOf.get(carriers);
  let hosts = kept?.pages === carrierPages ? kept.hosts : undefined;
  if (!hosts) {
    hosts = new Map(carriers.map((carrier) => {
      const { trackingSearchUrl, helpUrl } = carrierPages(carrier.id);
      const own = [trackingSearchUrl, helpUrl];
      try { own.push(carrier.trackingUrl?.('1')); } catch { /* A page that takes other numbers only. */ }
      return [carrier.id, [...new Set(own.flatMap((page) => page && URL.canParse(page) ? [bareHost(new URL(page).hostname)] : []))]];
    }));
    hostsOf.set(carriers, { pages: carrierPages, hosts });
  }
  return hosts;
}

/**
 * The carriers whose site a pasted address is on: the one a tracking page's address names, then the ones with a page
 * on that very host, then on another of the same site ("dpd.de" for "tracking.dpd.de").
 */
function carriersAtAddress(query: string, carriers: readonly ListedCarrier[], pages: PagesOf): CarrierSearchResult[] {
  const host = bareHost(ADDRESS.exec(query)?.[1] ?? '');
  if (!host) return [];
  const linked = parseTrackingInput(query).carrier;
  const hosts = carrierHosts(carriers, pages);
  return carriers.flatMap((carrier) => {
    if (carrier.id === linked) return [{ carrier, score: -2 }];
    const own = hosts.get(carrier.id) ?? [];
    if (own.includes(host)) return [{ carrier, score: -1 }];
    return own.some((other) => other.endsWith(`.${host}`) || host.endsWith(`.${other}`)) ? [{ carrier, score: -0.5 }] : [];
  });
}

/**
 * Carriers matching a query, best first: the name's start, a word in it, an
 * other name ("Colissimo", "Hugger"), anywhere in the name, then a country.
 * The carriers that fit the number rank a little higher. The address of a
 * tracking page, or of a carrier's site, finds the carriers it belongs to.
 */
export function searchCarriers(
  query: string,
  carriers: readonly ListedCarrier[],
  options: {
    languageTag: string;
    /** Every name a country is searched by, such as its local and English names. */
    countryNames: (code: string) => readonly string[];
    preferred?: ReadonlySet<CarrierId>;
    /** The carriers' own pages, which tell whose site an address is. */
    pages: PagesOf;
  },
): CarrierSearchResult[] {
  const compare = collator(options.languageTag);
  const text = foldForSearch(query.trim());
  if (!text) return [];
  const prepared: Query = {
    text,
    compact: Array.from(text).filter((character) => LETTER_OR_DIGIT.test(character)).join(''),
    length: Array.from(text).length,
  };
  const located = carriersAtAddress(query.trim(), carriers, options.pages);
  if (located.length) return located.sort((left, right) => left.score - right.score || compare.compare(left.carrier.name, right.carrier.name));
  return carriers
    .flatMap((carrier) => {
      const match = matchCarrier(carrier, prepared, options.countryNames);
      if (!match) return [];
      return [{ carrier, ...match, score: match.score - (options.preferred?.has(carrier.id) ? 0.3 : 0) }];
    })
    .sort((left, right) => left.score - right.score || compare.compare(left.carrier.name, right.carrier.name));
}

export interface AlphabetSection {
  letter: string;
  carriers: ListedCarrier[];
}

/** The first Chinese character of each Latin letter, as pinyin orders them: no syllable starts with I, U or V. */
const PINYIN_STARTS = [
  ['A', '吖'], ['B', '丷'], ['C', '嚓'], ['D', '咑'], ['E', '妸'], ['F', '发'], ['G', '旮'], ['H', '哈'], ['J', '丌'], ['K', '咔'],
  ['L', '垃'], ['M', '呣'], ['N', '拏'], ['O', '喔'], ['P', '妑'], ['Q', '七'], ['R', '呥'], ['S', '仨'], ['T', '他'], ['W', '屲'],
  ['X', '夕'], ['Y', '丫'], ['Z', '帀'],
] as const;

/** Characters that open carriers' names with another reading than their usual one: 厦门 is Xiamen, 长江 Changjiang, 重庆 Chongqing, 秘鲁 Bilu (Peru). */
const READ_IN_NAMES: Readonly<Record<string, string>> = { 厦: 'X', 廈: 'X', 长: 'C', 長: 'C', 重: 'C', 秘: 'B' };

/** The letter a name is filed under: its first, without accents, and for a Chinese character the first of its pinyin (中 under Z). */
function initial(name: string, languageTag: string): string {
  const first = Array.from(name)[0] ?? '';
  if (!/^\p{Script=Han}$/u.test(first)) return foldForSearch(first).toLocaleUpperCase(languageTag);
  const pinyin = collator('zh-Hans-u-co-pinyin');
  return READ_IN_NAMES[first] ?? PINYIN_STARTS.filter(([, start]) => pinyin.compare(start, first) <= 0).at(-1)?.[0] ?? 'A';
}

/**
 * Carriers by initial, in the reader's alphabet; names starting with a digit come last under "#". Chinese names stand
 * among the Latin ones, each under the letter its pinyin starts with.
 */
export function alphabetSections(carriers: readonly ListedCarrier[], languageTag: string): AlphabetSection[] {
  const compare = collator(languageTag);
  const sections = new Map<string, ListedCarrier[]>();
  const other: AlphabetSection = { letter: '#', carriers: [] };
  for (const carrier of [...carriers].sort((left, right) => compare.compare(left.name, right.name))) {
    const letter = initial(carrier.name, languageTag);
    const section = /^\p{L}$/u.test(letter) ? sections.get(letter) : other.carriers;
    if (section) section.push(carrier);
    else sections.set(letter, [carrier]);
  }
  const lettered = [...sections].map(([letter, listed]) => ({ letter, carriers: listed }))
    .sort((left, right) => compare.compare(left.letter, right.letter));
  return other.carriers.length ? [...lettered, other] : lettered;
}

/**
 * A carrier's countries: its first two countries, with how many
 * more. Networks across many countries (Amazon) show none; the line would not
 * tell them apart.
 */
export function countryLine(countries: readonly string[], name: (code: string) => string): string {
  if (countries.length === 0 || countries.length > 5) return '';
  const names = countries.slice(0, 2).map(name).join(' · ');
  return countries.length > 2 ? `${names} +${countries.length - 2}` : names;
}

/** The line under a carrier's name: its Latin name where the name above is in the reader's own writing, then its countries. */
export function carrierLine({ latinName, countries }: Pick<ListedCarrier, 'latinName' | 'countries'>, name: (code: string) => string): string {
  return [latinName, countryLine(countries, name)].filter(Boolean).join(' · ');
}

/** The carriers of someone's latest parcels, newest first, each once. */
export function usedCarrierIds(
  parcels: readonly { carrier: CarrierId; createdAt: string }[],
  selectable: (carrier: CarrierId) => boolean,
  limit = 3,
): CarrierId[] {
  const used: CarrierId[] = [];
  for (const parcel of [...parcels].sort((left, right) => right.createdAt.localeCompare(left.createdAt))) {
    if (used.length >= limit) break;
    if (selectable(parcel.carrier) && !used.includes(parcel.carrier)) used.push(parcel.carrier);
  }
  return used;
}

/**
 * The Add sheet's carrier check. It starts when the number settles (a paste,
 * leaving the field). The server names the carriers it actually asks.
 */
export type CarrierCheck =
  /** Nothing to report: the number is not settled, or needs no check. */
  | { status: 'idle' }
  /** No carrier can be asked about this shape; routing looks it up after saving. */
  | { status: 'unasked' }
  | { status: 'asking'; asked: readonly CarrierId[] }
  | { status: 'found'; carrier: CarrierId }
  /** Unrelated carriers all know the number: the user chooses. */
  | { status: 'several'; carriers: readonly CarrierId[] }
  /**
   * Every carrier answered and none knows it yet, which is normal for a new label.
   * `services` when tracking services gave this answer rather than the carriers asked.
   */
  | { status: 'none'; asked: readonly CarrierId[]; services?: true }
  /** No carrier could answer, or no tracking service with `services`; the first sync asks again. */
  | { status: 'failed'; asked: readonly CarrierId[]; services?: true };

export function carrierCheck({ applies, settled, answer, failed = false }: {
  applies: boolean;
  settled: boolean;
  answer?: ApiCarrierDetectionResponse;
  failed?: boolean;
}): CarrierCheck {
  if (!applies || !settled) return { status: 'idle' };
  if (answer?.carrier && answer.carrier !== 'unknown' && answer.carrier !== 'intl-post') return { status: 'found', carrier: answer.carrier };
  if (answer?.recognized && answer.recognized.length > 1) return { status: 'several', carriers: answer.recognized };
  if (failed) return { status: 'failed', asked: answer?.asked ?? [] };
  if (!answer) return { status: 'asking', asked: [] };
  const answered = answer.asked ?? [];
  if (answer.providers?.length) {
    if (answer.trackingFound || answer.providers.some(({ outcome }) => outcome === 'input_required' || outcome === 'no_history')) return { status: 'none', asked: answered, services: true };
    return { status: 'failed', asked: answered, services: true };
  }
  if (answered.length === 0) return { status: 'unasked' };
  if ((answer.unanswered?.length ?? 0) >= answered.length) return { status: 'failed', asked: answered };
  return { status: 'none', asked: answered };
}

/** Carrier names as one phrase in the reader's language: "DHL, UPS and DPD", or "DHL, UPS or DPD". */
export function carrierNameList(
  ids: readonly CarrierId[], locale: string, languageTag: string, type: 'conjunction' | 'disjunction' = 'conjunction',
): string {
  return nameList(ids.map((id) => carrierInfo(id, locale).name), languageTag, type);
}

/** The carrier a number's shape names with certainty. An unknown postal carrier is not one. */
export function shapeCarrier(detection: Pick<CarrierDetection, 'carrier' | 'confidence'>): CarrierId | undefined {
  return detection.confidence === 'high' && detection.carrier !== 'unknown' && detection.carrier !== 'intl-post'
    ? detection.carrier : undefined;
}

/**
 * A postal fallback still needs a direct carrier's answer, even when its format is certain. Nobody is asked about a
 * placeholder, or a mobile number of the reader's `country`.
 */
export function canAskCarrier(
  detection: Pick<CarrierDetection, 'carrier' | 'confidence'>,
  number: string,
  country: string | null = null,
): boolean {
  if (notTrackingNumber(number, country)) return false;
  return (detection.confidence === 'low' && detection.carrier === 'unknown')
    || (detection.carrier === 'intl-post' && recognitionAskedCarriers(number).length > 0);
}

/**
 * The carriers a number fits, the reader's country's first: those based there, then those that also serve it, as
 * recognition ranks a country hint (`countryMatch`). Otherwise detection's order stands.
 */
export function inReaderCountryFirst(carriers: readonly CarrierId[], country: string | null): CarrierId[] {
  if (!country) return [...carriers];
  const rank = (id: CarrierId) => {
    const { countries } = carrierInfo(id);
    return countries[0] === country ? 0 : countries.includes(country) ? 1 : 2;
  };
  return [...carriers].sort((a, b) => rank(a) - rank(b));
}

export interface CarrierChoiceSection {
  key: string;
  title: string;
  carriers: readonly CarrierId[];
}

/**
 * What a picker opened beside a tracking number leads with: the carriers that
 * know the number, the ones its shape fits (the reader's country's first), then
 * the ones used before, each carrier once.
 */
export function carrierChoiceSections({ detection, check, used = [], country = deviceRegion(), t }: {
  detection: Pick<CarrierDetection, 'carrier' | 'confidence' | 'candidates'>;
  check: CarrierCheck;
  used?: readonly CarrierId[];
  /** The reader's country, whose carriers lead the ones the number fits. */
  country?: string | null;
  t: Translate;
}): CarrierChoiceSection[] {
  const named = shapeCarrier(detection);
  const fitting = inReaderCountryFirst((named ? [named] : detection.candidates).filter((id) => carrierInfo(id).capabilities.selectable), country);
  const knowing = check.status === 'several' ? check.carriers : [];
  return [
    { key: 'known', title: t('picker.section.known'), carriers: knowing },
    {
      key: 'fits',
      title: t(named ? 'picker.section.detected' : 'picker.section.fits'),
      carriers: fitting.filter((id) => !knowing.includes(id)),
    },
    {
      key: 'used',
      title: t('picker.section.used'),
      carriers: used.filter((id) => !knowing.includes(id) && !fitting.includes(id)),
    },
  ].filter((section) => section.carriers.length > 0);
}

export interface CarrierChoiceTag {
  label: string;
  tone: 'quiet' | 'found';
}

/** What the carrier check says about each carrier it asked, for the picker's rows. */
export function carrierChoiceTags(check: CarrierCheck, t: Translate): Partial<Record<CarrierId, CarrierChoiceTag>> {
  const tags: Partial<Record<CarrierId, CarrierChoiceTag>> = {};
  if (check.status === 'found') {
    tags[check.carrier] = { label: t('picker.tag.found'), tone: 'found' };
  } else if (check.status === 'several') {
    for (const id of check.carriers) tags[id] = { label: t('picker.tag.knows'), tone: 'found' };
  }
  return tags;
}
