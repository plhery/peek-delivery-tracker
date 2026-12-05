import { useSyncExternalStore } from 'react';
import { clipNote } from '../lib/parcelNote';
import { cleanParcelName } from './parcelName';

/**
 * The orders a visitor keeps on this device before the shop sends their tracking numbers, as an account keeps its own
 * (`/api/orders`): a name and a note each, in this browser and nowhere else. They take room on the device as its
 * parcels do ([recents.ts](./recents.ts)). Adding the number is a lookup like any other, which takes the order's name
 * and note; signing in brings them into the account.
 */
export const ORDERS_STORAGE_KEY = 'sdt.peek.orders.v1'; // gitleaks:allow -- public localStorage name
const eventName = 'peek-orders-change';

export interface DeviceOrder {
  id: string;
  name: string;
  note?: string;
  createdAt: string;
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

function order(value: unknown): DeviceOrder | null {
  if (!value || typeof value !== 'object') return null;
  const { id, name, note, createdAt } = value as Partial<Record<keyof DeviceOrder, unknown>>;
  const cleaned = typeof name === 'string' ? cleanParcelName(name) : null;
  if (typeof id !== 'string' || !id || !cleaned || typeof createdAt !== 'string') return null;
  const text = typeof note === 'string' && note.trim() ? clipNote(note.trim()) : undefined;
  return { id, name: cleaned, ...(text ? { note: text } : {}), createdAt };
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

/** Keeps an order by its name, and its note. A blank name keeps nothing. Whether the device has room is the caller's. */
export function keepDeviceOrder(name: string, note: string | null = null, now = Date.now()): DeviceOrder | null {
  const kept = order({ id: newId(), name, note, createdAt: new Date(now).toISOString() });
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

export function forgetDeviceOrder(id: string): void {
  const list = read();
  if (list.some((kept) => kept.id === id)) write(list.filter((kept) => kept.id !== id));
}

export function forgetAllDeviceOrders(): void {
  if (read().length) write([]);
}
