import type { TrackingEvent } from '../types';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** A day on this device's calendar, as the server writes days: "2026-11-24". */
export function isoDay(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** A YYYY-MM-DD day as the start of that day on the reader's calendar, or null when it is no such day. */
function calendarDay(value: string): Date | null {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!dateOnly) return null;
  const year = Number(dateOnly[1]);
  const month = Number(dateOnly[2]) - 1;
  const day = Number(dateOnly[3]);
  const parsed = new Date(year, month, day);
  return parsed.getFullYear() === year &&
    parsed.getMonth() === month &&
    parsed.getDate() === day
    ? parsed
    : null;
}

function parseDeliveryDate(value: string): Date | null {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return calendarDay(trimmed);
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * When a scan happened, on the reader's calendar. A scan the carrier dated by
 * its day alone is that day, with no time (`timed` false): its `occurredAt`
 * only puts it in order. So is a status Peek saw at a check with no time from
 * the carrier (`observed`), on the check's day: the check's time is not the scan's.
 */
export function scanDate(event: Pick<TrackingEvent, 'occurredAt' | 'day' | 'observed'>): { date: Date; timed: boolean } | null {
  const day = event.day ? calendarDay(event.day) : null;
  if (day) return { date: day, timed: false };
  const date = new Date(event.occurredAt);
  if (Number.isNaN(date.getTime())) return null;
  return event.observed ? { date: new Date(date.getFullYear(), date.getMonth(), date.getDate()), timed: false } : { date, timed: true };
}

const languages = new Map<string, string>();
/** The language of a tag: "zh" for "zh-CN". */
function languageOf(languageTag: string): string {
  let language = languages.get(languageTag);
  if (!language) languages.set(languageTag, language = new Intl.Locale(languageTag).language);
  return language;
}

type ZonedOptions = Intl.DateTimeFormatOptions & { timeZone: string };
const dateFormats = new Map<string, Intl.DateTimeFormat>();
/** More than a reader's screens ask for; a server that writes in every reader's language and zone starts over past it. */
const DATE_FORMATS_KEPT = 100;

/**
 * The formatter for these options, made once: making one takes many times what writing a date with it does, and a list
 * of parcels writes hundreds. It is asked for by zone, never for the device's own: see `onReadersClock`.
 */
function dateFormat(languageTag: string, options: ZonedOptions): Intl.DateTimeFormat {
  const key = `${languageTag} ${JSON.stringify(options)}`;
  let format = dateFormats.get(key);
  if (!format) {
    if (dateFormats.size >= DATE_FORMATS_KEPT) dateFormats.clear();
    dateFormats.set(key, format = new Intl.DateTimeFormat(languageTag, options));
  }
  return format;
}

/**
 * The date and time the reader's clock shows at `date`, as that same date and time in UTC, for a formatter of UTC. One
 * made for the device's own zone would keep to it after the reader has landed in another.
 */
function onReadersClock(date: Date): Date {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes()));
}

const zoneNames = new Map<string, string>();

/**
 * The zone scan times are shown in, the reader's own unless `timeZone` names another, as the language names it all
 * year round: "Central European Time", not its summer or winter name nor an offset that changes between them. An
 * engine without such names gives the zone's id ("America/New York").
 */
export function timeZoneName(languageTag: string, timeZone?: string): string {
  const zone = timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone;
  const key = `${languageTag}|${zone}`;
  let name = zoneNames.get(key);
  if (name === undefined) {
    try {
      name = new Intl.DateTimeFormat(languageTag, { timeZone: zone, timeZoneName: 'longGeneric' })
        .formatToParts(new Date()).find((part) => part.type === 'timeZoneName')?.value;
    } catch {
      // An engine without generic zone names refuses the option.
    }
    name ||= zone.replaceAll('_', ' ');
    zoneNames.set(key, name);
  }
  return name;
}

function isSameCalendarDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

/** Friendly relative time: "just now", "12 min ago", "3 h ago", "2 d ago". */
export function relativeTime(iso: string, now: number = Date.now()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diff = now - then;
  if (diff < MINUTE) return 'just now';
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)} min ago`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)} h ago`;
  if (diff < 7 * DAY) return `${Math.floor(diff / DAY)} d ago`;
  return formatDate(iso);
}

