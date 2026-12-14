import { useEffect } from 'react';
import { trackAction } from '../lib/analytics';
import { deviceOrders, keepDeviceOrder, orderDetails, type DeviceOrder, type DeviceOrderDetails } from './deviceOrders';
import { isParcelLinkId } from './linkModel';
import { readParcelLink, type ParcelLinkRead, type ParcelLinkReadOptions } from './links';
import { MOVE_PATH, takeHeldMove } from './moveAddress';
import { announceNotice } from './parcel/Toast';
import { shopName } from '../lib/shops';
import { archiveRecent, cleanParcelName, MAX_RECENTS, recentFor, recentsRoom, rememberParcel, shopParcel, type RecentParcel } from './recents';

export { MOVE_PATH } from './moveAddress';

const OWNER_KEY = /^[A-Za-z0-9_-]{43}$/;
/** How many parcels the other device reads at once. */
const READS_AT_ONCE = 4;

/**
 * A parcel as a move carries it: its link, its owner key when this device made the lookup, its name, its fold, and
 * the shop it came from when the device knows it.
 */
export interface MovedParcel {
  id: string;
  key: string | null;
  name: string | null;
  archived: boolean;
  shop?: string;
}

/**
 * An order as a move carries it: its name, and its shop, the day it was ordered and its stage when known. Its note
 * stays on the device it was written on, as a parcel's does.
 */
export interface MovedOrder extends DeviceOrderDetails {
  name: string;
}

/** What a move's `#` carries. */
export interface Move {
  parcels: MovedParcel[];
  orders: MovedOrder[];
}

/**
 * What became of a move's parcels and orders: put on the device, no longer kept by the service (`missed`), not reached by their
 * read (`failed`), or left out as the device holds as many parcels as it can (`full`).
 */
export interface MoveOutcome {
  added: number;
  missed: number;
  failed: number;
  full: number;
}

/** A stage's time without its milliseconds, so that no dot is in it. */
const movedTime = (at: string) => new Date(at).toISOString().replace(/\.\d{3}Z$/, 'Z');

/**
 * The address that takes the parcels and orders on this device to another one:
 * `/move#p=<id>.<key>.<a>.<name>&ps=<shop>&p=…&o=<order's name>&od=<ordered on>.<stage>.<stage's time>.<shop>&o=…`. A
 * parcel's `ps` follows its `p` when it knows its shop, and an order's `od` follows its `o` when it knows one of them;
 * an address without, or read by a version that reads none, still moves the names. A frozen copy stays: its link is
 * gone, and only this device holds what it last showed.
 */
export function moveURL(recents: readonly RecentParcel[], orders: readonly DeviceOrder[] = [], origin = window.location.origin): string {
  const parts = new URLSearchParams();
  for (const recent of recents) {
    if (recent.frozen) continue;
    parts.append('p', [recent.id, recent.key ?? '', recent.archivedAt ? 'a' : '', recent.name ?? ''].join('.'));
    if (recent.shop) parts.append('ps', recent.shop);
  }
  for (const order of orders) {
    parts.append('o', order.name);
    if (order.shop || order.orderedOn || order.stage) {
      parts.append('od', [order.orderedOn ?? '', order.stage ?? '', order.stage && order.stageAt ? movedTime(order.stageAt) : '', order.shop ?? ''].join('.'));
    }
  }
  return `${new URL(MOVE_PATH, origin).href}#${parts}`;
}

/** An order's `od`: what does not read is left out. */
function movedDetails(value: string): DeviceOrderDetails {
  const [orderedOn, stage, stageAt, ...shop] = value.split('.');
  return orderDetails({ orderedOn, stage, stageAt, shop: shop.join('.') });
}

/**
 * The parcels a move's `#` carries, as many as a device holds, each with the shop its `ps` names; a part that is not
 * one is passed over, with its `ps`.
 */
