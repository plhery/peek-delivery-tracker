import { describe, expect, it } from 'vitest';
import { trackingNumbersInText } from '../parcelsFromText';
import { carrierNames, carriersNamed, carriersOfAddress, carriersOfDomainName, carriersOfLink, carriersSigning, helpDeskShop, shortCodeCarriersNamed } from './carrierSender';
import { readInboundMail } from './mail';
import { loggedSender, mailReading, readText } from './receive';
import { shopNamedIn } from './shopName';

describe('the carriers a sender goes by the name of', () => {
  it('knows a carrier\'s name however its sender writes it', () => {
    expect(carriersNamed('Royal Mail')).toEqual(['royal-mail']);
    expect(carriersNamed('ROYAL-MAIL')).toEqual(['royal-mail']);
    expect(carriersNamed('  ups ')).toEqual(['ups']);
  });

  it('takes a shop\'s or a person\'s name, or a carrier\'s beside other words, for none', () => {
    expect(carriersNamed('Example Shop')).toEqual([]);
    expect(carriersNamed('UPS Store Example')).toEqual([]);
    // A shop that also delivers: its emails are the shop's.
    expect(carriersNamed('AliExpress')).toEqual([]);
    expect(carriersNamed('')).toEqual([]);
  });

  it('knows a carrier whose sender adds a service of its own to the name, and no company with another word in it', () => {
    expect(carriersSigning('Chronopost Pickup')).toEqual(['chronopost']);
    expect(carriersSigning('Royal Mail Parcel Notifications')).toEqual(['royal-mail']);
    expect(carriersSigning('Royal Mail')).toEqual(['royal-mail']);
    expect(carriersSigning('UPS Store Example')).toEqual([]);
    expect(carriersSigning('Example Pickup')).toEqual([]);
    expect(carriersSigning('Pickup')).toEqual([]);
    expect(carriersSigning('')).toEqual([]);
  });

  it('names a parcel after the shop when such a sender writes from a domain of its own, and only for its own numbers', async () => {
    const reading = async (number: string) => mailReading(await readInboundMail(new TextEncoder().encode(['MIME-Version: 1.0',
      'Content-Type: text/plain; charset=utf-8', 'From: Chronopost Pickup <noreply@pickup.example>',
      'Subject: Votre colis est en chemin', '', `Numéro de colis : ${number}`, 'Expéditeur : EXAMPLE SHOP'].join('\r\n'))));
    expect(await reading('XW729461833JF')).toMatchObject({ carriers: ['chronopost'], label: 'Example Shop' });
    // The shape of Chronopost's numbers, whose check digit is wrong: no carrier alone, and Chronopost's in its own email.
    expect(await reading('XW729461835FR')).toMatchObject({ carriers: ['chronopost'], label: 'Example Shop' });
    expect(await reading('1Z999AA10123456784')).toMatchObject({ carriers: [], label: 'Chronopost Pickup' });
  });
});

