import { describe, expect, it } from 'vitest';
import { emailNoteOf, itemLine, mergeEmailNotes, MOST_EMAIL_NOTE_ITEMS, storedEmailNote } from './emailNote';

// Layouts as shops print them in an email's plain text, with made-up shops, items and numbers.
const lines = (...rows: string[]) => rows.join('\n');

describe('emailNoteOf', () => {
  it('takes the day the email\'s hidden data expects the parcel, which alone makes a note, and says so', () => {
    const said: string[] = [];
    expect(emailNoteOf('Shipped', 'On its way', [], { expectedDay: '2026-12-20', onSaid: (field) => said.push(field) })).toEqual({ items: [], expectedDay: '2026-12-20' });
    expect(emailNoteOf('Shipped', 'On its way', [], { expectedDay: 'Friday', onSaid: (field) => said.push(field) })).toBeNull();
    expect(said).toEqual(['expectedDay']);
  });

  it('takes the order number the email\'s hidden data gives when its words give none, and says so', () => {
    const items = lines('Example wool socks', 'Quantity: 2');
    let said = 0;
    const onSaid = (field: string) => { if (field === 'order') said += 1; };
    expect(emailNoteOf('Shipped', items, [], { order: 'NB-482913', onSaid })?.order).toBe('NB-482913');
    expect(said).toBe(1);
    expect(emailNoteOf('Your order EX-4821 has shipped', items, [], { order: 'NB-482913', onSaid })?.order).toBe('EX-4821');
    // One that is a tracking number of the email's never goes in; nor does one alone make a note.
    expect(emailNoteOf('Shipped', items, ['NB482913'], { order: 'NB-482913', onSaid })).toEqual({ items: [{ name: 'Example wool socks', quantity: 2 }] });
    expect(emailNoteOf('Shipped', 'On its way', [], { order: 'NB-482913', onSaid })).toBeNull();
    expect(said).toBe(1);
  });

  it('reads a marketplace block: the name, its variant line and "x1" under it', () => {
    const note = emailNoteOf('Package shipped', lines(
      'Package details', '.', '.', 'Package contents', '.',
      'EXAMPLE Wool Walking Socks Thermal...', '39-42EU, Forest Green', 'x2', '.', '.',
      'EXAMPLE Travel Mug Steel Lid Double...', 'Matte Black', 'x1', '.', '.', 'Order total', '.', '-20%', '£12.99',
    ));
    expect(note?.items).toEqual([
      { name: 'EXAMPLE Wool Walking Socks Thermal…', variant: '39-42EU, Forest Green', quantity: 2 },
      { name: 'EXAMPLE Travel Mug Steel Lid Double…', variant: 'Matte Black', quantity: 1 },
    ]);
  });

  it.each([
    ['English', ['* Example Shop Wool Socks, Size 39-42 | Forest Green', 'Quantity: 2', '12.99 EUR']],
    ['French', ['* Chaussettes en laine Example', 'Quantité : 2', '12,99 €']],
    ['German, bold and upper case', ['*Wollsocken Beispiel Wald*', '*Grün*', '*40CM X 20CM*', '*ART.-NR.: 1234X5678*', '*ANZAHL: 2*', '*12,99 €*']],
    ['Dutch, quoted', ['> Wollen sokken Voorbeeld', '>', '> Aantal: 2', '>']],
    ['Italian', ['Calzini di lana Esempio', 'Prezzo: 12,99 €', 'Quantità: 2']],
    ['German, a style code with no colon', ['*Wollsocken Beispiel Wald*', '*Grün*', '*40W x 32L*', '*STIL 1234X5678*', '*ANZAHL 2*', '*12,99 €*']],
    ['English, a style code under "Style"', ['Example wool socks', 'Style AB-12345', 'Qty: 2']],
  ])('reads a labelled quantity under its item in %s', (_language, rows) => {
    const note = emailNoteOf('', lines('Your order', '', '', ...rows));
    expect(note?.items).toHaveLength(1);
    expect(note?.items[0]?.quantity).toBe(2);
    expect(note?.items[0]?.name).toMatch(/socks|chaussettes|wollsocken|sokken|calzini/i);
    expect(note?.items[0]?.name).not.toMatch(/€|EUR|\d{4}/);
  });

  it('takes a style the email labels in words, never a product code', () => {
    expect(emailNoteOf('', lines('Example wool socks', 'Style: Slim fit', 'Qty: 1'))?.items)
      .toEqual([{ name: 'Example wool socks', variant: 'Slim fit', quantity: 1 }]);
    expect(emailNoteOf('', lines('Example wool socks', 'SKU 1234-5678', 'Size 42', 'Qty: 1'))?.items)
      .toEqual([{ name: 'Example wool socks', variant: '42', quantity: 1 }]);
  });

  it('takes the size and colour the email labels, digits alone too', () => {
    const note = emailNoteOf('', lines('Laufhose Beispiel 7/8', '', 'Artikelnummer: 123.456.789', '', 'Farbe: Schwarz', '', 'Größe: 38', '', 'Preis: 39,99 €', '', 'Menge: 1', 'Zum Artikel »'));
    expect(note?.items).toEqual([{ name: 'Laufhose Beispiel 7/8', variant: 'Schwarz, 38', quantity: 1 }]);
  });

  it('reads one line items: "2 × Example tea mug" and "Example tea mug x 2"', () => {
    expect(emailNoteOf('', '2 × Example tea mug')?.items).toEqual([{ name: 'Example tea mug', quantity: 2 }]);
    expect(emailNoteOf('', 'Example tea mug x 2')?.items).toEqual([{ name: 'Example tea mug', quantity: 2 }]);
    // A single word is a table's or a size's: "Total × 1".
    expect(emailNoteOf('', 'Total × 1')).toBeNull();
  });

  it('never takes a heading above a gap for the item, nor a long label line', () => {
    const note = emailNoteOf('', lines('Détails de la commande', '', '', '* Example Brand Model Two: Forest Green', 'Quantité : 1'));
    expect(note?.items).toEqual([{ name: 'Example Brand Model Two: Forest Green', quantity: 1 }]);
    expect(emailNoteOf('', lines('Your items', '', '', 'Quantity: 1'))).toBeNull();
  });

  it('reads an item a table names under its label, one of it unless a quantity below counts it', () => {
    const table = lines('Shipment details', 'Item name:', 'Example desk lamp', 'Package size:', 'Small', 'Tracking code:', 'AB0000000000');
    expect(emailNoteOf('Your shipping label', table)?.items).toEqual([{ name: 'Example desk lamp', quantity: 1 }]);
    expect(emailNoteOf('', lines('Artikel:', '', 'Beispiel Lampe', 'Größe:', 'M'))?.items).toEqual([{ name: 'Beispiel Lampe', quantity: 1 }]);
    expect(emailNoteOf('', lines('Item:', 'Example desk lamp', 'Quantity: 2'))?.items).toEqual([{ name: 'Example desk lamp', quantity: 2 }]);
    // A label under the label, a price or a link is no item's name; nor is a label with its value on its own line.
    expect(emailNoteOf('', lines('Item name:', 'Package size:', 'Small'))).toBeNull();
    expect(emailNoteOf('', lines('Item:', '£12.99'))).toBeNull();
    expect(emailNoteOf('', lines('Item:', 'https://shop.example/lamp'))).toBeNull();
    expect(emailNoteOf('', lines('Item: Example desk lamp', 'Package size: Small'))).toBeNull();
  });

  it('names the item a quantity counts after its label on the same line, never a heading above it', () => {
    const order = lines('Your order', '', 'Item: Example desk lamp', 'Colour: Black', 'Quantity: 2', 'Price: £12.99');
    expect(emailNoteOf('', order)?.items).toEqual([{ name: 'Example desk lamp', quantity: 2, variant: 'Black' }]);
    expect(emailNoteOf('', lines('Order summary', 'Artikel: Beispiel Lampe', 'Menge: 1'))?.items).toEqual([{ name: 'Beispiel Lampe', quantity: 1 }]);
    // A code or a count after the label names no item: the name is looked for above, as before.
    expect(emailNoteOf('', lines('Example desk lamp', 'Article: AB-1234', 'Quantity: 1'))?.items).toEqual([{ name: 'Example desk lamp', quantity: 1 }]);
    expect(emailNoteOf('', lines('Example desk lamp', 'Item: 1 of 2', 'Quantity: 1'))?.items).toEqual([{ name: 'Example desk lamp', quantity: 1 }]);
  });

  it('keeps each item to its own lines', () => {
    const note = emailNoteOf('', lines('> Example lamp E27', '>', '> Menge: 1', '>', '> Example cable 2 m', '>', '> Menge: 3'));
    expect(note?.items.map(itemLine)).toEqual(['1 × Example lamp E27', '3 × Example cable 2 m']);
  });

  it('reads a pickup code, a return code and the days to return it, under their labels', () => {
    expect(emailNoteOf('', 'Your pickup code: 4821')?.pickupCode).toBe('4821');
    expect(emailNoteOf('', 'Abholcode 4821')?.pickupCode).toBe('4821');
    expect(emailNoteOf('', 'Code de retrait : AB48')?.pickupCode).toBe('AB48');
    expect(emailNoteOf('', 'Return code: R12345')?.returnCode).toBe('R12345');
    const ordered = (text: string) => emailNoteOf('Order #EX-4821', text)?.returnDays;
    expect(ordered('You can return it within 30 days of delivery.')).toBe(30);
    expect(ordered('Vous avez 14 jours pour le retourner.')).toBe(14);
    expect(ordered('30 Tage Rückgaberecht')).toBe(30);
    expect(ordered('Retourneren kan binnen 30 dagen.')).toBe(30);
    expect(ordered('Hai 30 giorni per il reso.')).toBe(30);
  });

  it('makes no note of the days to return alone, nor of an order number alone', () => {
    expect(emailNoteOf('Your order is on its way', 'You can return it within 14 days of delivery.')).toBeNull();
    expect(emailNoteOf('Order #EX-4821', 'Thanks for shopping with us.')).toBeNull();
    expect(emailNoteOf('Order #EX-4821', 'You can return it within 14 days of delivery.')).toEqual({ items: [], order: 'EX-4821', returnDays: 14 });
    expect(emailNoteOf('', 'Return code: R12345\nYou can return it within 14 days of delivery.')).toEqual({ items: [], returnCode: 'R12345', returnDays: 14 });
    expect(storedEmailNote({ items: [], returnDays: 14 })).toBeNull();
    expect(storedEmailNote({ items: [], order: 'EX-4821', returnDays: 14 })).toEqual({ items: [], order: 'EX-4821', returnDays: 14 });
  });

  it('takes no promotion code, no word for a code, and nothing from a link', () => {
    expect(emailNoteOf('', 'Use code: SAVE20 for 20% off your next order')).toBeNull();
    expect(emailNoteOf('', 'Pickup code: see the app')).toBeNull();
    expect(emailNoteOf('', 'https://shop.example/track?return=1&days=30 days')).toBeNull();
    expect(emailNoteOf('', 'Delivery: 3-5 days')).toBeNull();
  });

  it('adds the order number only beside something else', () => {
    expect(emailNoteOf('Your order #EX-12345 has shipped', 'Track it on our site.')).toBeNull();
    expect(emailNoteOf('Your order #EX-12345 has shipped', '2 × Example tea mug')).toEqual({
      items: [{ name: 'Example tea mug', quantity: 2 }], order: 'EX-12345',
    });
  });

  it('never takes a name, an address, a phone number, a price, a link or a tracking number', () => {
    const note = emailNoteOf('', lines(
      'Jane Example', 'jane@example.com', 'Quantity: 1', '',
      'Example tea mug https://shop.example/p/1', 'Quantity: 1', '',
      '+44 20 7946 0000 Example mug', 'Quantity: 1', '',
      'Example mug 1Z999AA10123456784', 'Quantity: 1', '',
      'Example mug 12,99 €', 'Quantity: 1',
    ), ['1Z999AA10123456784']);
    expect(note).toBeNull();
  });

  it('reads no sentence for an item', () => {
    expect(emailNoteOf('', lines('Thanks for your order. We hope you like it.', 'Quantity: 1'))).toBeNull();
  });

  it('keeps at most eight items', () => {
    const many = Array.from({ length: 12 }, (_, at) => `${at + 1} × Example item number ${String.fromCharCode(65 + at)}`);
    expect(emailNoteOf('', lines(...many))?.items).toHaveLength(MOST_EMAIL_NOTE_ITEMS);
  });
});

