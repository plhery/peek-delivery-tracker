import { deliveryWallClock, estimateDay, type MessageKey, type Translate } from './messages';
import { localizedCalendarDate } from './format';
import { accountChoice } from './accountChoice';
import type { ApiAuth } from './apiClient';
import { saveShowPeekAi } from '../store/notificationPreferences';
import { currentEvent } from './stages';
import type { ParcelWithEvents, PeekAi } from '../types';

/**
 * Peek AI: Peek's own estimate of when a parcel will come, which the server gives only on a strong hint
 * (src/server/peekAi.ts). It is always named as Peek's, never the carrier's.
 */

/** Whether this browser shows Peek AI: "off", or nothing for on. */
export const SHOW_PEEK_AI_STORAGE_KEY = 'deliveryTrackerShowPeekAi';
/** Set while a choice made here has not been saved to the account. */
export const SHOW_PEEK_AI_UNSAVED_KEY = 'deliveryTrackerShowPeekAiUnsaved';

const choice = accountChoice({ storageKey: SHOW_PEEK_AI_STORAGE_KEY, unsavedKey: SHOW_PEEK_AI_UNSAVED_KEY, field: 'showPeekAi', save: saveShowPeekAi });

/** Whether cards and pages show Peek AI's estimates. */
export const useShowPeekAi: () => boolean = choice.useValue;

/** The choice with its switch; an account's follows it to its other devices. */
export const useShowPeekAiChoice: (auth: ApiAuth | undefined) => [boolean, (enabled: boolean) => void] = choice.useChoice;

const pad = (value: number) => String(value).padStart(2, '0');
/** A day on this device's calendar, as the server writes days: "2026-11-24". */
function isoDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
/** The day a time with its offset names, on its own clock: "2026-11-24T08:12:00+01:00" is the 24th. */
const dayOf = (iso: string | undefined) => iso?.slice(0, 10);
/** A day the server wrote, as a date on this device's calendar. */
function dateOf(day: string): Date {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year!, month! - 1, date!);
}
function addDays(day: string, days: number): string {
  const date = dateOf(day);
  date.setDate(date.getDate() + days);
  return isoDay(date);
}

/**
 * Peek AI's estimate while it still holds: none from the moment the server gives (`ends_at`), whatever this device's
 * zone, else once its day or hour has passed on this device's clock. A page left open, or kept for a while without a
 * connection, would otherwise go on saying it.
 */
export function currentPeekAi(ai: PeekAi | undefined, now = Date.now()): PeekAi | null {
  if (!ai) return null;
  const ends = ai.ends_at ? Date.parse(ai.ends_at) : NaN;
  if (Number.isFinite(ends)) return now < ends ? ai : null;
  const today = isoDay(new Date(now));
  if (ai.says === 'not_today') return (ai.carrier_day ?? dayOf(ai.out_since)) === today ? ai : null;
  if (ai.says === 'by_time') {
    if (dayOf(ai.out_since) !== today || !ai.time) return null;
    const at = new Date(now);
    return `${pad(at.getHours())}:${pad(at.getMinutes())}` < ai.time ? ai : null;
  }
  // Earlier than the carrier's date holds until that date comes; a doubt on it, until it has passed; the other days,
  // until their own has.
  if (ai.says === 'sooner') return !ai.carrier_day || ai.carrier_day > today ? ai : null;
  if (ai.says === 'later') return ai.carrier_day && ai.carrier_day >= today ? ai : null;
  return !ai.day || ai.day >= today ? ai : null;
}

/** Stages after which a parcel is no longer on its way to the door, as the server has them (peekAi.ts). */
const NOT_DUE: ReadonlySet<string> = new Set(['delivered', 'returned', 'ready_for_pickup', 'failed_attempt']);

/**
 * Peek AI's estimate for a parcel while it holds, and while the parcel is still on its way: a copy kept from before a
 * scan that delivered it, or an archived parcel, says none.
 */
