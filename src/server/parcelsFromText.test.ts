import { afterEach, describe, expect, it, vi } from 'vitest';
import type { NumberInText } from '../peek/lookup/reading';
import { addParcelsFromText, followedNumbers, parcelNumbersInText, trackingNumbersInText } from './parcelsFromText';
import * as metrics from './metrics';
import * as observability from './observability';
import { SupabaseError, SupabaseServiceClient } from './supabase';

// Every number here is made up, but UPS's published sample.
const UPS = '1Z999AA10123456784';
const read = (...args: Parameters<typeof trackingNumbersInText>) => trackingNumbersInText(...args)
  .map(({ normalized, match }) => `${normalized} ${match.carrier}`);

describe('the numbers a text names, by how far its sender is trusted', () => {
  it('reads an email for the numbers a carrier claims or a label names, never for one standing alone', () => {
    expect(read(`Shipped with UPS: ${UPS}`)).toEqual([`${UPS} ups`]);
    expect(read('Tracking number: 1234567899')).toEqual(['1234567899 unknown']);
    // A label that names the carrier names it, when the number fits it.
    expect(read('Your DPD parcel number: 01538729460317')).toEqual(['01538729460317 dpd-de']);
    expect(read('1234567899')).toEqual([]);
    // A labelled number no carrier's shape fits is not an email's to add.
    expect(read('Tracking ID: AB12CD34EF')).toEqual([]);
  });

  it('writes the expressions of the carrier names a text can name, not of all 18,000, when the first text comes', async () => {
    vi.resetModules();
    const fresh = await import('./parcelsFromText');
    let written = 0;
    const Native = RegExp;
    vi.stubGlobal('RegExp', new Proxy(Native, { construct: (target, args) => { written += 1; return Reflect.construct(target, args) as RegExp; } }));
    try {
      expect(fresh.trackingNumbersInText('Shipped by Mondial Relay\nTracking number: 12345678').map(({ match }) => match.carrier)).toEqual(['mondial-relay']);
    } finally {
      vi.unstubAllGlobals();
    }
    expect(written).toBeGreaterThan(0);
    expect(written).toBeLessThan(2_000);
  });

  it('reads no number from a help page\'s name after a tracking word in a link', () => {
    expect(read('Questions ?\nhttps://www.example-post.be/fr/faq/tracking-de-votre-recommande-0?utm_source=mail', ['bpost'])).toEqual([]);
    expect(read('Help: https://www.example.com/help/track-your-parcel-2')).toEqual([]);
    expect(read('https://www.example.com/fr/tracking-de-votre-colis-12?x=1', ['bpost'])).toEqual([]);
    // Its number can be part of the last word, or a year.
    expect(read('Learn more: https://www.example.com/gb/help/article/whats-package-tracking-help95?v=1')).toEqual([]);
    expect(read('https://www.example.com/help/tracking-help95')).toEqual([]);
    expect(read('https://www.example.com/blog/tracking-numbers-explained-2026')).toEqual([]);
    expect(read('https://www.example.com/help/tracking-guide-v2-page3')).toEqual([]);
    // A carrier's number in its own tracking link is still read.
    expect(read(`https://www.ups.com/track?tracknum=${UPS}`)).toEqual([`${UPS} ups`]);
    // So is a longer number no carrier claims, though a link writes it in small letters.
    expect(read('https://www.example.com/parcel-tracking-ab123456789012')).toHaveLength(1);
  });

  it('takes a labelled number as short as an order\'s from a shop\'s email only when it names a courier the number fits', () => {
    // Eight digits fit some couriers' shapes, and a shop's own shipment or order number.
    expect(read('Your pre-order has arrived and we have processed your order.\nShipment Number: 48291736')).toEqual([]);
    expect(read('Numéro d\'expédition : 48291736\nLivré en point relais Mondial Relay')).toEqual(['48291736 unknown']);
    expect(read('Shipment Number: 48291736\nhttps://www.mondialrelay.fr/suivi-de-colis/')).toEqual(['48291736 unknown']);
    // A courier's own email, or a text someone chose to send, needs no name.
    expect(read('Shipment Number: 48291736', ['mondial-relay'])).toEqual(['48291736 mondial-relay']);
    expect(read('Shipment Number: 48291736', [], 'sent')).toEqual(['48291736 unknown']);
    // A longer number is read as before.
    expect(read('Shipment Number: 4829173651')).toEqual(['4829173651 unknown']);
  });

  it('adds no order\'s number of a shop\'s email that a word for a shipment stands before too', () => {
    const ORDER = 'W4820175936';
    expect(read(`Notificación de envío ${ORDER}\n\nNúmero de pedido: ${ORDER}`)).toEqual([]);
    expect(read(`Votre envoi ${ORDER}\nCommande n° ${ORDER}`)).toEqual([]);
    expect(read(`Your shipment ${ORDER}\n\nOrder number\n${ORDER}`)).toEqual([]);
    // Without an order's label, or with another number after it, a shipment's word is enough.
    expect(read(`Notificación de envío ${ORDER}`)).toEqual([`${ORDER} unknown`]);
    expect(read(`Notificación de envío ${ORDER}\nNúmero de pedido: 60718293`)).toEqual([`${ORDER} unknown`]);
    // A tracking number's own label is believed, before or after the shipment's word.
    expect(read(`Your shipment ${ORDER}\nTracking number: ${ORDER}\nOrder number: ${ORDER}`)).toEqual([`${ORDER} unknown`]);
    expect(read(`Order number: ${ORDER}\nTracking number: ${ORDER}\nYour shipment ${ORDER}`)).toEqual([`${ORDER} unknown`]);
    expect(read(`Sendungsnummer: ${ORDER}\nBestellnummer: ${ORDER}`)).toEqual([`${ORDER} unknown`]);
    // The email's real tracking number is still read.
    expect(read(`Notificación de envío ${ORDER}\nNúmero de pedido: ${ORDER}\nNúmero de seguimiento: 4829173651`)).toEqual(['4829173651 unknown']);
    // A text someone chose to send is read as before.
    expect(read(`Your shipment ${ORDER}\nOrder number: ${ORDER}`, [], 'sent')).toEqual([`${ORDER} unknown`]);
  });

  it('names the carrier a seller\'s line names, among those a number\'s shape fits', () => {
    const notice = (carrier: string) => `Suivi colis\nTransporteur : ${carrier}\nNuméro de suivi : 48371926\nNom du client : Alex Example`;
    expect(read(notice('Mondial Relay - Point Relais'))).toEqual(['48371926 mondial-relay']);
    expect(read(notice('Express Mondial Relay - Point Relais'))).toEqual(['48371926 mondial-relay']);
    // A line that names two carriers says neither.
    expect(read(notice('Colissimo ou Mondial Relay'))).toEqual(['48371926 unknown']);
    expect(read('Carrier: **Mondial Relay**\nTracking number: 48371926')).toEqual(['48371926 mondial-relay']);
    // Eleven digits fit GLS's units in several countries, and other couriers.
    const parcel = (carrier: string) => `Transporteur : ${carrier}\nNuméro de suivi : 52817394603`;
    expect(read(parcel('GLS France'))).toEqual(['52817394603 gls-fr']);
    // A group's name standing for several units, a name the number's shape doesn't fit, and no carrier's name leave it unknown.
    for (const carrier of ['GLS', 'Chronopost', 'La Poste', 'Express 24h']) expect(read(parcel(carrier)), carrier).toEqual(['52817394603 unknown']);
    // A carrier's own email names its own; a number whose shape proves its carrier keeps it.
    expect(read(notice('Mondial Relay'), ['colisweb'])).toEqual(['48371926 colisweb']);
    expect(read(`Carrier: Mondial Relay\nTracking number: ${UPS}`)).toEqual([`${UPS} ups`]);
  });

  it('names the carrier a shop\'s sentence ships the parcel with, across a wrapped line', () => {
    const notice = (sentence: string) => `Bonne nouvelle, ton colis part aujourd’hui : il sera expédié\n${sentence} Merci !\nNuméro de suivi\n48371926`;
    expect(read(notice('par Mondial Relay.'))).toEqual(['48371926 mondial-relay']);
    expect(read('Your order will be shipped with Mondial Relay.\nTracking number: 48371926')).toEqual(['48371926 mondial-relay']);
    // Two carriers, or a name with no word for "by" before it, say nothing.
    for (const sentence of ['par Mondial Relay ou Colissimo.', 'en point relais Mondial Relay.']) {
      expect(read(notice(sentence)), sentence).toEqual(['48371926 unknown']);
    }
    // A carrier's own email keeps its own.
    expect(read(notice('par Mondial Relay.'), ['colisweb'])).toEqual(['48371926 colisweb']);
  });

  it('names the carrier a label for the delivery names, among those a number\'s shape fits', () => {
    // Twelve digits with FedEx's check digit, which other carriers' numbers can hold too.
    const number = '482917305160';
    const parcel = (...lines: string[]) => [...lines, `Tracking #: ${number}`].join('\n');
    expect(read(parcel(''))).toEqual([`${number} unknown`]);
    for (const line of ['Delivery by: FedEx', '> **Delivery by:** FedEx', '*Shipped with*: FedEx', 'Ship via: FedEx Ground', 'Versand mit: FedEx',
      'Livraison par : FedEx', 'Livraison par\u00a0: FedEx', 'Livraison par\u202f: FedEx', '- Consegna tramite: FedEx', 'Delivery company: FedEx', '• Courier service: FedEx']) {
      expect(read(parcel(line)), line).toEqual([`${number} fedex`]);
    }
    // Several carriers, a day, a return's label, a sentence about any delivery or a list under the label name none.
    for (const line of ['Delivery by: FedEx or UPS', 'We can send it to you.\nShip with: FedEx, DHL, UPS', 'Delivery by: Friday', 'Return shipping by: FedEx',
      'Free delivery by FedEx over 50', 'Versand mit:\nFedEx\nMondial Relay']) expect(read(parcel(line)), line).toEqual([`${number} unknown`]);
    // A carrier line or a sentence goes before such a label, whatever it holds.
    for (const line of ['Shipping by: Mondial Relay', 'Delivery by: Sat, 3 Jan', 'Sent by:\nExample']) {
      expect(read(parcel('Carrier: FedEx', line)), line).toEqual([`${number} fedex`]);
      expect(read(parcel(line, 'Your order was shipped with FedEx.')), line).toEqual([`${number} fedex`]);
    }
    // A group's name or a pair of carriers there leaves the number to neither.
    for (const line of ['Your order was shipped with DHL.', 'Carrier: Colissimo or UPS']) {
      expect(read(parcel(line, 'Ship with: FedEx')), line).toEqual([`${number} unknown`]);
    }
    // A number whose shape proves its carrier keeps it, and one no carrier is known to write so needs a carrier line.
    expect(read(`Delivery by: FedEx\nTracking #: ${UPS}`)).toEqual([`${UPS} ups`]);
    for (const line of ['Delivery by: Sat 3 Jan', 'Delivery service: Home Delivery', 'Delivery by: Veho']) {
      expect(read(`${line}\nTracking number: XQZ0483920175536`), line).toEqual([]);
      expect(read(`${line}\nTracking number: XQZ0483920175536`, [], 'sent'), line).toEqual(['XQZ0483920175536 unknown']);
    }
    expect(read('Carrier: Veho\nDelivery by: Sat, 3 Jan\nTracking number: XQZ0483920175536')).toEqual(['XQZ0483920175536 veho']);
  });

  it('reads a labelled number no carrier is known to write so as the one carrier\'s the text names or comes from', () => {
    // A sender's own barcode, which Veho's tracker takes: three letters and thirteen digits fit no carrier's shape.
    const number = 'XQZ0483920175536';
    const notice = (carrier: string, label = 'Tracking number:') => `Carrier: ${carrier}\n${label}\n${number}\nOrder #211870`;
    expect(read(notice('Veho'))).toEqual([`${number} veho`]);
    expect(read(`Your parcel was shipped with Veho.\nTracking number: ${number}`)).toEqual([`${number} veho`]);
    // A carrier's own email, in a format its shapes don't hold yet.
    expect(read('Votre colis est en route.\n# de suivi : ABCDE482917305164829', ['intelcom'])).toEqual(['ABCDE482917305164829 intelcom']);
    // No carrier, two of them, a group's name or a carrier's email that may be several units' says nothing.
    expect(read(`Tracking number: ${number}`)).toEqual([]);
    for (const carrier of ['Veho or UPS', 'GLS', 'Example Express']) expect(read(notice(carrier)), carrier).toEqual([]);
    expect(read(`Tracking number: ${number}`, ['dpd-de', 'dpd-fr'])).toEqual([]);
    // An order's, a customer's or a parcel locker's label, no label, or a code too short or with few digits.
    for (const label of ['Order number:', 'Customer number:', 'Pickup code:', '']) expect(read(notice('Veho', label)), label).toEqual([]);
    expect(read(`${notice('Veho')}\nOrder number: ${number}`)).toEqual([]);
    for (const code of ['XQZ048392', 'EXAMPLESHOP12345']) expect(read(notice('Veho').replace(number, code)), code).toEqual([]);
    // A number a carrier claims is read alone.
    expect(read(`${notice('Veho')}\n${UPS}`)).toEqual([`${UPS} ups`]);
    // A text someone chose to send gave it without a carrier.
    expect(read(notice('Veho'), [], 'sent')).toEqual([`${number} veho`]);
    expect(read(`Tracking number: ${number}`, [], 'sent')).toEqual([`${number} unknown`]);
  });

  it('reads a number right after a carrier\'s name in that carrier\'s shape, though an order\'s words open the line', () => {
    // Letters and digits in Speedaf's shape, which proves no carrier.
    const number = 'PK482917305164';
    for (const text of [
      `Track your order   View details on Speedaf ${number}   Total: 25.00`, `Speedaf Express: ${number}`, `Speedaf (${number})`,
      `Your parcel is with *Speedaf* ${number}.`, `Carrier\n\nSpeedaf\n${number}`,
    ]) expect(read(text), text).toEqual([`${number} speedaf`]);
    // A label's number the name stands before too is read once, under the name's carrier.
    expect(read(`Tracking number: ${number}\nSpeedaf ${number}`)).toEqual([`${number} speedaf`]);
    for (const text of [
      // No name right before the number, another carrier's name, and a group's.
      `Track your order ${number}`, `Speedaf order ${number}`, `Yodel ${number}`, `DHL ${number}`,
      // Digits alone, a shape that isn't the carrier's, a part of a longer code, and a link.
      'Speedaf 482917305164', 'Mondial Relay 48371926', 'Speedaf XY482917305164', `Speedaf ${number}-2`, `https://www.example.com/speedaf/${number}`,
    ]) expect(read(text), text).toEqual([]);
  });

  it('reads a label alone on its line above its number, as a shop\'s table prints one', () => {
    expect(read('Livraison\n\nExpress \n\nVotre numéro de colis\n\n1234567899 \n\nPaiement')).toEqual(['1234567899 unknown']);
    expect(read('Tracking number\n1234567899')).toEqual(['1234567899 unknown']);
    expect(read('Sendungsnummer\n\n1234 5678 99')).toEqual(['1234567899 unknown']);
    // GLS Germany prints its parcel number, an empty "( )" of a copy button, then its TrackID in brackets.
    expect(read('Sendungsnummer\n52817394603 ( ) (Z7KQRT48)\nVersender', ['gls-de'])).toEqual(['52817394603 gls-de']);
    expect(read('Sendungsnummer\n52817394603 (Z7KQRT48)')).toEqual(['52817394603 unknown']);
    // A plain-text part that quotes its lines, a blank quoted line between the label and its number.
    expect(read('> Order ID\n>\n> #482917\n> > > >\n> Tracking Number\n>\n> 52817394603\n> > > >\n> Help')).toEqual(['52817394603 unknown']);
    expect(read('>> Tracking number\n>> 1234567899')).toEqual(['1234567899 unknown']);
    for (const text of [
      // Words that label no tracking number, a sentence, and a number that shares its line with words stay unread.
      'Numéro de commande\n\n1234567899', 'Service client\n\n0800 123 456', 'Merci pour votre commande !\n\n1234567899',
      'Tracking number\n\nPlease allow a day for 1234567899', 'Livraison\n\nExpress', '> Numéro de commande\n>\n> 1234567899',
    ]) expect(read(text), text).toEqual([]);
  });

  it('reads the last column of a table whose other column is the order\'s number, not both numbers as one', () => {
    for (const text of ['Order number Tracking number\n1001234567 52817394603', 'Order number   Tracking number\n\n1001234567   52817394603\n',
      'Order number Carrier Tracking number\n1001234567 GLS 52817394603', 'Bestellnummer Sendungsnummer\n1001234567 52817394603']) {
      expect(read(text), text).toEqual(['52817394603 unknown']);
    }
    // A label alone still takes the whole line: a number written in groups is one number.
    expect(read('Tracking number\n5281 7394 603')).toEqual(['52817394603 unknown']);
  });

  it('reads a number printed in two halves whole where a carrier claims it so or its check digit holds, as the website does', () => {
    for (const text of ['Tracking number: H100384756 1029384700', 'Tracking number:\nH100384756 1029384700\nThank you']) {
      expect(read(text), text).toEqual(['H1003847561029384700 hermes-de']);
      expect(read(text, ['hermes-de']), text).toEqual(['H1003847561029384700 hermes-de']);
      expect(read(text, [], 'sent'), text).toEqual(['H1003847561029384700 hermes-de']);
    }
    expect(read('Tracking number: 0038475610 0938475611')).toEqual(['00384756100938475611 unknown']);
    // Two numbers whose own check digits hold stay two, and nobody is there to choose where nothing tells.
    expect(read('Tracking number: 3847561023 2938475610')).toEqual(['3847561023 unknown']);
    expect(read('Tracking number: 384756102938 384756102949')).toEqual(['384756102938 unknown']);
    // An email's two groups that no label stands before name no parcel.
    expect(read('H100384756 1029384700')).toEqual([]);
  });

  it('reads a pasted table\'s number glued to the next cell\'s words, under the carrier\'s name', () => {
    const row = (number: string, glue: string) => `1234567\nIN12345678 / LE12345678\nDPD\n${number}${glue}Example Shop BV\nAlex Example\n6.90\n`;
    const numbers = ['01234567890128', '01234567890135'];
    const table = (glue: string) => `Referentie\nVolgnummer\nPakketdienst\n${numbers.map((number) => row(number, glue)).join('')}`;
    // The carrier's name above each number names it: numbers with a German depot are DPD Germany's.
    expect(read(table(''))).toEqual(numbers.map((number) => `${number} dpd-de`));
    expect(read(table('\n'))).toEqual(numbers.map((number) => `${number} dpd-de`));
    // A number in capitals and digits, as UPS's, is one too.
    expect(read(`1234567\nUPS\n${UPS}Example Shop BV\nAlex Example\n`)).toEqual([`${UPS} ups`]);
    // Digits glued to capitals, a short run, and a run inside a line or a link stay as they are.
    for (const text of ['DPD\n01234567890128GB', 'DPD\n123456Example Shop', 'DPD\nRef 01234567890128Example Shop',
      'https://example.com/x/01234567890128Example', `UPS\nRef ${UPS}Example Shop`, 'DPD\nABCDEFGH12Example Shop'])
      expect(read(text), text).toEqual([]);
  });

  it('reads every row of a business\'s pasted status table, a dozen parcels', () => {
    const numbers = ['508217394619', '508263917428', '508291746359', '508235061975', '508274190834', '508219683049',
      '508248372914', '508230594782', '508261847208', '508287320655', '508252016491', '508296475308'];
    const row = (number: string) => `1234567\nIN12345678 / LE12345678\nGLS\n${number}\nExample Shop BV\nAlex Example\n*\n1000 Sampletown\n10.49\n`;
    expect(read(`Referentie\nVolgnummer\nPakketdienst\n${numbers.map(row).join('')}`).map((line) => line.split(' ')[0])).toEqual(numbers);
  });

  it('reads a label and its number set in bold or italics, as a forwarded email\'s plain text marks them', () => {
    for (const text of ['*Sendungsnummer*: 1234567899', '*Sendungsnummer:* 1234567899', '**Tracking number:** 1234567899',
      '_Numéro de suivi_ : 1234567899', 'Sendungsnummer: *1234567899*', '*Sendungsnummer*\n\n1234567899', '*Sendungsnummer:*\n*1234567899*']) {
      expect(read(text), text).toEqual(['1234567899 unknown']);
    }
    // Bold words that label no tracking number stay unread, and a mark inside a word is no mark.
    for (const text of ['*Bestellnummer*: 1234567899', '*Kundennummer:* *1234567899*', 'Code *WINTER2026*', 'Ref_1234567899_x'])
      expect(read(text), text).toEqual([]);
  });

  it('takes from a text an assistant sends a number alone or labelled, though no carrier\'s shape fits it', () => {
    expect(read('1234567899', [], 'sent')).toEqual(['1234567899 unknown']);
    expect(read(' 1234 5678 9012 ', [], 'sent')).toEqual(['123456789012 unknown']);
    expect(read('AB12CD34EF', [], 'sent')).toEqual(['AB12CD34EF unknown']);
    expect(read('Tracking ID: AB12CD34EF', [], 'sent')).toEqual(['AB12CD34EF unknown']);
    expect(read('Delivery By VIR_TR\nTracking ID: AB12CD34EF', [], 'sent')).toEqual(['AB12CD34EF unknown']);
    for (const text of [
      // A sentence, a word, a date, a link, an Amazon order number and a label with no number after it are no number.
      'your order 12345678 shipped', 'additional', '2026-11-21', '21.11.2026', 'https://example.test/track/1234567899', '123-1234567-1234567',
      'Tracking number: pending', 'Tracking number: N/A', 'Tracking number: 2 of 3',
      // One too short for a tracking number needs its carrier named.
      '123456', 'Tracking number: TR4X9',
    ]) expect(read(text, [], 'sent'), text).toEqual([]);
  });

  it('reads once a parcel a link names by part of the number its text prints, or by a value that holds it', () => {
    // Planzer's emails print `reference.shipment` and link their tracking page with the shipment alone.
    const page = (number: string) => `https://tracking.app.planzer.ch/delivery/info?deliveryNumber=${number}`;
    expect(read(`Sendungsnummer: 52817.0049361725\n${page('49361725')}`, ['planzer'])).toEqual(['528170049361725 planzer']);
    expect(read(`Sendungsnummer: 52817.0049361725\n${page('0049361725')}`, ['planzer'])).toEqual(['528170049361725 planzer']);
    // A link's value that holds the number the text prints is that parcel too, and names its carrier when the text doesn't.
    expect(read('Paketnummer: 01538729460317\nhttps://tracking.dpd.de/status/de_DE/parcel/015387294603171'))
      .toEqual(['01538729460317 dpd-de']);
    // A link's number that shares no run with the text's is another parcel.
    expect(read(`Sendungsnummer: 52817.0049361725\n${page('47182935')}`, ['planzer'])).toHaveLength(2);
  });

  it('takes a number however short when the assistant names its carrier', () => {
    expect(read('AB12CD34EF', ['jp-home'], 'named')).toEqual(['AB12CD34EF jp-home']);
    expect(read('Tracking ID: AB12CD34EF', ['jp-home'], 'named')).toEqual(['AB12CD34EF jp-home']);
    expect(read('123456', ['jp-home'], 'named')).toEqual(['123456 jp-home']);
    expect(read('1234567899', ['jp-home'], 'named')).toEqual(['1234567899 jp-home']);
    // A number another carrier claims stays that carrier's.
    expect(read(UPS, ['jp-home'], 'named')).toEqual([`${UPS} ups`]);
    // Still no order number, no sentence and no link.
    for (const text of ['123-1234567-1234567', 'Order 123-1234567-1234567', 'your order 12345678 shipped', 'https://example.test/track/AB12CD34EF']) {
      expect(read(text, ['jp-home'], 'named'), text).toEqual([]);
    }
  });
});

