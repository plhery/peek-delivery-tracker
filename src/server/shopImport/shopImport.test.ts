import { createPublicKey, verify } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CARRIER_DEFINITIONS } from 'universal-parcel-scraper';
import { describe, expect, it } from 'vitest';
import { HttpError } from '../api';
import { SettingError } from '../settingError';
import { withEventPlaces } from '../eventPlaces';
import {
  keptShopUpdates, MOST_SHOP_UPDATES, nextShopReturn, onNamedClock, readShopReading, readShopReturn, shopEventRows, storedShopUpdates, type ShopReturn,
} from './readings';
import { checkShopRules, offeredShops, SHOP_RULES, servedShopRules, shopRulesTag, shopSiteEnabled, siteShop } from './rules';
import { shopFollow, withShopReading } from './served';
import { shopImportConfigured, shopImportSettings } from './settings';

// Made-up numbers and words only.
const amazon = SHOP_RULES.find((rules) => rules.shop === 'amazon')!;
const now = new Date('2026-12-12T10:00:00.000Z');

function env(values: Record<string, string>): NodeJS.ProcessEnv {
  return values as NodeJS.ProcessEnv;
}

function status(run: () => unknown): number | null {
  try {
    run();
    return null;
  } catch (error) {
    return error instanceof HttpError ? error.status : -1;
  }
}

describe('the settings', () => {
  it('open it to everyone, with the shops and sites the setting pauses', () => {
    expect([...shopImportSettings(env({})).paused]).toEqual([]);
    expect([...shopImportSettings(env({ SHOP_IMPORT_PAUSED: ' Amazon.DE ,amazon' })).paused]).toEqual(['amazon.de', 'amazon']);
  });

  it('stop the deployment when malformed, and close it while serving', () => {
    for (const paused of ['amazon fr', 'amazon/fr', '.amazon']) {
      expect(() => shopImportSettings(env({ SHOP_IMPORT_PAUSED: paused }))).toThrow(SettingError);
      expect(shopImportConfigured(env({ SHOP_IMPORT_PAUSED: paused }))).toBeNull();
    }
  });
});

