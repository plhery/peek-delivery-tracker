import { carrierErrorKind, retryAfterMsOf } from 'universal-parcel-scraper';
import { logOperationalEvent } from './observability';
import { carrierErrorReason } from './trackingFailure';

/**
 * Carriers that read only so many lookups in a while, ours included: Correios's browser reads seven in any ten minutes,
 * and refuses the ones past them as rate limited (`self_paced`), as it would with its own 429. A scheduled run that took
 * all of such a carrier's parcels due saw every one after its free reads refused, each came back at a turn of its own
 * (pacedTurns.ts), and the carrier's parcels were checked twice as often as it read them.
 */
const LIMITED_CARRIERS: ReadonlySet<string> = new Set(['correios-br']);
/** The least rest after a refusal, and the rest of one that gives no wait: a scheduled run comes every 2 minutes. */
export const LIMIT_REST_MS = 60_000;
/** How long after its last refusal a scheduled run takes one of the carrier's parcels at most. */
export const LIMIT_SPELL_MS = 60 * 60_000;

/**
 * Once a lookup of such a carrier is refused as rate limited, whoever asked for the check, scheduled runs leave the
 * carrier's parcels until the wait the refusal gave is over (LIMIT_REST_MS at least), then take one a run until
 * LIMIT_SPELL_MS has passed without a refusal. The parcels left stay due, keep their place, and wait for no provider. A
 * check someone asked for (opened, added, refreshed) and a release's re-check read the carrier all the same. Kept in
 * memory by each server, which starts with none.
 */
export class CarrierLimits {
  readonly #restUntil = new Map<string, number>();
  readonly #refusedAt = new Map<string, number>();

  /** Records a lookup's end: `error` undefined for an answer. */
  noteLookup(carrier: string, error: unknown, now: number): void {
    if (!LIMITED_CARRIERS.has(carrier) || error === undefined || carrierErrorKind(error) !== 'rate_limited') return;
    const rest = Math.min(LIMIT_SPELL_MS, Math.max(LIMIT_REST_MS, retryAfterMsOf(error) ?? 0));
    if (!this.rests(carrier, now)) logOperationalEvent('carrier_limit_rest_started', { carrier, rest_ms: rest,
      reason: carrierErrorReason(error) ?? 'carrier' });
    this.#restUntil.set(carrier, Math.max(this.#restUntil.get(carrier) ?? 0, now + rest));
    this.#refusedAt.set(carrier, now);
  }

  /** Whether scheduled runs leave the carrier's parcels at `now`. */
  rests(carrier: string, now: number): boolean {
    return (this.#restUntil.get(carrier) ?? 0) > now;
  }

  /**
   * One scheduled run's admission, asked in the run's order with the carrier whose limits the parcel keeps: false for
   * a parcel the run leaves, because its carrier rests or the run took the one it takes of it.
   */
  forRun(now: number): (carrier: string | undefined) => boolean {
    const taken = new Set<string>();
    return (carrier) => {
      if (carrier === undefined || !LIMITED_CARRIERS.has(carrier)) return true;
      if (this.rests(carrier, now)) return false;
      const refused = this.#refusedAt.get(carrier);
      if (refused === undefined || now - refused >= LIMIT_SPELL_MS) return true;
      if (taken.has(carrier)) return false;
      taken.add(carrier);
      return true;
    };
  }
}

// The API and the instrumentation worker can evaluate separate copies of this module: one server keeps one list.
const key = Symbol.for('peek.carrierLimits');
const processScope = globalThis as typeof globalThis & { [key]?: CarrierLimits };
export const carrierLimits: CarrierLimits = processScope[key] ??= new CarrierLimits();
