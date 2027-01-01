import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ShopLane } from './lane';
import type { ShopApiStore } from './store';
import { ShopApiWorker } from './worker';

const queue = (seconds: number) => ({ account: { oldestSeconds: seconds }, lookup: { oldestSeconds: 0 } });

function worker({ waiting = 0 } = {}) {
  const syncQueue = vi.fn(async () => queue(waiting));
  const store = {
    service: { syncQueue }, claimCallback: vi.fn(async () => null), purge: vi.fn(async () => 0), warnings: vi.fn(async () => ({ low: [], silent: [] })),
  };
  const lane = { checkNext: vi.fn(async () => 'none'), tellNext: vi.fn(async () => 'none') };
  return { store, lane, syncQueue, worker: new ShopApiWorker(store as unknown as ShopApiStore, lane as unknown as ShopLane) };
}

describe('the work of the API', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('checks parcel after parcel, sends their calls, and looks again after a while', async () => {
    const { lane, store, worker: work } = worker();
    lane.checkNext.mockResolvedValueOnce('checked').mockResolvedValueOnce('put_off');
    work.start();
    await vi.advanceTimersByTimeAsync(0);
    const checks = lane.checkNext.mock.calls.length;
    expect(checks).toBeGreaterThanOrEqual(3);
    expect(store.claimCallback.mock.calls.length).toBeGreaterThanOrEqual(2);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(lane.checkNext.mock.calls.length).toBe(checks + 1);
    await work.stop();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(lane.checkNext.mock.calls.length).toBe(checks + 1);
  });

  it('leaves the carriers to the readers while one of theirs waits', async () => {
    const { lane, syncQueue, worker: work } = worker({ waiting: 30 });
    work.start();
    await vi.advanceTimersByTimeAsync(14_000);
    expect(lane.checkNext).not.toHaveBeenCalled();
    syncQueue.mockResolvedValue(queue(0));
    await vi.advanceTimersByTimeAsync(1_000);
    expect(lane.checkNext).toHaveBeenCalled();
    await work.stop();
  });

  it('goes on after a turn that failed', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { lane, worker: work } = worker();
    lane.checkNext.mockRejectedValueOnce(new Error('down'));
    work.start();
    await vi.advanceTimersByTimeAsync(15_000);
    expect(lane.checkNext.mock.calls.length).toBeGreaterThanOrEqual(2);
    await work.stop();
    error.mockRestore();
  });
});
