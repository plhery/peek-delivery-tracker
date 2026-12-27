import 'server-only';

import { DateTime } from 'luxon';
import type { ApiPackageRow, ApiPickupHours } from '../generated/apiContract';
import { currentEvent } from '../lib/stages';
import { toParcel } from '../store/apiRepo';
import { isRecord, type JsonObject } from './types';

/** How many days from the one it was read on a point's opening hours are told: the scraper's week of them has seven. */
const DAYS_TOLD = 7;

/** Easter Sunday of a year (the Gregorian computus). */
function easterSunday(year: number): DateTime {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  return DateTime.utc(year, 3, 22).plus({ days: h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) });
}

/** Holidays as days of the year (MM-DD), and as days from Easter Sunday. */
interface Holidays { dates: string; easter: number[] }

/**
 * The public holidays of a time zone's country, a single region's included: a shop's ordinary week tells nothing of
 * them, and Peek doesn't know which region it is in. In a zone left out, any day can be one.
 */
const HOLIDAYS: Readonly<Partial<Record<string, Holidays>>> = {
  // Good Friday and 26 December in Alsace and Moselle.
  'Europe/Paris': { dates: '01-01 05-01 05-08 07-14 08-15 11-01 11-11 12-25 12-26', easter: [-2, 1, 39, 50] },
  'Europe/Brussels': { dates: '01-01 05-01 07-21 08-15 11-01 11-11 12-25', easter: [1, 39, 50] },
  'Europe/Luxembourg': { dates: '01-01 05-01 05-09 06-23 08-15 11-01 12-25 12-26', easter: [1, 39, 50] },
  // King's Day is kept on 26 April when the 27th is a Sunday.
  'Europe/Amsterdam': { dates: '01-01 04-26 04-27 05-05 12-25 12-26', easter: [-2, 1, 39, 50] },
  // Those of the Länder too, and Augsburg's 8 August.
  'Europe/Berlin': { dates: '01-01 01-06 03-08 05-01 08-08 08-15 09-20 10-03 10-31 11-01 12-25 12-26', easter: [-2, 1, 39, 50, 60] },
};

/** Whether a point's ordinary hours may not hold on a day: a public holiday, Easter Sunday, Whit Sunday, or an eve on which shops close early. */
function mayDiffer(day: DateTime, zone: string): boolean {
  const holidays = HOLIDAYS[zone];
  if (!holidays) return true;
  const date = day.toFormat('MM-dd');
  if (date === '12-24' || date === '12-31' || holidays.dates.includes(date)) return true;
  const fromEaster = Math.round(DateTime.utc(day.year, day.month, day.day).diff(easterSunday(day.year), 'days').days);
  // Saxony's day of prayer is the Wednesday before 23 November.
  return fromEaster === 0 || fromEaster === 49 || holidays.easter.includes(fromEaster)
    || zone === 'Europe/Berlin' && day.weekday === 3 && date >= '11-16' && date <= '11-22';
}

/** A day's opening hours as the scraper stores them: pairs of times on the point's clock, none for a closed day. */
function openings(value: unknown): { from: string; to: string }[] | null {
  if (!Array.isArray(value)) return null;
  const ranges = value.map((range) => Array.isArray(range) && range.length === 2 && range.every((time) => typeof time === 'string' && /^\d{2}:\d{2}$/.test(time))
    ? { from: range[0] as string, to: range[1] as string } : null);
  return ranges.every((range) => range !== null) ? ranges : null;
}

/** Whether a point is open day and night on all seven days of its ordinary week, as a street locker is: a holiday closes nothing there. */
function neverCloses(week: unknown[]): boolean {
  return week.length === 7 && week.every((day) => {
    const open = openings(day);
    return open?.length === 1 && open[0]!.from === '00:00' && open[0]!.to === '24:00';
  });
}

/**
 * When the pickup point a parcel waits at is open (`pickup_hours`), day by day from today, as its carrier told it of that
 * very point, for the week after it was read: an older answer tells nothing. A day read off the point's ordinary week on
 * which a holiday may change it says so (`usual`), so that no app calls the point open then, unless the point never closes; a
 * day the carrier wrote by its date, holidays included, holds as it is. A day it doesn't tell is left out. None once the
 * parcel is archived or has left the point, by the scans the apps show (`served`).
 */
export function servedPickupHours(row: JsonObject, served: JsonObject, now = Date.now()): ApiPickupHours | null {
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const stored = data.pickup_hours;
  if (row.archived_at || !isRecord(stored) || typeof stored.time_zone !== 'string' || typeof stored.read_at !== 'string'
    || typeof data.pickup_point !== 'string') return null;
  const zone = stored.time_zone;
  const read = DateTime.fromISO(stored.read_at, { zone });
  const today = DateTime.fromMillis(now, { zone }).startOf('day');
  if (!read.isValid || !today.isValid) return null;
  const parcel = toParcel(served as unknown as ApiPackageRow);
  if (currentEvent(parcel.events, parcel.returnHeld)?.stage !== 'ready_for_pickup') return null;
  const dated = isRecord(stored.days) ? stored.days : {};
  const week = Array.isArray(stored.week) ? stored.week : [];
  const always = neverCloses(week);
  const days: ApiPickupHours['days'] = [];
  for (let ahead = 0; ahead < DAYS_TOLD; ahead++) {
    const day = read.startOf('day').plus({ days: ahead });
    if (day < today) continue;
    const date = day.toISODate()!;
    const byDate = openings(dated[date]);
    const open = byDate ?? openings(week[day.weekday - 1]);
    if (open) days.push({ date, open, ...!byDate && open.length && !always && mayDiffer(day, zone) ? { usual: true } : {} });
  }
  return days.some((day) => day.open.length) ? { time_zone: zone, days } : null;
}
