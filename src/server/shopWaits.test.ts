import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ShopLinkResolution } from 'universal-parcel-scraper';

/** What becomes of each number asked for: `outcome`, or its own in `of`. */
const added = vi.hoisted(() => ({
  outcome: 'added' as string, of: {} as Record<string, string>, packageId: 'p' as string | null, order: undefined as string | undefined, calls: [] as unknown[][],
}));
vi.mock('./parcelsFromText', () => ({
  addNumbersToAccount: vi.fn(async (...args: unknown[]) => {
    added.calls.push(args);
    return (args[2] as { normalized: string }[]).map(({ normalized }) => (
      {
        trackingNumber: normalized, carrier: 'dhl', outcome: added.of[normalized] ?? added.outcome, packageId: added.packageId, jobId: null,
        ...added.order ? { order: added.order } : {},
      }));
  }),
}));
const report = vi.hoisted(() => vi.fn());
vi.mock('./observability', async (original) => ({ ...await original<typeof import('./observability')>(), captureOperationalError: report }));

vi.mock('./metrics', async (original) => ({ ...await original<typeof import('./metrics')>(), recordParcelOrder: vi.fn() }));

import { recordParcelOrder } from './metrics';
import { SupabaseError, SupabaseServiceClient } from './supabase';
import { checkShopWaits, followShopLinks, keepShopWaits, resetShopWaitPauses, shopPageLink, shopWaitResponse, waitableLinks, waitsFor } from './shopWaits';

// Made-up order keys.
const LINK = 'https://hm.delivery-status.com/pl/?orderNo=9900000000001&s=0000aaaa1111bbbb2222cccc3333dddd';
const OTHER = 'https://shop.delivery-status.com/?orderNo=2&s=x';
const SHOPIFY = `https://www.example-shop.it/12345678901/orders/${'f0'.repeat(16)}/authenticate?key=shcct_synthetic`;
const USER = '1a000000-0000-4000-8000-000000000001';
const NOW = Date.parse('2026-11-26T01:00:00Z');

interface Call { path: string; method: string; body?: Record<string, unknown> }

function service(answer: (call: Call) => unknown) {
  const calls: Call[] = [];
  const client = {
    joinAccountOrder: SupabaseServiceClient.prototype.joinAccountOrder,
    request: vi.fn(async (path: string, options: { method?: string; body?: Record<string, unknown> } = {}) => {
      const call = { path: decodeURIComponent(path), method: options.method ?? 'GET', body: options.body };
      calls.push(call);
      return answer(call);
    }),
  };
  return { client: client as unknown as SupabaseServiceClient, calls };
}

const row = (id: string, extra: Record<string, unknown> = {}) => ({
  id, platform: 'parcellab', shop: 'hm', label: 'H&M', created_at: '2026-11-25T00:00:00Z', next_check_at: '2026-11-26T00:00:00Z',
  expires_at: '2026-12-09T00:00:00Z', expired_at: null, ...extra,
});

/** The parcel limit, as keep_account_order answers it. */
const limit = () => { throw new SupabaseError('Supabase POST request failed (400)', 400, 'P0001'); };
/** The parcels the order was given to, so that its note stays with one. */
const joins = (calls: Call[]) => calls.filter(({ path }) => path === '/rest/v1/rpc/join_account_order').map(({ body }) => body);
const orderDeleted = (calls: Call[]) => calls.some(({ method, path }) => method === 'DELETE' && path.startsWith('/rest/v1/parcel_orders'));
const insertOf = (calls: Call[]) => calls.find(({ method, path }) => method === 'POST' && path.startsWith('/rest/v1/shop_waits'));

beforeEach(() => {
  added.outcome = 'added';
  added.of = {};
  added.packageId = 'p';
  added.order = undefined;
  added.calls = [];
  vi.mocked(recordParcelOrder).mockClear();
  report.mockClear();
  resetShopWaitPauses();
});

