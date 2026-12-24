import { CARRIER_IDS, normalizeTrackingNumber } from 'universal-parcel-scraper';
import { describe, expect, it } from 'vitest';
import parseInputs from '../../shared/parse-inputs.json';
import { CARD_CARRIERS } from '../generated/cardCarriers';
import { COMMON_CARRIER_PAGES } from '../generated/commonCarrierPages';
import type { CarrierId } from '../types';
import { CatalogNeeded } from './carrierAnswers';
import * as catalog from './carriers';
import { SUPPORTED_LOCALES } from './locale';
import * as answers from './parcelAnswers';
import { LIGHT_PARCEL_ANSWERS } from './parcelAnswers';

const LISTED = Object.keys(CARD_CARRIERS) as CarrierId[];
const OTHER = CARRIER_IDS.find((id) => !LISTED.includes(id))!;
const NUMBERS = [...new Set(parseInputs.map((input) => normalizeTrackingNumber(input)))].filter((number) => /^[A-Z\d]+$/.test(number));
/** What the short lists say, or `'?'` where they leave the question to the catalog. */
function light<Answer>(ask: () => Answer): Answer | '?' {
  try { return ask(); } catch (reason) {
    if (reason instanceof CatalogNeeded) return '?';
    throw reason;
  }
}
type Parcel = Parameters<typeof LIGHT_PARCEL_ANSWERS.parcelTrackingLinks>[0];
/** The carriers' pages as the parcel's page lists them. */
const pages = (links: readonly { carrier: { id: CarrierId }; name: string; role: string }[]) => links.map(({ carrier, name, role }) => `${role} ${carrier.id} ${name}`);
/** Both answers to what a parcel's numbers and pages are, the light one `'?'` when it is left to the catalog. */
const both = (parcel: Parcel, locale?: string) => [
  light(() => ({ numbers: LIGHT_PARCEL_ANSWERS.parcelTrackingNumbers(parcel), pages: pages(LIGHT_PARCEL_ANSWERS.parcelTrackingLinks(parcel, locale)) })),
  { numbers: catalog.parcelTrackingNumbers(parcel), pages: pages(catalog.parcelTrackingLinks(parcel, locale)) },
] as const;

