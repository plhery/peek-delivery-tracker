import 'server-only';

import { randomUUID } from 'node:crypto';
import {
  captureOperationalError,
  captureTrackingHealth,
  flushObservability,
  errorType,
  logOperationalEvent,
  RECOGNITION_STEP,
  reportRoutingEvent,
  withTrackingAttempt,
  type RoutingSignal,
} from './observability';
import { recordHealthIncident, recordRefresh, recordRoutingSignal, recordSyncAnomaly } from './metrics';
import { healthMessage, healthReviewSignal, observeTrackingHealth, type HealthSample } from './trackingHealth';
import { lookupVerdict, withLookupVerdicts } from './stepRecorder';
import { SupabaseError, SyncJobLeaseLost, type SupabaseServiceClient } from './supabase';
import { isRecord, type JsonObject } from './types';
import { ABSTAINED_REASONS, CARRIER_DROPS_AFTER_MS, PHONE_REASON, PLACEHOLDER_NUMBER, SUMMARY_ONLY, trackingFailureCode } from './trackingFailure';
import { trackingSupportGap, trackingSupportStart } from './trackingSupport';

/**
 * What began a check: the scheduled run, a scraper release's re-check, or a reader adding the
 * parcel (a lookup too), refreshing it, opening its link, or changing its carrier or inputs, or the reminder of its last
 * day to collect, which asks its carrier again first (pickupReminders.ts).
 * `package` is a reader's check queued before checks named their reason.
 */
export type SyncTrigger = 'scheduled' | 'release' | 'added' | 'refresh' | 'opened' | 'changed' | 'reminder' | 'package';
/** Why a parcel's own check was queued (`sync_jobs.reason`). */
export type SyncReason = Exclude<SyncTrigger, 'scheduled' | 'package'>;

/** Whether someone asked for the check, a lookup's own check or a reminder's: neither the schedule nor a release. */
export function askedForCheck(trigger: SyncTrigger): boolean {
  return trigger !== 'scheduled' && trigger !== 'release';
}

/** Whether the check asks as someone's asked-for check does (askedForCheck): not one the schedule brought forward. */
export function askedFor(context: Pick<SyncRunContext, 'trigger' | 'onSchedule'>): boolean {
  return askedForCheck(context.trigger) && context.onSchedule !== true;
}

/** Whether the check is the schedule's own: the scheduled run's, or one an opening of the account's apps brought forward. */
export function scheduledCheck(context: Pick<SyncRunContext, 'trigger' | 'onSchedule'>): boolean {
  return context.trigger === 'scheduled' || context.onSchedule === true;
}
export type SyncStep =
  | 'selected'
  | 'fetch'
  | 'normalize'
  | 'persist_events'
  | 'persist_package'
  | 'complete';
/**
 * `updated`: the check stored a new scan or moved the parcel's stage.
 * `unchanged`: the carrier answered with the progress already saved.
 * `skipped`: the check asked no carrier and no provider, each still waiting out a failure or an input.
 */
export type SyncAuditOutcome = 'updated' | 'unchanged' | 'waiting' | 'error' | 'unsupported' | 'superseded' | 'skipped';
/** `refused`: a failed check whose carrier answered with what only the owner can correct. */
type RecordedOutcome = SyncAuditOutcome | 'refused';
export type SyncAnomalyCode =
  | 'delivered_status_conflict'
  | 'early_stage_regression'
  | 'expected_day_wrong_year'
  | 'fallback_without_progress'
  | 'future_event_timestamp'
  | 'invalid_event_timestamp'
  | 'observed_without_timestamp'
  | 'progress_disappeared'
  | 'provider_clock_offset'
  | 'return_arrival_told'
  | 'scans_withdrawn'
  | 'stages_reread'
  | 'terminal_stage_regression';

export interface SyncRunContext {
  jobId?: string | null;
  lease?: { jobId: string; workerId: string };
  /** Aborts the work: a lost lease, or shutdown with {@link WorkerShutdown}. */
  signal?: AbortSignal;
  /** Shutdown asks a scheduled run to stop before its next check and hand its job back. */
  stopping?: AbortSignal;
  trigger: SyncTrigger;
  /**
   * The schedule's check of an account's parcel, which the account's apps opened brought forward (openingChecks.ts):
   * its trigger is `opened`, and it asks as the scheduled run's check would have.
   */
  onSchedule?: boolean;
  /** When the check was queued, for one a reader's change queued. */
  requestedAt?: string;
  /**
   * The check of a shop's parcel (shopApi/lane.ts): carriers asked directly alone, and nothing kept of it but the
   * parcel and its log lines, as the attempts, health and review lists are about what readers follow.
   */
  shop?: true;
}

/**
 * A check whose parcel was deleted or whose tracking changed while it ran: it ends `superseded`, and nothing is
 * reported, so the step it stopped at is no error either (`record`).
 */
export class SupersededTrackingSync extends Error {}
/** Another check wrote the parcel after this one read it: only the scans new to the parcel were stored. */
export class OvertakenTrackingSync extends SupersededTrackingSync {}

