import { stageLabel, type Translate } from '../../i18n';
import type { ApiParcel, ListedParcel, ShopCallEntry, ShopNeed, TrialAnswer } from '../types';

/** What the pages of a shop's account say of times, parcels and calls. They are in English alone, as the API is. */

const DAY_MS = 86_400_000;
const written = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat('en-GB', options);
  return (at: number) => format.format(at);
};
const clock = written({ hour: '2-digit', minute: '2-digit' });
const weekday = written({ weekday: 'long' });
const date = written({ day: 'numeric', month: 'long' });
const fullDate = written({ day: 'numeric', month: 'long', year: 'numeric' });

/** A day alone is a day wherever it is read. */
const isDay = (at: string) => /^\d{4}-\d{2}-\d{2}$/.test(at);
const instantOf = (at: string) => (isDay(at) ? new Date(`${at}T12:00:00`).getTime() : Date.parse(at));
const daysAgo = (at: number, now: number) => Math.round((new Date(now).setHours(12, 0, 0, 0) - new Date(at).setHours(12, 0, 0, 0)) / DAY_MS);

function dayName(at: number, now: number): string {
  const ago = daysAgo(at, now);
  return ago === 0 ? 'Today' : ago === 1 ? 'Yesterday' : ago === -1 ? 'Tomorrow' : Math.abs(ago) < 7 ? weekday(at) : date(at);
}
const inSentence = (day: string) => (/^(?:Today|Yesterday|Tomorrow)$/.test(day) ? day.toLowerCase() : `on ${day}`);

/** "14 January 2028". */
export const longDay = (at: string) => fullDate(Date.parse(at));

/** "Today 07:44", "Tuesday 17:51"; a day alone has no time. */
export function dayAndTime(at: string, now: number): string {
  const instant = instantOf(at);
  return isDay(at) ? dayName(instant, now) : `${dayName(instant, now)} ${clock(instant)}`;
}

/** "07:44" today, and the day too before that, where there is little room. */
export function shortTime(at: string, now: number): string {
  const instant = Date.parse(at);
  return daysAgo(instant, now) === 0 ? clock(instant) : `${dayName(instant, now).slice(0, 3)} ${clock(instant)}`;
}

/** "2 minutes ago", "yesterday", "on 3 January". */
export function ago(at: string, now: number): string {
  const instant = Date.parse(at);
  const minutes = Math.floor((now - instant) / 60_000);
  const count = (amount: number, unit: string) => `${amount} ${unit}${amount === 1 ? '' : 's'} ago`;
  if (minutes < 1) return 'just now';
  if (minutes < 60) return count(minutes, 'minute');
  return daysAgo(instant, now) === 0 ? count(Math.floor(minutes / 60), 'hour') : inSentence(dayName(instant, now));
}

/** "07:12", "yesterday at 07:12", "Tuesday at 07:12". */
export function timeInSentence(at: string, now: number): string {
  const instant = Date.parse(at);
  return daysAgo(instant, now) === 0 ? clock(instant) : `${inSentence(dayName(instant, now)).replace(/^on /, '')} at ${clock(instant)}`;
}

/** When something is done next: "at 08:15", "tomorrow at 03:00", "in a moment". */
export function nextTime(at: string, now: number): string {
  if (Date.parse(at) - now < 60_000) return 'in a moment';
  const time = timeInSentence(at, now);
  return /^\d/.test(time) ? `at ${time}` : time;
}

/** "Sunday", "tomorrow", "21 January". */
export function dayInSentence(at: string, now: number): string {
  return inSentence(dayName(instantOf(at), now)).replace(/^on /, '');
}

export const count = (amount: number) => amount.toLocaleString('en-GB');
export const parcels = (amount: number) => `${count(amount)} ${amount === 1 ? 'parcel' : 'parcels'}`;

const SMALL = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
/** "Two parcels need a hand". */
export const needAHand = (amount: number) => `${SMALL[amount] ?? count(amount)} ${amount === 1 ? 'parcel needs' : 'parcels need'} a hand`;

const NEEDED: Record<ShopNeed, string> = { postcode: 'Postcode needed', phone_last4: 'Phone digits needed', carrier: 'Carrier needed' };
export const neededWords = (need: ShopNeed) => NEEDED[need];

/** What a shop is asked for now, if anything: a parcel Peek no longer looks for needs nothing. */
export const needOf = (parcel: Pick<ApiParcel, 'needs' | 'ended'>): ShopNeed | null => (parcel.ended ? null : parcel.needs[0] ?? null);

