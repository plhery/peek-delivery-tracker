import { useSyncExternalStore } from 'react';
import type { ApiOrderStage, ApiParcelOrder } from '../generated/apiContract';
import { isCalendarDay, isOrderStage } from '../lib/orderStages';
import { clipNote } from '../lib/parcelNote';
import { fromShop, shopName } from '../lib/shops';
import { cleanParcelName } from './parcelName';

/**
 * The orders a visitor keeps on this device before the shop sends their tracking numbers, as an account keeps its own
 * (`/api/orders`): a name and a note each, and the shop, the day it was ordered and the stage when they are known, in
 * this browser and nowhere else. They take room on the device as its parcels do ([recents.ts](./recents.ts)), and are
 * drawn as an account's are (`asParcelOrder`). One archived folds away with the archived parcels until it is restored.
 * Adding the number is a lookup like any other, which takes the order's name, note and shop; signing in brings them
 * into the account, the archived ones archived.
 */
export const ORDERS_STORAGE_KEY = 'sdt.peek.orders.v1'; // gitleaks:allow -- public localStorage name
const eventName = 'peek-orders-change';

/** What a guest's order may know besides its name and note, as an account's order does. */
export interface DeviceOrderDetails {
  /** The shop's name, as `/api/orders` stores it (lib/shops.ts). */
  shop?: string;
  /** The day it was ordered, YYYY-MM-DD. */
  orderedOn?: string;
  stage?: ApiOrderStage;
  /** When it reached its stage; only with one. */
  stageAt?: string;
}

export interface DeviceOrder extends DeviceOrderDetails {
  id: string;
  name: string;
  note?: string;
  createdAt: string;
  /** When it was archived; none while it is on the list. */
  archivedAt?: string;
}

const EMPTY: DeviceOrder[] = [];
// Storage that cannot be read or written leaves the orders working for as long as the page lives.
let memory: string | null = null;
let storageFailed = false;
let cached: { raw: string | null; orders: DeviceOrder[] } = { raw: null, orders: EMPTY };

function stored(): string | null {
  if (storageFailed) return memory;
  try { return window.localStorage.getItem(ORDERS_STORAGE_KEY); } catch { return memory; }
}

/**
 * What an order knows besides its name, read leniently: a detail that is not one is dropped, never the order, so orders
 * an earlier version kept, and details a later one adds, still load.
 */
export function orderDetails(value: unknown): DeviceOrderDetails {
  if (!value || typeof value !== 'object') return {};
  const { shop, orderedOn, stage, stageAt } = value as Partial<Record<keyof DeviceOrderDetails, unknown>>;
  const name = shopName(shop);
  const at = typeof stageAt === 'string' && Number.isFinite(Date.parse(stageAt)) ? stageAt : null;
  return {
    ...(name ? { shop: name } : {}),
    ...(isCalendarDay(orderedOn) ? { orderedOn } : {}),
    ...(isOrderStage(stage) ? { stage, ...(at ? { stageAt: at } : {}) } : {}),
  };
}

function order(value: unknown): DeviceOrder | null {
  if (!value || typeof value !== 'object') return null;
  const { id, name, note, createdAt, archivedAt } = value as Partial<Record<keyof DeviceOrder, unknown>>;
  const cleaned = typeof name === 'string' ? cleanParcelName(name) : null;
  if (typeof id !== 'string' || !id || !cleaned || typeof createdAt !== 'string') return null;
  const text = typeof note === 'string' && note.trim() ? clipNote(note.trim()) : undefined;
  const archived = typeof archivedAt === 'string' && Number.isFinite(Date.parse(archivedAt)) ? archivedAt : undefined;
  return { id, name: cleaned, ...(text ? { note: text } : {}), createdAt, ...orderDetails(value), ...(archived ? { archivedAt: archived } : {}) };
}

