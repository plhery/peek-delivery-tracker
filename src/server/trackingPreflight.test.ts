import { afterEach, expect, it, vi } from 'vitest';
import { IndeterminateError, InputRequiredError, InvalidInputError, NotFoundError, RateLimitedError, UpstreamNetworkError } from 'universal-parcel-scraper';
import { UniversalTracker } from 'universal-parcel-scraper/node';
import { currentLookupPurpose } from './metrics';
import type { ProviderHealth } from './trackingRouting';
import { preflightInputNeeded, preflightTracking, takePreflightHistory, takePreflightMiss } from './trackingPreflight';
// The host's telemetry: metrics, logs and Sentry.
const telemetry = vi.hoisted(() => ({ step: vi.fn(), lookup: vi.fn() }));
vi.mock('./adapterRegistry', () => ({ hostAdapterEnvironment: () => ({ recorder: telemetry }) }));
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
  expect(await retained).toMatchObject({ trackingFound: true, providers: [{ provider: 'Ship24', outcome: 'history' }] });
  expect(await preflightTracking('1234567891', service)).toMatchObject({ trackingFound: true });
  expect(lookup).toHaveBeenCalledOnce();
  expect(takePreflightHistory('Ship24', '1234567891', '8000')).toBeUndefined();
  expect(takePreflightHistory('Ship24', '1234567880', null)).toBeUndefined();
  expect(takePreflightHistory('Ship24', '1234567891', null)).toMatchObject(history);
  expect(takePreflightHistory('Ship24', '1234567891', null)).toBeUndefined();
});
it('counts its lookup as recognition: it names a carrier before one is filed', async () => {
  const purposes: unknown[] = [];
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async (source) => {
    purposes.push(currentLookupPurpose());
    throw new NotFoundError(source);
  });
  await preflightTracking('1234500031', health());
  expect(purposes).toEqual(['recognition']);
  expect(currentLookupPurpose()).toBeUndefined();
});
it('takes a reused number\'s old label as no history, naming no carrier', async () => {
  vi.useFakeTimers({ now: new Date('2026-10-20T17:48:00Z'), toFake: ['Date'] });
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockResolvedValue({ status: 'pending', reported_carriers: ['Happy Post'],
    events: [{ time: '2025-12-22T16:10:17Z', description: 'Label generated', stage: 'registered' }] });
  expect(await preflightTracking('1234500024', health())).toEqual({ providers: [{ provider: 'Ship24', outcome: 'no_history' }] });
  expect(takePreflightHistory('Ship24', '1234500024', null)).toBeUndefined();
});
it('takes a stranger\'s delivery a provider matched to a short number as no history, naming no carrier', async () => {
  vi.useFakeTimers({ now: new Date('2026-10-20T17:48:00Z'), toFake: ['Date'] });
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockResolvedValue({ ...history, reported_carriers: ['Example Global Mail'] });
  expect(await preflightTracking('1234024', health())).toEqual({ providers: [{ provider: 'Ship24', outcome: 'no_history' }] });
  expect(takePreflightHistory('Ship24', '1234024', null)).toBeUndefined();
});
it('takes an old delivery in other countries than the reader\'s as no history, for that reader alone', async () => {
  vi.useFakeTimers({ now: new Date('2026-10-20T17:48:00Z'), toFake: ['Date'] });
  const lookup = vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockResolvedValue({ status: 'delivered', reported_carriers: ['USPS'],
    discovered_carrier: 'usps', events: [{ time: '2026-03-02T12:00:00Z', location: 'Nashville, TN, US', description: 'Delivered', stage: 'delivered' }] });
  const service = health();
  expect(await preflightTracking('1234500045', service, undefined, 'FI')).toEqual({ providers: [{ provider: 'Ship24', outcome: 'no_history' }] });
  for (const country of ['US', null]) {
    expect(await preflightTracking('1234500045', service, undefined, country)).toMatchObject({ trackingFound: true, providers: [{ provider: 'Ship24', outcome: 'history' }] });
  }
  expect(lookup).toHaveBeenCalledOnce();
  // Ten digits or fewer are given out again within months: three weeks are long ago.
  lookup.mockResolvedValue({ status: 'delivered', reported_carriers: ['DPD Ireland'], discovered_carrier: 'dpd-ie', destination_country: 'IE',
    events: [{ time: '2026-09-29T11:12:13Z', location: 'Athlone, IE', description: 'Delivered', stage: 'delivered' }] });
  expect(await preflightTracking('123400018', service, undefined, 'CA')).toEqual({ providers: [{ provider: 'Ship24', outcome: 'no_history' }] });
  expect(await preflightTracking('123400018', service, undefined, 'IE')).toMatchObject({ trackingFound: true, carrier: 'dpd-ie' });
  expect(await preflightTracking('12340001812', service, undefined, 'CA')).toMatchObject({ trackingFound: true });
});
it('keeps input requirements actionable without opening the provider circuit', async () => {
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockRejectedValue(new InputRequiredError('Ship24', 'postcode'));
  const service = health();
  expect(await preflightTracking('9876000046', service)).toEqual({ providers: [{ provider: 'Ship24', outcome: 'input_required' }] });
  expect(service.finishTrackingProvider.mock.calls.map((call) => call[2])).toEqual(['not_found']);
  expect(preflightInputNeeded('9876000046')).toEqual({ provider: 'Ship24', field: 'dpdPostcode' });
});
it('answers each reader for their country when the carrier that wants a postcode does not serve it', async () => {
  const lookup = vi.spyOn(UniversalTracker.prototype, 'fetchSource')
    .mockRejectedValue(new InputRequiredError('Ship24', 'postcode', undefined, { carrier: 'mondial-relay' }));
  const service = health();
  const outcome = async (country?: string) => (await preflightTracking('9876000053', service, undefined, country)).providers[0];
  expect(await outcome('BR')).toEqual({ provider: 'Ship24', outcome: 'no_history' });
  expect(await outcome('FR')).toEqual({ provider: 'Ship24', outcome: 'input_required' });
  expect(await outcome()).toEqual({ provider: 'Ship24', outcome: 'input_required' });
  expect(lookup).toHaveBeenCalledOnce();
  expect(preflightInputNeeded('9876000053', 'BR')).toBeUndefined();
  expect(preflightInputNeeded('9876000053', 'IT')).toEqual({ provider: 'Ship24', field: 'dpdPostcode' });
  expect(preflightInputNeeded('9876000053')).toEqual({ provider: 'Ship24', field: 'dpdPostcode' });
});
it('takes a refused number as no history and keeps the provider circuit closed', async () => {
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async (source) => {
    throw new InvalidInputError(source, `Invalid ${source} tracking number`);
  });
  const service = health();
  // The reader is told the number has no history yet, not that the check failed and will be retried.
  expect(await preflightTracking('9876000061', service)).toEqual({ providers: [{ provider: 'Ship24', outcome: 'no_history' }] });
  expect(service.finishTrackingProvider.mock.calls.map((call) => call[2])).toEqual(['not_found']);
});
it('ends a provider\'s run of failures on its answer without history, not on a busy reply', async () => {
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockRejectedValueOnce(new IndeterminateError('Ship24', 'Ship24 is busy'))
    .mockRejectedValueOnce(new IndeterminateError('Ship24', 'Ship24 lists no history', { reason: 'no_history' }));
  const service = health();
  for (const number of ['9876000079', '9876000087']) {
    expect(await preflightTracking(number, service)).toEqual({ providers: [{ provider: 'Ship24', outcome: 'no_history' }] });
  }
  expect(service.finishTrackingProvider.mock.calls.map((call) => call[2])).toEqual(['unanswered', 'not_found']);
});
it('keeps a provider\'s answer that it has nothing for the number, once, for a lookup that sends the number alone', async () => {
  vi.useFakeTimers({ now: new Date('2026-10-20T17:48:00Z'), toFake: ['Date'] });
  const miss = new NotFoundError('Ship24');
  const lookup = vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockRejectedValue(miss);
  await preflightTracking('1234500062', health());
  expect(takePreflightMiss('17TRACK', '1234500062', null)).toBeUndefined();
  expect(takePreflightMiss('Ship24', '1234500062', '8000', null, null)).toBeUndefined();
  expect(takePreflightMiss('Ship24', '1234500062', null, null, 'dhl')).toBeUndefined();
  expect(takePreflightMiss('Ship24', '1234500062', null, null, null)).toBe(miss);
  expect(takePreflightMiss('Ship24', '1234500062', null, null, null)).toBeUndefined();
  await preflightTracking('1234500079', health());
  vi.setSystemTime(new Date('2026-10-20T17:53:00Z'));
  expect(takePreflightMiss('Ship24', '1234500079', null)).toBeUndefined();
  // A provider that was busy, down or wants a postcode gave no such answer.
  for (const [number, error] of [['1234500086', new IndeterminateError('Ship24', 'Busy')], ['1234500093', new UpstreamNetworkError('Ship24', new Error('refused'))],
    ['9876000060', new InputRequiredError('Ship24', 'postcode')]] as const) {
    lookup.mockRejectedValue(error);
    await preflightTracking(number, health());
    expect(takePreflightMiss('Ship24', number, null)).toBeUndefined();
  }
});
it('asks Ship24 while the setting allows it, and nobody once it does not', async () => {
  const lookup = vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockRejectedValue(new NotFoundError('Ship24'));
  vi.stubEnv('TRACKING_UNIVERSAL_PROVIDERS', 'ship24');
  expect(await preflightTracking('1234500501', health())).toEqual({ providers: [{ provider: 'Ship24', outcome: 'no_history' }] });
  const service = health();
  for (const [setting, number] of [['17track', '1234500502'], ['none', '1234500519']]) {
    vi.stubEnv('TRACKING_UNIVERSAL_PROVIDERS', setting);
    expect(await preflightTracking(number!, service)).toEqual({ providers: [] });
  }
  expect(service.acquireTrackingProvider).not.toHaveBeenCalled();
  expect(lookup).toHaveBeenCalledTimes(1);
});
it('takes a postcode request for a number no carrier issues in that shape as no history', async () => {
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockRejectedValue(new InputRequiredError('Ship24', 'postcode'));
  expect(await preflightTracking('NOSHAPE42', health())).toEqual({ providers: [{ provider: 'Ship24', outcome: 'no_history' }] });
  expect(preflightInputNeeded('NOSHAPE42')).toBeUndefined();
});
it('distinguishes service failures and shared cooldowns from an empty answer', async () => {
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockRejectedValue(new RateLimitedError('Ship24'));
  const service = health(); service.acquireTrackingProvider.mockResolvedValueOnce({ token: null, retry_at: '2026-10-05T12:00:00Z' });
  expect(await preflightTracking('1234500002', service)).toEqual({ providers: [{ provider: 'Ship24', outcome: 'deferred' }] });
  expect(await preflightTracking('1234500020', service)).toEqual({ providers: [{ provider: 'Ship24', outcome: 'unavailable' }] });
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
  await vi.waitFor(() => expect(lookup).toHaveBeenCalledOnce());
  controller.abort();
  await expect(result).rejects.toThrow();
  await vi.waitFor(() => expect(service.finishTrackingProvider).toHaveBeenCalledOnce());
  // No answer came: the provider's run of failures neither grows nor ends.
  expect(service.finishTrackingProvider.mock.calls.map((call) => call[2])).toEqual(['unanswered']);
  expect(takePreflightHistory('Ship24', '1234500099', null)).toBeUndefined();
});