export function parcelPeekAi(parcel: Pick<ParcelWithEvents, 'peekAi' | 'events' | 'returnHeld' | 'archivedAt'>, now = Date.now()): PeekAi | null {
  const stage = currentEvent(parcel.events, parcel.returnHeld)?.stage;
  if (parcel.archivedAt || (stage && NOT_DUE.has(stage))) return null;
  return currentPeekAi(parcel.peekAi, now);
}

/**
 * Whether Peek AI doubts the carrier's date ("maybe later"). The date stays where it is, with Peek AI's "?" after it
 * (`PeekAiDoubt`), where its other estimates are words after its name; the parcel's page says how often such a date
 * was missed.
 */
export const peekAiDoubts = (ai: PeekAi | null | undefined): boolean => ai?.says === 'later';

/** How the reader writes dates and times. */
export interface PeekAiWording {
  t: Translate;
  languageTag: string;
  use24HourTime: boolean;
  now?: number;
}

/** A wall clock Peek AI names ("15:30"), or the hour on a time it gives with its offset, as the reader writes times. */
const clock = (value: string, { languageTag, use24HourTime }: PeekAiWording) =>
  deliveryWallClock(value.length > 5 ? value.slice(11, 16) : value, languageTag, use24HourTime);
const calendar = (day: string, { languageTag, now }: PeekAiWording) => localizedCalendarDate(dateOf(day), languageTag, now);

/**
 * The day Peek AI finds likeliest, in the words that follow a claim: "most likely tomorrow", "most likely Thu 17 Dec",
 * or "most likely that day" when it is the very day the claim names. None for an hour or "not today", and none once
 * the day has passed on this device's calendar.
 */
export function peekAiLikely(ai: PeekAi, wording: PeekAiWording): string | null {
  const { t, now = Date.now() } = wording;
  if (!ai.likely_day || ai.says === 'not_today' || ai.says === 'by_time') return null;
  const today = isoDay(new Date(now));
  if (ai.likely_day < today) return null;
  if (ai.says === 'by_day' && ai.likely_day === ai.day) return t('peekAi.likely.thatDay');
  if (ai.likely_day === today) return t('peekAi.likely.today');
  if (ai.likely_day === addDays(today, 1)) return t('peekAi.likely.tomorrow');
  return t('peekAi.likely.day', { date: calendar(ai.likely_day, wording) });
}

/** The claims that name no day of their own: a card has the room to add the likeliest one to them. */
const WIDE: ReadonlySet<PeekAi['says']> = new Set(['this_week', 'by_end_of_next_week', 'sooner']);

/** The likeliest day as a card adds it: after a week or "maybe sooner", never after a day or an hour. */
export function peekAiCardLikely(ai: PeekAi, wording: PeekAiWording): string | null {
  return WIDE.has(ai.says) ? peekAiLikely(ai, wording) : null;
}

/**
 * The few words after the name on a card: "unlikely" beside the carrier's date when it says today (`estimate`, the
 * carrier's estimate the card shows), "not today" where Peek AI stands alone, else what it expects ("by 16:00", "by Thu
 * 26 Nov"), with the likeliest day after a week ("by end of next week, most likely Thu 3 Dec").
 */
export function peekAiCardWords(ai: PeekAi, estimate: string | null, wording: PeekAiWording): string {
  const { t } = wording;
  const words = cardWords(ai, estimate, wording);
  const likely = peekAiCardLikely(ai, wording);
  return likely ? t('peekAi.likely.with', { words, likely }) : words;
}

