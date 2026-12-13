import { describe, expect, it } from 'vitest';
import { fromShop, shopId, shopName } from './shops';

describe('shops', () => {
  it('knows a shop by its id, its name in any case, or its site', () => {
    expect(shopId('amazon')).toBe('amazon');
    expect(shopId(' TEMU ')).toBe('temu');
    expect(shopId('AliExpress')).toBe('aliexpress');
    expect(shopId('amazon.co.uk')).toBe('amazon');
    expect(shopId('Amazon.fr')).toBe('amazon');
    expect(shopId('www.temu.com')).toBe('temu');
  });

  it('knows no other shop', () => {
    expect(shopId('Zalando')).toBeNull();
    expect(shopId('amazonia')).toBeNull();
    expect(shopId('my amazon order')).toBeNull();
    expect(shopId('')).toBeNull();
    expect(shopId(42)).toBeNull();
  });

  it('stores a known shop in its own spelling and any other name on one line', () => {
    expect(shopName('amazon.de')).toBe('Amazon');
    expect(shopName('EBAY')).toBe('eBay');
    expect(shopName('  Zalando \n Lounge ')).toBe('Zalando Lounge');
    expect(shopName('x'.repeat(50))).toHaveLength(40);
    expect(shopName('   ')).toBeNull();
    expect(shopName(undefined)).toBeNull();
  });

  it('serves a stored name with the known shop it is', () => {
    expect(fromShop('Temu')).toEqual({ id: 'temu', name: 'Temu' });
    expect(fromShop('Zalando')).toEqual({ id: null, name: 'Zalando' });
    expect(fromShop(null)).toBeNull();
    expect(fromShop('')).toBeNull();
  });
});
