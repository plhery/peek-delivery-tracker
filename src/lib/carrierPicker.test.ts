import { describe, expect, it } from 'vitest';
import { SELECTABLE_CARRIERS } from 'universal-parcel-scraper';
import { carrierInfo, recognitionAskedCarriers } from './carriers';
import { translate, type Translate } from '../i18n';
import {
  alphabetSections,
  canAskCarrier,
  carrierCheck,
  carrierChoiceSections,
  inReaderCountryFirst,
  carrierChoiceTags,
  carrierLine,
  carrierNameList,
  countryLine,
  foldForSearch,
  searchCarriers,
  shapeCarrier,
  usedCarrierIds,
} from './carrierPicker';
import { countryName } from 'universal-parcel-scraper/app';
import { carrierPages } from 'universal-parcel-scraper/pages';
import { CARD_CARRIERS } from '../generated/cardCarriers';
import { carrierPages as commonCarrierPages } from './carrierPages';
import type { CarrierId } from '../types';

const countryNames = (code: string) => [countryName(code, 'en-CH')];
const search = (query: string, preferred: CarrierId[] = []) =>
  searchCarriers(query, SELECTABLE_CARRIERS, { languageTag: 'en-CH', countryNames, preferred: new Set(preferred), pages: carrierPages });
const names = (query: string, preferred?: CarrierId[]) => search(query, preferred).map((result) => result.carrier.name);

describe('carrier search', () => {
  it('finds a name by its start, then by a later word', () => {
    expect(names('dpd').slice(0, 2).every((name) => name.startsWith('DPD '))).toBe(true);
    const post = names('post');
    const starting = post.filter((name) => foldForSearch(name).startsWith('post'));
    expect(post.slice(0, starting.length)).toEqual(starting);
    expect(starting).toEqual(expect.arrayContaining(['Post Haste', 'POST Luxembourg', 'Poșta Moldovei']));
    expect(post.slice(starting.length)).toContain('Swiss Post');
  });

  it('ignores case, accents and punctuation', () => {
    expect(foldForSearch('Colis Privé')).toBe('colis prive');
    expect(names('colis prive')[0]).toBe('Colis Privé');
    expect(names('jt').slice(0, 2).every((name) => name.startsWith('J&T '))).toBe(true);
    expect(names('jt')).toEqual(expect.arrayContaining(['J&T Cargo', 'J&T Express']));
    expect(names('4px')[0]).toBe('4PX');
  });

  it('finds a carrier by another name, and says which', () => {
    const [hugger] = search('hugger');
    expect(hugger.carrier.id).toBe('swiss-post-cargo');
    expect(hugger.alias).toBe('Hugger');
    expect(hugger.highlight).toBeUndefined();
    expect(names('die post')[0]).toBe('Swiss Post');
    expect(names('cainiao')[0]).toBe('AliExpress / Cainiao');
    expect(names('hermes uk')[0]).toBe('Evri UK');
  });

  it('marks the matched part of the name', () => {
    const colis = search('colis');
    expect(colis.map((result) => result.carrier.name)).toEqual(expect.arrayContaining(['Colis Privé', 'Colisweb', 'La Poste / Colissimo', 'Relais Colis']));
    expect(colis.find((result) => result.carrier.name === 'La Poste / Colissimo')?.highlight).toEqual([11, 16]);
  });

  it('finds carriers by the countries they deliver in, after any name', () => {
    const italy = names('italy');
    expect(italy).toEqual(expect.arrayContaining(['BRT', 'Poste Italiane', 'InPost']));
    expect(names('portugal')).toEqual(expect.arrayContaining(['CTT Portugal', 'MRW', 'SEUR']));
  });

  it('ranks the carriers that fit the number a little higher', () => {
    expect(names('gls')[0]).not.toBe('GLS Switzerland');
    expect(names('gls', ['gls-ch'])[0]).toBe('GLS Switzerland');
  });

  it('finds the carrier of a tracking page or a site someone pastes', () => {
    const ids = (query: string) => search(query).map((result) => result.carrier.id);
    expect(ids('https://www.inpost.pl/sledzenie-przesylek?number=000000000000000000000001')[0]).toMatch(/^inpost/);
    expect(ids('seur.com')).toContain('seur');
    expect(ids('HTTPS://WWW.SEUR.COM/')).toContain('seur');
    // Another host of the same site, and a page's own host before it.
    expect(ids('dpd.de')).toContain('dpd-de');
    expect(ids('dpd.de')).not.toContain('dhl');
    // A site of no carrier finds none by its address, and a name with a dot is still a name.
    expect(ids('shop.example.test/orders/1')).toEqual([]);
    expect(names('st. ').length).toBeGreaterThan(0);
  });

  it('finds a carrier without a page on Peek by its site once every carrier\'s pages are here', () => {
    const { id, host } = SELECTABLE_CARRIERS.filter((carrier) => !Object.hasOwn(CARD_CARRIERS, carrier.id) && !carrier.trackingUrl)
      .map((carrier) => ({ id: carrier.id, host: URL.parse(carrierPages(carrier.id).helpUrl ?? '')?.hostname }))
      .find((carrier) => carrier.host)!;
    const found = (pages: typeof carrierPages) => searchCarriers(`https://${host}/`, SELECTABLE_CARRIERS, { languageTag: 'en-CH', countryNames, pages })
      .map(({ carrier }) => carrier.id);
    expect(found(commonCarrierPages)).not.toContain(id);
    expect(found(carrierPages)).toContain(id);
  });

  it('finds nothing for text no carrier has', () => {
    expect(search('zzqx')).toEqual([]);
    expect(search('   ')).toEqual([]);
  });
});

