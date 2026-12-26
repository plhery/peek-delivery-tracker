import type { ApiPickupHours } from '../generated/apiContract';
import { localizedCalendarDate, nameList } from './format';
import { deliveryWallClock, type Translate } from './messages';

type Opening = ApiPickupHours['days'][number]['open'][number];

/** The day and the time on a time zone's clock, as `2026-12-28` and `09:05`; null for a zone the browser doesn't know. */
function clockAt(now: number, timeZone: string): { date: string; time: string } | null {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(now);
    const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((entry) => entry.type === type)!.value;
    return { date: `${part('year')}-${part('month')}-${part('day')}`, time: `${part('hour')}:${part('minute')}` };
  } catch {
    return null;
  }
}

const nextDay = (date: string) => new Date(Date.parse(`${date}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

/**
 * When the pickup point a parcel waits at is open, on the point's own clock (`pickup_hours`, src/server/pickupHours.ts):
 * "Open today until 19:00", today's other hours when it closes in between or hasn't opened yet, or when it opens next. A day
 * whose hours a holiday may change (`usual`) gives them without saying "open", and none is named as the next opening.
 * Null for a day the carrier told nothing of, or that an old answer doesn't reach.
 */
export function pickupHoursLine(hours: ApiPickupHours | undefined, { t, languageTag, use24HourTime, now }:
  { t: Translate; languageTag: string; use24HourTime: boolean; now: number }): string | null {
  const clock = hours && clockAt(now, hours.time_zone);
  const today = clock && hours.days.find((day) => day.date === clock.date);
  if (!today) return null;
  const time = (value: string) => deliveryWallClock(value === '24:00' ? '00:00' : value, languageTag, use24HourTime);
  const ranges = (open: readonly Opening[]) => nameList(open.map(({ from, to }) => `${time(from)}–${time(to)}`), languageTag);
  const left = today.open.filter((opening) => opening.to > clock.time);
  if (left.length) {
    const allDay = left[0]!.from === '00:00' && left[0]!.to === '24:00';
    if (today.usual) return allDay ? null : t('detail.pickupHoursUsual', { hours: ranges(today.open) });
    if (allDay) return t('detail.pickupOpenAlways');
    return left.length === 1 && left[0]!.from <= clock.time ? t('detail.pickupOpenUntil', { time: time(left[0]!.to) })
      : t('detail.pickupOpenToday', { hours: ranges(left) });
  }
  for (let date = nextDay(clock.date); ; date = nextDay(date)) {
    const day = hours.days.find((entry) => entry.date === date);
    if (!day || day.usual) return t('detail.pickupClosed');
    if (day.open.length) {
      const opens = time(day.open[0]!.from);
      if (date === nextDay(clock.date)) return t('detail.pickupOpensTomorrow', { time: opens });
      const [year, month, dayOfMonth] = date.split('-').map(Number) as [number, number, number];
      return t('detail.pickupOpensOn', { date: localizedCalendarDate(new Date(year, month - 1, dayOfMonth), languageTag, now), time: opens });
    }
  }
}