describe('the rules', () => {
  // Every rules file: shared/shop-import/*.json with a shop (trust.json and signatures.json aren't).
  const folder = join(__dirname, '../../../shared/shop-import');
  const json = (name: string): unknown => JSON.parse(readFileSync(join(folder, name), 'utf8'));
  const files = readdirSync(folder).filter((name) => name.endsWith('.json'))
    .filter((name) => typeof (json(name) as { shop?: unknown }).shop === 'string');

  it('are data in the shape the apps read, every file of them', () => {
    expect(files.length).toBe(SHOP_RULES.length);
    for (const name of files) expect(() => checkShopRules(json(name))).not.toThrow();
    expect(() => checkShopRules({ ...amazon, codes: { SHIPPED: 'flying' } })).toThrow('codes');
    expect(() => checkShopRules({ ...amazon, sites: [{ site: 'amazon.fr', hosts: ['www.amazon.fr'], enabled: false }] })).toThrow('says why');
    expect(() => checkShopRules({ ...amazon, sites: [...amazon.sites, amazon.sites[0]] })).toThrow('twice');
    expect(() => checkShopRules({ ...amazon, computer: true })).not.toThrow();
    expect(() => checkShopRules({ ...amazon, computer: 'yes' })).toThrow('computer must be true or false');
    // Each page path the apps' contract requires, without which they drop the shop.
    const contract = JSON.parse(readFileSync(join(__dirname, '../../../contracts/openapi.json'), 'utf8')) as {
      components: { schemas: { ShopImportRules: { properties: { paths: { required: string[] } } } } };
    };
    const required = contract.components.schemas.ShopImportRules.properties.paths.required;
    for (const name of files) expect(Object.keys((json(name) as { paths: object }).paths), name).toEqual(expect.arrayContaining(required));
    const withoutShare = { ...amazon.paths as Record<string, unknown> };
    delete withoutShare.share;
    expect(() => checkShopRules({ ...amazon, paths: withoutShare })).toThrow('paths needs');
    expect(() => checkShopRules({ ...amazon, paths: undefined })).toThrow('paths needs');
    const temu = SHOP_RULES.find((rules) => rules.shop === 'temu')!;
    const orders = (temu.read as { orders: { state: Record<string, unknown> } }).orders;
    const withState = (changed: Record<string, unknown>) => ({ ...temu, read: { ...temu.read as object, orders: { ...orders, state: { ...orders.state, ...changed } } } });
    expect(() => checkShopRules(withState({ stage: { path: 'parentStatus', codes: { 2: 'in_transit' } } }))).toThrow('order stage');
    expect(() => checkShopRules(withState({ package: { stage: { path: 'isDelivered', codes: { true: 'preparing' } } } })))
      .toThrow('read.orders.state.package.stage.codes');
    // A share link is asked for under the Track pages' path only, with a token pattern that compiles.
    const track = (amazon.read as { track: { share: Record<string, unknown> } }).track;
    const withShare = (changed: Record<string, unknown>) => ({ ...amazon, read: { ...amazon.read as object, track: { ...track, share: { ...track.share, ...changed } } } });
    expect(() => checkShopRules(withShare({}))).not.toThrow();
    expect(() => checkShopRules(withShare({ path: '/gp/your-account/order-history' }))).toThrow('read.track.share.path');
    expect(() => checkShopRules(withShare({ path: '/progress-tracker/packages' }))).toThrow('read.track.share.path');
    expect(() => checkShopRules(withShare({ token: '(' }))).toThrow('read.track.share.token');
    // One the orders page gives is asked of a path that names a share, and followed by a carrier Peek knows.
    const withListed = (changed: Record<string, unknown>) => {
      const share = (orders as unknown as { share: Record<string, unknown> }).share;
      return { ...temu, read: { ...temu.read as object, orders: { ...orders, share: { ...share, ...changed } } } };
    };
    expect(() => checkShopRules(withListed({}))).not.toThrow();
    for (const path of ['/api/bg-euler/order/cancel', '/api/share', '/api/share/../cancel', 'https://www.temu.com/share/link', undefined]) {
      expect(() => checkShopRules(withListed({ path }))).toThrow('read.orders.share.path');
    }
    expect(() => checkShopRules(withListed({ token: '(' }))).toThrow('read.orders.share.token');
    expect(() => checkShopRules({ ...temu, shareCarrier: undefined })).toThrow('go together');
    expect(() => checkShopRules({ ...amazon, shareCarrier: 'amazon-order' })).toThrow('go together');
    expect(() => checkShopRules({ ...temu, shareCarrier: 'Temu order' })).toThrow('shareCarrier');
    for (const { shareCarrier } of SHOP_RULES) {
      if (shareCarrier !== undefined) expect(Object.keys(CARRIER_DEFINITIONS)).toContain(shareCarrier);
    }
  });

  it('hold only regular expressions that compile, of 300 characters at most', () => {
    const read = amazon.read as { orders: Record<string, unknown>; track: Record<string, unknown> };
    const paths = amazon.paths as Record<string, unknown>;
    expect(() => checkShopRules({ ...amazon, paths: { ...paths, language: '^/-/(' } })).toThrow('paths.language');
    expect(() => checkShopRules({ ...amazon, read: { ...read, orders: { ...read.orders, nothingToSend: 'a'.repeat(301) } } }))
      .toThrow('read.orders.nothingToSend must be a regular expression of at most 300 characters');
    expect(() => checkShopRules({ ...amazon, read: { ...read, track: { ...read.track, numberPattern: 7 } } })).toThrow('read.track.numberPattern');
    expect(() => checkShopRules({ ...amazon, read: { ...read, track: { ...read.track, somewhere: [{ datePattern: '[' }] } } }))
      .toThrow('read.track.somewhere[0].datePattern');
    expect(() => checkShopRules({ ...amazon, read: { ...read, orders: { ...read.orders, orderPattern: 'a'.repeat(300) } } })).not.toThrow();
  });

  it('are each signed with a key the apps trust, which the server serves with the file as signed', () => {
    const trust = json('trust.json') as { keys: string[]; hosts: Record<string, string[]> };
    const signatures = json('signatures.json') as Record<string, string>;
    const keys = trust.keys.map((key) => createPublicKey({ key: Buffer.from(key, 'base64'), format: 'der', type: 'spki' }));
    for (const name of files) {
      const rules = json(name) as { shop: string; sites: { hosts: string[] }[] };
      const signature = signatures[rules.shop];
      const signed = typeof signature === 'string'
        && keys.some((key) => verify('sha256', Buffer.from(JSON.stringify(rules)), key, Buffer.from(signature, 'base64')));
      expect(signed, `${name} isn't signed with a key in trust.json: run npm run shop-rules:sign`).toBe(true);
      // The apps drop a host outside the shop's domains in trust.json: adding one needs an app release first.
      const domains = trust.hosts[rules.shop] ?? [];
      const outside = rules.sites.flatMap((site) => site.hosts)
        .filter((host) => !domains.some((domain) => host === domain || host.endsWith(`.${domain}`)));
      expect(outside, `${name}: hosts outside trust.json's domains for ${rules.shop}`).toEqual([]);
    }
    const open = shopImportSettings(env({ SHOP_IMPORT_PAUSED: 'amazon' }));
    const served = servedShopRules(open)[0]!;
    expect(served.enabled).toBe(false);
    expect(served.signed).toEqual({ rules: JSON.stringify(json('amazon.json')), signature: signatures.amazon });
  });

  it('serve Temu on, its one site for every country', () => {
    const rules = SHOP_RULES.find((entry) => entry.shop === 'temu');

    expect(rules).toMatchObject({ enabled: true });
    expect(rules?.sites.map(({ site, enabled, reason }) => ({ site, enabled, reason }))).toEqual([{ site: 'temu.com', enabled: true, reason: undefined }]);
    expect(siteShop('temu.com')?.shop).toBe('temu');
  });

  it('serve AliExpress on, one site for every country\'s address, and eBay on each of its sites', () => {
    const ali = SHOP_RULES.find((entry) => entry.shop === 'aliexpress');
    const bay = SHOP_RULES.find((entry) => entry.shop === 'ebay');

    expect(ali).toMatchObject({ name: 'AliExpress', enabled: true });
    expect(ali?.sites.map(({ site, enabled }) => ({ site, enabled }))).toEqual([{ site: 'aliexpress.com', enabled: true }]);
    expect(siteShop('aliexpress.com')?.shop).toBe('aliexpress');
    expect(bay).toMatchObject({ name: 'eBay', enabled: true });
    expect(bay?.sites.length).toBeGreaterThan(10);
    expect(bay?.sites.every((site) => site.enabled && site.reason === undefined)).toBe(true);
    expect(siteShop('ebay.fr')?.shop).toBe('ebay');
    // After the password, eBay may ask for a code or offer a passkey on this host: the apps open no page off a site's hosts.
    for (const { site, hosts } of bay?.sites ?? []) {
      expect(hosts, site).toEqual([`www.${site}`, `order.${site}`, `signin.${site}`, `accounts.${site}`]);
    }
  });

  it('serve Shein on each of its sites, a country\'s site on its own address', () => {
    const rules = SHOP_RULES.find((entry) => entry.shop === 'shein');

    expect(rules).toMatchObject({ name: 'Shein', enabled: true });
    expect(rules?.sites.every((site) => site.enabled && site.reason === undefined)).toBe(true);
    expect(rules?.sites.find((site) => site.site === 'fr.shein.com')?.hosts).toEqual(['fr.shein.com', 'm.shein.com', 'www.shein.com']);
    expect(siteShop('shein.co.uk')?.shop).toBe('shein');
  });

  it('give each Amazon marketplace its own entry, every one of them on', () => {
    expect(amazon.sites.map((site) => site.site).sort()).toEqual([
      'amazon.ae', 'amazon.ca', 'amazon.co.jp', 'amazon.co.uk', 'amazon.co.za', 'amazon.com', 'amazon.com.au', 'amazon.com.be',
      'amazon.com.br', 'amazon.com.mx', 'amazon.com.tr', 'amazon.de', 'amazon.eg', 'amazon.es', 'amazon.fr', 'amazon.ie',
      'amazon.in', 'amazon.it', 'amazon.nl', 'amazon.pl', 'amazon.sa', 'amazon.se', 'amazon.sg',
    ]);
    expect(amazon.sites.every((site) => site.enabled)).toBe(true);
    expect(siteShop('amazon.de')?.shop).toBe('amazon');
    expect(siteShop('amazon.example')).toBeNull();
    expect(amazon.codes.OUT_FOR_DELIVERY).toBe('out_for_delivery');
  });

  it('pause a shop or one site from the setting, which changes their tag', () => {
    const open = shopImportSettings(env({}));
    const site = shopImportSettings(env({ SHOP_IMPORT_PAUSED: 'amazon.fr' }));
    const shop = shopImportSettings(env({ SHOP_IMPORT_PAUSED: 'amazon' }));
    expect(shopSiteEnabled(open, 'amazon', 'amazon.fr')).toBe(true);
    expect(shopSiteEnabled(open, 'amazon', 'amazon.co.jp')).toBe(true);
    expect(shopSiteEnabled(open, 'amazon', 'amazon.example')).toBe(false);
    expect(shopSiteEnabled(site, 'amazon', 'amazon.fr')).toBe(false);
    expect(shopSiteEnabled(shop, 'amazon', 'amazon.fr')).toBe(false);
    expect(servedShopRules(site)[0]!.sites.find((entry) => entry.site === 'amazon.fr')).toMatchObject({ enabled: false, reason: 'paused' });
    expect(servedShopRules(shop)[0]).toMatchObject({ enabled: false, reason: 'paused' });
    expect(shopRulesTag(servedShopRules(open))).toBe(shopRulesTag(servedShopRules(open)));
    expect(shopRulesTag(servedShopRules(site))).not.toBe(shopRulesTag(servedShopRules(open)));
  });

  it('offer the apps for each shop an app may import from now', () => {
    const shops = SHOP_RULES.filter((rules) => rules.enabled).map((rules) => rules.shop);
    expect(offeredShops(env({}))).toEqual(shops);
    expect(offeredShops(env({ SHOP_IMPORT_PAUSED: 'amazon.fr' }))).toEqual(shops);
    expect(offeredShops(env({ SHOP_IMPORT_PAUSED: 'amazon' }))).toEqual(shops.filter((shop) => shop !== 'amazon'));
    // Every site of a shop paused one by one leaves it nothing to import from.
    const temu = SHOP_RULES.find((rules) => rules.shop === 'temu')!.sites.map((site) => site.site).join(',');
    expect(offeredShops(env({ SHOP_IMPORT_PAUSED: temu }))).not.toContain('temu');
    expect(offeredShops(env({ SHOP_IMPORT_PAUSED: 'not a site' }))).toEqual([]);
  });
});