describe('carrier sections', () => {
  it('groups every selectable carrier by initial, digits last', () => {
    const sections = alphabetSections(SELECTABLE_CARRIERS, 'en-CH');
    expect(sections.flatMap((section) => section.carriers)).toHaveLength(SELECTABLE_CARRIERS.length);
    expect(sections[0].letter).toBe('A');
    const numbered = sections.at(-1);
    const known = ['four-px', '5post', '17feia', '99minutos'];
    expect(numbered?.letter).toBe('#');
    expect(numbered?.carriers.map((carrier) => carrier.id).filter((id) => known.includes(id))).toEqual(known);
    expect(sections.find((section) => section.letter === 'C')?.carriers.map((carrier) => carrier.name))
      .toContain('Colis Privé');
  });

  it('files a Chinese name under the first letter of its pinyin, among the Latin names', () => {
    const named = (name: string) => ({ ...carrierInfo('zto'), name });
    const sections = alphabetSections(['中通快递', '顺丰速运', '圆通速递', '安能物流', 'DHL', '德邦快递', '韵达快递', 'ZTO', '4PX', '百世快递', '欧洲邮政', '厦航货运', '长荣海运', '重庆快递', '秘鲁邮政'].map(named), 'zh');
    expect(sections.map(({ letter, carriers }) => [letter, ...carriers.map(({ name }) => name)])).toEqual([
      ['A', '安能物流'], ['B', '百世快递', '秘鲁邮政'], ['C', '重庆快递', '长荣海运'], ['D', '德邦快递', 'DHL'], ['O', '欧洲邮政'], ['S', '顺丰速运'], ['X', '厦航货运'], ['Y', '圆通速递', '韵达快递'],
      ['Z', '中通快递', 'ZTO'], ['#', '4PX'],
    ]);
  });

  it("gives the Latin name of a carrier named in the reader's own writing, and finds the carrier by it", () => {
    const zto = { ...carrierInfo('zto'), name: '中通快递', latinName: 'ZTO Express', aliases: [] };
    const name = (code: string) => countryName(code, 'zh');
    expect(carrierLine(zto, name)).toBe('ZTO Express · 中国');
    expect(carrierLine(carrierInfo('swiss-post'), name)).toBe(countryLine(carrierInfo('swiss-post').countries, name));
    const find = (query: string) => searchCarriers(query, [carrierInfo('swiss-post'), zto], {
      languageTag: 'zh', countryNames, preferred: new Set(), pages: carrierPages,
    }).map(({ carrier, highlight, alias }) => ({ id: carrier.id, highlight, alias }));
    expect(find('中通')).toEqual([{ id: 'zto', highlight: [0, 2], alias: undefined }]);
    for (const query of ['zto', 'express', 'ztoexp', 'xpres']) expect(find(query), query).toEqual([{ id: 'zto', highlight: undefined, alias: undefined }]);
  });

  it('shows up to two countries, and none for a network across many', () => {
    const name = (code: string) => countryName(code, 'en-CH');
    expect(countryLine(['CH', 'LI'], name)).toBe('Switzerland · Liechtenstein');
    expect(countryLine(['FR', 'BE', 'ES', 'LU', 'PT'], name)).toBe('France · Belgium +3');
    expect(countryLine(carrierInfo('amazon-logistics').countries, name)).toBe('');
    expect(countryLine([], name)).toBe('');
  });

  it('lists the carriers of the latest parcels once each', () => {
    const parcels = [
      { carrier: 'dpd', createdAt: '2026-09-01T00:00:00Z' },
      { carrier: 'swiss-post', createdAt: '2026-09-03T00:00:00Z' },
      { carrier: 'unknown', createdAt: '2026-09-04T00:00:00Z' },
      { carrier: 'dpd', createdAt: '2026-09-02T00:00:00Z' },
      { carrier: 'planzer', createdAt: '2026-08-01T00:00:00Z' },
      { carrier: 'ups', createdAt: '2026-07-01T00:00:00Z' },
    ] as const;
    const selectable = (carrier: CarrierId) => carrierInfo(carrier).capabilities.selectable;
    expect(usedCarrierIds(parcels, selectable)).toEqual(['swiss-post', 'dpd', 'planzer']);
  });
});

