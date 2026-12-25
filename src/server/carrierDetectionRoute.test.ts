import { NextRequest } from 'next/server';
import { ChallengeError, isValidCpf, recognitionCandidates, type RecognitionOptions } from 'universal-parcel-scraper';
import type { TrackingContext } from 'universal-parcel-scraper/node';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { POST } from '../../app/api/carriers/detect/route';
import { POST as detectWithoutAccount } from '../../app/api/public/detect/route';
import { detectCarrierMatch, MAX_RECOGNITIONS, recognitionAskedCarriers } from '../lib/carriers';
import { preflightTracking } from './trackingPreflight';
import { takePreflightRecognition } from './preflightRecognition';
import * as amazon from './amazonShippingEligibility';
import { SupabaseAuthenticator } from './auth';
import * as metrics from './metrics';
import * as observability from './observability';
import { SupabaseServiceClient } from './supabase';
import { lastResort } from './trackingRouting';

vi.mock('./trackingPreflight', () => ({ preflightTracking: vi.fn().mockResolvedValue(undefined) }));

// The route asks carriers through the adapter registry; no test reaches a carrier.
const recognize = vi.hoisted(() => vi.fn());
vi.mock('./adapterRegistry', () => ({
  createAdapterRegistry: () => ({ for: (carrier: string) => ({
    recognize: (number: string, context: TrackingContext) => recognize(carrier, number, context),
  }) }),
}));

const request = (trackingNumber: unknown, authenticated = true) => POST(new NextRequest('https://delivery.example/api/carriers/detect', {
  method: 'POST', headers: { 'content-type': 'application/json', ...(authenticated ? { Authorization: 'Bearer detection-test' } : {}) },
  body: JSON.stringify({ trackingNumber }),
}), { params: Promise.resolve({}) });
const withoutAccount = (trackingNumber: unknown, ip = '198.51.100.30') => detectWithoutAccount(new NextRequest('https://delivery.example/api/public/detect', {
  method: 'POST', headers: { 'content-type': 'application/json', 'x-real-ip': ip }, body: JSON.stringify({ trackingNumber }),
}), { params: Promise.resolve({}) });
const knows = (...carriers: string[]) => async (carrier: string) => ({ known: carriers.includes(carrier) });
const asked = () => recognize.mock.calls.map(([carrier]) => carrier);

beforeEach(() => {
  vi.mocked(preflightTracking).mockReset().mockResolvedValue(undefined as unknown as Awaited<ReturnType<typeof preflightTracking>>);
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'public-key');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
  vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
  vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 0 });
  vi.spyOn(SupabaseServiceClient.prototype, 'claimAllowanceReport').mockResolvedValue(true);
  vi.spyOn(SupabaseServiceClient.prototype, 'recordTrackingSupportObservation').mockResolvedValue(undefined);
  vi.spyOn(SupabaseServiceClient.prototype, 'savedLongerTrackingNumber').mockResolvedValue(false);
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  recognize.mockReset().mockImplementation(knows());
  vi.spyOn(SupabaseAuthenticator.prototype, 'validate').mockResolvedValue({
    id: '10000000-0000-0000-0000-000000000002', email: null, authenticatedAt: null, sessionId: null,
  });
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllEnvs(); });

// The scraper decides which carriers share the fourteen-digit shape, and in what order;
// these tests need several of them, DPD first for its Swiss depot prefix.
const fourteen = recognitionAskedCarriers('06080000000002');
// When none of the first five knows a number, the next five are asked too.
const bothBatches = (number: string, options?: RecognitionOptions) => recognitionCandidates(number, options)
  .filter((candidate) => !lastResort(candidate)).slice(0, 2 * MAX_RECOGNITIONS).map(({ carrier }) => carrier);
// Then, when no other carrier was left out of those ten, five of the last resorts.
const outsideBatch = (number: string, options?: RecognitionOptions) => {
  const candidates = recognitionCandidates(number, options);
  return candidates.filter((candidate) => !lastResort(candidate)).length > 2 * MAX_RECOGNITIONS ? []
    : candidates.filter(lastResort).slice(0, MAX_RECOGNITIONS).map(({ carrier }) => carrier);
};

// Answers are cached per number for a few minutes, so every test uses its own numbers.

