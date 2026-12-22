import { describe, expect, it, vi } from 'vitest';
import { standInForAbortSignalAny } from './abortSignalStandIn';

describe('standInForAbortSignalAny', () => {
  /** What an older browser gets for `AbortSignal.any`. */
  function standIn(): typeof AbortSignal.any {
    const holder: { any?: typeof AbortSignal.any } = {};
    standInForAbortSignalAny(holder);
    return holder.any!;
  }

  it('gives an older browser a signal that ends with the first of several, for its reason', () => {
    const [limit, page] = [new AbortController(), new AbortController()];
    const joined = standIn()([limit.signal, page.signal]);
    let ended = 0;
    joined.addEventListener('abort', () => { ended += 1; });
    expect(joined.aborted).toBe(false);
    const closed = new Error('The page closed');
    page.abort(closed);
    expect(joined.reason).toBe(closed);
    limit.abort();
    expect([joined.reason, ended]).toEqual([closed, 1]);
  });

  it('ends at once with a signal that has ended already, and never without one', () => {
    const closed = new Error('The page closed');
    expect(standIn()([new AbortController().signal, AbortSignal.abort(closed)]).reason).toBe(closed);
    expect(standIn()([]).aborted).toBe(false);
  });

  it('leaves a browser with its own alone', () => {
    const own = AbortSignal.any;
    const holder = { any: own };
    standInForAbortSignalAny(holder);
    expect(holder.any).toBe(own);
  });

  it('is there once the page starts, before any request', async () => {
    const own = Object.getOwnPropertyDescriptor(AbortSignal, 'any')!;
    Reflect.deleteProperty(AbortSignal, 'any');
    vi.resetModules();
    try {
      await import('../../instrumentation-client');
      expect(AbortSignal.any([new AbortController().signal]).aborted).toBe(false);
    } finally { Object.defineProperty(AbortSignal, 'any', own); }
  });
});
