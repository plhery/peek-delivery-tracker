import 'server-only';

import { logOperationalEvent } from '../observability';
import { deliveringCarrier, trackingSyncDueAt, type TrackingSyncService } from '../trackingSync';
import type { JsonObject } from '../types';
import { newId } from './keys';
import { shopInputsWrite } from './inputs';
import { callbackFor, checkedState, NEW_STATE, shopParcel, type CallbackPayload, type CallbackType, type Ended, type ShopParcelRow, type ShopParcelState } from './parcel';
import { adapterOf, carriersOf, type ShopPace } from './pace';
import type { ShopApiStore } from './store';
import { testParcelStep } from './testParcels';

/**
 * The checks of shops' parcels: one parcel at a time and slot, after every reader's (`TrackingSyncService.syncShopPackage`),
 * with carriers asked directly alone. Each leaves the parcel's answer, its next check, and the call its change makes.
 */

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** How long a claimed check may take before another slot takes the parcel. */
export const CHECK_SECONDS = 300;
/** A delivered parcel is looked at for two more days, as some turn out not to be. */
const AFTER_DELIVERY_MS = 2 * DAY_MS;
/** A number no carrier has known for this long is given up, and its credit given back. */
const NEVER_FOUND_MS = 30 * DAY_MS;
/** A parcel without a new scan for this long is given up. */
const SILENT_MS = 60 * DAY_MS;
/** Behind a reader's check of the same number, carrier or browser. */
const HELD_RETRY_MS = 20_000;

function scannedAt(state: ShopParcelState): number | null {
  const at = state.scans[0]?.at;
  if (!at) return null;
  // A day alone ends with the day.
  return /^\d{4}-\d{2}-\d{2}$/.test(at) ? Date.parse(at) + DAY_MS : Date.parse(at);
}

/** Why Peek stops looking at a parcel, or null while it goes on. */
export function endOf(parcel: Pick<ShopParcelRow, 'created_at' | 'last_answer_at'>, state: ShopParcelState, answered: boolean, now: number): Ended | null {
  const scanned = scannedAt(state);
  if (state.status === 'delivered' || state.status === 'returned') {
    return scanned !== null && now - scanned >= AFTER_DELIVERY_MS ? state.status : null;
  }
  const added = Date.parse(parcel.created_at);
  if (!answered && !parcel.last_answer_at) return now - added >= NEVER_FOUND_MS ? 'not_found' : null;
  return now - Math.max(scanned ?? 0, added) >= SILENT_MS ? 'silent' : null;
}

/** How long until a parcel is looked at again, from where it is. */
export function checkAgainIn(state: ShopParcelState, { failed, now }: { failed: boolean; now: number }): number {
  if (state.status === 'delivered' || state.status === 'returned') return 12 * HOUR_MS;
  if (failed) return HOUR_MS;
  if (state.status === 'out_for_delivery' || (state.expected !== null && state.expected <= new Date(now).toISOString().slice(0, 10))) return 30 * MINUTE_MS;
  // Nothing new comes before the shop has sent what the carrier asks for, and that brings the check forward.
  if (state.needs.length && state.status === 'pending') return 12 * HOUR_MS;
  if (state.status === 'pending') return 6 * HOUR_MS;
  const scanned = scannedAt(state);
  return scanned !== null && now - scanned > 14 * DAY_MS ? 12 * HOUR_MS : 3 * HOUR_MS;
}

/** What an answer changed, in the words it is kept by: the database gives an object's keys back in another order. */
function sameState(before: Partial<ShopParcelState>, after: ShopParcelState): boolean {
  const written = (state: Partial<ShopParcelState>) => {
    const { status, carrier, carriers, needs, expected, expected_from, pickup_point, pickup_until, scans } = { ...NEW_STATE, ...state };
    return JSON.stringify([status, carrier, carriers, needs, expected, expected_from, pickup_point, pickup_until,
      scans.map((scan) => [scan.at, scan.place, scan.status, scan.text])]);
  };
  return written(before) === written(after);
}

/** What the shop's server was told of a parcel: not what its carrier needs, which the answer that added it alone said, until a first check. */
const toldState = ({ last_checked_at: checked, state }: ShopParcelRow): Partial<ShopParcelState> => (checked ? state : { ...state, needs: [] });

const sameInputs = (one: ShopParcelRow, other: ShopParcelRow) => (['carrier', 'postcode', 'phone_last4', 'country'] as const)
  .every((field) => one[field] === other[field]);

