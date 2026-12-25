import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  dateShowsYear,
  ended,
  firstOfMonth,
  localizedCalendarDate,
  localizedCalendarDateTime,
  localizedClockTime,
  localizedFullDate,
  nameList,
  sentences,
  formatDate,
  formatDateTime,
  formatExpectedDelivery,
  relativeTime,
  scanDate,
  timeZoneName,
} from './format';

const NOW = new Date('2026-07-01T12:00:00.000Z').getTime();

describe('relativeTime', () => {
  it('says "just now" under a minute', () => {
    expect(relativeTime('2026-07-01T11:59:30.000Z', NOW)).toBe('just now');
  });

  it('reports minutes, hours and days', () => {
    expect(relativeTime('2026-07-01T11:45:00.000Z', NOW)).toBe('15 min ago');
    expect(relativeTime('2026-07-01T09:00:00.000Z', NOW)).toBe('3 h ago');
    expect(relativeTime('2026-06-29T12:00:00.000Z', NOW)).toBe('2 d ago');
  });

  it('falls back to a date after a week', () => {
    expect(relativeTime('2026-06-10T12:00:00.000Z', NOW)).toBe(
      formatDate('2026-06-10T12:00:00.000Z'),
    );
  });

  it('returns empty string for invalid input', () => {
    expect(relativeTime('not-a-date', NOW)).toBe('');
  });
});

describe('formatDate / formatDateTime', () => {
  it('uses Swiss dd.mm.yyyy style', () => {
    const iso = new Date(2026, 11, 24, 14, 5).toISOString();
    expect(formatDate(iso)).toBe('24.12.2026');
    expect(formatDateTime(iso)).toBe('24.12.2026, 14:05');
  });

  it('returns empty string for invalid input', () => {
    expect(formatDate('nope')).toBe('');
    expect(formatDateTime('nope')).toBe('');
  });
});

describe('formatExpectedDelivery', () => {
  const today = new Date(2026, 6, 15, 12).getTime();

  it('uses friendly labels for yesterday, today and tomorrow', () => {
    expect(formatExpectedDelivery('2026-07-14', today)).toBe('yesterday');
    expect(formatExpectedDelivery('2026-07-15', today)).toBe('today');
    expect(formatExpectedDelivery('2026-07-16', today)).toBe('tomorrow');
  });

  it('formats other dates and preserves unrecognised carrier values', () => {
    expect(formatExpectedDelivery('2026-07-20', today)).toBe('20.07.2026');
    expect(formatExpectedDelivery('Awaiting carrier estimate', today)).toBe(
      'Awaiting carrier estimate',
    );
  });

  it('preserves DPD delivery windows while formatting their day', () => {
    expect(formatExpectedDelivery('2026-07-15 13:30–14:30', today)).toBe(
      'today, 13:30–14:30',
    );
    expect(formatExpectedDelivery('2026-07-16 09:00', today)).toBe(
      'tomorrow, 09:00',
    );
    expect(formatExpectedDelivery('2026-07-20 08:00-10:00', today)).toBe(
      '20.07.2026, 08:00–10:00',
    );
  });

  it('handles tomorrow across month boundaries', () => {
    const endOfMonth = new Date(2026, 6, 31, 12).getTime();
    expect(formatExpectedDelivery('2026-08-01', endOfMonth)).toBe('tomorrow');
  });
});


