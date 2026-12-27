import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInThisContext } from 'node:vm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import aliexpress from '../../shared/shop-import/aliexpress.json';
import amazon from '../../shared/shop-import/amazon.json';
import ebay from '../../shared/shop-import/ebay.json';
import shein from '../../shared/shop-import/shein.json';
import temu from '../../shared/shop-import/temu.json';

/**
 * The shop reader the apps run in a shop's web view (shared/shop-import/reader.js), with each shop's rules, on pages
 * written by hand with made-up orders (shared/shop-import/fixtures/<shop>). Nothing here comes from a real account.
 */
type Reader = (doc: Document, url: string, rules: unknown, site: string, now: number, options?: { sample?: boolean; share?: boolean | { order: unknown; shipment: unknown } }) => Record<string, unknown>;

const shared = join(__dirname, '..', '..', 'shared', 'shop-import');
const reader = runInThisContext(readFileSync(join(shared, 'reader.js'), 'utf8')) as Reader;
const fixture = (name: string) => readFileSync(join(shared, 'fixtures', 'amazon', name), 'utf8');
const page = (html: string) => new DOMParser().parseFromString(html, 'text/html');
/** Sunday 13 December 2026, 11:00 in Paris. */
const now = Date.UTC(2026, 11, 13, 10, 0);
const read = (html: string, url: string, at = now, rules: unknown = amazon, site = 'amazon.fr') => reader(page(html), url, rules, site, at);

const orders = 'https://www.amazon.fr/your-orders/orders?ref_=nav_orders_first';
const track = 'https://www.amazon.fr/progress-tracker/package?orderId=402-0000000-0000001&shipmentId=SynthShip02&packageIndex=0';

/**
 * A Track page of `days`, each a header and its updates' time and words, in the page's language and time zone, with
 * the page's status code and carrier header.
 */
function updatesPage(lang: string, zone: string, days: [string, [string, string][]][], status = 'IN_TRANSIT', carrier = ''): string {
  const rows = days.map(([day, updates]) => `<div class="a-row"><div class="a-row tracking-event-date-header">${day}</div>${
    updates.map(([time, text]) => `<div class="a-row a-spacing-large"><span class="tracking-event-time">${time}</span>`
      + `<span class="tracking-event-message">${text}</span></div>`).join('')}</div>`).join('');
  const state = JSON.stringify({ orderId: '402-0000000-0000009', shipmentId: 'SynthShip09', packageIndex: '0', timezone: zone,
    locale: lang.replace('-', '_'), shortStatus: status });
  return `<html lang="${lang}"><body><div class="tracking-event-carrier-header"><h2>${carrier}</h2></div>`
    + `<div id="tracking-events-container"><div class="a-container">${rows}</div></div>`
    + `<script type="a-state" data-a-state='{"key":"page-state"}'>${state}</script></body></html>`;
}

type Parcel = { updates: { at: string; text: string; stage?: string }[]; carrier: string | null };
const parcelOf = (html: string, site: string, at = now) => read(html, track.replace('amazon.fr', site), at, amazon, site).parcel as Parcel;
const times = (html: string, site: string, at = now) => parcelOf(html, site, at).updates.map(({ at: when }) => when);

type Census = {
  page: string; host: string | null; path: string | null; language: string | null; width: number | null; elements: number;
  fingerprint: string; selectors: { rule: string; selector: string; count: number }[]; links: { path: string; params: string[]; count: number }[];
};

const fold = (word: string) => word.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** The words a masked page may keep: the names of months and days in `tags`, today and yesterday, and the rules' own. */
function keptWords(tags: string[]): Set<string> {
  const words = new Set<string>();
  const add = (text: string) => (text.match(/\p{L}[\p{L}\p{M}]*/gu) ?? []).forEach((word) => words.add(fold(word)));
  for (const tag of tags) {
    for (let index = 0; index < 12; index++) {
      for (const month of ['long', 'short'] as const) {
        add(new Intl.DateTimeFormat(tag, { month, timeZone: 'UTC' }).format(Date.UTC(2021, index, 15)));
        add(new Intl.DateTimeFormat(tag, { month, day: 'numeric', timeZone: 'UTC' }).format(Date.UTC(2021, index, 15)));
      }
    }
    for (let day = 0; day < 7; day++) {
      for (const weekday of ['long', 'short'] as const) add(new Intl.DateTimeFormat(tag, { weekday, timeZone: 'UTC' }).format(Date.UTC(2021, 0, 3 + day)));
    }
    const relative = new Intl.RelativeTimeFormat(tag, { numeric: 'auto' });
    add(relative.format(0, 'day'));
    add(relative.format(-1, 'day'));
  }
  add(amazon.name);
  Object.values(amazon.read.track.updateStages).flat().forEach(add);
  return words;
}

/** Each word of a page's text and of the attributes people read (alt, title, labels, values). */
function wordsOf(doc: Document): string[] {
  const texts: string[] = [doc.title];
  const walker = doc.createTreeWalker(doc.documentElement, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentNode?.nodeName.toLowerCase();
    if (parent !== 'script' && parent !== 'style') texts.push(node.nodeValue ?? '');
  }
  for (const element of doc.querySelectorAll('[alt], [title], [aria-label], [placeholder], [value]')) {
    for (const name of ['alt', 'title', 'aria-label', 'placeholder', 'value']) texts.push(element.getAttribute(name) ?? '');
  }
  return texts.flatMap((text) => text.match(/\p{L}[\p{L}\p{M}]*/gu) ?? []);
}