/** A guest's order as an account's order is served (`/api/orders`), for the same cards and page to draw. */
export function asParcelOrder(kept: DeviceOrder): ApiParcelOrder {
  const shop = fromShop(kept.shop);
  return {
    id: kept.id, label: kept.name, note: kept.note ?? null, created_at: kept.createdAt,
    ...(shop ? { from_shop: shop } : {}),
    ...(kept.orderedOn ? { ordered_on: kept.orderedOn } : {}),
    ...(kept.stage ? { stage: kept.stage, ...(kept.stageAt ? { stage_at: kept.stageAt } : {}) } : {}),
    ...(kept.archivedAt ? { archived_at: kept.archivedAt } : {}),
  };
}

function read(): DeviceOrder[] {
  const raw = stored();
  if (raw === cached.raw) return cached.orders;
  let orders = EMPTY;
  try {
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (Array.isArray(value)) orders = value.map(order).filter((kept): kept is DeviceOrder => kept !== null);
  } catch { /* Damaged orders are no orders. */ }
  cached = { raw, orders };
  return orders;
}

function write(orders: readonly DeviceOrder[]) {
  memory = orders.length ? JSON.stringify(orders) : null;
  try {
    if (memory) window.localStorage.setItem(ORDERS_STORAGE_KEY, memory);
    else window.localStorage.removeItem(ORDERS_STORAGE_KEY);
    storageFailed = false;
  } catch {
    storageFailed = true;
  }
  window.dispatchEvent(new Event(eventName));
}

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== ORDERS_STORAGE_KEY) return;
    // Another tab's orders replace this page's copy.
    storageFailed = false;
    notify();
  };
  window.addEventListener(eventName, notify);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(eventName, notify);
    window.removeEventListener('storage', onStorage);
  };
}

/** The orders on this device, oldest first, as an account lists its own. */
export function useDeviceOrders(): DeviceOrder[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function deviceOrders(): DeviceOrder[] {
  return read();
}

export function deviceOrderFor(id: string): DeviceOrder | null {
  return read().find((kept) => kept.id === id) ?? null;
}

/** How many orders the device keeps: room its parcels don't have. */
export function deviceOrderCount(): number {
  return read().length;
}

function newId(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function' ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Keeps an order by its name, its note and what else is known of it; a stage given without its time is dated now, as
 * the server dates an account's. A blank name keeps nothing. Whether the device has room is the caller's.
 */
export function keepDeviceOrder(name: string, note: string | null = null, details: DeviceOrderDetails = {}, now = Date.now()): DeviceOrder | null {
  const createdAt = new Date(now).toISOString();
  const kept = order({ ...details, ...(details.stage && !details.stageAt ? { stageAt: createdAt } : {}), id: newId(), name, note, createdAt });
  if (kept) write([...read(), kept]);
  return kept;
}

/** Renames an order or changes its note; a blank note removes it, and a blank name changes nothing. */
export function changeDeviceOrder(id: string, changes: { name: string; note: string | null }): void {
  const list = read();
  const existing = list.find((kept) => kept.id === id);
  const changed = existing && order({ ...existing, name: changes.name, note: changes.note });
  if (changed) write(list.map((kept) => kept.id === id ? changed : kept));
}

/** Archives an order, or brings it back to the list. */
export function archiveDeviceOrder(id: string, archived: boolean, now = Date.now()): void {
  const list = read();
  if (!list.some((kept) => kept.id === id && Boolean(kept.archivedAt) !== archived)) return;
  write(list.map((kept) => {
    if (kept.id !== id) return kept;
    const next = { ...kept };
    if (archived) next.archivedAt = new Date(now).toISOString();
    else delete next.archivedAt;
    return next;
  }));
}

export function forgetDeviceOrder(id: string): void {
  const list = read();
  if (list.some((kept) => kept.id === id)) write(list.filter((kept) => kept.id !== id));
}

export function forgetAllDeviceOrders(): void {
  if (read().length) write([]);
}