describe('readable localized calendar dates', () => {
  it.each([
    ['en-CH', 'Sat 12 Sep'], ['de-CH', 'Sa 12. Sept'],
    ['fr-CH', 'sam 12 sept'], ['it-CH', 'sab 12 set'],
    ['es-ES', 'sáb 12 sept'], ['pt-PT', 'sáb 12 set'], ['pt-BR', 'sáb 12 set'], ['pl-PL', 'sob 12 wrz'],
    ['ru-RU', 'сб 12 сент'],
  ])('formats dates and times in %s', (locale, expected) => {
    const date = new Date(2026, 8, 12, 14, 5);
    expect(localizedCalendarDate(date, locale, date.getTime())).toBe(expected);
    expect(localizedCalendarDateTime(date, locale, true, date.getTime())).toBe(`${expected}, 14:05`);
    // Read a year later, the date says its year.
    expect(localizedCalendarDate(date, locale, new Date(2027, 8, 12).getTime())).toBe(`${expected} 2026`);
  });

  it('writes the first of a month as the language says it', () => {
    const first = new Date(2027, 0, 1, 14, 5);
    const written = (tag: string) => localizedCalendarDate(first, tag, first.getTime());
    expect([written('fr-CH'), written('pt-BR'), written('pt-PT'), written('it-CH'), written('de-CH')])
      .toEqual(['ven 1er janv', 'sex 1º jan', 'sex 1 jan', 'ven 1 gen', 'Fr 1. Jan']);
    expect(localizedCalendarDate(new Date(2027, 0, 11), 'fr-CH', first.getTime())).toBe('lun 11 janv');
    expect(localizedFullDate(first, 'fr-FR')).toBe('vendredi 1er janvier 2027');
    expect(firstOfMonth('1 janvier 2027', 'fr-CH')).toBe('1er janvier 2027');
    expect(firstOfMonth('21 janvier 2027', 'fr-CH')).toBe('21 janvier 2027');
  });

  it('writes Chinese dates with their own characters, and runs the time on after a space', () => {
    const date = new Date(2026, 8, 12, 14, 5);
    expect(localizedCalendarDate(date, 'zh-CN', date.getTime())).toBe('9月12日周六');
    expect(localizedCalendarDate(date, 'zh-CN', new Date(2027, 8, 12).getTime())).toBe('2026年9月12日周六');
    expect(localizedCalendarDateTime(date, 'zh-CN', true, date.getTime())).toBe('9月12日周六 14:05');
  });

  it('leaves out the weekday when asked, as a carrier’s plan names its day', () => {
    const date = new Date(2026, 8, 12, 14, 5);
    const short = (locale: string, now = date.getTime()) => localizedCalendarDate(date, locale, now, { weekday: false });
    expect([short('en-GB'), short('de-DE'), short('fr-FR'), short('ru-RU'), short('zh-CN')]).toEqual(['12 Sep', '12. Sept', '12 sept', '12 сент', '9月12日']);
    expect(short('en-GB', new Date(2027, 8, 12).getTime())).toBe('12 Sep 2026');
  });

  it('writes on the clock of the zone the reader is in now, also after a flight with the page open', () => {
    const zone = process.env.TZ;
    const at = new Date('2026-09-12T22:30:00Z');
    const written = (place: string) => {
      process.env.TZ = place;
      return [localizedCalendarDateTime(at, 'en-GB', true, at.getTime()), localizedFullDate(at, 'en-US', { use24HourTime: false })];
    };
    try {
      expect(written('Europe/Zurich')).toEqual(['Sun 13 Sep, 00:30', 'Sunday, September 13, 2026, 12:30 AM']);
      expect(written('America/New_York')).toEqual(['Sat 12 Sep, 18:30', 'Saturday, September 12, 2026, 6:30 PM']);
      // An hour both sides of the clocks going back reads the same twice.
      const back = [new Date('2026-11-01T05:30:00Z'), new Date('2026-11-01T06:30:00Z')];
      expect(back.map((date) => localizedClockTime(date, 'en-GB'))).toEqual(['01:30', '01:30']);
      expect(localizedClockTime(at, 'en-GB', true, 'Asia/Tokyo')).toBe('07:30');
    } finally {
      if (zone === undefined) delete process.env.TZ;
      else process.env.TZ = zone;
    }
  });

  it('makes a formatter once for a whole list', () => {
    const made = vi.spyOn(Intl, 'DateTimeFormat');
    const write = (day: number) => localizedCalendarDateTime(new Date(2026, 8, day, 14, day), 'nl-BE', true, new Date(2026, 8, 12).getTime());
    expect([write(1), write(2), write(3)]).toEqual(['di 1 sep, 14:01', 'wo 2 sep, 14:02', 'do 3 sep, 14:03']);
    expect(made).toHaveBeenCalledTimes(2);
  });
});