describe('the carriers an email address writes for', () => {
  it('knows a carrier by its own site, whatever the mail system in front of it', () => {
    expect(carriersOfAddress('noreply@post.ch')).toEqual(['swiss-post']);
    expect(carriersOfAddress('info@notifications.ups.com')).toEqual(['ups']);
    expect(carriersOfAddress('noreply@advance.dachser.com')).toEqual(['dachser']);
  });

  it('gives every carrier of a site several share', () => {
    expect(carriersOfAddress('noreply@dhl.com')).toEqual(expect.arrayContaining(['dhl', 'dhl-express']));
  });

  it('knows a carrier under another country\'s ending', () => {
    expect(carriersOfAddress('noreply@dpd.ch')).toEqual(expect.arrayContaining(['dpd']));
  });

  it('takes a shop, a person and a shop that also delivers for no carrier', () => {
    expect(carriersOfAddress('orders@example-shop.com')).toEqual([]);
    expect(carriersOfAddress('alex@gmail.com')).toEqual([]);
    expect(carriersOfAddress('shipment-tracking@amazon.de')).toEqual([]);
    expect(carriersOfAddress('ebay@ebay.com')).toEqual([]);
    expect(carriersOfAddress('')).toEqual([]);
    expect(carriersOfAddress('nobody')).toEqual([]);
  });

  it('names a shop\'s parcel after the shop where the catalogue lists its own deliveries on its domain', async () => {
    for (const domain of ['walmart.com', 'em.walmart.com', 'costco.com', 'trendyol.com', 'joom.com', 'konga.com']) {
      expect(carriersOfAddress(`help@${domain}`), domain).toEqual([]);
    }
    expect(carriersNamed('Walmart')).toEqual([]);
    // Its delivery arm on a site of its own still writes as the carrier.
    expect(carriersOfAddress('noreply@trendyolexpress.com')).toEqual(['trendyol-express']);
    const read = async (line: string) => {
      const mail = await readInboundMail(new TextEncoder().encode(['MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8',
        'From: Walmart <help@walmart.com>', 'Subject: Shipped: your order', '', line].join('\r\n')));
      const reading = mailReading(mail);
      return { label: reading.label, numbers: trackingNumbersInText(readText(mail, reading), reading.carriers).map(({ normalized, match }) => `${normalized} ${match.carrier}`) };
    };
    expect(await read('Tracking number: 1Z999AA10123456784')).toEqual({ label: 'Walmart', numbers: ['1Z999AA10123456784 ups'] });
    // Its own delivery is read from the link it gives.
    expect(await read('Track it: https://www.walmart.com/tracking?tracking_id=55512345678901234567'))
      .toEqual({ label: 'Walmart', numbers: ['55512345678901234567 walmart'] });
  });

  it('reads a parcel from the tracking link on a shop\'s own site, whatever the email\'s subject says, and none from its other links', async () => {
    const read = async (from: string, subject: string, link: string) => {
      const mail = await readInboundMail(new TextEncoder().encode(['MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8',
        `From: ${from}`, `Subject: ${subject}`, '', `See it here: ${link}`].join('\r\n')));
      const reading = mailReading(mail);
      return { label: reading.label, numbers: trackingNumbersInText(readText(mail, reading), reading.carriers).map(({ normalized, match }) => `${normalized} ${match.carrier}`) };
    };
    // Subjects with no word for a parcel: such an email is read for its tracking links alone.
    expect(await read('Walmart <help@walmart.com>', 'Arrives today: household items', 'https://www.walmart.com/tracking?tracking_id=55512345678901234567'))
      .toEqual({ label: 'Walmart', numbers: ['55512345678901234567 walmart'] });
    expect(await read('Trendyol <siparis@trendyol.com>', 'Kargon bugun geliyor', 'https://kargotakip.trendyol.com/?orderNumber=7330012345678901'))
      .toEqual({ label: 'Trendyol', numbers: ['7330012345678901 trendyol-express'] });
    for (const link of ['https://www.walmart.com/ip/Example-Item/55512345678901234567', 'https://www.walmart.com/orders/200012345678901']) {
      expect(carriersOfLink(link), link).toEqual([]);
      expect(await read('Walmart <help@walmart.com>', 'Rollbacks of the week', link), link).toEqual({ label: 'Walmart', numbers: [] });
    }
  });

  it('takes a person writing from free mail that shares a carrier\'s domain or name for no carrier', async () => {
    for (const domain of ['web.de', 'yandex.ru', 'laposte.net', 'post.cz', 'post.sk', 'post.com', 'skynet.be']) {
      expect(carriersOfAddress(`alex@${domain}`)).toEqual([]);
    }
    // A carrier's mail from a host under it still is the carrier's.
    expect(carriersOfAddress('noreply@delivery.yandex.ru')).toEqual(['yandex-delivery']);
    // The person's parcel is named after them, and its number after no carrier.
    const text = 'Hallo, hier die Sendungsnummer: 123456789012\nGruss Alex';
    const mail = await readInboundMail(new TextEncoder().encode(['MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8',
      'From: Alex <alex@web.de>', 'Subject: Sendungsnummer', '', ...text.split('\n')].join('\r\n')));
    const carriers = carriersOfAddress(mail.origin);
    expect(carriers.length ? shopNamedIn(mail.subject, mail.text, carrierNames(carriers)) : mail.sender).toBe('Alex');
    expect(trackingNumbersInText(mail.text, carriers)[0]?.match.carrier).toBe('unknown');
  });

  it('takes a name across endings as one company\'s, not a word several posts or a government write under', () => {
    expect(carriersOfAddress('noreply@jtexpress.my').some((id) => id.startsWith('j-and-t'))).toBe(true);
    expect(carriersOfAddress('noreply@royalmail.co.uk')).toEqual(expect.arrayContaining(['royal-mail']));
    expect(carriersOfAddress('info@post.ee')).toEqual([]);
    expect(carriersOfAddress('info@ems.fr')).toEqual([]);
    expect(carriersOfAddress('info@hacienda.gob.mx')).toEqual([]);
  });

  it('takes a help desk a carrier keeps its help pages on for no carrier, as a shop answers from it too', async () => {
    for (const desk of ['zendesk.com', 'freshdesk.com']) {
      expect(carriersOfAddress(`support@example-shop.${desk}`)).toEqual([]);
      expect(carriersOfLink(`https://example-shop.${desk}/hc/en-us`)).toEqual([]);
    }
    // A shop's support reply is signed by whoever answers, who is no shop: its parcel takes no name from them.
    const text = 'Hi, your order has shipped. Tracking number: 1Z999AA10123456784\nKind regards, Alex';
    const mail = await readInboundMail(new TextEncoder().encode(['MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8',
      'From: Alex <support@example-shop.zendesk.com>', 'Subject: Re: Shipping information', '', ...text.split('\n')].join('\r\n')));
    const reading = mailReading(mail);
    expect(reading.carriers).toEqual([]);
    expect(reading.label).toBe('');
    expect(trackingNumbersInText(readText(mail, reading), reading.carriers)[0]?.match.carrier).toBe('ups');
    // The account's list of emails names the desk, never them.
    expect(loggedSender(mail, reading.label)).toBe('example-shop');
    expect(helpDeskShop('support@zendesk.com')).toBe('zendesk.com');
    expect(helpDeskShop('support@example-shop.com')).toBeNull();
  });

  it('takes a common word a carrier\'s site is named after for that carrier on its own domain only', () => {
    expect(carriersOfAddress('noreply@courier.gr')).toEqual(['courier-center']);
    expect(carriersOfAddress('noreply@notifications.courier.com')).toEqual([]);
    expect(carriersOfAddress('noreply@onlog.app.br')).toEqual(['onlog-express']);
    expect(carriersOfAddress('noreply@example.app.br')).toEqual([]);
  });

  it('names the carriers as their emails do', () => {
    expect(carrierNames(['dhl-express'])).toContain('DHL Express');
  });
});

