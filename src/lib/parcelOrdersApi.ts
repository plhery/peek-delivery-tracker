import type { ApiParcelOrder, ApiParcelOrdersResponse } from '../generated/apiContract';
import { authenticatedFetch, type ApiAuth } from './apiClient';

/**
 * The account's orders without a tracking number yet: a title and a note, kept until the shop sends the number. Its
 * number is added through the parcels' Add (`NewParcelInput.orderId`), which turns the order into a parcel.
 */

/** A refusal the reader can act on: its message is the server's, its status says which. */
export class OrderRequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'OrderRequestError';
  }
}

async function answer<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { error?: unknown } | null;
    throw new OrderRequestError(typeof payload?.error === 'string' ? payload.error : `Orders answered ${response.status}`, response.status);
  }
  return await response.json() as T;
}

export async function listOrders(auth: ApiAuth, signal?: AbortSignal): Promise<ApiParcelOrder[]> {
  return (await answer<ApiParcelOrdersResponse>(await authenticatedFetch('/api/orders', auth, { signal }))).orders;
}

/**
 * Keeps an order named `label`, with no number yet. `fromDevice` says a guest kept it on this device and signing in
 * brings it along: the server counts it as moved, not kept again.
 */
export async function keepOrder(label: string, auth: ApiAuth, note?: string, fromDevice = false): Promise<ApiParcelOrder> {
  const response = await authenticatedFetch('/api/orders', auth, {
    method: 'POST', body: JSON.stringify({ label, ...(note ? { note } : {}), ...(fromDevice ? { from_device: true } : {}) }),
  });
  const order = await answer<ApiParcelOrder>(response);
  announceOrders();
  return order;
}

/** Renames an order or changes its note (null deletes it). */
export async function changeOrder(id: string, changes: { label?: string; note?: string | null }, auth: ApiAuth, keepalive = false): Promise<ApiParcelOrder> {
  return answer(await authenticatedFetch(`/api/orders/${encodeURIComponent(id)}`, auth, { method: 'PATCH', body: JSON.stringify(changes), ...(keepalive ? { keepalive } : {}) }));
}

export async function removeOrder(id: string, auth: ApiAuth): Promise<void> {
  const response = await authenticatedFetch(`/api/orders/${encodeURIComponent(id)}`, auth, { method: 'DELETE' });
  if (!response.ok && response.status !== 404) throw new OrderRequestError(`Orders answered ${response.status}`, response.status);
}

/** The list's orders are read again: one was kept, or became a parcel. */
export const ORDERS_CHANGED = 'peek:orders';
export function announceOrders(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(ORDERS_CHANGED));
}