function cardWords(ai: PeekAi, estimate: string | null, wording: PeekAiWording): string {
  const { t, now = Date.now() } = wording;
  switch (ai.says) {
    case 'not_today': {
      const day = estimate ? estimateDay(estimate) : null;
      return t(day && isoDay(day) === isoDay(new Date(now)) ? 'peekAi.card.unlikely' : 'peekAi.card.notToday');
    }
    case 'by_time': return t('peekAi.card.byTime', { time: clock(ai.time ?? '', wording) });
    case 'by_day': return ai.day ? t('peekAi.card.byDay', { date: calendar(ai.day, wording) }) : t('peekAi.card.todayOrTomorrow');
    case 'today_or_tomorrow': return t('peekAi.card.todayOrTomorrow');
    case 'this_week': return t('peekAi.card.thisWeek');
    case 'by_end_of_next_week': return t('peekAi.card.byEndOfNextWeek');
    case 'sooner': return t('peekAi.card.sooner');
    case 'later': return t('peekAi.card.later');
  }
}

/**
 * What Peek AI says on the parcel's page, after its name: "today is unlikely", "maybe sooner, from tomorrow", and
 * with its likeliest day, "likely by the end of next week, most likely Thu 3 Dec". Sooner names the likeliest day in
 * place of the first one.
 */
export function peekAiClaim(ai: PeekAi, wording: PeekAiWording): string {
  const { t } = wording;
  const likely = peekAiLikely(ai, wording);
  if (!likely) return claimWords(ai, wording);
  return t('peekAi.likely.with', { words: ai.says === 'sooner' ? t('peekAi.claim.sooner') : claimWords(ai, wording), likely });
}

function claimWords(ai: PeekAi, wording: PeekAiWording): string {
  const { t, now = Date.now() } = wording;
  switch (ai.says) {
    case 'not_today': return t('peekAi.claim.notToday');
    case 'by_time': return t('peekAi.claim.byTime', { time: clock(ai.time ?? '', wording) });
    case 'by_day': return ai.day ? t('peekAi.claim.byDay', { date: calendar(ai.day, wording) }) : t('peekAi.claim.todayOrTomorrow');
    case 'today_or_tomorrow': return t('peekAi.claim.todayOrTomorrow');
    case 'this_week': return t('peekAi.claim.thisWeek');
    case 'by_end_of_next_week': return t('peekAi.claim.byEndOfNextWeek');
    case 'sooner': {
      const today = isoDay(new Date(now));
      // A copy kept since its first day has gone by names no day.
      if (!ai.day || ai.day < today) return t('peekAi.claim.sooner');
      return ai.day === addDays(today, 1) ? t('peekAi.claim.soonerTomorrow') : t('peekAi.claim.soonerFrom', { date: calendar(ai.day, wording) });
    }
    case 'later': return t('peekAi.claim.later');
  }
}

/** The claim as a heading: "Today is unlikely". */
export function peekAiHeading(ai: PeekAi, wording: PeekAiWording): string {
  const claim = peekAiClaim(ai, wording);
  return claim.charAt(0).toLocaleUpperCase(wording.languageTag) + claim.slice(1);
}

/**
 * What the carrier says, under Peek AI's heading in its sheet: "DPD says today", "UPS gives no date". A parcel still out
 * late is one the carrier set out to deliver today.
 */
export function peekAiCarrierWord(ai: PeekAi, carrier: string, estimate: string | null, wording: PeekAiWording): string {
  const { t } = wording;
  if (ai.why === 'missed_date') return t('peekAi.carrier.wasDue', { carrier });
  if (ai.why === 'out_for_delivery') return t('peekAi.carrier.noHour', { carrier });
  if (ai.why === 'no_out_for_delivery' || ai.why === 'late_out') return t('peekAi.carrier.saysToday', { carrier });
  // A doubt is on the date the page gives, in the page's own words; a copy kept without one names the day doubted.
  if (ai.carrier_day && (ai.why === 'ahead' || (ai.says === 'later' && !estimate))) return t('peekAi.carrier.saysDate', { carrier, date: calendar(ai.carrier_day, wording) });
  return estimate ? t('peekAi.carrier.saysDate', { carrier, date: estimate }) : t('peekAi.carrier.noDate', { carrier });
}

