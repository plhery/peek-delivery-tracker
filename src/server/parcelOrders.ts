import 'server-only';

import type { ApiOrderStage, ApiParcelOrder } from '../generated/apiContract';
import { fromShop, shopName } from '../lib/shops';
import { HttpError } from './api';
import { recordParcelOrder, type ParcelOrderSource } from './metrics';
import { appPlatform } from './nativeVerification';
import { SupabaseError, type SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';
import { packageLabel, packageNote } from './validation';

/**
 * An order the reader keeps before it has a tracking number ("Shoes from Zalando"): a title and a note, and the shop
 * it comes from, the day it was ordered and how far it has gone (its stage) when an app's import, an assistant or the
 * reader knows them; nothing to check. It is not a parcel, so nothing that reads parcels sees it: it is never checked, counted, announced, shared
 * or exported with them. It counts against the account's parcel limit. Its number, added later through
 * /api/orders/{id}/number (accountAdd.ts), turns it into a parcel with its title and note, and the order goes.
 * Only the server reads the table (parcel_orders). The app's session keeps and numbers them, and so do a Peek token
 * (a script's, or an integration's, on the same routes) and an assistant's tools; each is counted by where it came
 * from (recordParcelOrder). A guest keeps its orders on its device, as it keeps its parcels, and signing in brings them
 * here with `from_device`, counted as moved rather than kept. Its number gives the parcel its shop.
 */

const ORDER_COLUMNS = 'id,label,note,created_at,shop_name,ordered_on,stage,stage_at';
export const ORDER_STAGES = ['ordered', 'preparing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'] as const satisfies readonly ApiOrderStage[];
/** As many as the account's open parcels can be. */
const MOST_ORDERS = 50;

const isStage = (value: unknown): value is ApiOrderStage => ORDER_STAGES.includes(value as ApiOrderStage);

function orderRows(value: unknown): ApiParcelOrder[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((row) => {
    if (!row || typeof row !== 'object' || typeof row.id !== 'string' || typeof row.label !== 'string') return [];
    const shop = fromShop(row.shop_name);
    return [{
      id: row.id, label: row.label, note: typeof row.note === 'string' ? row.note : null, created_at: String(row.created_at),
      ...shop ? { from_shop: shop } : {},
      ...typeof row.ordered_on === 'string' ? { ordered_on: row.ordered_on } : {},
      ...isStage(row.stage) ? { stage: row.stage, ...typeof row.stage_at === 'string' ? { stage_at: row.stage_at } : {} } : {},
    }];
  });
}

/** A shop's name a request gives, as it is stored (lib/shops.ts); null for none, or to forget it where null is allowed. */
function orderShop(value: unknown, nullable: boolean): string | null {
  if (value === null && nullable) return null;
  if (typeof value !== 'string') throw new HttpError(400, 'shop must be a name');
  const name = shopName(value);
  if (!name && !nullable) throw new HttpError(400, 'shop must be a name');
  return name;
}

/** The day an order was placed (YYYY-MM-DD), within the last two years and no later than tomorrow. */
function orderedOn(value: unknown, nullable: boolean, now = Date.now()): string | null {
  if (value === null && nullable) return null;
  const day = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? Date.parse(`${value}T00:00:00Z`) : NaN;
  if (!Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== value
    || day > now + 2 * 86_400_000 || day < now - 2 * 366 * 86_400_000) {
    throw new HttpError(400, 'ordered_on must be a recent day, as YYYY-MM-DD');
  }
  return value as string;
}

function orderStage(value: unknown, nullable: boolean): ApiOrderStage | null {
  if (value === null && nullable) return null;
  if (!isStage(value)) throw new HttpError(400, `stage must be one of ${ORDER_STAGES.join(', ')}`);
  return value;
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

/**
 * Keeps an order for the account, with its title and an optional note, shop, day it was ordered and stage, within the
 * parcel limit.
 */
export async function createOrder(
  service: SupabaseServiceClient,
  userId: string,
  body: JsonObject,
  source: ParcelOrderSource,
): Promise<ApiParcelOrder> {
  const label = orderLabel(body);
  const note = body.note === undefined ? null : packageNote(body.note);
  const shop = body.shop === undefined ? null : orderShop(body.shop, false);
  const ordered = body.ordered_on === undefined ? null : orderedOn(body.ordered_on, false);
  const stage = body.stage === undefined ? null : orderStage(body.stage, false);
  const moved = (source === 'web' || source === 'app') && fromDevice(body);
  let created: unknown;
  try {
    created = await service.request('/rest/v1/rpc/keep_account_order', {
      method: 'POST',
      body: { p_user_id: userId, p_label: label, p_note: note, p_shop_name: shop, p_ordered_on: ordered, p_stage: stage },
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

/**
 * Renames an order or changes its note, shop, day it was ordered or stage (null forgets each); a stage given is dated
 * now. Null when the account has no such order.
 */
export async function updateOrder(
  service: SupabaseServiceClient,
  userId: string,
  id: string,
  body: JsonObject,
): Promise<ApiParcelOrder | null> {
  const changes: {
    label?: string; note?: string | null; shop_name?: string | null; ordered_on?: string | null;
    stage?: ApiOrderStage | null; stage_at?: string | null;
  } = {};
  if (body.label !== undefined) changes.label = orderLabel(body);
  if (body.note !== undefined) changes.note = packageNote(body.note);
  if (body.shop !== undefined) changes.shop_name = orderShop(body.shop, true);
  if (body.ordered_on !== undefined) changes.ordered_on = orderedOn(body.ordered_on, true);
  if (body.stage !== undefined) {
    changes.stage = orderStage(body.stage, true);
    changes.stage_at = changes.stage ? new Date().toISOString() : null;
  }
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
