import 'server-only';

import type { ApiOrderStage, ApiParcelOrder } from '../generated/apiContract';
import { isCalendarDay, isOrderStage, ORDER_STAGES } from '../lib/orderStages';
import { fromShop, shopName } from '../lib/shops';
import { HttpError } from './api';
import { recordParcelOrder, type ParcelOrderSource } from './metrics';
import { appPlatform } from './nativeVerification';
import { SupabaseError, type SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';
import { DELIVERIES_FULL_MESSAGE, packageLabel, packageNote } from './validation';

/**
 * An order the reader keeps before it has a tracking number ("Shoes from Zalando"): a title and a note, and the shop
 * it comes from, the shop's own number for it, the day it was ordered and how far it has gone (its stage) when an app's
 * import, an assistant or the reader knows them; nothing to check. Kept again under a number it has, from the same shop
 * or one not named, it is the same order: an import and an assistant that both keep it make one. It is not a parcel, so nothing that reads parcels sees it: it is never checked, counted, announced, shared
 * or exported with them. It counts against the account's parcel limit. Its number, added later through
 * /api/orders/{id}/number (accountAdd.ts), turns it into a parcel with its title and note, or gives both to the parcel
 * that follows it already (joinAccountOrder), and the order goes.
 * Only the server reads the table (parcel_orders). The app's session keeps and numbers them, and so do a Peek token
 * (a script's, or an integration's, on the same routes) and an assistant's tools; each is counted by where it came
 * from (recordParcelOrder). A guest keeps its orders on its device, as it keeps its parcels, and signing in brings them
 * here with `from_device`, counted as moved rather than kept. Its number gives the parcel its shop.
 * An order is archived as a parcel is (setOrderArchived): off the list, no longer an open parcel against the limit,
 * listed again only when asked for (`archived`), and brought back while there is room. A shop's order link that names
 * no parcel yet stands for an order of its own (shopWaits.ts), which shows the stage the shop gives it and takes the
 * link's parcels; deleting the order forgets the link (forget_order_shop_waits).
 */

const ORDER_COLUMNS = 'id,label,note,created_at,shop_name,shop_order,ordered_on,stage,stage_at,archived_at';
export { ORDER_STAGES };
/** As many as the account's open parcels can be, and as many as its parcels in all with the archived ones. */
const MOST_ORDERS = 100;
const MOST_ORDERS_ARCHIVED = 500;

function orderRows(value: unknown): ApiParcelOrder[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((row) => {
    if (!row || typeof row !== 'object' || typeof row.id !== 'string' || typeof row.label !== 'string') return [];
    const shop = fromShop(row.shop_name);
    return [{
      id: row.id, label: row.label, note: typeof row.note === 'string' ? row.note : null, created_at: String(row.created_at),
      ...shop ? { from_shop: shop } : {},
      ...typeof row.shop_order === 'string' ? { shop_order: row.shop_order } : {},
      ...typeof row.ordered_on === 'string' ? { ordered_on: row.ordered_on } : {},
      ...isOrderStage(row.stage) ? { stage: row.stage, ...typeof row.stage_at === 'string' ? { stage_at: row.stage_at } : {} } : {},
      ...typeof row.archived_at === 'string' ? { archived_at: row.archived_at } : {},
      ...Array.isArray(row.shop_waits) && row.shop_waits.length ? { shop_page: true as const } : {},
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

/**
 * The shop's own number for an order, as its page or email writes it (402-1234567-1234567 at Amazon): at most 40
 * characters, with at least four letters or digits, one of them a digit. Null forgets it where null is allowed.
 */
export function orderNumber(value: unknown, nullable: boolean): string | null {
  if (value === null && nullable) return null;
  const number = typeof value === 'string' ? value.trim() : '';
  if (!number || number.length > 40 || !/\d/.test(number) || (number.match(/[A-Za-z0-9]/g)?.length ?? 0) < 4) {
    throw new HttpError(400, 'shop_order must be the shop\'s number for the order, with at least four letters or digits');
  }
  return number;
}

/** The day an order was placed (YYYY-MM-DD), within the last two years and no later than tomorrow. */
function orderedOn(value: unknown, nullable: boolean, now = Date.now()): string | null {
  if (value === null && nullable) return null;
  const day = isCalendarDay(value) ? Date.parse(`${value}T00:00:00Z`) : NaN;
  if (!Number.isFinite(day) || day > now + 2 * 86_400_000 || day < now - 2 * 366 * 86_400_000) {
    throw new HttpError(400, 'ordered_on must be a recent day, as YYYY-MM-DD');
  }
  return value as string;
}

function orderStage(value: unknown, nullable: boolean): ApiOrderStage | null {
  if (value === null && nullable) return null;
  if (!isOrderStage(value)) throw new HttpError(400, `stage must be one of ${ORDER_STAGES.join(', ')}`);
  return value;
}

/** An order's title: what a parcel's name may be, but never empty. */
function orderLabel(body: JsonObject): string {
  const label = packageLabel(body);
  if (!label) throw new HttpError(400, 'An order needs a title');
  return label;
}

/**
 * The account's orders without a number, oldest first: those on its list, and its archived ones too with `archived`.
 * An app that predates the archive asks without it, so it never lists an archived order as one still to come.
 */
export async function accountOrders(
  service: SupabaseServiceClient,
  userId: string,
  { archived = false }: { archived?: boolean } = {},
): Promise<ApiParcelOrder[]> {
  // With the shop's order link that stands for an order (shopWaits.ts), which its owner opens (`shop_page`).
  const params = new URLSearchParams({
    select: `${ORDER_COLUMNS},shop_waits(id)`, user_id: `eq.${userId}`, ...archived ? {} : { archived_at: 'is.null' }, order: 'created_at.asc',
    limit: String(archived ? MOST_ORDERS_ARCHIVED : MOST_ORDERS),
  });
  return orderRows(await service.request(`/rest/v1/parcel_orders?${params}`));
}

/** Whether a request to list orders asks for the archived ones too (`?include=archived`). */
export function includesArchived(request: Request): boolean {
  return new URL(request.url).searchParams.getAll('include').some((value) => value.split(',').includes('archived'));
}

/** Where a request with the app's session comes from: an app, as its user-agent names it, else the web. */
export function sessionSource(request: Request): ParcelOrderSource {
  return appPlatform(request) ? 'app' : 'web';
}

/**
 * One of the account's orders, archived or not, by its id or by its title, ignoring case: null when none, or when
 * several have that title, as a guess would be. Of one listed and others archived under a title, the listed one.
 */
export async function findOrder(service: SupabaseServiceClient, userId: string, named: string): Promise<ApiParcelOrder | null> {
  const orders = await accountOrders(service, userId, { archived: true });
  const wanted = named.trim();
  const byId = orders.find(({ id }) => id === wanted.toLowerCase());
  if (byId) return byId;
  const titled = orders.filter(({ label }) => label.toLocaleLowerCase() === wanted.toLocaleLowerCase());
  const listed = titled.filter((order) => !order.archived_at);
  if (titled.length === 1) return titled[0]!;
  return listed.length === 1 ? listed[0]! : null;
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
 * Keeps an order for the account, with its title and an optional note, shop, the shop's number for it, day it was
 * ordered and stage, within the parcel limit. One a guest's device brings archived (`archived`) is kept archived,
 * needing room only in the 500. An order the account keeps already under that number, from the same shop or one not
 * named, is answered instead (`matched`), with the note, shop, day and stage it lacked; its title stays.
 */
export async function createOrder(
  service: SupabaseServiceClient,
  userId: string,
  body: JsonObject,
  source: ParcelOrderSource,
): Promise<{ order: ApiParcelOrder; matched: boolean }> {
  const label = orderLabel(body);
  const note = body.note === undefined ? null : packageNote(body.note);
  const shop = body.shop === undefined ? null : orderShop(body.shop, false);
  const number = body.shop_order === undefined ? null : orderNumber(body.shop_order, false);
  const ordered = body.ordered_on === undefined ? null : orderedOn(body.ordered_on, false);
  const stage = body.stage === undefined ? null : orderStage(body.stage, false);
  const moved = (source === 'web' || source === 'app') && fromDevice(body);
  if (body.archived !== undefined && typeof body.archived !== 'boolean') throw new HttpError(400, 'archived must be true or false');
  const archived = body.archived === true;
  // The orders kept before, to tell the one a number answers from one kept now.
  const before = number ? new Set((await accountOrders(service, userId, { archived: true })).map(({ id }) => id)) : null;
  let created: unknown;
  try {
    created = await service.request('/rest/v1/rpc/keep_account_order', {
      method: 'POST',
      body: {
        p_user_id: userId, p_label: label, p_note: note, p_shop_name: shop, p_ordered_on: ordered, p_stage: stage,
        ...archived ? { p_archived: true } : {}, ...number ? { p_shop_order: number } : {},
      },
    });
  } catch (error) {
    if (error instanceof SupabaseError && error.code === 'P0001') {
      throw new HttpError(409, DELIVERIES_FULL_MESSAGE, undefined, { cause: error });
    }
    if (error instanceof SupabaseError && error.code === '42501') {
      throw new HttpError(403, 'Sign in with an account to keep an order', undefined, { cause: error });
    }
    throw error;
  }
  const [order] = orderRows(Array.isArray(created) ? created : [created]);
  if (!order) throw new SupabaseError('Supabase did not return the new order');
  const matched = before?.has(order.id) === true;
  recordParcelOrder(matched ? 'matched' : moved ? 'moved' : 'kept', source);
  return { order, matched };
}

/**
 * Renames an order or changes its note, shop, the shop's number for it, day it was ordered or stage (null forgets
 * each); a stage given is dated now. Null when the account has no such order.
 */
export async function updateOrder(
  service: SupabaseServiceClient,
  userId: string,
  id: string,
  body: JsonObject,
): Promise<ApiParcelOrder | null> {
  const changes: {
    label?: string; note?: string | null; shop_name?: string | null; shop_order?: string | null; ordered_on?: string | null;
    stage?: ApiOrderStage | null; stage_at?: string | null;
  } = {};
  if (body.label !== undefined) changes.label = orderLabel(body);
  if (body.note !== undefined) changes.note = packageNote(body.note);
  if (body.shop !== undefined) changes.shop_name = orderShop(body.shop, true);
  if (body.shop_order !== undefined) changes.shop_order = orderNumber(body.shop_order, true);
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

/**
 * Archives one of the account's orders, or brings it back to the list (409 when the account already holds as many open
 * parcels and orders as it may). Null when the account has no such order.
 */
export async function setOrderArchived(
  service: SupabaseServiceClient,
  userId: string,
  id: string,
  archived: boolean,
): Promise<ApiParcelOrder | null> {
  let changed: unknown;
  try {
    changed = await service.request('/rest/v1/rpc/set_account_order_archived', {
      method: 'POST',
      body: { p_user_id: userId, p_order_id: id, p_archived: archived },
    });
  } catch (error) {
    if (error instanceof SupabaseError && error.code === 'P0001') {
      throw new HttpError(409, DELIVERIES_FULL_MESSAGE, undefined, { cause: error });
    }
    throw error;
  }
  // A function returning a row answers its columns, all null, when it returns null.
  const [order] = orderRows(Array.isArray(changed) ? changed : [changed]);
  return order ?? null;
}

/** Deletes one of the account's orders for good. False when the account has no such order. */
export async function removeOrder(service: SupabaseServiceClient, userId: string, id: string): Promise<boolean> {
  const params = new URLSearchParams({ id: `eq.${id}`, user_id: `eq.${userId}`, select: 'id' });
  const deleted = await service.request(`/rest/v1/parcel_orders?${params}`, { method: 'DELETE', prefer: 'return=representation' });
  return Array.isArray(deleted) && deleted.length > 0;
}