/**
 * How long ago, in words that sit in a sentence: "5 hours ago", "yesterday", "2 days ago", by the calendar on this
 * device once a day has passed.
 */
function ago(iso: string, languageTag: string, now: number): string {
  const format = new Intl.RelativeTimeFormat(languageTag, { numeric: 'auto' });
  const then = new Date(iso);
  const hours = Math.floor((now - then.getTime()) / 3_600_000);
  if (hours < 1) return format.format(-Math.max(1, Math.floor((now - then.getTime()) / 60_000)), 'minute');
  if (hours < 24) return format.format(-hours, 'hour');
  const days = Math.round((dateOf(isoDay(new Date(now))).getTime() - dateOf(isoDay(then)).getTime()) / 86_400_000);
  return days < 14 ? format.format(-days, 'day') : format.format(-Math.floor(days / 7), 'week');
}

const LAST: Record<NonNullable<PeekAi['last']>['kind'], MessageKey> = {
  depot: 'peekAi.last.depot', customs: 'peekAi.last.customs', country: 'peekAi.last.country', scan: 'peekAi.last.scan',
};

/** With no carrier date, the last step the parcel took, after the sentence before it. */
function withLastStep(first: string, ai: PeekAi, { t, languageTag, now = Date.now() }: PeekAiWording): string {
  if (!ai.last) return first;
  const step = t(LAST[ai.last.kind], { ago: ago(ai.last.at, languageTag, now) });
  return new Intl.Locale(languageTag).language === 'zh' ? `${first}${step}` : `${first} ${step}`;
}

/** Why Peek AI thinks so, about this parcel, in a line under its card: one or two sentences. */
export function peekAiWhy(ai: PeekAi, carrier: string, wording: PeekAiWording): string {
  const { t } = wording;
  switch (ai.why) {
    case 'no_out_for_delivery': return t('peekAi.why.noOutForDelivery', { carrier });
    case 'out_for_delivery': return t('peekAi.why.outForDelivery', { carrier, time: clock(ai.out_since ?? '', wording) });
    case 'late_out': return t('peekAi.why.lateOut', { carrier });
    case 'missed_date': return t('peekAi.why.missedDate', { carrier });
    case 'ahead': return t('peekAi.why.ahead', { carrier, date: ai.carrier_day ? calendar(ai.carrier_day, wording) : '' });
    case 'no_date': return withLastStep(t('peekAi.why.noDate', { carrier }), ai, wording);
    // A doubt says how often such a date was missed, here and not only in the sheet: the figure is what it has to say.
    case 'label': return t('peekAi.why.label', { carrier, n: timesInTen(ai.sure) });
    case 'behind': return t('peekAi.why.behind', { carrier, date: ai.carrier_day ? calendar(ai.carrier_day, wording) : '', n: timesInTen(ai.sure) });
  }
}

/**
 * The sheet's Why: what Peek AI goes by, the parcels Peek has followed that were like this one, under the carrier's word
 * the sheet shows above it, with about how many it stands on when the server says (`parcels_about`): "thousands of
 * parcels", never the number. Out for delivery, the carrier's usual hour for rounds that left before `start_before` is
 * the reason; the hour this one went out comes after.
 */
