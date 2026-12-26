import { dayAndTime, ended, firstOfMonth, localizedCalendarDate, localizedClockTime, scanDate, sentences } from '../../lib/format';
import {
  deliveryWindowOpen,
  localizedDeliveryDate,
  localizedDeliveryEstimate,
  localizedDeliveryWindow,
  localizedRelativeTime,
  localizedScanAge,
  type Translate,
} from '../../lib/messages';
import { parcelAttention, type ParcelAttention } from '../../lib/parcelPriority';
import { awaitedDetail, parcelArrivesToday, parcelCollectBy, parcelDeliveryEstimate, parcelHasCarrierUpdate, parcelStatusLabel } from '../../lib/parcelStatus';
import { returnShop } from '../../lib/shopReturn';
import { currentEvent, heldReturn, isFinal, parcelStage, returnInProgress, returnStart } from '../../lib/stages';
import type { ParcelWithEvents, TrackingEvent } from '../../types';

export { parcelStage };

/**
 * What a parcel's card, its tab and its link preview say. Nothing here needs
 * a browser: the server writes previews with the same words.
 */
export interface Wording {
  t: Translate;
  languageTag: string;
  /** The reader's language, for a carrier's name as the catalog gives it in that language. */
  locale?: string;
  now?: number;
  use24HourTime?: boolean;
}

const DAY = 86_400_000;
/** A day after the journey ended the page winds down: the card shrinks and the forget date takes the stage. */
const AFTERWARDS_MS = DAY;

export function capitalized(text: string, languageTag: string): string {
  const [first = '', ...rest] = [...text];
  return first.toLocaleUpperCase(languageTag) + rest.join('');
}

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/**
 * A moment inside a sentence: the time when it is today, else the day and the
 * time ("yesterday, 08:12"). A scan dated by its day alone gives the day.
 */
export function momentLabel(at: string | Pick<TrackingEvent, 'occurredAt' | 'day' | 'observed'>, { t, languageTag, now = Date.now(), use24HourTime }: Wording): string {
  const when = scanDate(typeof at === 'string' ? { occurredAt: at } : at);
  if (!when) return '';
  const { date, timed } = when;
  if (!timed) return localizedDeliveryDate(date, t, languageTag, now);
  return sameDay(date, new Date(now)) ? localizedClockTime(date, languageTag, use24HourTime)
    : dayAndTime(localizedDeliveryDate(date, t, languageTag, now), localizedClockTime(date, languageTag, use24HourTime), languageTag);
}

/**
 * An estimate the way the card writes it: "Today, 13:00–17:00" for a day close by, "By Fri 6 Nov" in a window of days
 * that has begun, "Expected: Fri 2 Oct" otherwise. `whole` gives a window of days whole, as the parcel's page does,
 * signed in or not.
 */
export function estimateLine(parcel: ParcelWithEvents, estimate: string, wording: Wording, whole = false): string {
  const { t, languageTag, now = Date.now(), use24HourTime } = wording;
  const from = parcel.expectedDeliveryFrom;
  const open = !whole && deliveryWindowOpen(from, estimate, now);
  const text = (whole ? localizedDeliveryWindow : localizedDeliveryEstimate)(from, estimate, t, languageTag, now, use24HourTime);
  const nearby = (['time.today', 'time.tomorrow', 'time.yesterday'] as const).some((key) => text.startsWith(t(key)));
  return open || nearby ? capitalized(text, languageTag) : t('detail.expected', { date: text });
}

/** The headline: the parcel's status, with the day of a delivery round that is over and recorded no delivery. */
export function parcelHeadline(parcel: ParcelWithEvents, t: Translate, languageTag?: string, now = Date.now()): string {
  return parcelStatusLabel(parcel, t, undefined, languageTag, now);
}

/** "On its way back since Mon 21 Dec", for a parcel whose return is in progress, by the scan that started it. Null for one
 * its shop alone says is being returned (shopReturn.ts). */