it('uses the device region to order queries, partitions its cache and settles a brand on the region\'s network', async () => {
  const number = '00000000051';
  recognize.mockImplementation(knows('gls-ch', 'gls-de'));
  const detect = (country: string) => POST(new NextRequest('https://delivery.example/api/carriers/detect', {
    method: 'POST', headers: { 'content-type': 'application/json', Authorization: 'Bearer detection-test',
      'cf-connecting-ip': '198.51.100.93', 'cf-ipcountry': 'FR' },
    body: JSON.stringify({ trackingNumber: number, lookupCountryHint: country }),
  }), { params: Promise.resolve({}) });
  const german = await (await detect('DE')).json();
  expect(german.carrier).toBe('gls-de');
  // The answer names the country it ranked the carriers for, which the Add sheet shows.
  expect(german.lookupCountry).toBe('DE');
  expect(german.asked).toEqual(recognitionAskedCarriers(number, { countryHint: 'DE' }));
  expect(german.asked[0]).toBe('gls-de');
  const count = recognize.mock.calls.length;
  const swiss = await (await detect('CH')).json();
  expect(swiss.carrier).toBe('gls-ch');
  expect(swiss.asked[0]).toBe('gls-ch');
  expect(recognize.mock.calls.length).toBeGreaterThan(count);
  const answered = recognize.mock.calls.length;
  await detect('CH');
  expect(recognize).toHaveBeenCalledTimes(answered);
});

it('uses a trusted visitor country for recognition and for whose postcode may be asked, without expanding detection', async () => {
  const number = '00000000000052';
  const response = await POST(new NextRequest('https://delivery.example/api/carriers/detect', {
    method: 'POST', headers: { 'content-type': 'application/json', Authorization: 'Bearer detection-test',
      'cf-connecting-ip': '198.51.100.94', 'cf-ipcountry': 'FR' },
    body: JSON.stringify({ trackingNumber: number, add_recognition_pending: true }),
  }), { params: Promise.resolve({}) });
  expect(response.status).toBe(200);
  const answer = await response.json();
  // The last resorts follow when none of the others knows the number.
  expect(answer.asked).toEqual([...bothBatches(number, { countryHint: 'FR' }), ...outsideBatch(number, { countryHint: 'FR' })]);
  expect(asked()).toEqual(answer.asked);
  expect(preflightTracking).toHaveBeenCalledWith(number, expect.any(SupabaseServiceClient), expect.any(AbortSignal), 'FR');
});

it('refuses an invalid device region before spending recognition resources', async () => {
  const response = await POST(new NextRequest('https://delivery.example/api/carriers/detect', {
    method: 'POST', headers: { 'content-type': 'application/json', Authorization: 'Bearer detection-test' },
    body: JSON.stringify({ trackingNumber: '00000000053', lookupCountryHint: '001' }),
  }), { params: Promise.resolve({}) });
  expect(response.status).toBe(400);
  expect(recognize).not.toHaveBeenCalled();
  expect(SupabaseServiceClient.prototype.claimAccountTracking).not.toHaveBeenCalled();
});

it('asks nobody about a mobile number as dialled in the device region, and refuses it as a placeholder', async () => {
  const detect = (lookupCountryHint: string) => POST(new NextRequest('https://delivery.example/api/carriers/detect', {
    method: 'POST', headers: { 'content-type': 'application/json', Authorization: 'Bearer detection-test' },
    body: JSON.stringify({ trackingNumber: '0981 000 001', lookupCountryHint }),
  }), { params: Promise.resolve({}) });
  const refused = await detect('PY');
  expect(refused.status).toBe(400);
  expect((await refused.json()).error).toMatch('not a real tracking number');
  expect(recognize).not.toHaveBeenCalled();
  expect(preflightTracking).not.toHaveBeenCalled();
  expect(SupabaseServiceClient.prototype.claimAccountTracking).not.toHaveBeenCalled();
  // Dialled elsewhere, the same digits may be a tracking number.
  recognize.mockImplementation(knows());
  expect((await detect('CH')).status).toBe(200);
});

it('asks no universal provider about a CPF typed in Brazil, and the providers about the same digits elsewhere', async () => {
  // A valid CPF, the one ending of 100 whose check digits fit, found here and never written down.
  const cpf = Array.from({ length: 100 }, (_, ending) => `123456789${String(ending).padStart(2, '0')}`).find((number) => isValidCpf(number))!;
  const detect = (lookupCountryHint: string) => POST(new NextRequest('https://delivery.example/api/carriers/detect', {
    method: 'POST', headers: { 'content-type': 'application/json', Authorization: 'Bearer detection-test' },
    body: JSON.stringify({ trackingNumber: cpf, lookupCountryHint }),
  }), { params: Promise.resolve({}) });
  expect((await detect('BR')).status).toBe(200);
  expect(preflightTracking).not.toHaveBeenCalled();
  expect((await detect('FR')).status).toBe(200);
  expect(preflightTracking).toHaveBeenCalledWith(cpf, expect.any(SupabaseServiceClient), expect.any(AbortSignal), 'FR');
});

it("refuses a placeholder and asks nobody about it, Amazon's tracker included", async () => {
  const amazonCheck = vi.spyOn(amazon, 'checkAmazonShipping').mockResolvedValue('available');
  for (const trackingNumber of ['UK1234567890', 'TBA123456789012']) {
    const refused = await request(trackingNumber);
    expect(refused.status).toBe(400);
    expect((await refused.json()).error).toMatch('not a real tracking number');
  }
  expect(amazonCheck).not.toHaveBeenCalled();
  expect(recognize).not.toHaveBeenCalled();
});

