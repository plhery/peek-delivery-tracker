import { afterEach, describe, expect, it, vi } from 'vitest';
import { newestBuildReady } from './newestBuild';

describe('newestBuildReady', () => {
  afterEach(() => { vi.useRealTimers(); });

  type Worker = EventTarget & { state: ServiceWorkerState };
  const worker = (state: ServiceWorkerState): Worker => Object.assign(new EventTarget(), { state });
  const turn = (one: Worker, state: ServiceWorkerState) => { one.state = state; one.dispatchEvent(new Event('statechange')); };

  /** A page the browser keeps a build for: what the answer to its question is, and whether a reload may come. */
  function kept({ installing = null as Worker | null, active = worker('activated') as Worker | null, update = vi.fn(async () => undefined as unknown) } = {}) {
    const registration = { active, installing, waiting: null as Worker | null, update };
    const done = vi.fn();
    const ended = newestBuildReady({ getRegistration: vi.fn(async () => registration as unknown as ServiceWorkerRegistration) }).then(done);
    return { registration, update, done, ended };
  }

  it('asks the browser for a newer build, and is done at once where there is none', async () => {
    const { update, ended } = kept();
    await ended;
    expect(update).toHaveBeenCalledOnce();
  });

  it('waits for the update it finds, or that is on its way, to take over', async () => {
    const found = worker('installing');
    const late = kept({ update: vi.fn(async () => { late.registration.installing = found; }) });
    const coming = worker('installing');
    const early = kept({ installing: coming });
    await vi.waitFor(() => expect(late.update).toHaveBeenCalledOnce());
    for (const [{ done, ended }, one] of [[late, found], [early, coming]] as const) {
      for (const state of ['installed', 'activating'] as const) {
        turn(one, state);
        await new Promise((resolve) => { setTimeout(resolve); });
        expect(done).not.toHaveBeenCalled();
      }
      turn(one, 'activated');
      await ended;
    }
    expect(early.update).not.toHaveBeenCalled();
  });

  it('waits for no update that failed, nor offline, nor where the browser keeps nothing', async () => {
    const failed = worker('installing');
    const broken = kept({ installing: failed });
    await Promise.resolve();
    turn(failed, 'redundant');
    await broken.ended;
    await kept({ update: vi.fn(async () => { throw new TypeError('Failed to fetch'); }) }).ended;
    const { update, ended } = kept({ active: null, installing: worker('installing') });
    await ended;
    expect(update).not.toHaveBeenCalled();
    await newestBuildReady(null);
    await newestBuildReady({ getRegistration: async () => { throw new DOMException('The operation is insecure.', 'SecurityError'); } });
  });

  it('gives up on a line too slow for it', async () => {
    vi.useFakeTimers();
    const { done } = kept({ update: vi.fn(() => new Promise(() => undefined)) });
    await vi.advanceTimersByTimeAsync(4_900);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(200);
    expect(done).toHaveBeenCalledOnce();
  });
});
