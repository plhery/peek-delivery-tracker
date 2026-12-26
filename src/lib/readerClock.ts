const MINUTE = 60_000;
/** A moment with its offset, as a scan's time or a carrier's estimate gives it. */
const INSTANT = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})/g;

/** A clock for words a machine writes for a reader elsewhere: `seen` and `now` go together. */
export interface ReaderClock {
  now: number;
  /** `value`, such as a parcel, with every moment in it as that clock has it; a day, or a time without an offset, stays as it is. */
  seen: <T>(value: T) => T;
}

/**
 * The clock of a reader `minutes` east of UTC. The page's words read the days and hours of the machine they are written
 * on: the server, on another clock than the reader's, writes them from `seen` and `now`, where every moment is moved so
 * that its own clock shows what the reader's does.
 */
export function readerClock(now: number, minutes: number): ReaderClock {
  // This machine's own zone is one of them: its offset is taken off.
  const east = minutes + new Date(now).getTimezoneOffset();
  return {
    now: now + east * MINUTE,
    seen: <T>(value: T): T => !east || value === undefined ? value
      : JSON.parse(JSON.stringify(value).replace(INSTANT, (instant) => {
        const at = Date.parse(instant);
        return Number.isNaN(at) ? instant : new Date(at + east * MINUTE).toISOString();
      })) as T,
  };
}
