import { afterEach, expect, it, vi } from 'vitest';
import { IndeterminateError, InputRequiredError, InvalidInputError, NotFoundError, RateLimitedError, UpstreamNetworkError, type CarrierResult, type UniversalSource } from 'universal-parcel-scraper';
import { UniversalTracker } from 'universal-parcel-scraper/node';
import { currentLookupPurpose } from './metrics';
import type { ProviderHealth } from './trackingRouting';
import { preflightInputNeeded, preflightTracking, takePreflightHistory } from './trackingPreflight';
// The host's telemetry: metrics, logs and Sentry.
const telemetry = vi.hoisted(() => ({ step: vi.fn(), lookup: vi.fn() }));
vi.mock('./adapterRegistry', () => ({ universalAdapterEnvironment: () => ({ recorder: telemetry }) }));
const health = () => ({
  acquireTrackingProvider: vi.fn<ProviderHealth['acquireTrackingProvider']>(async () => ({ token: 'synthetic-lease', retry_at: '' })),
  finishTrackingProvider: vi.fn<ProviderHealth['finishTrackingProvider']>(async () => undefined),
});
const history = { status: 'delivered' as const, events: [{ time: '2026-10-01T12:00:00Z', description: 'Delivered', stage: 'delivered' as const }] };
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); vi.useRealTimers(); });
it('shares concurrent work and lets one caller cancel while another reuses anonymous history once', async () => {
  const lookup = vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async (_source, _number, _timeout, _postcode, _zone, signal) => {
    await new Promise((resolve) => setTimeout(resolve, 5)); signal?.throwIfAborted(); return history;
  });
  const service = health(); const controller = new AbortController();
  const cancelled = preflightTracking('1234567891', service, controller.signal);
  const retained = preflightTracking('1234567891', service);
  controller.abort();
  await expect(cancelled).rejects.toThrow();
  expect(await retained).toMatchObject({ trackingFound: true, providers: [{ provider: 'Ship24', outcome: 'history' }, { provider: 'ParcelsApp', outcome: 'history' }] });
  expect(await preflightTracking('1234567891', service)).toMatchObject({ trackingFound: true });
  expect(lookup).toHaveBeenCalledTimes(2);
  expect(takePreflightHistory('Ship24', '1234567891', '8000')).toBeUndefined();
  expect(takePreflightHistory('Ship24', '1234567880', null)).toBeUndefined();
  expect(takePreflightHistory('Ship24', '1234567891', null)).toMatchObject(history);
  expect(takePreflightHistory('Ship24', '1234567891', null)).toBeUndefined();
});
it('counts its providers\' lookups as recognition: they name a carrier before one is filed', async () => {
  const purposes: unknown[] = [];
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async (source) => {
    purposes.push(currentLookupPurpose());
    throw new NotFoundError(source);
  });
  await preflightTracking('1234500031', health());
  expect(purposes).toEqual(['recognition', 'recognition']);
  expect(currentLookupPurpose()).toBeUndefined();
});
it('takes a reused number\'s old label as no history, naming no carrier', async () => {
  vi.useFakeTimers({ now: new Date('2026-10-20T17:48:00Z'), toFake: ['Date'] });
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async (source) => {
    if (source === 'Ship24') throw new NotFoundError(source);
    return { status: 'pending', reported_carriers: ['Happy Post'], events: [{ time: '2025-12-22T16:10:17Z', description: 'Label generated', stage: 'registered' }] };
  });
  expect(await preflightTracking('1234500024', health())).toEqual({ providers: [{ provider: 'Ship24', outcome: 'no_history' }, { provider: 'ParcelsApp', outcome: 'no_history' }] });
  expect(takePreflightHistory('ParcelsApp', '1234500024', null)).toBeUndefined();
});
it('takes a stranger\'s delivery a provider matched to a short number as no history, naming no carrier', async () => {
  vi.useFakeTimers({ now: new Date('2026-10-20T17:48:00Z'), toFake: ['Date'] });
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async (source) => {
    if (source === 'ParcelsApp') throw new NotFoundError(source);
    return { ...history, reported_carriers: ['Example Global Mail'] };
  });
  expect(await preflightTracking('1234024', health())).toMatchObject({ providers: expect.arrayContaining([{ provider: 'Ship24', outcome: 'no_history' }]) });
  expect(takePreflightHistory('Ship24', '1234024', null)).toBeUndefined();
});
it('keeps input requirements actionable without opening the provider circuit', async () => {
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async (source) => {
    if (source === 'ParcelsApp') throw new InputRequiredError(source, 'postcode');
    throw new NotFoundError(source);
  });
  const service = health();
  expect(await preflightTracking('9876000046', service)).toEqual({ providers: [{ provider: 'Ship24', outcome: 'no_history' }, { provider: 'ParcelsApp', outcome: 'input_required' }] });
  expect(service.finishTrackingProvider.mock.calls.map((call) => call[2])).toEqual(['not_found', 'not_found']);
  expect(preflightInputNeeded('9876000046')).toEqual({ provider: 'ParcelsApp', field: 'dpdPostcode' });
});
it('answers each reader for their country when the carrier that wants a postcode does not serve it', async () => {
  const lookup = vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async (source) => {
    if (source === 'ParcelsApp') throw new InputRequiredError(source, 'postcode', undefined, { carrier: 'mondial-relay' });
    throw new NotFoundError(source);
  });
  const service = health();
  const outcome = async (country?: string) => (await preflightTracking('9876000053', service, undefined, country)).providers[1];
  expect(await outcome('BR')).toEqual({ provider: 'ParcelsApp', outcome: 'no_history' });
  expect(await outcome('FR')).toEqual({ provider: 'ParcelsApp', outcome: 'input_required' });
  expect(await outcome()).toEqual({ provider: 'ParcelsApp', outcome: 'input_required' });
  expect(lookup).toHaveBeenCalledTimes(2);
  expect(preflightInputNeeded('9876000053', 'BR')).toBeUndefined();
  expect(preflightInputNeeded('9876000053', 'IT')).toEqual({ provider: 'ParcelsApp', field: 'dpdPostcode' });
  expect(preflightInputNeeded('9876000053')).toEqual({ provider: 'ParcelsApp', field: 'dpdPostcode' });
});
it('takes a refused number as no history and keeps the provider circuit closed', async () => {
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async (source) => {
    throw new InvalidInputError(source, `Invalid ${source} tracking number`);
  });
  const service = health();
  // The reader is told the number has no history yet, not that the check failed and will be retried.
  expect(await preflightTracking('9876000061', service)).toEqual({ providers: [{ provider: 'Ship24', outcome: 'no_history' }, { provider: 'ParcelsApp', outcome: 'no_history' }] });
  expect(service.finishTrackingProvider.mock.calls.map((call) => call[2])).toEqual(['not_found', 'not_found']);
});
it('ends a provider\'s run of failures on its answer without history, not on a busy reply', async () => {
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async (source) => {
    if (source === 'Ship24') throw new IndeterminateError(source, 'Ship24 is busy');
    throw new IndeterminateError(source, 'ParcelsApp lists no history', { reason: 'no_history' });
  });
  const service = health();
  expect(await preflightTracking('9876000079', service)).toEqual({ providers: [{ provider: 'Ship24', outcome: 'no_history' }, { provider: 'ParcelsApp', outcome: 'no_history' }] });
  expect(Object.fromEntries(service.finishTrackingProvider.mock.calls.map(([provider, , kind]) => [provider, kind])))
    .toEqual({ Ship24: 'unanswered', ParcelsApp: 'not_found' });
});
it('asks only the providers the setting allows, and none once it stops them', async () => {
  const lookup = vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockRejectedValue(new NotFoundError('Ship24'));
  vi.stubEnv('TRACKING_UNIVERSAL_PROVIDERS', 'ship24');
  expect(await preflightTracking('1234500501', health())).toEqual({ providers: [{ provider: 'Ship24', outcome: 'no_history' }] });
  vi.stubEnv('TRACKING_UNIVERSAL_PROVIDERS', 'none');
  const service = health();
  expect(await preflightTracking('1234500502', service)).toEqual({ providers: [] });
  expect(service.acquireTrackingProvider).not.toHaveBeenCalled();
  expect(lookup).toHaveBeenCalledTimes(1);
});
it('takes a postcode request for a number no carrier issues in that shape as no history', async () => {
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async (source) => {
    if (source === 'ParcelsApp') throw new InputRequiredError(source, 'postcode');
    throw new NotFoundError(source);
  });
  expect(await preflightTracking('NOSHAPE42', health())).toEqual({ providers: [{ provider: 'Ship24', outcome: 'no_history' }, { provider: 'ParcelsApp', outcome: 'no_history' }] });
  expect(preflightInputNeeded('NOSHAPE42')).toBeUndefined();
});
it('distinguishes service failures and shared cooldowns from an empty answer', async () => {
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockRejectedValue(new RateLimitedError('Ship24'));
  const service = health(); service.acquireTrackingProvider.mockResolvedValueOnce({ token: null, retry_at: '2026-10-05T12:00:00Z' });
  expect(await preflightTracking('1234500002', service)).toEqual({ providers: [{ provider: 'Ship24', outcome: 'deferred' }, { provider: 'ParcelsApp', outcome: 'unavailable' }] });
});
it('starts no upstream work for a cancelled request', async () => {
  const lookup = vi.spyOn(UniversalTracker.prototype, 'fetchSource'); const service = health();
  await expect(preflightTracking('1234500013', service, AbortSignal.abort())).rejects.toThrow();
  expect(lookup).not.toHaveBeenCalled(); expect(service.acquireTrackingProvider).not.toHaveBeenCalled();
});
it('cancels abandoned work without counting a provider outage or retaining history', async () => {
  const lookup = vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(() => new Promise(() => undefined));
  const service = health(); const controller = new AbortController();
  const result = preflightTracking('1234500099', service, controller.signal);
  await vi.waitFor(() => expect(lookup).toHaveBeenCalledTimes(2));
  controller.abort();
  await expect(result).rejects.toThrow();
  await vi.waitFor(() => expect(service.finishTrackingProvider).toHaveBeenCalledTimes(2));
  // No answer came: the providers' runs of failures neither grow nor end.
  expect(service.finishTrackingProvider.mock.calls.map((call) => call[2])).toEqual(['unanswered', 'unanswered']);
  expect(takePreflightHistory('Ship24', '1234500099', null)).toBeUndefined();
});

