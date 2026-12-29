import type { ShopLinkResolution } from 'universal-parcel-scraper';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readInboundMail } from './inboundEmail/mail';
import { nextLinkOutcome, shopLinkNumbers, unattended, withShopLinkNumbers } from './shopLinks';
import { parcelNumbersInText, trackingNumbersInText } from './parcelsFromText';

// Made-up numbers and order keys; UPS's is its published sample.
const UPS = '1Z999AA10123456784';
const DHL = '00340000000000000001';
const ORDER = 'https://hm.delivery-status.com/pl/?orderNo=9900000000001&s=0000aaaa1111bbbb2222cccc3333dddd';

describe('shop tracking-page links in a text', () => {
  it('adds the parcels the shop\'s platform names, with its carrier, and says why a link named none', async () => {
    const asked: string[] = [];
    const reading = await shopLinkNumbers(`Follow package: ${ORDER}\nhttps://shop.delivery-status.com/?orderNo=2&s=x`, async (link) => {
      asked.push(link.url);
      return link.shop === 'hm'
        ? { platform: 'parcellab', shop: 'hm', status: 'resolved', parcels: [{ trackingNumber: DHL, carrier: 'dhl', confidence: 'high', courierCode: 'dhl-germany' }] }
        : { platform: 'parcellab', shop: link.shop, status: 'unresolved', reason: 'no_tracking_yet' };
    });
    expect(asked).toHaveLength(2);
    expect(reading.numbers.map(({ normalized, match }) => `${normalized} ${match.carrier} ${match.confidence}`)).toEqual([`${DHL} dhl high`]);
    // The link stays in memory, for a wait to keep.
    expect(reading.unresolved).toEqual([{ platform: 'parcellab', shop: 'shop', reason: 'no_tracking_yet', link: { platform: 'parcellab', shop: 'shop', url: 'https://shop.delivery-status.com/?orderNo=2&s=x' } }]);
    await expect(shopLinkNumbers('no link here', async () => { throw new Error('not asked'); })).resolves.toEqual({ numbers: [], unresolved: [] });
    // A platform that fails is no answer, and the text's own numbers stay.
    await expect(shopLinkNumbers(ORDER, async () => { throw new TypeError('fetch failed'); }))
      .resolves.toMatchObject({ numbers: [], unresolved: [{ reason: 'unavailable' }] });
  });

  it('follows an email\'s worded redirects after the text\'s own shop links, one at a time and three links in all', async () => {
    const redirect = (p: string) => ({ platform: 'redirect' as const, url: `https://link.shop.example/u/nrd.php?p=${p}` });
    const asked: string[] = [];
    const reading = await shopLinkNumbers(`Follow package: ${ORDER}`, async (link) => {
      asked.push(link.url);
      if (link.platform !== 'redirect') return { platform: 'parcellab', shop: 'hm', status: 'unresolved', reason: 'not_found' };
      return link.url.endsWith('b')
        ? { platform: 'redirect', status: 'resolved', parcels: [{ trackingNumber: UPS, carrier: 'ups', confidence: 'high' }] }
        : { platform: 'redirect', status: 'unresolved', reason: 'unsupported' };
    }, [redirect('a'), redirect('a'), redirect('b'), redirect('c')]);
    // Each followed once, the shop's own link and two redirects.
    expect(asked).toEqual([ORDER, redirect('a').url, redirect('b').url]);
    // None was followed after the one that named the parcel; each followed is one click at the shop's mailing tool.
    expect(reading.nextLinks).toBeUndefined();
    expect(reading.clicks).toBe(2);
    expect(reading.numbers.map(({ normalized, match }) => `${normalized} ${match.carrier}`)).toEqual([`${UPS} ups`]);
    expect(reading.unresolved.map(({ reason }) => reason)).toEqual(['not_found', 'unsupported']);
  });

  it('keeps the number the text names, with the platform\'s carrier when the text was less sure', () => {
    const text = trackingNumbersInText(`Tracking number: ${DHL}\nShipped with UPS: ${UPS}`);
    const linked = [{ normalized: DHL, match: { trackingNumber: DHL, carrier: 'dhl' as const, confidence: 'high' as const, candidates: ['dhl' as const], preferred: [], source: 'link' as const } }];
    const merged = withShopLinkNumbers(text, linked);
    expect(merged.map(({ normalized, match }) => `${normalized} ${match.carrier}`)).toEqual([`${UPS} ups`, `${DHL} dhl`]);
    expect(withShopLinkNumbers([], linked)).toEqual(linked);
  });

  it('takes the order\'s own id, which the shop\'s link holds, for no parcel even after a tracking label', async () => {
    const id = '9900000000001';
    const text = `Tracking number: ${id}\nTrack your parcel: ${ORDER}`;
    const read = async (resolution: ShopLinkResolution, written = text) => {
      const links = await shopLinkNumbers(written, async () => resolution);
      return withShopLinkNumbers(trackingNumbersInText(written), links.numbers, links.orderIds).map(({ normalized }) => normalized);
    };
    const named = (trackingNumber: string) => ({
      platform: 'parcellab' as const, status: 'resolved' as const, parcels: [{ trackingNumber, carrier: 'dhl' as const, confidence: 'high' as const }],
    });
    // The page names the order's parcel, or says that the shop hasn't shipped it.
    await expect(read(named(DHL))).resolves.toEqual([DHL]);
    await expect(read({ platform: 'parcellab', status: 'unresolved', reason: 'no_tracking_yet' })).resolves.toEqual([]);
    // It stays when the page names it as the parcel, or says nothing of the order.
    await expect(read(named(id))).resolves.toEqual([id]);
    await expect(read({ platform: 'parcellab', status: 'unresolved', reason: 'not_found' })).resolves.toEqual([id]);
    // A number in a carrier's certain shape is a parcel's, and so is one the link doesn't hold.
    await expect(read(named(DHL), text.replaceAll(id, UPS))).resolves.toEqual([UPS, DHL]);
    await expect(read(named(DHL), text.replace(id, '9900000000002'))).resolves.toEqual(['9900000000002', DHL]);
  });

  it('keeps a return\'s number, which the shop\'s link holds as a parcel\'s while its page leaves returns out', async () => {
    const number = '6A00000000001';
    const text = `Numéro de suivi : ${number}\nSuivre mon retour : https://example.shipup.co/?trackingNumber=${number}`;
    const read = async (resolution: ShopLinkResolution) => {
      const links = await shopLinkNumbers(text, async () => resolution);
      return withShopLinkNumbers(trackingNumbersInText(text), links.numbers, links.orderIds).map(({ normalized }) => normalized);
    };
    await expect(read({ platform: 'shipup', status: 'unresolved', reason: 'no_tracking_yet' })).resolves.toEqual([number]);
    await expect(read({ platform: 'shipup', status: 'resolved', parcels: [{ trackingNumber: DHL, carrier: 'dhl', confidence: 'high' }] }))
      .resolves.toEqual([number, DHL]);
  });

  it('reads an HTML email\'s shop link before its other links', async () => {
    const products = Array.from({ length: 60 }, (_, index) => `<a href="https://www2.hm.com/pl_pl/productpage.${String(index).padStart(10, '0')}.html?utm_source=transactional">Item</a>`).join('');
    const html = `<html><body><p>Your order is on its way</p>${products}<a href="${ORDER.replace('&', '&amp;')}">Follow package</a></body></html>`;
    const raw = new TextEncoder().encode(`From: H&M <noreply@email.hm.com>\r\nTo: reader@example.test\r\nSubject: Your order has been shipped\r\nContent-Type: text/html; charset=utf-8\r\n\r\n${html}`);
    const mail = await readInboundMail(raw);
    expect(mail.text).toContain(ORDER);
  });
});

