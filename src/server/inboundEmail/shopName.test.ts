import { describe, expect, it } from 'vitest';
import { relayedShopName, shopNameOf, shopNamedIn, shopSentFrom } from './shopName';

// Made-up shops only.
describe('the shop a carrier\'s email names', () => {
  it.each([
    ['Livré: Colis de Example Shop', 'Example Shop'],
    ['Colis de EXAMPLE SHOP SA livré par E-Van', 'Example Shop'],
    ['Paket von Example Shop AG durch E-Van zugestellt', 'Example Shop'],
    ['Paket von EXAMPLE SHOP wird heute zugestellt', 'Example Shop'],
    ['Colis de Galeries de Paris est en route', 'Galeries de Paris'],
    ['Ihre Zustellung von Example Shop verzögert sich', 'Example Shop'],
    ['Your Example Shop shipment is on its way', 'Example Shop'],
    ['Ihre Example-Sendung (Auftragsnummer 123)', 'Example'],
    ['Votre envoi de EXAMPLE SHOP (numéro de commande 123)', 'Example Shop'],
    ['Your Parcel From Example Shop Is On Its Way', 'Example Shop'],
    ['Fwd: Paket von Example GmbH & Co. KG ist unterwegs', 'Example'],
    ['Colis de IKEA livré', 'IKEA'],
    ['Fwd: Missa inte din leverans från Example Shop', 'Example Shop'],
    ['Ditt paket från Example Shop är på väg', 'Example Shop'],
    ['Paket von ABC STORE ist unterwegs', 'ABC Store'],
    ['Colis de EXAMPLE® SHOP livré', 'Example Shop'],
    ['Ihre Die schöne Werkstatt Sendung verzögert sich', 'Die schöne Werkstatt'],
    ['Fwd: Your Haus und Hof Example shipment is on its way', 'Haus und Hof Example'],
    // A first word in small letters is left out, a shop's or not.
    ['Fwd: Ihre examplia Example Store Sendung ist unterwegs', 'Example Store'],
    ['Ihre neue Example Sendung ist unterwegs', 'Example'],
    ['Your upcoming Example Shop delivery', 'Example Shop'],
    // Unless a legal form shows it is a company's name, as it writes it.
    ['En préparation: Colis de examplia Werkstatt GmbH', 'examplia Werkstatt'],
    ['Paket von examplia GmbH & Co. KG ist unterwegs', 'examplia'],
    // A legal form ends the name: a slogan after it is no part of it.
    ['Fwd: Ihre Example-Futter GmbH & Co. KG Gutes Essen für Hunde Sendung ist unterwegs', 'Example-Futter'],
    ['Your Example Shop Ltd. Quality For Everyone shipment is on its way', 'Example Shop'],
  ])('reads "%s"', (subject, shop) => {
    expect(shopNamedIn(subject, subject)).toBe(shop);
  });

  it.each([
    'Ihre Sendung ist unterwegs',
    'Sendung unterwegs – Example Paket',
    'Colis de votre commande',
    'Paket von Ihrem Händler',
    'Your order has shipped',
    'Ihre Sendung ist unterwegs und Ihr Paket kommt morgen',
    'Zustellung von Montag bis Freitag',
    'Neue Informationen zur Sendung 123.45.12345678',
    'Ihre neue Sendung ist unterwegs',
    'Your Example gift shipment is on its way',
    'Ihre Example ist unterwegs Sendung',
    'Ihre examplia Sendung ist unterwegs',
    'Ihre ist Example Sendung',
    'Colis de petite taille livré',
    'Paket von unserem Partner Example GmbH',
    'Paket von heute Example GmbH',
  ])('reads no shop in "%s"', (subject) => {
    expect(shopNamedIn(subject, subject)).toBe('');
  });

  it.each([
    ['Example Shop has chosen Bpost for the delivery of your parcel – Set your delivery preference', 'Example Shop'],
    ['Fwd: EXAMPLE SHOP has chosen bpost for the delivery of your parcel', 'Example Shop'],
    // The shop's name as it writes it, in small letters too, and its web address.
    ['Fw: examplia. a choisi Bpost pour la livraison de votre colis', 'examplia'],
    ['www.example-shop.be a choisi bpost pour la livraison de votre colis', 'example-shop.be'],
    ['De Kleine Winkel heeft Bpost gekozen voor de levering van je pakket', 'De Kleine Winkel'],
    ['Example hat sich für bpost entschieden', 'Example'],
  ])('reads the shop that chose the carrier: "%s"', (subject, shop) => {
    expect(shopNamedIn(subject, '', ['bpost'])).toBe(shop);
  });

  it.each([
    'Your sender has chosen bpost for the delivery of your parcel',
    "L'expéditeur a choisi bpost pour la livraison de votre colis",
    'The shop has chosen bpost for the delivery of your parcel',
    'Votre colis : le vendeur a choisi bpost',
    'Alex a choisi un point relais',
    'Alex has chosen bpostal codes',
    'Example heeft bpost gebeld',
  ])('reads no shop that chose the carrier in "%s"', (subject) => {
    expect(shopNamedIn(subject, '', ['bpost'])).toBe('');
  });

  it('reads a marketplace seller written in small letters, and no other small word there', () => {
    const post = ['Royal Mail'];
    expect(shopNamedIn('Your parcel from examplia is on its way', '', post)).toBe('examplia');
    expect(shopNamedIn('Fwd: Your parcel from example_shop-99 will arrive today', '', post)).toBe('example_shop-99');
    // A name the email writes with capitals comes first.
    expect(shopNamedIn('Your parcel from examplia is on its way', 'Sender: Example Shop', post)).toBe('Example Shop');
    for (const word of ['abroad', 'yesterday', 'your seller', 'today', 'retailer', '2026', 'us']) {
      expect(shopNamedIn(`Your parcel from ${word} is on its way`, '', post), word).toBe('');
    }
    expect(shopNamedIn('Paket von gestern ist unterwegs', '', post)).toBe('');
  });

  it('reads the shop beside the number or after the sender\'s label in the body', () => {
    expect(shopNamedIn('Zugestellt', 'Zugestellt\nDie Sendungsnummer 4612345678 von Example Shop AG wurde zugestellt.')).toBe('Example Shop');
    expect(shopNamedIn('Livré', 'Livré\nLe bordereau N° 4612345678 de Example Shop a été livré.')).toBe('Example Shop');
    expect(shopNamedIn('In transit', 'Waybill number 4612345678 from Example Shop has left.')).toBe('Example Shop');
    expect(shopNamedIn('Info', 'Sendungsnummer 4612345678 vom Auftraggeber Example Shop S.L. geht heute in die Zustellung')).toBe('Example Shop');
    expect(shopNamedIn('Info', 'The sender has paid.\nAbsender: Example Shop GmbH\nEmpfänger: Alex')).toBe('Example Shop');
    // A title written short before a seller's name is no name of its own.
    expect(shopNamedIn('Info', 'Versender\nMag. Alex-Kim Sample\nSamplestraße 1')).toBe('Alex-Kim Sample');
    expect(shopNamedIn('Info', 'Absender: Prof. Dr. Alex Sample')).toBe('Alex Sample');
    expect(shopNamedIn('Info', 'Absender: Dr. Example GmbH')).toBe('Example');
    expect(shopNamedIn('Your package', 'Your shipment from St. Sample Store is on the way.')).toBe('St. Sample Store');
    expect(shopNamedIn('Your package', 'Your shipment from J. K. Sample. Track it here.')).toBe('J. K. Sample');
    // A sole trader's owner after the shop is no part of its name.
    expect(shopNamedIn('Info', 'Versender\nExample Werkstatt Inh. Alex Sample\nSamplestraße 1')).toBe('Example Werkstatt');
    expect(shopNamedIn('Info', 'Absender: Example Inhaberin Alex Sample')).toBe('Example');
    expect(shopNamedIn('Info', 'Rufen Sie 0848123456 von Montag bis Freitag an.')).toBe('');
  });

  it('reads the shipper a label shares with the parcel\'s number, up to the number', () => {
    // A carrier's text part writes the name straight after the label and the number straight after the name.
    expect(shopNamedIn('Info', 'Ihr Paket\nVersender & Paketnummer:Example Shop05318264970312 Sendung verfolgen')).toBe('Example Shop');
    expect(shopNamedIn('Info', 'Versender & Paketnummer:\nExample Shop GmbH\n05318264970312')).toBe('Example Shop');
    expect(shopNamedIn('Info', 'Sender and parcel number: Example Shop 05318264970312')).toBe('Example Shop');
    expect(shopNamedIn('Info', 'Versender & Paketnummer:\n05318264970312')).toBe('');
    expect(shopNamedIn('Info', 'Paketnummer: 05318264970312')).toBe('');
    expect(shopNamedIn('Info', 'Versender & Paketnummer: Example Express 05318264970312', ['Example Express'])).toBe('');
  });

  it('reads no shop from a sender\'s reference or number, which a label names', () => {
    expect(shopNamedIn('Livraison', 'Votre colis\nRéférence expéditeur\nExampleref\nDestinataire')).toBe('');
    expect(shopNamedIn('Livraison', 'Réf. expéditeur : Exampleref')).toBe('');
    expect(shopNamedIn('Livraison', "Numéro de l'expéditeur : Exampleref")).toBe('');
    expect(shopNamedIn('Info', 'Referenz Absender: Exampleref')).toBe('');
    expect(shopNamedIn('Livraison', 'Expéditeur\nExample Shop\nRéférence expéditeur\nExampleref')).toBe('Example Shop');
  });

  it('keeps a name\'s own "!" when a word that follows names comes right after it, and ends a sentence there otherwise', () => {
    expect(shopNamedIn('Deine Sendung von Komm vorbei! ist unterwegs', '')).toBe('Komm vorbei!');
    expect(shopNamedIn('Info', 'Heute: Deine Sendung von Examplo! wird zugestellt')).toBe('Examplo!');
    expect(shopNamedIn('Votre colis de Examplo! est en route', '')).toBe('Examplo!');
    expect(shopNamedIn('Info', 'Dein Paket von Example kommt heute! Schau nach.')).toBe('Example');
    expect(shopNamedIn('Info', 'Deine Sendung von Example! Wir sind unterwegs.')).toBe('Example');
    expect(shopNamedIn('Info', 'Deine Sendung von Example ist da! ist bald bei dir')).toBe('Example');
    expect(shopNamedIn('Info', 'Deine Sendung von heute! ist unterwegs')).toBe('');
  });

  it('reads the shop right after the parcel the text calls yours, before what it does', () => {
    const post = ['La Poste / Colissimo', 'Colissimo'];
    expect(shopNamedIn('Votre colis arrive !', 'Bonjour,\nVotre colis Example est en chemin.\nIl sera livré demain.', post)).toBe('Example');
    expect(shopNamedIn('Info', "Votre colis Example Shop n'a pas pu être livré.", post)).toBe('Example Shop');
    expect(shopNamedIn('Info', 'Your parcel Example Shop is on its way.')).toBe('Example Shop');
    expect(shopNamedIn('Votre colis arrive !', 'Votre colis EXAMPLE-SHOP.COM - TEST ATELIER est en transit.', post)).toBe('Example-shop.com');
    expect(shopNamedIn('Votre colis arrive !', 'Votre colis COLISSIMO.FR - TEST ATELIER est en transit.', post)).toBe('');
    expect(shopNamedIn('Votre colis arrive !', 'Votre colis TEST - ATELIER est en transit.', post)).toBe('');
    expect(shopNamedIn('Votre colis arrive !', 'Votre colis Colissimo est en chemin.', post)).toBe('');
    expect(shopNamedIn('Info', 'Votre colis est en chemin et sera livré demain.', post)).toBe('');
    expect(shopNamedIn('Info', 'Votre colis numéro 09912345678901 est en chemin.', post)).toBe('');
    expect(shopNamedIn('Info', 'VOTRE COLIS EST EN ROUTE ET SERA LIVRÉ DEMAIN', post)).toBe('');
  });

  it.each(['\u2007', '\u3000', '\r', ' \n'])('reads a long run of %j after the parcel in bounded time', (space) => {
    const started = performance.now();
    for (const words of ['Your parcel', 'Your parcel from', '1234567890 from', 'You receive', 'You receive this', 'You receive this parcel from', 'You receive this parcel from:']) shopNamedIn('Your parcel', `${words}${space.repeat(6_000)}x`, ['DHL']);
    expect(performance.now() - started).toBeLessThan(1_000);
  });

  it.each([
    ['U ontvangt deze zending van:\nExample-shop.com\nSamplestraat 1\n1234 AB', 'Example-shop.com'],
    ['Je krijgt dit pakket van: Example Shop B.V.', 'Example Shop'],
    ['Je ontvangt je pakket van: Example Shop', 'Example Shop'],
    ['Receberá a sua encomenda de: Example Shop', 'Example Shop'],
    ['Otrzymasz swoją paczkę od: Example Shop', 'Example Shop'],
    ['Du får ditt paket från: Example Shop', 'Example Shop'],
    ['Hiermit erhalten Sie eine Sendung von: Example Shop GmbH', 'Example Shop'],
    ['Du bekommst dein Paket von: EXAMPLE SHOP', 'Example Shop'],
    ['You are receiving this shipment from:\n*Example Shop*\nSample Street 1', 'Example Shop'],
    ['You’ll receive your parcel from: Example Shop', 'Example Shop'],
    ['Vous recevez ce colis de la part de :\nExample Shop', 'Example Shop'],
    ['Riceverai questo pacco da: Example Shop S.r.l.', 'Example Shop'],
    ['Recibirás este paquete de: Example Shop', 'Example Shop'],
    ['Receberá esta encomenda de: Example Shop', 'Example Shop'],
    ['Otrzymujesz paczkę od: Example Shop', 'Example Shop'],
    ['Du får denna leverans från: Example Shop', 'Example Shop'],
  ])('reads the shop the text says its reader receives the parcel from: %j', (text, shop) => {
    expect(shopSentFrom(`Hello Alex,\n\n${text}\n\nTrack it here.`)).toBe(shop);
    expect(shopNamedIn('Info', text)).toBe(shop);
  });

  it.each([
    // No colon: the sentence goes on with a time or a place.
    'You will receive your parcel from Monday.',
    'You will receive your parcel from Example Point',
    'U ontvangt deze zending van maandag tot vrijdag.',
    // Nothing after it but another paragraph, a number or a word that names nobody.
    'You receive this parcel from:\n\nTrack your parcel',
    'You receive this parcel from: 9:00',
    'You receive this parcel from: your shop',
    'You receive this parcel from: Auctane ShipStation',
  ])('reads no shop there: %j', (text) => {
    expect(shopSentFrom(text)).toBe('');
  });

  it('reads a name on the next line where the text wraps, and none past a blank line or from a question', () => {
    expect(shopNamedIn('Info', 'Bonjour,\nVotre colis\nExample Shop est en chemin.')).toBe('Example Shop');
    expect(shopNamedIn('Info', 'Hello,\nYour parcel from\nExample Shop is on its way.')).toBe('Example Shop');
    // A help section under a heading: what starts the next paragraph, or asks a question, names nobody.
    expect(shopNamedIn('Info', 'Questions fréquentes sur votre colis\n\n\nQuand mon colis arrive-t-il ?\n\nSous 2 jours.', ['bpost'])).toBe('');
    expect(shopNamedIn('Info', 'Le suivi de votre colis\n\nExample Point est ouvert le dimanche.')).toBe('');
    expect(shopNamedIn('Info', 'Track your parcel\n\nExample Point is open on Sundays.')).toBe('');
    expect(shopNamedIn('Info', 'Questions sur votre colis\nQuand mon colis arrive-t-il ?')).toBe('');
    expect(shopNamedIn('Info', 'Help with your parcel\nWhen will my parcel arrive?')).toBe('');
    expect(shopNamedIn('Info', 'Ihre Sendung\nWann kommt sie an?')).toBe('');
  });

  it('reads the shop between the parcel the text calls yours and its number', () => {
    const notice = (line: string) => `Livraison de votre colis\nBonjour,\n${line}\nRéférence expéditeur\nExampleref`;
    expect(shopNamedIn('Livraison de votre colis EXAMPLE SHOP', notice('Votre colis EXAMPLE SHOP n° 09912345678901 est en route !'), ['DPD']))
      .toBe('Example Shop');
    expect(shopNamedIn('Info', 'Il tuo pacco Example Shop n°09912345678901 è in viaggio.')).toBe('Example Shop');
    // Before "Nr." or "number" stands the number's own name.
    expect(shopNamedIn('Info', 'Ihre Sendung Waybill Nr. 09912345678901 ist unterwegs.')).toBe('');
    expect(shopNamedIn('Info', 'Your shipment Example Shop number 09912345678901 is on its way.')).toBe('');
    expect(shopNamedIn('Livraison', notice('Votre colis DPD n° 09912345678901 est en route !'), ['DPD'])).toBe('');
    expect(shopNamedIn('Livraison', notice('Votre colis est arrivé. Commande n° 09912345678901'))).toBe('');
    expect(shopNamedIn('Info', 'Votre colis avec le n° 09912345678901 arrive demain.')).toBe('');
  });

  it('reads the shipper a post\'s notice labels, in bold too, and no place a sentence ships from', () => {
    const notice = (line: string) => `Expected delivery\nTracking Number: 9400100000000000000000\n\n${line}\n\n*Expected Delivery On*`;
    expect(shopNamedIn('Expected delivery', notice('Package Shipped from: *EXAMPLE SHOP*'))).toBe('Example Shop');
    expect(shopNamedIn('Expected delivery', notice('Package Shipped from: Example Shop LLC'))).toBe('Example Shop');
    expect(shopNamedIn('Expected delivery', notice('Package shipped from: _ABCD_'))).toBe('ABCD');
    // A marketplace's fulfilment centre, with its programme's and its warehouse's codes.
    expect(shopNamedIn('Expected delivery', notice('Package Shipped from: ExampleMart FBX TX1'))).toBe('ExampleMart');
    expect(shopNamedIn('Expected delivery', notice('Package Shipped from: EXAMPLE MART FBX ONT8'))).toBe('Example Mart');
    expect(shopNamedIn('Expected delivery', notice('Package Shipped from: Example Mart ONT8'))).toBe('Example Mart');
    expect(shopNamedIn('Expected delivery', notice('Package Shipped from: Example B2B'))).toBe('Example B2B');
    expect(shopNamedIn('Expected delivery', notice('Package Shipped from: Example Mart FC 12'))).toBe('Example Mart');
    expect(shopNamedIn('Expected delivery', notice('Package Shipped from: FBX TX1'))).toBe('FBX TX1');
    expect(shopNamedIn('Expected delivery', notice('Package Shipped from:'))).toBe('');
    // The service that printed the label is no shop.
    for (const service of ['Stamps.com', 'AUCTANE SHIPSTATION', 'Pirate Ship', 'ShipStation', 'EasyPost', 'SHIPPED WITH PIRATESHIP.COM', 'Shipped via Example Post'])
      expect(shopNamedIn('Expected delivery', notice(`Package Shipped from: ${service}`))).toBe('');
    expect(shopNamedIn('Expected delivery', notice('Package Shipped from: SHIPPED GOODS'))).toBe('Shipped Goods');
    expect(shopNamedIn('Expected delivery', notice('Package Shipped from: Example Stamps'))).toBe('Example Stamps');
    expect(shopNamedIn('In transit', notice('Your package shipped from Exampleton, CA on Monday.'))).toBe('');
    expect(shopNamedIn('Info', 'Absender: *Example Shop GmbH*')).toBe('Example Shop');
  });

  it('reads the shipper alone on its line after "From", in capitals, as UPS\'s notices print it', () => {
    const notice = (line: string, under = 'Estimated Delivery') => `Your Package Is Arriving Today\nHi Alex,\n${line}\n${under}\nFriday 01/02/2026`;
    const read = (line: string, under?: string) => shopNamedIn('UPS Update: Package Scheduled for Delivery Today', notice(line, under), ['UPS']);
    expect(read('From EXAMPLE OUTFITTERS')).toBe('Example Outfitters');
    expect(read('From *EXAMPLE TOYS SP. Z O.O. 230-1234B *')).toBe('Example Toys');
    expect(read('From ABC DC 4 - NORTH')).toBe('ABC');
    expect(read('Von EXAMPLE WERKSTATT GMBH', 'Voraussichtliche Zustellung')).toBe('Example Werkstatt');
    // A period there ends a short word or a legal form, never the name's first word.
    expect(read('From DR. SAMPLE SHOES')).toBe('Sample Shoes');
    expect(read('From MRS. ALEX SAMPLE')).toBe('Alex Sample');
    expect(read('From ST. SAMPLE STORE')).toBe('St. Sample Store');
    expect(read('From J. SAMPLE')).toBe('J. Sample');
    expect(read('From E.X.A. COSMETICS')).toBe('E.X.A. Cosmetics');
    expect(read('From EXAMPLE BROS. SHOES')).toBe('Example Bros. Shoes');
    expect(read('From EXAMPLE TOYS CO. LTD.')).toBe('Example Toys');
    expect(read('From EXAMPLE TOYS INC. 1234')).toBe('Example Toys');
    // A sentence, a place, a route, the carrier itself and a banner name nobody.
    for (const line of ['From Monday', 'From Example Outfitters to your door', 'From EXAMPLETON, US', 'From UPS', 'FROM NOW ON', 'From 09:00', 'From $9.99'])
      expect(read(line)).toBe('');
    expect(read('From EXAMPLETON', 'To SAMPLEVILLE')).toBe('');
  });

  it('reads the shop of a parcel the text calls yours', () => {
    expect(shopNamedIn('Ihre Sendung ist unterwegs zu Ihnen', 'Grüezi\nIhre Sendung von Example Shop ist unterwegs zu Ihnen.')).toBe('Example Shop');
    expect(shopNamedIn('Livraison', 'Bonjour,\nVotre colis de Example Shop SA sera livré demain.')).toBe('Example Shop');
    expect(shopNamedIn('On its way', 'Hello\nYour parcel from Example Shop is on its way.')).toBe('Example Shop');
    expect(shopNamedIn('Info', 'Ihre Sendung von heute wurde zugestellt.')).toBe('');
    expect(shopNamedIn('Info', 'Die Zustellung von Paketen erfolgt werktags.')).toBe('');
  });

  it('reads the shop a carrier calls its customer', () => {
    const read = (text: string) => shopNamedIn('Info', `Guten Tag,\n\n${text}`, ['Sample Express']);
    expect(read('unser Kunde *Example N.V. Versandapotheke* hat uns einen Transport\nfolgender Sendung angekündigt:')).toBe('Example');
    expect(read('Our customer Example Shop has given us a parcel for you.')).toBe('Example Shop');
    expect(read('Notre client Example Shop nous a confié un colis.')).toBe('Example Shop');
    expect(read('Onze klant Example Shop heeft een pakket aangemeld.')).toBe('Example Shop');
    // The carrier's own service desk, a customer without a name and the carrier itself name nobody.
    for (const line of ['Our customer service has your parcel.', 'Unser Kundenservice hat Ihre Anfrage erhalten.', 'Unser Kunde hat uns ein Paket übergeben.',
      'Our customer Sample Express has given us a parcel.', 'Our Customer Service has your parcel.', 'Our Customer Support Team has news for you.',
      'Our Customer Service has asked us to tell you.', 'Our Customer Portal has moved.', 'Our Customer Privacy Policy has been updated.',
      'OUR CUSTOMER SERVICE HAS MOVED']) expect(read(line), line).toBe('');
    expect(read('Our Customer Service has news.\nSender: Example Shop')).toBe('Example Shop');
  });

  it('reads a shop the text names by its web address, as it writes it', () => {
    const notice = (from: string) => `Your shipment is on the way 401234567890\nHi, Alex\nYour shipment from ${from} is on the way.\nEstimated delivery date`;
    expect(shopNamedIn('Your shipment is on the way 401234567890', notice('www.ExampleShop.com'), ['FedEx'])).toBe('ExampleShop.com');
    expect(shopNamedIn('On its way', notice('example-shop.co.uk'), ['FedEx'])).toBe('example-shop.co.uk');
    expect(shopNamedIn('On its way', 'Thanks!\nYour order from www.example-shop.de.', ['DHL'])).toBe('example-shop.de');
    // The carrier's own site is no shop, its name written as one word too.
    expect(shopNamedIn('On its way', notice('www.fedex.com'), ['FedEx'])).toBe('');
    expect(shopNamedIn('On its way', notice('www.examplemail.com'), ['Example Mail'])).toBe('');
    expect(shopNamedIn('On its way', notice('www.'), ['FedEx'])).toBe('');
  });

  it('reads the shop after its sender\'s two-letter code', () => {
    const read = (from: string) => shopNamedIn('Your shipment is on the way 401234567890', `Hi, Alex\nYour shipment from ${from}`, ['FedEx']);
    expect(read('US - Example is on the way.')).toBe('Example');
    expect(read('DE – Example Shop has been delivered.')).toBe('Example Shop');
    expect(read('US - Example.')).toBe('Example');
    // A short name keeps its own when a dash opens something else.
    expect(read('HP - Estimated delivery Monday')).toBe('HP');
    expect(read('HP - Is on the way.')).toBe('HP');
    expect(read('HP - next step')).toBe('HP');
    expect(read('ABC Shop - Example is on the way.')).toBe('ABC Shop');
    expect(read('US - FedEx is on the way.')).toBe('');
  });

  it('reads the sender at the top of its address when no sentence names it', () => {
    const notice = (sender: string, from = 'De', to = 'À') => `FedEx\n\nVous recevez un envoi.\n\nNuméro de suivi\n\n*401234567890*\n\n${from}\n\n\t\n`
      + `${sender}\n\n${to}\n\n\t\nALEX SAMPLE\n1 RUE DU TEST\nPARIS, FR\n75001\n\nNombre de pièces\n1`;
    const read = (text: string) => shopNamedIn('Vous recevez un envoi 401234567890', text, ['FedEx']);
    expect(read(notice('EXAMPLE SHOP SAS\n12 AVENUE DU TEST\nLYON, FR\n69001'))).toBe('Example Shop');
    // A number is the name's when the street under it has its own.
    expect(read(notice('EXAMPLE 24 TRADING\n12 AVENUE DU TEST\nZONE 3\nLYON, FR\n69001'))).toBe('Example 24 Trading');
    expect(read(notice('*Example Shop*\nTeststraße 1\nBerlin, DE\n10115', 'Von', 'An'))).toBe('Example Shop');
    // An address without a name starts with its street.
    expect(read(notice('12 AVENUE DU TEST\nLYON, FR\n69001'))).toBe('');
    expect(read(notice('AVENUE DU TEST 12\nZONE NORD\nLYON, FR\n69001'))).toBe('');
    expect(read(notice('AVENUE DU TEST\nLYON, FR\n69001'))).toBe('');
    expect(read(notice('FEDEX EXPRESS\n12 AVENUE DU TEST\nLYON, FR\n69001'))).toBe('');
    // A forwarded email's own heading is no address.
    expect(read('From\nAlex Sample <alex@example.com>\nSent\nMonday\nSubject\nFwd\nTo\nPeek')).toBe('');
    expect(read('De\nExample Shop\n12 AVENUE DU TEST\nLYON, FR\n69001')).toBe('');
    // A sentence that names the shop comes first.
    expect(read(`Votre colis de Autre Boutique est en route.\n${notice('EXAMPLE SHOP\n12 AVENUE DU TEST\nLYON, FR\n69001')}`)).toBe('Autre Boutique');
  });

  it('never takes the carrier\'s own name for a shop', () => {
    expect(shopNamedIn('Your Example Express shipment is on its way', '', ['Example Express'])).toBe('');
    expect(shopNamedIn('Ihre neue Example Express Sendung', '', ['Example Express'])).toBe('');
    expect(shopNamedIn('Info', 'Absender: Example Express AG', ['Example Express'])).toBe('');
    expect(shopNamedIn('Ihr Example Paket kommt heute', '', ['Example Germany', 'Example Deutschland'])).toBe('');
    expect(shopNamedIn('Your Example parcel is on its way', '', ['Example Express'])).toBe('');
    expect(shopNamedIn('Your Exam parcel is on its way', '', ['Example Express'])).toBe('Exam');
    expect(shopNamedIn('Ihr Example Paket kommt heute', 'Ihr Paket von Example Shop kommt heute.', ['Example Germany'])).toBe('Example Shop');
  });
});

