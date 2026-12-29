import { NextRequest } from 'next/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GET, POST } from '../../app/api/orders/route';
import { DELETE, PATCH } from '../../app/api/orders/[orderId]/route';
import { POST as ARCHIVE } from '../../app/api/orders/[orderId]/archive/route';
import { POST as RESTORE } from '../../app/api/orders/[orderId]/restore/route';
import { POST as ADD_NUMBER } from '../../app/api/orders/[orderId]/number/route';
import { SupabaseAuthenticator } from './auth';
import { recordParcelOrder } from './metrics';
import { SupabaseClient, SupabaseError, SupabaseServiceClient, SupabaseUserClient } from './supabase';

vi.mock('./metrics', async (importOriginal) => ({
  ...await importOriginal<typeof import('./metrics')>(),
  recordParcelOrder: vi.fn(),
}));

// Synthetic identifiers only.
const userId = '56000000-0000-4000-a000-000000000001';
const orderId = '56000000-0000-4000-a000-000000000002';
const order = { id: orderId, label: 'Shoes', note: 'Size 42', created_at: '2026-12-05T10:00:00+00:00' };
const parcel = { id: '56000000-0000-4000-a000-000000000003', tracking_number: 'TEST5678', carrier: 'swiss-post', label: 'Shoes', carrier_data: {}, events: [] };

