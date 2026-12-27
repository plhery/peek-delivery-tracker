import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { withEventPlaces } from './eventPlaces';
import type { JsonObject } from './types';

const WEEKDAY = [['09:00', '12:00'], ['14:00', '19:00']];
const WEEK = [WEEKDAY, WEEKDAY, WEEKDAY, WEEKDAY, WEEKDAY, [['09:00', '12:00']], []];
const parcel = (hours: JsonObject | undefined, fields: JsonObject = {}, stage = 'ready_for_pickup'): JsonObject => ({
  id: 'p1', carrier: 'mondial-relay', tracking_number: 'TEST00000001', expected_delivery: null, archived_at: null,
  carrier_data: { pickup_point: 'Example shop\n1 rue Exemple\n75000 Paris', pickup_hours: hours },
  tracking_events: [{ id: 'e1', package_id: 'p1', stage, description: stage, location: null, occurred_at: '2026-10-01T08:00:00Z', provider_event_id: 'mondial-relay:e1' }], ...fields,
});
type Served = { time_zone: string; days: { date: string; open: { from: string; to: string }[]; usual?: true }[] } | undefined;
const served = (...values: Parameters<typeof parcel>) => withEventPlaces(parcel(...values)).pickup_hours as Served;
/** The days served, as "09-07 09:00–12:00": a "?" follows a day whose hours are only the usual ones. */
const days = (hours: Served) => hours?.days.map(({ date, open, usual }) => `${date.slice(5)} ${open.map(({ from, to }) => `${from}–${to}`).join(' ') || 'closed'}${usual ? '?' : ''}`);

beforeEach(() => vi.useFakeTimers({ toFake: ['Date'], now: Date.parse('2026-10-07T08:00:00Z') }));
afterEach(() => vi.useRealTimers());