export function peekAiReason(ai: PeekAi, carrier: string, wording: PeekAiWording): string {
  const { t } = wording;
  const about = ai.parcels_about;
  if (about) {
    switch (ai.why) {
      case 'no_out_for_delivery': return t(`peekAi.counted.noOutForDelivery.${about}`);
      case 'out_for_delivery':
        if (!ai.start_before) break;
        return t(`peekAi.counted.outForDelivery.${about}`, {
          carrier, start: clock(ai.start_before, wording), time: clock(ai.time ?? '', wording), since: clock(ai.out_since ?? '', wording),
        });
      case 'late_out': return t(`peekAi.counted.lateOut.${about}`);
      case 'ahead': return t(`peekAi.counted.ahead.${about}`);
      case 'no_date': return withLastStep(t(`peekAi.counted.noDate.${about}`), ai, wording);
      case 'label': return t(`peekAi.counted.label.${about}`, { carrier });
      case 'behind': return t(`peekAi.counted.behind.${about}`);
      case 'missed_date': break;
    }
  }
  switch (ai.why) {
    case 'no_out_for_delivery': return t('peekAi.reason.noOutForDelivery');
    case 'out_for_delivery': return t('peekAi.reason.outForDelivery', { carrier, time: clock(ai.time ?? '', wording), since: clock(ai.out_since ?? '', wording) });
    case 'late_out': return t('peekAi.reason.lateOut');
    case 'missed_date': return t('peekAi.reason.missedDate');
    case 'ahead': return t('peekAi.reason.ahead');
    case 'no_date': return withLastStep(t('peekAi.reason.noDate'), ai, wording);
    case 'label': return t('peekAi.reason.label', { carrier });
    case 'behind': return t('peekAi.reason.behind');
  }
}

/** A share as times in 10, rounded down so it never says more than it was. */
function timesInTen(share: number): number {
  return Math.min(9, Math.max(1, Math.floor(share * 10 + 1e-9)));
}

/**
 * How often Peek AI was right on parcels like this one: "Right 8 times in 10 at this hour.", and after it how often
 * its likeliest day was the day, while the sheet names one: "Its most likely day is right 5 times in 10." A doubt
 * says how often such parcels came after their carrier's date, which is all it claims.
 *
 * The call holds whenever its likeliest day does, so where that day was right at least as often, it says that alone:
 * the call's own record, measured on every parcel it is made for, would read as less sure than one day within it.
 */
export function peekAiRecord(ai: PeekAi, wording: PeekAiWording): string {
  const { t, languageTag } = wording;
  const record = t(ai.says === 'later' ? 'peekAi.sure.later' : ai.says === 'not_today' ? 'peekAi.sure.hour' : 'peekAi.sure.parcels', { n: timesInTen(ai.sure) });
  if (ai.likely_sure === undefined || !peekAiLikely(ai, wording)) return record;
  const likely = t('peekAi.sure.likely', { n: timesInTen(ai.likely_sure) });
  if (timesInTen(ai.likely_sure) >= timesInTen(ai.sure)) return likely;
  return new Intl.Locale(languageTag).language === 'zh' ? `${record}${likely}` : `${record} ${likely}`;
}

/** One cell of the sheet's strip: a day or two hours, how likely, and whether it is the carrier's date or has passed. */
export interface PeekAiCell {
  key: string;
  /** The small line: a weekday, or nothing for hours. */
  over: string;
  /** The bold line: the day of the month, or the hour. */
  main: string;
  /** Its chance: the day's, or its two hours' share of the carrier's deliveries. */
  chance: number;
  /** How strongly it is shaded, from 0 (no shade) to 4 (the likeliest): `peekAiShades`. */
  level: number;
  carrier: boolean;
  past: boolean;
}

/** Under this chance a cell has no shade: a day or two hours that seldom see a delivery. */
const UNSHADED_BELOW = 0.03;

/**
 * Each cell's shade, from its chance against the likeliest cell still to come: 4 at 85 % of it or more (the likeliest),
 * 3 from 55 %, 2 from 25 %, 1 below that, and none under 3 in 100. Four steps a reader tells apart at a glance.
 * Days and hours gone by are unshaded: the parcel did not come in them.
 */
export function peekAiShades(cells: ReadonlyArray<{ chance: number; past: boolean }>): number[] {
  const top = Math.max(0, ...cells.filter((cell) => !cell.past).map((cell) => cell.chance));
  return cells.map(({ chance, past }) => past || chance < UNSHADED_BELOW || top <= 0 ? 0
    : chance >= 0.85 * top ? 4 : chance >= 0.55 * top ? 3 : chance >= 0.25 * top ? 2 : 1);
}