it('returns one carrier when every available history agrees on its dated movement', async () => {
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockResolvedValue({ ...history,
    discovered_carrier: 'dhl-express', reported_carriers: ['DHL Express'] });
  expect(await preflightTracking('1234500201', health())).toMatchObject({ carrier: 'dhl-express', trackingFound: true });
});
it('names no carrier whose adapter refuses the number', async () => {
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockResolvedValue({ ...history,
    discovered_carrier: 'china-post', reported_carriers: ['China Post'] });
  const answer = await preflightTracking('ZZ12345678901', health());
  expect(answer.trackingFound).toBe(true);
  expect(answer.carrier).toBeUndefined();
});
it('keeps conflicting provider identities unresolved', async () => {
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async (source) => ({ ...history,
    discovered_carrier: source === 'Ship24' ? 'dhl-express' : 'tipsa',
    reported_carriers: [source === 'Ship24' ? 'DHL Express' : 'TIPSA'] }));
  const answer = await preflightTracking('1234500212', health());
  expect(answer.trackingFound).toBe(true);
  expect(answer.carrier).toBeUndefined();
});

it('sends providers no country hint and no carrier', async () => {
  const lookup = vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockResolvedValue(history);
  await preflightTracking('1234500301', health());
  for (const provider of ['Ship24', 'ParcelsApp']) {
    expect(lookup).toHaveBeenCalledWith(provider, '1234500301', expect.any(Number), null, null, expect.any(AbortSignal), null, null);
  }
});