describe('a reading', () => {
  const update = (at: string, text: string, more: Record<string, unknown> = {}) => ({ at, text, ...more });

  it('takes the page\'s updates once each, in order, with their stage from the page\'s code', () => {
    const reading = readShopReading({
      site: 'amazon.fr', rulesVersion: amazon.version, readAt: '2026-12-12T09:59:00.000Z',
      updates: [
        update('2026-12-11T18:00:00+01:00', 'Out for delivery', { code: 'OUT_FOR_DELIVERY', place: 'Example Town' }),
        update('2026-12-10T08:00:00+01:00', 'Shipped', { code: 'SHIPPED' }),
        update('2026-12-11T18:00:30+01:00', '  out  for delivery ', { code: 'OUT_FOR_DELIVERY' }),
      ],
      expectedDelivery: '2026-12-12',
    }, amazon, 'amazon.fr', now);
    expect(reading.updates.map((entry) => [entry.stage, entry.text, entry.place])).toEqual([
      ['in_transit', 'Shipped', null],
      ['out_for_delivery', 'out for delivery', null],
    ]);
    expect(reading).toMatchObject({ stage: 'out_for_delivery', statusText: 'out for delivery', expectedDelivery: '2026-12-12', readAt: '2026-12-12T09:59:00.000Z' });
    expect(reading.updates[0]!.id).toMatch(/^shop:amazon:[0-9a-f]{32}$/);
    expect(shopEventRows(reading)[1]).toMatchObject({ provider_event_id: reading.updates[1]!.id, stage: 'out_for_delivery', occurred_at: '2026-12-11T17:00:30.000Z',
      raw_data: { source: 'shop', site: 'amazon.fr', time: '2026-12-11T18:00:30+01:00' } });
  });

  it.each([
    ['Package is out for delivery.', 'out_for_delivery'], ['Pacote saiu para entrega.', 'out_for_delivery'], ['Available for collection', 'ready_for_pickup'],
    ['Falha na entrega devido a condições climáticas adversas.', 'failed_attempt'], ['Package arrived at a carrier facility.', 'in_transit'],
  ])('reads "%s" as %s where the phone gives no stage', (words, stage) => {
    const reading = readShopReading({ site: 'amazon.fr', rulesVersion: amazon.version, updates: [update('2026-12-11T18:00:00+01:00', words)] }, amazon, 'amazon.fr', now);
    expect(reading.updates.map((entry) => entry.stage)).toEqual([stage]);
    // The newest update of a page that says the parcel waits at its point is that step, whatever its words tell.
    const waiting = readShopReading({ site: 'amazon.fr', rulesVersion: amazon.version, status: { code: 'AVAILABLE_FOR_PICKUP' },
      updates: [update('2026-12-11T18:00:00+01:00', words)] }, amazon, 'amazon.fr', now);
    expect(waiting.updates.map((entry) => entry.stage)).toEqual(['ready_for_pickup']);
  });

  describe('of a parcel in a locker or at a pickup point', () => {
    const stages = (code: string, ...updates: Array<Record<string, unknown>>) => {
      const reading = readShopReading({ site: 'amazon.de', rulesVersion: amazon.version, status: { code }, updates }, amazon, 'amazon.de', now);
      return [reading.stage, ...reading.updates.map((entry) => entry.stage)];
    };

    it('has it wait there while its page says so, in any language, though the shop words the step as a delivery', () => {
      expect(stages('AVAILABLE_FOR_PICKUP', update('2026-12-11T10:17:00+01:00', 'In Zustellung', { stage: 'out_for_delivery' }),
        update('2026-12-11T11:28:00+01:00', 'Zugestellt', { stage: 'delivered' }))).toEqual(['ready_for_pickup', 'out_for_delivery', 'ready_for_pickup']);
      expect(stages('AVAILABLE_FOR_PICKUP', update('2026-12-11T09:00:00+01:00', 'Angekommen'), update('2026-12-11T11:28:00+01:00', 'Zur Abholung bereit')))
        .toEqual(['ready_for_pickup', 'in_transit', 'ready_for_pickup']);
    });

    it('keeps that step a wait once the parcel was collected, by the pickup network it names', () => {
      expect(stages('PICKED_UP', update('2026-12-11T11:28:00+01:00', 'Delivered to Amazon Locker', { stage: 'delivered' }),
        update('2026-12-12T09:00:00+01:00', 'Collected from Amazon Locker', { stage: 'delivered' }))).toEqual(['delivered', 'ready_for_pickup', 'delivered']);
    });

    it.each(['Livré au point de collecte Amazon', 'Livré dans un point relais', 'Zugestellt an Amazon Abholstation', 'Am Abholort zugestellt',
      'Consegnato al punto di ritiro Amazon', 'Entregado en el punto de recogida de Amazon', 'Entregue no ponto de recolha', 'Entregue no ponto de retirada', 'Bezorgd bij een afhaalpunt',
      'Dostarczono do punktu odbioru', 'Levererat till utlämningsställe'])('keeps "%s" a wait too, by the pickup point it names', (words) => {
      expect(stages('DELIVERED', update('2026-12-11T11:28:00+01:00', words, { stage: 'delivered' }))).toEqual(['ready_for_pickup', 'ready_for_pickup']);
    });

    it('ends one its page says was collected, though its newest update is still the drop-off', () => {
      const dropOff = update('2026-12-11T11:28:00+01:00', 'Livré au point de collecte Amazon', { stage: 'delivered' });
      expect(stages('PICKED_UP', update('2026-12-11T10:17:00+01:00', 'En cours de livraison', { stage: 'out_for_delivery' }), dropOff))
        .toEqual(['delivered', 'out_for_delivery', 'delivered']);
      expect(stages('PICKED_UP', update('2026-12-11T11:28:00+01:00', 'Available for pickup', { stage: 'ready_for_pickup' }))[0]).toBe('delivered');
      expect(stages('DELIVERED', dropOff, update('2026-12-12T09:00:00+01:00', 'Récupéré par le client', { stage: 'delivered' })))
        .toEqual(['delivered', 'ready_for_pickup', 'delivered']);
    });

    it.each(['Delivered near the front door or porch', 'Livré dans la boite aux lettres', 'Return started: drop it off at an Amazon Locker',
      'Retiré par le client au locker', 'Recogido por el cliente en el punto de recogida'])('leaves "%s" as it was read', (words) => {
      expect(stages('DELIVERED', update('2026-12-11T11:28:00+01:00', words, { stage: 'delivered' }))).toEqual(['delivered', 'delivered']);
    });
  });

  it('is refused when it is not the parcel\'s site, has no rules version, is old or malformed', () => {
    const base = { site: 'amazon.fr', rulesVersion: amazon.version };
    expect(status(() => readShopReading({ ...base, site: 'amazon.de' }, amazon, 'amazon.fr', now))).toBe(400);
    expect(status(() => readShopReading({ site: 'amazon.fr' }, amazon, 'amazon.fr', now))).toBe(400);
    expect(status(() => readShopReading({ ...base, readAt: '2026-12-10T10:00:00Z' }, amazon, 'amazon.fr', now))).toBe(400);
    expect(status(() => readShopReading({ ...base, updates: [update('2026-12-11T18:00:00', 'No offset')] }, amazon, 'amazon.fr', now))).toBe(400);
    expect(status(() => readShopReading({ ...base, updates: [update('2026-12-11T18:00:00Z', '')] }, amazon, 'amazon.fr', now))).toBe(400);
    expect(status(() => readShopReading({ ...base, updates: [update('2026-12-11T18:00:00Z', 'Moved', { stage: 'teleported' })] }, amazon, 'amazon.fr', now))).toBe(400);
    expect(status(() => readShopReading({ ...base, expectedDelivery: 'tomorrow' }, amazon, 'amazon.fr', now))).toBe(400);
    const many = Array.from({ length: MOST_SHOP_UPDATES + 1 }, (_, index) => update(`2026-12-${String(1 + (index % 9)).padStart(2, '0')}T10:${String(index % 60).padStart(2, '0')}:00Z`, `Step ${index}`));
    expect(status(() => readShopReading({ ...base, updates: many }, amazon, 'amazon.fr', now))).toBe(400);
    // Without anything, it says the page was read: nothing more.
    expect(readShopReading(base, amazon, 'amazon.fr', now)).toMatchObject({ stage: null, statusText: null, expectedDelivery: undefined, updates: [] });
    expect(readShopReading({ ...base, expectedDelivery: null }, amazon, 'amazon.fr', now).expectedDelivery).toBeNull();
  });

  it('takes the time of an Android phone\'s clock, to the microsecond or the nanosecond', () => {
    // The body Android's serializer writes: java.time's Instant as text, and no key without a value.
    const sent = (readAt: string) => JSON.parse(`{"site":"amazon.fr","rulesVersion":"${amazon.version}","readAt":"${readAt}",`
      + '"status":{"code":"OUT_FOR_DELIVERY","stage":"out_for_delivery","text":"Arrive aujourd’hui"},"updates":['
      + '{"at":"2026-12-12T08:15:00+01:00","text":"En cours de livraison","place":"EXEMPLEVILLE, FR","stage":"out_for_delivery"},'
      + '{"at":"2026-12-11T06:03:00+01:00","text":"Colis en transit"}],"number":"CP12345678FR"}');
    for (const readAt of ['2026-12-12T09:59:00Z', '2026-12-12T09:59:00.123Z', '2026-12-12T09:59:00.123456Z', '2026-12-12T09:59:00.123456789Z']) {
      expect(readShopReading(sent(readAt), amazon, 'amazon.fr', now)).toMatchObject({
        readAt: readAt.length > 20 ? '2026-12-12T09:59:00.123Z' : '2026-12-12T09:59:00.000Z', stage: 'out_for_delivery', number: 'CP12345678FR',
        updates: [{ stage: 'in_transit', text: 'Colis en transit' }, { stage: 'out_for_delivery', place: 'EXEMPLEVILLE, FR' }],
      });
      expect(readShopReturn({ site: 'amazon.fr', rulesVersion: amazon.version, readAt, returned: { state: 'under_way', text: 'Retour lancé' } }, 'amazon.fr', now))
        .toMatchObject({ state: 'under_way', text: 'Retour lancé' });
    }
    expect(status(() => readShopReading(sent('2026-12-12T09:59:00.1234567890Z'), amazon, 'amazon.fr', now))).toBe(400);
  });

  it('takes the carrier\'s number the page shows, in capitals without spaces or dashes, and refuses anything else', () => {
    const base = { site: 'amazon.fr', rulesVersion: amazon.version };
    expect(readShopReading({ ...base, number: ' 6a 1234-5678 ' }, amazon, 'amazon.fr', now).number).toBe('6A12345678');
    expect(readShopReading(base, amazon, 'amazon.fr', now).number).toBeNull();
    expect(status(() => readShopReading({ ...base, number: 'AB1' }, amazon, 'amazon.fr', now))).toBe(400);
    expect(status(() => readShopReading({ ...base, number: 'N° 12345' }, amazon, 'amazon.fr', now))).toBe(400);
    expect(status(() => readShopReading({ ...base, number: 12345678 }, amazon, 'amazon.fr', now))).toBe(400);
  });

  it('keeps when Peek first had each update, from one reading to the next', () => {
    const first = readShopReading({ site: 'amazon.fr', rulesVersion: amazon.version, readAt: '2026-12-11T09:00:00Z',
      updates: [update('2026-12-10T08:00:00Z', 'Shipped')] }, amazon, 'amazon.fr', new Date('2026-12-11T10:00:00Z'));
    const kept = keptShopUpdates(first, null);
    expect(kept[0]!.seen_at).toBe('2026-12-11T09:00:00.000Z');
    const second = readShopReading({ site: 'amazon.fr', rulesVersion: amazon.version, readAt: '2026-12-12T09:00:00Z',
      updates: [update('2026-12-10T08:00:00Z', 'Shipped'), update('2026-12-12T07:00:00Z', 'Arriving today')] }, amazon, 'amazon.fr', now);
    expect(keptShopUpdates(second, kept).map((entry) => entry.seen_at)).toEqual(['2026-12-11T09:00:00.000Z', '2026-12-12T09:00:00.000Z']);
  });

  describe('of a page that names the zone of its hours on some reads alone', () => {
    // A parcel of amazon.es that goes to Portugal: its page writes Lisbon's hours, and without their zone they read as Madrid's.
    const site = amazon.sites.find((entry) => entry.site === 'amazon.es')!;
    const read = (offset: string, ...updates: Array<[string, string]>) => readShopReading({ site: 'amazon.es', rulesVersion: amazon.version,
      readAt: now.toISOString(), updates: updates.map(([at, words]) => update(`${at}:00${offset}`, words)) }, amazon, 'amazon.es', now);
    const onClock = (reading: ReturnType<typeof read>, parcel: Record<string, unknown>) =>
      onNamedClock(reading, storedShopUpdates(parcel), 'amazon', site.timeZone);
    /** The parcel's scans, as the server reads them back. */
    const scans = (reading: ReturnType<typeof read>) => ({ tracking_events: shopEventRows(reading).map((row) => ({
      ...row, time: (row.raw_data as { time: string }).time })) });
    const left: [string, string] = ['2026-12-10T11:31', 'Left the facility'];
    const again: [string, string] = ['2026-12-10T12:31', 'Left the facility'];
    const out: [string, string] = ['2026-12-11T09:38', 'Out for delivery'];
    const waits: [string, string] = ['2026-12-11T13:39', 'Ready for pickup'];

    it('keeps the zone the page last named, and each update its row', () => {
      const first = read('+00:00', left, out);
      const later = onClock(read('+01:00', left, out, waits), scans(first));
      expect(later.updates.map((entry) => entry.id).slice(0, 2)).toEqual(first.updates.map((entry) => entry.id));
      expect(later.updates.map((entry) => [entry.at, entry.occurred_at])).toEqual([
        ['2026-12-10T11:31:00+00:00', '2026-12-10T11:31:00.000Z'],
        ['2026-12-11T09:38:00+00:00', '2026-12-11T09:38:00.000Z'],
        ['2026-12-11T13:39:00+00:00', '2026-12-11T13:39:00.000Z'],
      ]);
      const next = onClock(read('+01:00', left, out, waits), scans(later));
      expect(next.updates).toEqual(later.updates);
    });

    it('moves the rows read without a zone to the right hour once the page names it, and they stay the same rows', () => {
      const first = read('+01:00', left, out);
      const later = onClock(read('+00:00', left, out, waits), scans(first));
      expect(later.updates.map((entry) => entry.id).slice(0, 2)).toEqual(first.updates.map((entry) => entry.id));
      expect(later.updates[0]!.occurred_at).toBe('2026-12-10T11:31:00.000Z');
      for (const offset of ['+00:00', '+01:00']) {
        expect(onClock(read(offset, left, out, waits), scans(later)).updates).toEqual(later.updates);
      }
    });

    it('keeps when Peek first had the updates beside a parcel the server follows', () => {
      const kept = keptShopUpdates(read('+00:00', left, out), null).map((entry) => ({ ...entry, seen_at: '2026-12-11T10:00:00.000Z' }));
      const later = keptShopUpdates(onClock(read('+01:00', left, out, waits), { shop_updates: kept }), kept);
      expect(later.map((entry) => entry.seen_at)).toEqual(['2026-12-11T10:00:00.000Z', '2026-12-11T10:00:00.000Z', now.toISOString()]);
    });

    it('leaves two updates in the same words an hour apart two', () => {
      const first = read('+00:00', left, again);
      expect(new Set(first.updates.map((entry) => entry.id)).size).toBe(2);
      expect(onClock(read('+01:00', left, again), scans(first)).updates).toEqual(first.updates);
      const unnamed = read('+01:00', left, again);
      const named = onClock(read('+00:00', left, again), scans(unnamed));
      expect(named.updates.map((entry) => entry.id)).toEqual(unnamed.updates.map((entry) => entry.id));
      expect(named.updates.map((entry) => entry.occurred_at)).toEqual(['2026-12-10T11:31:00.000Z', '2026-12-10T12:31:00.000Z']);
      const partly = onClock(read('+00:00', left, again), scans(read('+01:00', again)));
      expect(new Set(partly.updates.map((entry) => entry.id)).size).toBe(2);
    });

    it('takes a page that writes its hours in the zone it names now at its word', () => {
      const first = read('+00:00', left, again);
      const madrid = read('+01:00', ['2026-12-10T12:31', 'Left the facility'], ['2026-12-10T13:31', 'Left the facility']);
      expect(onClock(madrid, scans(first)).updates).toEqual(madrid.updates);
      expect(madrid.updates.map((entry) => entry.id)).toEqual(first.updates.map((entry) => entry.id));
    });

    it('leaves a parcel read in one zone alone, and one read for the first time', () => {
      const reading = read('+01:00', left, out);
      expect(onClock(reading, scans(read('+01:00', left)))).toEqual(reading);
      expect(onClock(reading, {})).toBe(reading);
      const other = read('+01:00', ['2026-12-10T11:32', 'Left the facility']);
      expect(onClock(other, scans(read('+00:00', left)))).toEqual(other);
    });
  });
});