describe('a shop\'s own name, as its emails sign them', () => {
  it.each([
    ['Example Shop A/S', 'Example Shop'],
    ['EXAMPLE® SHOP CH', 'Example Shop CH'],
    ['Example Shop AG', 'Example Shop'],
    ['EXAMPLE USA, Inc', 'Example USA'],
    ['Example Shop, Inc.', 'Example Shop'],
    ['Example Shop , LLC', 'Example Shop'],
    ['Example, Shop & Co', 'Example, Shop'],
    ['Example™ Store', 'Example Store'],
    ['EXAMPLESHOP', 'Exampleshop'],
    ['ABCD', 'ABCD'],
    ['E X A M P L E', 'Example'],
    ['B A Y S H O P', 'Bayshop'],
    ['A B C', 'ABC'],
    ['A B', 'A B'],
    ['A & B Shop', 'A & B Shop'],
    ['Example Shop', 'Example Shop'],
    ['example-shop.co.uk', 'example-shop.co.uk'],
    ['Shop.example', 'Shop.example'],
    ['AG', 'AG'],
    ['®', '®'],
  ])('reads "%s" as "%s"', (sender, shop) => {
    expect(shopNameOf(sender)).toBe(shop);
  });
});

describe('a shop that signs as its team', () => {
  it.each([
    ['Team Example', 'notice@example.co.uk', 'Example'],
    ['The Example Team', 'no-reply@mail.example.com', 'Example'],
    ['Dein Example-Team', 'service@example.de', 'Example'],
    ['Das Example Shop Team', 'info@example-shop.de', 'Example Shop'],
    ["L'équipe Exemple", 'contact@exemple.fr', 'Exemple'],
    ['Équipe Ébène', 'bonjour@ebene.fr', 'Ébène'],
    ['Il team di Esempio', 'ciao@esempio.it', 'Esempio'],
    ['TEAM EXAMPLE', 'notice@example.com', 'Example'],
    ['Team Example', 'hello@team.example.nl', 'Example'],
    // Its customer service, before or after the name.
    ['Kundenbetreuung Example-Shop', 'service@example-shop.de', 'Example-Shop'],
    ['Example Customer Service', 'help@example.com', 'Example'],
    ['Service client de Exemple', 'contact@exemple.fr', 'Exemple'],
    // Without the mark between the two.
    ['Kundenservice | Example', 'info@example.de', 'Example'],
    ['Kundenservice: Example', 'info@example.de', 'Example'],
    ['Example Shop - Customer Service', 'help@example-shop.com', 'Example Shop'],
    ['Exemple | Service client', 'contact@exemple.fr', 'Exemple'],
    ['Example – Shipping Notifications', 'transaction@example.com', 'Example'],
    // Its service desk, after the name.
    ['Example Service', 'service@mail.example.de', 'Example'],
    ['Example-Support', 'help@example.com', 'Example'],
    // The mailbox of its shipping emails, after the name.
    ['Example Shipping Notifications', 'transaction@example.com', 'Example'],
    ['Example-Versandbenachrichtigungen', 'transaction@example.com', 'Example'],
    ['Example Shop Order Updates', 'orders@example-shop.com', 'Example Shop'],
    ["Exemple Notifications d'expédition", 'transaction@exemple.fr', 'Exemple'],
    // A shop that signs with its web address, from that domain.
    ['example-shop.ch customer service', 'service@mail.example-shop.ch', 'example-shop.ch'],
    ['Kundenservice www.example-shop.de', 'info@example-shop.de', 'example-shop.de'],
    ['example-shop.ch customer service', 'service@example-shop.com', 'example-shop.ch'],
  ])('reads "%s" from %s as "%s"', (sender, origin, shop) => {
    expect(shopNameOf(sender, origin)).toBe(shop);
  });

  it.each([
    // A shop named so: its domain holds the team word.
    ['Team Example', 'hello@teamexample.com'],
    ['Example Team', 'hello@example-team.de'],
    ['Example Service', 'info@exampleservice.com'],
    ['Example Service', 'info@example-service.de'],
    // A domain that is not the shop's, or none: nothing says the rest is the shop.
    ['Team Example', 'news@mailer.invalid'],
    ['Kundenservice Example', 'news@mailer.invalid'],
    ['Kundenservice | Example', 'news@mailer.invalid'],
    ['Example Service', 'news@mailer.invalid'],
    ['Example Shipping Notifications', 'news@mailer.invalid'],
    ['example-shop.ch customer service', 'news@mailer.invalid'],
    ['Team Example', ''],
    // A word that only starts like a prefix ("The").
    ['Thermo Team', 'info@rmo.com'],
    ['Teamwork Example', 'info@example.com'],
  ])('keeps "%s" from "%s"', (sender, origin) => {
    expect(shopNameOf(sender, origin)).toBe(sender);
  });
});

