import 'server-only';

import { AsyncLocalStorage } from 'node:async_hooks';
import * as Sentry from '@sentry/node';
import type { Breadcrumb, ErrorEvent } from '@sentry/node';
import { sourceUrl } from './siteSettings';
import { carrierErrorReason } from './trackingFailure';
import { healthMessage, healthReviewSignal, proxyAccountRefusal } from './trackingHealth';
import { isRecord, type JsonObject } from './types';
import { scrubAddress, scrubQuery, scrubQueryString, scrubValue, shopPageAddress, withoutCredentials } from '../lib/credentials';
import { UpstreamHttpError, type UpstreamHttpDiagnostics } from 'universal-parcel-scraper/node';
import { carrierErrorKind } from 'universal-parcel-scraper';

/**
 * What a check learnt that the catalog, detection or the adapters could act on.
 * Product signals for the review queues, not errors: they are kept with the
 * check's audit and counted, never reported to Sentry.
 */
export const ROUTING_SIGNALS = [
  'carrier_coverage_discovered', 'carrier_auto_swapped', 'carrier_mismatch_confirmed', 'direct_support_opportunity',
  'unread_delivery_estimate',
] as const;
export type RoutingSignalCode = typeof ROUTING_SIGNALS[number];

/**
 * `subject` is what the signal is about: a carrier a provider named, a carrier id, or, for an
 * unread estimate, the adapter's carrier and the reply field (`australia-post: timeWindow`), with
 * the field's `value` in this reply when the scraper gives it and it is a scalar.
 */
export interface RoutingSignal {
  signal: RoutingSignalCode;
  carrier: string;
  subject: string;
  value?: UnreadEstimateValue;
}

/** An unread estimate field's value in a reply: a scalar, a string of at most 64 characters (`unreadEstimateValue`). */
export type UnreadEstimateValue = string | number | boolean;

interface TrackingAttempt {
  id: string;
  signal?: (signal: RoutingSignal) => void;
  step?: (step: string, carrier?: string, outcome?: string) => void;
  lookup?: (carrier: string, outcome: string, reason?: string) => void;
  browser?: () => void;
}

/** Leave the request out of every report captured inside a capability-bearing handler. */
export function withRequestPrivacy<T>(suppress: boolean, handler: () => T): T {
  if (!suppress) return handler();
  return Sentry.withScope((scope) => {
    scope.addEventProcessor((event) => ({ ...event, request: undefined, transaction: undefined }));
    return handler();
  });
}

/** The tracking check whose lookups are running, so their scrape and routing lines name its attempt. */
const trackingAttempts = new AsyncLocalStorage<TrackingAttempt>();

/**
 * `signal` receives the routing signals reported while the operation runs, `step`
 * each lookup tier that runs (`direct`, `trawl` and the like) with its carrier and outcome, `lookup` each
 * carrier or provider asked, with how its lookup ended and why a failed one failed, and `browser` each call
 * to the browser service that can open a browser.
 */
export function withTrackingAttempt<T>(
  attemptId: string, operation: () => T, signal?: (signal: RoutingSignal) => void,
  step?: (step: string, carrier?: string, outcome?: string) => void,
  lookup?: (carrier: string, outcome: string, reason?: string) => void, browser?: () => void,
): T {
  return trackingAttempts.run({ id: attemptId, signal, step, lookup, browser }, operation);
}

export function trackingAttemptId(): string | undefined {
  return trackingAttempts.getStore()?.id;
}

/** Tells the running check which lookup tier ran, for which carrier or provider, and how it ended. */
export function reportTrackingStep(step: string, carrier?: string, outcome?: string): void {
  trackingAttempts.getStore()?.step?.(step, carrier, outcome);
}

/** The step a carrier's recognition answer takes in a check's trail when its lookup recorded no step of its own. */
export const RECOGNITION_STEP = 'recognize';

/**
 * Tells the running check what a carrier recognition asked answered: `known`, `unknown`, `failed`, or `no_history` for
 * a shipment too old to be the parcel's. The trail keeps it only for a carrier with no step of its own there, as when
 * the adapter's recognition calls its lookup directly (DHL Express's mobile lookup).
 */
export function reportTrackingRecognition(carrier: string, verdict: string): void {
  reportTrackingStep(RECOGNITION_STEP, carrier, verdict);
}

/** Tells the running check that a lookup asked the browser service for a page it can open a browser for. */
export function reportTrackingBrowser(): void {
  trackingAttempts.getStore()?.browser?.();
}

/**
 * Tells the running check which carrier or provider a lookup asked, how it ended and, for a failure, why: the
 * carrier's reason code or the error's wording, without numbers.
 */
export function reportTrackingLookup(carrier: string, outcome: string, reason?: string): void {
  trackingAttempts.getStore()?.lookup?.(carrier, outcome, reason);
}

/**
 * A number's shape without the number, as reports show it: "MY + 10 digits + US".
 * Runs of up to three letters stay, longer ones and every digit run are counted.
 * `tracking_number_pattern` in Postgres gives the same answer.
 */
export function numberPattern(number: string): string {
  const runs = number.toUpperCase().replace(/[^A-Z0-9]/g, '').match(/[0-9]+|[A-Z]+/g) ?? [];
  return runs.map((run) => (/^[0-9]/.test(run) ? `${run.length} ${run.length === 1 ? 'digit' : 'digits'}`
    : run.length <= 3 ? run : `${run.length} letters`)).join(' + ');
}

/**
 * The build puts this module in more than one server bundle (instrumentation
 * and the routes), each with its own module state, while Sentry keeps one
 * client for the whole process. The flag therefore lives on the process too:
 * a second Sentry.init would instrument the HTTP server again, and the two
 * copies would then wrap its `emit` anew on every request until the stack
 * overflows a few hours later.
 */
const runtime = globalThis as typeof globalThis & { __deliveryObservabilityInitialized?: boolean };

export interface OperationalContext {
  component: string;
  operation: string;
  carrier?: string | null;
  trackingNumber?: string | null;
  anomalyCode?: string | null;
  attemptId?: string | null;
  jobId?: string | null;
  trigger?: string | null;
  route?: string | null;
  /** A request's method, with `route`. */
  method?: string | null;
  routeType?: string | null;
  requestId?: string | null;
  failureCount?: number | null;
  durationMs?: number | null;
  eventsReceived?: number | null;
  eventsNormalized?: number | null;
  previousStage?: string | null;
  providerStatus?: string | null;
  reportedStage?: string | null;
  selectedStage?: string | null;
  /** The signed-in account the operation ran for: the report's user. */
  userId?: string | null;
  /** Leave the incoming request out of the report: its address or body carries a capability. */
  withoutRequest?: boolean;
}