describe('pickup_hours', () => {
  const week = { time_zone: 'Europe/Paris', read_at: '2026-10-06T06:00:00Z', week: WEEK };

  it('tells the days from today to a week after the point was read, on its clock', () => {
    expect(served(week)?.time_zone).toBe('Europe/Paris');
    expect(days(served(week))).toEqual([
      '10-07 09:00–12:00 14:00–19:00', '10-08 09:00–12:00 14:00–19:00', '10-09 09:00–12:00 14:00–19:00', '10-10 09:00–12:00', '10-11 closed', '10-12 09:00–12:00 14:00–19:00',
    ]);
  });

  it('tells nothing of an answer a week old', () => {
    expect(served({ ...week, read_at: '2026-09-30T06:00:00Z' })).toBeUndefined();
  });

  it('gives a day the carrier wrote by its date before the ordinary week, and leaves out a day it doesn\'t tell', () => {
    const hours = served({ ...week, week: WEEK.map((day, index) => index === 4 ? null : day), days: { '2026-10-08': [], '2026-10-10': [['10:00', '11:00']] } });
    expect(days(hours)!.slice(0, 3)).toEqual(['10-07 09:00–12:00 14:00–19:00', '10-08 closed', '10-10 10:00–11:00']);
  });

  it('calls the ordinary hours of a public holiday and of the eves before one the usual ones only', () => {
    vi.setSystemTime(Date.parse('2026-12-30T08:00:00Z'));
    const read = { ...week, read_at: '2026-12-29T06:00:00Z' };
    expect(days(served(read))).toEqual([
      '12-30 09:00–12:00 14:00–19:00', '12-31 09:00–12:00 14:00–19:00?', '01-01 09:00–12:00 14:00–19:00?', '01-02 09:00–12:00', '01-03 closed', '01-04 09:00–12:00 14:00–19:00',
    ]);
    // By its date, the carrier tells the holiday itself.
    expect(days(served({ ...read, days: { '2026-12-31': [['09:00', '12:00']], '2027-01-01': [] } }))!.slice(1, 3)).toEqual(['12-31 09:00–12:00', '01-01 closed']);
  });

  it.each([
    ['Europe/Paris', '2027-03-26'], ['Europe/Paris', '2027-03-29'], ['Europe/Paris', '2027-05-06'], ['Europe/Paris', '2027-05-17'], ['Europe/Berlin', '2027-05-27'],
    ['Europe/Berlin', '2026-11-18'], ['Europe/Berlin', '2027-01-06'], ['Europe/Brussels', '2027-07-21'], ['Europe/Luxembourg', '2027-06-23'], ['Europe/Amsterdam', '2027-04-27'],
  ])('knows a holiday of %s on %s, a single region\'s included', (time_zone, date) => {
    vi.setSystemTime(Date.parse(`${date}T08:00:00Z`));
    expect(served({ time_zone, read_at: `${date}T06:00:00Z`, week: WEEK })!.days[0]).toMatchObject({ date, usual: true });
  });

  describe('over a year', () => {
    /** The days of a year (MM-DD) on which a point open every day from nine to six gives only its usual hours. */
    const usualDays = (time_zone: string, year: number) => {
      const found: string[] = [];
      for (let noon = Date.UTC(year, 0, 1, 12); noon < Date.UTC(year + 1, 0, 1); noon += 7 * 86_400_000) {
        vi.setSystemTime(noon);
        const told = served({ time_zone, read_at: new Date(noon).toISOString(), week: WEEK.map(() => [['09:00', '18:00']]) })!.days;
        expect(told).toHaveLength(7);
        found.push(...told.filter((day) => day.usual && day.date.startsWith(`${year}`)).map((day) => day.date.slice(5)));
      }
      return found;
    };

    // Easter is on 28 March 2027 and on 16 April 2028.
    it.each([
      ['Europe/Warsaw', 2027, '01-01 01-06 03-27 03-28 03-29 05-01 05-03 05-16 05-27 08-15 11-01 11-11 12-24 12-25 12-26 12-31'],
      ['Europe/Warsaw', 2028, '01-01 01-06 04-15 04-16 04-17 05-01 05-03 06-04 06-15 08-15 11-01 11-11 12-24 12-25 12-26 12-31'],
      ['Europe/Rome', 2027, '01-01 01-06 03-28 03-29 04-25 05-01 05-16 05-17 06-02 06-24 06-29 08-15 09-19 10-04 11-01 12-07 12-08 12-24 12-25 12-26 12-31'],
      ['Europe/Rome', 2028, '01-01 01-06 04-16 04-17 04-25 05-01 06-02 06-04 06-05 06-24 06-29 08-15 09-19 10-04 11-01 12-07 12-08 12-24 12-25 12-26 12-31'],
      ['Europe/Lisbon', 2027, '01-01 02-09 03-26 03-28 03-29 04-25 05-01 05-16 05-27 06-10 06-13 06-24 08-15 10-05 11-01 12-01 12-08 12-24 12-25 12-31'],
      ['Europe/Lisbon', 2028, '01-01 02-29 04-14 04-16 04-17 04-25 05-01 06-04 06-10 06-13 06-15 06-24 08-15 10-05 11-01 12-01 12-08 12-24 12-25 12-31'],
      // One on a Saturday is kept on the Friday before it, one on a Sunday on the Monday after.
      ['America/New_York', 2027, '01-01 01-18 02-15 03-28 05-16 05-31 06-18 06-19 07-04 07-05 09-06 10-11 11-11 11-25 12-24 12-25 12-31'],
      ['America/Los_Angeles', 2028, '01-01 01-17 02-21 04-16 05-29 06-04 06-19 07-04 09-04 10-09 11-10 11-11 11-23 12-24 12-25 12-31'],
    ])('knows the holidays of %s in %i, and calls every other day open', (zone, year, dates) => {
      expect(usualDays(zone, year).join(' ')).toBe(dates);
    });

    it('keeps Fuerteventura\'s feast on the Friday from 14 September', () => {
      expect(usualDays('Atlantic/Canary', 2029)).toContain('09-14');
      expect(usualDays('Atlantic/Canary', 2030)).toContain('09-20');
    });

    // Those of its regions too, and a Monday after one on a Sunday.
    it.each([
      [2027, '01-01 01-06 02-09 02-28 03-01 03-10 03-19 03-25 03-26 03-28 03-29 04-23 04-28 05-01 05-02 05-03 05-15 05-16 05-17 05-27 05-30 05-31 06-09 '
        + '06-17 06-24 07-25 07-26 07-28 07-31 08-05 08-15 08-16 09-02 09-08 09-11 09-15 09-24 10-07 10-09 10-11 10-12 11-01 11-09 12-03 12-06 12-08 '
        + '12-24 12-25 12-26 12-27 12-31', '02-02 09-17 10-04'],
      [2028, '01-01 01-06 02-28 02-29 03-01 03-10 03-19 03-20 04-13 04-14 04-16 04-17 04-23 04-24 04-28 05-01 05-02 05-15 05-17 05-30 05-31 06-04 '
        + '06-05 06-09 06-15 06-17 06-24 07-25 07-28 07-31 08-05 08-15 09-02 09-08 09-11 09-15 09-24 09-25 10-07 10-09 10-11 10-12 11-01 11-09 12-03 '
        + '12-04 12-06 12-08 12-24 12-25 12-26 12-31', '02-02'],
    ])('knows the holidays of Spain in %i, and the islands\' own in the Canaries', (year, dates, islands) => {
      expect(usualDays('Europe/Madrid', year).join(' ')).toBe(dates);
      expect(usualDays('Atlantic/Canary', year)).toEqual([...dates.split(' '), ...islands.split(' ')].sort());
    });
  });

  it('calls any day\'s ordinary hours the usual ones in a country whose holidays it doesn\'t know', () => {
    expect(served({ ...week, time_zone: 'Europe/Vienna' })!.days.every((day) => day.usual || !day.open.length)).toBe(true);
  });

  describe('at a point open day and night', () => {
    const ALL_DAY = [['00:00', '24:00']];
    const always = Array.from({ length: 7 }, () => ALL_DAY);

    it.each(['Europe/Warsaw', 'Europe/Budapest', 'Europe/Paris', 'Europe/Berlin'])('calls no day\'s hours the usual ones, holidays included, in %s', (time_zone) => {
      vi.setSystemTime(Date.parse('2026-12-31T08:00:00Z'));
      expect(days(served({ time_zone, read_at: '2026-12-31T06:00:00Z', week: always })))
        .toEqual(['12-31', '01-01', '01-02', '01-03', '01-04', '01-05', '01-06'].map((date) => `${date} 00:00–24:00`));
    });

    it.each([
      ['closes on Sundays', []], ['has shorter hours on Sundays', [['08:00', '20:00']]], ['closes for an hour', [['00:00', '03:00'], ['04:00', '24:00']]], ['doesn\'t tell its Sundays', null],
    ])('keeps them the usual ones when it %s, in a country whose holidays it doesn\'t know', (_, sunday) => {
      const hours = served({ ...week, time_zone: 'Europe/Vienna', week: [...always.slice(0, 6), sunday] })!;
      expect(hours.days.every((day) => day.usual || !day.open.length)).toBe(true);
      // The apps give the hours of a day that may differ, but of a whole one they would say nothing.
      expect(days(hours)![0]).toBe('10-07 00:00–23:59?');
    });

    it('is open day and night on an ordinary day too when it closes on Sundays, until the last minute of the day before', () => {
      vi.setSystemTime(Date.parse('2026-12-31T08:00:00Z'));
      expect(days(served({ ...week, read_at: '2026-12-31T06:00:00Z', week: [...always.slice(0, 6), []] })))
        .toEqual(['12-31 00:00–23:59?', '01-01 00:00–23:59?', '01-02 00:00–23:59', '01-03 closed', '01-04 00:00–24:00', '01-05 00:00–24:00', '01-06 00:00–24:00']);
    });

    it.each([
      ['closed', [], '23:59'], ['opening later', [['08:00', '20:00']], '23:59'], ['opening at midnight', [['00:00', '02:00']], '24:00'], ['not told', null, '24:00'],
    ])('ends a Saturday before a Sunday %s in time, also as the last day told', (_, sunday, until) => {
      vi.setSystemTime(Date.parse('2026-10-04T08:00:00Z'));
      expect(days(served({ ...week, read_at: '2026-10-04T06:00:00Z', week: [...always.slice(0, 6), sunday] }))!.at(-1)).toBe(`10-10 00:00–${until}`);
    });

    it('still gives a day the carrier wrote by its date as it is', () => {
      const hours = served({ ...week, time_zone: 'Europe/Vienna', week: always, days: { '2026-10-08': [] } });
      expect(days(hours)!.slice(0, 3)).toEqual(['10-07 00:00–23:59', '10-08 closed', '10-09 00:00–24:00']);
    });
  });

  it('ends once the parcel has left the point, was archived or marked as delivered, and never shows as stored', () => {
    for (const stage of ['delivered', 'in_transit', 'out_for_delivery', 'returned']) expect(served(week, {}, stage)).toBeUndefined();
    expect(served(week, { archived_at: '2026-10-07T07:00:00Z' })).toBeUndefined();
    expect(served(week, { marked_delivered_at: '2026-10-07T07:00:00Z' })).toBeUndefined();
    expect(withEventPlaces(parcel(week)).carrier_data).not.toHaveProperty('pickup_hours');
  });

  it('tells nothing for hours it can\'t read, for a week without any, or without the point', () => {
    for (const hours of [undefined, {}, { ...week, time_zone: 'Nowhere/Zone' }, { ...week, read_at: 'soon' }, { ...week, week: 'always' }, { ...week, week: WEEK.map(() => []) }]) {
      expect(served(hours as JsonObject | undefined)).toBeUndefined();
    }
    expect(served(week, { carrier_data: { pickup_hours: week } })).toBeUndefined();
    // A day written another way is unknown, the others stay.
    expect(days(served({ ...week, week: WEEK.map((day, index) => index === 2 ? ['09:00-12:00'] : day) }))![0]).toMatch(/^10-08 /);
  });
});
