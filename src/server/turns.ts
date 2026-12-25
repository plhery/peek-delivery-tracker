import 'server-only';

import { setImmediate as othersTurn } from 'node:timers/promises';

/** How long a loop over many parcels holds up the server at a time. */
const TURN_MS = 15;

/**
 * Takes `step` for each item, and lets the server's other work through every TURN_MS. A scheduled run reads the cadence
 * of thousands of parcels before its first check, and a list serves an account's hundreds: in one go, every other
 * reader's request would wait for them all.
 */
export async function inTurns<T>(items: Iterable<T>, step: (item: T) => void): Promise<void> {
  let since = performance.now();
  for (const item of items) {
    step(item);
    if (performance.now() - since < TURN_MS) continue;
    await othersTurn();
    since = performance.now();
  }
}

/** The items `keep` holds for, read in turns. */
export async function keptInTurns<T>(items: Iterable<T>, keep: (item: T) => boolean): Promise<T[]> {
  const kept: T[] = [];
  await inTurns(items, (item) => { if (keep(item)) kept.push(item); });
  return kept;
}

/** What `read` makes of each item, read in turns. */
export async function mappedInTurns<T, U>(items: Iterable<T>, read: (item: T) => U): Promise<U[]> {
  const made: U[] = [];
  await inTurns(items, (item) => { made.push(read(item)); });
  return made;
}
