import { describe, expect, it } from 'vitest';
import zones from './zoneCountries.fixture.json';
import { zoneCountry } from './zoneCountries';

// Every zone and every link of the IANA tz database (2026f, public domain), by the country its zone.tab gives. A link
// stands for the place its own name says: Asia/Calcutta is India's, Africa/Asmera Eritrea's.
const named = Object.entries(zones).flatMap(([country, names]) => names.split(' ').map((zone) => [zone, country] as const));

describe('the country of a time zone', () => {
  it('knows every name of the tz database, the replaced ones too', () => {
    expect(named.length).toBeGreaterThan(590);
    const wrong = named.filter(([zone, country]) => !zone.startsWith('Antarctica/') && zoneCountry(zone) !== (country === 'none' ? null : country))
      .map(([zone, country]) => `${zone}: ${zoneCountry(zone)}, not ${country}`);
    expect(wrong).toEqual([]);
  });

  it('knows the name a browser gives for each', () => {
    const country = new Map(named);
    const wrong = named.flatMap(([zone]) => {
      let given: string;
      try { given = new Intl.DateTimeFormat('en', { timeZone: zone }).resolvedOptions().timeZone; } catch { return []; }
      const home = country.get(given);
      return !home || given.startsWith('Antarctica/') || zoneCountry(given) === (home === 'none' ? null : home) ? [] : [given];
    });
    expect(wrong).toEqual([]);
  });

  it('names none for an offset, or a name nobody knows', () => {
    for (const zone of ['', '+05:30', 'Etc/GMT-3', 'Mars/Olympus_Mons', 'constructor']) expect(zoneCountry(zone), zone).toBeNull();
  });
});
