import { nextNotice, noticeFromEdge, readMaintenance, type MaintenanceNotice } from '../../lib/maintenance';
import { isActiveParcel, nextPriorityParcel } from '../../lib/parcelPriority';
import { currentEvent, isFinal, namesDayOrReturn } from '../../lib/stages';
import { turnOffAlert } from '../alerts';
import { RefreshTimeoutError } from '../../types';
import { forgetParcelLink, ParcelLinkError, readParcelLink, type ParcelLinkView } from '../links';
import { journeyEndedBefore } from '../parcel/summary';
import { forgetRecent, freezeRecent, recentFor, rememberParcel, strandedParcels, type RecentParcel } from '../recents';
import { onServerUpdate } from '../serverUpdates';

/**
 * How long an answer is fresh enough for the list: a parcel on its way moves, one that arrived rests. A held
 * return is on its way: the server still follows it.
 */
const FRESH_MS = 5 * 60_000;
const SETTLED_FRESH_MS = 12 * 60 * 60_000;
/** A lookup the carrier has not answered yet is asked about again soon. */
const WAITING_FRESH_MS = 1_500;
/** A list asks again about a parcel whose carrier has not answered yet after 2 s, then ever more slowly up to 10 s. */
const FIRST_CHECK_MS = 2_000;
const FIRST_CHECK_MAX_MS = 10_000;
/** Otherwise a list in sight looks for stale parcels every minute. */
const PASS_MS = 60_000;
/** How many parcels a round reads at once. */
const AT_ONCE = 4;
/** When the list last asked about each parcel, so coming back to the door does not ask again. */
const checkedAt = new Map<string, number>();
/** Parcels a push told of news for: the next round reads them, fresh or not. */
const pushed = new Set<string>();

/**
 * The server down for maintenance, as the last round found it, until a round reads a parcel again; and when a round
 * last read one. The list then says so above what the device has, and the next round, within a minute, asks again.
 */
let down: MaintenanceNotice | null = null;
let answeredAt = 0;
let askedEdge = false;
const downListeners = new Set<() => void>();

function setDown(notice: MaintenanceNotice | null) {
  if (notice === down) return;
  down = notice;
  if (!notice) askedEdge = false;
  for (const listener of downListeners) listener();
}

/** Keeps an announcement already known; asks the edge once whether this one was announced. */
function noteDown(notice: MaintenanceNotice) {
  setDown(nextNotice(down, notice));
  if (notice.planned || askedEdge) return;
  askedEdge = true;
  void readMaintenance().then((edge) => {
    if (edge && down) setDown(noticeFromEdge(down, edge));
    // Lost on the same line: the next failure asks again.
    else if (notice.unanswered) askedEdge = false;
  });
}

/** The server down for maintenance, as the list last found it, or null. */
export const deviceListDown = (): MaintenanceNotice | null => down;
export function onDeviceListDown(listener: () => void): () => void {
  downListeners.add(listener);
  return () => { downListeners.delete(listener); };
}

/** When the list last heard from the server: its last read, else the newest answer the device kept. */
export function deviceListReadAt(recents: readonly RecentParcel[]): string | null {
  const latest = Math.max(answeredAt, ...recents.map((recent) => Date.parse(recent.lastSeenAt) || 0));
  return latest > 0 ? new Date(latest).toISOString() : null;
}

/** Whether the parcel is still waiting for its first check with the carrier. */
const waiting = (recent: Pick<RecentParcel, 'syncStatus'>) => recent.syncStatus === 'pending' || recent.syncStatus === 'syncing';

/**
 * The parcel the list leads with, on a card that draws its route: the one the
 * deliveries would call Next up, else one that arrived within the last day.
 * One that needs attention stands among the others under Needs attention, as
 * on the deliveries. Only a parcel with a located scan can lead; a day after
 * its journey ended it rests among the others, as does one no longer updated.
 */