export interface ScheduledCheckIn {
  checkInId: string;
  monitorSlug: string;
  startedAt: number;
}

export interface OperationalErrorMetadata {
  upstreamStatus?: number;
  databaseStatus?: number;
  databaseCode?: string;
  /** The database call that failed (`databaseCall`). */
  databaseOperation?: string;
  providerFailureReason?: string;
  providerCode?: number;
  upstreamHttp?: UpstreamHttpDiagnostics;
  /** The request the refusal in `upstreamHttp` answered. */
  upstreamRequest?: UpstreamHttpError['request'];
  retryAfterMs?: number;
}

export function errorType(error: unknown): string {
  if (
    error instanceof Error
    && /^(?:Error|[A-Z][A-Za-z0-9_.-]{0,80}(?:Error|Exception))$/.test(error.name.trim())
  ) {
    return error.name.trim();
  }
  if (error instanceof Error) return 'Error';
  return typeof error;
}

export function parseSampleRate(value: string | undefined, fallback = 0): number {
  if (value == null || value.trim() === '') return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 1 ? parsed : fallback;
}

/** The full commit the image was built from, in lower case, or undefined outside an image. */
export function imageCommit(environment: Record<string, string | undefined> = process.env): string | undefined {
  const commit = environment.IMAGE_COMMIT?.trim();
  return commit && /^[0-9a-f]{40}$/i.test(commit) ? commit.toLowerCase() : undefined;
}

export function resolveSentryRelease(
  environment: Record<string, string | undefined> = process.env,
): string | undefined {
  const commit = imageCommit(environment);
  if (commit) return commit;
  const configured = environment.SENTRY_RELEASE?.trim();
  if (!configured || /^(?:head|latest|unknown)$/i.test(configured)) return undefined;
  return configured.slice(0, 200);
}

function boundedText(value: unknown, maximum = 200): string | undefined {
  if (value == null) return undefined;
  const text = String(value).trim().slice(0, maximum);
  return text || undefined;
}

function safeNumber(value: number | null | undefined): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function safeHttpStatus(value: unknown): number | undefined {
  return typeof value === 'number'
    && Number.isInteger(value)
    && value >= 100
    && value <= 599
    ? value
    : undefined;
}

function safeDatabaseCode(value: unknown): string | undefined {
  return typeof value === 'string' && /^[A-Za-z0-9_.-]{1,40}$/.test(value)
    ? value
    : undefined;
}

export function operationalErrorMetadata(error: unknown): OperationalErrorMetadata {
  const metadata: OperationalErrorMetadata = {};
  const seen = new Set<Error>();
  let current = error;
  for (let depth = 0; current instanceof Error && depth < 8; depth += 1) {
    if (seen.has(current)) break;
    seen.add(current);
    if (current instanceof UpstreamHttpError) {
      if (!metadata.upstreamHttp && current.diagnostics) {
        metadata.upstreamHttp = current.diagnostics;
        metadata.upstreamRequest = current.request;
      }
      metadata.retryAfterMs ??= current.retryAfterMs;
    }
    const details = current as Error & { status?: unknown; code?: unknown; reason?: unknown; providerCode?: unknown };
    if (['UpstreamHttpError', 'DHLEcommerceSessionError'].includes(current.name) && metadata.upstreamStatus === undefined) {
      metadata.upstreamStatus = safeHttpStatus(details.status);
    }
    if (['TrackingCaptureError', 'SeventeenTrackLookupError', 'SeventeenTrackNoHistoryError', 'SeventeenTrackVerificationError'].includes(current.name)) {
      if (typeof details.reason === 'string' && ['capture_missing', 'capture_unreadable', 'history_missing',
        'verification_required', 'lookup_unavailable', 'lookup_pending', 'no_history'].includes(details.reason)) {
        metadata.providerFailureReason ??= details.reason;
      }
      if (typeof details.providerCode === 'number' && Number.isInteger(details.providerCode)
        && details.providerCode >= -100 && details.providerCode <= 999) metadata.providerCode ??= details.providerCode;
    }
    if (current.name === 'SupabaseError') {
      if (metadata.databaseStatus === undefined) {
        metadata.databaseStatus = safeHttpStatus(details.status);
      }
      if (metadata.databaseCode === undefined) {
        metadata.databaseCode = safeDatabaseCode(details.code);
      }
      const operation = (current as Error & { operation?: unknown }).operation;
      if (metadata.databaseOperation === undefined && typeof operation === 'string') {
        metadata.databaseOperation = operation.slice(0, 120);
      }
    }
    current = current.cause;
  }
  return metadata;
}

/**
 * The last step before an event leaves. It keeps what a failure needs to be understood, personal data included:
 * the parcel's number, the request's body, query and client address. Access values are filtered wherever they
 * appear, and Peek's capability ids and fragments are left out of addresses.
 */
export function scrubSentryEvent(event: ErrorEvent): ErrorEvent {
  // The SDK's own metadata holds scopes and spans, and is never sent.
  const { sdkProcessingMetadata, ...rest } = event;
  const scrubbed = scrubValue(rest);
  const request = rest.request;
  let path = '';
  try { path = new URL(request?.url ?? '', 'http://localhost').pathname; } catch { /* no address */ }
  if (request?.query_string !== undefined) {
    scrubbed.request = { ...scrubbed.request, query_string: scrubQueryString(request.query_string, path) as typeof request.query_string };
  }
  if (scrubbed.request && 'data' in scrubbed.request && !readableBody(request!, path)) {
    scrubbed.request = { ...scrubbed.request };
    delete scrubbed.request.data;
  }
  if (scrubbed.transaction) {
    scrubbed.transaction = scrubbed.transaction.replace(/(^|\s)(\/\S*)/g, (_, space: string, path: string) => space + scrubAddress(path));
  }
  return { ...scrubbed, sdkProcessingMetadata };
}