// The Gmail filter's word for "order" forwards order confirmations and offers too: made-up ones, as shops write them.
const ORDER_EMAILS = {
  confirmation: `Thank you for shopping with us!
Order number: 60123456789
Order date: 21 Nov 2026
Customer number: 4012345678
Art. no. 1234567001 Wool-blend jumper, size M, 1 × 39.99 EUR
Delivery: Standard, 3-5 working days
We'll let you know when your order is on its way.`,
  commande: `Confirmation de commande
Bonjour, merci pour votre commande !
Numéro de commande : 1234567890
Commande n° 405123456789 du 21/11/2026
Référence client : 98765432
Total TTC : 59,90 €
Vous recevrez un e-mail avec le numéro de suivi dès l'expédition.`,
  offer: `Order now: 20% off everything until Sunday!
Use code WINTER2026 at checkout. Orders over 50 € ship free.
Call us on +44 20 7946 0123. Offer ref 202611210001.
Unsubscribe: https://example.test/u/1234567899123456`,
};

describe('an order confirmation or an offer', () => {
  it('adds no number: an order number, a customer number, a code or a phone number is no tracking number', () => {
    for (const [name, text] of Object.entries(ORDER_EMAILS)) expect(read(text), name).toEqual([]);
  });

  it('reads no part of an order number as a parcel\'s, in words or in a link, though a carrier\'s shape claims it', () => {
    // La Poste's shape claims 870 and eleven digits for certain; Amazon's digital orders start D01-, its others with three digits.
    for (const order of ['D01-8701234-1234567', '402-8701234-1234567']) for (const text of [
      `Commande n° ${order}`, `Votre commande ${order} est prête`, order, `Numéro de suivi : ${order}`,
      `https://www.amazon.fr/gp/css/order?orderID=${order}`,
      `https://www.amazon.fr/gp/r.html?U=https%3A%2F%2Fwww.amazon.fr%2Forder%3ForderID%3D${order}&H=A`,
      `https://www.amazon.fr/gp/r.html?U=https%253A%252F%252Fwww.amazon.fr%252Forder%253ForderID%253D${order}&H=A`,
    ]) {
      expect(read(text), text).toEqual([]);
      expect(read(`${text}\nColis ${UPS}`), text).toEqual([`${UPS} ups`]);
    }
    expect(read('Votre colis 8701234-1234567 est en route')).toEqual(['87012341234567 la-poste']);
  });

  it('still adds the tracking number an order email names', () => {
    expect(read(`${ORDER_EMAILS.commande}\nNuméro de suivi : ${UPS}`)).toEqual([`${UPS} ups`]);
  });
});