describe('sentences and names in a row', () => {
  it('sets a space between two sentences, and none after a Chinese one', () => {
    expect(sentences('Ask DHL or the shop.', 'Peek can’t pass an address on.')).toBe('Ask DHL or the shop. Peek can’t pass an address on.');
    expect(sentences('请联系 DHL 或商家。', 'Peek 无法转交地址。')).toBe('请联系 DHL 或商家。Peek 无法转交地址。');
    expect(sentences(null, 'Peek can’t pass an address on.')).toBe('Peek can’t pass an address on.');
  });

  it('ends a line with the full stop of its language, once', () => {
    expect(ended('Today, 13:00–17:00', 'en-GB')).toBe('Today, 13:00–17:00.');
    expect(ended('No date yet…', 'en-GB')).toBe('No date yet…');
    expect(ended('今天 13:00–17:00', 'zh-CN')).toBe('今天 13:00–17:00。');
    expect(ended('还没有日期。', 'zh-CN')).toBe('还没有日期。');
  });

  it('lists names, a Chinese "and" set off from Latin ones', () => {
    expect(nameList(['DHL', 'UPS', 'DPD'], 'en-GB')).toBe('DHL, UPS and DPD');
    expect(nameList(['DHL', 'Evri'], 'de-DE', 'disjunction')).toBe('DHL oder Evri');
    expect(nameList(['DHL', 'UPS', 'DPD'], 'zh-CN')).toBe('DHL、UPS 和 DPD');
    expect(nameList(['顺丰速运', 'DHL'], 'zh-CN', 'disjunction')).toBe('顺丰速运或 DHL');
  });
});

describe('the year on a short date', () => {
  const at = (year: number, month: number, day: number, hour = 12) => new Date(year, month - 1, day, hour);

  it('leaves the year off this year, however far the date is', () => {
    expect(dateShowsYear(at(2026, 1, 1), at(2026, 12, 31).getTime())).toBe(false);
    expect(dateShowsYear(at(2026, 12, 31), at(2026, 1, 1).getTime())).toBe(false);
  });

  it('leaves it off across New Year, both ways, within a month', () => {
    // "Sun 28 Dec" read on 3 January, and an estimate for 2 January read on 28 December.
    expect(localizedCalendarDate(at(2025, 12, 28), 'en-CH', at(2026, 1, 3).getTime())).toBe('Sun 28 Dec');
    expect(localizedCalendarDate(at(2027, 1, 2), 'en-CH', at(2026, 12, 28).getTime())).toBe('Sat 2 Jan');
  });

  it('gives it from the 32nd day in another year, past or future', () => {
    expect(dateShowsYear(at(2025, 12, 1), at(2026, 1, 1).getTime())).toBe(false);
    expect(dateShowsYear(at(2025, 11, 30), at(2026, 1, 1).getTime())).toBe(true);
    expect(dateShowsYear(at(2027, 1, 31), at(2026, 12, 31).getTime())).toBe(false);
    expect(dateShowsYear(at(2027, 2, 1), at(2026, 12, 31).getTime())).toBe(true);
    // Counted in calendar days, whatever the hour on either side.
    expect(dateShowsYear(at(2025, 12, 1, 0), at(2026, 1, 1, 23).getTime())).toBe(false);
    expect(localizedCalendarDate(at(2025, 11, 28), 'en-CH', at(2026, 1, 3).getTime())).toBe('Fri 28 Nov 2025');
  });

  it('keeps each language\'s own order and marks', () => {
    const now = at(2026, 1, 3).getTime();
    expect(localizedCalendarDate(at(2025, 11, 28), 'de-CH', now)).toBe('Fr 28. Nov 2025');
    expect(localizedCalendarDate(at(2025, 11, 28), 'zh-CN', now)).toBe('2025年11月28日周五');
    expect(localizedCalendarDate(at(2025, 12, 28), 'de-CH', now)).toBe('So 28. Dez');
    expect(localizedCalendarDate(at(2025, 12, 28), 'zh-CN', now)).toBe('12月28日周日');
    expect(localizedCalendarDateTime(at(2025, 11, 28, 14), 'zh-CN', true, now)).toBe('2025年11月28日周五 14:00');
  });
});

