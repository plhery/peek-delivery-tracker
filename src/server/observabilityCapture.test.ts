import { createServer, type IncomingHttpHeaders } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, expect, it, vi } from 'vitest';
import * as Sentry from '@sentry/node';
import type { Event } from '@sentry/node';
import { withoutRequestTrail, captureOperationalError, captureOutgoingEmailLimit, captureOverallAllowance, captureProviderSetting, captureTrackingHealth, flushObservability, initObservability, raiseProviderBlock, reportRoutingEvent,
  withTrackingAttempt, type RoutingSignal,
} from './observability';
import { UniversalTrackingError } from 'universal-parcel-scraper/node';
import { UpstreamHttpError } from 'universal-parcel-scraper/node';
import { createAdapterRegistry } from './adapterRegistry';
import { hostStepRecorder } from './stepRecorder';
import { SupabaseError } from './supabase';

const captured = vi.hoisted(() => ({ events: [] as Event[] }));

// Exercise the real SDK event pipeline, replacing only transport so diagnostic
// fixtures never leave the test process.
vi.mock('@sentry/node', async (importOriginal) => {
  const sdk = await importOriginal<typeof import('@sentry/node')>();
  return {
    ...sdk,
    init: vi.fn((options: Parameters<typeof sdk.init>[0]) => sdk.init({
      ...options,
      transport: () => ({
        send: async (envelope) => {
          for (const [header, payload] of envelope[1]) {
            if (header.type === 'event') captured.events.push(payload as Event);
          }
          return { statusCode: 200 };
        },
        flush: async () => true,
      }),
    })),
  };
});

/** A report as text, without the source lines around its frames: this test's own lines name its numbers. */
function withoutSource(event: Event): string {
  return JSON.stringify(event, (key, value: unknown) => (['pre_context', 'context_line', 'post_context'].includes(key) ? undefined : value));
}