/**
 * Providers answering on the fake clock. Like the scraper's runner, each
 * records its lookup to the tracker's telemetry once it ends, cancelled or not.
 */
function scripted(script: Partial<Record<UniversalSource, { at: number; result?: CarrierResult; error?: Error }>>) {
  const signals = new Map<UniversalSource, AbortSignal>();
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async function (this: UniversalTracker, source, _number, _timeout, _postcode, _zone, signal) {
    signals.set(source, signal!);
    const record = (error?: unknown) => this.options.environment?.recorder?.lookup({ carrier: source, finalStep: 'api', outcome: error ? 'error' : 'ok',
      errorType: error ? 'AbortError' : null, durationMs: 0, attempts: 1 });
    const answer = script[source];
    try {
      const result = await new Promise<CarrierResult>((resolve, reject) => {
        const timer = answer ? setTimeout(() => answer.error ? reject(answer.error) : resolve(answer.result!), answer.at) : undefined;
        signal?.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
      });
      record();
      return result;
    } catch (error) { record(error); throw error; }
  });
  return signals;
}
const named = (carrier: string, name: string): CarrierResult => ({ ...history, discovered_carrier: carrier, reported_carriers: [name] });
function settling(answer: Promise<unknown>) {
  const state = { settled: false };
  void answer.finally(() => { state.settled = true; }).catch(() => undefined);
  return state;
}