describe('a date in full', () => {
  const date = new Date(2024, 10, 28, 14, 32);

  it('names the weekday, day, month and year, and the time when there is one', () => {
    expect(localizedFullDate(date, 'en-CH')).toBe('Thursday, 28 November 2024');
    expect(localizedFullDate(date, 'en-CH', { use24HourTime: true })).toBe('Thursday, 28 November 2024, 14:32');
    expect(localizedFullDate(date, 'en-US', { use24HourTime: false })).toBe('Thursday, November 28, 2024, 2:32 PM');
  });

  it('writes it as each language does', () => {
    expect(localizedFullDate(date, 'de-CH', { use24HourTime: true })).toBe('Donnerstag, 28. November 2024, 14:32');
    expect(localizedFullDate(date, 'fr-CH', { use24HourTime: true })).toBe('jeudi, 28 novembre 2024, 14:32');
    expect(localizedFullDate(date, 'zh-CN', { use24HourTime: true })).toBe('2024年11月28日星期四 14:32');
  });
});

describe('scanDate', () => {
  it('reads a scan dated by its day alone as that day on the reader\'s calendar, untimed', () => {
    // The start of the day in the carrier's zone can be the evening before for the reader.
    expect(scanDate({ occurredAt: new Date(2026, 9, 1, 23).toISOString(), day: '2026-10-02' })).toEqual({ date: new Date(2026, 9, 2), timed: false });
    expect(scanDate({ occurredAt: new Date(2026, 9, 2, 9, 12).toISOString() })).toEqual({ date: new Date(2026, 9, 2, 9, 12), timed: true });
    expect(scanDate({ occurredAt: new Date(2026, 9, 2, 9, 12).toISOString(), day: '2026-02-30' })).toEqual({ date: new Date(2026, 9, 2, 9, 12), timed: true });
    expect(scanDate({ occurredAt: 'not a date' })).toBeNull();
  });

  it('reads a status seen at a check as the check\'s day, untimed: the check\'s time is not the carrier\'s', () => {
    expect(scanDate({ occurredAt: new Date(2026, 9, 2, 14, 5).toISOString(), observed: true })).toEqual({ date: new Date(2026, 9, 2), timed: false });
    expect(scanDate({ occurredAt: 'not a date', observed: true })).toBeNull();
  });
});

describe('timeZoneName', () => {
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

  it('names a zone in the reader’s language by its name for the whole year, in summer as in winter', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-07-15T12:00:00Z'));
    expect(timeZoneName('en-GB', 'Europe/Paris')).toBe('Central European Time');
    expect(timeZoneName('de', 'Europe/Berlin')).toBe('Mitteleuropäische Zeit');
    expect(timeZoneName('en-US', 'America/New_York')).toBe('Eastern Time');
    vi.setSystemTime(new Date('2026-01-15T12:00:00Z'));
    expect(timeZoneName('fr', 'Europe/Paris')).toBe('heure d’Europe centrale');
    expect(timeZoneName('zh-CN', 'Europe/Helsinki')).toBe('东欧时间');
  });

  it('names the reader’s own zone when given none', () => {
    const own = new Intl.DateTimeFormat().resolvedOptions().timeZone;
    expect(timeZoneName('it', undefined)).toBe(timeZoneName('it', own));
  });

  it('gives the zone’s id where the engine names no zone for the whole year', () => {
    const Native = Intl.DateTimeFormat;
    vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(((locales?: string | string[], options?: Intl.DateTimeFormatOptions) => {
      if (options?.timeZoneName === 'longGeneric') throw new RangeError('timeZoneName');
      return new Native(locales, options);
    }) as unknown as typeof Intl.DateTimeFormat);
    expect(timeZoneName('es', 'America/Argentina/Buenos_Aires')).toBe('America/Argentina/Buenos Aires');
  });
});
