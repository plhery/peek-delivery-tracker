import { describe, expect, it } from 'vitest';
import {
  carrierNumberInText, checkDigitTrouble, codeFollowsOtherLabel, isContainerNumber, labelledCodesInText, labelledNumbersInText, looksLikeNumber,
  nonTrackingNote, nonTrackingShape, numbersInText, readText, shopName, unansweredParcelShape, unansweredShape,
} from './reading';
import type { Translate } from '../../lib/messages';
import { detectCarrierMatch, isPickupCode, normalizeTrackingNumber } from '../../lib/carriers';
import rules from '../../../shared/reading.json';

// Every number here is fictional.
describe('reading the field', () => {
  it('reads one number out of a number, a link and a message', () => {
    expect(readText('1ZDEMO202600000001').match).toMatchObject({ trackingNumber: '1ZDEMO202600000001', carrier: 'ups', source: 'number' });
    expect(readText('https://www.dhl.com/ch-en/home/tracking.html?tracking-id=1234567899&submit=1').match)
      .toMatchObject({ trackingNumber: '1234567899', carrier: 'dhl', source: 'link' });
    expect(readText('Your parcel 99.34.123456.78901234 is on its way').match)
      .toMatchObject({ trackingNumber: '99.34.123456.78901234', carrier: 'swiss-post', source: 'text' });
    expect(readText('  ').match.trackingNumber).toBe('');
    // A made-up Airmee short link, read by the parcel page it opens.
    expect(readText('https://airm.ee/ChssQk9x').match).toMatchObject({ trackingNumber: '0A1B2C', carrier: 'airmee', source: 'link' });
    // Six letters typed alone are a GLS Track ID; in a message they are a word.
    expect(readText('ABCDEF').match).toMatchObject({ trackingNumber: 'ABCDEF', source: 'number', confidence: 'low' });
  });

  it('takes the one number a message introduces even when its shape proves no carrier', () => {
    const message = 'Hi Alex, good news: your order has shipped!\nTrack it with DHL: 1234567899\nExpected delivery: Wednesday';
    expect(readText(message).match).toMatchObject({ trackingNumber: '1234567899', carrier: 'unknown', confidence: 'low', source: 'text' });
  });

  // The iPhone's Add sheet lists the same numbers.
  it.each(rules.several)('lists every certain number in a text once, in the order written: $text', (example) => {
    expect(readText(example.text).numbers.map(({ normalized, match }) => ({ number: normalized, carrier: match.carrier }))).toEqual(example.numbers);
  });

  // The iPhone's Add sheet replays the same examples.
  it.each(rules.examples)('reads a message’s number, or a shop’s order number: $text', (example) => {
    const reading = readText(example.text);
    expect(reading.order).toBe(example.shop);
    if ('number' in example) expect(reading.match.trackingNumber).toBe(example.number);
    if ('carrier' in example) expect(reading.match).toMatchObject({ carrier: example.carrier, confidence: 'high' });
    if ('pickup' in example) expect(isPickupCode(normalizeTrackingNumber(reading.match.trackingNumber))).toBe(example.pickup);
  });

  it('reads R+L’s two letters and seven digits as its PRO only given on their own, never out of a text', () => {
    expect(readText('AB1234567').match).toMatchObject({ trackingNumber: 'AB1234567', candidates: ['rl-carriers'] });
    expect(readText('Invoice AB1234567 is attached to this email.').match.trackingNumber).toBe('');
    expect(labelledNumbersInText('Tracking number: AB1234567')).toEqual([]);
    expect(carrierNumberInText('Your shipment\nAB1234567', ['rl-carriers'])).toBeNull();
    // The PRO printed with its dash before the check digit is R+L's in a text too.
    expect(labelledNumbersInText('Tracking number: AB123456-7').map(({ normalized, match }) => [normalized, match.candidates]))
      .toEqual([['AB1234567', ['rl-carriers']]]);
  });

  it('reads the codes labels stand before whatever their shape, with what their label says', () => {
    const codes = (text: string) => labelledCodesInText(text).map(({ normalized, tracking, pickup }) => `${normalized}${tracking ? ' tracking' : ''}${pickup ? ' pickup' : ''}`);
    expect(codes('Tracking number: K7Q2MZ\nNuméro de colis : P9X4R2\nTracking number: k7q2mz')).toEqual(['K7Q2MZ tracking', 'P9X4R2']);
    expect(codes('Abholcode für Ihr Paket: 7Q4K9M')).toEqual(['7Q4K9M pickup']);
    // A tracking word in an earlier sentence labels nothing; a date, a code too short or an order's number is no code.
    expect(codes('Track it online. Parcel number: K7Q2MZ4P')).toEqual(['K7Q2MZ4P']);
    expect(codes('Tracking number: 2026-11-12\nParcel number: 7Q4\nShipment number: 112-4829163-7395104')).toEqual([]);
  });

  it('tells a code that also stands after an order’s, a customer’s or a phone’s label', () => {
    expect(codeFollowsOtherLabel('Tracking number: K7Q2MZ\nOrder number: K7Q2MZ', 'K7Q2MZ')).toBe(true);
    expect(codeFollowsOtherLabel('Tracking number: K7Q2MZ\nN° client : K7Q2MZ', 'K7Q2MZ')).toBe(true);
    expect(codeFollowsOtherLabel('Tracking number: 7392 1485\nTel.: 7392 1485', '73921485')).toBe(true);
    expect(codeFollowsOtherLabel('Tracking number: K7Q2MZ\nOrder number: K7Q2MZ4', 'K7Q2MZ')).toBe(false);
  });

  it('reads no number out of a percent escape in a link, and the numbers an encoded link holds', () => {
    const read = (text: string) => numbersInText(text).map(({ normalized, match }) => [normalized, match.carrier]);
    // A shop's help link inside its redirect: "%3D" then a nine-digit page id fits WeDo's digit, letter and nine digits.
    const help = 'https://shop.example/r?C=2AB3C&U=https%3A%2F%2Fshop.example%2Fhelp%3Fie%3DUTF8%26nodeId%3D201234567%26qid%3D1763600000';
    expect(read(`Read our help page\n${help}\nThank you`)).toEqual([]);
    // The rest of such a link wrapped onto a line of its own.
    expect(read('See help\nhttps://shop.example/r?U=https%3A%2F%2Fshop.example%2Fhelp\n%26nodeId%3D201234567%26qid\n')).toEqual([]);
    // A number an encoded link names stays the link's.
    expect(read('Track it\nhttps://shop.example/r?U=https%3A%2F%2Fshop.example%2Ftrack%3Fid%3D1ZDEMO202600000001')).toEqual([['1ZDEMO202600000001', 'ups']]);
    expect(read('Your parcel 1ZDEMO202600000001, 100% on time')).toEqual([['1ZDEMO202600000001', 'ups']]);
  });

  it('reads a number a mail app’s plain text marks with an underscore, and none inside a word', () => {
    const read = (text: string) => numbersInText(text).map(({ normalized, match }) => [normalized, match.carrier]);
    // A forwarded email's plain text writes a link's words as "_words[address]".
    expect(read('Tracking number: _1ZDEMO202600000001[https://shop.example/_t/c/A1B2]')).toEqual([['1ZDEMO202600000001', 'ups']]);
    expect(read('_Tracking number:_ _1ZDEMO202600000001_')).toEqual([['1ZDEMO202600000001', 'ups']]);
    expect(read('Tracking number: __1ZDEMO202600000001__ sent')).toEqual([['1ZDEMO202600000001', 'ups']]);
    // An underscore inside a word joins it: a file's or a reference's name is no number.
    expect(read('Attached: SCAN_1ZDEMO202600000001.pdf')).toEqual([]);
    expect(read('ref 1ZDEMO202600000001_A1')).toEqual([]);
  });

  it('reads no number cut out of a mailing tool\'s encoded value after a tracking word it happens to spell', () => {
    const read = (text: string) => numbersInText(text).map(({ normalized, match }) => [normalized, match.carrier]);
    const value = (tail: string) => `https://shop.example/_t/c/A1234567-1234567B12345678-C12DE345?l=QWxsb3c9dHJ1ZSZhPWIrc0Ruaw+bG9yZW0y+${tail}&c=AB12CD34`;
    expect(read(`View your order\n${value('xyTrack12ab34cDe56FgHiJkLmNo')}`)).toEqual([]);
    expect(read(`View your order\n${value('qwColis12ab34cDe56FgHiJkLmNo')}`)).toEqual([]);
    // A number a link names whole, in either case, is still read.
    expect(read('Track it\nhttps://track.example/status?tracking=1ZDEMO202600000001')).toEqual([['1ZDEMO202600000001', 'ups']]);
    expect(read('Track it\nhttps://track.example/status?tracking=1zdemo202600000001')).toEqual([['1ZDEMO202600000001', 'ups']]);
  });

  it('reads no number out of a host name that follows a tracking word in a link', () => {
    const read = (text: string) => numbersInText(text).map(({ normalized, match }) => [normalized, match.carrier]);
    // A mailing tool's click domain, and the same name in a link's path.
    expect(read('Your order is on its way\nhttps://clicktracking-ab1.email-examplebrand.com/qx/3x9QwErTy7uIoP')).toEqual([]);
    expect(read('https://tracking-ab1.example.com/c/x')).toEqual([]);
    expect(read('https://shop.example/r/tracking-ab1.email-examplebrand.com')).toEqual([]);
    // A number a link names after its tracking word is still read.
    expect(read('https://shop.example/tracking-1ZDEMO202600000001')).toEqual([['1ZDEMO202600000001', 'ups']]);
  });

  it('reads no number after a tax or company-number label', () => {
    const read = (text: string) => numbersInText(text).map(({ normalized, match }) => [normalized, match.carrier]);
    // Made-up numbers in Amazon's country-and-ten-digits shape, which VAT numbers share.
    expect(read('Example Wholesale BV\nBTW: BE0123456789\nTVA intracommunautaire : BE0123456789')).toEqual([]);
    expect(read('VAT No. PL1234567890 | Order 12345')).toEqual([]);
    // The same shape with no such label is still read.
    expect(read('Your parcel BE0123456789 is on its way')).toEqual([['BE0123456789', 'amazon-logistics']]);
  });

  it('reads no number after an order label', () => {
    const read = (text: string) => numbersInText(text).map(({ normalized, match }) => [normalized, match.carrier]);
    // Made-up order numbers in DTDC's "N" and eight digits, which that carrier's detection takes as certain.
    expect(read('Your order is on its way\nBestelling N12345678\nDHL RR123456785DE')).toEqual([['RR123456785DE', 'dhl']]);
    expect(read('Order #N12345678 has shipped')).toEqual([]);
    expect(read('Bestellnummer: N12345678')).toEqual([]);
    expect(read('N° de commande : N12345678')).toEqual([]);
    expect(read('Numero d’ordine N12345678')).toEqual([]);
    expect(read('Nr zamówienia: N12345678')).toEqual([]);
    // A number after the order's own number, or with no order label, is still read.
    expect(read('Order 12345, tracking N12345678')).toEqual([['N12345678', 'dtdc']]);
    expect(read('Your parcel N12345678 is on its way')).toEqual([['N12345678', 'dtdc']]);
    expect(read('In order to follow it: N12345678')).toEqual([['N12345678', 'dtdc']]);
  });

  it('reads a number its check digit proves after an order label', () => {
    const read = (text: string) => numbersInText(text).map(({ normalized, match }) => [normalized, match.carrier]);
    expect(read('Track your order: 1Z999AA10123456784')).toEqual([['1Z999AA10123456784', 'ups']]);
    expect(read('Verfolge deine Bestellung: 00340434161094042557')).toEqual([['00340434161094042557', 'dhl']]);
    expect(read('Suivre ma commande : RR123456785FR')).toEqual([['RR123456785FR', 'la-poste']]);
    // A digit off, it is no more certain than any order's number.
    expect(read('Your order RR123456786FR has shipped')).toEqual([]);
  });

  it('reads the number after a tracking label that names the order', () => {
    const read = (text: string) => [...numbersInText(text), ...labelledNumbersInText(text)].map(({ normalized }) => normalized);
    for (const label of ['The tracking number for your order:', 'Your tracking number for this order is', 'Tracking code of order:',
      'Numéro de suivi de votre commande :', 'Le numéro de suivi de votre commande est', 'Sendungsnummer zu Ihrer Bestellung:',
      'Die Trackingnummer deiner Bestellung lautet', 'Número de seguimiento de tu pedido:', 'Numero di tracciamento del tuo ordine:',
      'Codice di tracciamento dell’ordine:', 'Código de rastreio do seu pedido:', 'Trackingnummer van je bestelling:',
      'Numer przesyłki Twojego zamówienia:', 'Трек-номер вашего заказа:']) {
      // A shape one carrier claims without a check digit, and one that only a label tells from an order's number.
      expect(read(`${label} N12345678`), label).toEqual(['N12345678']);
      expect(read(`${label} 01234567890123`), label).toEqual(['01234567890123']);
    }
    expect(read('Track & trace-code van je bestelling: N12345678')).toEqual(['N12345678']);
    expect(codeFollowsOtherLabel('Tracking code for your order: AB12CD', 'AB12CD')).toBe(false);
    // The order's own number, after its word or a label of its own.
    expect(read('Tracking number for order N12345678: 1Z999AA10123456784')).toEqual(['1Z999AA10123456784']);
    for (const label of ['Tracking number and order', 'Tracking number and your order', 'Numéro de suivi et numéro de commande',
      'Número de seguimiento y número de pedido', 'Código de rastreio e número do pedido', 'Numero di tracciamento e numero ordine',
      'Sendungsnummer und Ihre Bestellung', 'Numer przesyłki i numer zamówienia', 'Trackingnummer en je bestelling']) {
      expect(read(`${label}: N12345678`), label).toEqual([]);
      expect(read(`${label}: 01234567890123`), label).toEqual([]);
      expect(codeFollowsOtherLabel(`${label}: AB12CD`, 'AB12CD'), label).toBe(true);
    }
    expect(read('Tracking code / Order number: N12345678')).toEqual([]);
    expect(read('Suivi de votre commande : N12345678')).toEqual([]);
  });

  it('reads no number after a phone label', () => {
    const read = (text: string) => numbersInText(text).map(({ normalized, match }) => [normalized, match.carrier]);
    // Made-up German phone numbers, area code, slash and number, in NACEX's four digits, a slash and eight.
    expect(read('Beispiel GmbH, Musterweg 12, 12345 Musterstadt, T: 0421/38475926')).toEqual([]);
    expect(read('F. 0421/38475927 · M: 0171/52839460')).toEqual([]);
    expect(read('Telefon: 0421/38475926 | Fax 0421/38475927 | Tel.: +49 0421/38475926')).toEqual([]);
    // The same shape with no such label is still read, even on a line that gives a phone number.
    expect(read('Envío 0421/38475926 en camino')).toEqual([['0421/38475926', 'nacex']]);
    expect(read('Tel. 0800 123 456, expedición 0421/38475926')).toEqual([['0421/38475926', 'nacex']]);
    expect(read('Paket T1234567890, at: 0421/38475926')).toEqual([['0421/38475926', 'nacex']]);
  });

  it('reads no number out of a bank account', () => {
    const read = (text: string) => numbersInText(text).map(({ normalized, match }) => [normalized, match.carrier]);
    // The registry's example IBANs, after a bank's made-up name: their first twelve characters fit Amazon's shape.
    expect(read('Example Bank: BE68 5390 0754 7034 - BIC EXAMBEBB')).toEqual([]);
    expect(read('IBAN DE89 3704 0044 0532 0130 00')).toEqual([]);
    expect(read('Pay to DE89370400440532013000.')).toEqual([]);
    // Check digits that fail, or a run too long for its country, are no IBAN.
    expect(read('Your parcel BE0123456789 0123')).toEqual([['BE0123456789', 'amazon-logistics']]);
    expect(read('Example Bank: BE6853900754 70341')).toEqual([['BE6853900754', 'amazon-logistics']]);
    expect(labelledNumbersInText('Example Bank: BE68 5390 0754 7034')).toEqual([]);
  });

  it('reads no number out of a US address\'s state and ZIP+4', () => {
    const read = (text: string) => numbersInText(text).map(({ normalized, match }) => [normalized, match.carrier]);
    // A made-up address whose state, ZIP+4 and country join into a UPU number with a check digit that holds.
    expect(read('Springfield, IL 62704-1124 US')).toEqual([]);
    expect(read('Jane Example\n12 Example Street\nSpringfield, IL 62704-1124 US\nTrack your shipment: 1Z999AA10123456784'))
      .toEqual([['1Z999AA10123456784', 'ups']]);
    // The same number written as a carrier writes it is still read.
    expect(read('Your parcel IL627041124US is on its way')).toEqual([['IL627041124US', 'intl-post']]);
    expect(read('Your parcel IL 627 041 124 US is on its way')).toEqual([['IL627041124US', 'intl-post']]);
  });

  it('lists the numbers a label calls tracking numbers though their shape proves no carrier', () => {
    const labelled = (text: string) => labelledNumbersInText(text).map(({ normalized, match }) => `${normalized} ${match.confidence}`);
    expect(labelled('Sendungsnummer 1234567899\nVotre colis 01234567890123 sera livré demain\nTracking: 1234567899'))
      .toEqual(['1234567899 low', '01234567890123 low']);
    expect(labelled('Tracking number: 1234567899 | Parcel number: 9987654321')).toEqual(['1234567899 low', '9987654321 low']);
    expect(labelled('Tracking number: 20261113')).toEqual(['20261113 low']);
    // A number printed in groups is read whole, and the next label is read after it.
    expect(labelled('Parcel 1234 5678 9012, parcel 2345 6789 0123, parcel 3456 7890 1234, parcel 4567 8901 2345').map((number) => number.split(' ')[0]))
      .toEqual(['123456789012', '234567890123', '345678901234', '456789012345']);
    for (const text of [
      // A certain number is listed with the certain ones.
      'Tracking number: 1ZDEMO202600000001',
      // No label, or another number's label.
      'Call us on 0441234567', 'Order number: 12345678', 'Numéro de client : 4455667788',
      // An order number, a date, a code too short for a tracking number, and a reference no carrier's shape fits.
      'Parcel PO-000 12345678901234567', 'Sendung 12.10.2026', 'Parcel 123456', 'Numéro de suivi : zzqx-000-000000000',
      'Date d’envoi : 20261113', 'Fecha de envío: 20261113',
      // A date written year first.
      "Date d'envoi : 2026-11-12", 'Fecha de envío: 2026-11-12', 'Tracking: 2026.11.12', 'Sendung 2026/1/5',
      // A link's number is the link's.
      'Track your parcel https://example.test/track?id=1234567899',
    ]) expect(labelled(text), text).toEqual([]);
  });

  it('reads every number one label lists, each printed as the first', () => {
    const labelled = (text: string) => labelledNumbersInText(text).map(({ normalized }) => normalized);
    const listed = ['1234567899', '9987654321', '5544332211'];
    for (const text of [
      'Tracking numbers: 1234567899, 9987654321, 5544332211', 'Tracking number: 1234567899,9987654321,5544332211.',
      'Tracking numbers: 1234567899; 9987654321 and 5544332211', 'Sendungsnummern: 1234567899 / Sendungsnummer: 9987654321 und 5544332211',
      'Numéro de suivi : 1234567899, 9987654321 et 5544332211 arrivent demain',
    ]) expect(labelled(text).slice(-2), text).toEqual(listed.slice(-2));
    expect(labelled('Tracking numbers: 1234567899, 9987654321, 5544332211')).toEqual(listed);
    expect(labelled('Tracking number: 1234 5678 9012, 2345 6789 0123')).toEqual(['123456789012', '234567890123']);
    expect(labelledNumbersInText('DPD tracking numbers: 01538729460317, 01538729460324').map(({ normalized, match }) => `${normalized} ${match.carrier}`))
      .toEqual(['01538729460317 dpd-de', '01538729460324 dpd-de']);
    // A count, a price, a phone number, another label's number, a sentence's or two to choose from is none of the list.
    for (const text of [
      'Tracking number: 1234567899, 2 items', 'Tracking number: 1234567899, 12.99 EUR', 'Tracking number: 1234567899, 0441234567',
      'Tracking number: 1234567899, order 9987654321', 'Tracking number: 1234567899, 99876543210', 'Tracking number: 1234567899 9987654321',
      'Tracking number: 1234567899, 9987654321 or 5544332211', 'Tracking number: 1234567899. 9987654321',
    ]) expect(labelled(text), text).toEqual(['1234567899']);
  });

  it('names the carrier a label names, when the number fits it', () => {
    // Synthetic numbers: a DPD parcel number with a German depot, and twelve digits FedEx's check digit fits.
    const carrier = (text: string) => labelledNumbersInText(text).map(({ normalized, match }) => `${normalized} ${match.carrier} ${match.confidence}`);
    for (const text of ['DPD tracking number: 01538729460317', 'Ihre DPD Paketnummer: 01538729460317', 'Transporteur DPD : 01538729460317']) {
      expect(carrier(text), text).toEqual(['01538729460317 dpd-de high']);
    }
    expect(carrier('FedEx Fulfilled by Example Shop - Standard Shipping: 395728164037')).toEqual(['395728164037 fedex high']);
    // A label that names no carrier, or one the number does not fit, leaves the carriers to be asked.
    expect(carrier('Tracking number: 01538729460317')).toEqual(['01538729460317 unknown low']);
    expect(carrier('Royal Mail tracking number: 01538729460317')).toEqual(['01538729460317 unknown low']);
  });

  it('sets a typed number in the label’s type, and prose as prose', () => {
    expect(looksLikeNumber('1ZDEMO2026')).toBe(true);
    expect(looksLikeNumber('99.34.123456.78901234')).toBe(true);
    expect(looksLikeNumber('1Z 999 AA1 01')).toBe(true);
    expect(looksLikeNumber('Your parcel 1234567899')).toBe(false);
    expect(looksLikeNumber('https://example.test/1234567899')).toBe(false);
    expect(looksLikeNumber('')).toBe(false);
  });
});