export function leadParcel(recents: readonly RecentParcel[], now = Date.now()): RecentParcel | null {
  const candidates = recents.filter(({ snapshot: { parcel }, frozen }) => !frozen && parcel.events.some((event) => event.place) && !journeyEndedBefore(parcel, now));
  const next = nextPriorityParcel(candidates.map((recent) => recent.snapshot.parcel), now);
  return candidates.find((recent) => recent.snapshot.parcel === next)
    ?? candidates.find((recent) => !isActiveParcel(recent.snapshot.parcel)) ?? null;
}

/**
 * Runs `read` for each parcel, in the list's order and a few at once. Once one says false or fails, no other begins;
 * those on their way end first. Rejects with the first failure.
 */
async function readEach(recents: readonly RecentParcel[], read: (recent: RecentParcel) => Promise<boolean | void>): Promise<void> {
  const failures: unknown[] = [];
  let next = 0;
  const reader = async () => {
    while (next < recents.length) {
      try {
        if (await read(recents[next++]) === false) next = recents.length;
      } catch (error) {
        failures.push(error);
        next = recents.length;
      }
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, reader));
  if (failures.length) throw failures[0];
}

/**
 * Brings the device's parcels up to date, quietly: each stale one is read
 * through its link, a few at once; an archived one waits until it is
 * opened. A lookup of this device's own that
 * the server no longer has stays, no longer updated and never read again;
 * any other parcel it no longer has leaves the list. Any trouble ends the
 * round, and the list shows what the device has, under a note when the
 * server is down for maintenance. An answer keeps its parcel's place in the
 * list.
 *
 * Returns whether a parcel is still waiting for its first check, which is
 * worth another round soon.
 */
export async function refreshDeviceParcels(recents: readonly RecentParcel[], signal: AbortSignal, now: () => number = Date.now): Promise<boolean> {
  let unanswered = false;
  let whole = true;
  await readEach(recents, async (recent) => {
    if (signal.aborted || (typeof navigator !== 'undefined' && navigator.onLine === false)) return whole = false;
    if (recent.frozen || recent.archivedAt) return;
    const seen = Date.parse(recent.lastSeenAt) || 0;
    const settled = recent.stage && isFinal(recent.stage) && !recent.snapshot.parcel.returnHeld;
    const fresh = waiting(recent) ? WAITING_FRESH_MS : settled ? SETTLED_FRESH_MS : FRESH_MS;
    if (!pushed.has(recent.id) && now() - Math.max(seen, checkedAt.get(recent.id) ?? 0) < fresh) {
      unanswered ||= waiting(recent);
      return;
    }
    try {
      // A parcel its reader marked as delivered is read without asking for a check.
      const read = await readParcelLink(recent.id, { key: recent.key, signal, ...recent.markedDeliveredAt ? { hidden: true } : {} });
      if (signal.aborted) return whole = false;
      checkedAt.set(recent.id, now());
      pushed.delete(recent.id);
      answeredAt = now();
      // One that ran into trouble beside it says more of the server now.
      if (whole) setDown(null);
      // The answer is for the parcel as it was read: one forgotten meanwhile stays gone, and one a move gave its
      // owner key is not frozen by a read without it.
      const current = recentFor(recent.id);
      if (!current || current.key !== recent.key) return;
      if (read === 'unavailable') freezeRecent(recent.id);
      else {
        rememberParcel({ id: recent.id, view: read, now: seen || now() });
        unanswered ||= waiting(read.parcel);
      }
    } catch (error) {
      if (!signal.aborted && error instanceof ParcelLinkError && error.down) noteDown(error.down);
      return whole = false;
    }
  });
  return whole && unanswered;
}

/** How long the list's refresh waits for the checks it brought forward, reading again after 2 s, then more slowly. */
const REFRESH_WAIT_MS = 60_000;

/** The scan a parcel is at, for whether a read brought a new one. */
const latestScan = ({ parcel }: ParcelLinkView) => currentEvent(parcel.events, parcel.returnHeld)?.id ?? null;

