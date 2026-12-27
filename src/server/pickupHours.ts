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

/** A country's holidays: by date (MM-DD), by days from Easter Sunday, and as the first such weekday (1 is Monday) from a date on. */
interface Holidays {
  dates: string;
  easter: number[];
  weekdays?: [weekday: number, from: string][];
  /** One that falls on a Sunday is kept on the Monday after it and, with `saturday`, one on a Saturday on the Friday before. */
  moved?: 'sunday' | 'saturday';
}

/**
 * With the days the regions and the Basque provinces choose, and those of Madrid and Barcelona (15 May, 24 September,
 * 9 November and Whit Monday). 10 March (Melilla), 7 October (the Basque Country) and 11 October (Extremadura) are those
 * of 2027: the regions' days are published anew each October (BOE).
 */
const SPAIN: Holidays = {
  dates: '01-01 01-06 02-28 03-01 03-10 03-19 04-23 04-28 05-01 05-02 05-15 05-17 05-30 05-31 06-09 06-17 06-24 07-25 07-28 07-31 08-05 08-15 '
    + '09-02 09-08 09-11 09-15 09-24 10-07 10-09 10-11 10-12 11-01 11-09 12-03 12-06 12-08 12-25 12-26',
  easter: [-47, -3, -2, 1, 50, 60], moved: 'sunday',
};
/** The federal ones: a state's own close few shops. */
const UNITED_STATES: Holidays = {
  dates: '01-01 06-19 07-04 11-11 12-25', easter: [], moved: 'saturday',
  weekdays: [[1, '01-15'], [1, '02-15'], [1, '05-25'], [1, '09-01'], [1, '10-08'], [4, '11-22']],
};

/**
 * The public holidays of a time zone's country, a single region's included: a shop's ordinary week tells nothing of
 * them, and Peek doesn't know which region it is in. Of the towns' own feasts, only the ones named here are among them.
 * In a zone left out, any day can be one: Russia, Kazakhstan and China move their days off by a decree each year.
 */
const HOLIDAYS: Readonly<Partial<Record<string, Holidays>>> = {
  // Good Friday and 26 December in Alsace and Moselle.
  'Europe/Paris': { dates: '01-01 05-01 05-08 07-14 08-15 11-01 11-11 12-25 12-26', easter: [-2, 1, 39, 50] },
  'Europe/Brussels': { dates: '01-01 05-01 07-21 08-15 11-01 11-11 12-25', easter: [1, 39, 50] },
  'Europe/Luxembourg': { dates: '01-01 05-01 05-09 06-23 08-15 11-01 12-25 12-26', easter: [1, 39, 50] },
  // King's Day is kept on 26 April when the 27th is a Sunday.
  'Europe/Amsterdam': { dates: '01-01 04-26 04-27 05-05 12-25 12-26', easter: [-2, 1, 39, 50] },
  // Those of the Länder too, Saxony's day of prayer on a Wednesday, and Augsburg's 8 August.
  'Europe/Berlin': {
    dates: '01-01 01-06 03-08 05-01 08-08 08-15 09-20 10-03 10-31 11-01 12-25 12-26', easter: [-2, 1, 39, 50, 60], weekdays: [[3, '11-16']],
  },
  // Whit Monday in South Tyrol, and the patron saints of Rome, Milan, Naples and, on 24 June, Turin, Genoa and Florence.
  'Europe/Rome': { dates: '01-01 01-06 04-25 05-01 06-02 06-24 06-29 08-15 09-19 10-04 11-01 12-07 12-08 12-25 12-26', easter: [1, 50] },
  'Europe/Madrid': SPAIN,
  // Each island's own day, a Friday on Fuerteventura and a Monday on La Gomera.
  'Atlantic/Canary': { ...SPAIN, dates: `${SPAIN.dates} 02-02`, weekdays: [[5, '09-14'], [1, '10-03']] },
  // Shops close early on Holy Saturday.
  'Europe/Warsaw': { dates: '01-01 01-06 05-01 05-03 08-15 11-01 11-11 12-25 12-26', easter: [-1, 1, 60] },
  // Carnival and Easter Monday where they are kept, and the feasts of Lisbon and Porto in June.
  'Europe/Lisbon': { dates: '01-01 04-25 05-01 06-10 06-13 06-24 08-15 10-05 11-01 12-01 12-08 12-25', easter: [-47, -2, 1, 60] },
  ...Object.fromEntries([
    'America/New_York', 'America/Detroit', 'America/Indiana/Indianapolis', 'America/Kentucky/Louisville', 'America/Chicago', 'America/Denver',
    'America/Boise', 'America/Phoenix', 'America/Los_Angeles', 'America/Anchorage', 'Pacific/Honolulu',
  ].map((zone) => [zone, UNITED_STATES])),
};

