import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Shop, ShopAccount } from '../types';
import type { ShopApi } from './api';
import type { SetUpNote } from './setUpNote';

/** A live key being made: it may ask for a sign-in first, and is shown once. */
export interface LiveKey {
  making: boolean;
  /** The whole key, until the shop has copied it. */
  made: string | null;
  error: string | null;
  make: () => void;
  copied: () => void;
}

/** What every tab shares: the shop as last read, and the ways to change it. */
export interface ShopPages {
  api: ShopApi;
  account: ShopAccount;
  shop: Shop;
  /** When the shop was last read, which times are told from. */
  now: number;
  reload: () => Promise<void>;
  /** The sentence for what went wrong. A session that ended leads back to the sign-in. */
  said: (error: unknown) => string;
  liveKey: LiveKey;
  /** The set-up's four steps, which stand in the overview's place until there is a live key. */
  setUp: { on: boolean; note: SetUpNote; change: (change: SetUpNote) => void };
  /** Names the page over the tabs, for one that is about a single parcel. */
  setTitle: (title: string | null) => void;
}

export const ShopContext = createContext<ShopPages | null>(null);

export function useShop(): ShopPages {
  const pages = useContext(ShopContext);
  if (!pages) throw new Error('A page of the shop outside its frame');
  return pages;
}

const onVisibility = (notify: () => void) => {
  document.addEventListener('visibilitychange', notify);
  return () => document.removeEventListener('visibilitychange', notify);
};
/** Whether the tab is being looked at. */
export const useTabShown = () => useSyncExternalStore(onVisibility, () => document.visibilityState !== 'hidden', () => false);

export interface Reading<T> {
  value: T | null;
  /** When `value` was read. */
  at: number;
  error: string | null;
  /** `value` answers what was asked before, such as another search. */
  stale: boolean;
  again: () => Promise<void>;
  set: (value: T) => void;
}

/**
 * Reads something from the server, and again every `every(value, at)` milliseconds while that is a number and the tab is
 * being looked at: a page where nothing moves asks nothing. It reads at once when the tab is looked at again. What was
 * read stays while it is read anew, and when a later reading fails.
 */
export function useReading<T>(read: (() => Promise<T>) | null, every: (value: T | null, at: number) => number | null, said: (error: unknown) => string): Reading<T> {
  const [state, setState] = useState<{ of: typeof read; value: T | null; at: number; error: string | null }>({ of: read, value: null, at: 0, error: null });
  const shown = useTabShown();
  const turn = useRef(0);
  const saidRef = useRef(said);
  useEffect(() => { saidRef.current = said; }, [said]);

  const again = useCallback((): Promise<void> => {
    if (!read) return Promise.resolve();
    const own = ++turn.current;
    return read().then((value) => {
      if (own === turn.current) setState({ of: read, value, at: Date.now(), error: null });
    }, (error: unknown) => {
      if (own !== turn.current || (error instanceof DOMException && error.name === 'AbortError')) return;
      const sentence = saidRef.current(error);
      setState((known) => ({ of: read, value: known.value, at: Date.now(), error: sentence }));
    });
  }, [read]);

  useEffect(() => {
    if (!shown) return;
    void again();
    return () => { turn.current += 1; };
  }, [shown, again]);

  const wait = every(state.value, state.at);
  useEffect(() => {
    if (wait === null || !shown || !state.at) return;
    const timer = window.setTimeout(() => void again(), wait);
    return () => window.clearTimeout(timer);
  }, [wait, shown, again, state.at]);

  const set = useCallback((value: T) => {
    turn.current += 1;
    setState({ of: read, value, at: Date.now(), error: null });
  }, [read]);
  return { value: state.value, at: state.at, error: state.error, stale: state.of !== read, again, set };
}

/** One thing a button does at a time: what it is doing, and the sentence when it fails. */
export function useDoing(said: (error: unknown) => string) {
  const [doing, setDoing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const run = async (name: string, work: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    setDoing(name);
    setError(null);
    try { await work(); } catch (reason) { setError(said(reason)); } finally {
      busy.current = false;
      setDoing(null);
    }
  };
  return { doing, error, run, clear: () => setError(null) };
}
