import { describe, expect, it } from 'vitest';
import { credentialName, privateAddress, scrubAddress, scrubQueryString, scrubValue, shopPageAddress, withoutCredentials } from './credentials';

describe('access values', () => {
  it('are named after a key, a token, a password, a session, a signature or a cookie', () => {
    for (const name of ['api_key', 'accessToken', 'set-cookie', 'Authorization', 'x-api-key', 'sessionId', 'client_secret',
      'client_assertion', 'assertion', 'x-app-attest-assertion', 'code_verifier', 'p256dh', 'svix-signature', 'x-peek-recipient']) {
      expect(credentialName(name), name).toBe(true);
    }
    for (const name of ['tracking_number', 'postcode', 'phone', 'keyword', 'monkey', 'state', 'code', 'number_pattern', 'AssertionError']) {
      expect(credentialName(name), name).toBe(false);
    }
    expect(withoutCredentials('AssertionError: expected 1 parcel')).toBe('AssertionError: expected 1 parcel');
  });

  it('are filtered out of a page\'s hidden fields and out of a query in any shape', () => {
    expect(withoutCredentials('<input type="hidden" name="__RequestVerificationToken" value="abc"><input name="number" value="TEST1">'))
      .toBe('<input type="hidden" name="__RequestVerificationToken" value="[Filtered]"><input name="number" value="TEST1">');
    const image = '/api/friends/invite-image';
    expect(withoutCredentials('https://example.test' + image + '?preview=value')).toContain('?preview=[Filtered]');
    expect(scrubQueryString('preview=value', '')).toBe('preview=[Filtered]');
    expect(scrubQueryString({ preview: 'value' }, image)).toEqual({ preview: '[Filtered]' });
    expect(scrubQueryString('?number=TEST1&token=x', '/api/parcels')).toBe('number=TEST1&token=[Filtered]');
    expect(scrubQueryString([['number', 'TEST1'], ['api_key', 'x']], '/api/parcels')).toEqual([['number', 'TEST1'], ['api_key', '[Filtered]']]);
    expect(scrubQueryString({ t: 'x' }, '/api/email/unsubscribe')).toEqual({ t: '[Filtered]' });
  });

  it('are joined by a house number and the postcode beside it, an address, while a postcode alone stays', () => {
    const lookup = 'https://insight.tof.de/tracking/v2/shipments?ref=9000000001&type=ref&zip=10115&streetno=12a&lang=de';
    const filtered = 'https://insight.tof.de/tracking/v2/shipments?ref=9000000001&type=ref&zip=[Filtered]&streetno=[Filtered]&lang=de';
    expect(scrubAddress(lookup)).toBe(filtered);
    expect(withoutCredentials(`GET ${lookup} answered 503`)).toBe(`GET ${filtered} answered 503`);
    expect(scrubQueryString({ zip: '10115', streetno: '12a', ref: '9000000001' }, '')).toEqual({ zip: '[Filtered]', streetno: '[Filtered]', ref: '9000000001' });
    expect(scrubQueryString([['zip', '10115'], ['streetno', '12a']], '')).toEqual([['zip', '[Filtered]'], ['streetno', '[Filtered]']]);
    // A lookup's body, as an object, as text and cut short.
    const body = { trackingNumber: '9000000001', deliveryAddress: { postcode: '10115', houseNumber: '12a' } };
    const kept = { trackingNumber: '9000000001', deliveryAddress: { postcode: '[Filtered]', houseNumber: '[Filtered]' } };
    expect(scrubValue({ data: body })).toEqual({ data: kept });
    expect(withoutCredentials(JSON.stringify(body))).toBe(JSON.stringify(kept));
    expect(withoutCredentials('{"deliveryAddress":{"houseNumber":"12a","postcode":"101')).not.toMatch(/12a|101/);
    expect(scrubAddress('https://example.test/track?number=TEST1&zip=10115')).toBe('https://example.test/track?number=TEST1&zip=10115');
    expect(scrubValue({ dpdPostcode: '8000', postcode: '8000' })).toEqual({ dpdPostcode: '8000', postcode: '8000' });
  });

  it('are the code of a carrier\'s link and the short link that leads to it, written with a scheme or without', () => {
    // Made-up codes.
    expect(scrubAddress('https://track.budbee.com/sv/9900000000017?authCode=synthetic-code')).toBe('https://track.budbee.com/sv/9900000000017?authCode=[Filtered]');
    expect(scrubAddress('https://tracking.budbee.com/9900000000017?auth=synthetic-code')).toBe('https://tracking.budbee.com/9900000000017?auth=[Filtered]');
    expect(scrubAddress('https://budbee.com/s/aB3dE6?utm_source=shop')).toBe('https://budbee.com/s/[Filtered]?utm_source=shop');
    expect(withoutCredentials('{"text":"Follow it: bdb.ee/aB3-dE6, or https://bdb.ee/aB3dE6."}')).toBe('{"text":"Follow it: bdb.ee/[Filtered], or https://bdb.ee/[Filtered]."}');
    expect(withoutCredentials('https://budbee.com/se/hjalp https://notbdb.ee/aB3dE6 https://bdb.ee.example.test/aB3dE6'))
      .toBe('https://budbee.com/se/hjalp https://notbdb.ee/aB3dE6 https://bdb.ee.example.test/aB3dE6');
  });

  it('make an address private, in its query or its fragment, and a number does not', () => {
    for (const address of ['https://track.budbee.com/9900000000017?authCode=x', 'https://bdb.ee/aB3dE6', 'https://carrier.example/#/parcel?token=x',
      'https://carrier.example/track?number=TEST1#key=x', 'https://hm.delivery-status.com/?orderNo=1&s=x']) expect(privateAddress(address), address).toBe(true);
    for (const address of ['https://carrier.example/track?number=TEST1', 'https://carrier.example/#/track/TEST1', 'https://carrier.example/en/track.html#results', 'https://budbee.com/']) {
      expect(privateAddress(address), address).toBe(false);
    }
  });

  it('leave out the whole path and query of a shop\'s tracking page, which opens the reader\'s order', () => {
    // Made-up order keys.
    const link = 'https://hm.delivery-status.com/pl/?orderNo=9900000000001&s=0000aaaa1111bbbb2222cccc3333dddd';
    expect(scrubAddress(link)).toBe('https://hm.delivery-status.com/[Filtered]');
    expect(withoutCredentials(`{"text":"Follow package ${link}"}`)).toBe('{"text":"Follow package https://hm.delivery-status.com/[Filtered]"}');
    expect(scrubAddress('https://api.parcellab.com/v2/checkpoints/?orderNo=1&user=2&s=3')).toBe('https://api.parcellab.com/[Filtered]');
    expect(scrubAddress('https://hm.delivery-status.com/')).toBe('https://hm.delivery-status.com');
    expect(shopPageAddress(link)).toBe(true);
    expect(shopPageAddress('https://delivery-status.com.example.test/?orderNo=1')).toBe(false);
    expect(scrubAddress('https://delivery-status.com.example.test/?orderNo=1')).toBe('https://delivery-status.com.example.test/?orderNo=1');
    // A Shopify shop's order page, on its own domain and in its customer account.
    const order = 'https://www.example-shop.it/12345678901/orders/0123456789abcdef0123456789abcdef/authenticate?key=shcct_synthetic';
    expect(scrubAddress(order)).toBe('https://www.example-shop.it/[Filtered]');
    expect(shopPageAddress(order)).toBe(true);
    expect(scrubAddress('https://shopify.com/12345678901/account/oauth/token?resource_id=0123456789abcdef0123456789abcdef')).toBe('https://shopify.com/[Filtered]');
    expect(shopPageAddress('https://www.example-shop.it/collections/sale')).toBe(false);
    // ParcelPanel's page and Track123's on the shop's own domain, in the shop's language or not, name the buyer's email.
    for (const page of ['apps/parcelpanel', 'en-us/apps/parcelpanel', 'apps/track123', 'en-us/apps/track123']) {
      const tracked = `https://www.example-shop.it/${page}?order=1001&token=x&email=alex%40example.com`;
      expect(scrubAddress(tracked)).toBe('https://www.example-shop.it/[Filtered]');
      expect(withoutCredentials(`GET ${tracked} answered 503`)).toBe('GET https://www.example-shop.it/[Filtered] answered 503');
    }
    expect(shopPageAddress('https://www.example-shop.it/apps/parcelpanels')).toBe(false);
    expect(scrubAddress('https://pp-proxy.parcelpanel.com/track?order=1001&email=alex%40example.com')).toBe('https://pp-proxy.parcelpanel.com/[Filtered]');
  });
});