/** Where a parcel stands, in a few words. */
export function standing(parcel: Pick<ApiParcel, 'status' | 'needs' | 'ended'>, t: Translate): string {
  const need = needOf(parcel);
  if (need) return neededWords(need);
  if (parcel.ended === 'not_found') return 'Never found';
  if (parcel.ended === 'silent') return 'No more news';
  return parcel.status === 'pending' ? 'No scan yet' : stageLabel(t, parcel.status);
}

/** A scan in one line, with its place where the words don't name it already. */
export function scanWords({ text, place }: { text: string; place: string | null }): string {
  return place && !text.toLowerCase().includes(place.toLowerCase()) ? `${text}, ${place}` : text;
}

/** The line under a parcel's standing in a list: what to do about it, or what comes next. */
export function detail({ parcel, askedBy }: ListedParcel, now: number): string {
  const need = needOf(parcel);
  if (need === 'carrier') return 'Nobody knows whose number it is';
  if (need) return askedBy ? `${askedBy} won’t say a word without ${need === 'postcode' ? 'it' : 'them'}` : 'Nobody finds it without';
  if (parcel.ended === 'not_found') return 'No carrier has this number';
  if (parcel.status === 'delivered' || parcel.status === 'returned' || parcel.ended) {
    return parcel.scan ? dayAndTime(parcel.scan.at, now).replace(/ (\d\d:\d\d)$/, ' at $1') : '';
  }
  if (parcel.status === 'ready_for_pickup') {
    return [parcel.pickup_point, parcel.pickup_until && `until ${dayInSentence(parcel.pickup_until, now)}`].filter(Boolean).join(', ') || (parcel.scan ? scanWords(parcel.scan) : '');
  }
  if (parcel.expected) return `Arrives ${inSentence(dayName(instantOf(parcel.expected), now))}`;
  return parcel.scan ? scanWords(parcel.scan) : parcel.last_checked_at ? `Peek looked ${ago(parcel.last_checked_at, now)}` : 'Peek is about to look';
}

/** Whether a parcel is about to change by itself: a test parcel under way, or one Peek has yet to look for. */
export const stirring = ({ parcel }: ListedParcel) => !parcel.ended && !needOf(parcel) && (parcel.test || !parcel.last_checked_at);

/** How soon the calls waiting are worth looking at again, in milliseconds, null while none waits. */
export function callsDue(nextTryAt: string | null, now: number): number | null {
  if (!nextTryAt) return null;
  return Date.parse(nextTryAt) - now < 60_000 ? 3_000 : 30_000;
}

/** What a call told: the whole parcel's standing, or the scan it brought. */
export const callWords = (call: ShopCallEntry, t: Translate) => (call.type === 'parcel.needs_input' && call.needs[0]
  ? neededWords(call.needs[0]) : standing({ status: call.status, needs: [], ended: call.ended }, t));

/** An address as it is spoken of: "shop.example/peek". */
export function shortAddress(url: string): string {
  return url.replace(/^https:\/\//, '').replace(/\/$/, '');
}

function pathOf(url: string): string {
  try { return new URL(url).pathname; } catch { return url; }
}

/** What a trial call's answer means, for whoever wrote the address. */
export function trialWords({ ok, status, error }: TrialAnswer, url: string): { title: string; about: string } {
  if (status === null) return { title: 'Peek couldn’t reach your server', about: error ?? '' };
  const title = `Your server answered ${status}`;
  if (ok) return { title, about: '' };
  const path = pathOf(url);
  const about = status === 404 || status === 410 ? `It’s there, but it knows no page at ${path}. Is the address spelt right?`
    : status === 405 ? `It’s there, but it takes no POST at ${path}.`
      : status === 401 || status === 403 ? 'It turned the call away. Let Peek in: the signature says a call is Peek’s.'
        : status >= 300 && status < 400 ? 'It sends callers on to another address. Give Peek that one.'
          : status >= 500 ? 'It took the call, then something broke. Its own log says what.'
            : 'It didn’t take the call. Any answer from 200 to 299 will do.';
  return { title, about };
}

/** "in 0.2 seconds". */
export const inSeconds = (ms: number) => `in ${Math.max(0.1, ms / 1_000).toFixed(1)} seconds`;

/** A key or a secret as a row shows it: "peek_live_…w7Pb". */
export const shortened = (start: string, hint: string) => `${start}…${hint}`;