describe('a carrier\'s barcode inside a shop\'s link', () => {
  // A public number from the scraper's corpus (carriers/evri-uk/numbers.json).
  const EVRI = 'H00RVA0538924343';
  const page = (code: string) => `https://www.shop.example/secure/account/summary/track/${code}`;
  const mailing = (address: string) => `https://mail.shop.example/ctt?m=1&r=ABCDEFGH&b=0&kd=${address}&kt=12`;
  const email = (link: string) => `Your parcel is on its way\nTrack your parcel\n${link}`;

  it('is the parcel\'s number when the text prints none, behind a mailing tool\'s link too', () => {
    const encoded = encodeURIComponent(page(EVRI));
    for (const link of [page(EVRI), `${page('parcel')}?code=${EVRI}&lang=en`, mailing(page(EVRI)), mailing(encoded), mailing(encodeURIComponent(encoded))]) {
      const numbers = trackingNumbersInText(email(link));
      expect(numbers.map(({ normalized, match }) => [normalized, match.preferred]), link).toEqual([[EVRI, ['evri-uk']]]);
    }
  });

  it('is none with a wrong check digit, in small letters, or as a part of a longer code', () => {
    for (const code of [`${EVRI.slice(0, -1)}4`, EVRI.toLowerCase(), `${EVRI}x7Yb`, `aB${EVRI}`, `${EVRI}-7`]) {
      expect(read(email(page(code))), code).toEqual([]);
    }
  });

  it('leaves a shop\'s own ids alone: digits only, and letters no carrier\'s check digit backs', () => {
    for (const id of ['10000000000017', 'AB1234567890123', 'C00HHA0123456785']) expect(read(email(page(id))), id).toEqual([]);
  });

  it('adds nothing to a number the text prints', () => {
    expect(read(`${email(page(EVRI))}\nUPS tracking number: ${UPS}`)).toEqual([`${UPS} ups`]);
  });

  it('leaves a carrier\'s own email the number it prints without a label', () => {
    const numbers = trackingNumbersInText(`Bonjour Kim,\nnous livrons demain :\n01234567890123\nhttps://click.carrier.example/c?cid=${EVRI}`, ['dpd-fr']);
    expect(numbers.map(({ normalized }) => normalized)).toEqual(['01234567890123']);
  });

  it('leaves an email the sender\'s own barcode it prints for the carrier it names', () => {
    expect(read(`Carrier: Veho\nTracking number: XQZ0483920175536\nhttps://click.shop.example/c?cid=${EVRI}`)).toEqual(['XQZ0483920175536 veho']);
  });
});

