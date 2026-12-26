import { beforeAll, describe, expect, it } from 'vitest';
import type { ApiPickupHours } from '../generated/apiContract';
import { loadMessages, translate } from '../i18n';
import type { Locale } from './locale';
import { languageTags } from './messages';
import { pickupHoursLine } from './pickupHours';

type Day = ApiPickupHours['days'][number];
const day = (date: string, open: string, usual?: boolean): Day => ({
  date, open: open.split(' ').filter(Boolean).map((range) => ({ from: range.slice(0, 5), to: range.slice(6) })), ...usual ? { usual } : {},
});
const WEEK = [day('2026-10-09', '09:00-12:00 14:00-19:00'), day('2026-10-10', '09:00-12:00'), day('2026-10-11', ''), day('2026-10-12', '09:30-19:00')];
/** What the card says at a time in UTC, two hours behind the point's clock in Paris. */
const line = (at: string, days: Day[] | null = WEEK, { locale = 'en' as Locale, use24HourTime = true, time_zone = 'Europe/Paris' } = {}) => pickupHoursLine(
  days ? { time_zone, days } : undefined,
  { t: (key, variables) => translate(locale, key, variables), languageTag: languageTags[locale], use24HourTime, now: Date.parse(at) },
);

describe('pickupHoursLine', () => {
  beforeAll(async () => { await Promise.all([loadMessages('fr'), loadMessages('de')]); });

  it('says until when the point is open, and today\'s hours when it closes in between or opens later', () => {
    expect(line('2026-10-09T06:00:00Z')).toBe('Open today 09:00–12:00 and 14:00–19:00');
    expect(line('2026-10-09T08:00:00Z')).toBe('Open today 09:00–12:00 and 14:00–19:00');
    expect(line('2026-10-09T10:00:00Z')).toBe('Open today 14:00–19:00');
    expect(line('2026-10-09T12:00:00Z')).toBe('Open today until 19:00');
    expect(line('2026-10-09T16:59:59Z')).toBe('Open today until 19:00');
  });

  it('says when a closed point opens next, past the days it stays closed', () => {
    expect(line('2026-10-09T17:00:00Z')).toBe('Closed now, opens tomorrow at 09:00');
    expect(line('2026-10-10T10:00:00Z')).toMatch(/^Closed now, opens Mon 12 Oct(?: 2026)? at 09:30$/);
    expect(line('2026-10-11T08:00:00Z')).toBe('Closed now, opens tomorrow at 09:30');
    expect(line('2026-10-12T17:00:00Z')).toBe('Closed now');
  });

  it('reads the day and the time on the point\'s clock', () => {
    expect(line('2026-10-08T22:30:00Z')).toBe('Open today 09:00–12:00 and 14:00–19:00');
    expect(line('2026-10-09T08:00:00Z', [day('2026-10-09', '00:00-04:30')], { time_zone: 'America/Martinique' })).toBe('Open today until 04:30');
  });

  it('gives a holiday\'s ordinary hours as the usual ones, never as open, and never as the next opening', () => {
    const days = [day('2026-12-31', '08:30-19:00'), day('2027-01-01', '08:30-19:00', true), day('2027-01-02', '08:30-19:00')];
    expect(line('2026-12-31T18:30:00Z', days)).toBe('Closed now');
    expect(line('2027-01-01T09:00:00Z', days)).toBe('Usual hours, may differ today: 08:30–19:00');
    expect(line('2027-01-01T18:30:00Z', days)).toBe('Closed now, opens tomorrow at 08:30');
  });

  it('says that a point never closes, but not on a holiday', () => {
    expect(line('2026-10-09T08:00:00Z', [day('2026-10-09', '00:00-24:00')])).toBe('Open day and night');
    expect(line('2026-10-09T08:00:00Z', [day('2026-10-09', '00:00-24:00', true)])).toBeNull();
    expect(line('2026-10-09T08:00:00Z', [day('2026-10-09', '06:00-24:00')])).toBe('Open today until 00:00');
  });

  it('says nothing without hours, on a day they leave out, or of a time zone it doesn\'t know', () => {
    expect(line('2026-10-09T08:00:00Z', null)).toBeNull();
    expect(line('2026-10-13T08:00:00Z')).toBeNull();
    expect(line('2026-10-09T08:00:00Z', WEEK, { time_zone: 'Nowhere/Zone' })).toBeNull();
  });

  it('writes the times as the reader reads them', () => {
    expect(line('2026-10-09T12:00:00Z', WEEK, { use24HourTime: false })).toMatch(/^Open today until 7:00\sPM$/);
    expect(line('2026-10-09T06:00:00Z', WEEK, { locale: 'fr' })).toBe('Ouvert aujourd’hui\u00a0: 09:00–12:00 et 14:00–19:00');
    expect(line('2026-10-09T17:00:00Z', WEEK, { locale: 'de' })).toBe('Gerade geschlossen, öffnet morgen um 09:00');
  });
});