describe('a wait for a shop to ship', () => {
  it('answers without its link, with the shop and platform named', () => {
    const wait = shopWaitResponse({ ...row('w1'), link: LINK } as never);
    expect(wait).toEqual({
      id: 'w1', platform: 'parcellab', platform_name: 'parcelLab', shop_name: 'H&M', label: 'H&M',
      created_at: '2026-11-25T00:00:00Z', expires_at: '2026-12-09T00:00:00Z', expired_at: null,
    });
    expect(JSON.stringify(wait)).not.toContain('orderNo');
  });

  it('waits only for links that may still name a parcel', () => {
    const link = { platform: 'parcellab' as const, url: LINK, shop: 'hm' };
    expect(waitableLinks([
      { platform: 'parcellab', shop: 'hm', reason: 'no_tracking_yet', link },
      { platform: 'parcellab', shop: 'hm', reason: 'not_found', link },
      { platform: 'parcellab', shop: 'hm', reason: 'unsupported', link },
    ])).toHaveLength(2);
    // A mailing tool's redirect never waits: each check would count another click.
    const redirect = { platform: 'redirect' as const, url: 'https://link.shop.example/u/nrd.php?p=abc' };
    expect(waitableLinks([{ platform: 'parcellab', shop: 'hm', reason: 'no_tracking_yet', link: redirect }])).toEqual([]);
    // Nor does Amazon's short link: it opens a shipped parcel's Share tracking page, or none.
    const amazon = { platform: 'amazon' as const, url: 'https://a.co/d/0aB1cD2e' };
    expect(waitableLinks([{ platform: 'amazon', shop: null, reason: 'unavailable', link: amazon }])).toEqual([]);
    // A Shopify order page, as a redirect led to it, waits with the cookies its visit was given.
    const order = { platform: 'shopify' as const, url: SHOPIFY, shop: 'example-shop' };
    expect(waitableLinks([{ platform: 'shopify', shop: 'example-shop', reason: 'no_tracking_yet', link: order, session: 'cookies' }]))
      .toEqual([{ ...order, session: 'cookies' }]);
  });

  it('keeps a Shopify wait\'s cookies with its link, and names its platform', async () => {
    const { client, calls } = service((call) => call.method === 'GET' ? [] : call.path.includes('rpc/') ? limit() : [{ ...row('w4', { platform: 'shopify', shop: 'example-shop', label: '' }) }]);
    const { waits: [wait] } = await keepShopWaits(client, USER, [{ platform: 'shopify', url: SHOPIFY, shop: 'example-shop', session: 'cookies' }], '', { now: NOW });
    expect(insertOf(calls)?.body).toMatchObject({ platform: 'shopify', link: SHOPIFY, session: 'cookies' });
    expect(wait).toMatchObject({ platform: 'shopify', platform_name: 'Shopify', shop_name: 'Example Shop' });
    expect(JSON.stringify(wait)).not.toContain('cookies');
  });

  it('keeps one wait per link, for 14 days at the parcel limit, asked again within the half hour when the reader asked', async () => {
    const { client, calls } = service((call) => call.method === 'GET'
      ? [{ ...row('w1'), link: LINK }]
      : call.path.includes('rpc/') ? limit() : [{ ...row('w2', { shop: 'shop', label: 'Lamp' }) }]);
    const { waits, orders } = await keepShopWaits(client, USER, [
      { platform: 'parcellab', url: LINK, shop: 'hm' }, { platform: 'parcellab', url: OTHER, shop: 'shop' },
    ], '  Lamp ', { soon: true, now: NOW });
    expect(waits.map(({ id }) => id)).toEqual(['w1', 'w2']);
    expect(orders).toEqual([]);
    const insert = insertOf(calls);
    expect(insert?.body).toMatchObject({
      user_id: USER, platform: 'parcellab', shop: 'shop', link: OTHER, label: 'Lamp',
      next_check_at: '2026-11-26T01:30:00.000Z', expires_at: '2026-12-10T01:00:00.000Z',
    });
    // The link never travels in an address.
    expect(calls.every(({ path }) => !path.includes('orderNo'))).toBe(true);
    // Kept without saying how the link came in, it says nothing.
    expect(insert?.body).not.toHaveProperty('added_by');
  });

  it("keeps no wait for Amazon's short link, even when a reader asks", async () => {
    const { client, calls } = service(() => { throw new Error('not asked'); });
    await expect(keepShopWaits(client, USER, [{ platform: 'amazon', url: 'https://a.co/d/0aB1cD2e' }], '', { now: NOW })).resolves.toEqual({ waits: [], orders: [] });
    expect(calls).toEqual([]);
  });

  it('keeps how the link came in, for the parcels it leads to', async () => {
    const { client, calls } = service((call) => call.method === 'GET' ? [] : call.path.includes('rpc/') ? limit() : [{ ...row('w3') }]);
    await keepShopWaits(client, USER, [{ platform: 'parcellab', url: LINK, shop: 'hm' }], '', { now: NOW, addedBy: { by: 'email' } });
    expect(insertOf(calls)?.body).toMatchObject({ added_by: 'email', added_by_assistant: null });
  });

  it('keeps none past the account\'s 20 open waits, and one kept meanwhile is no failure', async () => {
    const full = service((call) => call.method === 'GET' ? Array.from({ length: 20 }, (_, index) => ({ ...row(`w${index}`), link: `${OTHER}${index}` })) : []);
    await expect(keepShopWaits(full.client, USER, [{ platform: 'parcellab', url: LINK }], '')).resolves.toEqual({ waits: [], orders: [] });
    expect(full.calls.some(({ method }) => method === 'POST')).toBe(false);
    const raced = service((call) => {
      if (call.path.includes('rpc/')) return limit();
      if (call.method === 'POST') throw new SupabaseError('Supabase POST request failed (409)', 409, '23505');
      return [];
    });
    await expect(keepShopWaits(raced.client, USER, [{ platform: 'parcellab', url: LINK }], '')).resolves.toEqual({ waits: [], orders: [] });
  });
});