describe('an email\'s mailing-tool redirects', () => {
  const redirect = (p: string) => ({ platform: 'redirect' as const, url: `https://link.shop.example/u/nrd.php?p=${p}` });
  const user = '5b000000-0000-4000-a000-000000000001';

  it('follows an order confirmation\'s too, and says how many', async () => {
    const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 404 }));
    const reading = await parcelNumbersInText(user, 'Order #1001 confirmed', [], { redirectLinks: [redirect('a'), redirect('b')], orderConfirmation: true });
    expect(reading.numbers).toEqual([]);
    expect(reading.redirects).toEqual({ outcome: 'followed_order_confirmation', links: 2 });
    // A text that names a parcel with a sure carrier follows none.
    const named = await parcelNumbersInText(user, `Shipped with UPS: ${UPS}`, [], { redirectLinks: [redirect('a')], orderConfirmation: true });
    expect(named.redirects).toBeUndefined();
    fetcher.mockRestore();
  });
});

describe('a postcode that comes with a text', () => {
  afterEach(() => { vi.restoreAllMocks(); });

  /** A database that adds each number as a new parcel, without asking anyone. */
  function database() {
    const service = new SupabaseServiceClient('https://database.example', 'service-key');
    vi.spyOn(service, 'latestLookupCountry').mockResolvedValue(null);
    vi.spyOn(service, 'accountTrackingNumbers').mockResolvedValue(new Map());
    vi.spyOn(service, 'accountParcelNumbers').mockResolvedValue([]);
    vi.spyOn(service, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 } as never);
    const create = vi.spyOn(service, 'createAccountPackage').mockImplementation(async (_, number) => `new-${number}`);
    vi.spyOn(service, 'getPackage').mockImplementation(async (id) => ({ id, carrier_data: {}, dpd_postcode: null }));
    const update = vi.spyOn(service, 'updatePackage').mockResolvedValue(undefined as never);
    vi.spyOn(service, 'ignoreTypedTrackingSupportCases').mockResolvedValue(0);
    vi.spyOn(service, 'enqueueSyncJob').mockImplementation(async ({ packageId }) => ({ row: { id: `job-${packageId}` }, queued: true }) as never);
    const marked = vi.spyOn(service, 'markAddedBy').mockResolvedValue(undefined);
    return { service, create, update, marked };
  }
  // A synthetic DPD Germany number, whose carrier takes a postcode, and UPS's published sample, whose carrier takes none.
  const DPD = '09981234567452';
  const text = `DPD tracking number: ${DPD}\nUPS tracking number: ${UPS}`;

  it('goes to each parcel whose carrier takes one, as the Add sheet sends it, and to no other', async () => {
    const { service, create } = database();
    const added = await addParcelsFromText(service, 'user', text, 'Example Shop', ['dpd-de'], {
      trust: 'named', postcode: { postcode: ' 10115 ', country: '' },
    });
    expect(added.map(({ trackingNumber, carrier, outcome, ...rest }) => [trackingNumber, carrier, outcome, 'postcode' in rest]))
      .toEqual([[UPS, 'ups', 'added', false], [DPD, 'dpd-de', 'added', true]]);
    expect(create).toHaveBeenCalledWith('user', DPD, 'Example Shop', 'dpd-de', null, '10115');
    expect(create).toHaveBeenCalledWith('user', UPS, 'Example Shop', 'ups', null, null);
  });

  it('says how each parcel it adds came in when the caller says, and nothing when it doesn\'t', async () => {
    const { service, marked } = database();
    await addParcelsFromText(service, 'user', text, 'Example Shop', ['dpd-de'], {
      trust: 'named', postcode: { postcode: '10115', country: '' }, addedBy: { by: 'assistant', assistant: 'chatgpt' },
    });
    expect(marked.mock.calls).toEqual([
      ['user', `new-${UPS}`, { added_by: 'assistant', added_by_assistant: 'chatgpt' }],
      ['user', `new-${DPD}`, { added_by: 'assistant', added_by_assistant: 'chatgpt' }],
    ]);
    marked.mockClear();
    await addParcelsFromText(service, 'user', text, 'Example Shop', ['dpd-de'], { trust: 'named', postcode: { postcode: '10115', country: '' } });
    expect(marked).not.toHaveBeenCalled();
  });

  it('refuses a parcel whose carrier takes no postcode from its country, as the Add sheet does', async () => {
    const { service, create } = database();
    const [ups, dpd] = await addParcelsFromText(service, 'user', text, 'Example Shop', ['dpd-de'], {
      trust: 'named', postcode: { postcode: '75011', country: 'FR' },
    });
    expect(dpd).toMatchObject({ carrier: 'dpd-de', outcome: 'refused', reason: expect.stringContaining('takes no delivery postcode from that country') });
    expect(ups).toMatchObject({ carrier: 'ups', outcome: 'added' });
    expect(create).toHaveBeenCalledOnce();
  });

  describe('an email\'s delivery postcode, for a carrier that finds a parcel only with it', () => {
    // A synthetic number in GLS's link, which GLS Germany tracks, as it does Belgium's GLS parcels.
    const GLS = '403517390125';
    const email = `Your parcel: https://gls-group.eu/BE/nl/pakket-volgen?match=${GLS}\nUPS tracking number: ${UPS}`;
    const created = (create: ReturnType<typeof database>['create']) => create.mock.calls.map(([, number, , carrier, , postcode]) => [number, carrier, postcode]);
    const asked = (update: ReturnType<typeof database>['update']) => update.mock.calls
      .flatMap(([id, patch]) => {
        const routing = (patch as { carrier_data?: { routing?: { input_needed?: unknown } } }).carrier_data?.routing;
        return routing ? [[id, routing.input_needed]] : [];
      });

    it('goes to that parcel alone, and its owner is asked nothing', async () => {
      const { service, create, update } = database();
      const [gls, ups] = await addParcelsFromText(service, 'user', email, 'Example Shop', [], {
        emailPostcode: { postcode: '8500', country: 'BE' },
      });
      expect(created(create)).toEqual([[GLS, 'gls-de', '8500'], [UPS, 'ups', null]]);
      expect(gls).toMatchObject({ carrier: 'gls-de', outcome: 'added', postcode: true });
      expect(gls).not.toHaveProperty('asks');
      expect(ups).not.toHaveProperty('postcode');
      expect(asked(update)).toEqual([]);
    });

    // Synthetic, as the carrier's own message links its parcel (shared/parse-inputs.json).
    const SPAIN = '61771001712345';
    const link = `https://mygls.gls-spain.es/e/${SPAIN}/00000/es`;

    it('is the one its carrier\'s link holds, whatever else the email or the reader gives, and the owner is asked nothing', async () => {
      for (const options of [{ emailPostcode: null }, { emailPostcode: { postcode: '8500', country: 'BE' } }, { trust: 'named' as const },
        { trust: 'named' as const, postcode: { postcode: '10115', country: 'DE' } }]) {
        for (const mail of [`Tu pedido: ${link}`, `GLS ${SPAIN}\nTu pedido: ${link}`]) {
          const { service, create, update } = database();
          const [gls] = await addParcelsFromText(service, 'user', mail, 'Example Shop', [], options);
          expect(created(create), `${mail} ${JSON.stringify(options)}`).toEqual([[SPAIN, 'gls-es', '00000']]);
          expect(gls).toMatchObject({ carrier: 'gls-es', outcome: 'added', postcode: true });
          expect(asked(update)).toEqual([]);
        }
      }
    });

    it('files the number under no carrier yet and asks its owner, when the email gives none', async () => {
      const { service, create, update } = database();
      const [gls] = await addParcelsFromText(service, 'user', email, 'Example Shop', [], { emailPostcode: null });
      expect(created(create)).toEqual([[GLS, 'unknown', null], [UPS, 'ups', null]]);
      expect(gls).toMatchObject({ carrier: 'unknown', outcome: 'added', asks: 'gls-de' });
      expect(asked(update)).toEqual([[`new-${GLS}`, { carrier: 'gls-de', field: 'dpdPostcode' }]]);
    });

    it('asks too when the carrier refuses the email\'s postcode', async () => {
      const { service, create, update } = database();
      const [gls] = await addParcelsFromText(service, 'user', email, 'Example Shop', [], {
        emailPostcode: { postcode: '8500', country: 'XX' },
      });
      expect(created(create)).toEqual([[GLS, 'unknown', null], [UPS, 'ups', null]]);
      expect(gls).toMatchObject({ outcome: 'added', asks: 'gls-de' });
      expect(asked(update)).toHaveLength(1);
    });

    it('is no reason to add such a number from a text that is no email', async () => {
      const { service, create, update } = database();
      const [gls] = await addParcelsFromText(service, 'user', email, 'Example Shop');
      expect(gls).toMatchObject({ carrier: 'gls-de', outcome: 'refused', reason: expect.stringContaining('requires the delivery postcode') });
      expect(created(create)).toEqual([[UPS, 'ups', null]]);
      expect(asked(update)).toEqual([]);
    });
  });
});