function call(handler: typeof PATCH, path: string, method: string, body?: unknown, id = orderId) {
  return handler(new NextRequest(`https://delivery.example${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer order-test' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  }), { params: Promise.resolve({ orderId: id }) });
}

function addNumber(body: unknown = { trackingNumber: parcel.tracking_number, carrier: 'swiss-post' }) {
  return call(ADD_NUMBER, `/api/orders/${orderId}/number`, 'POST', body);
}

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'test-public');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service');
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(SupabaseAuthenticator.prototype, 'validate').mockResolvedValue({ id: userId, email: null, authenticatedAt: null, sessionId: null });
  vi.spyOn(SupabaseServiceClient.prototype, 'markAddedBy').mockResolvedValue(undefined);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); vi.mocked(recordParcelOrder).mockClear(); });

it('lists the account\'s orders, oldest first, and keeps a new one with its title and note', async () => {
  const request = vi.spyOn(SupabaseServiceClient.prototype, 'request')
    .mockResolvedValueOnce([order])
    .mockResolvedValueOnce(order);
  const listed = await GET(new NextRequest('https://delivery.example/api/orders', { headers: { Authorization: 'Bearer order-test' } }), { params: Promise.resolve({}) });
  expect(listed.status).toBe(200);
  expect(await listed.json()).toEqual({ orders: [order] });
  expect(String(request.mock.calls[0]?.[0])).toMatch(/^\/rest\/v1\/parcel_orders\?.*user_id=eq\.56000000-0000-4000-a000-000000000001.*archived_at=is\.null.*order=created_at\.asc/);

  const created = await POST(new NextRequest('https://delivery.example/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer order-test' },
    body: JSON.stringify({ label: '  Shoes ', note: ' Size 42\r\n' }),
  }), { params: Promise.resolve({}) });
  expect(created.status).toBe(201);
  expect(await created.json()).toEqual(order);
  expect(request).toHaveBeenLastCalledWith('/rest/v1/rpc/keep_account_order', {
    method: 'POST', body: { p_user_id: userId, p_label: 'Shoes', p_note: 'Size 42', p_shop_name: null, p_ordered_on: null, p_stage: null },
  });
  expect(vi.mocked(recordParcelOrder).mock.calls).toEqual([['kept', 'web']]);
});

it('refuses an order without a title, and one past the parcel limit', async () => {
  const request = vi.spyOn(SupabaseServiceClient.prototype, 'request')
    .mockRejectedValueOnce(new SupabaseError('Supabase POST request failed (400)', 400, 'P0001'));
  const keep = (body: unknown) => POST(new NextRequest('https://delivery.example/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer order-test' },
    body: JSON.stringify(body),
  }), { params: Promise.resolve({}) });
  for (const body of [{ label: '   ' }, {}, { note: 'Size 42' }]) {
    const refused = await keep(body);
    expect(refused.status).toBe(400);
  }
  expect((await (await keep({ label: ' ' })).json()).error).toBe('An order needs a title');
  expect(request).not.toHaveBeenCalled();
  const full = await keep({ label: 'Shoes' });
  expect(full.status).toBe(409);
  expect((await full.json()).error).toBe('Your delivery box has reached its parcel limit');
});

it('counts an order a guest brought from its device on signing in as moved, not kept', async () => {
  const request = vi.spyOn(SupabaseServiceClient.prototype, 'request').mockResolvedValue(order);
  const keep = (body: unknown) => POST(new NextRequest('https://delivery.example/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer order-test' },
    body: JSON.stringify(body),
  }), { params: Promise.resolve({}) });
  expect((await keep({ label: 'Shoes', note: 'Size 42', from_device: true })).status).toBe(201);
  expect(request).toHaveBeenLastCalledWith('/rest/v1/rpc/keep_account_order', {
    method: 'POST', body: { p_user_id: userId, p_label: 'Shoes', p_note: 'Size 42', p_shop_name: null, p_ordered_on: null, p_stage: null },
  });
  expect((await keep({ label: 'Shoes', from_device: false })).status).toBe(201);
  expect((await keep({ label: 'Shoes', from_device: null })).status).toBe(201);
  expect(vi.mocked(recordParcelOrder).mock.calls).toEqual([['moved', 'web'], ['kept', 'web'], ['kept', 'web']]);
  const refused = await keep({ label: 'Shoes', from_device: 'yes' });
  expect(refused.status).toBe(400);
  expect((await refused.json()).error).toBe('from_device must be true or false');
  expect(request).toHaveBeenCalledTimes(3);
});

it('keeps an order under its shop\'s number, and answers the one kept already under it as matched', async () => {
  const assistants = { ...order, id: '7e000000-0000-4000-a000-0000000000b1', label: 'Comics and games', shop_order: '402-0000000-0000081' };
  const request = vi.spyOn(SupabaseServiceClient.prototype, 'request')
    .mockResolvedValueOnce([assistants])
    .mockResolvedValueOnce(assistants)
    .mockResolvedValueOnce([assistants])
    .mockResolvedValueOnce({ ...order, shop_order: '402-0000000-0000082' });
  const keep = (body: unknown) => POST(new NextRequest('https://delivery.example/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer order-test' },
    body: JSON.stringify(body),
  }), { params: Promise.resolve({}) });
  const same = await keep({ label: 'Tapis de yoga', shop: 'Amazon', shop_order: ' 402-0000000-0000081 ', stage: 'ordered' });
  expect(same.status).toBe(201);
  expect(await same.json()).toEqual(assistants);
  expect(request).toHaveBeenLastCalledWith('/rest/v1/rpc/keep_account_order', {
    method: 'POST', body: {
      p_user_id: userId, p_label: 'Tapis de yoga', p_note: null, p_shop_name: 'Amazon', p_ordered_on: null, p_stage: 'ordered',
      p_shop_order: '402-0000000-0000081',
    },
  });
  expect(await (await keep({ label: 'Lamp', shop_order: '402-0000000-0000082' })).json()).toMatchObject({ shop_order: '402-0000000-0000082' });
  expect(vi.mocked(recordParcelOrder).mock.calls).toEqual([['matched', 'web'], ['kept', 'web']]);
  for (const number of ['ABCDE', '12', '', 7, `1${'0'.repeat(40)}`]) {
    const refused = await keep({ label: 'Mug', shop_order: number });
    expect(refused.status).toBe(400);
  }
  expect(request).toHaveBeenCalledTimes(4);
});

it('renames an order or changes its note, and says when the account has no such order', async () => {
  const request = vi.spyOn(SupabaseServiceClient.prototype, 'request')
    .mockResolvedValueOnce([{ ...order, label: 'Boots', note: null }])
    .mockResolvedValueOnce([]);
  const renamed = await call(PATCH, `/api/orders/${orderId}`, 'PATCH', { label: 'Boots', note: null });
  expect(renamed.status).toBe(200);
  expect(await renamed.json()).toEqual({ ...order, label: 'Boots', note: null });
  expect(request.mock.calls[0]?.[1]).toMatchObject({ method: 'PATCH', body: { label: 'Boots', note: null } });
  expect(String(request.mock.calls[0]?.[0])).toContain(`user_id=eq.${userId}`);
  expect((await call(PATCH, `/api/orders/${orderId}`, 'PATCH', { label: 'Boots' })).status).toBe(404);
  expect((await call(PATCH, `/api/orders/${orderId}`, 'PATCH', {})).status).toBe(400);
  expect((await call(PATCH, `/api/orders/${orderId}`, 'PATCH', { label: '' })).status).toBe(400);
  expect((await call(PATCH, '/api/orders/nope', 'PATCH', { label: 'Boots' }, 'nope')).status).toBe(400);
  expect(request).toHaveBeenCalledTimes(2);
});

it('lists the archived orders only when asked, so an app that predates the archive never shows one', async () => {
  const archived = { ...order, archived_at: '2026-12-06T10:00:00+00:00' };
  const request = vi.spyOn(SupabaseServiceClient.prototype, 'request').mockResolvedValue([order, archived]);
  const list = (query: string) => GET(new NextRequest(`https://delivery.example/api/orders${query}`, { headers: { Authorization: 'Bearer order-test' } }), { params: Promise.resolve({}) });
  expect(await (await list('?include=archived')).json()).toEqual({ orders: [order, archived] });
  const asked = new URLSearchParams(String(request.mock.calls[0]?.[0]).split('?')[1]);
  expect(asked.has('archived_at')).toBe(false);
  expect(asked.get('limit')).toBe('500');
  await list('');
  const listed = new URLSearchParams(String(request.mock.calls[1]?.[0]).split('?')[1]);
  expect(listed.get('archived_at')).toBe('is.null');
  // As many as an account may have open.
  expect(listed.get('limit')).toBe('100');
});

it('archives an order and brings it back while the account has room, and says when it has no such order', async () => {
  const archived = { ...order, archived_at: '2026-12-06T10:00:00+00:00' };
  const request = vi.spyOn(SupabaseServiceClient.prototype, 'request')
    .mockResolvedValueOnce(archived)
    .mockResolvedValueOnce(order)
    .mockRejectedValueOnce(new SupabaseError('Supabase POST request failed (400)', 400, 'P0001'))
    // A function that returns no row answers its columns, all null.
    .mockResolvedValueOnce({ id: null, label: null, note: null, created_at: null });
  const put = await call(ARCHIVE, `/api/orders/${orderId}/archive`, 'POST');
  expect(put.status).toBe(200);
  expect(await put.json()).toEqual(archived);
  expect(request).toHaveBeenLastCalledWith('/rest/v1/rpc/set_account_order_archived', {
    method: 'POST', body: { p_user_id: userId, p_order_id: orderId, p_archived: true },
  });
  const back = await call(RESTORE, `/api/orders/${orderId}/restore`, 'POST');
  expect(await back.json()).toEqual(order);
  expect(request).toHaveBeenLastCalledWith('/rest/v1/rpc/set_account_order_archived', {
    method: 'POST', body: { p_user_id: userId, p_order_id: orderId, p_archived: false },
  });
  const full = await call(RESTORE, `/api/orders/${orderId}/restore`, 'POST');
  expect(full.status).toBe(409);
  expect((await full.json()).error).toBe('Your delivery box has reached its parcel limit');
  expect((await call(ARCHIVE, `/api/orders/${orderId}/archive`, 'POST')).status).toBe(404);
  expect((await call(ARCHIVE, '/api/orders/nope/archive', 'POST', undefined, 'nope')).status).toBe(400);
  expect(request).toHaveBeenCalledTimes(4);
});

it('keeps an order a guest\'s device brings archived, archived', async () => {
  const request = vi.spyOn(SupabaseServiceClient.prototype, 'request').mockResolvedValue({ ...order, archived_at: '2026-12-06T10:00:00+00:00' });
  const keep = (body: unknown) => POST(new NextRequest('https://delivery.example/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer order-test' },
    body: JSON.stringify(body),
  }), { params: Promise.resolve({}) });
  const kept = await keep({ label: 'Shoes', from_device: true, archived: true });
  expect(kept.status).toBe(201);
  expect((await kept.json()).archived_at).toBe('2026-12-06T10:00:00+00:00');
  expect(request).toHaveBeenLastCalledWith('/rest/v1/rpc/keep_account_order', {
    method: 'POST', body: { p_user_id: userId, p_label: 'Shoes', p_note: null, p_shop_name: null, p_ordered_on: null, p_stage: null, p_archived: true },
  });
  expect((await keep({ label: 'Shoes', archived: 'yes' })).status).toBe(400);
  expect(request).toHaveBeenCalledTimes(1);
});