describe('an order for a link that names no parcel yet', () => {
  it('stands for the wait, with the shop, its number and stage, and lasts as long as the order', async () => {
    const order = { id: 'o1', label: 'H&M', note: null, created_at: '2026-11-26T01:00:00Z', shop_name: 'H&M', shop_order: '9900000000001', stage: 'preparing', stage_at: '2026-11-26T01:00:00Z' };
    const { client, calls } = service((call) => call.method === 'GET' ? [] : call.path.includes('rpc/keep_account_order') ? order : [{ ...row('w5', { order_id: 'o1', expires_at: null }) }]);
    const kept = await keepShopWaits(client, USER, [{ platform: 'parcellab', url: LINK, shop: 'hm', order: { number: '9900000000001', stage: 'preparing' } }], '', { now: NOW });
    expect(calls.find(({ path }) => path.includes('rpc/keep_account_order'))?.body).toEqual({
      p_user_id: USER, p_label: 'H&M', p_shop_name: 'H&M', p_stage: 'preparing', p_shop_order: '9900000000001',
    });
    expect(insertOf(calls)?.body).toMatchObject({ order_id: 'o1', label: 'H&M', expires_at: null });
    expect(kept.orders).toEqual([expect.objectContaining({ id: 'o1', label: 'H&M', stage: 'preparing', shop_page: true, from_shop: { id: null, name: 'H&M' } })]);
    // Apps that predate such orders read the day a plain wait would end; newer ones list the order.
    expect(kept.waits).toEqual([expect.objectContaining({ id: 'w5', order_id: 'o1', expires_at: '2026-12-09T00:00:00.000Z' })]);
    expect(JSON.stringify(kept)).not.toContain('orderNo');
  });

  it('keeps the note given with the link, and the shop given when the link names none', async () => {
    const keep = async (shop?: string) => {
      const { client, calls } = service((call) => call.method === 'GET' ? [] : call.path.includes('rpc/') ? [{ id: 'o3', label: 'x', note: null, created_at: '2026-11-26T01:00:00Z' }] : [{ ...row('w7') }]);
      await keepShopWaits(client, USER, [{ platform: 'shopify', url: SHOPIFY, ...shop ? { shop } : {} }], 'Coat', { now: NOW, said: { note: 'Size 42', shop: 'Corner Shop' } });
      return calls.find(({ path }) => path.includes('rpc/'))?.body;
    };
    expect(await keep()).toMatchObject({ p_label: 'Coat', p_shop_name: 'Corner Shop', p_note: 'Size 42' });
    expect(await keep('example-shop')).toMatchObject({ p_shop_name: 'Example Shop', p_note: 'Size 42' });
  });

  it('leaves no second order for a link another request kept meanwhile, and never one kept before under its number', async () => {
    const keep = async (order?: { number: string }) => {
      const { client, calls } = service((call) => {
        if (call.path.includes('rpc/')) return { id: 'o4', label: 'H&M', note: null, created_at: '2026-11-26T01:00:00Z' };
        if (call.method === 'POST') throw new SupabaseError('Supabase POST request failed (409)', 409, '23505');
        return [];
      });
      await expect(keepShopWaits(client, USER, [{ platform: 'parcellab', url: LINK, shop: 'hm', ...order ? { order } : {} }], '', { now: NOW }))
        .resolves.toEqual({ waits: [], orders: [] });
      return calls.filter(({ method, path }) => method === 'DELETE' && path.startsWith('/rest/v1/parcel_orders')).map(({ path }) => path);
    };
    expect(await keep()).toEqual([`/rest/v1/parcel_orders?id=eq.o4&user_id=eq.${USER}`]);
    expect(await keep({ number: '9900000000001' })).toEqual([]);
  });

  it('is named after the reader\'s name for it, else the shop, else the platform', async () => {
    const answered = (label: string) => ({ id: 'o2', label, note: null, created_at: '2026-11-26T01:00:00Z' });
    const keep = async (label: string, shop?: string) => {
      const { client, calls } = service((call) => call.method === 'GET' ? [] : call.path.includes('rpc/') ? [answered('x')] : [{ ...row('w6') }]);
      await keepShopWaits(client, USER, [{ platform: 'shopify', url: SHOPIFY, ...shop ? { shop } : {} }], label, { now: NOW });
      return calls.find(({ path }) => path.includes('rpc/'))?.body;
    };
    expect(await keep('Lamp', 'example-shop')).toMatchObject({ p_label: 'Lamp', p_shop_name: 'Example Shop' });
    expect(await keep('', 'example-shop')).toMatchObject({ p_label: 'Example Shop' });
    expect(await keep('')).toMatchObject({ p_label: 'Shopify', p_shop_name: null });
  });
});

