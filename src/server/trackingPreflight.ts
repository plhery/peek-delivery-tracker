import 'server-only';
import { AsyncLocalStorage } from 'node:async_hooks';
import { carrierErrorKind, retryAfterMsOf, normalizeCarrierResult, universalPlan, type CarrierResult, type UniversalSource } from 'universal-parcel-scraper';
import { UniversalTracker, type AdapterEnvironment, type StepRecorder } from 'universal-parcel-scraper/node';
import { hostAdapterEnvironment } from './adapterRegistry';
import { answeredWithoutHistory, askingCarrier, endedElsewhere, foreignHistory, oldDeliveryCountries, plausibleInputRequest, servedInputRequest, type ProviderHealth } from './trackingRouting';
import type { ApiCarrierId } from '../generated/apiContract';
import { providerCarrier } from './providerCarrier';
import { refusesNumber } from './numberRefusal';
import { recordProviderLimited, withLookupPurpose } from './metrics';
import { askedProviders, providerAllowed, providerRefused } from './providerPolicy';

export type PreflightOutcome = { provider: UniversalSource; outcome: 'history' | 'no_history' | 'input_required' | 'unavailable' | 'deferred' };
const BUDGET_MS = 8_000;
/** The universal provider an Add waits for: it answers over plain HTTP within the budget, as the browser-service ones don't. */
const PREFLIGHT_PROVIDERS: UniversalSource[] = ['Ship24'];
/** A lookup given the time left stops a few milliseconds before the budget does: a failure this close to its end is the cut. */
const CUT_MARGIN_MS = 100;
const TTL_MS = 5 * 60_000;
const MAX_ENTRIES = 500;
interface PreflightAnswer { providers: PreflightOutcome[]; trackingFound?: boolean; carrier?: ApiCarrierId }
/**
 * An answer as kept for every reader who adds the number: an `input_required` outcome also holds the carrier it names, and
 * a history that ended long ago the countries it touched (`oldDeliveryCountries`).
 */
type KeptOutcome = PreflightOutcome & { asking?: string; endedIn?: string[] };
type KeptAnswer = Omit<PreflightAnswer, 'providers'> & { providers: KeptOutcome[] };
interface State {
  histories: Map<string, { at: number; result: CarrierResult }>;
  /** The answers that a provider has nothing for the number, as the errors they came as. */
  misses: Map<string, { at: number; error: unknown }>;
  answers: Map<string, { at: number; answer: KeptAnswer }>;
  pending: Map<string, { controller: AbortController; users: number; promise: Promise<KeptAnswer> }>;
}
const key = Symbol.for('peek.trackingPreflight');
const scope = globalThis as typeof globalThis & { [key]?: State };
const state: State = scope[key] ??= { histories: new Map(), misses: new Map(), answers: new Map(), pending: new Map() };
let tracker: UniversalTracker | undefined;
/** The signal that ends the provider call running in this context, when the preflight no longer waits for it. */
const stopped = new AsyncLocalStorage<AbortSignal>();
/** A call the preflight cancelled did not fail: its steps stay out of metrics, logs and Sentry. */
function unlessStopped(recorder: StepRecorder | undefined): StepRecorder {
  return {
    step(record) { if (!stopped.getStore()?.aborted) recorder?.step(record); },
    lookup(record) { if (!stopped.getStore()?.aborted) recorder?.lookup(record); },
  };
}
function preflightEnvironment(): Partial<AdapterEnvironment> {
  const environment = hostAdapterEnvironment();
  return { ...environment, recorder: unlessStopped(environment.recorder) };
}
function remember<T>(map: Map<string, T>, key: string, value: T) {
  map.delete(key); map.set(key, value);
  if (map.size > MAX_ENTRIES) map.delete(map.keys().next().value!);
}

function withinSignal<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const abort = () => { signal.removeEventListener('abort', abort); reject(signal.reason); };
    signal.addEventListener('abort', abort, { once: true });
    promise.then((value) => { signal.removeEventListener('abort', abort); resolve(value); },
      (error: unknown) => { signal.removeEventListener('abort', abort); reject(error); });
    if (signal.aborted) abort();
  });
}

