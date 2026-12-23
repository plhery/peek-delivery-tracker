import { describe, expect, it } from 'vitest';
import type { CarrierId } from '../../types';
import { shortCodeNumber, shortCodeVerdict } from './shortCodes';

// Emails as shops write them, with made-up shops and codes.
const SHIPPED = 'Your order has shipped';
const SHIPPING = { carriers: [] as CarrierId[], delivered: false, linksOnly: false, orderConfirmation: false };

function verdict(body: string, { subject = SHIPPED, links = [] as string[], read = [] as string[], others = false, reading = SHIPPING, from = 'orders@example-shop.test' } = {}) {
  return shortCodeVerdict({ from, origin: from, subject, text: `${subject}\n${body}`, trackingLinks: links }, reading, read, others);
}

/** Row 3's verdict: a code only its tracking label anchors, added under no carrier and marked to verify. */
const labelled = (normalized: string) => ({ row: '3', outcome: 'added', reason: 'tracking_label', add: { normalized, carrier: 'unknown', verify: true } });

describe('shortCodeVerdict', () => {
  it('counts nothing when no label stands before an unread code', () => {
    expect(verdict('Thanks for shopping with Example Shop.\nYour parcel is on its way.')).toBeNull();
    expect(verdict('Tracking number: K7Q2MZ', { read: ['K7Q2MZ'] })).toBeNull();
    expect(verdict('Tracking number: 1Z 4X7 2W9 68 4917 3528', { read: ['1Z4X72W9684917 3528'] })).toBeNull();
  });

  it('adds, on row 3, a tracking-labelled code of a shipping email that names nothing else, under no carrier and to verify', () => {
    expect(verdict('Tracking number: K7Q2MZ')).toEqual(labelled('K7Q2MZ'));
    expect(verdict('N° de suivi : 8KQ4X7R2M9T')).toEqual(labelled('8KQ4X7R2M9T'));
    expect(verdict('Número de seguimiento: 7MX4Q2K9P')).toEqual(labelled('7MX4Q2K9P'));
    // Digits alone, nine or more, are no shop's order number by their length.
    expect(verdict('Tracking number: 739214856')).toEqual(labelled('739214856'));
  });

  it('adds no marketplace’s order number, whatever label stands before it', () => {
    const text = (label: string, number: string) => `${label}: ${number}\nYour parcel is on its way.`;
    for (const label of ['Order number', 'Order ID', 'Tracking number']) {
      // Amazon's, in its own email, a seller's or a forwarded one.
      expect(verdict(text(label, '408-1234567-1234567'), { from: 'shipment-tracking@amazon.de' })?.add).toBeUndefined();
      expect(verdict(text(label, '408-1234567-1234567'))?.add).toBeUndefined();
    }
    // Depop's, digits alone, which its emails call an order's.
    expect(verdict(text('Order number', '739214856'), { from: 'no-reply@depop.com' })).toBeNull();
    expect(verdict('Tracking number: 739214856\nOrder number: 739214856', { from: 'no-reply@depop.com' }))
      .toEqual({ row: '0', outcome: 'refused', reason: 'other_label' });
  });

  it('adds, on row 1, a code a carrier’s own link carries, however short, under that carrier and to verify', () => {
    const link = (code: string) => `https://tracking.dpd.de/status/de_DE/parcel/${code}`;
    const linked = (normalized: string, carrier = 'dpd-de') => ({ row: '1', outcome: 'added', reason: 'carrier_link', add: { normalized, carrier, verify: true } });
    expect(verdict('Tracking number: K7Q2MZ', { links: [link('K7Q2MZ')] })).toEqual(linked('K7Q2MZ'));
    expect(verdict('Parcel number: 48271639', { links: [link('48271639')] })).toEqual(linked('48271639'));
    // Two carriers' links carry it: neither is the parcel's for sure.
    expect(verdict('Tracking number: K7Q2MZ', { links: [link('K7Q2MZ'), 'https://www.ups.com/track?tracknum=K7Q2MZ'] })).toEqual(linked('K7Q2MZ', 'unknown'));
    // A shop's own link anchors nothing, nor a carrier's that carries another code.
    expect(verdict('Parcel number: 48271639', { links: ['https://shop.example/track/48271639'] }))
      .toEqual({ row: '0', outcome: 'refused', reason: 'short_digits' });
    expect(verdict('Parcel number: 48271639', { links: [link('482716394')] }))
      .toEqual({ row: '0', outcome: 'refused', reason: 'short_digits' });
  });

  it('adds, on row 2, a code that fits the shape a carrier gives only beside its name, named on its line, in the subject or by its own email', () => {
    const airmee = (reason: string) => ({ row: '2', outcome: 'added', reason, add: { normalized: 'X7K2P9', carrier: 'airmee', verify: true } });
    expect(verdict('Airmee tracking number: X7K2P9')).toEqual(airmee('label_line'));
    expect(verdict('Your Airmee tracking number is X7K2P9')).toEqual(airmee('label_line'));
    expect(verdict('Tracking number: X7K2P9', { subject: 'Your Airmee delivery is on its way' })).toEqual(airmee('subject'));
    expect(verdict('Tracking number: X7K2P9', { reading: { ...SHIPPING, carriers: ['airmee'] } })).toEqual(airmee('carrier_mail'));
    // Lowercase, as a shop's template may print the carrier's slot.
    expect(verdict('airmee tracking number: x7k2p9')).toEqual(airmee('label_line'));
  });

  it('leaves row 2 to a code that fits its named carrier’s shape, the name where the code’s template puts it', () => {
    // Seven characters are no Airmee code: the label alone is left.
    expect(verdict('Airmee tracking number: X7K2P9Q')).toEqual(labelled('X7K2P9Q'));
    // A name elsewhere in the text is a guess, not an anchor.
    expect(verdict('Your courier is Airmee.\nTracking number: X7K2P9')).toEqual(labelled('X7K2P9'));
    expect(verdict('Tracking number: X7K2P9', { reading: { ...SHIPPING, carriers: ['dhl'] } })).toEqual(labelled('X7K2P9'));
    // A veto still comes first: six digits are a locker's code, and a code an order's label also names is the order's.
    expect(verdict('Airmee tracking number: 739214')).toEqual({ row: '0', outcome: 'refused', reason: 'pickup_code' });
    expect(verdict('Airmee tracking number: X7K2P9\nOrder number: X7K2P9')).toEqual({ row: '0', outcome: 'refused', reason: 'other_label' });
    expect(verdict('Airmee tracking number: X7K2P9', { reading: { ...SHIPPING, orderConfirmation: true } }))
      .toEqual({ row: '0', outcome: 'refused', reason: 'order_confirmation' });
  });

  it('adds, on row 1 and without a doubt, a code that the carrier’s own link carries and its shape given beside its name fits', () => {
    expect(verdict('Tracking number: X7K2P9', { links: ['https://www.airmee.com/en/parcel/X7K2P9'] }))
      .toEqual({ row: '1', outcome: 'added', reason: 'carrier_link', add: { normalized: 'X7K2P9', carrier: 'airmee', verify: false } });
  });

  it('counts, on row 4, a shipment’s code that the one carrier the text names would be asked about first', () => {
    expect(verdict('Your courier is Airmee.\nShipment number: X7K2P9')).toEqual({ row: '4', outcome: 'would_check', reason: 'carrier_in_text' });
    // Two such carriers named, a shape the named one doesn't give, or no shipping subject: nothing to ask.
    expect(verdict('Airmee or trans-o-flex delivers it.\nShipment number: X7K2P9')).toEqual({ row: '5', outcome: 'refused', reason: 'shipment_label' });
    expect(verdict('Your courier is Airmee.\nShipment number: X7K2P9Q4')).toEqual({ row: '5', outcome: 'refused', reason: 'shipment_label' });
    expect(verdict('Your courier is Airmee.\nShipment number: X7K2P9', { subject: 'A note from Example Shop' }))
      .toEqual({ row: '5', outcome: 'refused', reason: 'shipment_label' });
  });

  it('gives the account an added code as its carrier’s, or as no carrier’s', () => {
    expect(shortCodeNumber({ normalized: 'X7K2P9', carrier: 'airmee', verify: true })).toEqual({
      normalized: 'X7K2P9',
      match: { trackingNumber: 'X7K2P9', source: 'text', carrier: 'airmee', confidence: 'high', candidates: ['airmee'], preferred: [] },
    });
    expect(shortCodeNumber({ normalized: 'K7Q2MZ', carrier: 'unknown', verify: true })).toEqual({
      normalized: 'K7Q2MZ',
      match: { trackingNumber: 'K7Q2MZ', source: 'text', carrier: 'unknown', confidence: 'none', candidates: [], preferred: [] },
    });
  });

  it('refuses a code nothing anchors on row 5, saying why', () => {
    expect(verdict('Shipment number: K7Q2MZ4P')).toEqual({ row: '5', outcome: 'refused', reason: 'shipment_label' });
    // A tracking word before the sentence's end is no part of the code's label.
    expect(verdict('Track your parcel online. Parcel number: K7Q2MZ4P')).toEqual({ row: '5', outcome: 'refused', reason: 'shipment_label' });
    expect(verdict('Tracking number: K7Q2MZ', { subject: 'A note from Example Shop' }))
      .toEqual({ row: '5', outcome: 'refused', reason: 'subject' });
  });

  it('refuses any code of a sender whose short codes are never a parcel’s, first', () => {
    expect(verdict('Tracking ID: K7Q2MZ4P9', { from: 'shipment-tracking@amazon.co.uk' })).toEqual({ row: '0', outcome: 'refused', reason: 'sender' });
    expect(verdict('Tracking ID: K7Q2MZ4P9', { from: 'shipment-tracking@amazon.co.uk', reading: { ...SHIPPING, delivered: true } }))
      .toEqual({ row: '0', outcome: 'refused', reason: 'sender' });
    expect(verdict('Tracking ID: K7Q2MZ4P9', { from: 'orders@amazon-parts.example.test' })).toEqual(labelled('K7Q2MZ4P9'));
  });

  it('refuses a code an email that is no shipping notice holds', () => {
    expect(verdict('Tracking number: K7Q2MZ', { reading: { ...SHIPPING, linksOnly: true } })).toEqual({ row: '0', outcome: 'refused', reason: 'links_only' });
    expect(verdict('Tracking number: K7Q2MZ', { reading: { ...SHIPPING, orderConfirmation: true } }))
      .toEqual({ row: '0', outcome: 'refused', reason: 'order_confirmation' });
    expect(verdict('Tracking number: K7Q2MZ', { reading: { ...SHIPPING, delivered: true } })).toEqual({ row: '0', outcome: 'refused', reason: 'delivered' });
  });

  it('refuses a code beside another number the email gave, or another code', () => {
    expect(verdict('Tracking number: K7Q2MZ', { read: ['JJD000390007718293641'] })).toEqual({ row: '0', outcome: 'refused', reason: 'other_read' });
    expect(verdict('Tracking number: K7Q2MZ', { others: true })).toEqual({ row: '0', outcome: 'refused', reason: 'other_read' });
    expect(verdict('Tracking number: K7Q2MZ\nParcel number: P9X4R2')).toEqual({ row: '0', outcome: 'refused', reason: 'several' });
  });

  it('refuses a locker’s code and a number another label names', () => {
    expect(verdict('Abholcode für Ihr Paket: 7Q4K9M')).toEqual({ row: '0', outcome: 'refused', reason: 'pickup_code' });
    expect(verdict('Tracking number: 739214')).toEqual({ row: '0', outcome: 'refused', reason: 'pickup_code' });
    expect(verdict('Tracking number: K7Q2MZ\nOrder number: K7Q2MZ')).toEqual({ row: '0', outcome: 'refused', reason: 'other_label' });
    expect(verdict('Tracking number: K7Q2MZ\nKundennummer: K7Q2MZ')).toEqual({ row: '0', outcome: 'refused', reason: 'other_label' });
    expect(verdict('Shipment number: 4827163')).toEqual({ row: '0', outcome: 'refused', reason: 'short_digits' });
  });
});
