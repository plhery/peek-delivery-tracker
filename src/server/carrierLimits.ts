import { carrierErrorKind, retryAfterMsOf } from 'universal-parcel-scraper';
import { logOperationalEvent } from './observability';
import { carrierErrorReason, selfPacedRefusal } from './trackingFailure';

/**
 * Carriers that read only so many lookups in a while: Correios's browser reads a few in ten minutes and refuses the
 * ones past them itself, before any request (`self_paced`); Correios answers too many with its own 429 or a challenge.
 */
const LIMITED_CARRIERS: ReadonlySet<string> = new Set(['correios-br']);
/** The least rest after the carrier's own refusal, and the rest of any that gives no wait: a run comes every 2 minutes. */
export const LIMIT_REST_MS = 60_000;
/** How long after the carrier's own last refusal a scheduled run takes one of its parcels at most. */
export const LIMIT_SPELL_MS = 60 * 60_000;

/**
 * Once a lookup of such a carrier is refused, whoever asked for the check, scheduled runs leave the carrier's parcels
 * for a rest:
 * - refused by our own pacing, until the wait it gave is over, when its reads free up; nobody was asked, so the runs
 *   after it take the carrier's parcels as before and fill those reads;
 * - refused by the carrier (its 429 or a challenge), until its wait is over (LIMIT_REST_MS at least), then one a run
 *   until LIMIT_SPELL_MS has passed without another.
 * The parcels left stay due, keep their place, and wait for no provider. A check someone asked for (opened, added,
 * refreshed) and a release's re-check read the carrier all the same. Kept in memory by each server, which starts with
 * none: a restart forgets a rest, which our own pacing's next refusal starts again.
 */
export class CarrierLimits {
  readonly #restUntil = new Map<string, number>();
  readonly #refusedAt = new Map<string, number>();

  /** Records a lookup's end: `error` undefined for an answer. */
  noteLookup(carrier: string, error: unknown, now: number): void {
    if (!LIMITED_CARRIERS.has(carrier) || error === undefined) return;
    const kind = carrierErrorKind(error);
    if (kind !== 'rate_limited' && kind !== 'challenge') return;
    const ours = selfPacedRefusal(error);
    const wait = retryAfterMsOf(error);
    const rest = Math.min(LIMIT_SPELL_MS, ours ? wait ?? LIMIT_REST_MS : Math.max(LIMIT_REST_MS, wait ?? 0));
    if (!this.rests(carrier, now)) logOperationalEvent('carrier_limit_rest_started', { carrier, rest_ms: rest,
      reason: kind === 'challenge' ? 'challenge' : carrierErrorReason(error) ?? 'carrier' });
    this.#restUntil.set(carrier, Math.max(this.#restUntil.get(carrier) ?? 0, now + rest));
    if (!ours) this.#refusedAt.set(carrier, now);
  }

  /** Whether scheduled runs leave the carrier's parcels at `now`. */
  rests(carrier: string, now: number): boolean {
    return this.until(carrier, now) > 0;
  }

  /** When the carrier's rest ends, as epoch milliseconds, zero when it is not resting at `now`. */
  until(carrier: string, now: number): number {
    const end = this.#restUntil.get(carrier) ?? 0;
    return end > now ? end : 0;
  }

  /**
   * Whether the carrier's limits held back a parcel of it due since `since`: they left its parcels, or all but one a
   * run, at some time after that. Those left wait for each other once its reads free up, so such a wait is the
   * carrier's pace until the parcel's check, not a run's delay.
   */
  heldBackSince(carrier: string, since: number): boolean {
    const refused = this.#refusedAt.get(carrier);
    return (this.#restUntil.get(carrier) ?? 0) > since || (refused !== undefined && refused + LIMIT_SPELL_MS > since);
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
      if (!this.oneARun(carrier, now)) return true;
      if (taken.has(carrier)) return false;
      taken.add(carrier);
      return true;
    };
  }

  /** Whether a scheduled run at `now` takes one parcel of the carrier: it refused a lookup within LIMIT_SPELL_MS, and rests no more. */
  oneARun(carrier: string | undefined, now: number): boolean {
    if (carrier === undefined || !LIMITED_CARRIERS.has(carrier) || this.rests(carrier, now)) return false;
    const refused = this.#refusedAt.get(carrier);
    return refused !== undefined && now - refused < LIMIT_SPELL_MS;
  }
}

// The API and the instrumentation worker can evaluate separate copies of this module: one server keeps one list.
const key = Symbol.for('peek.carrierLimits');
const processScope = globalThis as typeof globalThis & { [key]?: CarrierLimits };
export const carrierLimits: CarrierLimits = processScope[key] ??= new CarrierLimits();