/** Whether a day is a holiday by its date, or by its weekday from a date on. */
function isDated(day: DateTime, { dates, weekdays = [] }: Holidays): boolean {
  return dates.includes(day.toFormat('MM-dd')) || weekdays.some(([weekday, from]) => {
    const since = day.diff(DateTime.fromISO(`${day.year}-${from}`, { zone: 'utc' }), 'days').days;
    return day.weekday === weekday && since >= 0 && since < 7;
  });
}

/** Whether a point's ordinary hours may not hold on a day: a public holiday, Easter Sunday, Whit Sunday, or an eve on which shops close early. */
function mayDiffer(date: string, zone: string): boolean {
  const holidays = HOLIDAYS[zone];
  if (!holidays || date.endsWith('-12-24') || date.endsWith('-12-31')) return true;
  const day = DateTime.fromISO(date, { zone: 'utc' });
  const fromEaster = day.diff(easterSunday(day.year), 'days').days;
  return fromEaster === 0 || fromEaster === 49 || holidays.easter.includes(fromEaster) || isDated(day, holidays)
    || Boolean(holidays.moved) && day.weekday === 1 && isDated(day.minus({ days: 1 }), holidays)
    || holidays.moved === 'saturday' && day.weekday === 5 && isDated(day.plus({ days: 1 }), holidays);
}

/** A day's opening hours as the scraper stores them: pairs of times on the point's clock, none for a closed day. */
function openings(value: unknown): { from: string; to: string }[] | null {
  if (!Array.isArray(value)) return null;
  const ranges = value.map((range) => Array.isArray(range) && range.length === 2 && range.every((time) => typeof time === 'string' && /^\d{2}:\d{2}$/.test(time))
    ? { from: range[0] as string, to: range[1] as string } : null);
  return ranges.every((range) => range !== null) ? ranges : null;
}

const isWholeDay = (open: ReturnType<typeof openings>) => open?.length === 1 && open[0]!.from === '00:00' && open[0]!.to === '24:00';

/** Whether a point is open day and night on all seven days of its ordinary week, as a street locker is: a holiday closes nothing there. */
const neverCloses = (week: unknown[]) => week.length === 7 && week.every((day) => isWholeDay(openings(day)));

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
  const hoursOn = (day: DateTime) => openings(dated[day.toISODate()!]) ?? openings(week[day.weekday - 1]);
  const days: ApiPickupHours['days'] = [];
  for (let ahead = 0; ahead < DAYS_TOLD; ahead++) {
    const day = read.startOf('day').plus({ days: ahead });
    const open = day < today ? null : hoursOn(day);
    if (!open) continue;
    const date = day.toISODate()!;
    const usual = open.length > 0 && !always && !openings(dated[date]) && mayDiffer(date, zone);
    // The apps call a whole day "open day and night", and say nothing of one that may differ. For such a day, and for one
    // after which the point doesn't open again at midnight, they are given hours instead.
    const tomorrow = hoursOn(day.plus({ days: 1 }));
    const ends = isWholeDay(open) && (usual || tomorrow !== null && tomorrow[0]?.from !== '00:00');
    days.push({ date, open: ends ? [{ from: '00:00', to: '23:59' }] : open, ...usual ? { usual } : {} });
  }
  return days.some((day) => day.open.length) ? { time_zone: zone, days } : null;
}