async function lookup(number: string, health: ProviderHealth, signal: AbortSignal): Promise<KeptAnswer> {
  const bounded = AbortSignal.any([signal, AbortSignal.timeout(BUDGET_MS)]);
  const deadline = performance.now() + BUDGET_MS;
  const sources = universalPlan({ trackingNumber: number }).sources.filter((source) => PREFLIGHT_PROVIDERS.includes(source)
    && providerAllowed(source, askedProviders()));
  const identities = new Set<ApiCarrierId | undefined>();
  const providers = await Promise.all(sources.map(async (provider): Promise<KeptOutcome> => {
    let lease: Awaited<ReturnType<ProviderHealth['acquireTrackingProvider']>>;
    try {
      bounded.throwIfAborted();
      const acquiring = health.acquireTrackingProvider(provider);
      void acquiring.then((late) => {
        if (bounded.aborted && late.token) void health.finishTrackingProvider(provider, late.token, 'unanswered', 0, 0).catch(() => undefined);
      }).catch(() => undefined);
      lease = await withinSignal(acquiring, bounded);
    }
    catch { return { provider, outcome: 'unavailable' }; }
    if (!lease.token) {
      if (lease.limited) recordProviderLimited(provider);
      return { provider, outcome: 'deferred' };
    }
    const started = performance.now();
    let retryAfterMs = 0;
    let kind: Parameters<ProviderHealth['finishTrackingProvider']>[2] = null;
    try {
      bounded.throwIfAborted();
      const universal = tracker ??= new UniversalTracker({ providers: PREFLIGHT_PROVIDERS, environment: preflightEnvironment() });
      // No carrier is filed yet, and the answer may name one: a guess sent with the lookup could only come back as proof.
      // Nor is a sure one sent: a number whose shape names a carrier confidently is filed under it without a preflight
      // (carrierDetection.ts), so any carrier here would be a guess.
      const fetching = stopped.run(signal, () => universal.fetchSource(provider, number, Math.max(1, Math.floor(deadline - performance.now())), null, null, bounded, null, null));
      const result = normalizeCarrierResult(await withinSignal(fetching, bounded));
      bounded.throwIfAborted();
      if (!result.events?.length && (!result.status || ['unknown', 'pending'].includes(result.status))) {
        kind = 'not_found'; return { provider, outcome: 'no_history' };
      }
      // A reused number's earlier parcel is no history for the one being added, as on a sync.
      if (foreignHistory(result, 'unknown', new Date().toISOString(), number)) { kind = 'not_found'; return { provider, outcome: 'no_history' }; }
      remember(state.histories, `${provider}:${number}`, { at: Date.now(), result: structuredClone(result) });
      state.misses.delete(`${provider}:${number}`);
      // A carrier whose adapter refuses the number does not identify it, as on a sync.
      const named = providerCarrier(result, number);
      identities.add(named && await refusesNumber(named, number) ? undefined : named);
      const endedIn = oldDeliveryCountries(result, new Date().toISOString(), number);
      return { provider, outcome: 'history', ...(endedIn.length ? { endedIn } : {}) };
    } catch (error) {
      // Cancelled because nobody waits any more: not the provider's failure.
      if (signal.aborted) { kind = 'unanswered'; return { provider, outcome: 'unavailable' }; }
      const failure = carrierErrorKind(error);
      providerRefused(provider, error);
      retryAfterMs = Math.max(0, Math.min(7 * 86_400_000, retryAfterMsOf(error) ?? 0));
      // Missing recipient data is an answer about one parcel, never an upstream outage.
      if (failure === 'input_required') {
        kind = 'not_found';
        if (!plausibleInputRequest(number)) return { provider, outcome: 'no_history' };
        const asking = askingCarrier(error);
        return { provider, outcome: 'input_required', ...(asking ? { asking } : {}) };
      }
      // A refused number is an answer about this number too: it has no history there, asking again cannot change
      // that, and it keeps the provider's circuit closed. A provider's other inconclusive answers (busy, a guest request
      // refused) keep it closed too, but they are no answer, so they end no run of failures.
      if (failure === 'not_found' || failure === 'indeterminate' || failure === 'invalid_input') {
        kind = failure === 'indeterminate' && !answeredWithoutHistory(error) ? 'unanswered' : 'not_found';
        if (kind === 'not_found') remember(state.misses, `${provider}:${number}`, { at: Date.now(), error });
        return { provider, outcome: 'no_history' };
      }
      // The sheet's short wait ended the call, which a lookup reports as a network failure: the provider was still
      // working on its answer and rests no longer than after any answer. A saved parcel's check gives it its full
      // budget (universalSourceBudget) and counts the failure if it has one.
      if (failure !== 'rate_limited' && performance.now() >= deadline - CUT_MARGIN_MS) { kind = 'unanswered'; return { provider, outcome: 'unavailable' }; }
      kind = failure === 'rate_limited' ? 'rate_limited'
        : failure === 'challenge' ? 'verification' : failure === 'schema' ? 'schema' : 'transport';
      return { provider, outcome: 'unavailable' };
    } finally {
      await withinSignal(health.finishTrackingProvider(provider, lease.token, kind, retryAfterMs, performance.now() - started), bounded).catch(() => undefined);
    }
  }));
  signal.throwIfAborted();
  // Providers that name different carriers leave it unresolved.
  const carrier = identities.size === 1 ? [...identities][0] : undefined;
  return { providers, ...(providers.some(({ outcome }) => outcome === 'history') ? { trackingFound: true } : {}),
    ...(carrier ? { carrier } : {}) };
}