describe('the carriers that go by the name of an address\'s domain', () => {
  it('knows a carrier by its other name, and takes no common word, person or shop for one', () => {
    expect(carriersOfAddress('noreply@tof.de')).toEqual([]);
    expect(carriersOfDomainName('noreply@tof.de')).toEqual(['trans-o-flex']);
    expect(carriersOfDomainName('noreply@mail.tof.de')).toEqual(['trans-o-flex']);
    for (const address of ['x@express.com', 'x@web.app', 'x@skynet.be', 'orders@example-shop.com', 'alex@gmail.com', 'nobody', '']) {
      expect(carriersOfDomainName(address), address).toEqual([]);
    }
  });

  it('names the parcel after the shop the carrier calls its customer, once the numbers are the carrier\'s', async () => {
    const reading = async (from: string, link: string) => {
      const mail = await readInboundMail(new TextEncoder().encode(['MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8',
        `From: ${from}`, 'Subject: Ihre Sendung ist unterwegs', '', 'Guten Tag,', '',
        'unser Kunde *Example Shop* hat uns einen Transport folgender Sendung an Sie angekündigt:', '', link].join('\r\n')));
      return mailReading(mail);
    };
    const theirs = 'https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=1234567890&zip=10115&streetno=1';
    expect(await reading('noreply@tof.de', theirs)).toMatchObject({ carriers: ['trans-o-flex'], label: 'Example Shop' });
    expect(await reading('Kundenservice <info@tof.de>', theirs)).toMatchObject({ carriers: ['trans-o-flex'], label: 'Example Shop' });
    // A shop on such a domain that signs with its own name keeps it, also for the parcels that carrier brings.
    const shipped = await readInboundMail(new TextEncoder().encode(['MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8',
      'From: Example Shop <orders@tof.example>', 'Subject: Your order has shipped', '', theirs].join('\r\n')));
    expect(mailReading(shipped)).toMatchObject({ carriers: [], label: 'Example Shop' });
    // Another company on such a domain keeps its name for the parcels other carriers bring.
    expect(await reading('TOF Example <orders@tof.example>', 'https://www.ups.com/track?tracknum=1Z999AA10123456784'))
      .toMatchObject({ carriers: [], label: 'TOF Example' });
  });
});

describe('the carriers a link leads to the site of', () => {
  it('names the carrier of its host, and none for a shop', () => {
    expect(carriersOfLink('https://www.airmee.com/en/parcel/X7K2P9')).toEqual(['airmee']);
    expect(carriersOfLink('https://shop.example/track/X7K2P9')).toEqual([]);
    // An app's deep link, "shop.app.link", is no carrier's, though a carrier's site is under Brazil's "app.br".
    expect(carriersOfLink('https://shop-example.app.link/AbCdEfGh')).toEqual([]);
    expect(carriersOfLink('https://onlog.app.br/rastreio/AA4829175036')).toEqual(['onlog-express']);
    expect(carriersOfLink('not a link')).toEqual([]);
  });
});

describe('the carriers that give a short code only beside their name, named in a text', () => {
  it('reads a name or an alias written whole, however its words are joined', () => {
    expect(shortCodeCarriersNamed('Your Airmee delivery is on its way')).toEqual(['airmee']);
    expect(shortCodeCarriersNamed('AIRMEE tracking number')).toEqual(['airmee']);
    expect(shortCodeCarriersNamed('Delivered by trans o flex')).toEqual(['trans-o-flex']);
    expect(shortCodeCarriersNamed('Delivered by transoflex')).toEqual(['trans-o-flex']);
    expect(shortCodeCarriersNamed('Airmee or trans-o-flex')).toEqual(['airmee', 'trans-o-flex']);
  });

  it('reads a short name only in its own capitals, and no name inside a word', () => {
    expect(shortCodeCarriersNamed('Shipped with TOF')).toEqual(['trans-o-flex']);
    expect(shortCodeCarriersNamed('Tof dat je bij ons bestelde')).toEqual([]);
    expect(shortCodeCarriersNamed('Airmeet the team')).toEqual([]);
    expect(shortCodeCarriersNamed('Royal Mail tracking number')).toEqual([]);
  });
});

