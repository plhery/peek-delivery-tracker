import { describe, expect, it } from 'vitest';
import en from '../../shared/locales/en.json';
import it_ from '../../shared/locales/it.json';
import { importChargesLine, paymentPage } from './importCharges';
import { translateMessage, type MessageKey, type Messages } from './messages';
import type { ImportCharges } from '../types';

const english = (key: MessageKey, variables?: Record<string, string | number>) => translateMessage('en', key, variables, en as Messages);
const italian = (key: MessageKey, variables?: Record<string, string | number>) => translateMessage('it', key, variables, it_ as Messages);
const listed: ImportCharges = { currency: 'EUR', customs: 23.41, carrier_fee: 11, carrier_fee_online: 8.09 };

describe('the import charges line', () => {
  it.each([
    ['unpaid, with a lower online price', listed, false, { text: '€34.41 (€31.50 if paid online)', payableOnline: true }],
    ['no online price', { ...listed, carrier_fee_online: undefined }, false, { text: '€34.41', payableOnline: false }],
    ['an online price that is no lower', { ...listed, carrier_fee_online: 11 }, false, { text: '€34.41', payableOnline: false }],
    ['delivered unpaid: the online price is gone', listed, true, { text: '€34.41', payableOnline: false }],
    ['paid, with both prices', { ...listed, paid: true, status_code: 'PAGATO' }, false, { text: 'Paid (€34.41 on delivery, €31.50 online)', payableOnline: false }],
    ['paid and delivered, with both prices', { ...listed, paid: true }, true, { text: 'Paid (€34.41 on delivery, €31.50 online)', payableOnline: false }],
    ['paid, with one price', { currency: 'EUR', customs: 23.41, paid: true }, false, { text: 'Paid (€23.41)', payableOnline: false }],
    ['paid, without an amount', { currency: 'EUR', paid: true }, false, { text: 'Paid', payableOnline: false }],
    ['customs only', { currency: 'EUR', customs: 23.41 }, false, { text: '€23.41', payableOnline: false }],
  ] as const)('%s', (_, charges, delivered, line) => {
    expect(importChargesLine(charges, delivered, english, 'en-CH')).toEqual(line);
  });

  it('is none without an amount or a payment', () => {
    expect(importChargesLine(undefined, false, english, 'en-CH')).toBeNull();
    expect(importChargesLine({ currency: 'EUR', status_code: 'IN_ATTESA' }, false, english, 'en-CH')).toBeNull();
    expect(importChargesLine({ currency: 'EUR', paid: false, carrier_fee_online: 8.09 }, false, english, 'en-CH')).toBeNull();
  });

  it('writes the amounts as the reader\'s language does', () => {
    expect(importChargesLine(listed, false, italian, 'it-CH')?.text).toBe('34,41\u00a0€ (31,50\u00a0€ pagando online)');
    expect(importChargesLine({ ...listed, paid: true }, false, italian, 'it-CH')?.text).toBe('Pagati (34,41\u00a0€ alla consegna, 31,50\u00a0€ online)');
  });
});

describe('the page to pay import charges on', () => {
  const page = 'https://www.laposte.fr/frais-douane/TEST00000001';

  it('is the carrier\'s own while they are owed', () => {
    expect(paymentPage({ ...listed, payment_url: page })).toEqual({ url: page, carrier: 'la-poste' });
    expect(paymentPage({ ...listed, paid: true, payment_url: page })).toBeNull();
    expect(paymentPage(listed)).toBeNull();
    expect(paymentPage(undefined)).toBeNull();
  });

  it('is none anywhere else', () => {
    for (const url of ['http://www.laposte.fr/pay', 'https://laposte.fr.example.com/pay', 'https://example.com/www.laposte.fr', 'https://www.laposte.fr:8443/pay',
      'https://user:pass@www.laposte.fr/pay', 'https://www.laposte.fr@example.com/pay', 'javascript:alert(1)', 'www.laposte.fr/pay', '', 'constructor']) {
      expect(paymentPage({ ...listed, payment_url: url }), url).toBeNull();
    }
  });
});
