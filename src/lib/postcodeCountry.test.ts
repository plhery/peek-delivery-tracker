import { describe, expect, it } from 'vitest';
import { carrierRequirements } from './carriers';
import {
  COUNTRIES,
  countryOfPostcode,
  initialPostcodeCountry,
  postcodeCountries,
  postcodeFieldFor,
  postcodeFormCountry,
  postcodeMayBeFrom,
  readsPostcodeCountry,
  sentPostcodeCountry,
  storedPostcodeCountry,
  takesAnyPostcode,
} from './postcodeCountry';
import { postcodeExample } from './postcodeExample';

const POSTNL = '3SABCD826405193';
const DPD = '06080000000001';

describe('postcode countries', () => {
  it('names the country only where the carrier’s lookup reads it, from any country when its check reads any shape', () => {
    expect(takesAnyPostcode('spring-gds', POSTNL)).toBe(true);
    expect(readsPostcodeCountry('spring-gds', POSTNL)).toBe(true);
    expect(postcodeCountries('spring-gds', POSTNL)).toBe(COUNTRIES);
    // DPD takes any country’s postcode and GLS Switzerland its two countries’, but both read the postcode alone.
    expect(takesAnyPostcode('dpd', DPD)).toBe(true);
    expect(readsPostcodeCountry('dpd', DPD)).toBe(false);
    expect(postcodeCountries('dpd', DPD)).toEqual(['CH']);
    expect(takesAnyPostcode('gls-ch', '12345678901')).toBe(false);
    expect(postcodeCountries('gls-ch', '12345678901')).toEqual(['CH']);
  });

  it('starts on the first known country the carrier takes, then its home', () => {
    expect(initialPostcodeCountry('spring-gds', POSTNL, [undefined, 'BE', 'DE'])).toBe('BE');
    expect(initialPostcodeCountry('spring-gds', POSTNL, [null])).toBe('NL');
    expect(initialPostcodeCountry('dpd', DPD, ['FR'])).toBe('CH');
    expect(initialPostcodeCountry('gls-ch', '12345678901', ['LI'])).toBe('CH');
  });

  it('takes the country whose form the postcode has, and otherwise the one named', () => {
    const forms = { '1234-567': 'PT', '1012 AB': 'NL', '1012ab': 'NL', 'LV-1010': 'LV', '00-001': 'PL', 'SW1A 1AA': 'GB', 'K1A 0B1': 'CA', '100-0001': 'JP', '01310-100': 'BR' };
    for (const [postcode, country] of Object.entries(forms)) expect([postcode, postcodeFormCountry(postcode)]).toEqual([postcode, country]);
    // Several countries write these, or none.
    for (const postcode of ['1000', '75001', '110001', 'GY1 1AA', '', null]) expect(postcodeFormCountry(postcode)).toBeNull();
    expect(countryOfPostcode('spring-gds', POSTNL, '1234-567', 'GB')).toBe('PT');
    expect(countryOfPostcode('spring-gds', POSTNL, '1012 AB', 'BE')).toBe('NL');
    expect(countryOfPostcode('spring-gds', POSTNL, '1000', 'BE')).toBe('BE');
    // A carrier whose lookup reads the postcode alone, or offers no such country, keeps the one named.
    expect(countryOfPostcode('dpd', DPD, '1234-567', 'CH')).toBe('CH');
    expect(countryOfPostcode('gls-ch', '12345678901', '1012 AB', 'LI')).toBe('LI');
  });

  it('says whether a postcode can be one of a country', () => {
    for (const [postcode, country] of [['10115', 'DE'], ['D-10115', 'DE'], ['0150', 'NO'], ['111 20', 'SE'], ['11120', 'SE'], ['75001', 'FR'],
      ['1012 AB', 'NL'], ['1012', 'NL'], ['1000-001', 'PT'], ['1000', 'PT'], ['00001', 'PL'], ['1050', 'LV'], ['LV-1050', 'LV'], ['L-1009', 'LU'],
      ['10001', 'US'], ['10001-1234', 'US'], ['SW1A 1AA', 'GB'], ['GY1 1AA', 'GB'], ['A65 F4E2', 'IE'],
      // Peek has no example of these.
      ['01310100', 'BR'], ['123', 'MX']]) expect([postcode, country, postcodeMayBeFrom(postcode!, country!)]).toEqual([postcode, country, true]);
    for (const [postcode, country] of [['0150', 'DE'], ['1012 AB', 'DE'], ['1012 AB', 'BE'], ['75001', 'NL'], ['75001', 'CH'], ['8000', 'FR'],
      ['SW1A 1AA', 'FR'], ['10115', 'GB'], ['A1B 2C3', 'US'], ['1000-001', 'ES'], ['12AB', 'IT']]) {
      expect([postcode, country, postcodeMayBeFrom(postcode!, country!)]).toEqual([postcode, country, false]);
    }
  });

  it('sends a country only when it is not the carrier’s home', () => {
    expect(sentPostcodeCountry('spring-gds', 'BE')).toBe('BE');
    expect(sentPostcodeCountry('spring-gds', 'NL')).toBeUndefined();
    expect(sentPostcodeCountry('spring-gds', null)).toBeUndefined();
  });

  it('shapes the field for a postcode from abroad with that country’s example', () => {
    const [own] = carrierRequirements('spring-gds', POSTNL);
    // At home its own shape, with room for a postcode from abroad.
    const home = postcodeFieldFor(own, 'spring-gds', POSTNL, 'NL');
    expect(home).toEqual({ ...own, maxLength: 12 });
    expect(postcodeFieldFor(own, 'spring-gds', POSTNL, null)).toBe(home);
    const belgian = postcodeFieldFor(own, 'spring-gds', POSTNL, 'BE');
    expect(belgian).toMatchObject({ field: 'dpdPostcode', maxLength: 12, inputMode: 'text', placeholder: '1000' });
    // The same field each time, so it compares as a requirement does.
    expect(postcodeFieldFor(own, 'spring-gds', POSTNL, 'BE')).toBe(belgian);
    const shape = new RegExp(belgian.pattern!);
    for (const postcode of ['1000', '1012 AB', 'SW1A 1AA', '00-001']) expect(shape.test(postcode)).toBe(true);
    for (const postcode of ['12', 'abcde', '1000/2']) expect(shape.test(postcode)).toBe(false);
    expect(postcodeExample('spring-gds', belgian, 'FR')).toBe('1000');
    // A country without an example shows none, rather than the carrier's own.
    expect(postcodeExample('spring-gds', postcodeFieldFor(own, 'spring-gds', POSTNL, 'AQ'), 'FR')).toBeUndefined();
    // A carrier that checks its own countries’ shapes, or reads the postcode alone, keeps its field.
    const [swiss] = carrierRequirements('gls-ch', '12345678901');
    expect(postcodeFieldFor(swiss, 'gls-ch', '12345678901', 'LI')).toBe(swiss);
    const [dpd] = carrierRequirements('dpd', DPD);
    expect(postcodeFieldFor(dpd, 'dpd', DPD, 'FR')).toBe(dpd);
  });

  it('reads the stored country only while the parcel holds the postcode it came with', () => {
    const data = { postcode_country: { postcode: '1000', country: 'BE' } };
    expect(storedPostcodeCountry(data, '1000')).toBe('BE');
    expect(storedPostcodeCountry(data, '1012 AB')).toBeUndefined();
    expect(storedPostcodeCountry(data, null)).toBeUndefined();
    expect(storedPostcodeCountry({ postcode_country: { postcode: '1000', country: 'be' } }, '1000')).toBeUndefined();
    expect(storedPostcodeCountry(null, '1000')).toBeUndefined();
  });
});
