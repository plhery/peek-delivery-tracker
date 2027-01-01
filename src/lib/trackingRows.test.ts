import { afterEach, describe, expect, it } from 'vitest';
import { translate } from '../i18n';
import { answerFromCatalog, LIGHT_ANSWERS } from './carrierAnswers';
import type { Translate } from './messages';
import { underShownName } from './parcelAnswers';
import { numberLabel } from './trackingRows';

const inLocale = (locale: 'en' | 'zh'): Translate => (key, values) => translate(locale, key, values);

/** ZTO Express with its Chinese name, whatever the catalog holds. */
const withChineseName = () => answerFromCatalog({
  ...LIGHT_ANSWERS,
  carrierInfo: (id, locale) => ({ ...LIGHT_ANSWERS.carrierInfo(id), ...(id === 'zto' ? { name: locale === 'zh' ? '中通快递' : 'ZTO Express' } : {}) }),
  latinName: (id, locale) => (id === 'zto' && locale === 'zh' ? 'ZTO Express' : undefined),
});
afterEach(() => answerFromCatalog(LIGHT_ANSWERS));

describe('what stands over a tracking number', () => {
  it("names the carrier once a parcel has several numbers, and gives its Latin name where the page says another", () => {
    withChineseName();
    const label = (entry: Partial<Parameters<typeof numberLabel>[0]>, several: boolean, locale: 'en' | 'zh') =>
      numberLabel({ carrier: 'zto', ...entry }, several, inLocale(locale), locale);
    expect(label({}, false, 'en')).toBe('Tracking number');
    expect(label({}, true, 'en')).toBe('ZTO Express');
    expect(label({}, false, 'zh')).toBe(`${translate('zh', 'detail.trackingNumber')} · ZTO Express`);
    expect(label({}, true, 'zh')).toBe('中通快递 · ZTO Express');
    expect(label({ carrier: 'dhl' }, false, 'zh')).toBe(translate('zh', 'detail.trackingNumber'));
    expect(label({ tracksAs: true }, true, 'zh')).toBe(translate('zh', 'detail.tracksAs', { carrier: '中通快递' }));
    expect(label({ merged: true }, true, 'zh')).toBe(translate('zh', 'detail.mergedNumber'));
  });
});

describe("the link to a carrier's page", () => {
  it('names the carrier as the rest of the page does, and a page with a name of its own by that name', () => {
    withChineseName();
    const link = { carrier: { id: 'zto' as const }, name: 'ZTO Express', role: 'active' as const };
    expect(underShownName('zh')(link)).toEqual({ ...link, name: '中通快递' });
    expect(underShownName('en')(link)).toEqual(link);
    expect(underShownName('zh')({ ...link, name: '17TRACK' }).name).toBe('17TRACK');
  });
});
