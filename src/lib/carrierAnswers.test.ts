import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AMAZON_NUMBER_PATTERN, CARRIER_IDS, normalizeTrackingNumber } from 'universal-parcel-scraper';
import { describe, expect, it } from 'vitest';
import carrierPages from '../../content/carriers/index.json';
import parseInputs from '../../shared/parse-inputs.json';
import { AMAZON_NUMBER, CARD_CARRIERS } from '../generated/cardCarriers';
import type { CarrierId } from '../types';
import { CatalogNeeded, LIGHT_ANSWERS, latinNameBeside } from './carrierAnswers';
import * as answers from './carrierAnswers';
import { activeTrackingCarrierId, carrierInfo, formatTrackingNumber, latinName, tracksAutomatically } from './carriers';
import { SUPPORTED_LOCALES } from './locale';

// Read rather than imported: the web image's build checks this file's types without the apps' folders.
const detectionGolden = JSON.parse(readFileSync(join(__dirname, '../../ios/PeekDeliveryTracker/Resources/DetectionGolden.json'), 'utf8')) as { input: string }[];
const LISTED = Object.keys(CARD_CARRIERS) as CarrierId[];
/** Every number the apps' tests share, as a parcel keeps it. */
const NUMBERS = [...new Set([...detectionGolden.map(({ input }) => input), ...parseInputs].map((input) => normalizeTrackingNumber(input)))]
  .filter((number) => /^[A-Z\d]+$/.test(number));
/** What the light list says, or `'?'` where it leaves the question to the catalog. */
function light<Answer>(ask: () => Answer): Answer | '?' {
  try { return ask(); } catch (reason) {
    if (reason instanceof CatalogNeeded) return '?';
    throw reason;
  }
}

describe('what a parcel\'s page knows of carriers before the catalog', () => {
  it('lists every carrier with a page on Peek, and no carrier (npm run guides)', () => {
    const paged = new Set(carrierPages.map(({ catalog }) => catalog));
    expect(LISTED).toEqual([...CARRIER_IDS.filter((id) => paged.has(id)).sort(), 'unknown']);
    expect(AMAZON_NUMBER.source).toBe(AMAZON_NUMBER_PATTERN);
  });

  it('names and colours each as the catalog does, in every language', () => {
    for (const id of LISTED) for (const locale of [undefined, ...SUPPORTED_LOCALES]) {
      const { name, color } = carrierInfo(id, locale);
      expect(LIGHT_ANSWERS.carrierInfo(id, locale), `${id} ${locale}`).toEqual({ id, name, color });
      expect(LIGHT_ANSWERS.latinName(id, locale), `${id} ${locale}`).toBe(latinName(id, locale));
    }
  });

  it("gives the Latin name beside a name in the reader's own writing, and none beside a name Peek translates", () => {
    const zto = { displayName: 'ZTO Express', displayNames: { zh: '中通快递' } };
    expect(latinNameBeside('中通快递', zto)).toBe('ZTO Express');
    expect(latinNameBeside('ZTO Express', zto)).toBeUndefined();
    expect(latinNameBeside('未知快递公司', { displayName: 'Unknown carrier', displayNames: { en: 'Unknown carrier', zh: '未知快递公司' } })).toBeUndefined();
    for (const locale of SUPPORTED_LOCALES) expect(latinName('unknown', locale), locale).toBeUndefined();
    // No reader of a language in Latin letters loses the name they know.
    for (const id of CARRIER_IDS) expect(latinName(id, 'en'), id).toBeUndefined();
  });

  it('knows which ones Peek only links to, and which deliver in China alone', () => {
    for (const id of LISTED) {
      expect(LIGHT_ANSWERS.isCarrier(id)).toBe(true);
      expect(LIGHT_ANSWERS.tracksAutomatically(id), id).toBe(tracksAutomatically(id));
      expect(LIGHT_ANSWERS.inChinaAlone(id), id).toBe(carrierInfo(id).countries.join() === 'CN');
    }
  });

  it('leaves any other carrier to the catalog', () => {
    const other = CARRIER_IDS.find((id) => !LISTED.includes(id))!;
    for (const id of [other, 'constructor'] as CarrierId[]) {
      expect(() => LIGHT_ANSWERS.carrierInfo(id)).toThrow(CatalogNeeded);
      expect(() => LIGHT_ANSWERS.isCarrier(id)).toThrow(CatalogNeeded);
    }
  });

  it('finds the carrier followed, and writes a number, as the catalog does', () => {
    expect(NUMBERS.length).toBeGreaterThan(1_000);
    const wrong: string[] = [];
    let left = 0;
    for (const trackingNumber of NUMBERS) for (const carrier of ['swiss-post', 'dhl', 'aliexpress', 'planzer', 'postlogistics', 'amazon-logistics', 'amazon-shipping', 'unknown'] as CarrierId[]) {
      const same = (what: string, given: string, right: string) => { if (given !== right) wrong.push(`${what} of ${trackingNumber} (${carrier}): ${given}, not ${right}`); };
      const followed = light(() => LIGHT_ANSWERS.activeTrackingCarrierId({ carrier, trackingNumber }));
      if (followed === '?') left++;
      else same('carrier', followed, activeTrackingCarrierId({ carrier, trackingNumber }));
      const handed = { carrier, trackingNumber, trackingSource: 'gls-de' as CarrierId };
      same('second carrier', LIGHT_ANSWERS.activeTrackingCarrierId(handed), activeTrackingCarrierId(handed));
      const written = light(() => LIGHT_ANSWERS.formatTrackingNumber(trackingNumber, carrier));
      if (written !== '?' || carrier !== 'postlogistics') same('writing', written, formatTrackingNumber(trackingNumber, carrier));
    }
    expect(wrong).toEqual([]);
    // Swiss postal numbers, which may be AliExpress's.
    expect(left / NUMBERS.length / 8).toBeLessThan(.02);
  });

  it('gives way to the catalog wherever that is loaded', () => {
    const other = CARRIER_IDS.find((id) => !LISTED.includes(id))!;
    expect(answers.carrierInfo(other, 'fr').name).toBe(carrierInfo(other, 'fr').name);
    expect(answers.isCarrier(other)).toBe(true);
    expect(answers.isCarrier('no-such-carrier' as CarrierId)).toBe(false);
  });
});