/** Swiss-style date: 24.12.2025 */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}

/** Swiss-style date and time: 24.12.2025, 14:05 */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${formatDate(iso)}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Friendly expected-delivery date: "yesterday", "today", "tomorrow", or 24.12.2025. */
export function formatExpectedDelivery(
  value: string,
  now: number = Date.now(),
): string {
  const deliveryWindow = /^(\d{4}-\d{2}-\d{2})[ T]+(\d{2}:\d{2})(?:[–-](\d{2}:\d{2}))?$/.exec(
    value.trim(),
  );
  if (deliveryWindow) {
    const day = formatExpectedDelivery(deliveryWindow[1], now);
    const window = deliveryWindow[3]
      ? `${deliveryWindow[2]}–${deliveryWindow[3]}`
      : deliveryWindow[2];
    return `${day}, ${window}`;
  }

  const expected = parseDeliveryDate(value);
  if (!expected) return value;

  const today = new Date(now);
  if (isSameCalendarDay(expected, today)) return 'today';

  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  if (isSameCalendarDay(expected, yesterday)) return 'yesterday';

  const tomorrow = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + 1,
  );
  if (isSameCalendarDay(expected, tomorrow)) return 'tomorrow';

  const pad = (x: number) => String(x).padStart(2, '0');
  return `${pad(expected.getDate())}.${pad(expected.getMonth() + 1)}.${expected.getFullYear()}`;
}

/** How many days from today a short date may stand in another year and still go without it. */
const NEAR_DAYS = 31;

/**
 * Whether a short date needs its year: only one in another calendar year and more than a month from today, past or
 * future. "Sun 28 Dec" read on 3 January stays short, and so does an estimate for 2 January read on 28 December. The
 * iPhone and Android apps follow the same rule.
 */
export function dateShowsYear(date: Date, now: number = Date.now()): boolean {
  const today = new Date(now);
  if (date.getFullYear() === today.getFullYear()) return false;
  // Whole calendar days between the two, counted on the reader's calendar, whatever its clock changes.
  const day = (value: Date) => Date.UTC(value.getFullYear(), value.getMonth(), value.getDate());
  return Math.abs(day(date) - day(today)) / 86_400_000 > NEAR_DAYS;
}

/** How a language writes the first of a month, where a bare "1" reads as a mistake: "1er janvier", "1º de janeiro". */
const FIRST_OF_MONTH: Record<string, string> = { fr: '1er', 'pt-BR': '1º' };

/** A day and its month as Intl writes them ("1 janvier 2027"), with the first of the month as the language says it. */
export function firstOfMonth(written: string, languageTag: string): string {
  const first = FIRST_OF_MONTH[languageTag] ?? FIRST_OF_MONTH[languageOf(languageTag)];
  return first ? written.replace(/(?<!\d)1(?= \p{L})/u, first) : written;
}

/**
 * Compact calendar dates with explicit weekdays and months: "Sat 12 Sep", "Sa 12. Sept", "sam 12 sept", and the year
 * after them when it is needed (`dateShowsYear`): "Sat 12 Sep 2025". Names keep the language's own case, since the date
 * often sits mid-sentence ("Livré le sam 12 sept"), and the day keeps the period German writes after it. Chinese writes
 * its own, the year first: "9月12日周六", "2025年9月12日周六". Without the weekday (`weekday: false`): "12 Sep", "12. Sept", "9月12日".
 */