const wait = (milliseconds: number, signal: AbortSignal) => new Promise<void>((resolve, reject) => {
  const timer = setTimeout(resolve, milliseconds);
  signal.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
});

/**
 * The list's refresh, pulled or from its button: each parcel still on its way, archived and no longer updated ones
 * aside, is read at once, a few side by side. With its owner key the read asks for a check before it is due
 * (`refresh=true`), which the server allows every 2 minutes per parcel, 10 times a minute per client and as often as
 * the carrier lets it, and otherwise reads as it is; someone the link was shared with reads it as it is. A parcel whose
 * check is on its way is read again until it lands. Resolves whether a parcel got a new scan, a last day to collect or
 * a return; rejects on the first trouble, as a round does, and with RefreshTimeoutError when a check had not landed
 * after a minute.
 */
export async function refreshDeviceParcelsNow(recents: readonly RecentParcel[], signal: AbortSignal = new AbortController().signal): Promise<boolean> {
  let news = false;
  let trouble = false;
  // Reads one parcel; says whether its check is still on its way.
  const read = async (recent: RecentParcel, advance: boolean): Promise<boolean> => {
    let answer: Awaited<ReturnType<typeof readParcelLink>>;
    try {
      answer = await readParcelLink(recent.id, { key: recent.key, signal, advance });
    } catch (error) {
      trouble = true;
      if (!signal.aborted && error instanceof ParcelLinkError && error.down) noteDown(error.down);
      throw error;
    }
    signal.throwIfAborted();
    checkedAt.set(recent.id, Date.now());
    pushed.delete(recent.id);
    answeredAt = Date.now();
    if (!trouble) setDown(null);
    const current = recentFor(recent.id);
    if (!current || current.key !== recent.key) return false;
    if (answer === 'unavailable') {
      freezeRecent(recent.id);
      return false;
    }
    news ||= (latestScan(answer) !== null && latestScan(answer) !== latestScan(current.snapshot))
      || namesDayOrReturn(answer.parcel, current.snapshot.parcel);
    rememberParcel({ id: recent.id, view: answer, now: Date.parse(current.lastSeenAt) || Date.now() });
    return answer.checkQueued === true;
  };
  const due = recents.filter((recent) => !recent.frozen && !recent.archivedAt
    && !(recent.stage && isFinal(recent.stage) && !recent.snapshot.parcel.returnHeld));
  /** Reads these; gives those whose check is still on its way. */
  const readAll = async (these: readonly RecentParcel[], advance: boolean): Promise<RecentParcel[]> => {
    const still = new Set<RecentParcel>();
    await readEach(these, async (recent) => { if (await read(recent, advance)) still.add(recent); });
    return these.filter((recent) => still.has(recent));
  };
  let queued = await readAll(due, true);
  const deadline = Date.now() + REFRESH_WAIT_MS;
  for (let waits = 0; queued.length; waits += 1) {
    if (Date.now() >= deadline) throw new RefreshTimeoutError();
    await wait(Math.min(FIRST_CHECK_MAX_MS, FIRST_CHECK_MS * 1.5 ** waits, Math.max(0, deadline - Date.now())), signal);
    queued = await readAll(queued, false);
  }
  return news;
}

/**
 * Keeps a list of the device's parcels up to date while it is shown: one round
 * now, then one every minute while the list is in sight, and sooner while a
 * parcel looked up a moment ago still waits for its carrier. Showing the list
 * again, coming back to its window or back online runs a round at once. A
 * round only reads the parcels that are stale, and one a push told of news for. `parcels` is read at each round.
 * Returns the way to stop.
 */
