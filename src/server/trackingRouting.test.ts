import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UpstreamHttpError } from 'universal-parcel-scraper/node';
import { deliveredElsewhere, directCarrier, earlierParcelRows, foreignHistory, givenAgainRows, minimumInterval, opensBrowser, lastResort, recheckSources, recognitionAsk, recognizers, RoutingDeferred, routingState, storedRouting, suggestedInput, TrackingRouter, withoutEarlierParcel, type RoutedResult } from './trackingRouting';
import { AUTOMATIC_CARRIER_IDS, carrierAdapter } from './carriers';
import { refusesNumber } from './numberRefusal';
import { STORED_EVENT_IDENTITIES } from './supabase';
import type { JsonObject } from './types';
import type { CarrierEvent, CarrierResult, UniversalSource } from 'universal-parcel-scraper';
import * as monitoring from './observability';
import * as metrics from './metrics';
import * as stepRecorder from './stepRecorder';
import { universalCarrierHints } from 'universal-parcel-scraper/app';
import { BudgetExceededError, ChallengeError, IndeterminateError, InputRequiredError, InvalidInputError, NoHistoryError, NotFoundError, RateLimitedError, TransportError } from 'universal-parcel-scraper';
import * as scraper from 'universal-parcel-scraper';
import { recognitionAskedCarriers } from '../lib/carriers';
import { lookupPostcode } from '../test/lookupPostcode';
import { universalOnlyCarrier } from '../test/universalOnlyCarrier';
import { healthStepRecorder, observeTrackingHealth, type HealthSample } from './trackingHealth';
import { RoyalBrowserPaused } from './royalBrowserAdmission';
import { ProviderRefusals } from './providerRefusals';
import { askedProviders, providerLimit } from './providerPolicy';

// Keep the published plan configurable without changing the scraper's other exports. Poste Italiane stands for a
// carrier that allows an hour between two lookups of a number, whatever interval the release gives it.
vi.mock(import('universal-parcel-scraper'), async importOriginal => {
  const scraper = await importOriginal();
  const poste = scraper.CARRIER_DEFINITIONS['poste-italiane'];
  return { ...scraper, CARRIER_DEFINITIONS: { ...scraper.CARRIER_DEFINITIONS, 'poste-italiane': { ...poste,
    tracking: { ...poste.tracking, refresh: { ...poste.tracking.refresh, minMinutes: 60 } } } } };
});

const time = new Date('2026-09-10T12:00:00Z');
const history = (stamp = '2026-09-10T11:00:00Z'): CarrierResult => ({ status: 'in_transit', current_stage: 'in_transit',
  last_update: stamp, events: [{ time: stamp, description: 'In transit', stage: 'in_transit' }] });
const thinHistory = (): CarrierResult => ({ status: 'pending', current_stage: 'pending', last_update: '2026-09-10T11:30:00Z',
  events: [{ time: '2026-09-10T11:30:00Z', description: 'Information received', stage: 'pending' }] });
const directValue = (carrier = 'ups'): RoutedResult => ({ result: history(), sourceCarrierId: carrier, swissPostReady: null, handoffFallbackErrorType: null });
const yearlessYamato = (): RoutedResult => ({ sourceCarrierId: 'yamato', swissPostReady: null, handoffFallbackErrorType: null,
  result: { status: 'in_transit', current_stage: 'accepted', last_update: null,
    events: [{ description: '荷物受付', stage: 'accepted', provider_time_text: '09月01日 10:00' }] } });
// Providers in a fixed order, whatever the scraper's coverage evidence for the carrier says.
const fixedPlan = (...sources: UniversalSource[]) => vi.spyOn(scraper, 'universalPlan').mockReturnValue({
  sources, carrier: null, tier: () => 'unknown', rank: () => 0,
});
const parcel = (overrides: JsonObject = {}): JsonObject => ({ id: 'parcel', carrier: 'unknown', tracking_number: 'TEST1234', ...overrides });
const state = (extra: JsonObject = {}) => ({ version: 1, configured_carrier: 'unknown', failures: {}, probe_cursor: 0, discovery_cursor: 0, ...extra });
function setup(now = time, options: Partial<ConstructorParameters<typeof TrackingRouter>[0]> = {}) {
  const direct = vi.fn().mockResolvedValue(directValue());
  const universal = vi.fn().mockResolvedValue(history());
  const health = {
    acquireTrackingProvider: vi.fn().mockResolvedValue({ token: 'lease', retry_at: '2026-09-10T12:01:30Z' }),
    finishTrackingProvider: vi.fn().mockResolvedValue(undefined),
  };
  // No carrier knows the number unless a test says so.
  const recognize = vi.fn().mockResolvedValue({ known: false });
  const recognizeBrowser = vi.fn().mockResolvedValue({ known: false });
  // A provider's spacing is waited out instantly.
  const wait = vi.fn().mockResolvedValue(undefined);
  return { direct, universal, health, recognize, recognizeBrowser, wait,
    router: new TrackingRouter({ direct, universal, health, recognize, recognizeBrowser, wait, now: () => now, providers: askedProviders(), ...options }) };
}

describe('Track123 courier pages', () => {
  const fedex = (overrides: JsonObject = {}) => parcel({ carrier: 'fedex', tracking_number: '909876543210', ...overrides });
  // What the checks counted for FedEx: Track123 had every parcel, Ship24 half of them, the others next to none.
  const observed = () => ({ Track123: { history: 20, missed: 0 }, Ship24: { history: 10, missed: 10 },
    '17TRACK': { history: 1, missed: 19 }, Ordertracker: { history: 1, missed: 19 } });

  it('gives a provider the number and never the private link the parcel was given', async () => {
    const { router, direct, universal } = setup(time, { enableTrack123: true, observed });
    const link = 'https://carrier.example/909876543210?authCode=synthetic-code';
    direct.mockRejectedValue(new ChallengeError('FedEx', 'Tracking challenged'));
    universal.mockImplementation(async source => { throw new NotFoundError(source); });
    await router.fetch(fedex({ tracking_url: link }), false).catch(() => undefined);
    expect(direct.mock.calls[0]![0]).toMatchObject({ tracking_url: link });
    expect(universal.mock.calls.length).toBeGreaterThan(1);
    expect(JSON.stringify(universal.mock.calls)).toContain('909876543210');
    expect(JSON.stringify(universal.mock.calls)).not.toContain('synthetic-code');
  });

  it('asks an HTTP provider that had as much before Track123, when someone waits for the answer', async () => {
    const { router, direct, universal } = setup(time, { enableTrack123: true,
      observed: () => ({ ...observed(), Ship24: { history: 20, missed: 0 } }) });
    direct.mockRejectedValue(new ChallengeError('FedEx', 'Tracking challenged'));
    universal.mockImplementation(async source => { throw new NotFoundError(source); });
    await router.fetch(fedex(), false).catch(() => undefined);
    const asked = universal.mock.calls.map(call => call[0]);
    expect(asked.slice(0, 2)).toEqual(['Ship24', 'Track123']);
  });

  it('asks Track123 first about a carrier whose parcels it had more of than the others', async () => {
    const { router, direct, universal } = setup(time, { enableTrack123: true, observed });
    direct.mockRejectedValue(new ChallengeError('FedEx', 'Tracking challenged'));
    universal.mockImplementation(async source => ({ ...history(), tracking_provider: source }));
    await router.fetch(fedex(), false);
    expect(universal.mock.calls.map(call => call[0])).toEqual(['Track123']);
  });

  it('keeps the other providers when Track123 cannot answer', async () => {
    const { router, direct, universal } = setup(time, { enableTrack123: true, observed });
    direct.mockRejectedValue(new ChallengeError('FedEx', 'Tracking challenged'));
    universal.mockImplementation(async source => {
      if (source === 'Track123') throw new ChallengeError('Track123', 'Guest verification');
      return { ...history(), tracking_provider: source };
    });
    await router.fetch(fedex(), false);
    expect(universal.mock.calls.map(call => call[0])).toEqual(['Track123', 'Ship24']);
  });

  it('continues to the other providers when Track123 trails stored progress', async () => {
    const { router, direct, universal } = setup(time, { enableTrack123: true, observed });
    direct.mockRejectedValue(new ChallengeError('FedEx', 'Tracking challenged'));
    universal.mockImplementation(async source => ({ ...history(source === 'Track123' ? '2026-09-09T11:00:00Z' : '2026-09-10T11:00:00Z'), tracking_provider: source }));
    const result = await router.fetch(fedex({ current_stage: 'in_transit',
      carrier_data: { routing: state({ configured_carrier: 'fedex', last_event_at: '2026-09-10T10:00:00Z' }) } }), false);
    expect(universal.mock.calls.map(call => call[0])).toEqual(['Track123', 'Ship24']);
    expect(result.result.tracking_provider).toBe('Ship24');
  });

  it('does not ask Track123 about a carrier it has no courier page for', async () => {
    const { router, direct, universal } = setup(time, { enableTrack123: true });
    direct.mockRejectedValue(new ChallengeError('USPS', 'Tracking challenged'));
    universal.mockImplementation(async source => { throw new NotFoundError(source); });
    await router.fetch(parcel({ carrier: 'usps', tracking_number: '9400100000000000000000' }), false).catch(() => undefined);
    const asked = universal.mock.calls.map(call => call[0]);
    expect(asked).toContain('Ship24');
    expect(asked).not.toContain('Track123');
  });
});
beforeEach(() => {
  vi.spyOn(monitoring, 'reportRoutingEvent').mockImplementation(() => undefined);
  vi.spyOn(monitoring, 'raiseProviderBlock').mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

describe('persistent tracking routing', () => {
  it('discovers a browser carrier before using a universal provider', async () => {
    const { router, direct, universal, recognizeBrowser } = setup();
    recognizeBrowser.mockResolvedValue({ known: true, lastActivityAt: time.toISOString() });
    direct.mockImplementation(async (_parcel, carrier) => directValue(carrier));
    const result = await router.fetch(parcel({ tracking_number: '000000000011' }), false);
    expect(result.sourceCarrierId).toBe('fedex');
    expect(recognizeBrowser).toHaveBeenCalledWith('fedex', '000000000011', expect.objectContaining({ budgetMs: 20_000 }), undefined);
    expect(universal).not.toHaveBeenCalled();
  });

  it('cools down a browser miss and does not adopt an old reused number', async () => {
    const first = setup();
    // Twelve digits whose FedEx check digit adds up: the scraper names a carrier asked through a browser.
    const input = parcel({ tracking_number: '000000000022' });
    const result = await first.router.fetch(input, false);
    const browserAsked = first.recognizeBrowser.mock.calls.map(([carrier]) => carrier as string);
    expect(browserAsked.length, 'a carrier asked through a browser').toBeGreaterThan(0);
    const routing = result.result.routing;
    // A carrier that answered it does not know the number waits a day.
    expect(routing).toMatchObject({ candidate_probes: Object.fromEntries(browserAsked.map((carrier) =>
      [carrier, { count: 1, retry_at: '2026-09-11T12:00:00.000Z', asked_as: expect.any(String) }])) });
    const next = setup(new Date('2026-09-10T12:10:00Z'));
    await next.router.fetch({ ...input, carrier_data: { routing } }, false);
    expect(next.recognizeBrowser).not.toHaveBeenCalled();
    const old = setup();
    old.recognizeBrowser.mockResolvedValue({ known: true, lastActivityAt: '2020-01-01T00:00:00Z' });
    await old.router.fetch(parcel({ tracking_number: '000000000033' }), false);
    expect(old.recognizeBrowser).toHaveBeenCalled();
    expect(old.direct).not.toHaveBeenCalled();
    expect(old.universal).toHaveBeenCalled();
  });

  it('avoids browser discovery after a matching carrier outage or an HTTP confirmation', async () => {
    const outage = setup();
    outage.direct.mockRejectedValue(new Error('Connection failed'));
    await outage.router.fetch(parcel({ carrier: 'fedex', tracking_number: '000000000014' }), false);
    expect(outage.recognizeBrowser).not.toHaveBeenCalled();
    const http = setup();
    http.recognize.mockResolvedValue({ known: true, lastActivityAt: time.toISOString() });
    await http.router.fetch(parcel({ tracking_number: '000000000015' }), false);
    expect(http.recognizeBrowser).not.toHaveBeenCalled();
  });
  it('sends universal providers neither the country hint nor a destination', async () => {
    const { router, universal } = setup();
    await router.fetch(parcel({ carrier_data: { lookup_country_hint: 'FR', destination_country: 'CH' } }), false);
    expect(universal).toHaveBeenCalledExactlyOnceWith('Ship24', 'TEST1234', expect.any(Number), null, null, null);
  });

  it('asks Braspress, and no universal provider, about a CPF typed for a parcel in Brazil', async () => {
    // A valid CPF, the one ending of 100 whose check digits fit, found here and never written down.
    const cpf = Array.from({ length: 100 }, (_, ending) => `123456789${String(ending).padStart(2, '0')}`).find((number) => scraper.isValidCpf(number))!;
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new NotFoundError('Braspress'));
    await router.fetch(parcel({ carrier: 'braspress', tracking_number: cpf }), false).catch(() => undefined);
    expect(direct.mock.calls.map((call) => call[1])).toContain('braspress');
    await router.fetch(parcel({ tracking_number: cpf, carrier_data: { lookup_country_hint: 'BR' } }), false).catch(() => undefined);
    expect(universal).not.toHaveBeenCalled();
    // Typed from elsewhere, the same digits may be a tracking number the providers know.
    await router.fetch(parcel({ tracking_number: cpf, carrier_data: { lookup_country_hint: 'FR' } }), false).catch(() => undefined);
    expect(universal).toHaveBeenCalled();
  });

  it('retains actionable input failures through a deferred lookup', async () => {
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new InputRequiredError('Heppner', 'postcode'));
    universal.mockRejectedValue(new Error('unavailable'));
    await expect(router.fetch(parcel({ carrier: 'heppner' }), false)).rejects.toMatchObject({
      stale: false,
      routing: { failures: { heppner: { kind: 'input_required', user_error: 'carrier:input_required' } } },
    });
  });
  it.each(['ups', 'fedex', 'usps', 'canada-post', 'aramex'])('uses a direct carrier without contacting a universal provider', async (carrier) => {
    const { router, direct, universal } = setup();
    const result = await router.fetch(parcel({ carrier }), false);
    expect(result.result.routing).toMatchObject({ confirmed_carrier: carrier, last_success_at: time.toISOString() });
    expect(direct).toHaveBeenCalledWith(expect.objectContaining({ tracking_number: 'TEST1234' }), carrier);
    expect(universal).not.toHaveBeenCalled();
  });
  it.each([false, true])('uses Royal Mail history before providers, including saved provider affinity: %s', async (saved) => {
    const { router, direct, universal } = setup();
    direct.mockResolvedValue(directValue('royal-mail'));
    const result = await router.fetch(parcel({
      carrier: 'royal-mail',
      carrier_data: saved ? { routing: state({
        configured_carrier: 'royal-mail', confirmed_carrier: 'royal-mail', confirmed_number: 'TEST1234',
        preferred_provider: 'Ship24', preferred_number: 'TEST1234',
      }) } : {},
    }), false);
    expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ tracking_number: 'TEST1234' }), 'royal-mail');
    expect(universal).not.toHaveBeenCalled();
    expect(result.sourceCarrierId).toBe('royal-mail');
    expect(result.result.routing).toMatchObject({ configured_carrier: 'royal-mail', confirmed_carrier: 'royal-mail' });
  });
  it('keeps providers available without a carrier failure when the Royal browser was paused before contact', async () => {
    fixedPlan('Ship24');
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new RoyalBrowserPaused());
    const result = await router.fetch(parcel({ carrier: 'unknown', carrier_data: { routing: state({
      confirmed_carrier: 'royal-mail', confirmed_number: 'TEST1234',
    }) } }), false);
    expect(direct).toHaveBeenCalledExactlyOnceWith(expect.any(Object), 'royal-mail');
    expect(universal).toHaveBeenCalledOnce();
    expect(result.result.tracking_provider).toBe('Ship24');
    expect((result.result.routing as JsonObject).failures).toEqual({});
  });
  it('falls back to provider history when Royal Mail browser tracking fails', async () => {
    const { router, direct, universal } = setup();
    vi.spyOn(scraper, 'universalPlan').mockReturnValue({
      sources: ['Ship24'], carrier: 'royal-mail', tier: () => 'full', rank: () => 0,
    });
    direct.mockRejectedValue(new Error('Browser tracking unavailable'));
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'royal-mail' });
    const result = await router.fetch(parcel({ carrier: 'royal-mail' }), false);
    // Routing passes the providers Royal Mail's catalog zone, unless that is UTC.
    const zone = scraper.carrierTimezone('royal-mail');
    expect(direct).toHaveBeenCalledExactlyOnceWith(expect.any(Object), 'royal-mail');
    expect(universal).toHaveBeenCalledExactlyOnceWith('Ship24', 'TEST1234', expect.any(Number), null, zone === 'UTC' ? null : zone, 'royal-mail');
    expect(result.result.routing).toMatchObject({ preferred_provider: 'Ship24', failures: { 'royal-mail': { kind: 'transport' } } });
    expect(result.result.tracking_provider).toBe('Ship24');
  });
  // Royal Mail's API turns away a share of every caller's reads in its busy hours: the 429 is the carrier's state, so a
  // parcel that meets one waits a quarter of an hour, whatever it met before, and the next check after that asks again.
  it('waits 15 minutes after each of a carrier\'s own 429s, however many came before, or the longer wait it names', async () => {
    fixedPlan('Ship24');
    let routing: JsonObject = state({ configured_carrier: 'royal-mail', confirmed_carrier: 'royal-mail', confirmed_number: 'TEST1234',
      failures: { 'royal-mail': { kind: 'transport', count: 2, retry_at: '2026-09-10T11:00:00.000Z' } } });
    // A 429 an hour through a busy afternoon: the wait does not grow (15 min, 30 min, 1 h, 2 h, 4 h before).
    for (let hour = 0; hour < 5; hour++) {
      const at = new Date(time.getTime() + hour * 3_600_000);
      const { router, direct } = setup(at);
      direct.mockRejectedValue(new RateLimitedError('Royal Mail'));
      const result = await router.fetch(parcel({ carrier: 'royal-mail', carrier_data: { routing } }), true);
      expect(direct).toHaveBeenCalledOnce();
      routing = result.result.routing as JsonObject;
      const retryAt = new Date(at.getTime() + 15 * 60_000).toISOString();
      expect(routing).toMatchObject({ direct_retry_at: retryAt, failures: { 'royal-mail': { kind: 'rate_limited', count: 2, retry_at: retryAt } } });
    }
    // A longer Retry-After holds; a first 429 counts one failure.
    const { router, direct } = setup();
    direct.mockRejectedValue(new RateLimitedError('Royal Mail', 40 * 60_000));
    const named = await router.fetch(parcel({ carrier: 'royal-mail' }), true);
    expect(named.result.routing).toMatchObject({ failures: { 'royal-mail': { kind: 'rate_limited', count: 1,
      retry_at: new Date(time.getTime() + 40 * 60_000).toISOString() } } });
  });
  it('logs and counts once a check that leaves the carrier unasked for the parcel\'s wait after its 429', async () => {
    fixedPlan('Ship24');
    const awaited = vi.spyOn(metrics, 'recordRateLimitAwaited').mockImplementation(() => undefined);
    // Served by a provider meanwhile, or not yet.
    const waiting = (kind: string, served = true) => parcel({ carrier: 'royal-mail', carrier_data: { routing: state({
      configured_carrier: 'royal-mail', confirmed_carrier: 'royal-mail', confirmed_number: 'TEST1234',
      ...(served ? { preferred_provider: 'Ship24', preferred_number: 'TEST1234' } : {}), direct_retry_at: '2026-09-10T12:10:00.000Z',
      failures: { 'royal-mail': { kind, count: 1, retry_at: '2026-09-10T12:10:00.000Z' } } }) } });
    for (const [scheduled, served] of [[true, true], [false, true], [true, false]]) {
      const { router, direct, universal } = setup();
      await router.fetch(waiting('rate_limited', served), scheduled);
      expect(direct).not.toHaveBeenCalled();
      expect(universal).toHaveBeenCalled();
    }
    expect(awaited.mock.calls).toEqual([['royal-mail', true], ['royal-mail', false], ['royal-mail', true]]);
    expect(vi.mocked(monitoring.reportRoutingEvent).mock.calls.filter(([code]) => code === 'rate_limit_awaited'))
      .toEqual(Array(3).fill(['rate_limit_awaited', expect.objectContaining({ provider: 'royal-mail', category: 'rate_limited' })]));
    // A later wait (a provider's answer set 6 h) is not the rate limit's.
    awaited.mockClear();
    const later = waiting('rate_limited');
    ((later.carrier_data as JsonObject).routing as JsonObject).direct_retry_at = '2026-09-10T18:00:00.000Z';
    await setup().router.fetch(later, true);
    expect(awaited).not.toHaveBeenCalled();
    // Another failure's wait is no rate limit's.
    awaited.mockClear();
    await setup().router.fetch(waiting('transport'), true);
    expect(awaited).not.toHaveBeenCalled();
  });
  it('discovers in default order and remembers the working provider across instances', async () => {
    const first = setup();
    first.universal.mockRejectedValueOnce(new Error('down'));
    const result = await first.router.fetch(parcel(), false);
    expect(first.universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
    const second = setup(new Date('2026-09-10T12:20:00Z'));
    await second.router.fetch(parcel({ carrier_data: result.result }), false);
    expect(second.universal.mock.calls.map(([source]) => source)).toEqual(['17TRACK']);
  });
  it('keeps an already successful Ship24 affinity after the default order changes', async () => {
    const { router, universal } = setup();
    await router.fetch(parcel({ carrier_data: { routing: state({ preferred_provider: 'Ship24' }) } }), false);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24']);
  });
  it.each([false, true])('searches past thin preferred and fallback answers for progress (scheduled=%s)', async (scheduled) => {
    const { router, universal, health } = setup();
    universal.mockImplementation(async (source: string) => source === '17TRACK' ? history() : thinHistory());
    const result = await router.fetch(parcel({ current_stage: 'in_transit', carrier_data: { routing: state({
      preferred_provider: 'Ship24', preferred_number: 'TEST1234', last_probe_at: time.toISOString(),
      consecutive_failures: 3,
    }) } }), scheduled);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
    expect(result.result).toMatchObject({ tracking_provider: '17TRACK', routing: { preferred_provider: '17TRACK', consecutive_failures: 0 } });
    // A thin answer is a healthy transport, not a provider outage.
    expect(health.finishTrackingProvider).toHaveBeenCalledTimes(2);
    for (const call of health.finishTrackingProvider.mock.calls) expect(call[2]).toBeNull();
  });
  it('keeps the progress provider through thin fallbacks and recovers on an hourly check', async () => {
    let saved: JsonObject = { tracking_provider: '17TRACK', routing: state({ preferred_provider: '17TRACK',
      preferred_number: 'TEST1234', last_event_at: '2026-09-10T11:00:00Z', last_success_at: '2026-09-10T11:00:00Z',
      last_probe_at: time.toISOString() }) };
    for (let hour = 0; hour < 7; hour++) {
      const { router, universal } = setup(new Date(time.getTime() + hour * 3_600_000));
      universal.mockImplementation(async (source: string) => {
        if (source === '17TRACK') throw new Error('upstream timeout');
        return thinHistory();
      });
      const result = await router.fetch(parcel({ current_stage: 'in_transit', carrier_data: saved }), false);
      const routing = result.result.routing as JsonObject;
      expect(routing).toMatchObject({ preferred_provider: '17TRACK', preferred_number: 'TEST1234',
        last_event_at: '2026-09-10T11:00:00Z', last_success_at: '2026-09-10T11:00:00Z', consecutive_failures: hour + 1 });
      expect(universal.mock.calls.map(([source]) => source)).toContain('Ship24');
      saved = { ...saved, routing };
    }
    // The transport backoff still applies: resume after its six-hour cap.
    const recovered = setup(new Date(time.getTime() + 13 * 3_600_000));
    const result = await recovered.router.fetch(parcel({ current_stage: 'in_transit', carrier_data: saved }), false);
    expect(recovered.universal.mock.calls.map(([source]) => source)).toEqual(['17TRACK']);
    expect(result.result.routing).toMatchObject({ preferred_provider: '17TRACK', failures: {}, consecutive_failures: 0 });
  });
  it('repairs an already pinned thin provider in the same check', async () => {
    const { router, universal } = setup();
    universal.mockImplementation(async (source: string) => source === 'Ship24' ? thinHistory() : history());
    const result = await router.fetch(parcel({ current_stage: 'in_transit', carrier_data: { routing: state({
      preferred_provider: 'Ship24', preferred_number: 'TEST1234',
    }) } }), false);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
    expect(result.result.routing).toMatchObject({ preferred_provider: '17TRACK' });
  });
  it('does not report a direct-support opportunity from a thin answer', async () => {
    const { router, universal } = setup();
    universal.mockResolvedValue({ ...thinHistory(), discovered_carrier: 'royal-mail' });
    await router.fetch(parcel({ carrier: 'royal-mail', current_stage: 'in_transit' }), false);
    expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('direct_support_opportunity', expect.anything());
  });
  it('reports a direct-support opportunity once per number, not on every check', async () => {
    // A carrier still tracked through providers, read from the catalog: a new adapter must not break this.
    const withoutAdapter = [...AUTOMATIC_CARRIER_IDS].filter((id) => carrierAdapter(id) === 'universal').sort()[0]!;
    expect(directCarrier(withoutAdapter)).toBe(false);
    const reported = () => vi.mocked(monitoring.reportRoutingEvent).mock.calls
      .filter(([code]) => code === 'direct_support_opportunity').map(([, context]) => context.provider);
    const first = setup();
    first.universal.mockResolvedValue({ ...history(), discovered_carrier: withoutAdapter });
    const result = await first.router.fetch(parcel(), false);
    expect(reported()).toEqual([withoutAdapter]);
    expect(result.result.routing).toMatchObject({ support_opportunity: withoutAdapter });
    const next = setup(new Date('2026-09-10T13:00:00Z'));
    next.universal.mockResolvedValue({ ...history('2026-09-10T12:30:00Z'), discovered_carrier: withoutAdapter });
    await next.router.fetch(parcel({ carrier_data: result.result }), true);
    expect(next.universal).toHaveBeenCalled();
    expect(reported()).toEqual([withoutAdapter]);
  });
  it.each([
    ['registered', { ...thinHistory(), current_stage: 'registered',
      events: [{ time: '2026-09-10T11:30:00Z', description: 'Information received', stage: 'registered' }] }],
    ['unmapped', { status: 'pending', events: [{ time: '2026-09-10T11:30:00Z', description: 'Noted at the fixture desk' }] }],
  ] as const)('searches past a %s label answer without changing carrier classification', async (_label, thin) => {
    const { router, universal } = setup();
    universal.mockResolvedValueOnce(thin).mockResolvedValueOnce(history());
    const result = await router.fetch(parcel({ current_stage: 'in_transit' }), false);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
    expect(result.result.routing).toMatchObject({ preferred_provider: '17TRACK' });
  });
  it('accepts history that has movement before its latest label scan', async () => {
    const { router, universal } = setup();
    universal.mockResolvedValue({ ...thinHistory(), events: [...thinHistory().events!, ...history().events!] });
    const result = await router.fetch(parcel({ current_stage: 'in_transit' }), false);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24']);
    expect(result.result.routing).toMatchObject({ preferred_provider: 'Ship24' });
  });
  it('accepts movement classified from wording when a provider names no stage', async () => {
    const { router, universal } = setup();
    universal.mockResolvedValue({ status: 'pending', events: [{ time: '2026-09-10T11:00:00Z', description: 'In transit' }] });
    const result = await router.fetch(parcel({ current_stage: 'in_transit' }), false);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24']);
    expect(result.result.routing).toMatchObject({ preferred_provider: 'Ship24' });
  });
  it.each(['pending', 'registered'])('keeps the first label answer when the parcel is %s', async (stage) => {
    const { router, universal } = setup();
    universal.mockResolvedValue(thinHistory());
    const result = await router.fetch(parcel({ current_stage: stage }), false);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24']);
    expect(result.result.routing).toMatchObject({ preferred_provider: 'Ship24' });
  });
  it('retains the first thin answer when later providers fail or defer for a rate limit', async () => {
    fixedPlan('Ship24', '17TRACK', 'Track718');
    const { router, universal } = setup();
    universal.mockResolvedValueOnce(thinHistory())
      .mockRejectedValueOnce(new UpstreamHttpError('17TRACK', 429)).mockRejectedValueOnce(new Error('timeout'));
    const result = await router.fetch(parcel({ current_stage: 'in_transit', carrier_data: { routing: state({
      preferred_provider: 'Ship24', last_success_at: '2026-09-10T11:50:00Z', last_event_at: '2026-09-10T11:00:00Z',
    }) } }), false);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK', 'Track718']);
    expect(result.result).toMatchObject({ tracking_provider: 'Ship24', routing: {
      preferred_provider: 'Ship24', last_event_at: '2026-09-10T11:00:00Z', consecutive_failures: 1,
      last_success_at: '2026-09-10T11:50:00Z',
      failures: { '17TRACK': { kind: 'rate_limited' }, Track718: { kind: 'transport' } },
    } });
  });
  it('looks for no progress that only an old reading of a provider\'s scan showed', async () => {
    const { router, universal } = setup();
    universal.mockRejectedValue(new Error('timeout')).mockResolvedValueOnce(thinHistory());
    const relay = { provider_event_id: 'unknown:relay', occurred_at: '2026-09-10T10:00:00Z', stage: 'in_transit',
      description: 'Shipment in Transit to the ePost Global Processing Center' };
    const fetch = (row: JsonObject) => router.fetch(parcel({ current_stage: 'in_transit', [STORED_EVENT_IDENTITIES]: [row],
      carrier_data: { routing: state({ preferred_provider: 'Ship24' }) } }), false);
    // The provider's relay of a label, stored as in transit before the scraper read it as the label.
    await fetch({ ...relay, universal_provider: 'Ship24' });
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24']);
    // A carrier's own row still shows the parcel moving: the other providers are asked for it.
    universal.mockClear().mockResolvedValueOnce(thinHistory());
    await fetch(relay);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
  });
  it.each(['pending', 'in_transit'])('keeps movement ahead of a newer pending-only shadow answer for a %s parcel', async (stage) => {
    const { router, universal } = setup();
    universal.mockResolvedValueOnce(history()).mockResolvedValueOnce(thinHistory());
    const result = await router.fetch(parcel({ current_stage: stage, carrier_data: { routing: state({
      preferred_provider: '17TRACK', last_probe_at: '2026-09-08T12:00:00Z',
    }) } }), true);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['17TRACK', 'Ship24']);
    expect(result.result).toMatchObject({ tracking_provider: '17TRACK', routing: { preferred_provider: '17TRACK' } });
  });
  it.each(['Ship24', '17TRACK'] as const)('records original direct failure before a successful %s fallback', async (provider) => {
    vi.spyOn(scraper, 'universalPlan').mockReturnValue({
      sources: [provider], carrier: null, tier: () => 'unknown', rank: () => 0,
    });
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new Error('upstream token SECRET'));
    universal.mockImplementation(async () => {
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('provider_failed', expect.objectContaining({ provider: 'dhl' }));
      return history();
    });
    const result = await router.fetch(parcel({ carrier: 'dhl' }), false);
    expect(result.result.routing).toMatchObject({ preferred_provider: provider });
    expect(JSON.stringify(vi.mocked(monitoring.reportRoutingEvent).mock.calls)).not.toContain('SECRET');
  });
  it.each(['unknown'])('uses universals for %s and still keeps the user selection', async (carrier) => {
    const { router, direct } = setup();
    const result = await router.fetch(parcel({ carrier }), false);
    expect(direct).not.toHaveBeenCalled();
    expect(result.result.routing).toMatchObject({ configured_carrier: carrier, preferred_provider: 'Ship24' });
  });
  it('confirms a strong supported-carrier correction before adopting it', async () => {
    const { router, direct, universal } = setup();
    direct.mockRejectedValueOnce(Object.assign(new Error('missing'), { status: 404 }));
    const result = await router.fetch(parcel({ carrier: 'dhl', tracking_number: '1Z999AA10123456784' }), false);
    expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['dhl', 'ups']);
    expect(result.result.routing).toMatchObject({ confirmed_carrier: 'ups', configured_carrier: 'ups' });
    expect(universal).not.toHaveBeenCalled();
  });
  describe('a piece DHL holds only as DHL Paket\'s record', () => {
    const number = 'JJD014600000000000001';
    const division = (reason: string) => new IndeterminateError('DHL Express', 'DHL returned a different division', { reason });
    it('asks DHL Paket under the same number when DHL Express finds only its record, and files the parcel there', async () => {
      const { router, direct, universal } = setup();
      direct.mockImplementation(async (_parcel, asked) => {
        if (asked === 'dhl-express') throw division('parcel_de_division');
        return directValue('dhl');
      });
      const result = await router.fetch(parcel({ carrier: 'dhl-express', tracking_number: number }), true);
      expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['dhl-express', 'dhl']);
      expect(result.correction?.carrier).toBe('dhl');
      expect(result.result.routing).toMatchObject({ confirmed_carrier: 'dhl', configured_carrier: 'dhl' });
      expect(universal).not.toHaveBeenCalled();
    });
    it('asks DHL Paket again while DHL Express waits out its failure', async () => {
      const { router, direct } = setup();
      direct.mockResolvedValue(directValue('dhl'));
      const routing = state({ configured_carrier: 'dhl-express', failures: { 'dhl-express': { count: 2, kind: 'transport',
        retry_at: new Date(time.getTime() + 3_600_000).toISOString(), holder: 'dhl' } } });
      const result = await router.fetch(parcel({ carrier: 'dhl-express', tracking_number: number, carrier_data: { routing } }), true);
      expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['dhl']);
      expect(result.correction?.carrier).toBe('dhl');
    });
    it('keeps the holder with the failure while DHL Paket has nothing yet either', async () => {
      const { router, direct, universal } = setup();
      universal.mockRejectedValue(new NoHistoryError('Ship24', 'No history'));
      direct.mockImplementation(async (_parcel, asked) => {
        throw asked === 'dhl-express' ? division('parcel_de_division') : new NotFoundError('DHL');
      });
      const error = await router.fetch(parcel({ carrier: 'dhl-express', tracking_number: number }), true).catch((failure: unknown) => failure);
      expect(error).toBeInstanceOf(RoutingDeferred);
      expect((error as RoutingDeferred).routing.failures).toMatchObject({ 'dhl-express': { holder: 'dhl' }, dhl: { kind: 'not_found' } });
    });
    it('asks no other carrier when the record is of another division', async () => {
      const { router, direct } = setup();
      direct.mockRejectedValue(division('other_division'));
      const result = await router.fetch(parcel({ carrier: 'dhl-express', tracking_number: number }), true).catch((error: unknown) => error);
      expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['dhl-express']);
      expect(JSON.stringify(result)).not.toContain('"holder"');
    });
  });
  describe('a parcel its carrier hands to a network of its own brand', () => {
    const number = 'H00AAA0000000001';
    const international = (deliveryCarrier: string, deliveryTrackingNumber?: string) => new NoHistoryError('Evri UK',
      'An Evri International parcel', { deliveryCarrier, ...(deliveryTrackingNumber ? { deliveryTrackingNumber } : {}) });
    it('asks Evri International when Evri UK hands it the number, and files the parcel there', async () => {
      const { router, direct, universal } = setup();
      direct.mockImplementation(async (_parcel, asked) => {
        if (asked === 'evri-uk') throw international('evri');
        return directValue('evri');
      });
      const routing = state({ configured_carrier: 'evri-uk', discovered_carrier: 'evri-uk' });
      const result = await router.fetch(parcel({ carrier: 'evri-uk', tracking_number: number, carrier_data: { routing } }), true);
      expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['evri-uk', 'evri']);
      expect(result.correction?.carrier).toBe('evri');
      expect(result.result.routing).toMatchObject({ confirmed_carrier: 'evri', configured_carrier: 'evri' });
      expect(universal).not.toHaveBeenCalled();
    });
    it.each([['another brand', 'royal-mail', undefined], ['another number', 'evri', 'H00AAA0000000002']])(
      'asks no other carrier for a partner of %s', async (_case, partner, partnerNumber) => {
        const { router, direct } = setup();
        direct.mockRejectedValue(international(partner!, partnerNumber));
        const result = await router.fetch(parcel({ carrier: 'evri-uk', tracking_number: number }), true).catch((error: unknown) => error);
        expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['evri-uk']);
        expect(JSON.stringify(result)).not.toContain('"holder"');
      });
  });
  it('saves a correction and clears inputs belonging to the wrong carrier', async () => {
    const { router, direct } = setup();
    direct.mockRejectedValueOnce(new Error('wrong carrier'));
    const result = await router.fetch(parcel({ carrier: 'dhl', tracking_number: '1Z999AA10123456784',
      tracking_url: 'https://private.invalid/capability', dpd_postcode: '8000' }), false);
    expect(result.correction).toEqual({ carrier: 'ups', trackingUrl: null, postcode: null });
    expect(result.result).toMatchObject({ auto_changed_from: 'dhl', auto_changed_to: 'ups', auto_changed_at: time.toISOString() });
    expect(direct.mock.calls[1][0]).toMatchObject({ tracking_url: null, dpd_postcode: null });
  });
  it.each(['unknown', 'dhl'])('logs the carrier detection names for a parcel filed as %s without a detection warning', async (carrier) => {
    const { router, direct } = setup();
    direct.mockImplementation(async (_parcel, asked) => {
      if (asked !== 'ups') throw new NotFoundError(asked);
      return directValue('ups');
    });
    const result = await router.fetch(parcel({ carrier, tracking_number: '1Z999AA10123456784' }), false);
    expect(result.correction?.carrier).toBe('ups');
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('detected_carrier_confirmed', expect.objectContaining({ carrier, provider: 'ups' }));
    expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('carrier_mismatch_confirmed', expect.anything());
  });
  it('keeps the estimate fields an adapter does not read yet as a signal with the number, once each', async () => {
    const { router, direct } = setup();
    direct.mockResolvedValue({ ...directValue('ups'),
      result: { ...history(), unread_estimates: ['timeWindow', 'timeWindow', 'orderDates.max', 'not a path', 7] } });
    await router.fetch(parcel({ carrier: 'ups', tracking_number: '1Z999AA10123456784' }), false);
    const unread = vi.mocked(monitoring.reportRoutingEvent).mock.calls.filter(([code]) => code === 'unread_delivery_estimate');
    expect(unread.map(([, context]) => context)).toEqual([
      expect.objectContaining({ carrier: 'ups', provider: 'ups: timeWindow', trackingNumber: '1Z999AA10123456784' }),
      expect.objectContaining({ carrier: 'ups', provider: 'ups: orderDates.max' }),
    ]);
    expect(unread.some(([, context]) => 'value' in context)).toBe(false);
  });
  it('keeps with the signal the value of an unread estimate field the scraper gives, when it is a scalar', async () => {
    const fields = ['timeWindow.minutesAway', 'timeWindow.onTimeStatus', 'timeWindow.late', 'timeWindow', 'timeWindow.note', 'timeWindow.stopsAway'];
    const { router, direct } = setup();
    direct.mockResolvedValue({ ...directValue('ups'), result: { ...history(), unread_estimates: fields, unread_estimate_values: {
      'timeWindow.minutesAway': 12, 'timeWindow.onTimeStatus': ' ON_TIME ', 'timeWindow.late': false,
      timeWindow: { from: '10:00' }, 'timeWindow.note': 'x'.repeat(65), 'timeWindow.stopsAway': Number.NaN } } });
    await router.fetch(parcel({ carrier: 'ups', tracking_number: '1Z999AA10123456784' }), false);
    const unread = vi.mocked(monitoring.reportRoutingEvent).mock.calls.filter(([code]) => code === 'unread_delivery_estimate');
    expect(unread.map(([, context]) => [context.provider, context.value])).toEqual([
      ['ups: timeWindow.minutesAway', 12], ['ups: timeWindow.onTimeStatus', 'ON_TIME'], ['ups: timeWindow.late', false],
      ['ups: timeWindow', undefined], ['ups: timeWindow.note', undefined], ['ups: timeWindow.stopsAway', undefined],
    ]);
  });
  it("takes no health sample from a candidate's inconclusive answer, and keeps the filed carrier's", async () => {
    const { router, direct } = setup();
    direct.mockImplementation(async (_parcel, asked: string) => {
      const error = new IndeterminateError(asked);
      healthStepRecorder.lookup({ carrier: asked, finalStep: 'direct', outcome: 'indeterminate', errorType: error.name,
        durationMs: 1, attempts: 1, error });
      throw error;
    });
    const samples = new Map<string, HealthSample>();
    await observeTrackingHealth(samples, () => router.fetch(parcel({ carrier: 'dhl', tracking_number: '1Z999AA10123456784' }), false));
    expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['dhl', 'ups']);
    expect([...samples.keys()]).toEqual(['provider:dhl']);
  });
  it('logs the carrier detection asks first for a parcel filed as unknown without a detection warning', async () => {
    const { router, universal } = setup();
    // A 595000 export waybill: detection asks Nova Poshta first among the 14-digit carriers.
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'nova-poshta' });
    await router.fetch(parcel({ tracking_number: '59500000000012' }), false);
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('detected_carrier_confirmed', expect.objectContaining({ carrier: 'unknown', provider: 'nova-poshta' }));
    expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('carrier_mismatch_confirmed', expect.anything());
  });
  it('logs the carrier recognition asks first for the lookup country without a detection warning', async () => {
    // A made-up number in a shape only DHLink's low rule takes: recognition asks DHLink first.
    const yf = setup();
    yf.universal.mockResolvedValue({ ...history(), discovered_carrier: 'dhlink' });
    await yf.router.fetch(parcel({ tracking_number: 'YF2468013579CN' }), false);
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('detected_carrier_confirmed', expect.objectContaining({ carrier: 'unknown', provider: 'dhlink' }));
    expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('carrier_mismatch_confirmed', expect.anything());
    // Eleven digits: recognition asks GLS Poland first only for a parcel looked up from Poland.
    for (const [carrier_data, signal] of [[{ lookup_country_hint: 'PL' }, 'detected_carrier_confirmed'], [{}, 'carrier_mismatch_confirmed']] as const) {
      vi.mocked(monitoring.reportRoutingEvent).mockClear();
      const gls = setup();
      gls.universal.mockResolvedValue({ ...history(), discovered_carrier: 'gls-pl' });
      await gls.router.fetch(parcel({ tracking_number: '12345678901', carrier_data }), false);
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith(signal, expect.objectContaining({ carrier: 'unknown', provider: 'gls-pl' }));
    }
  });
  it('files a parcel filed as unknown under the carrier that answers and hands it on in the same lookup', async () => {
    const { router, direct, universal } = setup();
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'nova-poshta' });
    const handedOn = (earlierFollowUp?: true): RoutedResult => ({ sourceCarrierId: 'gofo', swissPostReady: null, handoffFallbackErrorType: null,
      earlierCarrierId: 'nova-poshta', earlierResult: history('2026-09-10T10:00:00Z'), ...(earlierFollowUp ? { earlierFollowUp } : {}),
      result: { ...history(), original_carrier: 'nova-poshta', active_tracking_carrier: 'gofo', active_tracking_number: 'GFUS01000000000001' } });
    direct.mockResolvedValue(handedOn());
    const result = await router.fetch(parcel({ tracking_number: '59500000000012' }), false);
    expect(direct.mock.calls.map(([, asked]) => asked)).toEqual(['nova-poshta']);
    expect(result.correction?.carrier).toBe('nova-poshta');
    expect(result.result.routing).toMatchObject({ configured_carrier: 'nova-poshta', confirmed_carrier: 'nova-poshta' });
    expect(result.result).toMatchObject({ auto_changed_from: 'unknown', auto_changed_to: 'nova-poshta', active_tracking_carrier: 'gofo' });
    // The delivery carrier answering alone, with the earlier one only asked again, files nothing.
    const followUp = setup();
    followUp.universal.mockResolvedValue({ ...history(), discovered_carrier: 'nova-poshta' });
    followUp.direct.mockResolvedValue(handedOn(true));
    expect((await followUp.router.fetch(parcel({ tracking_number: '59500000000012' }), false)).correction).toBeUndefined();
  });
  it('warns of a detection gap when a provider names a carrier detection does not', async () => {
    // Detection cannot place the number.
    const hinted = setup();
    hinted.universal.mockResolvedValue({ ...history(), discovered_carrier: 'ups' });
    await hinted.router.fetch(parcel(), false);
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('carrier_mismatch_confirmed', expect.objectContaining({ carrier: 'unknown', provider: 'ups' }));
    vi.mocked(monitoring.reportRoutingEvent).mockClear();
    // Detection names UPS, which does not know the parcel; the saved hint's carrier does.
    const contradicted = setup();
    contradicted.direct.mockImplementation(async (_parcel, asked) => {
      if (asked === 'ups') throw new NotFoundError('UPS');
      return directValue(asked);
    });
    const result = await contradicted.router.fetch(parcel({ tracking_number: '1Z999AA10123456784',
      carrier_data: { routing: state({ discovered_carrier: 'fedex' }) } }), false);
    expect(contradicted.direct.mock.calls.map(([, asked]) => asked)).toEqual(['ups', 'fedex']);
    expect(result.correction?.carrier).toBe('fedex');
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('carrier_mismatch_confirmed', expect.objectContaining({ carrier: 'unknown', provider: 'fedex' }));
    expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('detected_carrier_confirmed', expect.anything());
  });
  it.each([
    // FedEx's 12-digit check fails, and Yamato's mod 7 passes, for the first number; the reverse for the second.
    ['fedex', '123456789013', [['fedex', 'fedex-1']]],
    ['yamato', '123456789012', [['yamato', 'yamato-1']]],
    ['fedex', '123456789012', []],
    ['yamato', '123456789013', []],
  ])('counts the rules whose check digit hid %s when its own lookup first confirms %s', async (carrier, number, expected) => {
    const recorded = vi.spyOn(metrics, 'recordChecksumRejection').mockImplementation(() => undefined);
    const { router, direct } = setup();
    direct.mockImplementation(async (_parcel, asked) => directValue(asked));
    const result = await router.fetch(parcel({ carrier, tracking_number: number }), false);
    expect(recorded.mock.calls).toEqual(expected);
    expect(JSON.stringify(recorded.mock.calls)).not.toContain(number);
    // Later checks of the confirmed carrier count nothing more.
    recorded.mockClear();
    await router.fetch(parcel({ carrier, tracking_number: number, carrier_data: { routing: result.result.routing } }), false);
    expect(recorded).not.toHaveBeenCalled();
  });
  it('counts a hidden carrier that a provider names and its own lookup confirms, but not another carrier\'s answer', async () => {
    const recorded = vi.spyOn(metrics, 'recordChecksumRejection').mockImplementation(() => undefined);
    const named = setup();
    named.universal.mockResolvedValue({ ...history(), discovered_carrier: 'fedex' });
    named.direct.mockImplementation(async (_parcel, asked) => directValue(asked));
    const result = await named.router.fetch(parcel({ tracking_number: '123456789013' }), false);
    expect(result.correction?.carrier).toBe('fedex');
    expect(recorded.mock.calls).toEqual([['fedex', 'fedex-1']]);
    recorded.mockClear();
    // The answer of the carrier a handoff passed the parcel to confirms nothing about this number.
    const handoff = setup();
    handoff.direct.mockResolvedValue(directValue('ups'));
    await handoff.router.fetch(parcel({ carrier: 'fedex', tracking_number: '123456789013' }), false);
    expect(recorded).not.toHaveBeenCalled();
  });
  it.each([
    ['the same carrier and number', 'fedex', '123456789013', false],
    ['another carrier', 'yamato', '123456789013', true],
    ['the carrier for another number', 'fedex', '123456789000', true],
  ])('reports and counts a confirmation the sync cleared before only when it is new: %s', async (_label, carrier, number, news) => {
    const recorded = vi.spyOn(metrics, 'recordChecksumRejection').mockImplementation(() => undefined);
    const { router, direct, universal } = setup();
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'fedex' });
    direct.mockImplementation(async (_parcel, asked) => directValue(asked));
    const result = await router.fetch(parcel({ tracking_number: '123456789013',
      carrier_data: { routing: state({ cleared_confirmation: { carrier, number } }) } }), false);
    // Filed as a parcel never confirmed would be.
    expect(result.correction?.carrier).toBe('fedex');
    expect(result.result.routing).toMatchObject({ confirmed_carrier: 'fedex', confirmed_number: '123456789013' });
    expect(result.result.routing).not.toHaveProperty('cleared_confirmation');
    expect(recorded.mock.calls).toEqual(news ? [['fedex', 'fedex-1']] : []);
    expect(vi.mocked(monitoring.reportRoutingEvent).mock.calls.filter(([code]) => code === 'carrier_mismatch_confirmed'))
      .toHaveLength(news ? 1 : 0);
  });
  it('confirms a newly returned universal hint in the same sync and then uses only direct', async () => {
    const { router, direct, universal } = setup();
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'ups' });
    const result = await router.fetch(parcel(), false);
    expect(universal).toHaveBeenCalledOnce();
    expect(direct).toHaveBeenCalledWith(expect.objectContaining({ tracking_number: 'TEST1234' }), 'ups');
    expect(result.correction?.carrier).toBe('ups');
    const next = setup();
    const refreshed = await next.router.fetch(parcel({ carrier: 'ups', carrier_data: result.result }), false);
    expect(refreshed.correction).toBeUndefined();
    expect(next.universal).not.toHaveBeenCalled();
  });
  it.each(['failed', 'older', 'untimed', 'placeholder', 'terminal-conflict'])('keeps universal coverage when direct confirmation is %s', async (reason) => {
    const { router, direct, universal } = setup();
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'ups',
      ...(reason === 'terminal-conflict' ? { current_stage: 'delivered', status: 'delivered' } : {}) });
    if (reason === 'failed') direct.mockRejectedValue(new Error('not found'));
    if (reason === 'older') direct.mockResolvedValue({ ...directValue(), result: history('2026-09-09T11:00:00Z') });
    if (reason === 'untimed') direct.mockResolvedValue({ ...directValue(), result: { status: 'in_transit', events: [] } });
    if (reason === 'placeholder') direct.mockResolvedValue({ ...directValue(), result: { status: 'pending', events: [{ description: 'Waiting', stage: 'pending' }] } });
    const result = await router.fetch(parcel(), false);
    expect(result.correction).toBeUndefined();
    expect(result.result.tracking_provider).toBe('Ship24');
    expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
  });
  it('holds a provider-named carrier\'s not found for a day, without putting off the filed carrier', async () => {
    const { router, direct, universal } = setup();
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'ups' });
    direct.mockRejectedValue(new NotFoundError('UPS'));
    const result = await router.fetch(parcel(), false);
    expect(result.result.tracking_provider).toBe('Ship24');
    const routing = result.result.routing as JsonObject & { failures: JsonObject };
    expect(routing.failures.ups).toMatchObject({ kind: 'not_found', count: 1, retry_at: '2026-09-11T12:00:00.000Z' });
    // The filed carrier's turn is due as it was.
    expect(routing.direct_retry_at).toBe(time.toISOString());
    // Filed under it, or confirmed for the number, its not found is asked again within the hour.
    const filed = setup();
    filed.direct.mockRejectedValue(new NotFoundError('UPS'));
    filed.universal.mockResolvedValue({ ...history(), discovered_carrier: 'ups' });
    const own = await filed.router.fetch(parcel({ carrier: 'ups' }), false);
    expect((own.result.routing as JsonObject & { failures: JsonObject }).failures.ups)
      .toMatchObject({ kind: 'not_found', retry_at: '2026-09-10T13:00:00.000Z' });
  });
  it('takes the filed carrier\'s not found within the hour after it answered for the number as a passing miss, once', async () => {
    // Its gateway answered with the parcel seven seconds before, then with an empty reply (DHL eCommerce Iberia's).
    const moving = (routing: JsonObject, data: JsonObject = {}) => parcel({ carrier: 'spring-gds', tracking_number: '3SABCD826405193', dpd_postcode: '1234 AB',
      current_stage: 'out_for_delivery', carrier_data: { ...data, routing: state({ configured_carrier: 'spring-gds', confirmed_carrier: 'spring-gds',
        confirmed_number: '3SABCD826405193', last_success_at: '2026-09-10T11:59:53Z', ...routing }) } });
    const planned = { number: '3SABCD826405193', carriers: { 'spring-gds': [{ stage: 'out_for_delivery', time: '2026-09-10T15:00:00Z' }] } };
    const check = async (at: Date, routing: JsonObject, data: JsonObject = {}) => {
      const run = setup(at);
      run.direct.mockRejectedValue(new NotFoundError('Spring GDS'));
      run.universal.mockRejectedValue(new NotFoundError('Ship24'));
      const outcome = await run.router.fetch(moving(routing, data), false).catch((error: unknown) => error);
      expect(outcome).toBeInstanceOf(RoutingDeferred);
      return (outcome as RoutingDeferred).routing;
    };
    const first = await check(time, { planned });
    // Asked again in 15 minutes, as after a lost connection; the postcode is not refused, and what the carrier planned stays.
    expect(first.failures['spring-gds']).toMatchObject({ count: 1, kind: 'not_found', passing: true, retry_at: '2026-09-10T12:15:00.000Z' });
    expect(first.direct_retry_at).toBe('2026-09-10T12:15:00.000Z');
    expect(first).not.toHaveProperty('postcode_refused');
    expect(first.planned).toEqual(planned);
    // A second in a row is a not found as usual.
    const second = await check(new Date('2026-09-10T12:20:00Z'), first);
    expect(second.failures['spring-gds']).toMatchObject({ count: 2, kind: 'not_found', retry_at: '2026-09-10T14:20:00.000Z' });
    expect(second.failures['spring-gds']).not.toHaveProperty('passing');
    expect(second).toMatchObject({ postcode_refused: { carrier: 'spring-gds' } });
    expect(second).not.toHaveProperty('planned');
    // So is a first one over an hour after the last answer.
    const later = await check(time, { last_success_at: '2026-09-10T10:30:00Z' });
    expect(later.failures['spring-gds']).toMatchObject({ count: 1, kind: 'not_found', retry_at: '2026-09-10T13:00:00.000Z' });
    expect(later.failures['spring-gds']).not.toHaveProperty('passing');
    // And one after a provider's answer in the last hour, the carrier's own hours old.
    const provided = await check(time, {}, { tracking_provider: 'Ship24' });
    expect(provided.failures['spring-gds']).toMatchObject({ count: 1, kind: 'not_found', retry_at: '2026-09-10T13:00:00.000Z' });
    expect(provided.failures['spring-gds']).not.toHaveProperty('passing');
  });
  it.each([
    ['asks for it again', 'input_required', () => new InputRequiredError('PostNL', 'postcode')],
    ['finds it invalid', 'invalid_input', () => new InvalidInputError('PostNL', 'PostNL takes a Dutch delivery postcode')],
  ])('asks the filed carrier again at the next check when it %s once after answering with it', async (_label, kind, refusal) => {
    // It answered with that very postcode hours before: one refusal after it says nothing of the postcode.
    const number = '3SABCD826405193';
    const moving = (routing: JsonObject, postcode = '1234 AB') => parcel({ carrier: 'spring-gds', tracking_number: number,
      dpd_postcode: postcode, current_stage: 'in_transit', last_synced_at: '2026-09-10T11:45:00Z',
      carrier_data: { routing: state({ configured_carrier: 'spring-gds', confirmed_carrier: 'spring-gds', confirmed_number: number,
        confirmed_postcode: '1234 AB', last_success_at: '2026-09-10T08:00:00Z', ...routing }) } });
    const check = async (at: Date, routing: JsonObject, postcode?: string) => {
      const run = setup(at);
      run.direct.mockRejectedValue(refusal());
      run.universal.mockRejectedValue(new NoHistoryError('Ship24'));
      const outcome = await run.router.fetch(moving(routing, postcode), false)
        .catch((error: { routing: JsonObject }) => ({ result: { routing: error.routing } }));
      return outcome.result.routing as JsonObject & { failures: Record<string, JsonObject> };
    };
    const first = await check(time, {});
    expect(first.failures['spring-gds']).toMatchObject({ count: 1, kind, passing: true, retry_at: '2026-09-10T12:15:00.000Z' });
    expect(first.direct_retry_at).toBe('2026-09-10T12:15:00.000Z');
    expect(first).not.toHaveProperty('postcode_refused');
    // A second refusal in a row is one, told to the owner.
    const second = await check(new Date('2026-09-10T12:20:00Z'), first);
    expect(second.failures['spring-gds']).toMatchObject({ count: 2, kind });
    expect(second.failures['spring-gds']).not.toHaveProperty('passing');
    expect(second).toMatchObject({ postcode_refused: { carrier: 'spring-gds' } });
    // So is the first refusal of a postcode it never answered with: the owner changed it since.
    const changed = await check(time, {}, '5678 CD');
    expect(changed.failures['spring-gds']).not.toHaveProperty('passing');
    expect(changed).toMatchObject({ postcode_refused: { carrier: 'spring-gds' } });
  });
  it.each([
    ['no field for the number', 'fedex', '999999999999', ['2026-09-10T18:00:00.000Z', '2026-09-11T00:00:00.000Z', '2026-09-11T12:00:00.000Z', '2026-09-11T12:00:00.000Z']],
    ['a field the owner can fill', 'heppner', 'TEST1234', ['2026-09-10T12:15:00.000Z', '2026-09-10T12:30:00.000Z', '2026-09-10T13:00:00.000Z', '2026-09-10T14:00:00.000Z']],
  ])('waits for a carrier asking for an input with %s', async (_label, carrier, number, waits) => {
    let routing: JsonObject = state({ configured_carrier: carrier });
    for (const wait of waits) {
      const { router, direct, universal } = setup();
      direct.mockRejectedValue(new InputRequiredError(carrier, 'recipient verification'));
      universal.mockRejectedValue(new NoHistoryError('Ship24'));
      const failed = await router.fetch(parcel({ carrier, tracking_number: number, carrier_data: { routing } }), false)
        .catch((error: { routing: JsonObject }) => ({ result: { routing: error.routing } }));
      routing = failed.result.routing as JsonObject;
      const failure = (routing as { failures: Record<string, JsonObject> }).failures[carrier]!;
      expect(failure.retry_at).toBe(wait);
      // The next check comes once the wait is over.
      routing = { ...routing, failures: { [carrier]: { ...failure, retry_at: time.toISOString() } } };
    }
  });
  it.each([
    ['holds the number but withholds its scans', 'tracking_withheld',
      ['2026-09-10T18:00:00.000Z', '2026-09-11T00:00:00.000Z', '2026-09-11T12:00:00.000Z', '2026-09-11T12:00:00.000Z']],
    ['does not know the item yet', 'portal_not_found',
      ['2026-09-10T12:15:00.000Z', '2026-09-10T12:30:00.000Z', '2026-09-10T13:00:00.000Z', '2026-09-10T14:00:00.000Z']],
  ])('waits for a carrier that %s, an answer without history', async (_label, reason, waits) => {
    let routing: JsonObject = state({ configured_carrier: 'orlen-paczka' });
    for (const wait of waits) {
      const { router, direct, universal } = setup();
      direct.mockRejectedValue(new IndeterminateError('ORLEN Paczka', 'No tracking for this number', { reason }));
      universal.mockRejectedValue(new NoHistoryError('Ship24'));
      const failed = await router.fetch(parcel({ carrier: 'orlen-paczka', carrier_data: { routing } }), false)
        .catch((error: { routing: JsonObject }) => ({ result: { routing: error.routing } }));
      routing = failed.result.routing as JsonObject;
      const failure = (routing as { failures: Record<string, JsonObject> }).failures['orlen-paczka']!;
      expect(failure).toMatchObject({ kind: 'no_history', retry_at: wait });
      expect(failure.withheld === true).toBe(reason === 'tracking_withheld');
      routing = { ...routing, failures: { 'orlen-paczka': { ...failure, retry_at: time.toISOString() } } };
    }
  });
  it('records a named carrier\'s answer behind the provider\'s delivered stage it sets aside', async () => {
    const { router, direct, universal } = setup();
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'ups', current_stage: 'delivered', status: 'delivered' });
    const first = await router.fetch(parcel(), false);
    expect(first.result.current_stage).toBe('delivered');
    expect(first.result.routing).toMatchObject({ set_aside: { ups: { reason: 'behind_final', checked_at: time.toISOString(), count: 1 } } });
    const setAside = (first.result.routing as JsonObject).set_aside as JsonObject;
    expect(setAside.ups).not.toHaveProperty('newest');
    const again = await router.fetch(parcel({ carrier_data: { routing: state({ set_aside: setAside }) } }), false);
    expect(again.result.routing).toMatchObject({ set_aside: { ups: { reason: 'behind_final', count: 2 } } });
    expect(direct).toHaveBeenCalledTimes(2);
  });
  it('takes a named carrier\'s delivery that only its status declares, behind the provider\'s delivered stage', async () => {
    const { router, direct, universal } = setup();
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'ups', current_stage: 'delivered', status: 'delivered' });
    direct.mockResolvedValue({ ...directValue(), result: { status: 'delivered', last_update: '2026-09-10T11:30:00Z',
      events: [{ time: '2026-09-10T11:30:00Z', description: 'Delivered', stage: 'delivered' }] } });
    const result = await router.fetch(parcel(), false);
    expect(result.sourceCarrierId).toBe('ups');
    expect(result.result.tracking_provider).toBeUndefined();
    expect(result.result.routing).not.toHaveProperty('set_aside');
    expect(result.result.routing).toMatchObject({ confirmed_carrier: 'ups' });
  });
  describe('a named carrier older than the parcel\'s newest scan', () => {
    // The provider's copies of the carrier's scans, read hours late, set the watermark.
    const named = (routing: JsonObject = {}) => parcel({ current_stage: 'in_transit', carrier_data: { routing: state({
      discovered_carrier: 'ups', preferred_provider: 'Ship24', last_event_at: '2026-09-10T11:00:00.000Z', ...routing }) } });
    const older = () => ({ ...directValue(), result: history('2026-09-10T03:00:00Z') });
    // The next carrier of a handoff lists its pre-advice after the first carrier's scans.
    const preAdvice = (): RoutedResult => ({ ...directValue(), result: { status: 'pending', current_stage: 'registered', last_update: '2026-09-10T11:30:00Z',
      events: [{ time: '2026-09-10T11:30:00Z', description: 'Order created', stage: 'registered' }] } });

    it('takes the carrier when the copies explain the watermark', async () => {
      const withoutCopies = vi.fn().mockReturnValue(Date.parse('2026-09-10T03:00:00Z'));
      const { router, direct, universal } = setup(time, { withoutCopies });
      direct.mockResolvedValue(older());
      const result = await router.fetch(named(), false);
      expect(withoutCopies).toHaveBeenCalledExactlyOnceWith(Date.parse('2026-09-10T11:00:00Z'), expect.objectContaining({ sourceCarrierId: 'ups' }), undefined);
      expect(result).toMatchObject({ sourceCarrierId: 'ups', correction: { carrier: 'ups' },
        result: { routing: { confirmed_carrier: 'ups', last_event_at: '2026-09-10T03:00:00.000Z' } } });
      expect(universal).not.toHaveBeenCalled();
    });

    it('keeps the provider when the copies leave a newer scan', async () => {
      const withoutCopies = vi.fn().mockReturnValue(Date.parse('2026-09-10T05:00:00Z'));
      const { router, direct, universal } = setup(time, { withoutCopies });
      direct.mockResolvedValue(older());
      const result = await router.fetch(named(), false);
      expect(result.correction).toBeUndefined();
      expect(result.result.tracking_provider).toBe(universal.mock.calls[0][0]);
      expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
    });

    it('reads a scan dated to the minute as new as anything within that minute', async () => {
      const { router, direct } = setup();
      const answer = async (stamp: string) => {
        direct.mockResolvedValue({ ...directValue(), result: history(stamp) });
        return router.fetch(named({ last_event_at: '2026-09-10T11:00:41.250Z' }), false);
      };
      expect(await answer('2026-09-10T11:00:00Z')).toMatchObject({ sourceCarrierId: 'ups', correction: { carrier: 'ups' } });
      // The minute before is older, and so is a scan read to the second.
      for (const stamp of ['2026-09-10T10:59:00Z', '2026-09-10T11:00:12Z']) {
        expect((await answer(stamp)).result.routing).toMatchObject({ set_aside: { ups: { reason: 'older', newest: new Date(stamp).toISOString() } } });
      }
    });

    it('records the answer it sets aside, and the checks in a row that set the same one aside, until one is taken', async () => {
      const withoutCopies = vi.fn().mockReturnValue(Date.parse('2026-09-10T05:00:00Z'));
      // The parcel already holds the answer's scans: it only knows an earlier leg.
      const newScans = vi.fn().mockReturnValue(0);
      const { router, direct } = setup(time, { withoutCopies, newScans });
      direct.mockResolvedValue(older());
      const aside = { checked_at: time.toISOString(), newest: '2026-09-10T03:00:00.000Z', watermark: '2026-09-10T11:00:00.000Z', new_scans: 0 };
      const first = await router.fetch(named(), false);
      expect(first.result.routing).toMatchObject({ set_aside: { ups: { ...aside, count: 1 } } });
      const setAside = (first.result.routing as JsonObject).set_aside as JsonObject;
      const again = await router.fetch(named({ set_aside: setAside }), false);
      expect(again.result.routing).toMatchObject({ set_aside: { ups: { ...aside, count: 2 } } });
      // Another answer, still older, starts over; this one holds a scan the parcel lacks.
      newScans.mockReturnValue(1);
      direct.mockResolvedValue({ ...directValue(), result: history('2026-09-10T04:00:00Z') });
      const other = await router.fetch(named({ set_aside: setAside }), false);
      expect(other.result.routing).toMatchObject({ set_aside: { ups: { ...aside, newest: '2026-09-10T04:00:00.000Z', count: 1, new_scans: 1 } } });
      expect(newScans).toHaveBeenLastCalledWith(expect.objectContaining({ sourceCarrierId: 'ups' }));
      // A newer one is taken, and nothing is left set aside.
      direct.mockResolvedValue({ ...directValue(), result: history('2026-09-10T11:30:00Z') });
      const taken = await router.fetch(named({ set_aside: setAside }), false);
      expect(taken).toMatchObject({ sourceCarrierId: 'ups', correction: { carrier: 'ups' } });
      expect(taken.result.routing).not.toHaveProperty('set_aside');
    });

    it('sets aside a label newer than the parcel\'s progress, which moves nothing, and asks the provider', async () => {
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(preAdvice());
      const result = await router.fetch(named(), false);
      expect(universal).toHaveBeenCalledOnce();
      expect(result.correction).toBeUndefined();
      expect(result.result.tracking_provider).toBe(universal.mock.calls[0][0]);
      expect(result.result.routing).toMatchObject({ set_aside: { ups: { reason: 'no_movement' } } });
      expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
    });

    it('sets aside the label of the carrier confirmed for a parcel still filed unknown, and asks the provider', async () => {
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(preAdvice());
      const result = await router.fetch(named({ confirmed_carrier: 'ups', confirmed_number: 'TEST1234' }), false);
      expect(direct).toHaveBeenCalledWith(expect.anything(), 'ups');
      expect(universal).toHaveBeenCalledOnce();
      expect(result.correction).toBeUndefined();
      expect(result.result.tracking_provider).toBe(universal.mock.calls[0][0]);
      expect(result.result.routing).toMatchObject({ set_aside: { ups: { reason: 'no_movement' } } });
    });

    it('keeps the progress of a provider over the label of the carrier it names', async () => {
      const { router, direct, universal } = setup();
      universal.mockResolvedValue({ ...history(), discovered_carrier: 'ups' });
      direct.mockResolvedValue(preAdvice());
      const result = await router.fetch(parcel(), false);
      expect(direct).toHaveBeenCalledWith(expect.anything(), 'ups');
      expect(result.correction).toBeUndefined();
      expect(result.result).toMatchObject({ tracking_provider: 'Ship24', current_stage: 'in_transit',
        routing: { set_aside: { ups: { reason: 'no_movement' } } } });
      expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
    });

    it('records an answer without movement it sets aside, without a scan to hold against the parcel\'s', async () => {
      const { router, direct } = setup();
      direct.mockResolvedValue({ ...directValue(), result: thinHistory() });
      const first = await router.fetch(named(), false);
      expect(first.correction).toBeUndefined();
      expect(first.result.routing).toMatchObject({ set_aside: { ups: { reason: 'no_movement', checked_at: time.toISOString(), count: 1 } } });
      const setAside = (first.result.routing as JsonObject).set_aside as JsonObject;
      expect(setAside.ups).not.toHaveProperty('newest');
      const again = await router.fetch(named({ set_aside: setAside }), false);
      expect(again.result.routing).toMatchObject({ set_aside: { ups: { reason: 'no_movement', count: 2 } } });
      // An answer that moved but is older starts over, for that reason.
      direct.mockResolvedValue(older());
      const other = await router.fetch(named({ set_aside: setAside }), false);
      expect(other.result.routing).toMatchObject({ set_aside: { ups: { reason: 'older', newest: '2026-09-10T03:00:00.000Z', count: 1 } } });
    });

    it('sets aside an answer without a date as undated, neither older nor newer than the parcel', async () => {
      const withoutCopies = vi.fn().mockReturnValue(Date.parse('2026-09-10T03:00:00Z'));
      const { router, direct, universal } = setup(time, { withoutCopies });
      direct.mockResolvedValue({ ...directValue(), result: { status: 'in_transit', current_stage: 'in_transit', last_update: null,
        events: [{ description: 'In transit', stage: 'in_transit' }] } });
      const first = await router.fetch(named(), false);
      expect(first.correction).toBeUndefined();
      expect(first.result.tracking_provider).toBe(universal.mock.calls[0][0]);
      expect(first.result.routing).not.toHaveProperty('confirmed_carrier');
      expect(first.result.routing).toMatchObject({ last_event_at: '2026-09-10T11:00:00.000Z',
        set_aside: { ups: { reason: 'undated', checked_at: time.toISOString(), count: 1 } } });
      const setAside = (first.result.routing as JsonObject).set_aside as JsonObject;
      expect(setAside.ups).not.toHaveProperty('newest');
      expect(setAside.ups).not.toHaveProperty('watermark');
      expect(withoutCopies).not.toHaveBeenCalled();
      const again = await router.fetch(named({ set_aside: setAside }), false);
      expect(again.result.routing).toMatchObject({ set_aside: { ups: { reason: 'undated', count: 2 } } });
    });

    it('takes an answer of days alone that goes past the parcel only while no provider has progress', async () => {
      const daysPast = vi.fn().mockReturnValue(true);
      const { router, direct, universal } = setup(time, { daysPast });
      const answer = { ...directValue(), result: { status: 'delivered', current_stage: 'delivered', last_update: null, last_update_local: '2026-09-10',
        events: [{ local_time: '2026-09-10', description: 'Delivered', stage: 'delivered' }] } };
      direct.mockResolvedValue(answer);
      // A provider that shows the parcel moving serves it.
      const served = await router.fetch(named(), false);
      expect(served.correction).toBeUndefined();
      expect(served.result.routing).toMatchObject({ set_aside: { ups: { reason: 'undated', count: 1 } } });
      const setAside = (served.result.routing as JsonObject).set_aside as JsonObject;
      for (const silent of [
        () => universal.mockResolvedValue(preAdvice().result),
        () => universal.mockImplementation(async (source) => { throw new NotFoundError(source); }),
      ]) {
        silent();
        universal.mockClear();
        const taken = await router.fetch(named({ set_aside: setAside }), false);
        expect(universal).toHaveBeenCalled();
        expect(taken).toMatchObject({ sourceCarrierId: 'ups', correction: { carrier: 'ups' },
          result: { current_stage: 'delivered', routing: { confirmed_carrier: 'ups' } } });
        expect(taken.result.routing).not.toHaveProperty('set_aside');
        expect(taken.result).not.toHaveProperty('tracking_provider');
      }
      expect(daysPast).toHaveBeenLastCalledWith(expect.objectContaining({ sourceCarrierId: 'ups' }), false);
      // A parcel handed to another carrier stays with it.
      const handed = named({ set_aside: setAside });
      const stays = await router.fetch({ ...handed, carrier_data: { ...(handed.carrier_data as JsonObject), original_carrier: 'dhl', active_tracking_carrier: 'usps' } }, false)
        .catch((error: unknown) => error);
      expect((stays as RoutingDeferred).routing).toMatchObject({ set_aside: { ups: { reason: 'undated', count: 2 } } });
      // One that goes no further than the parcel stays aside.
      daysPast.mockReturnValue(false);
      const refused = await router.fetch(named({ set_aside: setAside }), false).catch((error: unknown) => error);
      expect(refused).toBeInstanceOf(RoutingDeferred);
      expect((refused as RoutingDeferred).routing).toMatchObject({ set_aside: { ups: { reason: 'undated', count: 2 } } });
    });

    it('keeps what the reader gave for the carrier confirmed before, whose days it takes once the one chosen by hand has none', async () => {
      const daysPast = vi.fn().mockReturnValue(true);
      const { router, direct, universal } = setup(time, { daysPast });
      const given = { confirmed_tracking_url: 'https://example.test/track?key=1', confirmed_postcode: '75001' };
      direct.mockImplementation(async (_parcel: JsonObject, carrier: string) => {
        if (carrier !== 'ups') throw new NotFoundError(carrier);
        return { ...directValue(), result: { status: 'in_transit', current_stage: 'in_transit', last_update: null, last_update_local: '2026-09-10',
          events: [{ local_time: '2026-09-10', description: 'Sorted', stage: 'in_transit' }] } };
      });
      universal.mockImplementation(async (source) => { throw new NotFoundError(source); });
      const taken = await router.fetch(parcel({ carrier: 'fedex', current_stage: 'in_transit', carrier_data: { routing: state({ configured_carrier: 'ups',
        confirmed_carrier: 'ups', confirmed_number: 'TEST1234', last_event_at: '2026-09-09T11:00:00.000Z', ...given }) } }), false);
      expect(direct.mock.calls.map((call) => call[1])).toEqual(['fedex', 'ups']);
      expect(daysPast).toHaveBeenCalledWith(expect.objectContaining({ sourceCarrierId: 'ups' }), true);
      expect(taken).toMatchObject({ sourceCarrierId: 'ups', result: { routing: { confirmed_carrier: 'ups', ...given } } });
      // The carrier the parcel is filed under takes what its reader changes.
      const changed = await router.fetch(parcel({ carrier: 'ups', dpd_postcode: '69001', current_stage: 'in_transit', carrier_data: { routing: state({
        configured_carrier: 'ups', confirmed_carrier: 'ups', confirmed_number: 'TEST1234', ...given }) } }), false);
      expect(changed.result.routing).toMatchObject({ confirmed_postcode: '69001', confirmed_tracking_url: null });
    });

    it('holds the carrier against the copies in the answer of the provider that names it', async () => {
      const withoutCopies = vi.fn((watermark: number) => watermark > Date.parse('2026-09-10T11:00:00Z') ? Date.parse('2026-09-10T03:00:00Z') : watermark);
      const { router, direct, universal } = setup(time, { withoutCopies });
      const copies = { ...history('2026-09-10T11:30:00Z'), discovered_carrier: 'ups' };
      universal.mockResolvedValue(copies);
      direct.mockResolvedValue(older());
      const result = await router.fetch(parcel({ current_stage: 'in_transit',
        carrier_data: { routing: state({ last_event_at: '2026-09-10T11:00:00.000Z' }) } }), false);
      expect(withoutCopies).toHaveBeenCalledExactlyOnceWith(Date.parse('2026-09-10T11:30:00Z'), expect.objectContaining({ sourceCarrierId: 'ups' }), expect.objectContaining({ tracking_provider: 'Ship24', events: copies.events }));
      expect(result).toMatchObject({ sourceCarrierId: 'ups', result: { routing: { confirmed_carrier: 'ups' } } });
    });
  });
  it('does not repeat the failing selected scraper when the universal names it', async () => {
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new Error('down'));
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'ups' });
    const result = await router.fetch(parcel({ carrier: 'ups' }), false);
    expect(direct).toHaveBeenCalledOnce();
    expect(result.correction).toBeUndefined();
    expect(result.result.tracking_provider).toBe(universal.mock.calls[0][0]);
  });
  it.each(['ups', 'unknown'])('sets aside a provider\'s copies of the rows the carrier holds back as written ahead, for a parcel filed under %s', async (carrier) => {
    fixedPlan('Ship24', '17TRACK');
    const { router, direct, universal } = setup();
    // The carrier's row at 11:00 UTC, which it wrote days before.
    direct.mockRejectedValue(new NoHistoryError('UPS', 'UPS has no scans for the shipment yet',
      { reason: 'written_ahead', writtenAhead: ['2026-09-10T19:00:00+08:00'] }));
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'ups' });
    await expect(router.fetch(parcel({ carrier }), false)).rejects.toBeInstanceOf(RoutingDeferred);
    const earlier = { time: '2026-09-10T09:00:00Z', description: 'Accepted', stage: 'accepted' };
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'ups', events: [...history().events!, earlier] });
    const result = await router.fetch(parcel({ carrier }), false);
    expect(result.result).toMatchObject({ tracking_provider: 'Ship24', last_update: earlier.time, events: [earlier] });
  });
  it('keeps setting aside a provider\'s copies of the rows a carrier named as written ahead once it answers without them', async () => {
    const { router, direct, universal } = setup();
    const clock = '2026-09-10T19:00:00+08:00';
    // The carrier's scripted delivery at 11:00 UTC, which it wrote days before, and a provider relaying it.
    direct.mockRejectedValue(new NoHistoryError('UPS', 'UPS has no scans for the shipment yet', { reason: 'written_ahead', writtenAhead: [clock] }));
    const script: CarrierResult = { status: 'delivered', current_stage: 'delivered', last_update: '2026-09-10T11:00:00Z', discovered_carrier: 'ups',
      events: [{ time: '2026-09-10T11:00:00Z', description: 'Delivered', stage: 'delivered' }] };
    universal.mockResolvedValue(script);
    const first = await router.fetch(parcel({ carrier: 'ups' }), false).catch((error: unknown) => error);
    expect(first).toBeInstanceOf(RoutingDeferred);
    const writtenAhead = (first as RoutingDeferred).routing.written_ahead;
    expect(writtenAhead).toEqual({ number: 'TEST1234', carriers: { ups: [clock] } });
    // The next check, its cooldowns over.
    const routing = state({ configured_carrier: 'ups', written_ahead: writtenAhead });
    // The carrier's lookup then has no scans and names none: the provider's copy is still its script.
    direct.mockRejectedValue(new NoHistoryError('UPS', 'UPS has no scans for the shipment yet'));
    universal.mockClear();
    const again = await router.fetch(parcel({ carrier: 'ups', carrier_data: { routing } }), false).catch((error: unknown) => error);
    expect(universal).toHaveBeenCalled();
    expect(again).toBeInstanceOf(RoutingDeferred);
    expect((again as RoutingDeferred).routing.written_ahead).toEqual(writtenAhead);
    // Another number is another parcel's.
    await expect(router.fetch(parcel({ carrier: 'ups', tracking_number: 'TEST5678', carrier_data: { routing } }), false))
      .resolves.toMatchObject({ result: { current_stage: 'delivered' } });
    // The carrier's own answer showing the row at its clock frees it.
    direct.mockResolvedValue({ ...directValue(), result: script });
    const shown = await router.fetch(parcel({ carrier: 'ups', carrier_data: { routing } }), false);
    expect(shown.result.routing).not.toHaveProperty('written_ahead');
  });
  it('keeps the steps a carrier plans for the timeline until its next answer, or its finding no history, replaces them', async () => {
    const { router, direct, universal } = setup();
    const planned = [{ time: '2026-09-12T10:00:00+08:00', description: 'Departed the origin hub', stage: 'in_transit' },
      { time: '2026-09-15T15:00:00+08:00', description: 'Delivered', stage: 'delivered' }];
    direct.mockResolvedValue({ ...directValue('posti'), earlierCarrierId: 'la-poste', earlierResult: history(),
      result: { ...history(), planned_events: planned } as CarrierResult });
    const handoff = await router.fetch(parcel({ carrier: 'la-poste' }), false);
    expect((handoff.result.routing as JsonObject).planned).toEqual({ number: 'TEST1234', carriers: { posti: planned } });
    // The carrier answers with its scan and lists, beside it, the steps it wrote ahead.
    direct.mockResolvedValue({ ...directValue(), result: { ...history(), planned_events: planned } as CarrierResult });
    const first = await router.fetch(parcel({ carrier: 'ups' }), false);
    const kept = (first.result.routing as JsonObject).planned;
    expect(kept).toEqual({ number: 'TEST1234', carriers: { ups: planned } });
    // Its list is never the parcel's data.
    expect(first.result).toHaveProperty('planned_events');
    // A failed check keeps them.
    const routing = state({ configured_carrier: 'ups', confirmed_carrier: 'ups', confirmed_number: 'TEST1234', planned: kept });
    direct.mockRejectedValue(new TransportError('UPS', 'down'));
    universal.mockResolvedValue(history());
    const failed = await router.fetch(parcel({ carrier: 'ups', carrier_data: { routing } }), false);
    expect((failed.result.routing as JsonObject).planned).toEqual(kept);
    // Its answer without a plan drops them; another number's plan is not this parcel's.
    direct.mockResolvedValue(directValue());
    const answered = await router.fetch(parcel({ carrier: 'ups', carrier_data: { routing } }), false);
    expect(answered.result.routing).not.toHaveProperty('planned');
    // Finding no history for the number, it lists what it still plans.
    const error = Object.assign(new NoHistoryError('UPS', 'UPS has no scans for the shipment yet', { reason: 'written_ahead' }), { plannedEvents: planned.slice(1) });
    direct.mockRejectedValue(error);
    const empty = await router.fetch(parcel({ carrier: 'ups', carrier_data: { routing } }), false).catch((value: unknown) => value);
    const left = empty instanceof RoutingDeferred ? empty.routing : (empty as RoutedResult).result.routing as JsonObject;
    expect(left.planned).toEqual({ number: 'TEST1234', carriers: { ups: planned.slice(1) } });
  });
  it('keeps every step a carrier with no scans wrote ahead, a delivery whose time has passed too, and sets aside a provider\'s copy of it', async () => {
    const { router, direct, universal } = setup();
    // At 12:00 UTC: the departure and the delivery at 11:00 UTC have passed, the proof of delivery is still ahead.
    const script = [{ time: '2026-09-08T10:00:00+08:00', description: 'Departed the origin hub', stage: 'in_transit' },
      { time: '2026-09-10T19:00:00+08:00', description: 'Delivered', stage: 'delivered' },
      { local_time: '2026-09-15T10:00:00', description: 'Proof of delivery filed' }];
    const clocks = ['2026-09-08T10:00:00+08:00', '2026-09-10T19:00:00+08:00', '2026-09-15T10:00:00'];
    direct.mockRejectedValue(new NoHistoryError('UPS', 'UPS has no scans for the shipment yet', { reason: 'written_ahead', writtenAhead: clocks,
      cause: Object.assign(new Error('script'), { plannedEvents: script }) }));
    universal.mockResolvedValue({ status: 'delivered', current_stage: 'delivered', last_update: '2026-09-10T11:00:00Z', discovered_carrier: 'ups',
      events: [{ time: '2026-09-10T11:00:00Z', description: 'Delivered', stage: 'delivered' }] });
    const deferred = await router.fetch(parcel({ carrier: 'ups' }), false).catch((error: unknown) => error);
    expect(deferred).toBeInstanceOf(RoutingDeferred);
    expect((deferred as RoutingDeferred).routing).toMatchObject({
      planned: { number: 'TEST1234', carriers: { ups: script } },
      written_ahead: { number: 'TEST1234', carriers: { ups: clocks } },
    });
  });
  it('sets aside a provider\'s copies of the rows a carrier answering on local clocks names as written ahead', async () => {
    fixedPlan('Ship24');
    const { router, direct, universal } = setup();
    // The carrier answers with a scan on its wall clock and names its row at 11:00 UTC, written days before, beside it.
    direct.mockResolvedValue({ ...yearlessYamato(), result: { ...yearlessYamato().result, written_ahead: ['2026-09-10T19:00:00+08:00'] } });
    const earlier = { time: '2026-09-10T09:00:00Z', description: 'Accepted', stage: 'accepted' };
    universal.mockResolvedValue({ ...history(), events: [...history().events!, earlier] });
    const result = await router.fetch(parcel({ carrier: 'yamato', tracking_number: '123456789012' }), false);
    expect(result.result).toMatchObject({ tracking_provider: 'Ship24', last_update: earlier.time });
    expect(result.result.events?.map((event) => event.time)).not.toContain('2026-09-10T11:00:00Z');
  });
  it.each([[true, 'holds back'], [false, 'keeps']])('%s: %s a provider\'s copy of a scan the delivery carrier entered ahead of its time', async (planned) => {
    const { router, direct, universal } = setup(time, { plannedScans: (carrier) => planned && carrier === 'usps' });
    direct.mockRejectedValue(new ChallengeError('Spring GDS', 'Tracking challenged'));
    // USPS entered the scan at 12:46 UTC in advance; a clock a few minutes fast is no plan.
    const ahead = { time: '2026-09-10T05:46:00-07:00', description: 'Inbound Out of Customs', stage: 'in_transit' as const };
    const fast = { time: '2026-09-10T12:04:00Z', description: 'Departed USPS Facility', stage: 'in_transit' as const };
    universal.mockResolvedValue({ ...history(), last_update: ahead.time, last_status_text: ahead.description, events: [ahead, fast, ...history().events!] });
    const result = await router.fetch(parcel({ carrier: 'spring-gds', carrier_data: { original_carrier: 'spring-gds', active_tracking_carrier: 'usps' } }), false);
    expect(result.result.events?.map((event) => event.time)).toEqual([...(planned ? [] : [ahead.time]), fast.time, '2026-09-10T11:00:00Z']);
    expect(result.result).toMatchObject(planned ? { last_update: fast.time, last_status_text: fast.description } : { last_update: ahead.time });
  });
  it.each(['saved', 'discovered'])('shows a %s earlier leg handing the parcel to its carrier without swapping', async (hint) => {
    const number = 'CNPRT90000000000000000017';
    const { router, direct, universal } = setup();
    // A customs agent that names no partner hands the parcel on under the same number. AliExpress and CACESA, which
    // detection names as the number's origins, do not know it.
    direct.mockImplementation(async (_parcel, carrier) => {
      if (['ecoscooting', 'aliexpress', 'cacesa'].includes(carrier)) throw new NotFoundError(carrier);
      return { ...directValue(carrier), result: { ...history(), delivery_tracking_number: number } };
    });
    universal.mockResolvedValue({ ...history('2026-09-10T10:00:00Z'), discovered_carrier: 'ups' });
    const result = await router.fetch(parcel({ carrier: 'ecoscooting', tracking_number: number, carrier_data: {
      routing: state({ configured_carrier: 'ecoscooting', confirmed_carrier: 'ecoscooting', confirmed_number: number,
        ...(hint === 'saved' ? { discovered_carrier: 'ups' } : {}) }),
    } }), false);
    expect(result.sourceCarrierId).toBe('ups');
    expect(result.correction).toBeUndefined();
    expect(result.result).not.toHaveProperty('auto_changed_to');
    expect(result.result.routing).toMatchObject({ configured_carrier: 'ecoscooting', confirmed_carrier: 'ecoscooting' });
    expect(vi.mocked(monitoring.reportRoutingEvent).mock.calls.map(([code]) => code)).not.toContain('carrier_mismatch_confirmed');
    // Once its not-found cooldown is over, the filed carrier is asked first again.
    const next = setup(new Date('2026-09-10T14:00:00Z'));
    await next.router.fetch(parcel({ carrier: 'ecoscooting', tracking_number: number, carrier_data: result.result }), false);
    expect(next.direct.mock.calls[0]?.[1]).toBe('ecoscooting');
  });
  it('keeps a SHEIN parcel under Paack when CACESA, the customs leg, hands it on under the same number', async () => {
    // C, the order date and eight digits: detection offers Paack and Ecoscooting, and claims it for neither.
    const number = 'C26010100000001';
    const { router, direct, universal } = setup();
    direct.mockImplementation(async (_parcel, carrier) => {
      if (carrier === 'paack') throw new RateLimitedError('Paack');
      return { ...directValue(carrier), result: { ...history(), delivery_tracking_number: number } };
    });
    universal.mockResolvedValue({ ...history('2026-09-10T10:00:00Z'), discovered_carrier: 'cacesa' });
    const result = await router.fetch(parcel({ carrier: 'paack', tracking_number: number }), false);
    expect(result.correction).toBeUndefined();
    expect(vi.mocked(monitoring.reportRoutingEvent).mock.calls.map(([code]) => code)).not.toContain('carrier_mismatch_confirmed');
  });
  it('raises no carrier mismatch when the carrier a parcel was handed to answers only when asked again by name', async () => {
    // JRT handed the parcel to DHL under this very number. The handoff's lookup of DHL gives no answer to go by, and
    // DHL, the carrier a provider named too, answers when the same check asks it itself.
    const number = 'UP0000000000000017';
    const saved = { original_carrier: 'jrt', original_tracking_number: number, active_tracking_carrier: 'dhl', active_tracking_number: number,
      routing: state({ configured_carrier: 'jrt', confirmed_carrier: 'jrt', confirmed_number: number, discovered_carrier: 'dhl' }) };
    const answered = async (carrier_data: JsonObject) => {
      vi.mocked(monitoring.reportRoutingEvent).mockClear();
      const { router, direct } = setup();
      direct.mockImplementation(async (_parcel, carrier) => {
        if (carrier === 'jrt') throw new IndeterminateError('DHL', 'DHL gave no answer');
        return directValue(carrier);
      });
      const result = await router.fetch(parcel({ carrier: 'jrt', tracking_number: number, current_stage: 'in_transit', carrier_data }), false);
      expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['jrt', 'dhl']);
      expect(result.sourceCarrierId).toBe('dhl');
      return vi.mocked(monitoring.reportRoutingEvent).mock.calls.map(([code]) => code);
    };
    expect(await answered(saved)).not.toContain('carrier_mismatch_confirmed');
    // Before the handoff, DHL answering for a JRT parcel's number is the signal.
    expect(await answered({ routing: saved.routing })).toContain('carrier_mismatch_confirmed');
  });
  it('does not relabel an established cross-border journey', async () => {
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new Error('down'));
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'ups' });
    const result = await router.fetch(parcel({ carrier: 'dhl', carrier_data: {
      original_carrier: 'dhl', active_tracking_carrier: 'swiss-post', active_tracking_number: 'LOCAL1234',
    } }), false);
    expect(direct).toHaveBeenCalledOnce();
    expect(result.correction).toBeUndefined();
  });
  it('waits an hour, as for a refused number, on a number its carrier finds several parcels under', async () => {
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new IndeterminateError('Australia Post', 'Several articles', { reason: 'several_parcels' }));
    universal.mockRejectedValue(new NotFoundError('Provider'));
    const deferred = await router.fetch(parcel({ carrier: 'australia-post' }), false).catch((error: unknown) => error);
    expect(deferred).toBeInstanceOf(RoutingDeferred);
    const routing = (deferred as RoutingDeferred).routing;
    expect(routing.failures['australia-post']).toEqual({ kind: 'invalid_input', count: 1,
      user_error: 'carrier:several_parcels', retry_at: '2026-09-10T13:00:00.000Z' });
    // Not asked again before then.
    const next = setup(new Date('2026-09-10T12:30:00Z'));
    next.universal.mockRejectedValue(new NotFoundError('Provider'));
    await next.router.fetch(parcel({ carrier: 'australia-post', carrier_data: { routing } }), false).catch(() => null);
    expect(next.direct).not.toHaveBeenCalled();
  });
  it('asks a carrier whose read met a bot check again as after a lost connection, a provider after an hour', async () => {
    fixedPlan('Ship24');
    const challenged = (now?: Date) => {
      const checked = setup(now);
      checked.direct.mockRejectedValue(new ChallengeError('FedEx'));
      checked.universal.mockRejectedValue(new ChallengeError('Ship24'));
      return checked;
    };
    const first = challenged();
    const deferred = await first.router.fetch(parcel({ carrier: 'fedex' }), false).catch((error: unknown) => error);
    const routing = (deferred as RoutingDeferred).routing;
    expect(routing.failures).toEqual({
      fedex: { kind: 'verification', count: 1, user_error: 'carrier:challenge', refused_since: '2026-09-10T12:00:00.000Z', retry_at: '2026-09-10T12:15:00.000Z' },
      Ship24: { kind: 'verification', count: 1, user_error: 'carrier:challenge', retry_at: '2026-09-10T13:00:00.000Z' },
    });
    // While every read meets one, the wait doubles.
    const next = challenged(new Date('2026-09-10T12:15:00Z'));
    const again = await next.router.fetch(parcel({ carrier: 'fedex', carrier_data: { routing } }), false).catch((error: unknown) => error);
    expect(next.direct).toHaveBeenCalledOnce();
    expect((again as RoutingDeferred).routing.failures.fedex).toEqual({ kind: 'verification', count: 2,
      user_error: 'carrier:challenge', refused_since: '2026-09-10T12:00:00.000Z', retry_at: '2026-09-10T12:45:00.000Z' });
  });
  describe('a carrier whose check refuses right answers (ZTO)', () => {
    const refused = (at?: string, { reason = 'verification_refused', refreshed = false } = {}) => {
      fixedPlan('Ship24');
      const checked = setup(at ? new Date(at) : undefined, { refreshed });
      checked.direct.mockRejectedValue(new ChallengeError('ZTO', undefined, { reason }));
      checked.universal.mockRejectedValue(new NoHistoryError('Ship24'));
      return checked;
    };
    const routed = async (checked: ReturnType<typeof refused>, routing?: unknown) => {
      const deferred = await checked.router.fetch(parcel({ carrier: 'zto', ...(routing ? { carrier_data: { routing } } : {}) }), false)
        .catch((error: unknown) => error);
      return (deferred as RoutingDeferred).routing;
    };

    it('is left alone for its catalog\'s wait after a failure', async () => {
      const first = await routed(refused());
      expect(first.failures.zto).toMatchObject({ kind: 'verification', count: 1, retry_at: '2026-09-10T14:00:00.000Z' });
      // A check in between asks the providers alone.
      const between = refused('2026-09-10T13:00:00Z');
      await routed(between, first);
      expect(between.direct).not.toHaveBeenCalled();
      const after = refused('2026-09-10T14:00:00Z');
      await routed(after, first);
      expect(after.direct).toHaveBeenCalledOnce();
      // A puzzle nobody solved is no refusal: it waits as a passing bot check, ten minutes for a new parcel.
      const unsolved = await routed(refused(undefined, { reason: 'puzzle_unsolved' }));
      expect(unsolved.failures.zto).toMatchObject({ retry_at: '2026-09-10T12:10:00.000Z' });
      expect(unsolved.failures.zto).not.toHaveProperty('refresh_at');
    });

    it('is asked again on a refresh by hand after the usual 15 minutes, then 30', async () => {
      const first = await routed(refused());
      expect(first.failures.zto).toMatchObject({ refresh_at: '2026-09-10T12:15:00.000Z' });
      const early = refused('2026-09-10T12:05:00Z', { refreshed: true });
      const kept = await routed(early, first);
      expect(early.direct).not.toHaveBeenCalled();
      expect(kept.failures.zto).toEqual(first.failures.zto);
      const refresh = refused('2026-09-10T12:15:00Z', { refreshed: true });
      const second = await routed(refresh, first);
      expect(refresh.direct).toHaveBeenCalledOnce();
      expect(second.failures.zto).toMatchObject({ count: 2, refresh_at: '2026-09-10T12:45:00.000Z', retry_at: '2026-09-10T14:15:00.000Z' });
      // Its answer ends the wait.
      const answered = setup(new Date('2026-09-10T12:45:00Z'), { refreshed: true });
      const result = await answered.router.fetch(parcel({ carrier: 'zto', carrier_data: { routing: second } }), false);
      expect(answered.direct).toHaveBeenCalledOnce();
      expect((result.result.routing as JsonObject).failures).not.toHaveProperty('zto');
    });

    it('is asked again on a refresh by hand while a provider serves the parcel', async () => {
      const served = refused();
      served.universal.mockResolvedValue(history());
      const { result: { routing } } = await served.router.fetch(parcel({ carrier: 'zto' }), false);
      expect(routing).toMatchObject({ preferred_provider: 'Ship24', direct_retry_at: '2026-09-10T14:00:00.000Z' });
      for (const [refreshed, asked] of [[false, 0], [true, 1]] as const) {
        const next = refused('2026-09-10T12:20:00Z', { refreshed });
        next.universal.mockResolvedValue(history());
        await next.router.fetch(parcel({ carrier: 'zto', carrier_data: { routing } }), false);
        expect(next.direct).toHaveBeenCalledTimes(asked);
      }
    });
  });
  it('keeps since when a carrier refuses a parcel, over a lost connection, until it answers anything', async () => {
    fixedPlan('Ship24');
    let routing: JsonObject | undefined;
    const check = async (at: string, error: Error) => {
      const { router, direct, universal } = setup(new Date(at));
      direct.mockRejectedValue(error);
      universal.mockRejectedValue(new NotFoundError('Ship24'));
      const deferred = await router.fetch(parcel({ carrier: 'fedex', ...(routing ? { carrier_data: { routing } } : {}) }), false).catch((thrown: unknown) => thrown);
      expect(direct).toHaveBeenCalledOnce();
      routing = (deferred as RoutingDeferred).routing;
      return (routing.failures as Record<string, JsonObject>).fedex.refused_since;
    };
    expect(await check('2026-09-10T00:00:00Z', new TransportError('FedEx', 'Connection reset'))).toBeUndefined();
    expect(await check('2026-09-10T06:00:00Z', new ChallengeError('FedEx'))).toBe('2026-09-10T06:00:00.000Z');
    expect(await check('2026-09-10T12:00:00Z', new TransportError('FedEx', 'Connection reset'))).toBe('2026-09-10T06:00:00.000Z');
    expect(await check('2026-09-10T18:00:00Z', new RateLimitedError('FedEx'))).toBe('2026-09-10T06:00:00.000Z');
    expect(await check('2026-09-11T00:00:00Z', new NotFoundError('FedEx'))).toBeUndefined();
    // Nothing the carrier said: the proxy's own refusal, or a check the adapter left unanswered.
    routing = undefined;
    const tunnel = Object.assign(new TypeError('fetch failed'), { cause: new Error('Proxy response (403) !== 200 when HTTP Tunneling') });
    expect(await check('2026-09-12T00:00:00Z', new ChallengeError('FedEx', undefined, { cause: tunnel }))).toBeUndefined();
    expect(await check('2026-09-12T06:00:00Z', new ChallengeError('FedEx', undefined, { reason: 'verification_unreadable' }))).toBeUndefined();
  });
  it('marks a verification the carrier\'s adapter declined on purpose, which the next bot check clears', async () => {
    fixedPlan('Ship24');
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new ChallengeError('JD Logistics', 'The verification stayed unread', { reason: 'verification_unreadable' }));
    universal.mockRejectedValue(new NotFoundError('Ship24'));
    const deferred = await router.fetch(parcel({ carrier: 'jd-logistics' }), false).catch((error: unknown) => error);
    const routing = (deferred as RoutingDeferred).routing;
    expect(routing.failures['jd-logistics']).toEqual({ kind: 'verification', count: 1, user_error: 'carrier:challenge', abstained: true,
      retry_at: '2026-09-10T12:10:00.000Z' });
    const next = setup(new Date('2026-09-10T12:15:00Z'));
    next.direct.mockRejectedValue(new ChallengeError('JD Logistics'));
    next.universal.mockRejectedValue(new NotFoundError('Ship24'));
    const again = await next.router.fetch(parcel({ carrier: 'jd-logistics', carrier_data: { routing } }), false).catch((error: unknown) => error);
    expect((again as RoutingDeferred).routing.failures['jd-logistics']).not.toHaveProperty('abstained');
  });
  it('keeps provider history available when JD declines an unreadable verification', async () => {
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new ChallengeError('JD Logistics', 'Unanswered verification', { reason: 'verification_unreadable' }));
    const result = await router.fetch(parcel({ carrier: 'jd-logistics' }), false);
    expect(universal).toHaveBeenCalled();
    expect(result.sourceCarrierId).toBe('unknown');
    expect(result.result.events).toEqual(history().events);
    expect(result.result.routing).toMatchObject({ failures: { 'jd-logistics': { abstained: true, kind: 'verification' } } });
  });
  it('uses a universal carrier hint only after a matching direct lookup succeeds', async () => {
    const { router, direct } = setup();
    const result = await router.fetch(parcel({ carrier_data: { routing: state({ discovered_carrier: 'ups' }) } }), false);
    expect(direct).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'ups' }), 'ups');
    expect(result.result.routing).toMatchObject({ confirmed_carrier: 'ups' });
  });
  it('forgets a saved carrier hint once its adapter refuses the number', async () => {
    const { router, direct } = setup();
    // A name saved before providers stopped proposing a carrier whose check digit the number fails.
    direct.mockRejectedValue(new InvalidInputError('DHL Express', 'The waybill check digit does not match'));
    const result = await router.fetch(parcel({ carrier_data: { routing: state({ discovered_carrier: 'dhl-express' }) } }), false);
    expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ carrier: 'dhl-express' }), 'dhl-express');
    expect(result.result.routing).not.toHaveProperty('discovered_carrier');
    expect(result.result.routing).toMatchObject({ failures: { 'dhl-express': { kind: 'invalid_input', user_error: 'carrier:invalid_input' } } });
    // Once its cooldown is over, nothing asks it again.
    direct.mockClear();
    await router.fetch(parcel({ carrier_data: { routing: { ...result.result.routing as JsonObject, failures: {} } } }), false);
    expect(direct).not.toHaveBeenCalled();
  });
  it('asks a carrier that does not know the number yet again within hours, a provider after a day', async () => {
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new NotFoundError('Swiss Post'));
    universal.mockRejectedValue(new NotFoundError('Ship24'));
    await expect(router.fetch(parcel({ carrier: 'swiss-post' }), false)).rejects.toMatchObject({ routing: { failures: {
      'swiss-post': { count: 1, kind: 'not_found', retry_at: '2026-09-10T13:00:00.000Z' },
      Ship24: { count: 1, kind: 'not_found', retry_at: '2026-09-11T12:00:00.000Z' },
    } } });
    // Each further miss doubles the carrier's wait, up to six hours.
    const later = setup(new Date('2026-09-10T19:00:00Z'));
    later.direct.mockRejectedValue(new NotFoundError('Swiss Post'));
    const result = await later.router.fetch(parcel({ carrier: 'swiss-post', carrier_data: { routing: state({ configured_carrier: 'swiss-post',
      failures: { 'swiss-post': { count: 3, kind: 'not_found', retry_at: '2026-09-10T19:00:00.000Z' } } }) } }), false);
    expect(result.result.routing).toMatchObject({ failures: { 'swiss-post': { count: 4, retry_at: '2026-09-11T01:00:00.000Z' } } });
  });
  it('asks a carrier that said not found again at once when a provider shows new progress for it', async () => {
    const filed = (extra: JsonObject = {}) => parcel({ carrier: 'swiss-post', carrier_data: { routing: state({ configured_carrier: 'swiss-post',
      failures: { 'swiss-post': { count: 1, kind: 'not_found', retry_at: '2026-09-11T00:00:00.000Z' } }, ...extra }) } });
    const { router, direct, universal } = setup();
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'swiss-post' });
    direct.mockResolvedValue(directValue('swiss-post'));
    const result = await router.fetch(filed(), false);
    expect(direct).toHaveBeenCalledOnce();
    expect(result.result).not.toHaveProperty('tracking_provider');
    expect(result.result.routing).toMatchObject({ confirmed_carrier: 'swiss-post', failures: {} });
    // Progress the parcel already had is no news: the carrier keeps its wait.
    const again = setup();
    again.universal.mockResolvedValue({ ...history(), discovered_carrier: 'swiss-post' });
    const kept = await again.router.fetch(filed({ last_event_at: '2026-09-10T11:00:00.000Z' }), false);
    expect(again.direct).not.toHaveBeenCalled();
    expect(kept.result.tracking_provider).toBe('Ship24');
  });
  describe('recognition of the carriers a number could belong to', () => {
    // A Swiss DPD depot prefix; the number is only a suggestion by shape.
    const swissDpd = '06080000000002';
    // The scraper decides which carriers share a shape, and in what order.
    const fourteen = recognitionAskedCarriers(swissDpd);
    const probes = (count: number, retryAt: string, carriers = fourteen) => Object.fromEntries(carriers.map(carrier => [carrier, { count, retry_at: retryAt }]));
    // The carriers asked about swissDpd that it does not point to, after they said they do not know it.
    const missedProbes = (count: number, retryAt: string) => Object.fromEntries(fourteen.filter((carrier) => carrier !== 'dpd')
      .map((carrier) => [carrier, { count, retry_at: retryAt, asked_as: expect.any(String) }]));
    const notFound = (carrier: string) => new NotFoundError(carrier);
    const knows = (...carriers: string[]) => async (carrier: string) => ({ known: carriers.includes(carrier) });
    const asked = (recognize: ReturnType<typeof vi.fn>) => recognize.mock.calls.map(([carrier]) => carrier);
    const twoBatches = ['dpd', 'seur', 'brt', 'relais-colis', 'ciblex', 'hermes-de'].map((carrier) => ({ carrier, needsInput: null, preferred: false }));

    it('asks a second unqueried HTTP batch only for a new addition with no first-round match', async () => {
      vi.spyOn(scraper, 'recognitionCandidates').mockImplementation((_number, options) =>
        options?.phase === 'browser' ? [] : twoBatches.filter(({ carrier }) => !options?.skip?.(carrier)));
      const added = setup();
      added.recognize.mockImplementation(knows('hermes-de'));
      added.direct.mockResolvedValue(directValue('hermes-de'));
      const result = await added.router.fetch(parcel({ tracking_number: '00000000000001' }), false, undefined, true);
      expect(asked(added.recognize)).toEqual(twoBatches.map(({ carrier }) => carrier));
      expect(result.correction?.carrier).toBe('hermes-de');
      expect(added.universal).not.toHaveBeenCalled();
      const refresh = setup();
      await refresh.router.fetch(parcel({ tracking_number: '00000000000001' }), false);
      expect(asked(refresh.recognize)).toEqual(twoBatches.slice(0, 5).map(({ carrier }) => carrier));
      expect(refresh.universal).toHaveBeenCalled();
    });

    describe('of the waybills one letter slip away', () => {
      const typed = 'YD9999999970YQ';
      const down = async () => { throw new TransportError('YDH', 'Connection reset'); };
      type Answers = Record<string, () => Promise<{ known: boolean; lastActivityAt?: string }>>;
      const yes = async () => ({ known: true }), no = async () => ({ known: false });
      /** One check of the parcel, `hour` hours after the first, going on from what the one before kept. */
      const check = async (answers: Answers, { routing, hour = 0, direct = async (_parcel: JsonObject, carrier: string) => directValue(carrier), number = typed,
        provider = async () => { throw new NoHistoryError('Ship24'); } }: { routing?: JsonObject; hour?: number; number?: string; provider?: () => Promise<JsonObject>;
        direct?: (parcel: JsonObject, carrier: string) => Promise<ReturnType<typeof directValue>> } = {}) => {
        const steps: string[] = [];
        const run = setup(new Date(time.getTime() + hour * 3_600_000));
        run.universal.mockImplementation(provider);
        run.recognize.mockImplementation((carrier: string) => (answers[carrier] ?? no)());
        run.direct.mockImplementation(direct);
        const outcome = await monitoring.withTrackingAttempt('synthetic-attempt', () => run.router.fetch(parcel({ tracking_number: number,
          created_at: time.toISOString(), ...(routing ? { carrier_data: { routing } } : {}) }), false),
        undefined, (step, carrier, said) => { if (step === monitoring.RECOGNITION_STEP) steps.push(`${carrier} ${said}`); })
          .catch((deferred: unknown) => deferred);
        const deferred = outcome instanceof RoutingDeferred;
        return { asked: asked(run.recognize), steps, lookedUp: run.direct.mock.calls.map(([, carrier]) => carrier),
          routing: (deferred ? outcome.routing : (outcome as RoutedAnswer).result.routing) as JsonObject,
          filed: deferred ? undefined : (outcome as RoutedAnswer).correction?.carrier };
      };
      type RoutedAnswer = Awaited<ReturnType<TrackingRouter['fetch']>>;

      it('files the parcel under the only forwarder that knows its own', async () => {
        const found = await check({ yusuda: yes });
        expect(found).toMatchObject({ asked: ['yusuda', 'ydh'], lookedUp: ['yusuda'], filed: 'yusuda' });
      });

      it('files it under none when both or neither know theirs, and asks them once', async () => {
        const neither: Answers = { yusuda: async () => { throw new NotFoundError('Yusuda'); } };
        for (const answers of [{ yusuda: yes, ydh: yes }, {}, neither] as Answers[]) {
          const first = await check(answers);
          expect(first).toMatchObject({ asked: ['yusuda', 'ydh'], lookedUp: [], filed: undefined });
          const later = await check(answers, { routing: first.routing, hour: 30 });
          expect(later).toMatchObject({ asked: [], lookedUp: [], filed: undefined });
        }
      });

      it('asks only the one that gave no answer again, and files the parcel once it has said no', async () => {
        const first = await check({ yusuda: yes, ydh: down });
        // The one that knows its own did not fail.
        expect(first).toMatchObject({ asked: ['yusuda', 'ydh'], steps: ['yusuda no_history', 'ydh failed'], lookedUp: [], filed: undefined });
        // A refresh soon after meets the same outage.
        expect((await check({ yusuda: yes }, { routing: first.routing, hour: 0.5 })).asked).toEqual([]);
        const second = await check({ yusuda: yes }, { routing: first.routing, hour: 2 });
        expect(second).toMatchObject({ asked: ['ydh'], steps: ['ydh unknown'], lookedUp: ['yusuda'], filed: 'yusuda' });
        // Had it known its own too, neither would be the one.
        expect(await check({ ydh: yes }, { routing: first.routing, hour: 2 })).toMatchObject({ asked: ['ydh'], lookedUp: [], filed: undefined });
      });

      it('asks one three times in all', async () => {
        let routing: JsonObject | undefined;
        const asks: string[][] = [];
        for (const hour of [0, 2, 4, 6, 30]) {
          const run = await check({ yusuda: yes, ydh: down }, { routing, hour });
          expect(run.filed).toBeUndefined();
          asks.push(run.asked);
          routing = run.routing;
        }
        expect(asks).toEqual([['yusuda', 'ydh'], ['ydh'], ['ydh'], [], []]);
      });

      it('repeats the lookup of the parcel one alone knows only when it failed', async () => {
        const repeated = async (direct: () => Promise<never>) => {
          let routing: JsonObject | undefined;
          const lookups: string[][] = [];
          for (const hour of [0, 2, 4, 6]) {
            const run = await check({ yusuda: yes }, { routing, hour, direct });
            expect(run.asked).toEqual(hour ? [] : ['yusuda', 'ydh']);
            lookups.push(run.lookedUp);
            routing = run.routing;
          }
          return lookups;
        };
        expect(await repeated(async () => { throw new TransportError('Yusuda', 'Connection reset'); })).toEqual([['yusuda'], ['yusuda'], ['yusuda'], []]);
        expect(await repeated(async () => { throw new NoHistoryError('Yusuda'); })).toEqual([['yusuda'], [], [], []]);
      });

      it('looks a parcel booked without a scan up again a day apart, three times in all, and files it once it moves', async () => {
        const listed = async () => { throw new NoHistoryError('Yusuda', 'No scan yet', { reason: 'listed' }); };
        const planned = async () => { throw new NoHistoryError('Yusuda', 'No scan yet', { reason: 'written_ahead', writtenAhead: ['2026-09-10T19:00:00+08:00'] }); };
        // A row that says no more than that it waits for the parcel.
        const pending = async (): Promise<RoutedResult> => ({ ...directValue('yusuda'), result: { status: 'pending', current_stage: 'pending', last_update: null,
          events: [{ time: '2026-09-10T08:07:41Z', description: 'Waiting for the parcel', stage: 'pending' }] } });
        for (const direct of [listed, planned, pending]) {
          let routing: JsonObject | undefined;
          const lookups: number[] = [];
          for (const hour of [0, 2, 23, 24, 30, 47, 49, 80, 200]) {
            const run = await check({ yusuda: yes }, { routing, hour, direct });
            expect(run).toMatchObject({ asked: hour ? [] : ['yusuda', 'ydh'], filed: undefined });
            if (run.lookedUp.length) lookups.push(hour);
            routing = run.routing;
          }
          expect(lookups).toEqual([0, 24, 49]);
          // Handed over meanwhile, it is filed at the next of them.
          const first = await check({ yusuda: yes }, { direct });
          expect(await check({}, { routing: first.routing, hour: 24 })).toMatchObject({ asked: [], lookedUp: ['yusuda'], filed: 'yusuda' });
        }
      });

      it('files a parcel whose label its forwarder shows at once', async () => {
        const label = async (): Promise<RoutedResult> => ({ ...directValue('yusuda'), result: { status: 'pending', current_stage: 'registered',
          last_update: '2026-09-10T08:07:41Z', events: [{ time: '2026-09-10T08:07:41Z', description: 'Order created', stage: 'registered' }] } });
        expect(await check({ yusuda: yes }, { direct: label })).toMatchObject({ lookedUp: ['yusuda'], filed: 'yusuda' });
      });

      it('asks no more once the booking is gone, and an hour later once its lookup failed', async () => {
        const booked = await check({ yusuda: yes }, { direct: async () => { throw new NoHistoryError('Yusuda', 'No scan yet', { reason: 'listed' }); } });
        const gone = await check({}, { routing: booked.routing, hour: 24, direct: async () => { throw new NotFoundError('Yusuda'); } });
        expect(gone.lookedUp).toEqual(['yusuda']);
        expect((await check({}, { routing: gone.routing, hour: 80 })).lookedUp).toEqual([]);
        const failed = await check({}, { routing: booked.routing, hour: 24, direct: async () => { throw new TransportError('Yusuda', 'Connection reset'); } });
        expect((await check({}, { routing: failed.routing, hour: 26 })).lookedUp).toEqual(['yusuda']);
        // Our own pacing refused the lookup: it was not asked.
        const paced = await check({}, { routing: booked.routing, hour: 24,
          direct: async () => { throw new RateLimitedError('Yusuda', 60_000, undefined, { reason: 'self_paced' }); } });
        expect(paced.routing.letter_asks).toMatchObject({ carriers: { yusuda: { asks: 1 } } });
        expect((await check({}, { routing: paced.routing, hour: 26 })).lookedUp).toEqual(['yusuda']);
      });

      it('asks no more about a parcel its forwarder has scans of that file nothing', async () => {
        const booked = await check({ yusuda: yes }, { direct: async () => { throw new NoHistoryError('Yusuda', 'No scan yet', { reason: 'listed' }); } });
        const scanned = (time: string, stage?: 'in_transit') => async (): Promise<RoutedResult> => ({ ...directValue('yusuda'), result: { status: stage ?? 'unknown',
          last_update: time, events: [{ time, description: 'Sample status note', ...(stage ? { stage } : {}) }] } });
        // Words no stage is known for, and an older parcel's.
        for (const direct of [scanned('2026-09-10T08:07:41Z'), scanned('2026-01-05T08:07:41Z', 'in_transit')]) {
          const run = await check({}, { routing: booked.routing, hour: 24, direct });
          expect(run).toMatchObject({ lookedUp: ['yusuda'], filed: undefined });
          expect((await check({}, { routing: run.routing, hour: 80 })).lookedUp).toEqual([]);
        }
      });

      it('sets aside an older shipment under the waybill', async () => {
        const first = await check({ yusuda: async () => ({ known: true, lastActivityAt: '2026-01-05T08:00:00Z' }) });
        expect(first).toMatchObject({ lookedUp: [], filed: undefined });
        expect((await check({}, { routing: first.routing, hour: 30 })).asked).toEqual([]);
      });

      it('takes an answer without history, which a carrier also gives for a waybill it holds without a scan, for none', async () => {
        const first = await check({ yusuda: yes, ydh: async () => { throw new NoHistoryError('YDH'); } });
        expect(first).toMatchObject({ lookedUp: [], filed: undefined });
        expect((await check({}, { routing: first.routing, hour: 2 })).asked).toEqual(['ydh']);
      });

      it('counts no ask our own pacing refused, and asks none while one waits', async () => {
        const paced = async () => { throw new RateLimitedError('YDH', 60_000, undefined, { reason: 'self_paced' }); };
        const first = await check({ yusuda: yes, ydh: paced });
        expect(first.routing.letter_asks).toMatchObject({ carriers: { yusuda: { asks: 1 }, ydh: { asks: 0 } } });
        const waiting = state({ failures: { ydh: { kind: 'transport', count: 1, retry_at: '2026-09-10T18:00:00Z' } } });
        expect((await check({ yusuda: yes }, { routing: waiting })).asked).toEqual([]);
      });

      it('files the parcel under one whose scans have only local clocks', async () => {
        const direct = async (_parcel: JsonObject, carrier: string): Promise<RoutedResult> => ({ ...directValue(carrier), result: { status: 'in_transit',
          current_stage: 'in_transit', last_update: null, events: [{ local_time: '2026-09-10T09:00:00', description: 'Departed', stage: 'in_transit' }] } });
        const found = await check({ ydh: yes }, { direct });
        expect(found).toMatchObject({ lookedUp: ['ydh'], filed: 'ydh', routing: { confirmed_carrier: 'ydh' } });
        expect(found.routing).not.toHaveProperty('set_aside');
      });

      it('takes no lead from a provider that names one', async () => {
        const answers: Answers = { yusuda: yes, ydh: yes };
        // Its history neither files the parcel under the one it names nor has that one looked up, and its label brings no check forward.
        for (const answer of [history(), thinHistory()]) {
          const run = await check(answers, { provider: async () => ({ ...answer, discovered_carrier: 'yusuda', reported_carriers: ['Yusuda'] }) });
          expect(run).toMatchObject({ asked: ['yusuda', 'ydh'], lookedUp: [], filed: undefined });
          for (const key of ['discovered_carrier', 'carrier_named_at']) expect(run.routing).not.toHaveProperty(key);
          expect(run.routing.next_check_at).toBe((await check(answers, { provider: async () => answer })).routing.next_check_at);
        }
        // Filed under it by its reader, the parcel's own carrier is no guess.
        const { router, direct, universal } = setup();
        direct.mockRejectedValue(new NotFoundError('Yusuda'));
        universal.mockResolvedValue({ ...history(), discovered_carrier: 'yusuda' });
        const own = await router.fetch(parcel({ carrier: 'yusuda', tracking_number: typed }), false);
        expect(own.result.routing).toMatchObject({ discovered_carrier: 'yusuda' });
      });

      it('keeps nothing that names a carrier to the reader until the parcel is filed under it', async () => {
        const direct = async () => { throw new NoHistoryError('Yusuda', 'No scan yet', { reason: 'written_ahead', writtenAhead: ['2026-09-10T19:00:00+08:00'] }); };
        const { lookedUp, routing } = await check({ yusuda: yes }, { direct });
        expect(lookedUp).toEqual(['yusuda']);
        for (const key of ['written_ahead', 'planned', 'listed_at']) expect(routing).not.toHaveProperty(key);
      });

      it('brings no check forward, and starts again with another number', async () => {
        const first = await check({ yusuda: yes, ydh: down });
        // No layout is a letter off this one.
        const plain = await check({}, { number: 'YD9999999970XX' });
        expect(plain.asked).toEqual([]);
        expect(first.routing.next_check_at).toBe(plain.routing.next_check_at);
        for (const key of ['candidate_probes', 'first_refused', 'likely_carrier']) expect(first.routing).not.toHaveProperty(key);
        expect((await check({}, { routing: first.routing, hour: 2, number: 'YD9999999971YQ' })).asked).toEqual(['yusuda', 'ydh']);
      });
    });

    it("gives each carrier recognition asked to the check's trail by its answer", async () => {
      vi.spyOn(scraper, 'recognitionCandidates').mockImplementation((_number, options) => options?.phase === 'browser' ? [] : twoBatches);
      const { router, recognize } = setup();
      recognize.mockImplementation(async (carrier: string) => {
        if (carrier === 'seur') throw new Error('down');
        return { known: false };
      });
      const steps: string[] = [];
      await monitoring.withTrackingAttempt('synthetic-attempt',
        () => router.fetch(parcel({ tracking_number: '00000000000003' }), false, undefined, true),
        undefined, (step, carrier, outcome) => { if (step === monitoring.RECOGNITION_STEP) steps.push(`${carrier} ${outcome}`); });
      expect(steps.slice(0, 5)).toEqual(['dpd unknown', 'seur failed', 'brt unknown', 'relais-colis unknown', 'ciblex unknown']);
    });

    it.each([['dpd'], ['dpd', 'seur'], ['dpd', 'relais-colis']])('does not expand a first-round match or choice: %j', async (...known) => {
      vi.spyOn(scraper, 'recognitionCandidates').mockImplementation((_number, options) => options?.phase === 'browser' ? [] : twoBatches);
      const { router, recognize } = setup();
      recognize.mockImplementation(knows(...known));
      await router.fetch(parcel({ tracking_number: '00000000000002' }), false, undefined, true);
      expect(asked(recognize)).toEqual(twoBatches.slice(0, 5).map(({ carrier }) => carrier));
    });

    it('reserves second-round time inside the existing total HTTP budget', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
      try {
        vi.spyOn(scraper, 'recognitionCandidates').mockImplementation((_number, options) => options?.phase === 'browser' ? [] : twoBatches);
        const { router, recognize, direct } = setup();
        recognize.mockImplementation(async (carrier: string) => {
          if (carrier === 'hermes-de') return { known: true };
          return await new Promise(() => undefined);
        });
        direct.mockResolvedValue(directValue('hermes-de'));
        const request = router.fetch(parcel({ tracking_number: '00000000000003' }), false, undefined, true);
        await vi.advanceTimersByTimeAsync(7_500);
        await expect(request).resolves.toMatchObject({ correction: { carrier: 'hermes-de' } });
        expect(recognize.mock.calls[0][2]).toMatchObject({ budgetMs: 7_500 });
        expect(recognize.mock.calls[5][2]).toMatchObject({ budgetMs: 7_500 });
        expect(performance.now()).toBeLessThanOrEqual(15_000);
      } finally { vi.useRealTimers(); }
    });

    it('gives a tracker slower than the budget its time in a scheduled check, and leaves it out of one a reader waits for', async () => {
      const shared = ['la-poste-tunisienne', 'chronopost'].map((carrier) => ({ carrier, needsInput: null, preferred: false }));
      vi.spyOn(scraper, 'recognitionCandidates').mockImplementation((_number, options) =>
        options?.phase === 'browser' ? [] : shared.filter(({ carrier }) => !options?.skip?.(carrier)));
      const added = setup();
      await added.router.fetch(parcel({ tracking_number: '00000000000004' }), false, undefined, true);
      expect(asked(added.recognize)).toEqual(['chronopost']);
      expect(added.recognize.mock.calls[0]![2]).toMatchObject({ budgetMs: 15_000 });
      const refreshed = setup();
      await refreshed.router.fetch(parcel({ tracking_number: '00000000000004' }), false);
      expect(asked(refreshed.recognize)).toEqual(['chronopost']);
      expect(refreshed.recognize.mock.calls[0]![2]).toMatchObject({ budgetMs: 15_000 });
      const later = setup();
      later.recognize.mockImplementation(knows('la-poste-tunisienne'));
      later.direct.mockResolvedValue(directValue('la-poste-tunisienne'));
      const result = await later.router.fetch(parcel({ tracking_number: '00000000000004' }), true);
      expect(asked(later.recognize)).toEqual(['la-poste-tunisienne', 'chronopost']);
      expect(later.recognize.mock.calls[0]![2]).toMatchObject({ budgetMs: 30_000 });
      expect(result.correction?.carrier).toBe('la-poste-tunisienne');
    });

    it('passes the saved country to query ordering without using it to settle ownership', async () => {
      const candidates = vi.spyOn(scraper, 'recognitionCandidates').mockReturnValue(twoBatches.slice(0, 2));
      const { router, recognize, direct } = setup();
      recognize.mockResolvedValue({ known: false });
      await router.fetch(parcel({ tracking_number: '00000000000004', carrier_data: { lookup_country_hint: 'FR' } }), false);
      expect(candidates).toHaveBeenCalledWith('00000000000004', expect.objectContaining({ countryHint: 'FR' }));
      expect(direct).not.toHaveBeenCalled();
    });

    // A carrier whose numbers are another's abroad, which the scraper offers last for a lookup outside its countries,
    // flagged as a last resort or, before the scraper had the flag, outside the country alone.
    const outsider = (carrier: string, flags: object = { outsideCountry: true, lastResort: true }) =>
      ({ carrier, needsInput: null, preferred: false, ...flags }) as scraper.RecognitionCandidate;
    // A carrier only a rule too weak to ask it beside the others offers the number.
    const weak = (carrier: string) => ({ carrier, needsInput: null, preferred: false, lastResort: true }) as scraper.RecognitionCandidate;
    it('reads a last resort by either flag', () => {
      expect(lastResort(outsider('econt'))).toBe(true);
      expect(lastResort(outsider('econt', { outsideCountry: true }))).toBe(true);
      expect(lastResort(weak('tnt'))).toBe(true);
      expect(lastResort({ carrier: 'dpd', needsInput: null, preferred: false })).toBe(false);
    });
    it('asks the last resorts only once every other candidate has missed the number', async () => {
      vi.spyOn(scraper, 'recognitionCandidates').mockImplementation((_number, options) => options?.phase === 'browser' ? []
        : [...twoBatches, outsider('econt', { outsideCountry: true }), weak('tnt')].filter(({ carrier }) => !options?.skip?.(carrier)));
      const number = '00000000000005';
      const added = setup();
      added.recognize.mockImplementation(knows('econt'));
      added.direct.mockResolvedValue(directValue('econt'));
      const result = await added.router.fetch(parcel({ tracking_number: number }), false, undefined, true);
      expect(asked(added.recognize)).toEqual([...twoBatches.map(({ carrier }) => carrier), 'econt', 'tnt']);
      expect(result.correction?.carrier).toBe('econt');
      // One of the others that knows the number keeps it from being asked.
      const known = setup();
      known.recognize.mockImplementation(knows('hermes-de'));
      known.direct.mockResolvedValue(directValue('hermes-de'));
      await known.router.fetch(parcel({ tracking_number: number }), false, undefined, true);
      expect(asked(known.recognize)).toEqual(twoBatches.map(({ carrier }) => carrier));
      // A check that asks five of the six leaves it for one where the sixth has had its turn too.
      const refresh = setup();
      await refresh.router.fetch(parcel({ tracking_number: number }), false);
      expect(asked(refresh.recognize)).toEqual(twoBatches.slice(0, 5).map(({ carrier }) => carrier));
      // Nor is it asked while one of the others knew the number in an earlier check without the progress to keep it.
      const held = setup();
      const probes = { dpd: { count: 1, retry_at: '2026-09-10T13:00:00.000Z', known: true } };
      await held.router.fetch(parcel({ tracking_number: number, carrier_data: { routing: state({ candidate_probes: probes }) } }), false);
      expect(asked(held.recognize)).toEqual(twoBatches.slice(1).map(({ carrier }) => carrier));
    });

    it('asks the last resorts after the browser confirmations, over HTTP then in a browser', async () => {
      vi.spyOn(scraper, 'recognitionCandidates').mockImplementation((_number, options) => (options?.phase === 'browser'
        ? [{ carrier: 'fedex', needsInput: null, preferred: false }, outsider('ozon-logistics')]
        : [...twoBatches.slice(0, 2), outsider('econt')]).filter(({ carrier }) => !options?.skip?.(carrier)));
      const { router, recognize, recognizeBrowser } = setup();
      const order: string[] = [];
      recognize.mockImplementation(async (carrier: string) => { order.push(carrier); return { known: false }; });
      recognizeBrowser.mockImplementation(async (carrier: string) => { order.push(`${carrier} in a browser`); return { known: false }; });
      await router.fetch(parcel({ tracking_number: '00000000000006' }), false);
      expect(order).toEqual(['dpd', 'seur', 'fedex in a browser', 'econt', 'ozon-logistics in a browser']);
    });
    it('recovers an already saved compact PostLogistics number filed as unknown', async () => {
      const { router, direct, universal, recognize } = setup();
      recognize.mockImplementation(knows('postlogistics'));
      direct.mockResolvedValue(directValue('postlogistics'));

      const result = await router.fetch(parcel({ tracking_number: '19999999980' }), false);

      expect(asked(recognize)).toContain('postlogistics');
      expect(direct).toHaveBeenCalledWith(expect.objectContaining({ tracking_number: '19999999980' }), 'postlogistics');
      expect(result.correction?.carrier).toBe('postlogistics');
      expect(universal).not.toHaveBeenCalled();
    });
    it('asks before the universals and adopts a carrier that tracks the parcel', async () => {
      const { router, direct, universal, recognize } = setup();
      recognize.mockImplementation(knows('dpd'));
      direct.mockImplementation(async (_lookup: JsonObject, carrier: string) => {
        if (carrier === 'asendia') throw notFound('Asendia');
        return directValue('dpd');
      });
      const result = await router.fetch(parcel({ carrier: 'asendia', tracking_number: swissDpd, dpd_postcode: null }), false);
      // Asked at once, number evidence first, then by popularity.
      expect(asked(recognize)).toEqual(fourteen);
      expect(fourteen.length, 'several carriers share the shape').toBeGreaterThan(1);
      expect(fourteen[0]).toBe('dpd');
      // Only the carrier that knows the number gets a full lookup, without borrowed inputs.
      expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['asendia', 'dpd']);
      expect(direct.mock.calls[1][0]).toMatchObject({ carrier: 'dpd', dpd_postcode: null, tracking_url: null });
      expect(universal).not.toHaveBeenCalled();
      expect(result.correction).toEqual({ carrier: 'dpd', trackingUrl: null, postcode: null });
      expect(result.result).toMatchObject({ auto_changed_from: 'asendia', auto_changed_to: 'dpd' });
    });
    it('orders the carriers by a universal hint, number evidence, then popularity', async () => {
      // A 14-digit number whose last digit passes the Hermes check.
      const hermesShape = '12345678901231';
      const first = setup();
      await first.router.fetch(parcel({ tracking_number: hermesShape }), false);
      expect(asked(first.recognize)).toEqual(recognitionAskedCarriers(hermesShape));
      expect(asked(first.recognize).length, 'several carriers share the shape').toBeGreaterThan(1);
      // A universal that named a carrier needing a postcode puts it first; one
      // needing nothing was already looked up by the correction step.
      lookupPostcode(true, 'gls-de');
      const hinted = setup();
      await hinted.router.fetch(parcel({ tracking_number: '12345678901',
        carrier_data: { routing: state({ discovered_carrier: 'gls-de' }) } }), false);
      // With every other carrier asked, the last resorts follow.
      const outside = scraper.recognitionCandidates('12345678901', { hint: 'gls-de' }).filter(lastResort)
        .slice(0, scraper.MAX_RECOGNITIONS).map(({ carrier }) => carrier);
      expect(asked(hinted.recognize)).toEqual([...recognitionAskedCarriers('12345678901', { hint: 'gls-de' }), ...outside]);
      expect(asked(hinted.recognize)[0]).toBe('gls-de');
      // Newly supported number shapes follow the same popularity order.
      const tnt = setup();
      await tnt.router.fetch(parcel({ tracking_number: '1000000000000001' }), false);
      expect(asked(tnt.recognize)).toEqual(recognitionAskedCarriers('1000000000000001'));
      expect(asked(tnt.recognize)).toContain('tnt');
      expect(tnt.direct).not.toHaveBeenCalled();
      const austria = setup();
      await austria.router.fetch(parcel({ tracking_number: '1000000000000000000001' }), false);
      // Austrian Post first; a carrier serving other countries, as Estafeta, only once it has missed.
      const abroad = scraper.recognitionCandidates('1000000000000000000001', {}).filter(lastResort)
        .slice(0, scraper.MAX_RECOGNITIONS).map(({ carrier }) => carrier);
      expect(asked(austria.recognize)).toEqual(['austrian-post', ...abroad]);
      expect(austria.direct).not.toHaveBeenCalled();
      // A number no recognizable carrier fits asks nobody.
      const other = setup();
      await other.router.fetch(parcel({ tracking_number: 'ZZUNMATCHED0001' }), false);
      expect(other.recognize).not.toHaveBeenCalled();
    });

    it('confirms Chronopost after a wrong carrier fails with a transport error', async () => {
      const { router, direct, universal, recognize } = setup();
      recognize.mockImplementation(knows('chronopost'));
      direct.mockImplementation(async (_lookup: JsonObject, carrier: string) => {
        if (carrier === 'dhl') throw new Error('upstream unavailable');
        return directValue('chronopost');
      });
      const result = await router.fetch(parcel({ carrier: 'dhl', tracking_number: 'HL123456789RV',
        tracking_url: 'https://private.invalid/capability', dpd_postcode: '8000' }), false);
      expect(asked(recognize)).toEqual(['chronopost']);
      expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['dhl', 'chronopost']);
      expect(direct.mock.calls[1][0]).toMatchObject({ tracking_url: null, dpd_postcode: null });
      expect(result.correction).toEqual({ carrier: 'chronopost', trackingUrl: null, postcode: null });
      expect(universal).not.toHaveBeenCalled();
    });

    it.each([
      ['CE123456785FI', 'posti', ['posti', 'chronopost']],
      ['RA123456785IR', 'chronopost', ['chronopost']],
      ['33879999999999980', 'dhl-ecommerce', ['dhl-ecommerce']],
      // Other carriers whose numbers pass the same check are asked beside TNT.
      ['505600001', 'tnt', recognitionAskedCarriers('505600001')],
    ])('tracks %s through its confirmed carrier before a provider', async (number, carrier, candidates) => {
      const { router, direct, universal, recognize } = setup();
      recognize.mockImplementation(knows(carrier as string));
      direct.mockResolvedValue(directValue(carrier));
      const result = await router.fetch(parcel({ carrier: 'intl-post', tracking_number: number }), false);
      expect(asked(recognize)).toEqual(candidates);
      expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ tracking_number: number }), carrier);
      expect(result.correction?.carrier).toBe(carrier);
      expect(universal).not.toHaveBeenCalled();
    });
    it('asks the carrier a number points to again within hours, and the others that do not know it a day on, outside the carrier failures', async () => {
      const { router, universal, recognize } = setup();
      const result = await router.fetch(parcel({ tracking_number: swissDpd }), false);
      expect(asked(recognize)).toEqual(fourteen);
      expect(universal).toHaveBeenCalled();
      const routing = result.result.routing as JsonObject & { failures: JsonObject; candidate_probes: JsonObject };
      expect(routing.candidate_probes).toEqual({ ...missedProbes(1, '2026-09-11T12:00:00.000Z'),
        dpd: { count: 1, retry_at: '2026-09-10T13:00:00.000Z' } });
      // The answers decide neither the parcel's status nor a carrier cooldown.
      expect(routing.failures).toEqual({});
      // Inside the cooldown the next check goes straight to the universals.
      const next = setup(new Date('2026-09-10T12:30:00Z'));
      const again = await next.router.fetch(parcel({ tracking_number: swissDpd, carrier_data: result.result }), false);
      expect(asked(next.recognize).filter(carrier => fourteen.includes(carrier))).toEqual([]);
      // After it, only DPD is asked, and a second miss doubles its wait.
      const later = setup(new Date('2026-09-10T13:05:00Z'));
      const third = await later.router.fetch(parcel({ tracking_number: swissDpd, carrier_data: again.result }), false);
      expect(asked(later.recognize).filter(carrier => fourteen.includes(carrier))).toEqual(['dpd']);
      expect((third.result.routing as JsonObject & { candidate_probes: JsonObject }).candidate_probes)
        .toMatchObject({ dpd: { count: 2, retry_at: '2026-09-10T15:05:00.000Z' } });
    });
    it('asks a carrier that did not know the number again once the number or what points to a carrier changes', async () => {
      const first = setup();
      const result = await first.router.fetch(parcel({ tracking_number: swissDpd }), false);
      const others = fourteen.filter((carrier) => carrier !== 'dpd');
      expect((result.result.routing as JsonObject & { candidate_probes: JsonObject }).candidate_probes[others[0]!])
        .toEqual({ count: 1, retry_at: '2026-09-11T12:00:00.000Z', asked_as: recognitionAsk(swissDpd, 'unknown', undefined, null) });
      const check = async (carrierData: JsonObject) => {
        const run = setup(new Date('2026-09-10T13:05:00Z'));
        await run.router.fetch(parcel({ tracking_number: swissDpd, carrier_data: carrierData }), false);
        return asked(run.recognize).filter((carrier) => others.includes(carrier));
      };
      expect(await check(result.result)).toEqual([]);
      // A lookup country given since; a carrier a provider names, the parcel's carrier or its number changes it too.
      expect(await check({ ...result.result, lookup_country_hint: 'IE' })).not.toEqual([]);
      const same = recognitionAsk(swissDpd, 'unknown', undefined, null);
      expect([recognitionAsk(swissDpd, 'unknown', 'seur', null), recognitionAsk(swissDpd, 'intl-post', undefined, null),
        recognitionAsk('06080000000010', 'unknown', undefined, null)]).not.toContain(same);
    });
    it('marks a carrier that gave no answer until it answers, and keeps its turn when a check leaves it out', async () => {
      vi.spyOn(scraper, 'recognitionCandidates').mockImplementation((_number, options) =>
        options?.phase === 'browser' ? [] : twoBatches.filter(({ carrier }) => !options?.skip?.(carrier)));
      const number = '00000000000001';
      const down = async (carrier: string) => {
        if (carrier === 'hermes-de') throw new Error('down');
        return { known: false };
      };
      const candidateProbes = (outcome: { result: JsonObject }) => (outcome.result.routing as JsonObject).candidate_probes as JsonObject;
      const added = setup();
      added.recognize.mockImplementation(down);
      const first = await added.router.fetch(parcel({ tracking_number: number }), false, undefined, true);
      expect(candidateProbes(first)['hermes-de']).toEqual({ count: 1, retry_at: '2026-09-10T13:00:00.000Z', unanswered: true });
      // The others said they do not know the number: they wait a day.
      expect(candidateProbes(first).dpd).toEqual({ count: 1, retry_at: '2026-09-11T12:00:00.000Z', asked_as: expect.any(String) });
      // Its turn comes with the others' a day on, and a check that asks five carriers at most leaves it out: it keeps a turn an hour on.
      const refresh = setup(new Date('2026-09-11T12:05:00Z'));
      refresh.recognize.mockImplementation(down);
      const second = await refresh.router.fetch(parcel({ tracking_number: number, carrier_data: first.result }), false);
      expect(asked(refresh.recognize)).toEqual(twoBatches.slice(0, 5).map(({ carrier }) => carrier));
      expect(candidateProbes(second)['hermes-de']).toEqual({ count: 1, retry_at: '2026-09-11T13:05:00.000Z', unanswered: true });
      // Asked once it is back, it answers that it does not know the number: the mark goes, and it waits a day as the others do.
      const back = setup(new Date('2026-09-11T13:10:00Z'));
      const third = await back.router.fetch(parcel({ tracking_number: number, carrier_data: second.result }), false);
      expect(asked(back.recognize)).toEqual(['hermes-de']);
      expect(candidateProbes(third)['hermes-de']).toEqual({ count: 2, retry_at: '2026-09-12T13:10:00.000Z', asked_as: expect.any(String) });
    });
    it('names the carrier a number\'s own format belongs to once asked, until it knows the number or a scan comes', async () => {
      // BRT's EOB numbers are no other carrier's; nothing answers for this one.
      const own = 'EOB10293847561029384';
      const check = async (at: Date, routing?: JsonObject, change?: (run: ReturnType<typeof setup>) => void) => {
        const run = setup(at);
        run.universal.mockRejectedValue(new NoHistoryError('Ship24'));
        change?.(run);
        const outcome = await run.router.fetch(parcel({ tracking_number: own, ...(routing ? { carrier_data: { routing } } : {}) }), false)
          .catch((deferred: unknown) => deferred);
        return { asked: asked(run.recognize), routing: outcome instanceof RoutingDeferred ? outcome.routing as JsonObject
          : (outcome as { result: { routing: JsonObject } }).result.routing };
      };
      const first = await check(time);
      expect(first.asked).toEqual(['brt']);
      expect(first.routing.likely_carrier).toEqual({ carrier: 'brt', since: time.toISOString() });
      // Waiting to ask it again, a check keeps it, and when it was first found so.
      const waiting = await check(new Date('2026-09-10T12:30:00Z'), first.routing);
      expect(waiting.asked).toEqual([]);
      expect(waiting.routing.likely_carrier).toEqual(first.routing.likely_carrier);
      const again = await check(new Date('2026-09-10T13:30:00Z'), waiting.routing);
      expect(again.asked).toEqual(['brt']);
      expect(again.routing.likely_carrier).toEqual(first.routing.likely_carrier);
      // One that knows only an older parcel with the number (FAN Courier reuses its AWBs) has not answered for this one.
      const mark = vi.spyOn(stepRecorder, 'markLookup');
      const older = await check(new Date('2026-09-10T16:00:00Z'), again.routing, (run) => {
        run.recognize.mockResolvedValue({ known: true, lastActivityAt: '2026-05-01T08:00:00Z' });
      });
      expect(mark).toHaveBeenCalledExactlyOnceWith('brt', 'older_answer');
      expect(older.asked).toEqual(['brt']);
      expect((older.routing.candidate_probes as JsonObject).brt).not.toHaveProperty('known');
      expect(older.routing.likely_carrier).toEqual(first.routing.likely_carrier);
      // A carrier that says it knows the number, even with no more than a pre-advice, is more than likely.
      const known = await check(new Date('2026-09-10T16:00:00Z'), again.routing, (run) => {
        run.recognize.mockImplementation(knows('brt'));
        run.direct.mockResolvedValue({ ...directValue('brt'), result: { status: 'registered', current_stage: 'registered',
          last_update: '2026-09-10T15:00:00Z', events: [{ time: '2026-09-10T15:00:00Z', description: 'Order created', stage: 'registered' }] } });
      });
      expect(known.routing).not.toHaveProperty('likely_carrier');
      // Nor does a check that does not ask it again name it once more.
      const after = await check(new Date('2026-09-10T16:30:00Z'), known.routing);
      expect(after.asked).toEqual([]);
      expect(after.routing).not.toHaveProperty('likely_carrier');
      // So is a provider's scan.
      const scanned = await check(new Date('2026-09-10T13:30:00Z'), waiting.routing, (run) => run.universal.mockResolvedValue(history()));
      expect(scanned.routing).not.toHaveProperty('likely_carrier');
    });
    it('names the carrier whose own range a shared shape falls in, and none for a shape nobody leads', async () => {
      const check = async (number: string) => {
        const run = setup();
        run.universal.mockRejectedValue(new NoHistoryError('Ship24'));
        const deferred = await run.router.fetch(parcel({ tracking_number: number }), false).catch((error: RoutingDeferred) => error);
        return { asked: asked(run.recognize), routing: (deferred as RoutingDeferred).routing as JsonObject };
      };
      // Fourteen digits are every DPD network's, SEUR's, BRT's and Ciblex's; 060 and 061 open DPD Switzerland's depots.
      const ranged = await check(swissDpd);
      expect(ranged.asked[0]).toBe('dpd');
      expect(ranged.routing.likely_carrier).toEqual({ carrier: 'dpd', since: time.toISOString() });
      // Fourteen digits in no carrier's own range lead to none of them.
      const shared = await check('40000000000001');
      expect(shared.asked.length).toBeGreaterThan(1);
      expect(shared.routing).not.toHaveProperty('likely_carrier');
    });
    it('holds the scheduled checks while every carrier it may ask and every provider wait their turn', async () => {
      fixedPlan('Ship24', '17TRACK');
      const failures = Object.fromEntries(['Ship24', '17TRACK'].map((source) => [source, { count: 3, kind: 'no_history', retry_at: '2026-09-10T18:00:00.000Z' }]));
      const check = async (candidate_probes: JsonObject) => {
        const run = setup();
        const routing = state({ consecutive_failures: 0, failures, candidate_probes });
        const deferred = await run.router.fetch(parcel({ tracking_number: swissDpd, carrier_data: { routing } }), true)
          .catch((error: RoutingDeferred) => error);
        expect(deferred).toBeInstanceOf(RoutingDeferred);
        return { asked: asked(run.recognize), routing: (deferred as RoutingDeferred).routing as JsonObject };
      };
      // Every carrier recognition may ask, beyond the first round's.
      const every = [...new Set([...scraper.recognitionCandidates(swissDpd),
        ...scraper.recognitionCandidates(swissDpd, { phase: 'browser' })].map(({ carrier }) => carrier))];
      const held = await check(probes(2, '2026-09-10T16:00:00.000Z', every));
      expect(held.asked).toEqual([]);
      expect(held.routing).toMatchObject({ next_check_at: '2026-09-10T13:00:00.000Z', quiet_until: '2026-09-10T16:00:00.000Z' });
      // A carrier it has not asked yet is asked: no hold.
      const fresh = await check(probes(2, '2026-09-10T16:00:00.000Z', every.slice(1)));
      expect(fresh.asked).toEqual([every[0]]);
      expect(fresh.routing).not.toHaveProperty('quiet_until');
    });
    it('asks the carrier a number points to every 6 hours after six misses, the others daily', async () => {
      const run = setup();
      run.universal.mockRejectedValue(new NoHistoryError('Ship24'));
      const routing = { version: 1, configured_carrier: 'unknown', failures: {}, consecutive_failures: 0,
        candidate_probes: probes(6, '2026-09-10T11:00:00.000Z') };
      const deferred = await run.router.fetch(parcel({ tracking_number: swissDpd, carrier_data: { routing } }), false)
        .catch((error: RoutingDeferred) => error);
      const next = ((deferred as RoutingDeferred).routing as JsonObject & { candidate_probes: JsonObject }).candidate_probes;
      expect(next.dpd).toEqual({ count: 7, retry_at: '2026-09-10T18:00:00.000Z' });
      expect(next[fourteen.find((carrier) => carrier !== 'dpd')!]).toEqual({ count: 7, retry_at: '2026-09-11T12:00:00.000Z', asked_as: expect.any(String) });
    });
    it('asks a carrier that does not know the number of a parcel added today again two hours on, the first time', async () => {
      const check = async (at: string, added: string, saved?: JsonObject) => {
        const run = setup(new Date(at));
        const result = await run.router.fetch(parcel({ tracking_number: swissDpd, created_at: added,
          ...(saved ? { carrier_data: { routing: saved } } : {}) }), false);
        return { asked: asked(run.recognize), routing: result.result.routing as JsonObject };
      };
      // Added a quarter of an hour before the check, perhaps before the carrier had its data.
      const first = await check('2026-09-10T08:20:00Z', '2026-09-10T08:05:00Z');
      expect(first.routing.candidate_probes).toMatchObject(missedProbes(1, '2026-09-10T10:20:00.000Z'));
      // Asked again two hours on, a carrier that still does not know it waits a day.
      const second = await check('2026-09-10T10:25:00Z', '2026-09-10T08:05:00Z', first.routing);
      expect(second.asked).toEqual(expect.arrayContaining(fourteen.filter((carrier) => carrier !== 'dpd')));
      expect(second.routing.candidate_probes).toMatchObject(missedProbes(2, '2026-09-11T10:25:00.000Z'));
      // On a parcel added more than a day ago, the first miss waits a day too.
      const older = await check('2026-09-10T08:20:00Z', '2026-09-09T08:05:00Z');
      expect(older.routing.candidate_probes).toMatchObject(missedProbes(1, '2026-09-11T08:20:00.000Z'));
    });
    it('waits twice as long after each further miss in a row asked with the same', async () => {
      const other = fourteen.find((carrier) => carrier !== 'dpd')!;
      const same = recognitionAsk(swissDpd, 'unknown', undefined, null);
      let saved: JsonObject | undefined;
      const check = async (at: string, carrierData?: JsonObject) => {
        const run = setup(new Date(at));
        run.universal.mockRejectedValue(new NoHistoryError('Ship24'));
        const data = carrierData ?? (saved ? { routing: saved } : undefined);
        const outcome = await run.router.fetch(parcel({ tracking_number: swissDpd, created_at: '2026-08-31T08:00:00Z',
          ...(data ? { carrier_data: data } : {}) }), false).catch((deferred: unknown) => deferred);
        saved = (outcome instanceof RoutingDeferred ? outcome.routing : (outcome as { result: { routing: JsonObject } }).result.routing) as JsonObject;
        const probes = saved.candidate_probes as Record<string, JsonObject>;
        return { asked: asked(run.recognize), probes, probe: probes[other]! };
      };
      // A day after the first miss and after the second, then 2, 4, 8 and 16 days: six asks in the month recognition asks in.
      const first = await check('2026-09-01T09:00:00Z');
      expect(first.probe).toEqual({ count: 1, retry_at: '2026-09-02T09:00:00.000Z', asked_as: same });
      const second = await check('2026-09-02T09:00:00Z');
      expect(second.probe).toEqual({ count: 2, retry_at: '2026-09-03T09:00:00.000Z', asked_as: same, misses: 2 });
      expect((await check('2026-09-03T09:00:00Z')).probe).toMatchObject({ retry_at: '2026-09-05T09:00:00.000Z', misses: 3 });
      expect((await check('2026-09-04T09:00:00Z')).asked).not.toContain(other);
      expect((await check('2026-09-05T09:00:00Z')).probe).toMatchObject({ retry_at: '2026-09-09T09:00:00.000Z', misses: 4 });
      expect((await check('2026-09-09T09:00:00Z')).probe).toMatchObject({ retry_at: '2026-09-17T09:00:00.000Z', misses: 5 });
      const sixth = await check('2026-09-17T09:00:00Z');
      expect(sixth.asked).toContain(other);
      expect(sixth.probe).toEqual({ count: 6, retry_at: '2026-10-03T09:00:00.000Z', asked_as: same, misses: 6 });
      // A miss asked with something else starts again from a day: here a lookup country given since.
      const country = await check('2026-09-17T10:00:00Z', { routing: saved, lookup_country_hint: 'IE' });
      const again = country.asked.find((carrier) => country.probes[carrier]?.misses === undefined && carrier !== 'dpd');
      expect(again).toBeDefined();
      expect(country.probes[again!]).toMatchObject({ retry_at: '2026-09-18T10:00:00.000Z' });
      // A probe kept before the count was, after one miss asked with the same, counts that miss.
      const kept = { routing: state({ consecutive_failures: 0, candidate_probes: Object.fromEntries(fourteen.map((carrier) =>
        [carrier, { count: 4, retry_at: '2026-09-17T09:00:00.000Z', asked_as: same }])) }) };
      expect((await check('2026-09-17T10:00:00Z', kept)).probe).toEqual({ count: 5, retry_at: '2026-09-18T10:00:00.000Z', asked_as: same, misses: 2 });
    });
    it('asks the only candidate less and less, after its first day, about a number that points to another carrier', async () => {
      // A Juxi Express number: DHLink, which carries some of its parcels, is the only one recognition asks.
      const number = 'JXCYI0123456789YQ';
      const same = recognitionAsk(number, 'juxi-express', undefined, null);
      let saved: JsonObject | undefined;
      const check = async (at: string) => {
        const run = setup(new Date(at));
        const outcome = await run.router.fetch(parcel({ carrier: 'juxi-express', tracking_number: number, created_at: '2026-08-31T08:00:00Z',
          ...(saved ? { carrier_data: { routing: saved } } : {}) }), false).catch((deferred: unknown) => deferred);
        saved = (outcome instanceof RoutingDeferred ? outcome.routing : (outcome as RoutedResult).result.routing) as JsonObject;
        return { asked: asked(run.recognize), probe: (saved.candidate_probes as Record<string, JsonObject>).dhlink };
      };
      for (const [at, count, retry] of [['09-01T08:00', 1, '09-01T09:00'], ['09-01T09:00', 2, '09-01T11:00'], ['09-01T11:00', 3, '09-01T15:00'],
        ['09-01T15:00', 4, '09-01T21:00'], ['09-01T21:00', 5, '09-02T03:00'], ['09-02T03:00', 6, '09-02T09:00']] as const) {
        expect(await check(`2026-${at}:00Z`)).toEqual({ asked: ['dhlink'], probe: { count, retry_at: `2026-${retry}:00.000Z` } });
      }
      // From the seventh ask on: a day, a day, then twice as long each time.
      for (const [at, count, retry, misses] of [['09-02T09:00', 7, '09-03T09:00', undefined], ['09-03T09:00', 8, '09-04T09:00', 2],
        ['09-04T09:00', 9, '09-06T09:00', 3], ['09-06T09:00', 10, '09-10T09:00', 4]] as const) {
        expect(await check(`2026-${at}:00Z`)).toEqual({ asked: ['dhlink'], probe: { count, retry_at: `2026-${retry}:00.000Z`, asked_as: same,
          ...(misses ? { misses } : {}) } });
      }
      expect((await check('2026-09-09T09:00:00Z')).asked).toEqual([]);
    });
    it('asks again by the last hourly check of a number nobody has seen', async () => {
      // Added at 08:20 and checked hourly until 14:20; the carrier ranked first is among those asked.
      const added = '2026-09-10T08:20:00Z';
      const hourlyUntil = Date.parse('2026-09-10T14:20:00Z');
      let saved: JsonObject | undefined;
      const check = async (at: string, window: number | null = hourlyUntil) => {
        const run = setup(new Date(at), window === null ? {} : { hourlyUntil: window });
        const result = await run.router.fetch(parcel({ tracking_number: swissDpd, created_at: added,
          ...(saved ? { carrier_data: { routing: saved } } : {}) }), false);
        saved = result.result.routing as JsonObject;
        return { asked: asked(run.recognize), probes: saved.candidate_probes };
      };
      // DPD, which the number points to, keeps the hourly turns; the others that do not know it wait two hours, as the
      // parcel was added today, then a day.
      const dpd = (probes: unknown) => (probes as JsonObject).dpd;
      expect(await check('2026-09-10T08:20:00Z')).toEqual({ asked: fourteen,
        probes: { ...missedProbes(1, '2026-09-10T10:20:00.000Z'), dpd: { count: 1, retry_at: '2026-09-10T09:20:00.000Z' } } });
      expect(dpd((await check('2026-09-10T09:30:00Z')).probes)).toEqual({ count: 2, retry_at: '2026-09-10T11:30:00.000Z' });
      const before = saved;
      // The third miss would wait 4 hours, past the hourly checks: it waits until their last hour.
      const third = await check('2026-09-10T11:40:00Z');
      expect(dpd(third.probes)).toEqual({ count: 3, retry_at: '2026-09-10T13:20:00.000Z' });
      expect(third.probes).toMatchObject(missedProbes(2, '2026-09-11T11:40:00.000Z'));
      // In between, only carriers ranked lower are asked.
      expect((await check('2026-09-10T12:40:00Z')).asked.filter((carrier) => fourteen.includes(carrier))).toEqual([]);
      const last = await check('2026-09-10T13:40:00Z');
      expect(last.asked.filter((carrier) => fourteen.includes(carrier))).toEqual(['dpd']);
      // Asked in that last hour, the next wait is the usual one.
      expect(dpd(last.probes)).toEqual({ count: 4, retry_at: '2026-09-10T19:40:00.000Z' });
      expect(last.probes).toMatchObject(missedProbes(2, '2026-09-11T11:40:00.000Z'));
      // A number someone has seen, or one past its hourly checks, keeps the usual waits.
      saved = before;
      expect(dpd((await check('2026-09-10T11:40:00Z', null)).probes)).toEqual({ count: 3, retry_at: '2026-09-10T15:40:00.000Z' });
      saved = before;
      expect(dpd((await check('2026-09-10T14:40:00Z')).probes)).toEqual({ count: 3, retry_at: '2026-09-10T18:40:00.000Z' });
    });
    it('asks a carrier with a minimum interval of its own no sooner than it allows, and once it has passed', async () => {
      // Only Poste Italiane fits this number, and it allows an hour between two lookups of a number.
      const number = '123456A123456';
      expect(minimumInterval('poste-italiane')).toBe(60 * 60_000);
      let saved: JsonObject | undefined;
      const check = async (at: string, change?: (run: ReturnType<typeof setup>) => void) => {
        const run = setup(new Date(at), { hourlyUntil: Date.parse('2026-09-10T14:20:00Z') });
        run.universal.mockRejectedValue(new NoHistoryError('Ship24'));
        change?.(run);
        const outcome = await run.router.fetch(parcel({ tracking_number: number, created_at: '2026-09-10T08:20:00Z',
          ...(saved ? { carrier_data: { routing: saved } } : {}) }), false).catch((deferred: unknown) => deferred);
        saved = (outcome instanceof RoutingDeferred ? outcome.routing : (outcome as RoutedResult).result.routing) as JsonObject;
        return { recognized: asked(run.recognize), looked: run.direct.mock.calls.map(([, carrier]) => carrier), outcome };
      };
      expect((await check('2026-09-10T12:00:00Z')).recognized).toEqual(['poste-italiane']);
      expect((await check('2026-09-10T13:00:00Z')).recognized).toEqual(['poste-italiane']);
      // The last hourly check would ask again half an hour later: the hour holds, and counts no miss.
      expect(saved).toMatchObject({ candidate_probes: { 'poste-italiane': { count: 2, retry_at: '2026-09-10T13:30:00.000Z' } },
        paced_asks: { 'poste-italiane': '2026-09-10T13:00:00.000Z' } });
      expect((await check('2026-09-10T13:30:00Z')).recognized).toEqual([]);
      expect(saved).toMatchObject({ candidate_probes: { 'poste-italiane': { count: 2 } } });
      const waiting = saved;
      // Our own pacing refusing the read sends nothing: the hour does not start again.
      const refused = await check('2026-09-10T14:00:00Z', (run) => run.recognize.mockRejectedValue(
        new RateLimitedError('Poste Italiane', 60_000, 'Searched as often as an hour allows', { reason: 'self_paced' })));
      expect(refused.recognized).toEqual(['poste-italiane']);
      expect(saved).not.toHaveProperty('paced_asks');
      // Nor does it count as a miss that pushes the next read further off.
      expect(saved).toMatchObject({ candidate_probes: { 'poste-italiane': { count: 2, retry_at: '2026-09-10T13:30:00.000Z' } } });
      // Once the hour has passed it is asked, and the lookup that follows a read that knows the number is the same ask.
      saved = waiting;
      const known = await check('2026-09-10T14:00:00Z', (run) => {
        run.recognize.mockImplementation(knows('poste-italiane'));
        run.direct.mockResolvedValue(directValue('poste-italiane'));
      });
      expect([known.recognized, known.looked]).toEqual([['poste-italiane'], ['poste-italiane']]);
      expect((known.outcome as RoutedResult).correction?.carrier).toBe('poste-italiane');
    });
    it('asks a carrier named for the number no sooner than its minimum interval allows, and the filed one as its checks come', async () => {
      const recent = { 'poste-italiane': '2026-09-10T11:30:00.000Z' };
      const named = setup();
      named.universal.mockResolvedValue({ ...history(), discovered_carrier: 'poste-italiane' });
      await named.router.fetch(parcel({ tracking_number: '123456A123456',
        carrier_data: { routing: state({ discovered_carrier: 'poste-italiane', paced_asks: recent }) } }), false);
      expect(named.direct.mock.calls.map(([, carrier]) => carrier)).not.toContain('poste-italiane');
      expect(named.recognize).not.toHaveBeenCalled();
      // An interval over an hour spaces the schedule's asks alone: a refresh by hand waits for none.
      for (const [refreshed, asks] of [[false, []], [true, ['xyl-ships']]] as const) {
        const spaced = setup(undefined, { refreshed });
        spaced.universal.mockResolvedValue({ ...history(), discovered_carrier: 'xyl-ships' });
        await spaced.router.fetch(parcel({ tracking_number: 'NUDE0000000001EX', carrier_data: { routing: state({
          discovered_carrier: 'xyl-ships', paced_asks: { 'xyl-ships': '2026-09-10T11:30:00.000Z' } }) } }), false).catch(() => undefined);
        expect(spaced.direct.mock.calls.map(([, carrier]) => carrier)).toEqual(asks);
      }
      // The carrier the parcel is filed under keeps its own checks' cadence.
      const filed = setup();
      filed.direct.mockResolvedValue(directValue('poste-italiane'));
      const own = await filed.router.fetch(parcel({ carrier: 'poste-italiane', tracking_number: '123456A123456',
        carrier_data: { routing: state({ configured_carrier: 'poste-italiane', paced_asks: recent }) } }), false);
      expect(filed.direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['poste-italiane']);
      expect(own.result.routing).toMatchObject({ paced_asks: recent });
      // A carrier without a minimum interval records no ask, and is asked again once its retry is due.
      const dpd = setup();
      const asks = await dpd.router.fetch(parcel({ tracking_number: swissDpd }), false);
      expect(minimumInterval('dpd')).toBe(0);
      expect(Object.keys((asks.result.routing as JsonObject).paced_asks ?? {}))
        .toEqual(fourteen.filter((carrier) => minimumInterval(carrier) > 0));
    });
    it('counts a handoff probe\'s ask of the number toward a carrier\'s minimum interval, and tells the check of its own', async () => {
      const number = '123456A123456';
      const named = (askedElsewhere: (carrier: string, asked: string) => number) => {
        const onAsk = vi.fn();
        const run = setup(time, { askedElsewhere, onAsk });
        run.universal.mockResolvedValue({ ...history(), discovered_carrier: 'poste-italiane' });
        run.direct.mockImplementation(async (_parcel: JsonObject, carrier: string) => directValue(carrier));
        return { ...run, onAsk };
      };
      // A probe asked Poste Italiane about this number half an hour ago: the hour holds for the router too.
      const probed = named((carrier, asked) => carrier === 'poste-italiane' && asked === number ? Date.parse('2026-09-10T11:30:00Z') : 0);
      await probed.router.fetch(parcel({ tracking_number: number, carrier_data: { routing: state({ discovered_carrier: 'poste-italiane' }) } }), false);
      expect(probed.direct.mock.calls.map(([, carrier]) => carrier)).not.toContain('poste-italiane');
      expect(probed.recognize).not.toHaveBeenCalled();
      expect(probed.onAsk).not.toHaveBeenCalled();
      // Asked over an hour ago, it is asked, and the check hears of the ask.
      const due = named((carrier) => carrier === 'poste-italiane' ? Date.parse('2026-09-10T10:30:00Z') : 0);
      await due.router.fetch(parcel({ tracking_number: number, carrier_data: { routing: state({ discovered_carrier: 'poste-italiane' }) } }), false);
      expect(due.direct.mock.calls.map(([, carrier]) => carrier)).toContain('poste-italiane');
      expect(due.onAsk).toHaveBeenCalledWith('poste-italiane');
    });
    it.each([
      // Past its hourly checks, a provider without history for a number nothing has answered for waits a day.
      ['a provider without history', new NoHistoryError('Ship24'), 'no_history', 4, '2026-09-10T13:20:00.000Z', '2026-09-11T11:40:00.000Z'],
      // Asked an hour and a half before the end, the wait still lets the next hourly check ask.
      ['a provider without history late', new NoHistoryError('Ship24'), 'no_history', 4, '2026-09-10T13:20:00.000Z', '2026-09-11T12:50:00.000Z', '2026-09-10T12:50:00Z'],
      // A provider's "not found" holds for a day: providers have quotas, and it seldom changes within hours.
      ['a provider\'s not found', new NotFoundError('Ship24'), 'not_found', 0, '2026-09-11T11:40:00.000Z', '2026-09-11T11:40:00.000Z'],
      // A refusal is no sign the number is unseen.
      ['a provider\'s refusal', new ChallengeError('Ship24'), 'verification', 2, '2026-09-10T15:40:00.000Z', '2026-09-10T15:40:00.000Z'],
    ])('ends the wait after %s by the last hourly check of a number nobody has seen', async (_label, error, kind, count, clamped, usual, at = '2026-09-10T11:40:00Z') => {
      fixedPlan('Ship24');
      const retry = async (hourlyUntil?: number) => {
        const run = setup(new Date(at), hourlyUntil === undefined ? {} : { hourlyUntil });
        run.universal.mockRejectedValue(error);
        const saved = state({ failures: count ? { Ship24: { count, kind, retry_at: '2026-09-10T11:00:00Z' } } : {} });
        const outcome = await run.router.fetch(parcel({ created_at: '2026-09-10T08:20:00Z', carrier_data: { routing: saved } }), false)
          .catch((deferred: unknown) => deferred);
        expect(outcome).toBeInstanceOf(RoutingDeferred);
        return (outcome as RoutingDeferred).routing.failures.Ship24;
      };
      expect(await retry(Date.parse('2026-09-10T14:20:00Z'))).toMatchObject({ kind, retry_at: clamped });
      expect(await retry()).toMatchObject({ kind, retry_at: usual });
    });
    it.each([
      ['a pre-advice only', { status: 'registered', current_stage: 'registered', last_update: '2026-09-10T11:00:00Z',
        events: [{ time: '2026-09-10T11:00:00Z', description: 'Order created', stage: 'registered' }] }, 'set_aside_no_movement'],
      ['history older than what the parcel has', history('2026-09-09T11:00:00Z'), 'set_aside_older'],
    ])('does not adopt a carrier that knows the number with %s', async (_label, answer, verdict) => {
      const { router, direct, recognize } = setup();
      const mark = vi.spyOn(stepRecorder, 'markLookup'), unmark = vi.spyOn(stepRecorder, 'unmarkLookups');
      recognize.mockImplementation(knows('dpd'));
      direct.mockResolvedValue({ ...directValue('dpd'), result: answer as CarrierResult });
      const saved = { routing: state({ last_event_at: '2026-09-10T10:00:00Z' }) };
      const result = await router.fetch(parcel({ tracking_number: swissDpd, carrier_data: saved }), false);
      expect(result.correction).toBeUndefined();
      expect(result.result.tracking_provider).toBe('Ship24');
      expect(result.result.routing).toMatchObject({ candidate_probes: { dpd: { count: 1 } }, failures: {} });
      // Its lookup is recorded as one without history.
      expect(mark).toHaveBeenCalledWith('dpd', verdict);
      expect(unmark).not.toHaveBeenCalled();
    });
    it('asks a carrier that knows the number but withholds its scans again after 6 h, 12 h, then daily', async () => {
      let probes: JsonObject = {};
      for (const [count, wait] of [[1, '2026-09-10T18:00:00.000Z'], [2, '2026-09-11T00:00:00.000Z'],
        [3, '2026-09-11T12:00:00.000Z'], [4, '2026-09-11T12:00:00.000Z']] as const) {
        const { router, direct, recognize } = setup();
        recognize.mockImplementation(knows('dpd'));
        direct.mockRejectedValue(new IndeterminateError('DPD', 'No tracking for this number', { reason: 'tracking_withheld' }));
        const saved = { routing: state({ last_event_at: '2026-09-10T10:00:00Z', candidate_probes: probes }) };
        const result = await router.fetch(parcel({ tracking_number: swissDpd, carrier_data: saved }), false);
        expect(result.result.routing).toMatchObject({ candidate_probes: { dpd: { count, known: true, retry_at: wait } }, failures: {} });
        const dpd = (result.result.routing as { candidate_probes: Record<string, JsonObject> }).candidate_probes.dpd!;
        probes = { dpd: { ...dpd, retry_at: time.toISOString() } };
      }
    });
    describe('a label the only answer for a number nobody else tracks', () => {
      const preAdvice = (carrier: string): RoutedResult => ({ ...directValue(carrier), result: { status: 'pending', current_stage: 'registered',
        last_update: '2026-09-10T11:00:00Z', events: [{ time: '2026-09-10T11:00:00Z', description: 'Order created', stage: 'registered' }] } });
      const labelled = (...carriers: string[]) => {
        const run = setup();
        run.recognize.mockImplementation(knows(...carriers));
        run.direct.mockImplementation(async (_parcel, carrier) => preAdvice(carrier));
        run.universal.mockRejectedValue(new NoHistoryError('Ship24'));
        return run;
      };
      const routingOf = (outcome: unknown) => (outcome instanceof RoutingDeferred ? outcome.routing
        : (outcome as RoutedResult).result.routing) as JsonObject;

      it('files the parcel under the one carrier that knows the number, confirmed', async () => {
        const { router, universal } = labelled('dpd');
        const mark = vi.spyOn(stepRecorder, 'markLookup'), unmark = vi.spyOn(stepRecorder, 'unmarkLookups');
        const result = await router.fetch(parcel({ tracking_number: swissDpd }), false);
        expect(universal).toHaveBeenCalled();
        // Set aside first, its answer is taken in the end: its lookup answered.
        expect(mark).toHaveBeenCalledWith('dpd', 'set_aside_no_movement');
        expect(unmark).toHaveBeenCalledWith('dpd');
        expect(result).toMatchObject({ sourceCarrierId: 'dpd', correction: { carrier: 'dpd' } });
        expect(result.result).toMatchObject({ current_stage: 'registered' });
        expect(routingOf(result)).toMatchObject({ configured_carrier: 'dpd', confirmed_carrier: 'dpd', confirmed_number: swissDpd });
        expect(routingOf(result)).not.toHaveProperty('set_aside');
        expect(routingOf(result)).not.toHaveProperty('likely_carrier');
        expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('candidate_probe_confirmed', expect.objectContaining({ provider: 'dpd' }));
      });

      it('files it so beside a provider\'s label that names no carrier', async () => {
        const { router, universal } = labelled('dpd');
        universal.mockResolvedValue({ ...preAdvice('dpd').result, discovered_carrier: undefined });
        const result = await router.fetch(parcel({ tracking_number: swissDpd }), false);
        expect(result).toMatchObject({ sourceCarrierId: 'dpd', correction: { carrier: 'dpd' } });
      });

      it.each([
        ['several carriers know it with a label each', ['dpd', 'dpd-nl'], {}, 'dpd-nl'],
        ['another carrier\'s label was set aside before', ['dpd'],
          { set_aside: { seur: { reason: 'no_movement', checked_at: '2026-09-10T09:00:00Z', count: 1 } } }, 'seur'],
      ] as const)('files it under none when %s', async (_case, known, routing, other) => {
        const { router } = labelled(...known);
        const outcome = await router.fetch(parcel({ tracking_number: swissDpd, carrier_data: { routing: state(routing) } }), false)
          .catch((deferred: unknown) => deferred);
        expect(outcome).toBeInstanceOf(RoutingDeferred);
        expect(routingOf(outcome)).toMatchObject({ set_aside: { dpd: { reason: 'no_movement' }, [other]: { reason: 'no_movement' } } });
        expect(routingOf(outcome)).not.toHaveProperty('confirmed_carrier');
      });

      it('files it under none when a provider\'s label names another carrier', async () => {
        const { router, direct, universal } = labelled('dpd');
        // The carrier it names does not know the number.
        direct.mockImplementation(async (_parcel, carrier) => {
          if (carrier === 'seur') throw new NotFoundError('seur');
          return preAdvice(carrier);
        });
        universal.mockResolvedValue({ ...preAdvice('dpd').result, discovered_carrier: 'seur' });
        const result = await router.fetch(parcel({ tracking_number: swissDpd }), false);
        expect(result.correction).toBeUndefined();
        expect(result.result.tracking_provider).toBe('Ship24');
        expect(routingOf(result)).toMatchObject({ set_aside: { dpd: { reason: 'no_movement' } } });
        expect(routingOf(result)).not.toHaveProperty('confirmed_carrier');
      });
    });
    it('offers a carrier that needs the user\'s postcode instead of looking it up', async () => {
      lookupPostcode(true, 'gls-ch', 'gls-de');
      const { router, direct, recognize } = setup();
      // Both GLS networks answer from the same overview: the more common one is offered.
      recognize.mockImplementation(knows('gls-ch', 'gls-de'));
      const result = await router.fetch(parcel({ tracking_number: '12345678901' }), false);
      expect(asked(recognize)).toEqual(recognitionAskedCarriers('12345678901'));
      expect(direct).not.toHaveBeenCalled();
      expect(result.result.routing).toMatchObject({ input_needed: { carrier: 'gls-de', field: 'dpdPostcode' } });
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('carrier_input_needed', expect.objectContaining({ provider: 'gls-de' }));
      // Once the user files it under GLS with the postcode and it tracks, nothing is left to ask.
      // Once the providers' day of rest after their "not found" is over.
      const next = setup(new Date('2026-09-11T12:30:00Z'));
      next.direct.mockResolvedValue(directValue('gls-de'));
      const tracked = await next.router.fetch(parcel({ carrier: 'gls-de', dpd_postcode: '10115', tracking_number: '12345678901',
        carrier_data: result.result }), false);
      expect(tracked.result.routing).not.toHaveProperty('input_needed');
      // Nor once the carrier, asked again, no longer knows the number.
      const later = setup(new Date('2026-09-11T13:30:00Z'));
      const forgotten = await later.router.fetch(parcel({ tracking_number: '12345678901', carrier_data: result.result }), false);
      expect(asked(later.recognize)).toContain('gls-de');
      expect(forgotten.result.routing).not.toHaveProperty('input_needed');
    });
    it('looks up without the postcode a carrier whose lookup runs without it, though its form asks for one', async () => {
      lookupPostcode(false, 'gls-ch', 'gls-de');
      const { router, direct, recognize } = setup();
      recognize.mockImplementation(knows('gls-ch', 'gls-de'));
      direct.mockResolvedValue(directValue('gls-de'));
      const result = await router.fetch(parcel({ tracking_number: '12345678901' }), false);
      expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ tracking_number: '12345678901', dpd_postcode: null }), 'gls-de');
      expect(result).toMatchObject({ correction: { carrier: 'gls-de', postcode: null } });
      expect(result.result.routing).not.toHaveProperty('input_needed');
    });
    it('offers a carrier whose lookup finds the parcel behind a postcode it reads without needing it', async () => {
      // DHL asks for a twelve-digit number's postcode only when several shipments share the number.
      const number = '123456789016';
      const held = () => new InputRequiredError('DHL', 'a postcode or shipping date', 'DHL requires additional verification', { reason: 'parcel_found' });
      const { router, direct, recognize, universal } = setup();
      recognize.mockImplementation(knows('dhl'));
      direct.mockRejectedValue(held());
      const result = await router.fetch(parcel({ tracking_number: number }), false);
      expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ tracking_number: number, dpd_postcode: null }), 'dhl');
      expect(result.result.routing).toMatchObject({ input_needed: { carrier: 'dhl', field: 'dpdPostcode' }, failures: {} });
      // A provider's history still serves the parcel, which stays filed where it was until the owner adds the postcode.
      expect(universal).toHaveBeenCalled();
      expect(result.result).toMatchObject({ current_stage: 'in_transit' });
      expect(result.correction).toBeUndefined();
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('carrier_input_needed', expect.objectContaining({ provider: 'dhl' }));
      // A lookup that fails on the way leaves the request.
      const next = setup(new Date('2026-09-10T13:05:00Z'));
      next.recognize.mockImplementation(knows('dhl'));
      next.direct.mockRejectedValue(new RateLimitedError('DHL'));
      const limited = await next.router.fetch(parcel({ tracking_number: number, carrier_data: result.result }), false);
      expect(next.direct).toHaveBeenCalledOnce();
      expect(limited.result.routing).toMatchObject({ input_needed: { carrier: 'dhl', field: 'dpdPostcode' } });
      // One that answers without it ends it.
      const later = setup(new Date('2026-09-10T15:10:00Z'));
      later.recognize.mockImplementation(knows('dhl'));
      later.direct.mockRejectedValue(new NotFoundError('DHL'));
      const answered = await later.router.fetch(parcel({ tracking_number: number, carrier_data: limited.result }), false);
      expect(later.direct).toHaveBeenCalledOnce();
      expect(answered.result.routing).not.toHaveProperty('input_needed');
    });
    describe('a provider naming only GLS', () => {
      // GLS's eleven-digit parcel numbers carry no country: one group service answers for every
      // network, and GLS Austria's lookup shows the scans only with the postcode it lists as optional.
      const number = '12345678901';
      const check = async (hint: string | undefined, provider: CarrierResult) => {
        const { router, direct, recognize, universal } = setup();
        lookupPostcode(true, 'gls-ch', 'gls-de');
        recognize.mockImplementation(knows('gls-at', 'gls-ch', 'gls-de'));
        direct.mockRejectedValue(new InputRequiredError('GLS', 'the recipient postcode', 'GLS detailed tracking requires the recipient postcode'));
        universal.mockResolvedValue(provider);
        const result = await router.fetch(parcel({ tracking_number: number,
          carrier_data: hint ? { lookup_country_hint: hint } : {} }), false);
        return { result, direct };
      };

      it('files the parcel under the network its country settles on, and asks that one for the postcode', async () => {
        const { result, direct } = await check('AT', { ...history(), reported_carriers: ['GLS'] });
        expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ tracking_number: number, dpd_postcode: null }), 'gls-at');
        expect(result).toMatchObject({ correction: { carrier: 'gls-at', trackingUrl: null, postcode: null },
          result: { current_stage: 'in_transit', discovered_carrier: 'gls-at', routing: { configured_carrier: 'gls-at',
            discovered_carrier: 'gls-at', input_needed: { carrier: 'gls-at', field: 'dpdPostcode' } } } });
        expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
      });

      it.each([
        ['no country', undefined, ['GLS']],
        ['a country no network it knows is at home in', 'FR', ['GLS']],
        ['a German one, whose network needs the postcode', 'DE', ['GLS']],
        ['a country, with another carrier named beside GLS', 'AT', ['GLS', 'Austrian Post']],
      ] as const)('leaves the parcel unfiled with %s', async (_label, hint, names) => {
        const { result } = await check(hint, { ...history(), reported_carriers: [...names] });
        expect(result.correction).toBeUndefined();
        expect(result.result.routing).toMatchObject({ configured_carrier: 'unknown' });
        expect(result.result).not.toHaveProperty('discovered_carrier');
      });

      it('leaves the parcel unfiled while the provider dates no progress', async () => {
        const { result } = await check('AT', { ...thinHistory(), reported_carriers: ['GLS'] });
        expect(result.correction).toBeUndefined();
        expect(result.result.routing).toMatchObject({ configured_carrier: 'unknown', input_needed: { carrier: 'gls-at', field: 'dpdPostcode' } });
      });
    });
    describe('a GLS Track ID a provider follows', () => {
      // Without the postcode, GLS's overview of a Track ID gives the parcel's status alone: no scan, no date.
      const number = 'TQ4X27PK';
      // At a ParcelShop after the round, its status reads out for delivery and its stage ready for pickup.
      const overview = (stage: string, status: NonNullable<CarrierResult['status']> = 'out_for_delivery'): RoutedResult => ({
        sourceCarrierId: 'gls-de', swissPostReady: null, handoffFallbackErrorType: null,
        result: { status, current_stage: stage, last_update: null, summary_only: true, events: [] } });
      // The provider's newest row put the parcel on the round; it names GLS alone.
      const followed = (names: string[] = ['GLS']) => parcel({ tracking_number: number, current_stage: 'out_for_delivery',
        carrier_data: { routing: state({ preferred_provider: 'Ship24', last_event_at: '2026-09-10T05:59:00.000Z',
          reported_carriers_seen: names }) } });
      const check = async (answer: RoutedResult | Error, names?: string[]) => {
        const { router, direct, recognize } = setup();
        recognize.mockImplementation(knows('gls-ch', 'gls-de'));
        if (answer instanceof Error) direct.mockRejectedValue(answer);
        else direct.mockResolvedValue(answer);
        return { result: await router.fetch(followed(names), false), direct };
      };

      it('files the parcel under the network recognition settled on, at the later milestone its overview shows', async () => {
        const { result, direct } = await check(overview('ready_for_pickup'));
        expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ tracking_number: number }), 'gls-de');
        expect(result).toMatchObject({ correction: { carrier: 'gls-de' },
          result: { current_stage: 'ready_for_pickup', routing: { confirmed_carrier: 'gls-de' } } });
        expect(result.result.routing).not.toHaveProperty('set_aside');
      });

      it.each(['out_for_delivery', 'in_transit'] as const)('sets aside an overview at the same or an earlier milestone (%s)', async (stage) => {
        const { result } = await check(overview(stage, stage));
        expect(result.correction).toBeUndefined();
        expect(result.result.routing).toMatchObject({ configured_carrier: 'unknown', set_aside: { 'gls-de': { reason: 'undated' } } });
        expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
      });

      it('sets aside an overview further on when no provider named GLS', async () => {
        const { result } = await check(overview('ready_for_pickup'), []);
        expect(result.correction).toBeUndefined();
        expect(result.result.routing).toMatchObject({ set_aside: { 'gls-de': { reason: 'undated' } } });
      });

      it('changes nothing when the overview is another parcel\'s', async () => {
        // The adapter checks the overview's identity before it answers, and turns another parcel's away as not found.
        const { result } = await check(new NotFoundError('GLS'));
        expect(result.correction).toBeUndefined();
        expect(result.result.routing).toMatchObject({ configured_carrier: 'unknown' });
        expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
        expect(result.result.routing).not.toHaveProperty('set_aside');
      });
    });
    it.each(['3SABCD826405193', '3SABCD8264051'])('offers the owner the postcode the filed carrier asks for (%s)', async (number) => {
      // PostNL shows a 3S parcel sent within the Netherlands only with its delivery postcode.
      const needs = () => new InputRequiredError('PostNL', 'postcode', 'PostNL shows a parcel sent within the Netherlands only with its delivery postcode');
      const { router, direct, universal } = setup();
      direct.mockRejectedValue(needs());
      const result = await router.fetch(parcel({ carrier: 'spring-gds', tracking_number: number }), false);
      expect(direct).toHaveBeenCalledWith(expect.objectContaining({ tracking_number: number }), 'spring-gds');
      // A provider still tracks the parcel, which stays filed under the carrier.
      expect(universal).toHaveBeenCalled();
      expect(result.correction).toBeUndefined();
      expect(result.result.routing).toMatchObject({ input_needed: { carrier: 'spring-gds', field: 'dpdPostcode' } });
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('carrier_input_needed', expect.objectContaining({ provider: 'spring-gds' }));
      // Once the owner adds it and the carrier tracks the parcel, nothing is left to ask.
      const next = setup(new Date('2026-09-10T15:10:00Z'));
      next.direct.mockResolvedValue(directValue('spring-gds'));
      const tracked = await next.router.fetch(parcel({ carrier: 'spring-gds', tracking_number: number, dpd_postcode: '1234 AB',
        carrier_data: result.result }), false);
      expect(tracked.result.routing).not.toHaveProperty('input_needed');
    });
    it('does not ask for a postcode the parcel already has, nor for one the carrier does not list', async () => {
      const refused = setup();
      refused.direct.mockRejectedValue(new InputRequiredError('PostNL', 'postcode', 'PostNL\'s domestic tracker takes a Dutch delivery postcode'));
      const kept = await refused.router.fetch(parcel({ carrier: 'spring-gds', tracking_number: '3SABCD826405193', dpd_postcode: '1234 AB' }), false);
      expect(kept.result.routing).not.toHaveProperty('input_needed');
      // A 14-character barcode with three letters isn't one the domestic tracker holds.
      const other = setup();
      other.direct.mockRejectedValue(new InputRequiredError('PostNL', 'postcode'));
      const unlisted = await other.router.fetch(parcel({ carrier: 'spring-gds', tracking_number: '3SABC826405193' }), false);
      expect(unlisted.result.routing).not.toHaveProperty('input_needed');
    });
    it('tells the owner when the filed carrier refuses the postcode stored for it, until it answers', async () => {
      const moving = parcel({ carrier: 'spring-gds', tracking_number: '3SABCD826405193', dpd_postcode: '1234 AB', current_stage: 'in_transit' });
      // PostNL's domestic tracker answers a wrong postcode as an unknown barcode.
      const unknown = () => new IndeterminateError('PostNL', 'PostNL found no parcel for that barcode and postcode', { reason: 'portal_not_found' });
      const refused = setup();
      refused.direct.mockRejectedValue(unknown());
      const flagged = await refused.router.fetch(moving, false);
      expect(flagged.result.routing).toMatchObject({ postcode_refused: { carrier: 'spring-gds' } });
      expect(flagged.result.routing).not.toHaveProperty('input_needed');
      // Before the parcel moves, its barcode may not be known yet; a postcode it does not take is refused all the same.
      const early = setup();
      early.direct.mockRejectedValue(unknown());
      expect((await early.router.fetch({ ...moving, current_stage: 'registered' }, false)).result.routing).not.toHaveProperty('postcode_refused');
      const foreign = setup();
      foreign.direct.mockRejectedValue(new InputRequiredError('PostNL', 'postcode', 'PostNL\'s domestic tracker takes a Dutch delivery postcode', { reason: 'postcode_mismatch' }));
      expect((await foreign.router.fetch({ ...moving, current_stage: 'registered' }, false)).result.routing)
        .toMatchObject({ postcode_refused: { carrier: 'spring-gds' } });
      // The carrier answering ends it, and so does a parcel left without a postcode.
      const next = setup(new Date('2026-09-10T15:10:00Z'));
      next.direct.mockResolvedValue(directValue('spring-gds'));
      expect((await next.router.fetch({ ...moving, carrier_data: flagged.result }, false)).result.routing).not.toHaveProperty('postcode_refused');
      const cleared = setup(new Date('2026-09-10T15:10:00Z'));
      cleared.direct.mockRejectedValue(unknown());
      expect((await cleared.router.fetch({ ...moving, dpd_postcode: null, carrier_data: flagged.result }, false)).result.routing)
        .not.toHaveProperty('postcode_refused');
      // A check the carrier fails to answer keeps it, unless the owner changed the postcode since, which
      // clears the parcel's last check: the refusal was of the old one.
      const checked = { ...moving, dpd_postcode: '5678 CD', last_synced_at: '2026-09-10T14:10:00Z', carrier_data: flagged.result };
      for (const [given, refused] of [[checked, true], [{ ...checked, last_synced_at: null }, false]] as const) {
        const down = setup(new Date('2026-09-10T15:10:00Z'));
        down.direct.mockRejectedValue(new Error('socket hang up'));
        const routing = (await down.router.fetch(given, false)).result.routing;
        if (refused) expect(routing).toMatchObject({ postcode_refused: { carrier: 'spring-gds' } });
        else expect(routing).not.toHaveProperty('postcode_refused');
      }
    });
    it('tells the owner before the first scan when the filed carrier keeps finding nothing with a postcode Peek gave it', async () => {
      const given = { carrier: 'mondial-relay', postcode: '75001' };
      const waiting = (routing: JsonObject, values: JsonObject = {}) => parcel({ carrier: 'mondial-relay', tracking_number: '40283715',
        dpd_postcode: '75001', current_stage: 'pending', last_synced_at: '2026-09-10T08:00:00Z',
        carrier_data: { account_postcode: true, routing: { version: 1, configured_carrier: 'mondial-relay', ...routing } }, ...values });
      const missed = async (at: string, stored: JsonObject, error: Error = new NotFoundError('Mondial Relay', 'No parcel')) => {
        const asked = setup(new Date(at));
        asked.direct.mockRejectedValue(error);
        asked.universal.mockRejectedValue(new NoHistoryError('Ship24'));
        const value = await asked.router.fetch(stored, false).catch((deferred: RoutingDeferred) => deferred);
        expect(asked.direct).toHaveBeenCalled();
        return (value instanceof RoutingDeferred ? value.routing : value.result.routing) as JsonObject;
      };
      const first = await missed('2026-09-10T09:00:00Z', waiting({ given_postcode: given }, { last_synced_at: null }));
      expect(first).toMatchObject({ given_postcode: { ...given, missed_at: '2026-09-10T09:00:00.000Z' } });
      expect(first).not.toHaveProperty('postcode_refused');
      // It may not know the parcel yet: a miss some hours after the first tells its owner.
      const again = (routing: JsonObject) => waiting({ ...routing, failures: {} });
      const soon = await missed('2026-09-10T12:00:00Z', again(first));
      expect(soon).toMatchObject({ given_postcode: { missed_at: '2026-09-10T09:00:00.000Z' } });
      expect(soon).not.toHaveProperty('postcode_refused');
      const later = await missed('2026-09-10T15:00:00Z', again(soon));
      expect(later).toMatchObject({ postcode_refused: { carrier: 'mondial-relay' }, given_postcode: { missed_at: '2026-09-10T09:00:00.000Z' } });
      // One it says is wrong, or misses once the parcel moves, is refused as one the owner typed is.
      const wrong = await missed('2026-09-10T12:00:00Z', again(first), new InputRequiredError('Mondial Relay', 'postcode'));
      expect(wrong).toMatchObject({ postcode_refused: { carrier: 'mondial-relay' } });
      expect(wrong).not.toHaveProperty('given_postcode');
      expect(await missed('2026-09-10T20:00:00Z', again(wrong))).toMatchObject({ postcode_refused: { carrier: 'mondial-relay' } });
      // A tracker that says it finds none is a miss too; one that lists the parcel without scans found it.
      expect(await missed('2026-09-10T15:00:00Z', again(first), new IndeterminateError('Mondial Relay', 'No parcel', { reason: 'portal_not_found' })))
        .toMatchObject({ postcode_refused: { carrier: 'mondial-relay' } });
      // So did one whose answer says nothing Peek can read.
      const empty: CarrierResult = { status: 'pending', status_text: '', events: [] };
      for (const from of [first, later]) {
        const listed = await missed('2026-09-10T18:00:00Z', again(from), new NoHistoryError('Mondial Relay', 'Listed without scans', { reason: 'listed' }));
        const unread = setup(new Date('2026-09-10T18:00:00Z'));
        unread.direct.mockResolvedValue({ ...directValue('mondial-relay'), result: empty });
        unread.universal.mockRejectedValue(new NoHistoryError('Ship24'));
        const value = await unread.router.fetch(again(from), false).catch((deferred: RoutingDeferred) => deferred);
        for (const routing of [listed, value instanceof RoutingDeferred ? value.routing : value.result.routing as JsonObject]) {
          expect(routing.given_postcode).toEqual(given);
          expect(routing).not.toHaveProperty('postcode_refused');
        }
      }
      // Its answer ends both: the postcode is the parcel's, whatever it misses afterwards.
      const found = setup(new Date('2026-09-10T16:00:00Z'));
      found.direct.mockResolvedValue(directValue('mondial-relay'));
      const answered = (await found.router.fetch(again(later), false)).result.routing as JsonObject;
      expect(answered).not.toHaveProperty('postcode_refused');
      expect(answered).not.toHaveProperty('given_postcode');
      // So does a label beside which a provider's scans are served, as in the checks before.
      fixedPlan('Ship24');
      const beside = setup(new Date('2026-09-14T16:00:00Z'));
      const label = { time: '2026-09-10T10:00:00Z', stage: 'registered' as const, description: 'En préparation' };
      beside.direct.mockResolvedValue({ ...directValue('mondial-relay'),
        result: { status: 'pending', current_stage: 'registered', last_update: label.time, events: [label] } });
      const moved = history('2026-09-14T11:00:00Z');
      beside.universal.mockResolvedValue({ ...moved, events: [...moved.events!, label] });
      const served = await beside.router.fetch(again({ ...later, label_rounds: { empty: 0, served: 'Ship24' } }), false);
      expect(served.result.tracking_provider).toBe('Ship24');
      expect(served.result.routing).not.toHaveProperty('postcode_refused');
      expect(served.result.routing).not.toHaveProperty('given_postcode');
      // A postcode its owner typed in its place, the same one saved again, or one typed for the parcel itself waits for
      // the parcel's first scan.
      for (const saved of ['69001', '75001']) {
        const typed = await missed('2026-09-10T18:00:00Z', { ...again(later), dpd_postcode: saved, last_synced_at: null });
        expect(typed).not.toHaveProperty('given_postcode');
        expect(typed).not.toHaveProperty('postcode_refused');
      }
      const own = await missed('2026-09-10T18:00:00Z', waiting({ failures: { 'mondial-relay': { count: 5, kind: 'not_found', retry_at: '2026-09-10T17:00:00Z' } } }));
      expect(own).not.toHaveProperty('postcode_refused');
    });
    it('tells the owner when the filed carrier refuses the phone digits stored for it, until it answers', async () => {
      const filed = parcel({ carrier: 'j-and-t-cn', tracking_number: 'JT0000000000001', phone_digits: '1234', last_synced_at: '2026-09-10T13:10:00Z' });
      const mismatch = () => new InputRequiredError('J&T Express China', 'phoneDigits', 'J&T Express China shows this waybill for other digits',
        { reason: 'phone_digits_mismatch' });
      const refused = setup();
      refused.direct.mockRejectedValue(mismatch());
      const flagged = await refused.router.fetch(filed, false);
      expect(flagged.result.routing).toMatchObject({ phone_digits_refused: { carrier: 'j-and-t-cn' } });
      expect(flagged.result.routing).not.toHaveProperty('postcode_refused');
      // Without digits the carrier only asks for some, and another failure says nothing of them.
      for (const [given, error] of [[{ ...filed, phone_digits: null }, mismatch()],
        [filed, new InputRequiredError('J&T Express China', 'phoneDigits', 'Phone digits', { reason: 'parcel_found' })], [filed, new Error('socket hang up')]] as const) {
        const other = setup();
        other.direct.mockRejectedValue(error);
        expect((await other.router.fetch(given, false)).result.routing).not.toHaveProperty('phone_digits_refused');
      }
      // A check the carrier fails to answer keeps it, unless the owner changed the digits since, which clears the
      // parcel's last check; the carrier answering ends it.
      const checked = { ...filed, carrier_data: flagged.result };
      for (const [given, answer, kept] of [[checked, () => Promise.reject(new Error('socket hang up')), true],
        [{ ...checked, phone_digits: '5678', last_synced_at: null }, () => Promise.reject(new Error('socket hang up')), false],
        [{ ...checked, phone_digits: null }, () => Promise.reject(new Error('socket hang up')), false],
        [checked, () => Promise.resolve(directValue('j-and-t-cn')), false]] as const) {
        const next = setup(new Date('2026-09-10T15:10:00Z'));
        next.direct.mockImplementation(answer);
        const routing = (await next.router.fetch(given, false)).result.routing;
        if (kept) expect(routing).toMatchObject({ phone_digits_refused: { carrier: 'j-and-t-cn' } });
        else expect(routing).not.toHaveProperty('phone_digits_refused');
      }
    });
    it('tells the owner when the filed carrier gives its status alone because it refused the postcode', async () => {
      const filed = parcel({ carrier: 'gls-de', tracking_number: '990000000006', dpd_postcode: '10115' });
      const summary = { ...directValue('gls-de'), result: { status: 'in_transit', current_stage: 'in_transit', last_update: null,
        summary_only: true, dpd_postcode_verified: false, events: [] } };
      // No other source has the parcel: the status stands, with the carrier's own word on the postcode.
      const alone = setup();
      alone.direct.mockResolvedValue(summary);
      alone.universal.mockRejectedValue(new NotFoundError('Provider'));
      const kept = await alone.router.fetch(filed, false);
      expect(kept.result).toMatchObject({ status: 'in_transit', dpd_postcode_verified: false });
      expect(kept.result.routing).not.toHaveProperty('postcode_refused');
      // Another source's scans replace the status, and the owner is still told.
      const other = setup();
      other.direct.mockResolvedValue(summary);
      expect((await other.router.fetch(filed, false)).result.routing).toMatchObject({ postcode_refused: { carrier: 'gls-de' } });
      // Without a postcode nothing was refused.
      const none = setup();
      none.direct.mockResolvedValue({ ...summary, result: { ...summary.result, dpd_postcode_verified: undefined } });
      expect((await none.router.fetch({ ...filed, dpd_postcode: null }, false)).result.routing).not.toHaveProperty('postcode_refused');
    });
    it('does not read DPD losing a moving parcel\'s number as a refusal of the postcode stored for it', async () => {
      // DPD finds a parcel by its number alone; the postcode only shows more of it.
      const moving = parcel({ carrier: 'dpd', tracking_number: '06080000000001', dpd_postcode: '8000', current_stage: 'in_transit' });
      for (const error of [new NotFoundError('DPD'), new NoHistoryError('DPD')]) {
        const lost = setup();
        lost.direct.mockRejectedValue(error);
        expect((await lost.router.fetch(moving, false)).result.routing).not.toHaveProperty('postcode_refused');
      }
      // A postcode it finds invalid is refused all the same.
      const invalid = setup();
      invalid.direct.mockRejectedValue(new InvalidInputError('DPD', 'DPD postcode must be 3 to 12 letters and digits with a digit'));
      expect((await invalid.router.fetch(moving, false)).result.routing).toMatchObject({ postcode_refused: { carrier: 'dpd' } });
    });
    it('suggests a carrier that cannot be asked about the number without the postcode', async () => {
      // An 8-digit shipment fits Mondial Relay, which needs the recipient's postcode for it, so
      // recognition cannot ask it; a parcel looked up from France is offered it.
      const lookup = parcel({ tracking_number: '12345678', current_stage: 'pending', carrier_data: { lookup_country_hint: 'FR' } });
      const { router, universal } = setup();
      universal.mockRejectedValue(new NotFoundError('Provider'));
      const deferred = await router.fetch(lookup, false).catch((error: unknown) => error);
      expect(deferred).toBeInstanceOf(RoutingDeferred);
      expect((deferred as RoutingDeferred).routing.input_suggested).toEqual({ carrier: 'mondial-relay', field: 'dpdPostcode' });
      // Nothing to suggest once a carrier or provider answered for the number, or once it is filed.
      const next = setup(new Date('2026-09-11T12:00:00Z'));
      const answered = await next.router.fetch({ ...lookup, carrier_data: { ...lookup.carrier_data as JsonObject,
        routing: { ...(deferred as RoutingDeferred).routing, last_event_at: '2026-09-10T11:00:00Z' } } }, false);
      expect(answered.result.routing).not.toHaveProperty('input_suggested');
      const routing = { ...(deferred as RoutingDeferred).routing };
      expect(suggestedInput({ ...lookup, carrier: 'mondial-relay' }, routing)).toBeUndefined();
      expect(suggestedInput(lookup, { ...routing, input_needed: { carrier: 'gls-de', field: 'dpdPostcode' } })).toBeUndefined();
      // From Italy too, where InPost delivers its parcels though the catalog doesn't list the country.
      expect(suggestedInput({ ...lookup, carrier_data: { lookup_country_hint: 'IT' } }, routing)).toEqual({ carrier: 'mondial-relay', field: 'dpdPostcode' });
      // Nor from a country the carrier does not serve, without a country, or for a number of another shape.
      expect(suggestedInput({ ...lookup, carrier_data: { lookup_country_hint: 'DE' } }, routing)).toBeUndefined();
      expect(suggestedInput({ ...lookup, carrier_data: {} }, routing)).toBeUndefined();
      expect(suggestedInput({ ...lookup, tracking_number: '12345678901' }, routing)).toBeUndefined();
      expect(suggestedInput({ ...lookup, current_stage: 'delivered' }, routing)).toBeUndefined();
      // Paack's postcode is optional, yet recognition cannot ask it about a SHEIN number without it.
      const shein = { ...lookup, tracking_number: 'E25010100000001', carrier_data: { lookup_country_hint: 'ES' } };
      expect(suggestedInput(shein, routing)).toEqual({ carrier: 'paack', field: 'dpdPostcode' });
      expect(suggestedInput({ ...shein, carrier_data: { lookup_country_hint: 'CR' } }, routing)).toBeUndefined();
    });
    it.each([
      ['a delivered parcel', 'asendia', swissDpd, notFound('Asendia'), { current_stage: 'delivered' }],
      ['a parcel older than a month', 'asendia', swissDpd, notFound('Asendia'), { created_at: '2026-08-01T00:00:00Z' }],
      ['a linked journey', 'asendia', swissDpd, notFound('Asendia'),
        { carrier_data: { original_carrier: 'asendia', active_tracking_carrier: 'dpd', active_tracking_number: 'LOCAL1234' } }],
      ['a transient failure of the filed carrier', 'hermes-de', '12345678901231', new Error('timeout'), {}],
      ['a number the filed carrier already confirmed', 'hermes-de', '12345678901231', notFound('Hermes'),
        { carrier_data: { routing: state({ configured_carrier: 'hermes-de', confirmed_carrier: 'hermes-de', confirmed_number: '12345678901231' }) } }],
      ['another network of the filed brand', 'gls-de', '12345678901', notFound('GLS'), {}],
    ])('does not ask for %s', async (_label, carrier, trackingNumber, error, overrides) => {
      const { router, direct, recognize } = setup();
      direct.mockRejectedValue(error);
      await router.fetch(parcel({ carrier, tracking_number: trackingNumber, ...overrides }), false);
      expect(asked(recognize)).not.toContain(carrier === 'gls-de' ? 'gls-ch' : 'dpd');
    });

    it('retains a confirmed carrier even when the number shape points elsewhere', async () => {
      const { router, direct, recognize } = setup();
      direct.mockRejectedValue(new Error('upstream unavailable'));
      await router.fetch(parcel({ carrier: 'dhl', tracking_number: 'HL123456789RV', carrier_data: {
        routing: state({ configured_carrier: 'dhl', confirmed_carrier: 'dhl', confirmed_number: 'HL123456789RV' }),
      } }), false);
      expect(recognize).not.toHaveBeenCalled();
    });
    it('keeps recognition out of the health evidence of a check that reached nobody else', async () => {
      const { router, direct, health, recognize } = setup();
      recognize.mockImplementation(knows('dpd'));
      direct.mockRejectedValue(new Error('DPD down'));
      health.acquireTrackingProvider.mockResolvedValue({ token: null, retry_at: '2026-09-10T12:30:00Z' });
      await expect(router.fetch(parcel({ tracking_number: swissDpd }), false))
        .rejects.toMatchObject({ name: 'RoutingDeferredError', attempted: 0 });
      expect(recognize).toHaveBeenCalled();
      expect(direct).toHaveBeenCalledOnce();
    });
    it('confirms DPD named by an aggregator in the same check when recognition was not due', async () => {
      const { router, direct, universal, recognize } = setup();
      universal.mockResolvedValue({ ...history(), ...universalCarrierHints(['DPD Group'], swissDpd) });
      direct.mockResolvedValue(directValue('dpd'));
      const saved = { routing: state({ candidate_probes: probes(7, '2026-09-11T11:00:00Z', scraper.recognitionCandidates(swissDpd).map(({ carrier }) => carrier)) }) };
      const result = await router.fetch(parcel({ tracking_number: swissDpd, carrier_data: saved }), false);
      expect(recognize).not.toHaveBeenCalled();
      expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['dpd']);
      expect(result.result).toMatchObject({ auto_changed_to: 'dpd' });
    });
    it('confirms DPD named by an aggregator for a parcel older than a month', async () => {
      const { router, direct, universal } = setup();
      universal.mockResolvedValue({ ...history(), ...universalCarrierHints(['DPD Group'], swissDpd) });
      direct.mockImplementation(async (_lookup: JsonObject, carrier: string) => {
        if (carrier === 'asendia') throw notFound('Asendia');
        return directValue('dpd');
      });
      const result = await router.fetch(parcel({ carrier: 'asendia', tracking_number: swissDpd, created_at: '2026-07-01T00:00:00Z' }), false);
      expect(universal).toHaveBeenCalledOnce();
      expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['asendia', 'dpd']);
      expect(result.result).toMatchObject({ auto_changed_from: 'asendia', auto_changed_to: 'dpd' });
    });
    describe("a release's check of a parcel filed under no carrier for more than a month", () => {
      const old = (routing: JsonObject = {}) => parcel({ tracking_number: swissDpd, current_stage: 'pending', created_at: '2026-08-01T00:00:00Z',
        carrier_data: { routing: state({ recognizers: ['dpd'], ...routing }) } });
      const answer = (carrier: string, stamp: string): RoutedResult => ({ ...directValue(carrier), result: history(stamp) });

      it('asks the carriers it never asked, nobody else and no provider, and notes them', async () => {
        const { router, direct, universal, recognize } = setup(time, { lateAsks: new Set(['seur']) });
        recognize.mockImplementation(async (carrier: string) => { throw notFound(carrier); });
        const failed = await router.fetch(old(), false).then(() => null, (error: RoutingDeferred) => error);
        expect(asked(recognize)).toEqual(['seur']);
        expect(direct).not.toHaveBeenCalled();
        expect(universal).not.toHaveBeenCalled();
        // The carriers its recognition could ask stay those of the last check that could.
        expect(failed!.routing).toMatchObject({ late_asks: ['seur'], recognizers: ['dpd'] });
      });

      it('asks nobody at its other checks but the providers', async () => {
        const { router, universal, recognize } = setup();
        const result = await router.fetch(old({ late_asks: ['seur'] }), false);
        expect(recognize).not.toHaveBeenCalled();
        expect(universal).toHaveBeenCalled();
        expect(result.result.routing).toMatchObject({ late_asks: ['seur'], recognizers: ['dpd'] });
      });

      it('files it under a carrier that has its history', async () => {
        const { router, direct, recognize } = setup(time, { lateAsks: new Set(['seur']) });
        recognize.mockImplementation(knows('seur'));
        direct.mockResolvedValue(answer('seur', '2026-08-05T11:00:00Z'));
        expect(await router.fetch(old(), false)).toMatchObject({ sourceCarrierId: 'seur', correction: { carrier: 'seur' },
          result: { routing: { late_asks: ['seur'] } } });
      });

      it.each([
        // Added on 1 August and delivered over 30 days before this check: a delivery after the adding is the parcel's own.
        ['delivered after it was added', { lastActivityAt: '2026-08-03T11:00:00Z' }, true],
        ['delivered after it was added, on a local clock', { lastActivityAt: null, lastActivityLocal: '2026-08-03T11:00:00' }, true],
        // One from before is a reused number's earlier parcel, as is one whose local clock may be from before.
        ['delivered before it was added', { lastActivityAt: '2026-07-31T23:00:00Z' }, false],
        ['delivered on a local clock that may be from before it was added', { lastActivityAt: null, lastActivityLocal: '2026-08-01T11:00:00' }, false],
      ])('ages a recognition by the day the parcel was added: %s', async (_case, activity, filed) => {
        const mark = vi.spyOn(stepRecorder, 'markLookup');
        const { router, direct, recognize } = setup(time, { lateAsks: new Set(['seur']) });
        recognize.mockResolvedValue({ known: true, finished: true, ...activity });
        const stamp = activity.lastActivityAt ?? `${activity.lastActivityLocal}Z`;
        direct.mockResolvedValue({ ...directValue('seur'), result: { status: 'delivered', current_stage: 'delivered', last_update: stamp,
          events: [{ time: stamp, description: 'Delivered', stage: 'delivered' }] } });
        const checked = await router.fetch(old(), false).then((value) => value.correction?.carrier, (error: RoutingDeferred) => {
          if (!(error instanceof RoutingDeferred)) throw error;
          return undefined;
        });
        expect(checked).toBe(filed ? 'seur' : undefined);
        expect(direct).toHaveBeenCalledTimes(filed ? 1 : 0);
        expect(mark.mock.calls.filter(([, verdict]) => verdict === 'older_answer')).toEqual(filed ? [] : [['seur', 'older_answer']]);
      });

      describe('of a lookup without an account, which Peek forgets 30 days after its delivery', () => {
        const delivered = (stamp: string): RoutedResult => ({ ...directValue('seur'), result: { status: 'delivered', current_stage: 'delivered', last_update: stamp,
          events: [{ time: stamp, description: 'Delivered', stage: 'delivered' }] } });
        const check = async (unread: boolean, stamp: string, routing: JsonObject = {}) => {
          const test = setup(time, { lateAsks: new Set(['seur']), unread });
          test.recognize.mockResolvedValue({ known: true, finished: true, lastActivityAt: stamp });
          test.direct.mockResolvedValue(delivered(stamp));
          const value = await test.router.fetch(old(routing), false).catch((error: RoutingDeferred) => {
            if (!(error instanceof RoutingDeferred)) throw error;
            return error;
          });
          return value instanceof RoutingDeferred ? { filed: undefined, routing: value.routing }
            : { filed: value.correction?.carrier, routing: value.result.routing as JsonObject };
        };

        it('leaves an old delivery to its reader, whose visit asks that carrier again at once', async () => {
          const { filed, routing } = await check(true, '2026-08-03T11:00:00Z');
          expect(filed).toBeUndefined();
          expect(routing).toMatchObject({ late_asks: ['seur'], awaits_reader: { seur: time.toISOString() } });
          // It answered: nothing makes the visit wait.
          expect(routing.failures).not.toHaveProperty('seur');
          expect(routing.candidate_probes ?? {}).not.toHaveProperty('seur');
          await expect(check(false, '2026-08-03T11:00:00Z', routing)).resolves.toMatchObject({ filed: 'seur' });
        });

        it('files a delivery the lookup still has days for', async () => {
          await expect(check(true, '2026-08-25T11:00:00Z')).resolves.toMatchObject({ filed: 'seur' });
        });

        it('still owes the reader an answer after a visit the carrier did not answer, and no more once it lost the parcel', async () => {
          const waiting = { late_asks: ['seur'], awaits_reader: { seur: '2026-09-09T12:00:00.000Z' } };
          const visit = async (answer: () => Promise<{ known: boolean }>) => {
            const { router, recognize } = setup(time, { lateAsks: new Set(['seur']) });
            recognize.mockImplementation(answer);
            return await router.fetch(old(waiting), false).then(() => null, (failed: RoutingDeferred) => failed.routing.awaits_reader);
          };
          await expect(visit(async () => { throw new Error('socket hang up'); })).resolves.toEqual(waiting.awaits_reader);
          await expect(visit(async () => ({ known: false }))).resolves.toEqual({});
        });
      });

      it('leaves it unfiled when the history began after the month: another parcel has the number now', async () => {
        const { router, direct, recognize } = setup(time, { lateAsks: new Set(['seur']) });
        recognize.mockImplementation(knows('seur'));
        direct.mockResolvedValue(answer('seur', '2026-09-09T11:00:00Z'));
        const failed = await router.fetch(old(), false).then(() => null, (error: RoutingDeferred) => error);
        expect(failed!.routing).toMatchObject({ late_asks: ['seur'], candidate_probes: { seur: { count: 1 } } });
        expect(failed!.routing).not.toHaveProperty('confirmed_carrier');
        expect((failed!.routing.candidate_probes as JsonObject).seur).not.toHaveProperty('known');
        expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('foreign_history_rejected', expect.objectContaining({ provider: 'seur', category: 'later_parcel' }));
      });

      it('does not count a carrier as knowing the number for a parcel that began after the month and is long over', async () => {
        const { router, direct, recognize } = setup(time, { lateAsks: new Set(['seur']) });
        recognize.mockResolvedValue({ known: true, finished: true, lastActivityAt: '2026-07-20T11:00:00Z' });
        direct.mockResolvedValue({ ...directValue('seur'), result: { status: 'delivered', current_stage: 'delivered', last_update: '2026-07-20T11:00:00Z',
          events: [{ time: '2026-07-10T11:00:00Z', description: 'In transit', stage: 'in_transit' }, { time: '2026-07-20T11:00:00Z', description: 'Delivered', stage: 'delivered' }] } });
        const failed = await router.fetch({ ...old(), created_at: '2026-06-01T00:00:00Z' }, false).then(() => null, (error: RoutingDeferred) => error);
        // "Do you know who delivers it?" would name it first (carrierQuestion.ts).
        expect((failed!.routing.candidate_probes as JsonObject).seur).not.toHaveProperty('known');
      });

      it('leaves it unfiled when the answer dates nothing: it does not say whose parcel it is', async () => {
        const { router, direct, recognize } = setup(time, { lateAsks: new Set(['seur']) });
        recognize.mockImplementation(knows('seur'));
        direct.mockResolvedValue({ ...directValue('seur'), result: { status: 'registered', current_stage: 'registered', summary_only: true,
          events: [{ description: 'Order in process', stage: 'registered' }] } });
        const failed = await router.fetch(old(), false).then(() => null, (error: RoutingDeferred) => error);
        expect(failed!.routing).toMatchObject({ late_asks: ['seur'], candidate_probes: { seur: { count: 1 } } });
        expect(failed!.routing).not.toHaveProperty('confirmed_carrier');
        expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('foreign_history_rejected', expect.objectContaining({ provider: 'seur', category: 'undated' }));
      });
    });
    it('keeps a parcel whose provider-named carrier answers with the filed carrier\'s codes', async () => {
      // Sixteen digits fit Correos Express, not Correos, whose localizador lists Correos Express's scans too. Six
      // zeros first would be A Tu Hora Express's.
      const number = '0000010000000016';
      const answer = (code: string, description: string): RoutedResult => ({ sourceCarrierId: 'correos-spain', swissPostReady: null,
        handoffFallbackErrorType: null, result: { ...history(), events: [{ time: '2026-09-10T11:00:00Z', description, stage: 'in_transit', provider_code: code }] } });
      const filed = parcel({ carrier: 'correos-express', tracking_number: number, carrier_data: {
        routing: state({ configured_carrier: 'correos-express', discovered_carrier: 'correos-spain' }) } });
      const check = async (code: string, description: string) => {
        const { router, direct } = setup();
        direct.mockImplementation(async (_lookup: JsonObject, carrier: string) => {
          if (carrier === 'correos-express') throw notFound('Correos Express');
          return answer(code, description);
        });
        return router.fetch(filed, false);
      };
      const kept = await check('X060000V', 'En destino');
      expect(kept.sourceCarrierId).toBe('correos-spain');
      expect(kept.result).not.toHaveProperty('auto_changed_to');
      expect(kept.result.routing).toMatchObject({ configured_carrier: 'correos-express' });
      // A code of Correos's own is a correction.
      expect((await check('A010000V', 'Admitido')).result).toMatchObject({ auto_changed_from: 'correos-express', auto_changed_to: 'correos-spain' });
    });
    it('keeps a parcel under the post that issued its number while the EMS Cooperative answers for it', async () => {
      const number = 'EA999999995BR';
      const answer = (carrier: string): RoutedResult => ({ sourceCarrierId: carrier, swissPostReady: null,
        handoffFallbackErrorType: null, result: history() });
      const check = async (carrier: string, silent: string, routed: JsonObject = {}) => {
        const { router, direct } = setup();
        direct.mockImplementation(async (_lookup: JsonObject, asked: string) => {
          if (asked === silent) throw new ChallengeError(silent, 'Tracking challenged');
          return answer(asked);
        });
        return router.fetch(parcel({ carrier, tracking_number: number, carrier_data: {
          routing: state({ configured_carrier: carrier, discovered_carrier: 'ems', ...routed }) } }), false);
      };
      const kept = await check('correios-br', 'correios-br');
      expect(kept.sourceCarrierId).toBe('ems');
      expect(kept.correction).toBeUndefined();
      expect(kept.result).not.toHaveProperty('auto_changed_to');
      expect(kept.result.routing).toMatchObject({ configured_carrier: 'correios-br' });
      expect(vi.mocked(monitoring.reportRoutingEvent).mock.calls.map(([code]) => code)).not.toContain('carrier_mismatch_confirmed');
      // The post is asked first at every check, and serves the parcel once it answers again.
      expect(kept.result.routing).not.toHaveProperty('confirmed_carrier');
      expect((await check('correios-br', '', { ...kept.result.routing as JsonObject, failures: {} })).sourceCarrierId).toBe('correios-br');
      expect((await check('correios-br', 'correios-br', { ...kept.result.routing as JsonObject, failures: {} })).sourceCarrierId).toBe('ems');
      // Another post than the one that issued the number is corrected as before.
      expect((await check('la-poste', 'la-poste')).result).toMatchObject({ auto_changed_from: 'la-poste', auto_changed_to: 'correios-br' });
    });
  });
  it('does not borrow verification inputs from another carrier', async () => {
    const { router, direct, universal } = setup();
    // An 8-digit Mondial Relay shipment needs its own postcode; the DPD one stays DPD's.
    await router.fetch(parcel({ tracking_number: '76434219', dpd_postcode: '8000', carrier_data: { routing: state({ discovered_carrier: 'mondial-relay' }) } }), false);
    expect(direct).not.toHaveBeenCalled();
    expect(universal).toHaveBeenCalledOnce();
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('carrier_input_required', expect.anything());
  });
  it.each([
    ['2026-09-10T12:00:00Z', '2026-09-10T11:01:00Z', true],
    ['2026-09-10T12:00:00Z', '2026-09-10T11:00:00Z', false],
    ['2026-09-10T23:00:00Z', '2026-09-10T22:01:00Z', true],
    ['2026-09-10T23:00:00Z', '2026-09-10T22:00:00Z', false],
  ])('defers a 429 at %s only for a successful retrieval at %s', async (now, success, fresh) => {
    fixedPlan('Ship24', '17TRACK');
    const { router, direct, universal } = setup(new Date(now));
    direct.mockRejectedValue(new UpstreamHttpError('UPS', 429, 2 * 3_600_000));
    const task = router.fetch(parcel({ carrier: 'ups', carrier_data: { routing: state({ configured_carrier: 'ups', last_success_at: success }) } }), false);
    if (fresh) {
      await expect(task).rejects.toMatchObject({ name: 'RoutingDeferredError', stale: false });
      expect(universal).not.toHaveBeenCalled();
    } else await expect(task).resolves.toMatchObject({ result: { tracking_provider: 'Ship24' } });
  });
  it('does not confuse a recent failed attempt with a successful retrieval', async () => {
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new UpstreamHttpError('UPS', 429));
    await router.fetch(parcel({ carrier: 'ups', last_synced_at: '2026-09-10T11:59:00Z', sync_status: 'error' }), false);
    expect(universal).toHaveBeenCalledOnce();
  });
  it('skips a shared provider cooldown and tries a healthy provider', async () => {
    fixedPlan('17TRACK', 'Ship24');
    const { router, health, universal, wait } = setup();
    health.acquireTrackingProvider.mockResolvedValueOnce({ token: null, retry_at: '2026-09-10T13:00:00Z' });
    await router.fetch(parcel(), false);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24']);
    expect(wait).not.toHaveBeenCalled();
  });
  it('waits out a provider spaced after another check instead of skipping it', async () => {
    const { router, health, universal, wait } = setup();
    health.acquireTrackingProvider.mockResolvedValueOnce({ token: null, retry_at: '2026-09-10T12:00:04Z' });
    const result = await router.fetch(parcel(), false);
    const first = health.acquireTrackingProvider.mock.calls[0][0];
    expect(wait).toHaveBeenCalledExactlyOnceWith(4_000, undefined);
    expect(health.acquireTrackingProvider.mock.calls.map(([source]) => source)).toEqual([first, first]);
    expect(universal.mock.calls.map(([source]) => source)).toEqual([first]);
    expect(result.result).toMatchObject({ tracking_provider: first, routing: { failures: {} } });
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('provider_paced', expect.objectContaining({ provider: first }));
  });
  it('records a provider still spaced after two waits as busy and moves on', async () => {
    const { router, health, universal, wait } = setup();
    health.acquireTrackingProvider.mockResolvedValueOnce({ token: null, retry_at: '2026-09-10T12:00:02Z' })
      .mockResolvedValueOnce({ token: null, retry_at: '2026-09-10T12:00:03Z' })
      .mockResolvedValueOnce({ token: null, retry_at: '2026-09-10T12:00:05Z' });
    const result = await router.fetch(parcel(), false);
    const first = health.acquireTrackingProvider.mock.calls[0][0];
    expect(wait.mock.calls.map(([ms]) => ms)).toEqual([2_000, 3_000]);
    expect(universal).toHaveBeenCalledOnce();
    expect(universal.mock.calls[0][0]).not.toBe(first);
    expect(result.result.routing).toMatchObject({ failures: { [first]: { kind: 'rate_limited', retry_at: '2026-09-10T12:00:05Z' } } });
  });
  it('does not wait for a spaced provider when the wait would cut into its lookup budget', async () => {
    fixedPlan('Ship24', '17TRACK');
    const { router, health, universal, wait } = setup();
    let clock = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => clock);
    const total = scraper.universalPlan({ carriers: ['unknown'], trackingNumber: 'TEST1234' }).sources
      .reduce((sum, source) => sum + scraper.universalSourceBudget(source) + 5_000, 0);
    // The check reaches the first provider with 20 s of its universal budget left.
    health.acquireTrackingProvider.mockImplementationOnce(async () => {
      clock += total - 20_000;
      return { token: null, retry_at: '2026-09-10T12:00:02Z' };
    });
    await router.fetch(parcel(), false);
    expect(wait).not.toHaveBeenCalled();
    expect(universal).toHaveBeenCalledOnce();
    expect(universal.mock.calls[0][2]).toBe(15_000);
  });
  describe('a provider sent its lookups for the hour', () => {
    const limited = (retry_at: string) => ({ token: null, retry_at, limited: true as const });

    it('is left for the next provider, without a wait or a rest it never gave', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, health, universal, wait } = setup();
      // Free again within the seconds a spaced provider is waited for: the allowance is not.
      health.acquireTrackingProvider.mockResolvedValueOnce(limited('2026-09-10T12:00:02Z'));
      const result = await router.fetch(parcel(), false);
      expect(wait).not.toHaveBeenCalled();
      expect(health.acquireTrackingProvider.mock.calls).toEqual([['Ship24', false], ['17TRACK', false]]);
      expect(universal.mock.calls.map(([source]) => source)).toEqual(['17TRACK']);
      expect(result.result).toMatchObject({ tracking_provider: '17TRACK' });
      expect((result.result.routing as JsonObject).failures).not.toHaveProperty('Ship24');
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('provider_limited', expect.objectContaining({ provider: 'Ship24' }));
      expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('provider_cooldown', expect.anything());
    });

    it('is left for the next provider when its hour ran out while another check held it', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, health, universal, wait } = setup();
      direct.mockRejectedValue(new UpstreamHttpError('UPS', 503));
      health.acquireTrackingProvider.mockResolvedValueOnce({ token: null, retry_at: '2026-09-10T12:00:02Z', held: true })
        .mockResolvedValueOnce(limited('2026-09-10T12:20:00Z'));
      const result = await router.fetch(parcel({ carrier: 'ups', tracking_number: '1Z999AA10123456784' }), false);
      expect(wait.mock.calls.map(([ms]) => ms)).toEqual([2_000]);
      expect(health.acquireTrackingProvider.mock.calls.map(([source]) => source)).toEqual(['Ship24', 'Ship24', '17TRACK']);
      expect(universal.mock.calls.map(([source]) => source)).toEqual(['17TRACK']);
      expect((result.result.routing as JsonObject).failures).not.toHaveProperty('Ship24');
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('provider_limited', expect.objectContaining({ provider: 'Ship24' }));
      expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('provider_held', expect.anything());
    });

    it('is asked for a check nobody waits for as one that leaves the reserve', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, health } = setup();
      await router.fetch(parcel(), true);
      expect(health.acquireTrackingProvider.mock.calls).toEqual([['Ship24', true]]);
    });

    it('brings the parcel back once the first of them is free, when every provider was', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, health, universal } = setup();
      health.acquireTrackingProvider.mockResolvedValueOnce(limited('2026-09-10T12:40:00Z'))
        .mockResolvedValueOnce(limited('2026-09-10T12:20:00Z'));
      await expect(router.fetch(parcel(), true)).rejects.toMatchObject({ routing: { failures: {}, next_check_at: '2026-09-10T12:20:00.000Z' } });
      expect(universal).not.toHaveBeenCalled();
    });
  });
  describe('providers that had more of a carrier', () => {
    it('are asked before the others whatever the discovery cursor', async () => {
      const { router, direct, universal } = setup(time, { observed: () => ({ Ordertracker: { history: 1, missed: 19 },
        Ship24: { history: 18, missed: 2 }, '17TRACK': { history: 19, missed: 1 } }) });
      direct.mockRejectedValue(new ChallengeError('FedEx', 'Tracking challenged'));
      universal.mockImplementation(async source => { throw new NotFoundError(source); });
      for (const discovery_cursor of [0, 1, 2]) {
        universal.mockClear();
        await router.fetch(parcel({ carrier: 'fedex', tracking_number: '909876543210',
          carrier_data: { routing: state({ configured_carrier: 'fedex', discovery_cursor }) } }), true).catch(() => undefined);
        const asked = universal.mock.calls.map(([source]) => source);
        expect(asked.slice(0, 2).sort()).toEqual(['17TRACK', 'Ship24']);
        expect(asked[2]).toBe('Ordertracker');
      }
    });
  });
  describe('a provider another check holds', () => {
    // UPS fails in passing, so the check falls back to the providers, as one of a carrier with an adapter of its own does.
    const ups = (overrides: JsonObject = {}) => parcel({ carrier: 'ups', tracking_number: '1Z999AA10123456784', ...overrides });
    const held = (retry_at: string) => ({ token: null, retry_at, held: true });

    it('is waited for while its call and spacing last, and keeps no rest it never gave', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, health, universal, wait } = setup();
      direct.mockRejectedValue(new UpstreamHttpError('UPS', 503));
      // Another check's call holds Ship24's lease, then spaces it 5 s after its answer.
      health.acquireTrackingProvider.mockResolvedValueOnce(held('2026-09-10T12:01:30Z'))
        .mockResolvedValueOnce(held('2026-09-10T12:01:30Z'))
        .mockResolvedValueOnce(held('2026-09-10T12:00:05Z'));
      const result = await router.fetch(ups(), false);
      expect(wait.mock.calls.map(([ms]) => ms)).toEqual([2_000, 2_000, 5_000]);
      expect(health.acquireTrackingProvider.mock.calls.map(([source]) => source)).toEqual(Array(4).fill('Ship24'));
      expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24']);
      expect(result.result).toMatchObject({ tracking_provider: 'Ship24' });
      expect((result.result.routing as JsonObject).failures).not.toHaveProperty('Ship24');
      expect(vi.mocked(monitoring.reportRoutingEvent).mock.calls.filter(([code]) => code === 'provider_paced')).toHaveLength(1);
    });

    it('is left to it once waiting would cut into its budget, and keeps no rest', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, health, universal, wait } = setup();
      direct.mockRejectedValue(new UpstreamHttpError('UPS', 503));
      health.acquireTrackingProvider.mockImplementation(async (source: string) => source === 'Ship24'
        ? held('2026-09-10T12:01:30Z') : { token: 'lease', retry_at: '2026-09-10T12:01:30Z' });
      const result = await router.fetch(ups(), false);
      // Ship24 keeps its whole budget: the check waits only the time it holds for 17TRACK, 2 s at a time.
      const spare = scraper.universalSourceBudget('17TRACK') + 5_000;
      expect(wait.mock.calls.map(([ms]) => ms)).toEqual(Array(Math.floor(spare / 2_000)).fill(2_000));
      expect(universal.mock.calls.map(([source]) => source)).toEqual(['17TRACK']);
      expect((result.result.routing as JsonObject).failures).not.toHaveProperty('Ship24');
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('provider_held', expect.objectContaining({ provider: 'Ship24' }));
      expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('provider_cooldown', expect.anything());
    });

    it('is waited for when it is the only one to ask, whose call then has its whole budget', async () => {
      fixedPlan('17TRACK');
      const { router, health, universal, wait } = setup();
      let clock = 0;
      vi.spyOn(performance, 'now').mockImplementation(() => clock);
      wait.mockImplementation(async (ms: number) => { clock += ms; });
      health.acquireTrackingProvider.mockImplementationOnce(async () => {
        clock += 10;
        return held('2026-09-10T12:00:01Z');
      });
      const result = await router.fetch(parcel(), false);
      expect(wait.mock.calls.map(([ms]) => ms)).toEqual([1_000]);
      expect(universal.mock.calls.map(([source, , budget]) => [source, budget])).toEqual([['17TRACK', scraper.universalSourceBudget('17TRACK')]]);
      expect(result.result).toMatchObject({ tracking_provider: '17TRACK' });
      expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('provider_held', expect.anything());
    });

    it('brings the next check 15 minutes on when nothing else answers, as a rest did', async () => {
      fixedPlan('Ship24');
      const { router, health, universal, wait } = setup();
      health.acquireTrackingProvider.mockResolvedValue(held('2026-09-10T12:01:30Z'));
      // A parcel no carrier is asked for, whose providers alone could answer.
      const deferred = await router.fetch(parcel(), false).catch((error: unknown) => error);
      expect(deferred).toBeInstanceOf(RoutingDeferred);
      // The check waits one turn, its call's budget and spacing, 2 s at a time.
      expect(wait.mock.calls.map(([ms]) => ms)).toEqual(Array(Math.floor((scraper.universalSourceBudget('Ship24') + 5_000) / 2_000)).fill(2_000));
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('provider_held', expect.objectContaining({ provider: 'Ship24' }));
      expect(universal).not.toHaveBeenCalled();
      const routing = (deferred as RoutingDeferred).routing;
      expect(routing.failures).not.toHaveProperty('Ship24');
      expect(routing.next_check_at).toBe('2026-09-10T12:15:00.000Z');
    });
  });
  it("leaves a provider still fetching the carrier's history unrested, and the parcel waiting as after a failure", async () => {
    fixedPlan('17TRACK', 'Ship24');
    const { router, health, universal } = setup();
    universal.mockRejectedValueOnce(new TransportError('17TRACK', '17TRACK lookup pending (code 100)', { reason: 'lookup_pending' }))
      .mockRejectedValueOnce(new TransportError('Ship24', 'down'));
    const deferred = await router.fetch(parcel(), false).catch((error: unknown) => error);
    expect(deferred).toBeInstanceOf(RoutingDeferred);
    const ends = health.finishTrackingProvider.mock.calls.map(([source, , kind]) => [source, kind]);
    // Its run of failures stays as it was; Ship24's transport failure still counts toward its own.
    expect(ends).toEqual([['17TRACK', 'unanswered'], ['Ship24', 'transport']]);
    expect((deferred as RoutingDeferred).routing.failures).toHaveProperty('17TRACK');
  });

  describe('a provider left while it reads the carriers', () => {
    // Ordertracker's failure when its call ends before its read does, with the time the read still takes.
    const reads = (ms = 32_000) => new IndeterminateError('Ordertracker', 'Ordertracker is still reading the carriers for the number',
      { reason: scraper.STILL_READING, retryAfterMs: ms });
    const asked = (universal: ReturnType<typeof setup>['universal']) => universal.mock.calls.map(([source, , budget]) => [source, budget]);
    const finished = (health: ReturnType<typeof setup>['health']) => health.finishTrackingProvider.mock.calls
      .filter(([source]) => source === 'Ordertracker').map(([, , kind]) => kind);

    it('is left after its patience by a check someone waits for, which asks the others and not it again', async () => {
      fixedPlan('Ordertracker', 'Ship24', '17TRACK');
      const { router, health, universal } = setup();
      universal.mockRejectedValueOnce(reads()).mockRejectedValueOnce(new NotFoundError('Ship24')).mockResolvedValueOnce(history());
      const result = await router.fetch(parcel(), false);
      expect(asked(universal)).toEqual([['Ordertracker', scraper.universalSourcePatience('Ordertracker')],
        ['Ship24', scraper.universalSourceBudget('Ship24')], ['17TRACK', scraper.universalSourceBudget('17TRACK')]]);
      expect(scraper.universalSourcePatience('Ordertracker')).toBeLessThan(scraper.universalSourceBudget('Ordertracker'));
      expect(result.result).toMatchObject({ tracking_provider: '17TRACK' });
      expect((result.result.routing as JsonObject).failures).not.toHaveProperty('Ordertracker');
      // Its call ends without an answer: spaced, with no failure counted, no rest and no run of failures ended.
      expect(finished(health)).toEqual(['unanswered']);
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('provider_reading', expect.objectContaining({ provider: 'Ordertracker' }));
      expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('provider_failed', expect.objectContaining({ provider: 'Ordertracker' }));
    });

    it('keeps its whole budget when nobody waits for the check, and when no other provider is left to ask', async () => {
      fixedPlan('Ordertracker', 'Ship24');
      const scheduled = setup();
      await scheduled.router.fetch(parcel(), true);
      expect(asked(scheduled.universal)).toEqual([['Ordertracker', scraper.universalSourceBudget('Ordertracker')]]);
      fixedPlan('Ship24', 'Ordertracker');
      const last = setup();
      last.universal.mockRejectedValueOnce(new NotFoundError('Ship24')).mockResolvedValueOnce(history());
      await last.router.fetch(parcel(), false);
      expect(asked(last.universal)).toEqual([['Ship24', scraper.universalSourceBudget('Ship24')],
        ['Ordertracker', scraper.universalSourceBudget('Ordertracker')]]);
    });

    it('brings the next check 15 minutes on when nobody else has the parcel, and keeps no failure', async () => {
      fixedPlan('Ordertracker', 'Ship24');
      const { router, health, universal } = setup();
      universal.mockRejectedValueOnce(reads()).mockRejectedValueOnce(new NotFoundError('Ship24'));
      const deferred = await router.fetch(parcel(), false).catch((error: unknown) => error);
      expect(deferred).toBeInstanceOf(RoutingDeferred);
      expect(asked(universal).map(([source]) => source)).toEqual(['Ordertracker', 'Ship24']);
      const routing = (deferred as RoutingDeferred).routing;
      expect(routing.failures).not.toHaveProperty('Ordertracker');
      // Ship24's "not found" holds a day: the check comes back for what Ordertracker read.
      expect(routing.failures).toHaveProperty('Ship24');
      expect(routing.next_check_at).toBe('2026-09-10T12:15:00.000Z');
      expect(finished(health)).toEqual(['unanswered']);
    });
  });
  it('takes an answer another check of the run already has without contacting the provider', async () => {
    fixedPlan('Ship24', '17TRACK');
    const { health, universal, direct, recognize, recognizeBrowser } = setup();
    const reusedUniversal = vi.fn((source: string) => source === 'Ship24' ? Promise.resolve(history()) : undefined);
    const router = new TrackingRouter({ direct, universal, health, recognize, recognizeBrowser, reusedUniversal, now: () => time, providers: askedProviders() });
    const result = await router.fetch(parcel(), false);
    expect(result.result).toMatchObject({ tracking_provider: 'Ship24', routing: { preferred_provider: 'Ship24' } });
    expect(reusedUniversal).toHaveBeenCalledExactlyOnceWith('Ship24', 'TEST1234', null, null, null);
    expect(universal).not.toHaveBeenCalled();
    expect(health.acquireTrackingProvider).not.toHaveBeenCalled();
    expect(health.finishTrackingProvider).not.toHaveBeenCalled();
    // A failure it reuses counts for this parcel as it did for the check that asked.
    reusedUniversal.mockImplementation((source: string) => source === 'Ship24' ? Promise.reject(new NotFoundError(source)) : undefined);
    const next = await router.fetch(parcel(), false);
    expect(next.result).toMatchObject({ tracking_provider: '17TRACK', routing: { failures: { Ship24: { kind: 'not_found' } } } });
    expect(health.acquireTrackingProvider).toHaveBeenCalledExactlyOnceWith('17TRACK', false);
  });
  it('retains provider-specific Retry-After and stops cascading on a fresh universal 429', async () => {
    const { router, universal, health } = setup();
    universal.mockRejectedValue(new UpstreamHttpError('Ship24', 429, 2 * 3_600_000));
    await expect(router.fetch(parcel({ carrier_data: { routing: state({ preferred_provider: 'Ship24', last_success_at: '2026-09-10T11:30:00Z' }) } }), false))
      .rejects.toMatchObject({ stale: false, routing: { failures: { 'Ship24': { retry_at: '2026-09-10T14:00:00.000Z' } } } });
    expect(universal).toHaveBeenCalledOnce();
    expect(health.finishTrackingProvider).toHaveBeenCalledWith('Ship24', 'lease', 'rate_limited', 7_200_000, expect.any(Number));
  });
  it('never moves the freshness watermark past the time of the check', async () => {
    const { router, direct } = setup();
    // A scan read two hours late would otherwise make the next real update look older.
    direct.mockResolvedValue({ ...directValue(), result: history('2026-09-10T13:30:00Z') });
    const result = await router.fetch(parcel({ carrier: 'ups' }), false);
    expect(result.result.routing).toMatchObject({ last_event_at: time.toISOString() });
  });
  it('keeps provider circuits closed when providers answer without history for an unknown number', async () => {
    fixedPlan('Track123', 'Ship24', '17TRACK');
    const { router, universal, health } = setup();
    universal.mockImplementation(async (source: string) => {
      throw source === 'Ship24' ? new NotFoundError(source)
        : source === '17TRACK' ? new UpstreamHttpError(source, 502)
          : new NoHistoryError(source, `${source} has no usable shipment history`);
    });
    await expect(router.fetch(parcel(), false)).rejects.toMatchObject({ routing: { failures: {
      Ship24: { kind: 'not_found' },
      Track123: { kind: 'no_history', retry_at: '2026-09-10T12:45:00.000Z' },
      '17TRACK': { kind: 'transport' },
    } } });
    // Only the HTTP 5xx says anything about a provider's own health.
    expect(health.finishTrackingProvider.mock.calls.map(([source, , kind]) => [source, kind])).toEqual([
      ['Track123', 'not_found'], ['Ship24', 'not_found'], ['17TRACK', 'transport'],
    ]);
  });
  it('asks a provider without history for a number nothing has answered for after 45 minutes, 4 hours, half a day, then daily', async () => {
    fixedPlan('Ship24');
    let routing: RoutingDeferred['routing'] | undefined;
    const waits: string[] = [];
    for (const at of ['2026-09-10T12:00:00Z', '2026-09-10T12:45:00Z', '2026-09-10T16:45:00Z', '2026-09-11T04:45:00Z', '2026-09-12T04:45:00Z']) {
      const run = setup(new Date(at));
      run.universal.mockRejectedValue(new NoHistoryError('Ship24'));
      const outcome = await run.router.fetch(parcel(routing ? { carrier_data: { routing } } : {}), false).catch((deferred: unknown) => deferred);
      expect(outcome).toBeInstanceOf(RoutingDeferred);
      expect(run.universal).toHaveBeenCalledOnce();
      routing = (outcome as RoutingDeferred).routing;
      waits.push(routing.failures.Ship24!.retry_at);
    }
    expect(waits).toEqual(['2026-09-10T12:45:00.000Z', '2026-09-10T16:45:00.000Z', '2026-09-11T04:45:00.000Z',
      '2026-09-12T04:45:00.000Z', '2026-09-13T04:45:00.000Z']);
  });
  it('keeps provider circuits closed when providers refuse the number', async () => {
    const { router, universal, health } = setup();
    universal.mockImplementation(async (source: string) => { throw new InvalidInputError(source, `Invalid ${source} tracking number`); });
    await expect(router.fetch(parcel(), false)).rejects.toMatchObject({ routing: { failures: {
      Ship24: { kind: 'invalid_input', user_error: 'carrier:invalid_input' } } } });
    expect(health.finishTrackingProvider).toHaveBeenCalled();
    expect(health.finishTrackingProvider.mock.calls.every((call) => call[2] === 'not_found')).toBe(true);
  });
  it('reaches 17TRACK in the same check after the first provider fails, then remembers it', async () => {
    const first = setup();
    first.universal.mockRejectedValueOnce(new Error('Ship24 down'));
    const result = await first.router.fetch(parcel(), false);
    expect(first.universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
    expect(result.result.routing).toMatchObject({ preferred_provider: '17TRACK' });
    const second = setup();
    await second.router.fetch(parcel({ carrier_data: result.result }), false);
    expect(second.universal.mock.calls.map(([source]) => source)).toEqual(['17TRACK']);
  });
  it('does not ask a provider the carrier\'s plan left out, even for a number it would lead', async () => {
    // A ten-digit number puts Ship24 first, unless the carrier's evidence leaves it out.
    fixedPlan('Track123', '17TRACK');
    const { router, universal } = setup();
    universal.mockRejectedValue(new NotFoundError('provider'));
    await expect(router.fetch(parcel({ tracking_number: '1234567891' }), false)).rejects.toBeInstanceOf(RoutingDeferred);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Track123', '17TRACK']);
  });
  it('tries every enabled provider only once and includes Postal Ninja only when enabled', async () => {
    const { direct, universal, health } = setup();
    universal.mockImplementation(async (source: string) => { throw new NoHistoryError(source, 'No history'); });
    for (const enablePostalNinja of [false, true]) {
      universal.mockClear();
      const router = new TrackingRouter({ direct, universal, health, now: () => time, enablePostalNinja, providers: askedProviders() });
      await expect(router.fetch(parcel(), false)).rejects.toBeInstanceOf(RoutingDeferred);
      // The scraper's coverage orders them; each is asked once.
      expect(universal.mock.calls.map(([source]) => source).sort()).toEqual(
        ['17TRACK', ...(enablePostalNinja ? ['Postal Ninja'] : []), 'Ship24']);
    }
  });
  it('asks Postal Ninja about a parcel filed under no carrier only once 17TRACK and Ship24 both found nothing', async () => {
    const { direct, universal, health } = setup();
    const router = new TrackingRouter({ direct, universal, health, now: () => time, enablePostalNinja: true, providers: askedProviders() });
    const asked = () => universal.mock.calls.map(([source]) => source);
    // Ship24 down: Postal Ninja waits for a check where both answer without history.
    universal.mockImplementation(async (source: string) => {
      throw source === 'Ship24' ? new TransportError(source, 'down') : new NoHistoryError(source, 'No history');
    });
    const deferred = await router.fetch(parcel(), false).catch((error: unknown) => error);
    expect(deferred).toBeInstanceOf(RoutingDeferred);
    expect(asked()).not.toContain('Postal Ninja');
    // 17TRACK waiting its turn from an earlier answer counts as not asked.
    universal.mockClear();
    universal.mockImplementation(async (source: string) => { throw new NoHistoryError(source, 'No history'); });
    await router.fetch(parcel({ carrier_data: { routing: state({ failures: {
      '17TRACK': { kind: 'no_history', count: 1, retry_at: new Date(time.getTime() + 3_600_000).toISOString() } } }) } }), false)
      .catch(() => undefined);
    expect(asked()).not.toContain('Postal Ninja');
    // 17TRACK paused for every parcel (its cooldown, its hourly lookups spent, or its rate limit from an earlier check):
    // Postal Ninja stands in for it once Ship24 has found nothing.
    for (const pause of [{ token: null, retry_at: '2026-09-10T18:00:00Z' }, { token: null, retry_at: '2026-09-10T13:00:00Z', limited: true }]) {
      universal.mockClear();
      health.acquireTrackingProvider.mockImplementation(async (source: string) =>
        source === '17TRACK' ? pause : { token: 'lease', retry_at: '2026-09-10T12:01:30Z' });
      await router.fetch(parcel(), false).catch(() => undefined);
      expect(asked()).not.toContain('17TRACK');
      expect(asked()).toContain('Postal Ninja');
    }
    health.acquireTrackingProvider.mockResolvedValue({ token: 'lease', retry_at: '2026-09-10T12:01:30Z' });
    universal.mockClear();
    await router.fetch(parcel({ carrier_data: { routing: state({ failures: {
      '17TRACK': { kind: 'rate_limited', count: 1, retry_at: new Date(time.getTime() + 3_600_000).toISOString() } } }) } }), false)
      .catch(() => undefined);
    expect(asked()).toEqual(expect.arrayContaining(['Ship24', 'Postal Ninja']));
    // While they wait their turns, a check asks nobody, and Postal Ninja's turn doesn't bring one sooner.
    universal.mockClear();
    const later = new Date(time.getTime() + 5 * 3_600_000).toISOString();
    const waiting = await router.fetch(parcel({ carrier_data: { routing: state({ failures: Object.fromEntries(
      ['17TRACK', 'Ship24'].map((source) => [source, { kind: 'no_history', count: 6, retry_at: later }])) }) } }), false)
      .catch((error: unknown) => error);
    expect(asked()).toEqual([]);
    expect((waiting as RoutingDeferred).routing).toMatchObject({ quiet_until: later });
    // A parcel filed under a carrier, or one Postal Ninja tracks, asks it as before.
    universal.mockClear();
    universal.mockImplementation(async (source: string) => {
      throw source === 'Ship24' ? new TransportError(source, 'down') : new NoHistoryError(source, 'No history');
    });
    await router.fetch(parcel({ carrier_data: { routing: state({ preferred_provider: 'Postal Ninja' }) } }), false).catch(() => undefined);
    expect(asked()).toContain('Postal Ninja');
  });
  describe('Postal Ninja beside 17TRACK in a first check', () => {
    const none = (source: string) => { throw new NoHistoryError(source, 'No history'); };
    const lease = { token: 'lease', retry_at: '2026-09-10T12:01:30Z' };
    /** Providers that answer when the test says so, with what each was asked and how many were under way at once. */
    const held = (options: Partial<ConstructorParameters<typeof TrackingRouter>[0]> = {}) => {
      const late: Promise<RoutedResult | null>[] = [];
      const setting = setup(time, { enablePostalNinja: true, besideAnswer: (answer) => { late.push(answer); }, ...options });
      const calls = new Map<string, { answer: (value: CarrierResult) => void; fail: (error: unknown) => void }>();
      setting.universal.mockImplementation((source: string) => new Promise((answer, fail) => { calls.set(source, { answer, fail }); }));
      const asked = () => setting.universal.mock.calls.map(([source]) => source);
      const until = (source: string) => vi.waitFor(() => { expect(calls.has(source)).toBe(true); return calls.get(source)!; });
      return { ...setting, late, asked, until };
    };
    beforeEach(() => { fixedPlan('Ship24', '17TRACK', 'Postal Ninja'); });

    it('asks both at once when Ship24 found nothing, and takes Postal Ninja\'s answer when 17TRACK has none', async () => {
      const { router, until, asked, late, health } = held();
      const check = router.fetch(parcel(), false);
      (await until('Ship24')).fail(new NoHistoryError('Ship24', 'No history'));
      const seventeen = await until('17TRACK');
      const ninja = await until('Postal Ninja');
      // It answers first: the check still waits for 17TRACK, whose answer goes before it.
      ninja.answer(history());
      await vi.waitFor(() => expect(health.finishTrackingProvider.mock.calls.map(([source]) => source)).toEqual(['Ship24', 'Postal Ninja']));
      seventeen.fail(new NoHistoryError('17TRACK', 'No history'));
      const { result } = await check;
      expect(result).toMatchObject({ tracking_provider: 'Postal Ninja', routing: { preferred_provider: 'Postal Ninja' } });
      expect(asked()).toEqual(['Ship24', '17TRACK', 'Postal Ninja']);
      expect(late).toEqual([]);
    });
    it('takes Postal Ninja\'s answer when 17TRACK fails, which left nobody else to ask', async () => {
      const { router, until } = held();
      const check = router.fetch(parcel(), false);
      (await until('Ship24')).fail(new NoHistoryError('Ship24', 'No history'));
      (await until('17TRACK')).fail(new TransportError('17TRACK', 'down'));
      (await until('Postal Ninja')).answer(history());
      expect((await check).result).toMatchObject({ tracking_provider: 'Postal Ninja', routing: { failures: { '17TRACK': { kind: 'transport' } } } });
    });
    it('answers with 17TRACK\'s history at once, and hands Postal Ninja\'s over once it comes', async () => {
      const { router, until, late } = held();
      const check = router.fetch(parcel(), false);
      (await until('Ship24')).fail(new NoHistoryError('Ship24', 'No history'));
      const ninja = await until('Postal Ninja');
      (await until('17TRACK')).answer(history());
      const { result } = await check;
      expect(result).toMatchObject({ tracking_provider: '17TRACK', routing: { preferred_provider: '17TRACK' } });
      expect(late).toHaveLength(1);
      ninja.answer(history('2026-09-10T11:30:00Z'));
      expect(await late[0]).toMatchObject({ sourceCarrierId: 'unknown', result: { tracking_provider: 'Postal Ninja', last_update: '2026-09-10T11:30:00Z' } });
    });
    it('hands over an answer that came before 17TRACK\'s too', async () => {
      const { router, until, late, health } = held();
      const check = router.fetch(parcel(), false);
      (await until('Ship24')).fail(new NoHistoryError('Ship24', 'No history'));
      (await until('Postal Ninja')).answer(history('2026-09-10T11:30:00Z'));
      await vi.waitFor(() => expect(health.finishTrackingProvider).toHaveBeenCalledTimes(2));
      (await until('17TRACK')).answer(history());
      expect((await check).result).toMatchObject({ tracking_provider: '17TRACK' });
      expect(await late[0]).toMatchObject({ result: { tracking_provider: 'Postal Ninja' } });
    });
    it('leaves the state of a check that is over as it was when Postal Ninja then fails, and ends its lease', async () => {
      const { router, until, late, health } = held();
      const check = router.fetch(parcel(), false);
      (await until('Ship24')).fail(new NoHistoryError('Ship24', 'No history'));
      const ninja = await until('Postal Ninja');
      (await until('17TRACK')).answer(history());
      const { result } = await check;
      const saved = structuredClone(result.routing);
      expect((saved as JsonObject).failures).not.toHaveProperty('Postal Ninja');
      ninja.fail(new InputRequiredError('Postal Ninja', 'postcode'));
      expect(await late[0]).toBeNull();
      expect(result.routing).toEqual(saved);
      expect(health.finishTrackingProvider.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK', 'Postal Ninja']);
    });
    it('asks the carrier each names beside a history without dates, whichever ends first', async () => {
      const undated = (source: string, carrier: string) => Object.assign(new scraper.IndeterminateError(source, 'No dated tracking events',
        { reason: 'undated_history' }), { discoveredCarrier: carrier });
      for (const names of [false, true]) {
        const { router, until, direct, health } = held();
        direct.mockRejectedValue(new NotFoundError('carrier'));
        const check = router.fetch(parcel(), false).catch((error: unknown) => error);
        (await until('Ship24')).fail(new NoHistoryError('Ship24', 'No history'));
        (await until('Postal Ninja')).fail(undated('Postal Ninja', 'ups'));
        await vi.waitFor(() => expect(health.finishTrackingProvider).toHaveBeenCalledTimes(2));
        expect(direct).not.toHaveBeenCalled();
        (await until('17TRACK')).fail(names ? undated('17TRACK', 'fedex') : new NoHistoryError('17TRACK', 'No history'));
        await check;
        expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual([...names ? ['fedex'] : [], 'ups']);
      }
    });
    it('leaves no trace in the check\'s state when its lease can\'t be read', async () => {
      const { router, until, late, health } = held();
      health.acquireTrackingProvider.mockImplementation(async (source: string) => source === 'Postal Ninja' ? Promise.reject(new Error('store down')) : lease);
      const check = router.fetch(parcel(), false);
      (await until('Ship24')).fail(new NoHistoryError('Ship24', 'No history'));
      (await until('17TRACK')).answer(history());
      expect((await check).result.routing).toMatchObject({ failures: { Ship24: { kind: 'no_history' } } });
      expect(await late[0]).toBeNull();
      expect(((await check).result.routing as JsonObject).failures).not.toHaveProperty('Postal Ninja');
    });
    it('asks each once when none has the parcel', async () => {
      const { router, universal, asked, late } = held();
      universal.mockImplementation(async (source: string) => none(source));
      const deferred = await router.fetch(parcel(), false).catch((error: unknown) => error) as RoutingDeferred;
      expect(asked()).toEqual(['Ship24', '17TRACK', 'Postal Ninja']);
      expect(Object.fromEntries(Object.entries(deferred.routing.failures).map(([source, failure]) => [source, failure!.kind])))
        .toEqual({ Ship24: 'no_history', '17TRACK': 'no_history', 'Postal Ninja': 'no_history' });
      expect(late).toEqual([]);
    });
    it('waits for 17TRACK\'s end in every other check, and while Ship24 may still have the parcel', async () => {
      // A re-check, whoever asked for it, and a scheduled one.
      for (const [options, scheduled] of [[{ besideAnswer: undefined }, false], [{}, true]] as const) {
        const { router, until, asked } = held(options);
        const check = router.fetch(parcel(), scheduled);
        (await until('Ship24')).fail(new NoHistoryError('Ship24', 'No history'));
        const seventeen = await until('17TRACK');
        await new Promise((resolve) => { setTimeout(resolve, 5); });
        expect(asked()).toEqual(['Ship24', '17TRACK']);
        seventeen.answer(history());
        await check;
      }
      // Ship24 failed: neither beside 17TRACK nor after it.
      const { router, universal, asked } = held();
      universal.mockImplementation(async (source: string) => source === 'Ship24' ? Promise.reject(new TransportError(source, 'down')) : none(source));
      await router.fetch(parcel(), false).catch(() => undefined);
      expect(asked()).toEqual(['Ship24', '17TRACK']);
    });
    it('is asked once, after it, about a parcel whose 17TRACK answer another check already has', async () => {
      const { router, universal, asked } = held({ reusedUniversal: (source) => source === '17TRACK' ? Promise.resolve(history()) : undefined });
      universal.mockImplementation(async (source: string) => none(source));
      expect((await router.fetch(parcel(), false)).result).toMatchObject({ tracking_provider: '17TRACK' });
      expect(asked()).toEqual(['Ship24']);
    });
    it('changes nothing while Postal Ninja rests, has its lookups for the hour or answers another check', async () => {
      for (const pause of [{ token: null, retry_at: '2026-09-10T18:00:00Z' }, { token: null, retry_at: '2026-09-10T13:00:00Z', limited: true }]) {
        const outcomes = await Promise.all([{}, { besideAnswer: undefined }].map(async (options) => {
          const { router, universal, health, asked } = held(options);
          universal.mockImplementation(async (source: string) => none(source));
          health.acquireTrackingProvider.mockImplementation(async (source: string) => source === 'Postal Ninja' ? pause : lease);
          const deferred = await router.fetch(parcel(), false).catch((error: unknown) => error) as RoutingDeferred;
          expect(asked()).toEqual(['Ship24', '17TRACK']);
          return deferred.routing;
        }));
        expect(outcomes[0]).toEqual(outcomes[1]);
      }
      // Free again by its turn, it is asked then.
      const { router, universal, health, asked } = held();
      universal.mockImplementation(async (source: string) => none(source));
      let refused = 0;
      health.acquireTrackingProvider.mockImplementation(async (source: string) =>
        source === 'Postal Ninja' && refused++ === 0 ? { token: null, retry_at: '2026-09-10T13:00:00Z', limited: true } : lease);
      await router.fetch(parcel(), false).catch(() => undefined);
      expect(asked()).toEqual(['Ship24', '17TRACK', 'Postal Ninja']);
      // Beside 17TRACK it leaves the hour's last lookups to the checks that have nobody else to ask, as this one by then.
      expect(health.acquireTrackingProvider.mock.calls).toEqual([['Ship24', false], ['17TRACK', false], ['Postal Ninja', true], ['Postal Ninja', false]]);
    });
    it('waits for another check\'s lookup no longer once 17TRACK failed, as when it was asked after it', async () => {
      const turn: (() => void)[] = [];
      const { router, until, health, asked } = held({ wait: () => new Promise<void>((resolve) => { turn.push(resolve); }) });
      health.acquireTrackingProvider.mockImplementation(async (source: string) =>
        source === 'Postal Ninja' ? { token: null, retry_at: new Date(time.getTime() + 60_000).toISOString(), held: true } : lease);
      const check = router.fetch(parcel(), false).catch((error: unknown) => error);
      (await until('Ship24')).fail(new NoHistoryError('Ship24', 'No history'));
      (await until('17TRACK')).fail(new TransportError('17TRACK', 'down'));
      await new Promise((resolve) => { setImmediate(resolve); });
      turn[0]();
      expect(await check).toBeInstanceOf(RoutingDeferred);
      expect(turn).toHaveLength(1);
      expect(asked()).toEqual(['Ship24', '17TRACK']);
    });
    it('is asked no more once 17TRACK has served the check it still waits its turn in', async () => {
      const turn: (() => void)[] = [];
      const { router, until, late, health, asked } = held({ wait: () => new Promise<void>((resolve) => { turn.push(resolve); }) });
      health.acquireTrackingProvider.mockImplementation(async (source: string) =>
        source === 'Postal Ninja' ? { token: null, retry_at: new Date(time.getTime() + 2_000).toISOString(), held: true } : lease);
      const check = router.fetch(parcel(), false);
      (await until('Ship24')).fail(new NoHistoryError('Ship24', 'No history'));
      (await until('17TRACK')).answer(history());
      const { result } = await check;
      expect(turn).toHaveLength(1);
      const leases = health.acquireTrackingProvider.mock.calls.length;
      turn[0]();
      expect(await late[0]).toBeNull();
      expect(health.acquireTrackingProvider).toHaveBeenCalledTimes(leases);
      expect(asked()).toEqual(['Ship24', '17TRACK']);
      expect(result.routing).toMatchObject({ failures: {} });
    });
  });
  it('asks about an ID of letters alone filed under no carrier once on its first day, then as before', async () => {
    const { direct, universal, health } = setup();
    const hoursAgo = (hours: number) => new Date(time.getTime() - hours * 3_600_000).toISOString();
    const fetch = async (input: JsonObject, hourly = true) => {
      universal.mockClear();
      // Added two hours ago, it is checked hourly for four more, as a number nobody has seen.
      const router = new TrackingRouter({ direct, universal, health, now: () => time, providers: askedProviders(),
        ...(hourly ? { hourlyUntil: time.getTime() + 4 * 3_600_000 } : {}) });
      const outcome = await router.fetch(input, true).catch((error: unknown) => error);
      expect(outcome).toBeInstanceOf(RoutingDeferred);
      return (outcome as RoutingDeferred).routing;
    };
    const retries = (routing: RoutingDeferred['routing']) => Object.fromEntries(Object.entries(routing.failures)
      .map(([source, failure]) => [source, failure?.retry_at]));
    universal.mockImplementation(async (source: string) => { throw new NoHistoryError(source, 'No history'); });
    // Added two hours ago, the providers find nothing: they are asked again once its first day is over.
    const first = await fetch(parcel({ tracking_number: 'MZQWPRTKVL', created_at: hoursAgo(2) }));
    expect(universal.mock.calls.map(([source]) => source).sort()).toEqual(['17TRACK', 'Ship24']);
    expect(retries(first)).toEqual({ Ship24: hoursAgo(-22), '17TRACK': hoursAgo(-22) });
    expect(first).toMatchObject({ quiet_until: hoursAgo(-22) });
    // A provider's "not found" already waits a day from the ask.
    universal.mockImplementation(async (source: string) => { throw new NotFoundError(source); });
    expect(retries(await fetch(parcel({ tracking_number: 'MZQWPRTKVL', created_at: hoursAgo(2) }))))
      .toEqual({ Ship24: hoursAgo(-24), '17TRACK': hoursAgo(-24) });
    universal.mockImplementation(async (source: string) => { throw new NoHistoryError(source, 'No history'); });
    // A number with a digit, a parcel a provider has answered for, and a later day keep the usual waits.
    expect(retries(await fetch(parcel({ tracking_number: 'MZQWPRTKV7', created_at: hoursAgo(2) }))))
      .toEqual({ Ship24: hoursAgo(-0.75), '17TRACK': hoursAgo(-0.75) });
    const answered = await fetch(parcel({ tracking_number: 'MZQWPRTKVL', created_at: hoursAgo(2),
      carrier_data: { routing: state({ last_success_at: hoursAgo(1) }) } }));
    expect(Date.parse(answered.failures.Ship24?.retry_at ?? '')).toBeLessThan(Date.parse(hoursAgo(-2)));
    const later = await fetch(parcel({ tracking_number: 'MZQWPRTKVL', created_at: hoursAgo(25), carrier_data: { routing: state({
      failures: Object.fromEntries(['Ship24', '17TRACK'].map((source) => [source, { kind: 'no_history', count: 1, retry_at: hoursAgo(1) }])) }) } }), false);
    expect(retries(later)).toMatchObject({ Ship24: hoursAgo(-4), '17TRACK': hoursAgo(-4) });
  });
  it('asks only the providers the setting allows, and none once it stops them', async () => {
    const { direct, universal, health } = setup();
    universal.mockRejectedValue(new Error('down'));
    for (const [providers, asked] of [['17track, ship24', ['17TRACK', 'Ship24']], ['none', []]] as const) {
      universal.mockClear(); health.acquireTrackingProvider.mockClear();
      const router = new TrackingRouter({ direct, universal, health, now: () => time, enablePostalNinja: true, providers });
      // A parcel a stopped provider served is asked of nobody else in its place.
      const deferred = await router.fetch(parcel({ carrier_data: { routing: state({ preferred_provider: 'Track123' }) } }), false)
        .catch((error: unknown) => error);
      expect(deferred).toBeInstanceOf(RoutingDeferred);
      expect(universal.mock.calls.map(([source]) => source).sort()).toEqual(asked);
      expect(health.acquireTrackingProvider.mock.calls.map(([source]) => source).sort()).toEqual(asked);
    }
  });
  it('leaves a stopped provider out of a recheck that asks one provider', async () => {
    const { router, universal } = setup(time, { providers: 'Ship24' });
    universal.mockRejectedValue(new Error('down'));
    await expect(router.fetch(parcel({ tracking_number: 'NOSHAPE42' }), true, undefined, false, true)).rejects.toBeInstanceOf(RoutingDeferred);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24']);
  });
  it('never starts a check with Postal Ninja, even from a cursor saved over more providers', async () => {
    let elapsed = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => elapsed);
    const { direct, universal, health } = setup();
    // Each lookup overruns the whole budget, so a check asks one provider and the cursor moves on.
    universal.mockImplementation(async () => { elapsed += 200_000; throw new Error('overrun'); });
    const router = new TrackingRouter({ direct, universal, health, now: () => time, enablePostalNinja: true, providers: askedProviders() });
    let routing: JsonObject = state({ discovery_cursor: 3 });
    const starts: string[] = [];
    for (let check = 0; check < 4; check++) {
      universal.mockClear();
      const deferred = await router.fetch(parcel({ carrier_data: { routing } }), false).catch((error: unknown) => error);
      expect(deferred).toBeInstanceOf(RoutingDeferred);
      starts.push(universal.mock.calls[0][0]);
      // Cooldowns aside, the next check starts where the cursor points.
      routing = { ...(deferred as RoutingDeferred).routing, failures: {} };
    }
    expect(starts).toEqual(['17TRACK', 'Ship24', '17TRACK', 'Ship24']);
  });
  it('never starts a Juxi check with Track718, which the plan asks only on request', async () => {
    let elapsed = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => elapsed);
    const { direct, universal, health } = setup();
    universal.mockImplementation(async () => { elapsed += 200_000; throw new Error('overrun'); });
    const router = new TrackingRouter({ direct, universal, health, now: () => time, providers: askedProviders() });
    let routing: JsonObject = state({ discovery_cursor: 3 });
    const starts: string[] = [];
    for (let check = 0; check < 4; check++) {
      universal.mockClear();
      const deferred = await router.fetch(parcel({ tracking_number: 'JXCAB0123456789YQ', carrier_data: { routing } }), false)
        .catch((error: unknown) => error);
      expect(deferred).toBeInstanceOf(RoutingDeferred);
      starts.push(universal.mock.calls[0][0]);
      routing = { ...(deferred as RoutingDeferred).routing, failures: {} };
    }
    expect(starts).toEqual(['17TRACK', 'Ship24', '17TRACK', 'Ship24']);
  });
  it('counts contacted providers so a check that reached nobody is not health evidence', async () => {
    fixedPlan('Ship24', 'Track123', '17TRACK');
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new Error('carrier down'));
    universal.mockRejectedValue(new Error('down'));
    await expect(router.fetch(parcel({ carrier: 'la-poste' }), false)).rejects.toMatchObject({ attempted: 4 });
    const cooling = Object.fromEntries(['la-poste', 'Ship24', 'Track123', '17TRACK']
      .map((provider) => [provider, { count: 1, kind: 'transport', retry_at: '2026-09-10T13:00:00.000Z' }]));
    direct.mockClear(); universal.mockClear();
    await expect(router.fetch(parcel({ carrier: 'la-poste', carrier_data: { routing: state({ configured_carrier: 'la-poste', failures: cooling }) } }), false))
      .rejects.toMatchObject({ attempted: 0, stale: false });
    expect(direct).not.toHaveBeenCalled();
    expect(universal).not.toHaveBeenCalled();
  });
  it('gives the last provider a usable budget even after slow direct and universal failures', async () => {
    fixedPlan('Ship24', 'Ordertracker', '17TRACK');
    let elapsed = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => elapsed);
    const { router, direct, universal } = setup();
    direct.mockImplementation(async () => { elapsed += 90_000.125; throw new Error('slow carrier'); });
    universal.mockImplementation(async (source, _number, timeoutMs) => {
      expect(timeoutMs).toBeGreaterThanOrEqual(29_998);
      expect(Number.isInteger(timeoutMs)).toBe(true);
      if (source === '17TRACK') return history();
      elapsed += timeoutMs + 5_000.125;
      throw new Error('slow universal');
    });
    await expect(router.fetch(parcel({ carrier: 'dhl-ecommerce' }), false))
      .resolves.toMatchObject({ result: { tracking_provider: '17TRACK' } });
    expect(universal).toHaveBeenCalledTimes(3);
  });
  it("skips an unavailable provider without spending another provider's attempt", async () => {
    fixedPlan('Ordertracker', 'Ship24', '17TRACK');
    const { router, health, universal } = setup();
    health.acquireTrackingProvider.mockResolvedValueOnce({ token: null, retry_at: '2026-09-10T13:00:00Z' });
    universal.mockRejectedValueOnce(new Error('Ship24 down'));
    await expect(router.fetch(parcel(), false)).resolves.toMatchObject({ result: { tracking_provider: '17TRACK' } });
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
  });
  it('stops when a provider overruns the total fallback budget', async () => {
    let elapsed = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => elapsed);
    const { router, universal } = setup();
    universal.mockImplementation(async () => { elapsed = 121_000; throw new Error('overrun'); });
    await expect(router.fetch(parcel(), false)).rejects.toBeInstanceOf(RoutingDeferred);
    expect(universal).toHaveBeenCalledOnce();
  });
  it('does one daily scheduled comparison and switches only for newer data', async () => {
    const { router, universal } = setup();
    universal.mockResolvedValueOnce(history('2026-09-10T10:00:00Z')).mockResolvedValueOnce(history('2026-09-10T11:00:00Z'));
    const result = await router.fetch(parcel({ carrier_data: { routing: state({ preferred_provider: '17TRACK', last_probe_at: '2026-09-08T12:00:00Z' }) } }), true);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['17TRACK', 'Ship24']);
    expect(result.result.routing).toMatchObject({ preferred_provider: 'Ship24', probe_cursor: 1 });
  });
  it.each([false, true])('keeps affinity on older alternative data (scheduled=%s)', async (scheduled) => {
    const { router, universal } = setup();
    universal.mockResolvedValueOnce(history()).mockResolvedValueOnce(history('2026-09-09T11:00:00Z'));
    const result = await router.fetch(parcel({ carrier_data: { routing: state({ preferred_provider: '17TRACK', last_probe_at: '2026-09-08T12:00:00Z' }) } }), scheduled);
    expect(result.result.routing).toMatchObject({ preferred_provider: '17TRACK' });
    expect(universal).toHaveBeenCalledTimes(scheduled ? 2 : 1);
  });
  it('does not throw away successful history when a shadow check fails', async () => {
    const { router, universal } = setup();
    universal.mockResolvedValueOnce(history()).mockRejectedValueOnce(new UpstreamHttpError('Ship24', 429));
    await expect(router.fetch(parcel({ carrier_data: { routing: state({ preferred_provider: '17TRACK', last_probe_at: '2026-09-08T12:00:00Z', last_success_at: '2026-09-10T11:50:00Z' }) } }), true))
      .resolves.toMatchObject({ result: { tracking_provider: '17TRACK' } });
  });
  it('tries a new manual carrier, then recovers the previous confirmed route and its own inputs', async () => {
    const { router, direct } = setup(); direct.mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce(directValue('dpd'));
    const result = await router.fetch(parcel({ carrier: 'dhl', carrier_data: { routing: state({ configured_carrier: 'dpd',
      confirmed_carrier: 'dpd', confirmed_number: 'TEST1234', confirmed_postcode: '8000', last_success_at: '2026-09-10T11:00:00Z' }) } }), false);
    expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['dhl', 'dpd']);
    expect(direct.mock.calls[1][0].dpd_postcode).toBe('8000');
    expect(result.result.routing).toMatchObject({ configured_carrier: 'dpd', confirmed_carrier: 'dpd' });
  });
  it('keeps a prior confirmed route when the new choice has no direct support', async () => {
    const { router, direct, universal } = setup();
    const result = await router.fetch(parcel({ carrier: 'intl-post', carrier_data: { routing: state({ configured_carrier: 'ups', confirmed_carrier: 'ups', confirmed_number: 'TEST1234' }) } }), false);
    expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['ups']);
    expect(universal).not.toHaveBeenCalled();
    expect(result.correction?.carrier).toBe('ups');
    expect(result.result.routing).toMatchObject({ configured_carrier: 'ups', confirmed_carrier: 'ups' });
  });
  it('asks Ship24 and 17TRACK again once the parcel has a carrier they can be told', async () => {
    const missed = () => state({ failures: {
      Ship24: { count: 1, kind: 'not_found', retry_at: '2026-09-11T11:52:47Z' }, '17TRACK': { count: 1, kind: 'no_history', retry_at: '2026-09-10T12:41:13Z' },
    } });
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new ChallengeError('Nationex', 'Tracking challenged'));
    universal.mockImplementation(async source => { throw new NotFoundError(source); });
    await router.fetch(parcel({ carrier: 'nationex', tracking_number: '123400018', carrier_data: { routing: missed() } }), false).catch(() => undefined);
    const told = universal.mock.calls.filter(([source]) => ['Ship24', '17TRACK'].includes(source));
    expect(told.map(([source]) => source).sort()).toEqual(['17TRACK', 'Ship24']);
    expect(told.every((call) => call.at(-1) === 'nationex')).toBe(true);
    // Under the same carrier, both wait their turn.
    const waiting = setup();
    waiting.direct.mockRejectedValue(new ChallengeError('Nationex', 'Tracking challenged'));
    await waiting.router.fetch(parcel({ carrier: 'nationex', tracking_number: '123400018',
      carrier_data: { routing: { ...missed(), configured_carrier: 'nationex' } } }), false).catch(() => undefined);
    expect(waiting.universal.mock.calls.map(([source]) => source)).not.toEqual(expect.arrayContaining(['Ship24']));
  });
  it('does not adopt an old route for a different tracking number', async () => {
    const { router, direct } = setup();
    await router.fetch(parcel({ carrier_data: { routing: state({ confirmed_carrier: 'ups', confirmed_number: 'OTHER123' }) } }), false);
    expect(direct).not.toHaveBeenCalled();
  });
  it('uses the confirmed delivery-leg number for universal recovery', async () => {
    const { router, direct, universal } = setup(); direct.mockRejectedValue(new Error('delivery unavailable'));
    await router.fetch(parcel({ carrier: 'dhl', carrier_data: { original_carrier: 'dhl', active_tracking_carrier: 'swiss-post',
      active_tracking_number: 'LOCAL1234' } }), false);
    expect(universal).toHaveBeenCalledWith('Ship24', 'LOCAL1234', expect.any(Number), null, 'Europe/Zurich', 'swiss-post');
  });
  it('forwards the stored delivery postcode to universal providers', async () => {
    const { router, universal } = setup();
    await router.fetch(parcel({ dpd_postcode: '8000' }), false);
    expect(universal).toHaveBeenCalledWith('Ship24', 'TEST1234', expect.any(Number), '8000', null, null);
  });
  it('gives universal providers the parcel carrier\'s zone for scans without a trustworthy one', async () => {
    fixedPlan('Ship24', '17TRACK');
    const { router, direct, universal } = setup(); direct.mockRejectedValue(new Error('carrier down'));
    await router.fetch(parcel({ carrier: 'dpd' }), false);
    expect(universal).toHaveBeenCalledWith('Ship24', 'TEST1234', expect.any(Number), null, 'Europe/Zurich', 'dpd');
  });
  it('asks universal providers about no carrier for an unknown parcel, not even one a provider named', async () => {
    const { router, direct, universal } = setup(); direct.mockRejectedValue(new Error('carrier down'));
    await router.fetch(parcel({ carrier_data: { routing: state({ discovered_carrier: 'dpd' }) } }), false);
    expect(universal).toHaveBeenCalledOnce();
    expect(universal.mock.calls[0][5]).toBeNull();
    // A carrier that confirmed the number itself is asked about.
    await router.fetch(parcel({ carrier_data: { routing: state({ confirmed_carrier: 'dpd', confirmed_number: 'TEST1234' }) } }), false);
    expect(universal.mock.lastCall?.[5]).toBe('dpd');
  });
  it.each(['Ship24', '17TRACK'] as const)('gives %s the confirmed carrier\'s zone when the parcel carrier keeps UTC', async (provider) => {
    vi.spyOn(scraper, 'universalPlan').mockReturnValue({
      sources: [provider], carrier: null, tier: () => 'unknown', rank: () => 0,
    });
    const { router, direct, universal } = setup(); direct.mockRejectedValue(new Error('carrier down'));
    const confirmed = (number: string) => ({ routing: state({ configured_carrier: 'asendia', confirmed_carrier: 'dpd', confirmed_number: number }) });
    // The provider is asked about the confirmed carrier too.
    await router.fetch(parcel({ carrier: 'asendia', carrier_data: confirmed('TEST1234') }), false);
    expect(universal).toHaveBeenLastCalledWith(provider, 'TEST1234', expect.any(Number), null, 'Europe/Zurich', 'dpd');
    // A route confirmed for another number says nothing about this one.
    await router.fetch(parcel({ carrier: 'asendia', carrier_data: confirmed('OTHER123') }), false);
    expect(universal).toHaveBeenLastCalledWith(provider, 'TEST1234', expect.any(Number), null, null, 'asendia');
    // The parcel carrier's own zone still comes first; the carrier asked about is still the confirmed one.
    await router.fetch(parcel({ carrier: 'dhl', carrier_data: { routing: state({ configured_carrier: 'dhl', confirmed_carrier: 'dpd-fr', confirmed_number: 'TEST1234' }) } }), false);
    expect(universal).toHaveBeenLastCalledWith(provider, 'TEST1234', expect.any(Number), null, 'Europe/Berlin', 'dpd-fr');
  });
  it.each([
    // Quickpac reports Swiss wall time without an offset; the stored events read it in Zurich.
    ['quickpac', '2026-07-01T08:00:00.000Z'],
    // A zone no test machine is likely to run in, so the process zone cannot pass for it.
    ['dtdc', '2026-07-01T04:30:00.000Z'],
  ])('reads a naive local last update in its carrier\'s zone for the freshness watermark (%s)', async (carrier, watermark) => {
    const { router, direct } = setup(new Date('2026-07-01T12:00:00Z'));
    const local = '2026-07-01T10:00:00.000';
    direct.mockResolvedValue({ ...directValue(carrier), result: { status: 'in_transit', current_stage: 'in_transit', last_update: local,
      events: [{ time: local, description: 'In transit', stage: 'in_transit' }] } });
    const result = await router.fetch(parcel({ carrier }), false);
    expect(result.result.routing).toMatchObject({ last_event_at: watermark });
  });
  it('lets a turn that comes shortly before the filed carrier\'s wait for it, so that check asks the carrier too', async () => {
    fixedPlan('Ship24', '17TRACK');
    const turn = async (carrierRetry: string) => {
      const { router, direct, universal } = setup();
      const failures = {
        ups: { count: 4, kind: 'verification', retry_at: carrierRetry },
        Ship24: { count: 5, kind: 'no_history', retry_at: '2026-09-10T14:00:00.000Z' },
        '17TRACK': { count: 5, kind: 'no_history', retry_at: '2026-09-10T14:30:00.000Z' },
      };
      const routing = state({ configured_carrier: 'ups', consecutive_failures: 4, failures });
      const deferred = await router.fetch(parcel({ carrier: 'ups', tracking_number: '1Z999AA10123456784', carrier_data: { routing } }), true)
        .catch((error: RoutingDeferred) => error);
      expect(deferred).toBeInstanceOf(RoutingDeferred);
      expect(direct).not.toHaveBeenCalled();
      expect(universal).not.toHaveBeenCalled();
      return ((deferred as RoutingDeferred).routing as JsonObject).quiet_until;
    };
    // UPS's wait ends 51 s after Ship24's: the scheduled checks wait for UPS, rather than ask Ship24 alone.
    expect(await turn('2026-09-10T14:00:51.000Z')).toBe('2026-09-10T14:00:51.000Z');
    // Further off, Ship24's turn comes first, as before.
    expect(await turn('2026-09-10T14:20:00.000Z')).toBe('2026-09-10T14:00:00.000Z');
    // A carrier whose turn comes first sets it.
    expect(await turn('2026-09-10T13:40:00.000Z')).toBe('2026-09-10T13:40:00.000Z');
  });
  it('sends no postcode to universal providers when the parcel stores none', async () => {
    const { router, universal } = setup();
    await router.fetch(parcel(), false);
    expect(universal).toHaveBeenCalledWith('Ship24', 'TEST1234', expect.any(Number), null, null, null);
  });
  it('fails closed when shared coordination is unavailable, with a persisted retry', async () => {
    const { router, health, universal } = setup(); health.acquireTrackingProvider.mockRejectedValue(new Error('db down'));
    await expect(router.fetch(parcel(), false)).rejects.toMatchObject({ routing: { next_check_at: '2026-09-10T12:15:00.000Z' } });
    expect(universal).not.toHaveBeenCalled();
  });
  it('keeps valid data if the health completion write fails', async () => {
    const { router, health } = setup(); health.finishTrackingProvider.mockRejectedValue(new Error('db down'));
    await expect(router.fetch(parcel(), false)).resolves.toMatchObject({ result: { tracking_provider: 'Ship24' } });
  });
  it('checks cancellation before contacting a provider', async () => {
    const { router, universal } = setup();
    await expect(router.fetch(parcel(), false, AbortSignal.abort())).rejects.toThrow();
    expect(universal).not.toHaveBeenCalled();
  });
  it('resets config-specific cooldowns', () => {
    expect(routingState(parcel({ carrier: 'ups', carrier_data: { routing: state({ next_check_at: '2027-01-01T00:00:00Z' }) } })).next_check_at).toBeUndefined();
  });
  it('gives a check a copy of the routing to change, and the schedule the same routing to read', () => {
    const kept = parcel({ sync_status: 'ok', last_synced_at: '2026-09-10T10:00:00Z',
      carrier_data: { routing: state({ failures: { ups: { kind: 'not_found', count: 1 } }, consecutive_failures: 30 }) } });
    for (const one of [kept, { ...kept, carrier: 'ups' }, parcel(), parcel({ carrier_data: { routing: { version: 2, last_event_at: 'x' } } })]) {
      expect(storedRouting(one)).toEqual(routingState(one));
    }
    routingState(kept).failures.ups!.count = 9;
    expect(storedRouting(kept).failures.ups?.count).toBe(1);
  });
  it('does not guess a regional carrier from a brand or cross-border provider list', () => {
    expect(universalCarrierHints(['DHL']).discovered_carrier).toBeUndefined();
    // A bare brand resolves only when the number leaves one of its networks.
    expect(universalCarrierHints(['DPD Group'], '06080000000002')).toMatchObject({ discovered_carrier: 'dpd' });
    expect(universalCarrierHints(['DPD Group'], '06460000000002').discovered_carrier).toBeUndefined();
    expect(universalCarrierHints(['UPS', 'Swiss Post']).discovered_carrier).toBeUndefined();
    expect(universalCarrierHints(['UPS'])).toMatchObject({ discovered_carrier: 'ups' });
    expect(universalCarrierHints(['Posti'])).toMatchObject({ discovered_carrier: 'posti' });
    expect(universalCarrierHints(['La Poste', 'Posti']).discovered_carrier).toBeUndefined();
    expect(universalCarrierHints(['https://private/token'])).toEqual({ reported_carriers: [] });
    expect(universalCarrierHints(['Chronopost France'])).toMatchObject({ discovered_carrier: 'chronopost' });
    expect(universalCarrierHints(['GLS Croatia']).discovered_carrier).toBeUndefined();
    expect(universalCarrierHints(['GLS Hungary'])).toMatchObject({ discovered_carrier: 'gls-hu' });
  });
  it('reports only carrier names the catalog does not know, once per parcel', async () => {
    const { router, universal } = setup();
    // Sendcloud, Packlink, Wish Post, ShipBob and CoolRunner are platforms a shop books carriers through, not carriers.
    const reported = ['La Poste', 'Posti', 'Finland Post', 'UPU', 'Universal Postal Union', 'Chronopost Portugal', 'DHL Express',
      'Sendcloud', 'Packlink', 'Wish Post', 'ShipBob', 'CoolRunner', 'Example Parcel Co'];
    universal.mockResolvedValue({ ...history(), reported_carriers: reported });
    const coverage = () => vi.mocked(monitoring.reportRoutingEvent).mock.calls
      .filter(([code]) => code === 'carrier_coverage_discovered').map(([, context]) => context.provider);
    const first = await router.fetch(parcel(), false);
    expect(coverage()).toEqual(['Example Parcel Co']);
    expect(first.result.routing).toMatchObject({ reported_carriers_seen: reported });
    vi.mocked(monitoring.reportRoutingEvent).mockClear();
    await router.fetch(parcel({ carrier_data: { routing: first.result.routing } }), false);
    expect(coverage()).toEqual([]);
  });

  it('marks a universal result the carrier answered too, without a time zone for its newest scan', async () => {
    fixedPlan('Ship24', '17TRACK');
    const { router, direct } = setup();
    direct.mockResolvedValue(yearlessYamato());
    const answered = await router.fetch(parcel({ carrier: 'yamato', tracking_number: '123456789012' }), false);
    expect(answered.result).toMatchObject({ tracking_provider: 'Ship24', carrier_answered: true });
    // A carrier that failed did not answer.
    const failed = setup();
    failed.direct.mockRejectedValue(new Error('down'));
    const fallback = await failed.router.fetch(parcel({ carrier: 'yamato', tracking_number: '123456789012' }), false);
    expect(fallback.result.tracking_provider).toBe('Ship24');
    expect(fallback.result).not.toHaveProperty('carrier_answered');
  });
  it('keeps the recipient and the partner the carrier names beside the provider\'s history that serves the parcel', async () => {
    fixedPlan('Ship24', '17TRACK');
    const { router, direct } = setup();
    const told = yearlessYamato();
    direct.mockResolvedValue({ ...told, result: { ...told.result, receiver_name: 'Robin Example', signed_by: 'Front desk',
      delivery_carrier: 'ups' } });
    const answered = await router.fetch(parcel({ carrier: 'yamato', tracking_number: '123456789012' }), false);
    expect(answered.result).toMatchObject({ tracking_provider: 'Ship24', receiver_name: 'Robin Example', delivery_carrier: 'ups' });
    // Who took it goes with a delivery, which this history does not show.
    expect(answered.result).not.toHaveProperty('signed_by');
  });
  it('leaves out a provider\'s delivery the filed carrier\'s own answer disputes, and reports it', async () => {
    fixedPlan('Ship24');
    // A BRT import a provider marked delivered the day BRT took it over; the number, wording and clocks are invented.
    const { router, direct, universal } = setup(new Date('2026-10-19T20:00:00Z'));
    direct.mockResolvedValue({ sourceCarrierId: 'brt', swissPostReady: null, handoffFallbackErrorType: null,
      result: { status: 'in_transit', current_stage: 'registered', last_status_text: 'Shipping info sent', last_update: null,
        events: [{ local_time: '2026-10-12T10:10:00', description: 'Shipping info sent', stage: 'registered' }] } });
    universal.mockResolvedValue({ status: 'delivered', current_stage: 'delivered', last_status_text: 'Delivered',
      delivered_at: '2026-10-12T01:00:01Z', last_update: '2026-10-17T01:00:02Z', events: [
        { time: '2026-10-17T01:00:02Z', description: 'In viaggio', stage: 'in_transit' },
        { time: '2026-10-12T01:00:01Z', description: 'Delivered', stage: 'delivered' }] });
    const routed = await router.fetch(parcel({ carrier: 'brt', tracking_number: '19999999999980' }), false);
    expect(routed.result).toMatchObject({ tracking_provider: 'Ship24', carrier_answered: true,
      status: 'in_transit', current_stage: 'registered', last_status_text: 'Shipping info sent' });
    expect(routed.result).not.toHaveProperty('delivered_at');
    expect(routed.result.events).toEqual([expect.objectContaining({ description: 'In viaggio' })]);
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('delivery_disputed', expect.objectContaining({ carrier: 'brt', provider: 'Ship24' }));
  });
  describe('a filed carrier\'s partial answer', () => {
    // UPS's public example number; the clocks, wording and estimate are invented.
    const ups = (overrides: JsonObject = {}) => parcel({ carrier: 'ups', tracking_number: '1Z999AA10123456784', ...overrides });
    const summary = (): RoutedResult => ({ sourceCarrierId: 'ups', swissPostReady: null, handoffFallbackErrorType: null,
      result: { status: 'in_transit', current_stage: 'in_transit', last_status_text: 'Synthetic status', last_update: '2026-09-10T11:00:00Z',
        expected_delivery: '2026-09-12', summary_only: true, events: [] } });
    const fuller = (): CarrierResult => ({ status: 'in_transit', current_stage: 'in_transit', last_update: '2026-09-10T11:00:00Z', events: [
      { time: '2026-09-10T11:00:00Z', description: 'Departed facility', stage: 'in_transit' },
      { time: '2026-09-09T18:00:00Z', description: 'Picked up', stage: 'accepted' },
    ] });

    it('takes a provider\'s fuller history with the carrier\'s facts, and asks the carrier first again', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(summary());
      universal.mockResolvedValue(fuller());
      const result = await router.fetch(ups(), false);
      expect(result.sourceCarrierId).toBe('unknown');
      expect(result.result).toMatchObject({ tracking_provider: 'Ship24', carrier_answered: true, expected_delivery: '2026-09-12' });
      // A partial answer is no label alone.
      expect(result.result).not.toHaveProperty('carrier_label_alone');
      expect(result.result.events).toHaveLength(2);
      expect(result.result.routing).toMatchObject({ preferred_provider: 'Ship24', confirmed_carrier: 'ups' });
      expect((result.result.routing as JsonObject).direct_retry_at).toBeUndefined();
      expect(universal).toHaveBeenCalledOnce();
      const next = setup(new Date('2026-09-10T12:15:00Z'));
      next.direct.mockResolvedValue(summary());
      await next.router.fetch(ups({ carrier_data: { routing: result.result.routing } }), false);
      expect(next.direct).toHaveBeenCalledOnce();
    });

    it('stands against a history that is behind it, and asks the providers again only at their cadence', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(summary());
      universal.mockResolvedValue(history('2026-09-10T09:00:00Z'));
      const result = await router.fetch(ups(), false);
      expect(result).toMatchObject({ sourceCarrierId: 'ups', result: { summary_only: true, routing: { partial_checked_at: time.toISOString() } } });
      expect(result.result).not.toHaveProperty('tracking_provider');
      expect(universal).toHaveBeenCalledTimes(2);
      // A round that filled nothing: an hour, the carrier's answer the same.
      const soon = setup(new Date('2026-09-10T12:59:00Z'));
      soon.direct.mockResolvedValue(summary());
      expect(await soon.router.fetch(ups({ carrier_data: { routing: result.result.routing } }), false)).toMatchObject({ sourceCarrierId: 'ups' });
      expect(soon.universal).not.toHaveBeenCalled();
      const later = setup(new Date('2026-09-10T13:00:00Z'));
      later.direct.mockResolvedValue(summary());
      later.universal.mockResolvedValue(fuller());
      expect((await later.router.fetch(ups({ carrier_data: { routing: result.result.routing } }), false)).result)
        .toMatchObject({ tracking_provider: 'Ship24' });
    });

    it('asks the providers again an hour after a round that fills nothing, and 6 h after a second', async () => {
      fixedPlan('Ship24');
      let routing: JsonObject | undefined;
      // Whether a check at `at` asks the provider, whose history is behind the carrier's answer.
      const asks = async (at: string, answer = summary()) => {
        const check = setup(new Date(at));
        check.direct.mockResolvedValue(answer);
        check.universal.mockResolvedValue(history('2026-09-10T09:00:00Z'));
        const result = await check.router.fetch(ups({ current_stage: 'in_transit', ...(routing ? { carrier_data: { routing } } : {}) }), false);
        expect(result).toMatchObject({ sourceCarrierId: 'ups' });
        routing = result.result.routing as JsonObject;
        return check.universal.mock.calls.length > 0;
      };
      expect(await asks('2026-09-10T12:00:00Z')).toBe(true);
      expect(await asks('2026-09-10T12:59:00Z')).toBe(false);
      expect(await asks('2026-09-10T13:00:00Z')).toBe(true);
      expect(await asks('2026-09-10T18:59:00Z')).toBe(false);
      expect(await asks('2026-09-10T19:00:00Z')).toBe(true);
      // The carrier's answer in another stage than the parcel's is news: the providers' own spacing holds.
      const delivering: RoutedResult = { ...summary(), result: { ...summary().result, status: 'out_for_delivery', current_stage: 'out_for_delivery' } };
      expect(await asks('2026-09-10T19:14:00Z', delivering)).toBe(false);
      expect(await asks('2026-09-10T19:15:00Z', delivering)).toBe(true);
    });

    it('backs off from a provider whose history it serves beside the same answer, keeping that history meanwhile', async () => {
      fixedPlan('Ship24');
      let filed = ups({ current_stage: 'in_transit' });
      let events = fuller().events!;
      // A scheduled check at `at`: whether it asked the provider, and what it served.
      const check = async (at: string, answer = summary(), scheduled = true) => {
        const next = setup(new Date(at));
        next.direct.mockResolvedValue(answer);
        next.universal.mockResolvedValue({ ...fuller(), events });
        const result = await next.router.fetch(filed, scheduled);
        filed = { ...filed, carrier_data: { routing: result.result.routing,
          ...(typeof result.result.tracking_provider === 'string' ? { tracking_provider: result.result.tracking_provider } : {}) } };
        expect(next.direct).toHaveBeenCalledOnce();
        return { asked: next.universal.mock.calls.length > 0, result };
      };
      expect((await check('2026-09-10T12:00:00Z')).result.result).toMatchObject({ tracking_provider: 'Ship24', carrier_answered: true });
      // Until the providers' turn, the carrier's same answer keeps the history they served.
      const kept = await check('2026-09-10T12:14:00Z');
      expect(kept.asked).toBe(false);
      expect(kept.result).toMatchObject({ sourceCarrierId: 'ups', preserveHistory: true });
      // The same history again: nothing new, an hour; once more, 6 h.
      expect((await check('2026-09-10T12:15:00Z')).asked).toBe(true);
      expect((await check('2026-09-10T13:14:00Z')).asked).toBe(false);
      expect((await check('2026-09-10T13:15:00Z')).asked).toBe(true);
      expect((await check('2026-09-10T19:14:00Z')).asked).toBe(false);
      expect((await check('2026-09-10T19:15:00Z')).asked).toBe(true);
      // A manual refresh asks at once.
      expect((await check('2026-09-10T19:20:00Z', summary(), false)).asked).toBe(true);
      // A scan the provider adds brings its spacing back.
      events = [{ time: '2026-09-10T19:00:00Z', description: 'Arrived at facility', stage: 'in_transit' }, ...events];
      expect((await check('2026-09-11T01:20:00Z')).asked).toBe(true);
      expect((await check('2026-09-11T01:35:00Z')).asked).toBe(true);
      expect((await check('2026-09-11T02:34:00Z')).asked).toBe(false);
      // So does news in the carrier's answer.
      const update = { ...summary(), result: { ...summary().result, last_update: '2026-09-11T02:00:00Z' } };
      expect((await check('2026-09-11T02:35:00Z', update)).asked).toBe(true);
    });

    it('takes the carrier\'s summary in another stage than the provider\'s history it serves as no news while neither changes', async () => {
      fixedPlan('Ship24');
      // The carrier handed the parcel on: its summary stays at the handover while the provider follows the partner.
      const handover = (): RoutedResult => ({ ...summary(), result: { ...summary().result, status: 'pending', current_stage: 'accepted' } });
      let filed = ups({ current_stage: 'in_transit' });
      const asks = async (at: string) => {
        const next = setup(new Date(at));
        next.direct.mockResolvedValue(handover());
        next.universal.mockResolvedValue(fuller());
        const result = await next.router.fetch(filed, true);
        filed = { ...filed, carrier_data: { routing: result.result.routing, tracking_provider: 'Ship24' } };
        return next.universal.mock.calls.length > 0;
      };
      expect(await asks('2026-09-10T12:00:00Z')).toBe(true);
      expect(await asks('2026-09-10T12:15:00Z')).toBe(true);
      expect(await asks('2026-09-10T12:30:00Z')).toBe(false);
      expect(await asks('2026-09-10T13:15:00Z')).toBe(true);
    });

    it('stands when a provider is rate limited after a recent check', async () => {
      fixedPlan('Ship24');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(summary());
      universal.mockRejectedValue(new UpstreamHttpError('Ship24', 429));
      const result = await router.fetch(ups({ carrier_data: { routing: state({ configured_carrier: 'ups', last_success_at: '2026-09-10T11:50:00Z' }) } }), false);
      expect(result).toMatchObject({ sourceCarrierId: 'ups', result: { summary_only: true } });
    });

    it('is a carrier\'s complete answer when it is not partial', async () => {
      const { router, direct, universal } = setup();
      direct.mockResolvedValue({ ...summary(), result: { ...fuller() } });
      expect(await router.fetch(ups(), false)).toMatchObject({ sourceCarrierId: 'ups' });
      expect(universal).not.toHaveBeenCalled();
    });
  });
  describe('a filed carrier\'s label alone', () => {
    // UPS's public example number; the clocks, wording and estimate are invented.
    const ups = (overrides: JsonObject = {}) => parcel({ carrier: 'ups', tracking_number: '1Z999AA10123456784', ...overrides });
    const label = (at = '2026-09-07T10:00:00Z', carrier = 'ups'): RoutedResult => ({ sourceCarrierId: carrier, swissPostReady: null, handoffFallbackErrorType: null,
      result: { status: 'pending', current_stage: 'registered', last_update: at, expected_delivery: '2026-09-15',
        events: [{ time: at, description: 'Shipping label created', stage: 'registered' }] } });
    // A provider following the legs before the carrier's own, its label included.
    const journey = (newest = '2026-09-10T09:00:00Z'): CarrierResult => ({ status: 'in_transit', current_stage: 'customs', discovered_carrier: 'ups', events: [
      { time: newest, description: 'Customs clearance started', stage: 'customs' },
      { time: '2026-09-07T10:00:00Z', description: 'Shipping label created', stage: 'registered' },
    ] });
    const routingOf = (result: RoutedResult) => result.result.routing as JsonObject;

    it('asks the providers once the label is two days old, and serves their progress with the carrier\'s facts', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(label());
      universal.mockResolvedValue(journey());
      const result = await router.fetch(ups({ created_at: '2026-09-10T11:00:00Z' }), false);
      expect(result.sourceCarrierId).toBe('unknown');
      expect(result.result).toMatchObject({ tracking_provider: 'Ship24', carrier_answered: true, carrier_label_alone: true,
        current_stage: 'customs', expected_delivery: '2026-09-15' });
      expect(routingOf(result)).toMatchObject({ preferred_provider: 'Ship24', confirmed_carrier: 'ups',
        partial_checked_at: time.toISOString(), label_rounds: { empty: 0, served: 'Ship24' } });
      // The carrier stays first on every check, its label beside the provider's progress.
      expect(routingOf(result).direct_retry_at).toBeUndefined();
      expect(universal).toHaveBeenCalledOnce();
      const next = setup(new Date('2026-09-10T12:15:00Z'));
      next.direct.mockResolvedValue(label());
      next.universal.mockResolvedValue(journey('2026-09-10T12:05:00Z'));
      const again = await next.router.fetch(ups({ current_stage: 'customs', carrier_data: { routing: routingOf(result) } }), false);
      expect(next.direct).toHaveBeenCalledOnce();
      expect(again.result).toMatchObject({ tracking_provider: 'Ship24', carrier_answered: true, carrier_label_alone: true });
    });

    it.each([
      // A label is usually scanned within a day or two: the carrier's own first scan comes next.
      ['a label younger than two days', () => label('2026-09-09T13:00:00Z'), {}],
      // Nothing dates the label but the parcel's own age.
      ['an undated label on a parcel added a day ago', () => ({ ...label(), result: { status: 'pending', current_stage: 'registered', events: [
        { description: 'Shipping label created', stage: 'registered' }] } }), { created_at: '2026-09-09T12:00:00Z' }],
      // A carrier answering without scans it showed before keeps the saved progress at its own cadence (scans_withdrawn).
      ['a fresh label on a parcel that has shown progress', () => label('2026-09-10T11:00:00Z'), { current_stage: 'in_transit' }],
      // Real progress is the carrier's own answer, whatever the label's age.
      ['a carrier that shows progress', () => ({ ...label(), result: { ...label().result, status: 'in_transit', current_stage: 'accepted', events: [
        { time: '2026-09-10T08:00:00Z', description: 'Picked up', stage: 'accepted' }, ...label().result.events!] } }), {}],
    ] as const)('leaves %s to the carrier alone', async (_case, answer, extra) => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(answer());
      universal.mockResolvedValue(journey());
      const result = await router.fetch(ups(extra), false);
      expect(result.sourceCarrierId).toBe('ups');
      expect(result.result).not.toHaveProperty('tracking_provider');
      expect(routingOf(result).partial_checked_at).toBeUndefined();
      expect(universal).not.toHaveBeenCalled();
    });

    it('dates an undated label by the day the parcel was added', async () => {
      fixedPlan('Ship24');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue({ ...label(), result: { status: 'pending', current_stage: 'registered' } });
      universal.mockResolvedValue(journey());
      const result = await router.fetch(ups({ created_at: '2026-09-08T09:00:00Z' }), false);
      expect(result.result).toMatchObject({ tracking_provider: 'Ship24', carrier_answered: true });
    });

    it('keeps the label while no provider shows progress, and asks again six hours later', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(label());
      // One provider holds the label alone, the other does not know the number.
      universal.mockImplementation(async (source: string) => {
        if (source === '17TRACK') throw new NotFoundError('17TRACK');
        return { ...label().result, events: [...label().result.events!, { time: '2026-09-08T10:00:00Z', description: 'Label printed', stage: 'registered' }] };
      });
      const result = await router.fetch(ups(), false);
      expect(result).toMatchObject({ sourceCarrierId: 'ups', result: { current_stage: 'registered' } });
      expect(result.result).not.toHaveProperty('tracking_provider');
      expect(routingOf(result)).toMatchObject({ partial_checked_at: time.toISOString(), failures: { '17TRACK': { kind: 'not_found' } } });
      expect(routingOf(result).preferred_provider).toBeUndefined();
      expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
      for (const [at, asked] of [['2026-09-10T17:59:00Z', []], ['2026-09-10T18:00:00Z', ['Ship24']]] as const) {
        const later = setup(new Date(at));
        later.direct.mockResolvedValue(label());
        later.universal.mockResolvedValue(label().result);
        await later.router.fetch(ups({ carrier_data: { routing: routingOf(result) } }), false);
        expect(later.direct).toHaveBeenCalledOnce();
        // A provider's "not found" still holds for a day.
        expect(later.universal.mock.calls.map(([source]) => source)).toEqual(asked);
      }
    });

    it('asks two providers a round, 17TRACK and Ship24 first, another standing in for one the check can\'t ask', async () => {
      fixedPlan('Track123', '17TRACK', 'Ship24');
      const asked = async (routing: JsonObject = {}, cooling?: string) => {
        const { router, direct, universal, health } = setup();
        direct.mockResolvedValue(label());
        universal.mockResolvedValue(label().result);
        if (cooling) health.acquireTrackingProvider.mockImplementation(async (source: string) => source === cooling
          ? { token: null, retry_at: '2026-09-10T18:00:00Z' } : { token: 'lease', retry_at: '2026-09-10T12:01:30Z' });
        const result = await router.fetch(ups({ carrier_data: { routing: state({ configured_carrier: 'ups', ...routing }) } }), false);
        expect(result).toMatchObject({ sourceCarrierId: 'ups', result: { current_stage: 'registered' } });
        return universal.mock.calls.map(([source]) => source);
      };
      // The two, wherever the carrier's order puts them.
      expect(await asked()).toEqual(['17TRACK', 'Ship24']);
      // One in a cooldown, or waiting out its "not found" for the number: the next provider stands in for it.
      expect(await asked({}, '17TRACK')).toEqual(['Ship24', 'Track123']);
      expect(await asked({ failures: { Ship24: { kind: 'not_found', count: 1, retry_at: '2026-09-11T12:00:00Z' } } }))
        .toEqual(['17TRACK', 'Track123']);
      // The provider that tracks the parcel comes first, and one of the two after it.
      expect(await asked({ preferred_provider: 'Track123', preferred_number: '1Z999AA10123456784' })).toEqual(['Track123', '17TRACK']);
    });

    describe('of a carrier no provider ever showed a move beside', () => {
      // La Poste's own example number; the clocks and wording are invented.
      const poste = (overrides: JsonObject = {}) => ups({ carrier: 'la-poste', tracking_number: '6A12345678910', ...overrides });

      it('asks none, and the carrier on every check', async () => {
        fixedPlan('Ship24', '17TRACK');
        let routing: JsonObject | undefined;
        for (const at of ['2026-09-10T12:00:00Z', '2026-09-10T18:00:00Z', '2026-09-12T12:00:00Z']) {
          const { router, direct, universal } = setup(new Date(at));
          direct.mockResolvedValue(label(undefined, 'la-poste'));
          universal.mockResolvedValue(journey());
          const result = await router.fetch(poste(routing ? { carrier_data: { routing } } : {}), false);
          expect(result).toMatchObject({ sourceCarrierId: 'la-poste', result: { current_stage: 'registered' } });
          expect(result.result).not.toHaveProperty('tracking_provider');
          expect(direct).toHaveBeenCalledOnce();
          expect(universal).not.toHaveBeenCalled();
          routing = routingOf(result);
        }
      });

      it('shows what a provider told the Add sheet, which costs no lookup', async () => {
        fixedPlan('Ship24', '17TRACK');
        const { router, direct, universal } = setup();
        direct.mockResolvedValue(label(undefined, 'la-poste'));
        router.options.takePrefetchedUniversal = vi.fn((source) => source === 'Ship24' ? { ...journey(), discovered_carrier: 'la-poste' } : undefined);
        const result = await router.fetch(poste(), false);
        expect(result.result).toMatchObject({ tracking_provider: 'Ship24', carrier_label_alone: true, current_stage: 'customs' });
        expect(universal).not.toHaveBeenCalled();
      });

      it.each([
        ['a provider\'s history serves', () => ({ carrier_data: { routing: state({ configured_carrier: 'la-poste', preferred_provider: 'Ship24',
          preferred_number: '6A12345678910' }) } })],
        ['a provider served beside its label', () => ({ carrier_data: { routing: state({ configured_carrier: 'la-poste',
          label_rounds: { empty: 0, carrier: 1, providers: 2, served: 'Ship24' } }) } })],
        ['has moved', () => ({ current_stage: 'in_transit' })],
      ] as const)('still asks them for a parcel that %s', async (_case, extra) => {
        fixedPlan('Ship24', '17TRACK');
        const { router, direct, universal } = setup();
        direct.mockResolvedValue(label(undefined, 'la-poste'));
        universal.mockResolvedValue({ ...journey(), discovered_carrier: 'la-poste' });
        const result = await router.fetch(poste(extra()), false);
        expect(universal).toHaveBeenCalled();
        expect(result.result).toMatchObject({ tracking_provider: 'Ship24', carrier_label_alone: true });
      });
    });

    it('asks no provider beside the label of a carrier that writes its timeline ahead', async () => {
      fixedPlan('Ship24');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue({ ...label(), result: { ...label().result, written_ahead: ['2026-09-12T08:00:00Z'] } });
      const result = await router.fetch(ups(), false);
      expect(result).toMatchObject({ sourceCarrierId: 'ups', result: { current_stage: 'registered' } });
      expect(universal).not.toHaveBeenCalled();
      expect(routingOf(result).partial_checked_at).toBeUndefined();
    });

    it('asks again 12 h after a round that adds no scan and a day after a second, and 6 h after a scan', async () => {
      fixedPlan('Ship24');
      let routing: JsonObject | undefined;
      // Whether a check at `at` asks the provider, the carrier answering `carrier` and the provider holding `held`.
      const asks = async (at: string, carrier = label(), held: CarrierResult = label().result) => {
        const check = setup(new Date(at));
        check.direct.mockResolvedValue(carrier);
        check.universal.mockResolvedValue(held);
        const result = await check.router.fetch(ups(routing ? { carrier_data: { routing } } : {}), false);
        expect(result).toMatchObject({ sourceCarrierId: 'ups', result: { current_stage: 'registered' } });
        expect(check.direct).toHaveBeenCalledOnce();
        routing = routingOf(result);
        return check.universal.mock.calls.length > 0;
      };
      const more = (result: CarrierResult, time: string): CarrierResult => ({ ...result,
        events: [...result.events!, { time, description: 'Label updated', stage: 'registered' }] });
      const scanned = { ...label(), result: more(label().result, '2026-09-12T03:00:00Z') };
      expect(await asks('2026-09-10T12:00:00Z')).toBe(true);
      expect(await asks('2026-09-10T18:00:00Z')).toBe(false);
      expect(await asks('2026-09-11T00:00:00Z')).toBe(true);
      expect(await asks('2026-09-11T23:59:00Z')).toBe(false);
      expect(await asks('2026-09-12T00:00:00Z')).toBe(true);
      // The carrier's own scan brings the 6 h back.
      expect(await asks('2026-09-12T05:59:00Z', scanned)).toBe(false);
      expect(await asks('2026-09-12T06:00:00Z', scanned)).toBe(true);
      expect(await asks('2026-09-12T12:00:00Z', scanned)).toBe(true);
      expect(await asks('2026-09-12T23:59:00Z', scanned)).toBe(false);
      // So does a scan a provider adds, though it shows no progress.
      expect(await asks('2026-09-13T00:00:00Z', scanned, more(scanned.result, '2026-09-12T20:00:00Z'))).toBe(true);
      expect(await asks('2026-09-13T06:00:00Z', scanned)).toBe(true);
      expect(routing).toMatchObject({ partial_checked_at: '2026-09-13T06:00:00.000Z', label_rounds: { empty: 1 } });
    });

    it('leaves a round the serving provider sat out in its cooldown uncounted, and asks again once it is free', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal, health } = setup();
      direct.mockResolvedValue(label());
      // Ship24 served the legs before the carrier's; it is in a cooldown, and 17TRACK holds the label alone.
      health.acquireTrackingProvider.mockImplementation(async (source: string) => source === 'Ship24'
        ? { token: null, retry_at: '2026-09-10T12:30:00Z' } : { token: 'lease', retry_at: '2026-09-10T12:01:30Z' });
      universal.mockResolvedValue(label().result);
      const result = await router.fetch(ups({ carrier_data: { routing: state({ configured_carrier: 'ups', preferred_provider: 'Ship24' }) } }), false);
      expect(result).toMatchObject({ sourceCarrierId: 'ups', result: { current_stage: 'registered' } });
      expect(universal.mock.calls.map(([source]) => source)).toEqual(['17TRACK']);
      const routing = routingOf(result);
      expect(routing).toMatchObject({ partial_checked_at: '2026-09-10T06:30:00.000Z', failures: { Ship24: { kind: 'rate_limited' } } });
      expect(routing.label_rounds).toBeUndefined();
      for (const [at, asked] of [['2026-09-10T12:29:00Z', []], ['2026-09-10T12:30:00Z', ['Ship24', '17TRACK']]] as const) {
        const later = setup(new Date(at));
        later.direct.mockResolvedValue(label());
        later.universal.mockResolvedValue(label().result);
        await later.router.fetch(ups({ carrier_data: { routing } }), false);
        expect(later.universal.mock.calls.map(([source]) => source)).toEqual(asked);
      }
    });

    it('leaves a round the serving provider sat out while another check held it uncounted, keeping no rest', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal, health } = setup();
      direct.mockResolvedValue(label());
      // Another check's call holds Ship24 for longer than this one can wait, and 17TRACK holds the label alone.
      health.acquireTrackingProvider.mockImplementation(async (source: string) => source === 'Ship24'
        ? { token: null, retry_at: '2026-09-10T12:01:30Z', held: true } : { token: 'lease', retry_at: '2026-09-10T12:01:30Z' });
      universal.mockResolvedValue(label().result);
      const result = await router.fetch(ups({ carrier_data: { routing: state({ configured_carrier: 'ups', preferred_provider: 'Ship24' }) } }), false);
      expect(universal.mock.calls.map(([source]) => source)).toEqual(['17TRACK']);
      const routing = routingOf(result);
      expect(routing.partial_checked_at).toBe('2026-09-10T06:01:30.000Z');
      expect(routing.failures).not.toHaveProperty('Ship24');
      expect(routing.label_rounds).toBeUndefined();
    });

    it.each([
      ['is behind the label', { ...journey(), events: [{ time: '2026-09-05T09:00:00Z', description: 'Departed facility', stage: 'in_transit' },
        { time: '2026-09-04T09:00:00Z', description: 'Picked up', stage: 'accepted' }] }],
      ['names another carrier', { ...journey(), discovered_carrier: 'fedex' }],
    ] as const)('keeps the label beside a provider\'s progress that %s', async (_case, answer) => {
      fixedPlan('Ship24');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(label());
      universal.mockResolvedValue(answer);
      const result = await router.fetch(ups(), false);
      expect(result).toMatchObject({ sourceCarrierId: 'ups', result: { routing: { partial_checked_at: time.toISOString() } } });
      expect(result.result).not.toHaveProperty('tracking_provider');
    });

    it.each([
      ['a delivery partner\'s own number', { carrier_data: { original_carrier: 'ups', original_tracking_number: '1Z999AA10123456784',
        active_tracking_carrier: 'dhl', active_tracking_number: 'PARTNER1234' } }, 'dhl'],
      ['a delivery partner under the same number', {}, 'dhl'],
    ] as const)('leaves a label alone from %s to the delivery partner', async (_case, extra, partner) => {
      fixedPlan('Ship24');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(label(undefined, partner));
      universal.mockResolvedValue(journey());
      const result = await router.fetch(ups(extra), false);
      expect(result.sourceCarrierId).toBe(partner);
      expect(universal).not.toHaveBeenCalled();
    });

    describe('a number detection also lists Cainiao for', () => {
      // A GoFo number in the shape detection lists Cainiao and GoFo for.
      const gofo = () => parcel({ carrier: 'gofo', tracking_number: 'GFUS01000000000001' });
      const cainiao = (result: CarrierResult): RoutedResult => ({ sourceCarrierId: 'aliexpress', swissPostReady: null, handoffFallbackErrorType: null, result });

      it('asks Cainiao before the providers, and files the parcel under it once it shows movement', async () => {
        fixedPlan('Ship24');
        const { router, direct, universal } = setup();
        direct.mockImplementation(async (_parcel, carrier) => carrier === 'gofo' ? label(undefined, 'gofo') : cainiao(journey()));
        const result = await router.fetch(gofo(), false);
        expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['gofo', 'aliexpress']);
        expect(result).toMatchObject({ sourceCarrierId: 'aliexpress', correction: { carrier: 'aliexpress' } });
        expect(routingOf(result)).toMatchObject({ configured_carrier: 'aliexpress', confirmed_carrier: 'aliexpress' });
        expect(universal).not.toHaveBeenCalled();
      });

      it('serves Cainiao\'s leg before the filed carrier it names as its delivery partner, which stays filed', async () => {
        fixedPlan('Ship24');
        const { router, direct, universal } = setup();
        const leg = { ...journey(), discovered_carrier: undefined, delivery_carrier: 'gofo', delivery_tracking_number: 'GFUS01000000000001' };
        direct.mockImplementation(async (_parcel, carrier) => carrier === 'gofo' ? label(undefined, 'gofo') : cainiao(leg));
        const result = await router.fetch(gofo(), false);
        expect(result.sourceCarrierId).toBe('aliexpress');
        expect(result).not.toHaveProperty('correction');
        expect(routingOf(result)).toMatchObject({ configured_carrier: 'gofo', confirmed_carrier: 'gofo' });
        expect(universal).not.toHaveBeenCalled();
      });

      it.each([
        ['holds a label of its own', () => cainiao({ ...label().result })],
        ['does not know the number', () => { throw new NotFoundError('aliexpress'); }],
      ] as const)('leaves the rest to the providers when Cainiao %s', async (_case, answer) => {
        fixedPlan('Ship24');
        const { router, direct, universal } = setup();
        direct.mockImplementation(async (_parcel, carrier) => carrier === 'uniuni' ? label(undefined, 'uniuni') : answer());
        universal.mockResolvedValue({ ...journey(), discovered_carrier: 'uniuni' });
        // Synthetic, in UniUni's UUSC shape.
        const result = await router.fetch(ups({ carrier: 'uniuni', tracking_number: 'UUSC000000000001' }), false);
        expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['uniuni', 'aliexpress']);
        expect(result.result).toMatchObject({ tracking_provider: 'Ship24', carrier_answered: true });
        expect(routingOf(result)).toMatchObject({ configured_carrier: 'uniuni', confirmed_carrier: 'uniuni' });
        expect(universal).toHaveBeenCalledOnce();
      });

      it('asks Cainiao, and no provider after it, beside the label of a carrier no provider ever showed a move beside', async () => {
        fixedPlan('Ship24');
        const { router, direct, universal } = setup();
        direct.mockImplementation(async (_parcel, carrier) => {
          if (carrier === 'correios-br') return label(undefined, 'correios-br');
          throw new NotFoundError('aliexpress');
        });
        // Synthetic, in the shape of Correios' numbers for Cainiao's parcels.
        const result = await router.fetch(parcel({ carrier: 'correios-br', tracking_number: 'NN000000014BR' }), false);
        expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['correios-br', 'aliexpress']);
        expect(result).toMatchObject({ sourceCarrierId: 'correios-br', result: { current_stage: 'registered' } });
        expect(universal).not.toHaveBeenCalled();
      });

      it('asks the providers beside GOFO\'s label, where Ship24 showed its partner\'s leg', async () => {
        fixedPlan('Ship24');
        const { router, direct, universal } = setup();
        direct.mockImplementation(async (_parcel, carrier) => {
          if (carrier === 'gofo') return label(undefined, 'gofo');
          throw new NotFoundError('aliexpress');
        });
        universal.mockResolvedValue({ ...journey(), discovered_carrier: 'gofo' });
        const result = await router.fetch(gofo(), false);
        expect(result.result).toMatchObject({ tracking_provider: 'Ship24', carrier_label_alone: true });
      });

      describe('filed under no carrier', () => {
        const unfiled = (overrides: JsonObject = {}) => parcel({ tracking_number: 'GFUS01000000000001', ...overrides });

        it('files it under GoFo on GoFo\'s label alone while nothing else answers', async () => {
          fixedPlan('Ship24');
          const { router, direct, universal } = setup();
          direct.mockResolvedValue(label(undefined, 'gofo'));
          universal.mockRejectedValue(new NoHistoryError('Ship24'));
          const result = await router.fetch(unfiled(), false);
          expect(result).toMatchObject({ sourceCarrierId: 'gofo', correction: { carrier: 'gofo' } });
          expect(routingOf(result)).toMatchObject({ configured_carrier: 'gofo', confirmed_carrier: 'gofo' });
        });

        it('files it under GoFo, its label set aside, once a provider\'s journey names GoFo among other legs', async () => {
          fixedPlan('Ship24');
          const { router, direct, universal } = setup();
          direct.mockImplementation(async (_parcel, carrier) => {
            if (carrier === 'gofo') return label(undefined, 'gofo');
            throw new NotFoundError(carrier);
          });
          universal.mockResolvedValue({ ...journey(), discovered_carrier: 'gofo', reported_carriers: ['GoFo Express', 'YunExpress'] });
          const result = await router.fetch(unfiled({ current_stage: 'in_transit',
            carrier_data: { routing: state({ last_event_at: '2026-09-09T09:00:00Z' }) } }), false);
          expect(result.result.tracking_provider).toBe('Ship24');
          expect(result.correction).toMatchObject({ carrier: 'gofo' });
          expect(routingOf(result)).toMatchObject({ configured_carrier: 'gofo', set_aside: { gofo: { reason: 'no_movement' } } });
        });
      });
    });

    describe('a number whose carrier knows nothing of it yet, detection naming Cainiao as an origin', () => {
      // Synthetic numbers in J&T Mexico's JMX and UniUni's UUSC shapes: detection names those carriers, Cainiao as an origin.
      const jtmx = (overrides: JsonObject = {}) => parcel({ carrier: 'j-and-t-mx', tracking_number: 'JMX000000000001', phone_digits: '1234', ...overrides });
      const cainiao = (extra: CarrierResult = {}): RoutedResult => ({ sourceCarrierId: 'aliexpress', swissPostReady: null, handoffFallbackErrorType: null,
        result: { status: 'in_transit', current_stage: 'in_transit', last_update: '2026-09-10T09:00:00Z', destination_country_name: 'Mexico', events: [
          { time: '2026-09-10T09:00:00Z', description: 'Departed from the sorting center', stage: 'in_transit' },
          { time: '2026-09-08T10:00:00Z', description: 'Received by the sorting center', stage: 'accepted' },
        ], ...extra } });
      const cainiaoLabel = () => cainiao({ status: 'pending', current_stage: 'registered', last_update: '2026-09-09T10:00:00Z',
        events: [{ time: '2026-09-09T10:00:00Z', description: 'Order created', stage: 'registered' }] });
      // 360Lion, JMX's other origin, does not know the number.
      const answers = (issuer: () => RoutedResult, origin: () => RoutedResult) => async (_parcel: JsonObject, carrier: string) => {
        if (carrier === '360lion') throw new NotFoundError(carrier);
        return carrier === 'aliexpress' ? origin() : issuer();
      };
      const nothing = (): RoutedResult => { throw new NoHistoryError('j-and-t-mx'); };
      const asked = (direct: ReturnType<typeof setup>['direct']) => direct.mock.calls.map(([, carrier]) => carrier);

      it.each([
        ['finds no history for it', nothing],
        ['shows nothing without the phone digits the reader did not give', (): RoutedResult => {
          throw new InputRequiredError('j-and-t-mx', 'phoneDigits', 'Phone digits'); }],
      ] as const)('asks Cainiao before the providers when J&T Mexico %s, and serves its leg with J&T Mexico still filed', async (_case, issuer) => {
        fixedPlan('Ship24');
        const { router, direct, universal } = setup();
        direct.mockImplementation(answers(issuer, () => cainiao()));
        const result = await router.fetch(jtmx(), false);
        expect(asked(direct)).toEqual(['j-and-t-mx', 'aliexpress']);
        expect(result.sourceCarrierId).toBe('aliexpress');
        expect(result).not.toHaveProperty('correction');
        expect(result.result).toMatchObject({ active_tracking_carrier: 'aliexpress' });
        expect(routingOf(result)).toMatchObject({ configured_carrier: 'j-and-t-mx' });
        expect(routingOf(result).confirmed_carrier).toBeUndefined();
        expect(universal).not.toHaveBeenCalled();
      });

      it('keeps J&T Mexico filed when Cainiao names no destination', async () => {
        fixedPlan('Ship24');
        const { router, direct } = setup();
        direct.mockImplementation(answers(nothing, () => cainiao({ destination_country_name: undefined })));
        const result = await router.fetch(jtmx(), false);
        expect(result.sourceCarrierId).toBe('aliexpress');
        expect(result).not.toHaveProperty('correction');
        expect(routingOf(result)).toMatchObject({ configured_carrier: 'j-and-t-mx' });
      });

      it('asks Cainiao when UniUni does not find a UUSC parcel it has not received, UniUni still filed', async () => {
        fixedPlan('Ship24');
        const { router, direct, universal } = setup();
        direct.mockImplementation(async (_parcel, carrier) => {
          if (carrier === 'aliexpress') return cainiao({ destination_country_name: 'United States' });
          throw new NotFoundError(carrier);
        });
        const result = await router.fetch(parcel({ carrier: 'uniuni', tracking_number: 'UUSC000000000001' }), false);
        expect(asked(direct)).toEqual(['uniuni', 'aliexpress']);
        expect(result.sourceCarrierId).toBe('aliexpress');
        expect(result).not.toHaveProperty('correction');
        expect(routingOf(result)).toMatchObject({ configured_carrier: 'uniuni' });
        expect(universal).not.toHaveBeenCalled();
      });

      it.each([
        ['does not know the number', (): RoutedResult => { throw new NotFoundError('aliexpress'); }],
        ['holds a label of its own', cainiaoLabel],
      ] as const)('leaves the parcel to the providers when Cainiao %s', async (_case, origin) => {
        fixedPlan('Ship24');
        const { router, direct, universal } = setup();
        direct.mockImplementation(answers(nothing, origin));
        const result = await router.fetch(jtmx(), false);
        expect(asked(direct)).toEqual(['j-and-t-mx', 'aliexpress', '360lion']);
        expect(result.result.tracking_provider).toBe('Ship24');
        expect(routingOf(result)).toMatchObject({ configured_carrier: 'j-and-t-mx' });
        expect(universal).toHaveBeenCalledOnce();
      });

      it.each([
        [1, '11:15', false], [1, '10:59', true], [2, '06:15', false], [2, '05:59', true],
      ] as const)('asks Cainiao again only an hour after it set an answer aside, then 6 h (%i set aside at %s: asked %s)', async (count, at, again) => {
        fixedPlan('Ship24');
        const { router, direct } = setup();
        direct.mockImplementation(answers(nothing, () => cainiao()));
        await router.fetch(jtmx({ carrier_data: { routing: state({ configured_carrier: 'j-and-t-mx',
          set_aside: { aliexpress: { reason: 'no_movement', checked_at: `2026-09-10T${at}:00Z`, count } } }) } }), false);
        expect(asked(direct).includes('aliexpress')).toBe(again);
      });

      it('leaves a parcel a provider\'s history serves to the providers', async () => {
        fixedPlan('Ship24');
        const { router, direct, universal } = setup();
        direct.mockImplementation(answers(nothing, () => cainiao()));
        const result = await router.fetch(jtmx({ carrier_data: { tracking_provider: 'Ship24',
          routing: state({ configured_carrier: 'j-and-t-mx' }) } }), false);
        expect(asked(direct)).toEqual(['j-and-t-mx']);
        expect(result.result.tracking_provider).toBe('Ship24');
        expect(universal).toHaveBeenCalledOnce();
      });

      it.each([
        ['Peek no longer asks', { tracking_provider: 'A provider Peek left' }, {}],
        ['finds the parcel no more', { tracking_provider: 'Ship24' }, { Ship24: { kind: 'not_found', count: 1, retry_at: '2026-09-10T18:00:00Z' } }],
      ])('asks Cainiao when the history the parcel shows is from a provider that %s', async (_case, shown, failures) => {
        fixedPlan('Ship24');
        const { router, direct, universal } = setup();
        direct.mockImplementation(answers(nothing, () => cainiao()));
        const result = await router.fetch(jtmx({ carrier_data: { ...shown,
          routing: state({ configured_carrier: 'j-and-t-mx', failures }) } }), false);
        expect(asked(direct)).toEqual(['j-and-t-mx', 'aliexpress']);
        expect(result.sourceCarrierId).toBe('aliexpress');
        expect(routingOf(result)).toMatchObject({ configured_carrier: 'j-and-t-mx' });
        expect(universal).not.toHaveBeenCalled();
      });

      it('serves J&T Mexico\'s own scans once it answers, without asking Cainiao', async () => {
        fixedPlan('Ship24');
        const { router, direct, universal } = setup();
        direct.mockResolvedValue({ ...directValue('j-and-t-mx') });
        const result = await router.fetch(jtmx({ carrier_data: { active_tracking_carrier: 'aliexpress', routing: state({ configured_carrier: 'j-and-t-mx',
          failures: { 'j-and-t-mx': { kind: 'no_history', count: 2, retry_at: '2026-09-10T11:00:00Z' } } }) } }), false);
        expect(asked(direct)).toEqual(['j-and-t-mx']);
        expect(result.sourceCarrierId).toBe('j-and-t-mx');
        expect(universal).not.toHaveBeenCalled();
      });

      it('asks 360Lion after Cainiao for a waybill detection names both origins of, and serves its leg with J&T Mexico still filed', async () => {
        fixedPlan('Ship24');
        const { router, direct, universal } = setup();
        direct.mockImplementation(async (_parcel, carrier) => {
          if (carrier === '360lion') return { ...cainiao(), sourceCarrierId: '360lion' };
          if (carrier === 'aliexpress') throw new NotFoundError(carrier);
          return nothing();
        });
        const result = await router.fetch(jtmx(), false);
        expect(asked(direct)).toEqual(['j-and-t-mx', 'aliexpress', '360lion']);
        expect(result.sourceCarrierId).toBe('360lion');
        expect(result).not.toHaveProperty('correction');
        expect(routingOf(result)).toMatchObject({ configured_carrier: 'j-and-t-mx' });
        expect(universal).not.toHaveBeenCalled();
      });

      it('leaves 360Lion out when Cainiao answers, or for a while after its answer was set aside', async () => {
        fixedPlan('Ship24');
        const { router, direct } = setup();
        direct.mockImplementation(answers(nothing, () => cainiao()));
        await router.fetch(jtmx(), false);
        expect(asked(direct)).toEqual(['j-and-t-mx', 'aliexpress']);
        direct.mockReset().mockImplementation(async (_parcel, carrier) => { throw new NotFoundError(carrier); });
        await router.fetch(jtmx({ carrier_data: { routing: state({ configured_carrier: 'j-and-t-mx',
          set_aside: { '360lion': { reason: 'no_movement', checked_at: '2026-09-10T11:15:00Z', count: 1 } } }) } }), false);
        expect(asked(direct)).toEqual(['j-and-t-mx', 'aliexpress']);
      });

      it('asks SXW Express when Aramex New Zealand does not know its MX label, with Aramex New Zealand still filed', async () => {
        fixedPlan('Ship24');
        // Named here, so the test holds whether or not the installed release's detection names it.
        const detection = scraper.detectCarrierMatch('MX9999999980');
        expect(detection).toMatchObject({ carrier: 'aramex-nz', confidence: 'high' });
        vi.spyOn(scraper, 'detectCarrierMatch').mockReturnValue({ ...detection, origins: ['sxw-express'] });
        const { router, direct, universal } = setup();
        direct.mockImplementation(async (_parcel, carrier) => {
          if (carrier === 'sxw-express') return { ...cainiao({ destination_country_name: 'New Zealand' }), sourceCarrierId: 'sxw-express' };
          throw new NotFoundError(carrier);
        });
        const result = await router.fetch(parcel({ carrier: 'aramex-nz', tracking_number: 'MX9999999980' }), false);
        expect(asked(direct)).toEqual(['aramex-nz', 'sxw-express']);
        expect(result.sourceCarrierId).toBe('sxw-express');
        expect(result).not.toHaveProperty('correction');
        expect(routingOf(result)).toMatchObject({ configured_carrier: 'aramex-nz' });
        expect(universal).not.toHaveBeenCalled();
      });

      it('asks 4PX when Singapore Post does not know an item of its line, with Singapore Post still filed', async () => {
        fixedPlan('Ship24');
        // Named here, so the test holds whether or not the installed release's detection names it.
        const detection = scraper.detectCarrierMatch('LT999999995SG');
        expect(detection).toMatchObject({ carrier: 'singapore-post', confidence: 'high' });
        vi.spyOn(scraper, 'detectCarrierMatch').mockReturnValue({ ...detection, origins: ['four-px'] });
        const { router, direct, universal } = setup();
        direct.mockImplementation(async (_parcel, carrier) => {
          if (carrier === 'four-px') return { ...cainiao({ destination_country_name: 'India' }), sourceCarrierId: 'four-px' };
          throw new NotFoundError(carrier);
        });
        const result = await router.fetch(parcel({ carrier: 'singapore-post', tracking_number: 'LT999999995SG' }), false);
        expect(asked(direct)).toEqual(['singapore-post', 'four-px']);
        expect(result.sourceCarrierId).toBe('four-px');
        expect(result).not.toHaveProperty('correction');
        expect(routingOf(result)).toMatchObject({ configured_carrier: 'singapore-post' });
        expect(universal).not.toHaveBeenCalled();
      });

      describe('a DHL item to Italy that 4PX follows, whose post Peek can ask', () => {
        // A made-up item number with a passing check digit.
        const NUMBER = 'CM999999995DE';
        const item = (overrides: JsonObject = {}) => parcel({ carrier: 'dhl', tracking_number: NUMBER, created_at: '2026-09-07T09:00:00Z', ...overrides });
        const leg = (extra: CarrierResult = {}): RoutedResult => ({ ...cainiao({ destination_country_name: 'Italy', ...extra }), sourceCarrierId: 'four-px' });
        const registered = (): RoutedResult => ({ sourceCarrierId: 'dhl', swissPostReady: null, handoffFallbackErrorType: null,
          result: { status: 'pending', current_stage: 'registered', last_update: '2026-09-07T10:00:00Z',
            events: [{ time: '2026-09-07T10:00:00Z', description: 'Shipping information received', stage: 'registered' }] } });
        const unknown = (): RoutedResult => { throw new NotFoundError('dhl'); };
        async function check(own: () => RoutedResult, theirs: RoutedResult, input = item(), now?: Date) {
          fixedPlan('Ship24');
          const detection = scraper.detectCarrierMatch(NUMBER);
          expect(detection).toMatchObject({ carrier: 'dhl', confidence: 'high' });
          vi.spyOn(scraper, 'detectCarrierMatch').mockReturnValue({ ...detection, origins: ['four-px'] });
          const { router, direct, universal } = setup(now);
          direct.mockImplementation(async (_parcel, carrier) => carrier === 'four-px' ? theirs : own());
          const result = await router.fetch(input, false);
          expect(asked(direct)).toEqual(['dhl', 'four-px']);
          expect(result.sourceCarrierId).toBe('four-px');
          expect(universal).not.toHaveBeenCalled();
          vi.restoreAllMocks();
          return result;
        }

        it('stays DHL\'s beside DHL\'s own label, on the next check too', async () => {
          expect(scraper.deliveryHandoff('four-px', NUMBER, leg().result)).toMatchObject({ carrier: 'poste-italiane', number: NUMBER, basis: 'destination' });
          const first = await check(registered, leg());
          const next = await check(registered, leg(), item({ current_stage: 'in_transit',
            carrier_data: { active_tracking_carrier: 'four-px', routing: routingOf(first) } }), new Date('2026-09-10T18:00:00Z'));
          for (const result of [first, next]) {
            expect(result).not.toHaveProperty('correction');
            expect(routingOf(result)).toMatchObject({ configured_carrier: 'dhl' });
            expect(routingOf(result).confirmed_carrier).not.toBe('four-px');
          }
        });

        it.each([
          ['DHL does not know it', unknown, {}],
          ['4PX gives another number for the last leg', registered, { delivery_tracking_number: 'RR999999995IT' }],
          ['4PX\'s scans name the carrier of the last leg', registered, { delivery_carrier: 'poste-italiane', delivery_carrier_source: 'scans' }],
          ['a scan links to the carrier of the last leg', registered,
            { events: [{ time: '2026-09-10T09:00:00Z', description: 'Handed over: https://www.poste.it/cerca', stage: 'in_transit' }] }],
        ] as [string, () => RoutedResult, CarrierResult][])('is filed under 4PX when %s', async (_case, own, extra) => {
          expect(await check(own, leg(extra))).toMatchObject({ correction: { carrier: 'four-px' } });
        });
      });

      describe('an Australia Post article Lingdong flies over', () => {
        // A made-up article id with a passing check digit.
        const NUMBER = '39BRK999999999000000002';
        const article = (overrides: JsonObject = {}) => parcel({ carrier: 'australia-post', tracking_number: NUMBER, created_at: '2026-09-07T09:00:00Z', ...overrides });
        const lingdong = (extra: CarrierResult = {}): RoutedResult => ({ ...cainiao({ destination_country_name: 'Australia', ...extra }), sourceCarrierId: 'lingdong' });
        const registered = (extra: CarrierResult = {}): RoutedResult => ({ sourceCarrierId: 'australia-post', swissPostReady: null, handoffFallbackErrorType: null,
          result: { status: 'pending', current_stage: 'registered', last_update: '2026-09-07T10:00:00Z',
            events: [{ time: '2026-09-07T10:00:00Z', description: 'Shipping information received', stage: 'registered' }], ...extra } });
        const named = () => {
          const detection = scraper.detectCarrierMatch(NUMBER);
          expect(detection).toMatchObject({ carrier: 'australia-post', confidence: 'high' });
          vi.spyOn(scraper, 'detectCarrierMatch').mockReturnValue({ ...detection, origins: ['lingdong'] });
        };

        it.each([
          ['does not know it', (): RoutedResult => { throw new NotFoundError('australia-post'); }],
          ['shows its label alone', registered],
        ] as const)('is followed with Lingdong while Australia Post %s, Australia Post still filed and asked first', async (_case, own) => {
          fixedPlan('Ship24');
          named();
          const { router, direct, universal } = setup();
          direct.mockImplementation(async (_parcel, carrier) => carrier === 'lingdong' ? lingdong() : own());
          const result = await router.fetch(article(), false);
          expect(asked(direct)).toEqual(['australia-post', 'lingdong']);
          expect(result).toMatchObject({ sourceCarrierId: 'lingdong', result: { current_stage: 'in_transit' } });
          expect(result).not.toHaveProperty('correction');
          expect(routingOf(result)).toMatchObject({ configured_carrier: 'australia-post' });
          expect(routingOf(result).confirmed_carrier).not.toBe('lingdong');
          expect(universal).not.toHaveBeenCalled();
          // The next check asks both again, and Australia Post's own scans serve once it has them.
          const next = setup(new Date('2026-09-10T18:00:00Z'));
          next.direct.mockImplementation(async (_parcel, carrier) => carrier === 'lingdong' ? lingdong() : own());
          const input = article({ current_stage: 'in_transit', carrier_data: { active_tracking_carrier: 'lingdong', routing: routingOf(result) } });
          expect((await next.router.fetch(input, false)).sourceCarrierId).toBe('lingdong');
          expect(asked(next.direct)).toEqual(['australia-post', 'lingdong']);
          const last = setup(new Date('2026-09-10T18:00:00Z'));
          last.direct.mockResolvedValue({ ...directValue('australia-post') });
          expect((await last.router.fetch(input, false)).sourceCarrierId).toBe('australia-post');
          expect(asked(last.direct)).toEqual(['australia-post']);
        });

        it('keeps Australia Post filed once Lingdong names it for the last leg', async () => {
          fixedPlan('Ship24');
          named();
          const { router, direct } = setup();
          direct.mockImplementation(async (_parcel, carrier) => carrier === 'lingdong'
            ? lingdong({ delivery_carrier: 'australia-post', delivery_tracking_number: NUMBER }) : registered());
          const result = await router.fetch(article(), false);
          expect(result.sourceCarrierId).toBe('lingdong');
          expect(result).not.toHaveProperty('correction');
          expect(routingOf(result)).toMatchObject({ configured_carrier: 'australia-post' });
        });

        it('leaves the label to the providers when Lingdong does not know it, and asks Lingdong nothing beside a partial history', async () => {
          fixedPlan('Ship24');
          named();
          const missed = setup();
          missed.direct.mockImplementation(async (_parcel, carrier) => { if (carrier === 'lingdong') throw new NotFoundError(carrier); return registered(); });
          await missed.router.fetch(article(), false);
          expect(asked(missed.direct)).toEqual(['australia-post', 'lingdong']);
          expect(missed.universal).toHaveBeenCalledOnce();
          const partial = setup();
          partial.direct.mockResolvedValue({ ...directValue('australia-post'), result: { ...directValue('australia-post').result, history_truncated: true } });
          await partial.router.fetch(article(), false);
          expect(asked(partial.direct)).toEqual(['australia-post']);
        });
      });

      it('asks no Cainiao for a number detection names it no origin of', async () => {
        fixedPlan('Ship24');
        const { router, direct } = setup();
        direct.mockImplementation(async (_parcel, carrier) => { throw new NoHistoryError(carrier); });
        await router.fetch(parcel({ carrier: 'ups', tracking_number: '1Z999AA10123456784' }), false);
        expect(asked(direct)).not.toContain('aliexpress');
      });
    });
  });
  describe('China Post partial history backfills', () => {
    const input = (extra: JsonObject = {}) => parcel({ carrier: 'china-post', tracking_number: 'ZA00000000001', current_stage: 'in_transit', ...extra });
    const preview = (local = false): RoutedResult => ({ ...directValue('china-post'), result: {
      ...history(), history_truncated: true, ...(local ? { last_update: null, last_update_local: '2026-09-10T11:00:00' } : {}),
      events: [{ ...(local ? { local_time: '2026-09-10T11:00:00' } : { time: '2026-09-10T11:00:00Z' }),
        description: 'In transit', stage: 'in_transit', location: 'Synthetic hub', provider_code: 'MOVING' }],
    } });
    const full = (): CarrierResult => ({ ...history(), events: [...history().events!,
      { time: '2026-09-09T08:00:00Z', description: 'Collected', stage: 'accepted' }] });
    async function saved(local = false): Promise<JsonObject> {
      fixedPlan('Ship24');
      const first = setup();
      first.direct.mockResolvedValue(preview(local));
      first.universal.mockResolvedValue(full());
      const value = await first.router.fetch(input(), true);
      expect(value.result.routing).toMatchObject({ partial_history: { provider: 'Ship24', checked_at: time.toISOString() } });
      expect((value.result.routing as JsonObject).direct_retry_at).toBeUndefined();
      return { ...input(), carrier_data: value.result };
    }

    it.each([false, true])('keeps saved fuller history after a fresh identical preview (local clocks: %s)', async local => {
      let filed = await saved(local);
      for (const at of ['12:15', '12:45', '14:45']) {
        const next = setup(new Date(`2026-09-10T${at}:00Z`));
        next.direct.mockResolvedValue(preview(local));
        const value = await next.router.fetch(filed, true);
        expect(next.direct).toHaveBeenCalledOnce();
        expect(next.universal).not.toHaveBeenCalled();
        expect(next.health.acquireTrackingProvider).not.toHaveBeenCalled();
        expect(value).toMatchObject({ sourceCarrierId: 'china-post', preserveHistory: true,
          result: { history_truncated: true, routing: { partial_history: { checked_at: time.toISOString() } } } });
        // The sync retains the saved provider result and persists only the fresh route.
        filed = { ...filed, carrier_data: { ...filed.carrier_data as JsonObject, routing: value.result.routing } };
      }
      const due = setup(new Date('2026-09-10T15:00:00Z'));
      due.direct.mockResolvedValue(preview(local));
      due.universal.mockResolvedValue(full());
      expect(await due.router.fetch(filed, true)).not.toHaveProperty('preserveHistory');
      expect(due.universal).toHaveBeenCalledOnce();
    });

    it('keeps saved fuller history while the parcel shows China Post\'s own newer summary', async () => {
      const filed = await saved();
      delete (filed.carrier_data as JsonObject).tracking_provider;
      const next = setup(new Date('2026-09-10T12:15:00Z'));
      next.direct.mockResolvedValue(preview());
      const value = await next.router.fetch(filed, true);
      expect(next.universal).not.toHaveBeenCalled();
      expect(value).toMatchObject({ sourceCarrierId: 'china-post', preserveHistory: true });
    });

    it.each(['time', 'description', 'location', 'provider_code'] as const)('backfills a changed %s even with the same scan count and stage', async field => {
      const filed = await saved();
      const next = setup(new Date('2026-09-10T12:15:00Z'));
      const changed = preview();
      changed.result.events![0]![field] = field === 'time' ? '2026-09-10T11:01:00Z' : 'Changed';
      next.direct.mockResolvedValue(changed);
      next.universal.mockResolvedValue(full());
      expect(await next.router.fetch(filed, true)).not.toHaveProperty('preserveHistory');
      expect(next.universal).toHaveBeenCalledOnce();
    });

    it('keeps saved fuller history across a scraper release that leaves the preview the same', async () => {
      const filed = await saved();
      ((filed.carrier_data as JsonObject).routing as JsonObject).rules = 'older';
      const next = setup(new Date('2026-09-10T12:15:00Z'));
      next.direct.mockResolvedValue(preview());
      expect(await next.router.fetch(filed, true)).toMatchObject({ sourceCarrierId: 'china-post', preserveHistory: true });
      expect(next.universal).not.toHaveBeenCalled();
    });

    it.each(['manual', 'number', 'postcode', 'provider', 'stage', 'future clock'] as const)('does not reuse after a changed %s', async change => {
      const filed = await saved();
      const data = filed.carrier_data as JsonObject;
      const routing = data.routing as JsonObject;
      if (change === 'number') filed.tracking_number = 'ZA00000000002';
      if (change === 'postcode') filed.dpd_postcode = '00000';
      if (change === 'provider') data.tracking_provider = '17TRACK';
      if (change === 'stage') filed.current_stage = 'out_for_delivery';
      if (change === 'future clock') (routing.partial_history as JsonObject).checked_at = '2026-09-10T14:00:00Z';
      const next = setup(new Date('2026-09-10T12:15:00Z'));
      next.direct.mockResolvedValue(preview());
      next.universal.mockResolvedValue(full());
      expect(await next.router.fetch(filed, change !== 'manual')).not.toHaveProperty('preserveHistory');
      expect(next.universal).toHaveBeenCalledOnce();
    });

    it('uses the normal fallback when the carrier fails, and forgets the earlier preview', async () => {
      const filed = await saved();
      const next = setup(new Date('2026-09-10T12:15:00Z'));
      next.direct.mockRejectedValue(new ChallengeError('china-post'));
      next.universal.mockResolvedValue(full());
      const value = await next.router.fetch(filed, true);
      expect(next.universal).toHaveBeenCalledOnce();
      expect(value.result.routing).not.toHaveProperty('partial_history');
    });

    it('keeps complete direct answers without fetching or retaining the provider result', async () => {
      const filed = await saved();
      const next = setup(new Date('2026-09-10T12:15:00Z'));
      next.direct.mockResolvedValue({ ...directValue('china-post'), result: full() });
      const value = await next.router.fetch(filed, true);
      expect(next.universal).not.toHaveBeenCalled();
      expect(value).not.toHaveProperty('preserveHistory');
      expect(value.result).not.toHaveProperty('tracking_provider');
    });

    it('tells of the carrier\'s own answer before it asks a provider for the rest, and of no complete answer', async () => {
      fixedPlan('Ship24');
      const goesOn = vi.fn();
      const partly = setup(time, { goesOn });
      partly.direct.mockResolvedValue(preview());
      partly.universal.mockImplementation(async () => { expect(goesOn).toHaveBeenCalledOnce(); return full(); });
      await partly.router.fetch(input({ current_stage: 'pending' }), false);
      expect(partly.universal).toHaveBeenCalledOnce();
      expect(goesOn).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ events: preview().result.events }), 'china-post');
      goesOn.mockClear();
      const whole = setup(time, { goesOn });
      whole.direct.mockResolvedValue({ ...directValue('china-post'), result: full() });
      await whole.router.fetch(input({ current_stage: 'pending' }), false);
      expect(goesOn).not.toHaveBeenCalled();
    });

    describe('once the stored rows hold the part the preview leaves out', () => {
      const moved = (): RoutedResult => {
        const value = preview();
        value.result.events = [{ time: '2026-09-10T12:00:00Z', description: 'Departed', stage: 'in_transit', location: 'Synthetic port',
          provider_code: 'LEFT' }, ...value.result.events!];
        value.result.last_update = '2026-09-10T12:00:00Z';
        return value;
      };
      const check = async (filed: JsonObject, at: string, answer: RoutedResult, scheduled = true, held = true) => {
        const next = setup(new Date(`2026-09-10T${at}:00Z`), { holdsTruncatedPart: vi.fn().mockReturnValue(held),
          newScans: vi.fn().mockReturnValue(answer.result.events!.length - 1) });
        next.direct.mockResolvedValue(answer);
        next.universal.mockResolvedValue(full());
        return { next, value: await next.router.fetch(filed, scheduled) };
      };

      it('stores China Post\'s new scan itself, asking no provider', async () => {
        const { next, value } = await check(await saved(), '12:15', moved());
        expect(next.universal).not.toHaveBeenCalled();
        expect(value).toMatchObject({ sourceCarrierId: 'china-post', result: { history_truncated: true } });
        expect(value).not.toHaveProperty('preserveHistory');
      });

      it('keeps the provider\'s history beside the same preview', async () => {
        const filed = await saved();
        ((filed.carrier_data as JsonObject).routing as JsonObject).partial_history = undefined;
        const { next, value } = await check(filed, '16:15', preview());
        expect(next.universal).not.toHaveBeenCalled();
        expect(value).toMatchObject({ sourceCarrierId: 'china-post', preserveHistory: true });
      });

      it('asks the providers once a day, on a refresh, and while the rows lack that part', async () => {
        const day = await check(await saved(), '12:15', moved());
        const routing = (day.value.result.routing as JsonObject);
        const filed = { ...input(), carrier_data: { ...day.value.result, routing: { ...routing, partial_checked_at: '2026-09-09T11:59:00Z' } } };
        expect((await check(filed, '12:30', moved())).next.universal).toHaveBeenCalledOnce();
        expect((await check(await saved(), '12:15', moved(), false)).next.universal).toHaveBeenCalledOnce();
        expect((await check(await saved(), '12:15', moved(), true, false)).next.universal).toHaveBeenCalledOnce();
      });
    });
  });
  describe('providers beside the carrier\'s own answer on a quiet parcel', () => {
    // UPS's public example number; the clocks and wording are invented.
    const ups = (overrides: JsonObject = {}) => parcel({ carrier: 'ups', tracking_number: '1Z999AA10123456784', current_stage: 'customs', ...overrides });
    const label = (description = 'Shipping label created'): RoutedResult => ({ sourceCarrierId: 'ups', swissPostReady: null, handoffFallbackErrorType: null,
      result: { status: 'pending', current_stage: 'registered', last_update: '2026-09-05T10:00:00Z',
        events: [{ time: '2026-09-05T10:00:00Z', description, stage: 'registered' }] } });
    // The legs before the carrier's own, the newest a day and a half old.
    const journey = (newest = '2026-09-09T00:00:00Z'): CarrierResult => ({ status: 'in_transit', current_stage: 'customs', discovered_carrier: 'ups', events: [
      { time: newest, description: 'Customs clearance started', stage: 'customs' },
      { time: '2026-09-05T10:00:00Z', description: 'Shipping label created', stage: 'registered' },
    ] });
    async function served(newest?: string): Promise<JsonObject> {
      fixedPlan('Ship24', '17TRACK');
      const first = setup();
      first.direct.mockResolvedValue(label());
      first.universal.mockResolvedValue(journey(newest));
      const value = await first.router.fetch(ups(), true);
      expect(value.result).toMatchObject({ tracking_provider: 'Ship24', carrier_answered: true });
      expect(first.universal).toHaveBeenCalledOnce();
      return ups({ carrier_data: { routing: value.result.routing } });
    }

    it('asks the providers every 3 h once nothing has moved for a day, and the carrier every check', async () => {
      let filed = await served();
      expect((filed.carrier_data as JsonObject).routing).toMatchObject({ quiet_history: { provider: 'Ship24', checked_at: time.toISOString() } });
      for (const at of ['13:00', '14:00', '14:55']) {
        const next = setup(new Date(`2026-09-10T${at}:00Z`));
        next.direct.mockResolvedValue(label());
        const value = await next.router.fetch(filed, true);
        expect(next.direct).toHaveBeenCalledOnce();
        expect(next.universal).not.toHaveBeenCalled();
        expect(next.health.acquireTrackingProvider).not.toHaveBeenCalled();
        expect(value).toMatchObject({ sourceCarrierId: 'ups', preserveHistory: true });
        filed = { ...filed, carrier_data: { routing: value.result.routing } };
      }
      const due = setup(new Date('2026-09-10T15:00:00Z'));
      due.direct.mockResolvedValue(label());
      due.universal.mockResolvedValue(journey());
      expect(await due.router.fetch(filed, true)).not.toHaveProperty('preserveHistory');
      expect(due.universal).toHaveBeenCalledOnce();
    });

    it('keeps it while the parcel shows that provider\'s summary', async () => {
      const filed = await served();
      (filed.carrier_data as JsonObject).tracking_provider = 'Ship24';
      const next = setup(new Date('2026-09-10T13:00:00Z'));
      next.direct.mockResolvedValue(label());
      expect(await next.router.fetch(filed, true)).toMatchObject({ preserveHistory: true });
      expect(next.universal).not.toHaveBeenCalled();
    });

    it('asks the providers at every check while the newest scan is less than a day old', async () => {
      const filed = await served('2026-09-10T09:00:00Z');
      expect((filed.carrier_data as JsonObject).routing).not.toHaveProperty('quiet_history');
      const next = setup(new Date('2026-09-10T13:00:00Z'));
      next.direct.mockResolvedValue(label());
      next.universal.mockResolvedValue(journey('2026-09-10T09:00:00Z'));
      expect(await next.router.fetch(filed, true)).not.toHaveProperty('preserveHistory');
      expect(next.universal).toHaveBeenCalledOnce();
    });

    it('holds a China Post preview that no provider history fills', async () => {
      fixedPlan('17TRACK');
      const china = parcel({ carrier: 'china-post', tracking_number: 'ZA00000000001', current_stage: 'in_transit' });
      const preview = (): RoutedResult => ({ ...directValue('china-post'), result: { status: 'in_transit', current_stage: 'in_transit',
        history_truncated: true, last_update: '2026-09-08T11:00:00Z',
        events: [{ time: '2026-09-08T11:00:00Z', description: 'Arrived', stage: 'in_transit', location: 'Synthetic hub' }] } });
      // The provider's history ends at another stage, so it does not fill the preview (no `partial_history`).
      const fuller = (): CarrierResult => ({ status: 'in_transit', current_stage: 'customs', events: [
        { time: '2026-09-09T00:00:00Z', description: 'Customs clearance', stage: 'customs' },
        { time: '2026-09-08T03:00:00Z', description: 'Arrived', stage: 'in_transit' }] });
      const first = setup();
      first.direct.mockResolvedValue(preview());
      first.universal.mockResolvedValue(fuller());
      const value = await first.router.fetch(china, true);
      const routing = value.result.routing as JsonObject;
      expect(first.universal).toHaveBeenCalledOnce();
      expect(routing).not.toHaveProperty('partial_history');
      expect(routing).toMatchObject({ quiet_history: { provider: '17TRACK' } });
      // The carrier is asked first at the next check, which keeps the provider's history.
      expect(routing.direct_retry_at).toBeUndefined();
      const next = setup(new Date('2026-09-10T13:00:00Z'));
      next.direct.mockResolvedValue(preview());
      const kept = await next.router.fetch({ ...china, current_stage: 'customs', carrier_data: { routing } }, true);
      expect(next.direct).toHaveBeenCalledOnce();
      expect(next.universal).not.toHaveBeenCalled();
      expect(kept).toMatchObject({ sourceCarrierId: 'china-post', preserveHistory: true });
    });

    it('keeps it across a scraper release that leaves the carrier\'s answer the same', async () => {
      const filed = await served();
      ((filed.carrier_data as JsonObject).routing as JsonObject).rules = 'older';
      const next = setup(new Date('2026-09-10T13:00:00Z'));
      next.direct.mockResolvedValue(label());
      expect(await next.router.fetch(filed, true)).toMatchObject({ sourceCarrierId: 'ups', preserveHistory: true });
      expect(next.universal).not.toHaveBeenCalled();
    });

    it.each(['manual', 'carrier news', 'provider', 'out for delivery', 'future clock'] as const)('asks the providers at once after %s', async change => {
      const filed = await served();
      const data = filed.carrier_data as JsonObject;
      const routing = data.routing as JsonObject;
      if (change === 'provider') data.tracking_provider = '17TRACK';
      if (change === 'out for delivery') filed.current_stage = 'out_for_delivery';
      if (change === 'future clock') (routing.quiet_history as JsonObject).checked_at = '2026-09-10T14:00:00Z';
      const next = setup(new Date('2026-09-10T13:00:00Z'));
      next.direct.mockResolvedValue(label(change === 'carrier news' ? 'Shipping label updated' : undefined));
      next.universal.mockResolvedValue(journey());
      expect(await next.router.fetch(filed, change !== 'manual')).not.toHaveProperty('preserveHistory');
      expect(next.universal).toHaveBeenCalled();
    });
  });
  it('ignores an older parcel of another carrier that a universal returns for a reused number', async () => {
    fixedPlan('Ship24', '17TRACK');
    const { router, direct, universal } = setup();
    const mark = vi.spyOn(stepRecorder, 'markLookup');
    direct.mockResolvedValue(yearlessYamato());
    universal.mockResolvedValueOnce({ ...history('2026-01-09T13:19:00Z'), reported_carriers: ['FedEx', 'GLS'] });
    const result = await router.fetch(parcel({ carrier: 'yamato', tracking_number: '123456789012', created_at: '2026-09-01T00:00:00Z' }), false);
    expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ tracking_number: '123456789012' }), 'yamato');
    // The next provider is asked after the first one's foreign parcel.
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
    expect(result.result).toMatchObject({ tracking_provider: '17TRACK', last_update: '2026-09-10T11:00:00Z' });
    expect(result.result.direct_local_history).toMatchObject({ carrier: 'yamato', number: '123456789012',
      events: [{ provider_time_text: '09月01日 10:00', stage: 'accepted' }] });
    expect(result.result.routing).toMatchObject({ failures: { Ship24: { kind: 'no_history' } } });
    expect(vi.mocked(monitoring.reportRoutingEvent)).toHaveBeenCalledWith('foreign_history_rejected', expect.objectContaining({ provider: 'Ship24' }));
    // The check's records count the answer as one without history, not as Ship24 knowing the parcel.
    expect(mark).toHaveBeenCalledWith('Ship24', 'older_parcel');
    expect(mark).not.toHaveBeenCalledWith('17TRACK', expect.anything());
  });
  it.each([
    ['unknown', 'Example Post'], ['intl-post', 'Example Post'],
    // Filed under the carrier that reused the number, whose own tracker does not know the new parcel yet.
    ['happy-post', 'Happy-Post'],
  ])('ignores an old label a universal returns for a reused number filed under %s', async (carrier, name) => {
    fixedPlan('Ship24', '17TRACK');
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new NotFoundError('Happy-Post'));
    // The number's earlier parcel: a label from last winter that never moved, naming the carrier that reused it.
    universal.mockResolvedValueOnce({ status: 'pending', current_stage: 'registered', last_update: '2026-01-08T08:36:05Z',
      reported_carriers: [name], events: [{ time: '2026-01-08T06:58:19Z', description: 'Label generated', stage: 'registered' },
        { time: '2026-01-08T08:36:05Z', description: 'shipped', stage: 'pending' }] });
    universal.mockResolvedValueOnce(history());
    const result = await router.fetch(parcel({ carrier, created_at: '2026-09-01T00:00:00Z' }), false);
    expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
    expect(result.result).toMatchObject({ tracking_provider: '17TRACK', last_update: '2026-09-10T11:00:00Z' });
    expect(result.result.routing).toMatchObject({ failures: { Ship24: { kind: 'no_history' } } });
    expect(vi.mocked(monitoring.reportRoutingEvent)).toHaveBeenCalledWith('foreign_history_rejected', expect.objectContaining({ provider: 'Ship24' }));
  });
  describe('a universal\'s delivery for a short number no carrier recognized', () => {
    // Short numbers recur across carriers: a stranger's parcel, delivered weeks before the reader added the number.
    const delivered = (): CarrierResult => ({ status: 'delivered', current_stage: 'delivered', last_update: '2026-08-15T15:00:00Z',
      reported_carriers: ['Example Global Mail'], events: [{ time: '2026-08-10T09:00:00Z', description: 'Accepted', stage: 'accepted' },
        { time: '2026-08-15T15:00:00Z', description: 'Delivered', stage: 'delivered' }] });

    it('is no history for the parcel, and the next provider is asked', async () => {
      fixedPlan('17TRACK', 'Ship24');
      const { router, universal } = setup();
      universal.mockResolvedValueOnce(delivered());
      universal.mockResolvedValueOnce(history());
      const result = await router.fetch(parcel({ tracking_number: '1234567', created_at: '2026-09-01T00:00:00Z' }), false);
      expect(universal.mock.calls.map(([source]) => source)).toEqual(['17TRACK', 'Ship24']);
      expect(result.result).toMatchObject({ tracking_provider: 'Ship24', last_update: '2026-09-10T11:00:00Z' });
      expect(result.result.routing).toMatchObject({ failures: { '17TRACK': { kind: 'no_history' } } });
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('foreign_history_rejected', expect.objectContaining({ provider: '17TRACK' }));
    });

    it.each([
      ['added within a week of the delivery', { tracking_number: '1234567', created_at: '2026-08-20T00:00:00Z' }],
      ['with a longer number', { tracking_number: '123456789', created_at: '2026-09-01T00:00:00Z' }],
      ['filed under a carrier the answer names', { carrier: 'happy-post', tracking_number: '1234567', created_at: '2026-09-01T00:00:00Z' }],
    ])('serves a parcel %s', async (_label, overrides) => {
      fixedPlan('17TRACK', 'Ship24');
      const { router, direct, universal } = setup();
      direct.mockRejectedValue(new NotFoundError('Happy-Post'));
      universal.mockResolvedValueOnce({ ...delivered(), reported_carriers: ['Happy-Post'] });
      const result = await router.fetch(parcel(overrides), false);
      expect(result.result).toMatchObject({ tracking_provider: '17TRACK', current_stage: 'delivered' });
      expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('foreign_history_rejected', expect.anything());
    });
  });
  describe('a universal\'s delivery naming only a carrier that refuses the number', () => {
    // Ten digits whose DHL Express check digit fails, matched to a DHL Express delivery months before the reader added them.
    const delivered = (): CarrierResult => ({ status: 'delivered', current_stage: 'delivered', last_update: '2026-06-23T07:11:00Z',
      reported_carriers: ['DHL Express'], events: [{ time: '2026-06-14T02:18:00Z', description: 'Shipment Entered into System', stage: 'registered' },
        { time: '2026-06-23T07:11:00Z', description: 'Shipment Delivered', stage: 'delivered' }] });

    it('is no history for a parcel filed under no carrier, and the next provider is asked', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, universal } = setup();
      universal.mockResolvedValueOnce(delivered());
      universal.mockResolvedValueOnce(history());
      const result = await router.fetch(parcel({ tracking_number: '8540000012', created_at: '2026-09-01T00:00:00Z' }), false);
      expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
      expect(result.result).toMatchObject({ tracking_provider: '17TRACK', last_update: '2026-09-10T11:00:00Z' });
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('foreign_history_rejected', expect.objectContaining({ provider: 'Ship24' }));
    });

    it('stands within the month, with a number the carrier issues, beside another name or under way', () => {
      expect(foreignHistory(delivered(), 'unknown', '2026-09-01T00:00:00Z', '8540000012')).toBe(true);
      expect(foreignHistory(delivered(), 'unknown', '2026-07-10T00:00:00Z', '8540000012')).toBe(false);
      expect(foreignHistory(delivered(), 'unknown', '2026-09-01T00:00:00Z', '8540000011')).toBe(false);
      expect(foreignHistory({ ...delivered(), reported_carriers: ['DHL Express', 'Deutsche Post'] }, 'unknown', '2026-09-01T00:00:00Z', '8540000012')).toBe(false);
      expect(foreignHistory({ ...delivered(), reported_carriers: [] }, 'unknown', '2026-09-01T00:00:00Z', '8540000012')).toBe(false);
      const moving: CarrierResult = { ...delivered(), status: 'in_transit', current_stage: 'in_transit', events: delivered().events!.slice(0, 1) };
      expect(foreignHistory(moving, 'unknown', '2026-09-01T00:00:00Z', '8540000012')).toBe(false);
    });
  });
  describe('a universal\'s old delivery in another country, for digits no carrier recognized', () => {
    // Twelve digits a carrier delivered in the US in January, typed by a reader elsewhere in September. The number and
    // clocks are invented.
    const delivered = (extra: Partial<CarrierResult> = {}): CarrierResult => ({ status: 'delivered', current_stage: 'delivered',
      last_update: '2026-01-15T15:00:00Z', reported_carriers: ['FedEx'], discovered_carrier: 'fedex',
      events: [{ time: '2026-01-15T15:00:00Z', location: 'Nashville, TN, US', description: 'Delivered', stage: 'delivered' },
        { time: '2026-01-13T09:00:00Z', location: 'Charleston, SC, US', description: 'Picked up', stage: 'accepted' }], ...extra });
    const added = (country: string | undefined, extra: JsonObject = {}) => parcel({ carrier: 'unknown', tracking_number: '123456789012',
      created_at: '2026-09-01T00:00:00Z', carrier_data: country ? { lookup_country_hint: country } : {}, ...extra });

    it('is no history: the carrier it names is not asked, and the next provider is', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      universal.mockResolvedValueOnce(delivered());
      universal.mockResolvedValueOnce(history());
      const result = await router.fetch(added('FI'), false);
      expect(direct.mock.calls.map(([, carrier]) => carrier)).not.toContain('fedex');
      expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
      expect(result.result).toMatchObject({ tracking_provider: '17TRACK' });
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('foreign_history_rejected', expect.objectContaining({ provider: 'Ship24' }));
    });

    it('may be the reader\'s own in every other case', () => {
      const elsewhere = (result: CarrierResult, { at = '2026-09-01T00:00:00Z', number = '123456789012', country = 'FI' as string | null } = {}) =>
        deliveredElsewhere(result, at, number, country);
      expect(elsewhere(delivered())).toBe(true);
      expect(elsewhere(delivered(), { country: 'US' })).toBe(false);
      expect(elsewhere(delivered(), { country: null })).toBe(false);
      expect(elsewhere(delivered({ destination_country: 'FI' }))).toBe(false);
      expect(elsewhere(delivered(), { at: '2026-04-10T00:00:00Z' })).toBe(false);
      expect(elsewhere(delivered(), { number: 'AB123456789012' })).toBe(false);
      expect(elsewhere(delivered({ events: [{ time: '2026-01-15T15:00:00Z', description: 'Delivered', stage: 'delivered' }] }))).toBe(false);
      // The delivery names no place: the scans before it may have stopped at the sender's border.
      expect(elsewhere(delivered({ events: [{ time: '2026-01-15T15:00:00Z', description: 'Delivered', stage: 'delivered' }, delivered().events![1]] }))).toBe(false);
      expect(elsewhere(delivered({ destination_country: 'US', events: [{ time: '2026-01-15T15:00:00Z', description: 'Delivered', stage: 'delivered' }] }))).toBe(true);
      // San Juan is Puerto Rico's and the United States'.
      expect(elsewhere(delivered(), { country: 'PR' })).toBe(false);
      expect(elsewhere(delivered({ status: 'in_transit', current_stage: 'in_transit', events: delivered().events!.slice(1) }))).toBe(false);
    });

    describe('under ten digits or fewer, which carriers give out again within months', () => {
      // Nine digits DPD Ireland delivered at home in August, typed in September. The number and clocks are invented.
      const inIreland = (): CarrierResult => ({ status: 'delivered', current_stage: 'delivered', last_update: '2026-08-14T11:12:13Z',
        reported_carriers: ['DPD Ireland'], discovered_carrier: 'dpd-ie',
        events: [{ time: '2026-08-14T11:12:13Z', location: 'Athlone', description: 'Delivered', stage: 'delivered' },
          { time: '2026-08-13T21:22:23Z', location: 'Dublin', description: 'Sorted', stage: 'in_transit' }] });
      const short = (country: string, extra: JsonObject = {}) => added(country, { tracking_number: '123400018', ...extra });
      const answering = (carrier: string, answer: CarrierResult) => {
        const value = setup();
        value.direct.mockImplementation(async (_parcel, asked) => {
          if (asked !== carrier) throw new NotFoundError(asked);
          return { ...directValue(carrier), result: answer };
        });
        return value;
      };

      it('counts from two weeks before the parcel was added, for a short number alone', () => {
        const elsewhere = (at: string, number = '1234000181') => deliveredElsewhere(inIreland(), at, number, 'CA');
        expect(elsewhere('2026-08-29T00:00:00Z')).toBe(true);
        expect(elsewhere('2026-08-27T00:00:00Z')).toBe(false);
        expect(elsewhere('2026-08-29T00:00:00Z', '12340001811')).toBe(false);
        expect(deliveredElsewhere(inIreland(), '2026-08-29T00:00:00Z', '1234000181', 'IE')).toBe(false);
      });

      it('names no carrier when a provider gives it, for a reader elsewhere alone', async () => {
        fixedPlan('Ship24');
        const { router, direct, universal } = answering('dpd-ie', inIreland());
        universal.mockResolvedValue(inIreland());
        await expect(router.fetch(short('CA'), false)).rejects.toMatchObject({ routing: { failures: { Ship24: { kind: 'no_history' } } } });
        expect(direct.mock.calls.map(([, carrier]) => carrier)).not.toContain('dpd-ie');
        expect(await router.fetch(short('IE'), false)).toMatchObject({ sourceCarrierId: 'dpd-ie', result: { current_stage: 'delivered' } });
      });

      it('holds for the carrier\'s own answer too, until the reader names that carrier', async () => {
        fixedPlan();
        // Ten digits, whose check digit fits DHL Express's.
        const asked = async (extra: JsonObject = {}) => {
          const value = answering('dhl-express', { ...inIreland(), reported_carriers: undefined, discovered_carrier: undefined, destination_country: 'IE' });
          const known = async (carrier: string) => carrier === 'dhl-express'
            ? { known: true, lastActivityAt: '2026-08-14T11:12:13Z', finished: true } : { known: false };
          value.recognize.mockImplementation(known);
          value.recognizeBrowser.mockImplementation(known);
          const fetched = await value.router.fetch(short('CA', { tracking_number: '1234000180', ...extra }), false).catch((error: unknown) => error);
          return { fetched, asked: value.direct.mock.calls.map(([, carrier]) => carrier) };
        };
        const unfiled = await asked();
        expect(unfiled.asked).toContain('dhl-express');
        expect(unfiled.fetched).toBeInstanceOf(RoutingDeferred);
        expect((await asked({ carrier: 'dhl-express' })).fetched).toMatchObject({ sourceCarrierId: 'dhl-express' });
      });
    });
  });
  describe('a universal\'s delivery that names no carrier', () => {
    // The carrier's own scan, a week after the delivery a provider matched the number to.
    const own = { provider_event_id: 'happy-post:delay', occurred_at: '2026-09-08T10:00:00Z', stage: 'in_transit', description: 'Delayed' };
    const delivered = (): CarrierResult => ({ status: 'delivered', current_stage: 'delivered', last_update: '2026-09-01T23:00:00Z',
      events: [{ time: '2026-09-01T23:00:00Z', description: 'Delivered', stage: 'delivered' }] });
    const filed = (row: JsonObject) => parcel({ carrier: 'happy-post', tracking_number: '12345678', created_at: '2026-09-07T00:00:00Z',
      current_stage: 'in_transit', [STORED_EVENT_IDENTITIES]: [row] });

    it('is another parcel once the carrier\'s own scans moved on, and the next provider is asked', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockRejectedValue(new NoHistoryError('Happy-Post'));
      universal.mockResolvedValueOnce(delivered());
      universal.mockResolvedValueOnce(history());
      const result = await router.fetch(filed(own), false);
      expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
      expect(result.result).toMatchObject({ tracking_provider: '17TRACK', current_stage: 'in_transit' });
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('foreign_history_rejected', expect.objectContaining({ provider: 'Ship24' }));
    });

    it.each([
      ['beside a scan of the carrier\'s within a day of it', { ...own, occurred_at: '2026-09-02T12:00:00Z' }, {}],
      ['beside a stage a check saw without the carrier\'s time', { ...own, observed_without_provider_timestamp: true }, {}],
      ['beside a scan another source wrote', { ...own, provider_event_id: 'unknown:delay' }, {}],
      ['that names the carrier', own, { reported_carriers: ['Happy-Post'] }],
    ])('serves a delivery %s', async (_label, row, overrides) => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockRejectedValue(new NoHistoryError('Happy-Post'));
      universal.mockResolvedValueOnce({ ...delivered(), ...overrides });
      const result = await router.fetch(filed(row), false);
      expect(result.result).toMatchObject({ tracking_provider: 'Ship24', current_stage: 'delivered' });
      expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('foreign_history_rejected', expect.anything());
    });
  });
  describe('a universal\'s delivery a month before the carrier\'s own first scan', () => {
    // The number's earlier parcel: delivered in early August, while the carrier first scanned this parcel in October.
    const own = { provider_event_id: 'happy-post:label', occurred_at: '2026-10-05T10:00:00Z', stage: 'registered', description: 'Label created' };
    const earlier = (stage = 'delivered'): CarrierResult => ({ status: stage === 'delivered' ? 'delivered' : 'pending',
      current_stage: stage, last_update: '2026-08-03T14:00:00Z', reported_carriers: ['Happy-Post'],
      events: [{ time: '2026-08-01T09:00:00Z', description: 'Accepted', stage: 'accepted' }, { time: '2026-08-03T14:00:00Z', description: 'Step', stage }] });
    const filed = (row: JsonObject) => parcel({ carrier: 'happy-post', tracking_number: '12345678901', created_at: '2026-10-06T00:00:00Z',
      current_stage: 'registered', [STORED_EVENT_IDENTITIES]: [row] });

    it('is another parcel even when it names the carrier, and the next provider is asked', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockRejectedValue(new NoHistoryError('Happy-Post'));
      universal.mockResolvedValueOnce(earlier());
      universal.mockResolvedValueOnce(history());
      const result = await router.fetch(filed(own), false);
      expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
      expect(result.result).toMatchObject({ tracking_provider: '17TRACK' });
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('foreign_history_rejected', expect.objectContaining({ provider: 'Ship24' }));
    });

    it.each([
      ['a history that only starts early, as a label waiting for the parcel', own, 'in_transit'],
      ['a delivery within the month before the carrier\'s first scan', { ...own, occurred_at: '2026-08-30T10:00:00Z' }, 'delivered'],
      ['a delivery beside a stage a check saw without the carrier\'s time', { ...own, observed_without_provider_timestamp: true }, 'delivered'],
      ['a delivery beside a scan another source wrote', { ...own, provider_event_id: 'unknown:label' }, 'delivered'],
    ])('serves %s', async (_label, row, stage) => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockRejectedValue(new NoHistoryError('Happy-Post'));
      universal.mockResolvedValueOnce(earlier(stage));
      const result = await router.fetch(filed(row), false);
      expect(result.result).toMatchObject({ tracking_provider: 'Ship24', current_stage: stage });
      expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('foreign_history_rejected', expect.anything());
    });
  });
  describe('the filed carrier\'s own answer for a reused number', () => {
    // Happy-Post's tracker dates its steps on wall clocks in no zone; the number and steps are invented.
    const filed = parcel({ carrier: 'happy-post', tracking_number: '12345678', created_at: '2026-09-01T00:00:00Z' });
    const happyPost = (local: string | undefined, stage = 'registered'): RoutedResult => ({ sourceCarrierId: 'happy-post',
      swissPostReady: null, handoffFallbackErrorType: null, result: { status: stage === 'delivered' ? 'delivered' : 'pending',
        current_stage: stage, last_update: null, ...(local ? { last_update_local: local } : {}),
        events: [{ ...(local ? { local_time: local } : { provider_time_text: '08/01 09:36' }),
          description: stage === 'delivered' ? 'Delivered' : 'Label created', stage }] } });
    // The number's earlier parcel: a label from last winter that never moved.
    const lastWinter = () => happyPost('2026-01-08T09:36:05');

    it('is no history for the parcel, and a provider with the new parcel\'s history serves it', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(lastWinter());
      const result = await router.fetch(filed, false);
      expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ tracking_number: '12345678' }), 'happy-post');
      expect(universal).toHaveBeenCalledOnce();
      expect(result).toMatchObject({ sourceCarrierId: 'unknown', result: { tracking_provider: 'Ship24', last_update: '2026-09-10T11:00:00Z',
        // The carrier answered without history for this parcel: asked again within the quarter hour, as when it lists none.
        routing: { failures: { 'happy-post': { kind: 'no_history', count: 1, retry_at: '2026-09-10T12:15:00.000Z' } },
          direct_retry_at: '2026-09-10T12:15:00.000Z' } } });
      for (const key of ['carrier_answered', 'direct_local_fallback', 'direct_local_history']) expect(result.result).not.toHaveProperty(key);
      expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('foreign_history_rejected', expect.objectContaining({ carrier: 'happy-post', provider: 'happy-post' }));
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('provider_failed', expect.objectContaining({ provider: 'happy-post', category: 'no_history' }));
    });

    it('is not served while no provider has the parcel either', async () => {
      fixedPlan('Ship24');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(lastWinter());
      universal.mockRejectedValue(new NotFoundError('Ship24'));
      const deferred = await router.fetch(filed, false).catch((error: unknown) => error);
      expect(deferred).toBeInstanceOf(RoutingDeferred);
      expect((deferred as RoutingDeferred).routing).toMatchObject({ failures: { 'happy-post': { kind: 'no_history' } } });
      expect((deferred as RoutingDeferred).routing).not.toHaveProperty('confirmed_carrier');
    });

    it.each([
      ['a label two months old', '2026-07-03T09:36:05', 'registered'],
      ['an old delivery, which may be a parcel looked up again', '2026-01-08T09:36:05', 'delivered'],
      ['no readable date', undefined, 'registered'],
    ])('serves %s while no provider has the parcel', async (_label, local, stage) => {
      fixedPlan('Ship24');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(happyPost(local, stage));
      universal.mockRejectedValue(new NotFoundError('Ship24'));
      const result = await router.fetch(filed, false);
      expect(result).toMatchObject({ sourceCarrierId: 'happy-post', result: { direct_local_fallback: true, current_stage: stage,
        routing: { confirmed_carrier: 'happy-post', confirmed_number: '12345678' } } });
      expect(result.result.routing).not.toHaveProperty(['failures', 'happy-post']);
      expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('foreign_history_rejected', expect.anything());
    });
  });
  describe('a confirmed carrier asked while no provider has the parcel', () => {
    // A shape detection is unsure of, which recognition asks other carriers about. An earlier
    // check confirmed Happy-Post for it, and a day has passed since anything answered.
    const confirmed = (carrier: string, routing: JsonObject = {}) => parcel({ carrier, current_stage: 'in_transit',
      carrier_data: { routing: state({ configured_carrier: carrier, confirmed_carrier: 'happy-post', confirmed_number: 'TEST1234',
        confirmed_tracking_url: null, confirmed_postcode: null, last_success_at: '2026-09-09T12:00:00Z', ...routing }) } });
    const deferred = async (snapshot: JsonObject, answer: Error) => {
      fixedPlan('Ship24', '17TRACK');
      const run = setup();
      run.direct.mockRejectedValue(answer);
      run.universal.mockRejectedValue(new NotFoundError('Ship24'));
      const outcome = await run.router.fetch(snapshot, false).catch((error: unknown) => error);
      expect(outcome).toBeInstanceOf(RoutingDeferred);
      // While the carrier is confirmed, recognition asks no other carrier.
      expect(run.recognize).not.toHaveBeenCalled();
      return { ...run, routing: (outcome as RoutingDeferred).routing };
    };
    const kept = (routing: JsonObject) => {
      expect(routing).toMatchObject({ confirmed_carrier: 'happy-post', confirmed_number: 'TEST1234' });
      expect(routing).not.toHaveProperty('cleared_confirmation');
    };

    it.each([
      ['no history', new NoHistoryError('Happy-Post'), 'no_history'],
      ['not found', new NotFoundError('Happy-Post'), 'not_found'],
      ['an item its tracking does not know', new IndeterminateError('Happy-Post', 'No such item', { reason: 'portal_not_found' }), 'no_history'],
    ])('no longer holds an unknown parcel once it answers %s, so the next check routes the parcel afresh', async (_label, answer, kind) => {
      const { direct, routing } = await deferred(confirmed('unknown'), answer);
      expect(direct).toHaveBeenCalledExactlyOnceWith(expect.anything(), 'happy-post');
      expect(routing).toMatchObject({ configured_carrier: 'unknown', cleared_confirmation: { carrier: 'happy-post', number: 'TEST1234' },
        failures: { 'happy-post': { kind } } });
      for (const key of ['confirmed_carrier', 'confirmed_number', 'confirmed_tracking_url', 'confirmed_postcode']) {
        expect(routing).not.toHaveProperty(key);
      }
      // Once the providers' day of rest after their "not found" is over.
      const next = setup(new Date('2026-09-11T12:30:00Z'));
      const result = await next.router.fetch(parcel({ current_stage: 'in_transit', carrier_data: { routing } }), false);
      expect(next.direct).not.toHaveBeenCalledWith(expect.anything(), 'happy-post');
      expect(next.recognize).toHaveBeenCalled();
      expect(result.result).toMatchObject({ tracking_provider: expect.any(String),
        routing: { cleared_confirmation: { carrier: 'happy-post', number: 'TEST1234' } } });
    });

    it.each([
      ['a transport error', new TransportError('Happy-Post')],
      ['a challenge', new ChallengeError('Happy-Post')],
      ['a rate limit', new RateLimitedError('Happy-Post')],
      ['a timeout', new BudgetExceededError('Happy-Post', 45_000)],
      ['an inconclusive answer', new IndeterminateError('Happy-Post')],
    ])('keeps an unknown parcel\'s confirmation after %s, which says nothing about the number', async (_label, failure) => {
      kept((await deferred(confirmed('unknown'), failure)).routing);
    });

    it('keeps an unknown parcel\'s confirmation while the carrier waits out an earlier answer and is not asked', async () => {
      const { direct, routing } = await deferred(confirmed('unknown', { failures: { 'happy-post': {
        count: 1, kind: 'no_history', retry_at: '2026-09-10T12:15:00Z' } } }), new NoHistoryError('Happy-Post'));
      expect(direct).not.toHaveBeenCalled();
      kept(routing);
    });

    it.each([
      ['no history', new NoHistoryError('Happy-Post')],
      ['not found', new NotFoundError('Happy-Post')],
    ])('keeps the confirmation of a parcel filed under the carrier when it answers %s', async (_label, answer) => {
      const { direct, routing } = await deferred(confirmed('happy-post'), answer);
      expect(direct).toHaveBeenCalledExactlyOnceWith(expect.anything(), 'happy-post');
      kept(routing);
    });
  });
  it.each([
    // Older than a month, but not three, or delivered.
    ['a name for the filed carrier', { carrier: 'yamato' }, ['Yamato Transport'], '2026-07-01T10:00:00Z'],
    ['a name the catalog does not know', { carrier: 'yamato' }, ['Example Parcel Co'], '2026-07-01T10:00:00Z'],
    ["only the postal union's feed", { carrier: 'yamato' }, ['UPU'], '2026-07-01T10:00:00Z'],
    ['a name for the filed carrier and a delivery', { carrier: 'yamato' }, ['Yamato Transport'], '2026-01-09T13:19:00Z', 'delivered'],
    ['a recent history', { carrier: 'yamato' }, ['FedEx'], '2026-08-20T10:00:00Z'],
    ['no filed carrier and a delivery', { carrier: 'unknown' }, ['FedEx'], '2026-01-09T13:19:00Z', 'delivered'],
    ['no filed carrier and a label two months old', { carrier: 'unknown' }, ['FedEx'], '2026-07-01T10:00:00Z', 'registered'],
  ])('keeps a universal history with %s', async (_label, filed, reported, stamp, stage = 'in_transit') => {
    const { router, direct, universal } = setup();
    direct.mockResolvedValue(yearlessYamato());
    universal.mockResolvedValueOnce({ ...history(stamp), current_stage: stage, events: [{ time: stamp, description: 'Update', stage }],
      reported_carriers: reported });
    const result = await router.fetch(parcel({ ...filed, tracking_number: '123456789012', created_at: '2026-09-01T00:00:00Z' }), false);
    if (filed.carrier === 'yamato') {
      expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ tracking_number: '123456789012' }), 'yamato');
      expect(result.result.direct_local_history).toMatchObject({ carrier: 'yamato' });
    } else expect(direct).not.toHaveBeenCalled();
    expect(universal).toHaveBeenCalledTimes(1);
    expect(result.result).toMatchObject({ tracking_provider: universal.mock.calls[0][0], last_update: stamp });
  });

  it('asks a carrier whose answer has only local clocks again in 6 h, not on every check', async () => {
    fixedPlan('Ship24', '17TRACK');
    const { router, direct } = setup();
    direct.mockResolvedValue(yearlessYamato());
    // A rate limit's cooldown that ended an hour ago must not keep the carrier due.
    const saved = state({ configured_carrier: 'yamato', preferred_provider: 'Ship24', direct_retry_at: '2026-09-10T11:00:00.000Z' });
    const filed = (routing: JsonObject) => parcel({ carrier: 'yamato', tracking_number: '123456789012', carrier_data: { routing } });
    const first = await router.fetch(filed(saved), true);
    expect(direct).toHaveBeenCalledOnce();
    expect(first.result).toMatchObject({ tracking_provider: 'Ship24', routing: { direct_retry_at: '2026-09-10T18:00:00.000Z' } });
    const later = setup(new Date('2026-09-10T12:30:00Z'));
    await later.router.fetch(filed(first.result.routing as JsonObject), true);
    expect(later.direct).not.toHaveBeenCalled();
    expect(later.universal).toHaveBeenCalledOnce();
  });

  it.each([
    ['on local clocks beside a carrier a provider named', 'yamato', '000000000000', 'royal-mail',
      { last_update: null, events: [{ description: '配達完了', stage: 'delivered', provider_time_text: '09月10日 20:50' }] }],
    ['in part beside Cainiao', 'gofo', 'GFUS01000000000001', 'aliexpress',
      { last_update: '2026-09-10T11:55:00Z', summary_only: true, events: [] }],
  ])('serves what the filed carrier answered %s, which answers 429', async (_case, carrier, number, other, answer) => {
    const { router, direct, universal } = setup();
    direct.mockImplementation(async (_parcel, asked) => {
      if (asked === other) throw new RateLimitedError(asked);
      return { ...directValue(carrier), result: { status: 'delivered', current_stage: 'delivered', ...answer } };
    });
    universal.mockRejectedValue(new Error('socket hang up'));
    const result = await router.fetch(parcel({ carrier, tracking_number: number, current_stage: 'out_for_delivery', carrier_data: {
      routing: state({ configured_carrier: carrier, confirmed_carrier: carrier, confirmed_number: number,
        ...other === 'aliexpress' ? {} : { discovered_carrier: other },
        last_success_at: '2026-09-10T11:30:00Z', last_event_at: '2026-09-10T08:00:00Z' }) } }), true);
    expect(direct.mock.calls.map((call) => call[1])).toEqual([carrier, other]);
    expect(result).toMatchObject({ sourceCarrierId: carrier, result: { current_stage: 'delivered' } });
  });

  it('asks a local-clock carrier whose browser step failed again on the next check', async () => {
    fixedPlan('Ship24', '17TRACK');
    expect(opensBrowser('dhl-ecommerce-pl')).toBe(true);
    // Its status alone, which the lookup gives when the history page fails.
    const summary = (): RoutedResult => ({ sourceCarrierId: 'dhl-ecommerce-pl', swissPostReady: null, handoffFallbackErrorType: null,
      result: { status: 'in_transit', current_stage: 'in_transit', last_update: null, summary_only: true, events: [] } });
    const { router, direct } = setup();
    direct.mockResolvedValue(summary());
    const filed = (routing: JsonObject) => parcel({ carrier: 'dhl-ecommerce-pl', tracking_number: 'TEST12345678', carrier_data: { routing } });
    const first = await router.fetch(filed(state({ configured_carrier: 'dhl-ecommerce-pl' })), true);
    expect(direct).toHaveBeenCalledOnce();
    expect(first.result).toMatchObject({ tracking_provider: 'Ship24', routing: { preferred_provider: 'Ship24' } });
    expect((first.result.routing as JsonObject).direct_retry_at).toBeUndefined();
    const later = setup(new Date('2026-09-10T12:30:00Z'));
    later.direct.mockResolvedValue(summary());
    await later.router.fetch(filed(first.result.routing as JsonObject), true);
    expect(later.direct).toHaveBeenCalledOnce();
  });

  it('asks the filed carrier again on the first check under another scraper release', async () => {
    fixedPlan('Ship24', '17TRACK');
    const filed = (routing: JsonObject) => parcel({ carrier: 'yamato', tracking_number: '123456789012', carrier_data: { routing } });
    // Its answer on local clocks set a wait; a refusal set another.
    const answered = (rules: string) => state({ configured_carrier: 'yamato', preferred_provider: 'Ship24', rules,
      confirmed_carrier: 'yamato', confirmed_number: '123456789012', direct_retry_at: '2026-09-10T18:00:00.000Z' });
    const refused = (rules: string) => state({ configured_carrier: 'yamato', preferred_provider: 'Ship24', rules,
      failures: { yamato: { kind: 'invalid_input', count: 1, retry_at: '2026-09-10T13:00:00.000Z' } } });
    for (const saved of [answered, refused]) {
      const same = setup();
      same.direct.mockResolvedValue(yearlessYamato());
      const first = await same.router.fetch(filed(saved('older')), true);
      expect(same.direct).toHaveBeenCalledOnce();
      expect(first.result.routing).toMatchObject({ direct_retry_at: '2026-09-10T18:00:00.000Z' });
      const next = setup(new Date('2026-09-10T12:30:00Z'));
      await next.router.fetch(filed(first.result.routing as JsonObject), true);
      expect(next.direct).not.toHaveBeenCalled();
    }
    // A passing failure's wait holds.
    const failed = setup();
    await failed.router.fetch(filed(state({ configured_carrier: 'yamato', preferred_provider: 'Ship24', rules: 'older',
      failures: { yamato: { kind: 'transport', count: 1, retry_at: '2026-09-10T13:00:00.000Z' } } })), true);
    expect(failed.direct).not.toHaveBeenCalled();
  });

  it('notes the carriers that recognize the number of a parcel filed under no carrier, and the one detection names, for a release that adds one', async () => {
    // A ten-digit DHL Express waybill, which other carriers' recognition is asked about too, and no rule names.
    expect(recognizers('1234567891')).toContain('dhl-express');
    const unfiled = await setup().router.fetch(parcel({ tracking_number: '1234567891' }), true);
    expect(unfiled.result.routing).toMatchObject({ recognizers: recognizers('1234567891'), detected: null });
    // A rule can keep its carrier to lookups from the countries it serves: iMile's nine digits, to Brazil.
    expect(recognizers('188123456', 'BR')).not.toEqual(recognizers('188123456'));
    const brazilian = await setup().router.fetch(parcel({ tracking_number: '188123456', carrier_data: { lookup_country_hint: 'BR' } }), true);
    expect(brazilian.result.routing).toMatchObject({ recognizers: recognizers('188123456', 'BR') });
    // A parcel filed under a carrier keeps none.
    const filed = await setup().router.fetch(parcel({ carrier: 'yamato', tracking_number: '123456789012',
      carrier_data: { routing: state({ configured_carrier: 'yamato', recognizers: ['dhl-express'], detected: null }) } }), true);
    expect(filed.result.routing).not.toHaveProperty('recognizers');
    expect(filed.result.routing).not.toHaveProperty('detected');
  });

  it('notes the carrier a provider\'s saved names read as, for a release that reads them otherwise', async () => {
    const named = async (reported_carriers?: string[]) => (await setup().router.fetch(parcel({ tracking_number: '1234567891',
      carrier_data: { ...(reported_carriers ? { reported_carriers } : {}), routing: state({ named: 'yamato' }) } }), true)).result.routing;
    expect(await named(['DHL Express'])).toMatchObject({ named: 'dhl-express' });
    expect(await named(['Example Transport'])).toMatchObject({ named: null });
    expect(await named()).not.toHaveProperty('named');
  });

  it('confirms the filed carrier from its local-clock answer, so a provider naming it does not ask it again', async () => {
    fixedPlan('Ship24', '17TRACK');
    const { router, direct, universal } = setup();
    direct.mockResolvedValue(yearlessYamato());
    universal.mockResolvedValue({ ...history(), discovered_carrier: 'yamato' });
    const filed = (routing?: JsonObject) => parcel({ carrier: 'yamato', tracking_number: '123456789012',
      ...(routing ? { carrier_data: { routing } } : {}) });
    const first = await router.fetch(filed(), true);
    expect(direct).toHaveBeenCalledOnce();
    expect(first.result).toMatchObject({ tracking_provider: 'Ship24', carrier_answered: true,
      routing: { confirmed_carrier: 'yamato', confirmed_number: '123456789012', direct_retry_at: '2026-09-10T18:00:00.000Z' } });
    expect(vi.mocked(monitoring.reportRoutingEvent)).not.toHaveBeenCalledWith('direct_carrier_discovered', expect.anything());
    const later = setup(new Date('2026-09-10T12:30:00Z'));
    later.universal.mockResolvedValue({ ...history(), discovered_carrier: 'yamato' });
    const next = await later.router.fetch(filed(first.result.routing as JsonObject), true);
    expect(later.direct).not.toHaveBeenCalled();
    expect(later.universal).toHaveBeenCalledOnce();
    expect(next.result.routing).toMatchObject({ direct_retry_at: '2026-09-10T18:00:00.000Z' });
  });

  describe('a provider that only guesses the clock of the day the filed carrier gives a scan', () => {
    // Yamato dates its newest scan by its day alone, after one at 08:00 on its clock (UTC+9).
    const own = (): RoutedResult => ({ sourceCarrierId: 'yamato', swissPostReady: null, handoffFallbackErrorType: null,
      result: { status: 'out_for_delivery', current_stage: 'out_for_delivery', last_update: null, last_update_local: '2026-09-10',
        events: [
          { local_time: '2026-09-10', description: 'Out for delivery', stage: 'out_for_delivery' },
          { time: '2026-09-10T08:00:00+09:00', local_time: '2026-09-10T08:00:00', description: 'Arrived at the depot', stage: 'in_transit' },
        ] } });
    // The provider's copy of those two scans; a midnight it gives the day sorts before the depot.
    const copy = (newest: { time?: string; local_time?: string }): CarrierResult => ({ status: 'in_transit', current_stage: 'in_transit',
      last_update: '2026-09-09T23:00:00Z', events: [
        { time: '2026-09-09T23:00:00Z', description: 'Arrived at the depot', stage: 'in_transit' },
        { ...newest, description: 'Out for delivery', stage: 'out_for_delivery' },
      ] });
    const filed = (routing: JsonObject, stage = 'in_transit') => parcel({ carrier: 'yamato', tracking_number: '123456789012',
      current_stage: stage, carrier_data: { routing } });
    async function kept(newest: { time?: string; local_time?: string } = { time: '2026-09-09T15:00:00Z' }) {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(own());
      universal.mockResolvedValue(copy(newest));
      return router.fetch(filed(state({ configured_carrier: 'yamato' })), true);
    }

    it.each([
      ['midnight on the carrier\'s clock', { time: '2026-09-09T15:00:00Z' }],
      ['midnight UTC', { time: '2026-09-10T00:00:00Z' }],
      ['the day alone', { local_time: '2026-09-10' }],
    ])('keeps the carrier\'s answer, its scans in its order, when the provider gives the day %s', async (_label, newest) => {
      const result = await kept(newest);
      expect(result.sourceCarrierId).toBe('yamato');
      expect(result.result).toMatchObject({ current_stage: 'out_for_delivery' });
      expect(result.result).not.toHaveProperty('tracking_provider');
      expect(result.result).not.toHaveProperty('direct_local_fallback');
      expect(result.result.routing).toMatchObject({ preferred_provider: 'Ship24', provider_copy: { carrier: 'yamato', number: '123456789012',
        scans: 2, stage: 'out_for_delivery', provider: 'Ship24', checked_at: time.toISOString(), kept: true } });
      expect((result.result.routing as JsonObject).direct_retry_at).toBeUndefined();
    });

    it('serves scheduled checks with the carrier\'s answer alone while it stays the same', async () => {
      const first = await kept();
      const later = setup(new Date('2026-09-10T12:02:00Z'));
      later.direct.mockResolvedValue(own());
      const result = await later.router.fetch(filed(first.result.routing as JsonObject, 'out_for_delivery'), true);
      expect(later.direct).toHaveBeenCalledOnce();
      expect(later.universal).not.toHaveBeenCalled();
      expect(result.sourceCarrierId).toBe('yamato');
      expect(result.result).not.toHaveProperty('direct_local_fallback');
      expect(result.result.routing).toMatchObject({ provider_copy: { checked_at: time.toISOString(), kept: true } });
      expect((result.result.routing as JsonObject).next_check_at).toBeUndefined();
    });

    it.each([
      ['a clock of its own', copy({ time: '2026-09-10T01:30:00Z' })],
      ['a scan the carrier does not list', { ...copy({ time: '2026-09-09T15:00:00Z' }),
        events: [...copy({ time: '2026-09-09T15:00:00Z' }).events!, { time: '2026-09-09T12:00:00Z', description: 'Label created', stage: 'registered' }] }],
    ])('stays on the provider when it gives the day %s', async (_label, provider) => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(own());
      universal.mockResolvedValue(provider);
      const result = await router.fetch(filed(state({ configured_carrier: 'yamato' })), true);
      expect(result.result.tracking_provider).toBe('Ship24');
      expect(result.result.routing).not.toHaveProperty('provider_copy');
    });
  });

  describe('a filed carrier that gives a day alone no clock by design', () => {
    // BRT dates its delivery round by the day alone, after a depot scan on Rome's clock; the numbers and wording are invented.
    const round = (carrier: string, depot: CarrierEvent = { time: '2026-09-10T07:40:00+02:00', local_time: '2026-09-10T07:40:00' }): RoutedResult => ({
      sourceCarrierId: carrier, swissPostReady: null, handoffFallbackErrorType: null,
      result: { status: 'out_for_delivery', current_stage: 'out_for_delivery', last_update: null, last_update_local: '2026-09-10', events: [
        { local_time: '2026-09-10', description: 'Out for delivery', stage: 'out_for_delivery' },
        { ...depot, description: 'Arrived at the depot', stage: 'in_transit' },
      ] } });
    async function check(carrier: string, number: string, answer = round(carrier)) {
      fixedPlan('Ship24', '17TRACK');
      const checked = setup();
      checked.direct.mockResolvedValue(answer);
      checked.universal.mockResolvedValue({ status: 'out_for_delivery', current_stage: 'out_for_delivery', last_update: '2026-09-09T22:00:00Z',
        events: [{ time: '2026-09-09T22:00:00Z', description: 'Out for delivery', stage: 'out_for_delivery' },
          { time: '2026-09-10T05:40:00Z', description: 'Arrived at the depot', stage: 'in_transit' }] });
      const result = await checked.router.fetch(parcel({ carrier, tracking_number: number, current_stage: 'in_transit',
        carrier_data: { routing: state({ configured_carrier: carrier }) } }), true);
      return { ...checked, result };
    }

    it('serves the carrier\'s answer, the day as it gave it, and asks no provider for its clock', async () => {
      const { result, direct, universal } = await check('brt', '19999999999980');
      expect(direct).toHaveBeenCalledOnce();
      expect(universal).not.toHaveBeenCalled();
      expect(result.sourceCarrierId).toBe('brt');
      expect(result.result).not.toHaveProperty('tracking_provider');
      expect(result.result).not.toHaveProperty('direct_local_fallback');
      expect(result.result.events?.[0]).toEqual({ local_time: '2026-09-10', description: 'Out for delivery', stage: 'out_for_delivery' });
      expect(result.result.routing).toMatchObject({ confirmed_carrier: 'brt' });
      expect((result.result.routing as JsonObject).direct_retry_at).toBeUndefined();
    });

    it('still asks a provider to date a wall clock no zone settles', async () => {
      const { result, universal } = await check('brt', '19999999999980', round('brt', { local_time: '2026-09-10T07:40:00' }));
      expect(universal).toHaveBeenCalled();
      expect(result.result.tracking_provider).toBe('Ship24');
    });

    it.each([
      ['Yamato', 'yamato', '123456789012'],
      ['GLS Italy', 'gls-it', 'GL000000001'],
    ])('still asks a provider for the day %s, whose scans normally carry a clock, gives alone', async (_name, carrier, number) => {
      const { universal } = await check(carrier, number);
      expect(universal).toHaveBeenCalled();
    });
  });

  describe('a provider that only dates the filed carrier\'s local-clock answer', () => {
    const local = (scans = 1, stage = 'in_transit'): RoutedResult => ({ sourceCarrierId: 'yamato', swissPostReady: null, handoffFallbackErrorType: null,
      result: { status: 'in_transit', current_stage: stage, last_update: null,
        events: Array.from({ length: scans }, (_, index) => ({ local_time: `2026-09-10T0${index + 1}:00:00`, description: `Scan ${index + 1}`, stage })) } });
    const dated = (scans = 1, stage = 'in_transit'): CarrierResult => ({ status: 'in_transit', current_stage: stage, last_update: '2026-09-10T11:00:00Z',
      events: Array.from({ length: scans }, (_, index) => ({ time: `2026-09-10T0${index + 1}:00:00Z`, description: `Scan ${index + 1}`, stage })) });
    // The parcel shows the provider's dated copy of the carrier's scans.
    const filed = (routing: JsonObject) => parcel({ carrier: 'yamato', tracking_number: '123456789012', current_stage: 'in_transit',
      carrier_data: { tracking_provider: 'Ship24', routing } });
    async function copied() {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(local());
      universal.mockResolvedValue(dated());
      const result = await router.fetch(filed(state({ configured_carrier: 'yamato' })), true);
      return result.result.routing as JsonObject;
    }

    it('keeps the carrier first and remembers what the provider held', async () => {
      const routing = await copied();
      expect(routing).toMatchObject({ confirmed_carrier: 'yamato', preferred_provider: 'Ship24', provider_copy: {
        carrier: 'yamato', number: '123456789012', scans: 1, stage: 'in_transit', provider: 'Ship24', checked_at: time.toISOString() } });
      expect(routing.direct_retry_at).toBeUndefined();
    });

    // The sync may hold a stage of its own, such as a later one the provider no longer shows.
    it.each(['in_transit', 'out_for_delivery'])('is not asked again on a scheduled check while the carrier\'s answer stays the same (%s shown)', async (shown) => {
      const routing = await copied();
      const later = setup(new Date('2026-09-10T12:30:00Z'));
      later.direct.mockResolvedValue(local());
      const result = await later.router.fetch({ ...filed(routing), current_stage: shown }, true);
      expect(later.direct).toHaveBeenCalledOnce();
      expect(later.universal).not.toHaveBeenCalled();
      expect(result).toMatchObject({ sourceCarrierId: 'yamato', result: { direct_local_fallback: true,
        routing: { provider_copy: { checked_at: time.toISOString() }, next_check_at: '2026-09-10T12:45:00.000Z' } } });
    });

    it.each([
      ['a new scan', local(2), true, '2026-09-10T12:30:00Z'],
      ['a new stage', local(1, 'customs'), true, '2026-09-10T12:30:00Z'],
      ['a refresh by hand', local(), false, '2026-09-10T12:30:00Z'],
      ['6 h', local(), true, '2026-09-10T18:00:00Z'],
    ])('is asked again after %s', async (_label, answer, scheduled, at) => {
      const routing = await copied();
      const later = setup(new Date(at));
      later.direct.mockResolvedValue(answer);
      later.universal.mockResolvedValue(dated(answer.result.events!.length, String(answer.result.current_stage)));
      const result = await later.router.fetch(filed(routing), scheduled);
      expect(later.universal).toHaveBeenCalledOnce();
      expect(result.result).toMatchObject({ tracking_provider: 'Ship24', routing: { provider_copy: {
        scans: answer.result.events!.length, stage: answer.result.current_stage, checked_at: new Date(at).toISOString() } } });
    });

    it('stays on the provider when it holds scans the carrier does not list', async () => {
      const routing = await copied();
      const later = setup(new Date('2026-09-10T12:30:00Z'));
      later.direct.mockResolvedValue(local(2));
      later.universal.mockResolvedValue(dated(3));
      const result = await later.router.fetch(filed(routing), true);
      expect(result.result.tracking_provider).toBe('Ship24');
      expect(result.result.routing).not.toHaveProperty('provider_copy');
      expect(result.result.routing).toMatchObject({ direct_retry_at: '2026-09-10T18:30:00.000Z' });
      // Its next check asks the provider alone, as before.
      const next = setup(new Date('2026-09-10T13:00:00Z'));
      await next.router.fetch(filed(result.result.routing as JsonObject), true);
      expect(next.direct).not.toHaveBeenCalled();
      expect(next.universal).toHaveBeenCalledOnce();
    });

    it.each([
      ['number', { number: '123456789013' }],
      ['carrier', { carrier: 'sagawa' }],
    ])('is not matched against another %s', async (_label, other) => {
      const routing = await copied();
      const later = setup(new Date('2026-09-10T12:30:00Z'));
      later.direct.mockResolvedValue(local());
      await later.router.fetch(filed({ ...routing, provider_copy: { ...routing.provider_copy as JsonObject, ...other } }), true);
      expect(later.universal).toHaveBeenCalledOnce();
    });

    it.each([
      ["another provider's history", 'in_transit', '17TRACK'],
      ['a pending parcel', 'pending', 'Ship24'],
    ])('asks the carrier again in 6 h when the parcel shows %s', async (_label, stage, provider) => {
      const routing = await copied();
      const later = setup(new Date('2026-09-10T12:30:00Z'));
      later.direct.mockResolvedValue(local());
      later.universal.mockResolvedValue(dated());
      const result = await later.router.fetch({ ...filed(routing), current_stage: stage,
        carrier_data: { tracking_provider: provider, routing } }, true);
      expect(later.universal).toHaveBeenCalledOnce();
      // The copy keeps its time, so it lapses rather than being renewed on every check.
      expect(result.result.routing).toMatchObject({ provider_copy: { checked_at: time.toISOString() },
        direct_retry_at: '2026-09-10T18:30:00.000Z' });
    });

    it('keeps no copy of a pending answer, and keeps the carrier first until the parcel moves', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(local(1, 'pending'));
      universal.mockResolvedValue(dated(1, 'pending'));
      const pending = (routing: JsonObject) => ({ ...filed(routing), current_stage: 'pending' });
      const result = await router.fetch(pending(state({ configured_carrier: 'yamato' })), true);
      expect(result.result).toMatchObject({ tracking_provider: 'Ship24', carrier_answered: true });
      expect(result.result.routing).not.toHaveProperty('provider_copy');
      expect((result.result.routing as JsonObject).direct_retry_at).toBeUndefined();
      // A new parcel's next check, 16 min later: the carrier's first scan serves it.
      const later = setup(new Date('2026-09-10T12:16:00Z'));
      later.direct.mockResolvedValue(local());
      later.universal.mockResolvedValue(dated(1, 'pending'));
      const moved = await later.router.fetch(pending(result.result.routing as JsonObject), true);
      expect(later.direct).toHaveBeenCalledExactlyOnceWith(expect.anything(), 'yamato');
      expect(moved).toMatchObject({ sourceCarrierId: 'yamato', result: { direct_local_fallback: true, current_stage: 'in_transit' } });
      // A provider dating movement holds the carrier to its 6 h, as before.
      const dates = setup(new Date('2026-09-10T12:32:00Z'));
      dates.direct.mockResolvedValue(local(1, 'pending'));
      const served = await dates.router.fetch(pending(result.result.routing as JsonObject), true);
      expect(served.result).toMatchObject({ tracking_provider: 'Ship24', routing: { direct_retry_at: '2026-09-10T18:32:00.000Z' } });
    });

    it('forgets the copy when the carrier fails and a provider holds more', async () => {
      const routing = await copied();
      const later = setup(new Date('2026-09-10T12:30:00Z'));
      later.direct.mockRejectedValue(new Error('down'));
      later.universal.mockResolvedValue(dated(2));
      const result = await later.router.fetch(filed(routing), true);
      expect(result.result.routing).not.toHaveProperty('provider_copy');
    });

    it('asks a carrier chosen by hand first, after the one it replaced answered with local clocks only', async () => {
      const routing = await copied();
      const later = setup(new Date('2026-09-10T12:30:00Z'));
      later.direct.mockImplementation(async (_parcel, carrier) => {
        if (carrier === 'yamato') return local();
        throw new Error('down');
      });
      later.universal.mockResolvedValue(dated());
      const moved = (saved: JsonObject) => ({ ...filed(saved), carrier: 'sagawa' });
      const result = await later.router.fetch(moved(routing), false);
      expect(later.direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['sagawa', 'yamato']);
      expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
      const next = setup(new Date('2026-09-10T13:00:00Z'));
      next.universal.mockResolvedValue(dated());
      await next.router.fetch(moved(result.result.routing as JsonObject), true);
      expect(next.direct.mock.calls[0][1]).toBe('sagawa');
    });
  });

  describe('an unknown parcel whose detected or named carrier answers with local clocks only', () => {
    // A synthetic number in 17FEIA's own shape: detection names the carrier with high confidence.
    const number = 'FEIXY0000000001YQ';
    const local = (carrier = '17feia'): RoutedResult => ({ sourceCarrierId: carrier, swissPostReady: null, handoffFallbackErrorType: null,
      result: { status: 'in_transit', current_stage: 'in_transit', last_update: null, last_update_local: '2026-09-10T09:00:00',
        events: [{ local_time: '2026-09-10T09:00:00', description: 'Departed the sorting centre', stage: 'in_transit' }] } });
    // Filed before detection named the carrier, with a provider's timeline saved since.
    const filed = (routing: JsonObject = {}, overrides: JsonObject = {}) => parcel({ tracking_number: number, current_stage: 'in_transit',
      carrier_data: { routing: state({ last_event_at: '2026-09-10T10:00:00.000Z', ...routing }) }, ...overrides });
    // First and last mile: no single carrier for the provider to name.
    const legs = (result: CarrierResult) => ({ ...result, reported_carriers: ['17FEIA', 'DPD'] });

    it('takes the carrier once a provider dates the progress, as a parcel added with it would', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockResolvedValue(local());
      universal.mockResolvedValue(legs(history()));
      const result = await router.fetch(filed(), false);
      expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ carrier: '17feia' }), '17feia');
      expect(result).toMatchObject({ sourceCarrierId: 'unknown', correction: { carrier: '17feia', trackingUrl: null, postcode: null },
        result: { tracking_provider: 'Ship24', carrier_answered: true, discovered_carrier: '17feia',
          routing: { configured_carrier: '17feia', discovered_carrier: '17feia' },
          direct_local_history: { carrier: '17feia', number, events: [expect.objectContaining({ local_time: '2026-09-10T09:00:00' })] } } });
      expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
      // Taken, its answer is not left set aside.
      expect(result.result.routing).not.toHaveProperty('set_aside');
      expect(result.result).not.toHaveProperty('auto_changed_from');
      // Filed under the carrier, its next answer is the filed carrier's local fallback.
      const next = setup(new Date('2026-09-10T19:00:00Z'));
      next.direct.mockResolvedValue(local());
      next.universal.mockResolvedValue(legs(history('2026-09-10T18:00:00Z')));
      const again = await next.router.fetch(filed({}, { carrier: '17feia', carrier_data: { routing: result.result.routing } }), false);
      expect(next.direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ carrier: '17feia', carrier_data: expect.objectContaining({ routing: expect.anything() }) }), '17feia');
      expect(again.correction).toBeUndefined();
      expect(again.result).toMatchObject({ tracking_provider: 'Ship24', carrier_answered: true, direct_local_history: { carrier: '17feia' } });
    });

    it('files the parcel under it and serves its answer while no provider has progress', async () => {
      fixedPlan('Ship24', '17TRACK');
      const taken = (result: RoutedResult) => {
        expect(result).toMatchObject({ sourceCarrierId: '17feia', correction: { carrier: '17feia', trackingUrl: null, postcode: null },
          result: { direct_local_fallback: true, auto_changed_from: 'unknown', auto_changed_to: '17feia',
            routing: { configured_carrier: '17feia', confirmed_carrier: '17feia', confirmed_number: number },
            direct_local_history: { carrier: '17feia', number } } });
        expect(result.result).not.toHaveProperty('tracking_provider');
        expect(result.result.routing).not.toHaveProperty('set_aside');
      };
      const failing = setup();
      failing.direct.mockResolvedValue(local());
      failing.universal.mockRejectedValue(new NotFoundError('Ship24'));
      taken(await failing.router.fetch(filed(), false));
      // A registration alone, for a parcel still waiting for movement and for one that has moved.
      for (const stage of ['pending', 'in_transit']) {
        const thin = setup();
        thin.direct.mockResolvedValue(local());
        thin.universal.mockResolvedValue(legs(thinHistory()));
        const result = await thin.router.fetch(filed({}, { current_stage: stage }), false);
        taken(result);
        // Filed under it, the carrier is asked first, and its answer still serves.
        const next = setup(new Date('2026-09-10T13:00:00Z'));
        next.direct.mockResolvedValue(local());
        next.universal.mockResolvedValue(legs(thinHistory()));
        const again = await next.router.fetch(filed({}, { carrier: '17feia', current_stage: 'in_transit',
          carrier_data: { routing: result.result.routing } }), false);
        expect(next.direct.mock.calls[0][1]).toBe('17feia');
        expect(again.correction).toBeUndefined();
        expect(again).toMatchObject({ sourceCarrierId: '17feia', result: { direct_local_fallback: true } });
      }
    });

    it('files the parcel under the carrier a provider named, while that provider has no progress', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockImplementation(async (_parcel, asked: string) => local(asked));
      universal.mockResolvedValue({ ...thinHistory(), discovered_carrier: '17feia', reported_carriers: ['17FEIA'] });
      const result = await router.fetch(filed({ discovered_carrier: '17feia' }, { tracking_number: 'TEST1234', current_stage: 'pending' }), false);
      expect(result).toMatchObject({ sourceCarrierId: '17feia', correction: { carrier: '17feia' },
        result: { direct_local_fallback: true, routing: { configured_carrier: '17feia', confirmed_carrier: '17feia' } } });
    });

    it('does not file the parcel from an answer showing only a registration', async () => {
      fixedPlan('Ship24', '17TRACK');
      const registered = (): RoutedResult => ({ ...local(), result: { status: 'pending', current_stage: 'registered', last_update: null,
        events: [{ local_time: '2026-09-10T09:00:00', description: 'Shipment information received', stage: 'registered' }] } });
      // No provider answers, or one shows a registration too.
      for (const answer of [async () => { throw new NotFoundError('Ship24'); }, async () => thinHistory()]) {
        const { router, direct, universal } = setup();
        direct.mockResolvedValue(registered());
        universal.mockImplementation(answer);
        const outcome = await router.fetch(filed({}, { current_stage: 'registered' }), false)
          .catch((error: unknown) => error as RoutingDeferred);
        const routing = outcome instanceof RoutingDeferred ? outcome.routing : outcome.result.routing;
        expect(outcome).not.toHaveProperty('correction');
        expect(routing).toMatchObject({ configured_carrier: 'unknown', set_aside: { '17feia': { reason: 'local_clock' } } });
        expect(routing).not.toHaveProperty('confirmed_carrier');
      }
    });

    it('leaves the parcel unknown when only recognition found the carrier and no provider has progress', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal, recognize } = setup();
      recognize.mockImplementation(async (asked: string) => ({ known: asked === 'sto' }));
      direct.mockImplementation(async (_parcel, asked: string) => local(asked));
      universal.mockResolvedValue(thinHistory());
      const result = await router.fetch(filed({}, { tracking_number: '770000000000001', current_stage: 'pending' }), false);
      expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ carrier: 'sto' }), 'sto');
      expect(result.correction).toBeUndefined();
      expect(result.result).toMatchObject({ tracking_provider: 'Ship24', routing: { configured_carrier: 'unknown' } });
    });

    it.each([
      ['a provider named', 'TEST1234', '17feia', { discovered_carrier: '17feia' }],
      // STO's 09:00 in Shanghai is 01:00 UTC, 10 hours before the provider's scan.
      ['recognition found for a shape detection is unsure of, whose scans the provider does not date', '770000000000001', 'sto', {}],
    ])('does not take a carrier %s', async (_label, trackingNumber, carrier, routing) => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal, recognize } = setup();
      recognize.mockImplementation(async (asked: string) => ({ known: asked === carrier }));
      direct.mockImplementation(async (_parcel, asked: string) => local(asked));
      universal.mockResolvedValue(legs(history()));
      const result = await router.fetch(filed(routing, { tracking_number: trackingNumber }), false);
      expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ carrier }), carrier);
      expect(result.correction).toBeUndefined();
      expect(result.result).toMatchObject({ tracking_provider: 'Ship24', routing: { configured_carrier: 'unknown',
        set_aside: { [carrier]: { reason: 'local_clock', checked_at: time.toISOString(), count: 1 } } } });
      expect((result.result.routing as JsonObject).set_aside).not.toHaveProperty([carrier, 'newest']);
    });

    it('counts a carrier\'s status alone that it sets aside as its own outcome', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      // The carrier's status alone, with no scan, on its own clock.
      direct.mockImplementation(async (_parcel, asked: string) => ({ ...local(asked), result: { status: 'in_transit', current_stage: 'in_transit',
        last_update: null, last_update_local: '2026-09-10T09:00:00', last_status_text: 'In transit', summary_only: true, events: [] } }));
      universal.mockResolvedValue(legs(history()));
      const mark = vi.spyOn(stepRecorder, 'markLookup');
      const result = await router.fetch(filed({ discovered_carrier: '17feia' }, { tracking_number: 'TEST1234' }), false);
      expect(mark).toHaveBeenCalledExactlyOnceWith('17feia', 'summary_only');
      expect(result.result).toMatchObject({ tracking_provider: 'Ship24', routing: { configured_carrier: 'unknown',
        set_aside: { '17feia': { reason: 'local_clock' } } } });
    });

    it.each([
      ['detection names', number, '17feia'],
      ['recognition found', '770000000000001', 'sto'],
    ])('does not take a reused number\'s old label from a carrier %s', async (_label, trackingNumber, carrier) => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal, recognize } = setup();
      recognize.mockImplementation(async (asked: string) => ({ known: asked === carrier }));
      // The number's earlier parcel, last winter, months before this one was added.
      direct.mockImplementation(async (_parcel, asked: string) => ({ ...local(asked), result: { ...local(asked).result,
        last_update_local: '2026-01-08T09:00:00', events: [{ local_time: '2026-01-08T09:00:00', description: 'Departed the sorting centre', stage: 'in_transit' }] } }));
      universal.mockResolvedValue(legs(history()));
      const mark = vi.spyOn(stepRecorder, 'markLookup');
      const result = await router.fetch(filed({}, { tracking_number: trackingNumber, created_at: '2026-09-01T00:00:00Z' }), false);
      expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ carrier }), carrier);
      expect(mark).toHaveBeenCalledWith(carrier, 'older_parcel');
      expect(result.correction).toBeUndefined();
      expect(result.result).toMatchObject({ tracking_provider: 'Ship24', routing: { configured_carrier: 'unknown' } });
      for (const key of ['carrier_answered', 'direct_local_history']) expect(result.result).not.toHaveProperty(key);
      expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
      expect(result.result.routing).not.toHaveProperty('set_aside');
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('foreign_history_rejected', expect.objectContaining({ provider: carrier }));
    });

    it.each([
      ['a provider named before', 'TEST1234', '17feia', '17FEIA', { discovered_carrier: '17feia' }],
      // An older release's adapter refused the number; today's answers it.
      ['a provider named before, which refused the number then', 'TEST1234', '17feia', '17FEIA', { discovered_carrier: '17feia',
        failures: { '17feia': { kind: 'schema', count: 5, retry_at: '2026-09-09T06:00:00Z', user_error: 'carrier:invalid_input' } } }],
      ['recognition found', '770000000000001', 'sto', 'STO Express', {}],
    ])('takes a carrier %s once the provider dating the progress names it alone', async (_label, trackingNumber, carrier, name, routing) => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal, recognize } = setup();
      recognize.mockImplementation(async (asked: string) => ({ known: asked === carrier }));
      direct.mockImplementation(async (_parcel, asked: string) => local(asked));
      universal.mockResolvedValue({ ...history(), discovered_carrier: carrier, reported_carriers: [name] });
      const result = await router.fetch(filed(routing, { tracking_number: trackingNumber }), false);
      expect(direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ carrier }), carrier);
      expect(result).toMatchObject({ correction: { carrier, trackingUrl: null, postcode: null },
        result: { tracking_provider: 'Ship24', carrier_answered: true, discovered_carrier: carrier,
          routing: { configured_carrier: carrier, discovered_carrier: carrier }, direct_local_history: { carrier } } });
      expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
      expect(result.result.routing).not.toHaveProperty(['failures', carrier]);
      expect(result.result.routing).not.toHaveProperty('set_aside');
    });

    describe('a carrier only recognition found, whose scans a provider naming no carrier dates', () => {
      // A shape detection is unsure of: recognition asks STO, whose catalog zone is Asia/Shanghai,
      // among others. Its answer's 09:00 there is 01:00 UTC.
      const trackingNumber = '770000000000001';
      const dating = (time = '2026-09-10T01:00:00Z', stage = 'in_transit', description = 'In transit'): CarrierResult => ({
        status: 'in_transit', current_stage: stage, last_update: time, events: [{ time, description, stage }] });
      const check = async (known: string[], provider: CarrierResult, routing: JsonObject = {}, number = trackingNumber) => {
        fixedPlan('Postal Ninja');
        const { router, direct, universal, recognize } = setup();
        recognize.mockImplementation(async (asked: string) => ({ known: known.includes(asked) }));
        direct.mockImplementation(async (_parcel, asked: string) => local(asked));
        universal.mockResolvedValue(provider);
        const result = await router.fetch(filed({ last_event_at: '2026-09-10T01:00:00.000Z', ...routing },
          { tracking_number: number }), false);
        expect(direct.mock.calls.map(([, carrier]) => carrier).sort()).toEqual([...known].sort());
        return result;
      };

      it.each([
        ['to the minute', '2026-09-10T01:00:42Z'],
        ['an hour off, as a scan on the Canary Islands is on Madrid\'s clock', '2026-09-10T02:00:00Z'],
      ])('files the parcel under it, confirmed as a probe\'s dated answer would be, when the scans match %s', async (_label, time) => {
        const result = await check(['sto'], dating(time));
        expect(result).toMatchObject({ sourceCarrierId: 'unknown', correction: { carrier: 'sto', trackingUrl: null, postcode: null },
          result: { tracking_provider: 'Postal Ninja', carrier_answered: true, auto_changed_from: 'unknown', auto_changed_to: 'sto',
            routing: { configured_carrier: 'sto', confirmed_carrier: 'sto', confirmed_number: trackingNumber,
              confirmed_tracking_url: null, confirmed_postcode: null },
            direct_local_history: { carrier: 'sto', number: trackingNumber, events: [expect.objectContaining({ local_time: '2026-09-10T09:00:00' })] } } });
        expect(result.result.routing).not.toHaveProperty('set_aside');
        expect(result.result.routing).not.toHaveProperty('discovered_carrier');
        expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('candidate_probe_confirmed', expect.objectContaining({ carrier: 'unknown', provider: 'sto' }));
      });

      it('files the parcel under it again, without reporting it again, once the sync cleared that confirmation', async () => {
        const result = await check(['sto'], dating(), { cleared_confirmation: { carrier: 'sto', number: trackingNumber } });
        expect(result).toMatchObject({ correction: { carrier: 'sto' },
          result: { routing: { configured_carrier: 'sto', confirmed_carrier: 'sto', confirmed_number: trackingNumber } } });
        expect(result.result.routing).not.toHaveProperty('cleared_confirmation');
        expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('candidate_probe_confirmed', expect.anything());
      });

      it.each([
        ['scans that match by an offset that is no whole hour', ['sto'], dating('2026-09-10T01:30:00Z'), trackingNumber],
        ['a scan of another stage', ['sto'], dating('2026-09-10T01:00:00Z', 'out_for_delivery', 'Out for delivery'), trackingNumber],
        // Twelve digits whose Japan Post check holds: no number evidence backs either carrier, so recognition settles on neither.
        ['recognition that knows two carriers', ['brt', 'japan-post'], dating(), '123456789046'],
        // BRT's catalog lists it in UTC: read there, its 09:00 would be the provider's.
        ['a carrier the catalog lists in UTC', ['brt'], dating('2026-09-10T09:00:00Z'), trackingNumber],
        // Read as UTC, it would be STO's scan.
        ['provider times without an offset', ['sto'], dating('2026-09-10T01:00:00'), trackingNumber],
      ] as const)('leaves the parcel unknown on %s', async (_label, known, provider, number) => {
        const result = await check([...known], provider, {}, number);
        expect(result.correction).toBeUndefined();
        expect(result.result).toMatchObject({ tracking_provider: 'Postal Ninja', routing: { configured_carrier: 'unknown',
          set_aside: Object.fromEntries(known.map((carrier) => [carrier, expect.objectContaining({ reason: 'local_clock' })])) } });
        expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
        expect(result.result).not.toHaveProperty('auto_changed_from');
        expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('candidate_probe_confirmed', expect.anything());
      });
    });

    it('keeps the local history of the carrier it takes, not of one asked before it', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal, recognize } = setup();
      // The hint saved by an earlier check is asked first; recognition then finds STO, the provider's carrier.
      recognize.mockImplementation(async (asked: string) => ({ known: asked === 'sto' }));
      direct.mockImplementation(async (_parcel, asked: string) => local(asked));
      universal.mockResolvedValue({ ...history(), discovered_carrier: 'sto', reported_carriers: ['STO Express'] });
      const result = await router.fetch(filed({ discovered_carrier: '17feia' }, { tracking_number: '123456789012' }), false);
      expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['17feia', 'sto']);
      expect(result).toMatchObject({ correction: { carrier: 'sto' },
        result: { carrier_answered: true, direct_local_history: { carrier: 'sto' } } });
    });

    it('does not replace a carrier already confirmed for the number', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      direct.mockImplementation(async (_parcel, carrier: string) => {
        if (carrier !== '17feia') throw new NotFoundError(carrier);
        return local();
      });
      universal.mockResolvedValue(legs(history()));
      const result = await router.fetch(filed({ confirmed_carrier: 'ups', confirmed_number: number }), false);
      expect(direct.mock.calls.map(([, carrier]) => carrier)).toEqual(['ups', '17feia']);
      expect(result.correction).toBeUndefined();
      expect(result.result.routing).toMatchObject({ configured_carrier: 'unknown', confirmed_carrier: 'ups' });
    });
  });

  it('keeps the origin watermark when a verified delivery partner confirms the same completion', async () => {
    const { router, direct, universal } = setup();
    direct.mockResolvedValue({ sourceCarrierId: 'posti', swissPostReady: null, handoffFallbackErrorType: null,
      earlierCarrierId: 'la-poste', earlierResult: { status: 'delivered', last_update: '2026-09-10T11:00:00Z' },
      result: { status: 'delivered', last_update: '2026-09-10T10:00:00Z',
        original_carrier: 'la-poste', active_tracking_carrier: 'posti', active_tracking_number: 'CW123456785FR' } });
    const result = await router.fetch(parcel({ carrier: 'la-poste', tracking_number: 'CW123456785FR' }), false);
    expect(result.result.routing).toMatchObject({ last_event_at: '2026-09-10T11:00:00.000Z' });
    expect(result.result.active_tracking_carrier).toBe('posti');
    expect(result.correction).toBeUndefined();
    expect(universal).not.toHaveBeenCalled();
  });

  it('keeps an earlier carrier asked again after the handoff out of the watermark', async () => {
    const { router, direct } = setup();
    direct.mockResolvedValue({ sourceCarrierId: 'posti', swissPostReady: null, handoffFallbackErrorType: null,
      earlierCarrierId: 'la-poste', earlierFollowUp: true, earlierResult: { status: 'in_transit', last_update: '2026-09-10T11:00:00Z' },
      result: { status: 'in_transit', last_update: '2026-09-10T10:00:00Z' } });
    const result = await router.fetch(parcel({ carrier: 'la-poste', tracking_number: 'CW123456785FR', carrier_data: {
      original_carrier: 'la-poste', active_tracking_carrier: 'posti', active_tracking_number: 'CW123456785FR' } }), true);
    expect(result.result.routing).toMatchObject({ last_event_at: '2026-09-10T10:00:00.000Z' });
    expect(result.earlierResult).toMatchObject({ last_update: '2026-09-10T11:00:00Z' });
  });
});

describe('coverage-based provider order', () => {
  const sources = (universal: ReturnType<typeof vi.fn>) => universal.mock.calls.map(([source]) => source);
  it('asks the providers with a carrier\'s fullest history first', async () => {
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new Error('carrier down'));
    universal.mockRejectedValueOnce(new NoHistoryError('17TRACK', 'no history'));
    await router.fetch(parcel({ carrier: 'usps' }), false);
    // 17TRACK had USPS's full history; Ship24, which had none, comes after it.
    expect(sources(universal)[0]).toBe('17TRACK');
    expect(sources(universal)[1]).not.toBe('17TRACK');
  });
  it('orders by the carrier a provider discovered when the parcel has none', async () => {
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new Error('carrier down'));
    await router.fetch(parcel({ carrier_data: { routing: state({ discovered_carrier: 'usps' }) } }), false);
    expect(sources(universal)).toEqual(['17TRACK']);
  });
  it('asks a fuller provider before the one a parcel stays with, within its own backoff', async () => {
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new Error('carrier down'));
    // Ship24 was label-only for a La Poste reference.
    const pinned = (extra: JsonObject = {}) => parcel({ carrier: 'la-poste', carrier_data: { routing: state({
      configured_carrier: 'la-poste', preferred_provider: 'Ship24', preferred_number: 'TEST1234', last_success_at: '2026-09-09T12:00:00Z', ...extra }) } });
    const moved = await router.fetch(pinned(), false);
    expect(universal).toHaveBeenCalledOnce();
    const [fullest] = sources(universal);
    expect(fullest).not.toBe('Ship24');
    expect(moved.result.routing).toMatchObject({ preferred_provider: fullest });
    // Fuller providers without this parcel wait out their backoff while the parcel stays where it was.
    universal.mockClear().mockImplementation(async source => {
      if (source !== 'Ship24') throw new NoHistoryError(source, 'no history');
      return history();
    });
    const kept = await router.fetch(pinned(), false);
    const fuller = sources(universal).slice(0, -1);
    expect(sources(universal).at(-1)).toBe('Ship24');
    expect(fuller).toEqual(expect.arrayContaining(['Ordertracker', '17TRACK']));
    expect(kept.result.routing).toMatchObject({ preferred_provider: 'Ship24', failures: {
      ...Object.fromEntries(fuller.map((source) => [source, { kind: 'no_history' }])),
      [fullest]: { kind: 'no_history', retry_at: '2026-09-10T12:15:00.000Z' } } });
    universal.mockClear();
    await router.fetch(parcel({ carrier: 'la-poste', carrier_data: kept.result }), false);
    expect(sources(universal)).toEqual(['Ship24']);
  });
  it('compares only with providers whose history for the carrier is as full', async () => {
    const plan = scraper.universalPlan({ carriers: ['la-poste'], trackingNumber: 'TEST1234' });
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new Error('carrier down'));
    const routing = state({ configured_carrier: 'la-poste', preferred_provider: '17TRACK', preferred_number: 'TEST1234',
      last_probe_at: '2026-09-08T12:00:00Z' });
    for (const cursor of [0, 1]) {
      universal.mockClear();
      await router.fetch(parcel({ carrier: 'la-poste', carrier_data: { routing: { ...routing, probe_cursor: cursor } } }), true);
      // Never the label-only Ship24: a provider whose La Poste history is as full as 17TRACK's.
      const [preferred, compared, ...more] = sources(universal);
      expect([preferred, more]).toEqual(['17TRACK', []]);
      expect(compared).not.toBe('Ship24');
      expect(plan.tier(compared)).toBe(plan.tier('17TRACK'));
    }
  });
  it('logs results that contradict the coverage evidence', async () => {
    // Evidence that only 17TRACK has the carrier's history, whatever the scraper's says for USPS.
    const plan = vi.spyOn(scraper, 'universalPlan').mockReturnValue({ sources: ['17TRACK', 'Ship24'], carrier: 'usps',
      tier: (source) => source === '17TRACK' ? 'full' : 'empty', rank: (source) => source === '17TRACK' ? 0 : 1 });
    const { router, direct, universal } = setup();
    direct.mockRejectedValue(new Error('carrier down'));
    universal.mockRejectedValueOnce(new NoHistoryError('17TRACK', 'no history'));
    await router.fetch(parcel({ carrier: 'usps' }), false);
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('coverage_contradicted', expect.objectContaining({ provider: 'Ship24', category: 'history' }));
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('coverage_contradicted', expect.objectContaining({ provider: '17TRACK', category: 'no_history' }));
    vi.mocked(monitoring.reportRoutingEvent).mockClear();
    plan.mockRestore();
    // Without evidence for the carrier, nothing contradicts it.
    const other = setup();
    other.universal.mockRejectedValueOnce(new NoHistoryError('Ship24', 'no history'));
    await other.router.fetch(parcel(), false);
    expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('coverage_contradicted', expect.anything());
  });
});

describe('rechecks of a number nobody has answered', () => {
  const sources = (universal: ReturnType<typeof vi.fn>) => universal.mock.calls.map(([source]) => source);
  const recheck = (check: ReturnType<typeof setup>, input: JsonObject) => check.router.fetch(input, true, undefined, false, true);
  // A number detection points to no carrier (TEST1234's shape lists GLS Germany, whose parcels Ship24 holds).
  const unseen = (overrides: JsonObject = {}) => parcel({ tracking_number: 'TEST12', ...overrides });
  it('contacts one universal provider at most, where a full check asks each in turn', async () => {
    const full = setup();
    full.universal.mockRejectedValue(new NotFoundError('Provider'));
    await full.router.fetch(unseen(), true).catch(() => null);
    expect(sources(full.universal)).toEqual(['Ship24', '17TRACK']);
    const first = setup();
    first.universal.mockRejectedValue(new NotFoundError('Provider'));
    const deferred = await recheck(first, unseen()).catch((error: unknown) => error);
    expect(deferred).toBeInstanceOf(RoutingDeferred);
    expect(sources(first.universal)).toEqual(['Ship24']);
    // The discovery cursor moves on: the next recheck of a number pointing to no provider starts with Ship24.
    const { routing } = deferred as RoutingDeferred;
    const next = setup(new Date('2026-09-12T12:00:00Z'));
    next.universal.mockRejectedValue(new NotFoundError('Provider'));
    await recheck(next, unseen({ carrier_data: { routing } })).catch(() => null);
    expect(sources(next.universal)).toEqual(['Ship24']);
  });
  it('skips a provider in backoff or cooling down for the next one it may ask', async () => {
    const cooling = setup();
    cooling.health.acquireTrackingProvider.mockResolvedValueOnce({ token: null, retry_at: '2026-09-10T13:00:00Z' });
    // Ten digits, likeliest DHL Express: Ship24 and 17TRACK had its full history.
    const answered = await recheck(cooling, unseen({ tracking_number: '1234567891' }));
    const [[resting]] = cooling.health.acquireTrackingProvider.mock.calls;
    const [asked, ...more] = sources(cooling.universal);
    expect(more).toEqual([]);
    expect([resting, asked].sort()).toEqual(['17TRACK', 'Ship24']);
    // A first answer joins the regular flow.
    expect(answered.result).toMatchObject({ tracking_provider: asked, routing: { last_success_at: time.toISOString() } });
    const backoff = setup();
    backoff.universal.mockRejectedValue(new NotFoundError('Provider'));
    await recheck(backoff, unseen({ tracking_number: '1234567891', carrier_data: { routing: state({
      failures: { '17TRACK': { count: 3, kind: 'not_found', retry_at: '2026-09-11T00:00:00Z' } } }) } })).catch(() => null);
    expect(sources(backoff.universal)).toEqual(['Ship24']);
    // 17TRACK, which nothing points to for this number, is not asked even when Ship24 is out.
    const out = setup();
    await recheck(out, unseen({ carrier_data: { routing: state({ failures: {
      Ship24: { count: 3, kind: 'not_found', retry_at: '2026-09-11T00:00:00Z' } } }) } })).catch(() => null);
    expect(out.universal).not.toHaveBeenCalled();
  });
  it('still asks the carriers that recognize the number', async () => {
    const { router, direct, universal, recognizeBrowser } = setup();
    recognizeBrowser.mockResolvedValue({ known: true, lastActivityAt: time.toISOString() });
    direct.mockImplementation(async (_parcel, carrier) => directValue(carrier));
    const result = await router.fetch(parcel({ tracking_number: '000000000011' }), true, undefined, false, true);
    expect(result.sourceCarrierId).toBe('fedex');
    expect(universal).not.toHaveBeenCalled();
  });
  it('asks the providers with history for the carrier the number points to', async () => {
    // A USPS number: 17TRACK had USPS's full history, Ship24 none.
    const usps = setup();
    usps.direct.mockRejectedValue(new NotFoundError('USPS'));
    usps.universal.mockRejectedValue(new NotFoundError('Provider'));
    await recheck(usps, parcel({ tracking_number: '9400111206206406260787' })).catch(() => null);
    expect(sources(usps.universal)).toEqual(['17TRACK']);
    expect(recheckSources('9400111206206406260787', ['Ship24', '17TRACK'])).toEqual(['17TRACK']);
    // Ten digits, likeliest DHL Express: Ship24 and 17TRACK had its full history.
    expect(recheckSources('1234567891', ['17TRACK', 'Ship24'])).toEqual(['Ship24', '17TRACK']);
    // A number pointing to no carrier with evidence gets the HTTP one.
    expect(recheckSources('NOSHAPE42', ['17TRACK', 'Ship24'])).toEqual(['Ship24']);
    // Evidence that no provider had the carrier's history leaves it too, and only providers the check may ask count.
    vi.spyOn(scraper, 'universalPlan').mockReturnValue({ sources: ['17TRACK', 'Ship24', 'Postal Ninja'], carrier: 'usps',
      tier: (source) => source === 'Postal Ninja' ? 'full' : 'empty', rank: () => 0 });
    expect(recheckSources('NOSHAPE42', ['17TRACK', 'Ship24'])).toEqual(['Ship24']);
    expect(recheckSources('NOSHAPE42', ['17TRACK', 'Ship24', 'Postal Ninja'])).toEqual(['Postal Ninja']);
  });
  it('asks one provider every third day about a number nothing has answered for 3 days after it was added', async () => {
    const day = 86_400_000;
    const at = (days: number) => new Date(time.getTime() + days * day);
    const old = (overrides: JsonObject = {}) => unseen({ created_at: at(-4).toISOString(), ...overrides });
    const check = async (days: number, input: JsonObject, scheduled = true) => {
      const run = setup(at(days));
      run.universal.mockRejectedValue(new NotFoundError('Provider'));
      run.direct.mockRejectedValue(new NotFoundError('Carrier'));
      const outcome = await run.router.fetch(input, scheduled).catch((error: unknown) => error);
      expect(outcome).toBeInstanceOf(RoutingDeferred);
      return { asked: sources(run.universal), routing: (outcome as RoutingDeferred).routing };
    };
    // Its first check nobody asked for from day 3 asks one provider, and keeps when.
    const first = await check(0, old());
    expect(first.asked).toEqual(['Ship24']);
    expect(first.routing.naming_asked_at).toBe(time.toISOString());
    // A day on, the next asks none, and the schedule waits for the third day, a day at most.
    vi.mocked(monitoring.reportRoutingEvent).mockClear();
    const rested = await check(1, old({ carrier_data: { routing: first.routing } }));
    expect(rested.asked).toEqual([]);
    expect(rested.routing.naming_asked_at).toBe(time.toISOString());
    expect(rested.routing.quiet_until).toBe(at(2).toISOString());
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('naming_spaced', expect.anything());
    expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('all_providers_unavailable', expect.anything());
    // A check someone asked for, as opening the parcel brings, asks every provider as before, and the next third day
    // counts from it.
    const opened = await check(1, old({ carrier_data: { routing: first.routing } }), false);
    expect(opened.asked).toEqual(expect.arrayContaining(['Ship24', '17TRACK']));
    expect(opened.routing.naming_asked_at).toBe(at(1).toISOString());
    expect((await check(3, old({ carrier_data: { routing: opened.routing } }))).asked).toEqual([]);
    // Three days on, one provider again: the discovery cursor moved on.
    expect((await check(3, old({ carrier_data: { routing: rested.routing } }))).asked).toEqual(['Ship24']);
    // Before day 3, every provider as before.
    expect((await check(0, unseen({ created_at: at(-2).toISOString() }))).asked).toEqual(['Ship24', '17TRACK']);
    // So for a parcel a provider tracks, one with progress, and one whose number a provider named.
    for (const routing of [state({ preferred_provider: 'Ship24', preferred_number: 'TEST12' }), state({ discovered_carrier: 'fedex' })]) {
      expect((await check(1, old({ carrier_data: { routing: { ...first.routing, ...routing } } }))).asked.length).toBeGreaterThan(1);
    }
    const moving = await check(1, old({ current_stage: 'in_transit', carrier_data: { routing: first.routing } }));
    expect(moving.asked.length).toBeGreaterThan(1);
    expect(moving.routing).not.toHaveProperty('naming_asked_at');
  });
});

describe('routingFailure with carrier package errors', () => {
  it('classifies by error kind before falling back to status sniffing', async () => {
    const { routingFailure } = await import('./trackingRouting');
    const errors = await import('universal-parcel-scraper');
    expect(routingFailure(new errors.NotFoundError('CTT'))).toEqual({ kind: 'not_found', retryAfterMs: 0 });
    expect(routingFailure(new errors.RateLimitedError('Ship24', 30_000))).toEqual({ kind: 'rate_limited', retryAfterMs: 30_000 });
    expect(routingFailure(new errors.ChallengeError('UPS'))).toEqual({ kind: 'verification', retryAfterMs: 0 });
    expect(routingFailure(new errors.SchemaError('DHL'))).toEqual({ kind: 'schema', retryAfterMs: 0 });
    expect(routingFailure(new errors.InputRequiredError('Heppner', 'the delivery postcode'))).toEqual({ kind: 'input_required', retryAfterMs: 0 });
    expect(routingFailure(new errors.InvalidInputError('Evri', 'Evri requires a 16-character tracking number'))).toEqual({ kind: 'invalid_input', retryAfterMs: 0 });
    expect(routingFailure(new errors.IndeterminateError('Colisweb'))).toEqual({ kind: 'transport', retryAfterMs: 0 });
    expect(routingFailure(new errors.IndeterminateError('Australia Post', undefined, { reason: 'several_parcels' }))).toEqual({ kind: 'invalid_input', retryAfterMs: 0 });
    expect(routingFailure(new Error('wrapped', { cause: new errors.NotFoundError('CTT') }))).toEqual({ kind: 'not_found', retryAfterMs: 0 });
    // Errors outside the taxonomy keep the historical status-based classification.
    expect(routingFailure(Object.assign(new Error('legacy'), { status: 429, retryAfterMs: 1_000 }))).toEqual({ kind: 'rate_limited', retryAfterMs: 1_000 });
    expect(routingFailure(new TypeError('bad payload'))).toEqual({ kind: 'schema', retryAfterMs: 0 });
  });
});

describe('universal preflight and recipient input', () => {
  it('reuses a selected carrier preflight whatever the country hint', async () => {
    const { router, direct, universal, health } = setup();
    direct.mockRejectedValue(new Error('carrier unavailable'));
    const cached = vi.fn((source) => source === 'Ship24' ? history() : undefined);
    router.options.takePrefetchedUniversal = cached;
    const result = await router.fetch(parcel({ carrier: 'dhl', carrier_data: { lookup_country_hint: 'FR' } }), false);
    expect(cached).toHaveBeenCalledWith('Ship24', 'TEST1234', null);
    expect(result.result.tracking_provider).toBe('Ship24');
    expect(universal).not.toHaveBeenCalled();
    expect(health.acquireTrackingProvider).not.toHaveBeenCalled();
  });
  it('labels prefetched provider history without waiting for blocked direct confirmation', async () => {
    const value = setup();
    value.router.options.takePrefetchedUniversal = vi.fn((source) => source === 'Ship24' ? { ...history(),
      discovered_carrier: 'dhl-express', reported_carriers: ['DHL Express'] } : undefined);
    const result = await value.router.fetch(parcel({ tracking_number: '1234567891' }), false);
    expect(result.correction).toEqual({ carrier: 'dhl-express', trackingUrl: null, postcode: null });
    expect(result.sourceCarrierId).toBe('unknown');
    expect(result.result.tracking_provider).toBe('Ship24');
    expect(result.result.routing).toMatchObject({ configured_carrier: 'dhl-express' });
    expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
    expect(result.result).not.toHaveProperty('auto_changed_from');
    expect(value.direct).not.toHaveBeenCalled();
    // The carrier is asked at the next run, not after the provider's spacing.
    expect(result.result.routing).not.toHaveProperty('next_check_at');
    expect(result.result.routing).toMatchObject({ carrier_named_at: expect.any(String) });
    value.direct.mockImplementation(async (_parcel, carrier) => directValue(carrier));
    const next = await value.router.fetch(parcel({ carrier: 'dhl-express', tracking_number: '1234567891',
      carrier_data: { routing: result.result.routing as JsonObject } }), true);
    expect(value.direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ carrier: 'dhl-express' }), 'dhl-express');
    expect(next.sourceCarrierId).toBe('dhl-express');
    expect(next.result.routing).not.toHaveProperty('carrier_named_at');
  });
  it('does not let a stranger\'s old delivery from the Add preflight keep the carriers that fit the number from being asked', async () => {
    // Another carrier delivered these digits in Nashville long before a reader in Finland typed them; FedEx knows them now.
    const old = new Date(time.getTime() - 300 * 24 * 60 * 60_000).toISOString();
    const served = async (country: string) => {
      const value = setup();
      value.router.options.takePrefetchedUniversal = vi.fn((source): CarrierResult | undefined => source === 'Ship24' ? { status: 'delivered', current_stage: 'delivered', last_update: old,
        discovered_carrier: 'usps', reported_carriers: ['USPS'], events: [{ time: old, location: 'Nashville, TN, US', description: 'Delivered', stage: 'delivered' }] } : undefined);
      value.recognizeBrowser.mockResolvedValue({ known: true, lastActivityAt: time.toISOString() });
      value.direct.mockImplementation(async (_parcel, carrier) => directValue(carrier));
      const { result, sourceCarrierId } = await value.router.fetch(parcel({ tracking_number: '000000000011', created_at: time.toISOString(),
        carrier_data: { lookup_country_hint: country } }), false);
      return sourceCarrierId === 'unknown' ? result.tracking_provider : sourceCarrierId;
    };
    expect(await served('FI')).toBe('fedex');
    expect(await served('US')).toBe('Ship24');
  });
  it('asks the carriers an all-digit number fits before taking the Add preflight\'s history, and only one that agrees serves it', async () => {
    const fedexNumber = '000000000011';
    // Ship24 and 17TRACK both answered the Add sheet.
    const prefetched = (extra: Partial<CarrierResult> = {}) => vi.fn((source: string) => ['Ship24', '17TRACK'].includes(source)
      ? { ...history(), tracking_provider: source, ...extra } : undefined);
    // The history names FedEx: FedEx's own lookup is asked first, and its parcel serves the check.
    const named = setup();
    named.router.options.takePrefetchedUniversal = prefetched({ discovered_carrier: 'fedex', destination_country: 'US' });
    named.recognizeBrowser.mockResolvedValue({ known: true, lastActivityAt: time.toISOString() });
    named.direct.mockImplementation(async (_parcel, carrier) => ({ ...directValue(carrier),
      result: { ...history(), destination_country: 'US' } }));
    const result = await named.router.fetch(parcel({ tracking_number: fedexNumber, created_at: time.toISOString() }), false);
    expect(result.sourceCarrierId).toBe('fedex');
    expect(result.result.routing).toMatchObject({ confirmed_carrier: 'fedex' });
    expect(named.recognizeBrowser.mock.calls[0]?.[0]).toBe('fedex');
    expect(named.universal).not.toHaveBeenCalled();
    // The history names another carrier: none is asked for its parcel, and the history serves the check.
    const other = setup();
    other.router.options.takePrefetchedUniversal = prefetched({ discovered_carrier: 'brt' });
    other.recognizeBrowser.mockResolvedValue({ known: true, lastActivityAt: time.toISOString() });
    other.direct.mockImplementation(async (_parcel, carrier) => {
      if (carrier === 'fedex') return directValue(carrier);
      throw new NotFoundError(carrier);
    });
    const kept = await other.router.fetch(parcel({ tracking_number: fedexNumber, created_at: time.toISOString() }), false);
    expect(other.direct).not.toHaveBeenCalledWith(expect.anything(), 'fedex');
    expect(other.universal).not.toHaveBeenCalled();
    expect(kept.sourceCarrierId).toBe('unknown');
    expect(kept.result.routing).not.toHaveProperty('confirmed_carrier', 'fedex');
    // The history names no carrier and sends the parcel elsewhere: FedEx's parcel is set aside and confirms nothing.
    const abroad = setup();
    abroad.router.options.takePrefetchedUniversal = prefetched({ destination_country: 'FR' });
    abroad.recognizeBrowser.mockResolvedValue({ known: true, lastActivityAt: time.toISOString() });
    abroad.direct.mockImplementation(async (_parcel, carrier) => ({ ...directValue(carrier),
      result: { ...history(), destination_country: 'US' } }));
    const set = await abroad.router.fetch(parcel({ tracking_number: fedexNumber, created_at: time.toISOString() }), false);
    expect(abroad.direct).toHaveBeenCalledWith(expect.anything(), 'fedex');
    expect(abroad.universal).not.toHaveBeenCalled();
    expect(set.sourceCarrierId).toBe('unknown');
    expect(set.result.routing).not.toHaveProperty('confirmed_carrier');
    // The carrier the history names is asked first among those the digits fit.
    const ranked = setup();
    ranked.router.options.takePrefetchedUniversal = prefetched({ discovered_carrier: 'chronopost' });
    await ranked.router.fetch(parcel({ tracking_number: '09412375068213', created_at: time.toISOString() }), false);
    expect(ranked.recognize.mock.calls[0]?.[0]).toBe('chronopost');
    // A number with letters keeps the preflight's history without asking anyone.
    const letters = setup();
    letters.router.options.takePrefetchedUniversal = prefetched({ discovered_carrier: 'fedex' });
    await letters.router.fetch(parcel({ tracking_number: 'TEST1234', created_at: time.toISOString() }), false);
    expect(letters.recognize).not.toHaveBeenCalled();
    expect(letters.recognizeBrowser).not.toHaveBeenCalled();
  });
  it('asks at the next run the carrier a prefetched label names, though the label files nothing', async () => {
    const value = setup();
    value.universal.mockRejectedValue(new RateLimitedError('Ship24', 30 * 60_000));
    value.router.options.takePrefetchedUniversal = vi.fn((source) => source === '17TRACK' ? { ...thinHistory(),
      discovered_carrier: 'dhl-express', reported_carriers: ['DHL Express'] } : undefined);
    const result = await value.router.fetch(parcel({ tracking_number: '1234567891' }), false);
    expect(result.correction).toBeUndefined();
    expect(result.result.tracking_provider).toBe('17TRACK');
    expect(value.direct).not.toHaveBeenCalled();
    expect(result.result.routing).toMatchObject({ discovered_carrier: 'dhl-express', carrier_named_at: expect.any(String) });
    expect(result.result.routing).not.toHaveProperty('next_check_at');
    // Only the Add check has a preflight.
    value.router.options.takePrefetchedUniversal = undefined;
    // The carrier's scan after the label the provider relayed.
    value.direct.mockImplementation(async (_parcel, carrier) => ({ ...directValue(carrier), result: history('2026-09-10T11:45:00Z') }));
    const next = await value.router.fetch(parcel({ tracking_number: '1234567891',
      carrier_data: { routing: result.result.routing as JsonObject } }), true);
    expect(value.direct).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'dhl-express' }), 'dhl-express');
    expect(next.sourceCarrierId).toBe('dhl-express');
    expect(next.result.routing).not.toHaveProperty('carrier_named_at');
  });
  it('leaves to the provider spacing a carrier a prefetched label names that needs an input the parcel lacks', async () => {
    const value = setup();
    value.universal.mockRejectedValue(new RateLimitedError('Ship24', 30 * 60_000));
    value.router.options.takePrefetchedUniversal = vi.fn((source) => source === '17TRACK' ? { ...thinHistory(),
      discovered_carrier: 'heppner', reported_carriers: ['Heppner'] } : undefined);
    const result = await value.router.fetch(parcel({ tracking_number: '1234567891' }), false);
    expect(result.result.tracking_provider).toBe('17TRACK');
    expect(result.result.routing).not.toHaveProperty('carrier_named_at');
    expect(result.result.routing).toMatchObject({ next_check_at: expect.any(String) });
  });
  it('keeps the provider spacing when the check asked the carrier the provider named', async () => {
    const value = setup();
    value.direct.mockRejectedValue(new Error('carrier blocked'));
    value.universal.mockResolvedValue({ ...history(), discovered_carrier: 'dhl-express', reported_carriers: ['DHL Express'] });
    const result = await value.router.fetch(parcel({ tracking_number: '1234567891' }), false);
    expect(result.correction?.carrier).toBe('dhl-express');
    expect(value.direct).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'dhl-express' }), 'dhl-express');
    expect(result.result.routing).toMatchObject({ next_check_at: expect.any(String) });
    expect(result.result.routing).not.toHaveProperty('carrier_named_at');
  });
  it('does not file prefetched history under a named carrier whose adapter refuses the number', async () => {
    const value = setup();
    value.router.options.takePrefetchedUniversal = vi.fn(() => ({ ...history(),
      discovered_carrier: 'china-post', reported_carriers: ['China Post'] }));
    value.router.options.refuses = vi.fn(refusesNumber);
    const result = await value.router.fetch(parcel({ tracking_number: 'ZZ12345678901' }), false);
    expect(value.router.options.refuses).toHaveBeenCalledWith('china-post', 'ZZ12345678901');
    expect(value.universal).not.toHaveBeenCalled();
    expect(value.direct).not.toHaveBeenCalled();
    expect(result.correction).toBeUndefined();
    expect(result.result.routing).not.toHaveProperty('configured_carrier', 'china-post');
    expect(result.result.routing).not.toHaveProperty('discovered_carrier');
  });
  it('asks no carrier a provider names when its adapter refuses the number', async () => {
    const value = setup();
    value.router.options.refuses = vi.fn(async (carrier: string) => carrier === 'poste-italiane');
    value.universal.mockResolvedValue({ ...history(), discovered_carrier: 'poste-italiane', reported_carriers: ['Italy Post'] });
    const result = await value.router.fetch(parcel({ carrier: 'intl-post', tracking_number: 'RR123456785MG' }), false);
    expect(value.direct).not.toHaveBeenCalledWith(expect.anything(), 'poste-italiane');
    expect(result.result.tracking_provider).toBeDefined();
    expect(result.result.routing).not.toHaveProperty('discovered_carrier');
    expect(result.result.routing).not.toHaveProperty('failures.poste-italiane');
  });
  describe('a provider that could not date a number\'s scans', () => {
    // The scraper names the carrier on the error from the release that adds `discoveredCarrier` on.
    const undated = (carrier?: string) => Object.assign(new scraper.IndeterminateError('Ship24', 'No dated tracking events', { reason: 'undated_history' }),
      carrier ? { discoveredCarrier: carrier } : {});
    const asked = (direct: ReturnType<typeof setup>['direct']) => direct.mock.calls.map(([, carrier]) => carrier);

    it('has the carrier it names asked for a parcel filed under none, before the next provider is', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      universal.mockRejectedValue(new Error('Lookup failed', { cause: undated('ups') }));
      direct.mockImplementation(async (_parcel, carrier) => directValue(carrier));
      const result = await router.fetch(parcel(), false);
      expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24']);
      expect(result).toMatchObject({ sourceCarrierId: 'ups', correction: { carrier: 'ups' },
        result: { routing: { confirmed_carrier: 'ups', confirmed_number: 'TEST1234' } } });
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('direct_carrier_discovered', expect.objectContaining({ provider: 'ups' }));
    });

    it('leaves the parcel to the next providers when that carrier has nothing for it', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      universal.mockRejectedValueOnce(undated('ups')).mockResolvedValue({ ...history(), tracking_provider: '17TRACK' });
      direct.mockRejectedValue(new NotFoundError('UPS'));
      const result = await router.fetch(parcel(), false);
      expect(asked(direct)).toEqual(['ups']);
      expect(result.result).toMatchObject({ tracking_provider: '17TRACK', routing: { failures: { ups: { kind: 'not_found' } } } });
      expect((result.result.routing as JsonObject).discovered_carrier).toBeUndefined();
      expect(result.correction).toBeUndefined();
    });

    it('has that carrier asked again within hours when it does not know the number yet', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      universal.mockRejectedValueOnce(undated('ups')).mockRejectedValue(new NotFoundError('17TRACK'));
      direct.mockRejectedValue(new NotFoundError('UPS'));
      const { routing } = await router.fetch(parcel(), false).catch((error: unknown) => error) as RoutingDeferred;
      expect(routing).not.toHaveProperty('discovered_carrier');
      expect(Date.parse(routing.failures.ups!.retry_at) - time.getTime()).toBeLessThanOrEqual(2 * 3_600_000);
    });

    it('gives the next provider its whole time however long that carrier took', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      let clock = 0;
      vi.spyOn(performance, 'now').mockImplementation(() => clock);
      universal.mockRejectedValueOnce(undated('ups')).mockResolvedValue(history());
      direct.mockImplementation(async () => { clock += 60_000; throw new NotFoundError('UPS'); });
      await router.fetch(parcel(), false);
      expect(universal.mock.calls.map(([source, , budget]) => [source, budget])[1]).toEqual(['17TRACK', scraper.universalSourceBudget('17TRACK')]);
    });

    it('keeps the name of a carrier that answers on local clocks alone, and files the parcel under it once nobody dates it', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      universal.mockRejectedValueOnce(undated('ups')).mockRejectedValue(new NotFoundError('17TRACK'));
      direct.mockResolvedValue({ ...directValue(), result: { status: 'in_transit', current_stage: 'in_transit', last_update: null,
        events: [{ local_time: '2026-09-10T09:00:00', stage: 'in_transit', description: 'In transit' }] } });
      const result = await router.fetch(parcel(), false);
      expect(result).toMatchObject({ sourceCarrierId: 'ups', correction: { carrier: 'ups' }, result: { routing: { discovered_carrier: 'ups', confirmed_carrier: 'ups' } } });
    });

    it('files no earlier parcel of a short number that carrier still has', async () => {
      fixedPlan('Ship24', '17TRACK');
      const { router, direct, universal } = setup();
      universal.mockRejectedValueOnce(undated('ups')).mockRejectedValue(new NotFoundError('17TRACK'));
      direct.mockResolvedValue({ ...directValue(), result: { status: 'delivered', current_stage: 'delivered', last_update: '2026-08-20T10:00:00Z',
        events: [{ time: '2026-08-20T10:00:00Z', stage: 'delivered', description: 'Delivered' }] } });
      const failure = await router.fetch(parcel({ created_at: '2026-09-10T11:59:00Z' }), false).catch((error: unknown) => error);
      expect(failure).toBeInstanceOf(RoutingDeferred);
      expect((failure as RoutingDeferred).routing).toMatchObject({ failures: { ups: { kind: 'no_history' } } });
      expect((failure as RoutingDeferred).routing).not.toHaveProperty('confirmed_carrier');
    });

    it('asks no carrier for a parcel filed under one, for a name it has no adapter of, or that refuses the number, or for none', async () => {
      const check = async (error: Error, carrier = 'unknown', refuses = false) => {
        fixedPlan('Ship24', '17TRACK');
        const { router, direct, universal } = setup();
        if (refuses) router.options.refuses = vi.fn(async () => true);
        direct.mockRejectedValue(new ChallengeError('Carrier', 'Tracking challenged'));
        universal.mockRejectedValueOnce(error).mockResolvedValue({ ...history(), tracking_provider: '17TRACK' });
        const { result } = await router.fetch(parcel({ carrier }), false);
        expect(result.tracking_provider).toBe('17TRACK');
        expect(result.routing).not.toHaveProperty('discovered_carrier');
        return asked(direct);
      };
      expect(await check(undated('ups'), 'fedex')).toEqual(['fedex']);
      expect(await check(undated(universalOnlyCarrier().id))).toEqual([]);
      expect(await check(undated('ups'), 'unknown', true)).toEqual([]);
      expect(await check(undated())).toEqual([]);
    });
  });
  it('files an unknown parcel under the journey owner a provider names among several carriers', async () => {
    const value = setup();
    // A carrier tracked only through universal providers, whichever the installed release has.
    const owner = universalOnlyCarrier();
    value.universal.mockResolvedValue({ ...history(), discovered_carrier: owner.id,
      reported_carriers: ['Estafeta', owner.name, 'DHL Express'] });
    const result = await value.router.fetch(parcel({ tracking_number: owner.number }), false);
    expect(result.correction).toEqual({ carrier: owner.id, trackingUrl: null, postcode: null });
    expect(result.result.tracking_provider).toBeDefined();
  });
  it.each(['unknown', 'la-poste'])('keeps provider history and changes only an unknown carrier: %s', async (carrier) => {
    const value = setup();
    value.direct.mockRejectedValue(new Error('carrier blocked'));
    value.universal.mockResolvedValue({ ...history(), discovered_carrier: 'dhl-express', reported_carriers: ['DHL Express'] });
    const result = await value.router.fetch(parcel({ carrier, tracking_number: '1234567891' }), false);
    expect(result.correction?.carrier).toBe(carrier === 'unknown' ? 'dhl-express' : undefined);
    expect(result.result.tracking_provider).toBe('Ship24');
    expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
  });
  it('keeps provider history without filing an unknown parcel under a carrier that refuses the number', async () => {
    const value = setup();
    value.direct.mockRejectedValue(new InvalidInputError('DHL Express', 'The waybill check digit does not match'));
    value.universal.mockResolvedValue({ ...history(), discovered_carrier: 'dhl-express', reported_carriers: ['DHL Express'] });
    const result = await value.router.fetch(parcel({ tracking_number: '1234567891' }), false);
    expect(value.direct).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ carrier: 'dhl-express' }), 'dhl-express');
    expect(result.correction).toBeUndefined();
    expect(result.result.tracking_provider).toBe('Ship24');
    expect(result.result.routing).not.toHaveProperty('discovered_carrier');
    expect(result.result.routing).toMatchObject({ failures: { 'dhl-express': { user_error: 'carrier:invalid_input' } } });
    // Within the carrier's cooldown the provider names it again, unasked.
    value.direct.mockClear();
    const again = await value.router.fetch(parcel({ tracking_number: '1234567891', carrier_data: { routing: result.result.routing as JsonObject } }), false);
    expect(value.direct).not.toHaveBeenCalled();
    expect(again.correction).toBeUndefined();
    expect(again.result.tracking_provider).toBe('Ship24');
  });

  describe('a provider\'s history of a carrier that refuses the number', () => {
    // A stranger's parcel under a number like the reader's: a delivery in the US named DHL eCommerce, for a number filed
    // under La Poste, which the DHL eCommerce adapter refuses. The number, wording and clocks are invented.
    const stranger = (extra: Partial<CarrierResult> = {}): CarrierResult => ({ status: 'delivered', current_stage: 'delivered',
      last_update: '2026-09-10T11:00:00Z', events: [{ time: '2026-09-10T11:00:00Z', description: 'Delivered', stage: 'delivered' },
        { time: '2026-09-08T09:00:00Z', description: 'Processed', stage: 'in_transit' }],
      discovered_carrier: 'dhl-ecommerce', reported_carriers: ['DHL eCommerce Global Mail'], ...extra });
    const filed = () => {
      fixedPlan('Ship24', '17TRACK');
      const value = setup();
      value.router.options.refuses = vi.fn(async (carrier: string) => carrier === 'dhl-ecommerce');
      value.direct.mockRejectedValue(new NotFoundError('La Poste'));
      return value;
    };

    it('is no history for a parcel filed under a carrier of other countries, and the next provider is asked', async () => {
      const { router, universal } = filed();
      const mark = vi.spyOn(stepRecorder, 'markLookup');
      universal.mockResolvedValueOnce(stranger());
      universal.mockResolvedValueOnce(history());
      const result = await router.fetch(parcel({ carrier: 'la-poste', tracking_number: '1234567891' }), false);
      expect(mark).toHaveBeenCalledWith('Ship24', 'set_aside_refused_number');
      expect(router.options.refuses).toHaveBeenCalledWith('dhl-ecommerce', '1234567891');
      expect(universal.mock.calls.map(([source]) => source)).toEqual(['Ship24', '17TRACK']);
      expect(result.result).toMatchObject({ tracking_provider: '17TRACK', last_update: '2026-09-10T11:00:00Z' });
      expect(result.result).not.toHaveProperty('discovered_carrier');
      expect(result.result.routing).toMatchObject({ failures: { 'Ship24': { kind: 'no_history' } } });
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('foreign_history_rejected',
        expect.objectContaining({ carrier: 'la-poste', provider: 'Ship24', category: 'refused_number' }));
    });

    it('stores none when every provider has only that history', async () => {
      const { router, universal } = filed();
      universal.mockResolvedValue(stranger());
      const error = await router.fetch(parcel({ carrier: 'la-poste', tracking_number: '1234567891' }), false).catch((caught: unknown) => caught);
      expect(error).toBeInstanceOf(Error);
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('foreign_history_rejected', expect.objectContaining({ provider: '17TRACK' }));
    });

    it.each([
      ['names the filed carrier too', stranger({ reported_carriers: ['DHL eCommerce Global Mail', 'La Poste'] }), {}],
      ['ends in a country the filed carrier delivers in', stranger({ destination_country: 'FR' }), {}],
      ['is in the country of the reader\'s lookup', stranger(), { carrier_data: { lookup_country_hint: 'US' } }],
      // The leg before the filed carrier's, which its carrier tells under a number of its own.
      ['is still under way', { ...history(), discovered_carrier: 'dhl-ecommerce', reported_carriers: ['DHL eCommerce Global Mail'] }, {}],
      ['is of a carrier that takes the number', stranger({ discovered_carrier: 'usps', reported_carriers: ['USPS'] }), {}],
      ['is for a parcel filed under no carrier', stranger(), { carrier: 'unknown' }],
    ])('stands when it %s', async (_label, answer, overrides) => {
      const { router, universal } = filed();
      universal.mockResolvedValue(answer);
      const result = await router.fetch(parcel({ carrier: 'la-poste', tracking_number: '1234567891', ...overrides }), false);
      expect(result.result.tracking_provider).toBe('Ship24');
      expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('foreign_history_rejected', expect.anything());
    });
  });

  describe('a delivery older than the parcel\'s label', () => {
    // A FedEx number booked in the US, which Mondial Relay had given a parcel it delivered in France days before. The
    // number, wording and clocks are invented.
    const number = '123456789012';
    const label = (at = '2026-09-08T10:00:00Z'): RoutedResult => ({ ...directValue('fedex'), result: { status: 'pending', current_stage: 'registered',
      last_update: at, events: [{ time: at, description: 'Shipment information sent to FedEx', stage: 'registered' }] } });
    const delivered = (extra: Partial<CarrierResult> = {}, at = '2026-09-05T14:00:00Z'): CarrierResult => ({ status: 'delivered', current_stage: 'delivered',
      last_update: at, events: [{ time: at, description: 'Colis livré', stage: 'delivered' }, { time: '2026-09-02T09:00:00Z', description: 'En transit', stage: 'in_transit' }],
      discovered_carrier: 'mondial-relay', reported_carriers: ['Mondial Relay'], ...extra });
    const booked = (answer: RoutedResult = label(), theirs = delivered()) => {
      fixedPlan('17TRACK', 'Ship24');
      const value = setup();
      value.recognize.mockImplementation(async (carrier: string) => ({ known: carrier === 'fedex' }));
      value.recognizeBrowser.mockImplementation(async (carrier: string) => ({ known: carrier === 'fedex' }));
      value.direct.mockImplementation(async (_parcel, carrier) => {
        if (carrier === 'fedex') return answer;
        if (carrier === 'mondial-relay') return { ...directValue('mondial-relay'), result: { ...theirs, discovered_carrier: undefined, reported_carriers: undefined } };
        throw new NotFoundError(carrier);
      });
      return value;
    };
    const unfiled = (hint: string | null = 'US') => parcel({ tracking_number: number, created_at: '2026-09-10T11:59:00Z',
      carrier_data: hint ? { lookup_country_hint: hint } : {} });
    const directlyAsked = (direct: ReturnType<typeof setup>['direct']) => direct.mock.calls.map(([, carrier]) => carrier);

    it('is another parcel\'s: the label files the one just added', async () => {
      const { router, direct, universal } = booked();
      const mark = vi.spyOn(stepRecorder, 'markLookup');
      universal.mockResolvedValue(delivered());
      const result = await router.fetch(unfiled(), false);
      expect(result).toMatchObject({ sourceCarrierId: 'fedex', correction: { carrier: 'fedex' }, result: { current_stage: 'registered' } });
      expect(result.result.routing).toMatchObject({ confirmed_carrier: 'fedex', failures: { Ship24: { kind: 'no_history' } } });
      expect(directlyAsked(direct)).not.toContain('mondial-relay');
      expect(mark).toHaveBeenCalledWith('17TRACK', 'older_parcel');
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('foreign_history_rejected', expect.objectContaining({ provider: '17TRACK' }));
    });

    it('is so too when its own carrier tells it', async () => {
      const { router, direct, universal } = booked();
      universal.mockResolvedValue({ ...thinHistory(), discovered_carrier: 'mondial-relay', reported_carriers: ['Mondial Relay'] });
      const result = await router.fetch(unfiled(), false);
      expect(directlyAsked(direct)).toContain('mondial-relay');
      expect(result.result.current_stage).not.toBe('delivered');
      expect(result.result.routing).not.toHaveProperty('confirmed_carrier', 'mondial-relay');
      expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('foreign_history_rejected', expect.objectContaining({ provider: 'mondial-relay' }));
    });

    it('stays out once the parcel is filed under the label\'s carrier and the providers are asked beside it, one having served it', async () => {
      const { router, universal } = booked(label('2026-09-07T10:00:00Z'));
      universal.mockResolvedValue(delivered());
      const result = await router.fetch(parcel({ carrier: 'fedex', tracking_number: number, created_at: '2026-09-07T11:00:00Z',
        carrier_data: { lookup_country_hint: 'US', routing: state({ configured_carrier: 'fedex',
          label_rounds: { empty: 0, carrier: 1, providers: 2, served: 'Ship24' } }) } }), false);
      expect(universal).toHaveBeenCalled();
      expect(result).toMatchObject({ sourceCarrierId: 'fedex', result: { current_stage: 'registered' } });
      expect(result.correction).toBeUndefined();
    });

    it.each([
      ['ended less than a day before the label', delivered({}, '2026-09-07T14:00:00Z'), label(), 'US'],
      ['names the label\'s carrier too', delivered({ reported_carriers: ['Mondial Relay', 'FedEx'] }), label(), 'US'],
      ['is of a carrier in the reader\'s country', delivered(), label(), 'FR'],
      ['meets a reader whose country is not known', delivered(), label(), null],
      ['has no dated label to hold it against', delivered(), { ...label(), result: { ...label().result, last_update: null, events: [] } }, 'US'],
    ] as const)('stands when it %s', async (_case, answer, own, hint) => {
      const { router, universal } = booked(own as RoutedResult, answer);
      universal.mockResolvedValue(answer);
      const result = await router.fetch(unfiled(hint), false);
      expect(result.result.current_stage).toBe('delivered');
      expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('foreign_history_rejected', expect.anything());
    });
  });

  it('reuses a matching history before acquiring an upstream lease', async () => {
    const value = setup();
    value.router.options.takePrefetchedUniversal = vi.fn((source) => source === 'Ship24' ? { ...history(), discovered_carrier: 'dhl-express' } : undefined);
    const result = await value.router.fetch(parcel({ tracking_number: '1234567891' }), false);
    expect(result.result.tracking_provider).toBe('Ship24');
    expect(value.health.acquireTrackingProvider).not.toHaveBeenCalled();
    expect(value.universal).not.toHaveBeenCalled();
    // The carriers its digits fit were asked first, DHL Express, which the history names, among them; none knew it.
    expect(value.recognize).toHaveBeenCalledWith('dhl-express', '1234567891', expect.anything());
    expect(value.direct).not.toHaveBeenCalled();
  });
  it.each(['Ship24', '17TRACK'])('retains %s postcode requirements and keeps them out of global failure cooldowns', async provider => {
    const value = setup();
    value.universal.mockImplementation(async (source) => { if (source === provider) throw new InputRequiredError(source, 'postcode'); throw new NotFoundError(source); });
    const error = await value.router.fetch(parcel({ tracking_number: '1234567891' }), false).catch((error) => error);
    expect(error).toBeInstanceOf(RoutingDeferred);
    expect(error.routing).toMatchObject({ provider_input_needed: { provider, field: 'dpdPostcode' }, failures: { [provider]: { kind: 'input_required' } } });
    expect(value.health.finishTrackingProvider.mock.calls.every((call) => call[2] === 'not_found')).toBe(true);
  });
  it('submits provider credentials only for their bound number and clears the prompt after recovery', async () => {
    const matching = setup();
    const result = await matching.router.fetch(parcel({ tracking_number: '1234567891', dpd_postcode: '9999', carrier_data: {
      universal_input: { number: '1234567891', postcode: '8000' },
      routing: { version: 1, provider_input_needed: { provider: 'Ship24', field: 'dpdPostcode' } },
    } }), false);
    expect(matching.universal).toHaveBeenCalledWith('Ship24', '1234567891', expect.any(Number), '8000', null, null);
    expect(result.result.routing).not.toHaveProperty('provider_input_needed');
    const foreign = setup();
    await foreign.router.fetch(parcel({ tracking_number: '1234567891', carrier_data: { universal_input: { number: '1234567880', postcode: '8000' } } }), false);
    expect(foreign.universal).toHaveBeenCalledWith('Ship24', '1234567891', expect.any(Number), null, null, null);
  });
  it('counts a postcode request once per prompt and what each lookup with the owner\'s postcode found', async () => {
    const recorded = vi.spyOn(metrics, 'recordProviderInput').mockImplementation(() => undefined);
    const gated = setup();
    gated.universal.mockImplementation(async (source) => { if (source === 'Ship24') throw new InputRequiredError(source, 'postcode'); throw new NotFoundError(source); });
    await gated.router.fetch(parcel({ tracking_number: '1234567891' }), false).catch(() => undefined);
    await gated.router.fetch(parcel({ tracking_number: '1234567891', carrier_data: {
      routing: state({ provider_input_needed: { provider: 'Ship24', field: 'dpdPostcode' } }) } }), false).catch(() => undefined);
    expect(recorded.mock.calls).toEqual([['Ship24', 'asked']]);
    recorded.mockClear();
    const supplied = parcel({ tracking_number: '1234567891', carrier_data: { universal_input: { number: '1234567891', postcode: '8000' } } });
    await gated.router.fetch(supplied, false).catch(() => undefined);
    expect(recorded).toHaveBeenCalledWith('Ship24', 'still_required');
    expect(recorded).toHaveBeenCalledWith('17TRACK', 'no_history');
    expect(recorded).not.toHaveBeenCalledWith(expect.anything(), 'asked');
    recorded.mockClear();
    const unlocked = setup();
    unlocked.universal.mockImplementation(async (source) => { if (source === 'Ship24') return history(); throw new NotFoundError(source); });
    await unlocked.router.fetch(supplied, false);
    expect(recorded).toHaveBeenCalledWith('Ship24', 'history');
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('provider_input_lookup', expect.objectContaining({ provider: 'Ship24', category: 'history' }));
  });
  it('leaves a provider waiting for a missing postcode to refreshes by hand until one is given', async () => {
    const asked = (value: ReturnType<typeof setup>) => value.universal.mock.calls.map(([source]) => source);
    const first = setup();
    first.universal.mockImplementation(async (source) => { if (source === 'Ship24') throw new InputRequiredError(source, 'postcode'); throw new NotFoundError(source); });
    const { routing } = await first.router.fetch(parcel({ tracking_number: '1234567891' }), true).catch((error) => error);
    expect(routing.failures.Ship24).toMatchObject({ kind: 'input_required', retry_at: '2026-09-10T12:15:00.000Z' });
    // Its wait would wake the parcel for nothing: the next check is the hourly one.
    expect(routing.next_check_at).toBe('2026-09-10T13:00:00.000Z');
    const later = new Date('2026-09-10T13:00:00Z');
    const scheduled = setup(later);
    await scheduled.router.fetch(parcel({ tracking_number: '1234567891', carrier_data: { routing } }), true).catch(() => undefined);
    expect(asked(scheduled)).not.toContain('Ship24');
    const byHand = setup(later);
    await byHand.router.fetch(parcel({ tracking_number: '1234567891', carrier_data: { routing } }), false);
    expect(asked(byHand)).toContain('Ship24');
    const given = setup(later);
    await given.router.fetch(parcel({ tracking_number: '1234567891', dpd_postcode: '8000', carrier_data: { routing } }), true);
    expect(given.universal).toHaveBeenCalledWith('Ship24', '1234567891', expect.any(Number), '8000', null, null);
  });
  it('takes a postcode request for a number no carrier issues in that shape as no history', async () => {
    const value = setup();
    value.universal.mockImplementation(async (source) => { throw new InputRequiredError(source, 'postcode'); });
    const { routing } = await value.router.fetch(parcel({ tracking_number: 'NOSHAPE42', carrier_data: { routing: state({
      provider_input_needed: { provider: 'Ship24', field: 'dpdPostcode' } }) } }), true).catch((error) => error);
    expect(routing.failures.Ship24).toMatchObject({ kind: 'no_history', user_error: 'carrier:indeterminate' });
    expect(routing).not.toHaveProperty('provider_input_needed');
    // Filed with a carrier that takes a postcode, the same number may well need one.
    const filed = setup();
    filed.direct.mockRejectedValue(new NotFoundError('dpd'));
    filed.universal.mockImplementation(async (source) => { throw new InputRequiredError(source, 'postcode'); });
    const asked = await filed.router.fetch(parcel({ carrier: 'dpd', tracking_number: 'NOSHAPE42' }), true).catch((error) => error);
    expect(asked.routing.provider_input_needed).toMatchObject({ field: 'dpdPostcode' });
  });
  it.each([
    ['a carrier of another country', 'mondial-relay', 'BR', false], ['a carrier of the country', 'mondial-relay', 'FR', true],
    ['Mondial Relay in Italy, where InPost delivers its parcels', 'mondial-relay', 'IT', true],
    ['a mail service of every country', 'spring-gds', 'BR', true], ['a carrier of no country in the catalog', 'tnt', 'BR', true],
    ['no carrier', undefined, 'BR', true], ['a carrier, from an unknown country', 'mondial-relay', undefined, true],
  ] as const)('asks for the postcode a provider wants for %s only where it can be the reader\'s: %s in %s', async (_case, carrier, country, asks) => {
    const recorded = vi.spyOn(metrics, 'recordProviderInput').mockImplementation(() => undefined);
    const value = setup();
    value.universal.mockImplementation(async (source) => {
      if (source === 'Ship24') throw new InputRequiredError(source, 'postcode', undefined, carrier ? { carrier } : undefined);
      throw new NotFoundError(source);
    });
    const unfiled = parcel({ tracking_number: '1234567891', carrier_data: { ...(country ? { lookup_country_hint: country } : {}),
      routing: state({ provider_input_needed: { provider: 'Ship24', field: 'dpdPostcode' } }) } });
    const { routing } = await value.router.fetch(unfiled, false).catch((error) => error);
    // Its wait for a postcode stands either way: scheduled checks ask the provider no more often.
    expect(routing.failures.Ship24).toMatchObject({ kind: 'input_required' });
    if (asks) expect(routing.provider_input_needed).toEqual({ provider: 'Ship24', field: 'dpdPostcode' });
    else expect(routing).not.toHaveProperty('provider_input_needed');
    expect(recorded.mock.calls).toEqual(asks ? [] : [['Ship24', 'not_served']]);
  });
  it('asks for a provider\'s postcode wherever a parcel filed under a carrier was looked up from', async () => {
    const value = setup();
    value.direct.mockRejectedValue(new NotFoundError('dpd'));
    value.universal.mockImplementation(async (source) => { throw new InputRequiredError(source, 'postcode', undefined, { carrier: 'mondial-relay' }); });
    const { routing } = await value.router.fetch(parcel({ carrier: 'dpd', carrier_data: { lookup_country_hint: 'BR' } }), true).catch((error) => error);
    expect(routing.provider_input_needed).toMatchObject({ field: 'dpdPostcode' });
  });
  it('gives the preflight\'s postcode request the country of a parcel no carrier is known for', async () => {
    const preflightInputNeeded = vi.fn(() => undefined);
    const value = setup(undefined, { preflightInputNeeded });
    value.universal.mockImplementation(async (source) => { throw new NotFoundError(source); });
    value.direct.mockRejectedValue(new NotFoundError('dpd'));
    const from = { lookup_country_hint: 'BR' };
    await value.router.fetch(parcel({ tracking_number: '1234567891', carrier_data: from }), false).catch(() => undefined);
    expect(preflightInputNeeded).toHaveBeenLastCalledWith('1234567891', 'BR');
    await value.router.fetch(parcel({ carrier: 'dpd', tracking_number: '1234567891', carrier_data: from }), false).catch(() => undefined);
    expect(preflightInputNeeded).toHaveBeenLastCalledWith('1234567891', null);
  });
  it('asks for no postcode for a provider the parcel is no longer looked up with', async () => {
    // No provider tracks J&T Brazil: the carrier alone is asked, and its refusal is what the parcel shows.
    const value = setup();
    value.direct.mockRejectedValue(new ChallengeError('J&T Brazil'));
    const saved = { provider_input_needed: { provider: 'Ship24', field: 'dpdPostcode' as const },
      failures: { Ship24: { count: 1, kind: 'input_required', retry_at: '2026-09-10T11:00:00.000Z' } } };
    const { routing } = await value.router.fetch(parcel({ carrier: 'j-and-t-br', tracking_number: '888030123456789', current_stage: 'in_transit',
      carrier_data: { routing: state({ configured_carrier: 'j-and-t-br', ...saved }) } }), true).catch((error) => error);
    expect(value.universal).not.toHaveBeenCalled();
    expect(routing).not.toHaveProperty('provider_input_needed');
    expect(routing.failures['j-and-t-br']).toMatchObject({ kind: 'verification' });
    // One still asked about the parcel keeps its request.
    const filed = setup();
    filed.direct.mockRejectedValue(new NotFoundError('dpd'));
    filed.universal.mockImplementation(async (source) => { throw new NotFoundError(source); });
    const asked = await filed.router.fetch(parcel({ carrier: 'dpd', carrier_data: { routing: state({ configured_carrier: 'dpd', ...saved }) } }), true)
      .catch((error) => error);
    expect(asked.routing.provider_input_needed).toMatchObject({ provider: 'Ship24' });
  });
  it('asks the owner to check the parcel\'s own postcode a provider asks for all the same', async () => {
    // PostNL's postcode for a 3S parcel goes to every provider. One that asks for a postcode all the same may have
    // been sent a wrong one: the request comes back, naming the postcode refused, for the carrier's field.
    const recorded = vi.spyOn(metrics, 'recordProviderInput').mockImplementation(() => undefined);
    const announced = parcel({ carrier: 'spring-gds', tracking_number: '3SABCD826405193', dpd_postcode: '1234 AB' });
    const preflightInputNeeded = vi.fn(() => ({ provider: 'Ship24', field: 'dpdPostcode' as const }));
    const gated = (value: ReturnType<typeof setup>) => {
      value.direct.mockRejectedValue(new NoHistoryError('spring-gds'));
      value.universal.mockImplementation(async (source) => {
        throw source === '17TRACK' ? new InputRequiredError(source, 'postcode') : new NoHistoryError(source);
      });
      return value;
    };
    const first = gated(setup(time, { preflightInputNeeded }));
    const { routing } = await first.router.fetch(announced, true).catch((error) => error);
    expect(first.universal).toHaveBeenCalledWith('17TRACK', '3SABCD826405193', expect.any(Number), '1234 AB', 'Europe/Amsterdam', 'spring-gds');
    expect(routing.failures['17TRACK']).toMatchObject({ kind: 'input_required' });
    expect(routing.provider_input_needed).toEqual({ provider: '17TRACK', field: 'dpdPostcode', refused_postcode: '1234 AB' });
    expect(recorded.mock.calls).toEqual([['17TRACK', 'asked']]);
    recorded.mockClear();
    // A request saved while the parcel held no postcode is answered by the one it holds now: if that is refused
    // too, the request comes back for it, counted as a postcode given that is still required.
    const answered = gated(setup(time, { preflightInputNeeded }));
    const again = await answered.router.fetch({ ...announced, carrier_data: { routing: state({ configured_carrier: 'spring-gds',
      provider_input_needed: { provider: '17TRACK', field: 'dpdPostcode' } }) } }, true).catch((error) => error);
    expect(again.routing.provider_input_needed).toEqual({ provider: '17TRACK', field: 'dpdPostcode', refused_postcode: '1234 AB' });
    expect(recorded).toHaveBeenCalledWith('17TRACK', 'supplied');
    expect(recorded).toHaveBeenCalledWith('17TRACK', 'still_required');
    expect(recorded).not.toHaveBeenCalledWith(expect.anything(), 'asked');
    recorded.mockClear();
    // The Add preflight asked without the postcode, and a provider that was never asked for one asks nothing.
    const quiet = setup(time, { preflightInputNeeded });
    quiet.direct.mockRejectedValue(new NoHistoryError('spring-gds'));
    quiet.universal.mockImplementation(async (source) => { throw new NoHistoryError(source); });
    const unasked = await quiet.router.fetch(announced, true).catch((error) => error);
    expect(unasked.routing).not.toHaveProperty('provider_input_needed');
    expect(recorded).not.toHaveBeenCalled();
    // Without a postcode, the request stands, naming none refused.
    const bare = setup(time, { preflightInputNeeded });
    bare.direct.mockRejectedValue(new NoHistoryError('spring-gds'));
    bare.universal.mockRejectedValue(new NoHistoryError('Ship24'));
    const without = await bare.router.fetch({ ...announced, dpd_postcode: null, carrier_data: { routing: routing as JsonObject } }, true)
      .catch((error) => error);
    expect(without.routing.provider_input_needed).toEqual({ provider: '17TRACK', field: 'dpdPostcode' });
    // A postcode the provider was given in a field of its own beside the parcel's is not the parcel's to check.
    const separate = gated(setup(time));
    const beside = await separate.router.fetch({ ...announced, carrier_data: { universal_input: { number: '3SABCD826405193', postcode: '5678 CD' } } }, true)
      .catch((error) => error);
    expect(separate.universal).toHaveBeenCalledWith('17TRACK', '3SABCD826405193', expect.any(Number), '5678 CD', 'Europe/Amsterdam', 'spring-gds');
    expect(beside.routing).not.toHaveProperty('provider_input_needed');
  });
  it('keeps one request for a refused postcode until the owner changes it or a source answers', async () => {
    const recorded = vi.spyOn(metrics, 'recordProviderInput').mockImplementation(() => undefined);
    const asked = (value: ReturnType<typeof setup>) => value.universal.mock.calls.map(([source]) => source);
    const request = { provider: 'Ship24', field: 'dpdPostcode', refused_postcode: '1234 AB' };
    const wait = { count: 1, kind: 'input_required', retry_at: '2026-09-10T12:15:00.000Z' };
    const standing = state({ configured_carrier: 'spring-gds', provider_input_needed: request, failures: { Ship24: wait } });
    const refused = parcel({ carrier: 'spring-gds', tracking_number: '3SABCD826405193', dpd_postcode: '1234 AB',
      carrier_data: { routing: standing } });
    const gated = (value: ReturnType<typeof setup>) => {
      value.direct.mockRejectedValue(new NoHistoryError('spring-gds'));
      value.universal.mockImplementation(async (source) => {
        throw source === 'Ship24' ? new InputRequiredError(source, 'postcode') : new NoHistoryError(source);
      });
      return value;
    };
    const later = new Date('2026-09-10T13:00:00Z');
    // Nothing changed: while the provider's wait lasts, checks leave it, and the request stands as it was.
    const waiting = gated(setup(new Date('2026-09-10T12:05:00Z')));
    const kept = await waiting.router.fetch(refused, true).catch((error) => error);
    expect(asked(waiting)).not.toContain('Ship24');
    expect(kept.routing.provider_input_needed).toEqual(request);
    expect(kept.routing.failures.Ship24).toEqual(wait);
    // A scheduled check asks it again after its wait, as it may find the parcel once the carrier lists it; refusing
    // the same postcode keeps the one request, counted once already, and the wait grows.
    const scheduled = gated(setup(later));
    const repeated = await scheduled.router.fetch(refused, true).catch((error) => error);
    expect(asked(scheduled)).toContain('Ship24');
    expect(repeated.routing.provider_input_needed).toEqual(request);
    expect(repeated.routing.failures.Ship24).toMatchObject({ kind: 'input_required', count: 2 });
    expect(recorded).not.toHaveBeenCalled();
    // The owner changes the postcode before the provider's wait is over: it is asked at once with the new one.
    const changed = { ...refused, dpd_postcode: '1234 AC' };
    const corrected = setup(new Date('2026-09-10T12:05:00Z'));
    corrected.direct.mockRejectedValue(new NoHistoryError('spring-gds'));
    corrected.universal.mockImplementation(async (source) => { if (source === 'Ship24') return history(); throw new NoHistoryError(source); });
    const result = await corrected.router.fetch(changed, false);
    expect(corrected.universal).toHaveBeenCalledWith('Ship24', '3SABCD826405193', expect.any(Number), '1234 AC', 'Europe/Amsterdam', 'spring-gds');
    expect(result.result.tracking_provider).toBe('Ship24');
    expect(result.result.routing).not.toHaveProperty('provider_input_needed');
    expect(recorded).toHaveBeenCalledWith('Ship24', 'supplied');
    expect(recorded).toHaveBeenCalledWith('Ship24', 'history');
    expect(recorded).not.toHaveBeenCalledWith(expect.anything(), 'asked');
    recorded.mockClear();
    // A new postcode the provider still asks with is the one the request names, counted as still required.
    const stillGated = gated(setup(new Date('2026-09-10T12:05:00Z')));
    const renamed = await stillGated.router.fetch(changed, false).catch((error) => error);
    expect(renamed.routing.provider_input_needed).toEqual({ provider: 'Ship24', field: 'dpdPostcode', refused_postcode: '1234 AC' });
    expect(recorded).toHaveBeenCalledWith('Ship24', 'supplied');
    expect(recorded).toHaveBeenCalledWith('Ship24', 'still_required');
    expect(recorded).not.toHaveBeenCalledWith(expect.anything(), 'asked');
    // Another source answering ends the request, the postcode unchanged.
    const tracked = setup(later);
    tracked.direct.mockRejectedValue(new NoHistoryError('spring-gds'));
    tracked.universal.mockImplementation(async (source) => { if (source === '17TRACK') return history(); throw new NoHistoryError(source); });
    const answered = await tracked.router.fetch(refused, true);
    expect(answered.result.tracking_provider).toBe('17TRACK');
    expect(answered.result.routing).not.toHaveProperty('provider_input_needed');
    // So does finding the request implausible.
    const misread = gated(setup(later));
    const dropped = await misread.router.fetch({ ...refused, carrier: 'unknown', tracking_number: 'NOSHAPE42',
      carrier_data: { routing: { ...standing, configured_carrier: 'unknown' } } }, false).catch((error) => error);
    expect(dropped.routing).not.toHaveProperty('provider_input_needed');
  });
  it('asks a provider that wanted a postcode at once when the owner answers in the carrier\'s field', async () => {
    // Ship24 asked at 12:00; the owner typed PostNL's postcode at 12:05, which leaves the routing as it was.
    const asked = state({ configured_carrier: 'spring-gds', provider_input_needed: { provider: 'Ship24', field: 'dpdPostcode' },
      failures: { Ship24: { count: 2, kind: 'input_required', retry_at: '2026-09-10T12:25:00.000Z' },
        'spring-gds': { count: 1, kind: 'input_required', retry_at: '2026-09-10T12:15:00.000Z' } } });
    const answered = parcel({ carrier: 'spring-gds', tracking_number: '3SABCD826405193', dpd_postcode: '1234 AB', carrier_data: { routing: asked } });
    const recorded = vi.spyOn(metrics, 'recordProviderInput').mockImplementation(() => undefined);
    const value = setup(new Date('2026-09-10T12:05:00Z'));
    value.direct.mockRejectedValue(new NoHistoryError('spring-gds'));
    value.universal.mockImplementation(async (source) => { if (source === 'Ship24') return history(); throw new NoHistoryError(source); });
    const result = await value.router.fetch(answered, false);
    expect(value.universal).toHaveBeenCalledWith('Ship24', '3SABCD826405193', expect.any(Number), '1234 AB', 'Europe/Amsterdam', 'spring-gds');
    expect(result.result.tracking_provider).toBe('Ship24');
    // The answer counts as given to the provider that asked, as in the field it replaced.
    expect(recorded).toHaveBeenCalledWith('Ship24', 'supplied');
    expect(recorded).toHaveBeenCalledWith('Ship24', 'history');
    // The carrier's own wait is its own.
    expect((result.result.routing as JsonObject & { failures: JsonObject }).failures['spring-gds']).toMatchObject({ kind: 'input_required' });
    // A postcode held before the request was refused with it: that wait stands.
    const refused = setup(new Date('2026-09-10T12:05:00Z'));
    refused.direct.mockRejectedValue(new NoHistoryError('spring-gds'));
    refused.universal.mockRejectedValue(new NoHistoryError('17TRACK'));
    await refused.router.fetch({ ...answered, carrier_data: { routing: { ...asked, provider_input_needed: undefined } } }, false).catch(() => undefined);
    expect(refused.universal.mock.calls.map(([source]) => source)).not.toContain('Ship24');
  });
});

describe('a universal history naming the filed carrier by a name of several networks', () => {
  // Moving weeks before the parcel was added: another carrier's history would be a reused number's earlier parcel.
  const old = (name: string): CarrierResult => ({ status: 'in_transit', current_stage: 'in_transit', reported_carriers: [name],
    events: [{ time: '2026-07-20T10:00:00Z', description: 'Departed facility', stage: 'in_transit' }] });
  const added = '2026-09-01T00:00:00Z';
  it('reads the name with the number, as the scraper does', () => {
    // "Jumppoint" names Jumppoint International for its JP, two letters and ten digits.
    expect(foreignHistory(old('Jumppoint'), 'jumppoint-international', added, 'JPAB0123456789')).toBe(false);
    expect(foreignHistory(old('Jumppoint'), 'jumppoint', added, 'JP012345678901')).toBe(false);
    // Read with a number of the other network, or naming another carrier, it is still another carrier's.
    expect(foreignHistory(old('Jumppoint'), 'jumppoint-international', added, 'JP012345678901')).toBe(true);
    expect(foreignHistory(old('FedEx'), 'jumppoint-international', added, 'JPAB0123456789')).toBe(true);
  });
});
describe('a number its carrier has given again', () => {
  const added = '2026-10-20T09:00:00Z';
  const own = { provider_event_id: 'app:pending', occurred_at: added, stage: 'pending', description: 'Tracking added' };
  // Delivered ten months before the parcel was added.
  const delivered = { provider_event_id: 'ups:done', occurred_at: '2025-12-05T16:00:00+00:00', stage: 'delivered', description: 'Delivered' };
  const stored = (rows: JsonObject[], overrides: JsonObject = {}) => parcel({ carrier: 'ups', created_at: added,
    current_stage: 'delivered', [STORED_EVENT_IDENTITIES]: [own, ...rows], ...overrides });
  const label = (time: string | null) => ({ status: 'pending', current_stage: 'registered', last_update: time,
    events: [{ time, description: 'Label created', stage: 'registered' }] }) as unknown as CarrierResult;

  it('finds the earlier parcel\'s rows once the carrier lists only a newer label', () => {
    expect(givenAgainRows(stored([delivered]), label('2026-11-23T10:00:00Z'))).toEqual(['ups:done']);
    // A provider's copies are the earlier parcel's too, as is a label made after its delivery.
    const later = { provider_event_id: 'unknown:label', occurred_at: '2026-02-16T10:00:00+00:00', stage: 'registered', description: 'Label created' };
    expect(givenAgainRows(stored([delivered, later]), label('2026-11-23T10:00:00Z'))).toEqual(['ups:done', 'unknown:label']);
  });

  it.each<[string, JsonObject[], string | null, JsonObject]>([
    ['its owner followed to its delivery', [{ ...delivered, occurred_at: '2026-10-25T16:00:00+00:00' }], '2026-12-23T10:00:00Z', {}],
    ['delivered within the month before it was added', [{ ...delivered, occurred_at: '2026-10-01T16:00:00+00:00' }], '2026-12-23T10:00:00Z', {}],
    ['whose carrier lists a scan of the weeks after its delivery', [delivered], '2025-12-20T10:00:00Z', {}],
    ['whose carrier dates nothing', [delivered], null, {}],
    ['that never ended', [{ ...delivered, stage: 'in_transit' }], '2026-11-23T10:00:00Z', { current_stage: 'in_transit' }],
    ['handed to another carrier', [delivered], '2026-11-23T10:00:00Z', { carrier_data: { original_carrier: 'asendia' } }],
    ['whose rows were not loaded', [delivered], '2026-11-23T10:00:00Z', { [STORED_EVENT_IDENTITIES]: undefined }],
  ])('keeps the rows of a parcel %s', (_label, rows, printed, overrides) => {
    expect(givenAgainRows(stored(rows, overrides), label(printed))).toBeNull();
  });
});
describe('a reused number\'s earlier parcel an older release stored', () => {
  const added = '2026-10-20T09:00:00Z';
  const own = { provider_event_id: 'app:pending', occurred_at: added, stage: 'pending', description: 'Tracking added' };
  // A label printed ten months before the parcel was added, which providers no longer list.
  const label = { provider_event_id: 'unknown:label', occurred_at: '2025-12-15T10:00:00+00:00', stage: 'registered',
    description: 'Label created', universal_provider: 'Ship24' };
  const stored = (rows: JsonObject[], overrides: JsonObject = {}) => parcel({ tracking_number: '12345678', created_at: added,
    current_stage: 'registered', [STORED_EVENT_IDENTITIES]: [own, ...rows], ...overrides });

  it('finds the rows when every scan ended three months before the parcel was added', () => {
    expect(earlierParcelRows(stored([label]))).toEqual(['unknown:label']);
    // A stage change a check stored when it saw it is dated by the check: the earlier parcel's too.
    const seen = { provider_event_id: 'unknown:seen', occurred_at: '2026-10-20T09:00:01Z', stage: 'pending',
      description: 'Shipped', observed_without_provider_timestamp: true };
    expect(earlierParcelRows(stored([label, seen]))).toEqual(['unknown:label', 'unknown:seen']);
    // A scan dated on a local clock alone reads as UTC.
    expect(earlierParcelRows(stored([{ ...label, local_time: '2025-12-15T11:00:00' }]))).toEqual(['unknown:label']);
  });

  it.each([
    // A seller's label can wait a month for the parcel, and a carrier that stops listing the
    // parcel's own scans keeps them (scans_withdrawn): they are not that much older than the parcel.
    ['scans within three months of the addition', [{ ...label, occurred_at: '2026-08-01T10:00:00+00:00' }], {}],
    ['a newer scan beside the old label', [label, { ...label, provider_event_id: 'unknown:new', occurred_at: '2026-10-21T08:00:00+00:00' }], {}],
    // An old delivery may be a parcel looked up again.
    ['a delivery among the rows', [label, { ...label, provider_event_id: 'unknown:done', stage: 'delivered' }], {}],
    ['a delivered parcel', [label], { current_stage: 'delivered' }],
    ['nothing but Peek\'s own row', [], {}],
    ['a handoff', [label], { carrier_data: { original_carrier: 'asendia' } }],
  ])('keeps the rows for %s', (_label, rows, overrides) => {
    expect(earlierParcelRows(stored(rows as JsonObject[], overrides))).toBeNull();
  });

  it('keeps the rows when they were not loaded', () => {
    expect(earlierParcelRows(parcel({ created_at: added, current_stage: 'registered' }))).toBeNull();
  });

  it('routes the parcel as one that never had them', () => {
    const routing = state({ last_event_at: '2025-12-15T10:00:00.000Z', last_success_at: '2026-10-21T10:00:00.000Z',
      discovered_carrier: 'chronopost', preferred_provider: 'Ship24', preferred_number: '12345678',
      reported_carriers_seen: ['Chronopost'], confirmed_carrier: 'chronopost', confirmed_number: '12345678',
      failures: { Ship24: { kind: 'no_history', count: 6, retry_at: '2026-10-24T18:00:00.000Z' } },
      candidate_probes: { 'dpd': { count: 3, retry_at: '2026-10-24T18:00:00.000Z' } } });
    const forgotten = withoutEarlierParcel(stored([label], { sync_status: 'waiting', last_status_text: 'Label created',
      expected_delivery: '2026-01-05', carrier_data: { lookup_country_hint: 'FR', status: 'pending', current_stage: 'registered',
        last_status_text: 'Label created', tracking_provider: 'Ship24', discovered_carrier: 'chronopost',
        reported_carriers: ['Chronopost'], direct_local_history: { carrier: 'chronopost', events: [] }, routing } }));
    expect(forgotten).toMatchObject({ current_stage: 'pending', last_status_text: null, expected_delivery: null,
      [STORED_EVENT_IDENTITIES]: [own] });
    expect(Object.keys(forgotten.carrier_data as JsonObject).sort()).toEqual(['lookup_country_hint', 'routing']);
    const kept = (forgotten.carrier_data as JsonObject).routing as JsonObject;
    // The number's cooldowns stay.
    expect(kept).toMatchObject({ failures: routing.failures, candidate_probes: { 'dpd': { count: 3 } },
      cleared_confirmation: { carrier: 'chronopost', number: '12345678' } });
    for (const key of ['last_event_at', 'last_success_at', 'discovered_carrier', 'preferred_provider', 'preferred_number',
      'reported_carriers_seen', 'confirmed_carrier', 'confirmed_number']) expect(kept).not.toHaveProperty(key);
    // So a parcel looked up from France is offered Mondial Relay's postcode, as one that never showed the label is.
    expect(suggestedInput(forgotten, routingState(forgotten))).toEqual({ carrier: 'mondial-relay', field: 'dpdPostcode' });
  });
});

describe('a provider refusing numbers it tracked', () => {
  // A parcel tracked through Ship24, its last answer more than an hour old.
  const tracked = (number: string) => parcel({ id: `parcel-${number}`, tracking_number: number, carrier_data: { routing: state({
    preferred_provider: 'Ship24', preferred_number: number, last_success_at: '2026-09-10T09:00:00Z' }) } });
  const refusing = () => {
    fixedPlan('Ship24', '17TRACK');
    const value = setup(time, { refusals: new ProviderRefusals() });
    value.universal.mockImplementation(async (source: string) => {
      if (source === 'Ship24') throw new NoHistoryError(source, 'Ship24 has no usable shipment history');
      return { ...history(), tracking_provider: source };
    });
    return value;
  };
  const ship24Outcomes = (health: ReturnType<typeof setup>['health']) => health.finishTrackingProvider.mock.calls
    .filter(([source]) => source === 'Ship24').map(([, , kind, retryAfterMs]) => [kind, retryAfterMs]);

  it('rests the provider as on a rate limit once a second number it tracked comes back without history', async () => {
    const { router, health } = refusing();
    const first = await router.fetch(tracked('TEST1234'), false);
    expect(first.result).toMatchObject({ tracking_provider: '17TRACK', routing: { failures: { Ship24: { kind: 'no_history' } } } });
    expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('provider_blocked', expect.anything());
    const second = await router.fetch(tracked('TEST5678'), false);
    expect(second.result).toMatchObject({ tracking_provider: '17TRACK',
      routing: { failures: { Ship24: { kind: 'rate_limited', retry_at: '2026-09-10T12:30:00.000Z' } } } });
    expect(ship24Outcomes(health)).toEqual([['not_found', expect.any(Number)], ['rate_limited', 1_800_000]]);
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('provider_blocked', expect.objectContaining({ provider: 'Ship24', category: 'rate_limited' }));
    // 17TRACK answered: a first block is no issue.
    expect(monitoring.raiseProviderBlock).not.toHaveBeenCalled();
  });
  it('raises a block still in place after its pause, and not a first one even when no other source answers', async () => {
    fixedPlan('Ship24', '17TRACK');
    const refusals = new ProviderRefusals();
    const at = (iso: string, others: 'answer' | 'nothing') => {
      const value = setup(new Date(iso), { refusals });
      value.universal.mockImplementation(async (source: string) => {
        if (source === 'Ship24' || others === 'nothing') throw new NoHistoryError(source, `${source} has no usable shipment history`);
        return { ...history(), tracking_provider: source };
      });
      return value;
    };
    await at('2026-09-10T11:50:00Z', 'nothing').router.fetch(tracked('TEST1234'), false).catch(() => null);
    expect(monitoring.raiseProviderBlock).not.toHaveBeenCalled();
    // The block found with nothing else answering: the parcel keeps the answer Ship24 gave it, and nothing is raised.
    await expect(at('2026-09-10T12:00:00Z', 'nothing').router.fetch(tracked('TEST5678'), false)).rejects.toBeInstanceOf(RoutingDeferred);
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('provider_blocked', expect.objectContaining({ provider: 'Ship24', category: 'rate_limited' }));
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('all_providers_unavailable', expect.anything());
    expect(monitoring.raiseProviderBlock).not.toHaveBeenCalled();
    // The pause is over and a third number it tracked finds the block still in place: raised though 17TRACK answers.
    const later = await at('2026-09-10T12:40:00Z', 'answer').router.fetch(tracked('TEST9012'), false);
    expect(later.result).toMatchObject({ tracking_provider: '17TRACK' });
    expect(vi.mocked(monitoring.raiseProviderBlock).mock.calls).toEqual([[expect.objectContaining({ provider: 'Ship24', carrier: 'unknown', trackingNumber: 'TEST9012' })]]);
  });
  it('waits out a number behind the block for its parcel alone, and takes it as no lack of history', async () => {
    fixedPlan('Ship24', '17TRACK');
    const refusals = new ProviderRefusals();
    const at = (iso: string) => {
      const value = setup(new Date(iso), { refusals });
      value.universal.mockImplementation(async (source: string) => {
        if (source === 'Ship24') throw new NoHistoryError(source, 'Ship24 has no usable shipment history');
        return { ...history(), tracking_provider: source };
      });
      return value;
    };
    await at('2026-09-10T11:50:00Z').router.fetch(tracked('TEST1234'), false);
    await at('2026-09-10T12:00:00Z').router.fetch(tracked('TEST5678'), false);
    vi.mocked(monitoring.reportRoutingEvent).mockClear();
    // The pause is over and Ship24 still finds nothing for the number that found it blocked.
    const later = at('2026-09-10T12:30:00Z');
    const again = await later.router.fetch(tracked('TEST5678'), false);
    expect(again.result).toMatchObject({ tracking_provider: '17TRACK',
      routing: { failures: { Ship24: { kind: 'rate_limited', retry_at: '2026-09-10T13:00:00.000Z' } } } });
    // The provider does not rest.
    expect(ship24Outcomes(later.health)).toEqual([['unanswered', 1_800_000]]);
    expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('provider_blocked', expect.anything());
  });
  it('reads a timeline written ahead, a listed shipment or a "not found" as an answer about the number', async () => {
    fixedPlan('Ship24', '17TRACK');
    const value = setup(time, { refusals: new ProviderRefusals() });
    const answers = [
      new NoHistoryError('Ship24', 'Ship24 relays only a timeline written ahead', { reason: 'written_ahead' }),
      new NoHistoryError('Ship24', 'Ship24 relays only a timeline written ahead', { reason: 'written_ahead' }),
      new NoHistoryError('Ship24', 'The carrier lists the shipment without a scan', { reason: 'listed' }),
      new NotFoundError('Ship24'),
      new NotFoundError('Ship24'),
    ];
    value.universal.mockImplementation(async (source: string) => {
      if (source === 'Ship24') throw answers.shift()!;
      return { ...history(), tracking_provider: source };
    });
    for (const number of ['TEST1234', 'TEST5678', 'TEST9012', 'TEST3456', 'TEST7890']) await value.router.fetch(tracked(number), false);
    expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('provider_blocked', expect.anything());
    expect(ship24Outcomes(value.health).map(([kind]) => kind)).toEqual(['not_found', 'not_found', 'not_found', 'not_found', 'not_found']);
  });
  it('rests the provider for the block’s pause however long the parcel itself waits for it', async () => {
    const { router, health } = refusing();
    await router.fetch(tracked('TEST1234'), false);
    // A parcel that has waited on Ship24 eight times in a row waits 6 h for it; the provider rests 30 minutes.
    const waiting = parcel({ id: 'parcel-TEST5678', tracking_number: 'TEST5678', carrier_data: { routing: state({
      preferred_provider: 'Ship24', preferred_number: 'TEST5678', last_success_at: '2026-09-10T09:00:00Z',
      failures: { Ship24: { count: 8, kind: 'rate_limited', retry_at: '2026-09-10T11:00:00Z' } } }) } });
    const second = await router.fetch(waiting, false);
    expect(second.result).toMatchObject({ routing: { failures: { Ship24: { kind: 'rate_limited', count: 9, retry_at: '2026-09-10T18:00:00.000Z' } } } });
    expect(ship24Outcomes(health)).toEqual([['not_found', 0], ['rate_limited', 1_800_000]]);
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('provider_blocked', expect.objectContaining({ provider: 'Ship24' }));
  });
  it('counts no answer about a number the provider never tracked', async () => {
    const { router, health } = refusing();
    for (const number of ['TEST1234', 'TEST5678', 'TEST9012']) await router.fetch(parcel({ id: number, tracking_number: number }), false);
    expect(ship24Outcomes(health).map(([kind]) => kind)).toEqual(['not_found', 'not_found', 'not_found']);
    expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('provider_blocked', expect.anything());
  });
});

describe('a carrier picked by hand whose adapter refuses the number', () => {
  // A synthetic number in an AliExpress shape, which InPost's adapter refuses; AliExpress served the parcel before.
  const number = 'LP00000000000001';
  const picked = (routing: JsonObject = {}) => parcel({ carrier: 'inpost', tracking_number: number, current_stage: 'in_transit',
    carrier_data: { routing: state({ configured_carrier: 'aliexpress', confirmed_carrier: 'aliexpress', confirmed_number: number,
      last_success_at: '2026-09-10T06:00:00Z', last_event_at: '2026-09-10T05:00:00Z', ...routing }) } });
  // AliExpress answers with a scan at `stamp`; the providers hold only the scan the parcel already shows.
  const answering = (now: Date, stamp: string, refused = true) => {
    const value = setup(now);
    value.router.options.refuses = vi.fn(async (carrier: string) => refused && carrier === 'inpost');
    value.direct.mockImplementation(async (_parcel, carrier) => {
      if (carrier === 'inpost') throw new InvalidInputError('InPost', 'Not an InPost number');
      return { ...directValue(carrier), result: history(stamp) };
    });
    value.universal.mockResolvedValue(history('2026-09-10T05:00:00Z'));
    return value;
  };
  const asked = (value: ReturnType<typeof setup>) => value.direct.mock.calls.map(([, carrier]) => carrier);

  it('keeps the parcel under the reader\'s carrier and shows the news of the one that served it', async () => {
    const value = answering(time, '2026-09-10T11:00:00Z');
    const result = await value.router.fetch(picked(), false);
    expect(asked(value)).toEqual(['inpost', 'aliexpress']);
    expect(result.sourceCarrierId).toBe('aliexpress');
    expect(result.correction).toBeUndefined();
    expect(result.result).not.toHaveProperty('auto_changed_to');
    expect(result.result.routing).toMatchObject({ configured_carrier: 'inpost', confirmed_carrier: 'aliexpress',
      served_elsewhere: { picked: 'inpost', carrier: 'aliexpress' }, last_event_at: '2026-09-10T11:00:00.000Z' });
  });

  it('asks the carrier that served it at every check its interval allows, past the providers\' wait', async () => {
    const first = answering(time, '2026-09-10T11:00:00Z');
    const routing = (await first.router.fetch(picked(), false)).result.routing as JsonObject;
    // The carrier is chosen again 22 minutes later: AliExpress, asked 30 minutes apart at most, waits, and the providers answer.
    const again = answering(new Date('2026-09-10T12:22:00Z'), '2026-09-10T11:00:00Z');
    const waited = await again.router.fetch(picked({ ...routing, configured_carrier: 'aliexpress' }), false)
      .then((result) => result.result.routing as JsonObject, (error: unknown) => (error as RoutingDeferred).routing as unknown as JsonObject);
    expect(asked(again)).toEqual(['inpost']);
    expect(again.universal).toHaveBeenCalled();
    expect(waited).toMatchObject({ confirmed_carrier: 'aliexpress', served_elsewhere: { picked: 'inpost', carrier: 'aliexpress' } });
    // Once its interval is over, it is asked first and its newer scan is shown, the parcel still under InPost.
    const later = answering(new Date('2026-09-10T12:38:00Z'), '2026-09-10T12:30:00Z');
    const result = await later.router.fetch(picked(waited), true);
    expect(asked(later)).toEqual(['aliexpress']);
    expect(later.universal).not.toHaveBeenCalled();
    expect(result.sourceCarrierId).toBe('aliexpress');
    expect(result.correction).toBeUndefined();
    expect(result.result.routing).toMatchObject({ configured_carrier: 'inpost', last_event_at: '2026-09-10T12:30:00.000Z' });
  });

  it('sets the carrier that served it aside for a picked carrier that tracks the number', async () => {
    const value = answering(time, '2026-09-10T11:00:00Z', false);
    value.direct.mockImplementation(async (_parcel, carrier) => {
      if (carrier === 'inpost') throw new NotFoundError('InPost', 'Not found');
      throw new Error('down');
    });
    const result = await value.router.fetch(picked(), false).catch((error: unknown) => ({ result: { routing: (error as RoutingDeferred).routing } }));
    expect(result.result.routing).not.toHaveProperty('served_elsewhere');
    expect(result.result.routing).not.toHaveProperty('confirmed_carrier');
  });

  it('drops the warning once the parcel is filed under the carrier that served it', async () => {
    const first = answering(time, '2026-09-10T11:00:00Z');
    const routing = (await first.router.fetch(picked(), false)).result.routing as JsonObject;
    const back = answering(new Date('2026-09-10T13:00:00Z'), '2026-09-10T12:30:00Z');
    const result = await back.router.fetch({ ...picked(routing), carrier: 'aliexpress' }, false);
    expect(asked(back)).toEqual(['aliexpress']);
    expect(result.result.routing).not.toHaveProperty('served_elsewhere');
  });
});

describe('a provider that refuses this server', () => {
  it('slows 17TRACK down after it asks for a verification', async () => {
    // What it refused in the tests above.
    (globalThis as unknown as Record<symbol, Map<string, number> | undefined>)[Symbol.for('peek.providerGuestRefusals')]?.clear();
    fixedPlan('17TRACK', 'Ship24');
    const { router, universal } = setup();
    universal.mockRejectedValueOnce(new ChallengeError('17TRACK', 'Verification required')).mockResolvedValueOnce(history());
    expect(providerLimit('17TRACK', false)).toEqual({ limit: 180, reserve: 0 });
    const result = await router.fetch(parcel(), false);
    expect(result.result).toMatchObject({ tracking_provider: 'Ship24' });
    expect(providerLimit('17TRACK', false)).toEqual({ limit: 90, reserve: 0 });
  });
});
