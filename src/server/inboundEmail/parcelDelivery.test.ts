import { describe, expect, it } from 'vitest';
import { parcelDeliveryCarriers } from './parcelDelivery';

const parcel = (number: string, carrier: string) => `<div itemscope itemtype="https://schema.org/ParcelDelivery">
  <div itemprop="carrier" itemscope itemtype="https://schema.org/Organization"><meta itemprop="name" content="${carrier}"></div>
  <meta itemprop="trackingNumber" content="${number}">
</div>`;

describe('carrier evidence in schema.org ParcelDelivery metadata', () => {
  it('associates each parcel with its own carrier', () => {
    expect(parcelDeliveryCarriers(parcel('1704000000007', 'Budbee') + parcel('1234567899', 'UPS')))
      .toEqual(new Map([['1704000000007', 'budbee'], ['1234567899', 'ups']]));
  });

  it('reads text inside inline microdata markup', () => {
    expect(parcelDeliveryCarriers(`<div itemscope itemtype="https://schema.org/ParcelDelivery">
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
    expect(parcelDeliveryCarriers(parcel('1704000000007', 'Budbee') + json)).toEqual(new Map());
  });

  it('reads JSON-LD ParcelDelivery in a schema.org graph', () => {
    expect(parcelDeliveryCarriers(`<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org', '@graph': [
        { '@type': 'ParcelDelivery', carrier: { '@type': 'Organization', name: 'Budbee' }, trackingNumber: '1704000000007' },
        { '@type': 'Order', carrier: { name: 'UPS' }, trackingNumber: '1234567899' },
      ],
    })}</script>`)).toEqual(new Map([['1704000000007', 'budbee']]));
  });

  it('does not combine properties from different item scopes or accept a foreign schema', () => {
    expect(parcelDeliveryCarriers(`<div itemscope itemtype="https://schema.org/ParcelDelivery">
      <meta itemprop="trackingNumber" content="1704000000007">
      <div itemscope itemtype="https://schema.org/Order"><meta itemprop="carrier" content="Budbee"></div>
    </div>${parcel('1234567899', 'Budbee').replace('https://schema.org/ParcelDelivery', 'https://example.test/ParcelDelivery')}`))
      .toEqual(new Map());
  });

  it('leaves conflicting and unrecognized carrier names unresolved', () => {
    expect(parcelDeliveryCarriers(parcel('1704000000007', 'Budbee') + parcel('1704000000007', 'UPS')
      + parcel('1234567899', 'Example Carrier'))).toEqual(new Map());
  });

  it('reads items nested thousands deep in time linear in the email', () => {
    // Each item's number holds the items below it, which the reader would otherwise read again at every level.
    const level = '<div itemscope itemtype="https://schema.org/ParcelDelivery"><meta itemprop="carrier" content="Budbee"><span itemprop="trackingNumber">';
    const nested = level.repeat(12_000) + '1704000000007' + '</span></div>'.repeat(12_000);
    const started = performance.now();
    expect(parcelDeliveryCarriers(nested)).toEqual(new Map([['1704000000007', 'budbee']]));
    expect(performance.now() - started).toBeLessThan(1_500);
  });

  it('reads a number written across white space and inline markup, and no value spread over more', () => {
    expect(parcelDeliveryCarriers(parcel('1704000000007', 'Budbee').replace('<meta itemprop="trackingNumber" content="1704000000007">',
      `<span itemprop="trackingNumber">\n${' '.repeat(120)}<b>1704 0000</b> <i>00007</i>\n${' '.repeat(120)}</span>`)))
      .toEqual(new Map([['1704000000007', 'budbee']]));
    expect(parcelDeliveryCarriers(parcel('1704000000007', 'Budbee').replace('<meta itemprop="trackingNumber" content="1704000000007">',
      `<span itemprop="trackingNumber">${'<b></b>'.repeat(60)}1704000000007</span>`))).toEqual(new Map());
  });

  it('ignores malformed JSON-LD while still reading valid microdata', () => {
    expect(parcelDeliveryCarriers('<script type="application/ld+json">{ParcelDelivery</script>' + parcel('1704000000007', 'Budbee')))
      .toEqual(new Map([['1704000000007', 'budbee']]));
  });
});