export function watchDeviceParcels(parcels: () => readonly RecentParcel[]): () => void {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running = false;
  // Pushes while a round runs: another round follows it for them, as it may have read their parcels before the news.
  const later = new Set<string>();
  let waits = 0;
  const schedule = (delay: number) => {
    clearTimeout(timer);
    // Out of sight the list waits; showing it again runs a round.
    timer = setTimeout(() => document.hidden ? schedule(PASS_MS) : void round(), delay);
  };
  const round = async () => {
    if (running || controller.signal.aborted) return;
    clearTimeout(timer);
    running = true;
    let unanswered = false;
    try {
      unanswered = await refreshDeviceParcels(parcels(), controller.signal);
    } finally {
      // A round that ran into trouble leaves the next one to try again.
      running = false;
      if (!unanswered) waits = 0;
      if (later.size) {
        for (const id of later) pushed.add(id);
        later.clear();
        if (!controller.signal.aborted) void round();
      } else if (!controller.signal.aborted) schedule(unanswered ? Math.min(FIRST_CHECK_MAX_MS, FIRST_CHECK_MS * 1.5 ** waits++) : PASS_MS);
    }
  };
  const catchUp = () => { if (!document.hidden) void round(); };
  // A push about one of these parcels reads it at once, in sight or not.
  const offPush = onServerUpdate((linkId) => {
    if (!linkId || !parcels().some((recent) => recent.id === linkId)) return;
    if (running) later.add(linkId);
    else {
      pushed.add(linkId);
      void round();
    }
  });
  document.addEventListener('visibilitychange', catchUp);
  window.addEventListener('focus', catchUp);
  window.addEventListener('online', catchUp);
  void round();
  return () => {
    clearTimeout(timer);
    controller.abort();
    document.removeEventListener('visibilitychange', catchUp);
    window.removeEventListener('focus', catchUp);
    window.removeEventListener('online', catchUp);
    offPush();
  };
}

/** Most times one parcel waits for the server to take forgets again; a server still refusing after that keeps it. */
const MOST_FORGET_WAITS = 3;

/** Waits out a server that asked for a pause. */
export type ForgetPause = (milliseconds: number) => Promise<void>;

const pause: ForgetPause = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

/**
 * Forgets the device's parcels: on the server where this device made the
 * lookup and holds its key, then on the device. A parcel someone shared keeps
 * its link, and loses this browser's alerts first; a copy no longer updated
 * has nothing left on the server. The parcels the device holds
 * the key of but cannot list go too. The server takes a few forgets a minute
 * from one network: past those, each waits until it takes them again.
 * `progress` hears which parcel is being forgotten, from 1, of how many.
 * Returns how many could not be forgotten; those stay.
 */
export async function forgetDeviceParcels(
  recents: readonly RecentParcel[],
  progress: (done: number, count: number) => void = () => {},
  wait: ForgetPause = pause,
): Promise<number> {
  let kept = 0;
  const listed = new Set(recents.map((recent) => recent.id));
  const parcels = [...recents, ...strandedParcels().filter((stranded) => !listed.has(stranded.id))];
  for (const [index, recent] of parcels.entries()) {
    progress(index + 1, parcels.length);
    for (let waits = 0; ; waits += 1) {
      try {
        // A lookup is forgotten with its alerts; a parcel someone shared keeps its link, so this browser's alerts go.
        if (recent.key) await forgetParcelLink(recent.id, recent.key);
        else if (!('frozen' in recent && recent.frozen)) await turnOffAlert(recent.id);
        forgetRecent(recent.id);
      } catch (error) {
        if (error instanceof ParcelLinkError && error.kind === 'burst' && waits < MOST_FORGET_WAITS) {
          await wait((error.retryAfterSeconds ?? 60) * 1_000);
          continue;
        }
        // A link the server no longer has is forgotten already.
        if (error instanceof ParcelLinkError && error.kind === 'unavailable') forgetRecent(recent.id);
        else kept += 1;
      }
      break;
    }
  }
  if (!kept) forgetDeviceChecks();
  return kept;
}

/** Drops what the list remembers about its own checks: a device with nothing on it starts over. */
export function forgetDeviceChecks(): void {
  checkedAt.clear();
  pushed.clear();
  answeredAt = 0;
  setDown(null);
}
