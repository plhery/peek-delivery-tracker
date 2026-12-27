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

  it('calls any day\'s ordinary hours the usual ones in a country whose holidays it doesn\'t know', () => {
    expect(served({ ...week, time_zone: 'Europe/Madrid' })!.days.every((day) => day.usual || !day.open.length)).toBe(true);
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
    ])('keeps them the usual ones when it %s', (_, sunday) => {
      const hours = served({ ...week, time_zone: 'Europe/Warsaw', week: [...always.slice(0, 6), sunday] })!;
      expect(hours.days.every((day) => day.usual || !day.open.length)).toBe(true);
      expect(hours.days[0]).toMatchObject({ date: '2026-10-07', usual: true });
    });

    it('still gives a day the carrier wrote by its date as it is', () => {
      const hours = served({ ...week, time_zone: 'Europe/Warsaw', week: always, days: { '2026-10-08': [] } });
      expect(days(hours)!.slice(0, 3)).toEqual(['10-07 00:00–24:00', '10-08 closed', '10-09 00:00–24:00']);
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
