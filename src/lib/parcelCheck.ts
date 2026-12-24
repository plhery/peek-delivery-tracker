import { useEffect, useLayoutEffect, useState, useSyncExternalStore, type RefObject } from 'react';
import { trackAction } from './analytics';
import type { ParcelWithEvents } from '../types';
import { CHECK_GIVE_UP_MS, CHECK_MIN_SHOWN_MS, CHECK_QUEUED_MS, CHECK_SHOW_AFTER_MS, CHECK_SLOW_AFTER_MS } from './parcelCheckTimes';

/**
 * What a parcel shows while the check an opening of the apps brought forward, or a refresh's, runs (the server's
 * `checking_since`, docs/ROUTING.md): its words shimmer (`checking`), the page says it is still at it from 10 s (`slow`), and a carrier
 * that didn't answer leaves the check's age said (`failed`). It has 45 s to, from when it is asked: a check waiting its
 * turn in Peek's queue (`checking_queued`) asked nobody, and one still there after 3 minutes shows `none` again. So does
 * a parcel the server marks no check for, as it always has.
 */
export type ParcelCheck = 'none' | 'checking' | 'slow' | 'failed';

export { CHECK_GIVE_UP_MS, CHECK_MIN_SHOWN_MS, CHECK_QUEUED_MS, CHECK_SHOW_AFTER_MS, CHECK_SLOW_AFTER_MS } from './parcelCheckTimes';
/** A mark older than the server keeps one (openingChecks.ts) is a stale copy: nothing shows for it. */
const STALE_MS = 10 * 60_000;

/** `not-asked`: the check still waited its turn when the page stopped waiting for it. */
type Outcome = 'news' | 'no-news' | 'no-answer' | 'not-asked';

interface Watch {
  /** The server's checking_since. */
  since: string;
  /** The server's checking_reason, which the counts carry. */
  reason?: ParcelWithEvents['checkingReason'];
  /** When the mark shows: at once on the first read that has it, a moment later when it starts while the reader looks. */
  show: number;
  /** From when its carrier has had time to answer: once a read says the check left the queue, none before. */
  asked?: number;
  /** What the parcel said when the check started, to tell news from none once it ends. */
  checkedAt?: string;
  newsAt?: string;
  /** When it ended: the server cleared the mark, or the page gave up. */
  ended?: number;
  outcome?: Outcome;
  counted?: 'shown' | 'ended';
}

const watches = new Map<string, Watch>();
/** Parcels this page has read without a check under way: a check that starts later starts while the reader looks. */
const known = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;
let timer: ReturnType<typeof setTimeout> | null = null;

const at = (iso: string | undefined) => iso ? Date.parse(iso) : Number.NaN;

/** When the page stops waiting for a check, and what it then takes it for. */
const givenUp = ({ show, asked }: Watch): { by: number; outcome: Outcome } => asked === undefined
  ? { by: show + CHECK_QUEUED_MS, outcome: 'not-asked' } : { by: asked + CHECK_GIVE_UP_MS, outcome: 'no-answer' };

/** Takes in what a read of the parcel says, at most once per change, and moves its mark on. */
export function observeParcelCheck(
  parcel: Pick<ParcelWithEvents, 'id' | 'checkingSince' | 'checkingReason' | 'checkingQueued' | 'checkedAt' | 'lastSyncedAt' | 'newsAt'>,
  now = Date.now(),
): void {
  const since = parcel.checkingSince && now - at(parcel.checkingSince) < STALE_MS ? parcel.checkingSince : undefined;
  const watch = watches.get(parcel.id);
  if (since && watch?.since !== since) {
    const show = known.has(parcel.id) ? now + CHECK_SHOW_AFTER_MS : now;
    watches.set(parcel.id, {
      since, reason: parcel.checkingReason, show, ...parcel.checkingQueued ? {} : { asked: show },
      checkedAt: parcel.checkedAt, newsAt: parcel.newsAt,
    });
  } else if (since && watch && watch.asked === undefined && watch.ended === undefined && !parcel.checkingQueued) {
    // Its turn came: the carrier is being asked now.
    watch.asked = Math.max(now, watch.show);
  } else if (!since && watch && watch.ended === undefined) {
    // Cleared: a source answered once checked_at reaches the check, none did when only last_synced_at does. A check the
    // server dropped, the parcel being fresh by then, moved neither.
    const start = at(watch.since);
    const answered = at(parcel.checkedAt) >= start;
    watch.ended = now;
    watch.outcome = answered ? (parcel.newsAt !== watch.newsAt ? 'news' : 'no-news')
      : at(parcel.lastSyncedAt) >= start ? 'no-answer' : 'no-news';
  } else if (!since && (watch?.outcome === 'not-asked' || (watch?.outcome === 'no-answer' && parcel.checkedAt !== watch.checkedAt))) {
    // The check the page no longer waited for ended, or a later one heard from the carrier: the parcel reads as before.
    watches.delete(parcel.id);
  } else {
    if (!since) known.add(parcel.id);
    return;
  }
  if (!since) known.add(parcel.id);
  tick(now);
}