describe('a value that holds the number of a parcel the account follows', () => {
  afterEach(() => { vi.restoreAllMocks(); });

  // A synthetic DPD Germany number, and the my.dpd.de link a DPD email gives for it: letters, the number, then a date.
  const DPD = '09981234567452';
  const MY_DPD = `https://my.dpd.de/redirect.aspx?action=1&parcelno=ABC${DPD}20261130&locale=de_DE`;

  function database(parcels: { id: string; carrier: string; trackingNumber: string }[], known = new Map<string, string>()) {
    const service = new SupabaseServiceClient('https://database.example', 'service-key');
    vi.spyOn(service, 'latestLookupCountry').mockResolvedValue(null);
    vi.spyOn(service, 'accountTrackingNumbers').mockImplementation(async (_, numbers) =>
      new Map([...known].filter(([number]) => numbers.includes(number))));
    const listed = vi.spyOn(service, 'accountParcelNumbers').mockResolvedValue(parcels);
    vi.spyOn(service, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 } as never);
    const create = vi.spyOn(service, 'createAccountPackage').mockImplementation(async (_, number) => `new-${number}`);
    vi.spyOn(service, 'getPackage').mockImplementation(async (id) => ({ id, carrier_data: {}, dpd_postcode: null }));
    vi.spyOn(service, 'updatePackage').mockResolvedValue(undefined as never);
    vi.spyOn(service, 'ignoreTypedTrackingSupportCases').mockResolvedValue(0);
    vi.spyOn(service, 'enqueueSyncJob').mockImplementation(async ({ packageId }) => ({ row: { id: `job-${packageId}` }, queued: true }) as never);
    return { service, create, listed };
  }
  const outcomes = (added: Awaited<ReturnType<typeof addParcelsFromText>>) =>
    added.map((addition) => [addition.carrier, addition.outcome, 'packageId' in addition ? addition.packageId : null]);

  // The database finds a parcel under the number asked (accountTrackingNumbers), whichever way the link is read.
  const followedAs = (number: string) => new Map([[number, 'kept']]);

  it('is that parcel, and adds none, for a my.dpd.de link', async () => {
    const { service, create } = database([{ id: 'other', carrier: 'ups', trackingNumber: UPS }, { id: 'kept', carrier: 'dpd-de', trackingNumber: DPD }],
      followedAs(DPD));
    const added = await addParcelsFromText(service, 'user', `Track your parcel: ${MY_DPD}`, 'Example Shop', [], { twins: true });
    expect(outcomes(added)).toEqual([['dpd-de', 'known', 'kept']]);
    expect(create).not.toHaveBeenCalled();
  });

  it('is that parcel when the email says it was delivered, and adds nothing', async () => {
    const { service, create } = database([{ id: 'kept', carrier: 'dpd-de', trackingNumber: DPD }], followedAs(DPD));
    const added = await addParcelsFromText(service, 'user', `Delivered: ${MY_DPD}`, 'Example Shop', [], { addNew: false });
    expect(outcomes(added)).toEqual([['dpd-de', 'known', 'kept']]);
    expect(create).not.toHaveBeenCalled();
  });

  it('is the parcel the account added under the link\'s whole value, and adds none, delivered or not', async () => {
    const whole = `ABC${DPD}20261130`;
    for (const [text, options] of [[`Track your parcel: ${MY_DPD}`, { twins: true }], [`Delivered: ${MY_DPD}`, { addNew: false }]] as const) {
      const { service, create } = database([{ id: 'kept', carrier: 'dpd-de', trackingNumber: whole }], followedAs(whole));
      const added = await addParcelsFromText(service, 'user', text, 'Example Shop', [], options);
      expect(outcomes(added)).toEqual([['dpd-de', 'known', 'kept']]);
      expect(create).not.toHaveBeenCalled();
      vi.restoreAllMocks();
    }
  });

  const read = (normalized: string, carrier = 'dpd-de') => ({ normalized, match: { carrier, confidence: 'high' } }) as NumberInText;

  it('takes a value for the parcel whose number it holds, or whose longer value holds it, with the same carrier', async () => {
    const whole = `ABC${DPD}20261130`;
    for (const [number, stored] of [[whole, DPD], [DPD, whole]]) {
      const { service } = database([{ id: 'other', carrier: 'ups', trackingNumber: UPS }, { id: 'kept', carrier: 'dpd-de', trackingNumber: stored }]);
      expect(await followedNumbers(service, 'user', [read(number)])).toEqual(new Map([[number, 'kept']]));
      vi.restoreAllMocks();
    }
  });

  it('takes no value for a parcel of another carrier, or whose number is too short to be one', async () => {
    const whole = `ABC${DPD}20261130`;
    for (const [number, parcel] of [
      [whole, { id: 'dpd', carrier: 'dpd', trackingNumber: DPD }],
      [DPD, { id: 'dpd', carrier: 'dpd', trackingNumber: whole }],
      [whole, { id: 'short', carrier: 'dpd-de', trackingNumber: DPD.slice(5) }],
      [DPD.slice(5), { id: 'short', carrier: 'dpd-de', trackingNumber: whole }],
    ] as const) {
      const { service } = database([parcel]);
      expect(await followedNumbers(service, 'user', [read(number)])).toEqual(new Map());
      vi.restoreAllMocks();
    }
  });

  it('is found by its own number in a plain link, without reading the account\'s parcels', async () => {
    const { service, create, listed } = database([{ id: 'kept', carrier: 'dpd-de', trackingNumber: DPD }], new Map([[DPD, 'kept']]));
    const added = await addParcelsFromText(service, 'user', `Track your parcel: https://tracking.dpd.de/status/de_DE/parcel/${DPD}`,
      'Example Shop', [], { twins: true });
    expect(outcomes(added)).toEqual([['dpd-de', 'known', 'kept']]);
    expect(create).not.toHaveBeenCalled();
    expect(listed).not.toHaveBeenCalled();
  });

  it('is a new parcel when the account follows that number with another carrier, or a shorter number', async () => {
    for (const parcel of [{ id: 'dpd', carrier: 'dpd', trackingNumber: DPD }, { id: 'short', carrier: 'dpd-de', trackingNumber: DPD.slice(5) }]) {
      const { service, create } = database([parcel]);
      const added = await addParcelsFromText(service, 'user', `Track your parcel: ${MY_DPD}`, 'Example Shop', [], { twins: true });
      expect(added).toMatchObject([{ carrier: 'dpd-de', outcome: 'added' }]);
      expect(create).toHaveBeenCalledOnce();
      vi.restoreAllMocks();
    }
  });

  // A carrier's own email naming one parcel by two values on a line: its own number, then DPD's with a check letter.
  const CHRONOPOST = 'XW729461833JF';
  const chronopostEmail = (other: string, joiner = ' / ') => `Dear customer,\nYour parcel ${CHRONOPOST}${joiner}${other} is being handled in our network.`;

  it('is the parcel the account follows under the other value of a carrier\'s " / " pair, under any carrier, and keeps the pair', async () => {
    for (const [other, known] of [[`${DPD}Q`, new Map<string, string>()], [DPD, new Map([[DPD, 'kept']])]] as const) {
      const { service, create } = database([{ id: 'kept', carrier: 'dpd-de', trackingNumber: DPD }], known);
      const twin = vi.spyOn(service, 'recordTwinNumbers').mockResolvedValue(true);
      const added = await addParcelsFromText(service, 'user', chronopostEmail(other), '', ['chronopost'], { twins: true });
      expect(outcomes(added)).toEqual([['chronopost', 'known', 'kept']]);
      expect(create).not.toHaveBeenCalled();
      expect(twin).toHaveBeenCalledWith('user', 'kept', DPD, CHRONOPOST);
      vi.restoreAllMocks();
    }
  });

  it('is the parcel the account follows under a " / " pair whose second value comes with its label', async () => {
    // DHL eCommerce names a shipment the account follows, then its last-mile carrier's number: "<id> / Tracking ID <number>".
    const SHIPMENT = 'QZXWV31415926535897932384626433';
    for (const joiner of [' / Tracking ID ', ' / tracking number: ', ' / Shipment No. ']) {
      const text = `We are pleased to advise that your Shipment Id\n${SHIPMENT}${joiner}${CHRONOPOST} (placed on 09/12/2027) is submitted.`;
      const { service, create } = database([{ id: 'kept', carrier: 'dhl-ecommerce', trackingNumber: SHIPMENT }], new Map([[SHIPMENT, 'kept']]));
      const twin = vi.spyOn(service, 'recordTwinNumbers').mockResolvedValue(true);
      const added = await addParcelsFromText(service, 'user', text, '', ['chronopost'], { twins: true });
      expect(outcomes(added)).toEqual([['chronopost', 'known', 'kept']]);
      expect(create).not.toHaveBeenCalled();
      expect(twin).toHaveBeenCalledWith('user', 'kept', SHIPMENT, CHRONOPOST);
      vi.restoreAllMocks();
    }
  });

  it('adds the carrier\'s number when the account follows neither value, or the values are no " / " pair', async () => {
    for (const [text, parcels] of [
      [chronopostEmail(`${DPD}Q`), [{ id: 'other', carrier: 'ups', trackingNumber: UPS }]],
      [chronopostEmail(`${DPD}Q`, '/'), [{ id: 'kept', carrier: 'dpd-de', trackingNumber: DPD }]],
      [chronopostEmail(`${DPD}Q`, ' and '), [{ id: 'kept', carrier: 'dpd-de', trackingNumber: DPD }]],
      [chronopostEmail(`${DPD}Q`, ' / Order number '), [{ id: 'kept', carrier: 'dpd-de', trackingNumber: DPD }]],
    ] as const) {
      const { service, create } = database([...parcels]);
      const twin = vi.spyOn(service, 'recordTwinNumbers').mockResolvedValue(true);
      const added = await addParcelsFromText(service, 'user', text, '', ['chronopost'], { twins: true });
      expect(added).toMatchObject([{ carrier: 'chronopost', outcome: 'added' }]);
      expect(create).toHaveBeenCalledOnce();
      expect(twin).not.toHaveBeenCalled();
      vi.restoreAllMocks();
    }
  });

  it('is the parcel the account follows under the value a carrier\'s email gives in brackets after the number it reads', async () => {
    // GLS Germany's notice: the parcel number under its label, then the TrackID the account follows the parcel by.
    const gls = 'Dein GLS Paket wurde an eine GLS Paketstation geliefert.\nSendungsnummer\n52817394603 ( ) (Z7KQRT48)\nVersender\nExample Shop';
    const { service, create } = database([{ id: 'kept', carrier: 'gls-de', trackingNumber: 'Z7KQRT48' }], new Map([['Z7KQRT48', 'kept']]));
    const twin = vi.spyOn(service, 'recordTwinNumbers').mockResolvedValue(true);
    const added = await addParcelsFromText(service, 'user', gls, 'Example Shop', ['gls-de'], { twins: true });
    expect(outcomes(added)).toEqual([['gls-de', 'known', 'kept']]);
    expect(create).not.toHaveBeenCalled();
    expect(twin).toHaveBeenCalledWith('user', 'kept', 'Z7KQRT48', '52817394603');
  });

  it('pairs no values in a shop\'s email, or in a text that is no email', async () => {
    for (const [carriers, options] of [[[], { twins: true }], [['chronopost'], {}]] as const) {
      const { service, create } = database([{ id: 'kept', carrier: 'dpd-de', trackingNumber: DPD }]);
      const added = await addParcelsFromText(service, 'user', chronopostEmail(`${DPD}Q`), '', [...carriers], options);
      expect(added).toMatchObject([{ outcome: 'added' }]);
      expect(create).toHaveBeenCalledOnce();
      vi.restoreAllMocks();
    }
  });
});