/**
 * Why shutdown stops the sync worker's work. A check it aborts ends as `interrupted`,
 * and the job goes back to the queue without using up a retry.
 */
export class WorkerShutdown extends Error {
  constructor() {
    super('The sync worker is shutting down');
    this.name = 'WorkerShutdown';
  }
}

export interface SyncAuditCompletion {
  outcome: SyncAuditOutcome;
  sourceCarrier?: string | null;
  providerStatus?: string | null;
  reportedStage?: string | null;
  selectedStage?: string | null;
  statusText?: string | null;
  eventsReceived?: number;
  eventsNormalized?: number;
  /** Scans stored for the first time; rewritten rows do not count. */
  eventsNew?: number;
  anomalyCodes?: SyncAnomalyCode[];
  error?: unknown;
  /** An error no exception raised, such as an answer without the progress already saved. */
  errorType?: string;
  /** Routing's `failures`, each with its `kind`, keyed by provider or carrier id: a failed refresh's evidence. */
  providerFailures?: unknown;
  /** False to leave the check out of health evaluation, as a check that asked nobody already is (`skipped`). */
  evaluateHealth?: boolean;
  /**
   * The answer without the saved progress that the parcel's own carrier gave, as an opaque id of
   * its stage and rows: the refresh sample keeps it for the next check to compare.
   */
  thinAnswer?: string;
  /**
   * The check waits for the retry of the parcel's carrier, which failed in passing, and asked no provider in its
   * place (trackingRouting.ts): it refreshed nothing yet, so it writes no refresh sample. Its lookups keep theirs.
   */
  awaitsCarrier?: boolean;
  /**
   * Every source answered without a scan for a parcel that has some (`carrier:no_new_scans`): the parcel has no
   * news, which says nothing against its carrier. Its refresh sample is healthy, like a not-found answer.
   */
  answeredWithoutNews?: boolean;
  supportEvidence?: JsonObject;
}

type StepStatus = 'succeeded' | 'failed' | 'skipped';

interface StoredStep extends JsonObject {
  sequence: number;
  step: SyncStep;
  status: StepStatus;
  occurred_at: string;
  duration_ms: number | null;
  details: JsonObject;
  error_type: string | null;
}

function elapsedMilliseconds(startedAt: number): number {
  return Math.max(0, Math.round((performance.now() - startedAt) * 10) / 10);
}

function boundedCount(value: number | undefined): number {
  return Number.isInteger(value) && value! >= 0 ? Math.min(value!, 10_000) : 0;
}

/** Each source's failure kind as `source:kind` pairs: provider and carrier ids only, bounded. */
export function providerFailureSummary(failures: unknown): string | null {
  if (!isRecord(failures)) return null;
  const pairs = Object.entries(failures).flatMap(([source, failure]) => (
    isRecord(failure) && typeof failure.kind === 'string' ? [`${source.slice(0, 40)}:${failure.kind.slice(0, 40)}`] : []
  ));
  return pairs.length ? pairs.join(',').slice(0, 300) : null;
}

/**
 * The carrier's answers only the owner can act on: a missing input, a number it does not issue, one naming several
 * parcels, a placeholder number.
 */
const OWNER_TO_CORRECT: ReadonlySet<string> = new Set([
  'carrier:input_required', 'carrier:invalid_input', 'carrier:several_parcels', PLACEHOLDER_NUMBER,
]);
/** Reasons of a missing input with which the carrier says it holds the parcel: it shows it only with that input. */
const PARCEL_HELD_REASONS: ReadonlySet<string> = new Set(['parcel_found', 'postcode_mismatch']);

/**
 * Whether the check failed on the carrier's answer for the owner to act on, through routing or not,
 * including one routing still waits out before asking the carrier again.
 */
function refusedNumber(completion: SyncAuditCompletion, carrier: string): boolean {
  const failures = isRecord(completion.providerFailures) ? completion.providerFailures : {};
  const failure = failures[carrier];
  return (isRecord(failure) && OWNER_TO_CORRECT.has(String(failure.user_error)))
    || OWNER_TO_CORRECT.has(String(trackingFailureCode(completion.error)))
    // A placeholder number, refused by every source whatever the parcel's carrier.
    || Object.values(failures).some((other) => isRecord(other) && other.user_error === PLACEHOLDER_NUMBER);
}

/** Routing waits on rate limits and nothing else: one source is rate limited, and every other failing one has no history. */
function waitsOnRateLimit(failures: unknown): boolean {
  if (!isRecord(failures)) return false;
  const kinds = Object.values(failures).map((failure) => isRecord(failure) ? String(failure.kind) : '');
  return kinds.includes('rate_limited') && kinds.every((kind) => ['rate_limited', 'not_found', 'no_history'].includes(kind));
}