describe('carrier check', () => {
  const number = '06080000000002';
  const asked = recognitionAskedCarriers(number) as CarrierId[];

  it('asks the carriers the detect route asks', () => {
    // The scraper names them; the answers below need several, DPD first for its Swiss depot prefix.
    expect(asked.length, 'several carriers share the shape').toBeGreaterThan(1);
    expect(asked[0]).toBe('dpd');
  });

  it('follows the number from settled to answered', () => {
    expect(carrierCheck({ applies: true, settled: false })).toEqual({ status: 'idle' });
    expect(carrierCheck({ applies: false, settled: true })).toEqual({ status: 'idle' });
    expect(carrierCheck({ applies: true, settled: true })).toEqual({ status: 'asking', asked: [] });
  });

  it('keeps a transport failure separate from the server list of checked carriers', () => {
    expect(carrierCheck({ applies: true, settled: true, failed: true })).toEqual({ status: 'failed', asked: [] });
    expect(carrierCheck({ applies: true, settled: true,
      answer: { trackingNumber: number, carrier: 'unknown', asked: ['ciblex'] } })).toEqual({ status: 'none', asked: ['ciblex'] });
  });

  it('reads the answer', () => {
    const answered = (answer: object) => carrierCheck({
      applies: true, settled: true, answer: { trackingNumber: number, carrier: 'unknown', ...answer },
    });
    expect(answered({ carrier: 'dpd', asked })).toEqual({ status: 'found', carrier: 'dpd' });
    expect(answered({ carrier: 'intl-post', asked })).toEqual({ status: 'none', asked });
    expect(answered({ recognized: ['dpd', 'ciblex'], asked })).toEqual({ status: 'several', carriers: ['dpd', 'ciblex'] });
    expect(answered({ asked })).toEqual({ status: 'none', asked });
    // One carrier failing is not "could not check"; every one failing is.
    expect(answered({ asked, unanswered: ['dpd'] })).toEqual({ status: 'none', asked });
    expect(answered({ asked, unanswered: asked })).toEqual({ status: 'failed', asked });
    // Tracking services that answered give the status, whatever the carriers said.
    expect(answered({ asked, providers: [{ provider: 'Ship24', outcome: 'no_history' }, { provider: 'Ordertracker', outcome: 'unavailable' }] }))
      .toEqual({ status: 'none', asked, services: true });
    expect(answered({ asked, providers: [{ provider: 'Ship24', outcome: 'unavailable' }] })).toEqual({ status: 'failed', asked, services: true });
    // A server that asked nobody leaves the number to routing.
    expect(answered({})).toEqual({ status: 'unasked' });
  });
});