/** The parcel's mark now: a pure reading of what observeParcelCheck took in. */
export function parcelCheck(id: string, now = Date.now()): ParcelCheck {
  const watch = watches.get(id);
  if (!watch || now < watch.show) return 'none';
  const { by, outcome: left } = givenUp(watch);
  const ended = watch.ended ?? (now >= by ? by : undefined);
  const outcome = watch.outcome ?? (ended !== undefined ? left : undefined);
  // Ended before it showed: nothing showed, unless nobody answered.
  if (ended !== undefined && ended < watch.show) return outcome === 'no-answer' ? 'failed' : 'none';
  if (ended === undefined) return now - watch.show >= CHECK_SLOW_AFTER_MS ? 'slow' : 'checking';
  if (now - watch.show < CHECK_MIN_SHOWN_MS) return 'checking';
  return outcome === 'no-answer' ? 'failed' : 'none';
}

/**
 * Counts each check once as it shows (`parcel-checking-shown`), and once as it ends: with news, without (one that never
 * left the queue included), or with no answer from the carrier (the page gave up, or the server's check heard nothing),
 * each with why the reader waits for it (`reason`: `opened` or `refresh`). Then waits for the next moment a mark changes.
 */
function tick(now = Date.now()) {
  if (timer !== null) clearTimeout(timer);
  timer = null;
  let next = Infinity;
  for (const [id, watch] of watches) {
    const { by, outcome } = givenUp(watch);
    if (watch.ended === undefined && now >= by) {
      watch.ended = by;
      watch.outcome = outcome;
    }
    const showed = now >= watch.show && (watch.ended === undefined || watch.ended >= watch.show);
    if (showed && !watch.counted) {
      watch.counted = 'shown';
      trackAction('parcel-checking-shown', undefined, undefined, watch.reason);
    }
    if (watch.ended !== undefined && watch.counted === 'shown') {
      watch.counted = 'ended';
      trackAction(`parcel-checking-${watch.outcome === 'not-asked' ? 'no-news' : watch.outcome!}`, undefined, undefined, watch.reason);
    }
    // A check that ended with an answer, or never showed, leaves nothing behind once its last moment has passed. One the
    // page gave up on is remembered, so that the reads that still mark it show nothing new.
    if (watch.ended !== undefined && watch.outcome !== 'no-answer' && watch.outcome !== 'not-asked' && now >= watch.show + CHECK_MIN_SHOWN_MS) {
      watches.delete(id);
      continue;
    }
    for (const moment of [watch.show, watch.show + CHECK_MIN_SHOWN_MS, watch.show + CHECK_SLOW_AFTER_MS, by]) {
      if (moment > now) next = Math.min(next, moment);
    }
  }
  version += 1;
  for (const listener of listeners) listener();
  if (next < Infinity && listeners.size > 0) timer = setTimeout(() => tick(), next - now);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) tick();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };
}

/** The parcel's mark, kept up to date as reads come in and its moments pass. */
export function useParcelCheck(parcel: ParcelWithEvents): ParcelCheck {
  useSyncExternalStore(subscribe, () => version, () => 0);
  useEffect(() => { observeParcelCheck(parcel); }, [parcel]);
  return parcelCheck(parcel.id);
}

/**
 * What a parcel's first check ends with (`words`), for a status line that a reader who cannot see the page change hears:
 * nothing while it runs, nor on a page opened after it.
 */
export function useFirstResult(checking: boolean, words: string): string {
  const [last, setLast] = useState({ checking, result: '' });
  if (last.checking === checking) return last.result;
  const result = checking ? '' : words;
  setLast({ checking, result });
  return result;
}

/**
 * Every shimmer on the page runs on one clock, from the document's start, so ten cards sweep as one rather than each
 * from the moment it began. It runs after each render, as a line that starts to shimmer can appear on any of them.
 */
export function useSweepInStep(root: RefObject<Element | null>, on: boolean): void {
  useLayoutEffect(() => {
    const element = root.current;
    if (!on || !element || typeof element.getAnimations !== 'function' || typeof CSSAnimation === 'undefined') return;
    for (const animation of element.getAnimations({ subtree: true })) {
      if (animation instanceof CSSAnimation && animation.animationName === 'check-sweep' && animation.startTime !== 0) animation.startTime = 0;
    }
  });
}

/** Forgets every check, for tests. */
export function resetParcelChecks(): void {
  watches.clear();
  known.clear();
  if (timer !== null) clearTimeout(timer);
  timer = null;
  version += 1;
}