/**
 * What a failed refresh adds to its health sample beyond its error class: the
 * check's anomaly codes, routing's failure per source (`provider_failures`), which keeps an earlier check's while its
 * source waits it out, and the sources this check asked, with how each ended (`lookups`, as its attempt keeps them). A
 * check that failed because its answer lost progress has no error, and one that every tier deferred names no failing
 * tier of its own.
 */
function refreshEvidence(completion: SyncAuditCompletion, asked: ReadonlyMap<string, string>): JsonObject {
  const anomalies = [...new Set(completion.anomalyCodes ?? [])].join(',').slice(0, 200);
  const failures = providerFailureSummary(completion.providerFailures);
  const lookups = [...asked].map(([source, outcome]) => `${source.slice(0, 40)}:${outcome}`).join(',').slice(0, 300);
  return { ...(anomalies ? { anomaly_codes: anomalies } : {}), ...(failures ? { provider_failures: failures } : {}),
    ...(lookups ? { lookups } : {}) };
}

function safeDetails(details: JsonObject): JsonObject {
  return Object.fromEntries(
    Object.entries(details).filter(([, value]) => (
      value === null
      || typeof value === 'string'
      || typeof value === 'number'
      || typeof value === 'boolean'
    )),
  );
}

/** A health incident's notification, as a log line and a count, whether or not Sentry has it. */
function noteHealthIncident(incident: JsonObject): void {
  const kind = String(incident.kind), subject = String(incident.subject), state = String(incident.state);
  try { recordHealthIncident(kind, subject, state); } catch { /* metrics only */ }
  logOperationalEvent('tracking_health_incident', {
    kind, subject, state, title: healthMessage(incident).title,
    failures: Number(incident.failures ?? 0), attempts: Number(incident.attempts ?? 0),
  }, healthReviewSignal(incident) ? 'info' : 'warning');
}

/**
 * The lookup tier that runs a local Chromium. A call to the browser service says itself whether it can open a browser
 * (adapterRegistry.ts): a `trawl` step that only sends a plain HTTP request through the service opens none.
 */
const LOCAL_BROWSER_STEP = 'browser';
/** A lookup trail keeps this many steps, and its text this many characters. */
const TRAIL_STEPS = 24;
const TRAIL_CHARS = 500;