describe('a reading of a return', () => {
  const base = { site: 'amazon.fr', rulesVersion: '2026-12-23.1' };
  const reading = (state: string, text?: string, readAt = '2026-12-12T09:00:00.000Z') =>
    readShopReturn({ ...base, readAt, returned: { state, ...text === undefined ? {} : { text } } }, 'amazon.fr', now)!;

  it('is the orders page\'s word alone, and none is a reading of the Track page', () => {
    expect(readShopReturn({ ...base, status: { code: 'SHIPPED' } }, 'amazon.fr', now)).toBeNull();
    expect(reading('under_way', ' Return  started ')).toEqual({ readAt: '2026-12-12T09:00:00.000Z', state: 'under_way', text: 'Return started' });
    for (const wrong of [{ returned: 'under_way' }, { returned: { state: 'returned' } }, { returned: null }, { returned: { state: 'back', text: 7 } },
      { returned: { state: 'back' }, updates: [] }, { returned: { state: 'back' }, number: '6A12345678901' }, { returned: { state: 'back' }, site: 'amazon.de' },
      { returned: { state: 'back' }, rulesVersion: undefined }, { returned: { state: 'back' }, readAt: '2026-12-10T09:00:00Z' }]) {
      expect(status(() => readShopReturn({ ...base, ...wrong }, 'amazon.fr', now)), JSON.stringify(wrong)).toBe(400);
    }
  });

  it('keeps when each step was first read, and forgets a return the page says nothing more of until the shop has it', () => {
    const started = nextShopReturn(null, reading('under_way', 'Return started'))!;
    expect(started).toEqual({ change: 'started', next: { started_at: '2026-12-12T09:00:00.000Z', text: 'Return started' } });
    expect(nextShopReturn(started.next, reading('under_way', 'Dropped off', '2026-12-12T09:30:00.000Z'))).toBeNull();
    expect(nextShopReturn(started.next, reading('called_off'))).toEqual({ change: 'called_off', next: null });
    const back = nextShopReturn(started.next, reading('back', 'Return complete', '2026-12-12T09:30:00.000Z'))!;
    expect(back).toEqual({ change: 'back', next: { ...started.next, back_at: '2026-12-12T09:30:00.000Z', back_text: 'Return complete' } });
    for (const state of ['under_way', 'back', 'called_off']) expect(nextShopReturn(back.next, reading(state))).toBeNull();
    // Over before Peek ever read of it, and none at all.
    expect(nextShopReturn(null, reading('back'))).toEqual({ change: 'back', next: { back_at: '2026-12-12T09:00:00.000Z', back_text: null } });
    expect(nextShopReturn(null, reading('called_off'))).toBeNull();
  });
});