describe('the scheduled check of waits', () => {
  const due = (extra: Record<string, unknown> = {}) => ({ ...row('w1'), user_id: USER, link: LINK, checks: 2, ...extra });
  const PARCEL = { trackingNumber: '00340000000000000001', carrier: 'dhl' as const, confidence: 'high' as const };

  function run(resolution: ShopLinkResolution, rows = [due()], { packages = [] as unknown[], orders = [] as unknown[], joins = true } = {}) {
    const { client, calls } = service((call) => {
      if (call.method === 'GET') {
        if (call.path.startsWith('/rest/v1/packages')) return packages;
        if (call.path.startsWith('/rest/v1/parcel_orders')) return orders;
        return rows;
      }
      if (call.method === 'PATCH' && call.body?.expired_at && !call.path.includes('id=eq.')) return [{ id: 'old' }];
      if (call.path === '/rest/v1/rpc/join_account_order') return joins;
      return null;
    });
    const resolve = vi.fn(async () => resolution);
    return { calls, resolve, result: checkShopWaits(client, { now: NOW, resolve }) };
  }
  const waitUpdate = (calls: Call[], id = 'w1') => calls.find(({ method, path }) => method === 'PATCH' && path.startsWith('/rest/v1/shop_waits') && path.includes(`id=eq.${id}`))?.body;

  it('adds the parcels of a wait whose shop shipped, under its name, and follows its link from then on', async () => {
    const { calls, resolve, result } = run({ platform: 'parcellab', shop: 'hm', status: 'resolved', parcels: [{ ...PARCEL, stage: 'shipped' }] },
      [due()], { packages: [{ id: 'p', tracking_number: PARCEL.trackingNumber, shop_stage: null }] });
    await expect(result).resolves.toEqual({ checked: 1, resolved: 1, expired: 1 });
    expect(resolve).toHaveBeenCalledWith({ platform: 'parcellab', url: LINK, shop: 'hm' }, expect.anything());
    expect(added.calls[0][1]).toBe(USER);
    expect(added.calls[0][3]).toBe('H&M');
    // A wait kept before waits said how their link came in adds its parcels saying nothing.
    expect(added.calls[0][4]).toEqual({ emailPostcode: null });
    expect(calls.some(({ method, path }) => method === 'DELETE' && path.includes('id=eq.w1'))).toBe(false);
    expect(waitUpdate(calls)).toMatchObject({
      followed_at: '2026-11-26T01:00:00.000Z', expires_at: null, numbers: [PARCEL.trackingNumber], next_check_at: '2026-11-26T13:00:00.000Z',
    });
    // The parcel points to the link and shows the shop's stage, apart from its carrier's tracking.
    expect(calls.find(({ method, body }) => method === 'PATCH' && body?.shop_wait_id)).toMatchObject({ body: { shop_wait_id: 'w1' } });
    expect(calls.find(({ method, path }) => method === 'PATCH' && path.includes('id=in.(p)'))?.path).toContain('shop_wait_id=is.null');
    expect(calls.find(({ method, body }) => method === 'PATCH' && body?.shop_stage)).toMatchObject({ body: { shop_stage: 'shipped', shop_stage_at: null } });
    // Those 14 days old lose their link; those that ran out a month ago go; parcels added under a link's numbers point to it.
    expect(calls.find(({ method, body }) => method === 'PATCH' && body?.link === null)?.path).toContain('expires_at=lte.2026-11-26T01:00:00.000Z');
    expect(calls.find(({ method, path }) => method === 'DELETE' && path.includes('expired_at=lt.'))?.path).toContain('2026-10-27T01:00:00.000Z');
    expect(calls.find(({ path }) => path.includes('rpc/attach_shop_link_parcels'))?.body).toEqual({ p_now: '2026-11-26T01:00:00.000Z' });
  });

  it('adds a shipped wait\'s parcels saying how its link came in', async () => {
    const { result } = run({ platform: 'parcellab', shop: 'hm', status: 'resolved', parcels: [PARCEL] },
      [due({ added_by: 'assistant', added_by_assistant: 'claude' })]);
    await result;
    expect(added.calls[0][4]).toEqual({ emailPostcode: null, addedBy: { by: 'assistant', assistant: 'claude' } });
  });

  it('adds none its reader deleted for good from an email\'s link, as from the email itself', async () => {
    const shipped = { platform: 'parcellab' as const, shop: 'hm', status: 'resolved' as const, parcels: [PARCEL] };
    await run(shipped, [due({ added_by: 'email' })]).result;
    expect(added.calls[0][4]).toEqual({ emailPostcode: null, skipDeleted: true, addedBy: { by: 'email' } });
    // The wait ends there.
    added.outcome = 'deleted';
    const ended = run(shipped, [due({ added_by: 'email' })]);
    await ended.result;
    expect(waitUpdate(ended.calls)).toMatchObject({ followed_at: '2026-11-26T01:00:00.000Z' });
  });

  it('keeps an order\'s stage and its parcels\' without a day no order can have come to it', async () => {
    const order = { id: 'o1', label: 'Lamp', stage: 'ordered', shop_order: null, archived_at: null };
    for (const stageAt of ['0000-01-01T00:00:00Z', '1970-01-01T00:00:00Z', '+010000-01-01T04:59:59.000Z', 'soon']) {
      const { result, calls } = run({ platform: 'parcellab', shop: 'hm', status: 'resolved', order: { stage: 'shipped', stageAt },
        parcels: [{ ...PARCEL, stage: 'shipped', stageAt }] }, [due({ order_id: 'o1', expires_at: null })], { orders: [order],
        packages: [{ id: 'new-1', tracking_number: PARCEL.trackingNumber, shop_stage: null, shop_stage_at: null }] });
      await expect(result, stageAt).resolves.toMatchObject({ resolved: 1 });
      const written = (table: string) => calls.filter(({ method, path }) => method === 'PATCH' && path.startsWith(`/rest/v1/${table}`)).map(({ body }) => body);
      expect(written('parcel_orders'), stageAt).toEqual([{ stage: 'shipped', stage_at: '2026-11-26T01:00:00.000Z' }]);
      expect(written('packages'), stageAt).toContainEqual({ shop_stage: 'shipped', shop_stage_at: null });
    }
  });

  it('goes on with the links after one whose answer can\'t be kept, which is asked again in a few hours', async () => {
    const orders = [{ id: 'o1', label: 'Lamp', stage: 'ordered', shop_order: null, archived_at: null }];
    const { client, calls } = service((call) => {
      if (call.method === 'GET') {
        if (call.path.startsWith('/rest/v1/packages')) return [];
        return call.path.startsWith('/rest/v1/parcel_orders') ? orders : [due({ order_id: 'o1', expires_at: null }), due({ id: 'w2', link: OTHER })];
      }
      // The database refuses what it is given.
      if (call.method === 'PATCH' && call.path.startsWith('/rest/v1/parcel_orders')) throw new SupabaseError('Supabase PATCH request failed (400)', 400, '22008');
      return null;
    });
    const resolve = vi.fn(async ({ url }: { url: string }): Promise<ShopLinkResolution> => (url === LINK
      ? { platform: 'parcellab', status: 'unresolved', reason: 'no_tracking_yet', order: { stage: 'preparing' } }
      : { platform: 'parcellab', status: 'resolved', parcels: [PARCEL] }));
    await expect(checkShopWaits(client, { now: NOW, resolve })).resolves.toMatchObject({ checked: 2, resolved: 1 });
    expect(report).toHaveBeenCalledExactlyOnceWith(expect.any(SupabaseError), { component: 'shop_links', operation: 'check_wait' });
    expect(waitUpdate(calls)).toEqual({ checks: 3, next_check_at: '2026-11-26T05:00:00.000Z' });
    expect(waitUpdate(calls, 'w2')).toMatchObject({ numbers: [PARCEL.trackingNumber] });
  });

  it('adds no short number of no known courier from an email\'s link: its order waits on, and a link without one ends', async () => {
    const shipped = { platform: 'shopify' as const, shop: 'example-shop', status: 'resolved' as const,
      parcels: [{ trackingNumber: '4829173', carrier: 'unknown' as const, confidence: 'low' as const }] };
    const order = { id: 'o1', label: 'Lamp', stage: 'ordered', shop_order: null, archived_at: null };
    const waiting = run({ ...shipped, order: { number: '#1001', stage: 'shipped' } }, [due({ added_by: 'email', order_id: 'o1', expires_at: null })], { orders: [order] });
    await expect(waiting.result).resolves.toMatchObject({ resolved: 0 });
    expect(waiting.calls.find(({ method, path }) => method === 'PATCH' && path.startsWith('/rest/v1/parcel_orders'))?.body).toMatchObject({ stage: 'shipped' });
    expect(waitUpdate(waiting.calls)).toEqual({ checks: 3, last_reason: 'no_tracking_yet', next_check_at: '2026-11-26T05:00:00.000Z' });
    const ended = run(shipped, [due({ added_by: 'email' })]);
    await ended.result;
    expect(waitUpdate(ended.calls)).toMatchObject({ link: null, expired_at: '2026-11-26T01:00:00.000Z' });
    // A followed link's parcels keep the shop's stage, and none is added for the short one.
    const followed = run(shipped, [due({ added_by: 'email', followed_at: '2026-11-25T20:00:00Z', expires_at: null, numbers: ['00340000000000000001'] })]);
    await followed.result;
    expect(added.calls).toHaveLength(0);
    // The reader who gave the link themselves gets the number the shop gives.
    await run(shipped, [due({ added_by: 'hand' })]).result;
    expect(added.calls).toHaveLength(1);
  });

  it('asks again in a few hours while the shop hasn\'t shipped, and within the hour when the account could not add', async () => {
    const waiting = run({ platform: 'parcellab', shop: 'hm', status: 'unresolved', reason: 'no_tracking_yet' });
    await waiting.result;
    expect(waitUpdate(waiting.calls)).toEqual({ checks: 3, last_reason: 'no_tracking_yet', next_check_at: '2026-11-26T05:00:00.000Z' });
    added.outcome = 'limited';
    const limited = run({ platform: 'parcellab', shop: 'hm', status: 'resolved', parcels: [PARCEL] });
    await expect(limited.result).resolves.toMatchObject({ resolved: 0 });
    expect(waitUpdate(limited.calls)).toEqual({ checks: 3, next_check_at: '2026-11-26T02:00:00.000Z' });
  });

  it('backs off a refused wait and leaves its platform alone for an hour', async () => {
    const refused = run({ platform: 'parcellab', shop: 'hm', status: 'unresolved', reason: 'rate_limited' }, [due(), due({ id: 'w2' })]);
    await expect(refused.result).resolves.toMatchObject({ checked: 1 });
    // 4 h doubled for each check before (two), at most a day.
    expect(waitUpdate(refused.calls)).toMatchObject({ next_check_at: '2026-11-26T17:00:00.000Z' });
    expect(refused.resolve).toHaveBeenCalledTimes(1);
  });

  it('leaves the run\'s places to the other platforms while one is paused', async () => {
    const dueOf = (calls: Call[]) => calls.find(({ method, path }) => method === 'GET' && path.includes('next_check_at=lte.'))?.path;
    const refused = run({ platform: 'parcellab', shop: 'hm', status: 'unresolved', reason: 'refused' });
    await refused.result;
    expect(dueOf(refused.calls)).not.toContain('platform=');
    const next = run({ platform: 'shopify', status: 'unresolved', reason: 'no_tracking_yet' }, []);
    await next.result;
    expect(dueOf(next.calls)).toContain('platform=not.in.(parcellab)');
  });

  it('stops waiting for a link no platform reads any more, two days in a row', async () => {
    const gone = { status: 'unresolved' as const, reason: 'unsupported' as const };
    // The shop's maintenance or password page has no mark of its platform either.
    for (const extra of [{ last_reason: 'no_tracking_yet' }, { checks: 0, last_reason: null }]) {
      const once = run(gone, [due(extra)]);
      await once.result;
      expect(waitUpdate(once.calls)).toEqual({ checks: (extra.checks ?? 2) + 1, last_reason: null, next_check_at: '2026-11-27T01:00:00.000Z' });
    }
    const twice = run(gone);
    await twice.result;
    expect(waitUpdate(twice.calls)).toEqual({ checks: 3, link: null, session: null, expired_at: '2026-11-26T01:00:00.000Z', last_reason: null });
  });

  it('asks a Shopify order page as the browser of its first visit, and keeps the cookies it sets meanwhile', async () => {
    const shopify = due({ platform: 'shopify', shop: 'example-shop', link: SHOPIFY, session: 'first' });
    const waiting = run({ platform: 'shopify', shop: 'example-shop', status: 'unresolved', reason: 'no_tracking_yet', session: 'second' }, [shopify]);
    await waiting.result;
    expect(waiting.resolve).toHaveBeenCalledWith({ platform: 'shopify', url: SHOPIFY, shop: 'example-shop' }, expect.objectContaining({ session: 'first' }));
    expect(waitUpdate(waiting.calls)).toMatchObject({ session: 'second', last_reason: 'no_tracking_yet' });
    // The same cookies again change nothing; past its three weeks, the order is not found and the wait asks on.
    const same = run({ platform: 'shopify', status: 'unresolved', reason: 'not_found', session: 'first' }, [shopify]);
    await same.result;
    expect(waitUpdate(same.calls)).not.toHaveProperty('session');
  });

  describe('of a link an order stands for', () => {
    const ORDER = { id: 'o1', label: 'Lamp', stage: 'ordered', shop_order: null, archived_at: null };
    const ordered = (extra: Record<string, unknown> = {}) => due({ order_id: 'o1', expires_at: null, label: 'H&M', ...extra });

    it('gives the order the stage and number the shop gives it, and asks again in a few hours, daily after two weeks', async () => {
      const preparing = run({ platform: 'parcellab', shop: 'hm', status: 'unresolved', reason: 'no_tracking_yet', order: { number: '9900000000001', stage: 'preparing' } },
        [ordered()], { orders: [ORDER] });
      await preparing.result;
      const orderUpdate = preparing.calls.find(({ method, path }) => method === 'PATCH' && path.startsWith('/rest/v1/parcel_orders'));
      expect(orderUpdate?.path).toContain('id=eq.o1');
      expect(orderUpdate?.body).toEqual({ shop_order: '9900000000001', stage: 'preparing', stage_at: '2026-11-26T01:00:00.000Z' });
      expect(waitUpdate(preparing.calls)).toEqual({ checks: 3, last_reason: 'no_tracking_yet', next_check_at: '2026-11-26T05:00:00.000Z' });
      // A wait that began a month ago, as one whose order is archived, is asked once a day; it never runs out.
      const late = run({ platform: 'parcellab', status: 'unresolved', reason: 'no_tracking_yet' }, [ordered({ created_at: '2026-10-26T00:00:00Z' })], { orders: [ORDER] });
      await late.result;
      expect(waitUpdate(late.calls)).toMatchObject({ next_check_at: '2026-11-27T01:00:00.000Z' });
      expect(waitUpdate(late.calls)).not.toHaveProperty('expired_at');
    });

    it('stops asking for an order the shop cancelled, or a link no platform reads any more, and keeps the link', async () => {
      for (const resolution of [
        { platform: 'parcellab' as const, status: 'unresolved' as const, reason: 'no_tracking_yet' as const, order: { stage: 'cancelled' as const } },
        { status: 'unresolved' as const, reason: 'unsupported' as const },
      ]) {
        const over = run(resolution, [ordered()], { orders: [ORDER] });
        await over.result;
        expect(waitUpdate(over.calls)).toMatchObject({ next_check_at: null });
        expect(waitUpdate(over.calls)).not.toHaveProperty('link');
      }
      const once = run({ status: 'unresolved', reason: 'unsupported' }, [ordered({ last_reason: 'no_tracking_yet' })], { orders: [ORDER] });
      await once.result;
      expect(waitUpdate(once.calls)).toMatchObject({ last_reason: null, next_check_at: '2026-11-27T01:00:00.000Z' });
    });

    it('numbers the order with its one parcel, under its title, and follows the link with the parcel', async () => {
      const shipped = run({ platform: 'parcellab', shop: 'hm', status: 'resolved', parcels: [PARCEL] }, [ordered()], { orders: [ORDER] });
      await expect(shipped.result).resolves.toMatchObject({ resolved: 1 });
      expect(added.calls[0][3]).toBe('Lamp');
      expect(added.calls[0][4]).toEqual({ emailPostcode: null, order: { id: 'o1', keepTitle: true, only: true } });
      expect(waitUpdate(shipped.calls)).toMatchObject({ followed_at: '2026-11-26T01:00:00.000Z', label: 'Lamp' });
      // Several parcels take its title and the first its note; numbered, the order is gone already.
      expect(joins(shipped.calls)).toEqual([{ p_user_id: USER, p_order_id: 'o1', p_package_id: 'p', p_label: '' }]);
      expect(orderDeleted(shipped.calls)).toBe(false);
    });

    it('counts the order as numbered by a new parcel, or joined to one its reader followed, only once it is gone', async () => {
      const counted = async (given: Partial<typeof added>, joins = true) => {
        Object.assign(added, { outcome: 'added', packageId: 'p', order: undefined }, given);
        vi.mocked(recordParcelOrder).mockClear();
        const read = run({ platform: 'parcellab', shop: 'hm', status: 'resolved', parcels: [PARCEL] }, [ordered()], { orders: [ORDER], joins });
        await read.result;
        return { counts: vi.mocked(recordParcelOrder).mock.calls, read };
      };
      expect((await counted({ order: 'o1' })).counts).toEqual([['numbered', 'shop_link']]);
      expect((await counted({ outcome: 'known', order: 'o1' })).counts).toEqual([['joined', 'shop_link']]);
      const found = await counted({ outcome: 'known' });
      expect(found.counts).toEqual([['joined', 'shop_link']]);
      expect(joins(found.read.calls)).toHaveLength(1);
      // Its note doesn't fit in the parcel's, or the parcel is gone again: the order stays, and nothing deletes it.
      const full = await counted({ outcome: 'known' }, false);
      const gone = await counted({ outcome: 'known', packageId: null });
      for (const kept of [full, gone]) {
        expect(kept.counts).toEqual([]);
        expect(orderDeleted(kept.read.calls)).toBe(false);
      }
      expect(waitUpdate(gone.read.calls)).not.toHaveProperty('followed_at');
    });

    it('keeps the order while none of the parcels could take its place', async () => {
      const orderGone = (calls: Call[]) => orderDeleted(calls) || joins(calls).length > 0;
      for (const outcome of ['refused', 'deleted']) {
        added.outcome = outcome;
        const refused = run({ platform: 'parcellab', shop: 'hm', status: 'resolved', parcels: [PARCEL] }, [ordered()], { orders: [ORDER] });
        await expect(refused.result).resolves.toMatchObject({ resolved: 0 });
        expect(orderGone(refused.calls)).toBe(false);
        expect(waitUpdate(refused.calls)).toEqual({ checks: 3, last_reason: 'no_tracking_yet', next_check_at: '2026-11-26T05:00:00.000Z' });
      }
      added.outcome = 'full';
      const full = run({ platform: 'parcellab', shop: 'hm', status: 'resolved', parcels: [PARCEL] }, [ordered()], { orders: [ORDER] });
      await full.result;
      expect(orderGone(full.calls)).toBe(false);
      expect(waitUpdate(full.calls)).toEqual({ checks: 3, next_check_at: '2026-11-26T02:00:00.000Z' });
    });

    it('adds nothing for an order its reader deleted while the shop was asked', async () => {
      const deleted = run({ platform: 'parcellab', shop: 'hm', status: 'resolved', parcels: [PARCEL] }, [ordered()], { orders: [] });
      await expect(deleted.result).resolves.toMatchObject({ resolved: 0 });
      expect(added.calls).toEqual([]);
      expect(waitUpdate(deleted.calls)).toBeUndefined();
    });

    it('asks again for the parcel it could not add of two the shop shipped at once', async () => {
      const second = { ...PARCEL, trackingNumber: '00340000000000000002' };
      added.of = { [second.trackingNumber]: 'limited' };
      const shipped = run({ platform: 'parcellab', shop: 'hm', status: 'resolved', parcels: [PARCEL, second] }, [ordered()], { orders: [ORDER] });
      await expect(shipped.result).resolves.toMatchObject({ resolved: 1 });
      expect(waitUpdate(shipped.calls)).toMatchObject({ followed_at: '2026-11-26T01:00:00.000Z', numbers: [PARCEL.trackingNumber] });
      const next = run({ platform: 'parcellab', shop: 'hm', status: 'resolved', parcels: [PARCEL, second] },
        [due({ followed_at: '2026-11-26T01:00:00Z', expires_at: null, numbers: [PARCEL.trackingNumber] })]);
      await next.result;
      expect((added.calls.at(-1)![2] as { normalized: string }[]).map(({ normalized }) => normalized)).toEqual([second.trackingNumber]);
      expect(waitUpdate(next.calls)).toMatchObject({ numbers: [PARCEL.trackingNumber] });
    });
  });

  describe('of a followed link', () => {
    const followed = (extra: Record<string, unknown> = {}) => due({ followed_at: '2026-11-20T00:00:00Z', expires_at: null, numbers: [PARCEL.trackingNumber], ...extra });
    const LATER = { trackingNumber: '00340000000000000002', carrier: 'dhl' as const, confidence: 'high' as const, stage: 'preparing' as const };

    it('adds the parcels the shop shipped since, and none the reader left out or deleted', async () => {
      const read = run({ platform: 'parcellab', shop: 'hm', status: 'resolved', parcels: [{ ...PARCEL, stage: 'delivered' }, LATER] }, [followed()],
        { packages: [{ id: 'p', tracking_number: PARCEL.trackingNumber, shop_stage: 'shipped', current_stage: 'in_transit' }] });
      await read.result;
      expect(added.calls).toHaveLength(1);
      expect((added.calls[0][2] as { normalized: string }[]).map(({ normalized }) => normalized)).toEqual([LATER.trackingNumber]);
      expect(added.calls[0][4]).toEqual({ skipDeleted: true, emailPostcode: null });
      expect(read.calls.find(({ method, body }) => method === 'PATCH' && body?.shop_stage)?.body).toEqual({ shop_stage: 'delivered', shop_stage_at: null });
      expect(waitUpdate(read.calls)).toMatchObject({ numbers: [PARCEL.trackingNumber, LATER.trackingNumber], next_check_at: '2026-11-26T13:00:00.000Z' });
    });

    it('stops reading once each of its parcels is delivered or archived', async () => {
      const done = run({ platform: 'parcellab', shop: 'hm', status: 'resolved', parcels: [PARCEL] }, [followed()],
        { packages: [{ id: 'p', tracking_number: PARCEL.trackingNumber, current_stage: 'delivered' }] });
      await done.result;
      expect(added.calls).toEqual([]);
      expect(waitUpdate(done.calls)).toMatchObject({ next_check_at: null });
      // The shop may still ship the rest of an order it says is not over.
      const rest = run({ platform: 'parcellab', shop: 'hm', status: 'resolved', parcels: [PARCEL], order: { stage: 'shipped' } }, [followed()],
        { packages: [{ id: 'p', tracking_number: PARCEL.trackingNumber, current_stage: 'delivered' }] });
      await rest.result;
      expect(waitUpdate(rest.calls)).toMatchObject({ next_check_at: '2026-11-26T13:00:00.000Z' });
      // A page that isn't the platform's says nothing of them: it is read again a day later.
      const other = run({ status: 'unresolved', reason: 'unsupported' }, [followed()],
        { packages: [{ id: 'p', tracking_number: PARCEL.trackingNumber, current_stage: 'in_transit' }] });
      await other.result;
      expect(waitUpdate(other.calls)).toMatchObject({ last_reason: null, next_check_at: '2026-11-27T01:00:00.000Z' });
    });
  });
});