export type LaneTurn = 'checked' | 'put_off' | 'none';

export class ShopLane {
  /** The adapters this lane's checks under way ask: a carrier has one check at a time. */
  readonly #asking = new Set<string>();
  /** The adapters left until a time: a reader's check had one, or its pace says to come back. Their parcels stay due. */
  readonly #left = new Map<string, number>();
  #claiming: Promise<unknown> = Promise.resolve();

  constructor(readonly store: ShopApiStore, readonly sync: Pick<TrackingSyncService, 'syncShopPackage'>, readonly pace: ShopPace,
    readonly now: () => Date = () => new Date(), readonly random: () => number = Math.random) {}

  /** Checks the next parcel due whose carrier is free. */
  async checkNext(signal?: AbortSignal): Promise<LaneTurn> {
    // One claim at a time: each leaves out the carrier the one before took.
    const claim = this.#claiming.then(async () => await this.#claim());
    this.#claiming = claim.catch(() => undefined);
    const claimed = await claim;
    if (!claimed) return 'none';
    const { parcel, adapter } = claimed;
    try {
      return await this.pace.during(async () => await this.check(parcel, signal));
    } catch (error) {
      if (!signal?.aborted) throw error;
      // The server stops: the one that starts takes the parcel at once.
      await this.#putOff(parcel, this.now().getTime());
      return 'none';
    } finally {
      this.#asking.delete(adapter);
    }
  }

  async #claim(): Promise<{ parcel: ShopParcelRow; adapter: string } | null> {
    const now = this.now().getTime();
    for (const [adapter, until] of this.#left) if (until <= now) this.#left.delete(adapter);
    const parcel = await this.store.claimCheck(false, CHECK_SECONDS, [...this.#asking, ...this.#left.keys()].flatMap(carriersOf));
    if (!parcel) return null;
    const adapter = adapterOf(parcel.state.carrier ?? 'unknown');
    this.#asking.add(adapter);
    return { parcel, adapter };
  }

  /** Tells the next step of a test parcel's story. */
  async tellNext(): Promise<LaneTurn> {
    const parcel = await this.store.claimCheck(true, 30);
    if (!parcel) return 'none';
    const { state, ended, nextAt, moved } = testParcelStep(parcel, this.now().getTime());
    await this.#record(parcel, { state, ended, asked: moved, answered: state.scans.length > 0, nextCheckAt: nextAt }, moved);
    return 'checked';
  }

  async check(parcel: ShopParcelRow, signal?: AbortSignal): Promise<LaneTurn> {
    const { service } = this.store;
    const started = this.now().getTime();
    let stored = parcel.package_id ? await service.getPackage(parcel.package_id) : null;
    if (!stored) {
      // Its package is gone by a hand other than the API's: there is nothing left to look at.
      logOperationalEvent('shop_parcel_without_package', { parcel_id: parcel.id }, 'error');
      await this.#record(parcel, { state: { ...NEW_STATE, ...parcel.state }, ended: 'silent', asked: false, answered: false, nextCheckAt: null }, false);
      return 'checked';
    }
    stored = await this.#giveInputs(stored, parcel);
    const due = trackingSyncDueAt(stored, this.now());
    if (!parcel.first_in_line && due > started && Number.isFinite(due)) return await this.#putOff(parcel, due);

    let outcome = await this.#ask(stored, parcel, signal);
    if (typeof outcome === 'number') return await this.#putOff(parcel, outcome);
    let after = await service.getPackage(parcel.package_id!);
    if (after) {
      // The carrier the check found, or asked through, wants what the shop already gave: it is asked again with it at once.
      const given = await this.#giveInputs(after, parcel);
      if (given !== after) {
        const again = await this.#ask(given, parcel, signal);
        if (typeof again !== 'number') outcome = again;
        after = await service.getPackage(parcel.package_id!);
      }
    }
    const read = after && await service.readPackage(parcel.package_id!);
    if (!after || !read) return 'checked';

    const now = this.now().getTime();
    const state = checkedState(read, parcel, now);
    const failed = outcome === 'errors' || outcome === 'superseded';
    const answered = !failed && (state.scans.length > 0 || state.status !== 'pending');
    const wait = checkAgainIn(state, { failed, now }) * (0.95 + this.random() * 0.1);
    const allowed = trackingSyncDueAt(after, this.now());
    const next = Math.min(now + DAY_MS, Math.max(now + wait, Number.isFinite(allowed) ? allowed : 0));
    // The change that ends a parcel is told first, and its end with a later check.
    const before = toldState(parcel);
    const changed = callbackFor(before, state, null) !== null;
    await this.#record(parcel, { state, ended: changed ? null : endOf(parcel, state, answered, now), asked: true, answered, nextCheckAt: next }, !sameState(before, state));
    logOperationalEvent('shop_parcel_checked', {
      parcel_id: parcel.id, carrier: state.carrier ?? 'unknown', outcome, status: state.status, first: !parcel.last_checked_at, duration_ms: now - started,
    });
    return 'checked';
  }

  /** The parcel's package with what the shop gave and its carrier wants, read again when that changed it. */
  async #giveInputs(stored: JsonObject, parcel: ShopParcelRow): Promise<JsonObject> {
    const write = shopInputsWrite(stored, parcel);
    if (!write) return stored;
    await this.store.service.updatePackageAtGeneration(String(stored.id), String(stored.tracking_generation), write);
    return await this.store.service.getPackage(String(stored.id)) ?? stored;
  }

  /** One check of the package, or when to try again: behind a reader's, or once its carrier may be asked again. */
  async #ask(stored: JsonObject, parcel: ShopParcelRow, signal?: AbortSignal) {
    const trigger = !parcel.last_checked_at ? 'added' : parcel.input_changed ? 'changed' : 'scheduled';
    let free = 0;
    const outcome = await this.sync.syncShopPackage(stored, { trigger, ...(signal ? { signal } : {}) }, async () => {
      for (const carrier of new Set([String(stored.carrier), deliveringCarrier(stored)].map(adapterOf))) {
        const until = await this.pace.until(carrier);
        if (until === null) continue;
        this.#left.set(carrier, until);
        free = Math.max(free, until);
      }
      return free === 0;
    });
    if (outcome === 'held') {
      free = this.now().getTime() + HELD_RETRY_MS;
      this.#left.set(adapterOf(parcel.state.carrier ?? 'unknown'), free);
    }
    return outcome === 'held' || outcome === 'refused' ? free : outcome;
  }