describe('a parcel from a shop, as served', () => {
  const id = '5c000000-0000-4000-a000-0000000000aa';
  const shared = { id, carrier: 'amazon-order', tracking_number: 'AMZORDERTEST1' };

  it('is followed by its carrier, by the server from the shop\'s share link, or by the phone alone', () => {
    expect(shopFollow({ carrier: 'amazon-order', tracking_number: 'X' })).toBe('server');
    expect(shopFollow({ carrier: 'temu-order', tracking_number: 'NG020000006117' })).toBe('server');
    expect(shopFollow({ carrier: 'amazon-logistics', tracking_number: 'TBA730194826553' })).toBe('phone');
    expect(shopFollow({ carrier: 'colissimo', tracking_number: '6A12345678901' })).toBe('carrier');
    // Amazon India's public tracker knows what it carries for other sellers, and no order of its own shop.
    expect(shopFollow({ carrier: 'amazon-in', tracking_number: '370000000012', shop_site: 'amazon.in' })).toBe('phone');
    expect(shopFollow({ carrier: 'amazon-in', tracking_number: '370000000012', shop_site: 'ebay.com' })).toBe('carrier');
    expect(shopFollow({ carrier: 'amazon-in', tracking_number: '370000000012', shop_site: null })).toBe('carrier');
  });

  it('says its site and whether reading is paused, and other parcels are served as they are', () => {
    expect(withShopReading({ id, tracking_events: [] })).toEqual({ id, tracking_events: [] });
    expect(withShopReading({ id, shop_site: null, shop_read_at: null, shop_paused: null, shop_updates: null })).toEqual({ id });
    expect(withShopReading({ id, shop_site: 'amazon.fr', shop_read_at: null, shop_paused: 'signed_out', shop_updates: null }))
      .toEqual({ id, shop: { site: 'amazon.fr', read_at: null, paused: 'signed_out' } });
  });

  describe('that goes back to its shop', () => {
    const delivered = { id: '5c000000-0000-4000-a000-0000000000b3', package_id: id, stage: 'delivered', description: 'Delivered', location: null,
      occurred_at: '2026-12-09T12:00:00.000Z', stored_at: '2026-12-09T12:05:00.000Z', provider_event_id: 'colissimo:1' };
    const started: ShopReturn = { started_at: '2026-12-12T09:00:00.000Z', text: 'Return started' };
    const row = (returned: ShopReturn | null, more: Record<string, unknown> = {}) => ({ id, carrier: 'colissimo', tracking_number: '6A12345678901', carrier_data: {},
      tracking_events: [delivered], expected_delivery: null, shop_site: 'amazon.fr', shop_read_at: null, shop_paused: null, shop_updates: null, shop_return: returned, ...more });
    const events = (served: Record<string, unknown>) => (served.tracking_events as Array<Record<string, unknown>>)
      .map(({ stage, description, occurred_at }) => [stage, description, occurred_at]);

    it.each([['its carrier', {}], ['the phone', { carrier: 'amazon-logistics', tracking_number: 'TBA730194826553' }],
      ['the server, from a link', shared]])('says so while its return is under way, followed by %s', (_who, more) => {
      const served = withEventPlaces(row(started, more));
      expect(served.shop).toMatchObject({ returned: 'under_way' });
      expect(served).not.toHaveProperty('shop_return');
      expect(events(served)).toContainEqual(['exception', 'Return started', started.started_at]);
      const scan = (served.tracking_events as Array<{ id: string; stage: string }>).find(({ stage }) => stage === 'exception')!;
      expect(served.return_scan).toBe(scan.id);
      expect(JSON.stringify(served)).not.toMatch(/return_state|return-started/);
      // The same scan at each serving, and another one for another parcel.
      expect((withEventPlaces(row(started, more)).tracking_events as Array<{ id: string }>).map((event) => event.id)).toContain(scan.id);
      expect((withShopReading(row(started, { ...more, id: '5c000000-0000-4000-a000-0000000000ab' })).tracking_events as Array<{ id: string }>)
        .map((event) => event.id)).not.toContain(scan.id);
    });

    it('is returned once its shop has it, and delivered as before once the return is called off', () => {
      const back = withEventPlaces(row({ ...started, back_at: '2026-12-12T09:30:00.000Z', back_text: 'Return complete' }));
      expect(back.shop).toMatchObject({ returned: 'back' });
      expect(back).not.toHaveProperty('return_scan');
      expect(events(back)).toEqual(expect.arrayContaining([['exception', 'Return started', started.started_at], ['returned', 'Return complete', '2026-12-12T09:30:00.000Z']]));
      expect(events(withEventPlaces(row({ back_at: '2026-12-12T09:30:00.000Z', back_text: null })))).toContainEqual(['returned', '', '2026-12-12T09:30:00.000Z']);
      const off = withEventPlaces(row(null));
      expect(events(off)).toEqual([['delivered', 'Delivered', delivered.occurred_at]]);
      expect(off.shop).toEqual({ site: 'amazon.fr', read_at: null, paused: null });
    });

    it('is told by its carrier alone where the carrier says so itself, until its shop has it back', () => {
      const scan = { id: '5c000000-0000-4000-a000-0000000000b4', package_id: id, stage: 'exception', description: 'Return to the sender', location: 'Exempleville',
        occurred_at: '2026-12-11T12:00:00.000Z', stored_at: '2026-12-11T12:05:00.000Z', provider_event_id: 'colissimo:2', return_state: 'under_way' };
      const moving = { ...delivered, stage: 'in_transit', description: 'On its way' };
      const served = withEventPlaces(row(started, { tracking_events: [moving, scan] }));
      expect(served.shop).toEqual({ site: 'amazon.fr', read_at: null, paused: null });
      expect(served.return_scan).toBe(scan.id);
      expect(events(served).map(([stage]) => stage)).toEqual(['in_transit', 'exception']);
      // The carrier's word is over: a parcel delivered after that return, and sent back from there.
      const again = { ...delivered, occurred_at: '2026-12-11T18:00:00.000Z' };
      expect(withEventPlaces(row(started, { tracking_events: [moving, scan, again] })).shop).toMatchObject({ returned: 'under_way' });
      const back = withEventPlaces(row({ ...started, back_at: '2026-12-13T09:30:00.000Z', back_text: 'Return complete' }, { tracking_events: [moving, scan] }));
      expect(back.shop).toMatchObject({ returned: 'back' });
      expect(back).not.toHaveProperty('return_scan');
    });

    it('is nobody\'s without a shop\'s site', () => {
      expect(withShopReading({ id, tracking_events: [], shop_site: null, shop_return: started })).toEqual({ id, tracking_events: [] });
    });
  });

  it('shows the phone\'s updates among the link\'s rows, in place of a row seen at a check in the same step', () => {
    const update = { id: 'shop:amazon:00112233445566778899aabbccddeeff', at: '2026-12-11T18:00:00+01:00', occurred_at: '2026-12-11T17:00:00.000Z',
      stage: 'out_for_delivery', text: 'Out for delivery', place: 'Example Town', seen_at: '2026-12-11T17:30:00.000Z' };
    const seen = { id: '5c000000-0000-4000-a000-0000000000b1', stage: 'out_for_delivery', description: 'Out for delivery', location: null,
      occurred_at: '2026-12-11T19:00:00.000Z', observed: true };
    const timed = { id: '5c000000-0000-4000-a000-0000000000b2', stage: 'in_transit', description: 'Shipped', location: null,
      occurred_at: '2026-12-10T08:00:00.000Z' };
    const served = withShopReading({ ...shared, tracking_events: [timed, seen], shop_site: 'amazon.fr', shop_read_at: '2026-12-12T09:00:00.000Z',
      shop_paused: null, shop_updates: [update] });
    const events = served.tracking_events as Array<Record<string, unknown>>;
    expect(events.map((event) => event.description)).toEqual(['Shipped', 'Out for delivery']);
    expect(events[1]).toMatchObject({ package_id: id, location: 'Example Town', stored_at: update.seen_at, provider_event_id: update.id, time: update.at });
    expect(events[1]!.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(withShopReading({ ...shared, tracking_events: [], shop_site: 'amazon.fr', shop_updates: [update] }).tracking_events)
      .toEqual([expect.objectContaining({ id: events[1]!.id })]);
    // A parcel the phone follows has its updates among its stored rows already.
    expect(withShopReading({ id, carrier: 'amazon-logistics', tracking_number: 'TBA730194826553', tracking_events: [timed], shop_site: 'amazon.fr',
      shop_updates: [update] }).tracking_events).toEqual([timed]);
  });

  it('waits at its pickup point though the phone read its arrival there as a delivery, until the phone or a check says it was collected', () => {
    const phone = (at: string, text: string) => ({ id: `shop:amazon:${text}`, at, occurred_at: at, stage: 'delivered', text, place: 'Example Town', seen_at: at });
    const waiting = { id: '5c000000-0000-4000-a000-0000000000b5', stage: 'ready_for_pickup', description: 'Ready for pickup', location: null,
      occurred_at: '2026-12-11T10:36:00.000Z', observed: true };
    const steps = (...updates: unknown[]) => (withShopReading({ ...shared, tracking_events: [waiting], shop_site: 'amazon.fr', shop_updates: updates })
      .tracking_events as Array<Record<string, unknown>>).map((event) => [event.stage, event.description]);
    const arrival = phone('2026-12-11T10:28:00.000Z', 'Geliefert');
    expect(steps(arrival)).toEqual([['ready_for_pickup', 'Geliefert']]);
    expect(steps(arrival, phone('2026-12-12T09:00:00.000Z', 'Abgeholt'))).toEqual([['ready_for_pickup', 'Geliefert'], ['delivered', 'Abgeholt']]);
  });
});