it('returns the one carrier that knows an ambiguous number', async () => {
  recognize.mockImplementation(knows('dpd'));
  const response = await request('0608 0000 0000 02');
  expect(response.status).toBe(200);
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(await response.json()).toEqual({ trackingNumber: '06080000000002', carrier: 'dpd', asked: fourteen });
  // Every carrier that can answer is asked at once, number evidence first.
  expect(asked()).toEqual(fourteen);
  expect(fourteen.length, 'several carriers share the shape').toBeGreaterThan(1);
  expect(fourteen[0]).toBe('dpd');
});

it('detects with the number as typed, whose dash tells an R+L PRO number, and asks the carrier about the number itself', async () => {
  recognize.mockImplementation(knows('rl-carriers'));
  const typed = (trackingNumber: string, typedNumber?: string) => POST(new NextRequest('https://delivery.example/api/carriers/detect', {
    method: 'POST', headers: { 'content-type': 'application/json', Authorization: 'Bearer detection-test' },
    body: JSON.stringify({ trackingNumber, ...(typedNumber ? { typedNumber } : {}) }),
  }), { params: Promise.resolve({}) });
  await expect((await typed('314159265', '31415926-5')).json())
    .resolves.toEqual({ trackingNumber: '314159265', carrier: 'rl-carriers', asked: ['rl-carriers'] });
  expect(recognize.mock.calls.map(([carrier, number]) => [carrier, number])).toEqual([['rl-carriers', '314159265']]);
  // The bare digits fit only the rules of carriers outside the country, and a typed form of another number is not read.
  recognize.mockClear();
  await expect((await typed('314159265')).json()).resolves.toMatchObject({ trackingNumber: '314159265', carrier: 'unknown' });
  await expect((await typed('314159265', '31415926-4')).json()).resolves.toMatchObject({ trackingNumber: '314159265', carrier: 'unknown' });
  expect(asked()).toEqual(outsideBatch('314159265'));
  expect(asked()).not.toContain('rl-carriers');
});

it('offers a carrier that needs a postcode so the sheet can ask for it', async () => {
  // Both GLS networks answer from one overview: the more common one is returned.
  recognize.mockImplementation(knows('gls-ch', 'gls-de'));
  expect(await (await request('12345678901')).json()).toMatchObject({ trackingNumber: '12345678901', carrier: 'gls-de' });
});

it.each([
  ['RR123456785FI', 'posti', ['posti', 'chronopost']],
  ['RA123456785IR', 'chronopost', ['chronopost']],
  ['33879999999999980', 'dhl-ecommerce', ['dhl-ecommerce']],
])('confirms a direct carrier for %s instead of returning the generic shape', async (number, carrier, candidates) => {
  recognize.mockImplementation(knows(carrier as string));
  expect(await (await request(number)).json()).toEqual({ trackingNumber: number, carrier, asked: candidates });
  expect(asked()).toEqual(candidates);
});

it('keeps a generic postal number unconfirmed when no direct carrier knows it', async () => {
  expect(await (await request('CE123456785FI')).json()).toEqual({
    trackingNumber: 'CE123456785FI', carrier: 'unknown', asked: ['posti', 'chronopost'],
  });
});

it('retains an unresolved signed-in submission without creating a parcel', async () => {
  const response = await request('0000 0000 41');
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ trackingNumber: '0000000041', carrier: 'unknown' });
  expect(SupabaseServiceClient.prototype.recordTrackingSupportObservation).toHaveBeenCalledExactlyOnceWith(
    '0000000041', expect.objectContaining({ reasons: ['ambiguous_shape', 'recognition_unknown'] }),
    { outcome: 'detection_unknown' }, expect.any(Date), expect.stringMatching(/^detection:/),
  );
});

it('does not retain the start of a number the account saved', async () => {
  const saved = vi.mocked(SupabaseServiceClient.prototype.savedLongerTrackingNumber).mockResolvedValue(true);
  const response = await request('0000000046');
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ trackingNumber: '0000000046', carrier: 'unknown' });
  expect(saved).toHaveBeenCalledExactlyOnceWith('10000000-0000-0000-0000-000000000002', '0000000046');
  expect(SupabaseServiceClient.prototype.recordTrackingSupportObservation).not.toHaveBeenCalled();
});

it('does not retain a number the client says starts one the device follows', async () => {
  vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  const response = await detectWithoutAccount(new NextRequest('https://delivery.example/api/public/detect', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-real-ip': '198.51.100.72' },
    body: JSON.stringify({ trackingNumber: '0000000047', prefixOfSaved: true }),
  }), { params: Promise.resolve({}) });
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ trackingNumber: '0000000047', carrier: 'unknown' });
  expect(SupabaseServiceClient.prototype.recordTrackingSupportObservation).not.toHaveBeenCalled();
});

