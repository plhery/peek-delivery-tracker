import { describe, expect, it, vi } from 'vitest';
import { trackingNumbersInText } from '../parcelsFromText';
import { carriersOfAddress } from './carrierSender';
import { headerFromAddress, htmlLinks, htmlText, readInboundMail } from './mail';
import { shopNamedIn, shopNameOf } from './shopName';

// Synthetic mails only: example.com senders, UPS's published sample number and made-up numbers in valid shapes.
const UPS = '1Z999AA10123456784';
const POSTAL = 'LX472930165CN';

function mime(headers: Record<string, string>, body: string, type = 'text/plain'): Uint8Array {
  const lines = Object.entries({ 'MIME-Version': '1.0', 'Content-Type': `${type}; charset=utf-8`, ...headers })
    .map(([name, value]) => `${name}: ${value}`);
  return new TextEncoder().encode(`${lines.join('\r\n')}\r\n\r\n${body.replace(/\n/g, '\r\n')}`);
}

function alternative(headers: Record<string, string>, text: string | null, html: string): Uint8Array {
  const parts = [
    ...(text === null ? [] : [`--b\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n${text}`]),
    `--b\r\nContent-Type: text/html; charset=utf-8\r\n\r\n${html}`,
    '--b--',
  ];
  return mime(headers, parts.join('\r\n'), 'multipart/alternative; boundary="b"').slice();
}

