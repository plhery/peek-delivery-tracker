import trackingMessages from '../../shared/tracking-messages.json';
import type en from '../../shared/locales/en.json';
import type { Stage, TrackingEvent } from '../types';
import { dayAndTime, localizedCalendarDate, localizedCalendarDateTime, localizedClockTime, scanDate } from './format';
import type { Locale } from './locale';

/**
 * The words of the app without its React side: message types, translation and
 * the phrases built from them. The server uses these for link previews; the
 * client reaches them through `src/i18n.tsx`.
 */
export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;

export type Translate = (
  key: MessageKey,
  variables?: Record<string, string | number>,
) => string;

export const languageTags: Record<Locale, string> = {
  en: 'en-CH', de: 'de-CH', fr: 'fr-CH', it: 'it-CH', es: 'es-ES', pt: 'pt-PT', 'pt-br': 'pt-BR', pl: 'pl-PL', ru: 'ru-RU', zh: 'zh-CN', uk: 'uk-UA',
};
/**
 * The languages whose counts take more forms than one and the rest, with their CLDR rules: `.one`, `.few` and
 * `.many`. In Russian and Ukrainian `.one` also counts 21, 31 and 101, so their copy writes the number.
 */
const countRules: Partial<Record<Locale, Intl.PluralRules>> = {
  pl: new Intl.PluralRules('pl-PL'), ru: new Intl.PluralRules('ru-RU'), uk: new Intl.PluralRules('uk-UA'),
};

type LittleWord = { word: RegExp; before: RegExp; written: string };

/**
 * The names Portugal says with an article, by the article: "À espera da DHL", "seguimento dos CTT", "pedido no
 * AliExpress". A name covers the longer ones it starts ("DHL Express"), but no list ("DHL e UPS"). A name whose gender
 * nobody can be sure of is not here and keeps the bare word: "de iMile". Brazil writes no article at all.
 */
const PORTUGUESE_NAMES = {
  a: '4PX|Amazon(?! order)|Asendia|Azul Cargo Express|BRT|bpost|Cainiao|Celeritas|China Post|Chronopost|Correos(?! de| Panamá)|CTT Express|Delnext|Deutsche Post|DHL|DPD|Ecoscooting|Envialia|Evri|FedEx|GLS|Hermes|InPost|J&T|Jadlog|JD Logistics|Landmark Global|La Poste|Loggi|Mondial Relay|MRW|NACEX|Paack|Packeta|PostNL|PostNord|Poste Italiane|Rangel|Royal Mail|Santos e Vale|Sending|SEUR|SF Express|Shein|SkyPostal|SPX|Swiss Post|Temu(?! order)|TIPSA|TNT|Torrestir|Total Express|UPS|USPS|Vasp Expresso|Vinted|Yanwen|YTO|YunExpress|Zeleris|ZTO',
  o: 'AliExpress|eBay',
  os: 'Correios|CTT(?! Express)',
};

/** What Portugal says before a weekday's "na" or "no": "Chega na seg 4 jan", but "Chega seg 4 jan – qua 6 jan". */
const PORTUGUESE_DAY = /(?<!\p{L})(distribuição|levantamento|[cC]hega|[eE]ntregue|abre|[eE]ncomendado|[aA]dicionado|prevista|provável) \{\{(\w+)\}\}/gu;

function portugueseNames(): LittleWord[] {
  const name = '(?=\\{\\{(?:carriers?|picked|shop|platform)\\}\\})\\{\\{(\\w+)\\}\\}';
  return Object.entries(PORTUGUESE_NAMES).flatMap(([article, names]) => {
    const before = new RegExp(`^(?:${names})(?= |$)(?!.*(?:,| e| ou) )`, 'u');
    const rule = (word: string, written: string) => ({ word: new RegExp(`(?<!\\p{L})${word} ${name}`, 'gu'), before, written });
    // Beside its verb a plural name stays bare, as the text's verb is singular: "O que diz a DHL", "O que diz CTT".
    const besideVerb = article === 'os' ? '' : '|só|diz|que|postal,|agora,';
    return [
      rule('([dD])e', `${article} `), rule('()em', `n${article} `), rule('([pP])or', `el${article} `),
      rule('()a', `${article === 'a' ? 'à' : `a${article}`} `),
      rule(`([cC]om|para|ou|[cC]ontacta|contactar|consultar|[uU]sar|Desligar|Escolheste${besideVerb})`, ` ${article} `),
    ];
  });
}

