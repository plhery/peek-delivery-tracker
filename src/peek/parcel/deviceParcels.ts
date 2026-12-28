import type { ApiAuth } from '../../lib/apiClient';
import { withDeliveryMark } from '../../lib/markedDelivery';
import { keepOrder, OrderRequestError } from '../../lib/parcelOrdersApi';
import { ParcelAlreadyExistsError, type ParcelRepo } from '../../types';
import { endKeptParcelAlert } from '../alerts';
import { linkNote } from '../deviceNotes';
import { deviceOrderFor, forgetDeviceOrder, type DeviceOrder } from '../deviceOrders';
import { claimParcelLinks, forgetParcelLink, markKeptDelivered, readParcelLink } from '../links';
import { handOverNoteFiles, moveNoteIntoDemo } from '../keptNotes';
import { forgetRecent, freezeRecent, recentFor, type RecentParcel } from '../recents';

/**
 * "Bring these parcels too?": the other parcels this device followed before
 * someone signed in, looked up here or shared with it, and the orders it kept
 * waiting for their numbers. Each is offered once; what was declined stays on
 * the device, and is not asked about again.
 */
export const BRING_ALONG_STORAGE_KEY = 'sdt.peek.bringAlong.v1'; // gitleaks:allow -- public localStorage name
// Without usable storage the answer lasts as long as the page.
let memory: string[] | null = null;

/** The link and order ids this device was already asked about. */
export function offeredParcels(): ReadonlySet<string> {
  if (memory) return new Set(memory);
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(BRING_ALONG_STORAGE_KEY) ?? '[]');
    if (Array.isArray(value)) return new Set(value.filter((id): id is string => typeof id === 'string'));
  } catch { /* A damaged or unreadable list is an empty one. */ }
  return new Set();
}

export function markOffered(ids: readonly string[]): void {
  // Only a parcel or an order the device could still offer can be asked about again, which bounds the list.
  const offered = [...new Set([...offeredParcels(), ...ids])].filter((id) => {
    const recent = recentFor(id);
    return recent ? keepable(recent) : deviceOrderFor(id) !== null;
  });
  try {
    window.localStorage.setItem(BRING_ALONG_STORAGE_KEY, JSON.stringify(offered));
    memory = null;
  } catch {
    memory = offered;
  }
}

/** Asks about a parcel at the next sign-in whatever was answered before: someone wanted it kept since. */
export function offerAgain(id: string): void {
  const offered = [...offeredParcels()].filter((other) => other !== id);
  try {
    window.localStorage.setItem(BRING_ALONG_STORAGE_KEY, JSON.stringify(offered));
    memory = null;
  } catch {
    memory = offered;
  }
}

/**
 * Whether an account can take the parcel: one looked up here, whose key the device holds, or one shared with
 * it whose link, as last read, lets its viewers keep it (the number shown, a gift once it has arrived). One the
 * service forgot is gone from its link.
 */
function keepable(recent: RecentParcel): boolean {
  return !!recent.key || (!recent.frozen && recent.snapshot.link.canKeep);
}

/** The device's parcels someone signed in can take along. */
export function bringable(recents: readonly RecentParcel[], pendingId: string | null): RecentParcel[] {
  const offered = offeredParcels();
  return recents.filter((recent) => keepable(recent) && recent.id !== pendingId && !offered.has(recent.id));
}

/** The device's orders someone signed in can take along. */
export function bringableOrders(orders: readonly DeviceOrder[]): DeviceOrder[] {
  const offered = offeredParcels();
  return orders.filter((order) => !offered.has(order.id));
}

/** How many parcels one request keeps at most. */
const CLAIM_BATCH = 20;

/**
 * How bringing parcels along ended: how many joined the account or were there
 * already, and the ones it refused. `quota`: the account is full; such a parcel
 * stays on the device, to be offered again. `unavailable`: its link is gone, as
 * when it expired; one of the device's own stays on it, no longer updated.
 */
export interface BroughtAlong {
  brought: number;
  refused: { id: string; reason: 'quota' | 'unavailable' }[];
}

/** Archives a parcel the account has just taken: one the device had archived stays archived. A failure leaves it listed. */
/**
 * Keeps several of the device's parcels in the account, twenty to a request. A
 * parcel the account now has leaves the device as soon as its request answers,
 * archived in the account when it was archived here, and muted there when its
 * alerts were turned off here, unless the account had it already: the claim
 * itself says so, so no later request can leave it out.
 */
