import { describe, expect, it } from 'vitest';
import { ShopApiError } from './errors';
import { PARCEL_ID } from './keys';
import { registerItem, requestedParcels, testParcelOf } from './register';

const refused = (value: unknown, mode: 'live' | 'test' = 'live') => {
  try {
    registerItem(value, mode);
  } catch (error) {
    if (error instanceof ShopApiError) return { status: error.status, ...error.body().error };
    throw error;
  }
  return null;
};

describe('a parcel a shop sends', () => {
  it('keeps what was given and tells it from what was not', () => {
    const item = registerItem({ number: 'JVGL9999999980', reference: '  order-1042 ', label: null, shipped_at: '2027-01-14' }, 'live');
    expect(item).toMatchObject({ number: 'JVGL9999999980', number_key: 'JVGL9999999980', reference: 'order-1042', label: null, shipped_at: '2027-01-14T00:00:00.000Z' });
    expect(item).not.toHaveProperty('postcode');
    expect(item.id).toMatch(PARCEL_ID);
    expect(item.package).toMatchObject({ carrier: 'dhl-ecommerce-nl', carrier_named_by: 'format' });
    expect(item.state).toMatchObject({ status: 'pending', carrier: 'dhl-ecommerce-nl', needs: [] });
  });

  it('takes a text cut inside an emoji, and no day out of this century', () => {
    expect(registerItem({ number: 'JVGL9999999980', label: 'Lamp \ud83c' }, 'live')).toMatchObject({ label: 'Lamp' });
    expect(registerItem({ number: 'JVGL9999999980', label: 'Lamp 🎁' }, 'live')).toMatchObject({ label: 'Lamp 🎁' });
    expect(refused({ number: 'JVGL9999999980', shipped_at: '0000-01-01' })).toMatchObject({ code: 'invalid_shipped_at' });
  });

  it('takes one whose carrier wants a postcode without it, and says so', () => {
    expect(registerItem({ number: '123459999981', carrier: 'gls-de' }, 'live')).toMatchObject({ state: { needs: ['postcode'] }, package: { carrier: 'gls-de', dpd_postcode: null, carrier_named_by: 'reader' } });
    expect(registerItem({ number: '123459999981', carrier: 'gls-de', postcode: '10115' }, 'live')).toMatchObject({ state: { needs: [] }, package: { dpd_postcode: '10115' } });
  });

  it('says what is wrong with one, and where', () => {
    expect(refused({ number: '' })).toMatchObject({ status: 422, code: 'invalid_number', field: 'number' });
    expect(refused('1234')).toMatchObject({ code: 'invalid_parcel' });
    expect(refused({ number: 'JVGL9999999980', order: 'x' })).toMatchObject({ code: 'unknown_field', field: 'order' });
    expect(refused({ number: 'JVGL9999999980', carrier: 'dhl-moon' })).toMatchObject({ code: 'invalid_carrier', field: 'carrier' });
    expect(refused({ number: 'JVGL9999999980', country: 'Germany' })).toMatchObject({ code: 'invalid_country' });
    expect(refused({ number: 'JVGL9999999980', shipped_at: 'yesterday' })).toMatchObject({ code: 'invalid_shipped_at' });
    expect(refused({ number: 'JVGL9999999980', phone_last4: '12' })).toMatchObject({ code: 'invalid_phone_last4' });
    expect(refused({ number: '123459999981', carrier: 'gls-ch', postcode: '10115' })).toMatchObject({ code: 'invalid_postcode', field: 'postcode' });
  });

  it('refuses what only a buyer or a private link can see, and a carrier Peek does not read itself', () => {
    expect(refused({ number: 'TBA123456789000' })).toMatchObject({ code: 'not_supported' });
    expect(refused({ number: 'PO-211-12345678901234567', carrier: 'temu-order' })).toMatchObject({ code: 'not_supported' });
    expect(refused({ number: 'AB12345678', carrier: 'shipup' })).toMatchObject({ code: 'not_supported', field: 'carrier' });
  });

  it('tells test parcels from real ones, and keeps a test key to them', () => {
    expect(testParcelOf('peek test journey')).toBe('journey');
    expect(testParcelOf('PEEK-TEST-OTHER')).toBeNull();
    expect(registerItem({ number: 'PEEK-TEST-POSTCODE' }, 'test')).toMatchObject({ test: 'postcode', number: 'PEEK-TEST-POSTCODE' });
    expect(registerItem({ number: 'PEEK-TEST-POSTCODE' }, 'live')).not.toHaveProperty('package');
    expect(refused({ number: 'JVGL9999999980' }, 'test')).toMatchObject({ code: 'test_key' });
  });
});

describe('a request', () => {
  it('holds one parcel or a list of up to a hundred', () => {
    expect(requestedParcels({ number: '1' })).toEqual({ list: false, parcels: [{ number: '1' }] });
    expect(requestedParcels([{ number: '1' }, 2])).toEqual({ list: true, parcels: [{ number: '1' }, 2] });
    expect(requestedParcels({ parcels: [{ number: '1' }] })).toMatchObject({ list: true });
    expect(() => requestedParcels([])).toThrow('The list is empty.');
    expect(() => requestedParcels(Array.from({ length: 101 }, () => ({})))).toThrow('100 parcels at most');
  });
});