/**
 * The little words a language writes otherwise before some values. French drops the e of "de" and "que" before a vowel:
 * "En attente d’Amazon", "qu’UPS"; a y before a vowel is a consonant ("de Yodel"), and an h is left alone, as most names
 * keep it aspirated. Italian writes "ad" before an a ("Annunciato ad Amazon"), and Ukrainian "об" before eleven ("об
 * 11:05"). One o'clock is singular: "a la 1:10", "à 1:10", and Italian's "all’1:10", which keeps "alle 01:10". A calendar
 * day takes its article, and "hier" or "mañana" none: "depuis le lun 21 déc", "para el lun 21 dic", "Saiu para
 * distribuição na seg 4 jan". Portugal says a carrier's or a shop's name with its article: `portugueseNames`.
 */
const LITTLE_WORDS: Partial<Record<Locale, readonly LittleWord[]>> = {
  fr: [
    { word: /(?<!\p{L})([dD]|[qQ]u)e \{\{(\w+)\}\}/gu, before: /^(?:[aeiouàâäéèêëîïôöùûüœæ]|y(?![aeiouàâäéèêëîïôöùûü]))/iu, written: '’' },
    { word: /(?<!\p{L})([dD]epuis|[pP]our) \{\{(\w+)\}\}/gu, before: /^(?:lun|mar|mer|jeu|ven|sam|dim) \d/u, written: ' le ' },
  ],
  it: [
    { word: /(?<![\p{L}’])([aA]) \{\{(\w+)\}\}/gu, before: /^[aàáâäå]/iu, written: 'd ' },
    { word: /(?<!\p{L})((?:al|dal|del)?l)e \{\{(\w+)\}\}/gu, before: /^1:/u, written: '’' },
  ],
  es: [
    { word: /(?<!\p{L})(la)s \{\{(\w+)\}\}/gu, before: /^0?1:/u, written: ' ' },
    { word: /(?<!\p{L})([pP]ara) \{\{(\w+)\}\}/gu, before: /^(?:lun|mar|mié|jue|vie|sáb|dom) \d/u, written: ' el ' },
  ],
  pt: [
    { word: /(?<!\p{L})([àa]|da)s \{\{(\w+)\}\}/gu, before: /^0?1:/u, written: ' ' },
    { word: PORTUGUESE_DAY, before: /^(?:seg|ter|qua|qui|sex)\p{L}* \d(?!.* – )/u, written: ' na ' },
    { word: PORTUGUESE_DAY, before: /^(?:sáb|dom)\p{L}* \d(?!.* – )/u, written: ' no ' },
    ...portugueseNames(),
  ],
  'pt-br': [{ word: /(?<!\p{L})([àa]|da)s \{\{(\w+)\}\}/gu, before: /^0?1:/u, written: ' ' }],
  uk: [{ word: /(?<!\p{L})([оО]) \{\{(\w+)\}\}/gu, before: /^11(?!\d)/u, written: 'б ' }],
};

/**
 * Chinese sets a space between its characters and Latin letters or digits, and none between two characters, whatever
 * the value: "预计今天 07:00 送达", "预计明天送达", "由 DHL 派送", "由顺丰派送".
 */
function chineseSpaces(message: string, values: Record<string, string | number>): string {
  const meets = (name: string, edge: RegExp) => name in values && edge.test(String(values[name]));
  return message
    .replace(/(?<=\p{Script=Han}) (?=\{\{(\w+)\}\})/gu, (space, name: string) => meets(name, /^\p{Script=Han}/u) ? '' : space)
    .replace(/\{\{(\w+)\}\}( ?)(?=\p{Script=Han})/gu, (whole, name: string, space: string) =>
      space ? meets(name, /\p{Script=Han}$/u) ? `{{${name}}}` : whole : meets(name, /[\p{Script=Latin}\d]$/u) ? `${whole} ` : whole);
}

/** A message ready for its values: the little words and spaces beside them suited to what they say. */
function suited(locale: Locale, message: string, values: Record<string, string | number>): string {
  for (const { word, before, written } of LITTLE_WORDS[locale] ?? []) {
    message = message.replace(word, (whole, head: string, name: string) =>
      name in values && before.test(String(values[name])) ? `${head}${written}{{${name}}}` : whole);
  }
  return locale === 'zh' ? chineseSpaces(message, values) : message;
}

