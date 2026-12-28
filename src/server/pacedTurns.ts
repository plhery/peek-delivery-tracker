/** Scheduled runs come every 2 minutes: turns a run apart. */
export const PACED_TURN_GAP_MS = 2 * 60_000;
const HOUR_MS = 60 * 60_000;

const minuteOfHour = (time: number) => Math.floor(time / 60_000) % 60;

/** Whether two minutes of the hour are at least a run apart, across the hour too. */
function apart(left: number, right: number): boolean {
  const gap = Math.abs(left - right);
  return Math.min(gap, 60 - gap) * 60_000 >= PACED_TURN_GAP_MS;
}

/**
 * Spreads the checks a carrier's own pacing deferred (`self_paced`: Correios's few reads in ten minutes, Poste Italiane's
 * searches an hour). Those of one busy minute would all come back when the carrier's next read frees up, where the
 * first takes it and the others are deferred again, and keep meeting there in later hours. Each comes back at a turn
 * of its own instead, a run apart from the others' minutes of the hour, and keeps that minute in later hours
 * (`slot_minute`). Kept in memory by each server, which starts with none.
 */
export class PacedTurns {
  /** By carrier, the turn given to each number in the last hour. */
  readonly #given = new Map<string, Map<string, number>>();

  /**
   * The turn of a check the carrier's pacing deferred until `free`: the first from `free` on, a run apart, whose minute
   * of the hour is a run away from those of the turns it gave other numbers in the last hour; `free` when none is. A
   * number whose turn is still to come keeps it, so copies of one number still share their lookups.
   */
  take(carrier: string, number: string, free: number, now: number): number {
    let given = this.#given.get(carrier);
    if (!given) this.#given.set(carrier, given = new Map());
    for (const [other, turn] of given) if (turn <= now - HOUR_MS) given.delete(other);
    const kept = given.get(number);
    if (kept !== undefined && kept >= free) return kept;
    given.delete(number);
    const taken = [...given.values()].map(minuteOfHour);
    let turn = free;
    for (let candidate = free; candidate < free + HOUR_MS; candidate += PACED_TURN_GAP_MS) {
      if (taken.every((minute) => apart(minute, minuteOfHour(candidate)))) {
        turn = candidate;
        break;
      }
    }
    given.set(number, turn);
    return turn;
  }
}

// The API and the instrumentation worker can evaluate separate copies of this module: one server keeps one list.
const key = Symbol.for('peek.pacedTurns');
const processScope = globalThis as typeof globalThis & { [key]?: PacedTurns };
export const pacedTurns: PacedTurns = processScope[key] ??= new PacedTurns();