export class TrackingSyncAudit {
  readonly attemptId = randomUUID();
  readonly #startedAt = performance.now();
  readonly #startedAtIso: string;
  readonly #steps: StoredStep[] = [];
  #reportedWriteFailure = false;
  #ended = false;
  /** The carrier the check's last write filed the parcel under, and the one that confirmed its number; null before any write. */
  #filed: { carrier: string; answeredBy: string | null } | null = null;
  readonly #healthSamples = new Map<string, HealthSample>();
  /** The carriers the check left resting from a spell of refusals (carrierRests.ts). */
  readonly #rested = new Set<string>();
  /** Routing signals reported during the check, once each, saved when it completes. */
  readonly #signals = new Map<string, RoutingSignal>();
  readonly #signal = (signal: RoutingSignal): void => {
    const key = `${signal.signal}\n${signal.carrier}\n${signal.subject}`;
    if (this.#signals.has(key) || this.#signals.size >= 32) return;
    this.#signals.set(key, { signal: signal.signal, carrier: signal.carrier.slice(0, 100), subject: signal.subject.slice(0, 100),
      ...(signal.value !== undefined ? { value: signal.value } : {}) });
    try { recordRoutingSignal(signal.signal, signal.carrier, signal.subject); } catch { /* metrics only */ }
  };
  /** Whether the check's lookups went through a browser; null while no lookup tier ran. */
  #browser: boolean | null = null;
  /** The steps the check's lookups ran, in order, each carrier's run of them together. */
  readonly #trail: { carrier: string; steps: string[] }[] = [];
  #trailSteps = 0;
  readonly #step = (step: string, carrier?: string, outcome?: string): void => {
    this.#browser = this.#browser === true || step === LOCAL_BROWSER_STEP;
    if (!carrier || !outcome || this.#trailSteps >= TRAIL_STEPS) return;
    const name = carrier.slice(0, 40), last = this.#trail.at(-1);
    // A recognition answer stands in for the steps of a carrier whose lookup recorded none.
    if (step === RECOGNITION_STEP && this.#trail.some((run) => run.carrier === name)) return;
    const entry = `${step.slice(0, 20)}:${outcome.slice(0, 20)}`;
    if (last?.carrier === name) last.steps.push(entry);
    else this.#trail.push({ carrier: name, steps: [entry] });
    this.#trailSteps += 1;
  };
  readonly #browserCall = (): void => { this.#browser = true; };
  /** The carriers and providers the check's lookups asked, with how each ended; a success stays. */
  readonly #lookups = new Map<string, string>();
  /** Why each failed lookup failed, without numbers: a reason code or the error's wording. */
  readonly #lookupReasons = new Map<string, string>();
  readonly #lookup = (carrier: string, outcome: string, reason?: string): void => {
    const key = carrier.slice(0, 100);
    if ((!this.#lookups.has(key) && this.#lookups.size >= 32) || this.#lookups.get(key) === 'success') return;
    this.#lookups.set(key, outcome.slice(0, 40));
    if (reason && outcome !== 'success') this.#lookupReasons.set(key, reason.slice(0, 100));
    else this.#lookupReasons.delete(key);
    // An answer Peek recorded as one without history, or as a status alone, shows so in the trail, not as the step's `ok`.
    if ((outcome === 'no_history' || outcome === SUMMARY_ONLY) && lookupVerdict(reason)) {
      const name = carrier.slice(0, 40);
      const run = [...this.#trail].reverse().find((entry) => entry.carrier === name && entry.steps.some((step) => step.endsWith(':ok')));
      const index = run ? run.steps.map((step) => step.endsWith(':ok')).lastIndexOf(true) : -1;
      if (run && index >= 0) run.steps[index] = `${run.steps[index]!.slice(0, -':ok'.length)}:${outcome}`;
    }
  };

  constructor(
    readonly client: SupabaseServiceClient,
    readonly packageId: string,
    readonly trackingNumber: string,
    readonly configuredCarrier: string,
    readonly previousStage: string,
    readonly context: SyncRunContext,
    now = new Date(),
    /** The carrier that confirmed this number directly, if any (trackingSupport.ts). */
    readonly answeredBy: string | null = null,
    /** The day the parcel was expected when the check began, so the review tells a day that passed from one dropped. */
    readonly previousExpectedDelivery: string | null = null,
    /** The carrier a handoff moved the parcel to, whose answers its refreshes wait for: their health sample names it and reads its answer. */
    readonly trackedBy: string | null = null,
    /** With an expected day, the date the check began on, on the clock that day is read on: the review tells whether it had passed. */
    readonly deliveryClockDate: string | null = null,
    /**
     * No source has answered for the parcel since it was added: no answer and no scan saved, as for a number its carrier
     * never confirmed. Its failed refresh says nothing of the carrier's health and is counted apart (`unanswered`).
     */
    readonly unanswered = false,
    /** When the parcel's newest scan was made, as epoch milliseconds, if it has one: a carrier may drop a parcel that stopped moving. */
    readonly newestScanAt: number | null = null,
  ) {
    this.#startedAtIso = now.toISOString();
  }

  observeFetch<T>(operation: () => Promise<T>): Promise<T> {
    return withTrackingAttempt(this.attemptId, () => observeTrackingHealth(this.#healthSamples, () => withLookupVerdicts(operation)),
      this.#signal, this.#step, this.#lookup, this.#browserCall);
  }

  /**
   * How a carrier's lookup went in this check: `ok`, the category of its failure (such as
   * `transport` or `not_found`), or `not_asked` when the check ran none. Kinds only, never a number.
   */
  lookupOutcome(carrier: string): string {
    const sample = this.#healthSamples.get(`provider:${carrier}`);
    return !sample ? 'not_asked' : sample.recovered ? 'ok' : String(sample.details.category ?? 'unknown').slice(0, 40);
  }

  /**
   * Why a carrier's lookup in this check failed: its reason code, or its error's wording with each number given as its
   * shape (`CTT Express returned no tracking scans`). Null when it answered, was not asked or said nothing more.
   */
  lookupReason(carrier: string): string | null {
    return ['ok', 'not_asked'].includes(this.lookupOutcome(carrier)) ? null : this.#lookupReasons.get(carrier.slice(0, 100)) ?? null;
  }

  /**
   * Which path the check's lookups took: each carrier or provider asked, in order, with its steps and how each ended,
   * such as `poste-italiane direct:challenge>browser:ok; 17track api:ok`. Ids and kinds only, never a number. Null
   * when no lookup step ran.
   */
  get lookupTrail(): string | null {
    return this.#trail.length
      ? this.#trail.map(({ carrier, steps }) => `${carrier} ${steps.join('>')}`).join('; ').slice(0, TRAIL_CHARS) : null;
  }

  /**
   * Whether a lookup of the check opened a browser. Null when none ran, as when the check
   * took an answer another copy of the number got in the same run.
   */
  get browserLookup(): boolean | null {
    return this.#browser;
  }

  /**
   * Whether the check's lookups asked this carrier or provider and it answered that it holds no history for the number:
   * not an answer Peek set aside, nor another parcel's.
   */
  answeredWithoutHistory(source: string): boolean {
    const key = source.slice(0, 100), reason = this.#lookupReasons.get(key);
    return ['not_found', 'no_history'].includes(this.#lookups.get(key) ?? '') && (reason === 'empty_answer' || !lookupVerdict(reason));
  }

  /** What a write of the check saved: the parcel's carrier, and the carrier that confirmed its number, if any. */
  filed(carrier: string, answeredBy: string | null): void {
    this.#filed = { carrier, answeredBy };
  }

  /** A routing decision taken after the fetch, such as a carrier correction, for this check. */
  reportRouting(code: string, context: Omit<Parameters<typeof reportRoutingEvent>[1], 'attemptId'>): void {
    withTrackingAttempt(this.attemptId, () => reportRoutingEvent(code, { ...context, attemptId: this.attemptId }), this.#signal);
  }

  async start(): Promise<void> {
    await this.writeAudit('start_attempt', async () => {
      await this.client.startSyncAttempt(this.attemptId, {
        job_id: this.context.jobId ?? null,
        package_id: this.packageId,
        trigger: this.context.trigger,
        configured_carrier: this.configuredCarrier,
        previous_stage: this.previousStage,
        previous_expected_delivery: this.previousExpectedDelivery?.trim().slice(0, 100) || null,
        delivery_clock_date: this.deliveryClockDate,
        started_at: this.#startedAtIso,
        support_context: trackingSupportStart(this.trackingNumber, this.configuredCarrier, this.answeredBy),
      }, this.context.lease);
    });
    logOperationalEvent('tracking_sync_started', this.logContext());
  }

  record(
    step: SyncStep,
    status: StepStatus,
    durationMs: number | null,
    details: JsonObject = {},
    error?: unknown,
  ): void {
    // A fetch says which path its lookups took.
    const trail = step === 'fetch' ? this.lookupTrail : null;
    const stored: StoredStep = {
      sequence: this.#steps.length + 1,
      step,
      status,
      occurred_at: new Date().toISOString(),
      duration_ms: durationMs == null ? null : Math.max(0, Math.round(durationMs)),
      details: safeDetails(trail ? { ...details, lookup_trail: trail } : details),
      error_type: error === undefined ? null : errorType(error),
    };
    this.#steps.push(stored);
    // A deferred lookup keeps what the parcel showed and is asked again later: a warning. A superseded check's step is
    // no error. How the check ended is the completed line's to say, an error when it was one.
    const level = status !== 'failed' || error instanceof SupersededTrackingSync ? 'info'
      : stored.error_type === 'RoutingDeferredError' ? 'warning' : 'error';
    logOperationalEvent('tracking_sync_step', {
      ...this.logContext(),
      step,
      step_status: status,
      duration_ms: stored.duration_ms,
      error_type: stored.error_type,
      ...stored.details,
    }, level);
  }

  async step<T>(
    step: SyncStep,
    operation: () => Promise<T> | T,
    details: (value: T) => JsonObject = () => ({}),
  ): Promise<T> {
    const startedAt = performance.now();
    try {
      const value = await operation();
      this.record(step, 'succeeded', elapsedMilliseconds(startedAt), details(value));
      return value;
    } catch (error) {
      this.record(step, 'failed', elapsedMilliseconds(startedAt), {}, error);
      throw error;
    }
  }

  skip(step: SyncStep, reason: string): void {
    this.record(step, 'skipped', null, { reason: reason.slice(0, 100) });
  }

  reportError(error: unknown, operation: SyncStep | string): void {
    // Fetch/normalization failures are counted at completion, after all fallbacks.
    if (operation === 'fetch' || operation === 'normalize') return;
    captureOperationalError(error, {
      component: 'tracking-sync',
      operation,
      carrier: this.configuredCarrier,
      trackingNumber: this.trackingNumber,
      attemptId: this.attemptId,
      jobId: this.context.jobId,
      trigger: this.context.trigger,
      previousStage: this.previousStage,
    });
  }

  /**
   * Anomalies are review signals, not errors: the attempt keeps their codes, and each
   * is a log line and a count. None reaches Sentry. `scans` names the stored row an
   * anomaly is about, by its `provider_event_id`, where one is, and `answers` gives the
   * answers to replay the check with.
   */
  reportAnomalies(
    anomalies: SyncAnomalyCode[],
    completion: Omit<SyncAuditCompletion, 'outcome' | 'anomalyCodes' | 'error'>,
    scans: Partial<Record<SyncAnomalyCode, string>> = {},
    answers: Partial<Record<SyncAnomalyCode, JsonObject>> = {},
  ): void {
    for (const anomalyCode of new Set(anomalies)) {
      try { recordSyncAnomaly(this.configuredCarrier, anomalyCode); } catch { /* metrics only */ }
      const answer = answers[anomalyCode];
      logOperationalEvent('tracking_sync_anomaly', {
        ...this.logContext(),
        anomaly_code: anomalyCode,
        ...(scans[anomalyCode] ? { scan_id: scans[anomalyCode] } : {}),
        previous_stage: this.previousStage,
        provider_status: completion.providerStatus ?? null,
        reported_stage: completion.reportedStage ?? null,
        selected_stage: completion.selectedStage ?? null,
        events_received: completion.eventsReceived ?? null,
        events_normalized: completion.eventsNormalized ?? null,
      }, 'warning', ...(answer ? [answer] : []));
    }
  }

  /** Notes a carrier the check left resting from a spell of its refusals (carrierRests.ts). */
  noteRested(carrier: string): void {
    this.#rested.add(carrier);
  }

  async finish(completion: SyncAuditCompletion): Promise<void> {
    // A check that shutdown interrupted has ended, whatever its carrier answers afterwards.
    if (this.#ended) return;
    this.#ended = true;
    const failedFetch = this.#steps.some(step => step.step === 'fetch' && step.status === 'failed');
    // A number the carrier does not issue is the owner's to correct. Like a missing input, the
    // refresh was answered, and it says nothing about the carrier's health, whether the check
    // ended as an error or still waits for the carrier's first scan.
    // So is a number the carrier's own lookup filed with the missing inputs, such as an
    // Australia Post consignment of several articles: the owner has to give one parcel's number.
    // After a handoff, the delivery carrier's: the filed carrier asking for an input it no longer needs refuses nothing.
    const subject = this.trackedBy ?? this.configuredCarrier;
    // So is a check whose carrier says nothing without the phone's last digits (JD Logistics), for as long as that
    // demand stands: until routing asks it again, the check waits for the digits, not for the carrier.
    const ownAnswer = this.#healthSamples.get(`provider:${subject}`);
    const ownFailure = isRecord(completion.providerFailures) ? completion.providerFailures[subject] : undefined;
    const refused = (completion.outcome === 'error' || failedFetch) && (refusedNumber(completion, subject)
      || (ownAnswer ? ownAnswer.healthy && ownAnswer.details.category === 'input_required'
        : isRecord(ownFailure) && ownFailure.phone_asked === true));
    // Such a check failed for its parcel, not for its carrier: error rates leave it out.
    const outcome: RecordedOutcome = refused && completion.outcome === 'error' ? 'refused' : completion.outcome;
    if (!this.#steps.some((step) => step.step === 'complete')) {
      const filedCarrier = this.#filed?.carrier ?? this.configuredCarrier;
      // A carrier that holds the parcel and shows it only with an input the parcel lacks, or not with the
      // postcode it has (GLS), knows the number: what is left is the owner's input, not the number's shape.
      // So does one that lists the number without a scan yet (`listed`), such as a label its sender
      // registered: what is left is the parcel's first scan.
      const held = this.#healthSamples.get(`provider:${filedCarrier}`)?.details;
      const key = filedCarrier.slice(0, 100);
      const holds = (held?.category === 'input_required' && PARCEL_HELD_REASONS.has(String(held.reason)))
        || (this.#lookups.get(key) === 'no_history' && this.#lookupReasons.get(key) === 'listed');
      this.record('complete', 'succeeded', elapsedMilliseconds(this.#startedAt), {
        outcome,
        ...completion.supportEvidence,
        ...trackingSupportGap(this.trackingNumber, filedCarrier,
          holds ? filedCarrier : this.#filed ? this.#filed.answeredBy : this.answeredBy,
          // Nor does a carrier that wants the phone's digits settle anything: it asks for those of a number it never issued.
          (carrier) => ['error', 'paced'].includes(this.#lookups.get(carrier) ?? '') || this.#lookupReasons.get(carrier) === PHONE_REASON),
      });
    }
    const completedAt = new Date();
    const values: JsonObject = {
      outcome,
      source_carrier: completion.sourceCarrier ?? null,
      provider_status: completion.providerStatus ?? null,
      reported_stage: completion.reportedStage ?? null,
      selected_stage: completion.selectedStage ?? null,
      status_text: completion.statusText?.slice(0, 500) || null,
      events_received: boundedCount(completion.eventsReceived),
      events_normalized: boundedCount(completion.eventsNormalized),
      events_new: boundedCount(completion.eventsNew),
      anomaly_codes: [...new Set(completion.anomalyCodes ?? [])].slice(0, 16),
      error_type: completion.error === undefined ? completion.errorType ?? null : errorType(completion.error),
      completed_at: completedAt.toISOString(),
      duration_ms: Math.round(elapsedMilliseconds(this.#startedAt)),
      lookups: Object.fromEntries(this.#lookups),
    };
    // Telemetry must never change a tracking result. A skipped check refreshed nothing: it counts in no refresh rate.
    if (outcome !== 'skipped' && !this.context.shop) {
      try { recordRefresh(this.configuredCarrier, completion.sourceCarrier, outcome); } catch { /* metrics only */ }
    }
    await this.writeAudit('complete_attempt', async () => {
      const completed = await this.client.completeSyncAttempt(
        this.attemptId,
        values,
        this.#steps,
      );
      if (!completed) throw new Error('The tracking sync attempt was not running');
    });
    if (this.#signals.size) {
      await this.writeAudit('record_routing_signals', async () => {
        await this.client.recordTrackingRoutingSignals(this.attemptId, this.packageId, this.trackingNumber, [...this.#signals.values()]);
      });
    }
    if (scheduledCheck(this.context) && !this.context.shop && !this.context.signal?.aborted && completion.evaluateHealth !== false
      && ['updated', 'unchanged', 'waiting', 'error'].includes(completion.outcome)) {
      // A carrier whose own lookup answered normally, repeating the thin answer of the parcel's previous
      // scheduled check, works: it withdrew scans it had shown, and only it can add them back. Like a
      // missing input, the refresh answered. The first such answer still fails, so a scraper that drops
      // scans across many parcels still opens an incident, and every check keeps the anomaly.
      const repeated = !refused && completion.thinAnswer !== undefined && ownAnswer?.healthy === true
        && ownAnswer.details.category === 'ok' && await this.previousThinAnswer(subject) === completion.thinAnswer;
      const quiet = !refused && completion.answeredWithoutNews === true;
      // The carrier that answered for the number now says it holds no such parcel, a week after its newest scan, and
      // every source asked answered too: it dropped the parcel's history, which stays (CARRIER_DROPS_AFTER_MS). The
      // refresh got its answer, as a carrier's own not-found does.
      const dropped = !refused && !repeated && !quiet && (completion.outcome === 'error' || failedFetch)
        && this.answeredBy === subject && ownAnswer?.healthy === true && ownAnswer.details.category === 'not_found'
        && this.newestScanAt !== null && Date.parse(this.#startedAtIso) - this.newestScanAt >= CARRIER_DROPS_AFTER_MS
        && [...this.#healthSamples.values()].every((sample) => sample.healthy);
      const answered = refused || repeated || quiet || dropped || (completion.outcome !== 'error' && !failedFetch);
      // A check routing holds back only for rate limits, a carrier's or a provider's, its own or a partner's (PostNL's
      // quota for Spring GDS, a pause after a slider), none of its lookups failing otherwise, has refreshed nothing yet;
      // a failed check of a parcel nothing has answered for since it was added, whose carrier was not asked or answered
      // without confirming it (a number Evri UK never confirmed), tells nothing of the carrier. Each is counted apart
      // under its own category: healthy, so it opens nothing, and left out of the refresh rate by Postgres. A carrier
      // that fails otherwise, as when it is down, still fails the refresh.
      const waits = !answered && values.error_type === 'RoutingDeferredError' && waitsOnRateLimit(completion.providerFailures)
        && [...this.#healthSamples.values()].every((sample) => sample.kind !== 'provider' || sample.healthy);
      const unconfirmed = this.unanswered && (!ownAnswer || ownAnswer.healthy || ownAnswer.details.category === 'indeterminate');
      // A check that left the parcel's carrier resting from a spell of its refusals asked it nothing: whatever the
      // providers answered in its place, it waits for the carrier as for a rate limit.
      const rested = this.#rested.has(subject);
      const apart = answered ? null : waits || rested ? 'rate_limit_wait' : unconfirmed ? 'unanswered' : null;
      const healthy = answered || apart !== null;
      // A carrier whose adapter declined its verification on purpose, in this check or in the one whose
      // cooldown deferred it, failed no refresh while every other source answered: the check keeps its
      // lookups' samples. Postgres counts deliberate JD abstentions as review data, not an outage.
      const abstained = !answered && (ownAnswer
        ? !ownAnswer.healthy && !ownAnswer.recovered && ABSTAINED_REASONS.has(String(ownAnswer.details.reason))
        : isRecord(ownFailure) && ownFailure.abstained === true)
        && [...this.#healthSamples.values()].every((sample) => sample === ownAnswer || sample.healthy || sample.recovered);
      const awaiting = completion.awaitsCarrier === true && completion.outcome === 'waiting';
      const thin = completion.thinAnswer === undefined ? {} : { thin_answer: completion.thinAnswer };
      // The parcel's own carrier's inconclusive answer before it has answered for the number tells nothing of its
      // health, as a candidate's tells nothing (confirmationLookup): two pending parcels filed under Via Direta, which
      // never confirmed them, opened its incident. Nor does a demand for the phone's digits, whoever is asked: JD
      // Logistics' adapter repeats it for a day without a request, so counted as an answer it would hide an outage.
      const counted = [...this.#healthSamples.values()].filter((sample) => sample.details.reason !== PHONE_REASON
        && !(sample.inconclusive && sample.subject === this.configuredCarrier && this.answeredBy !== this.configuredCarrier));
      const samples: JsonObject[] = [...counted, ...(abstained || awaiting ? [] : [{
        kind: 'refresh', subject, healthy,
        // The failing tier's own error class is better evidence than the attempt's summary, unless
        // its lookup recovered from it.
        details: refused ? { category: 'input_required', ...refreshEvidence(completion, this.#lookups) }
          : repeated ? { category: 'repeated_answer', ...refreshEvidence(completion, this.#lookups), ...thin }
          : quiet ? { category: 'no_new_scans', ...refreshEvidence(completion, this.#lookups) }
          : dropped ? { category: 'not_found', ...refreshEvidence(completion, this.#lookups) }
          : apart ? { category: apart, ...(values.error_type ? { error_type: values.error_type } : {}), ...refreshEvidence(completion, this.#lookups) }
          : { ...(values.error_type ? { error_type: values.error_type } : {}),
            ...[...this.#healthSamples.values()].reverse().find(sample => !sample.healthy && !sample.recovered)?.details,
            ...(healthy ? {} : refreshEvidence(completion, this.#lookups)), ...thin },
      }])];
      if (samples.length) await this.writeAudit('evaluate_health', async () => {
        const incidents = await this.client.recordTrackingHealth(this.attemptId, this.packageId, samples);
        for (const incident of incidents) noteHealthIncident(incident);
        // A recovery, a closing or a direct step's incident is a review signal: Postgres keeps it
        // once acknowledged, Sentry never sees it.
        const signals = incidents.filter(healthReviewSignal);
        const reported = incidents.filter(incident => !healthReviewSignal(incident) && captureTrackingHealth(incident));
        const ids = [...signals, ...(reported.length && await flushObservability() ? reported : [])]
          .map(incident => String(incident.id));
        if (ids.length) await this.client.ackTrackingHealth(ids);
      });
    }
    logOperationalEvent('tracking_sync_completed', {
      ...this.logContext(),
      outcome,
      duration_ms: values.duration_ms,
      source_carrier: completion.sourceCarrier ?? null,
      provider_status: completion.providerStatus ?? null,
      reported_stage: completion.reportedStage ?? null,
      selected_stage: completion.selectedStage ?? null,
      events_received: values.events_received,
      events_normalized: values.events_normalized,
      events_new: values.events_new,
      anomaly_count: (completion.anomalyCodes ?? []).length,
      error_type: values.error_type,
    }, outcome === 'error' ? 'error' : 'info');
  }

  /**
   * Ends a check that shutdown aborted: logged at once, then saved with its steps as
   * `interrupted`. Should this write come too late, the job's handoff closes the row.
   */
  async interrupt(): Promise<void> {
    if (this.#ended) return;
    this.#ended = true;
    const durationMs = Math.round(elapsedMilliseconds(this.#startedAt));
    this.record('complete', 'succeeded', durationMs, { outcome: 'interrupted' });
    logOperationalEvent('tracking_sync_completed', {
      ...this.logContext(),
      outcome: 'interrupted',
      duration_ms: durationMs,
      error_type: 'WorkerShutdown',
    });
    await this.writeAudit('complete_attempt', async () => {
      await this.client.completeSyncAttempt(this.attemptId, {
        outcome: 'interrupted',
        error_type: 'WorkerShutdown',
        completed_at: new Date().toISOString(),
        duration_ms: durationMs,
        lookups: Object.fromEntries(this.#lookups),
      }, this.#steps, { timeoutMs: 3_000 });
    });
  }

  /** The thin answer the parcel's previous scheduled check recorded under `subject`; null when it recorded none or cannot be read. */
  private async previousThinAnswer(subject: string): Promise<string | null> {
    let previous: string | null = null;
    await this.writeAudit('read_thin_answer', async () => {
      previous = await this.client.previousThinAnswer(this.packageId, subject);
    }, 'tracking_sync_audit_read_failed');
    return previous;
  }

  /** The parcel by its id: the line keeps only its number's shape (logOperationalEvent). */
  private logContext(): JsonObject {
    return {
      attempt_id: this.attemptId,
      job_id: this.context.jobId ?? null,
      trigger: this.context.trigger,
      ...(this.context.shop ? { shop: true } : {}),
      carrier: this.configuredCarrier,
      package_id: this.packageId,
      tracking_number: this.trackingNumber,
    };
  }

  private async writeAudit(operation: string, write: () => Promise<void>, failure = 'tracking_sync_audit_write_failed'): Promise<void> {
    if (this.context.shop) return;
    try {
      await write();
    } catch (error) {
      // Shutdown may already have closed the audit and fenced this worker out.
      if (this.context.signal?.aborted) return;
      // The audit went with its parcel: the row this write refers to is deleted.
      // A leased write whose job went with its parcel, or that a carrier change took, reads as a lost lease.
      if ((error instanceof SupabaseError && error.code === '23503') || await this.withdrawn(error)) {
        logOperationalEvent('tracking_sync_audit_skipped', { ...this.logContext(), operation });
        return;
      }
      logOperationalEvent(failure, {
        ...this.logContext(),
        operation,
        error_type: errorType(error),
      }, 'error');
      if (!this.#reportedWriteFailure) {
        this.#reportedWriteFailure = true;
        captureOperationalError(error, {
          component: 'tracking-sync-audit',
          operation,
          carrier: this.configuredCarrier,
          trackingNumber: this.trackingNumber,
          attemptId: this.attemptId,
          jobId: this.context.jobId,
          trigger: this.context.trigger,
        });
      }
    }
  }

  /** Whether a write lost its job's lease because the job was withdrawn: deleted with its parcel, superseded, or moved to another. */
  private async withdrawn(error: unknown): Promise<boolean> {
    if (!(error instanceof SyncJobLeaseLost) || !this.context.lease) return false;
    try {
      return await this.client.syncJobWithdrawn(this.context.lease.jobId, this.packageId);
    } catch {
      return false;
    }
  }
}