it('deletes an order for good, and says when the account has no such order', async () => {
  const request = vi.spyOn(SupabaseServiceClient.prototype, 'request').mockResolvedValueOnce([{ id: orderId }]).mockResolvedValueOnce([]);
  const removed = await call(DELETE, `/api/orders/${orderId}`, 'DELETE');
  expect(removed.status).toBe(200);
  expect(await removed.json()).toEqual({ ok: true });
  expect(request.mock.calls[0]?.[1]).toMatchObject({ method: 'DELETE' });
  expect((await call(DELETE, `/api/orders/${orderId}`, 'DELETE')).status).toBe(404);
});

it('turns an order into a parcel with its number, as Add adds one, and checks it first', async () => {
  const allowance = vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  const create = vi.spyOn(SupabaseServiceClient.prototype, 'createAccountPackage');
  const add = vi.spyOn(SupabaseServiceClient.prototype, 'addAccountOrderNumber').mockResolvedValue(parcel.id);
  vi.spyOn(SupabaseServiceClient.prototype, 'updatePackage').mockResolvedValue(undefined);
  const queue = vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob').mockResolvedValue({ row: { id: 'job' }, queued: true });
  vi.spyOn(SupabaseClient.prototype, 'getPackage').mockResolvedValue(parcel);
  const response = await addNumber({ trackingNumber: 'test 5678', carrier: 'swiss-post' });
  expect(response.status).toBe(201);
  const body = await response.json();
  expect(body.package).toMatchObject({ id: parcel.id, label: 'Shoes' });
  expect(body.jobIds).toEqual(['job']);
  expect(add).toHaveBeenCalledExactlyOnceWith(userId, orderId, 'TEST5678', '', 'swiss-post', null, null, null);
  expect(create).not.toHaveBeenCalled();
  expect(allowance).toHaveBeenCalledOnce();
  expect(queue).toHaveBeenCalledOnce();
  expect(vi.mocked(recordParcelOrder).mock.calls).toEqual([['numbered', 'web']]);
});