describe('a link that named parcels', () => {
  const PARCEL = { trackingNumber: '00340000000000000001', carrier: 'dhl' as const, confidence: 'high' as const, stage: 'shipped' as const };

  it('is kept with the parcels added from it, and with those the reader adds within the day', async () => {
    const { client, calls } = service((call) => {
      if (call.method === 'GET') return call.path.startsWith('/rest/v1/packages') ? [{ id: 'p1', tracking_number: PARCEL.trackingNumber }] : [];
      return call.method === 'POST' ? [{ ...row('w7') }] : null;
    });
    await followShopLinks(client, USER, [{ link: { platform: 'parcellab', url: LINK, shop: 'hm' }, parcels: [PARCEL] }],
      [{ trackingNumber: PARCEL.trackingNumber, carrier: 'dhl', outcome: 'added', packageId: 'p1', jobId: null }], 'Shoes', { now: NOW });
    expect(insertOf(calls)?.body).toMatchObject({
      link: LINK, label: 'Shoes', followed_at: '2026-11-26T01:00:00.000Z', numbers: [PARCEL.trackingNumber], expires_at: null,
      next_check_at: '2026-11-26T13:00:00.000Z',
    });
    expect(calls.find(({ method, body }) => method === 'PATCH' && body?.shop_wait_id)?.body).toEqual({ shop_wait_id: 'w7' });
    expect(calls.find(({ method, body }) => method === 'PATCH' && body?.shop_name)?.body).toEqual({ shop_name: 'H&M' });
    // A pasted link's parcels come later, through the reader's Add: it is read again soon for their stages.
    const pasted = service((call) => (call.method === 'POST' ? [{ ...row('w8') }] : []));
    await followShopLinks(pasted.client, USER, [{ link: { platform: 'parcellab', url: LINK }, parcels: [PARCEL] }], [], '', { now: NOW });
    expect(insertOf(pasted.calls)?.body).toMatchObject({ numbers: [PARCEL.trackingNumber], next_check_at: '2026-11-26T01:30:00.000Z' });
  });

  it('is followed from now on when an order stood for it, and the order goes', async () => {
    const { client, calls } = service((call) => (call.method === 'GET' && call.path.startsWith('/rest/v1/shop_waits')
      ? [{ ...row('w9', { order_id: 'o9', expires_at: null }), link: LINK, numbers: null }] : []));
    await followShopLinks(client, USER, [{ link: { platform: 'parcellab', url: LINK }, parcels: [PARCEL] }],
      [{ trackingNumber: PARCEL.trackingNumber, carrier: 'dhl', outcome: 'known', packageId: 'p2' }], '', { now: NOW });
    expect(calls.find(({ method, path }) => method === 'PATCH' && path.includes('id=eq.w9'))?.body).toMatchObject({ followed_at: '2026-11-26T01:00:00.000Z', numbers: [PARCEL.trackingNumber] });
    expect(joins(calls)).toEqual([{ p_user_id: USER, p_order_id: 'o9', p_package_id: 'p2', p_label: '' }]);
    expect(orderDeleted(calls)).toBe(false);
  });

  it('keeps the order until one of its parcels is in the account, as when its reader only pastes the link again', async () => {
    for (const additions of [[], [{ trackingNumber: PARCEL.trackingNumber, carrier: 'dhl', outcome: 'limited' as const }]]) {
      const { client, calls } = service((call) => (call.method === 'GET' && call.path.startsWith('/rest/v1/shop_waits')
        ? [{ ...row('w9', { order_id: 'o9', expires_at: null }), link: LINK, numbers: null }] : []));
      await followShopLinks(client, USER, [{ link: { platform: 'parcellab', url: LINK }, parcels: [PARCEL] }], additions as never, '', { now: NOW });
      expect(calls.filter(({ method }) => method !== 'GET')).toEqual([
        { method: 'PATCH', path: '/rest/v1/shop_waits?id=eq.w9', body: { next_check_at: '2026-11-26T01:30:00.000Z' } },
      ]);
    }
  });

  it('is never kept for a mailing tool\'s redirect, Amazon\'s short link, or ShipStation\'s, which holds its number itself', async () => {
    expect(['redirect', 'amazon', 'shipstation', 'parcelpanel'].filter(waitsFor)).toEqual(['parcelpanel']);
    const none = service(() => { throw new Error('not asked'); });
    await followShopLinks(none.client, USER, [{ link: { platform: 'amazon', url: 'https://a.co/d/0aB1cD2e' }, parcels: [PARCEL] }], [], '');
    expect(none.calls).toEqual([]);
  });

  it('opens to its owner alone, from the parcel or the order', async () => {
    const { client, calls } = service((call) => (call.path.startsWith('/rest/v1/packages') ? [{ shop_wait_id: 'w1' }] : [{ link: LINK }]));
    await expect(shopPageLink(client, USER, { packageId: 'p1' })).resolves.toBe(LINK);
    expect(calls.every(({ path }) => path.includes(`user_id=eq.${USER}`))).toBe(true);
    await expect(shopPageLink(client, USER, { orderId: 'o1' })).resolves.toBe(LINK);
    expect(calls.at(-1)?.path).toContain('order_id=eq.o1');
    const none = service(() => []);
    await expect(shopPageLink(none.client, USER, { packageId: 'p1' })).resolves.toBeNull();
  });
});