describe('what a parcel\'s whole page knows of carriers before the catalog', () => {
  it('names the pages of every carrier with a page on Peek as the catalog does, in every language', () => {
    for (const carrier of LISTED) for (const locale of [undefined, ...SUPPORTED_LOCALES]) {
      const [before, after] = both({ carrier, trackingNumber: 'TEST12345678' }, locale);
      expect(before, `${carrier} ${locale}`).toEqual(after);
      expect(LIGHT_PARCEL_ANSWERS.trackingSiteName(carrier, locale), carrier).toBe(answers.trackingSiteName(carrier, locale));
    }
    for (const id of LISTED) {
      expect(LIGHT_PARCEL_ANSWERS.hasParcelPage(id), id).toBe(answers.hasParcelPage(id));
      expect(LIGHT_PARCEL_ANSWERS.carrierTrackingHintKey(id), id).toBe(catalog.carrierTrackingHintKey(id));
    }
  });

  it('opens a carrier\'s search and help pages in the reader\'s language as the catalog does', () => {
    for (const id of LISTED) for (const url of COMMON_CARRIER_PAGES[id]!) for (const locale of [undefined, ...SUPPORTED_LOCALES]) {
      if (url) expect(LIGHT_PARCEL_ANSWERS.localizedCarrierUrl(id, url, locale), `${id} ${locale}`).toBe(catalog.localizedCarrierUrl(id, url, locale));
    }
  });

  it('keeps a number, and lists it with its page, as the catalog does, whoever has the parcel', () => {
    expect(NUMBERS.length).toBeGreaterThan(150);
    const wrong: string[] = [];
    let left = 0, asked = 0;
    for (const trackingNumber of NUMBERS) {
      expect(LIGHT_PARCEL_ANSWERS.normalizeTrackingNumber(trackingNumber)).toBe(normalizeTrackingNumber(trackingNumber));
      for (const carrier of ['swiss-post', 'dhl', 'aliexpress', 'planzer', 'spring-gds', 'amazon-logistics', 'amazon-shipping', 'serpost', 'unknown'] as CarrierId[]) {
        expect(LIGHT_PARCEL_ANSWERS.requiresAmazonAccount(carrier, trackingNumber), `${carrier} ${trackingNumber}`).toBe(answers.requiresAmazonAccount(carrier, trackingNumber));
        const [before, after] = both({ carrier, trackingNumber });
        asked++;
        if (before === '?') left++;
        else if (JSON.stringify(before) !== JSON.stringify(after)) wrong.push(`${carrier} ${trackingNumber}: ${JSON.stringify(before)}, not ${JSON.stringify(after)}`);
      }
    }
    expect(wrong).toEqual([]);
    // Swiss postal numbers, which may be AliExpress's.
    expect(left / asked).toBeLessThan(.02);
  });

  it('tells a parcel handed on, merged, named elsewhere or read by a tracking service as the catalog does', () => {
    const own = { carrier: 'dhl' as CarrierId, trackingNumber: '00340434161094042557' };
    const parcels: Parcel[] = [
      { ...own, trackingSource: 'gls-de' },
      { ...own, trackingSource: 'gls-de', activeTrackingNumber: 'TEST99887766' },
      { ...own, originalCarrier: 'aliexpress', originalTrackingNumber: 'LP00123456789012' },
      { ...own, carrier: 'gls-de', originalCarrier: 'serpost', originalTrackingNumber: 'TEST11223344' },
      { ...own, deliveryCarrier: 'gls-de' },
      { ...own, deliveryCarrier: 'gls-de', deliveryTrackingNumber: 'TEST99887766' },
      { ...own, deliveryCarrier: 'gls-de', deliveryTrackingNumber: own.trackingNumber },
      { ...own, deliveryCarrier: 'serpost', deliveryTrackingNumber: 'TEST99887766' },
      { ...own, canonicalTrackingNumber: 'TEST55667788', mergedParcel: { trackingNumber: 'TEST22334455' } },
      { ...own, canonicalTrackingNumber: own.trackingNumber, mergedParcel: { trackingNumber: own.trackingNumber } },
      ...['17TRACK', 'ParcelsApp', 'Ship24', 'Ordertracker', 'Postal Ninja', 'UPU'].flatMap((trackingProvider) => [
        { ...own, trackingProvider }, { ...own, trackingProvider, carrierAnswered: true }, { ...own, carrier: 'unknown' as CarrierId, trackingProvider },
        { ...own, trackingProvider, originalCarrier: 'aliexpress' as CarrierId, originalTrackingNumber: 'LP00123456789012' }]),
    ];
    for (const parcel of parcels) {
      const [before, after] = both(parcel, 'fr');
      expect(before, JSON.stringify(parcel)).toEqual(after);
    }
  });

  it('leaves a number kept with a slip to the catalog where its carrier wrote it right', () => {
    const slip = { carrier: 'dhl' as CarrierId, trackingNumber: 'GZXH0000123456Y' };
    expect(both(slip)[0]).toEqual(both(slip)[1]);
    const right = { ...slip, canonicalTrackingNumber: 'GZXH0000123456YQ' };
    expect(both(right)[0]).toBe('?');
    expect(both(right)[1].numbers).toHaveLength(1);
  });

  it('leaves the rest to the catalog', () => {
    const left: (() => unknown)[] = [
      () => LIGHT_PARCEL_ANSWERS.hasParcelPage(OTHER),
      () => LIGHT_PARCEL_ANSWERS.parcelTrackingLinks({ carrier: OTHER, trackingNumber: 'TEST12345678' }),
      () => LIGHT_PARCEL_ANSWERS.parcelTrackingLinks({ carrier: 'dhl', trackingNumber: 'TEST12345678', trackingProvider: 'Another service' }),
      () => LIGHT_PARCEL_ANSWERS.localizedCarrierUrl('swiss-post', 'https://www.post.ch/elsewhere', 'fr'),
      () => LIGHT_PARCEL_ANSWERS.normalizeTrackingNumber('test 1234'),
    ];
    for (const ask of left) expect(ask).toThrow(CatalogNeeded);
    // Some of its journeys are hidden, by the number.
    for (const id of LISTED.filter((carrier) => catalog.carrierInfo(carrier).hidesDestinationLeg)) expect(() => LIGHT_PARCEL_ANSWERS.hidesDestinationLeg(id, 'TEST12345678')).toThrow(CatalogNeeded);
    for (const id of LISTED.filter((carrier) => !catalog.carrierInfo(carrier).hidesDestinationLeg)) expect(LIGHT_PARCEL_ANSWERS.hidesDestinationLeg(id, 'TEST12345678')).toBe(false);
  });

  it('gives way to the catalog wherever that is loaded', () => {
    expect(answers.parcelTrackingLinks({ carrier: 'dhl', trackingNumber: '00340434161094042557' })[0]!.url).toMatch(/^https:/);
    expect(answers.hasParcelPage(OTHER)).toBe(!!catalog.carrierInfo(OTHER).trackingUrl);
    expect(answers.normalizeTrackingNumber('test 1234')).toBe('TEST1234');
  });
});
