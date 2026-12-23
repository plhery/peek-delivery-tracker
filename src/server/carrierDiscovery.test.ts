import { beforeEach, expect, it, vi } from 'vitest';
import { detectCarrierMatch, IndeterminateError, MAX_RECOGNITIONS, recognitionCandidates, type RecognitionCandidate, type RecognitionOptions } from 'universal-parcel-scraper';
import { detectCarrier } from './carrierDetection';
import { SupabaseServiceClient } from './supabase';
import { lastResort } from './trackingRouting';

type Candidates = (number: string, options?: RecognitionOptions) => RecognitionCandidate[];
const mocks = vi.hoisted(() => ({ http: vi.fn(), browser: vi.fn(), candidates: undefined as ((original: Candidates) => Candidates) | undefined }));
// A test can stand in for the scraper's candidates.
vi.mock(import('universal-parcel-scraper'), async (importOriginal) => {
  const scraper = await importOriginal();
  return { ...scraper, recognitionCandidates: (number: string, options?: RecognitionOptions) =>
    (mocks.candidates?.(scraper.recognitionCandidates) ?? scraper.recognitionCandidates)(number, options) };
});
vi.mock('./adapterRegistry', () => ({ createAdapterRegistry: () => ({ for: (carrier: string) => ({
  recognize: (number: string, context: unknown) => mocks.http(carrier, number, context),
}) }) }));
vi.mock('./browserRecognition', () => ({ BROWSER_RECOGNITION_BUDGET_MS: 20_000, MAX_BROWSER_RECOGNITIONS: 2,
  browserRecognitionSlotToSpare: () => true, recognizeBrowser: (...args: unknown[]) => mocks.browser(...args) }));
beforeEach(() => {
  vi.unstubAllEnvs();
  mocks.candidates = undefined;
  mocks.http.mockReset().mockResolvedValue({ known: false });
  mocks.browser.mockReset().mockResolvedValue({ known: true, lastActivityAt: new Date().toISOString() });
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
});

// Twelve digits whose GLS and Japan Post checks hold, so GLS's networks and Japan Post are asked too and a
// second batch is left, and FedEx's: the scraper ranks FedEx first.
const FEDEX_NUMBER = '100000001010';
const httpBatches = () => recognitionCandidates(FEDEX_NUMBER).filter((candidate) => !lastResort(candidate))
  .slice(0, 2 * MAX_RECOGNITIONS).map(({ carrier }) => carrier);
/** The last resorts, asked once all the others have missed the number. */
const outsideBatch = () => recognitionCandidates(FEDEX_NUMBER).filter(lastResort).slice(0, MAX_RECOGNITIONS).map(({ carrier }) => carrier);
/** Detection without the answers an earlier test left in its cache. */
async function freshDetection() {
  vi.resetModules();
  return (await import('./carrierDetection')).detectCarrier;
}

it('asks FedEx as soon as the first five miss a number that passes its check, and charges the allowance once', async () => {
  const allowance = vi.fn();
  expect(detectCarrierMatch(FEDEX_NUMBER).preferred).toContain('fedex');
  const http = httpBatches();
  expect(http.length, 'the number has a second batch').toBeGreaterThan(MAX_RECOGNITIONS);
  expect(await detectCarrier({ trackingNumber: FEDEX_NUMBER }, allowance)).toEqual({
    trackingNumber: FEDEX_NUMBER, carrier: 'fedex', asked: [...http.slice(0, MAX_RECOGNITIONS), 'fedex'],
  });
  expect(allowance).toHaveBeenCalledOnce();
  expect(mocks.http).toHaveBeenCalledWith(http[0], FEDEX_NUMBER, expect.objectContaining({ budgetMs: 3_000, signal: expect.any(AbortSignal) }));
  expect(mocks.browser).toHaveBeenCalledWith('fedex', FEDEX_NUMBER, expect.objectContaining({ budgetMs: 20_000 }), undefined);
});