it('keeps the order when its number is refused: no such order, a number followed by a parcel it can\'t join, or the limit', async () => {
  vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  vi.spyOn(SupabaseServiceClient.prototype, 'addAccountOrderNumber')
    .mockRejectedValueOnce(new SupabaseError('Supabase POST request failed (404)', 404, 'P0002'))
    .mockRejectedValueOnce(new SupabaseError('Supabase POST request failed (409)', 409, '23505'))
    .mockRejectedValueOnce(new SupabaseError('Supabase POST request failed (400)', 400, 'P0001'));
  vi.spyOn(SupabaseUserClient.prototype, 'getPackageByTrackingNumber').mockResolvedValue(parcel);
  vi.spyOn(SupabaseServiceClient.prototype, 'joinAccountOrder').mockResolvedValue(false);
  const queue = vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob');
  const missing = await addNumber();
  expect(missing.status).toBe(404);
  expect((await missing.json()).error).toBe('Order not found');
  const twice = await addNumber();
  expect(twice.status).toBe(409);
  expect(await twice.json()).toEqual({ error: 'This tracking number is already in your delivery box', packageId: parcel.id });
  const full = await addNumber();
  expect(full.status).toBe(409);
  expect((await full.json()).error).toBe('Your delivery box has reached its parcel limit');
  expect(queue).not.toHaveBeenCalled();
  expect(recordParcelOrder).not.toHaveBeenCalled();
});

it('gives the order to the parcel that follows its number already, and answers with that parcel', async () => {
  vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  vi.spyOn(SupabaseServiceClient.prototype, 'addAccountOrderNumber')
    .mockRejectedValueOnce(new SupabaseError('Supabase POST request failed (409)', 409, '23505'));
  vi.spyOn(SupabaseUserClient.prototype, 'getPackageByTrackingNumber').mockResolvedValue(parcel);
  const joined = { ...parcel, label: 'Boots' };
  const reload = vi.spyOn(SupabaseClient.prototype, 'getPackage').mockResolvedValue(joined);
  const request = vi.spyOn(SupabaseServiceClient.prototype, 'request').mockResolvedValue(true);
  const queue = vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob');
  const response = await addNumber({ trackingNumber: parcel.tracking_number, carrier: 'swiss-post', label: ' Boots ' });
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ package: { id: parcel.id, label: 'Boots' }, jobIds: [] });
  expect(request).toHaveBeenCalledWith('/rest/v1/rpc/join_account_order', {
    method: 'POST', body: { p_user_id: userId, p_order_id: orderId, p_package_id: parcel.id, p_label: 'Boots' },
  });
  expect(reload).toHaveBeenCalledWith(parcel.id);
  expect(queue).not.toHaveBeenCalled();
  expect(vi.mocked(recordParcelOrder).mock.calls).toEqual([['joined', 'web']]);
});

it('asks for a number when the body names none', async () => {
  const add = vi.spyOn(SupabaseServiceClient.prototype, 'addAccountOrderNumber');
  expect((await addNumber({ carrier: 'swiss-post' })).status).toBe(400);
  expect(add).not.toHaveBeenCalled();
});

it('counts an order an app keeps as the app\'s, by its user-agent', async () => {
  vi.spyOn(SupabaseServiceClient.prototype, 'request').mockResolvedValueOnce(order);
  const created = await POST(new NextRequest('https://delivery.example/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer order-test', 'User-Agent': 'PeekDeliveryTracker/412 okhttp/4.12.0 Android/16' },
    body: JSON.stringify({ label: 'Shoes' }),
  }), { params: Promise.resolve({}) });
  expect(created.status).toBe(201);
  expect(vi.mocked(recordParcelOrder).mock.calls).toEqual([['kept', 'app']]);
});