// The iPhone's Add sheet asks about the same numbers.
describe('check digits', () => {
  it.each(rules.checkDigits)('questions a postal number whose check digit does not add up: $number', (example) => {
    expect(checkDigitTrouble(example.number)).toEqual(example.trouble ? { suggestion: example.suggestion ?? null } : null);
  });

  it('leaves alone a shape a carrier’s rule claims without the postal check digit', () => {
    expect(checkDigitTrouble('MK123456784FR')).toBeNull();
    expect(checkDigitTrouble('XW123456789FR')).toBeNull();
    expect(checkDigitTrouble('LX123456789DE')).toEqual({ suggestion: null });
  });
});

describe('a looked-up number no carrier answered for', () => {
  it.each([
    // Amazon's order number without its hyphens, in one of its stores or for a digital order.
    ['30245719832294617', { kind: 'order', shop: 'amazon' }],
    ['11245719832294617', { kind: 'order', shop: 'amazon' }],
    ['D0112345671234567', { kind: 'order', shop: 'amazon' }],
    ['3041234567890123', { kind: 'order', shop: 'aliexpress' }],
    ['8121234567890123', { kind: 'order', shop: 'aliexpress' }],
    // Mercado Libre's order and pack ids: 16 digits that start 2000. One digit fewer or more, or 2001, isn't one.
    ['2000123456789012', { kind: 'order', shop: 'mercadolibre' }],
    ['2000000000000001', { kind: 'order', shop: 'mercadolibre' }],
    ['200012345678901', null],
    ['20001234567890123', null],
    ['2001123456789012', null],
    // TikTok Shop's order ids (synthetic): 18 digits that start 576 or 577. 575 or 578, or a digit fewer or more, isn't one.
    ['576123456789012345', { kind: 'order', shop: 'tiktok' }],
    ['577000000000000001', { kind: 'order', shop: 'tiktok' }],
    ['575123456789012345', null],
    ['578123456789012345', null],
    ['57612345678901234', null],
    ['5761234567890123456', null],
    // Douglas's order numbers (synthetic): DGL, a country's two letters and 10 digits, or SWECN and 11 digits.
    ['DGLDE0123456789', { kind: 'order', shop: 'douglas' }],
    ['DGLIT0000000001', { kind: 'order', shop: 'douglas' }],
    ['SWECN01234567890', { kind: 'order', shop: 'douglas' }],
    ['DGLD0123456789', null],
    ['DGLDE012345678', null],
    ['SWECN0123456789', null],
    ['SWECN012345678901', null],
    // The door's own shops, as a lookup stores their numbers.
    ['PO00012345678901234567', { kind: 'order', shop: 'temu' }],
    ['GSH0A1B2C3D4E5F', { kind: 'order', shop: 'shein' }],
    ['261025ABCD1234', { kind: 'order', shop: 'shopee' }],
    // Synthetic Shein package numbers: C2, a date and 8 digits. A month or day that is no date's, or a digit fewer or
    // more, isn't one.
    ['C25120374019286', { kind: 'sheinPackage' }],
    ['C26013158204713', { kind: 'sheinPackage' }],
    ['C25130374019286', null],
    ['C25120074019286', null],
    ['C2512037401928', null],
    ['C251203740192865', null],
    // Synthetic order references: 20 digits that start 92 whose last digit is no GS1 check digit. With the check digit
    // USPS's numbers hold, a digit fewer or more, or 93, it isn't one.
    ['92830571946203817468', { kind: 'orderReference' }],
    ['92164038752910643780', { kind: 'orderReference' }],
    ['92830571946203817465', null],
    ['92471850362917405634', null],
    ['9283057194620381746', null],
    ['928305719462038174680', null],
    ['93830571946203817468', null],
    ['10293', { kind: 'short' }],
    ['AB12C3', { kind: 'short' }],
    // Synthetic shipping container numbers whose ISO 6346 check digit adds up, one through its remainder of 10.
    ['TEMU1234565', { kind: 'container' }],
    ['ZZZU0000005', { kind: 'container' }],
    ['TEMU0000080', { kind: 'container' }],
    // 17 or 16 digits Amazon's or AliExpress's don't start with, and the shapes of carriers' numbers.
    ['99945719832294617', null],
    ['1234567890123456', null],
    ['12345678', null],
    ['EOB10293847561029384', null],
    // A container's shape whose check digit doesn't add up, and four letters and seven digits that aren't a freight
    // container's although their check digit does.
    ['TEMU1234567', null],
    ['ZZZJ0000008', null],
    ['ABCD1234560', null],
    // Synthetic numbers that start like UPS's, J&T Australia's or J&T Germany's, with a character missing or one too
    // many. J&T Germany's rule leaves out the numbers its other rule takes, still twelve digits.
    ['1Z999AA1012345678', { kind: 'mistyped', carrier: 'ups', change: 'missing' }],
    ['1Z999AA101234567840', { kind: 'mistyped', carrier: 'ups', change: 'extra' }],
    ['JTAU12345678901', { kind: 'mistyped', carrier: 'j-and-t-au', change: 'missing' }],
    ['JTDE1234567890123', { kind: 'mistyped', carrier: 'j-and-t-de', change: 'extra' }],
    ['JTDE12345678901', { kind: 'mistyped', carrier: 'j-and-t-de', change: 'missing' }],
    // Synthetic J&T Germany numbers whose check digits add up, JTDE580057748205 with its last 0 typed twice and
    // JTDE580057748256 with a 2 typed twice: the reading with one taken out is the one whose check digit adds up. With
    // the last digit wrong too, none does.
    ['JTDE5800577482005', { kind: 'mistyped', carrier: 'j-and-t-de', change: 'extra', suggestion: 'JTDE580057748205' }],
    ['JTDE5800577482256', { kind: 'mistyped', carrier: 'j-and-t-de', change: 'extra', suggestion: 'JTDE580057748256' }],
    ['JTDE5800057748257', { kind: 'mistyped', carrier: 'j-and-t-de', change: 'extra' }],
    // J&T Australia's numbers have no check digit: the digit typed twice is not named. China Post's ZA shape is
    // also AuExpress's, so a ZA number a digit too long names no carrier.
    ['JTAU5582047193650', { kind: 'mistyped', carrier: 'j-and-t-au', change: 'extra' }],
    ['ZA714334128174', null],
    // UPS's own length, and a DHL rule that takes numbers of several lengths: neither says the number is mistyped.
    ['1Z999AA10123456784', null],
    ['JJD0000000000000000', null],
    // Two characters short, and a character short of two carriers' numbers at once.
    ['1Z999AA10123456', null],
    ['JTE12345678901', null],
    // Synthetic numbers a digit short of the international postal shape and one over it: each reading with the digit
    // put back or taken out whose check digit adds up is India Post's, or Swiss Post's. No post ends in XX.
    ['CH12345678IN', { kind: 'mistyped', carrier: 'india-post', change: 'missing', postal: true }],
    ['RR1234567850CH', { kind: 'mistyped', carrier: 'swiss-post', change: 'extra', postal: true }],
    ['CH12345678XX', null],
    ['CH123456785IN', null],
  ])('%s', (number, shape) => {
    expect(nonTrackingShape(number)).toEqual(shape);
  });

  it.each([
    // Synthetic numbers of the shapes only a parcel's own note reads, but for the public ones shared/reading.json cites.
    // AliExpress's 82: with the GS1 check digit Canada Post's numbers hold, or a digit fewer or more, it isn't one.
    ['8214567890123456', { kind: 'order', shop: 'aliexpress' }],
    ['8214567890123457', null],
    ['821456789012345', null],
    ['82145678901234567', null],
    // TikTok Shop's in Brazil.
    ['586075287702374196', { kind: 'order', shop: 'tiktok' }],
    ['596075287702374196', null],
    ['58607528770237419', null],
    // Pinduoduo's: a date and 15 digits. A month or a day no calendar has isn't one, nor is Australia Post's 000.
    ['200425485232476830887', { kind: 'order', shop: 'pinduoduo' }],
    ['201325485232476830887', null],
    ['200432485232476830887', null],
    ['200425485232000830887', null],
    ['20042548523247683088', null],
    // IKEA and its order number, alone or with four digits more.
    ['IKEA1592863459', { kind: 'order', shop: 'ikea' }],
    ['IKEA15928634590010', { kind: 'order', shop: 'ikea' }],
    ['IKEA159286345900', null],
    ['IKEA0592863459', null],
    ['IKEA123456789', { kind: 'order', shop: 'ikea' }],
    ['IKC123456789', { kind: 'order', shop: 'ikea' }],
    ['IKB123456789', null],
    // Its order number alone, in the part of the counter in use: not with DHL Express's check digit, nor from another part.
    ['1645728391', { kind: 'order', shop: 'ikea' }],
    ['1645728394', null],
    ['1592863459', null],
    ['1628728391', null],
    ['1705728391', null],
    ['16457283910', null],
    // Zara's 11 digits, in the part of the counter in use.
    ['54512345678', { kind: 'order', shop: 'zara' }],
    ['55512345678', { kind: 'order', shop: 'zara' }],
    ['54212345678', null],
    ['55612345678', null],
    ['5451234567', null],
    // MediaMarkt's and MediaWorld's 9 digits.
    ['341234567', { kind: 'order', shop: 'mediamarkt' }],
    ['391234567', { kind: 'order', shop: 'mediamarkt' }],
    ['321234567', null],
    ['3412345678', null],
    // El Corte Inglés's: the year, 92 or 93, a day of the year and 6 digits.
    ['2692345123456', { kind: 'order', shop: 'elcorteingles' }],
    ['2593001123456', { kind: 'order', shop: 'elcorteingles' }],
    ['2692367123456', null],
    ['2692000123456', null],
    ['2694345123456', null],
    // Its other 13 digits: the year, a day of the year and 8 digits, but for PTT's with the GS1 check digit.
    ['2633112345678', { kind: 'order', shop: 'elcorteingles' }],
    ['2700112345678', { kind: 'order', shop: 'elcorteingles' }],
    ['2633112345677', null],
    ['2636712345678', null],
    // Cdiscount's: a date, a time and 5 characters, not all of them digits.
    ['26120318471A2B3', { kind: 'order', shop: 'cdiscount' }],
    ['261203184712345', null],
    ['26130318471A2B3', null],
    ['26120325471A2B3', null],
    // Leroy Merlin's: the year, a day of the year, L and 4 or 5 digits, and the letter after its hyphen. Six digits are MRW's.
    ['26331L1234', { kind: 'order', shop: 'leroymerlin' }],
    ['26331L12345A', { kind: 'order', shop: 'leroymerlin' }],
    ['26331L12345B', { kind: 'order', shop: 'leroymerlin' }],
    ['26331L123451', null],
    ['26371L12345', null],
    ['26331M12345', null],
    // Lidl's 10 digits, but for those with DHL Express's check digit.
    ['2561234565', { kind: 'order', shop: 'lidl' }],
    ['2561234561', null],
    ['2611234567', { kind: 'order', shop: 'lidl' }],
    ['2571234561', null],
    // The Apple Store's W and 10 digits.
    ['W1234567890', { kind: 'order', shop: 'apple' }],
    ['W123456789', null],
    // Shopee's with BR typed before it; SPX Express's in Brazil are digits, one fewer.
    ['BR261203ABCD1234', { kind: 'order', shop: 'shopee' }],
    ['BR263203ABCD1234', null],
    ['BR261234567890A', null],
    // Taobao's or Douyin's 19 digits name no shop; OCA's four zeros after the fifth digit leave a number alone.
    ['5113812345678906727', { kind: 'orderReference' }],
    ['6949590647158888888', { kind: 'orderReference' }],
    ['6949500007158888888', null],
    ['5213812345678906727', null],
    ['511381234567890672', null],
  ])('reads %s as an order number only on the parcel no carrier answered for', (number, shape) => {
    expect(unansweredShape(number)).toEqual(shape);
    // A text's reader takes it for a number to look up all the same.
    expect(nonTrackingShape(number)).toBeNull();
  });

  it('takes BR and digits alone for one of SPX Express’s with a digit too many, not for Shopee’s order', () => {
    expect(unansweredShape('BR26120312345678')).toEqual({ kind: 'mistyped', carrier: 'spx-br', change: 'extra' });
  });

  it('gives an order number’s note to no number a carrier’s own rule or check digit claims', () => {
    // Made-up digits, the same on every run.
    let seed = 7;
    const digits = (length: number) => Array.from({ length }, () => (seed = (seed * 48271) % 2147483647) % 10).join('');
    const starts = [['82', 14], ['58', 16], ['261', 18], ['IKEA1', 9], ['IKEA1', 13], ['IKC', 9], ['164', 7], ['51', 17], ['69', 17],
      ['54', 9], ['34', 7], ['26923', 8], ['26331', 8], ['26120318471A', 3], ['26331L', 5], ['256', 7], ['261', 7], ['W', 10], ['BR261203A', 7]] as const;
    let noted = 0;
    for (const [start, length] of starts) {
      for (let count = 0; count < 400; count += 1) {
        const number = start + digits(length);
        if (!['order', 'orderReference'].includes(unansweredShape(number)?.kind ?? '')) continue;
        noted += 1;
        const { confidence, candidates } = detectCarrierMatch(number);
        expect(confidence, number).not.toBe('high');
        expect(candidates.filter((carrier) => ['australia-post', 'canada-post', 'oca'].includes(carrier)), number).toEqual([]);
      }
    }
    expect(noted).toBeGreaterThan(2000);
  });

  it('keeps what a text reads as an order number, too', () => {
    expect(unansweredShape('576123456789012345')).toEqual({ kind: 'order', shop: 'tiktok' });
    expect(unansweredShape('92830571946203817468')).toEqual({ kind: 'orderReference' });
    expect(unansweredShape('10293')).toEqual({ kind: 'short' });
    expect(unansweredShape('1Z999AA10123456784')).toBeNull();
  });

  it('reads a number filed under its own shop as that shop’s order number, and nothing under any other carrier', () => {
    // Synthetic AliExpress order numbers.
    for (const number of ['3071234567890123', '8214567890123456']) {
      expect(unansweredParcelShape(number, 'aliexpress', true)).toEqual({ kind: 'order', shop: 'aliexpress' });
      expect(unansweredParcelShape(number, 'unknown', true)).toEqual({ kind: 'order', shop: 'aliexpress' });
      expect(unansweredParcelShape(number, 'canada-post', true)).toBeNull();
    }
    expect(unansweredParcelShape('10293', 'unknown', true)).toEqual({ kind: 'short' });
    expect(unansweredParcelShape('10293', 'aliexpress', true)).toBeNull();
    expect(unansweredParcelShape('576123456789012345', 'aliexpress', true)).toBeNull();
    // While the first check asks GLS of a number Zara's orders look like, only a shape no carrier uses is said.
    expect(unansweredParcelShape('54500000017', 'unknown', true)).toEqual({ kind: 'order', shop: 'zara' });
    expect(unansweredParcelShape('54500000017', 'unknown', false)).toBeNull();
    expect(unansweredParcelShape('3071234567890123', 'unknown', false)).toEqual({ kind: 'order', shop: 'aliexpress' });
    expect(unansweredParcelShape('8214567890123456', 'aliexpress', false)).toEqual({ kind: 'order', shop: 'aliexpress' });
  });

  it('says where the tracking number is for each shape', () => {
    const t = ((key: string, values?: Record<string, string>) => `${key}${values?.shop ? `:${values.shop}` : ''}`) as Translate;
    expect(nonTrackingNote({ kind: 'order', shop: 'aliexpress' }, t)).toBe('link.notTracking.order:AliExpress');
    // Mercado Libre's says where its buyers find the number, in the shop's name for the language.
    expect(nonTrackingNote({ kind: 'order', shop: 'mercadolibre' }, t, 'pt-br')).toBe('link.notTracking.mercadolibre');
    expect(shopName('mercadolibre', 'pt-br')).toBe('Mercado Livre');
    expect(shopName('mercadolibre', 'pt')).toBe('Mercado Libre');
    expect(nonTrackingNote({ kind: 'order', shop: 'mediamarkt' }, t, 'it')).toBe('link.notTracking.order:MediaWorld');
    expect(shopName('mediamarkt', 'es')).toBe('MediaMarkt');
    // TikTok Shop's says where in the TikTok app its buyers find the number.
    expect(nonTrackingNote({ kind: 'order', shop: 'tiktok' }, t)).toBe('link.notTracking.tiktok');
    expect(shopName('tiktok', 'de')).toBe('TikTok Shop');
    expect(nonTrackingNote({ kind: 'order', shop: 'douglas' }, t)).toBe('link.notTracking.order:Douglas');
    expect(nonTrackingNote({ kind: 'order', shop: 'pinduoduo' }, t)).toBe('link.notTracking.order:Pinduoduo');
    expect(nonTrackingNote({ kind: 'order', shop: 'ikea' }, t)).toBe('link.notTracking.order:IKEA');
    expect(nonTrackingNote({ kind: 'order', shop: 'amazon' }, t, 'pt-br')).toBe('link.notTracking.order:Amazon');
    expect(nonTrackingNote({ kind: 'sheinPackage' }, t)).toBe('link.notTracking.sheinPackage');
    expect(nonTrackingNote({ kind: 'orderReference' }, t)).toBe('link.notTracking.orderReference');
    expect(nonTrackingNote({ kind: 'container' }, t)).toBe('link.notTracking.container');
    expect(nonTrackingNote({ kind: 'short' }, t)).toBe('link.notTracking.short');
  });

  it('names the carrier a mistyped number looks like', () => {
    const t = ((key: string, values?: Record<string, string>) => `${key}:${values?.carrier}`) as Translate;
    expect(nonTrackingNote({ kind: 'mistyped', carrier: 'ups', change: 'missing' }, t, 'en')).toBe('link.notTracking.missing:UPS');
    expect(nonTrackingNote({ kind: 'mistyped', carrier: 'ups', change: 'extra' }, t, 'en')).toBe('link.notTracking.extra:UPS');
    expect(nonTrackingNote({ kind: 'mistyped', carrier: 'india-post', change: 'missing', postal: true }, t, 'en')).toBe('link.notTracking.digitMissing:India Post');
    expect(nonTrackingNote({ kind: 'mistyped', carrier: 'swiss-post', change: 'extra', postal: true }, t, 'en')).toBe('link.notTracking.digitExtra:Swiss Post');
  });

  it('names the number a digit typed twice would have been', () => {
    const t = ((key: string, values?: Record<string, string>) => `${key}:${values?.carrier}:${values?.number}`) as Translate;
    expect(nonTrackingNote({ kind: 'mistyped', carrier: 'j-and-t-de', change: 'extra', suggestion: 'JTDE580057748256' }, t, 'en'))
      .toBe('link.notTracking.extraSuggested:J&T Express Germany:JTDE580057748256');
  });

  it('reads a container number only as normalized', () => {
    expect(isContainerNumber('TEMU1234565')).toBe(true);
    expect(isContainerNumber('temu1234565')).toBe(false);
    expect(nonTrackingShape(normalizeTrackingNumber('temu 123456-5'))).toEqual({ kind: 'container' });
  });
});