describe('an order without a number that a text\'s number fills', () => {
  afterEach(() => { vi.restoreAllMocks(); });

  const ORDER = '7e000000-0000-4000-a000-000000000001';
  // A synthetic DPD Germany number beside UPS's published sample.
  const DPD = '09981234567452';

  function database() {
    const service = new SupabaseServiceClient('https://database.example', 'service-key');
    vi.spyOn(service, 'latestLookupCountry').mockResolvedValue(null);
    vi.spyOn(service, 'accountTrackingNumbers').mockImplementation(async () => new Map());
    vi.spyOn(service, 'accountParcelNumbers').mockResolvedValue([]);
    vi.spyOn(service, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 } as never);
    const create = vi.spyOn(service, 'createAccountPackage').mockImplementation(async (_, number) => `new-${number}`);
    const fill = vi.spyOn(service, 'addAccountOrderNumber').mockImplementation(async (_, __, number) => `order-${number}`);
    vi.spyOn(service, 'getPackage').mockImplementation(async (id) => ({ id, carrier_data: {}, dpd_postcode: null }));
    vi.spyOn(service, 'ignoreTypedTrackingSupportCases').mockResolvedValue(0);
    vi.spyOn(service, 'enqueueSyncJob').mockImplementation(async ({ packageId }) => ({ row: { id: `job-${packageId}` }, queued: true }) as never);
    const join = vi.spyOn(service, 'joinAccountOrder').mockResolvedValue(true);
    return { service, create, fill, join };
  }

  it('takes the order\'s place with the text\'s one number, named as the caller says or as the order', async () => {
    const { service, create, fill } = database();
    const [added] = await addParcelsFromText(service, 'user', UPS, 'Lamp', [], { trust: 'sent', order: { id: ORDER } });
    expect(added).toMatchObject({ trackingNumber: UPS, outcome: 'added', packageId: `order-${UPS}`, order: ORDER });
    expect(fill).toHaveBeenCalledExactlyOnceWith('user', ORDER, UPS, 'Lamp', 'ups', null, null);
    await addParcelsFromText(service, 'user', `UPS tracking number: ${UPS}`, 'Example Shop', [], { order: { id: ORDER, keepTitle: true } });
    expect(fill).toHaveBeenLastCalledWith('user', ORDER, UPS, '', 'ups', null, null);
    expect(create).not.toHaveBeenCalled();
  });

  it('is never filled on a guess: a text of two numbers leaves it as it is, followed ones included', async () => {
    const { service, create, fill, join } = database();
    const two = await addParcelsFromText(service, 'user', `DPD tracking number: ${DPD}\nUPS tracking number: ${UPS}`, 'Example Shop', ['dpd-de'], {
      trust: 'named', order: { id: ORDER },
    });
    expect(two.map(({ outcome }) => outcome)).toEqual(['added', 'added']);
    expect(two.some((addition) => 'order' in addition)).toBe(false);
    expect(create).toHaveBeenCalledTimes(2);
    vi.mocked(service.accountTrackingNumbers).mockImplementation(async () => new Map([[UPS, 'followed']]));
    const known = await addParcelsFromText(service, 'user', `DPD tracking number: ${DPD}\nUPS tracking number: ${UPS}`, '', ['dpd-de'], {
      trust: 'named', order: { id: ORDER },
    });
    expect(known.map(({ outcome }) => outcome).sort()).toEqual(['added', 'known']);
    expect(known.some((addition) => 'order' in addition)).toBe(false);
    expect(fill).not.toHaveBeenCalled();
    expect(join).not.toHaveBeenCalled();
  });

  it('joins the parcel that follows its number already, and stays when it can\'t', async () => {
    const { service, create, fill, join } = database();
    vi.mocked(service.accountTrackingNumbers).mockImplementation(async () => new Map([[UPS, 'followed']]));
    const known = { trackingNumber: UPS, carrier: 'ups', outcome: 'known', packageId: 'followed' };
    const send = () => addParcelsFromText(service, 'user', UPS, 'Lamp', [], { trust: 'sent', order: { id: ORDER } });
    expect(await send()).toEqual([{ ...known, order: ORDER }]);
    expect(join).toHaveBeenCalledExactlyOnceWith('user', ORDER, 'followed', 'Lamp');
    join.mockResolvedValueOnce(false);
    expect(await send()).toEqual([known]);
    await addParcelsFromText(service, 'user', UPS, 'Example Shop', [], { trust: 'sent', order: { id: ORDER, keepTitle: true } });
    expect(join).toHaveBeenLastCalledWith('user', ORDER, 'followed', '');
    await addParcelsFromText(service, 'user', UPS, 'Lamp', [], { trust: 'sent' });
    expect(join).toHaveBeenCalledTimes(3);
    expect(create).not.toHaveBeenCalled();
    expect(fill).not.toHaveBeenCalled();
  });

  it('joins the parcel added elsewhere while its number was read, and stays when that one is gone again', async () => {
    const { service, fill, join } = database();
    const taken = new SupabaseError('Supabase POST request failed (409)', 409, '23505');
    fill.mockRejectedValue(taken);
    const send = () => addParcelsFromText(service, 'user', UPS, 'Lamp', [], { trust: 'sent', order: { id: ORDER } });
    vi.mocked(service.accountTrackingNumbers).mockResolvedValueOnce(new Map()).mockResolvedValueOnce(new Map([[UPS, 'elsewhere']]));
    expect(await send()).toEqual([{ trackingNumber: UPS, carrier: 'ups', outcome: 'known', packageId: 'elsewhere', order: ORDER }]);
    expect(join).toHaveBeenCalledExactlyOnceWith('user', ORDER, 'elsewhere', 'Lamp');
    expect(await send()).toEqual([{ trackingNumber: UPS, carrier: 'ups', outcome: 'known', packageId: null }]);
    expect(join).toHaveBeenCalledTimes(1);
  });

  it('adds the number as any other once the order is gone', async () => {
    const { service, create, fill } = database();
    fill.mockRejectedValueOnce(new SupabaseError('Supabase POST request failed (404)', 404, 'P0002'));
    const [added] = await addParcelsFromText(service, 'user', UPS, 'Lamp', [], { trust: 'sent', order: { id: ORDER } });
    expect(added).toMatchObject({ outcome: 'added', packageId: `new-${UPS}` });
    expect(added).not.toHaveProperty('order');
    expect(create).toHaveBeenCalledExactlyOnceWith('user', UPS, 'Lamp', 'ups', null, null);
  });

  it('adds nothing once the order it came for alone is gone', async () => {
    const { service, create, fill } = database();
    fill.mockRejectedValueOnce(new SupabaseError('Supabase POST request failed (404)', 404, 'P0002'));
    const added = await addParcelsFromText(service, 'user', UPS, 'Lamp', [], { trust: 'sent', order: { id: ORDER, only: true } });
    expect(added).toEqual([{ trackingNumber: UPS, carrier: 'ups', outcome: 'deleted' }]);
    expect(create).not.toHaveBeenCalled();
  });
});