it('answers once one provider has dated history and cancels the other a second later, without counting it as failing', async () => {
  // The day after the history's delivery: a delivery months before the lookup, naming only DHL Express for ten digits that
  // fail its check, would be another number's.
  vi.useFakeTimers({ now: new Date('2026-10-02T00:00:00Z') }); telemetry.lookup.mockClear();
  const signals = scripted({ ParcelsApp: { at: 1_500, result: named('dhl-express', 'DHL Express') } });
  const service = health();
  const answer = preflightTracking('1234500401', service);
  const wait = settling(answer);
  await vi.advanceTimersByTimeAsync(1_500 + 999);
  expect(wait.settled).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  // Ship24 might have named another carrier, so none is named.
  expect(await answer).toEqual({ providers: [{ provider: 'ParcelsApp', outcome: 'history' }], trackingFound: true });
  expect(signals.get('Ship24')?.aborted).toBe(true);
  expect(service.finishTrackingProvider.mock.calls.map(([provider, , kind]) => [provider, kind]))
    .toEqual([['ParcelsApp', null], ['Ship24', 'unanswered']]);
  expect(telemetry.lookup.mock.calls.map(([record]) => [record.carrier, record.outcome])).toEqual([['ParcelsApp', 'ok']]);
  expect(takePreflightHistory('Ship24', '1234500401', null)).toBeUndefined();
  expect(takePreflightHistory('ParcelsApp', '1234500401', null)).toMatchObject({ discovered_carrier: 'dhl-express' });
});

it('keeps what the other provider answers within that second: its outcome, its history and its carrier', async () => {
  vi.useFakeTimers({ now: new Date('2026-10-02T00:00:00Z') });
  scripted({ ParcelsApp: { at: 1_000, result: named('dhl-express', 'DHL Express') }, Ship24: { at: 1_800, result: named('tipsa', 'TIPSA') } });
  const answer = preflightTracking('1234500402', health());
  await vi.advanceTimersByTimeAsync(1_800);
  expect(await answer).toEqual({ trackingFound: true, providers: [{ provider: 'Ship24', outcome: 'history' }, { provider: 'ParcelsApp', outcome: 'history' }] });
  expect(takePreflightHistory('Ship24', '1234500402', null)).toMatchObject({ discovered_carrier: 'tipsa' });
  expect(takePreflightHistory('ParcelsApp', '1234500402', null)).toMatchObject({ discovered_carrier: 'dhl-express' });

  scripted({ ParcelsApp: { at: 1_000, result: history }, Ship24: { at: 1_200, error: new InputRequiredError('Ship24', 'postcode') } });
  const prompt = preflightTracking('1234500403', health());
  await vi.advanceTimersByTimeAsync(1_200);
  expect(await prompt).toEqual({ trackingFound: true, providers: [{ provider: 'Ship24', outcome: 'input_required' }, { provider: 'ParcelsApp', outcome: 'history' }] });
});

it('takes a provider its own short wait cut off as unanswered, without counting a failure against it', async () => {
  vi.useFakeTimers();
  // A lookup stops with the time it was given and reports a network failure, as one that could not connect does.
  scripted({ Ship24: { at: 300, error: new UpstreamNetworkError('Ship24', new Error('refused')) }, ParcelsApp: { at: 7_995, error: new UpstreamNetworkError('ParcelsApp', new Error('timed out')) } });
  const service = health();
  const answer = preflightTracking('1234500406', service);
  await vi.advanceTimersByTimeAsync(7_995);
  expect(await answer).toEqual({ providers: [{ provider: 'Ship24', outcome: 'unavailable' }, { provider: 'ParcelsApp', outcome: 'unavailable' }] });
  expect(service.finishTrackingProvider.mock.calls.map(([provider, , kind]) => [provider, kind]))
    .toEqual([['Ship24', 'transport'], ['ParcelsApp', 'unanswered']]);
});

it('waits for both providers while neither has dated history', async () => {
  vi.useFakeTimers();
  // A status without a dated scan proves little: the other provider may have the history.
  scripted({ ParcelsApp: { at: 500, result: { status: 'in_transit', events: [] } }, Ship24: { at: 6_000, result: history } });
  const answer = preflightTracking('1234500404', health());
  const wait = settling(answer);
  await vi.advanceTimersByTimeAsync(5_999);
  expect(wait.settled).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  expect(await answer).toEqual({ trackingFound: true, providers: [{ provider: 'Ship24', outcome: 'history' }, { provider: 'ParcelsApp', outcome: 'history' }] });

  scripted({ ParcelsApp: { at: 500, error: new NotFoundError('ParcelsApp') }, Ship24: { at: 6_000, result: history } });
  const after = preflightTracking('1234500405', health());
  const later = settling(after);
  await vi.advanceTimersByTimeAsync(5_999);
  expect(later.settled).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  expect(await after).toMatchObject({ trackingFound: true, providers: [{ provider: 'Ship24', outcome: 'history' }, { provider: 'ParcelsApp', outcome: 'no_history' }] });
});