export function parcelsInMove(hash: string): MovedParcel[] {
  const moved: MovedParcel[] = [];
  const seen = new Set<string>();
  let last: MovedParcel | null = null;
  for (const [part, value] of new URLSearchParams(hash.replace(/^#/, ''))) {
    if (part === 'ps') {
      const shop = shopName(value);
      if (last && shop) last.shop = shop;
      last = null;
      continue;
    }
    if (part !== 'p') continue;
    last = null;
    if (moved.length === MAX_RECENTS) break;
    const [id, key, fold, ...name] = value.split('.');
    if (!isParcelLinkId(id) || seen.has(id)) continue;
    seen.add(id);
    last = { id, key: OWNER_KEY.test(key ?? '') ? key : null, name: cleanParcelName(name.join('.')), archived: fold === 'a' };
    moved.push(last);
  }
  return moved;
}

/**
 * The orders a move's `#` carries, as many as a device holds, each with what its `od` says; a name that is blank is
 * passed over, with its `od`.
 */
export function ordersInMove(hash: string): MovedOrder[] {
  const moved: MovedOrder[] = [];
  let last: MovedOrder | null = null;
  for (const [key, value] of new URLSearchParams(hash.replace(/^#/, ''))) {
    if (key === 'od') {
      if (last) Object.assign(last, movedDetails(value));
      last = null;
      continue;
    }
    if (key !== 'o') continue;
    last = null;
    if (moved.length === MAX_RECENTS) break;
    const name = cleanParcelName(value);
    if (!name) continue;
    last = { name };
    moved.push(last);
  }
  return moved;
}

/**
 * The parcels and orders of a move this page was opened with. `holdMove` took them out of the address before the app
 * started, so the keys stay out of the router, the history and anything the page shares or reports.
 */
export function takeMove(): Move {
  const hash = takeHeldMove();
  return hash ? { parcels: parcelsInMove(hash), orders: ordersInMove(hash) } : { parcels: [], orders: [] };
}

/**
 * Puts a move's parcels on this device, each read through its link first, then its orders. A key the link does not
 * take as its owner's is dropped, and a parcel the service no longer keeps or a read could not reach is passed over.
 * A parcel already here keeps what it has, and gains the key and the shop it lacked; an order of a name already here stays one, so
 * a link opened again adds only what it left out. The device takes no more than it has room for, so a move never
 * pushes out a parcel or an order it already holds.
 */
export async function receiveMove(
  { parcels, orders = [] }: { parcels: readonly MovedParcel[]; orders?: readonly MovedOrder[] },
  read: (id: string, options: ParcelLinkReadOptions) => Promise<ParcelLinkRead> = readParcelLink,
): Promise<MoveOutcome> {
  const outcome: MoveOutcome = { added: 0, missed: 0, failed: 0, full: 0 };
  let room = recentsRoom();
  const queue = parcels.filter((parcel) => {
    const here = recentFor(parcel.id);
    if (here) {
      if (!here.shop && parcel.shop) shopParcel(parcel.id, parcel.shop);
      return !here.key && !!parcel.key && !here.frozen;
    }
    if (room > 0) {
      room -= 1;
      return true;
    }
    outcome.full += 1;
    return false;
  });
  // The orders take the room the parcels leave. Each one here answers for one of the same name in the move.
  const here = deviceOrders().map((order) => order.name);
  for (const order of orders) {
    const same = here.indexOf(order.name);
    if (same >= 0) here.splice(same, 1);
    else if (room <= 0) outcome.full += 1;
    else if (keepDeviceOrder(order.name, null, orderDetails(order))) {
      room -= 1;
      outcome.added += 1;
    }
  }
  async function next(): Promise<void> {
    const parcel = queue.shift();
    if (!parcel) return;
    const view = await read(parcel.id, { key: parcel.key, hidden: true }).catch(() => null);
    if (!view) {
      outcome.failed += 1;
    } else if (view !== 'unavailable') {
      const here = recentFor(parcel.id);
      rememberParcel({
        id: parcel.id, view, key: view.link.role === 'owner' ? parcel.key : null, ...(here?.name || !parcel.name ? {} : { name: parcel.name }),
        ...(here?.shop || !parcel.shop ? {} : { shop: parcel.shop }),
      });
      if (parcel.archived && !here) archiveRecent(parcel.id, true);
      outcome.added += 1;
    } else {
      outcome.missed += 1;
    }
    return next();
  }
  await Promise.all(Array.from({ length: Math.min(READS_AT_ONCE, queue.length) }, next));
  return outcome;
}

/**
 * Takes a move this page was opened with, whoever opens it: a visitor finds the parcels and orders on the front door,
 * someone signed in is offered to bring them into the account, as after signing in.
 */
export function useMoveArrival(): void {
  useEffect(() => {
    const moved = takeMove();
    if (!moved.parcels.length && !moved.orders.length) return;
    void receiveMove(moved).then(({ added, missed, failed, full }) => {
      trackAction('parcels-move-receive', added ? 'success' : 'error');
      // What a move leaves out stays in its link: opened again, it brings the rest and passes over what is here.
      if (failed) announceNotice('move.failed');
      else if (full) announceNotice('move.full', { limit: MAX_RECENTS });
      else if (added) announceNotice('move.received.many', { count: added }, 'success');
      else if (missed) announceNotice('move.missed');
    });
  }, []);
}
