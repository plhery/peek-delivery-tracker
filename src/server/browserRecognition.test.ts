import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { BrowserRecognition, TrackingContext } from 'universal-parcel-scraper/node';

const lookup = vi.hoisted(() => vi.fn());
const incident = vi.hoisted(() => vi.fn());
vi.mock('./adapterRegistry', () => ({ createAdapterRegistry: () => ({ for: () => ({ recognizeWithBrowser: lookup }) }) }));
vi.mock('./runtime', () => ({ serviceClient: () => ({ trackingProviderIncidentOpen: incident }) }));
let browser: typeof import('./browserRecognition');
const known = (): BrowserRecognition => ({ known: true, lastActivityAt: new Date().toISOString(),
  result: { status: 'in_transit', events: [{ time: new Date().toISOString(), description: 'Sorted' }] } });
beforeEach(async () => {
  vi.resetModules();
  Reflect.deleteProperty(globalThis, Symbol.for('peek.browserRecognition'));
  lookup.mockReset().mockResolvedValue(known());
  incident.mockReset().mockResolvedValue(false);
  browser = await import('./browserRecognition');
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

it.each(['royal-mail', 'parcelforce'])('opens no %s recognition browser while the Royal incident is active, and preserves cached history', async carrier => {
  incident.mockResolvedValue(true);
  await expect(browser.recognizeBrowser(carrier, 'SYNTHETIC0001')).rejects.toThrow('reserved');
  expect(lookup).not.toHaveBeenCalled();
  incident.mockResolvedValue(false);
  const answer = await browser.recognizeBrowser(carrier, 'SYNTHETIC0001');
  incident.mockResolvedValue(true);
  await expect(browser.recognizeBrowser(carrier, 'SYNTHETIC0001')).resolves.toEqual(answer);
  expect(browser.takeBrowserHistory(carrier, 'SYNTHETIC0001')).toEqual(answer.result);
  expect(lookup).toHaveBeenCalledOnce();
});

it('still shares a Royal browser when concurrent incident reads finish together', async () => {
  const replies = await Promise.all([browser.recognizeBrowser('royal-mail', 'SYNTHETIC0001'),
    browser.recognizeBrowser('royal-mail', 'SYNTHETIC0001')]);
  expect(replies[0]).toEqual(replies[1]);
  expect(lookup).toHaveBeenCalledOnce();
});

it('does not open a browser after the incident read used the remaining recognition budget', async () => {
  vi.useFakeTimers();
  incident.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve(false), 10)));
  const result = browser.recognizeBrowser('royal-mail', 'SYNTHETIC0001', { budgetMs: 5 });
  const assertion = expect(result).rejects.toThrow('budget exceeded');
  await vi.advanceTimersByTimeAsync(10);
  await assertion;
  expect(lookup).not.toHaveBeenCalled();
});

it('shares duplicate work and consumes fresh history only once', async () => {
  const [left, right] = await Promise.all([browser.recognizeBrowser('fedex', '000000000001'), browser.recognizeBrowser('fedex', '000000000001')]);
  expect(lookup).toHaveBeenCalledOnce();
  expect(left).toEqual(right);
  // API and background-worker bundles evaluate this module independently.
  vi.resetModules();
  const worker = await import('./browserRecognition');
  expect(worker.takeBrowserHistory('fedex', '000000000001')).toEqual(left.result);
  expect(browser.takeBrowserHistory('fedex', '000000000001')).toBeUndefined();
  await browser.recognizeBrowser('fedex', '000000000001');
  expect(lookup).toHaveBeenCalledOnce();
  expect(browser.takeBrowserHistory('fedex', '000000000002')).toBeUndefined();
});

