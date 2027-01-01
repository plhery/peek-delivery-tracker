import 'server-only';

import { UniversalTracker } from 'universal-parcel-scraper/node';
import { createAdapterRegistry, hostAdapterEnvironment } from '../adapterRegistry';
import { captureOperationalError, errorType, logOperationalEvent } from '../observability';
import type { SupabaseServiceClient } from '../supabase';
import { TrackingSyncService } from '../trackingSync';
import { WorkerShutdown } from '../trackingAudit';
import { deliverCallback } from './callbacks';
import { sendShopWarnings } from './emails';
import { ShopLane } from './lane';
import { ShopAdapter, ShopPace } from './pace';
import { shopApiMode } from './settings';
import { ShopApiStore } from './store';

/**
 * The work of the API for shops, beside the readers' checks: the checks of its parcels, the stories of its test parcels,
 * the calls to shops' servers and its upkeep. Each loop sleeps while there is nothing to do and is woken by what makes work.
 */

/** Checks of shops' parcels at a time. */
const CHECK_SLOTS = 3;
/** Calls to shops' servers at a time. A shop has three at most (`claim_api_callback`). */
const CALL_SLOTS = 8;
const CALL_SECONDS = 60;
/** A reader's check that has waited this long to start holds the shops' back. */
const READERS_WAIT_SECONDS = 20;
const HELD_BACK_MS = 15_000;
const UPKEEP_EVERY_MS = 15 * 60_000;

/**
 * The checks' service: the readers' own way of reading a carrier, but with no tracking service to ask, at the API's pace,
 * and without the keys UPS and DHL gave for the readers' parcels or the few visits a day DHL's page of pickup points bears.
 * It shares what the readers' checks hold.
 */
export function shopSyncService(client: SupabaseServiceClient, readers: TrackingSyncService, pace: ShopPace): TrackingSyncService {
  const environment = hostAdapterEnvironment({
    ...process.env, UPS_CLIENT_ID: undefined, UPS_CLIENT_SECRET: undefined, DHL_API_KEY: undefined, DHL_DEVTOOLS_WS_ENDPOINT: undefined,
  });
  const adapter = new ShopAdapter(new UniversalTracker({ environment, providers: [] }), createAdapterRegistry(environment), pace);
  return new TrackingSyncService(client, adapter, null, undefined, null, { holds: readers.holds });
}

/** One kind of work: `turn` does one piece of it and says whether there may be more. */
class Loop {
  #timer: ReturnType<typeof setTimeout> | null = null;
  #running = 0;
  #stopped = false;
  #woken = false;

  constructor(readonly name: string, readonly slots: number, readonly idleMs: number, readonly turn: () => Promise<boolean | number>) {}

  /** Starts what there are free slots for, now. */
  wake(): void {
    if (this.#stopped) return;
    this.#woken = true;
    if (this.#timer) clearTimeout(this.#timer);
    this.#timer = null;
    if (this.#running < this.slots) void this.#run();
  }

  async #run(): Promise<void> {
    this.#running += 1;
    let wait = this.idleMs;
    try {
      while (!this.#stopped) {
        this.#woken = false;
        const more = await this.turn();
        if (more === true) {
          // There may be enough for another slot too.
          if (this.#running < this.slots) void this.#run();
          continue;
        }
        if (typeof more === 'number') wait = more;
        else if (this.#woken) continue;
        break;
      }
    } catch (error) {
      // What a stop cut short is no failure.
      if (this.#stopped) return;
      logOperationalEvent('shop_api_loop_failed', { loop: this.name, error_type: errorType(error) }, 'error');
      captureOperationalError(error, { component: 'shop-api', operation: this.name });
      wait = Math.max(this.idleMs, 15_000);
    } finally {
      this.#running -= 1;
    }
    if (this.#stopped || this.#running > 0 || this.#timer) return;
    this.#timer = setTimeout(() => { this.#timer = null; void this.#run(); }, wait);
    this.#timer.unref?.();
  }

  async stop(): Promise<void> {
    this.#stopped = true;
    if (this.#timer) clearTimeout(this.#timer);
    for (let waited = 0; this.#running > 0 && waited < 20_000; waited += 100) await new Promise((resolve) => { setTimeout(resolve, 100); });
  }
}

export class ShopApiWorker {
  readonly #shutdown = new AbortController();
  readonly #loops: { checks: Loop; tests: Loop; calls: Loop; upkeep: Loop };

  constructor(readonly store: ShopApiStore, readonly lane: ShopLane) {
    this.#loops = {
      checks: new Loop('checks', CHECK_SLOTS, 10_000, async () => {
        if (await this.#readersWait()) return HELD_BACK_MS;
        const turn = await lane.checkNext(this.#shutdown.signal);
        if (turn === 'checked') this.wakeCalls();
        return turn !== 'none';
      }),
      tests: new Loop('tests', 1, 5_000, async () => {
        const told = await lane.tellNext() !== 'none';
        if (told) this.wakeCalls();
        return told || (this.#testsUntil > Date.now() ? 1_000 : false);
      }),
      calls: new Loop('calls', CALL_SLOTS, 5_000, async () => {
        const claimed = await store.claimCallback(CALL_SECONDS);
        if (!claimed) return false;
        await deliverCallback(store, claimed);
        return true;
      }),
      upkeep: new Loop('upkeep', 1, UPKEEP_EVERY_MS, async () => {
        await sendShopWarnings(store);
        const gone = await store.purge();
        if (gone) logOperationalEvent('shop_api_purged', { parcels: gone });
        return false;
      }),
    };
  }

  #testsUntil = 0;

  async #readersWait(): Promise<boolean> {
    const { account, lookup } = await this.store.service.syncQueue();
    return Math.max(account.oldestSeconds, lookup.oldestSeconds) >= READERS_WAIT_SECONDS;
  }

  start(): void {
    for (const loop of Object.values(this.#loops)) loop.wake();
  }

  wakeChecks(): void { this.#loops.checks.wake(); }

  wakeTests(): void {
    this.#testsUntil = Date.now() + 90_000;
    this.#loops.tests.wake();
  }

  wakeCalls(): void { this.#loops.calls.wake(); }

  async stop(): Promise<void> {
    this.#shutdown.abort(new WorkerShutdown());
    await Promise.all(Object.values(this.#loops).map((loop) => loop.stop()));
  }
}

const globalWorker = globalThis as typeof globalThis & { __deliveryShopApi?: { client: SupabaseServiceClient; worker: ShopApiWorker } };

/** Starts the API's work where the API is on. */
export function startShopApi(client: SupabaseServiceClient, readers: TrackingSyncService): void {
  const current = globalWorker.__deliveryShopApi;
  if (current?.client === client || shopApiMode() === 'off') return;
  void current?.worker.stop();
  const store = new ShopApiStore(client);
  const pace = new ShopPace(async (carrier, allowed) => await store.takeCarrierCheck(carrier, allowed));
  const worker = new ShopApiWorker(store, new ShopLane(store, shopSyncService(client, readers, pace), pace));
  globalWorker.__deliveryShopApi = { client, worker };
  worker.start();
}

export async function stopShopApi(): Promise<void> {
  const current = globalWorker.__deliveryShopApi;
  globalWorker.__deliveryShopApi = undefined;
  await current?.worker.stop();
}

/** Starts at once what a request just made work for, where this server does the API's work. */
export function wakeShopApi(what: 'checks' | 'tests' | 'calls'): void {
  const worker = globalWorker.__deliveryShopApi?.worker;
  if (what === 'checks') worker?.wakeChecks();
  else if (what === 'tests') worker?.wakeTests();
  else worker?.wakeCalls();
}
