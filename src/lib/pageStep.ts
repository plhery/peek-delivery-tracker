import { useCallback, useEffect, useRef, useState } from 'react';

const STEP_KEY = 'peekPageStep';
/** How long a closing page waits for the browser to say its step is back. */
const BACK_WAIT_MS = 600;
let steps = 0;

/**
 * A page opened over a list that has no address of its own, such as an order's: opening it puts a step in the
 * browser's history, so Back closes the page as it closes a parcel's, and closing the page takes the step back.
 * The browser goes back a moment later: what closes the page and then moves on to another address waits for `leave`,
 * or its new page would be the step taken back.
 */
export function usePageStep<T>(): readonly [page: T | null, open: (page: T) => void, close: () => void, leave: () => Promise<void>] {
  const [page, setPage] = useState<T | null>(null);
  const step = useRef<string | null>(null);
  const address = useRef('');

  useEffect(() => {
    const onPop = () => {
      if (!step.current || window.history.state?.[STEP_KEY] === step.current) return;
      step.current = null;
      setPage(null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const open = useCallback((next: T) => {
    if (!step.current) {
      const state = typeof window.history.state === 'object' && window.history.state ? window.history.state : {};
      step.current = `${Date.now()}-${++steps}`;
      address.current = window.location.href;
      window.history.pushState({ ...state, [STEP_KEY]: step.current }, '');
    }
    setPage(next);
  }, []);

  const leave = useCallback((): Promise<void> => {
    const taken = step.current;
    step.current = null;
    setPage(null);
    // A page opened over this one, such as a parcel's, keeps the state and has its own address: its step is not ours to take.
    if (!taken || window.history.state?.[STEP_KEY] !== taken || window.location.href !== address.current) return Promise.resolve();
    return new Promise((resolve) => {
      const gone = () => {
        window.removeEventListener('popstate', gone);
        window.clearTimeout(waited);
        resolve();
      };
      // A browser that sends no event for the step is not waited for.
      const waited = window.setTimeout(gone, BACK_WAIT_MS);
      window.addEventListener('popstate', gone);
      window.history.back();
    });
  }, []);

  const close = useCallback(() => { void leave(); }, [leave]);

  return [page, open, close, leave] as const;
}