/**
 * Whether an event is Playwright's own assertion about the worker of an extension built into the browser it starts or
 * joins (`_onAttachedToTarget`, a target without a browser context). Playwright throws it where nothing can
 * catch it, and the lookup goes on. Any other unhandled rejection, Playwright's included, is reported.
 */
function builtInExtensionAssert(event: ErrorEvent): boolean {
  const thrown = event.exception?.values;
  const target = thrown?.length === 1 && thrown[0]!.mechanism?.handled === false ? /^targetInfo: (\{[\s\S]*\})$/.exec(thrown[0]!.value ?? '') : null;
  if (!target) return false;
  try {
    const info: unknown = JSON.parse(target[1]!);
    return isRecord(info) && info.type === 'service_worker' && String(info.url).startsWith('chrome-extension://');
  } catch { return false; }
}

/**
 * Whether a request's body is text worth reading in an event: JSON, a form or plain text. A file's bytes, a photo or
 * PDF of a parcel's note above all, never leave, whatever it was sent as: no body of a route under `/files` does.
 */
function readableBody(request: NonNullable<ErrorEvent['request']>, path: string): boolean {
  if (/(?:^|\/)files(?:\/|$)/.test(path)) return false;
  const { data } = request;
  if (data !== undefined && data !== null && typeof data !== 'string' && !(isRecord(data) && Object.getPrototypeOf(data) === Object.prototype)) {
    return false;
  }
  const type = Object.entries(request.headers ?? {}).find(([name]) => name.toLowerCase() === 'content-type')?.[1];
  return typeof type !== 'string'
    || /^\s*(?:application\/(?:[\w.+-]+\+)?json|application\/x-www-form-urlencoded|text\/[\w.+-]+)\s*(?:;|$)/i.test(type);
}

/**
 * Each breadcrumb is scrubbed as it is recorded. The console's copy of a log line's arguments is dropped: the
 * message holds the line.
 */
export function scrubSentryBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb {
  // A shop's tracking page's query opens the reader's order: none of it stays.
  const shopPage = typeof breadcrumb.data?.url === 'string' && shopPageAddress(breadcrumb.data.url);
  const data = breadcrumb.data && Object.fromEntries(Object.entries(breadcrumb.data)
    .filter(([key]) => !['arguments', 'http.fragment'].includes(key) && !(shopPage && key === 'http.query'))
    .map(([key, value]) => [key, key === 'http.query' && typeof value === 'string'
      ? `?${scrubQuery(value.replace(/^\?/, ''))}` : scrubValue(value)]));
  return { ...breadcrumb, ...(breadcrumb.message ? { message: withoutCredentials(breadcrumb.message) } : {}), ...(data ? { data } : {}) };
}

/**
 * Runs work whose outgoing requests no report lists, its own or a later one's: following a reader's link, whose
 * addresses each open their order or parcel.
 */
export function withoutRequestTrail<T>(work: () => T): T {
  return runtime.__deliveryObservabilityInitialized ? Sentry.withIsolationScope(work) : work();
}