it('asks the next five when FedEx does not know the number either, and FedEx only once', async () => {
  mocks.browser.mockResolvedValue({ known: false });
  const http = httpBatches();
  expect(await (await freshDetection())({ trackingNumber: FEDEX_NUMBER })).toEqual({
    trackingNumber: FEDEX_NUMBER, carrier: 'unknown',
    asked: [...http.slice(0, MAX_RECOGNITIONS), 'fedex', ...http.slice(MAX_RECOGNITIONS), ...outsideBatch()],
  });
  expect(mocks.browser).toHaveBeenCalledOnce();
});

it('asks the last resorts once every other has missed the number, while time is left', async () => {
  // Econt stands for a carrier whose numbers are another's abroad: the scraper offers it last, outside its countries.
  // TNT stands for one only a rule too weak to ask it beside the others offers.
  const econt = { carrier: 'econt', needsInput: null, preferred: false, outsideCountry: true } as RecognitionCandidate;
  const tnt = { carrier: 'tnt', needsInput: null, preferred: false, lastResort: true } as RecognitionCandidate;
  mocks.candidates = (original) => (number, options) => [...original(number, options).filter((candidate) => !lastResort(candidate)),
    ...(options?.phase === 'browser' ? [] : [econt, tnt])];
  mocks.browser.mockResolvedValue({ known: false });
  mocks.http.mockImplementation(async (carrier: string) => ({ known: carrier === 'econt' }));
  const http = httpBatches();
  const log = vi.mocked(console.log);
  expect(await (await freshDetection())({ trackingNumber: FEDEX_NUMBER })).toEqual({
    trackingNumber: FEDEX_NUMBER, carrier: 'econt', asked: [...http.slice(0, MAX_RECOGNITIONS), 'fedex', ...http.slice(MAX_RECOGNITIONS), 'econt', 'tnt'],
  });
  expect(log.mock.calls.map(([line]) => JSON.parse(String(line)) as Record<string, unknown>)
    .find((line) => line.event === 'carrier_recognition')).toMatchObject({ last_resort: true, settled: 'econt' });

  // Not when FedEx knows it, nor past the detection's deadline.
  mocks.browser.mockResolvedValue({ known: true, lastActivityAt: new Date().toISOString() });
  expect((await (await freshDetection())({ trackingNumber: FEDEX_NUMBER })).asked).not.toContain('econt');
  let clock = performance.now();
  mocks.browser.mockReset().mockImplementation(async () => {
    clock += 26_000;
    return { known: false };
  });
  const now = vi.spyOn(performance, 'now').mockImplementation(() => clock);
  try {
    expect((await (await freshDetection())({ trackingNumber: FEDEX_NUMBER })).asked).not.toContain('econt');
  } finally { now.mockRestore(); }
});

it('asks FedEx again with the browser confirmations when its early read found the browsers busy, while time is left', async () => {
  const busy = () => Promise.reject(new Error('Browser recognition is busy'));
  const http = httpBatches();
  mocks.browser.mockImplementationOnce(busy);
  const log = vi.mocked(console.log);
  expect(await (await freshDetection())({ trackingNumber: FEDEX_NUMBER })).toEqual({
    trackingNumber: FEDEX_NUMBER, carrier: 'fedex', asked: [...http.slice(0, MAX_RECOGNITIONS), 'fedex', ...http.slice(MAX_RECOGNITIONS)],
  });
  expect(mocks.browser).toHaveBeenCalledTimes(2);
  expect(mocks.browser).toHaveBeenLastCalledWith('fedex', FEDEX_NUMBER, expect.objectContaining({ budgetMs: expect.any(Number) }), undefined);
  expect(log.mock.calls.map(([line]) => JSON.parse(String(line)) as Record<string, unknown>)
    .find((line) => line.event === 'carrier_recognition')).toMatchObject({ fedex_early: true, fedex_retried: true, settled: 'fedex' });

  // An early read that used the time up is not asked again past the deadline.
  let clock = performance.now();
  mocks.browser.mockReset().mockImplementationOnce(async () => {
    clock += 26_000;
    throw new Error('Browser recognition budget exceeded');
  });
  const now = vi.spyOn(performance, 'now').mockImplementation(() => clock);
  try {
    expect(await (await freshDetection())({ trackingNumber: FEDEX_NUMBER })).toEqual({
      trackingNumber: FEDEX_NUMBER, carrier: 'unknown', asked: [...http.slice(0, MAX_RECOGNITIONS), 'fedex', ...http.slice(MAX_RECOGNITIONS)],
      unanswered: ['fedex', ...http.slice(MAX_RECOGNITIONS)],
    });
    expect(mocks.browser).toHaveBeenCalledOnce();
  } finally { now.mockRestore(); }
});

