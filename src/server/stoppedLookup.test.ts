// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';
import type { CarrierResult } from 'universal-parcel-scraper';
import { UniversalTracker } from 'universal-parcel-scraper/node';
import { ParcelLookups, universalLookupKey } from './sharedLookups';
import { StoppedLookup } from './stoppedLookup';
import { CarrierTrackingAdapter } from './trackingSync';

// The host's telemetry: metrics, logs and Sentry.
const telemetry = vi.hoisted(() => ({ step: vi.fn(), lookup: vi.fn() }));
vi.mock(import('./adapterRegistry'), async (importOriginal) => {
  const registry = await importOriginal();
  return { ...registry, universalAdapterEnvironment: (env) => ({ ...registry.universalAdapterEnvironment(env), recorder: telemetry }) };
});
afterEach(() => { vi.restoreAllMocks(); telemetry.lookup.mockClear(); });

/** Like the scraper's runner, a call records its lookup once it ends, cut short or not. */
function calls(answer: (signal: AbortSignal | undefined) => Promise<CarrierResult>) {
  const ended = vi.fn();
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async function (this: UniversalTracker, source, _number, _timeout, _postcode, _zone, signal) {
    try { return await answer(signal); }
    finally {
      this.options.environment!.recorder!.lookup({ carrier: source, finalStep: 'api', outcome: 'error', errorType: 'AbortError', durationMs: 0, attempts: 1 });
      ended();
    }
  });
  return ended;
}

it('ends a provider call another provider answered before, and leaves it out of the telemetry', async () => {
  const ended = calls((signal) => new Promise((_, reject) => signal!.addEventListener('abort', () => reject(new Error('aborted')))));
  const stop = new AbortController();
  const adapter = new CarrierTrackingAdapter();
  const lookups = new ParcelLookups(new Map(), {});
  const key = universalLookupKey('ParcelsApp', 'TEST1234', null, null, null);
  const call = lookups.once(key, () => adapter.fetchUniversal('ParcelsApp', 'TEST1234', 1_000, null, null, null, stop.signal));
  // Another copy of the parcel that waits for the same call learns that it was ended, not that the provider failed.
  const shared = lookups.once(key, () => Promise.reject(new Error('asked twice')));
  stop.abort(new StoppedLookup());
  await expect(call).rejects.toBeInstanceOf(StoppedLookup);
  await expect(shared).rejects.toBeInstanceOf(StoppedLookup);
  await vi.waitFor(() => expect(ended).toHaveBeenCalledOnce());
  expect(telemetry.lookup).not.toHaveBeenCalled();
});

it('records a call that ended by itself, whatever is stopped later', async () => {
  calls(async () => ({ status: 'in_transit' }));
  const stop = new AbortController();
  await expect(new CarrierTrackingAdapter().fetchUniversal('ParcelsApp', 'TEST1234', 1_000, null, null, null, stop.signal))
    .resolves.toMatchObject({ status: 'in_transit' });
  stop.abort(new StoppedLookup());
  expect(telemetry.lookup).toHaveBeenCalledOnce();
});
