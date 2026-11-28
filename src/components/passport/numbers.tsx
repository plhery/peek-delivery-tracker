import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

/**
 * The passport's numbers as this device last showed them, kept beside its seen stamps: one record per account and one
 * for a guest. A number that changed since then moves to its new value once, when its page is shown; a number shown
 * for the first time, or unchanged, just stands there.
 */
const PREFIX = 'peek-passport-numbers:';
// Storage that cannot be read or written keeps the record for as long as the page lives.
const memory = new Map<string, string>();

export type ShownNumbers = Record<string, number | string>;

function readShown(scope: string): ShownNumbers | null {
  try {
    const raw = memory.get(scope) ?? window.localStorage.getItem(PREFIX + scope);
    const value: unknown = raw === null ? null : JSON.parse(raw);
    return value && typeof value === 'object' && !Array.isArray(value) ? value as ShownNumbers : null;
  } catch {
    return null;
  }
}

function writeShown(scope: string, values: ShownNumbers) {
  const value = JSON.stringify({ ...readShown(scope), ...values });
  memory.set(scope, value);
  try {
    window.localStorage.setItem(PREFIX + scope, value);
    memory.delete(scope);
  } catch {
    // Kept in memory.
  }
}

/** While `shown`, the values that changed since they were last shown, each with the value it had then. */
export function useChangedNumbers(scope: string, values: ShownNumbers, shown: boolean): ShownNumbers {
  const [changed, setChanged] = useState<ShownNumbers>({});
  const onScreen = useRef<ShownNumbers | null>(null);
  const current = JSON.stringify(values);
  // Before paint, so a changed number never shows its new value first.
  useLayoutEffect(() => {
    if (!shown) return;
    const now = JSON.parse(current) as ShownNumbers;
    const before = onScreen.current ?? readShown(scope);
    onScreen.current = now;
    writeShown(scope, now);
    const moved = Object.entries(now).filter(([key, value]) => before?.[key] !== undefined && before[key] !== value);
    if (moved.length) setChanged(Object.fromEntries(moved.map(([key]) => [key, before![key]])));
  }, [current, scope, shown]);
  return changed;
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const reducedMotion = () => !!window.matchMedia?.(REDUCED_MOTION).matches;

/** cubic-bezier(.2, .8, .3, 1), the passport's settle: quick, then soft. */
function settle(progress: number) {
  const x1 = .2, y1 = .8, x2 = .3, y2 = 1;
  const at = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  let low = 0, high = 1, t = progress;
  for (let step = 0; step < 24; step++) {
    if (at(t, x1, x2) < progress) low = t; else high = t;
    t = (low + high) / 2;
  }
  return at(t, y1, y2);
}

/**
 * A count that moves from the number last shown to this one: 500 ms on the settle curve, whole numbers, at most twelve
 * steps, starting after `delay`. Give it a `key` made of both values, so a new change starts a new count.
 */
export function CountUp({ from, to, delay, format }: { from: number; to: number; delay: number; format: (value: number) => string }) {
  const [value, setValue] = useState(() => reducedMotion() ? to : from);
  useLayoutEffect(() => {
    // Reduce Motion starts, and stays, at the new value.
    if (from === to || reducedMotion()) return;
    const steps = Math.min(12, Math.abs(to - from));
    const start = performance.now() + delay;
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / 500));
      setValue(Math.round(from + (to - from) * Math.round(settle(progress) * steps) / steps));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [delay, from, to]);
  return <><span aria-hidden="true">{format(value)}</span><span className="sr-only">{format(to)}</span></>;
}

/**
 * A value that replaced another since it was last shown: on the cover the old one rolls up and out as the new one rolls
 * in from below (280 ms, settle); elsewhere they cross-fade (200 ms, linear). Give it a `key` made of both values.
 */
export function Changed({ from, children, kind, delay }: { from?: ReactNode; children: ReactNode; kind: 'roll' | 'fade'; delay: number }) {
  const [done, setDone] = useState(false);
  if (from === undefined || done) return children;
  return <span className={`passport-change passport-change--${kind}`} style={{ '--change-delay': `${delay}ms` } as CSSProperties}>
    <span className="passport-change__old" aria-hidden="true">{from}</span>
    <span className="passport-change__new" onAnimationEnd={(event) => { if (event.target === event.currentTarget) setDone(true); }}>{children}</span>
  </span>;
}