it('with FEDEX_EARLY_RECOGNITION off, asks FedEx only after both HTTP batches miss', async () => {
  vi.stubEnv('FEDEX_EARLY_RECOGNITION', 'off');
  const http = httpBatches();
  expect(await (await freshDetection())({ trackingNumber: FEDEX_NUMBER })).toEqual({
    trackingNumber: FEDEX_NUMBER, carrier: 'fedex', asked: [...http, 'fedex'],
  });
});

it('reads a number with one underscore inside, as Obibox writes its parcel counter', async () => {
  expect(await detectCarrier({ trackingNumber: 'XPTEST1000000000_1' })).toMatchObject({ trackingNumber: 'XPTEST1000000000_1', carrier: 'obibox' });
  await expect(detectCarrier({ trackingNumber: 'XPTEST_1000000000_1' })).rejects.toThrow('Invalid tracking number');
});

it('reads a NACEX number with its slash, as the add takes it, without asking anyone', async () => {
  expect(await detectCarrier({ trackingNumber: '1234/12345678' })).toEqual({ trackingNumber: '1234/12345678', carrier: 'nacex' });
  expect(mocks.http).not.toHaveBeenCalled();
});

it('can ask a browser-only candidate without an HTTP recognizer', async () => {
  const answer = await detectCarrier({ trackingNumber: '000000000000017' });
  expect(answer.carrier).toBe('fedex');
  expect(mocks.browser).toHaveBeenCalledOnce();
});

it('keeps a successful HTTP confirmation fast', async () => {
  mocks.http.mockImplementation(async (carrier: string) => ({ known: carrier === 'colis-prive' }));
  expect(await detectCarrier({ trackingNumber: '000000000012' })).toMatchObject({ carrier: 'colis-prive' });
  expect(mocks.browser).not.toHaveBeenCalled();
});

it('passes an inconclusive regional error into browser recovery and reports the recovered answer', async () => {
  const error = new IndeterminateError('DHL eCommerce', 'Regional miss', { reason: 'webtrack_not_found' });
  mocks.http.mockRejectedValue(error);
  expect(await detectCarrier({ trackingNumber: '33870000000000011' })).toEqual({
    trackingNumber: '33870000000000011', carrier: 'dhl-ecommerce', asked: ['dhl-ecommerce'],
  });
  expect(mocks.browser).toHaveBeenCalledWith('dhl-ecommerce', '33870000000000011', expect.any(Object), error);
});

it('does not browser-retry a definite miss, and does not settle on an old reused number', async () => {
  expect(await detectCarrier({ trackingNumber: '33870000000000012' })).toMatchObject({ carrier: 'unknown' });
  expect(mocks.browser).not.toHaveBeenCalled();
  mocks.browser.mockResolvedValue({ known: true, lastActivityAt: '2020-01-01T00:00:00Z' });
  expect(await detectCarrier({ trackingNumber: '000000000013' })).toMatchObject({ carrier: 'unknown' });
});

it('stops before browser work when the caller cancels the HTTP check', async () => {
  const controller = new AbortController();
  const client = new SupabaseServiceClient('https://database.example', 'service-key');
  const retain = vi.spyOn(client, 'recordTrackingSupportObservation').mockResolvedValue(undefined);
  mocks.http.mockImplementation(() => { controller.abort(); return Promise.resolve({ known: false }); });
  await expect(detectCarrier({ trackingNumber: '000000000014' }, undefined, controller.signal, client)).rejects.toThrow();
  expect(mocks.browser).not.toHaveBeenCalled();
  expect(retain).not.toHaveBeenCalled();
});