it('retains unresolved public submissions even when the detection answer is cached', async () => {
  const claim = vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  const retain = vi.mocked(SupabaseServiceClient.prototype.recordTrackingSupportObservation);
  for (let index = 0; index < 2; index += 1) {
    const response = await withoutAccount('0000000042', '198.51.100.70');
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ carrier: 'unknown' });
  }
  expect(claim).toHaveBeenCalledOnce();
  expect(retain).toHaveBeenCalledTimes(2);
  expect(retain.mock.calls[0][4]).not.toBe(retain.mock.calls[1][4]);
});

it('does not retain confirmed, invalid or refused detections', async () => {
  const retain = vi.mocked(SupabaseServiceClient.prototype.recordTrackingSupportObservation);
  const confirmed = '1Z0000000012345670';
  expect(detectCarrierMatch(confirmed), 'a UPS number its shape and check digit confirm').toMatchObject({ carrier: 'ups', confidence: 'high' });
  expect((await request(confirmed)).status).toBe(200);
  expect((await request('invalid!')).status).toBe(400);
  expect((await request('0000000043', false)).status).toBe(401);
  vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance').mockResolvedValue({ allowed: false, scope: 'bucket', overallUsed: 1 });
  expect((await withoutAccount('0000000044', '198.51.100.71')).status).toBe(429);
  expect(retain).not.toHaveBeenCalled();
});

it('returns the unknown answer when retaining its number fails', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.mocked(SupabaseServiceClient.prototype.recordTrackingSupportObservation).mockRejectedValue(new Error('database unavailable'));
  const response = await request('0000000045');
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ carrier: 'unknown' });
});

it('lets the user choose between unrelated carriers that both know the number', async () => {
  recognize.mockImplementation(knows('dpd', 'hermes-de'));
  expect(await (await request('12345678901231')).json()).toEqual({
    trackingNumber: '12345678901231', carrier: 'unknown',
    recognized: asked().filter((carrier) => carrier === 'dpd' || carrier === 'hermes-de'), asked: asked(),
  });
  // A choice ends the asking with the first five.
  expect(asked()).toEqual(recognitionAskedCarriers('12345678901231'));
});

it('ignores an answer about an old parcel that reused the number', async () => {
  // DPD knows the number from an old parcel; another carrier asked knows the current one.
  const current = fourteen.filter((carrier) => carrier !== 'dpd').at(-1);
  expect(fourteen).toContain('dpd');
  expect(current).toBeDefined();
  recognize.mockImplementation(async (carrier: string) => ({ known: carrier === 'dpd' || carrier === current,
    lastActivityAt: carrier === 'dpd' ? '2026-01-01T00:00:00Z' : null }));
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-09-10T12:00:00Z') });
  try {
    expect(await (await request('06080000000019')).json()).toEqual({ trackingNumber: '06080000000019', carrier: current, asked: fourteen });
  } finally { vi.useRealTimers(); }
});

it('answers unknown when no carrier knows the number or one fails, and asks again after a failure', async () => {
  recognize.mockImplementation(async (carrier: string) => {
    if (carrier === 'dpd') throw new Error('guest API unreachable');
    return { known: false };
  });
  // The sheet tells a carrier that could not answer from one that said no.
  expect(await (await request('06080000000027')).json()).toEqual({
    trackingNumber: '06080000000027', carrier: 'unknown', asked: bothBatches('06080000000027'), unanswered: ['dpd'],
  });
  recognize.mockClear();
  // A carrier that could not answer is asked again on the next focus-out.
  await request('06080000000027');
  expect(asked()).toEqual(bothBatches('06080000000027'));
  // A complete answer is reused.
  recognize.mockReset().mockImplementation(knows());
  expect(await (await request('06080000000035')).json()).toEqual({ trackingNumber: '06080000000035', carrier: 'unknown', asked: bothBatches('06080000000035') });
  await request('06080000000035');
  expect(asked()).toEqual(bothBatches('06080000000035'));
});

it('logs why each carrier could not answer: its error, or an error that is not a carrier\'s', async () => {
  const number = '06080000000050';
  const [challenged, faulty] = recognitionAskedCarriers(number);
  expect(faulty, 'two carriers are asked about the number').toBeDefined();
  recognize.mockImplementation(async (carrier: string) => {
    if (carrier === challenged) throw new ChallengeError('Carrier', 'Turned away', { reason: 'http_403' });
    if (carrier === faulty) throw new TypeError('Unexpected reply');
    return { known: false };
  });
  const logged = vi.spyOn(observability, 'logOperationalEvent');
  await request(number);
  expect(logged).toHaveBeenCalledWith('carrier_recognition', expect.objectContaining({
    unanswered_carriers: `${challenged},${faulty}`, unanswered_failures: `${challenged}:challenge:http_403,${faulty}:TypeError`,
  }));
});

