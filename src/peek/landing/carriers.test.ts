import { describe, expect, it } from 'vitest';
import { LANDING_CARRIERS, type LandingCarrierId } from '../../generated/landingCarriers';
import { carrierInfo } from '../../lib/carriers';
import { SUPPORTED_LOCALES } from '../../lib/locale';
import { landingCarrier, landingCarrierList } from './carriers';

const ids = Object.keys(LANDING_CARRIERS) as LandingCarrierId[];

describe('the landing carriers', () => {
  it('match the catalog in every language: run node scripts/generate-landing-carriers.mjs when they do not', () => {
    for (const locale of [undefined, ...SUPPORTED_LOCALES, 'de-CH', 'pt-BR', 'zh-Hant', 'ja']) {
      for (const id of ids) {
        const { name, color } = carrierInfo(id, locale);
        expect(landingCarrier(id, locale), `${id} in ${locale}`).toEqual({ id, name, color });
      }
    }
  });

  it('name a list as the catalog names it', () => {
    expect(landingCarrierList(['dhl', 'ups', 'swiss-post'], 'en', 'en')).toBe(
      new Intl.ListFormat('en', { type: 'conjunction' }).format((['dhl', 'ups', 'swiss-post'] as const).map((id) => carrierInfo(id, 'en').name)),
    );
  });
});