it('cancels shared browser work only when its final caller cancels, discarding late history', async () => {
  let reply!: (value: BrowserRecognition) => void;
  let signal!: AbortSignal;
  lookup.mockImplementation((_number: string, context: TrackingContext) => {
    signal = context.signal!;
    return new Promise<BrowserRecognition>((resolve) => { reply = resolve; });
  });
  const left = new AbortController();
  const right = new AbortController();
  const first = browser.recognizeBrowser('fedex', '000000000001', { signal: left.signal });
  const second = browser.recognizeBrowser('fedex', '000000000001', { signal: right.signal });
  await Promise.resolve();
  left.abort();
  await expect(first).rejects.toThrow();
  expect(signal.aborted).toBe(false);
  right.abort();
  await expect(second).rejects.toThrow();
  expect(signal.aborted).toBe(true);
  reply(known());
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(browser.takeBrowserHistory('fedex', '000000000001')).toBeUndefined();
});

it('bounds browser concurrency and stops a lookup at the caller deadline', async () => {
  vi.useFakeTimers();
  const signals: AbortSignal[] = [];
  lookup.mockImplementation((_number: string, context: TrackingContext) => {
    signals.push(context.signal!);
    return new Promise((_resolve, reject) => context.signal!.addEventListener('abort', () => reject(context.signal!.reason)));
  });
  const first = browser.recognizeBrowser('fedex', '000000000001', { budgetMs: 10 });
  const second = browser.recognizeBrowser('fedex', '000000000002', { budgetMs: 10 });
  const results = Promise.allSettled([first, second]);
  await expect(browser.recognizeBrowser('fedex', '000000000003')).rejects.toThrow('busy');
  await vi.advanceTimersByTimeAsync(10);
  expect((await results).every((result) => result.status === 'rejected')).toBe(true);
  expect(signals.every((signal) => signal.aborted)).toBe(true);
});

it('holds failures briefly and never consumes stale shipment history', async () => {
  vi.useFakeTimers();
  lookup.mockRejectedValueOnce(new Error('Unavailable'));
  await expect(browser.recognizeBrowser('fedex', '000000000001')).rejects.toThrow('Unavailable');
  await expect(browser.recognizeBrowser('fedex', '000000000001')).rejects.toThrow('cooling down');
  expect(lookup).toHaveBeenCalledOnce();
  await vi.advanceTimersByTimeAsync(30_001);
  lookup.mockResolvedValue({ ...known(), lastActivityAt: '2020-01-01T00:00:00Z' });
  await browser.recognizeBrowser('fedex', '000000000001');
  expect(browser.takeBrowserHistory('fedex', '000000000001')).toBeUndefined();
});


it.each([
  ['2026-11-16T08:30', true],
  ['2026-09-16T12:01', true],
  ['2026-09-16T11:59', false],
  ['2020-01-01T08:00', false],
  ['2026-02-30T08:00', false],
  ['broken', false],
  [undefined, false],
])('checks local-clock history freshness before consuming it: %s', async (lastActivityLocal, fresh) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-16T00:00:00Z'));
  const result = { status: 'in_transit' as const, events: [{ local_time: lastActivityLocal, description: 'Sorted' }] };
  lookup.mockResolvedValue({ known: true, lastActivityAt: null, lastActivityLocal, result });
  await browser.recognizeBrowser('sicepat', 'SYNTHETIC0001');
  expect(browser.takeBrowserHistory('sicepat', 'SYNTHETIC0001')).toEqual(fresh ? result : undefined);
  expect(browser.takeBrowserHistory('sicepat', 'SYNTHETIC0001')).toBeUndefined();
});