describe('a shop known only by its address', () => {
  it.each([
    ['Thank you for shopping at ExampleStore.', 'ExampleStore'],
    ['Thanks for your order from Example Shop! It ships soon.', 'Example Shop'],
    ['Thank you so much for shopping with *EXAMPLE OUTFITTERS* today', 'Example Outfitters'],
    ['Thank you for choosing Example Shop Inc.', 'Example Shop'],
    ["Merci d'avoir commandé chez Boutique Exemple.", 'Boutique Exemple'],
    ['Vielen Dank für Ihre Bestellung bei Beispiel GmbH', 'Beispiel'],
    ['Bedankt voor je bestelling bij Voorbeeld!', 'Voorbeeld'],
    ['Gracias por tu compra en Tienda Ejemplo.', 'Tienda Ejemplo'],
    ['Grazie per il tuo ordine su Esempio.', 'Esempio'],
    ['Obrigado pela sua compra na Loja Exemplo.', 'Loja Exemplo'],
    ['Dziękujemy za zakupy w sklepie Przykład.', 'Przykład'],
  ])('reads "%s" as "%s"', (line, shop) => {
    expect(shopNameOf('example-shop.com', 'no-reply@example-shop.com', `Your order\n${line}\nOrder summary`)).toBe(shop);
    expect(shopNameOf('example-shop.com', 'orders@mail.example-shop.com', line)).toBe(shop);
  });

  it('keeps the domain when no thanks name a shop, and a sender\'s own name whatever its thanks say', () => {
    for (const text of ['Thank you for shopping with us.', 'Thanks for your order! Tracking: 1Z', 'thank you for shopping at our store', ''])
      expect(shopNameOf('example-shop.com', 'no-reply@example-shop.com', text)).toBe('example-shop.com');
    expect(shopNameOf('Example Shop', 'no-reply@example-shop.com', 'Thank you for shopping at Other Shop.')).toBe('Example Shop');
    // A domain that is not the address's is the name its sender gave.
    expect(shopNameOf('example.org', 'no-reply@example-shop.com', 'Thank you for shopping at Other Shop.')).toBe('example.org');
  });

  it('gives no name to an address of a mail service\'s, a person\'s', () => {
    const text = 'Hello,\nI am looking for my Gmail parcel.\nThank you for shopping at Example Shop.';
    for (const [sender, origin] of [['gmail.com', 'alex.example@gmail.com'], ['hotmail.co.uk', 'alex@hotmail.co.uk'], ['gmx.ch', 'alex@gmx.ch'],
      ['web.de', 'alex@web.de'], ['me.com', 'alex@me.com'], ['laposte.net', 'alex@laposte.net']])
      for (const body of [text, '']) expect(shopNameOf(sender, origin, body)).toBe('');
    // A name its sender gave stays, and a shop's or a carrier's own domain is its name.
    expect(shopNameOf('Example Shop', 'example.shop@gmail.com', text)).toBe('Example Shop');
    expect(shopNameOf('gmail.com', 'orders@example-shop.com')).toBe('gmail.com');
    expect(shopNameOf('example-mail.com', 'orders@example-mail.com')).toBe('example-mail.com');
    expect(shopNameOf('laposte.fr', 'noreply@laposte.fr')).toBe('laposte.fr');
  });

  it('gives no name to a role without an address', () => {
    for (const role of ['Customer Support', 'Kundenservice', 'Service client', 'Shipping Notifications', 'Support Team', 'no-reply', 'Do not reply', 'Info'])
      expect(shopNameOf(role, '')).toBe('');
    for (const shop of ['Service Example', 'Support Act', 'Info Example']) expect(shopNameOf(shop, '')).toBe(shop);
  });

  it('writes the domain\'s name as its text does', () => {
    const named = (text: string, sender = 'examplo.co', origin = 'orders@examplo.co') => shopNameOf(sender, origin, text);
    expect(named('Your Examplo order has partially shipped!\nVisit https://www.examplo.co/account')).toBe('Examplo');
    expect(named('YOUR EXAMPLO ORDER\nThanks, the ExamPlo crew. ExamPlo ships fast.')).toBe('ExamPlo');
    // In capitals only, it is said as a name, or as initials when short.
    expect(named('EXAMPLOS\nEXAMPLO')).toBe('Examplo');
    expect(named('Your QXZ order', 'qxz.shop', 'orders@qxz.shop')).toBe('QXZ');
    expect(named('Hello from Examplo.', 'examplo.co.uk', 'news@mail.examplo.co.uk')).toBe('Examplo');
    // In small letters, in a link, an address or a domain only, it is no name; nor a name the sender gave.
    for (const text of ['your examplo order', 'See www.examplo.co or https://examplo.co/track', 'Write to help@examplo.co',
      'Shop at Examplo.co today', ''])
      expect(named(text)).toBe('examplo.co');
    expect(named('Your Examplo order', 'Other Shop')).toBe('Other Shop');
    expect(named('Your Examplo order', 'Examplo.co')).toBe('Examplo.co');
    // Thanks that name the shop come first.
    expect(named('Your Examplo order\nThank you for shopping at Examplo Home.')).toBe('Examplo Home');
  });
});