/**
 * A message with its values written in, its little words suited to them. A value with a full stop of its own ends the
 * sentence with it: "a la 1:10 p. m.", not "p. m..". All in one pass, so that braces in a value stay as they are
 * written: a reader may name a parcel "Gift {{carrier}}".
 */
export function filled(locale: Locale, message: string, values: Record<string, string | number>): string {
  return suited(locale, message, values).replace(/\{\{(\w+)\}\}(\.?)/g, (whole, name: string, stop: string) => {
    if (!Object.hasOwn(values, name)) return whole;
    const text = String(values[name]);
    return text.endsWith('.') ? text : text + stop;
  });
}

/** What a message says before and after one value, suited to it, for a value drawn in a type of its own. */
export function aroundValue(locale: Locale, message: string, name: string, value: string): [before: string, after: string] {
  const [before = '', after = ''] = suited(locale, message, { [name]: value }).split(`{{${name}}}`);
  return [before, after];
}

/** One message of a language, with its count form and its variables filled in. */
export function translateMessage(
  locale: Locale,
  key: MessageKey,
  variables: Record<string, string | number> | undefined,
  messages: Messages,
): string {
  const count = variables?.count;
  const rules = countRules[locale];
  const category = typeof count === 'number' && rules ? rules.select(count) : count === 1 ? 'one' : 'other';
  const baseKey = key.replace(/\.(one|few|many)$/, '');
  const pluralKey = `${baseKey}.${category}` as MessageKey;
  const message = category !== 'other' && pluralKey in messages ? messages[pluralKey] : messages[key] ?? key;
  return variables ? filled(locale, message, variables) : message;
}

/** What a question calls a parcel without a name: "Permanently delete parcel?". German writes the noun with its capital there too. */
export function namelessParcel(t: Translate, languageTag: string): string {
  const word = t('common.parcel');
  return languageTag.startsWith('de') ? word : word.toLocaleLowerCase(languageTag);
}

export function stageLabel(t: Translate, stage: Stage): string {
  return t(`stage.${stage}` as MessageKey);
}

export function localizedRelativeTime(
  iso: string,
  t: Translate,
  languageTag: string,
  now: number = Date.now(),
): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const minutes = Math.floor((now - then) / 60_000);
  if (minutes < 1) return t('time.justNow');
  if (minutes < 60) return t('time.minutesAgo', { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t('time.hoursAgo', { count: hours });
  const days = Math.floor(hours / 24);
  if (days < 7) return t('time.daysAgo', { count: days });
  return localizedCalendarDate(new Date(iso), languageTag, now);
}

/** How long ago a scan was ("3 h ago"); a scan dated by its day alone, or seen at a check, gives that day ("yesterday"). */
export function localizedScanAge(
  event: Pick<TrackingEvent, 'occurredAt' | 'day' | 'observed'>,
  t: Translate,
  languageTag: string,
  now: number = Date.now(),
): string {
  const when = scanDate(event);
  if (!when) return '';
  return when.timed ? localizedRelativeTime(event.occurredAt, t, languageTag, now) : localizedDeliveryDate(when.date, t, languageTag, now);
}

/** Relative labels for nearby local calendar days, otherwise a compact date. */
export function localizedDeliveryDate(
  date: Date,
  t: Translate,
  languageTag: string,
  now: number = Date.now(),
): string {
  const today = new Date(now);
  for (const [offset, key] of [[-1, 'time.yesterday'], [0, 'time.today'], [1, 'time.tomorrow']] as const) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    if (date.getFullYear() === day.getFullYear() &&
        date.getMonth() === day.getMonth() && date.getDate() === day.getDate()) return t(key);
  }
  return localizedCalendarDate(date, languageTag, now);
}

export function deliveryWallClock(value: string, languageTag: string, use24HourTime: boolean): string {
  if (use24HourTime) return value;
  // A carrier's wall clock has no zone. Format it in UTC so its hours survive local clock changes.
  const date = new Date(`2000-01-01T${value}:00Z`);
  return Number.isNaN(date.getTime()) ? value : localizedClockTime(date, languageTag, false, 'UTC');
}

/**
 * A sentence with its `{{time}}` written in. German's "Uhr" goes with the 24-hour clock alone: "um 14:32 Uhr", "um
 * 2:32 PM". The push code of the apps (`DeviceClock.swift`, `AppNotifications.kt`) and the browser (`push-sw.js`)
 * writes its times the same way.
 */