/**
 * The strip as a screen reader says it, which its shades and ring show: the shaded cells still to come, likeliest
 * first, then the carrier's, "Days, likeliest first: Thu 26, Wed 25, Fri 27. DPD’s date: Fri 27".
 */
export function peekAiStripSpoken(strip: { kind: 'days' | 'hours'; cells: PeekAiCell[] }, carrier: string, { t, languageTag }: PeekAiWording): string {
  const named = (cell: PeekAiCell) => [cell.over, cell.main].filter(Boolean).join(' ');
  // A stable sort: cells as likely as each other keep their order in time.
  const ranked = strip.cells.filter((cell) => cell.level > 0).sort((a, b) => b.chance - a.chance).map(named);
  const ringed = strip.cells.find((cell) => cell.carrier);
  return [
    ranked.length ? `${t(strip.kind === 'hours' ? 'peekAi.sheet.hoursByChance' : 'peekAi.sheet.daysByChance')}: ${new Intl.ListFormat(languageTag, { style: 'short', type: 'unit' }).format(ranked)}` : '',
    ringed ? `${t('peekAi.sheet.carrierDate', { carrier })}: ${named(ringed)}` : '',
  ].filter(Boolean).join('. ');
}

/**
 * The hour `now` is, its minutes as a fraction, on the clock a time states by its offset ("…T08:12:00+01:00"), the
 * clock Peek AI gives its hours on; on this device's clock for a time that states none ("Z", "-00:00").
 */
function hourOn(stated: string | undefined, now: number): number {
  const offset = /T[\d:.]+([+-])(\d{2}):?(\d{2})$/.exec(stated ?? '');
  if (!offset || (offset[1] === '-' && offset[2] === '00' && offset[3] === '00')) {
    const at = new Date(now);
    return at.getHours() + at.getMinutes() / 60;
  }
  const at = new Date(now + (offset[1] === '-' ? -1 : 1) * (Number(offset[2]) * 60 + Number(offset[3])) * 60_000);
  return at.getUTCHours() + at.getUTCMinutes() / 60;
}

/**
 * Days shaded by their chance, the carrier's date ringed, a day gone by on this device's calendar faded and unshaded;
 * or, out for delivery, two hours to a cell, the ones gone by on the parcel's clock (`hourOn`) faded and unshaded.
 */
export function peekAiStrip(ai: PeekAi, wording: PeekAiWording): { kind: 'days' | 'hours'; cells: PeekAiCell[] } | null {
  const { languageTag, use24HourTime, now = Date.now() } = wording;
  const shaded = (cells: Array<Omit<PeekAiCell, 'level'>>) => {
    const levels = peekAiShades(cells);
    return cells.map((cell, index) => ({ ...cell, level: levels[index]! }));
  };
  if (ai.hours?.length) {
    const hour = hourOn(ai.out_since ?? ai.ends_at, now);
    const cells: Array<Omit<PeekAiCell, 'level'>> = [];
    for (let index = 0; index < ai.hours.length; index += 2) {
      const pair = ai.hours.slice(index, index + 2);
      const start = Number(pair[0]!.time.slice(0, 2));
      cells.push({
        key: pair[0]!.time, over: '', main: deliveryWallClock(pair[0]!.time, languageTag, use24HourTime),
        chance: pair.reduce((sum, entry) => sum + entry.share, 0), carrier: false, past: start + pair.length <= hour,
      });
    }
    return { kind: 'hours', cells: shaded(cells) };
  }
  if (!ai.days?.length) return null;
  const weekday = new Intl.DateTimeFormat(languageTag, { weekday: 'short' });
  const today = isoDay(new Date(now));
  return {
    kind: 'days',
    cells: shaded(ai.days.map(({ day, p }) => ({
      key: day, over: weekday.format(dateOf(day)).replaceAll('.', ''), main: String(dateOf(day).getDate()),
      chance: p, carrier: day === ai.carrier_day, past: day < today,
    }))),
  };
}
