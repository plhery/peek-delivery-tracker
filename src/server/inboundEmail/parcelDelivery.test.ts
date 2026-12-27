import { describe, expect, it } from 'vitest';
import { parcelDeliveryCarriers, parcelDeliveryData, parcelDeliveryShop } from './parcelDelivery';

const carriers = (html: string) => parcelDeliveryCarriers(parcelDeliveryData(html));

const parcel = (number: string, carrier: string) => `<div itemscope itemtype="https://schema.org/ParcelDelivery">
  <div itemprop="carrier" itemscope itemtype="https://schema.org/Organization"><meta itemprop="name" content="${carrier}"></div>
  <meta itemprop="trackingNumber" content="${number}">
</div>`;

describe('carrier evidence in schema.org ParcelDelivery metadata', () => {
  it('associates each parcel with its own carrier', () => {
    expect(carriers(parcel('1704000000007', 'Budbee') + parcel('1234567899', 'UPS')))
      .toEqual(new Map([['1704000000007', 'budbee'], ['1234567899', 'ups']]));
  });

  it('reads text inside inline microdata markup', () => {
    expect(carriers(`<div itemscope itemtype="https://schema.org/ParcelDelivery">
      <span itemprop="trackingNumber"><b>1704000000007</b></span>
      <span itemprop="carrier" itemscope itemtype="https://schema.org/Organization">
        <span itemprop="name"><b>Budbee</b></span>
      </span>
    </div>`)).toEqual(new Map([['1704000000007', 'budbee']]));
  });

  it('discards conflicting declarations across microdata and JSON-LD', () => {
    const json = `<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org', '@type': 'ParcelDelivery',
      carrier: { name: 'UPS' }, trackingNumber: '1704000000007',
    })}</script>`;
    expect(carriers(parcel('1704000000007', 'Budbee') + json)).toEqual(new Map());
  });

  it('reads JSON-LD ParcelDelivery in a schema.org graph', () => {
    expect(carriers(`<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org', '@graph': [
        { '@type': 'ParcelDelivery', carrier: { '@type': 'Organization', name: 'Budbee' }, trackingNumber: '1704000000007' },
        { '@type': 'Order', carrier: { name: 'UPS' }, trackingNumber: '1234567899' },
      ],
    })}</script>`)).toEqual(new Map([['1704000000007', 'budbee']]));
  });

  it('does not combine properties from different item scopes or accept a foreign schema', () => {
    expect(carriers(`<div itemscope itemtype="https://schema.org/ParcelDelivery">
      <meta itemprop="trackingNumber" content="1704000000007">
      <div itemscope itemtype="https://schema.org/Order"><meta itemprop="carrier" content="Budbee"></div>
    </div>${parcel('1234567899', 'Budbee').replace('https://schema.org/ParcelDelivery', 'https://example.test/ParcelDelivery')}`))
      .toEqual(new Map());
  });

  it('leaves conflicting and unrecognized carrier names unresolved', () => {
    expect(carriers(parcel('1704000000007', 'Budbee') + parcel('1704000000007', 'UPS')
      + parcel('1234567899', 'Example Carrier'))).toEqual(new Map());
  });

  it('reads items nested hundreds deep, and stops at tags open in one another by the thousand', () => {
    // Each item's number holds the items below it, which the reader would otherwise read again at every level.
    const level = '<div itemscope itemtype="https://schema.org/ParcelDelivery"><meta itemprop="carrier" content="Budbee"><span itemprop="trackingNumber">';
    const nested = (levels: number) => level.repeat(levels) + '1704000000007' + '</span></div>'.repeat(levels);
    expect(carriers(nested(400))).toEqual(new Map([['1704000000007', 'budbee']]));
    const started = performance.now();
    expect(carriers(parcel('1704000000007', 'Budbee') + nested(12_000))).toEqual(new Map([['1704000000007', 'budbee']]));
    expect(parcelDeliveryData(`ParcelDelivery${'<b>'.repeat(66_000)}${'</i>'.repeat(50_000)}`)).toEqual({ found: false, parcels: new Map() });
    expect(performance.now() - started).toBeLessThan(2_000);
  });

  it('reads a number written across white space and inline markup, and no value spread over more', () => {
    expect(carriers(parcel('1704000000007', 'Budbee').replace('<meta itemprop="trackingNumber" content="1704000000007">',
      `<span itemprop="trackingNumber">\n${' '.repeat(120)}<b>1704 0000</b> <i>00007</i>\n${' '.repeat(120)}</span>`)))
      .toEqual(new Map([['1704000000007', 'budbee']]));
    expect(carriers(parcel('1704000000007', 'Budbee').replace('<meta itemprop="trackingNumber" content="1704000000007">',
      `<span itemprop="trackingNumber">${'<b></b>'.repeat(60)}1704000000007</span>`))).toEqual(new Map());
  });

  it('ignores malformed JSON-LD while still reading valid microdata', () => {
    expect(carriers('<script type="application/ld+json">{ParcelDelivery</script>' + parcel('1704000000007', 'Budbee')))
      .toEqual(new Map([['1704000000007', 'budbee']]));
  });
});

/** A microdata ParcelDelivery item that is part of an order, with its number and its seller. */
const ordered = (number: string, order: string, seller: string, carrier = 'Budbee') => `<div itemscope itemtype="https://schema.org/ParcelDelivery">
  <meta itemprop="trackingNumber" content="${number}">
  <div itemprop="carrier" itemscope itemtype="https://schema.org/Organization"><meta itemprop="name" content="${carrier}"></div>
  <div itemprop="partOfOrder" itemscope itemtype="https://schema.org/Order">
    <span itemprop="orderNumber">${order}</span>
    <div itemprop="seller" itemscope itemtype="https://schema.org/Organization"><span itemprop="name">${seller}</span></div>
  </div>
</div>`;

