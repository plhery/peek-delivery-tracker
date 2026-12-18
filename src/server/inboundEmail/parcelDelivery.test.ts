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

  it('ignores malformed JSON-LD while still reading valid microdata', () => {
    expect(parcelDeliveryCarriers('<script type="application/ld+json">{ParcelDelivery</script>' + parcel('1704000000007', 'Budbee')))
      .toEqual(new Map([['1704000000007', 'budbee']]));
  });
});