it("keeps each carrier's answer for the saved parcel's first check, and nothing from a carrier that failed", async () => {
  const number = '06080000000126';
  recognize.mockImplementation(async (carrier: string) => {
    if (carrier === 'dpd') throw new Error('guest API unreachable');
    return { known: false };
  });
  await request(number);
  const answered = bothBatches(number).filter((carrier) => carrier !== 'dpd');
  expect(answered.length).toBeGreaterThan(0);
  expect(takePreflightRecognition('dpd', number)).toBeUndefined();
  for (const carrier of answered) expect(takePreflightRecognition(carrier, number)).toEqual({ known: false });
  // The check takes each answer once.
  expect(takePreflightRecognition(answered[0]!, number)).toBeUndefined();
});

it("asks the carrier whose page the number was typed on first, and alone about a number no carrier's shape takes", async () => {
  vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  const hinted = (trackingNumber: string, carrierHint: string) => detectWithoutAccount(new NextRequest('https://delivery.example/api/public/detect', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-real-ip': '198.51.100.96' }, body: JSON.stringify({ trackingNumber, carrierHint }),
  }), { params: Promise.resolve({}) });
  recognize.mockImplementation(knows('mtscn'));
  expect(await (await hinted('T12345ZYN', 'mtscn')).json()).toMatchObject({ trackingNumber: 'T12345ZYN', carrier: 'mtscn', asked: ['mtscn'] });
  expect(asked()).toEqual(['mtscn']);
  // Among the carriers a shared shape offers, it goes first.
  recognize.mockReset().mockImplementation(knows());
  const last = bothBatches('06080000000043').at(-1)!;
  await hinted('06080000000043', last);
  expect(asked()[0]).toBe(last);
  expect(asked()).toHaveLength(bothBatches('06080000000043').length);
  // A carrier outside the catalog is no hint: nobody is asked about a number no shape takes.
  recognize.mockClear();
  expect((await hinted('T12346ZYN', 'nobody')).status).toBe(200);
  expect(asked()).toEqual([]);
});

it('asks the next five carriers only when none of the first five knows the number', async () => {
  // The carrier the scraper ranks sixth: SEUR, for many fourteen-digit numbers outside Spain and Portugal.
  const number = '12345678901262';
  const candidates = bothBatches(number);
  const sixth = candidates[MAX_RECOGNITIONS];
  expect(sixth, 'more than five carriers can be asked about the number').toBeDefined();
  recognize.mockImplementation(knows(sixth));
  const logged = vi.spyOn(observability, 'logOperationalEvent');
  expect(await (await request(number)).json()).toEqual({ trackingNumber: number, carrier: sixth, asked: candidates });
  expect(asked()).toEqual(candidates);
  // The line names the number and the carriers asked, in order.
  expect(logged).toHaveBeenCalledWith('carrier_recognition', expect.objectContaining({
    tracking_number: number, asked: candidates.length, asked_carriers: candidates.join(','), second_batch: true, unanswered_carriers: '',
  }));
  // Each batch has three seconds of its own.
  expect(recognize.mock.calls.map(([, , context]) => context.budgetMs)).toEqual(candidates.map(() => 3_000));

  // One of the first five that knows the number ends the asking there.
  recognize.mockClear();
  logged.mockClear();
  const settled = '12345678901270';
  const [first] = recognitionAskedCarriers(settled);
  recognize.mockImplementation(knows(first, ...bothBatches(settled).slice(MAX_RECOGNITIONS)));
  expect(await (await request(settled)).json()).toEqual({ trackingNumber: settled, carrier: first, asked: recognitionAskedCarriers(settled) });
  expect(asked()).toEqual(recognitionAskedCarriers(settled));
  expect(logged).toHaveBeenCalledWith('carrier_recognition', expect.objectContaining({ asked_carriers: recognitionAskedCarriers(settled).join(','), second_batch: false }));
});