export function returningSince(parcel: ParcelWithEvents, { t, languageTag, now = Date.now() }: Wording): string | null {
  const start = returnShop(parcel) === null ? returnStart(parcel) : null;
  const when = start && scanDate(start);
  return when ? t('link.returningSince', { date: localizedDeliveryDate(when.date, t, languageTag, now) }) : null;
}

/** "Waiting since Fri 30 Oct. It may have gone back to the sender.", for a parcel at its pickup point whose carrier has
 * said nothing more for three weeks (`waitingScan`), on its page alone. */
export function longWaitLine(parcel: ParcelWithEvents, { t, languageTag, now = Date.now() }: Wording): string | null {
  const scan = parcelStage(parcel) === 'ready_for_pickup' ? parcel.events.find((event) => event.id === parcel.waitingScan) : undefined;
  const when = scan && scanDate(scan);
  return when ? t('link.waitingSince', { date: localizedCalendarDate(when.date, languageTag, now) }) : null;
}

/**
 * The line under the headline: when it arrives, when it arrived or was returned, since when it is on its way back,
 * until when it can be collected, or that nobody knows yet. `clockTime` is off where the reader's time zone is not
 * known, as on the server.
 */
export function parcelDetail(parcel: ParcelWithEvents, wording: Wording, clockTime = true, wholeWindow = false): string | null {
  const { t, languageTag, now = Date.now(), use24HourTime } = wording;
  const current = currentEvent(parcel.events, parcel.returnHeld);
  const stage = parcelStage(parcel);
  if (returnInProgress(parcel)) return returningSince(parcel, wording);
  const when = current ? scanDate(current) : null;
  const dated = when?.date ?? null;
  if (dated && heldReturn(parcel, stage)) return t('link.returningSince', { date: localizedDeliveryDate(dated, t, languageTag, now) });
  if (stage === 'delivered' || stage === 'returned') {
    if (!dated) return null;
    const day = capitalized(localizedDeliveryDate(dated, t, languageTag, now), languageTag);
    return clockTime && when?.timed ? dayAndTime(day, localizedClockTime(dated, languageTag, use24HourTime), languageTag) : day;
  }
  const estimate = parcelDeliveryEstimate(parcel, now);
  if (estimate) return estimateLine(parcel, estimate, wording, wholeWindow);
  const collectBy = parcelCollectBy(parcel, t, languageTag, now);
  if (collectBy) return capitalized(collectBy, languageTag);
  return stage && ['registered', 'accepted', 'in_transit', 'customs'].includes(stage) ? t('link.noDate') : null;
}

/** The estimate the carrier gave before it changed it: "Was: today, 13:00–17:00". */
export function previousEstimateLine(previous: string | null, parcel: ParcelWithEvents, wording: Wording): string | null {
  const { t, languageTag, now = Date.now(), use24HourTime } = wording;
  if (!previous || previous === parcel.expectedDelivery || !parcelDeliveryEstimate(parcel, now)) return null;
  return t('link.was', { date: localizedDeliveryWindow(undefined, previous, t, languageTag, now, use24HourTime) });
}

/**
 * What needs a word on the card, as the deliveries list would flag it. Waiting at a pickup point, a return in progress
 * and a postcode or phone digits the carrier needs (`awaitedDetail`) are the headline already, and for the last no update
 * was missed and none is awaited.
 */
export function parcelFlag(parcel: ParcelWithEvents, now = Date.now()): Exclude<ParcelAttention, 'ready_for_pickup' | 'returning'> | null {
  const reason = parcelAttention(parcel, now);
  if ((reason === 'sync_error' || reason === 'not_announced') && awaitedDetail(parcel)) return null;
  return reason === 'ready_for_pickup' || reason === 'returning' ? null : reason;
}

/** Whether the journey ended long enough ago for the page to wind down. */
export function journeyEndedBefore(parcel: ParcelWithEvents, now = Date.now()): boolean {
  const current = currentEvent(parcel.events, parcel.returnHeld);
  if (!current || !isFinal(current.stage)) return false;
  const ended = Date.parse(current.occurredAt);
  return Number.isFinite(ended) && now - ended >= AFTERWARDS_MS;
}