export function localizedCalendarDate(date: Date, languageTag: string, now: number = Date.now(), { weekday = true } = {}): string {
  const withYear = dateShowsYear(date, now);
  const language = languageOf(languageTag);
  const options: ZonedOptions = { ...(weekday && { weekday: 'short' }), day: 'numeric', month: 'short', timeZone: 'UTC' };
  if (language === 'zh') return dateFormat(language, { ...options, ...(withYear && { year: 'numeric' }) }).format(onReadersClock(date));
  const parts = dateFormat(language, options).formatToParts(onReadersClock(date));
  const index = (type: Intl.DateTimeFormatPartTypes) => parts.findIndex((entry) => entry.type === type);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts[index(type)]!.value.replaceAll('.', '');
  const dayPeriod = parts[index('day') + 1]?.value.startsWith('.') ? '.' : '';
  const day = firstOfMonth(`${part('day')}${dayPeriod} ${part('month')}`, languageTag);
  return `${weekday ? `${part('weekday')} ` : ''}${day}${withYear ? ` ${date.getFullYear()}` : ''}`;
}

/** A day and a time on it: "tomorrow, 09:00–12:00". Chinese runs them together with a space: "明天 09:00–12:00". */
export function dayAndTime(day: string, time: string, languageTag: string): string {
  return languageOf(languageTag) === 'zh' ? `${day} ${time}` : `${day}, ${time}`;
}

/** Sentences one after another. Chinese sets no space after its own full stop or question mark. */
export function sentences(...parts: readonly (string | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ').replace(/(?<=[。？！]) /g, '');
}

/** A line as a sentence, with the full stop of its language unless it ends one already. */
export function ended(line: string, languageTag: string): string {
  return /[.!?…。！？]$/.test(line) ? line : `${line}${languageTag.startsWith('zh') ? '。' : '.'}`;
}

/** Names as a list in the reader's language: "DHL, UPS and DPD". Chinese sets its "and" and "or" off from Latin names. */
export function nameList(names: readonly string[], languageTag: string, type: 'conjunction' | 'disjunction' = 'conjunction'): string {
  return new Intl.ListFormat(languageTag, { type }).formatToParts(names).map(({ type: part, value }, index, all) => {
    if (part === 'element' || !/^\p{Script=Han}$/u.test(value)) return value;
    const before = /[\p{Script=Latin}\d]$/u.test(all[index - 1]?.value ?? '');
    const after = /^[\p{Script=Latin}\d]/u.test(all[index + 1]?.value ?? '');
    return `${before ? ' ' : ''}${value}${after ? ' ' : ''}`;
  }).join('');
}

/**
 * Hours and minutes on the reader's clock: "16:51", or "4:51 PM" on a 12-hour one. English writes AM and PM in
 * capitals in every region, as the iPhone and Android apps do.
 */
export function localizedClockTime(date: Date, languageTag: string, use24HourTime = true, timeZone?: string): string {
  const time = dateFormat(languageTag, {
    hour: use24HourTime ? '2-digit' : 'numeric',
    minute: '2-digit',
    hourCycle: use24HourTime ? 'h23' : 'h12',
    timeZone: timeZone ?? 'UTC',
  }).format(timeZone ? date : onReadersClock(date));
  return use24HourTime || languageOf(languageTag) !== 'en' ? time : time.toUpperCase();
}

export function localizedCalendarDateTime(date: Date, languageTag: string, use24HourTime = true, now: number = Date.now()): string {
  return dayAndTime(localizedCalendarDate(date, languageTag, now), localizedClockTime(date, languageTag, use24HourTime), languageTag);
}

/**
 * A date in full, as a desktop's tooltip gives it: weekday, day, month and year in the language's own long form, then
 * the time on the reader's clock when there is one: "Thursday, 28 November 2024, 14:32", "Donnerstag, 28. November
 * 2024, 14:32", "2024年11月28日星期四 14:32".
 */
export function localizedFullDate(date: Date, languageTag: string, time?: { use24HourTime: boolean }): string {
  const day = firstOfMonth(dateFormat(languageTag, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(onReadersClock(date)), languageTag);
  return time ? dayAndTime(day, localizedClockTime(date, languageTag, time.use24HourTime), languageTag) : day;
}

/** Days from one to another in full, each whole ("Thursday, 26 November 2026 – Friday, 27 November 2026"), or one day once. */
export function localizedFullDays(first: Date, last: Date, languageTag: string): string {
  const [from, to] = [localizedFullDate(first, languageTag), localizedFullDate(last, languageTag)];
  return from === to ? from : `${from} – ${to}`;
}
