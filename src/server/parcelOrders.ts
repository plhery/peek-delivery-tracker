import 'server-only';

import type { ApiParcelOrder } from '../generated/apiContract';
import { HttpError } from './api';
import { recordParcelOrder, type ParcelOrderSource } from './metrics';
import { appPlatform } from './nativeVerification';
import { SupabaseError, type SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';
import { packageLabel, packageNote } from './validation';

/**
 * An order the reader keeps before it has a tracking number ("Shoes from Zalando"): a title and a note, and nothing to
 * check. It is not a parcel, so nothing that reads parcels sees it: it is never checked, counted, announced, shared
 * or exported with them. It counts against the account's parcel limit. Its number, added later through
 * /api/orders/{id}/number (accountAdd.ts), turns it into a parcel with its title and note, and the order goes.
 * Only the server reads the table (parcel_orders). The app's session keeps and numbers them, and so do a Peek token
 * (a script's, or an integration's, on the same routes) and an assistant's tools; each is counted by where it came
 * from (recordParcelOrder). A guest keeps its orders on its device, as it keeps its parcels, and signing in brings them
 * here with `from_device`, counted as moved rather than kept.
 */

const ORDER_COLUMNS = 'id,label,note,created_at';
/** As many as the account's open parcels can be. */
const MOST_ORDERS = 50;

function orderRows(value: unknown): ApiParcelOrder[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((row) => row && typeof row === 'object' && typeof row.id === 'string' && typeof row.label === 'string'
    ? [{ id: row.id, label: row.label, note: typeof row.note === 'string' ? row.note : null, created_at: String(row.created_at) }]
    : []);
}

/** An order's title: what a parcel's name may be, but never empty. */
function orderLabel(body: JsonObject): string {
  const label = packageLabel(body);
  if (!label) throw new HttpError(400, 'An order needs a title');
  return label;
}

/** The account's orders without a number, oldest first. */
export async function accountOrders(service: SupabaseServiceClient, userId: string): Promise<ApiParcelOrder[]> {
  const params = new URLSearchParams({ select: ORDER_COLUMNS, user_id: `eq.${userId}`, order: 'created_at.asc', limit: String(MOST_ORDERS) });
  return orderRows(await service.request(`/rest/v1/parcel_orders?${params}`));
}

/** Where a request with the app's session comes from: an app, as its user-agent names it, else the web. */
export function sessionSource(request: Request): ParcelOrderSource {
  return appPlatform(request) ? 'app' : 'web';
}

/**
 * One of the account's orders, by its id or by its title, ignoring case: null when none, or when several have that
 * title, as a guess would be.
 */
export async function findOrder(service: SupabaseServiceClient, userId: string, named: string): Promise<ApiParcelOrder | null> {
  const orders = await accountOrders(service, userId);
  const wanted = named.trim();
  const byId = orders.find(({ id }) => id === wanted.toLowerCase());
  if (byId) return byId;
  const titled = orders.filter(({ label }) => label.toLocaleLowerCase() === wanted.toLocaleLowerCase());
  return titled.length === 1 ? titled[0]! : null;
}

/**
 * Whether the order comes from a guest's device (`from_device`), brought into the account on signing in: the guest
 * kept it there, so the account does not count it as kept again. The app's session alone sends it.
 */
function fromDevice(body: JsonObject): boolean {
  const value = body.from_device;
  if (value !== undefined && value !== null && typeof value !== 'boolean') throw new HttpError(400, 'from_device must be true or false');
  return value === true;
}

/** Keeps an order for the account, with its title and an optional note, within the parcel limit. */
export async function createOrder(
  service: SupabaseServiceClient,
  userId: string,
  body: JsonObject,
  source: ParcelOrderSource,
): Promise<ApiParcelOrder> {
  const label = orderLabel(body);
  const note = body.note === undefined ? null : packageNote(body.note);
  const moved = (source === 'web' || source === 'app') && fromDevice(body);
  let created: unknown;
  try {
    created = await service.request('/rest/v1/rpc/create_account_order', {
      method: 'POST',
      body: { p_user_id: userId, p_label: label, p_note: note },
    });
  } catch (error) {
    if (error instanceof SupabaseError && error.code === 'P0001') {
      throw new HttpError(409, 'Your delivery box has reached its parcel limit', undefined, { cause: error });
    }
    if (error instanceof SupabaseError && error.code === '42501') {
      throw new HttpError(403, 'Sign in with an account to keep an order', undefined, { cause: error });
    }
    throw error;
  }
  const [order] = orderRows(Array.isArray(created) ? created : [created]);
  if (!order) throw new SupabaseError('Supabase did not return the new order');
  recordParcelOrder(moved ? 'moved' : 'kept', source);
  return order;
}

/** Renames an order or changes its note (null deletes it). Null when the account has no such order. */
export async function updateOrder(
  service: SupabaseServiceClient,
  userId: string,
  id: string,
  body: JsonObject,
): Promise<ApiParcelOrder | null> {
  const changes: { label?: string; note?: string | null } = {};
  if (body.label !== undefined) changes.label = orderLabel(body);
  if (body.note !== undefined) changes.note = packageNote(body.note);
  if (!Object.keys(changes).length) throw new HttpError(400, 'Nothing to change');
  const params = new URLSearchParams({ id: `eq.${id}`, user_id: `eq.${userId}`, select: ORDER_COLUMNS });
  const [order] = orderRows(await service.request(`/rest/v1/parcel_orders?${params}`, {
    method: 'PATCH',
    body: changes,
    prefer: 'return=representation',
  }));
  return order ?? null;
}

/** Removes one of the account's orders. False when the account has no such order. */
export async function removeOrder(service: SupabaseServiceClient, userId: string, id: string): Promise<boolean> {
  const params = new URLSearchParams({ id: `eq.${id}`, user_id: `eq.${userId}`, select: 'id' });
  const deleted = await service.request(`/rest/v1/parcel_orders?${params}`, { method: 'DELETE', prefer: 'return=representation' });
  return Array.isArray(deleted) && deleted.length > 0;
}