export async function bringAlong(parcels: readonly RecentParcel[], auth: ApiAuth): Promise<BroughtAlong> {
  const outcome: BroughtAlong = { brought: 0, refused: [] };
  for (let start = 0; start < parcels.length; start += CLAIM_BATCH) {
    const batch = parcels.slice(start, start + CLAIM_BATCH);
    const results = await claimParcelLinks(batch.map(({ id, key, name, note, archivedAt, shop }) => ({
      id, key, label: name, note, muted: linkNote(id).muted || undefined, archived: archivedAt ? true : undefined, shop,
    })), auth, auth.signal);
    for (const result of results) {
      if (result.outcome === 'quota' || result.outcome === 'unavailable') {
        outcome.refused.push({ id: result.id, reason: result.outcome });
        // One of the device's own keeps its last answer, its note and its files, as a read of its link would leave it.
        const sent = batch.find((recent) => recent.id === result.id);
        if (result.outcome === 'unavailable' && sent?.key && recentFor(result.id)?.key === sent.key) freezeRecent(result.id);
        continue;
      }
      await handOverNoteFiles(result.id, result.packageId, auth);
      if (batch.find((recent) => recent.id === result.id)?.markedDeliveredAt) await markKeptDelivered(result.packageId, auth);
      void endKeptParcelAlert(result.id, auth);
      forgetRecent(result.id);
      outcome.brought += 1;
    }
  }
  return outcome;
}

/**
 * Keeps the device's orders in the account, one request each, oldest first, as the account's Add keeps one, with the
 * shop, the day it was ordered and the stage the device knows; the server dates the stage. One archived on the device
 * is archived in the account. An order the account now has leaves the device; one it has no room for (`quota`) stays,
 * to be offered again.
 */
export async function bringOrdersAlong(orders: readonly DeviceOrder[], auth: ApiAuth): Promise<BroughtAlong> {
  const outcome: BroughtAlong = { brought: 0, refused: [] };
  for (const order of orders) {
    const kept = { note: order.note, fromDevice: true, archived: Boolean(order.archivedAt) };
    try {
      // A day the server no longer takes, such as one more than two years old, leaves the order its name and note.
      await keepOrder(order.name, auth, { ...kept, shop: order.shop, orderedOn: order.orderedOn, stage: order.stage })
        .catch((error: unknown) => {
          if (error instanceof OrderRequestError && error.status === 400 && (order.shop || order.orderedOn || order.stage)) return keepOrder(order.name, auth, kept);
          throw error;
        });
    } catch (error) {
      if (!(error instanceof OrderRequestError && error.status === 409)) throw error;
      outcome.refused.push({ id: order.id, reason: 'quota' });
      continue;
    }
    forgetDeviceOrder(order.id);
    outcome.brought += 1;
  }
  return outcome;
}

/** The demo's counterpart: each parcel moves into the demo deliveries with its history, and its link is forgotten. */
export async function bringAlongInDemo(parcels: readonly RecentParcel[], repo: ParcelRepo): Promise<BroughtAlong> {
  const outcome: BroughtAlong = { brought: 0, refused: [] };
  for (const recent of parcels) {
    const read = await readParcelLink(recent.id, { key: recent.key }).catch(() => recent.snapshot);
    if (read === 'unavailable' || !read.link.canKeep || !read.parcel.trackingNumber) {
      outcome.refused.push({ id: recent.id, reason: 'unavailable' });
      if (read === 'unavailable' && recent.key && recentFor(recent.id)?.key === recent.key) freezeRecent(recent.id);
      continue;
    }
    try {
      // The device's mark of delivery goes along as the demo's own, not as a step of its history.
      const added = repo.adopt ? await repo.adopt(withDeliveryMark(read.parcel, null), recent.name ?? '')
        : await repo.add({ trackingNumber: read.parcel.trackingNumber, label: recent.name ?? '', carrier: read.parcel.carrier });
      await moveNoteIntoDemo(repo, recent.id, added.id, recent.note);
      if (recent.markedDeliveredAt) await repo.markDelivered?.(added.id, true).catch(() => undefined);
      if (linkNote(recent.id).muted) await repo.setNotificationsMuted?.(added.id, true);
      if (recent.archivedAt) await repo.remove(added.id);
    } catch (error) {
      if (!(error instanceof ParcelAlreadyExistsError)) throw error;
    }
    if (recent.key) await forgetParcelLink(recent.id, recent.key).catch(() => undefined);
    forgetRecent(recent.id);
    outcome.brought += 1;
  }
  return outcome;
}