/**
 * The answer for a reader in `country`: a postcode request of a carrier that does not serve it is no history
 * (servedInputRequest), and neither is an old delivery that never touched it, which names no carrier (endedElsewhere).
 */
function answerIn(country: string | null, { providers: kept, carrier }: KeptAnswer): PreflightAnswer {
  const providers = kept.map(({ provider, outcome, asking, endedIn }): PreflightOutcome => ({ provider,
    outcome: (outcome === 'input_required' && !servedInputRequest(asking, country))
      || (outcome === 'history' && endedElsewhere(endedIn ?? [], country)) ? 'no_history' : outcome }));
  return { providers, ...(providers.some(({ outcome }) => outcome === 'history') ? { trackingFound: true, ...(carrier ? { carrier } : {}) } : {}) };
}

/** Bounded anonymous checks, shared by concurrent Add requests and reused by the first sync. */
export async function preflightTracking(number: string, health: ProviderHealth, signal?: AbortSignal, country: string | null = null): Promise<PreflightAnswer> {
  signal?.throwIfAborted();
  const cached = state.answers.get(number);
  if (cached && Date.now() - cached.at < (cached.answer.trackingFound ? TTL_MS : 30_000)) return answerIn(country, cached.answer);
  let active = state.pending.get(number);
  if (!active) {
    if (state.pending.size >= 20) return { providers: [] };
    const controller = new AbortController();
    // The providers are asked to name the number's carrier, before any is filed: their lookups count as recognition.
    const promise = withLookupPurpose('recognition', () => lookup(number, health, controller.signal)).then((answer) => {
      remember(state.answers, number, { at: Date.now(), answer }); return answer;
    }).finally(() => { if (state.pending.get(number)?.controller === controller) state.pending.delete(number); });
    active = { controller, promise, users: 0 }; state.pending.set(number, active);
  }
  const job = active; job.users++;
  return new Promise((resolve, reject) => {
    let finished = false;
    const finish = (answer?: KeptAnswer, error?: unknown) => {
      if (finished) return; finished = true; signal?.removeEventListener('abort', abort);
      if (--job.users === 0 && state.pending.get(number) === job) job.controller.abort();
      if (error !== undefined) reject(error); else resolve(answerIn(country, answer!));
    };
    const abort = () => finish(undefined, signal?.reason ?? new Error('Preflight cancelled'));
    signal?.addEventListener('abort', abort, { once: true });
    job.promise.then((answer) => finish(answer), (error: unknown) => finish(undefined, error));
    if (signal?.aborted) abort();
  });
}

/** Consume only anonymous, number-bound history; recipient credentials bypass this cache. */
export function takePreflightHistory(source: UniversalSource, number: string, postcode: string | null): CarrierResult | undefined {
  if (postcode) return undefined;
  const key = `${source}:${number}`; const entry = state.histories.get(key);
  if (!entry || Date.now() - entry.at >= TTL_MS) return undefined;
  state.histories.delete(key); return structuredClone(entry.result);
}

/**
 * The provider's answer to the Add sheet that it has nothing for the number, taken once: the first check of the parcel saved
 * from the sheet would ask the same again moments later, and wait out the provider's pause after the sheet's own lookup.
 * Undefined for a lookup that sends more than the number, or when the provider gave the sheet no answer.
 */
export function takePreflightMiss(source: UniversalSource, number: string, ...sent: (string | null)[]): unknown {
  if (sent.some((value) => value)) return undefined;
  const key = `${source}:${number}`; const entry = state.misses.get(key);
  if (!entry) return undefined;
  state.misses.delete(key);
  return Date.now() - entry.at < TTL_MS ? entry.error : undefined;
}

/** The postcode request the Add preflight met for a number no carrier is known for, unless its carrier does not serve `country`. */
export function preflightInputNeeded(number: string, country: string | null = null) {
  const entry = state.answers.get(number);
  if (!entry || Date.now() - entry.at >= TTL_MS || entry.answer.trackingFound) return undefined;
  const input = entry.answer.providers.find(({ outcome, asking }) => outcome === 'input_required' && servedInputRequest(asking, country));
  return input ? { provider: input.provider, field: 'dpdPostcode' as const } : undefined;
}