describe('mergeEmailNotes', () => {
  it('adds a later email\'s new items and codes to the note, keeping what it had', () => {
    const merged = mergeEmailNotes(
      { items: [{ name: 'Example tea mug', quantity: 2 }], order: 'EX-1' },
      { items: [{ name: 'Example tea mug', quantity: 2 }, { name: 'Example socks', quantity: 1 }], pickupCode: '4821', order: 'EX-2' },
    );
    expect(merged).toEqual({
      items: [{ name: 'Example tea mug', quantity: 2 }, { name: 'Example socks', quantity: 1 }], order: 'EX-1', pickupCode: '4821',
    });
  });

  it('starts from the new note when there is none', () => {
    expect(mergeEmailNotes(null, { items: [], returnDays: 30 })).toEqual({ items: [], returnDays: 30 });
  });

  it('takes a later email\'s expected day over the earlier one, and keeps the earlier one when it gives none', () => {
    const earlier = { items: [{ name: 'Example tea mug', quantity: 2 }], expectedDay: '2026-12-20' };
    expect(mergeEmailNotes(earlier, { items: [], expectedDay: '2026-12-22' }).expectedDay).toBe('2026-12-22');
    expect(mergeEmailNotes(earlier, { items: [{ name: 'Example socks', quantity: 1 }] }).expectedDay).toBe('2026-12-20');
    expect(storedEmailNote({ items: [], expectedDay: '2026-12-20' })).toEqual({ items: [], expectedDay: '2026-12-20' });
    expect(storedEmailNote({ items: [], expectedDay: 'soon' })).toBeNull();
  });
});