describe('reading a forwarded shipping email', () => {
  it('reads the HTML a line per block, with a table row on one line and its links', async () => {
    const mail = await readInboundMail(alternative(
      { From: '"Example Shop" <orders@mail.example-shop.com>', To: 'add+abc@in.example.com', Subject: 'Your order has shipped' },
      null,
      `<html><head><style>p{color:red}</style><title>Shipped</title></head><body>
        <p>Hello Alex,</p><table><tr><td>Tracking&nbsp;number:</td><td><b>${UPS}</b></td></tr></table>
        <a href="https://carrier.example/track?num=${POSTAL}&amp;lang=en">Track it</a>
        <script>var n = "${POSTAL}";</script></body></html>`,
    ));
    expect(mail.sender).toBe('Example Shop');
    expect(mail.text.split('\n')).toContain(`Tracking number: ${UPS}`);
    expect(mail.text).toContain(`https://carrier.example/track?num=${POSTAL}&lang=en`);
    expect(mail.text).not.toContain('var n');
    expect(mail.text).not.toContain('color:red');
    expect(mail.confirmation).toBeNull();
  });

  it('prefers the plain text part, and keeps the HTML\'s links beside it', async () => {
    const mail = await readInboundMail(alternative(
      { From: 'Example Shop <orders@example-shop.com>', Subject: 'Shipped' },
      `Your parcel ${UPS} is on its way.`,
      '<p>Your parcel is on its way.</p><a href="https://carrier.example/t/abc">Track</a>',
    ));
    expect(mail.text).toBe(`Shipped\nYour parcel ${UPS} is on its way.\nhttps://carrier.example/t/abc`);
  });

  it('reads the HTML\'s text when the text part names no parcel and the HTML does', async () => {
    const from = { From: 'Example Shop <orders@example-shop.com>', Subject: 'Shipped' };
    const stub = 'Your email app shows no HTML. Please open this email in your browser.';
    const printed = await readInboundMail(alternative(from, stub, `<p>Your parcel is on its way.</p><p>Tracking number: ${UPS}</p>`));
    expect(printed.text).toBe(`Shipped\nYour parcel is on its way.\nTracking number: ${UPS}`);
    // Neither names one: the text part stays.
    const none = await readInboundMail(alternative(from, stub, '<p>Your parcel is on its way.</p>'));
    expect(none.text).toBe(`Shipped\n${stub}`);
  });

  it('names a sender without a display name by its domain, without the mail system\'s part', async () => {
    const mail = await readInboundMail(mime({ From: 'shipment-tracking@email.example-shop.co.uk', Subject: 'Shipped' }, UPS));
    expect(mail.sender).toBe('example-shop.co.uk');
  });

  it('names a sender whose display name is an address by that address\'s domain, forwarded or not', async () => {
    const block = '---------- Forwarded message ---------\nFrom: no-reply@example-shop.com <no-reply@example-shop.com>\nDate: Fri, 27 Nov 2026';
    const forwarded = await readInboundMail(mime({ From: 'Alex <alex@example.com>', Subject: 'Fwd: Your order has shipped' }, `${block}\n\nTracking: ${UPS}`));
    expect(forwarded.sender).toBe('example-shop.com');
    const direct = await readInboundMail(mime({ From: '"orders@mail.example-shop.com" <bounce@mailer.example.net>', Subject: 'Shipped' }, UPS));
    expect(direct.sender).toBe('example-shop.com');
    const named = await readInboundMail(mime({ From: '"Example Shop (orders@example-shop.com)" <orders@example-shop.com>', Subject: 'Shipped' }, UPS));
    expect(named.sender).toBe('Example Shop (orders@example-shop.com)');
  });

  it('leaves the one letter a mail system puts before the shop\'s domain out of its name, never a domain\'s own part', async () => {
    for (const [from, sender] of [
      ['go@t.example-shop.com', 'example-shop.com'],
      ['go@e1.mail.example-shop.co.uk', 'example-shop.co.uk'],
      ['orders@x.com', 'x.com'],
      ['orders@post.co.uk', 'post.co.uk'],
    ]) expect((await readInboundMail(mime({ From: from!, Subject: 'Shipped' }, UPS))).sender).toBe(sender);
  });

  it('names a sender whose display name is only a role by its domain, forwarded or not', async () => {
    const block = '---------- Forwarded message ---------\nFrom: Customer Support <support@mail.example-shop.com>\nDate: Fri, 27 Nov 2026';
    const forwarded = await readInboundMail(mime({ From: 'Alex <alex@example.com>', Subject: 'Fwd: Your order has shipped' }, `${block}\n\nTracking: ${UPS}`));
    expect([forwarded.sender, shopNameOf(forwarded.sender, forwarded.origin, forwarded.text)]).toEqual(['example-shop.com', 'example-shop.com']);
    const thanked = await readInboundMail(mime({ From: 'Shipping Notifications <no-reply@example-shop.com>', Subject: 'Shipped' }, `Thank you for shopping at Example Shop.\nTracking: ${UPS}`));
    expect(shopNameOf(thanked.sender, thanked.origin, thanked.text)).toBe('Example Shop');
    const own = await readInboundMail(mime({ From: 'Example Support <support@example.com>', Subject: 'Shipped' }, UPS));
    expect(own.sender).toBe('Example Support');
  });

  it.each([
    ['Gmail', 'Fwd: Your order has shipped', '---------- Forwarded message ---------\nFrom: Example Shop <orders@example-shop.com>\nDate: Mon, 2 Nov 2026'],
    ['Gmail\'s plain text, its name in bold', 'Fwd: Your order has shipped', '---------- Forwarded message ---------\nFrom: *Example Shop* <orders@example-shop.com>\nDate: Mon, 2 Nov 2026'],
    ['Apple Mail', 'Fwd: Shipped', 'Begin forwarded message:\n\nFrom: "Example Shop" <orders@example-shop.com>\nSubject: Shipped'],
    ['Yahoo\'s app, its headers on one line', 'Fw: Shipped', '  ----- Forwarded Message ----- From: "Example Shop" <orders@example-shop.com> To: "alex@example.com" <alex@example.com> Cc:  Sent: Mon, Nov 2, 2026 at 10:00 Subject: Shipped   Your order'],
    ['Yahoo\'s app in French, its lines wrapped', 'Tr : Expédié', '----- Message transféré ----- De : "Example Shop" <orders@example-shop.com>\nÀ : "alex@example.com" <alex@example.com>\nObjet : Expédié'],
    ['Outlook in French', 'TR: Expédié', '________________________________\nDe : Example Shop <orders@example-shop.com>\nEnvoyé : lundi'],
    ['Outlook in German', 'WG: Versendet', 'Von: Example Shop [mailto:orders@example-shop.com]\nGesendet: Montag'],
    ['Outlook in Swedish', 'VB: Skickat', '________________________________\nFrån: Example Shop <orders@example-shop.com>\nSkickat: måndag 2 november 2026 10:00\nTill: alex@example.com <alex@example.com>\nÄmne: Skickat'],
    ['Outlook in Finnish', 'VL: Lähetetty', '________________________________\nLähettäjä: Example Shop <orders@example-shop.com>\nLähetetty: maanantai 2. marraskuuta 2026 10.00\nVastaanottaja: alex@example.com <alex@example.com>\nAihe: Lähetetty'],
  ])('labels a message forwarded by hand in %s with the shop that wrote it', async (_, subject, block) => {
    const mail = await readInboundMail(mime({ From: 'Alex <alex@example.com>', Subject: subject }, `See below\n\n${block}\n\nTracking: ${UPS}`));
    expect(mail.sender).toBe('Example Shop');
    expect(mail).toMatchObject({ forwardedByHand: true, sentAt: null });
  });

  it.each(['orders@example-shop.com', 'Example Shop', 'Example Shop [mailto:orders@example-shop.com]'])(
    'never takes the To beside a forward\'s marker for the address of its From, %s', async (from) => {
      const block = `----- Forwarded Message ----- From: ${from} To: "alex@example.org" <alex@example.org> Sent: Mon, Nov 2, 2026 at 10:00 Subject: Shipped`;
      const mail = await readInboundMail(mime({ From: 'Alex <alex@example.com>', Subject: 'Fw: Shipped' }, `${block}\n\nTracking: ${UPS}`));
      expect([mail.sender, mail.origin]).toEqual(['Alex', 'alex@example.com']);
    });

  it('keeps when an email was sent, unless it was forwarded by hand', async () => {
    const dated = async (headers: Record<string, string>, body = UPS) => {
      const { sentAt, forwardedByHand } = await readInboundMail(mime({ From: 'Example Shop <orders@example-shop.com>', Subject: 'Shipped', ...headers }, body));
      return [sentAt, forwardedByHand];
    };
    expect(await dated({ Date: 'Tue, 01 Dec 2026 09:29:40 +0100' })).toEqual(['2026-12-01T08:29:40.000Z', false]);
    expect(await dated({})).toEqual([null, false]);
    expect(await dated({ Date: 'soon' })).toEqual([null, false]);
    expect(await dated({ Date: 'Tue, 01 Dec 2026 09:29:40 +0100', Subject: 'Fwd: Shipped' })).toEqual([null, true]);
    // A forward under the email's own subject, opened by a line with its date and sender.
    expect(await dated({ From: 'alex@example.com', Date: 'Tue, 01 Dec 2026 09:29:40 +0100' }, `22.11.2026 17:43:04 Example Shop <orders@example-shop.com>:\n\n${UPS}`))
      .toEqual([null, true]);
  });

  it.each([
    ['Apple Mail in Dutch', 'Doorst: Onderweg',
      'Begin doorgestuurd bericht:\n\nVan: Sam <sam@example.org>\nDatum: 2 november 2026\nAan: Alex <alex@example.com>\nOnderwerp: Doorst: Onderweg\n\nZie hieronder\n\nBegin doorgestuurd bericht:\n\nVan: "Example Shop" <orders@example-shop.com>\nDatum: 1 november 2026\nAan: Sam <sam@example.org>\nOnderwerp: Onderweg'],
    ['Gmail', 'Fwd: Fwd: Shipped',
      '---------- Forwarded message ---------\nFrom: Sam <sam@example.org>\nDate: Mon, 2 Nov 2026\nSubject: Fwd: Shipped\nTo: Alex <alex@example.com>\n\n---------- Forwarded message ---------\nFrom: Example Shop <orders@example-shop.com>\nDate: Sun, 1 Nov 2026\nSubject: Shipped'],
    ['Yahoo\'s app', 'Fw: Fw: Shipped',
      '----- Forwarded Message ----- From: "Sam" <sam@example.org> To: "alex@example.com" <alex@example.com> Sent: Mon, Nov 2, 2026 at 10:00 Subject: Fw: Shipped   ----- Forwarded Message ----- From: "Example Shop" <orders@example-shop.com> To: "sam@example.org" <sam@example.org> Sent: Sun, Nov 1, 2026 at 10:00 Subject: Shipped'],
  ])('labels a forward of a forward in %s with the shop below the first forwarder', async (_, subject, block) => {
    const mail = await readInboundMail(mime({ From: 'Alex <alex@example.com>', Subject: subject }, `See below\n\n${block}\n\nTracking: ${UPS}`));
    expect(mail.sender).toBe('Example Shop');
    expect(mail.origin).toBe('orders@example-shop.com');
  });

  it('keeps the first forwarder of a forward when nobody is named below them', async () => {
    const mail = await readInboundMail(mime(
      { From: 'Alex <alex@example.com>', Subject: 'Fwd: Fwd: Shipped' },
      `---------- Forwarded message ---------\nFrom: Sam <sam@example.org>\nSubject: Fwd: Shipped\n\nTracking: ${UPS}`,
    ));
    expect(mail.sender).toBe('Sam');
  });

  it.each([
    ['Gmail', 'Fwd: Shipped', 'On Sat, Dec 19, 2026 at 9:52 PM Example Shop <notice@example-shop.com> wrote:'],
    ['Gmail, wrapped', 'Fwd: Shipped', 'On Sat, Dec 19, 2026 at 9:52 PM Example Shop <notice@example-shop.com>\nwrote:'],
    ['a phone app', 'Fw: Shipped', 'Sent from my phone.\n\n-------- Original Message --------\nOn Saturday, 19/12/26 at 21:52, Example Shop <notice@example-shop.com> wrote:'],
    ['Yahoo', 'Fw: Shipped', 'On Saturday, December 19, 2026, 09:52:00 PM GMT+1, Example Shop <notice@example-shop.com> wrote:'],
    ['French', 'TR: Expédié', 'Le sam. 19 déc. 2026 à 21:52, Example Shop <notice@example-shop.com> a écrit :'],
    ['German', 'WG: Versendet', 'Am Sa., 19. Dez. 2026 um 21:52 Uhr schrieb Example Shop <notice@example-shop.com>:'],
    ['Spanish', 'RV: Enviado', 'El sáb, 19 dic 2026 a las 21:52, Example Shop (<notice@example-shop.com>) escribió:'],
    ['Dutch', 'Doorst: Onderweg', 'Op za 19 dec. 2026 om 21:52 schreef Example Shop <notice@example-shop.com>:'],
    ['English, with a note in brackets after its name', 'Fwd: Shipped', 'On Sat, Dec 19, 2026 at 9:52 PM Example Shop (Do Not Reply) <notice@example-shop.com> wrote:'],
  ])('labels a message forwarded by hand in %s under a quote line, with no From line, with the shop that wrote it', async (_, subject, quote) => {
    const mail = await readInboundMail(mime({ From: 'Alex <alex@example.com>', Subject: subject }, `${quote}\n\n> Your parcel ${UPS} is on its way.`));
    expect(mail.sender).toBe('Example Shop');
    expect(mail.origin).toBe('notice@example-shop.com');
  });

  it.each([
    ['names the forwarder', 'Fwd: Shipped', 'On Sat, Dec 19, 2026 at 9:52 PM Alex <ALEX@example.com> wrote:'],
    ['is a reply\'s', 'Re: Shipped', 'On Sat, Dec 19, 2026 at 9:52 PM Example Shop <notice@example-shop.com> wrote:'],
    ['has no verb', 'Fwd: Shipped', 'On Sat, Dec 19, 2026 at 9:52 PM Example Shop <notice@example-shop.com>:'],
  ])('keeps the From\'s name when a quote line %s', async (_, subject, quote) => {
    const mail = await readInboundMail(mime({ From: 'Alex <alex@example.com>', Subject: subject }, `${quote}\n\n> Your parcel ${UPS} is on its way.`));
    expect(mail.sender).toBe('Alex');
  });

  it.each([
    ['on a 24-hour clock', '01.11.2026 09:15:42'],
    ['on a 12-hour clock', '11/01/2026 9:15:42 PM'],
    ['on a 12-hour clock without seconds', '11/01/2026 9:15 a.m.'],
    ['with its month in English letters', 'Nov 1, 2026 09:15:42'],
    ['with its month in English letters, on a 12-hour clock', 'Nov 1, 2026 9:15:42\u202fPM'],
    ['with its month in British letters', '1 Nov 2026 09:15:42'],
    ['with its month in French letters', '1 déc. 2026 09:15:42'],
    ['with its month in Danish letters', '1. dec. 2026 09:15:42'],
    ['with its month in Brazilian letters', '1 de dez. de 2026 09:15:42'],
    ['with its month in Russian letters', '1 дек. 2026 г. 09:15:42'],
    ['in Chinese', '2026年11月1日 09:15:42'],
    ['in Japanese', '2026/11/01 09:15:42'],
    ['as software writes it', '2026-11-01T09:15:42Z'],
    ['as software writes it, to the millisecond', '2026-11-01T09:15:42.000Z'],
    ['as software writes it, with its zone', '2026-11-01T09:15:42+01:00'],
    ['with its zone after a space', '2026-11-01 09:15:42 +0100'],
  ])('labels a message forwarded whole under its own subject with the sender on its opening dated line %s', async (_, stamp) => {
    const mail = await readInboundMail(mime(
      { From: 'Alex Example <alex@example.com>', Subject: 'Alex: Parcel 1234: at the sorting centre' },
      `${stamp} Example Shop <notice@mail.example-shop.com>:\n\n\nYour parcel ${UPS} is at the sorting centre.`,
    ));
    expect(mail.sender).toBe('Example Shop');
    expect(mail.origin).toBe('notice@mail.example-shop.com');
    expect(mail.from).toBe('alex@example.com');
  });

  it('reads a dated line that gives its sender\'s address alone, under the forwarder\'s sign-off', async () => {
    const mail = await readInboundMail(mime(
      { From: 'Alex Example <someone@example.net>', Subject: 'Fwd: Alex Example: Example Express shipment notice' },
      `Regards\n\nAlex Example\n\n01.11.2026 09:15:42 notice@example-express.com:\n\nYour shipment ${UPS} arrives tomorrow.`,
    ));
    expect(mail.origin).toBe('notice@example-express.com');
    expect(mail.sender).toBe('example-express.com');
    expect(mail.from).toBe('someone@example.net');
  });

  it.each([
    ['further down the message', `Your parcel ${UPS} is on its way.\nThanks for your order.\nSee you soon.\n01.11.2026 09:15 Example Shop <notice@example-shop.com>:`],
    ['with the forwarder\'s own address', `2026-11-01 09:15 Alex Example <ALEX@example.com>:\nYour parcel ${UPS} is on its way.`],
    ['with the forwarder\'s own address alone', `2026-11-01 09:15 ALEX@example.com:\nYour parcel ${UPS} is on its way.`],
    ['as software writes it, with the forwarder\'s own address', `2026-11-01T09:15:42Z Alex Example <ALEX@example.com>:\nYour parcel ${UPS} is on its way.`],
    ['without a time', `01.11.2026 Example Shop <notice@example-shop.com>:\nYour parcel ${UPS} is on its way.`],
  ])('keeps the From\'s name for a dated sender line %s', async (_, body) => {
    const mail = await readInboundMail(mime({ From: 'Alex Example <alex@example.com>', Subject: 'Your parcel' }, body));
    expect(mail.sender).toBe('Alex Example');
  });

  describe('the reader\'s own message to a Peek address', () => {
    const inbox = (address: string) => address.endsWith('@in.example.com');
    const own = (headers: Record<string, string>, body = `GLS\n${UPS}`) => readInboundMail(mime({
      From: '"info@example-design.test" <info@example-design.test>', To: 'add+abcdefghijklmnop@in.example.com', Subject: 'Status', ...headers,
    }, body), inbox);

    it.each([
      ['iPhone Mail', { 'X-Mailer': 'iPhone Mail (22A100)' }],
      ['Outlook', { 'X-Mailer': 'Microsoft Outlook 16.0' }],
      ['Thunderbird', { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Thunderbird/128.5.0' }],
      ['Gmail, whose web page and apps name no mail app', { 'Message-ID': '<CAexample7Qk2Wm9Lr4Tz8Vb3Nc6Hd1Jf5Gs0Xp2Ye9Ua4@mail.gmail.com>' }],
      ['a forward\'s subject, with no other sender found', { Subject: 'Fwd: Your shipment' }],
    ])('is the reader\'s when written in %s', async (_, headers) => {
      const mail = await own(headers);
      expect(mail.byReader).toBe(true);
      expect(mail.sender).toBe('example-design.test');
    });

    it('is a shop\'s when its mailing tool wrote it, when it went to another address, or when it names its sender', async () => {
      expect((await own({ 'X-Mailer': 'PHPMailer 6.9.1' })).byReader).toBe(false);
      expect((await own({ 'Message-ID': '<0100019b2c4e7a51-example@email.amazonses.com>' })).byReader).toBe(false);
      expect((await own({ 'Message-ID': '<CAexample7Qk2Wm9Lr4@mail.gmail.com>', To: 'alex@example.com' })).byReader).toBe(false);
      expect((await own({ 'X-Mailer': 'iPhone Mail (22A100)', To: 'alex@example.com' })).byReader).toBe(false);
      expect((await own({ 'X-Mailer': 'iPhone Mail (22A100)', To: 'alex@example.com', Cc: 'add+abcdefghijklmnop@in.example.com' })).byReader).toBe(true);
      const forwarded = await own(
        { 'X-Mailer': 'iPhone Mail (22A100)', Subject: 'Fwd: Shipped' },
        `Begin forwarded message:\n\nFrom: "Example Shop" <orders@example-shop.com>\nSubject: Shipped\n\nTracking: ${UPS}`,
      );
      expect([forwarded.byReader, forwarded.sender]).toEqual([false, 'Example Shop']);
      const unknown = await readInboundMail(mime({ From: 'info@example-design.test', To: 'add+abcdefghijklmnop@in.example.com', 'X-Mailer': 'iPhone Mail (22A100)' }, UPS));
      expect(unknown.byReader).toBe(false);
    });

    it('is the reader\'s when it comes from a mail service\'s address, or gives numbers under a subject that says nothing', async () => {
      expect((await own({ From: 'Alex Example <alex.example@outlook.com>' })).byReader).toBe(true);
      expect((await own({ Subject: '' }, UPS)).byReader).toBe(true);
      expect((await own({ Subject: '', To: 'alex@example.com' }, UPS)).byReader).toBe(false);
    });

    it('is the reader\'s when the mailbox that forwards to Peek by a rule wrote it, and only then', async () => {
      const ruled = (headers: Record<string, string>, body = `Here it is: ${UPS}`) => readInboundMail(mime({
        From: '"Alex Example" <Alex@example.com>', To: 'sam@example.org, kim@example.net', Subject: 'Re: Your order',
        'X-Forwarded-To': 'add+abcdefghijklmnop@in.example.com', 'X-Forwarded-For': 'alex@example.com add+abcdefghijklmnop@in.example.com', ...headers,
      }, body), inbox);
      expect(await ruled({})).toMatchObject({ byReader: true, sender: 'Alex Example' });
      expect((await ruled({ From: '"Sam Example" <sam@example.org>' })).byReader).toBe(false);
      expect((await ruled({ From: '"Example Shop" <orders@example-shop.com>' })).byReader).toBe(false);
      expect((await ruled({ 'X-Forwarded-For': 'kim@example.net add+abcdefghijklmnop@in.example.com' })).byReader).toBe(false);
      const forwarded = await ruled(
        { Subject: 'Fwd: Shipped' },
        `---------- Forwarded message ---------\nFrom: Example Shop <orders@example-shop.com>\nSubject: Shipped\n\nTracking: ${UPS}`,
      );
      expect([forwarded.byReader, forwarded.sender]).toEqual([false, 'Example Shop']);
    });
  });

  describe('an email the reader sent to Peek by hand', () => {
    const inbox = (address: string) => address.endsWith('@in.example.com');
    const by = async (headers: Record<string, string>, body = `From: Example Shop <orders@example-shop.com>\nTracking: ${UPS}`) => {
      const { forwardedByHand, sentByHand } = await readInboundMail(mime({
        From: 'Alex Example <alex@example.com>', To: 'add+abcdefghijklmnop@in.example.com', Subject: 'Fwd: Shipped', ...headers,
      }, body), inbox);
      return [forwardedByHand, sentByHand];
    };

    it('is one they forward or write to their Peek address', async () => {
      expect(await by({})).toEqual([true, true]);
      expect(await by({ 'Auto-Submitted': 'no' })).toEqual([true, true]);
      expect(await by({ Subject: '' }, UPS)).toEqual([true, true]);
    });

    it.each([
      ['Outlook\'s, which forwards as a person does', { 'Auto-Submitted': 'auto-generated', 'X-MS-Exchange-Inbox-Rules-Loop': 'alex@example.com' }],
      ['a mail service\'s that says only that it did so by itself', { 'Auto-Submitted': 'auto-replied (forwarded)' }],
      ['Gmail\'s, of an email someone had forwarded to the reader', { To: 'alex@example.com', 'X-Forwarded-For': 'alex@example.com add+abcdefghijklmnop@in.example.com' }],
      ['one of an email that was not written to Peek', { To: 'alex@example.com' }],
    ])('is none a rule sent on: %s', async (_, headers) => {
      expect(await by(headers)).toEqual([true, false]);
    });

    it('is none a shop sends to the reader\'s Peek address itself', async () => {
      expect(await by({ From: 'Example Shop <orders@example-shop.com>', Subject: 'Shipped' }, `Tracking: ${UPS}`)).toEqual([false, false]);
    });
  });

  describe('an email that hands Peek its numbers', () => {
    const inbox = (address: string) => address.endsWith('@in.example.com');
    const S10 = ['RR123456785CL', 'RR987654326CL', 'RR555666773CL'];
    const handed = async (headers: Record<string, string>, body: string) => (await readInboundMail(mime({
      From: 'Sam Example <sam@example-company.test>', To: 'add+abcdefghijklmnop@in.example.com', Subject: 'Good news from Example', ...headers,
    }, body), inbox)).numbersHanded;

    it.each(['', 'Fwd: ', 'VB:', 'Re: Fwd:', '(no subject)', '(No Subject)', 'Fwd: (no subject)', '(kein Betreff)', '(sans objet)', '(pas d\'objet)',
      '(nessun oggetto)', '(sin asunto)', '(sem assunto)', '(geen onderwerp)', '(brak tematu)', '(без темы)', '(无主题)', '(inget ämne)', '...',
      S10[0]!, `Fwd: ${UPS}`])('is one whose subject is %j', async (subject) => {
      expect(await handed({ Subject: subject }, 'Hello, here it is')).toBe(true);
    });

    it('is one whose text opens with a number alone, or several on its line', async () => {
      expect(await handed({}, `${S10.join('\n')}\n\nSam Example\nExample Company`)).toBe(true);
      expect(await handed({}, `\n${S10[0]}, ${S10[1]}\nThanks`)).toBe(true);
    });

    it('is one a reader types to their Peek address, and none they forward', async () => {
      const typed = { From: 'Sam Example <sam.example@hotmail.com>', Subject: 'hello' };
      expect(await handed(typed, `Can you follow ${S10[0]} please?`)).toBe(true);
      expect(await handed({ 'X-Mailer': 'iPhone Mail (22A100)', Subject: 'hello' }, `Can you follow ${S10[0]} please?`)).toBe(true);
      for (const mark of ['Fwd', 'VB', 'VL', 'SV']) expect(await handed({ ...typed, Subject: `${mark}: Big sale` }, `Big sale\n${S10[0]}`), mark).toBe(false);
      expect(await handed({ ...typed, To: 'sam.example@hotmail.com' }, `Can you follow ${S10[0]} please?`)).toBe(false);
    });

    it('is no newsletter, whose words come first and whose subject says something', async () => {
      expect(await handed({}, `Big sale\n${S10[0]}`)).toBe(false);
      expect(await handed({}, `Code ${S10[0]} until Sunday`)).toBe(false);
      expect(await handed({ Subject: '🎁🎁🎁' }, `Big sale\n${S10[0]}`)).toBe(false);
      expect(await handed({ Subject: '2027' }, 'Happy new year')).toBe(false);
    });
  });

  it('names the sender, not who passed it on, in a display name "<sender> via <them>", "(via <them>)" or "[via <them>]"', async () => {
    for (const [from, sender] of [
      ['"Example Shop via Example Group" <group@example.com>', 'Example Shop'],
      ['"Example Shop (via Alex Example)" <alex@example.com>', 'Example Shop'],
      ['"InPost (via Alex Example)" <alex@example.com>', 'InPost'],
      ['"Example Shop [via Relay]" <k2q9r7x2@relay.example>', 'Example Shop'],
      ['"Via Example" <orders@via-example.com>', 'Via Example'],
      ['"Example Viaduct Shop" <orders@example.com>', 'Example Viaduct Shop'],
    ]) expect((await readInboundMail(mime({ From: from, Subject: 'Shipped' }, UPS))).sender).toBe(sender);
  });

  it('leaves out of the sender\'s name the note that nobody reads answers', async () => {
    for (const [name, sender] of [
      ['Example & Shop (Do Not Reply)', 'Example & Shop'],
      ['Example Shop [no-reply]', 'Example Shop'],
      ['Example Shop - Please do not reply', 'Example Shop'],
      ['Example Shop NoReply', 'Example Shop'],
      ['Do not reply - Example Shop', 'Example Shop'],
      ['(No Reply) Example Shop', 'Example Shop'],
      ['Example Shop (bitte nicht antworten)', 'Example Shop'],
      ['Example Shop (ne pas répondre)', 'Example Shop'],
      ['Example Shop – Não responder', 'Example Shop'],
      ['Example Shop (не отвечать)', 'Example Shop'],
      ['Customer Support (Do Not Reply)', 'example-shop.com'],
      ['Do Not Reply', 'example-shop.com'],
      ['(No-Reply)', 'example-shop.com'],
      ['Please do not reply', 'example-shop.com'],
      ['No Reply Needed Cards', 'Needed Cards'],
      ['Casino Reply', 'Casino Reply'],
      ['Reply Shop', 'Reply Shop'],
    ]) expect((await readInboundMail(mime({ From: `"${name}" <no-reply@mail.example-shop.com>`, Subject: 'Shipped' }, UPS))).sender).toBe(sender);
  });

  it('reads the sender an alias service writes into its display name', async () => {
    const read = async (from: string, subject = 'Shipped', body = UPS) => {
      const mail = await readInboundMail(mime({ From: from, To: 'alex@example.net', Subject: subject }, body));
      return [mail.sender, mail.origin];
    };
    expect(await read('"Example Shop - orders(a)example-shop.com" <orders_at_example-shop_com_k2q9@alias.example>'))
      .toEqual(['Example Shop', 'orders@example-shop.com']);
    expect(await read('"EXAMPLE STORE - support(a)mail.example-shop.co" <r7x2@alias.example>')).toEqual(['EXAMPLE STORE', 'support@mail.example-shop.co']);
    expect(await read('"noreply(a)example-shop.com" <r7x2@alias.example>')).toEqual(['example-shop.com', 'noreply@example-shop.com']);
    expect(await read(`"Example Shop 'deals at news.example-shop.com'" <alias+deals=news.example-shop.com@relay.example>`))
      .toEqual(['Example Shop', 'deals@news.example-shop.com']);
    expect(await read(`"'orders at example-shop.com'" <r7x2@relay.example>`)).toEqual(['example-shop.com', 'orders@example-shop.com']);
    expect(await read('"Alex Example" <alex@example.net>', 'Fwd: Shipped',
      `---------- Forwarded message ---------\nFrom: Example Shop - orders(a)example-shop.com <r7x2@alias.example>\nSubject: Shipped\n\n${UPS}`))
      .toEqual(['Example Shop', 'orders@example-shop.com']);
    expect(await read('"Example Shop <orders@example-shop.com> [via Relay]" <k2q9r7x2@relay.example>')).toEqual(['Example Shop', 'orders@example-shop.com']);
    expect(await read('"Orders@mail.example-shop.com [via Relay]" <k2q9r7x2@relay.example>')).toEqual(['example-shop.com', 'orders@mail.example-shop.com']);
    // The same, under the line a mail app opens a forwarded message with.
    for (const [written, sender] of [['orders@example-shop.com', 'example-shop.com'], ['Example Shop <orders@example-shop.com>', 'Example Shop']]) {
      expect(await read('"Alex Example" <alex@example.net>', 'Fwd: Shipped',
        `Nov 1, 2026 09:15:42 ${written} [via Relay] <k2q9r7x2@relay.example>:\n\nYour parcel ${UPS} is on its way.`))
        .toEqual([sender, 'orders@example-shop.com']);
    }
    // And under a quote line.
    for (const [written, sender] of [
      ['orders@example-shop.com [via Relay]', 'example-shop.com'],
      ['Example Shop <orders@example-shop.com> [via Relay]', 'Example Shop'],
      ['Example Shop\n<orders@example-shop.com> [via\nRelay]', 'Example Shop'],
      ['Example Shop - orders(a)example-shop.com', 'Example Shop'],
    ]) {
      expect(await read('"Alex Example" <alex@example.net>', 'Fwd: Shipped',
        `On Sat, Dec 19, 2026 at 9:52 PM ${written} <k2q9r7x2@relay.example> wrote:\n\n> Your parcel ${UPS} is on its way.`))
        .toEqual([sender, 'orders@example-shop.com']);
    }
    // A name with a dash, or an address written another way, is the name as it is.
    expect(await read('"Example - Shop" <orders@example-shop.com>')).toEqual(['Example - Shop', 'orders@example-shop.com']);
    expect(await read('"Example Shop - orders(a)example" <orders@example-shop.com>')).toEqual(['Example Shop - orders(a)example', 'orders@example-shop.com']);
    expect(await read(`"Meet us at example-shop.com" <orders@example-shop.com>`)).toEqual(['Meet us at example-shop.com', 'orders@example-shop.com']);
  });

  it('keeps a long sender name within a parcel name\'s 80 characters', async () => {
    const mail = await readInboundMail(mime({ From: `"${'Shop '.repeat(30)}" <a@example.com>`, Subject: 'x' }, UPS));
    expect([...mail.sender].length).toBeLessThanOrEqual(80);
  });

  it('never opens an attachment', async () => {
    const raw = mime({ From: 'Shop <a@example.com>', Subject: 'Invoice' }, [
      '--m\r\nContent-Type: text/plain; charset=utf-8\r\n\r\nYour invoice is attached.',
      `--m\r\nContent-Type: text/plain; name="label.txt"\r\nContent-Disposition: attachment; filename="label.txt"\r\n\r\n${UPS}`,
      '--m--',
    ].join('\r\n'), 'multipart/mixed; boundary="m"');
    const mail = await readInboundMail(raw);
    expect(mail.text).not.toContain(UPS);
  });
});

describe('the From address in an email\'s header', () => {
  const raw = (text: string) => new TextEncoder().encode(text);

  it('reads the address of the email\'s own From line, and nothing below its header', () => {
    expect(headerFromAddress(raw('Subject: Hi\r\nFrom: Shop <Orders@Shop.example>\r\n\r\nFrom: other@example.com'))).toBe('orders@shop.example');
    expect(headerFromAddress(raw('from:orders@shop.example\n\nbody'))).toBe('orders@shop.example');
    expect(headerFromAddress(raw('From:\r\n "Shop, Inc." <orders@shop.example>\r\n\r\n'))).toBe('orders@shop.example');
    expect(headerFromAddress(raw('X-Original-From: orders@shop.example\r\nReply-To: a@shop.example\r\n\r\nFrom: b@shop.example'))).toBe('');
    expect(headerFromAddress(raw('From: Shop\r\n\r\n'))).toBe('');
  });
});

describe('the numbers a shipping email names', () => {
  const numbers = async (subject: string, html: string) => {
    const mail = await readInboundMail(alternative({ From: 'Example Shop <orders@example-shop.com>', Subject: subject }, null, html));
    return trackingNumbersInText(mail.text).map(({ normalized, match }) => ({ number: normalized, carrier: match.carrier }));
  };

  it('takes no word for a number, though a carrier\'s shape fits it', async () => {
    expect(await numbers('Dispatched: your order', `<p>Order # 302-4571983-2294617</p>
      <p>For additional information on the scope of this notice, please contact our customer service.</p>
      <a href="https://shop.example/help/additional">Help</a>`)).toEqual([]);
  });

  it('takes the number a label names though its shape proves no carrier, and no order or customer number', async () => {
    expect(await numbers('Your order 12345678 has shipped', `<table>
      <tr><td>Order number:</td><td>87654321</td></tr>
      <tr><td>Customer number:</td><td>4455667788</td></tr>
      <tr><td>Tracking Number:</td><td><b>1234567899</b></td></tr></table>
      <p>Questions? Call 044 123 45 67.</p>`)).toEqual([{ number: '1234567899', carrier: 'unknown' }]);
    expect(await numbers('Votre colis arrive', '<p>Votre colis 01234567890123 de Example Shop sera livré demain.</p>'))
      .toEqual([{ number: '01234567890123', carrier: 'unknown' }]);
  });

  it('lists a certain number before a labelled one, each once', async () => {
    expect(await numbers('Shipped', `<p>Sendungsnummer 1234567899</p><p>Tracking number: ${UPS}</p><p>Sendungsnummer: 1234567899</p>`))
      .toEqual([{ number: UPS, carrier: 'ups' }, { number: '1234567899', carrier: 'unknown' }]);
  });

  it('reads past the invisible padding of a preview line', async () => {
    const padding = '&#847;&zwnj;&nbsp;&shy; \u200B&#8199;'.repeat(4000);
    expect((await readInboundMail(mime({}, `<p>On its way${padding}</p>`, 'text/html'))).text.trim()).toBe('On its way');
    expect(await numbers('Your parcel is on its way', `<div style="display:none">On its way${padding}</div><p>Parcel ${POSTAL}</p>`))
      .toEqual([{ number: POSTAL, carrier: expect.any(String) }]);
  });
});

describe('a shop\'s order email forwarded by hand from Gmail', () => {
  // A made-up DPD-shaped number, and a shop's mail system's click-tracking links, each some 420 characters long.
  const DPD = '01234567890123';
  const link = (index: number) => `https://t.email.shop.example/r/?id=h${String(index).padStart(6, '0')}${'a1b2c3d4'.repeat(5)},${'e5f6'.repeat(40)}&p1=${'Q2xpY2s'.repeat(30)}`;
  const nav = ['Nouveautés', 'Femme', 'Homme', 'Enfant', 'Maison', 'Grandes tailles', 'Marques', 'Bons plans', 'Soldes', 'Inspirations'];
  const products = ['Robe portefeuille', 'Pull col rond', 'Jean droit', 'Housse de couette', 'Coussin velours', 'Baskets cuir', 'Sac cabas', 'Écharpe laine'];
  let linked = 0;
  const next = () => link(linked += 1);
  // Gmail writes a link's address after its words in the plain text it makes, as `words <address>`.
  const plain = [
    '---------- Forwarded message ---------',
    'De : Example Mode <noreply@email.shop.example>',
    'Date: lun. 10 nov. 2026 à 09:12',
    'Subject: Votre commande 123456789 a été expédiée',
    'To: <alex@example.com>',
    '',
    '',
    `Voir la version en ligne <${next()}>`,
    `[image: Example Mode] <${next()}>`,
    nav.map((name) => `${name} <${next()}>`).join(' '),
    `[image: Livraison offerte dès 49 €] <${next()}>`,
    'Bonjour Alex,',
    'Bonne nouvelle, votre commande n° 123456789 du 8 novembre a été expédiée.',
    ...products.flatMap((name) => [`[image: ${name}] <${next()}>`, `${name} <${next()}>`, 'Taille : 38 - Quantité : 1']),
    'Votre colis est confié à DPD.',
    `Numéro de suivi : ${DPD}`,
    `Suivre mon colis <${next()}>`,
    ...nav.map((name) => `${name} <${next()}>`),
    'Example Mode, service client.',
  ].join('\n');
  const html = `<div>---------- Forwarded message ---------<br>De : Example Mode &lt;noreply@email.shop.example&gt;</div>
    <div class="gmail_quote"><table>${[...Array(linked)].map((_, index) => `<tr><td><a href="${link(index + 1)}">lien</a></td></tr>`).join('')}
    <tr><td>Numéro de suivi :</td><td>${DPD}</td></tr></table></div>`;

  it('reads the number past the addresses of its links', async () => {
    expect(plain.indexOf(DPD)).toBeGreaterThan(12_000);
    const mail = await readInboundMail(alternative({ From: 'Alex <alex@example.com>', Subject: 'Fwd: Votre commande 123456789 a été expédiée' }, plain, html));
    expect(mail.sender).toBe('Example Mode');
    expect(mail.text.length).toBeLessThanOrEqual(16_000);
    expect(trackingNumbersInText(mail.text).map(({ normalized }) => normalized)).toEqual([DPD]);
  });

  it('reads a link to the carrier\'s site first, after however many of the shop\'s own', async () => {
    const shop = [...Array(80)].map((_, index) => `https://www.shop.example/c/${String(index).padStart(4, '0')}?utm_source=email&utm_medium=x`);
    const tracking = `https://trace.dpd.fr/fr/trace/${DPD}`;
    const forwarded = `Votre colis est en route.\n${shop.map((address) => `Voir <${address}>`).join('\n')}\nSuivre mon colis <${tracking}>`;
    const mail = await readInboundMail(alternative({ From: 'Example Mode <noreply@email.shop.example>', Subject: 'Votre colis est en route' },
      forwarded, `${shop.map((address) => `<a href="${address}">Voir</a>`).join('')}<a href="${tracking}">Suivre mon colis</a>`));
    expect(shop.join('\n').length).toBeGreaterThan(3_000);
    expect(trackingNumbersInText(mail.text).map(({ normalized, match }) => [normalized, match.carrier])).toEqual([[DPD, 'dpd-fr']]);
    // A text without HTML has its addresses read as links too.
    const text = await readInboundMail(mime({ From: 'Example Mode <noreply@email.shop.example>', Subject: 'Votre colis est en route' }, forwarded));
    expect(text.text.split('\n')[1]).toBe('Votre colis est en route.');
    expect(trackingNumbersInText(text.text).map(({ normalized }) => normalized)).toEqual([DPD]);
  });
});

describe('a carrier\'s own email', () => {
  async function read(from: string, subject: string, body: string) {
    const mail = await readInboundMail(mime({ From: from, Subject: subject }, body));
    return trackingNumbersInText(mail.text, carriersOfAddress(mail.origin)).map(({ normalized, match }) => ({ number: normalized, carrier: match.carrier }));
  }

  it('gives its carrier to a number whose shape proves none', async () => {
    expect(await read('DHL <noreply@dhl.com>', 'Unterwegs', 'Sendungsnummer 4612345678 von Example Shop wurde abgeholt.'))
      .toEqual([{ number: '4612345678', carrier: 'dhl' }]);
    expect(await read('info@planzergroup.com', 'Sendung unterwegs', 'Sendungsnummer: 92123.0012345678'))
      .toEqual([{ number: '921230012345678', carrier: 'planzer' }]);
    expect(await read('info@planzergroup.com', 'Ihre Sendung ist unterwegs zu Ihnen', 'Zustelltag:\nMontag\nSendungsnummer:\n\n92123.0012345678\nBitte überprüfen Sie Ihre Adresse.'))
      .toEqual([{ number: '921230012345678', carrier: 'planzer' }]);
    expect(await read('info@planzergroup.com', 'Ihre Sendung ist unterwegs zu Ihnen', 'Zustelltag:\tMontag\nSendungsnummer:\t92123.0012345678\nBitte überprüfen Sie Ihre Adresse.'))
      .toEqual([{ number: '921230012345678', carrier: 'planzer' }]);
  });

  it('leaves a number another carrier claims with that carrier', async () => {
    expect(await read('DHL <noreply@dhl.com>', 'Unterwegs', `Tracking number: ${UPS}`)).toEqual([{ number: UPS, carrier: 'ups' }]);
  });

  it('takes its one number that stands without a label', async () => {
    expect(await read('DHL <noreply@dhl.com>', 'Livré', 'Le bordereau N° 4612345678 de Example Shop a été livré.'))
      .toEqual([{ number: '4612345678', carrier: 'dhl' }]);
    const [parcel] = await read('DPD <noreply@dpd.ch>', 'Colis de Example Shop livré', 'Votre colis\n01234567890123\na été livré.');
    expect(parcel).toEqual({ number: '01234567890123', carrier: expect.stringMatching(/^dpd/) });
  });

  it('takes none when two could be it, or when the one is a phone number', async () => {
    expect(await read('DHL <noreply@dhl.com>', 'Info', 'Kunde 4612345678\nReferenz 4698765432')).toEqual([]);
    expect(await read('DHL <noreply@dhl.com>', 'Info', 'Fragen? Telefon 0848123456')).toEqual([]);
    expect(await read('DHL <noreply@dhl.com>', 'Info', 'Fragen? +41 848123456')).toEqual([]);
  });

  it('reads an HTML email whose accents are written as entities', async () => {
    const mail = await readInboundMail(alternative({ From: 'DHL <noreply@dhl.com>', Subject: 'Livré' }, null,
      '<p>Le bordereau N&deg;&nbsp;4612345678 a &eacute;t&eacute; livr&eacute;.</p><p>Exp&eacute;diteur&#8239;: Example Shop</p>'));
    expect(mail.text.split('\n').slice(1)).toEqual(['Le bordereau N° 4612345678 a été livré.', 'Expéditeur\u202F: Example Shop']);
    expect(shopNamedIn(mail.subject, mail.text)).toBe('Example Shop');
    expect(trackingNumbersInText(mail.text, carriersOfAddress(mail.origin)).map(({ normalized, match }) => [normalized, match.carrier]))
      .toEqual([['4612345678', 'dhl']]);
  });

  it('reads a plain part whose sender wrote HTML\'s entities into it', async () => {
    const mail = await readInboundMail(alternative({ From: 'Example Shop <orders@example-shop.com>', Subject: 'Expédié' },
      'Votre colis est en route.\nNum&eacute;ro de suivi&nbsp;: 4612345678\nC&rsquo;est parti&#8239;!\nhttps://shop.example/t?a=1&amp;b=2',
      '<p>Votre colis est en route.</p>'));
    expect(mail.text.split('\n').slice(1, 4)).toEqual(['Votre colis est en route.', 'Numéro de suivi\u00A0: 4612345678', 'C’est parti\u202F!']);
    expect(mail.text).toContain('https://shop.example/t?a=1&b=2');
    expect(trackingNumbersInText(mail.text, carriersOfAddress(mail.origin)).map(({ normalized }) => normalized)).toEqual(['4612345678']);
  });

  it('takes no unlabelled number from a shop', async () => {
    expect(await read('Example Shop <orders@example-shop.com>', 'Livré', 'Le bordereau N° 4612345678 a été livré.')).toEqual([]);
  });

  it('knows the carrier of an email forwarded by hand', async () => {
    expect(await read('Alex <alex@example.com>', 'Fwd: Unterwegs',
      '---------- Forwarded message ---------\nFrom: DHL <noreply@dhl.com>\nSubject: Unterwegs\n\nSendungsnummer 4612345678 ist unterwegs.'))
      .toEqual([{ number: '4612345678', carrier: 'dhl' }]);
  });
});

describe('a hostile email', () => {
  const big = 900_000;
  it.each([
    ['an unclosed tag', '<'.repeat(big), 'text/html'],
    ['links that never end', '<a'.repeat(big / 2), 'text/html'],
    ['quotes that never close', '<a href="'.repeat(big / 9), 'text/html'],
    ['styles that never close', '<style'.repeat(big / 6), 'text/html'],
    ['comments that never close', '<!--'.repeat(big / 4), 'text/html'],
    ['breaks that never close', '<br'.repeat(big / 3), 'text/html'],
    ['tags left open, then closings of another tag', '<b>'.repeat(65_000) + '</i>'.repeat(50_000), 'text/html'],
    ['one link thousands of times on one line', 'http://a '.repeat(big / 9), 'text/plain'],
    ['a forwarded From line of spaces', `From: a${' '.repeat(big)}x`, 'text/plain'],
    ['a forward\'s markers on one line', '----- a b ----- From: '.repeat(big / 23), 'text/plain'],
    ['dashes that never end', '-'.repeat(big), 'text/plain'],
    ['a forwarded named sender of spaces', `From: ${'a '.repeat(big / 2)}<a@example.com>`, 'text/plain'],
  ])('is read in bounded time, with %s', async (_, body, type) => {
    const started = performance.now();
    const mail = await readInboundMail(mime({ From: `"${'Shop '.repeat(2_000)}via x" <a@example.com>`, Subject: 'Fwd: x' }, body, type));
    trackingNumbersInText(mail.text);
    expect(performance.now() - started).toBeLessThan(2_000);
  });
});

describe('a mail service\'s notice that a rule now forwards', () => {
  const notice = (from: string, subject: string) => readInboundMail(mime({ From: `iCloud <${from}>`, Subject: subject }, 'Change it in the settings.'));

  it('is Apple\'s own, its subject naming both addresses, in any language', async () => {
    expect((await notice('noreply@email.apple.com', 'A rule sends alex@example.com’s “Shipped” emails to parcels@example.net')).forwarding).toBe(true);
    expect((await notice('NoReply@Email.Apple.com', 'Eine Regel leitet Mails an alex@example.com mit „Versandt“ an parcels@example.net weiter')).forwarding).toBe(true);
  });

  it('is no other email of Apple\'s, nor one that looks like it', async () => {
    expect((await notice('noreply@email.apple.com', 'Your order has shipped')).forwarding).toBe(false);
    expect((await notice('noreply@email.apple.com', 'A new sign-in to alex@example.com')).forwarding).toBe(false);
    for (const from of ['alex@icloud.com', 'noreply@apple.com.example.net', 'noreply@notapple.com']) {
      expect((await notice(from, 'A rule sends alex@example.com’s “Shipped” emails to parcels@example.net')).forwarding, from).toBe(false);
    }
  });
});

describe('a reply to one of Peek\'s own delivery emails', () => {
  const link = 'https://peek.example/?parcel=11111111-2222-4333-8444-555555555555&from=email';
  const reply = (headers: Record<string, string>, quoted: string) => readInboundMail(mime(
    { From: 'Alex Sample <alex@example.com>', Subject: 'Re: Your parcel was delivered', 'In-Reply-To': '<1@mail.example>', ...headers },
    `Thanks!\n\n> Your parcel was delivered\n> ${quoted}`,
  ));

  it('is one that quotes the link the email opens its parcel with, on the site\'s address or an earlier one', async () => {
    vi.stubEnv('CANONICAL_ORIGIN', 'https://peek.example');
    vi.stubEnv('LEGACY_HOSTS', 'old.peek.example');
    try {
      expect((await reply({}, link)).ownReply).toBe(true);
      expect((await reply({}, `${link}-last-day`)).ownReply).toBe(true);
      expect((await reply({}, link.replace('peek.example', 'old.peek.example'))).ownReply).toBe(true);
      // Any other link to the site, another site's, or no link: a shop's own thread.
      expect((await reply({}, 'https://peek.example/guides/lost-parcel')).ownReply).toBe(false);
      expect((await reply({}, link.replace('peek.example', 'shop.example'))).ownReply).toBe(false);
      expect((await reply({}, 'Order 1001')).ownReply).toBe(false);
      // Passed on by hand, it is not a reply: its number is read as any forwarded email's.
      expect((await reply({ Subject: 'Fwd: Your parcel was delivered' }, link)).ownReply).toBe(false);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('is none where the site has no address of its own', async () => {
    vi.stubEnv('CANONICAL_ORIGIN', '');
    try {
      expect((await reply({}, link)).ownReply).toBe(false);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe('Gmail\'s request to confirm forwarding', () => {
  const confirmation = (from: string, link: string) => mime({
    From: `Gmail Team <${from}>`,
    Subject: '(#123456789) Gmail Forwarding Confirmation - Receive Mail from alex@example.com',
  }, `alex@example.com has requested to automatically forward mail to your email address.\nConfirmation code: 123456789\n\nTo allow alex@example.com to automatically forward mail to your address, please click the link below to confirm the request:\n\n${link}\n`);

  it('keeps its code and its link on Google', async () => {
    const mail = await readInboundMail(confirmation('forwarding-noreply@google.com', 'https://mail-settings.google.com/mail/vf-%5Bexample%5D-example'));
    expect(mail.confirmation).toEqual({ service: 'gmail', code: '123456789', link: 'https://mail-settings.google.com/mail/vf-%5Bexample%5D-example', text: null });
  });

  it('keeps the link written as the database takes it, and none with a user or a port', async () => {
    const normalised = await readInboundMail(confirmation('forwarding-noreply@google.com', 'https://MAIL.google.com?vf=x'));
    expect(normalised.confirmation?.link).toBe('https://mail.google.com/?vf=x');
    for (const link of ['https://x@mail.google.com/vf', 'https://mail.google.com:443/vf', 'https://mail.google.com:8443/vf']) {
      const mail = await readInboundMail(confirmation('forwarding-noreply@google.com', link));
      expect(mail.confirmation?.link ?? '').not.toMatch(/@|:\d/);
    }
  });

  it('never keeps a link that leads off Google', async () => {
    const mail = await readInboundMail(confirmation('forwarding-noreply@google.com', 'https://mail-settings.google.com.example.net/vf'));
    expect(mail.confirmation).toEqual({ service: 'gmail', code: '123456789', link: null, text: null });
  });

  it('is only Gmail\'s own', async () => {
    const mail = await readInboundMail(confirmation('forwarding-noreply@example.com', 'https://mail-settings.google.com/mail/vf-x'));
    expect(mail.confirmation).toBeNull();
  });
});

describe('the code iCloud asks for before a rule forwards', () => {
  const verified = 'mx.cloudflare.net; dkim=pass header.d=apple.com header.s=s1 header.b=abc; dmarc=pass header.from=apple.com policy.dmarc=quarantine; spf=pass smtp.mailfrom=noreply@apple.com';
  const asked = (body: string, headers: Record<string, string> = {}) => readInboundMail(mime({
    'Authentication-Results': verified, From: 'Apple <noreply@apple.com>', To: 'add+abc@in.example.com', Subject: 'Verification Code', ...headers,
  }, body), (address) => address === 'add+abc@in.example.com');

  it('keeps the one six-digit number, and what the email says without its links', async () => {
    const said = 'Alex Example wants to forward mail to this address. Enter this code on iCloud.com:\n\n246810\n\nIt expires on 29/12/2026.\nApple Park, Cupertino, CA 95014';
    const { confirmation } = await asked(`${said}\nhttps://support.example.com/legal/123456`);
    expect(confirmation).toEqual({ service: 'icloud', code: '246810', link: null, text: said });
    for (const written of ['Code: 246 810', 'Code: 246-810', '246810.', '(246810)', 'Repeat it: 246810, 246810']) {
      expect((await asked(written)).confirmation?.code, written).toBe('246810');
    }
  });

  it('reads it from an email with no text part', async () => {
    const mail = await readInboundMail(alternative(
      { 'Authentication-Results': verified, From: 'Apple <noreply@apple.com>', To: 'add+abc@in.example.com', Subject: 'Verification Code' },
      null, '<html><head><style>.a{color:#135790}</style></head><body><p>Your code</p><div class="a"><b>246810</b></div></body></html>',
    ));
    expect(mail.confirmation).toEqual({ service: 'icloud', code: '246810', link: null, text: 'Your code\n246810' });
  });

  it('gives the text alone when it holds no such number, or several, and no more than a few lines of it', async () => {
    for (const text of ['Your code is one two three.', 'Either 246810 or 135790', 'Call 1-800-555-1234', 'Order 12345678']) {
      expect((await asked(text)).confirmation, text).toEqual({ service: 'icloud', code: null, link: null, text });
    }
    expect((await asked('word '.repeat(2_000))).confirmation?.text).toHaveLength(2_000);
    // One without a code that was not written to a Peek address is another of Apple's emails, forwarded there.
    expect((await asked('Thank you.', { To: 'alex@example.com' })).confirmation).toBeNull();
  });

  it('is only Apple\'s own, as the mail server that received it found', async () => {
    const results = [
      'mx.cloudflare.net; dkim=none; dmarc=fail header.from=apple.com policy.dmarc=quarantine; spf=none',
      'mx.cloudflare.net; dkim=pass header.d=example.com; dmarc=pass header.from=example.com; spf=pass',
      'mx.example.com; dkim=pass header.d=apple.com; dmarc=pass header.from=apple.com',
      '',
    ];
    for (const result of results) expect((await asked('246810', { 'Authentication-Results': result })).confirmation, result).toBeNull();
    expect((await asked('246810', { From: 'Apple <noreply@apple.com.example.net>' })).confirmation).toBeNull();
    // A sender's own copy of the verdict comes under the server's.
    const forged = new TextEncoder().encode(`Authentication-Results: ${results[0]}\r\nAuthentication-Results: ${verified}\r\n`
      + 'From: Apple <noreply@apple.com>\r\nTo: add+abc@in.example.com\r\nSubject: Verification Code\r\n\r\n246810');
    expect((await readInboundMail(forged, () => true)).confirmation).toBeNull();
  });
});

describe('a mailing tool\'s redirects', () => {
  // Made-up addresses in the mailing tools' shapes.
  const TRACK = 'https://link.shop.example/u/nrd.php?p=track1';
  const SOCIAL = 'https://link.shop.example/u/nrd.php?p=social2';
  const UNSUBSCRIBE = 'https://link.shop.example/u/nrd.php?p=leave3';
  const headers = { From: '"Example Shop" <news@mail.example-shop.com>', To: 'add+abc@in.example.com', Subject: 'Your order is on its way' };

  it('are kept for following when their words read like tracking and the email links no carrier or platform', async () => {
    const mail = await readInboundMail(alternative(headers, null, `<html><body><p>Your order is on its way.</p>
      <a href="${TRACK}"><img src="https://shop.example/button.png" alt="Sendung verfolgen"></a>
      <a href="${SOCIAL}">Suivez-nous</a> <a href="${UNSUBSCRIBE}">Track your order preferences · Unsubscribe</a></body></html>`));
    expect(mail.redirectLinks).toEqual([{ platform: 'redirect', url: TRACK }]);
    expect(mail.trackingLinks).toEqual([]);
    // In plain text, the words go before the address, on its line or on the line above.
    for (const text of [`Suivre mon colis <${TRACK}>`, `Track your parcel:\n${TRACK}\n\nFollow us: ${SOCIAL}`]) {
      const plain = await readInboundMail(alternative(headers, text, '<p>Your order is on its way.</p>'));
      expect(plain.redirectLinks, text).toEqual([{ platform: 'redirect', url: TRACK }]);
    }
    // On a text's one line, only what is just before the address: not the words far above it.
    const oneLine = await readInboundMail(alternative(headers, `Track your parcel ${'. '.repeat(1_500)}${TRACK}`, '<p>Your order is on its way.</p>'));
    expect(oneLine.redirectLinks).toEqual([]);
    // A carrier's own link is read instead: no click is counted.
    const linked = await readInboundMail(alternative(headers, null,
      `<a href="https://www.ups.com/track?tracknum=${UPS}">UPS</a> <a href="${TRACK}">Track your parcel</a>`));
    expect(linked.redirectLinks).toEqual([]);
    expect(linked.trackingLinks).toEqual([`https://www.ups.com/track?tracknum=${UPS}`]);
  });

  it('reads a link that writes the address it opens into itself as that address, words or not', async () => {
    // Made-up values in DHL eCommerce's `/lnk/` shape (base64 of the address) and Amazon SES' (the address escaped).
    const base64 = (text: string) => btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const number = 'JVGL01234567890123456789';
    const page = `https://my.dhlecommerce.nl/go-track-trace?role=consumer-receive&src=dhl-notification&tc=${number}`;
    const lnk = `https://secure.dhlecommerce.nl/lnk/AUkAAAbcDEF/1/ox7LabcDEF/${base64(page)}`;
    const ses = `https://0a1b2c.r.eu-west-1.awstrack.me/L0/${encodeURIComponent(lnk)}/1/0102018c-0a1b/0a1b2c=345`;
    for (const link of [lnk, ses]) {
      const mail = await readInboundMail(alternative(headers, null, `<p>Your order is on its way.</p><a href="${link}">Bekijk</a>`));
      expect(mail.trackingLinks, link).toEqual([page]);
      expect(mail.text, link).not.toContain('/lnk/');
      expect(trackingNumbersInText(mail.text).map(({ normalized, match }) => `${normalized} ${match.carrier}`), link).toEqual([`${number} dhl-ecommerce-nl`]);
    }
  });

  it('reads an Airmee short link by the parcel page it opens, and tells of each whether it read one', async () => {
    // Made up: "Chss" writes the parcel's code 0A1B2C; a code of seven characters is no parcel's.
    const outcomes: string[] = [];
    const mail = await readInboundMail(alternative(headers, null,
      '<p>Your delivery is on its way.</p><a href="https://airm.ee/ChssQk9x">Follow</a> <a href="https://airm.ee/ChssQk9">Old</a>'),
    () => false, (outcome) => outcomes.push(outcome));
    expect(mail.trackingLinks).toEqual(['https://tracking.airmee.com/#/track/0A1B2C']);
    expect(mail.text).not.toContain('Qk9x');
    expect(trackingNumbersInText(mail.text).map(({ normalized, match }) => `${normalized} ${match.carrier}`)).toEqual(['0A1B2C airmee']);
    expect(outcomes).toEqual(['read', 'unread']);
  });
});

describe('the HTML helpers', () => {
  it('decode entities and keep only web links', () => {
    expect(htmlText('<p>A&amp;B&#33;&#x21;</p><div>next</div>')).toBe('A&B!!\nnext');
    expect(htmlText('<p>&Eacute;t&eacute; &agrave; 19&euro;&ensp;&rsaquo;</p><p>?a=1&section=2&amp;b=3</p>')).toBe('Été à 19€ ›\n?a=1&section=2&b=3');
    expect([...htmlLinks('<a data-href="https://wrong.example" href=https://carrier.example/parcel>Track</a>')])
      .toEqual([['https://carrier.example/parcel', 'Track']]);
    expect([...htmlLinks('<a href="mailto:a@example.com">m</a><a href=\'https://x.example/?a=1&amp;b=2\'>x</a>')]).toEqual([['https://x.example/?a=1&b=2', 'x']]);
  });
});
