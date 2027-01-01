import 'server-only';

import { AsyncLocalStorage } from 'node:async_hooks';
import { CARRIER_IDS, CarrierError } from 'universal-parcel-scraper';
import type { AdapterRegistry, UniversalTracker } from 'universal-parcel-scraper/node';
import { recognizeBrowser } from '../browserRecognition';
import { carrierLimits } from '../carrierLimits';
import { carrierRests } from '../carrierRests';
import { carrierAdapter } from '../carriers';
import { directCarrier } from '../trackingRouting';
import { CarrierTrackingAdapter } from '../trackingSync';
import { CARRIER_PACE, type CarrierPace } from './settings';

/** How long the API leaves a carrier that refused a reader's lookup in the last hour, when their own checks take one of its parcels a run. */
const REFUSED_LATELY_MS = 30 * 60_000;

/** What paces a carrier, as the checks' holds do: its adapter, which carriers of one house share (Parcelforce is read on Royal Mail's). */
export function adapterOf(carrier: string): string {
  return directCarrier(carrier) ? carrierAdapter(carrier) ?? carrier : carrier;
}

let byAdapter: ReadonlyMap<string, readonly string[]> | undefined;

/** The carriers an adapter reads. */
export function carriersOf(adapter: string): readonly string[] {
  if (!byAdapter) {
    const grouped = new Map<string, string[]>();
    for (const carrier of CARRIER_IDS) grouped.set(adapterOf(carrier), [...grouped.get(adapterOf(carrier)) ?? [], carrier]);
    byAdapter = grouped;
  }
  return byAdapter.get(adapter) ?? [adapter];
}

/**
 * A lookup the API did not make, as its carrier is left for now. Routing reads it as our own pacing (`self_paced`): nobody
 * was asked, and the check comes back at its time.
 */
export class ShopPaced extends CarrierError {
  constructor(carrier: string, waitMs: number) {
    super('rate_limited', carrier, 'The API for shops leaves this carrier for now', { reason: 'self_paced', retryAfterMs: waitMs });
    this.name = 'ShopPaced';
  }
}

/**
 * When the API may ask a carrier: not while it rests from refusing the readers' lookups, and one that bears few lookups
 * only so often (`CARRIER_PACE`). Within a check (`during`) a carrier is counted once, however many requests it takes.
 */
export class ShopPace {
  readonly #check = new AsyncLocalStorage<Map<string, Promise<number | null>>>();

  /** `take` counts a check of a paced carrier and answers null, or says when to come back. */
  constructor(readonly take: (carrier: string, pace: CarrierPace) => Promise<number | null>, readonly now: () => number = Date.now) {}

  async during<T>(check: () => Promise<T>): Promise<T> {
    return await this.#check.run(new Map(), check);
  }

  /** When to come back to a carrier, or null when it may be asked now. */
  async until(carrier: string): Promise<number | null> {
    const adapter = adapterOf(carrier);
    const asked = this.#check.getStore();
    const before = asked?.get(adapter);
    if (before) return await before;
    const answer = this.#until(adapter);
    asked?.set(adapter, answer);
    return await answer;
  }

  async #until(adapter: string): Promise<number | null> {
    const now = this.now();
    const rest = Math.max(carrierRests.until(adapter, now), carrierLimits.until(adapter, now));
    if (rest) return rest;
    if (carrierLimits.oneARun(adapter, now)) return now + REFUSED_LATELY_MS;
    const pace = CARRIER_PACE[adapter];
    return pace ? await this.take(adapter, pace) : null;
  }

  async admit(carrier: string): Promise<void> {
    const until = await this.until(carrier);
    if (until !== null) throw new ShopPaced(carrier, Math.max(0, until - this.now()));
  }
}

/** The readers' way of reading a carrier, at the API's pace: also one asked who a number is, or that took a parcel over. */
export class ShopAdapter extends CarrierTrackingAdapter {
  constructor(universal: UniversalTracker, registry: AdapterRegistry, readonly pace: ShopPace) {
    super(universal, registry);
  }

  override async fetch(...lookup: Parameters<CarrierTrackingAdapter['fetch']>): ReturnType<CarrierTrackingAdapter['fetch']> {
    await this.pace.admit(lookup[0]);
    return await super.fetch(...lookup);
  }

  override async recognize(...question: Parameters<CarrierTrackingAdapter['recognize']>): ReturnType<CarrierTrackingAdapter['recognize']> {
    await this.pace.admit(question[0]);
    return await super.recognize(...question);
  }

  override recognizeBrowser = async (...question: Parameters<typeof recognizeBrowser>): ReturnType<typeof recognizeBrowser> => {
    await this.pace.admit(question[0]);
    return await recognizeBrowser(...question);
  };

  turnedAway(error: unknown): boolean {
    return error instanceof ShopPaced;
  }
}