it('gives the next five only what is left of the route\'s time, and asks them again once none was left', async () => {
  // A slow allowance claim spends the route's time: its 25 seconds start before it.
  let now = 0;
  let claiming = 24_990;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  vi.mocked(SupabaseServiceClient.prototype.claimAccountTracking).mockImplementation(async () => {
    now += claiming;
    return { allowed: true, scope: null, overallUsed: 0 };
  });
  const number = '12345678901288';
  const [first, next] = [recognitionAskedCarriers(number), bothBatches(number).slice(MAX_RECOGNITIONS)];
  expect(next.length).toBeGreaterThan(0);
  // The first five answer at once; the next five stop only when their budget ends.
  recognize.mockImplementation(async (carrier: string, _number: string, context: TrackingContext) => {
    if (first.includes(carrier)) return { known: false };
    return await new Promise((_resolve, reject) => context.signal?.addEventListener('abort', () => reject(new Error('cancelled'))));
  });
  const logged = vi.spyOn(observability, 'logOperationalEvent');
  expect(await (await request(number)).json()).toEqual({ trackingNumber: number, carrier: 'unknown', asked: [...first, ...next], unanswered: next });
  expect(recognize.mock.calls.filter(([carrier]) => next.includes(carrier)).map(([, , context]) => context.budgetMs))
    .toEqual(next.map(() => 10));
  // Their errors came once their time had run out: the line says they timed out.
  expect(logged).toHaveBeenCalledWith('carrier_recognition', expect.objectContaining({
    unanswered_failures: next.map((carrier) => `${carrier}:timeout`).join(','),
  }));

  // Past the deadline they are not asked and go unanswered, so the next focus-out asks again.
  claiming = 30_000;
  recognize.mockReset().mockImplementation(knows());
  const late = '12345678901296';
  expect(await (await request(late)).json()).toEqual({
    trackingNumber: late, carrier: 'unknown', asked: bothBatches(late), unanswered: bothBatches(late).slice(MAX_RECOGNITIONS),
  });
  expect(asked()).toEqual(recognitionAskedCarriers(late));
  await request(late);
  expect(asked()).toEqual([...recognitionAskedCarriers(late), ...recognitionAskedCarriers(late)]);
});

it('does not ask carriers for selected shapes, formats without candidates or unauthenticated callers', async () => {
  expect((await request('06080000000043', false)).status).toBe(401);
  expect((await request('bad input!')).status).toBe(400);
  expect(await (await request('1Z999AA10123456784')).json()).toMatchObject({ carrier: 'ups' });
  expect(await (await request('ZZUNMATCHED0001')).json()).toMatchObject({ carrier: 'unknown' });
  // SEUR reuses its seven-digit expedition numbers, so recognition never asks about one.
  expect(recognitionAskedCarriers('9900002')).not.toContain('seur');
  expect(recognize).not.toHaveBeenCalled();
});

// The scraper names the carriers asked about each shape; the route asks them all and returns the one that knows it.
it.each([
  ['123456789012', 'brt'],
  ['12345678901243', 'dpd-de'],
  ['1000000000000001', 'tnt'],
  // Correos Express is asked only when the GS1 check digit adds up.
  ['1000000000000007', 'correos-express'],
  ['1000000000000000000001', 'austrian-post'],
])('recognizes newly supported %s shapes only through carrier answers', async (number, carrier) => {
  const candidates = recognitionAskedCarriers(number);
  expect(detectCarrierMatch(number).carrier, 'the shape alone names no carrier').toBe('unknown');
  expect(candidates, `${carrier} is asked about ${number}`).toContain(carrier);
  recognize.mockImplementation(knows(carrier));
  expect(await (await request(number)).json()).toEqual({ trackingNumber: number, carrier, asked: candidates });
  expect(asked()).toEqual(candidates);
});

// Poczta Polska's barcodes under its own GS1 prefix: newer scrapers name it from the shape, older ones ask it.
it('names Poczta Polska for a barcode under its own GS1 prefix', async () => {
  const number = '00159007731234567899';
  recognize.mockImplementation(knows('poczta-polska'));
  expect(await (await request(number)).json()).toMatchObject({ trackingNumber: number, carrier: 'poczta-polska' });
  if (detectCarrierMatch(number).confidence !== 'high') expect(asked()).toContain('poczta-polska');
});

it('keeps unrelated Colis Privé and DHL eCommerce answers ambiguous', async () => {
  // Twelve digits and a French postcode, which opens Colis Privé's page.
  const number = '12345678901275001';
  recognize.mockImplementation(knows('colis-prive', 'dhl-ecommerce'));
  expect(await (await request(number)).json()).toEqual({ trackingNumber: number, carrier: 'unknown',
    recognized: ['colis-prive', 'dhl-ecommerce'], asked: recognitionAskedCarriers(number) });
});

it.each(['06080000000076', '19999999999980', '12345678909', '1234567890', '12345678'])('asks the carriers the Add sheets name for %s, then the next five and the last resorts', async (number) => {
  const response = await (await request(number)).json();
  const named = recognitionAskedCarriers(number);
  expect(asked().slice(0, named.length)).toEqual(named);
  expect(asked()).toEqual([...bothBatches(number), ...outsideBatch(number)]);
  expect(response.asked ?? []).toEqual([...bothBatches(number), ...outsideBatch(number)]);
});

it('counts served detections by confidence, including a recognized carrier', async () => {
  const { metricsText } = await import('./metrics');
  // A new series reads 0 until a scrape has shown it; the second scrape carries its count.
  const served = async (result: string) => { await metricsText(); return Number(new RegExp(`carrier_detection_total\\{result="${result}"\\} (\\d+)`).exec(await metricsText())?.[1] ?? 0); };
  const unverified = detectCarrierMatch('06080000000050').confidence;
  expect(unverified).not.toBe('high');
  const [high, other] = [await served('high'), await served(unverified)];
  await request('1Z999AA10123456784');
  recognize.mockImplementation(knows('dpd'));
  await request('06080000000050');
  recognize.mockImplementation(knows());
  await request('06080000000068');
  expect(await served('high')).toBe(high + 2);
  expect(await served(unverified)).toBe(other + 1);
});