const jsonLd = (item: Record<string, unknown>) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'ParcelDelivery', ...item })}</script>`;

describe('the order and the shop in schema.org ParcelDelivery metadata', () => {
  it('reads the order number and the seller of the order a parcel is part of, in microdata', () => {
    const data = parcelDeliveryData(ordered('1704000000007', 'nb-482913', 'Nordic   Boots'));
    expect(data).toEqual({ found: true, parcels: new Map([['1704000000007', { carrier: 'budbee', order: 'NB-482913', shop: 'Nordic Boots' }]]) });
    expect(parcelDeliveryShop(data)).toBe('Nordic Boots');
  });

  it('reads them in JSON-LD, the seller by name or as an organization, and a merchant for want of a seller', () => {
    expect(parcelDeliveryData(jsonLd({ trackingNumber: '1704000000007', partOfOrder: { '@type': 'Order', orderNumber: '#482913', seller: { '@type': 'Organization', name: 'Nordic Boots' } } })).parcels)
      .toEqual(new Map([['1704000000007', { order: '482913', shop: 'Nordic Boots' }]]));
    expect(parcelDeliveryData(jsonLd({ trackingNumber: '1704000000007', partOfOrder: { orderNumber: 4829130, merchant: 'Nordic Boots' } })).parcels)
      .toEqual(new Map([['1704000000007', { order: '4829130', shop: 'Nordic Boots' }]]));
  });

  it('leaves out an order or a shop that two items give otherwise, and keeps what they agree on', () => {
    const data = parcelDeliveryData(ordered('1704000000007', 'NB-482913', 'Nordic Boots')
      + jsonLd({ trackingNumber: '1704000000007', carrier: 'Budbee', partOfOrder: { orderNumber: 'NB-482914', seller: 'Nordic Boots' } }));
    expect(data.parcels).toEqual(new Map([['1704000000007', { carrier: 'budbee', shop: 'Nordic Boots' }]]));
    // Two parcels sold by two shops: the email names neither.
    expect(parcelDeliveryShop(parcelDeliveryData(ordered('1704000000007', 'NB-482913', 'Nordic Boots') + ordered('1234567899', 'LS-55120', 'Lamp Studio', 'UPS'))))
      .toBeUndefined();
  });

  it('takes no order without a digit, no shop that is an address, a link or no word, and nothing from an order not the parcel\'s', () => {
    for (const [order, seller] of [['ORDER', 'shop@example.test'], ['NB 482913', 'https://example.test'], ['N'.repeat(30) + '1', '#12345'], ['', 'www.example.test']]) {
      expect(parcelDeliveryData(ordered('1704000000007', order!, seller!)).parcels).toEqual(new Map([['1704000000007', { carrier: 'budbee' }]]));
    }
    expect(parcelDeliveryData(`<div itemscope itemtype="https://schema.org/ParcelDelivery">
      <meta itemprop="trackingNumber" content="1704000000007">
      <div itemscope itemtype="https://schema.org/Order"><meta itemprop="orderNumber" content="NB-482913"><meta itemprop="seller" content="Nordic Boots"></div>
    </div>`).parcels).toEqual(new Map([['1704000000007', {}]]));
  });

  it('reads the day a parcel is expected, when its expected arrival is one day', () => {
    const until = (written: string, from = '') => `<div itemscope itemtype="https://schema.org/ParcelDelivery">
      <meta itemprop="trackingNumber" content="1704000000007">${from}
      <time itemprop="expectedArrivalUntil" datetime="${written}">Friday</time>
    </div>`;
    const day = (html: string) => parcelDeliveryData(html).parcels.get('1704000000007')?.expectedDay;
    // The day as written, in its own time zone.
    expect(day(until('2026-12-20T23:30:00+01:00'))).toBe('2026-12-20');
    expect(day(until('2026-12-20', '<meta itemprop="expectedArrivalFrom" content="2026-12-20T08:00:00+01:00">'))).toBe('2026-12-20');
    expect(day(jsonLd({ trackingNumber: '1704000000007', expectedArrivalFrom: '2026-12-20T08:00:00Z', expectedArrivalUntil: '2026-12-20T18:00:00Z' }))).toBe('2026-12-20');
    // A span of days, a start alone, and a day that is none give no day.
    expect(day(until('2026-12-22', '<meta itemprop="expectedArrivalFrom" content="2026-12-20">'))).toBeUndefined();
    expect(day(jsonLd({ trackingNumber: '1704000000007', expectedArrivalFrom: '2026-12-20' }))).toBeUndefined();
    for (const none of ['2026-02-30', '20/12/2026', 'Friday', '1999-12-20']) expect(day(until(none))).toBeUndefined();
    // Two items that expect it on two days give none.
    expect(day(until('2026-12-20') + jsonLd({ trackingNumber: '1704000000007', expectedArrivalUntil: '2026-12-21' }))).toBeUndefined();
  });

  it('says the data is there even when its items give no number', () => {
    expect(parcelDeliveryData('<div itemscope itemtype="https://schema.org/ParcelDelivery"></div>')).toEqual({ found: true, parcels: new Map() });
    expect(parcelDeliveryData('<p>ParcelDelivery</p>')).toEqual({ found: false, parcels: new Map() });
  });
});
