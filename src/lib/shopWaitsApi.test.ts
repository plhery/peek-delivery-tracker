import { afterEach, describe, expect, it, vi } from 'vitest';
import { ORDERS_CHANGED } from './parcelOrdersApi';
import { keepShopWait, SHOP_WAITS_CHANGED, shopPageUrl } from './shopWaitsApi';

const auth = { userId: 'user-waits', getAccessToken: async () => 'session' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
// A made-up order page.
const PAGE = 'https://shop.example.test/orders/1?token=t';

afterEach(() => vi.unstubAllGlobals());

describe('a shop link kept', () => {
  it('lists the order it gave with the account’s orders, and its waits with the waits', async () => {
    const heard: string[] = [];
    const listen = (name: string) => { const hear = () => heard.push(name); window.addEventListener(name, hear); return () => window.removeEventListener(name, hear); };
    const stops = [listen(SHOP_WAITS_CHANGED), listen(ORDERS_CHANGED)];
    const order = { id: '57000000-0000-4000-a000-000000000001', label: 'H&M', note: null, created_at: '2026-12-04T10:00:00Z', shop_page: true };
    vi.stubGlobal('fetch', vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json({ shop_waits: [], orders: [order] }))
      .mockResolvedValueOnce(json({ shop_waits: [] })));
    await expect(keepShopWait(PAGE, '', auth)).resolves.toEqual({ shop_waits: [], orders: [order] });
    expect(heard).toEqual([SHOP_WAITS_CHANGED, ORDERS_CHANGED]);
    heard.length = 0;
    await keepShopWait(PAGE, '', auth);
    expect(heard).toEqual([SHOP_WAITS_CHANGED]);
    stops.forEach((stop) => stop());
  });
});

describe('the shop’s order page', () => {
  it('is read for a parcel or an order, and refused when Peek keeps none', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json({ url: PAGE }))
      .mockResolvedValueOnce(json({ url: PAGE }))
      .mockResolvedValueOnce(json({ error: 'Not found' }, 404));
    vi.stubGlobal('fetch', fetch);
    await expect(shopPageUrl({ packageId: 'p1' }, auth)).resolves.toBe(PAGE);
    await expect(shopPageUrl({ orderId: 'o1' }, auth)).resolves.toBe(PAGE);
    await expect(shopPageUrl({ orderId: 'o2' }, auth)).rejects.toThrow('404');
    expect(fetch.mock.calls.map(([path]) => path)).toEqual(['/api/packages/p1/shop-page', '/api/orders/o1/shop-page', '/api/orders/o2/shop-page']);
  });
});