it('answers the front door without a session, the same way, within a limit per client', async () => {
  const authenticate = vi.mocked(SupabaseAuthenticator.prototype.validate);
  vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  const counted = vi.spyOn(metrics, 'recordPublicDetection');
  recognize.mockImplementation(knows('dpd'));
  const response = await withoutAccount('0608 0000 0000 92');
  expect(response.status).toBe(200);
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(await response.json()).toEqual({ trackingNumber: '06080000000092', carrier: 'dpd', asked: fourteen });
  // One implementation serves both routes: in this process they even share its answers.
  recognize.mockClear();
  expect(await (await request('06080000000092')).json()).toMatchObject({ carrier: 'dpd' });
  expect(recognize).not.toHaveBeenCalled();
  expect((await withoutAccount('bad input!')).status).toBe(400);
  expect(authenticate).toHaveBeenCalledOnce();

  for (let index = 2; index < 20; index += 1) expect((await withoutAccount('1Z999AA10123456784')).status).toBe(200);
  const refused = await withoutAccount('1Z999AA10123456784');
  expect(refused.status).toBe(429);
  expect(refused.headers.get('retry-after')).toBeTruthy();
  expect(counted).toHaveBeenLastCalledWith('limited_burst');
  expect((await withoutAccount('1Z999AA10123456784', '198.51.100.31')).status).toBe(200);
});

it('suggests at the front door a carrier that cannot be asked without the postcode, when nobody knows the number', async () => {
  vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  const detect = async (trackingNumber: string, lookupCountryHint: string) => (await detectWithoutAccount(new NextRequest('https://delivery.example/api/public/detect', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-real-ip': '198.51.100.32' }, body: JSON.stringify({ trackingNumber, lookupCountryHint }),
  }), { params: Promise.resolve({}) })).json();
  // An 8-digit shipment fits Mondial Relay, which recognition cannot ask without the recipient's postcode.
  expect(await detect('12345670', 'FR')).toMatchObject({ carrier: 'unknown', inputSuggested: { carrier: 'mondial-relay', field: 'dpdPostcode' }, lookupCountry: 'FR' });
  // Not from a country the carrier does not serve, nor once a tracking service has the number's history.
  expect(await detect('12345671', 'DE')).not.toHaveProperty('inputSuggested');
  vi.mocked(preflightTracking).mockResolvedValue({ trackingFound: true, providers: [{ provider: 'Ship24', outcome: 'history' }] });
  const found = await detect('12345672', 'FR');
  expect(found).toMatchObject({ carrier: 'unknown', trackingFound: true });
  expect(found).not.toHaveProperty('inputSuggested');
});

it('suggests the phone digits a number nobody knows may be shown with only to the apps that ask for them', async () => {
  vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  const detect = async (inputs?: string, trackingNumber = 'JT0805136742918') => (await detectWithoutAccount(new NextRequest('https://delivery.example/api/public/detect', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-real-ip': '198.51.100.33', ...inputs ? { 'x-peek-inputs': inputs } : {} },
    body: JSON.stringify({ trackingNumber, lookupCountryHint: 'CN' }),
  }), { params: Promise.resolve({}) })).json();
  // J&T China shows its JT numbers only with the last 4 digits of the recipient's or sender's phone.
  expect(await detect('dpdPostcode, phoneDigits')).toMatchObject({ carrier: 'unknown', inputSuggested: { carrier: 'j-and-t-cn', field: 'phoneDigits' } });
  // An app from before the input would reject the answer.
  expect(await detect()).not.toHaveProperty('inputSuggested');
  vi.mocked(preflightTracking).mockResolvedValue({ trackingFound: true, providers: [{ provider: 'Ship24', outcome: 'history' }] });
  // Synthetic, of the same shape: nor once a tracking service has the number's history.
  const found = await detect('phoneDigits', 'JT0000000000017');
  expect(found).toMatchObject({ carrier: 'unknown', trackingFound: true });
  expect(found).not.toHaveProperty('inputSuggested');
});

it('refuses an oversized or malformed body at the front door at once', async () => {
  const encoder = new TextEncoder();
  // Next passes the body on as a stream of the chunks as they arrive.
  const send = (chunks: Uint8Array[], headers: Record<string, string> = {}) => detectWithoutAccount(new NextRequest('https://delivery.example/api/public/detect', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-real-ip': '198.51.100.50', ...headers }, duplex: 'half',
    body: new ReadableStream<Uint8Array>({ pull(controller) { const chunk = chunks.shift(); if (chunk) controller.enqueue(chunk); else controller.close(); } }),
  }), { params: Promise.resolve({}) });
  expect((await send([encoder.encode('x'.repeat(16_385))], { 'content-length': '16385' })).status).toBe(400);
  expect((await send([encoder.encode('x'.repeat(16_384)), encoder.encode('x')])).status).toBe(400);
  expect((await send([Uint8Array.from([0x7b, 0xff]), encoder.encode('}')])).status).toBe(400);
  expect(recognize).not.toHaveBeenCalled();
});