describe('an email\'s wrapped links, a parcel each', () => {
  afterEach(() => { vi.restoreAllMocks(); });
  const HERMES = 'H1234567890123456';
  const wrapped = (n: number) => ({ platform: 'redirect' as const, url: `https://u1234567.ct.sendgrid.net/ls/click?upn=u001.${n}` });
  const hermes = `https://www.myhermes.de/empfangen/sendungsverfolgung/sendungsinformation#${HERMES}`;
  const dhl = `https://www.dhl.de/de/privatkunden/pakete-empfangen/verfolgen.html?piececode=${DHL}`;
  const parcel = (trackingNumber: string, carrier: 'ups' | 'dhl' | 'hermes-de') => ({ platform: 'redirect' as const, status: 'resolved' as const,
    parcels: [{ trackingNumber, carrier, confidence: 'high' as const }] });
  /** The mailing tool, answering each address it knows with a redirect; any other request fails the test. */
  function mailingTool(redirects: Record<string, string>) {
    return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input instanceof Request ? input.url : input);
      if (!(url in redirects)) throw new Error(`unexpected request ${url}`);
      return new Response(null, { status: 302, headers: { Location: redirects[url] } });
    });
  }
  const asked = (fetcher: ReturnType<typeof mailingTool>) => fetcher.mock.calls.map(([input]) => String(input));

  it('follows the next wrapped link after one names a parcel, so an email with two parcels adds both', async () => {
    const fetcher = mailingTool({ [wrapped(1).url]: hermes, [wrapped(2).url]: dhl });
    const reading = await shopLinkNumbers('', undefined, [wrapped(1), wrapped(2)]);
    expect(reading.numbers.map(({ normalized, match }) => `${normalized} ${match.carrier}`)).toEqual([`${HERMES} hermes-de`, `${DHL} dhl`]);
    expect(asked(fetcher)).toEqual([wrapped(1).url, wrapped(2).url]);
    // The second parcel came from the link followed after the first named one.
    expect(reading.nextLinks).toEqual([DHL]);
    // Two links to one parcel: the second click names nothing new.
    await expect(shopLinkNumbers('', async () => parcel(UPS, 'ups'), [wrapped(1), wrapped(2)])).resolves.toMatchObject({ nextLinks: [] });
  });

  it('follows three wrapped links at most', async () => {
    const followed: string[] = [];
    const numbers = [UPS, DHL, HERMES, 'H1234567890123457'];
    const reading = await shopLinkNumbers('', async (link) => {
      followed.push(link.url);
      return parcel(numbers[followed.length - 1], followed.length === 1 ? 'ups' : followed.length === 2 ? 'dhl' : 'hermes-de');
    }, [wrapped(1), wrapped(2), wrapped(3), wrapped(4)]);
    expect(followed).toEqual([wrapped(1).url, wrapped(2).url, wrapped(3).url]);
    expect(reading.numbers.map(({ normalized }) => normalized)).toEqual([UPS, DHL, HERMES]);
    expect(reading.nextLinks).toEqual([DHL, HERMES]);
  });

  it('never follows an unsubscribe link in second place, nor a tracking link that redirects to unsubscribing', async () => {
    const html = `<html><body><p>Your order has shipped in two parcels</p>
      <a href="${wrapped(1).url}">Track your first parcel</a>
      <a href="${wrapped(2).url}">Unsubscribe</a>
      <a href="${wrapped(3).url}">Track your second parcel</a></body></html>`;
    const raw = new TextEncoder().encode(`From: Shop <noreply@shop.example>\r\nTo: reader@example.test\r\nSubject: Your order has shipped\r\nContent-Type: text/html; charset=utf-8\r\n\r\n${html}`);
    const mail = await readInboundMail(raw);
    expect(mail.redirectLinks.map(({ url }) => url)).toEqual([wrapped(1).url, wrapped(3).url]);
    // The second tracking link leads to the mailing tool's subscription centre, which is not asked.
    const centre = 'https://view.s7.exct.net/subscription_center.aspx?qs=0a1b2c3d4e';
    const fetcher = mailingTool({ [wrapped(1).url]: hermes, [wrapped(3).url]: centre });
    const reading = await shopLinkNumbers('', undefined, mail.redirectLinks);
    expect(asked(fetcher)).toEqual([wrapped(1).url, wrapped(3).url]);
    expect(reading.numbers.map(({ normalized }) => normalized)).toEqual([HERMES]);
    expect(reading.unresolved).toEqual([expect.objectContaining({ platform: 'redirect', reason: 'unsupported' })]);
    expect(reading.nextLinks).toEqual([]);
  });

  it('refuses a wrapped link that redirects to a private address, and still follows the next', async () => {
    for (const inside of ['http://10.0.0.8/ls/click?upn=u001.9', 'http://169.254.169.254/ss/c/u001.9', 'http://localhost/ls/click?upn=u001.9']) {
      vi.restoreAllMocks();
      const fetcher = mailingTool({ [wrapped(1).url]: inside, [wrapped(2).url]: dhl });
      const reading = await shopLinkNumbers('', undefined, [wrapped(1), wrapped(2)]);
      expect(asked(fetcher), inside).toEqual([wrapped(1).url, wrapped(2).url]);
      expect(reading.unresolved, inside).toEqual([expect.objectContaining({ platform: 'redirect', reason: 'unavailable' })]);
      expect(reading.numbers.map(({ normalized }) => normalized), inside).toEqual([DHL]);
    }
  });

  it('follows an order confirmation\'s "View your order" to the shop\'s Shopify order page, and gives it back to wait on with its cookies', async () => {
    const click = 'https://www.example-shop.it/_t/c/v3/AAAsynthetic';
    const token = 'f0'.repeat(16);
    const order = `https://www.example-shop.it/12345678901/orders/${token}/authenticate?key=shcct_synthetic`;
    const account = 'https://shopify.com/12345678901/account';
    const html = `<html><body><p>Thank you for your purchase!</p><a href="${click}">View your order</a>
      <a href="https://www.example-shop.it/_t/c/v3/AABsynthetic">Visit our store</a></body></html>`;
    const raw = new TextEncoder().encode(`From: Example Shop <store@example-shop.it>\r\nTo: reader@example.test\r\nSubject: Example Shop - Order Confirmation 1001\r\nContent-Type: text/html; charset=utf-8\r\n\r\n${html}`);
    const mail = await readInboundMail(raw);
    expect(mail.redirectLinks).toEqual([{ platform: 'redirect', url: click }]);
    const redirect = (to: string, cookie?: string) => () => {
      const headers = new Headers({ Location: to });
      if (cookie) headers.append('Set-Cookie', cookie);
      return new Response(null, { status: 302, headers });
    };
    const answers: [string, () => Response][] = [
      [click, redirect(order)],
      [`https://www.example-shop.it/12345678901/orders/`, redirect(`${account}/orders/${token}/authenticate?key=shcct_synthetic`, '_shopify_essential=shop; Path=/')],
      [`${account}/orders/${token}/authenticate`, redirect(`${account}/orders/${token}`, '_shopify_essential=account; Path=/12345678901')],
      [`${account}/orders/${token}`, () => new Response('<html></html>', { status: 200 })],
      [`${account}/oauth/token`, () => Response.json({ access_token: 'shceat_synthetic' })],
      [`${account}/customer/api/unstable/graphql`, () => Response.json({ data: { order: { fulfillments: { edges: [] } } } })],
    ];
    const cookies: (string | null)[] = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input instanceof Request ? input.url : input);
      cookies.push(new Headers(init?.headers).get('cookie'));
      const answer = answers.find(([prefix]) => url.startsWith(prefix));
      if (!answer) throw new Error(`unexpected request ${url}`);
      return answer[1]();
    });
    const reading = await shopLinkNumbers('', undefined, mail.redirectLinks);
    expect(reading.clicks).toBe(1);
    expect(reading.numbers).toEqual([]);
    expect(reading.unresolved).toEqual([{
      platform: 'shopify', shop: 'example-shop', reason: 'no_tracking_yet',
      link: { platform: 'shopify', shop: 'example-shop', url: order }, session: expect.stringContaining('_shopify_essential'),
    }]);
    // The account's token is asked with the cookie Shopify set for it.
    expect(cookies.at(-2)).toBe('_shopify_essential=account');
  });

  it('leaves out a short number the shop files under no known courier, but in a text someone sends', async () => {
    const token = 'f0'.repeat(16);
    const link = `https://www.example-shop.it/12345678901/orders/${token}/authenticate?key=shcct_synthetic`;
    const account = 'https://shopify.com/12345678901/account';
    const tracking = { number: '4829173', company: 'Other', url: null };
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input instanceof Request ? input.url : input);
      if (url.startsWith('https://www.example-shop.it/')) return new Response(null, { status: 302, headers: { Location: `${account}/orders/${token}` } });
      if (url.startsWith(`${account}/orders/${token}`)) return new Response('<html></html>', { status: 200 });
      if (url.startsWith(`${account}/oauth/token`)) return Response.json({ access_token: 'shceat_synthetic' });
      return Response.json({ data: { order: { fulfillments: { edges: [{ node: { status: 'SUCCESS', latestShipmentStatus: null, trackingInformation: [tracking] } }] } } } });
    });
    const text = `Your order is on its way\nOther tracking number: ${tracking.number}\n${link}`;
    const read = async (trust?: 'sent') => (await parcelNumbersInText('user', text, [], { trust })).numbers.map(({ normalized }) => normalized);
    await expect(read()).resolves.toEqual([]);
    await expect(read('sent')).resolves.toEqual([tracking.number]);
    // A longer one no courier is known for is still added, for the universal providers to find.
    tracking.number = '482917305';
    await expect(read()).resolves.toEqual([tracking.number]);
  });

  it('waits for a better number only where the shop gives the order', () => {
    const short = { trackingNumber: '4829173', carrier: 'unknown' as const, confidence: 'low' as const };
    const page = { platform: 'shopify' as const, shop: 'example-shop', status: 'resolved' as const, session: 'cookies' };
    expect(unattended({ ...page, parcels: [short], order: { number: '#1001', stage: 'shipped' } }))
      .toEqual({ ...page, status: 'unresolved', reason: 'no_tracking_yet', order: { number: '#1001', stage: 'shipped' } });
    expect(unattended({ ...page, parcels: [short] })).toMatchObject({ status: 'unresolved', reason: 'unsupported' });
    expect(unattended({ ...page, parcels: [short] }, true)).toMatchObject({ status: 'unresolved', reason: 'no_tracking_yet' });
    // A courier the shop names, whose numbers are that short, and a longer number stay.
    const named = { ...short, trackingNumber: '48291730', carrier: 'mondial-relay' as const, confidence: 'high' as const };
    const longer = { ...short, trackingNumber: '482917305' };
    expect(unattended({ ...page, parcels: [short, named, longer] })).toEqual({ ...page, parcels: [named, longer] });
  });

  it('says whether an email added a parcel only a later link named', () => {
    const added = (trackingNumber: string) => ({ trackingNumber, carrier: 'dhl', outcome: 'added' });
    expect(nextLinkOutcome([DHL], [added(UPS), added(DHL)])).toBe('added');
    expect(nextLinkOutcome([DHL], [added(UPS), { trackingNumber: DHL, carrier: 'dhl', outcome: 'known' }])).toBe('none');
    expect(nextLinkOutcome([], [added(UPS)])).toBe('none');
  });
});
