import { describe, expect, it } from 'vitest';
import { deliveryPostcode } from './deliveryPostcode';

// Emails as the reader gets them (subject first, then the body as text), with made-up shops, streets and people.
const email = (...lines: string[]) => lines.join('\n');

describe('deliveryPostcode', () => {
  it('reads the postcode of the delivery address under its label, in several languages', () => {
    expect(deliveryPostcode(email('Your order has shipped', 'Delivery address:', 'Alex Example', 'Examplestraat 12',
      '1000 Brussel', 'Belgium', 'Track your parcel'))).toEqual({ postcode: '1000', country: 'BE' });
    expect(deliveryPostcode(email('Je bestelling is verzonden', 'Leveradres: Voorbeeldlaan 3, 2000 Antwerpen (BE)')))
      .toEqual({ postcode: '2000', country: 'BE' });
    expect(deliveryPostcode(email('Votre commande est expédiée', 'Adresse de livraison', '12 rue de l’Exemple', 'B-4000 Liège')))
      .toEqual({ postcode: '4000', country: 'BE' });
    expect(deliveryPostcode(email('Ihre Bestellung', 'Lieferadresse:', 'Beispielweg 5', '10115 Berlin', 'Deutschland')))
      .toEqual({ postcode: '10115', country: 'DE' });
    expect(deliveryPostcode(email('Your order', 'Ship to', 'Voorbeeldstraat 1', '1012 AB Amsterdam')))
      .toEqual({ postcode: '1012 AB', country: '' });
    expect(deliveryPostcode(email('A sua encomenda', 'Morada de entrega:', 'Rua do Exemplo 4', '1000-001 Lisboa', 'Portugal')))
      .toEqual({ postcode: '1000-001', country: 'PT' });
  });

  it('reads an address typed in lower case only beside the country it names', () => {
    expect(deliveryPostcode(email('Votre colis est prêt', ' Adresse de livraison ', '', ' rue de l’exemple 12 ', '75011 exempleville ',
      'France ', '', 'Bonjour Alex,'))).toEqual({ postcode: '75011', country: 'FR' });
    expect(deliveryPostcode(email('Your order', 'Delivery address:', 'examplestraat 12', '1000 brussel (BE)')))
      .toEqual({ postcode: '1000', country: 'BE' });
    // Without a country, a line of digits and words in lower case says nothing.
    expect(deliveryPostcode(email('Votre colis', 'Adresse de livraison', 'rue de l’exemple 12', '75011 exempleville', 'Merci'))).toBeNull();
  });

  it('reads the recipient\'s address under the heading a carrier\'s notice prints beside the sender\'s', () => {
    expect(deliveryPostcode(email('Ihr Paket kommt', 'Paketnummer', '12345678901', 'Versender', 'Beispiel Shop GmbH',
      'Musterstraße 1, 54321 Senderstadt', 'Empfänger', 'Erika Beispiel', 'Beispielweg 12 , 10115 Berlin', 'Ablageort')))
      .toEqual({ postcode: '10115', country: '' });
    expect(deliveryPostcode(email('Your parcel', 'Recipient:', 'Alex Example', 'Examplestraat 12', '1000 Brussel', 'Belgium')))
      .toEqual({ postcode: '1000', country: 'BE' });
    // The word opening a sentence heads no address, and the sender's address is never read.
    expect(deliveryPostcode(email('Ihr Paket', 'Empfänger nicht angetroffen. Ihr Paket liegt im PaketShop:',
      'Kiosk Beispiel, Hauptstraße 3, 12345 Stadt'))).toBeNull();
    expect(deliveryPostcode(email('Ihr Paket kommt', 'Empfänger', 'Erika Beispiel', 'Versender', 'Beispiel Shop GmbH',
      'Musterstraße 1, 54321 Senderstadt'))).toBeNull();
  });

  it('stops at another address\'s label and reads no billing address as the delivery one', () => {
    expect(deliveryPostcode(email('Your order', 'Shipping address:', 'Same as billing', 'Billing address:', 'Examplestraat 1',
      '9000 Gent'))).toBeNull();
  });

  it('reads nothing from a shop\'s own address, which is under no delivery label', () => {
    expect(deliveryPostcode(email('Your order has shipped', 'Thank you for your order.', 'Tracking: 12345678901',
      'Example Wholesale NV', 'Industrieweg 9, 3000 Leuven, Belgium', 'VAT BE0123456789'))).toBeNull();
  });

  it('reads no shop\'s address below a sentence that says "delivered to", and the address such a sentence leads on to', () => {
    const footer = ['Example Shop GmbH', 'Musterstrasse 1, 10115 Berlin, Germany'];
    for (const sentence of ['Your parcel will be delivered to the address you gave us.', 'Ihr Paket wird an die angegebene Lieferadresse geliefert.',
      'Votre colis sera livré à votre domicile', 'Delivery address changes are free of charge.']) {
      expect(deliveryPostcode(email('Your order has shipped', sentence, 'Track it on our site', ...footer)), sentence).toBeNull();
    }
    for (const sentence of ['Your parcel will be delivered to the following address:', 'We will deliver your order, delivered to Alex Example,',
      'Your parcel will be delivered to', 'Delivery address for your order']) {
      expect(deliveryPostcode(email('Your order has shipped', sentence, 'Beispielweg 5', '20095 Hamburg', 'Germany', ...footer)), sentence)
        .toEqual({ postcode: '20095', country: 'DE' });
    }
    expect(deliveryPostcode(email('Your order has shipped', 'It will be delivered to Beispielweg 5, 20095 Hamburg, Germany.', ...footer)))
      .toEqual({ postcode: '20095', country: 'DE' });
  });

  it('reads the signature of the reader who forwarded a shop\'s email, when it names its country', () => {
    const signature = ['Kind regards,', 'The Example team', 'EXAMPLE DESIGN BV', 'Voorbeeldstraat 12 bus 3 - 8500 Kortrijk (BE)',
      'Showroom open Tue-Thu 9.00 - 17.00'];
    expect(deliveryPostcode(email('Fwd: Shipment of the day 1001', ...signature, 'Begin doorgestuurd bericht:',
      'Van: Example Wholesale <orders@example.test>', 'Datum: 18 november 2026 om 09:13:20 CET', 'Tracking:', '123456789012')))
      .toEqual({ postcode: '8500', country: 'BE' });
    // Above a reply's quote line too, and the date in that line is no postcode.
    expect(deliveryPostcode(email('Re: Shipment of the day 1001', 'See below.', ...signature,
      'Op 18 november 2026 om 09:13:20, Example Wholesale (orders@example.test) schreef:', '> Tracking: 123456789012')))
      .toEqual({ postcode: '8500', country: 'BE' });
  });

  it('reads no signature that names no country, nor one in an email nobody forwarded', () => {
    expect(deliveryPostcode(email('Fwd: Your order', 'Alex', 'Examplestraat 12, 8500 Kortrijk', '---------- Forwarded message ---------',
      'From: Example Shop <shop@example.test>'))).toBeNull();
    expect(deliveryPostcode(email('Your order', 'Example Shop', 'Examplestraat 12, 8500 Kortrijk (BE)'))).toBeNull();
  });

  it('reads the shop\'s address in the forwarded part as no signature', () => {
    expect(deliveryPostcode(email('Fwd: Your order', 'FYI', '---------- Forwarded message ---------',
      'From: Example Shop <shop@example.test>', 'Example Shop, Industrieweg 9, 3000 Leuven (BE)'))).toBeNull();
  });

  it('gives none for two delivery addresses that differ, and one for the same one twice', () => {
    expect(deliveryPostcode(email('Your orders', 'Delivery address: Examplestraat 1, 1000 Brussel', 'Delivery address: Voorbeeldlaan 2, 2000 Antwerpen')))
      .toBeNull();
    expect(deliveryPostcode(email('Your order', 'Delivery address: Examplestraat 1, 1000 Brussel (BE)', 'Delivery address:', '1000 Brussel')))
      .toEqual({ postcode: '1000', country: 'BE' });
  });

  it('takes no year, phone number or postcode that its country\'s shape refuses', () => {
    expect(deliveryPostcode(email('Your order', 'Delivery address:', 'Sent 18 November 2026 at 09:13'))).toBeNull();
    expect(deliveryPostcode(email('Your order', 'Delivery address:', 'Examplestraat 1', '123 Brussel', 'Belgium'))).toBeNull();
    expect(deliveryPostcode(email('Your order', 'Delivery address:', 'Beispielweg 5', '1011 Berlin', 'Germany'))).toBeNull();
  });
});
