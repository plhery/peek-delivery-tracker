import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET as readRules } from '../../app/api/account/shop-import/route';
import { POST as reportRead } from '../../app/api/account/shop-import/reads/route';
import { POST as addParcel } from '../../app/api/packages/route';
import { POST as postReading } from '../../app/api/packages/[id]/shop-reading/route';
import contract from '../../contracts/openapi.json';
import { SupabaseAuthenticator } from './auth';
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
  vi.stubEnv('SHOP_IMPORT_ACCOUNTS', userId);
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(SupabaseAuthenticator.prototype, 'validate').mockResolvedValue({ id: userId, email: null, authenticatedAt: null, sessionId: null });
  vi.spyOn(SupabaseUserClient.prototype, 'listDeliveredPackages').mockResolvedValue([]);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

describe('Import from shops', () => {
  it('is not there for an account it is not open to, nor when it is open to no one', async () => {
    vi.stubEnv('SHOP_IMPORT_ACCOUNTS', '5d000000-0000-4000-a000-000000000009');
    expect((await readRules(request('/api/account/shop-import'), none)).status).toBe(404);
    expect((await reportRead(request('/api/account/shop-import/reads', 'POST', { site: 'amazon.fr', outcome: 'read' }), none)).status).toBe(404);
    expect((await postReading(request(`/api/packages/${packageId}/shop-reading`, 'POST', {}), ofParcel)).status).toBe(404);
    vi.stubEnv('SHOP_IMPORT_ACCOUNTS', '');
    expect((await readRules(request('/api/account/shop-import'), none)).status).toBe(404);
  });

  it('serves the rules with a tag, unchanged as a 304, and no shop to an app reading another format', async () => {
    const answer = await readRules(request('/api/account/shop-import?schema=1'), none);
    expect(answer.status).toBe(200);
    const tag = answer.headers.get('ETag')!;
    const body = await answer.json();
    expect(body.schema).toBe(1);
    expect(body.shops.map((shop: { shop: string }) => shop.shop)).toEqual(['amazon', 'temu']);
    expect(Object.keys(body).sort()).toEqual(Object.keys(contract.components.schemas.ShopImportResponse.properties).sort());
    expect((await readRules(request('/api/account/shop-import', 'GET', undefined, { 'If-None-Match': tag }), none)).status).toBe(304);
    vi.stubEnv('SHOP_IMPORT_PAUSED', 'amazon.fr');
    expect((await readRules(request('/api/account/shop-import', 'GET', undefined, { 'If-None-Match': tag }), none)).status).toBe(200);
    expect((await (await readRules(request('/api/account/shop-import?schema=2'), none)).json()).shops).toEqual([]);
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

  describe('a parcel added from a shop', () => {
    const add = (body: Record<string, unknown>) => addParcel(request('/api/packages', 'POST', body), none);

    beforeEach(() => {
      vi.spyOn(SupabaseServiceClient.prototype, 'markAddedBy').mockResolvedValue(undefined);
      vi.spyOn(SupabaseServiceClient.prototype, 'accountOpenedAt').mockResolvedValue(new Date());
      vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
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
      vi.stubEnv('SHOP_IMPORT_ACCOUNTS', '5d000000-0000-4000-a000-000000000009');
      expect((await add({ trackingNumber: LOGISTICS, addedBy: 'shop', shopSite: 'amazon.fr' })).status).toBe(404);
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

    it('is the scans and summary of a parcel only the phone follows', async () => {
      stored({ tracking_number: LOGISTICS, carrier: 'amazon-logistics', shop_site: 'amazon.fr' });
      const apply = vi.spyOn(SupabaseServiceClient.prototype, 'applyShopReading').mockResolvedValue(true);
      const answer = await post(reading);
      expect(answer.status).toBe(200);
      const [, , site, written] = apply.mock.calls[0]!;
      expect(site).toBe('amazon.fr');
      expect(written.values).toEqual({ current_stage: 'out_for_delivery', last_status_text: 'Arriving today', expected_delivery: '2026-12-12' });
      expect(written.events).toEqual([expect.objectContaining({ stage: 'out_for_delivery', location: 'Example Town', occurred_at: '2026-12-11T17:00:00.000Z' })]);
      expect(written.updates).toBeNull();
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
      vi.stubEnv('SHOP_IMPORT_ACCOUNTS', userId);
      expect((await post({ ...reading, site: 'amazon.de' })).status).toBe(400);
      expect(apply).not.toHaveBeenCalled();
    });
  });
});