export function withClockTime(locale: Locale, sentence: string, time: string, use24HourTime: boolean): string {
  return filled(locale, use24HourTime ? sentence : sentence.replace('{{time}} Uhr', '{{time}}'), { time });
}

export function localizedExpectedDelivery(
  value: string,
  t: Translate,
  languageTag: string,
  now: number = Date.now(),
  use24HourTime = true,
): string {
  const windowMatch = /^(\d{4}-\d{2}-\d{2})[ T]+(\d{2}:\d{2})(?:[–-](\d{2}:\d{2}))?$/.exec(value.trim());
  if (windowMatch) {
    const date = localizedExpectedDelivery(windowMatch[1], t, languageTag, now, use24HourTime);
    const start = deliveryWallClock(windowMatch[2], languageTag, use24HourTime);
    const end = windowMatch[3] ? `–${deliveryWallClock(windowMatch[3], languageTag, use24HourTime)}` : '';
    return dayAndTime(date, start + end, languageTag);
  }
  const expected = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  if (Number.isNaN(expected.getTime())) return value;
  const day = localizedDeliveryDate(expected, t, languageTag, now);
  if (/T\d{2}:\d{2}/.test(value)) {
    const time = localizedClockTime(expected, languageTag, use24HourTime);
    return dayAndTime(day, time, languageTag);
  }
  return day;
}

/** Calendar dates need a preposition; relative dates such as "today" do not. */
export function localizedDatePhrase(date: string, t: Translate): string {
  const relative = (['time.yesterday', 'time.today', 'time.tomorrow'] as const)
    .some((key) => date === t(key));
  return relative ? date : t('parcel.onDate', { date });
}

/** Translate messages created by this app; preserve the carrier’s original scan notes. */
export function localizedEventDescription(description: string, t: Translate): string {
  const messages: Record<string, { key: string; variables: Record<string, string> }> = trackingMessages.events;
  const message = Object.hasOwn(messages, description) ? messages[description] : undefined;
  return message ? t(message.key as MessageKey, message.variables) : description;
}

/** A placeholder number, such as 123456789: no carrier will ever know it, and only the owner can correct it. */
export const PLACEHOLDER_NUMBER = 'carrier:placeholder_number';
/** A number the parcel's carrier does not issue, such as one whose carrier was chosen by hand. */
export const REFUSED_NUMBER = 'carrier:refused_number';

/**
 * A number its carrier still did not know two days after it first said so, with nothing else answering for it: Peek
 * stopped waiting, though it still looks now and then, and its first scan clears this.
 */
export const NUMBER_UNKNOWN = 'carrier:number_unknown';

/**
 * The same for a number its carrier holds but shows no tracking for (the scraper's `tracking_withheld`, as ORLEN Paczka's
 * error 1004): worded for a carrier that knows the number.
 */
export const TRACKING_WITHHELD = 'carrier:tracking_withheld';

/** Whether Peek stopped waiting for the parcel's carrier to know or show its number (NUMBER_UNKNOWN, TRACKING_WITHHELD). */
export function stoppedWaiting(error: unknown): boolean {
  return error === NUMBER_UNKNOWN || error === TRACKING_WITHHELD;
}

/**
 * Whether only the owner can make the number trackable: a placeholder, one its carrier does not issue, or one its carrier
 * has not known, or shown, for two days.
 */
export function numberToCheck(error: string | null | undefined): boolean {
  return error === PLACEHOLDER_NUMBER || error === REFUSED_NUMBER || stoppedWaiting(error);
}

/** The failures' copy for a carrier the catalog gives no page: none sends the reader to its website. */
const NO_WEBSITE_FAILURES: Readonly<Record<string, MessageKey>> = {
  'detail.trackingUnavailable': 'detail.trackingUnavailableNoWebsite',
  'tracking.failure.challenge': 'tracking.failure.challengeNoWebsite',
  'tracking.failure.input': 'tracking.failure.inputNoWebsite',
};

/**
 * Only stable service codes select specific copy; diagnostics never reach the UI. `website` is false for a carrier the
 * catalog gives no page (carrierHasWebsite).
 */
export function trackingFailureMessage(error: string | undefined, t: Translate, website = true): string {
  const kind = error?.startsWith('carrier:') ? error.slice('carrier:'.length) : '';
  const messages: Record<string, string> = trackingMessages.failures;
  const key = Object.hasOwn(messages, kind) ? messages[kind] : 'detail.trackingUnavailable';
  return t((website ? key : NO_WEBSITE_FAILURES[key] ?? key) as MessageKey);
}