it('names the carrier of a dated history', async () => {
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
it('names no forwarder whose waybill is one letter slip away, which nobody has asked yet', async () => {
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockResolvedValue({ ...history, discovered_carrier: 'yusuda', reported_carriers: ['Yusuda'] });
  expect((await preflightTracking('SYD9999999970YQ', health())).carrier).toBe('yusuda');
  const answer = await preflightTracking('YD9999999970YQ', health());
  expect(answer.trackingFound).toBe(true);
  expect(answer.carrier).toBeUndefined();
});
it('sends the provider no country hint and no carrier', async () => {
  const lookup = vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockResolvedValue(history);
  await preflightTracking('1234500301', health());
  expect(lookup).toHaveBeenCalledExactlyOnceWith('Ship24', '1234500301', expect.any(Number), null, null, expect.any(AbortSignal), null, null);
});

it('cancels a lookup nobody waits for any more without recording it as a failed one', async () => {
  telemetry.lookup.mockClear();
  // Like the scraper's runner, the lookup is recorded to the tracker's telemetry once it ends, cancelled or not.
  const lookup = vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation(async function (this: UniversalTracker, source, _number, _timeout, _postcode, _zone, signal) {
    const record = (outcome: 'ok' | 'error') => this.options.environment?.recorder?.lookup({ carrier: source, finalStep: 'api', outcome,
      errorType: outcome === 'error' ? 'AbortError' : null, durationMs: 0, attempts: 1 });
    if (lookup.mock.calls.length === 1) { record('ok'); return history; }
    try {
      return await new Promise<never>((_resolve, reject) => {
        signal!.addEventListener('abort', () => reject(signal!.reason), { once: true });
      });
    } catch (error) { record('error'); throw error; }
  });
  await preflightTracking('1234500401', health());
  const service = health(); const controller = new AbortController();
  const abandoned = preflightTracking('1234500418', service, controller.signal);
  await vi.waitFor(() => expect(lookup).toHaveBeenCalledTimes(2));
  controller.abort();
  await expect(abandoned).rejects.toThrow();
  await vi.waitFor(() => expect(service.finishTrackingProvider).toHaveBeenCalledOnce());
  expect(telemetry.lookup.mock.calls.map(([record]) => [record.carrier, record.outcome])).toEqual([['Ship24', 'ok']]);
});

it('takes a provider its own short wait cut off as unanswered, without counting a failure against it', async () => {
  vi.useFakeTimers();
  // A lookup stops with the time it was given and reports a network failure, as one that could not connect does.
  vi.spyOn(UniversalTracker.prototype, 'fetchSource').mockImplementation((_source, number) => new Promise((_resolve, reject) => {
    setTimeout(() => reject(new UpstreamNetworkError('Ship24', new Error('refused'))), number === '1234500406' ? 300 : 7_995);
  }));
  const service = health();
  for (const [number, ms] of [['1234500406', 300], ['1234500414', 7_995]] as const) {
    const answer = preflightTracking(number, service);
    await vi.advanceTimersByTimeAsync(ms);
    expect(await answer).toEqual({ providers: [{ provider: 'Ship24', outcome: 'unavailable' }] });
  }
  expect(service.finishTrackingProvider.mock.calls.map((call) => call[2])).toEqual(['transport', 'unanswered']);
});