describe('what a picker beside a number leads with', () => {
  const t: Translate = (key, variables) => translate('en', key, variables);
  const shape = (carrier: CarrierId, confidence: 'high' | 'low' | 'none', candidates: CarrierId[] = []) => ({ carrier, confidence, candidates });

  it('names carriers as one phrase in the reader’s language', () => {
    expect(carrierNameList(['dhl', 'ups', 'dpd'], 'en', 'en-CH')).toBe('DHL, UPS and DPD Switzerland');
    expect(carrierNameList(['dhl', 'ups'], 'de', 'de-CH')).toBe('DHL und UPS');
    expect(carrierNameList([], 'en', 'en-CH')).toBe('');
  });

  it('takes a carrier from the number only when its shape is certain', () => {
    expect(shapeCarrier(shape('ups', 'high'))).toBe('ups');
    expect(shapeCarrier(shape('unknown', 'low'))).toBeUndefined();
    expect(shapeCarrier(shape('intl-post', 'high'))).toBeUndefined();
  });

  it('asks direct carriers about a postal fallback while preserving concrete offline detection', () => {
    expect(canAskCarrier(shape('intl-post', 'high'), 'CE123436785FI')).toBe(true);
    expect(canAskCarrier(shape('intl-post', 'high'), 'RA123436785IR')).toBe(true);
    expect(canAskCarrier(shape('intl-post', 'high'), 'DEMO447120')).toBe(false);
    expect(canAskCarrier(shape('ups', 'high'), '1Z999AA10123456784')).toBe(false);
    expect(canAskCarrier(shape('unknown', 'low'), '12345677601231')).toBe(true);
    // A mobile number as dialled in the reader's country is nobody's to confirm.
    expect(canAskCarrier(shape('unknown', 'low'), '0981000001', 'PY')).toBe(false);
    expect(canAskCarrier(shape('unknown', 'low'), '0981000001', 'CH')).toBe(true);
  });

  it('lists the carriers that know the number, then those it fits, then those used before, each once', () => {
    const sections = carrierChoiceSections({
      detection: shape('unknown', 'low', ['dpd', 'seur', 'brt']),
      check: { status: 'several', carriers: ['dpd', 'seur'] },
      used: ['brt', 'ups', 'dpd'],
      t,
    });
    expect(sections).toEqual([
      { key: 'known', title: 'Know this number', carriers: ['dpd', 'seur'] },
      { key: 'fits', title: 'Fits this number', carriers: ['brt'] },
      { key: 'used', title: 'You’ve used', carriers: ['ups'] },
    ]);
    expect(carrierChoiceSections({ detection: shape('ups', 'high', ['ups']), check: { status: 'idle' }, t }))
      .toEqual([{ key: 'fits', title: 'Detected', carriers: ['ups'] }]);
    expect(carrierChoiceSections({ detection: shape('unknown', 'none'), check: { status: 'idle' }, t })).toEqual([]);
  });

  it('puts the carriers of the reader\'s country first among those a number fits, keeping detection\'s order otherwise', () => {
    const fits: CarrierId[] = ['fedex', 'dpd-fr', 'japan-post', 'dhl', 'yamato', 'sto', 'sagawa'];
    expect(inReaderCountryFirst(fits, 'JP')).toEqual(['japan-post', 'yamato', 'sagawa', 'fedex', 'dpd-fr', 'dhl', 'sto']);
    expect(inReaderCountryFirst(fits, null)).toEqual(fits);
    // Carriers based in the country, then those that also serve it.
    expect(inReaderCountryFirst(['dpd-fr', 'mondial-relay', 'bpost'], 'BE')).toEqual(['bpost', 'mondial-relay', 'dpd-fr']);
    expect(carrierChoiceSections({ detection: shape('unknown', 'low', fits), check: { status: 'idle' }, country: 'JP', t }))
      .toEqual([{ key: 'fits', title: 'Fits this number', carriers: ['japan-post', 'yamato', 'sagawa', 'fedex', 'dpd-fr', 'dhl', 'sto'] }]);
    expect(carrierChoiceSections({ detection: shape('unknown', 'low', fits), check: { status: 'idle' }, country: null, t }))
      .toEqual([{ key: 'fits', title: 'Fits this number', carriers: fits }]);
  });

  it('tags the carriers the check has asked or heard from', () => {
    expect(carrierChoiceTags({ status: 'asking', asked: ['dpd', 'seur'] }, t)).toEqual({});
    expect(carrierChoiceTags({ status: 'found', carrier: 'dpd' }, t)).toEqual({ dpd: { label: 'Has this parcel', tone: 'found' } });
    expect(carrierChoiceTags({ status: 'several', carriers: ['dpd', 'seur'] }, t)).toEqual({
      dpd: { label: 'Knows this number', tone: 'found' }, seur: { label: 'Knows this number', tone: 'found' },
    });
    expect(carrierChoiceTags({ status: 'none', asked: ['dpd'] }, t)).toEqual({});
  });
});