it('gives scheduled Onlog, ZTO and Speedy recognition 40 seconds while other carriers keep 20', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  lookup.mockImplementation((_number: string, context: TrackingContext) => new Promise(resolve => {
    expect(context.budgetMs).toBe(40_000);
    setTimeout(() => resolve(known()), 30_000);
  }));
  const result = browser.recognizeBrowser('onlog-express', 'SYNTHETIC0001', { budgetMs: 40_000 });
  await vi.advanceTimersByTimeAsync(30_000);
  await expect(result).resolves.toMatchObject({ known: true });
  expect(browser.browserRecognitionWorkBudget('onlog-express')).toBe(40_000);
  expect(browser.browserRecognitionWorkBudget('zto')).toBe(40_000);
  expect(browser.browserRecognitionWorkBudget('speedy')).toBe(40_000);
  expect(browser.browserRecognitionWorkBudget('australia-post')).toBe(40_000);
  expect(browser.browserRecognitionWorkBudget('dpd-ro')).toBe(40_000);
  expect(browser.browserRecognitionWorkBudget('zto-international')).toBe(20_000);
  expect(browser.browserRecognitionWorkBudget('constructor')).toBe(20_000);
  expect(browser.browserRecognitionWorkBudget('royal-mail')).toBe(20_000);
  expect(browser.browserRecognitionWorkBudget('fedex')).toBe(20_000);
  expect(browser.MAX_BROWSER_RECOGNITIONS).toBe(2);
});

it.each(['preflight-first', 'background-first'])('keeps joined Onlog work when a preflight caller expires: %s', async order => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  let signal!: AbortSignal;
  lookup.mockImplementation((_number: string, context: TrackingContext) => {
    signal = context.signal!;
    expect(context.budgetMs).toBe(40_000);
    return new Promise(resolve => setTimeout(() => resolve(known()), 30_000));
  });
  const short = () => browser.recognizeBrowser('onlog-express', 'SYNTHETIC0001', { budgetMs: 20_000 });
  const long = () => browser.recognizeBrowser('onlog-express', 'SYNTHETIC0001', { budgetMs: 40_000 });
  const [preflight, background] = order === 'preflight-first' ? [short(), long()] : (() => {
    const background = long(); return [short(), background];
  })();
  const expired = expect(preflight).rejects.toThrow('budget exceeded');
  await vi.advanceTimersByTimeAsync(20_000);
  await expired;
  expect(signal.aborted).toBe(false);
  await vi.advanceTimersByTimeAsync(10_000);
  await expect(background).resolves.toMatchObject({ known: true });
  expect(lookup).toHaveBeenCalledOnce();
});

it('keeps Onlog preflight at 20 seconds and aborts a lone caller', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  let signal!: AbortSignal;
  lookup.mockImplementation((_number: string, context: TrackingContext) => {
    signal = context.signal!;
    return new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
  });
  const result = browser.recognizeBrowser('onlog-express', 'SYNTHETIC0001');
  const expired = expect(result).rejects.toThrow('budget exceeded');
  await vi.advanceTimersByTimeAsync(20_000);
  await expired;
  expect(signal.aborted).toBe(true);
});

it('caps a non-Onlog caller at 20 seconds even when given a longer background allowance', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  lookup.mockImplementation((_number: string, context: TrackingContext) => {
    expect(context.budgetMs).toBe(20_000);
    return new Promise((_resolve, reject) => context.signal!.addEventListener('abort', () => reject(context.signal!.reason)));
  });
  const result = browser.recognizeBrowser('sicepat', 'SYNTHETIC0001', { budgetMs: 40_000 });
  const expired = expect(result).rejects.toThrow('budget exceeded');
  await vi.advanceTimersByTimeAsync(20_000);
  await expired;
});

it('aborts extended Onlog work when the last joined caller cancels', async () => {
  let signal!: AbortSignal;
  lookup.mockImplementation((_number: string, context: TrackingContext) => {
    signal = context.signal!;
    return new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
  });
  const left = new AbortController(), right = new AbortController();
  const preflight = browser.recognizeBrowser('onlog-express', 'SYNTHETIC0001', { signal: left.signal });
  const background = browser.recognizeBrowser('onlog-express', 'SYNTHETIC0001', { signal: right.signal, budgetMs: 40_000 });
  await Promise.resolve(); left.abort(); await expect(preflight).rejects.toThrow();
  expect(signal.aborted).toBe(false);
  right.abort(); await expect(background).rejects.toThrow();
  expect(signal.aborted).toBe(true);
  expect(lookup).toHaveBeenCalledOnce();
});