/** The day a link is forgotten, written as the app writes its dates: "30 oct". */
export function forgetDate(forgetAt: string | null, languageTag: string): string | null {
  const date = forgetAt ? new Date(forgetAt) : null;
  if (!date || Number.isNaN(date.getTime())) return null;
  const language = new Intl.Locale(languageTag).language;
  // Chinese writes "10月30日".
  if (language === 'zh') return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short' }).format(date);
  const parts = new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short' }).formatToParts(date);
  const index = (type: Intl.DateTimeFormatPartTypes) => parts.findIndex((entry) => entry.type === type);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts[index(type)]!.value.replaceAll('.', '');
  // German writes "30. Okt"; names keep the language's own case.
  const dayPeriod = parts[index('day') + 1]?.value.startsWith('.') ? '.' : '';
  return firstOfMonth(`${part('day')}${dayPeriod} ${part('month')}`, languageTag);
}

export interface Freshness {
  /** `live`: watching, nothing to date yet. `ended`: the journey is over. `stale`: the last read or check failed. */
  kind: 'live' | 'updated' | 'checked' | 'stale' | 'offline' | 'ended';
  /** "Updated: 2 min ago". */
  label: string;
  /** Whether a dot goes with it, where one is drawn. */
  dot: boolean;
}

/**
 * How fresh what a parcel shows is. It says "updated" while the parcel
 * moves, and "last checked" while there is nothing new to tell.
 */
export function parcelFreshness({ parcel, checking, offline, trouble, seenAt }: {
  parcel: ParcelWithEvents;
  /** The carrier has not been asked yet. */
  checking: boolean;
  offline: boolean;
  /** The newest read failed. */
  trouble: boolean;
  /** When this device last got an answer. */
  seenAt: string | null;
}, wording: Wording): Freshness {
  const { t, languageTag, now = Date.now() } = wording;
  if (offline) {
    return { kind: 'offline', label: t('link.offlineLabel'), dot: true };
  }
  const current = currentEvent(parcel.events, parcel.returnHeld);
  const stage = parcelStage(parcel);
  if (stage && isFinal(stage) && current) {
    return { kind: 'ended', label: capitalized(localizedScanAge(current, t, languageTag, now), languageTag), dot: false };
  }
  // When the carrier last answered: a check no source answered is no news of the parcel.
  const checkedAt = parcel.checkedAt ?? parcel.lastSyncedAt ?? seenAt;
  if (checking || !checkedAt || Number.isNaN(Date.parse(checkedAt))) {
    return { kind: 'live', label: t('link.live'), dot: true };
  }
  if (trouble || parcel.syncStatus === 'error') {
    return { kind: 'stale', label: t('link.asOf', { time: momentLabel(checkedAt, wording) }), dot: false };
  }
  const ago = localizedRelativeTime(checkedAt, t, languageTag, now);
  const attention = parcelAttention(parcel, now);
  // A generated track's moves are no news either.
  const quiet = !parcelHasCarrierUpdate(parcel) || stage === 'registered' || attention === 'stalled' || attention === 'generated';
  return {
    kind: quiet ? 'checked' : 'updated',
    label: t(quiet ? 'detail.lastChecked' : 'parcel.updated', { date: ago }),
    dot: true,
  };
}

/** The estimate as short as a tab can carry it: the hours when it is today, else the day. */
function shortEstimate(parcel: ParcelWithEvents, wording: Wording): string | null {
  const { t, languageTag, now = Date.now(), use24HourTime } = wording;
  const estimate = parcelDeliveryEstimate(parcel, now);
  if (!estimate) return null;
  const text = localizedDeliveryEstimate(parcel.expectedDeliveryFrom, estimate, t, languageTag, now, use24HourTime);
  const today = dayAndTime(t('time.today'), '', languageTag);
  // A day says it is expected: after the stage, a bare one reads as the day the parcel came.
  return text.startsWith(today) ? text.slice(today.length) : t('parcel.expectedDay', { date: text });
}