/** Readable refusal text, bounded like the other log fields and without access values. */
function refusalExcerpt(body: string): string {
  const decoded = body.replace(/\\u([\da-f]{4})/gi, (_, code: string) => String.fromCharCode(Number.parseInt(code, 16)))
    .replace(/&#(x[\da-f]+|\d+);/gi, (_, code: string) => {
      const point = /^x/i.test(code) ? Number.parseInt(code.slice(1), 16) : Number(code);
      return point <= 0x10ffff ? String.fromCodePoint(point) : '';
    })
    .replace(/&(amp|quot|apos|lt|gt|nbsp);/gi, (_, name: string) =>
      ({ amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' })[name.toLowerCase()]!)
    .replace(/(?:%[\da-f]{2})+/gi, (encoded) => {
      try { return decodeURIComponent(encoded); } catch { return '[encoded]'; }
    });
  const text = decoded.replace(/<(script|style|svg)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi, ' ')
    .replace(/<[^>]*(?:>|$)/g, ' ');
  return withoutCredentials(text).replace(/\s+/g, ' ').trim().slice(0, 500);
}

/**
 * Why a lookup failed: the reason the carrier gave, read through the causes, its wording,
 * and the wording of each cause, without access values.
 */
export function errorDetails(error: unknown): JsonObject {
  if (!(error instanceof Error)) return {};
  const { upstreamStatus, upstreamHttp } = operationalErrorMetadata(error);
  const causes: string[] = [];
  const seen = new Set<Error>([error]);
  for (let cause = error.cause; cause instanceof Error && !seen.has(cause) && causes.length < 3; cause = cause.cause) {
    seen.add(cause);
    causes.push(withoutCredentials(`${cause.name}: ${cause.message}`).slice(0, 150));
  }
  return {
    error_reason: carrierErrorReason(error),
    error_message: withoutCredentials(error.message).slice(0, 200),
    error_cause: causes.length > 0 ? causes.join(' <- ') : undefined,
    ...(upstreamStatus !== undefined ? { upstream_status: upstreamStatus } : {}),
    ...(upstreamHttp ? {
      upstream_content_type: upstreamHttp.content_type,
      upstream_body_read: upstreamHttp.body_read,
      upstream_body_signals: upstreamHttp.body_signals.join(','),
      ...(upstreamHttp.body_excerpt ? { upstream_body_excerpt: refusalExcerpt(upstreamHttp.body_excerpt) } : {}),
    } : {}),
  };
}

export function initObservability(): boolean {
  if (runtime.__deliveryObservabilityInitialized) return true;
  const dsn = process.env.SENTRY_DSN?.trim();
  if (!dsn) return false;
  Sentry.init({
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT?.trim() || process.env.NODE_ENV || 'development',
    release: resolveSentryRelease(),
    // Reports carry the incoming request's body, query and headers, and the client's address
    // (user.ip_address). The SDK filters the values it knows for keys, tokens and sessions, and
    // scrubSentryEvent those it does not, such as Peek's own tokens. Cookies hold sessions only.
    dataCollection: { userInfo: true, cookies: false, httpBodies: ['incomingRequest'], urlQueryParams: true },
    beforeSend: (event) => builtInExtensionAssert(event) ? null : scrubSentryEvent(event),
    beforeBreadcrumb: scrubSentryBreadcrumb,
    // Sentry 11 turns on stack traces for messages. A message then arrives as an
    // untyped exception, and its issue is titled after a minified frame ("Object.l").
    attachStacktrace: false,
    tracesSampleRate: parseSampleRate(process.env.SENTRY_TRACES_SAMPLE_RATE),
    // On a server the SDK adds `sentry-trace` and `baggage` to every outgoing request.
    // Nothing this server calls reads them, and bot protection refuses a request that
    // carries `baggage`: Australia Post's gateway answered every lookup with a captcha.
    tracePropagationTargets: [],
    // Sentry 11.2 drops an error captured right after an identical one. Two parcels
    // failing alike are two events with their own tags; the fingerprint groups them.
    integrations: (defaults) => [
      ...defaults.filter((integration) => integration.name !== 'Dedupe'),
      Sentry.extraErrorDataIntegration({ depth: 8 }),
    ],
  });
  runtime.__deliveryObservabilityInitialized = true;
  return true;
}

/**
 * Runs scheduled or background work in Sentry scopes and a trace of its own. A timer set
 * while a request is handled, such as the one that wakes a worker, runs in that request's
 * async context, and so does every run the worker schedules from there: without this, its
 * reports would carry the request's transaction, headers, tags, user and trace. `job` names
 * the work: it is the reports' transaction and their `background_job` tag.
 */
export function inBackgroundScope<T>(job: string, work: () => T): T {
  if (!runtime.__deliveryObservabilityInitialized) return work();
  const isolationScope = new Sentry.Scope();
  isolationScope.setTransactionName(job);
  isolationScope.setTag('background_job', job);
  const scope = new Sentry.Scope();
  scope.setClient(Sentry.getClient());
  return Sentry.withIsolationScope(isolationScope, () => Sentry.withScope(scope, () => Sentry.startNewTrace(work)));
}

function applyContext(
  scope: Sentry.Scope,
  context: OperationalContext,
  capturedErrorType?: string,
  errorMetadata: OperationalErrorMetadata = {},
): void {
  applyUpstreamHttpContext(scope, errorMetadata);
  // Reports name the parcel by its number, and give its shape to group by.
  const { trackingNumber, userId, ...operation } = context;
  const number = trackingNumber?.trim() ?? '';
  const pattern = number ? numberPattern(number) : '';
  scope.setContext('operation', { ...operation, ...(number ? { trackingNumber: number, numberPattern: pattern } : {}) });
  if (userId) scope.setUser({ id: userId });
  const tags: Record<string, string | undefined> = {
    anomaly_code: boundedText(context.anomalyCode, 100),
    attempt_id: boundedText(context.attemptId, 100),
    carrier: boundedText(context.carrier, 100),
    component: boundedText(context.component, 100),
    database_code: boundedText(errorMetadata.databaseCode, 40),
    database_operation: boundedText(errorMetadata.databaseOperation, 120),
    database_status: boundedText(errorMetadata.databaseStatus, 3),
    error_type: boundedText(capturedErrorType, 100),
    job_id: boundedText(context.jobId, 100),
    operation: boundedText(context.operation, 100),
    request_id: boundedText(context.requestId, 100),
    route: boundedText(context.route),
    route_type: boundedText(context.routeType, 100),
    trigger: boundedText(context.trigger, 100),
    tracking_number: boundedText(number, 200),
    number_pattern: boundedText(pattern, 100),
    upstream_status: boundedText(errorMetadata.upstreamStatus, 3),
  };
  for (const [key, value] of Object.entries(tags)) {
    if (value) scope.setTag(key, value);
  }
  const extras: Record<string, string | number | undefined> = {
    attempt_id: boundedText(context.attemptId, 100),
    duration_ms: safeNumber(context.durationMs),
    events_normalized: safeNumber(context.eventsNormalized),
    events_received: safeNumber(context.eventsReceived),
    failure_count: safeNumber(context.failureCount),
    job_id: boundedText(context.jobId, 100),
    previous_stage: boundedText(context.previousStage, 100),
    provider_status: boundedText(context.providerStatus, 100),
    reported_stage: boundedText(context.reportedStage, 100),
    request_id: boundedText(context.requestId, 100),
    selected_stage: boundedText(context.selectedStage, 100),
  };
  for (const [key, value] of Object.entries(extras)) {
    if (value !== undefined) scope.setExtra(key, value);
  }
}

export function captureOperationalError(
  error: unknown,
  context: OperationalContext,
): string | null {
  if (!initObservability()) return null;
  const capturedErrorType = errorType(error);
  const errorMetadata = operationalErrorMetadata(error);
  let eventId: string | null = null;
  Sentry.withScope((scope) => {
    applyContext(scope, context, capturedErrorType, errorMetadata);
    // A database that does not answer gives no status, so its code alone asks for the help text.
    if (errorMetadata.databaseStatus || errorMetadata.databaseCode === 'unreachable') scope.setContext('next_steps', {
      action: errorMetadata.databaseCode === 'unreachable'
        ? 'The database did not answer in time, or cut its answer off. Check that the database and its gateway are running and reachable from the app; the operation tag of each event names a write that failed.'
        : errorMetadata.databaseCode === 'PGRST202'
          ? 'Verify the deployed database migrations and RPC signature, then reload the PostgREST schema cache. Check whether observation logging or shipment persistence failed.'
          : 'Check database availability, permissions and migrations; inspect the operation tag to distinguish shipment persistence from diagnostics.',
    });
    // A database that does not answer fails every write at once: one outage is one issue, and the tags name each write.
    // A request's failure is grouped by its method and route, and a database refusal by the call
    // refused: one issue held every route's database errors, a missing row beside a timeout.
    scope.setFingerprint(errorMetadata.databaseCode === 'unreachable' ? ['delivery-tracker', 'database-unreachable'] : [
      'delivery-tracker',
      context.component,
      context.operation,
      context.carrier ?? 'none',
      capturedErrorType,
      ...(context.route ? [`${context.method ?? ''} ${context.route}`.trim(), errorMetadata.databaseOperation ?? 'none'] : []),
    ]);
    // Scope processors run after the SDK has attached the request and named
    // the transaction after its address.
    if (context.withoutRequest) {
      scope.addEventProcessor((event) => ({ ...event, request: undefined, transaction: undefined }));
    }
    eventId = Sentry.captureException(error);
  });
  return eventId;
}

/** Reply headers a report keeps: they name the protection that answered and hold no access value. */
const UPSTREAM_HEADERS = ['content-type', 'retry-after', 'cf-mitigated', 'x-amzn-waf-action', 'x-datadome', 'x-cache', 'via'];

/**
 * What a report keeps of an upstream refusal: its classification, the headers that name a
 * protection, the excerpt the logs keep, and the request's method, address and timeout. No
 * other header, cookie or body of either side.
 */
function upstreamHttpContext(
  reply: UpstreamHttpDiagnostics,
  request: OperationalErrorMetadata['upstreamRequest'],
  retryAfterMs: number | undefined,
): Record<string, unknown> {
  const headers = Object.fromEntries(UPSTREAM_HEADERS.flatMap((name) => {
    const value: unknown = reply.headers?.[name];
    return typeof value === 'string' ? [[name, value.slice(0, 200)]] : [];
  }));
  return {
    content_type: reply.content_type, status_text: boundedText(reply.status_text), server: boundedText(reply.server),
    response_url: reply.response_url ? scrubAddress(reply.response_url) : undefined, request_ids: reply.request_ids,
    body_read: reply.body_read, bytes_inspected: safeNumber(reply.bytes_inspected), body_signals: reply.body_signals,
    error_code: reply.error_code, headers,
    ...(reply.body_excerpt ? { body_excerpt: refusalExcerpt(reply.body_excerpt) } : {}),
    ...(request ? { request: { method: boundedText(request.method, 10),
      url: typeof request.url === 'string' ? scrubAddress(request.url) : undefined, timeout_ms: safeNumber(request.timeout_ms) } } : {}),
    retry_after_ms: retryAfterMs,
  };
}

function applyUpstreamHttpContext(scope: Sentry.Scope, metadata: OperationalErrorMetadata): void {
  scope.setContext('upstream_http', null);
  scope.setTag('upstream_content_type', undefined);
  scope.setTag('upstream_body_read', undefined);
  scope.setTag('upstream_error_code', undefined);
  if (!metadata.upstreamHttp) return;
  scope.setContext('upstream_http', upstreamHttpContext(metadata.upstreamHttp, metadata.upstreamRequest, metadata.retryAfterMs));
  scope.setTag('upstream_content_type', metadata.upstreamHttp.content_type);
  scope.setTag('upstream_body_read', metadata.upstreamHttp.body_read);
  if (metadata.upstreamHttp.error_code) scope.setTag('upstream_error_code', metadata.upstreamHttp.error_code);
}

/**
 * A provider failure or a transport recovery is a warning. A provider's answer
 * that it has no history for the number yet is an answer about the parcel.
 */
function warnsOf(code: string, category: string | undefined): boolean {
  return code === 'transport_fallback' || code === 'provider_blocked' || (code === 'provider_failed' && category !== 'no_history');
}

/**
 * A correction to the carrier detection already names or asks first for the
 * number is expected: it is no signal.
 */
function routingSignal(code: string, category: string | undefined): code is RoutingSignalCode {
  return (ROUTING_SIGNALS as readonly string[]).includes(code) && !(code === 'carrier_auto_swapped' && category === 'detected');
}

interface RoutingEventContext {
  carrier: string; provider: string; category?: string; trackingNumber?: string; errorClass?: string; error?: unknown;
  attemptId?: string;
  /** A signal's value, kept with the signal and never logged (`RoutingSignal`). */
  value?: UnreadEstimateValue;
}

/** A routing event's Sentry tags, context and grouping: by decision, provider and category. */
function applyRoutingScope(scope: Sentry.Scope, code: string, context: RoutingEventContext, metadata: OperationalErrorMetadata): void {
  applyContext(scope, { component: 'tracking-routing', operation: code,
    carrier: context.carrier, trackingNumber: context.trackingNumber });
  scope.setTag('provider', context.provider.slice(0, 80));
  scope.setTag('failure_category', context.category ?? 'none');
  if (context.errorClass) scope.setTag('error_type', context.errorClass);
  applyUpstreamHttpContext(scope, metadata);
  if (metadata.upstreamStatus !== undefined) scope.setTag('upstream_status', metadata.upstreamStatus);
  if (metadata.providerFailureReason) scope.setTag('provider_failure_reason', metadata.providerFailureReason);
  if (metadata.providerCode !== undefined) scope.setTag('provider_code', metadata.providerCode);
  scope.setFingerprint(['delivery-tracker', 'tracking-routing', code,
    context.provider, context.category ?? 'none']);
  scope.setLevel('warning');
}

/**
 * Every routing decision is a log line and a breadcrumb. A routing signal also goes
 * to the check that reported it; only a failed coordination store opens an issue.
 * A block is raised apart (raiseProviderBlock).
 */
export function reportRoutingEvent(code: string, context: RoutingEventContext): void {
  try {
    if (routingSignal(code, context.category)) {
      trackingAttempts.getStore()?.signal?.({ signal: code, carrier: context.carrier, subject: context.provider,
        ...(context.value !== undefined ? { value: context.value } : {}) });
    }
    const metadata = operationalErrorMetadata(context.error);
    logOperationalEvent('tracking_routing', {
      attempt_id: context.attemptId ?? trackingAttemptId(),
      decision: code, carrier: context.carrier, provider: context.provider,
      category: context.category ?? null, tracking_number: context.trackingNumber ?? null,
      error_type: context.errorClass ?? null,
      // The scraper's kind of the failure, as the health samples keep it: routing files a refusal it could not read
      // (`indeterminate`) under `transport`, as a lost connection.
      error_kind: carrierErrorKind(context.error) ?? undefined,
      error_reason: carrierErrorReason(context.error),
      // Per-attempt failures no longer reach Sentry, so the log line carries the provider's wording.
      error_message: context.error instanceof Error ? withoutCredentials(context.error.message).slice(0, 200) : undefined,
      upstream_status: metadata.upstreamStatus,
      upstream_content_type: metadata.upstreamHttp?.content_type,
      upstream_body_read: metadata.upstreamHttp?.body_read,
      upstream_body_signals: metadata.upstreamHttp?.body_signals.join(','),
    }, warnsOf(code, context.category) ? 'warning' : 'info');
    if (!initObservability()) return;
    Sentry.withScope((scope) => {
      applyRoutingScope(scope, code, context, metadata);
      // Failures for one parcel, recoveries, routing signals and a provider's spent budget of
      // answers without history (the budget at work, counted in metrics) stay in logs and
      // breadcrumbs; signals also go to the review queues.
      if (code === 'health_store_unavailable') {
        const message = `Tracking routing: ${code}`;
        if (context.error !== undefined) {
          // Keep stack, causes and custom error fields even if recovery succeeds.
          scope.addEventProcessor(event => ({ ...event, message }));
          Sentry.captureException(context.error);
        } else Sentry.captureMessage(message);
      }
      else Sentry.addBreadcrumb({ category: 'tracking-routing', message: code, data: { provider: context.provider } });
    });
  } catch {
    // Monitoring must never prevent fallback or turn valid data into an error.
  }
}

/**
 * A provider refusing this server whatever it is asked, once it is more than a passing block: found
 * still in place after its pause. One issue per provider, beside the block's `provider_blocked` log line.
 */
export function raiseProviderBlock(context: Omit<RoutingEventContext, 'category'>): void {
  try {
    if (!initObservability()) return;
    Sentry.withScope((scope) => {
      applyRoutingScope(scope, 'provider_blocked', { ...context, category: 'rate_limited' }, operationalErrorMetadata(context.error));
      Sentry.captureMessage('Tracking routing: provider_blocked');
    });
  } catch {
    // Monitoring must never prevent fallback or turn valid data into an error.
  }
}

/**
 * An incident that opened, or still fails six hours on, reaches Sentry; the event
 * title states the impact. A recovery, a closing or a direct step's incident is a review
 * signal and stays out (null).
 */
export function captureTrackingHealth(incident: JsonObject): string | null {
  if (healthReviewSignal(incident) || !initObservability()) return null;
  const message = healthMessage(incident);
  let id: string | null = null;
  Sentry.withScope(scope => {
    scope.setTag('component', 'tracking-health');
    scope.setTag('incident_kind', String(incident.kind));
    scope.setTag('incident_state', String(incident.state));
    scope.setTag('provider', String(incident.subject));
    const proxy = proxyAccountRefusal(incident);
    if (proxy) scope.setTag('proxy_status', String(proxy));
    scope.setContext('tracking_health', { ...incident, impact: message.impact, next_steps: message.nextSteps,
      suppression: 'Repeated incident notifications are limited to one per six hours.',
      runbook: `${sourceUrl()}/blob/main/ops/sentry/README.md` });
    // Opening and reminders are one issue. The tracking proxy refusing its account fails every carrier it routes at
    // once: their incidents are one issue, the proxy's, each carrier an event of it.
    scope.setFingerprint(proxy ? ['delivery-tracker', 'tracking-health', 'proxy-account']
      : ['delivery-tracker', 'tracking-health', String(incident.kind), String(incident.subject)]);
    scope.setLevel(incident.kind === 'refresh' ? 'error' : 'warning');
    id = Sentry.captureMessage(message.title);
  });
  return id;
}

/** Who shares an overall allowance: everyone without an account, per UTC day, or every account, per UTC hour. */
export type AllowanceHolder = 'public' | 'account';

const OVERALL_ALLOWANCES = {
  public: {
    component: 'public-allowance',
    context: 'public_allowance',
    subject: { lookup: 'Lookups without an account', detection: 'Carrier detection without an account' },
    setting: { lookup: 'PUBLIC_LOOKUPS_GLOBAL_PER_DAY', detection: 'PUBLIC_DETECTIONS_GLOBAL_PER_DAY' },
    period: "today's",
    length: 86_400_000,
    usedUp: 'Every visitor without an account is refused until midnight UTC. Signed-in accounts are not affected.',
    refused: 'every visitor without an account is refused from then until midnight UTC',
    lasts: 'it lasts until midnight UTC',
    check: "Compare yesterday's per-client gauges with the allowance (docs/OBSERVABILITY.md): a few clients at their limit point to abuse",
  },
  account: {
    component: 'account-allowance',
    context: 'account_allowance',
    subject: { lookup: 'Parcels added by accounts', detection: 'Carrier detection for accounts' },
    setting: { lookup: 'ACCOUNT_LOOKUPS_PER_HOUR', detection: 'ACCOUNT_DETECTIONS_PER_HOUR' },
    period: "this hour's",
    length: 3_600_000,
    usedUp: 'Every account is refused until the next hour (UTC). Visitors without an account are not affected.',
    refused: 'every account is refused from then until the next hour (UTC)',
    lasts: 'it lasts the hour',
    check: "List today's busiest accounts in private.account_tracking_usage and when they were made (auth.users): many new accounts at their daily limit point to abuse",
  },
} as const;

/**
 * Where an allowance's use is headed at the pace of its day or hour so far:
 * the use by the period's end, and the time it is used up if that comes first.
 */
export function allowanceForecast(used: number, limit: number, length: number, now: Date): {
  forecast: number;
  used_up_at: string | null;
} {
  const elapsed = Math.max(1, now.getTime() % length);
  const projected = used * length / elapsed;
  return {
    forecast: Math.round(projected),
    used_up_at: used > 0 && projected > limit
      ? new Date(now.getTime() - elapsed + Math.ceil(elapsed * limit / used)).toISOString()
      : null,
  };
}

/**
 * An overall allowance is running out or used up. Used up, everyone who
 * shares it is refused until its day or hour is over. Running out, the report
 * says when it is used up at the pace so far, or that it lasts. One issue per
 * holder, allowance and state; the event title states the impact.
 */
export function captureOverallAllowance(
  holder: AllowanceHolder,
  kind: 'lookup' | 'detection',
  state: 'running_out' | 'used_up',
  usage: { used: number; limit: number },
  now = new Date(),
): string | null {
  if (!initObservability()) return null;
  const allowance = OVERALL_ALLOWANCES[holder];
  const forecast = state === 'running_out' ? allowanceForecast(usage.used, usage.limit, allowance.length, now) : null;
  const pace = holder === 'public' ? "At the day's pace so far" : "At the hour's pace so far";
  const impact = forecast === null ? allowance.usedUp
    : forecast.used_up_at === null ? `${pace} ${allowance.lasts} (about ${forecast.forecast} of ${usage.limit}); refusals come only if the pace picks up.`
    : `${pace} it is used up around ${forecast.used_up_at.slice(11, 16)} UTC, and ${allowance.refused}.`;
  let id: string | null = null;
  Sentry.withScope(scope => {
    scope.setTag('component', allowance.component);
    scope.setTag('allowance', kind);
    scope.setTag('allowance_state', state);
    scope.setContext(allowance.context, { ...usage, ...forecast, impact,
      next_steps: `${allowance.check}; if the use is ordinary, raise ${allowance.setting[kind]}.` });
    scope.setFingerprint(['delivery-tracker', allowance.component, kind, state]);
    scope.setLevel(state === 'used_up' ? 'error' : 'warning');
    id = Sentry.captureMessage(`${allowance.subject[kind]}: ${allowance.period} allowance is ${state === 'used_up' ? 'used up' : 'running out'}`);
  });
  return id;
}

/** A limit on the emails Peek sends, hit or near (src/server/email/limits.ts). */
export type OutgoingEmailLimit = 'service_cap' | 'account_cap' | 'smtp' | 'sign_in_send' | 'day_warning';

const OUTGOING_EMAIL_LIMITS = {
  service_cap: {
    level: 'error',
    message: "Delivery emails: Peek's cap for all accounts is used up",
    impact: 'Every delivery email past the cap is skipped for good: readers get no email for those parcels. Sign-in codes still go out.',
    next_steps: 'Look at "Outgoing emails per day" on the usage dashboard. If the use is ordinary, raise DELIVERY_EMAILS_PER_DAY, within the mail service\'s own daily allowance.',
  },
  account_cap: {
    level: 'error',
    message: 'Delivery emails: an account reached its cap',
    impact: "That account's delivery emails past the cap are skipped for good, until its earlier ones are 24 hours old.",
    next_steps: 'An account that follows many parcels on purpose needs a higher DELIVERY_EMAILS_PER_ACCOUNT_PER_DAY.',
  },
  smtp: {
    level: 'error',
    message: 'Delivery emails: the mail service refused to send',
    impact: 'Each email is tried again after 15 minutes and after an hour, three times in all, then given up. If the mail service refuses for a quota, sign-in codes fail too.',
    next_steps: "smtp_status and error_code say why. A quota refusal means the mail service's daily or monthly allowance is used up: it comes back at its next day or month.",
  },
  sign_in_send: {
    level: 'error',
    message: 'Sign-in codes: Auth could not send them',
    impact: 'A reader who asked for a code by email got none, and was told to sign in with Google or Apple, or to try again later.',
    next_steps: 'Auth\'s errors are in Loki under {app="delivery-tracker-auth"}. A refusal by the mail service usually means its daily or monthly allowance is used up.',
  },
  day_warning: {
    level: 'warning',
    message: 'Outgoing emails: more sent today than the warning line',
    impact: "Nothing is refused yet. Past the mail service's daily allowance, the emails that go through it fail until midnight UTC: counted says which the line counts, delivery emails and sign-in codes together unless they go through two services.",
    next_steps: 'Look at "Outgoing emails per day" on the usage dashboard, and at the mail service\'s plan. OUTGOING_EMAILS_WARNING_PER_DAY sets the line, OUTGOING_EMAILS_WARNING_COUNTS the kind it counts.',
  },
} as const satisfies Record<OutgoingEmailLimit, { level: 'error' | 'warning'; message: string; impact: string; next_steps: string }>;

/**
 * A limit on the emails Peek sends was hit, or a day's sends passed the warning line. One issue per kind, whatever
 * the email; the title states it and the context its counts. No address, subject or parcel.
 */
export function captureOutgoingEmailLimit(kind: OutgoingEmailLimit, details: Record<string, string | number | null>): string | null {
  if (!initObservability()) return null;
  const limit = OUTGOING_EMAIL_LIMITS[kind];
  let id: string | null = null;
  Sentry.withScope(scope => {
    scope.setTag('component', 'outgoing-email');
    scope.setTag('email_limit', kind);
    scope.setContext('outgoing_email', { ...details, impact: limit.impact, next_steps: limit.next_steps });
    scope.setFingerprint(['delivery-tracker', 'outgoing-email', kind]);
    scope.setLevel(limit.level);
    id = Sentry.captureMessage(limit.message);
  });
  return id;
}

/**
 * A sign that app installs should count their lookups apart (`PUBLIC_LOOKUPS_BY_INSTALL`): an
 * app's lookup refused because others on its address or network used what they share
 * (`app_refused`), or an IPv6 /48 at half its daily allowance (`network_half`). One client that
 * used an address's lookups alone is no sign, and is not reported.
 */
export type SharedAllowanceSign = 'app_refused' | 'network_half';

const SHARED_ALLOWANCE_SIGNS = {
  app_refused: {
    message: 'Lookups without an account: an app was refused by an allowance it shares',
    impact: 'An app user without an account saw the daily-limit screen because of others: with scope bucket, the app had lookups of its own left and other visitors on its address had used the address\'s; with scope network, several addresses of one IPv6 /48 had used the network\'s.',
  },
  network_half: {
    message: 'Lookups without an account: an IPv6 network used half its daily allowance',
    impact: 'Visitors on one IPv6 /48 made half the lookups it may make today; at the limit each of them is refused until midnight UTC.',
  },
} as const;

/** Reports a sign that app installs should count apart, as a warning: one issue per sign. */
export function captureSharedAllowance(sign: SharedAllowanceSign, details: Record<string, string | number>): string | null {
  if (!initObservability()) return null;
  const { message, impact } = SHARED_ALLOWANCE_SIGNS[sign];
  let id: string | null = null;
  Sentry.withScope(scope => {
    scope.setTag('component', 'public-allowance');
    scope.setTag('allowance', 'lookup');
    scope.setTag('allowance_state', sign);
    scope.setContext('public_allowance', { ...details, impact,
      next_steps: 'Nothing for one such day: signing in gets them further. If it comes back on many days and the use is ordinary, PUBLIC_LOOKUPS_BY_INSTALL=on makes app installs that prove themselves count apart: iPhones and Macs, and Android phones only with ANDROID_ATTESTATION_MODE=enforce (while it only logs, the setting changes nothing for them). For a network, PUBLIC_LOOKUPS_NETWORK_PER_DAY raises what everyone on it shares.' });
    scope.setFingerprint(['delivery-tracker', 'public-allowance', 'lookup', sign]);
    scope.setLevel('warning');
    id = Sentry.captureMessage(message);
  });
  return id;
}

/**
 * `TRACKING_UNIVERSAL_PROVIDERS` names providers that do not exist, as a misspelt name: the providers it meant are off,
 * and every one when it names no other (`allowed`, how many it still allows). One issue, which names the unknown names
 * and nothing else of the setting.
 */
export function captureProviderSetting(unknown: string[], allowed: number): string | null {
  if (!initObservability()) return null;
  const names = unknown.slice(0, 10).map((name) => name.slice(0, 60));
  let id: string | null = null;
  Sentry.withScope(scope => {
    scope.setTag('component', 'provider-setting');
    scope.setContext('provider_setting', { unknown: names, providers_allowed: allowed,
      impact: allowed ? 'Checks and the Add preflight ask only the providers the setting spells right.'
        : 'Checks and the Add preflight ask no universal provider: a parcel only a provider tracks gets no answer.',
      next_steps: 'Correct the names in TRACKING_UNIVERSAL_PROVIDERS (docs/ROUTING.md), or set it to none to stop every provider, and restart.' });
    scope.setFingerprint(['delivery-tracker', 'provider-setting', 'unknown']);
    scope.setLevel('error');
    id = Sentry.captureMessage(`TRACKING_UNIVERSAL_PROVIDERS names no provider: ${names.join(', ')}`);
  });
  return id;
}

function boundedLogValue(value: unknown): string | number | boolean | null | undefined {
  if (value === null || typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
  if (typeof value === 'string') return value.slice(0, 500);
  return undefined;
}

/** Long enough for a carrier's answer of a hundred scans. */
const ANSWER_LOG_CHARS = 32_000;

/**
 * Writes one JSON line. A line about a parcel holds its number (`tracking_number`) and the
 * number's shape (`number_pattern`) to group by. `answer`, a carrier's answer to replay the
 * check with, goes on it as one JSON string (`answer`), unlike the fields, which keep 500
 * characters of a string and drop an object.
 */
export function logOperationalEvent(
  event: string,
  fields: JsonObject = {},
  level: 'info' | 'warning' | 'error' = 'info',
  answer?: JsonObject,
): void {
  const { tracking_number: trackingNumber } = fields;
  const safeFields = Object.fromEntries(
    Object.entries({ ...fields, number_pattern: typeof trackingNumber === 'string' ? numberPattern(trackingNumber) : undefined })
      .map(([key, value]) => [key, boundedLogValue(value)] as const)
      .filter((entry): entry is [string, string | number | boolean | null] => entry[1] !== undefined),
  );
  const payload = JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    event: event.slice(0, 100),
    ...safeFields,
    ...(answer ? { answer: JSON.stringify(answer).slice(0, ANSWER_LOG_CHARS) } : {}),
  });
  if (level === 'error') console.error(payload);
  else if (level === 'warning') console.warn(payload);
  else console.log(payload);
}

export function shouldReportRepeatedFailure(failureCount: number): boolean {
  return Number.isInteger(failureCount)
    && failureCount > 0
    && (failureCount <= 3 || (failureCount & (failureCount - 1)) === 0);
}

const OUTAGE_REPORT_AFTER_MS = 120_000;

/**
 * Whether a failure streak has become an outage to report: once it has lasted
 * two minutes, then each time it has doubled since the last report.
 * `lastReportedAfterMs` is how long the streak had lasted at that report.
 */
export function shouldReportOutage(failingForMs: number, lastReportedAfterMs: number | null): boolean {
  if (!Number.isFinite(failingForMs) || failingForMs < OUTAGE_REPORT_AFTER_MS) return false;
  return lastReportedAfterMs === null || failingForMs >= lastReportedAfterMs * 2;
}

/**
 * The database did not answer, or its gateway answered for it (502, 503, 504):
 * what a restart looks like, and what waiting heals. A 500 is the database's
 * own answer to a failed statement and counts as a refusal.
 */
export function databaseUnavailable(error: unknown): boolean {
  // By name: the build's bundles each hold their own copy of the error class.
  if (!(error instanceof Error) || error.name !== 'SupabaseError') return false;
  const details = error as Error & { status?: unknown; code?: unknown };
  return details.code === 'unreachable' || details.status === 502 || details.status === 503 || details.status === 504;
}

/**
 * The scheduled sync's Sentry monitor. Every run's first check-in sends it, replacing edits made in Sentry.
 *
 * Runs follow one another rather than the clock: the next is queued when one ends, behind readers' checks,
 * and a run sends no check-in between its first and its last. A run starts no check after four minutes, but
 * a slow carrier's check keeps it going past ten, and a run handed over at a deploy keeps its check-in while
 * it waits behind the readers' checks the new server takes first. The margin and the maximum runtime leave
 * room for both: Sentry reports a sync that stopped once no check-in has come for 20 minutes past the even
 * minute after the last, and a run still open after 30 minutes as timed out.
 */
export const SCHEDULED_SYNC_MONITOR = {
  schedule: { type: 'crontab', value: '*/2 * * * *' },
  checkinMargin: 20,
  maxRuntime: 30,
  timezone: 'Europe/Zurich',
  failureIssueThreshold: 1,
  recoveryThreshold: 1,
} as const;

export function beginScheduledSyncCheckIn(now = new Date()): ScheduledCheckIn | null {
  if (!initObservability()) return null;
  // The monitor kept its name from when runs came every 20 minutes overnight: renaming it would drop its history.
  const monitorSlug = 'delivery-tracker-sync-daytime';
  const checkInId = Sentry.captureCheckIn({ monitorSlug, status: 'in_progress' }, SCHEDULED_SYNC_MONITOR);
  return { checkInId, monitorSlug, startedAt: now.getTime() };
}

export function finishScheduledSyncCheckIn(
  checkIn: ScheduledCheckIn | null,
  status: 'ok' | 'error',
  now = new Date(),
): void {
  if (!checkIn || !runtime.__deliveryObservabilityInitialized) return;
  Sentry.captureCheckIn({
    monitorSlug: checkIn.monitorSlug,
    checkInId: checkIn.checkInId,
    status,
    duration: Math.max(0, now.getTime() - checkIn.startedAt) / 1000,
  });
}

export async function flushObservability(timeoutMs = 2_000): Promise<boolean> {
  return runtime.__deliveryObservabilityInitialized ? await Sentry.flush(timeoutMs) : true;
}
