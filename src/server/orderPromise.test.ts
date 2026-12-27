import { describe, expect, it } from 'vitest';
import { wordedAsPromise } from './orderPromise';

const says = (description: string, more: object = {}) => wordedAsPromise({
  observed: true, provider_event_id: 'amazon-order:1', stage: 'in_transit', description, ...more,
});

describe('a step worded as the day Amazon promised', () => {
  it.each([
    'Arriving tomorrow', 'Now arriving Monday', 'Arriving 1 January', 'Arriving 4 September - 9 September', 'Arriving tomorrow by 10 PM',
    'Estimated to arrive by 28 December', 'Ankunft morgen', 'Erwartet bis 29. Dezember', 'Livraison prévue demain', 'Livraison prévue aujourd’hui',
    'Llega el sábado', 'Chega amanhã', 'Novo prazo de entrega: amanhã', 'In arrivo lunedì', 'Wordt morgen bezorgd', 'Komt aan op donderdag',
    'Anländer imorgon', 'Beräknas anlända senast den 29 december', 'Dotrze w środę', 'Dostawa dziś', 'Yarın geliyor', '明日お届け予定',
    '预计明天送达', 'الوصول غدًا',
  ])('is "%s"', (line) => {
    for (const stage of ['registered', 'in_transit', 'out_for_delivery']) expect(says(line, { stage })).toBe(true);
  });

  it.each([
    // A delivery Amazon only supposes, once it can no longer follow the parcel.
    'Likely delivered 23 December', 'Wahrscheinlich am 23. Dezember zugestellt', 'Probablement livré hier, 23 décembre',
    'Büyük olasılıkla 23 Aralık tarihinde teslim edildi', '12月23日に配達済みと思われます',
    // One it tried.
    'Delivery attempted today', 'Delivery could not be completed today', "We'll try again tomorrow", 'Zustellversuch heute', 'Wir versuchen es morgen erneut',
    "Tentative de livraison aujourd'hui", 'Intento de entrega hoy', 'Abbiamo tentato di consegnare oggi', 'Bezorgpoging vandaag', '今天投递失败',
    // Something else, with a day or not.
    'Delivery delayed, now arriving Monday', 'Delivered 23 December', 'Refunded 23 December', 'Package damaged on 23 December', 'Undeliverable',
    'Running late', 'Delivery date currently unavailable', 'Order received', '',
  ])('is not "%s"', (line) => {
    expect(says(line)).toBe(false);
  });

  it('is only one of Amazon\'s order page, seen at a check, while the delivery is still to come', () => {
    for (const stage of ['delivered', 'ready_for_pickup', 'failed_attempt', 'exception', 'returned', 'pending']) {
      expect(says('Arriving tomorrow', { stage })).toBe(false);
    }
    for (const provider_event_id of ['amazon-logistics:1', 'colis-prive:1', 'shop:amazon:1', 'unknown:1', 'app:pending', null]) {
      expect(says('Arriving tomorrow', { provider_event_id })).toBe(false);
    }
    expect(says('Arriving tomorrow', { observed: null })).toBe(false);
  });
});