  async #putOff(parcel: ShopParcelRow, until: number): Promise<LaneTurn> {
    await this.store.postponeCheck(parcel.id, new Date(until).toISOString());
    return 'put_off';
  }

  /** Keeps what a check found, and the call it makes. */
  async #record(checked: ShopParcelRow, found: { state: ShopParcelState; ended: Ended | null; asked: boolean; answered: boolean; nextCheckAt: number | null },
    changed: boolean): Promise<void> {
    const at = this.now().toISOString();
    let parcel = checked;
    for (let turn = 0; turn < 3; turn += 1) {
      const write = changed || found.ended !== null;
      const told: ShopParcelRow = {
        ...parcel, state: found.state, version: parcel.version + 1, updated_at: at, ended: found.ended, ended_at: found.ended ? at : null,
        last_checked_at: found.asked ? at : parcel.last_checked_at, last_answer_at: found.answered ? at : parcel.last_answer_at,
      };
      const type = write ? callbackFor(toldState(parcel), found.state, found.ended) : null;
      const kept = await this.store.recordCheck(parcel, {
        at, asked: found.asked, answered: found.answered, ended: found.ended, state: changed ? found.state : null,
        nextCheckAt: found.nextCheckAt === null ? null : new Date(found.nextCheckAt).toISOString(), callbacks: type ? [callOf(type, told)] : [],
      });
      if (kept) return;
      const current = await this.store.parcelById(parcel.id);
      // Deleted meanwhile, or sent again after its end: the new one has a check of its own.
      if (!current || current.package_id !== checked.package_id) return;
      // Given something else to ask with meanwhile: what was found stays with its package, and it is checked again at once.
      if (!sameInputs(current, checked)) {
        await this.store.postponeCheck(parcel.id, at);
        return;
      }
      parcel = current;
    }
    await this.store.postponeCheck(parcel.id, at);
  }
}

/** The call a change makes: the whole parcel, as an answer gives it. */
export function callOf(type: CallbackType, parcel: ShopParcelRow): { id: string; type: CallbackType; payload: CallbackPayload } {
  return { id: newId('msg'), type, payload: { type, timestamp: parcel.updated_at.replace(/\.\d{3}Z$/, 'Z'), data: shopParcel(parcel) } };
}
