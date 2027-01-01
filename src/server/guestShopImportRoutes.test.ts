import { createHash } from 'node:crypto';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET as readRules } from '../../app/api/public/shop-import/route';
import { POST as reportRead } from '../../app/api/public/shop-import/reads/route';
import { POST as lookUp } from '../../app/api/public/parcels/route';
import { GET as open } from '../../app/api/public/parcels/[linkId]/route';
import { POST as postReading } from '../../app/api/public/parcels/[linkId]/shop-reading/route';
import contract from '../../contracts/openapi.json';
import * as background from './background';
import * as metrics from './metrics';
import { SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';

// Synthetic identifiers and made-up numbers only.
const linkId = 'g7Qm2xHd9RtW';
const ownerKey = 'B'.repeat(43);
const keyHash = createHash('sha256').update(ownerKey).digest('hex');
const packageId = '5e000000-0000-4000-a000-000000000001';
const LOGISTICS = 'TBA730194826553';
const none = { params: Promise.resolve({}) };
const ofLink = { params: Promise.resolve({ linkId }) };
const iphone = { 'user-agent': 'PeekDeliveryTracker/9300 CFNetwork/3860.100.1 Darwin/25.0.0' };

let address = 0;
function request(path: string, method = 'GET', body?: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(`https://peek.example${path}`, {
    method,
    headers: { 'x-real-ip': `198.51.100.${++address % 250}`, ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

function storedLink(overrides: JsonObject = {}): JsonObject {
  return { id: linkId, owner: true, shared: false, show_number: false, gift: false, stopped: false,
    created_at: '2026-12-12T08:00:00+00:00', forget_at: '2027-03-12T08:00:00+00:00', ...overrides };
}

function storedPackage(overrides: JsonObject = {}): JsonObject {
  return {
    id: packageId, user_id: null, one_off: true, tracking_number: LOGISTICS, label: '', carrier: 'amazon-logistics',
    created_at: '2026-12-12T08:00:00+00:00', current_stage: 'in_transit', expected_delivery: '2026-12-13', last_status_text: 'On its way',
    last_synced_at: null, sync_status: 'ok', sync_error: null, tracking_url: null, dpd_postcode: null, archived_at: null,
    carrier_data: {}, tracking_events: [], shop_site: 'amazon.fr', shop_name: 'Amazon', shop_read_at: '2026-12-12T09:00:00+00:00',
    shop_paused: null, shop_updates: null, ...overrides,
  };
}

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service');
  vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(background, 'wakeSyncWorker').mockImplementation(() => undefined);
  vi.spyOn(SupabaseServiceClient.prototype, 'updatePackage').mockResolvedValue(undefined);
  vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob').mockResolvedValue({ row: { id: 'job' }, queued: true });
  vi.spyOn(SupabaseServiceClient.prototype, 'readerCheckUnderWay').mockResolvedValue(null);
  vi.spyOn(SupabaseServiceClient.prototype, 'ignoreTypedTrackingSupportCases').mockResolvedValue(0);
  vi.spyOn(SupabaseServiceClient.prototype, 'claimAllowanceReport').mockResolvedValue(true);
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllEnvs(); });

describe('Import from shops for guests', () => {
  it('is not there while its setting is malformed', async () => {
    vi.stubEnv('SHOP_IMPORT_PAUSED', 'amazon fr');
    expect((await readRules(request('/api/public/shop-import'), none)).status).toBe(404);
    expect((await reportRead(request('/api/public/shop-import/reads', 'POST', { site: 'amazon.fr', outcome: 'read' }), none)).status).toBe(404);
    expect((await postReading(request(`/api/public/parcels/${linkId}/shop-reading`, 'POST', {}, { 'x-parcel-key': ownerKey }), ofLink)).status).toBe(404);
    const add = await lookUp(request('/api/public/parcels', 'POST', { trackingNumber: LOGISTICS, addedBy: 'shop', shopSite: 'amazon.fr' }), none);
    expect(add.status).toBe(404);
  });

  it('serves the rules the accounts get, tagged, and counts them as a guest\'s', async () => {
    const counted = vi.spyOn(metrics, 'recordShopImportSettings');
    const answer = await readRules(request('/api/public/shop-import?schema=1', 'GET', undefined, iphone), none);
    expect(answer.status).toBe(200);
    const tag = answer.headers.get('ETag')!;
    const body = await answer.json();
    expect(Object.keys(body).sort()).toEqual(Object.keys(contract.components.schemas.ShopImportResponse.properties).sort());
    expect(body.shops.map((shop: { shop: string }) => shop.shop)).toContain('amazon');
    expect((await readRules(request('/api/public/shop-import', 'GET', undefined, { ...iphone, 'If-None-Match': tag }), none)).status).toBe(304);
    vi.stubEnv('SHOP_IMPORT_PAUSED', 'amazon');
    expect((await readRules(request('/api/public/shop-import', 'GET', undefined, { ...iphone, 'If-None-Match': tag }), none)).status).toBe(200);
    expect(counted).toHaveBeenCalledWith('apple', 'guest');
  });

  it('counts a guest\'s reads, and why one failed, and keeps nothing else, not even a census', async () => {
    const counted = vi.spyOn(metrics, 'recordShopImportRead');
    const failed = vi.spyOn(metrics, 'recordShopImportReadFailure');
    const pause = vi.spyOn(SupabaseServiceClient.prototype, 'pauseShopSite');
    const census = vi.spyOn(SupabaseServiceClient.prototype, 'recordShopPageCensus');
    const report = (body: unknown) => reportRead(request('/api/public/shop-import/reads', 'POST', body, iphone), none);
    expect(await (await report({ site: 'amazon.fr', outcome: 'signed_out' })).json()).toEqual({ parcels: 0 });
    expect((await report({ site: 'amazon.fr', outcome: 'not_understood', census: { page: 'orders' }, failure: { reason: 'slow' } })).status).toBe(200);
    expect(failed.mock.calls).toEqual([['amazon', 'amazon.fr', 'slow', 'apple', 'guest']]);
    expect(counted.mock.calls).toEqual([['amazon', 'amazon.fr', 'signed_out', 'apple', 'guest'], ['amazon', 'amazon.fr', 'not_understood', 'apple', 'guest']]);
    expect(pause).not.toHaveBeenCalled();
    expect(census).not.toHaveBeenCalled();
    expect((await report({ site: 'shop.example', outcome: 'read' })).status).toBe(400);
  });

  describe('a lookup an app imported from a shop', () => {
    const add = (body: JsonObject) => lookUp(request('/api/public/parcels', 'POST', body, iphone), none);
    let create: ReturnType<typeof vi.spyOn>;
    beforeEach(() => {
      vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
      vi.spyOn(SupabaseServiceClient.prototype, 'markLookupApp').mockResolvedValue(undefined);
      create = vi.spyOn(SupabaseServiceClient.prototype, 'createOneOffParcel').mockResolvedValue({
        link: storedLink(), package: storedPackage({ shop_read_at: null }), created: true,
      });
    });

    it('takes Amazon\'s own delivery, files it under its site and shop as a parcel of its own, and counts it as a guest\'s', async () => {
      const counted = vi.spyOn(metrics, 'recordShopImportAdded');
      const answer = await add({ trackingNumber: LOGISTICS, carrier: 'amazon-logistics', addedBy: 'shop', shopSite: 'amazon.fr' });
      expect(answer.status).toBe(201);
      expect((await answer.json()).package.shop).toEqual({ site: 'amazon.fr', read_at: null, paused: null });
      expect(create).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ trackingNumber: LOGISTICS, carrier: 'amazon-logistics' }),
        expect.stringMatching(/^[0-9a-f]{64}$/), { site: 'amazon.fr', name: 'Amazon' });
      expect(counted).toHaveBeenCalledExactlyOnceWith('amazon', 'amazon.fr', 'phone', 'apple', 'guest');
    });

    it('answers at once that only the phone follows Amazon\'s own delivery, before its first check says so, and a carrier\'s parcel as stored', async () => {
      const counted = vi.spyOn(metrics, 'recordShopImportAdded');
      const said = async (trackingNumber: string, carrier: string, shopSite = 'amazon.fr') => {
        create.mockResolvedValue({ link: storedLink(), created: true,
          package: storedPackage({ tracking_number: trackingNumber, carrier, shop_site: shopSite, shop_read_at: null, sync_status: 'pending' }) });
        const answer = await add({ trackingNumber, carrier, addedBy: 'shop', shopSite });
        expect(answer.status).toBe(201);
        return (await answer.json()).package.sync_status;
      };
      expect(await said(LOGISTICS, 'amazon-logistics')).toBe('unsupported');
      expect(await said('370000000012', 'amazon-in', 'amazon.in')).toBe('unsupported');
      expect(counted).toHaveBeenLastCalledWith('amazon', 'amazon.in', 'phone', 'apple', 'guest');
      expect(await said('1Z999AA10123456784', 'ups')).toBe('pending');
    });

    it('is refused from a site it doesn\'t list or that is paused, and a site without addedBy shop', async () => {
      expect((await add({ trackingNumber: LOGISTICS, addedBy: 'shop', shopSite: 'shop.example' })).status).toBe(400);
      expect((await add({ trackingNumber: LOGISTICS, addedBy: 'shop' })).status).toBe(400);
      expect((await add({ trackingNumber: LOGISTICS, shopSite: 'amazon.fr' })).status).toBe(400);
      // Added by hand, Amazon's own delivery still needs the reader's Amazon account.
      expect((await add({ trackingNumber: LOGISTICS })).status).toBe(400);
      vi.stubEnv('SHOP_IMPORT_PAUSED', 'amazon.fr');
      const paused = await add({ trackingNumber: LOGISTICS, addedBy: 'shop', shopSite: 'amazon.fr' });
      expect(paused.status).toBe(409);
      expect((await paused.json()).code).toBe('shop_paused');
      expect(create).not.toHaveBeenCalled();
    });

    it('is any other lookup when the app added it by hand', async () => {
      const answer = await add({ trackingNumber: 'TESTPARCEL983456', carrier: 'dpd', dpdPostcode: '9999', addedBy: 'hand' });
      expect(answer.status, await answer.clone().text()).toBe(201);
      expect(create.mock.calls[0]![2]).toBeNull();
    });
  });

  describe('a reading through the link', () => {
    const update = { at: '2026-12-11T18:00:00+01:00', text: 'Out for delivery', code: 'OUT_FOR_DELIVERY', place: 'Example Town' };
    const reading = { site: 'amazon.fr', rulesVersion: '2026-12-12.1', status: { code: 'OUT_FOR_DELIVERY', text: 'Arriving today' },
      expectedDelivery: '2026-12-12', updates: [update] };
    const post = (body: unknown, key: string | null = ownerKey) => postReading(request(`/api/public/parcels/${linkId}/shop-reading`, 'POST', body,
      key === null ? iphone : { ...iphone, 'x-parcel-key': key }), ofLink);
    const find = (link: JsonObject = {}, parcel: JsonObject = {}) => vi.spyOn(SupabaseServiceClient.prototype, 'publicParcel')
      .mockResolvedValue({ link: storedLink(link), package: storedPackage(parcel) });

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date('2026-12-12T10:00:00.000Z'));
    });

    it('writes the scans and summary of a parcel only the phone follows, for the owner key alone, and answers it as the owner sees it', async () => {
      const found = find();
      const apply = vi.spyOn(SupabaseServiceClient.prototype, 'applyLinkShopReading').mockResolvedValue(true);
      const counted = vi.spyOn(metrics, 'recordShopImportReading');
      const answer = await post(reading);
      expect(answer.status).toBe(200);
      expect(found).toHaveBeenCalledWith(linkId, keyHash, false);
      const [link, hash, site, written] = apply.mock.calls[0]!;
      expect([link, hash, site]).toEqual([linkId, keyHash, 'amazon.fr']);
      expect(written.values).toEqual({ current_stage: 'out_for_delivery', last_status_text: 'Arriving today', expected_delivery: '2026-12-12' });
      expect(written.events).toEqual([expect.objectContaining({ stage: 'out_for_delivery', location: 'Example Town' })]);
      const body = await answer.json();
      expect(body.link.role).toBe('owner');
      expect(body.package.shop).toEqual({ site: 'amazon.fr', read_at: '2026-12-12T09:00:00+00:00', paused: null });
      expect(counted).toHaveBeenCalledExactlyOnceWith('amazon', 'amazon.fr', 'phone', 'stored', 'guest');
    });

    it('takes the orders page\'s word on a parcel\'s return, its carrier\'s too', async () => {
      find({}, { carrier: 'colissimo', tracking_number: '6A12345678901' });
      const apply = vi.spyOn(SupabaseServiceClient.prototype, 'applyLinkShopReading').mockResolvedValue(true);
      const counted = vi.spyOn(metrics, 'recordShopImportReturn');
      expect((await post({ site: 'amazon.fr', rulesVersion: '2026-12-23.1', returned: { state: 'back', text: 'Return complete' } })).status).toBe(200);
      expect(apply).toHaveBeenCalledExactlyOnceWith(linkId, keyHash, 'amazon.fr', { readAt: '2026-12-12T10:00:00.000Z',
        values: { shop_return: { back_at: '2026-12-12T10:00:00.000Z', back_text: 'Return complete' } }, events: [], updates: null });
      expect(counted).toHaveBeenCalledExactlyOnceWith('amazon', 'amazon.fr', 'back', 'guest');
    });

    it('gives a parcel Peek follows from Amazon\'s link the carrier\'s number its page shows, and checks it at once', async () => {
      find({}, { carrier: 'amazon-order', tracking_number: 'AMZORDERTEST1' });
      const apply = vi.spyOn(SupabaseServiceClient.prototype, 'applyLinkShopReading').mockResolvedValue(true);
      const queue = vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob').mockResolvedValue({ row: { id: 'job' }, queued: true });
      expect((await post({ ...reading, number: 'CP12345678FR' })).status).toBe(200);
      expect(apply.mock.calls[0]![3].values).toEqual({ shop_number: 'CP12345678FR' });
      expect(queue).toHaveBeenCalledExactlyOnceWith({ packageId: storedPackage().id, reason: 'changed' });
    });

    it('answers a wrong or missing key, a viewer, an account\'s parcel and one not from a shop alike, and writes nothing', async () => {
      const apply = vi.spyOn(SupabaseServiceClient.prototype, 'applyLinkShopReading').mockResolvedValue(true);
      const found = vi.spyOn(SupabaseServiceClient.prototype, 'publicParcel').mockResolvedValue(null);
      const unavailable = async (answer: Response) => {
        expect(answer.status).toBe(404);
        expect((await answer.json()).code).toBe('parcel_unavailable');
      };
      await unavailable(await post(reading, 'C'.repeat(43)));
      await unavailable(await post(reading, null));
      await unavailable(await post(reading, 'short'));
      found.mockResolvedValue({ link: storedLink({ owner: false }), package: storedPackage() });
      await unavailable(await post(reading));
      found.mockResolvedValue({ link: storedLink(), package: storedPackage({ one_off: false }) });
      await unavailable(await post(reading));
      found.mockResolvedValue({ link: storedLink(), package: storedPackage({ shop_site: null }) });
      await unavailable(await post(reading));
      found.mockResolvedValue('stopped');
      await unavailable(await post(reading));
      expect(apply).not.toHaveBeenCalled();
      // A link the database finds shared or gone by the time it writes.
      found.mockResolvedValue({ link: storedLink(), package: storedPackage() });
      apply.mockResolvedValue(false);
      await unavailable(await post(reading));
    });

    it('is refused for a parcel its carrier follows, a site that is paused, and another site than the parcel\'s', async () => {
      const apply = vi.spyOn(SupabaseServiceClient.prototype, 'applyLinkShopReading').mockResolvedValue(true);
      const found = find({}, { tracking_number: '6A12345678901', carrier: 'colissimo' });
      expect((await post(reading)).status).toBe(409);
      found.mockResolvedValue({ link: storedLink(), package: storedPackage() });
      expect((await post({ ...reading, site: 'amazon.de' })).status).toBe(400);
      vi.stubEnv('SHOP_IMPORT_PAUSED', 'amazon.fr');
      const paused = await post(reading);
      expect(paused.status).toBe(409);
      expect((await paused.json()).code).toBe('shop_paused');
      expect(apply).not.toHaveBeenCalled();
    });

    it('leaves the site out of what a viewer of the link sees', async () => {
      find({ owner: false, shared: true });
      const viewer = await (await open(request(`/api/public/parcels/${linkId}`), ofLink)).json();
      expect(viewer.package).not.toHaveProperty('shop');
      expect(JSON.stringify(viewer)).not.toContain('amazon.fr');
    });
  });
});
