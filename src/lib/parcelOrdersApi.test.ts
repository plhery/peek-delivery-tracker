import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ApiParcelOrder } from '../generated/apiContract';
import { archiveOrder, keepOrder, listOrders, OrderRequestError, restoreOrder } from './parcelOrdersApi';

const auth = { userId: 'user-orders', getAccessToken: async () => 'session' };
const SHOES: ApiParcelOrder = { id: '57000000-0000-4000-a000-000000000001', label: 'Running shoes', note: null, created_at: '2026-12-04T10:00:00Z' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

afterEach(() => vi.unstubAllGlobals());

describe('the account’s orders', () => {
  it('are read with the archived ones', async () => {
    const archived = { ...SHOES, archived_at: '2026-12-06T10:00:00Z' };
    const fetch = vi.fn<typeof globalThis.fetch>(async () => json({ orders: [archived] }));
    vi.stubGlobal('fetch', fetch);
    await expect(listOrders(auth)).resolves.toEqual([archived]);
    expect(fetch.mock.calls[0][0]).toBe('/api/orders?include=archived');
  });

  it('are archived and restored by their own requests, a restore past the parcel limit refused with its reason', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json({ ...SHOES, archived_at: '2026-12-06T10:00:00Z' }))
      .mockResolvedValueOnce(json({ error: 'Your delivery box has reached its parcel limit' }, 409));
    vi.stubGlobal('fetch', fetch);
    await expect(archiveOrder(SHOES.id, auth)).resolves.toMatchObject({ archived_at: '2026-12-06T10:00:00Z' });
    const refused = await restoreOrder(SHOES.id, auth).catch((error: unknown) => error);
    expect(refused).toBeInstanceOf(OrderRequestError);
    expect(refused).toMatchObject({ status: 409, message: 'Your delivery box has reached its parcel limit' });
    expect(fetch.mock.calls.map(([path, init]) => [path, init?.method])).toEqual([
      [`/api/orders/${SHOES.id}/archive`, 'POST'],
      [`/api/orders/${SHOES.id}/restore`, 'POST'],
    ]);
  });

  it('say archived when one moved from a device was archived there, and nothing otherwise', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () => json(SHOES, 201));
    vi.stubGlobal('fetch', fetch);
    await keepOrder('Running shoes', auth, { fromDevice: true, archived: true });
    await keepOrder('Running shoes', auth, { fromDevice: true });
    expect(fetch.mock.calls.map(([, init]) => JSON.parse(String(init?.body)))).toEqual([
      { label: 'Running shoes', from_device: true, archived: true },
      { label: 'Running shoes', from_device: true },
    ]);
  });
});