/**
 * The tab's title follows the parcel: "Out for delivery · 13:00–17:00",
 * "(1) In transit · Peek" when a scan landed in a background tab,
 * "Delivered at 14:12 · Peek". A first check says it looks for the carrier until one's scans show.
 */
export function parcelTabTitle({ parcel, name, checking, unseen = 0 }: {
  parcel: ParcelWithEvents;
  name?: string | null;
  checking?: boolean;
  unseen?: number;
}, wording: Wording): string {
  const { t, languageTag, now = Date.now(), use24HourTime } = wording;
  const app = t('app.title');
  if (checking && !parcelHasCarrierUpdate(parcel)) return `${t('link.title.checking')} · ${app}`;
  const current = currentEvent(parcel.events, parcel.returnHeld);
  const when = current ? scanDate(current) : null;
  const deliveredToday = parcelStage(parcel) === 'delivered' && when?.timed && sameDay(when.date, new Date(now));
  const status = deliveredToday ? t('link.title.delivered', { time: localizedClockTime(when.date, languageTag, use24HourTime) }) : parcelHeadline(parcel, t, languageTag, now);
  const estimate = shortEstimate(parcel, wording);
  const title = [name, status, estimate ?? app].filter(Boolean).join(' · ');
  return unseen > 0 ? `(${unseen}) ${title}` : title;
}

/** The link preview's two lines: "Out for delivery · DHL" and "Today, 13:00–17:00. Follow it on Peek." */
export function parcelPreviewText(parcel: ParcelWithEvents, carrierName: string, wording: Wording): { title: string; description: string; headline: string; detail: string | null } {
  const headline = parcelHeadline(parcel, wording.t, wording.languageTag, wording.now);
  const detail = parcelDetail(parcel, wording, false);
  const follow = wording.t('link.preview.follow');
  return {
    headline,
    detail,
    title: `${headline} · ${carrierName}`,
    description: detail ? sentences(ended(detail, wording.languageTag), follow) : follow,
  };
}

/** When a gift arrives, as its recipient reads it: "Arrives today, 13:00–17:00". Null while nobody knows. */
export function giftArrival(parcel: ParcelWithEvents, wording: Wording): string | null {
  const { t, languageTag, now = Date.now(), use24HourTime } = wording;
  const estimate = parcelDeliveryEstimate(parcel, now);
  if (estimate) return t('share.gift.arrives', { date: localizedDeliveryEstimate(parcel.expectedDeliveryFrom, estimate, t, languageTag, now, use24HourTime) });
  // A gift's card names no stage, so it says what out for delivery means.
  return parcelArrivesToday(parcel, now) ? t('share.gift.arrives', { date: t('time.today') }) : null;
}

/** "Delivered today at 14:12", for a gift that has arrived. Without a time the card's own line gives the day. */
export function giftDelivered(parcel: ParcelWithEvents, wording: Wording): string | null {
  const { t, languageTag, now = Date.now(), use24HourTime } = wording;
  const current = currentEvent(parcel.events, parcel.returnHeld);
  const when = current?.stage === 'delivered' ? scanDate(current) : null;
  if (!when?.timed) return null;
  return t('share.gift.delivered', { date: localizedDeliveryDate(when.date, t, languageTag, now), time: localizedClockTime(when.date, languageTag, use24HourTime) });
}

/**
 * The preview of a gift on its way: that something is coming and when. Not
 * who carries it, where it comes from, who sent it or what it is.
 */
export function giftPreviewText(parcel: ParcelWithEvents, wording: Wording): { title: string; description: string; headline: string; detail: string | null } {
  const headline = wording.t('share.gift.headline');
  const detail = giftArrival(parcel, wording);
  const follow = wording.t('link.preview.follow');
  return { headline, detail, title: headline, description: detail ? sentences(ended(detail, wording.languageTag), follow) : follow };
}
