import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET as readRules } from '../../app/api/account/shop-import/route';
import { POST as reportRead } from '../../app/api/account/shop-import/reads/route';
import { POST as sendPage } from '../../app/api/account/shop-import/samples/route';
import { POST as addParcel } from '../../app/api/packages/route';
import { POST as postReading } from '../../app/api/packages/[id]/shop-reading/route';
import contract from '../../contracts/openapi.json';
import amazon from '../../shared/shop-import/amazon.json';
import { SupabaseAuthenticator } from './auth';
import * as metrics from './metrics';
import * as observability from './observability';
import { SupabaseServiceClient, SupabaseUserClient } from './supabase';

// Synthetic account ids, made-up numbers and words only.
const userId = '5d000000-0000-4000-a000-000000000001';
const packageId = '5d000000-0000-4000-a000-0000000000aa';
const LOGISTICS = 'TBA730194826553';
const none = { params: Promise.resolve({}) };
const ofParcel = { params: Promise.resolve({ id: packageId }) };

function request(path: string, method = 'GET', body?: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(`https://peek.example${path}`, {
    method,
    headers: { Authorization: 'Bearer shop-test', ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'test-public');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service');
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(SupabaseAuthenticator.prototype, 'validate').mockResolvedValue({ id: userId, email: null, authenticatedAt: null, sessionId: null });
  vi.spyOn(SupabaseUserClient.prototype, 'listDeliveredPackages').mockResolvedValue([]);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

describe('Import from shops', () => {
  it('is open to every account, and not there while its setting is malformed', async () => {
    expect((await readRules(request('/api/account/shop-import'), none)).status).toBe(200);
    vi.stubEnv('SHOP_IMPORT_PAUSED', 'amazon fr');
    expect((await readRules(request('/api/account/shop-import'), none)).status).toBe(404);
    expect((await reportRead(request('/api/account/shop-import/reads', 'POST', { site: 'amazon.fr', outcome: 'read' }), none)).status).toBe(404);
    expect((await postReading(request(`/api/packages/${packageId}/shop-reading`, 'POST', {}), ofParcel)).status).toBe(404);
  });

  it('serves the rules with a tag, unchanged as a 304, and no shop to an app reading another format', async () => {
    const answer = await readRules(request('/api/account/shop-import?schema=1'), none);
    expect(answer.status).toBe(200);
    const tag = answer.headers.get('ETag')!;
    const body = await answer.json();
    expect(body.schema).toBe(1);
    expect(body.shops.map((shop: { shop: string }) => shop.shop)).toEqual(['amazon', 'aliexpress', 'temu', 'ebay', 'shein']);
    expect(Object.keys(body).sort()).toEqual(Object.keys(contract.components.schemas.ShopImportResponse.properties).sort());
    expect((await readRules(request('/api/account/shop-import', 'GET', undefined, { 'If-None-Match': tag }), none)).status).toBe(304);
    vi.stubEnv('SHOP_IMPORT_PAUSED', 'amazon.fr');
    expect((await readRules(request('/api/account/shop-import', 'GET', undefined, { 'If-None-Match': tag }), none)).status).toBe(200);
    expect((await (await readRules(request('/api/account/shop-import?schema=2'), none)).json()).shops).toEqual([]);
  });

  it('serves Temu and AliExpress paused to an app build whose sign-in loops on their orders page', async () => {
    const paused = async (agent: string) => {
      const body = await (await readRules(request('/api/account/shop-import?schema=1', 'GET', undefined, { 'User-Agent': agent }), none)).json();
      return body.shops.filter((shop: { enabled: boolean; reason?: string }) => !shop.enabled && shop.reason === 'paused')
        .map((shop: { shop: string }) => shop.shop);
    };
    expect(await paused('PeekDeliveryTracker/9131 CFNetwork/3860.100.1 Darwin/25.0.0')).toEqual(['aliexpress', 'temu', 'shein']);
    expect(await paused('PeekDeliveryTracker/36 okhttp/5.3.2 Android/16')).toEqual(['aliexpress', 'temu', 'shein']);
    expect(await paused('PeekDeliveryTracker/37 okhttp/5.3.2 Android/16')).not.toContain('temu');
    expect(await paused('PeekDeliveryTracker/99999 CFNetwork/3860.100.1 Darwin/25.0.0')).toEqual([]);
    // A build from Xcode, and anything that isn't an app.
    expect(await paused('PeekDeliveryTracker/1 CFNetwork/3860.100.1 Darwin/25.0.0')).toEqual([]);
    expect(await paused('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)')).toEqual([]);
  });

  it('serves AliExpress and Shein paused to an app build that opens them as a phone, whose pages their rules can\'t read', async () => {
    const paused = async (agent: string) => {
      const body = await (await readRules(request('/api/account/shop-import?schema=1', 'GET', undefined, { 'User-Agent': agent }), none)).json();
      return body.shops.filter((shop: { enabled: boolean; reason?: string }) => !shop.enabled && shop.reason === 'paused')
        .map((shop: { shop: string }) => shop.shop);
    };
    expect(await paused('PeekDeliveryTracker/9361 CFNetwork/3860.100.1 Darwin/25.0.0')).toEqual(['aliexpress', 'shein']);
    expect(await paused('PeekDeliveryTracker/9362 CFNetwork/3860.100.1 Darwin/25.0.0')).toEqual([]);
    expect(await paused('PeekDeliveryTracker/40 okhttp/5.3.2 Android/16')).toEqual(['aliexpress', 'shein']);
    expect(await paused('PeekDeliveryTracker/41 okhttp/5.3.2 Android/16')).toEqual([]);
  });

  it('serves no shop to an app build whose Continue opens no sign-in, so it hides Import from shops', async () => {
    const shops = async (agent: string) => (await (await readRules(request('/api/account/shop-import?schema=1', 'GET', undefined, { 'User-Agent': agent }), none)).json()).shops.length;
    expect(await shops('PeekDeliveryTracker/8868 CFNetwork/3860.100.1 Darwin/25.0.0')).toBe(0);
    expect(await shops('PeekDeliveryTracker/34 okhttp/5.3.2 Android/16')).toBe(0);
    expect(await shops('PeekDeliveryTracker/8891 CFNetwork/3860.100.1 Darwin/25.0.0')).toBe(5);
    expect(await shops('PeekDeliveryTracker/35 okhttp/5.3.2 Android/16')).toBe(5);
    expect(await shops('PeekDeliveryTracker/1 CFNetwork/3860.100.1 Darwin/25.0.0')).toBe(5);
  });

  it('marks the site\'s parcels paused when the phone is signed out or meets a check, and clears it after a read', async () => {
    const pause = vi.spyOn(SupabaseServiceClient.prototype, 'pauseShopSite').mockResolvedValue(2);
    const report = (body: unknown) => reportRead(request('/api/account/shop-import/reads', 'POST', body), none);
    expect(await (await report({ site: 'amazon.fr', outcome: 'signed_out' })).json()).toEqual({ parcels: 2 });
    expect((await report({ site: 'amazon.fr', outcome: 'read' })).status).toBe(200);
    expect((await (await report({ site: 'amazon.fr', outcome: 'failed' })).json())).toEqual({ parcels: 0 });
    expect(pause.mock.calls).toEqual([[userId, 'amazon.fr', 'signed_out'], [userId, 'amazon.fr', null]]);
    expect((await report({ site: 'shop.example', outcome: 'read' })).status).toBe(400);
    expect((await report({ site: 'amazon.fr', outcome: 'gone' })).status).toBe(400);
  });

  describe('a page the reader didn\'t understand', () => {
    const census = {
      page: 'orders', host: null, path: '/your-orders/orders', language: 'fr-FR', width: 430, elements: 812, fingerprint: '0a1b2c3d',
      selectors: [{ rule: 'orders.card', selector: '.order-card', count: 0 }, { rule: 'orders.links', selector: 'span.track-package-button a', count: 0 },
        { rule: 'orders.box', selector: '.delivery-box', count: 4 }],
      links: [{ path: '/dp/*', params: [], count: 6 }, { path: '/gp/your-account/*', params: ['orderID', 'ref_'], count: 2 }],
    };
    const iphone = { 'user-agent': 'PeekDeliveryTracker/412 CFNetwork/3860.100.1 Darwin/25.0.0' };

    it('keeps the census a failed read brings, without the account, and logs the rules that found nothing', async () => {
      const kept = vi.spyOn(SupabaseServiceClient.prototype, 'recordShopPageCensus').mockResolvedValue(undefined);
      const log = vi.mocked(console.log);
      const report = (body: unknown) => reportRead(request('/api/account/shop-import/reads', 'POST', body, iphone), none);

      expect((await report({ site: 'amazon.fr', outcome: 'not_understood', rulesVersion: amazon.version, census })).status).toBe(200);
      expect(kept).toHaveBeenCalledExactlyOnceWith({
        shop: 'amazon', site: 'amazon.fr', platform: 'apple', app_build: '412', outcome: 'not_understood', page: 'orders',
        path: '/your-orders/orders', fingerprint: '0a1b2c3d', rules_version: amazon.version, census,
      });
      expect(JSON.stringify(kept.mock.calls)).not.toContain(userId);
      expect(log.mock.calls.map(([line]) => String(line)).find((line) => line.includes('shop_import_census'))).toContain('orders.card,orders.links');
      // Only with a read that failed or didn't understand its page, and only counts and shapes.
      kept.mockClear();
      vi.spyOn(SupabaseServiceClient.prototype, 'pauseShopSite').mockResolvedValue(0);
      expect((await report({ site: 'amazon.fr', outcome: 'read', census })).status).toBe(200);
      expect((await report({ site: 'amazon.fr', outcome: 'failed', census: { ...census, fingerprint: 'Jean Exemple' } })).status).toBe(200);
      expect(kept).not.toHaveBeenCalled();
      await report({ site: 'amazon.fr', outcome: 'failed', census: { ...census, path: '/Jean Exemple/', links: [{ path: '/a b', params: [], count: 1 }] } });
      expect(kept.mock.calls[0]![0]).toMatchObject({ path: '', census: { path: null, links: [] } });
      // A census the database refuses still counts the read.
      kept.mockRejectedValue(new Error('down'));
      expect((await report({ site: 'amazon.fr', outcome: 'failed', census })).status).toBe(200);
    });

    it('counts why the page of a failed read didn\'t come, and logs it without the account', async () => {
      const log = vi.mocked(console.log);
      const counted = vi.spyOn(metrics, 'recordShopImportReadFailure');
      const logged = () => log.mock.calls.map(([line]) => JSON.parse(String(line)) as Record<string, unknown>).filter((line) => line.event === 'shop_import_read_failed');
      const report = (failure: unknown, outcome = 'failed') =>
        reportRead(request('/api/account/shop-import/reads', 'POST', { site: 'amazon.fr', outcome, rulesVersion: amazon.version, failure }, iphone), none);

      expect((await report({ reason: 'off_site', host: 'www.shop.example' })).status).toBe(200);
      expect(logged()).toEqual([expect.objectContaining({ shop: 'amazon', site: 'amazon.fr', platform: 'apple', app_build: '412', who: 'account',
        outcome: 'failed', rules_version: amazon.version, reason: 'off_site', status: null, code: null, host: 'www.shop.example' })]);
      expect(JSON.stringify(logged())).not.toContain(userId);
      expect(counted.mock.calls).toEqual([['amazon', 'amazon.fr', 'off_site', 'apple', 'account']]);
      log.mockClear();
      await report({ reason: 'http', status: 503 }, 'not_understood');
      await report({ reason: 'network', code: -1009 });
      // An address isn't a host, and a status is an error's.
      await report({ reason: 'slow', status: 200, host: 'www.shop.example/orders/1234' });
      expect(logged().map(({ reason, status, code, host }) => ({ reason, status, code, host }))).toEqual([
        { reason: 'http', status: 503, code: null, host: null }, { reason: 'network', status: null, code: -1009, host: null },
        { reason: 'slow', status: null, code: null, host: null },
      ]);
      log.mockClear();
      // Only a read that failed or didn't understand its page has one, and one the server doesn't know still counts the read.
      vi.spyOn(SupabaseServiceClient.prototype, 'pauseShopSite').mockResolvedValue(0);
      expect((await report({ reason: 'http', status: 503 }, 'read')).status).toBe(200);
      expect((await report({ reason: 'bored' })).status).toBe(200);
      expect((await report('slow')).status).toBe(200);
      expect(logged()).toEqual([]);
    });

    it('takes a masked page a reader sends, with its picture, for a shop whose rules ask for pages', async () => {
      const kept = vi.spyOn(SupabaseServiceClient.prototype, 'recordShopPageSample').mockResolvedValue('stored');
      const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]).toString('base64');
      // Six pages an hour from an account: each case here comes from an account of its own.
      const accounts = Array.from({ length: 20 }, (_, index) => `5d000000-0000-4000-a000-0000000001${String(index).padStart(2, '0')}`);
      let next = 0;
      const send = (body: Record<string, unknown>, account = accounts[next++]!) => {
        vi.mocked(SupabaseAuthenticator.prototype.validate).mockResolvedValue({ id: account, email: null, authenticatedAt: null, sessionId: null });
        return sendPage(request('/api/account/shop-import/samples', 'POST', { site: 'amazon.fr', why: 'not_understood', rulesVersion: amazon.version,
          census, layout: '<!doctype html><html><body>Xxxxx</body></html>', screenshot: jpeg, ...body }, iphone), none);
      };

      const answer = await send({});
      expect(answer.status).toBe(200);
      expect(await answer.json()).toEqual({ kept: true });
      expect(kept).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
        shop: 'amazon', site: 'amazon.fr', platform: 'apple', why: 'not_understood', page: 'orders', layout_cut: false, screenshot: jpeg,
      }));
      expect(JSON.stringify(kept.mock.calls)).not.toContain(accounts[0]);
      expect((await send({ screenshot: undefined, why: 'missing' })).status).toBe(200);
      const statuses = [];
      for (let index = 0; index < 7; index++) statuses.push((await send({}, accounts[19])).status);
      expect(statuses).toEqual([200, 200, 200, 200, 200, 200, 429]);
      for (const wrong of [{ why: 'curious' }, { census: undefined }, { layout: '' }, { screenshot: 'not a picture' },
        { screenshot: Buffer.from('GIF89a').toString('base64') }, { site: 'shop.example' }]) {
        expect((await send(wrong)).status, JSON.stringify(wrong)).toBe(400);
      }
      kept.mockResolvedValue('full');
      expect(await (await send({})).json()).toEqual({ kept: false });
      const rules = amazon as { samples?: boolean };
      rules.samples = false;
      try {
        expect((await send({})).status).toBe(409);
      } finally {
        rules.samples = true;
      }
    });
  });

  describe('a parcel added from a shop', () => {
    const add = (body: Record<string, unknown>) => addParcel(request('/api/packages', 'POST', body), none);

    beforeEach(() => {
      vi.spyOn(SupabaseServiceClient.prototype, 'markAddedBy').mockResolvedValue(undefined);
      vi.spyOn(SupabaseServiceClient.prototype, 'accountOpenedAt').mockResolvedValue(new Date());
      vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
      vi.spyOn(SupabaseUserClient.prototype, 'followsNumber').mockResolvedValue(false);
      vi.spyOn(SupabaseServiceClient.prototype, 'createAccountPackage').mockResolvedValue(packageId);
      vi.spyOn(SupabaseServiceClient.prototype, 'updatePackage').mockResolvedValue(undefined);
      vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob').mockResolvedValue({ row: { id: 'job' }, queued: true });
      vi.spyOn(SupabaseUserClient.prototype, 'getPackage').mockResolvedValue({ id: packageId, tracking_number: LOGISTICS, carrier: 'amazon-logistics',
        carrier_data: {}, tracking_events: [], shop_site: 'amazon.fr', shop_read_at: null, shop_paused: null, shop_updates: null });
    });

    it('takes an Amazon delivery without a link, which the phone follows, with its site', async () => {
      const mark = vi.spyOn(SupabaseServiceClient.prototype, 'markShopParcel').mockResolvedValue(undefined);
      const added = await add({ trackingNumber: LOGISTICS, carrier: 'amazon-logistics', addedBy: 'shop', shopSite: 'amazon.fr' });
      expect(added.status).toBe(201);
      expect((await added.json()).package.shop).toEqual({ site: 'amazon.fr', read_at: null, paused: null });
      expect(mark).toHaveBeenCalledExactlyOnceWith(userId, packageId, 'amazon.fr', 'Amazon');
      expect(vi.mocked(SupabaseServiceClient.prototype.markAddedBy).mock.calls[0]![2]).toMatchObject({ added_by: 'shop' });
    });

    it('answers at once that only the phone follows Amazon\'s own delivery, before its first check says so, and a carrier\'s parcel as stored', async () => {
      vi.spyOn(SupabaseServiceClient.prototype, 'markShopParcel').mockResolvedValue(undefined);
      const waiting = { id: packageId, carrier_data: {}, tracking_events: [], sync_status: 'pending', sync_error: null, last_synced_at: null,
        shop_site: 'amazon.fr', shop_read_at: null, shop_paused: null, shop_updates: null };
      const said = async (trackingNumber: string, carrier: string, shopSite = 'amazon.fr') => {
        vi.mocked(SupabaseUserClient.prototype.getPackage).mockResolvedValue({ ...waiting, tracking_number: trackingNumber, carrier, shop_site: shopSite });
        const answer = await add({ trackingNumber, carrier, addedBy: 'shop', shopSite });
        expect(answer.status).toBe(201);
        return (await answer.json()).package.sync_status;
      };
      expect(await said(LOGISTICS, 'amazon-logistics')).toBe('unsupported');
      expect(await said('370000000012', 'amazon-in', 'amazon.in')).toBe('unsupported');
      expect(await said('1Z999AA10123456784', 'ups')).toBe('pending');
      // Its first check is queued all the same: it stores what the answer said.
      expect(SupabaseServiceClient.prototype.enqueueSyncJob).toHaveBeenCalledTimes(3);
    });

    it('is refused from a site it doesn\'t list or that is paused, without its site, and for an account it isn\'t open to', async () => {
      expect((await add({ trackingNumber: LOGISTICS, addedBy: 'shop', shopSite: 'shop.example' })).status).toBe(400);
      vi.stubEnv('SHOP_IMPORT_PAUSED', 'amazon.es');
      expect((await add({ trackingNumber: LOGISTICS, addedBy: 'shop', shopSite: 'amazon.es' })).status).toBe(409);
      expect((await add({ trackingNumber: LOGISTICS, addedBy: 'shop' })).status).toBe(400);
      expect((await add({ trackingNumber: LOGISTICS, shopSite: 'amazon.fr' })).status).toBe(400);
      // Added by hand, Amazon's own delivery still needs the reader's Amazon account.
      expect((await add({ trackingNumber: LOGISTICS })).status).toBe(400);
      vi.stubEnv('SHOP_IMPORT_PAUSED', 'amazon');
      const paused = await add({ trackingNumber: LOGISTICS, addedBy: 'shop', shopSite: 'amazon.fr' });
      expect(paused.status).toBe(409);
      expect((await paused.json()).code).toBe('shop_paused');
    });
  });

  describe('a reading', () => {
    const update = { at: '2026-12-11T18:00:00+01:00', text: 'Out for delivery', code: 'OUT_FOR_DELIVERY', place: 'Example Town' };
    const reading = { site: 'amazon.fr', rulesVersion: '2026-12-12.1', status: { code: 'OUT_FOR_DELIVERY', text: 'Arriving today' },
      expectedDelivery: '2026-12-12', updates: [update] };
    const post = (body: unknown) => postReading(request(`/api/packages/${packageId}/shop-reading`, 'POST', body), ofParcel);
    const stored = (row: Record<string, unknown>) => vi.spyOn(SupabaseUserClient.prototype, 'getPackage').mockResolvedValue({
      id: packageId, carrier_data: {}, tracking_events: [], shop_read_at: null, shop_paused: null, shop_updates: null, ...row,
    });

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date('2026-12-12T10:00:00.000Z'));
    });
    afterEach(() => { vi.useRealTimers(); });

    it.each([
      ['amazon-logistics', LOGISTICS, 'amazon.fr'], ['amazon-in', '370000000012', 'amazon.in'],
    ])('is the scans and summary of a parcel only the phone follows (%s)', async (carrier, number, from) => {
      stored({ tracking_number: number, carrier, shop_site: from });
      const apply = vi.spyOn(SupabaseServiceClient.prototype, 'applyShopReading').mockResolvedValue(true);
      const answer = await post({ ...reading, site: from });
      expect(answer.status).toBe(200);
      const [, , site, written] = apply.mock.calls[0]!;
      expect(site).toBe(from);
      expect(written.values).toEqual({ current_stage: 'out_for_delivery', last_status_text: 'Arriving today', expected_delivery: '2026-12-12' });
      expect(written.events).toEqual([expect.objectContaining({ stage: 'out_for_delivery', location: 'Example Town', occurred_at: '2026-12-11T17:00:00.000Z' })]);
      expect(written.updates).toBeNull();
    });

    it('writes an update again on its own row when the page no longer names the zone of its hours', async () => {
      const scan = { provider_event_id: 'shop:amazon:first', description: 'Out for delivery', stage: 'out_for_delivery',
        occurred_at: '2026-12-11T18:00:00Z', time: '2026-12-11T18:00:00+00:00' };
      stored({ tracking_number: LOGISTICS, carrier: 'amazon-logistics', shop_site: 'amazon.fr', tracking_events: [scan] });
      const apply = vi.spyOn(SupabaseServiceClient.prototype, 'applyShopReading').mockResolvedValue(true);
      expect((await post(reading)).status).toBe(200);
      expect(apply.mock.calls[0]![3].events).toEqual([expect.objectContaining({ provider_event_id: 'shop:amazon:first', occurred_at: '2026-12-11T18:00:00.000Z' })]);
    });

    it('adds the places of the updates to a parcel Peek follows from Amazon\'s link, and leaves its summary to the link', async () => {
      stored({ tracking_number: 'AMZORDERTEST1', carrier: 'amazon-order', shop_site: 'amazon.fr',
        shop_updates: [{ id: 'kept', seen_at: '2026-12-11T09:00:00.000Z' }] });
      const apply = vi.spyOn(SupabaseServiceClient.prototype, 'applyShopReading').mockResolvedValue(true);
      expect((await post(reading)).status).toBe(200);
      const written = apply.mock.calls[0]![3];
      expect(written.values).toEqual({});
      expect(written.events).toEqual([]);
      expect(written.updates).toEqual([expect.objectContaining({ text: 'Out for delivery', place: 'Example Town', seen_at: '2026-12-12T10:00:00.000Z' })]);
    });

    it('gives a parcel Peek follows from Amazon\'s link the carrier\'s number its page shows, and checks it at once', async () => {
      stored({ tracking_number: 'AMZORDERTEST1', carrier: 'amazon-order', shop_site: 'amazon.fr' });
      const apply = vi.spyOn(SupabaseServiceClient.prototype, 'applyShopReading').mockResolvedValue(true);
      const queue = vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob').mockResolvedValue({ row: { id: 'job' }, queued: true });
      expect((await post({ ...reading, number: 'cp 1234-5678 fr' })).status).toBe(200);
      expect(apply.mock.calls[0]![3].values).toEqual({ shop_number: 'CP12345678FR' });
      expect(queue).toHaveBeenCalledWith({ userId, packageId, reason: 'changed' });
      // A reading without one, or for a parcel only the phone follows, checks nothing.
      expect((await post(reading)).status).toBe(200);
      stored({ tracking_number: LOGISTICS, carrier: 'amazon-logistics', shop_site: 'amazon.fr' });
      expect((await post({ ...reading, number: 'CP12345678FR' })).status).toBe(200);
      expect(apply.mock.calls[2]![3].values).not.toHaveProperty('shop_number');
      expect(queue).toHaveBeenCalledTimes(1);
      expect((await post({ ...reading, number: 'n°?' })).status).toBe(400);
    });

    it('checks a parcel Peek follows from Amazon\'s link again only for a number it doesn\'t hold yet, and keeps its updates', async () => {
      const apply = vi.spyOn(SupabaseServiceClient.prototype, 'applyShopReading').mockResolvedValue(true);
      const queue = vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob').mockResolvedValue({ row: { id: 'job' }, queued: true });
      const kept = [{ id: 'kept', text: 'Shipped', seen_at: '2026-12-11T09:00:00.000Z' }];
      // The number it holds already, as the phone read it or as the parcel lists it, is written but not checked again.
      stored({ tracking_number: 'AMZORDERTEST1', carrier: 'amazon-order', shop_site: 'amazon.fr', shop_number: 'FR9999999980', shop_updates: kept });
      expect((await post({ ...reading, number: 'FR9999999980' })).status).toBe(200);
      stored({ tracking_number: 'AMZORDERTEST1', carrier: 'amazon-order', shop_site: 'amazon.fr',
        carrier_data: { delivery_tracking_number: 'FR9999999980' } });
      expect((await post({ ...reading, number: 'FR9999999980' })).status).toBe(200);
      expect(apply.mock.calls.map((call) => call[3].values)).toEqual([{ shop_number: 'FR9999999980' }, { shop_number: 'FR9999999980' }]);
      expect(queue).not.toHaveBeenCalled();
      // A reading with no update leaves those kept before.
      stored({ tracking_number: 'AMZORDERTEST1', carrier: 'amazon-order', shop_site: 'amazon.fr', shop_updates: kept });
      expect((await post({ site: reading.site, rulesVersion: reading.rulesVersion, number: 'FR9999999981' })).status).toBe(200);
      expect(apply.mock.calls[2]![3].updates).toEqual(kept);
      expect(queue).toHaveBeenCalledTimes(1);
    });

    it('takes the orders page\'s word on a parcel\'s return whoever follows it, writes each step once and counts it', async () => {
      const apply = vi.spyOn(SupabaseServiceClient.prototype, 'applyShopReading').mockResolvedValue(true);
      const counted = vi.spyOn(metrics, 'recordShopImportReturn');
      const returned = (state: string, text?: string) => post({ site: reading.site, rulesVersion: reading.rulesVersion, returned: { state, text } });
      const parcel = { tracking_number: '6A12345678901', carrier: 'colissimo', shop_site: 'amazon.fr' };
      stored(parcel);
      expect((await returned('under_way', 'Return started')).status).toBe(200);
      const step = { started_at: '2026-12-12T10:00:00.000Z', text: 'Return started' };
      expect(apply).toHaveBeenCalledExactlyOnceWith(userId, packageId, 'amazon.fr',
        { readAt: step.started_at, values: { shop_return: step }, events: [], updates: null });
      // The same again: the parcel holds it, and nothing is written or counted.
      stored({ ...parcel, shop_return: step });
      const again = await returned('under_way', 'Return started');
      expect(again.status).toBe(200);
      expect((await again.json()).package.shop.returned).toBe('under_way');
      expect(apply).toHaveBeenCalledOnce();
      expect((await returned('called_off')).status).toBe(200);
      expect(apply.mock.calls[1]![3].values).toEqual({ shop_return: null });
      expect(counted.mock.calls).toEqual([['amazon', 'amazon.fr', 'started', 'account'], ['amazon', 'amazon.fr', 'called_off', 'account']]);
      // Beside a Track page's reading, for a parcel not added from a shop and while the site is paused: refused.
      expect((await post({ ...reading, returned: { state: 'back' } })).status).toBe(400);
      stored({ ...parcel, shop_site: null });
      expect((await returned('back')).status).toBe(404);
      stored(parcel);
      vi.stubEnv('SHOP_IMPORT_PAUSED', 'amazon.fr');
      expect((await returned('back')).status).toBe(409);
      expect(apply).toHaveBeenCalledTimes(2);
    });

    it('is refused for a parcel its carrier follows, one not added from a shop, and while its site is paused', async () => {
      const apply = vi.spyOn(SupabaseServiceClient.prototype, 'applyShopReading').mockResolvedValue(true);
      stored({ tracking_number: '6A12345678901', carrier: 'colissimo', shop_site: 'amazon.fr' });
      expect((await post(reading)).status).toBe(409);
      stored({ tracking_number: LOGISTICS, carrier: 'amazon-logistics', shop_site: null });
      expect((await post(reading)).status).toBe(404);
      stored({ tracking_number: LOGISTICS, carrier: 'amazon-logistics', shop_site: 'amazon.fr' });
      vi.stubEnv('SHOP_IMPORT_PAUSED', 'amazon.fr');
      const paused = await post(reading);
      expect(paused.status).toBe(409);
      expect((await paused.json()).code).toBe('shop_paused');
      vi.unstubAllEnvs();
      vi.stubEnv('SUPABASE_URL', 'https://database.example');
      vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'test-public');
      vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service');
      expect((await post({ ...reading, site: 'amazon.de' })).status).toBe(400);
      expect(apply).not.toHaveBeenCalled();
    });

    it('is counted and logged when malformed, with the app and the rule it broke, and nothing the phone read', async () => {
      stored({ tracking_number: LOGISTICS, carrier: 'amazon-logistics', shop_site: 'amazon.fr' });
      const apply = vi.spyOn(SupabaseServiceClient.prototype, 'applyShopReading').mockResolvedValue(true);
      const counted = vi.spyOn(metrics, 'recordShopImportReading');
      const logged = vi.spyOn(observability, 'logOperationalEvent').mockImplementation(() => undefined);
      const android = (body: unknown) => postReading(request(`/api/packages/${packageId}/shop-reading`, 'POST', body,
        { 'user-agent': 'PeekDeliveryTracker/44 okhttp/5.5.1 Android/17' }), ofParcel);
      expect((await android({ ...reading, updates: [{ ...update, at: 'yesterday' }] })).status).toBe(400);
      expect(counted).toHaveBeenCalledExactlyOnceWith('amazon', 'amazon.fr', 'phone', 'malformed', 'account');
      expect(logged.mock.calls.filter(([event]) => event === 'shop_reading_refused')).toEqual([['shop_reading_refused', { site: 'amazon.fr',
        follow: 'phone', who: 'account', platform: 'android', build: '44', reason: 'Each update needs its date and time, with its offset' }, 'warning']]);
      // As that phone's clock writes its time: taken.
      expect((await android({ ...reading, readAt: '2026-12-12T09:59:58.123456Z' })).status).toBe(200);
      expect(apply.mock.calls[0]![3].readAt).toBe('2026-12-12T09:59:58.123Z');
    });
  });
});