describe('the shop reader on Amazon', () => {
  it('reads the orders page: each order\'s number, day and items, and a package per Track link with its box\'s items', () => {
    const answer = read(fixture('orders.html'), orders);

    expect(answer).toMatchObject({ schema: 1, rules: amazon.version, page: 'orders', understood: true });
    expect(answer.orders).toEqual([
      {
        order: '402-0000000-0000001', placed: '2026-12-08', nothing: false,
        items: ['Bouilloire électrique 1,7 L', 'Filtres à eau, lot de 3', 'Détartrant 500 ml'],
        packages: [
          {
            order: '402-0000000-0000001', shipment: 'SynthShip01', item: 'synthitem01', index: '0',
            track: 'https://www.amazon.fr/progress-tracker/package/ref=ppx_yo2ov_dt_b_track_package?_encoding=UTF8'
              + '&itemId=synthitem01&orderId=402-0000000-0000001&packageIndex=0&shipmentId=SynthShip01',
            items: ['Bouilloire électrique 1,7 L'], status: 'Livré le 9 décembre', stage: 'delivered', stays: true,
          },
          {
            order: '402-0000000-0000001', shipment: 'SynthShip02', item: 'synthitem02', index: '0',
            track: 'https://www.amazon.fr/progress-tracker/package?_encoding=UTF8&itemId=synthitem02'
              + '&orderId=402-0000000-0000001&packageIndex=0&shipmentId=SynthShip02',
            items: ['Filtres à eau, lot de 3', 'Détartrant 500 ml'], status: 'Arrive jeudi',
          },
        ],
      },
      {
        order: '402-0000000-0000002', placed: '2026-12-12', items: ['Lampe de bureau LED'], nothing: false,
        packages: [{
          order: '402-0000000-0000002', shipment: 'SynthShip03', item: null, index: '0',
          track: 'https://www.amazon.fr/progress-tracker/package?orderId=402-0000000-0000002&shipmentId=SynthShip03&packageIndex=0',
          items: ['Lampe de bureau LED'], status: 'Expédition prévue demain',
        }],
      },
      // An e-book: nothing to send (its number says so), and its only Track link leads off the site.
      { order: 'D01-0000000-0000003', placed: '2026-12-02', items: ['Livre numérique : Un roman inventé'], packages: [], nothing: true },
    ]);
    expect(answer.next).toBe('https://www.amazon.fr/your-orders/orders?timeFilter=months-3&startIndex=10');
  });

  it('reads an order card with no Track link as done, as Amazon\'s cards show one until the order is', () => {
    const cards = fixture('orders.html').split('<div class="order-card js-order-card">');
    // The second order's card without its Track link, then without its link to cancel items before it ships too.
    const noTrack = cards[2].replace(/<span class="track-package-button">.*?<\/span>/s, '');
    const noLink = noTrack.replace(/<a href="\/progress-tracker\/package\/preship\/[^"]*">[^<]*<\/a>/, '');
    const second = (card: string, rules: unknown = amazon) => (read([cards[0], cards[1], card, cards[3]].join('<div class="order-card js-order-card">'),
      orders, now, rules).orders as { order: string; packages: unknown[]; nothing: boolean }[])[1];

    // A link the rules name but skip still says the order isn't done: not shipped yet.
    expect(second(noTrack)).toMatchObject({ order: '402-0000000-0000002', packages: [], nothing: false });
    expect(second(noLink)).toMatchObject({ order: '402-0000000-0000002', packages: [], nothing: true });
    // A shop whose rules don't say so: not shipped yet.
    expect(second(noLink, { ...amazon, read: { ...amazon.read, orders: { ...amazon.read.orders, linklessDone: false } } }))
      .toMatchObject({ nothing: false });
    // Nor does a page of more packages than it reads change what either says.
    const more = Array.from({ length: 41 }, (_, index) => cards[2].replaceAll('402-0000000-0000002', `402-0000000-1${String(index).padStart(6, '0')}`)
      .replaceAll('SynthShip03', `SynthMore${index}`));
    const last = (card: string) => (read([cards[0], ...more, card].join('<div class="order-card js-order-card">'), orders)
      .orders as { order: string; nothing: boolean; packages: unknown[] }[]).slice(39).map(({ order, nothing, packages }) => [order.slice(-3), nothing, packages.length]);
    expect(last(noTrack)).toEqual([['039', false, 1], ['002', false, 0]]);
    expect(last(noLink)).toEqual([['039', false, 1], ['002', true, 0]]);
  });

  it('groups Track links by the order they name on a page without order cards', () => {
    const link = (order: string, shipment: string) => `<div><a href="/progress-tracker/package?orderId=${order}&amp;shipmentId=${shipment}`
      + `&amp;packageIndex=0"><img alt="Article ${shipment}" src="data:,"></a></div>`;
    const html = `<html lang="fr-FR"><body>${link('402-0000000-0000004', 'SynthShip04')}${link('402-0000000-0000005', 'SynthShip05')}`
      + `${link('402-0000000-0000004', 'SynthShip06')}</body></html>`;

    const answer = read(html, orders);
    expect(answer).toMatchObject({ understood: true, next: null });
    expect((answer.orders as { order: string; placed: null; packages: { shipment: string }[] }[])
      .map(({ order, placed, packages }) => ({ order, placed, shipments: packages.map(({ shipment }) => shipment) }))).toEqual([
      { order: '402-0000000-0000004', placed: null, shipments: ['SynthShip04', 'SynthShip06'] },
      { order: '402-0000000-0000005', placed: null, shipments: ['SynthShip05'] },
    ]);
  });

  it('reads the orders page a phone gets, a tile per item, its packages grouped by the order their Track link names', () => {
    const answer = read(fixture('orders-mobile.html'), orders);
    const track = (shipment: string) => 'https://www.amazon.fr/-/en/progress-tracker/package?ref=ppx_yo_mob_b_track'
      + `&orderId=402-0000000-0000004&_encoding=UTF8&shipmentId=${shipment}&packageIndex=0&vt=YOUR_ORDERS`;

    expect(answer).toMatchObject({ page: 'orders', understood: true, next: null });
    // The delivered item links to an overview page, whose order and shipment give its Track page, in the same language;
    // the cancelled order links to its details, which isn't one.
    expect(answer.orders).toEqual([
      {
        order: '402-0000000-0000004', placed: null, items: ['Desk lamp, warm white', 'USB-C cable, 2 m'], nothing: false,
        packages: [
          { order: '402-0000000-0000004', shipment: 'SynthShip07', item: null, index: '0', track: track('SynthShip07'),
            items: ['Desk lamp, warm white'], status: 'Arriving Monday' },
          { order: '402-0000000-0000004', shipment: 'SynthShip08', item: null, index: '0', track: track('SynthShip08'),
            items: ['USB-C cable, 2 m'], status: 'Arriving tomorrow' },
        ],
      },
      {
        order: '402-0000000-0000005', placed: null, items: ['Electric kettle, 1.7 L'], nothing: false,
        packages: [{
          order: '402-0000000-0000005', shipment: 'SynthShip09', item: 'synthline05', index: '0',
          track: 'https://www.amazon.fr/-/en/progress-tracker/package?orderId=402-0000000-0000005&shipmentId=SynthShip09&packageIndex=0',
          items: ['Electric kettle, 1.7 L'], status: 'Delivered 9 December', stage: 'delivered', stays: true,
        }],
      },
    ]);
  });

  describe('on orders going back to the shop', () => {
    type Box = { shipment: string; status: string; stage?: string; returned?: string; returnText?: string; stays?: boolean };
    const boxes = (html: string, rules: unknown = amazon) => (read(html, orders, now, rules).orders as { packages: Box[] }[])
      .flatMap(({ packages }) => packages).map(({ shipment, stage, returned, returnText, stays }) => ({ shipment, stage, returned, returnText, stays }));

    it('says how far each package\'s return has come, by its links and Amazon\'s words', () => {
      expect(boxes(fixture('orders-returns.html'))).toEqual([
        // Only its words say so: never a package on its way.
        { shipment: 'SynthShip10', stage: 'delivered', returned: 'under_way', returnText: 'Your refund will be processed when we receive your item.' },
        { shipment: 'SynthShip11', stage: 'delivered', returned: 'under_way', returnText: 'Return started' },
        { shipment: 'SynthShip12', stage: 'delivered', returned: 'back', returnText: 'Return complete' },
        // Refunded before the item is back.
        { shipment: 'SynthShip13', stage: 'delivered', returned: 'under_way', returnText: 'Your return is in transit. Your refund has been issued.' },
        // Refunded, and the item stays with the reader.
        { shipment: 'SynthShip14', stage: 'delivered', stays: true },
        // One of an order's two packages, and one of a package's two items.
        { shipment: 'SynthShip15', stage: 'delivered', returned: 'back', returnText: 'Refund issued' },
        { shipment: 'SynthShip16', stage: 'delivered', stays: true },
        { shipment: 'SynthShip17', stage: 'delivered', stays: true },
      ]);
    });

    it('knows a return by its link in a language whose words the rules don\'t have, and a delivered package by its own', () => {
      const other = fixture('orders-returns.html').replace(/(delivery-box__(?:primary|secondary)-text">)[^<]*/g, '$1Słowa sklepu');
      expect(boxes(other)).toEqual([
        { shipment: 'SynthShip10' },
        { shipment: 'SynthShip11', stage: 'delivered', returned: 'under_way', returnText: 'Słowa sklepu' },
        { shipment: 'SynthShip12', stage: 'delivered', returned: 'under_way', returnText: 'Słowa sklepu' },
        { shipment: 'SynthShip13', stage: 'delivered', returned: 'under_way', returnText: 'Słowa sklepu' },
        { shipment: 'SynthShip14', stage: 'delivered', stays: true },
        { shipment: 'SynthShip15', stage: 'delivered', returned: 'under_way', returnText: 'Słowa sklepu' },
        { shipment: 'SynthShip16', stage: 'delivered', stays: true },
        { shipment: 'SynthShip17', stage: 'delivered', stays: true },
      ]);
    });

    it('reads the return of a tile of the page a phone gets, and the older page\'s status link, not its offer of one', () => {
      const tile = (words: string) => fixture('orders-mobile.html').replace('Delivered 9 December', words);
      expect(boxes(tile('Your refund will be processed when we receive your item.'))[2])
        .toMatchObject({ shipment: 'SynthShip09', stage: 'delivered', returned: 'under_way' });
      expect(boxes(tile('Return complete'))[2]).toMatchObject({ returned: 'back', returnText: 'Return complete' });
      // Money alone, with no link that names a return: the end of one the app knows of, else none. Without a delivered
      // item's link, it says nothing of where the parcel is, which may still come.
      expect(boxes(tile('Refund issued'))[2]).toEqual({ shipment: 'SynthShip09', stage: 'delivered', returned: 'refunded', returnText: 'Refund issued' });
      expect(boxes(fixture('orders-returns.html').replace('Your refund will be processed when we receive your item.', 'Refund issued'))[0])
        .toEqual({ shipment: 'SynthShip10', returned: 'refunded', returnText: 'Refund issued' });
      const cart = (ref: string) => fixture('orders.html').replace('<a href="/gp/your-account/ship-track',
        `<a href="/spr/returns/cart?orderId=402-0000000-0000001&amp;ref_=${ref}">Retour</a><a href="/gp/your-account/ship-track`);
      expect(boxes(cart('ppx_yo_dt_b_rr_status_o00'))[0]).toMatchObject({ stage: 'delivered', returned: 'under_way' });
      expect(boxes(cart('ppx_yo_dt_b_return_replace_o00'))[0]).toEqual({ shipment: 'SynthShip01', stage: 'delivered', stays: true });
    });

    it('takes a package with an item the reader keeps as one that stays, and no window of a return as the parcel back', () => {
      const pop = (item: string, unit: string) => `<a href="/your-orders/pop?orderId=402-0000000-0000011&amp;lineItemId=${item}&amp;shipmentId=SynthShip11&amp;packageId=1&amp;returnUnitMappingId=${unit}">View your item</a>`;
      const second = (html: string, links: string) => html.replace(/<a href="\/your-orders\/pop[^>]*orderId=402-0000000-0000011[^<]*<\/a>/, links);
      const page = fixture('orders-returns.html');
      // Two items in the box, one going back; then both; then neither named yet beside the return's own link.
      expect(boxes(second(page, pop('a', '1%231') + pop('b', '')))[1]).toEqual({ shipment: 'SynthShip11', stage: 'delivered', stays: true });
      expect(boxes(second(page, pop('a', '1%231') + pop('b', '2%231')))[1]).toMatchObject({ returned: 'under_way' });
      expect(boxes(second(page, pop('a', '') + pop('b', '')))[1]).toMatchObject({ returned: 'under_way' });

      // A delivered package whose own link names no return: its words may start one, and never end it.
      const delivered = (words: string) => boxes(page.replace('Package was left near the front door.', words))[6];
      expect(delivered('Return started')).toMatchObject({ returned: 'under_way' });
      expect(delivered('Return complete')).toEqual({ shipment: 'SynthShip16', stage: 'delivered', stays: true });
      expect(delivered('Return window closed on 9 January')).toEqual({ shipment: 'SynthShip16', stage: 'delivered', stays: true });
    });

    it('takes a package as delivered by its link unless its status line says another stage', () => {
      const status = (words: string) => boxes(fixture('orders-returns.html').replace('Delivered 9 December', words))[6];
      expect(status('Zboże').stage).toBe('delivered');
      expect(status('Out for delivery').stage).toBeUndefined();
    });

    it.each([
      ['Return requested on 5 December: we\'ve accepted your return request', 'under_way'],
      ['The seller has approved your return request.', 'under_way'], ['We\'ve processed your return request', undefined],
      ['Once we\'ve received your return, we\'ll issue your refund', 'under_way'],
      ['We\'ve received your return. Your replacement is complete.', 'back'],
      ['Rücksendung gestartet', 'under_way'], ['Deine Erstattung wird bearbeitet, sobald wir deinen Artikel erhalten', 'under_way'],
      ['Rücksendung abgeschlossen', 'back'], ['Du musst den Artikel nicht zurücksenden. Rücksendung abgeschlossen', undefined],
      ['Retour demandé', 'under_way'], ['Votre remboursement sera traité lorsque nous recevrons votre article', 'under_way'],
      ['Retour terminé', 'back'], ['Vous n\'avez pas besoin de renvoyer l\'article. Retour terminé', undefined],
      ['Devolución solicitada', 'under_way'], ['Tu reembolso se procesará cuando recibamos el producto', 'under_way'],
      ['Devolución completada', 'back'], ['Reso avviato', 'under_way'],
      ['Il rimborso verrà elaborato non appena avremo ricevuto l\'articolo', 'under_way'], ['Reso completato', 'back'],
      ['Retour aangevraagd', 'under_way'], ['Je terugbetaling wordt verwerkt zodra we je artikel ontvangen', 'under_way'],
      ['Retour ontvangen', 'back'],
      // No return: a delay, a delivery and a refund alone.
      ['We\'ll email you when we receive the item', undefined], ['Delivered 9 December', undefined], ['Refunded', 'refunded'],
      // Nor the offer of one, and the end of the time it stood.
      ['Return window closed on 9 January 2027', undefined], ['Return request available until 9 January', undefined],
      ['Rückgabefrist abgeschlossen am 9. Januar', undefined], ['Période de retour terminée le 9 janvier', undefined],
      ['Délai de retour terminé', undefined], ['Demande de retour possible jusqu\'au 9 janvier', undefined],
      ['Plazo de devolución finalizado el 9 de enero', undefined], ['Solicitud de devolución disponible hasta el 9 de enero', undefined],
      ['Periodo di reso completato', undefined], ['Richiesta di reso possibile fino al 9 gennaio', undefined],
      ['Retourperiode voltooid', undefined],
    ])('reads "%s" as %s', (words, returned) => {
      expect(boxes(fixture('orders-mobile.html').replace('Delivered 9 December', words))[2].returned).toBe(returned);
    });

    it.each([
      ['Delivered 9 December', true], ['Zugestellt: 9. Dezember', true], ['Livré le 9 décembre', true], ['Entregado el 9 de diciembre', true],
      ['Consegnato il 9 dicembre', true], ['Bezorgd op 9 december', true],
      // Not known to have stayed: a return the app knows of stands.
      ['Dostarczono 9 grudnia', undefined], ['Return started', undefined], ['Refund issued', undefined],
    ])('reads "%s" as one that stays: %s', (words, stays) => {
      expect(boxes(fixture('orders-mobile.html').replace('Delivered 9 December', words))[2].stays).toBe(stays);
    });

    it('reads no return for a shop whose rules say nothing of one', () => {
      const silent = { ...amazon, read: { ...amazon.read, orders: { ...amazon.read.orders, returns: undefined } } };
      expect(boxes(fixture('orders-returns.html'), silent)
        .every(({ returned, stays }) => returned === undefined && stays === undefined)).toBe(true);
    });
  });

  it('takes the next orders of the page a phone gets from its state: the page with its token and filters', () => {
    const chunk = (state: object) => fixture('orders-mobile.html').replace('</body>',
      `<script type="a-state" data-a-state="{&quot;key&quot;:&quot;chunkState&quot;}">${JSON.stringify(state)}</script></body>`);
    const at = 'https://www.amazon.fr/-/en/your-orders/orders?ref_=ppx_yo_mob_b_more';

    expect(read(chunk({ nextStartIndex: 10, nextContinuationToken: '1', orderFilter: 'UNIFIED', timeFilter: 'months-3' }), at))
      .toMatchObject({ understood: true, next: `${at}&page=1&orderFilter=UNIFIED&timeFilter=months-3` });
    expect(read(chunk({ nextContinuationToken: 2, orderFilter: 'UNIFIED' }), `${at}&page=1&timeFilter=year-2025`).next)
      .toBe(`${at}&page=2&timeFilter=year-2025&orderFilter=UNIFIED`);
    // The last orders: the state names no token.
    expect(read(chunk({ orderFilter: 'UNIFIED', timeFilter: 'months-3' }), at).next).toBeNull();
  });

  it('lists a package once with every item when a tile per item links to it, and an overview link by its own index', () => {
    const tile = (href: string, item: string) => `<div class="a-box past-purchase-tile"><a class="item-card__link" href="${href}"></a>`
      + `<div class="past-purchase-tile__asin-thumbnail"><img alt="${item}" src="data:,"></div></div>`;
    const pop = (packageId: string) => `/your-orders/pop?orderId=402-0000000-0000006&amp;lineItemId=synthline06&amp;shipmentId=SynthShip10&amp;packageId=${packageId}`;
    const html = `<html lang="en-GB"><body>${tile(pop('1'), 'Plant pot')}${tile(pop('1'), 'Potting soil')}${tile(pop('2'), 'Watering can')}`
      + `${tile('/your-orders/pop?orderId=402-0000000-0000006&amp;packageId=1', 'No shipment named')}</body></html>`;
    const packages = (read(html, orders).orders as { packages: { index: string; track: string; items: string[] }[] }[])[0]!.packages;

    expect(packages.map(({ index, items }) => ({ index, items }))).toEqual([
      { index: '0', items: ['Plant pot', 'Potting soil'] },
      { index: '1', items: ['Watering can'] },
    ]);
    expect(packages[1]!.track).toBe('https://www.amazon.fr/progress-tracker/package?orderId=402-0000000-0000006&shipmentId=SynthShip10&packageIndex=1');
  });

  it('reads the pages of a site shown in another language, whose paths start with it', () => {
    const english = 'https://www.amazon.fr/-/en/progress-tracker/package?orderId=402-0000000-0000001&shipmentId=SynthShip02&packageIndex=0';

    expect(read(fixture('track-ups.html'), english)).toMatchObject({ page: 'track', understood: true, parcel: { number: '1Z999AA10123456784' } });
    expect(read(fixture('orders.html'), 'https://www.amazon.fr/-/en/your-orders/orders')).toMatchObject({ page: 'orders', understood: true });
    expect(read('<html><body></body></html>', 'https://www.amazon.fr/-/de_DE/ap/signin?arb=synthetic').page).toBe('signIn');
    // Only a language: another segment is a path the rules don't name.
    expect(read(fixture('track-ups.html'), 'https://www.amazon.fr/-/basket/progress-tracker/package').page).toBe('other');
    expect(read(fixture('track-ups.html'), english, now, { ...amazon, paths: { ...amazon.paths, language: undefined } }).page).toBe('other');
  });

  it('reads a Track page: the state code and its stage, the number, the carrier and the dated updates', () => {
    const answer = read(fixture('track-ups.html'), track);

    expect(answer).toMatchObject({ page: 'track', understood: true });
    expect(answer.parcel).toEqual({
      order: '402-0000000-0000001', shipment: 'SynthShip02', index: '0',
      code: 'OUT_FOR_DELIVERY', stage: 'out_for_delivery', text: 'Arrive aujourd’hui',
      number: '1Z999AA10123456784', carrier: 'UPS', timeZone: 'Europe/Paris',
      updates: [
        { at: '2026-12-13T08:15:00+01:00', text: 'En cours de livraison', place: 'EXEMPLEVILLE, FR', stage: 'out_for_delivery' },
        { at: '2026-12-12T18:42:00+01:00', text: 'Arrivé au centre de tri', place: 'EXEMPLEVILLE, FR' },
        { at: '2026-12-12T06:03:00+01:00', text: 'Colis en transit', place: null },
      ],
      // The update without a time can't be dated, so it isn't sent.
      dropped: 1,
    });
  });

  it('reads Amazon\'s own delivery, its promise from the page when the state has none', () => {
    const parcel = read(fixture('track-amazon.html'), track).parcel;

    expect(parcel).toMatchObject({
      shipment: 'SynthShip01', code: 'DELIVERED', stage: 'delivered', text: 'Livré mercredi 9 décembre',
      number: 'TBA312345678901', carrier: 'Amazon',
      updates: [
        { at: '2026-12-09T14:02:00+01:00', text: 'Livré, remis en main propre', place: 'Exempleville', stage: 'delivered' },
        { at: '2026-12-09T07:31:00+01:00', text: 'Le colis est en cours de livraison', place: null },
      ],
    });
  });

  it('reads a parcel in a locker or at a pickup point as waiting there, and as delivered once collected', () => {
    const state = (html: string) => html.replace('"shortStatus":"AVAILABLE_FOR_PICKUP"', '$&,"progressTracker":{"lastReachedMilestone":"DELIVERED"}');
    const waiting = read(state(updatesPage('pt-PT', 'Europe/Madrid', [['11 de dezembro', [['11:28', 'Disponível para recolha'], ['10:17', 'Entrega em curso']]]],
      'AVAILABLE_FOR_PICKUP')), track).parcel;
    expect(waiting).toMatchObject({ code: 'AVAILABLE_FOR_PICKUP', stage: 'ready_for_pickup',
      updates: [{ stage: 'ready_for_pickup' }, { stage: 'out_for_delivery' }] });
    const collected = read(updatesPage('pt-PT', 'Europe/Madrid', [['12 de dezembro', [['10:20', 'Recolhido pelo cliente']]],
      ['11 de dezembro', [['11:28', 'Disponível para recolha']]]], 'PICKED_UP'), track).parcel;
    expect(collected).toMatchObject({ code: 'PICKED_UP', stage: 'delivered', updates: [{ stage: 'delivered' }, { stage: 'ready_for_pickup' }] });
  });

  it('reads an order not shipped yet as a package without a number', () => {
    expect(read(fixture('track-not-shipped.html'), track).parcel).toMatchObject({
      order: '402-0000000-0000002', code: 'SHIPPING_SOON', stage: 'registered', text: 'Expédition prévue demain',
      number: null, carrier: null, updates: [], dropped: 0,
    });
  });

  it('takes the first of the state\'s codes that has a stage, as the scraper does for share links', () => {
    const html = fixture('track-not-shipped.html');
    const withState = (state: string) => html.replace('"shortStatus":"SHIPPING_SOON","exceptionStateIdentifier":"NOT_APPLICABLE"', state);

    expect(read(withState('"shortStatus":"IN_TRANSIT","exceptionStateIdentifier":"LOST"'), track).parcel)
      .toMatchObject({ code: 'LOST', stage: 'exception' });
    expect(read(withState('"shortStatus":"IN_TRANSIT","exceptionStateIdentifier":"NO_INFORMATION_AVAILABLE"'), track).parcel)
      .toMatchObject({ code: 'IN_TRANSIT', stage: 'in_transit' });
    // A status the table doesn't know yet gives way to the progress bar's milestone…
    expect(read(withState('"shortStatus":"SOMETHING_NEW","exceptionStateIdentifier":"NOT_APPLICABLE"'), track).parcel)
      .toMatchObject({ code: 'ORDER_PLACED', stage: 'registered' });
    // …and with none known, the first is sent as it is, for the server's table.
    expect(read(withState('"shortStatus":"SOMETHING_NEW","exceptionStateIdentifier":"NOT_APPLICABLE"')
      .replace('"lastReachedMilestone":"ORDER_PLACED"', '"lastReachedMilestone":"ANOTHER_NEW"'), track).parcel)
      .toMatchObject({ code: 'SOMETHING_NEW', stage: null });
  });

  it('says it didn\'t understand a Track page without its state, or an orders page without orders', () => {
    expect(read('<html><body><h1>Une page changée</h1></body></html>', track)).toMatchObject({ page: 'track', understood: false });
    expect(read('<html><body><h1>Une page changée</h1></body></html>', orders))
      .toMatchObject({ page: 'orders', understood: false, orders: [], next: null });
  });

  it('reads an empty list as understood, with no orders, on the page a phone gets and the one a computer gets', () => {
    for (const name of ['orders-empty-mobile.html', 'orders-empty.html']) {
      expect(read(fixture(name), orders), name).toMatchObject({ page: 'orders', understood: true, orders: [], next: null });
    }
    // A link that names an order, which the reader can't read: the page changed, it isn't empty.
    const changed = fixture('orders-empty.html')
      .replace('</p>', '</p><a href="/gp/your-account/order-details?orderID=402-0000000-0000009">Détails</a>');
    expect(read(changed, orders)).toMatchObject({ page: 'orders', understood: false, orders: [] });
    expect(read(fixture('orders-empty.html'), orders, now, { ...amazon, read: { ...amazon.read, orders: { ...amazon.read.orders, list: [] } } }))
      .toMatchObject({ understood: false });
  });

  it('reads nothing on a sign-in or check page, nor off the site', () => {
    const signIn = read(fixture('signin.html'), 'https://www.amazon.fr/ap/signin?openid.return_to=synthetic');

    expect(signIn).toEqual({ schema: 1, rules: amazon.version, page: 'signIn', understood: true });
    expect(JSON.stringify(signIn)).not.toContain('example.com');
    // A password field anywhere stops it, whatever the address.
    expect(read(fixture('signin.html'), orders).page).toBe('signIn');
    expect(read('<html><body></body></html>', 'https://www.amazon.fr/ap/cvf/request?arb=synthetic').page).toBe('check');
    expect(read(fixture('orders.html'), 'https://www.amazon.de/your-orders/orders')).toMatchObject({ page: 'other', understood: false });
    expect(read(fixture('orders.html'), 'http://www.amazon.fr/your-orders/orders').page).toBe('other');
    expect(read(fixture('orders.html'), 'https://www.amazon.fr/gp/help/customer/display.html').page).toBe('other');
  });

  it('dates updates in the page\'s language and time zone, a day without a year in the last year', () => {
    const january = Date.UTC(2027, 0, 3, 12, 0);
    const english = updatesPage('en-GB', 'Europe/London', [
      ['Yesterday', [['10:20 AM', 'Out for delivery']]],
      ['Tuesday, 29 December', [['2:30 PM', 'Arrived at a carrier facility'], ['12:05 AM', 'Departed']]],
      ['Wednesday, 15 July', [['9:05 AM', 'Label created']]],
    ]);
    expect((read(english, track, january).parcel as { updates: unknown }).updates).toEqual([
      { at: '2027-01-02T10:20:00+00:00', text: 'Out for delivery', place: null, stage: 'out_for_delivery' },
      { at: '2026-12-29T14:30:00+00:00', text: 'Arrived at a carrier facility', place: null },
      { at: '2026-12-29T00:05:00+00:00', text: 'Departed', place: null },
      { at: '2026-07-15T09:05:00+01:00', text: 'Label created', place: null },
    ]);

    const german = updatesPage('de-DE', 'Europe/Berlin', [
      ['Gestern', [['21:40', 'Zugestellt']]],
      ['Dienstag, 29. Dez.', [['14:30', 'In Zustellung']]],
      ['Montag, 28. Dezember 2026', [['6:05', 'Sendung im Paketzentrum']]],
    ]);
    expect((read(german, track, january).parcel as { updates: unknown }).updates).toEqual([
      { at: '2027-01-02T21:40:00+01:00', text: 'Zugestellt', place: null, stage: 'delivered' },
      { at: '2026-12-29T14:30:00+01:00', text: 'In Zustellung', place: null, stage: 'out_for_delivery' },
      { at: '2026-12-28T06:05:00+01:00', text: 'Sendung im Paketzentrum', place: null },
    ]);

    const spanish = updatesPage('es-ES', 'Europe/Madrid', [['mar, 8 dic', [['14:30', 'En reparto']]]]);
    expect((read(spanish, track).parcel as { updates: unknown }).updates)
      .toEqual([{ at: '2026-12-08T14:30:00+01:00', text: 'En reparto', place: null, stage: 'out_for_delivery' }]);
  });

  it('reads an afternoon in the words a page tells it in, which are longer in Portuguese than in the engine\'s short ones', () => {
    const day = (lang: string, date: string, hours: string[]) => times(updatesPage(lang, 'Europe/Madrid',
      [[date, hours.map((hour, index) => [hour, `Update ${index}`])]]), 'amazon.es').map((at) => at.slice(11, 16));
    expect(day('pt-PT', '11 de dezembro', ['8:39 da tarde', '1:39 da tarde', '12:10 da tarde', '9:38 da manhã', '12:05 da manhã']))
      .toEqual(['20:39', '13:39', '12:10', '09:38', '00:05']);
    expect(day('pt-PT', '11 de dezembro', ['1:39 PM', '1:38 p.m.', '9:38 AM'])).toEqual(['13:39', '13:38', '09:38']);
    expect(day('es-ES', '11 de diciembre', ['8:39 p. m.', '1:39 de la tarde', '9:38 a. m.'])).toEqual(['20:39', '13:39', '09:38']);
    expect(day('nl-NL', '11 december', ['1:39 p.m.', '9:38 a.m.', '13:20'])).toEqual(['13:39', '09:38', '13:20']);
    // A word of both halves of the day tells neither: Polish says "w nocy" at 23:00 and at 01:00.
    expect(day('pl-PL', '11 grudnia', ['1:39 w nocy', '3:10 po południu'])).toEqual(['01:39', '15:10']);
  });

  it('dates updates in any language from the engine\'s calendar data: month names beside a day, marks, digits, numbers', () => {
    // Japanese: numbers each followed by their mark, the day's mark run into the weekday, before noon in its words.
    const japanese = updatesPage('ja-JP', 'Asia/Tokyo', [
      ['12月12日土曜日', [['午後3:30', '配達完了']]],
      ['2026年12月11日', [['午前9:05', '輸送中']]],
      ['2026/12/10', [['12:05', '出荷']]],
    ]);
    expect(times(japanese, 'amazon.co.jp')).toEqual(['2026-12-12T15:30:00+09:00', '2026-12-11T09:05:00+09:00', '2026-12-10T12:05:00+09:00']);
    // Korean: the marks are part of the month's name, the time's half before it.
    const korean = updatesPage('ko-KR', 'Asia/Seoul', [['12월 12일 (토)', [['오후 3:30', '배송 완료'], ['오전 12:05', '배송 중']]]]);
    expect(times(korean, 'amazon.com')).toEqual(['2026-12-12T15:30:00+09:00', '2026-12-12T00:05:00+09:00']);
    // Arabic, in Arabic digits.
    const arabic = updatesPage('ar-EG', 'Africa/Cairo', [['السبت، ١٢ ديسمبر', [['٣:٣٠ م', 'تم التوصيل']]]]);
    expect(times(arabic, 'amazon.eg')).toEqual(['2026-12-12T15:30:00+02:00']);
    // Months beside a day in the form they take there: Polish, Russian and Hebrew.
    const polish = updatesPage('pl-PL', 'Europe/Warsaw', [['sobota, 12 grudnia', [['14:30', 'Doręczono']]]]);
    expect(times(polish, 'amazon.pl')).toEqual(['2026-12-12T14:30:00+01:00']);
    const russian = updatesPage('ru-RU', 'Europe/Moscow', [['12 декабря', [['14:30', 'Доставлено']]]]);
    expect(times(russian, 'amazon.de')).toEqual(['2026-12-12T14:30:00+03:00']);
    const hebrew = updatesPage('he-IL', 'Asia/Jerusalem', [['יום שבת, 12 בדצמבר', [['14:30', 'נמסר']]]]);
    expect(times(hebrew, 'amazon.com')).toEqual(['2026-12-12T14:30:00+02:00']);
    // Hindi in Devanagari digits, Turkish, and English as the United States writes a day and a time.
    const hindi = updatesPage('hi-IN', 'Asia/Kolkata', [['१२ दिसंबर', [['३:३० pm', 'डिलीवर किया गया']]]]);
    expect(times(hindi, 'amazon.in')).toEqual(['2026-12-12T15:30:00+05:30']);
    const turkish = updatesPage('tr-TR', 'Europe/Istanbul', [['12 Aralık Cumartesi', [['14:30', 'Teslim edildi']]]]);
    expect(times(turkish, 'amazon.com.tr')).toEqual(['2026-12-12T14:30:00+03:00']);
    const american = updatesPage('en-US', 'America/Los_Angeles', [
      ['Saturday, December 12', [['3:30 PM', 'Delivered']]], ['12/11', [['9:05 AM', 'Shipped']]], ['2026-12-10', [['12:40 AM', 'Ordered']]],
    ]);
    expect(times(american, 'amazon.com')).toEqual(['2026-12-12T15:30:00-08:00', '2026-12-11T09:05:00-08:00', '2026-12-10T00:40:00-08:00']);
  });

  it('gives the newest update the page\'s own state when it is delivered or out for delivery, whatever its words', () => {
    const page = (status: string) => updatesPage('ja-JP', 'Asia/Tokyo', [['12月12日', [['15:30', '配達完了'], ['8:10', '輸送中']]]], status);
    expect(parcelOf(page('DELIVERED'), 'amazon.co.jp').updates.map(({ stage }) => stage)).toEqual(['delivered', undefined]);
    expect(parcelOf(page('OUT_FOR_DELIVERY'), 'amazon.co.jp').updates.map(({ stage }) => stage)).toEqual(['out_for_delivery', undefined]);
    expect(parcelOf(page('IN_TRANSIT'), 'amazon.co.jp').updates.map(({ stage }) => stage)).toEqual([undefined, undefined]);
  });

  it('reads the carrier in any language: the shop itself when its name is a word of the header, else after a colon', () => {
    const carrier = (header: string, lang = 'ja-JP') => parcelOf(updatesPage(lang, 'Asia/Tokyo', [], 'IN_TRANSIT', header), 'amazon.co.jp').carrier;
    expect(carrier('Amazonが配送します')).toBe('Amazon');
    expect(carrier('Delivered by Amazon Logistics', 'en-US')).toBe('Amazon');
    expect(carrier('配送業者：ヤマト運輸')).toBe('ヤマト運輸');
    expect(carrier('Shipped with UPS', 'en-US')).toBe('UPS');
    expect(carrier('AmazonFresh partner', 'en-US')).toBe('AmazonFresh partner');
  });

  it('falls back on the site\'s time zone when the page names none it knows', () => {
    const html = updatesPage('fr-FR', 'Mars/Olympus', [['samedi 12 décembre', [['18:42', 'Arrivé']]]]);
    expect(read(html, track).parcel).toMatchObject({ timeZone: 'Europe/Paris', updates: [{ at: '2026-12-12T18:42:00+01:00' }] });
  });

  it('reads nothing but the page kind with rules that have no read section', () => {
    expect(read(fixture('orders.html'), orders, now, { ...amazon, read: undefined })).toMatchObject({ page: 'orders', understood: false, orders: [] });
  });

  it('sends what a page it didn\'t understand is made of, in counts and shapes, without its words', () => {
    // The shop renamed its order cards and Track links: the reader finds no order on the orders page.
    const changed = fixture('orders.html').replaceAll('order-card', 'yo-card').replaceAll('track-package-button', 'yo-track')
      .replaceAll('progress-tracker/package', 'yo/suivi').replaceAll('ship-track', 'yo-suivi');
    const answer = read(changed, 'https://www.amazon.fr/-/fr/your-orders/orders?timeFilter=months-3&ref_=synthetic');
    const census = answer.census as Census;

    expect(answer).toMatchObject({ page: 'orders', understood: false, orders: [] });
    expect(census).toMatchObject({ page: 'orders', host: null, path: '/your-orders/orders', language: 'fr-FR', width: null });
    expect(census.fingerprint).toMatch(/^[0-9a-f]{8}$/);
    expect(census.elements).toBe(page(changed).getElementsByTagName('*').length);
    expect(census.selectors).toContainEqual({ rule: 'orders.card', selector: '.order-card', count: 0 });
    expect(census.selectors).toContainEqual({ rule: 'orders.items', selector: '.yohtmlc-product-title', count: 4 });
    expect(census.selectors.filter(({ rule }) => rule === 'orders.links').map(({ count }) => count)).toEqual([0, 0, 0, 0]);
    expect(census.selectors).toContainEqual({ rule: 'track.updates.row', selector: '#tracking-events-container .a-spacing-large', count: 0 });
    // Its links to the site: a part of a path the rules don't name is a star, and its parameters are only named.
    expect(census.links[0]).toEqual({ path: '/dp/*', params: [], count: 6 });
    expect(census.links).toContainEqual({ path: '/yo/*/*', params: ['_encoding', 'itemId', 'orderId', 'packageIndex', 'shipmentId'], count: 1 });
    expect(census.links).toContainEqual({ path: '/your-orders/orders', params: ['startIndex', 'timeFilter'], count: 1 });
    const text = JSON.stringify(census);
    for (const word of ['Bouilloire', 'Lampe', '402-', 'SynthShip', 'synthitem', 'B0SYNTH', 'example.com', 'Ailleurs']) expect(text).not.toContain(word);

    // The same page with other orders has the same fingerprint; a page made otherwise has another.
    const other = read(changed.replaceAll('402-0000000-000000', '171-1234567-765432'), orders).census as Census;
    expect(other.fingerprint).toBe(census.fingerprint);
    expect((read(fixture('orders.html').replace('order-card', 'yo-new-card'), track).census as Census).fingerprint).not.toBe(census.fingerprint);
    // Off the site: only the host it is on.
    expect(read(fixture('orders.html'), 'https://www.amazon.de/your-orders/orders').census)
      .toMatchObject({ page: 'other', host: 'www.amazon.de', path: null, selectors: [], links: [] });
    // A page it understood has none.
    expect(read(fixture('orders.html'), orders)).not.toHaveProperty('census');
    expect(read(fixture('signin.html'), orders)).not.toHaveProperty('census');
  });

  it('masks a page a reader chose to send, and answers its layout with what the rules find and no word of theirs', () => {
    const pages: [string, string][] = [
      ['orders.html', orders], ['orders-mobile.html', orders.replace('.fr/', '.fr/-/en/')], ['orders-empty.html', orders],
      ['orders-empty-mobile.html', orders], ['track-amazon.html', track], ['track-ups.html', track], ['track-not-shipped.html', track],
    ];
    const kept = keptWords(['fr-FR', 'en-GB']);
    for (const [name, url] of pages) {
      const doc = page(fixture(name));
      const before = reader(page(fixture(name)), url, amazon, 'amazon.fr', now);
      const answer = reader(doc, url, amazon, 'amazon.fr', now, { sample: true });
      const sample = answer.sample as { layout: string; cut: boolean };
      const layout = page(sample.layout);

      expect(sample.cut, name).toBe(false);
      // The reader reads the layout as it read the page: same kind, same answer as far as the page's layout holds it,
      // and each of the rules' selectors finds as many elements in it.
      const again = reader(layout, url, amazon, 'amazon.fr', now, { sample: true });
      expect(again.page, name).toBe(before.page);
      expect(again.understood, name).toBe(before.understood);
      expect((again.census as Census).selectors, name).toEqual((answer.census as Census).selectors);
      // No word of the page is left in it, nor in the page itself, but for the names of months and days and the rules' own.
      for (const [where, words] of [['layout', wordsOf(layout)], ['page', wordsOf(doc)]] as const) {
        const left = words.filter((word) => !/^[xX]+$/.test(word) && !kept.has(fold(word)));
        expect(left, `${name}: ${where}`).toEqual([]);
      }
      expect(sample.layout, name).not.toMatch(/402-|D01-|[Ss]ynth|example\.com|data:/);
      for (const image of doc.querySelectorAll('img')) expect(image.style.filter, name).toBe('brightness(0) invert(0.84)');
    }
  });

  it('keeps the page state\'s codes, locale and time zone in a masked Track page, and its links to the site by their shape', () => {
    const answer = reader(page(fixture('track-amazon.html')), track, amazon, 'amazon.fr', now, { sample: true });
    const layout = page((answer.sample as { layout: string }).layout);
    const script = layout.querySelector("script[type='a-state']");
    const state = JSON.parse(script?.textContent ?? '') as Record<string, unknown>;

    expect(JSON.parse(script?.getAttribute('data-a-state') ?? '')).toEqual({ key: 'page-state' });
    expect(state).toMatchObject({ orderId: '000-0000000-0000000', timezone: 'Europe/Paris' });
    expect(Object.values(state)).toContain('DELIVERED');
    const orderLinks = reader(page(fixture('orders.html')), orders, amazon, 'amazon.fr', now, { sample: true });
    const links = [...page((orderLinks.sample as { layout: string }).layout).querySelectorAll('a[href]')].map((link) => link.getAttribute('href'));
    expect(links).toContain('https://www.amazon.fr/progress-tracker/package?orderId=000-0000000-0000000&shipmentId=XxxxxXxxx00&packageIndex=0');
    expect(links).toContain('https://elsewhere.invalid/progress-tracker/package');
    expect(links).toContain('https://www.amazon.fr/dp/*');
  });

  it('masks nothing on a page with a password field, a check or a page off the site', () => {
    for (const [name, url] of [['signin.html', orders], ['orders.html', 'https://www.amazon.fr/ap/cvf/request'], ['orders.html', 'https://www.amazon.de/your-orders/orders']]) {
      const doc = page(fixture(name));
      const text = doc.body.textContent;
      expect(reader(doc, url, amazon, 'amazon.fr', now, { sample: true }).sample, `${name} ${url}`).toBeNull();
      expect(doc.body.textContent).toBe(text);
    }
  });

  it('greys a masked page\'s background pictures in a window', () => {
    document.documentElement.innerHTML = '<head></head><body><div class="tile" style="background-image: url(https://example.com/p.jpg)">Lampe</div></body>';
    reader(document, orders, amazon, 'amazon.fr', now, { sample: true });
    const tile = document.querySelector<HTMLElement>('.tile');
    expect(tile?.style.backgroundImage).toBe('none');
    expect(tile?.textContent).toBe('Xxxxx');
  });

  it('holds only selectors and patterns that work', () => {
    const blank = page('<html><body></body></html>');
    const { orders: list, track: one } = amazon.read;
    const css = (entry: string | { css: string }) => typeof entry === 'string' ? entry : entry.css;
    const selectors = [...list.links, ...list.card, ...list.placed, ...list.box, ...list.items.map(css), ...list.status, ...list.next, ...list.list, ...list.returns.text,
      one.state.css, ...one.promise, ...one.number, ...one.carrier, ...Object.values(one.updates)];
    for (const selector of selectors) expect(() => blank.querySelectorAll(selector), selector).not.toThrow();
    for (const prefix of one.carrierPrefixes) expect(() => new RegExp(prefix, 'iu'), prefix).not.toThrow();
    // Read on folded text: no accent or capital in them ever matches.
    const { offer, kept, underWay, back, refunded, stays } = list.returns;
    for (const words of [offer, kept, underWay, back, refunded, stays].flat()) {
      expect(() => new RegExp(words), words).not.toThrow();
      expect(fold(words), words).toBe(words);
    }
    for (const site of amazon.sites) {
      expect(() => new Intl.DateTimeFormat(site.locales, { timeZone: site.timeZone }), site.site).not.toThrow();
      expect(site.hosts, site.site).toEqual([`www.${site.site}`, site.site]);
    }
    expect(new RegExp(one.numberPattern).test('TRACKING')).toBe(false);
    expect(new RegExp(list.orderPattern).test('402-0000000-0000001')).toBe(true);
    expect('/-/en/your-orders/orders'.replace(new RegExp(amazon.paths.language), '')).toBe('/your-orders/orders');
  });
});

describe('the shop reader asked for a parcel\'s share link', () => {
  /** XMLHttpRequest as the page's window holds it: what the reader asked, answered by the test. */
  class Request {
    static made: Request[] = [];
    method = '';
    url = '';
    headers: Record<string, string> = {};
    body = '';
    timeout = 0;
    responseText = '';
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    ontimeout: (() => void) | null = null;
    constructor() { Request.made.push(this); }
    open(method: string, url: string) { this.method = method; this.url = url; }
    setRequestHeader(name: string, value: string) { this.headers[name] = value; }
    send(body: string) { this.body = body; }
  }

  type Shared = { done: boolean; link?: string | null } | undefined;
  const view = window as unknown as { XMLHttpRequest: unknown; peekShare?: Shared };
  const token = '<script>window.ue_csm = window; var csrfToken = \'SynthToken0000000000\';</script>';
  /** The Track page in the window's own document, as the apps' web views hold it, with its token or without. */
  const asked = (html: string, options: { share?: boolean | typeof wanted } = { share: true }, url = track) => {
    document.body.innerHTML = html;
    return reader(document, url, amazon, 'amazon.fr', now, options);
  };

  let real: unknown;
  beforeEach(() => {
    real = view.XMLHttpRequest;
    view.XMLHttpRequest = Request;
    Request.made = [];
    delete view.peekShare;
  });
  afterEach(() => {
    view.XMLHttpRequest = real;
    document.body.innerHTML = '';
  });

  it('posts the page\'s token and the parcel\'s order, shipment and package as its Share button does, and keeps the link', () => {
    const answer = asked(fixture('track-amazon.html') + token);
    expect(answer).toMatchObject({ page: 'track', understood: true, share: true });
    expect(Request.made).toHaveLength(1);
    const [request] = Request.made;
    expect(request).toMatchObject({
      method: 'POST', url: 'https://www.amazon.fr/progress-tracker/package/actions/share-tracking-url', timeout: 8000,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' },
    });
    expect(Object.fromEntries(new URLSearchParams(request!.body))).toEqual({
      csrfToken: 'SynthToken0000000000', orderId: '402-0000000-0000001', shipmentId: 'SynthShip01', packageIndex: '0',
      baseUrl: '/progress-tracker/package/share/?unauthenticated=1&vt=SHARED_PACKAGE_TRACKING',
    });
    expect(view.peekShare).toEqual({ done: false });

    request!.responseText = '{"value":"https://amzn.eu/d/SynthLink1","responseCode":"SUCCESS","success":true}';
    request!.onload!();
    expect(view.peekShare).toEqual({ done: true, link: 'https://amzn.eu/d/SynthLink1' });
  });

  it('keeps no link where the shop refuses, fails or answers something else', () => {
    const answers: [string, (request: Request) => void][] = [
      ['a refusal', (request) => {
        request.responseText = '{"value":"https://www.amazon.fr/gp/sign-in.html","responseCode":"INVALID_TOKEN"}';
        request.onload!();
      }],
      ['a page', (request) => {
        request.responseText = '<html></html>';
        request.onload!();
      }],
      ['no address', (request) => {
        request.responseText = '{"value":"javascript:alert(1)","success":true}';
        request.onload!();
      }],
      ['an error', (request) => request.onerror!()],
      ['no answer in time', (request) => request.ontimeout!()],
    ];
    for (const [what, answer] of answers) {
      Request.made = [];
      expect(asked(fixture('track-amazon.html') + token).share, what).toBe(true);
      answer(Request.made[0]!);
      expect(view.peekShare, what).toEqual({ done: true, link: null });
    }
  });

  it('asks nothing unless asked to, on a page without its token, on another page, or for a shop without a way to', () => {
    expect(asked(fixture('track-amazon.html') + token, {})).not.toHaveProperty('share');
    expect(asked(fixture('track-amazon.html')).share).toBe(false);
    expect(asked(fixture('orders-mobile.html') + token, { share: true }, orders).share).toBe(false);
    expect(asked(fixture('track-amazon.html') + token, { share: true }, track.replace('www.amazon.fr', 'www.example.com')).share).toBe(false);
    const silent = structuredClone(amazon) as { read: { track: { share?: unknown } } };
    delete silent.read.track.share;
    document.body.innerHTML = fixture('track-amazon.html') + token;
    expect(reader(document, track, silent, 'amazon.fr', now, { share: true })).not.toHaveProperty('share');
    expect(Request.made).toEqual([]);
  });

  /** Temu's orders page in the window's own document, asked for the link of `share`'s package. */
  const askedTemu = (share: true | { order: unknown; shipment: unknown }, rules: unknown = temu, name = 'orders-mobile.html') => {
    const shown = new DOMParser().parseFromString(readFileSync(join(shared, 'fixtures', 'temu', name), 'utf8'), 'text/html');
    document.body.replaceChildren(...[...shown.querySelectorAll('script')].map((script) => document.importNode(script, true)));
    return reader(document, 'https://www.temu.com/bgt_orders.html', rules, 'temu.com', now, { share });
  };
  const wanted = { order: 'PO-211-00000000000000002', shipment: 'SynthPkg02' };

  it('posts a package\'s order and number as Temu\'s orders page does, and keeps the link its answer holds', () => {
    expect(askedTemu(wanted)).toMatchObject({ page: 'orders', understood: true, share: true });
    expect(Request.made).toHaveLength(1);
    const [request] = Request.made;
    expect(request).toMatchObject({
      method: 'POST', url: 'https://www.temu.com/api/bg-euler/share/generate_url', timeout: 8000,
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    });
    expect(JSON.parse(request!.body)).toEqual({ parent_order_sn: wanted.order, package_sn: wanted.shipment, share_platform: 'copy_link' });

    request!.responseText = '{"success":true,"result":{"share_url":"https://share.temu.com/SynthLink01"}}';
    request!.onload!();
    expect(view.peekShare).toEqual({ done: true, link: 'https://share.temu.com/SynthLink01' });

    // Asked again too soon, Temu refuses.
    for (const refused of ['{"success":false,"errorMsg":"Idempotent"}', '{"success":true,"result":null}']) {
      askedTemu(wanted);
      const again = Request.made.at(-1)!;
      again.responseText = refused;
      again.onload!();
      expect(view.peekShare, refused).toEqual({ done: true, link: null });
    }
  });

  it('asks nothing on an orders page without the package, the page\'s orders or the rules to', () => {
    expect(askedTemu({ order: wanted.order, shipment: null }).share).toBe(false);
    expect(askedTemu({ order: '', shipment: wanted.shipment }).share).toBe(false);
    expect(askedTemu(true)).not.toHaveProperty('share');
    expect(asked(fixture('orders-mobile.html') + token, { share: wanted }, orders)).not.toHaveProperty('share');
    const elsewhere = structuredClone(temu);
    elsewhere.read.orders.share.path = '/api/bg-euler/order/cancel';
    expect(askedTemu(wanted, elsewhere).share).toBe(false);
    document.body.innerHTML = '';
    expect(reader(document, 'https://www.temu.com/bgt_orders.html', temu, 'temu.com', now, { share: wanted }))
      .toMatchObject({ understood: false, share: false });
    expect(Request.made).toEqual([]);
  });
});

describe('the shop reader on Temu', () => {
  const temuPage = (name: string) => readFileSync(join(shared, 'fixtures', 'temu', name), 'utf8');
  const temuOrders = 'https://www.temu.com/bgt_orders.html';
  const readTemu = (html: string, url = temuOrders) => reader(page(html), url, temu, 'temu.com', now);

  it('reads the orders out of the JSON the phone page is built from: each order\'s number, day, items and stage', () => {
    const answer = readTemu(temuPage('orders-mobile.html'));

    expect(answer).toMatchObject({ schema: 1, rules: temu.version, page: 'orders', understood: true, next: null });
    expect(answer.orders).toEqual([
      {
        // Ordered at 00:30 in Zurich, the page's own time zone, on the 13th: still the 12th in UTC.
        order: 'PO-211-00000000000000001', placed: '2026-12-13', stage: 'preparing', nothing: false,
        items: ['Phone stand {adjustable}, "aluminium"', 'Desk lamp, warm white'],
        // The warehouse is still preparing it: its only package is Temu's placeholder, so it isn't shipped yet.
        packages: [],
      },
      {
        order: 'PO-211-00000000000000002', placed: '2026-12-10', nothing: false,
        items: ['Wool socks, 3 pairs', 'Rain cover'],
        // The page names the package's carrier and number. A package whose Track link leaves the site, with no number, is none.
        packages: [{
          order: 'PO-211-00000000000000002', shipment: 'SynthPkg02', item: null, index: null,
          track: 'https://www.temu.com/bgst_express.html?parent_order_sn=PO-211-00000000000000002&package_sn=SynthPkg02&transport_method=0',
          items: ['Wool socks, 3 pairs'], status: 'In transit', number: 'SY000000003FR', carrier: 'Colissimo',
        }],
      },
      {
        order: 'PO-211-00000000000000003', placed: '2026-12-03', nothing: false,
        items: ['Bike bell', 'Tyre levers'],
        // A delivered package with its number and no Track link, listed in both of the page's lists: one package, with
        // the items of both.
        packages: [{
          order: 'PO-211-00000000000000003', shipment: 'SynthPkg04', item: null, index: null, track: null,
          items: ['Bike bell', 'Tyre levers'], status: 'Delivered', number: 'SY000000004FR', carrier: 'La Poste', stage: 'delivered',
        }],
      },
    ]);
  });

  it('keeps a number only where it fits the Track page\'s numbers, and a package without one only with a Track link', () => {
    const changed = temuPage('orders-mobile.html').replace('"trackingNumber":"SY000000004FR"', '"trackingNumber":"n/a"')
      .replace('"wayBillSn":"SY000000003FR"', '"wayBillSn":12345678901');
    const [, shipped, delivered] = readTemu(changed).orders as { packages: Record<string, unknown>[] }[];

    expect(shipped.packages[0]).toMatchObject({ shipment: 'SynthPkg02', number: '12345678901' });
    expect(delivered.packages).toEqual([]);
  });

  it('leaves an order whose packages are past the 40 it reads, rather than take it as not shipped yet', () => {
    const html = temuPage('orders-mobile.html');
    const more = Array.from({ length: 41 }, (_, index) => `{"packageSn":"SynthMore${index}","trackingNumber":"SY1000000${String(index).padStart(2, '0')}FR"}`).join(',');
    const listOf = (page: string) => (readTemu(page).orders as { order: string; packages: unknown[] }[]).map(({ order, packages }) => [order.slice(-1), packages.length]);
    expect(listOf(html)).toEqual([['1', 0], ['2', 1], ['3', 1]]);
    expect(listOf(html.replace('{"packageName":"Package 1","packageSn":"SynthPkg02"', `${more},$&`))).toEqual([['1', 0], ['2', 40]]);
  });

  it('reads an empty list as nothing to add, and a page without its JSON as one it doesn\'t understand', () => {
    expect(readTemu(temuPage('orders-empty-mobile.html'))).toMatchObject({ page: 'orders', understood: true, orders: [] });
    // The computer's page fills its list after it loads, and a page whose JSON doesn't parse has none.
    expect(readTemu('<html><body><script>window.rawData={"store":{}};</script></body></html>'))
      .toMatchObject({ page: 'orders', understood: false, orders: [] });
    expect(readTemu(temuPage('orders-mobile.html').replace(';document.dispatchEvent', '')
      .replace('"renderKey":"PO-211-00000000000000002"}', '"renderKey":')))
      .toMatchObject({ page: 'orders', understood: false });
  });

  it('runs nothing of the page and reads nothing off its JSON but what the rules name', () => {
    const answer = JSON.stringify(readTemu(temuPage('orders-mobile.html')));

    expect(answer).not.toContain('synthetic');
    expect(answer).not.toContain('example.com');
    expect(answer).not.toContain('goods.html');
  });
});

describe('the shop reader on AliExpress', () => {
  const aliPage = (name: string) => readFileSync(join(shared, 'fixtures', 'aliexpress', name), 'utf8');
  const aliOrders = 'https://www.aliexpress.com/p/order/index.html';
  const aliTrack = (order: string) => `https://www.aliexpress.com/s/ae-tracking/index?tradeOrderId=${order}`;
  const readAli = (html: string, url = aliOrders) => reader(page(html), url, aliexpress, 'aliexpress.com', now);

  it('reads each order card as an order with one package on the order\'s Track page, and a cancelled one as nothing', () => {
    const answer = readAli(aliPage('orders-mobile.html'));

    expect(answer).toMatchObject({ schema: 1, rules: aliexpress.version, page: 'orders', understood: true, next: null });
    expect(answer.orders).toEqual([
      {
        order: '8100000000000001', placed: '2026-12-04', nothing: false,
        items: ['USB-C cable, 2 m, braided', 'Phone case, clear'],
        // The card links to the order's details; AliExpress tracks the whole order on one Track page.
        packages: [{
          order: '8100000000000001', shipment: null, item: null, index: null, track: aliTrack('8100000000000001'),
          items: ['USB-C cable, 2 m, braided', 'Phone case, clear'], status: 'Awaiting delivery',
        }],
      },
      {
        order: '8100000000000002', placed: '2026-11-20', stage: 'delivered', nothing: false, items: ['Seed tray, 12 cells'],
        packages: [{
          order: '8100000000000002', shipment: null, item: null, index: null, track: aliTrack('8100000000000002'),
          items: ['Seed tray, 12 cells'], status: 'Completed', stage: 'delivered',
        }],
      },
      // A cancelled order's card still links to its details, but there is nothing to track.
      { order: '8100000000000003', placed: '2026-12-01', stage: 'cancelled', nothing: true, items: ['Bike light set'], packages: [] },
    ]);
  });

  it('reads the page a wide screen gets, whose cards aren\'t links, as the one a phone gets', () => {
    const wide = readAli(aliPage('orders-computer.html'));

    expect(wide).toMatchObject({ page: 'orders', understood: true, next: null });
    expect(wide.orders).toEqual(readAli(aliPage('orders-mobile.html')).orders);
    const german = readAli(aliPage('orders-computer.html').replace('Order date: Dec 4, 2026', 'Bestelldatum: 4. Dez. 2026'));
    expect(german.orders).toEqual(wide.orders);
    // A card its script hasn't filled yet names no order: it is none.
    const filling = readAli(aliPage('orders-computer.html').replace('<div class="order-item">', '<div class="order-item"></div><div class="order-item">'));
    expect(filling.orders).toEqual(wide.orders);
    expect(readAli('<html><body><div class="order-wrap"><div class="order-item"></div></div></body></html>')).toMatchObject({ page: 'orders', understood: false });
  });

  it('takes a completed order\'s package as delivered in each language AliExpress writes it, and no other status', () => {
    const stage = (status: string) => (readAli(aliPage('orders-mobile.html').replace('>Completed<', `>${status}<`))
      .orders as { packages: { stage?: string }[] }[])[1].packages[0].stage;

    for (const status of ['Terminées', 'Abgeschlossen', 'Finalizado', 'Chiuso', 'Concluído ', 'Voltooid', 'Ukończony', 'Завершено', '완료',
      '完了', 'Bitmiş', 'تم التسليم', 'סיים', 'เสร็จแล้ว', 'Hoàn tất']) expect(stage(status), status).toBe('delivered');
    for (const status of ['Awaiting delivery', 'Processing', 'Processed', 'To pay']) expect(stage(status), status).toBeUndefined();
  });

  it('reads an empty list as nothing to add, and the page before its script has built the list as not understood yet', () => {
    expect(readAli(aliPage('orders-empty-mobile.html'))).toMatchObject({ page: 'orders', understood: true, orders: [] });
    expect(readAli('<html><body><div class="order-wrap order-mobile"></div></body></html>'))
      .toMatchObject({ page: 'orders', understood: false, orders: [] });
  });

  it('reads the order\'s days in the languages AliExpress writes them, its standard Arabic months among them', () => {
    const placed = (date: string) => (readAli(aliPage('orders-mobile.html').replace('Dec 4, 2026', date)).orders as { placed: string }[])[0].placed;

    expect(placed('4 déc. 2026')).toBe('2026-12-04');
    expect(placed('4. Dez. 2026')).toBe('2026-12-04');
    expect(placed('2026년 12월 4일')).toBe('2026-12-04');
    expect(placed('4 ديس 2026')).toBe('2026-12-04');
    expect(placed('4 دجنبر 2026')).toBe('2026-12-04');
  });

  it('reads a Track page once its script has built it: the promise line\'s stage, the number and the carrier', () => {
    expect(readAli(aliPage('track-delivered.html'), aliTrack('8100000000000002'))).toMatchObject({
      page: 'track', understood: true,
      parcel: {
        order: '8100000000000002', shipment: null, stage: 'delivered', text: 'Delivered Dec. 10',
        number: 'RB000000001CN', carrier: 'Swiss Post',
      },
    });
    const french = aliPage('track-delivered.html').replace('Delivered Dec. 10', 'Livré le 10 déc.').replace('Courier:', 'Transporteur :');
    expect(readAli(french, aliTrack('8100000000000002')).parcel).toMatchObject({ stage: 'delivered', carrier: 'Swiss Post' });
    // A promise line that only starts like a stage's word is none.
    const delivery = aliPage('track-delivered.html').replace('Delivered Dec. 10', 'Delivery expected Dec. 18');
    expect(readAli(delivery, aliTrack('8100000000000002')).parcel).toMatchObject({ stage: null });
    // Nor is one that starts with the orders page's word for a completed order.
    const cleared = aliPage('track-delivered.html').replace('Delivered Dec. 10', 'Hoàn tất thông quan');
    expect(readAli(cleared, aliTrack('8100000000000002')).parcel).toMatchObject({ stage: null });
  });

  it('reads a Track page before the seller ships: AliExpress\'s own service and no number, and a page still loading as not understood', () => {
    expect(readAli(aliPage('track-preparing.html'), aliTrack('8100000000000001'))).toMatchObject({
      page: 'track', understood: true,
      parcel: { order: '8100000000000001', stage: null, text: 'Awaiting shipment', number: null, carrier: 'AliExpress' },
    });
    expect(readAli('<html><body><div class="page"></div></body></html>', aliTrack('8100000000000001')))
      .toMatchObject({ page: 'track', understood: false, parcel: { number: null } });
  });

  it('knows its sign-in and check pages, and leaves pages off the rules\' hosts alone', () => {
    expect(readAli('<html><body></body></html>', 'https://login.aliexpress.com/p/ug-login-page/login.html').page).toBe('signIn');
    expect(readAli('<html><body></body></html>', 'https://www.aliexpress.com/_____tmd_____/punish?x5secdata=synthetic').page).toBe('check');
    expect(readAli(aliPage('orders-mobile.html'), 'https://www.aliexpress.ru/p/order/index.html')).toMatchObject({ page: 'other', understood: false });
    // The same pages under a language's own address are the shop's.
    expect(readAli(aliPage('orders-mobile.html'), 'https://fr.aliexpress.com/p/order/index.html')).toMatchObject({ page: 'orders', understood: true });
  });
});

describe('the shop reader on eBay', () => {
  const ebayPage = (name: string) => readFileSync(join(shared, 'fixtures', 'ebay', name), 'utf8');
  const ebayTrack = 'https://order.ebay.fr/ord/show?orderId=12-00000-00001&purchaseOrderId=0000000001&transactionId=0';
  const purchases = 'https://www.ebay.fr/mye/myebay/purchase';
  const readEbay = (html: string, url: string) => reader(page(html), url, ebay, 'ebay.fr', now);

  it('reads each bought item\'s card as an order whose package is its order details page', () => {
    const answer = readEbay(ebayPage('orders-mobile.html'), purchases);

    expect(answer).toMatchObject({ page: 'orders', understood: true, next: null });
    expect(answer.orders).toEqual([
      {
        order: '12-00000-00001', placed: '2026-12-03', nothing: false, items: ['Objectif 50 mm f/1.8, d\'occasion'],
        packages: [{
          order: '12-00000-00001', shipment: null, item: null, index: null, track: ebayTrack,
          items: ['Objectif 50 mm f/1.8, d\'occasion'], status: 'En cours de livraison',
        }],
      },
      {
        order: '12-00000-00002', placed: '2026-11-21', nothing: false, items: ['Lot de 3 bandes dessinées'],
        packages: [{
          order: '12-00000-00002', shipment: null, item: null, index: null,
          track: 'https://order.ebay.fr/ord/show?orderId=12-00000-00002&purchaseOrderId=0000000002&transactionId=0',
          items: ['Lot de 3 bandes dessinées'], status: 'Livré', stage: 'delivered',
        }],
      },
    ]);
  });

  it('reads the page a computer gets, which eBay also sends some phones: a card per order, with every item in its one package', () => {
    const answer = readEbay(ebayPage('orders-computer.html'), purchases);
    const order = (number: string, track: string, items: string[], status: string, more = {}) => ({
      order: number, nothing: false, items,
      packages: [{ order: number, shipment: null, item: null, index: null, track, items, status, ...more }],
    });

    expect(answer).toMatchObject({ page: 'orders', understood: true, next: null });
    // The invoice under the details' address isn't a package.
    expect(answer.orders).toEqual([
      {
        ...order('12-00000-00003', 'https://order.ebay.fr/ord/show?orderId=12-00000-00003&purchaseOrderId=0000000003',
          ['Lampe de bureau, laiton', 'Ampoule E27, lot de 2'], 'Suivi disponible'),
        placed: '2026-12-20',
      },
      {
        ...order('12-00000-00004', 'https://order.ebay.fr/ord/show?orderId=12-00000-00004&purchaseOrderId=0000000004', ['Atlas routier'], 'Livré',
          { stage: 'delivered' }),
        placed: '2026-12-03',
      },
    ]);
  });

  it('takes a package as delivered in the words its purchases page has for it, and no other status', () => {
    const stage = (status: string) => (readEbay(ebayPage('orders-mobile.html').replace('>Livré<', `>${status}<`), purchases)
      .orders as { packages: { stage?: string }[] }[])[1].packages[0].stage;

    for (const status of ['Delivered', 'Combined shipping: Delivered.', 'Delivered on Wed, Dec 9', 'Zugestellt', 'Consegnato', 'Entregado', 'Dostarczono'])
      expect(stage(status), status).toBe('delivered');
    for (const status of ['Zugestellt am Mi, 9. Dez', 'Consegnato il 9 dic', 'Entregado el 9 dic', 'Livré le 9 déc.']) expect(stage(status), status).toBe('delivered');
    // Brought to someone on its way (an authenticator, eBay's own hub), or a day still to come.
    for (const status of ['Tracking available', 'Refunded', 'Delivery by Fri, Dec 18', 'Delivered to authenticator', 'Delivered by Fri, Dec 18',
      'Livré d’ici le 18 déc.', 'Zugestellt bis Fr, 18. Dez']) expect(stage(status), status).toBeUndefined();
  });

  it('takes an order of several items as delivered once each of their boxes says so, as they share one Track page', () => {
    const orders = (first: string, second: string) => {
      const page = ebayPage('orders-mobile.html');
      const from = page.indexOf('<div class="m-mweb-item-container">', page.indexOf('orderId=12-00000-00001'));
      const box = page.slice(from, page.indexOf('</a>', from)).concat('</a>\n  </div>\n');
      const two = [first, second].map((status, index) => box.replace('>Livré<', `>${status}<`)
        .replace('transactionId=0', `transactionId=${index}`).replace('Lot de 3 bandes dessinées', `Item ${index}`)).join('');
      return (readEbay(page.slice(0, from) + two + page.slice(from + box.length), purchases)
        .orders as { order: string; items: string[]; packages: { items: string[]; stage?: string; returned?: string }[] }[])
        .map(({ order, items, packages }) => ({ order, items, packages: packages.map((one) => ({ items: one.items, stage: one.stage, returned: one.returned })) }));
    };
    const both = ['Item 0', 'Item 1'];
    const other = { order: '12-00000-00001', items: ['Objectif 50 mm f/1.8, d\'occasion'], packages: [{ items: ['Objectif 50 mm f/1.8, d\'occasion'], stage: undefined }] };

    // The second item's card is no other order, one not shipped yet.
    expect(orders('Livré', 'Livré')).toEqual([other, { order: '12-00000-00002', items: both, packages: [{ items: both, stage: 'delivered' }] }]);
    expect(orders('Livré', 'En cours de livraison')).toEqual([other, { order: '12-00000-00002', items: both, packages: [{ items: both, stage: undefined }] }]);
    expect(orders('En cours de livraison', 'Livré')).toEqual([other, { order: '12-00000-00002', items: both, packages: [{ items: both, stage: undefined }] }]);
    // An item cancelled leaves the order to the others, and an order with none left is one cancelled order.
    expect(orders('Canceled', 'En cours de livraison')).toEqual([other, { order: '12-00000-00002', items: ['Item 1'], packages: [{ items: ['Item 1'], stage: undefined }] }]);
    expect(orders('Livré', 'Canceled')).toEqual([other, { order: '12-00000-00002', items: ['Item 0'], packages: [{ items: ['Item 0'], stage: 'delivered' }] }]);
    // Money back for one item leaves the other to come; for each, it is the package's.
    expect(orders('Refunded', 'Tracking available')[1].packages).toEqual([{ items: both, stage: undefined, returned: undefined }]);
    expect(orders('Refunded', 'Refunded')[1].packages).toEqual([{ items: both, stage: undefined, returned: 'refunded' }]);
    expect(orders('Canceled', 'Canceled')).toEqual([other, { order: '12-00000-00002', items: ['Item 0'], packages: [] }]);
  });

  it('waits for nothing of an order it says is cancelled, and tells one whose money went back', () => {
    const order = (status: string) => (readEbay(ebayPage('orders-mobile.html').replace('>Livré<', `>${status}<`), purchases)
      .orders as { nothing: boolean; stage?: string; packages: { returned?: string; stage?: string }[] }[])[1];

    for (const status of ['Canceled', 'Cancelled', 'Order Cancelled'])
      expect(order(status), status).toMatchObject({ order: '12-00000-00002', stage: 'cancelled', nothing: true, packages: [] });
    for (const status of ['Cancellation requested', 'You\'ve requested to cancel the order', 'Partially refunded']) {
      expect(order(status), status).toMatchObject({ nothing: false, packages: [{ status }] });
      expect(order(status).stage, status).toBeUndefined();
      expect(order(status).packages[0].returned, status).toBeUndefined();
    }
    expect(order('Refunded')).toMatchObject({ nothing: false, packages: [{ status: 'Refunded', returned: 'refunded' }] });
    expect(order('Refunded').packages[0].stage).toBeUndefined();
  });

  it('leaves the orders past the 40 packages it reads on a page, rather than take them as not shipped yet', () => {
    const html = ebayPage('orders-computer.html');
    const from = html.indexOf('<div class="m-ph-card m-order-card">', html.indexOf('12-00000-00003</span>'));
    const to = html.indexOf('</body>');
    const card = html.slice(from, html.indexOf('\n</div>', from) + '\n</div>'.length);
    const cards = Array.from({ length: 45 }, (_, index) => card.replaceAll('12-00000-00004', `12-00000-1${String(index).padStart(4, '0')}`)).join('\n');
    const { orders } = readEbay(html.slice(0, html.indexOf('<div class="m-ph-card m-order-card">')) + cards + html.slice(to), purchases) as { orders: { order: string; packages: unknown[] }[] };

    expect(orders).toHaveLength(40);
    expect(orders.every(({ packages }) => packages.length === 1)).toBe(true);
    expect(orders[39].order).toBe('12-00000-10039');
  });

  it('reads a computer\'s page without an order as an empty list, once what stands under the list is there', () => {
    const empty = ebayPage('orders-computer-empty.html');
    const answers = (html: string) => readEbay(html, purchases);

    expect(answers(empty)).toMatchObject({ page: 'orders', understood: true, orders: [], next: null });
    // Still loading: nothing under the list yet.
    expect(answers(empty.replace(/<div class="recommended">[\s\S]*<\/div>/, ''))).toMatchObject({ understood: false });
    // A link that names an order the rules don't find a card for, or a phone's page without its cards: not an empty list.
    expect(answers(empty.replace('</nav>', '<a href="https://order.ebay.fr/ord/show?orderId=12-00000-00005">Détails</a></nav>')))
      .toMatchObject({ understood: false });
    expect(answers(empty.replace('</nav>', '</nav><div class="m-mweb-purchase-history"></div>'))).toMatchObject({ understood: false });
  });

  it('reads the order details out of the object a script assigns, without running it: the number and the delivery\'s last step', () => {
    expect(readEbay(ebayPage('track.html'), ebayTrack)).toMatchObject({
      page: 'track', understood: true,
      parcel: { order: '12-00000-00001', number: 'SY000000002FR', carrier: null, code: 'UPCOMING', stage: null, timeZone: 'Europe/Paris' },
    });
    // Its last step done: delivered, in any language. Without the number in the object, the shipment card's.
    const delivered = ebayPage('track.html').replace('"stepStatus":"UPCOMING"', '"stepStatus":"COMPLETED"');
    expect(readEbay(delivered, ebayTrack).parcel).toMatchObject({ code: 'COMPLETED', stage: 'delivered' });
    const cardOnly = ebayPage('track.html').replace('"text":"SY000000002FR"', '"text":"see the card"');
    expect(readEbay(cardOnly, ebayTrack).parcel).toMatchObject({ number: 'SY000000002FR' });
    // Without the object or a shipment card, the page isn't eBay's order details as the rules know it.
    expect(readEbay('<html><body><script>window.__APP_INITIAL_STATE__ = "none";</script></body></html>', ebayTrack))
      .toMatchObject({ page: 'track', understood: false });
    expect(readEbay('<html><body><script>window.__APP_INITIAL_STATE__ = {"orderId":"12-00000-00001"};</script></body></html>', ebayTrack))
      .toMatchObject({ page: 'track', understood: true });
  });
});

describe('the shop reader on Shein', () => {
  const sheinPage = (name: string) => readFileSync(join(shared, 'fixtures', 'shein', name), 'utf8');
  const readShein = (html: string, url: string) => reader(page(html), url, shein, 'ch.shein.com', now);

  it('reads the orders out of the object the page is built from, each item\'s package with its number', () => {
    const answer = readShein(sheinPage('orders.html'), 'https://ch.shein.com/user/orders/list');
    const box = (order: string, shipment: string, items: string[], more: Record<string, string>) => ({
      order, shipment, item: null, index: null, track: null, items, status: null, ...more,
    });

    expect(answer).toMatchObject({ page: 'orders', understood: true, next: null });
    expect(answer.orders).toEqual([
      // Not shipped yet: no item has left in a package. Its day is written as text.
      { order: 'GSYNTH00000003', placed: '2026-12-12', nothing: false, items: ['Wool scarf'], packages: [] },
      // Both items left in one package, whose carrier is the order's.
      {
        order: 'GSYNTH00000001', placed: '2026-12-11', nothing: false, items: ['Linen shirt, M', 'Canvas tote bag'],
        packages: [box('GSYNTH00000001', 'SynthPkgA', ['Linen shirt, M', 'Canvas tote bag'], { number: 'SY000000005FR', carrier: 'Colissimo' })],
      },
      // Delivered, in two packages: the order's carrier is none of theirs.
      {
        order: 'GSYNTH00000002', placed: '2026-11-30', stage: 'delivered', nothing: false, items: ['Rain jacket', 'Umbrella, "compact"'],
        packages: [
          box('GSYNTH00000002', 'SynthPkgB1', ['Rain jacket'], { number: 'SY000000006FR', stage: 'delivered' }),
          box('GSYNTH00000002', 'SynthPkgB2', ['Umbrella, "compact"'], { number: 'SY000000007FR', stage: 'delivered' }),
        ],
      },
    ]);
    expect(JSON.stringify(answer)).not.toContain('example.com');
  });

  it('reads an empty orders page out of the object its script assigns, on the computer\'s address and the phone\'s', () => {
    expect(readShein(sheinPage('orders-empty.html'), 'https://ch.shein.com/user/orders/list'))
      .toMatchObject({ page: 'orders', understood: true, orders: [] });
    expect(readShein(sheinPage('orders-empty.html'), 'https://m.shein.com/ch/user/orders/list?from=synthetic'))
      .toMatchObject({ page: 'orders', understood: true, orders: [] });
  });

  it('knows its check page, on each address it is served at', () => {
    for (const url of ['https://ch.shein.com/risk/challenge?captcha_type=synthetic', 'https://m.shein.com/ch/risk/challenge', 'https://www.shein.com/risk/challenge'])
      expect(readShein('<html><body></body></html>', url).page, url).toBe('check');
  });

  it('knows its sign-in pages behind the site\'s path, and leaves other hosts alone', () => {
    expect(readShein('<html><body></body></html>', 'https://m.shein.com/ch/user/login?redirection=synthetic').page).toBe('signIn');
    expect(readShein('<html><body></body></html>', 'https://ch.shein.com/user/auth/login').page).toBe('signIn');
    expect(readShein(sheinPage('orders-empty.html'), 'https://m.shein.co.uk/user/orders/list').page).toBe('other');
  });
});
