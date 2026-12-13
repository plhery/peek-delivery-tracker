import { NextRequest } from 'next/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GET, POST } from '../../app/api/orders/route';
import { DELETE, PATCH } from '../../app/api/orders/[orderId]/route';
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
  expect(String(request.mock.calls[0]?.[0])).toMatch(/^\/rest\/v1\/parcel_orders\?.*user_id=eq\.56000000-0000-4000-a000-000000000001.*order=created_at\.asc/);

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

it('forgets an order, and says when the account has no such order', async () => {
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

it('keeps the order when its number is refused: no such order, a number already followed, or the limit', async () => {
  vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  vi.spyOn(SupabaseServiceClient.prototype, 'addAccountOrderNumber')
    .mockRejectedValueOnce(new SupabaseError('Supabase POST request failed (404)', 404, 'P0002'))
    .mockRejectedValueOnce(new SupabaseError('Supabase POST request failed (409)', 409, '23505'))
    .mockRejectedValueOnce(new SupabaseError('Supabase POST request failed (400)', 400, 'P0001'));
  vi.spyOn(SupabaseUserClient.prototype, 'getPackageByTrackingNumber').mockResolvedValue(parcel);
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