describe('a parcel an email adds from a doubtful code', () => {
  afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

  const ORDER = '7e000000-0000-4000-a000-000000000002';
  const verify = { emailAt: '2026-12-01T08:00:00+01:00', postcode: { postcode: '75011', country: 'FR' }, shop: ' Example Shop ' };

  function database(followed = new Map<string, string>()) {
    const service = new SupabaseServiceClient('https://database.example', 'service-key');
    vi.spyOn(service, 'latestLookupCountry').mockResolvedValue(null);
    vi.spyOn(service, 'accountTrackingNumbers').mockImplementation(async () => followed);
    vi.spyOn(service, 'accountParcelNumbers').mockResolvedValue([]);
    vi.spyOn(service, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 } as never);
    vi.spyOn(service, 'createAccountPackage').mockImplementation(async (_, number) => `new-${number}`);
    vi.spyOn(service, 'addAccountOrderNumber').mockImplementation(async (_, __, number) => `order-${number}`);
    vi.spyOn(service, 'getPackage').mockImplementation(async (id) => ({ id, carrier_data: {}, dpd_postcode: null }));
    vi.spyOn(service, 'ignoreTypedTrackingSupportCases').mockResolvedValue(0);
    vi.spyOn(service, 'enqueueSyncJob').mockImplementation(async ({ packageId }) => ({ row: { id: `job-${packageId}` }, queued: true }) as never);
    vi.spyOn(service, 'markAddedBy').mockResolvedValue(undefined);
    vi.spyOn(service, 'updatePackage').mockResolvedValue(undefined);
    vi.spyOn(service, 'accountContradictedNumbers').mockResolvedValue(new Set());
    const mark = vi.spyOn(service, 'markToVerify').mockResolvedValue(undefined);
    return { service, mark };
  }

  it('is marked to verify for a week, with what its first answer is checked against', async () => {
    vi.useFakeTimers({ now: new Date('2026-12-01T09:00:00Z'), toFake: ['Date'] });
    const { service, mark } = database();
    const counted = vi.spyOn(metrics, 'recordEmailDoubtfulParcel');
    const [added] = await addParcelsFromText(service, 'user', `UPS tracking number: ${UPS}`, 'Example Shop', [], {
      addedBy: { by: 'email' }, verify,
    });
    expect(added).toMatchObject({ outcome: 'added', packageId: `new-${UPS}` });
    expect(mark).toHaveBeenCalledExactlyOnceWith('user', `new-${UPS}`, '2026-12-08T09:00:00.000Z',
      { email_at: '2026-12-01T07:00:00.000Z', postcode: '75011', country: 'FR', shop: 'Example Shop' });
    expect(counted).toHaveBeenCalledExactlyOnceWith('added');
  });

  it('marks no parcel the account follows, no order it fills, and none without the email\'s word', async () => {
    const { service, mark } = database(new Map([[UPS, 'followed']]));
    const [known] = await addParcelsFromText(service, 'user', `UPS tracking number: ${UPS}`, '', [], { verify });
    expect(known).toMatchObject({ outcome: 'known' });
    vi.mocked(service.accountTrackingNumbers).mockImplementation(async () => new Map());
    const [filled] = await addParcelsFromText(service, 'user', UPS, 'Lamp', [], { trust: 'sent', order: { id: ORDER }, verify });
    expect(filled).toMatchObject({ outcome: 'added', order: ORDER });
    await addParcelsFromText(service, 'user', `UPS tracking number: ${UPS}`, '', []);
    expect(mark).not.toHaveBeenCalled();
  });

  it('is kept, its mark cleared, by its number given again for certain, never by another doubtful code', async () => {
    const { service } = database(new Map([[UPS, 'followed']]));
    const cleared = vi.spyOn(service, 'clearToVerify').mockResolvedValue(true);
    await addParcelsFromText(service, 'user', `UPS tracking number: ${UPS}`, '', [], { addedBy: { by: 'email' }, verify });
    expect(cleared).not.toHaveBeenCalled();
    const [known] = await addParcelsFromText(service, 'user', `UPS tracking number: ${UPS}`, '', [], { addedBy: { by: 'email' } });
    expect(known).toMatchObject({ outcome: 'known', packageId: 'followed' });
    expect(cleared).toHaveBeenCalledExactlyOnceWith('user', 'followed');
  });

  it('stays added, unmarked, when the mark fails, which is reported', async () => {
    const { service, mark } = database();
    mark.mockRejectedValue(new SupabaseError('Supabase PATCH request failed (500)', 500));
    const reported = vi.spyOn(observability, 'captureOperationalError').mockReturnValue(null);
    const counted = vi.spyOn(metrics, 'recordEmailDoubtfulParcel');
    const [added] = await addParcelsFromText(service, 'user', `UPS tracking number: ${UPS}`, '', [], { verify });
    expect(added).toMatchObject({ outcome: 'added', jobId: `job-new-${UPS}` });
    expect(reported).toHaveBeenCalledExactlyOnceWith(expect.any(SupabaseError), { component: 'packages', operation: 'mark_to_verify' });
    expect(counted).not.toHaveBeenCalled();
  });
});
