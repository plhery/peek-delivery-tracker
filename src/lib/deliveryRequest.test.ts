import { describe, expect, it } from 'vitest';
import en from '../../shared/locales/en.json';
import type { ApiDeliveryRequest } from '../generated/apiContract';
import { testParcel } from '../test/parcelLinks';
import type { ParcelWithEvents } from '../types';
// The catalog names every carrier, as on any screen (carrierAnswers.ts).
import './carriers';
import { attentionNotice, cardFlag } from './cardFlag';
import { askingScan, deliveryRequestLine, openDeliveryRequest } from './deliveryRequest';
import { translateMessage, type MessageKey, type Messages } from './messages';
import { parcelAttention } from './parcelPriority';
import { parcelDeliveryEstimate } from './parcelStatus';

const t = (key: MessageKey, variables?: Record<string, string | number>) => translateMessage('en', key, variables, en as Messages);
const NOW = Date.parse('2026-10-01T12:00:00Z');
const request = (fields: Partial<ApiDeliveryRequest> = {}): ApiDeliveryRequest => ({ kind: 'address', scan: 'event-1', who: 'recipient', carrier: 'hermes-de', ...fields });
const asked = (deliveryRequest: ApiDeliveryRequest, fields: Partial<ParcelWithEvents> = {}) =>
  testParcel({ deliveryRequest, ...fields }, ['registered', 'failed_attempt', 'in_transit']);

describe('what a carrier waits for', () => {
  it('is what the server says, for a parcel still on its way', () => {
    expect(openDeliveryRequest(asked(request()), NOW)).toEqual(request());
    expect(openDeliveryRequest(testParcel(), NOW)).toBeNull();
  });

  it('is nothing for a parcel archived, on its way back, or delivered or marked so since', () => {
    expect(openDeliveryRequest(asked(request(), { archivedAt: '2026-10-01T11:00:00Z' }), NOW)).toBeNull();
    expect(openDeliveryRequest(asked(request(), { returnScan: 'event-2' }), NOW)).toBeNull();
    expect(openDeliveryRequest(testParcel({ deliveryRequest: request() }, ['failed_attempt', 'delivered']), NOW)).toBeNull();
  });

  it('is for the carrier or the shop once the carrier no longer takes the recipient\'s answer', () => {
    const today = request({ carrier: 'la-poste', url: 'https://www.laposte.fr/conseils-pratiques/erreur-adresse-incomplete', until: '2026-10-01T21:59:59.999Z' });
    expect(openDeliveryRequest(asked(today), Date.parse('2026-10-01T21:59:00Z'))).toEqual(today);
    expect(openDeliveryRequest(asked(today), Date.parse('2026-10-01T22:00:00Z'))).toEqual({ kind: 'address', scan: 'event-1', who: 'contact', carrier: 'la-poste' });
  });

  it('comes from the scan that asks, a later one heading the parcel or not', () => {
    const parcel = asked(request());
    expect(askingScan(parcel, request())?.id).toBe('event-1');
    expect(askingScan(parcel, request({ scan: 'gone' }))).toBeNull();
  });
});

describe('the line that says who can answer', () => {
  it.each([
    ['the recipient', request(), 'You can correct it at Hermes Germany. Peek can’t pass an address on.'],
    ['the recipient, today only', request({ carrier: 'la-poste', until: '2026-10-01T21:59:59.999Z' }), 'You can correct it at La Poste / Colissimo until midnight tonight. Peek can’t pass an address on.'],
    ['the sender', request({ who: 'sender', carrier: 'austrian-post' }), 'Only the sender can correct it. Tell the shop now.'],
    ['the carrier or the shop', request({ who: 'contact', carrier: 'swiss-post' }), 'Contact Swiss Post or the shop. Peek can’t pass an address on.'],
    ['a carrier nobody knows', request({ who: 'contact', carrier: undefined }), 'Contact the carrier or the shop. Peek can’t pass an address on.'],
  ] as const)('is %s', (_, given, line) => {
    expect(deliveryRequestLine(given, t, 'en')).toBe(line);
  });
});

describe('a parcel whose carrier waits for an answer', () => {
  it('is flagged for it over the scans that leave it waiting, before what its newest scan says', () => {
    const parcel = asked(request());
    expect(parcelAttention(parcel, NOW)).toBe('address');
    expect(attentionNotice(parcel, 'address', t, 'en', NOW)).toBe('The address is wrong or incomplete');
    expect(parcelAttention({ ...parcel, archivedAt: '2026-10-01T11:00:00Z' }, NOW)).toBeNull();
    const failed = testParcel({ deliveryRequest: request() }, ['registered', 'failed_attempt']);
    expect(parcelAttention(failed, NOW)).toBe('address');
    expect(parcelAttention({ ...failed, returnScan: 'event-1' }, NOW)).toBe('returning');
  });

  it('is flagged as action needed, and expected on no day until the carrier moves on', () => {
    const parcel = asked(request(), { expectedDelivery: '2099-01-05' });
    expect(cardFlag(parcel, 'The address is wrong or incomplete', t)).toEqual({ text: 'The address is wrong or incomplete', calm: false, refusal: false, icon: 'warning' });
    expect(parcelDeliveryEstimate(parcel, NOW)).toBeNull();
    expect(parcelDeliveryEstimate({ ...parcel, deliveryRequest: undefined }, NOW)).not.toBeNull();
  });
});