/** The local day an estimate falls on, at midnight: a date's own, or a time's on this device's clock. */
export function estimateDay(value: string): Date | null {
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value.trim());
  if (!match) return null;
  const day = /T\d{2}:\d{2}/.test(value) && Number.isFinite(Date.parse(value)) ? new Date(value) : new Date(`${match[1]}T00:00:00`);
  if (!Number.isFinite(day.getTime())) return null;
  day.setHours(0, 0, 0, 0);
  return day;
}

function startOfToday(now: number): Date {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return today;
}

/** The first and last day of a window that spans more than one. */
function windowDays(from: string | undefined, to: string): { first: Date; last: Date } | null {
  const [first, last] = [from ? estimateDay(from) : null, estimateDay(to)];
  return first && last && first < last ? { first, last } : null;
}

/** The days an estimate names, from first to last: the same day twice when it names one. */
export function estimateDays(from: string | undefined, to: string): { first: Date; last: Date } | null {
  const day = estimateDay(to);
  return windowDays(from, to) ?? (day && { first: day, last: day });
}

/** Whether the window of several days an estimate gives has begun: the parcel may come any day until its last. */
export function deliveryWindowOpen(from: string | undefined, to: string, now = Date.now()): boolean {
  const days = windowDays(from, to);
  return !!days && days.first <= startOfToday(now);
}

/**
 * A window between two days, or within one day, which it names once: "Tue 5 Mar, 10:00–14:00". Once its first day has
 * passed, both ends are dated, as the carrier gave them: "Wed 4 Nov – Fri 6 Nov", "Wed 4 Nov, 16:00 – Fri 6 Nov, 10:00".
 */
export function localizedDeliveryWindow(from: string | undefined, to: string, t: Translate, languageTag: string, now = Date.now(), use24HourTime = true): string {
  const end = localizedExpectedDelivery(to, t, languageTag, now, use24HourTime);
  if (!from || !Number.isFinite(Date.parse(from)) || !Number.isFinite(Date.parse(to)) || Date.parse(from) >= Date.parse(to)) return end;
  const timed = (value: string) => /T\d{2}:\d{2}/.test(value);
  const [first, last] = [new Date(from), new Date(to)];
  if (timed(from) && timed(to) && first.toDateString() === last.toDateString()) {
    const times = [first, last].map((date) => localizedClockTime(date, languageTag, use24HourTime));
    return dayAndTime(localizedDeliveryDate(first, t, languageTag, now), times.join('–'), languageTag);
  }
  const days = windowDays(from, to);
  if (days && days.first < startOfToday(now)) {
    const dated = (value: string, date: Date, day: Date) => timed(value)
      ? localizedCalendarDateTime(date, languageTag, use24HourTime, now) : localizedCalendarDate(day, languageTag, now);
    return `${dated(from, first, days.first)} – ${dated(to, last, days.last)}`;
  }
  return `${localizedExpectedDelivery(from, t, languageTag, now, use24HourTime)} – ${end}`;
}

/**
 * An estimate as short as a card writes it. A window of several days reads whole until it begins, then by the day it
 * ends, since the parcel may come any day until then: "by Fri 6 Nov". The parcel's page gives the whole window.
 */
export function localizedDeliveryEstimate(from: string | undefined, to: string, t: Translate, languageTag: string, now = Date.now(), use24HourTime = true): string {
  const days = windowDays(from, to);
  const today = startOfToday(now);
  if (!days || days.first > today || days.last < today) return localizedDeliveryWindow(from, to, t, languageTag, now, use24HourTime);
  if (days.last.getTime() === today.getTime()) return t('time.today');
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  return days.last.getTime() === tomorrow.getTime() ? t('parcel.byTomorrow')
    : t('parcel.byDate', { date: localizedCalendarDate(days.last, languageTag, now) });
}

/**
 * The estimate as a list's line gives it, which says it is expected: "expected today". A bare day would read as the
 * day the parcel came, as a delivered one's does.
 */
export function localizedExpectedDay(from: string | undefined, to: string, t: Translate, languageTag: string, now = Date.now(), use24HourTime = true): string {
  return t('parcel.expectedDay', { date: localizedDeliveryEstimate(from, to, t, languageTag, now, use24HourTime) });
}