afterEach(async () => {
  await Sentry.close();
  // The next test starts the SDK again.
  Reflect.deleteProperty(globalThis, '__deliveryObservabilityInitialized');
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it('leaves out only Playwright\'s assertion about a built-in extension\'s worker among the unhandled rejections', async () => {
  vi.stubEnv('SENTRY_DSN', 'https://public@example.test/1');
  expect(initObservability()).toBe(true);
  const target = (type: string, url: string) => `targetInfo: ${JSON.stringify({ targetId: 'T1', type, title: url, url, attached: true }, null, 2)}`;
  const send = (value: string, handled = false) => Sentry.captureEvent({ exception: { values: [
    { type: 'Error', value, mechanism: { type: handled ? 'generic' : 'auto.node.onunhandledrejection', handled } }] } });
  const extension = 'chrome-extension://abcdefghijklmnopabcdefghijklmnop/thunk.js';
  send(target('service_worker', extension));
  const reported = [target('service_worker', 'https://carrier.example.test/sw.js'), target('page', extension), 'Duplicate target T1',
    'targetInfo: {', 'fetch failed'];
  for (const value of reported) send(value);
  send(target('service_worker', extension), true);
  await flushObservability();
  expect(captured.events.map((event) => event.exception?.values?.[0]?.value)).toEqual([...reported, target('service_worker', extension)]);
  captured.events.length = 0;
});

it('retains original exceptions, provider causes, and SDK diagnostic context', async () => {
  vi.stubEnv('SENTRY_DSN', 'https://public@example.test/1');
  vi.stubEnv('SENTRY_ENVIRONMENT', 'test');
  expect(initObservability()).toBe(true);
  const error = new UniversalTrackingError([
    { source: '17TRACK', reason: 'history unavailable', error: new Error('17TRACK returned HTTP 429') },
    { source: 'Ship24', reason: 'history unavailable', error: new Error('Ship24 identity missing') },
  ]);

  let operationalEventId: string | null = null;
  Sentry.withScope((scope) => {
    scope.setUser({ id: 'diagnostic-user' });
    scope.addBreadcrumb({ message: 'Looking up parcel TEST1234' });
    scope.setContext('carrier_response', { number: 'TEST1234', status: 'waiting' });
    scope.setExtra('carrier_payload', { number: 'TEST1234' });
    operationalEventId = captureOperationalError(error, {
      component: 'tracking-sync', operation: 'fetch', carrier: 'unknown',
      trackingNumber: 'TEST1234',
      route: '/api/packages/11111111-1111-1111-1111-111111111111?detail=full',
    });
    Sentry.captureEvent({
      message: 'Direct SDK diagnostic message',
      request: { url: 'https://delivery.example.test/api/packages/TEST1234', method: 'GET' },
      transaction: 'parcel-detail',
      exception: { values: [{ type: 'CarrierError', value: 'Parcel TEST1234 unavailable',
        stacktrace: { frames: [{ filename: '/app/carrier.ts',
          vars: { trackingNumber: 'TEST1234' }, context_line: 'throw carrierError;',
        }] },
      }] },
    });
  });

  expect(await flushObservability()).toBe(true);
  expect(captured.events).toHaveLength(2);
  const operational = captured.events.find((event) => event.event_id === operationalEventId)!;
  expect(operational.exception?.values?.map((value) => value.value)).toEqual(expect.arrayContaining([
    error.message, '17TRACK returned HTTP 429', 'Ship24 identity missing',
  ]));
  expect(operational.contexts?.UniversalTrackingError).toHaveProperty('failures');
  expect(operational.tags).toMatchObject({
    tracking_number: 'TEST1234',
    number_pattern: '4 letters + 4 digits',
    route: '/api/packages/11111111-1111-1111-1111-111111111111?detail=full',
  });
  expect(operational.contexts?.operation).toMatchObject({ trackingNumber: 'TEST1234', numberPattern: '4 letters + 4 digits' });
  // Whatever else the report holds keeps the parcel's number.
  expect(operational.extra?.carrier_payload).toEqual({ number: 'TEST1234' });
  expect(operational.contexts?.carrier_response).toEqual({ number: 'TEST1234', status: 'waiting' });
  expect(operational.user?.id).toBe('diagnostic-user');
  expect(operational.breadcrumbs).toEqual(expect.arrayContaining([
    expect.objectContaining({ message: 'Looking up parcel TEST1234' }),
  ]));

  const direct = captured.events.find((event) => event.message === 'Direct SDK diagnostic message')!;
  expect(direct.request?.url).toBe('https://delivery.example.test/api/packages/TEST1234');
  expect(direct.transaction).toBe('parcel-detail');
  expect(direct.exception?.values?.[0]).toMatchObject({ value: 'Parcel TEST1234 unavailable',
    stacktrace: { frames: [expect.objectContaining({
      vars: { trackingNumber: 'TEST1234' }, context_line: 'throw carrierError;',
    })] },
  });
  const client = Sentry.getClient()!;
  const options = client.getOptions();
  expect(options.dataCollection).toMatchObject({ userInfo: true, cookies: false, httpBodies: ['incomingRequest'], urlQueryParams: true });
  expect(['Console', 'Http', 'NodeFetch', 'RequestData', 'ExtraErrorData']
    .filter((name) => !client.getIntegrationByName(name))).toEqual([]);
  expect(client.getIntegrationByName('Dedupe')).toBeUndefined();

  const ids = ['first', 'second'].map((attemptId) => captureOperationalError(
    new UpstreamHttpError('GLS Germany tracking', 404), {
      component: 'tracking-sync', operation: 'fetch', carrier: 'gls-de',
      attemptId, jobId: `job-${attemptId}`,
      trackingNumber: `TEST-${attemptId}`,
    },
  ));
  await flushObservability();
  const repeats = captured.events.filter((event) => ids.includes(event.event_id!));
  expect(repeats).toHaveLength(2);
  expect(repeats[0].fingerprint).toEqual([
    'delivery-tracker', 'tracking-sync', 'fetch', 'gls-de', 'UpstreamHttpError',
  ]);
  expect(repeats[1].fingerprint).toEqual(repeats[0].fingerprint);
  expect(repeats.map((event) => event.tags?.attempt_id).sort()).toEqual(['first', 'second']);
  expect(repeats.map((event) => event.tags?.number_pattern).sort()).toEqual(['10 letters', '9 letters']);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  reportRoutingEvent('provider_failed', { carrier: 'dhl', provider: '17TRACK',
    category: 'rate_limited', trackingNumber: 'TEST-first', errorClass: 'UpstreamHttpError', error: new UpstreamHttpError('17TRACK', 429) });
  // The log line is the only per-attempt record now that failures no longer reach Sentry.
  expect(JSON.parse(String(warn.mock.calls.at(-1)?.[0]))).toMatchObject({ event: 'tracking_routing', decision: 'provider_failed',
    provider: '17TRACK', error_type: 'UpstreamHttpError', error_message: expect.stringContaining('429'), upstream_status: 429 });
  warn.mockRestore();
  const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  reportRoutingEvent('fresher_provider_found', { carrier: 'dhl', provider: 'Ship24', trackingNumber: 'TEST-first' });
  // The router has already adopted the fresher provider: the log line is the record of it.
  expect(JSON.parse(String(log.mock.calls.at(-1)?.[0]))).toMatchObject({ event: 'tracking_routing', decision: 'fresher_provider_found',
    carrier: 'dhl', provider: 'Ship24' });
  log.mockRestore();
  // Routing signals go to the check that reported them, for the review queues, and stay out of Sentry.
  const signals: RoutingSignal[] = [];
  withTrackingAttempt('attempt-signals', () => {
    reportRoutingEvent('carrier_auto_swapped', { carrier: 'dhl', provider: 'ups', trackingNumber: 'TEST-first' });
    const swapLog = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    reportRoutingEvent('carrier_auto_swapped', { carrier: 'unknown', provider: 'gls', category: 'detected', trackingNumber: 'TEST-detected' });
    // Detection already names the new carrier: the correction is a log line and a breadcrumb, and no signal.
    expect(JSON.parse(String(swapLog.mock.calls.at(-1)?.[0]))).toMatchObject({ event: 'tracking_routing', decision: 'carrier_auto_swapped',
      carrier: 'unknown', provider: 'gls', category: 'detected' });
    swapLog.mockRestore();
    reportRoutingEvent('provider_recovered', { carrier: 'dhl', provider: '17TRACK' });
    reportRoutingEvent('carrier_coverage_discovered', { carrier: 'dhl', provider: 'Example Parcel Co' });
    reportRoutingEvent('carrier_mismatch_confirmed', { carrier: 'unknown', provider: 'gls' });
    reportRoutingEvent('direct_support_opportunity', { carrier: 'fedex', provider: 'fedex' });
  }, (signal) => signals.push(signal));
  expect(signals).toEqual([
    { signal: 'carrier_auto_swapped', carrier: 'dhl', subject: 'ups' },
    { signal: 'carrier_coverage_discovered', carrier: 'dhl', subject: 'Example Parcel Co' },
    { signal: 'carrier_mismatch_confirmed', carrier: 'unknown', subject: 'gls' },
    { signal: 'direct_support_opportunity', carrier: 'fedex', subject: 'fedex' },
  ]);
  await flushObservability();
  expect(captured.events.filter((event) => event.message?.startsWith('Tracking routing:'))).toEqual([]);
  // A failed coordination store is the one routing decision that opens an issue.
  reportRoutingEvent('health_store_unavailable', { carrier: 'dhl', provider: 'tracking-health', trackingNumber: 'TEST-first' });
  await flushObservability();
  const storeDown = captured.events.find((event) => event.message === 'Tracking routing: health_store_unavailable')!;
  expect(storeDown.level).toBe('warning');
  expect(storeDown.tags).toMatchObject({ carrier: 'dhl', provider: 'tracking-health', number_pattern: '9 letters' });
  // With an exception attached, Sentry titles the issue after its top frame, not the message.
  expect(storeDown.exception).toBeUndefined();
  expect(storeDown.breadcrumbs).toEqual(expect.arrayContaining([
    expect.objectContaining({ category: 'tracking-routing', message: 'fresher_provider_found', data: { provider: 'Ship24' } }),
    expect.objectContaining({ category: 'tracking-routing', message: 'carrier_auto_swapped', data: { provider: 'gls' } }),
    expect.objectContaining({ category: 'tracking-routing', message: 'carrier_coverage_discovered', data: { provider: 'Example Parcel Co' } }),
  ]));

  // A provider refusing this server whatever it is asked is a log line; raised, it is an issue per provider.
  reportRoutingEvent('provider_blocked', { carrier: 'unknown', provider: 'Ship24', category: 'rate_limited', trackingNumber: 'TEST-first' });
  await flushObservability();
  expect(captured.events.some((event) => event.message === 'Tracking routing: provider_blocked')).toBe(false);
  raiseProviderBlock({ carrier: 'unknown', provider: 'Ship24', trackingNumber: 'TEST-first' });
  await flushObservability();
  const blocked = captured.events.find((event) => event.message === 'Tracking routing: provider_blocked')!;
  expect(blocked.level).toBe('warning');
  expect(blocked.tags).toMatchObject({ component: 'tracking-routing', operation: 'provider_blocked', provider: 'Ship24', failure_category: 'rate_limited' });
  expect(blocked.fingerprint).toEqual(['delivery-tracker', 'tracking-routing', 'provider_blocked', 'Ship24', 'rate_limited']);
  const refusedBody = '<h1>Access Denied</h1><p>Reference #18.test.123; parcel 8U00000000000</p>';
  const fetcher = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(refusedBody, {
    status: 403, headers: { 'content-type': 'text/html', 'x-request-id': 'example-request-id',
      'set-cookie': 'session=DO_NOT_CAPTURE', authorization: 'Bearer DO_NOT_CAPTURE', 'retry-after': '120' },
  }));
  // The tracker reports through the package's StepRecorder now, so the host's
  // sinks have to be wired in for its retries to reach Sentry.
  const refused = await createAdapterRegistry({ fetcher, trawl: null, browserExecutablePath: null, env: {}, recorder: hostStepRecorder() })
    .for('la-poste')!.track({ number: '8U00000000000' }).catch((error: unknown) => error);
  // One direct request and the three immediate 403 retries.
  expect(fetcher).toHaveBeenCalledTimes(4);
  fetcher.mockRestore();
  expect(refused).toBeInstanceOf(UpstreamHttpError);
  reportRoutingEvent('provider_failed', { carrier: 'la-poste', provider: 'la-poste',
    category: 'verification', error: refused, errorClass: 'UpstreamHttpError' });
  const wrappedId = captureOperationalError(new Error('Recovery failed', { cause: refused }), {
    component: 'tracking-sync', operation: 'fetch', carrier: 'la-poste',
  });
  reportRoutingEvent('provider_recovered', { carrier: 'la-poste', provider: 'la-poste' });
  reportRoutingEvent('health_store_unavailable', { carrier: 'la-poste', provider: 'tracking-health' });
  await flushObservability();
  const retries = captured.events.filter((event) => event.message === 'Tracking routing: transport_fallback' && event.tags?.provider === 'la-poste');
  expect(retries).toHaveLength(0);
  expect(captured.events.some(event => event.message === 'Tracking routing: provider_failed')).toBe(false);
  const wrapped = captured.events.find(event => event.event_id === wrappedId)!;
  // The report keeps the excerpt the logs keep, and none of the reply's cookies or credentials.
  expect(wrapped.contexts?.upstream_http).toMatchObject({ body_read: 'complete', headers: { 'content-type': 'text/html' },
    body_excerpt: expect.stringContaining('Access Denied Reference') });
  expect(withoutSource(wrapped)).not.toContain('DO_NOT_CAPTURE');
  const incidentId = captureTrackingHealth({ id: 'test-incident', kind: 'provider', subject: 'la-poste', state: 'open',
    attempts: 12, failures: 8, window_hours: 24, evidence: { http_status: 403, category: 'challenge' } });
  await flushObservability();
  const incident = captured.events.find(event => event.event_id === incidentId)!;
  expect(incident.message).toBe('Provider lookups repeatedly failing: la-poste (8/12 in 24h)');
  expect(incident.exception).toBeUndefined();
  expect(incident.tags).toMatchObject({ component: 'tracking-health', incident_state: 'open' });
  expect(incident.contexts?.tracking_health?.next_steps).toContain('maintenance');
  expect(incident.fingerprint).toEqual(['delivery-tracker', 'tracking-health', 'provider', 'la-poste']);
  // The tracking proxy refusing its account, out of credit (402) and then its credentials (407), fails every carrier it
  // routes: their incidents are one issue. A gateway error is the carrier's own.
  const proxied = [['provider', 'ptt', 402], ['refresh', 'swiss-post', 407], ['provider', 'dhl-express', 502]].map(([kind, subject, status]) =>
    captureTrackingHealth({ id: `test-${subject}`, kind, subject, state: 'open', attempts: 48, failures: 7, window_hours: 24,
      evidence: { category: 'transport', proxy_status: status } }));
  await flushObservability();
  const [ptt, swissPost, dhlExpress] = proxied.map((id) => captured.events.find((event) => event.event_id === id)!);
  expect(ptt!.fingerprint).toEqual(['delivery-tracker', 'tracking-health', 'proxy-account']);
  expect(swissPost!.fingerprint).toEqual(ptt!.fingerprint);
  expect(ptt!.message).toBe('Tracking proxy refusing tunnels (402): provider lookups failing for ptt (7/48 in 24h)');
  expect(swissPost!.tags).toMatchObject({ provider: 'swiss-post', proxy_status: '407', incident_kind: 'refresh' });
  expect(dhlExpress!.fingerprint).toEqual(['delivery-tracker', 'tracking-health', 'provider', 'dhl-express']);
  expect(dhlExpress!.tags).not.toHaveProperty('proxy_status');
  // A recovery, a closing or a direct step's incident is a review signal, not an issue.
  const before = captured.events.length;
  expect(captureTrackingHealth({ id: 'test-recovery', kind: 'direct', subject: 'la-poste', state: 'recovered',
    attempts: 3, failures: 0, window_hours: 24 })).toBeNull();
  expect(captureTrackingHealth({ id: 'test-closing', kind: 'direct', subject: 'la-poste', state: 'closed',
    attempts: 0, failures: 0, window_hours: 24 })).toBeNull();
  expect(captureTrackingHealth({ id: 'test-direct', kind: 'direct', subject: 'la-poste', state: 'open', rescued: false,
    attempts: 12, failures: 8, window_hours: 24 })).toBeNull();
  await flushObservability();
  expect(captured.events).toHaveLength(before);
  // A later error-free routing event must not inherit the refusal's HTTP context,
  // and the recovery itself is only a breadcrumb on it rather than its own issue.
  const storeAfter = captured.events.filter((event) => event.message === 'Tracking routing: health_store_unavailable').at(-1)!;
  expect(storeAfter.tags?.carrier).toBe('la-poste');
  expect(storeAfter.contexts?.upstream_http).toBeUndefined();
  expect(storeAfter.tags?.upstream_body_read).toBeUndefined();
  expect(storeAfter.breadcrumbs?.some((crumb) => crumb.category === 'tracking-routing' && crumb.message === 'provider_recovered')).toBe(true);

  // An overall allowance without an account is one issue per allowance and state.
  // Running out, it says when the allowance is used up at the day's pace so far, or that it lasts.
  const low = captureOverallAllowance('public', 'lookup', 'running_out', { used: 2_400, limit: 3_000 }, new Date('2026-11-05T12:00:00Z'));
  const late = captureOverallAllowance('public', 'lookup', 'running_out', { used: 240, limit: 300 }, new Date('2026-11-05T21:45:00Z'));
  const gone = captureOverallAllowance('public', 'detection', 'used_up', { used: 10_000, limit: 10_000 });
  await flushObservability();
  const runningOut = captured.events.find((event) => event.event_id === low)!;
  expect(runningOut.message).toBe("Lookups without an account: today's allowance is running out");
  expect(runningOut.level).toBe('warning');
  expect(runningOut.exception).toBeUndefined();
  expect(runningOut.fingerprint).toEqual(['delivery-tracker', 'public-allowance', 'lookup', 'running_out']);
  expect(runningOut.contexts?.public_allowance).toMatchObject({
    used: 2_400, limit: 3_000, forecast: 4_800, used_up_at: '2026-11-05T15:00:00.000Z',
    impact: "At the day's pace so far it is used up around 15:00 UTC, and every visitor without an account is refused from then until midnight UTC.",
  });
  expect(runningOut.contexts?.public_allowance?.next_steps).toContain('PUBLIC_LOOKUPS_GLOBAL_PER_DAY');
  expect(runningOut.contexts?.upstream_http).toBeUndefined();
  expect(captured.events.find((event) => event.event_id === late)!.contexts?.public_allowance).toMatchObject({
    used: 240, limit: 300, forecast: 265, used_up_at: null,
    impact: "At the day's pace so far it lasts until midnight UTC (about 265 of 300); refusals come only if the pace picks up.",
  });
  const usedUp = captured.events.find((event) => event.event_id === gone)!;
  expect(usedUp.message).toBe("Carrier detection without an account: today's allowance is used up");
  expect(usedUp.level).toBe('error');
  expect(usedUp.tags).toMatchObject({ component: 'public-allowance', allowance: 'detection', allowance_state: 'used_up' });
  expect(usedUp.contexts?.public_allowance?.next_steps).toContain('PUBLIC_DETECTIONS_GLOBAL_PER_DAY');
  expect(usedUp.contexts?.public_allowance).toMatchObject({
    impact: 'Every visitor without an account is refused until midnight UTC. Signed-in accounts are not affected.',
  });
  expect(usedUp.contexts?.public_allowance).not.toHaveProperty('forecast');

  // Every account shares an hourly allowance, reported apart from the one without an account.
  const accounts = captureOverallAllowance('account', 'lookup', 'used_up', { used: 50, limit: 50 });
  await flushObservability();
  const accountsUsedUp = captured.events.find((event) => event.event_id === accounts)!;
  expect(accountsUsedUp.message).toBe("Parcels added by accounts: this hour's allowance is used up");
  expect(accountsUsedUp.fingerprint).toEqual(['delivery-tracker', 'account-allowance', 'lookup', 'used_up']);
  expect(accountsUsedUp.contexts?.account_allowance?.next_steps).toContain('ACCOUNT_LOOKUPS_PER_HOUR');
  // An hour's pace counts from the start of the hour.
  const accountsLow = captureOverallAllowance('account', 'lookup', 'running_out', { used: 25, limit: 50 }, new Date('2026-11-05T10:15:00Z'));
  await flushObservability();
  expect(captured.events.find((event) => event.event_id === accountsLow)!.contexts?.account_allowance).toMatchObject({
    forecast: 100, used_up_at: '2026-11-05T10:30:00.000Z',
    impact: "At the hour's pace so far it is used up around 10:30 UTC, and every account is refused from then until the next hour (UTC).",
  });
});

it('reports a provider setting that names no provider by its unknown names alone, as one issue', async () => {
  vi.stubEnv('SENTRY_DSN', 'https://public@example.test/1');
  const none = captureProviderSetting(['Parcels App Pro'], 0);
  const some = captureProviderSetting(['ParcelApp', 'Shipp24'], 2);
  await flushObservability();
  const off = captured.events.find((event) => event.event_id === none)!;
  expect(off.message).toBe('TRACKING_UNIVERSAL_PROVIDERS names no provider: Parcels App Pro');
  expect(off.level).toBe('error');
  expect(off.fingerprint).toEqual(['delivery-tracker', 'provider-setting', 'unknown']);
  expect(off.tags?.component).toBe('provider-setting');
  expect(off.contexts?.provider_setting).toMatchObject({ unknown: ['Parcels App Pro'], providers_allowed: 0,
    impact: expect.stringContaining('ask no universal provider') });
  const fewer = captured.events.find((event) => event.event_id === some)!;
  expect(fewer.fingerprint).toEqual(off.fingerprint);
  expect(fewer.message).toBe('TRACKING_UNIVERSAL_PROVIDERS names no provider: ParcelApp, Shipp24');
  expect(fewer.contexts?.provider_setting).toMatchObject({ unknown: ['ParcelApp', 'Shipp24'], providers_allowed: 2,
    impact: expect.stringContaining('only the providers the setting spells right') });
});

it('names a parcel by its number and keeps whole addresses in reports and breadcrumbs, without access values', async () => {
  vi.stubEnv('SENTRY_DSN', 'https://public@example.test/1');
  expect(initObservability()).toBe(true);

  // Breadcrumbs gather across parcels: another parcel's log line, and a request about it.
  const line = JSON.stringify({ event: 'tracking_sync_started', number_pattern: '4 letters + 4 digits' });
  Sentry.addBreadcrumb({ category: 'console', level: 'log', message: line, data: { arguments: [line], logger: 'console' } });
  Sentry.addBreadcrumb({ category: 'http', type: 'http', data: { url: 'https://carrier.example/v1/track/TEST9012/events',
    'http.method': 'GET', 'http.query': 'number=TEST9012&api_key=k3y', 'http.fragment': 'token=t0k', status_code: 404 } });

  const request = { url: 'https://carrier.example/v1/track/TEST5678', method: 'POST', headers: {},
    body: '{"number":"TEST5678"}', timeout_ms: 10_000 };
  const refused = new UpstreamHttpError('Example Carrier', 404, undefined, {
    content_type: 'text/html', headers: { location: 'https://carrier.example/v1/parcels/TEST5678' },
    response_url: request.url, status_text: 'Not Found', request_ids: {}, body_read: 'complete',
    bytes_inspected: 40, body_signals: [], body_excerpt: '<p>No parcel test5678</p>',
  }, request);
  const id = captureOperationalError(new Error('Lookup of TEST5678 failed', { cause: refused }), {
    component: 'tracking-sync', operation: 'fetch', carrier: 'example', trackingNumber: 'TEST5678',
  });
  await flushObservability();
  const report = captured.events.find((event) => event.event_id === id)!;
  expect(report.tags).toMatchObject({ tracking_number: 'TEST5678', number_pattern: '4 letters + 4 digits' });
  expect(report.contexts?.operation).toEqual(expect.objectContaining({ component: 'tracking-sync', carrier: 'example',
    trackingNumber: 'TEST5678', numberPattern: '4 letters + 4 digits' }));
  expect(report.exception?.values?.map((value) => value.value)).toContain('Lookup of TEST5678 failed');
  expect(report.contexts?.upstream_http).toMatchObject({ response_url: 'https://carrier.example/v1/track/TEST5678',
    body_excerpt: 'No parcel test5678', headers: {},
    request: { method: 'POST', url: 'https://carrier.example/v1/track/TEST5678', timeout_ms: 10_000 } });

  // A log line keeps its text without the console's copy of it.
  const logLine = report.breadcrumbs?.find((crumb) => crumb.category === 'console' && crumb.message?.includes('tracking_sync_started'));
  expect(logLine!.message).toBe(line);
  expect(logLine!.data).toEqual({ logger: 'console' });
  const call = report.breadcrumbs?.find((crumb) => crumb.category === 'http' && crumb.data?.status_code === 404);
  expect(call!.data).toEqual({ url: 'https://carrier.example/v1/track/TEST9012/events', 'http.method': 'GET',
    'http.query': '?number=TEST9012&api_key=[Filtered]', status_code: 404 });
});

it('keeps no house number nor its postcode, in the lookup that carried them or in the parcel\'s link', async () => {
  vi.stubEnv('SENTRY_DSN', 'https://public@example.test/1');
  expect(initObservability()).toBe(true);
  const query = 'ref=9000000001&type=ref&zip=10115&streetno=12a&lang=de';
  const url = 'https://insight.tof.de/tracking/v2/shipments';
  Sentry.addBreadcrumb({ category: 'http', type: 'http', data: { url, 'http.method': 'GET', 'http.query': query, status_code: 503 } });
  const refused = new UpstreamHttpError('trans-o-flex', 503, undefined, { content_type: 'text/html', headers: {}, response_url: `${url}?${query}`,
    status_text: 'Service Unavailable', request_ids: {}, body_read: 'complete', bytes_inspected: 0, body_signals: [] },
  { url: `${url}?${query}`, method: 'GET', headers: {}, timeout_ms: 10_000 });
  const id = captureOperationalError(new Error(`Lookup failed: ${url}?${query}`, { cause: refused }), { component: 'tracking-sync', operation: 'fetch',
    carrier: 'trans-o-flex', trackingNumber: '9000000001' });
  await flushObservability();
  // Without its stack frames: they quote this test's own lines, with the made-up address in them.
  const report = JSON.stringify(captured.events.find((event) => event.event_id === id),
    (key, value: unknown) => key === 'stacktrace' ? undefined : value);
  expect(report).toContain('ref=9000000001&type=ref&zip=[Filtered]&streetno=[Filtered]&lang=de');
  expect(report).not.toMatch(/10115|streetno=12a/);
});

it('keeps nothing of a shop tracking page\'s address but its host, in a breadcrumb or a body', async () => {
  vi.stubEnv('SENTRY_DSN', 'https://public@example.test/1');
  expect(initObservability()).toBe(true);
  // Made-up order keys.
  Sentry.addBreadcrumb({ category: 'http', type: 'http', data: { url: 'https://api.parcellab.com/v2/checkpoints/',
    'http.method': 'GET', 'http.query': 'orderNo=9900000000001&user=1&s=0000aaaa', status_code: 404 } });
  const id = captureOperationalError(new Error('Shop link failed'), { component: 'shop_links', operation: 'resolve_parcellab' });
  await flushObservability();
  const report = captured.events.find((event) => event.event_id === id)!;
  const call = report.breadcrumbs?.find((crumb) => crumb.category === 'http' && String(crumb.data?.url).includes('parcellab'));
  expect(call!.data).toEqual({ url: 'https://api.parcellab.com/[Filtered]', 'http.method': 'GET', status_code: 404 });
  expect(JSON.stringify(report.breadcrumbs)).not.toContain('9900000000001');
});

it('lists none of the addresses a reader\'s link led through, nor the carrier\'s short link in a body', async () => {
  vi.stubEnv('SENTRY_DSN', 'https://public@example.test/1');
  expect(initObservability()).toBe(true);
  const server = createServer((_request, reply) => reply.end('ok'));
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const at = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  try {
    await fetch(`${at}/carrier/TEST1`);
    await withoutRequestTrail(() => fetch(`${at}/f/a/synthetic-click`));
  } finally { server.close(); }
  Sentry.addBreadcrumb({ category: 'http', type: 'http', data: { url: 'https://budbee.com/s/synthetic-code', 'http.method': 'GET', status_code: 302 } });
  const id = captureOperationalError(new Error('Lookup failed'), { component: 'shop_links', operation: 'resolve_redirect' });
  await flushObservability();
  const trail = JSON.stringify(captured.events.find((event) => event.event_id === id)!.breadcrumbs);
  expect(trail).toContain('/carrier/TEST1');
  expect(trail).toContain('https://budbee.com/s/[Filtered]');
  expect(trail).not.toMatch(/synthetic-(?:click|code)/);
});

it('opens one issue for a database that does not answer, whichever write found it, and one per write for a refusal', async () => {
  vi.stubEnv('SENTRY_DSN', 'https://public@example.test/1');
  expect(initObservability()).toBe(true);
  const unreachable = () => new SupabaseError('The delivery database is unreachable', undefined, 'unreachable',
    { cause: new TypeError('fetch failed') });
  const ids = [
    captureOperationalError(unreachable(), { component: 'sync-worker', operation: 'finish_job', jobId: 'job-1' }),
    captureOperationalError(unreachable(), { component: 'tracking-sync', operation: 'persist_package', carrier: 'example', jobId: 'job-1' }),
    captureOperationalError(new SupabaseError('Supabase POST request failed (404)', 404, 'PGRST202'),
      { component: 'tracking-sync', operation: 'persist_package', carrier: 'example', jobId: 'job-1' }),
  ];
  await flushObservability();
  const [finish, persist, refused] = ids.map((id) => captured.events.find((event) => event.event_id === id)!);
  expect(finish.fingerprint).toEqual(['delivery-tracker', 'database-unreachable']);
  expect(persist.fingerprint).toEqual(finish.fingerprint);
  // Each event still names the write that failed.
  expect(finish.tags).toMatchObject({ component: 'sync-worker', operation: 'finish_job', job_id: 'job-1', database_code: 'unreachable' });
  expect(persist.tags).toMatchObject({ component: 'tracking-sync', operation: 'persist_package', carrier: 'example',
    job_id: 'job-1', database_code: 'unreachable' });
  expect(refused.fingerprint).toEqual(['delivery-tracker', 'tracking-sync', 'persist_package', 'example', 'SupabaseError']);
  expect(refused.tags).toMatchObject({ database_code: 'PGRST202', database_status: '404' });
  // A database that does not answer gives no status, and still says what to check.
  expect(finish.contexts?.next_steps?.action).toContain('did not answer');
  expect(refused.contexts?.next_steps?.action).toContain('PostgREST schema cache');
});

it('groups a request\'s database refusal by its method, route and the call refused', async () => {
  vi.stubEnv('SENTRY_DSN', 'https://public@example.test/1');
  expect(initObservability()).toBe(true);
  const refusal = (status: number, operation: string) => new SupabaseError(`Supabase request failed (${status})`, status, undefined, { operation });
  const request = (method: string, route: string, error: Error) => captureOperationalError(error,
    { component: 'api', operation: 'request', requestId: 'request-1', route, method });
  const ids = [
    request('DELETE', '/api/account', refusal(504, 'DELETE /auth/v1/admin/users/:id')),
    request('DELETE', '/api/account', refusal(504, 'DELETE /auth/v1/admin/users/:id')),
    request('POST', '/api/packages', refusal(409, 'POST /rest/v1/packages')),
    request('POST', '/api/packages', refusal(500, 'POST /rest/v1/rpc/link_package_tracking')),
    request('GET', '/api/packages', new Error('Unexpected failure')),
  ];
  await flushObservability();
  const [account, again, added, linked, plain] = ids.map((id) => captured.events.find((event) => event.event_id === id)!);
  expect(account.fingerprint).toEqual(['delivery-tracker', 'api', 'request', 'none', 'SupabaseError', 'DELETE /api/account',
    'DELETE /auth/v1/admin/users/:id']);
  expect(again.fingerprint).toEqual(account.fingerprint);
  expect(added.fingerprint).toEqual(['delivery-tracker', 'api', 'request', 'none', 'SupabaseError', 'POST /api/packages', 'POST /rest/v1/packages']);
  expect(linked.fingerprint).not.toEqual(added.fingerprint);
  expect(plain.fingerprint).toEqual(['delivery-tracker', 'api', 'request', 'none', 'Error', 'GET /api/packages', 'none']);
  expect(account.tags).toMatchObject({ database_operation: 'DELETE /auth/v1/admin/users/:id', database_status: '504', route: '/api/account' });
});

it('sends carriers no trace headers', async () => {
  vi.stubEnv('SENTRY_DSN', 'https://public@example.test/1');
  expect(initObservability()).toBe(true);
  const received: IncomingHttpHeaders[] = [];
  const server = createServer((request, response) => { received.push(request.headers); response.end('{}'); });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const { port } = server.address() as AddressInfo;
    // A carrier is asked from inside a refresh, which runs in a span of its own.
    await Sentry.startSpan({ name: 'carrier lookup' }, () => fetch(`http://127.0.0.1:${port}/track`).then((response) => response.text()));
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
  expect(received).toHaveLength(1);
  expect(received[0]).not.toHaveProperty('baggage');
  expect(received[0]).not.toHaveProperty('sentry-trace');
});

it('sends none of a refusal\'s access values, whichever error carries it', async () => {
  vi.stubEnv('SENTRY_DSN', 'https://public@example.test/1');
  expect(initObservability()).toBe(true);
  const secrets = ['QUERYSENTINEL', 'FRAGMENTSENTINEL', 'REQUESTBODYSENTINEL', 'AUTHORIZATIONSENTINEL', 'COOKIESENTINEL',
    'SETCOOKIESENTINEL', 'LOCATIONSENTINEL', 'REPLYCSRFSENTINEL', 'REPLYSESSIONSENTINEL'];
  const url = 'https://carrier.example/v1/track?accessKey=QUERYSENTINEL#FRAGMENTSENTINEL';
  // Raw details, as an error from any source may hold them. Sentry captures an error once, so each report has its own.
  const refusal = () => Object.assign(new UpstreamHttpError('Example Carrier', 403), {
    request: { url, method: 'POST', timeout_ms: 10_000, body: '{"number":"TEST1234","password":"REQUESTBODYSENTINEL"}',
      headers: { authorization: 'Bearer AUTHORIZATIONSENTINEL', cookie: 'session=COOKIESENTINEL', accept: 'text/html' } },
    diagnostics: {
      content_type: 'text/html', response_url: url, status_text: 'Forbidden', request_ids: { 'cf-ray': 'example-ray' },
      headers: { 'content-type': 'text/html', 'cf-mitigated': 'challenge', 'set-cookie': 'session=SETCOOKIESENTINEL',
        location: 'https://carrier.example/challenge?from=TEST1234&token=LOCATIONSENTINEL' },
      body_read: 'complete' as const, bytes_inspected: 120, body_signals: ['access_denied'],
      body_excerpt: '<p>Access denied</p><input type="hidden" name="csrf" value="REPLYCSRFSENTINEL">'
        + '<script>var config = {"session":"REPLYSESSIONSENTINEL"}</script>',
    },
  });
  const ids = [
    captureOperationalError(refusal(), { component: 'tracking-sync', operation: 'fetch', carrier: 'example' }),
    captureOperationalError(new Error('Recovery failed', { cause: refusal() }), { component: 'tracking-sync', operation: 'fetch', carrier: 'example' }),
    captureOperationalError(new UniversalTrackingError([{ source: '17TRACK', reason: 'refused', error: refusal() }]),
      { component: 'tracking-sync', operation: 'fetch', carrier: 'unknown' }),
    captureOperationalError(new AggregateError([refusal()], 'Every step failed'), { component: 'tracking-sync', operation: 'fetch', carrier: 'example' }),
  ];
  reportRoutingEvent('health_store_unavailable', { carrier: 'example', provider: 'tracking-health', error: refusal() });
  await flushObservability();
  const reports = [...ids.map((id) => captured.events.find((event) => event.event_id === id)!),
    captured.events.filter((event) => event.message === 'Tracking routing: health_store_unavailable').at(-1)!];
  for (const report of reports) {
    for (const secret of secrets) expect(withoutSource(report)).not.toContain(secret);
  }
  // A refusal reached through causes gives its summary; an aggregate's failures give none.
  const address = 'https://carrier.example/v1/track?accessKey=[Filtered]#[Filtered]';
  for (const report of [reports[0], reports[1], reports[4]]) {
    expect(report.contexts?.upstream_http).toMatchObject({ content_type: 'text/html', body_read: 'complete',
      response_url: address, headers: { 'content-type': 'text/html', 'cf-mitigated': 'challenge' },
      body_excerpt: expect.stringContaining('Access denied'),
      request: { method: 'POST', url: address, timeout_ms: 10_000 } });
  }
  // The error's own fields stay, its request and reply included, with only their access values filtered.
  expect(reports[0].contexts?.UpstreamHttpError).toMatchObject({ provider: 'Example Carrier', status: 403,
    request: { url: address, body: '{"number":"TEST1234","password":"[Filtered]"}',
      headers: { authorization: '[Filtered]', cookie: '[Filtered]', accept: 'text/html' } },
    diagnostics: { headers: { 'set-cookie': '[Filtered]', 'cf-mitigated': 'challenge',
      location: 'https://carrier.example/challenge?from=TEST1234&token=[Filtered]' } } });
  expect(reports[1].contexts?.Error).toMatchObject({ cause: { UpstreamHttpError: { request: { headers: { authorization: '[Filtered]' } } } } });
});

it('reports each limit on outgoing emails as one issue whose title says which', async () => {
  vi.stubEnv('SENTRY_DSN', 'https://public@example.test/1');
  vi.stubEnv('SENTRY_ENVIRONMENT', 'test');
  const capped = captureOutgoingEmailLimit('service_cap', { emails: 3, per_account_per_day: 20, per_day: 80 });
  const warned = captureOutgoingEmailLimit('day_warning', { line: 80, sent: 81, delivery_sent: 60, sign_in_codes: 21 });
  await flushObservability();
  const cap = captured.events.find((event) => event.event_id === capped)!;
  expect(cap.message).toBe("Delivery emails: Peek's cap for all accounts is used up");
  expect(cap.level).toBe('error');
  expect(cap.exception).toBeUndefined();
  expect(cap.fingerprint).toEqual(['delivery-tracker', 'outgoing-email', 'service_cap']);
  expect(cap.tags).toMatchObject({ component: 'outgoing-email', email_limit: 'service_cap' });
  expect(cap.contexts?.outgoing_email).toMatchObject({ emails: 3, per_day: 80, next_steps: expect.stringContaining('DELIVERY_EMAILS_PER_DAY') });
  const warning = captured.events.find((event) => event.event_id === warned)!;
  expect(warning.message).toBe('Outgoing emails: more sent today than the warning line');
  expect(warning.level).toBe('warning');
  expect(warning.fingerprint).toEqual(['delivery-tracker', 'outgoing-email', 'day_warning']);
  expect(warning.contexts?.outgoing_email).toMatchObject({ line: 80, sent: 81, impact: expect.stringContaining('Nothing is refused yet') });
});