it('counts a number that carriers are asked about against the day\'s allowances without an account', async () => {
  const claim = vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  const counted = vi.spyOn(metrics, 'recordPublicDetection');
  const from = (number: string) => withoutAccount(number, '198.51.100.40');

  // A shape that names its carrier asks nobody and counts nothing.
  expect(await (await from('1Z999AA10123456784')).json()).toMatchObject({ carrier: 'ups' });
  expect(claim).not.toHaveBeenCalled();

  recognize.mockImplementation(knows('dpd'));
  expect(await (await from('12345678901251')).json()).toMatchObject({ carrier: 'dpd' });
  expect(claim).toHaveBeenCalledExactlyOnceWith({
    bucket: expect.stringMatching(/^detection:[0-9a-f]{64}$/), limit: 30, overall: { bucket: 'detection', limit: 300 },
  });
  expect(counted).toHaveBeenCalledExactlyOnceWith('asked');
  // The answer kept from a moment ago is not counted again.
  expect(await (await from('12345678901251')).json()).toMatchObject({ carrier: 'dpd' });
  expect(claim).toHaveBeenCalledOnce();

  // Amazon is a carrier to ask, too.
  const amazonCheck = vi.spyOn(amazon, 'checkAmazonShipping').mockResolvedValue('available');
  expect(await (await from('TBA000000000019')).json()).toMatchObject({ carrier: 'amazon-shipping' });
  expect(claim).toHaveBeenCalledTimes(2);

  // The signed-in sheet has its account's limits instead.
  await request('12345678901252');
  expect(claim).toHaveBeenCalledTimes(2);
  amazonCheck.mockClear();
  recognize.mockClear();

  // Past an allowance the carriers are not asked, until the next UTC midnight.
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-10-02T21:30:00Z') });
  claim.mockResolvedValue({ allowed: false, scope: 'bucket', overallUsed: 1 });
  const refused = await from('12345678901253');
  expect(refused.status).toBe(429);
  expect(refused.headers.get('retry-after')).toBe(String(2.5 * 3_600));
  expect(counted).toHaveBeenLastCalledWith('limited_daily');
  claim.mockResolvedValue({ allowed: false, scope: 'global', overallUsed: 0 });
  expect((await from('TBA000000000027')).status).toBe(429);
  expect(counted).toHaveBeenLastCalledWith('limited_global');
  expect(recognize).not.toHaveBeenCalled();
  expect(amazonCheck).not.toHaveBeenCalled();
  // A shape that names its carrier is still answered.
  expect((await from('1Z999AA10123456784')).status).toBe(200);
});

it('takes the detection allowances from the environment, and fails closed when they cannot be counted', async () => {
  vi.stubEnv('PUBLIC_DETECTIONS_PER_DAY', '5');
  vi.stubEnv('PUBLIC_DETECTIONS_GLOBAL_PER_DAY', '0');
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const claim = vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance').mockRejectedValue(new Error('database down'));
  expect((await withoutAccount('12345678901254', '198.51.100.41')).status).toBe(500);
  expect(claim).toHaveBeenCalledExactlyOnceWith({ bucket: expect.any(String), limit: 5, overall: { bucket: 'detection', limit: 0 } });
  expect(recognize).not.toHaveBeenCalled();
});

it('uses universal preflight for a number with no direct candidates and reports history without forcing carrier identity', async () => {
  vi.mocked(preflightTracking).mockResolvedValue({ trackingFound: true, providers: [{ provider: 'Ship24', outcome: 'history' }] });
  const response = await request('TESTPREFLIGHT0001');
  expect(await response.json()).toEqual({ trackingNumber: 'TESTPREFLIGHT0001', carrier: 'unknown', trackingFound: true, providers: [{ provider: 'Ship24', outcome: 'history' }] });
  expect(preflightTracking).toHaveBeenCalledWith('TESTPREFLIGHT0001', expect.any(SupabaseServiceClient), expect.any(AbortSignal), null);
  expect(recognize).not.toHaveBeenCalled();
});

it.each([request, (number: string) => withoutAccount(number, '198.51.100.89')])('returns the carrier named by universal preflight when direct recognition fails', async (detect) => {
  vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  recognize.mockRejectedValue(new Error('carrier blocked'));
  vi.mocked(preflightTracking).mockResolvedValue({ carrier: 'dhl-express', trackingFound: true,
    providers: [{ provider: 'Ship24', outcome: 'history' }] });
  expect(await (await detect('1234500223')).json()).toMatchObject({ carrier: 'dhl-express', trackingFound: true });
});