describe('an email eBay passes on from one of its members', () => {
  const notice = "We've received your parcel from Example Traders Limited. Delivery is due:\n\nTuesday, 8 December 2026*";

  it('names the seller a carrier\'s notice says the parcel comes from, whatever the member is called', () => {
    expect(relayedShopName('a1b2c3d4@members.ebay.com', 'FW: Your parcel from Example Traders Limited is on its way', notice)).toBe('Example Traders');
    expect(relayedShopName('a1b2c3d4@members.ebay.co.uk', 'FW: Your parcel from Example Traders Limited is due to be delivered today', notice))
      .toBe('Example Traders');
    expect(relayedShopName('a1b2c3d4@members.ebay.de', 'Update', notice)).toBe('Example Traders');
  });

  it('is eBay\'s when the email names no seller, and is no name at all from anywhere else', () => {
    expect(relayedShopName('a1b2c3d4@members.ebay.com', 'A message from a member', 'Hello, thanks for your order.')).toBe('eBay');
    for (const origin of ['orders@ebay.com', 'a1b2c3d4@members.ebay.com.example.net', 'a1b2c3d4@members.example.com']) {
      expect(relayedShopName(origin, 'FW: Your parcel from Example Traders Limited is on its way', notice)).toBeNull();
    }
  });
});
