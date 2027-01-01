import { describe, expect, it } from 'vitest';
import { foundCarriers, goodToKnow, packedCarriers, sentWith, unpackedCarriers } from './packedCarriers';

const carrier = (id: string, name: string, rest: Partial<Parameters<typeof packedCarriers>[0][number]> = {}) => ({ id, name, color: '#123456', send: [], limited: false, ...rest });
const CARRIERS = [
  carrier('zeta', 'Zeta Post'),
  carrier('correos-mx', 'Correos de México'),
  carrier('gls-de', 'GLS', { send: [{ field: 'postcode', required: true }] }),
  carrier('usps', 'USPS', { limited: true }),
  carrier('dpd-uk', 'DPD UK', { send: [{ field: 'postcode', required: false }, { field: 'phone_last4', required: false }] }),
  carrier('swiss-post', 'Swiss Post', { color: '#fc0' }),
  carrier('my-gls', 'My GLS', { send: [{ field: 'postcode', required: true }, { field: 'phone_last4', required: true }] }),
];
const listed = unpackedCarriers(packedCarriers(CARRIERS));
const ids = (...[query, shown]: [string, Parameters<typeof foundCarriers>[2]?]) => foundCarriers(listed, query, shown ?? 'all').map(({ id }) => id);

describe('the packed list of carriers', () => {
  it('carries each one whole, the best known first and the others by name', () => {
    expect(listed.map(({ id }) => id)).toEqual(['swiss-post', 'gls-de', 'usps', 'correos-mx', 'dpd-uk', 'my-gls', 'zeta']);
    for (const { id, name, color } of CARRIERS) expect(listed.find((one) => one.id === id)).toMatchObject({ name, color });
  });

  it('says what to send each with, and what is good to know', () => {
    expect(Object.fromEntries(listed.map((one) => [one.id, [sentWith(one), goodToKnow(one)]]))).toEqual({
      'swiss-post': ['Number', null], 'gls-de': ['Number and postcode', null], usps: ['Number', 'Not always, daily limit'], 'correos-mx': ['Number', null],
      'dpd-uk': ['Number', 'A postcode shows more'], 'my-gls': ['Number, postcode and phone digits', null], zeta: ['Number', null],
    });
  });

  it('finds a carrier by its name or its id, without accents, spaces or capitals', () => {
    expect(ids('correos de mexico')).toEqual(['correos-mx']);
    expect(ids('Correos-MX')).toEqual(['correos-mx']);
    expect(ids('dpduk')).toEqual(['dpd-uk']);
    expect(ids(' - ')).toHaveLength(CARRIERS.length);
    expect(ids('nobody')).toEqual([]);
  });

  it('puts those that start with what was typed first', () => {
    expect(ids('gls')).toEqual(['gls-de', 'my-gls']);
    expect(ids('post')).toEqual(['swiss-post', 'zeta']);
  });

  it('keeps to those that need a postcode, or that are not always read', () => {
    expect(ids('', 'postcode')).toEqual(['gls-de', 'my-gls']);
    expect(ids('my', 'postcode')).toEqual(['my-gls']);
    expect(ids('', 'limited')).toEqual(['usps']);
  });
});
