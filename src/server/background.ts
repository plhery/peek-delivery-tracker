import 'server-only';

import { hostname } from 'node:os';
import { randomUUID } from 'node:crypto';
import { DateTime } from 'luxon';
import {
  beginScheduledSyncCheckIn,
  captureOperationalError,
  databaseUnavailable,
  errorType,
  finishScheduledSyncCheckIn,
  inBackgroundScope,
  logOperationalEvent,
  shouldReportOutage,
  shouldReportRepeatedFailure,
  type ScheduledCheckIn,
} from './observability';
import { deliveryEmailService } from './email/deliveryEmails';
import { startOutgoingEmailWatch, stopOutgoingEmailWatch } from './email/limits';
import { readSyncQueueWith, recordEmailDoubtfulParcel, recordParcelAlertRemoved, recordParcelsForgotten, recordPublicLookupUsage } from './metrics';
import { pushServices } from './push';
import { EmailAddedPushService, EmailAddedPushWorker } from './emailAddedPush';
import { AssistantAddedPushService, AssistantAddedPushWorker } from './assistantAddedPush';
import { PickupReminderService, PickupReminderWorker } from './pickupReminders';
import { FriendshipPushService, FriendshipPushWorker } from './friendshipPush';
import { ReviewQueueReplay } from './reviewQueues';
import { serviceClient } from './runtime';
import { startShopApi, stopShopApi } from './shopApi/worker';
import { startShopWaits, stopShopWaits } from './shopWaits';
import { BACKGROUND_SYNC_PRIORITY, SyncJobLeaseLost, type SupabaseServiceClient } from './supabase';
import { WorkerShutdown, type SyncReason, type SyncTrigger } from './trackingAudit';
import { TrackingSyncService, type SyncSummary } from './trackingSync';
import type { JsonObject } from './types';

const AUTO_ARCHIVE_DAYS = 60;
const MAX_WORKER_BACKOFF_MS = 60_000;
// An idle worker asks for a job less and less often, up to every ten poll intervals.
// Every job this process queues wakes it at once, so only jobs queued elsewhere wait.
const MAX_IDLE_POLL_INTERVALS = 10;
// The platform stops the old container 30 s after SIGTERM (docs/DEPLOYMENT.md). A check
// in progress gets 10 s to end on its own: nearly all take less. Then it is aborted, and
// the handoff waits at most 4 s for it to stop before returning its job to the queue,
// and 3 s more for the push dispatch lease to be given up.
export const CHECK_FINISH_MS = 10_000;
const ABORT_SETTLE_MS = 4_000;
const LEASE_RELEASE_MS = 3_000;
// Any run in the next 2 hours can still close a lost run's check-in.
const LOST_RUN_WINDOW_MS = 2 * 60 * 60_000;

export interface BackgroundState {
  lastScheduledSync: number | null;
  nextScheduledSync: number | null;
  lastSummary: JsonObject | null;
  lastError: string | null;
  lastAutoArchived: number;
  workerHeartbeat: number | null;
  draining?: boolean;
}

function initialState(): BackgroundState {
  return {
    lastScheduledSync: null,
    nextScheduledSync: null,
    lastSummary: null,
    lastError: null,
    lastAutoArchived: 0,
    workerHeartbeat: null,
  };
}

/** Minutes between scheduled runs, around the clock. */
const RUN_MINUTES = 2;
/**
 * A scheduled run that gives way to a queued check still does its upkeep once the last is this old:
 * most runs give way while lookups are opened and added, and the upkeep would otherwise wait for one
 * that does not, an hour or more at busy times. It holds the check it gave way to a second or two,
 * a few times an hour; nothing it does needs a closer pace.
 */
const GAVE_WAY_UPKEEP_MINUTES = 10;

/** When the schedule's current window opened: the last even minute. */
export function syncWindowStart(now = new Date()): Date {
  const local = DateTime.fromJSDate(now, { zone: 'Europe/Zurich' });
  return local.startOf('minute').minus({ minutes: local.minute % RUN_MINUTES }).toJSDate();
}

export function secondsUntilNextSync(now = new Date()): number {
  if (!Number.isFinite(now.getTime())) throw new TypeError('Sync clock must be valid');
  const local = DateTime.fromJSDate(now, { zone: 'Europe/Zurich' });
  const candidate = local.startOf('minute').plus({ minutes: RUN_MINUTES - (local.minute % RUN_MINUTES) });
  return Math.max(1, candidate.toUTC().diff(local.toUTC(), 'seconds').seconds);
}

export function workerPollDelay(pollIntervalMs: number, consecutiveFailures: number): number {
  if (!Number.isFinite(pollIntervalMs) || pollIntervalMs <= 0) {
    throw new TypeError('Worker poll interval must be positive');
  }
  if (!Number.isInteger(consecutiveFailures) || consecutiveFailures < 0) {
    throw new TypeError('Worker failure count must be a non-negative integer');
  }
  if (consecutiveFailures === 0) return pollIntervalMs;
  return Math.min(
    MAX_WORKER_BACKOFF_MS,
    pollIntervalMs * (2 ** Math.min(consecutiveFailures - 1, 6)),
  );
}

/** How long a worker waits after `emptyClaims` claims in a row found no job: doubling, then capped. */
export function idlePollDelay(pollIntervalMs: number, emptyClaims: number): number {
  if (!Number.isFinite(pollIntervalMs) || pollIntervalMs <= 0) {
    throw new TypeError('Worker poll interval must be positive');
  }
  if (!Number.isInteger(emptyClaims) || emptyClaims < 0) {
    throw new TypeError('Worker empty claim count must be a non-negative integer');
  }
  return pollIntervalMs * Math.min(MAX_IDLE_POLL_INTERVALS, 2 ** Math.max(0, Math.min(emptyClaims - 1, 8)));
}

/** Waits for `work` to settle, for at most `ms`. */
async function settleWithin(work: Promise<unknown> | null, ms: number): Promise<void> {
  if (!work) return;
  let timer: NodeJS.Timeout | undefined;
  await Promise.race([
    work.catch(() => undefined),
    new Promise<void>((resolve) => { timer = setTimeout(resolve, ms); }),
  ]);
  clearTimeout(timer);
}

/**
 * Whether readers' checks (a lookup's first check, a link opened, a refresh) have a lane of their own beside the
 * scheduled run: on unless `SYNC_READER_LANE` is `off`, `false`, `no` or `0`, read when the server starts.
 */
export function readerLaneEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return !['off', 'false', 'no', '0'].includes(env.SYNC_READER_LANE?.trim().toLowerCase() ?? '');
}

/**
 * How many readers' checks the lane runs at once: a link opened behind a slow check (a browser read, a provider's)
 * starts beside it. Checks holding the same account, number, carrier or provider still take turns (checkKeys).
 */
export const READER_LANE_SLOTS = 2;

/**
 * Claims and runs the queue's jobs, one at a time. The `readers` lane claims only readers' checks (claim_reader_sync_job)
 * and runs them beside the other lane's scheduled run; the other lane claims every job.
 */
export class SyncJobWorker {
  readonly workerId: string;
  #stopped = false;
  #running = false;
  #timer: NodeJS.Timeout | null = null;
  #woken = false;
  #emptyClaims = 0;
  #consecutiveClaimFailures = 0;
  #claimFailingSince: number | null = null;
  #claimReportedAfterMs: number | null = null;
  #activeJob: AbortController | null = null;
  readonly #stopping = new AbortController();
  #processing: Promise<boolean> | null = null;
  #draining: Promise<void> | null = null;
  #ownedJob: string | null = null;
  #handoff: Promise<void> | null = null;
  /** When a scheduled run last did its upkeep (Date.now()). */
  #upkeptAt = Number.NEGATIVE_INFINITY;

  constructor(
    readonly service: TrackingSyncService,
    readonly state: BackgroundState,
    readonly pollIntervalMs = 1_000,
    readonly lane: 'all' | 'readers' = 'all',
  ) {
    // The lane shows in the job's `locked_by`.
    this.workerId = `${hostname()}:${process.pid}:${randomUUID().slice(0, 12)}${lane === 'readers' ? ':readers' : ''}`;
  }

  start(): void {
    if (this.#stopped || this.#timer || this.#running) return;
    this.schedule(0);
  }

  /** Claims at once, or right after the claim or job in progress: a job was just queued. */
  wake(): void {
    if (this.#stopped) return;
    this.#emptyClaims = 0;
    if (this.#running) {
      this.#woken = true;
      return;
    }
    if (this.#timer) clearTimeout(this.#timer);
    this.schedule(0);
  }

  /** Stops taking jobs and aborts the work in progress at once. */
  stop(): void {
    this.#stopped = true;
    this.#stopping.abort(new WorkerShutdown());
    this.#activeJob?.abort(new WorkerShutdown());
    if (this.#timer) clearTimeout(this.#timer);
    this.#timer = null;
  }

  /**
   * Stops taking jobs and lets the check in progress end, for `finishMs` at most; a
   * scheduled run stops before its next check. What is still running is then aborted,
   * and only our own unfinished job goes back to the queue. The push dispatch lease is
   * given up with it, once the send in progress is recorded, so the next server dispatches at once.
   */
  drain(finishMs = CHECK_FINISH_MS): Promise<void> {
    this.#draining ??= (async () => {
      this.#stopped = true;
      if (this.#timer) clearTimeout(this.#timer);
      this.#timer = null;
      this.#stopping.abort(new WorkerShutdown());
      await settleWithin(this.#processing, finishMs);
      this.stop();
      await settleWithin(this.#processing, ABORT_SETTLE_MS);
      await Promise.all([
        this.releaseOwnedJob(),
        settleWithin(this.service.notifier?.releaseLease() ?? null, LEASE_RELEASE_MS),
      ]);
    })();
    return this.#draining;
  }

  private async releaseOwnedJob(): Promise<void> {
    if (this.#handoff) return this.#handoff;
    const jobId = this.#ownedJob;
    if (!jobId) return;
    this.#handoff = this.service.client.releaseSyncJob(jobId, this.workerId).then((released) => {
      logOperationalEvent('sync_job_handoff', { job_id: jobId, released });
    }).catch((error: unknown) => {
      captureOperationalError(error, { component: 'sync-worker', operation: 'release_job', jobId });
      throw error;
    });
    await this.#handoff;
  }

  private schedule(delayMs: number): void {
    // A wake-up comes from a request: each run gets Sentry scopes of its own.
    this.#timer = setTimeout(() => {
      this.#timer = null;
      void inBackgroundScope('sync-worker', () => this.run());
    }, delayMs);
    this.#timer.unref();
  }

  private async run(): Promise<void> {
    if (this.#stopped || this.#running) return;
    this.#running = true;
    this.#woken = false;
    let processed = false;
    try {
      this.#processing = this.processNext();
      processed = await this.#processing;
    } catch (error) {
      if (!this.#stopped) captureOperationalError(error, { component: 'sync-worker', operation: 'run' });
    } finally {
      this.#processing = null;
      this.#running = false;
      if (!this.#stopped) {
        // A job queued while the claim was on its way may not have been seen by it.
        this.schedule(processed || this.#woken ? 0
          : this.#consecutiveClaimFailures > 0 ? workerPollDelay(this.pollIntervalMs, this.#consecutiveClaimFailures)
            : idlePollDelay(this.pollIntervalMs, this.#emptyClaims));
      }
    }
  }

  private async processNext(): Promise<boolean> {
    let job: JsonObject | null;
    try {
      job = this.lane === 'readers' ? await this.service.client.claimReaderSyncJob(this.workerId)
        : await this.service.client.claimSyncJob(this.workerId);
    } catch (error) {
      this.#consecutiveClaimFailures += 1;
      this.#claimFailingSince ??= Date.now();
      const failingForMs = Date.now() - this.#claimFailingSince;
      this.state.lastError = errorType(error);
      logOperationalEvent('sync_claim_failed', {
        error_type: this.state.lastError,
        failure_count: this.#consecutiveClaimFailures,
        failing_for_ms: failingForMs,
        retry_in_ms: workerPollDelay(this.pollIntervalMs, this.#consecutiveClaimFailures),
      }, 'error');
      // A database that restarts is back within seconds: only a streak that lasts is an
      // outage. A refusal does not heal by waiting, so it is also reported at once.
      const outage = shouldReportOutage(failingForMs, this.#claimReportedAfterMs);
      if (outage) this.#claimReportedAfterMs = failingForMs;
      if (outage || (!databaseUnavailable(error) && shouldReportRepeatedFailure(this.#consecutiveClaimFailures))) {
        captureOperationalError(error, {
          component: 'sync-worker',
          operation: 'claim_job',
          failureCount: this.#consecutiveClaimFailures,
          durationMs: failingForMs,
        });
      }
      return false;
    }
    if (this.#claimFailingSince !== null) {
      logOperationalEvent('sync_claim_recovered', {
        failure_count: this.#consecutiveClaimFailures,
        failing_for_ms: Date.now() - this.#claimFailingSince,
      });
      this.#claimFailingSince = null;
      this.#claimReportedAfterMs = null;
    }
    this.#consecutiveClaimFailures = 0;
    this.state.workerHeartbeat = Date.now() / 1_000;
    if (!job) {
      this.#emptyClaims += 1;
      return false;
    }
    this.#emptyClaims = 0;
    const jobId = String(job.id ?? '');
    const kind = String(job.kind ?? '');
    if (!jobId) {
      const error = new TypeError('Claimed synchronization job has no id');
      logOperationalEvent('sync_job_invalid', { kind, error_type: error.name }, 'error');
      captureOperationalError(error, {
        component: 'sync-worker',
        operation: 'validate_job',
        trigger: kind,
      });
      return true;
    }
    this.#ownedJob = jobId;
    this.#handoff = null;
    if (this.#stopped) { await this.releaseOwnedJob(); return true; }
    if (Number(job.attempts) > 1) {
      logOperationalEvent('sync_job_reclaimed', { job_id: jobId, attempts: job.attempts });
      captureOperationalError(new Error('Recovered an expired synchronization job'), {
        component: 'sync-worker', operation: 'reclaim_job', jobId,
      });
    }
    const controller = new AbortController();
    this.#activeJob = controller;
    const { signal } = controller;
    let renewal: Promise<void> | null = null;
    const heartbeat = setInterval(() => {
      if (renewal || signal.aborted) return;
      renewal = this.service.client.renewSyncJobLease(jobId, this.workerId).then((renewed) => {
        if (!renewed) throw new SyncJobLeaseLost();
        this.state.workerHeartbeat = Date.now() / 1_000;
      }).catch((error: unknown) => controller.abort(error)).finally(() => { renewal = null; });
    }, 15_000);
    heartbeat.unref();
    const context = { jobId, lease: { jobId, workerId: this.workerId }, signal, stopping: this.#stopping.signal };
    let scheduledCheckIn: ScheduledCheckIn | null = null;
    try {
      let summary: SyncSummary;
      let archived = 0;
      // Whether a scheduled run did its upkeep.
      let upkeep = false;
      if (kind === 'package') {
        const packageId = String(job.package_id ?? '');
        if (!packageId) throw new Error('Package no longer exists');
        const parcel = await this.service.client.getPackage(packageId);
        if (!parcel) {
          // Deleting a parcel deletes its job with it: nothing is left to finish.
          logOperationalEvent('sync_job_dropped', { job_id: jobId, kind, reason: 'parcel_deleted' });
          return true;
        }
        // A job names why it was queued. Of those queued before, one behind every other job is a
        // scraper release's re-check, which nobody asked for.
        const trigger: SyncTrigger = typeof job.reason === 'string' ? job.reason as SyncReason
          : Number(job.priority) === BACKGROUND_SYNC_PRIORITY ? 'release' : 'package';
        const requestedAt = trigger === 'changed' && typeof job.requested_at === 'string' ? { requestedAt: job.requested_at } : {};
        summary = await this.service.syncPackage(parcel, { ...context, trigger, ...requestedAt });
      } else if (kind === 'scheduled') {
        const saved = job.check_in as Partial<ScheduledCheckIn> | null | undefined;
        const validSaved = saved && typeof saved.checkInId === 'string' && typeof saved.monitorSlug === 'string'
          && typeof saved.startedAt === 'number';
        if (!validSaved) await this.closeLostScheduledRuns();
        scheduledCheckIn = validSaved ? saved as ScheduledCheckIn : beginScheduledSyncCheckIn();
        if (scheduledCheckIn && !validSaved) await this.service.client.setSyncJobCheckIn(jobId, this.workerId, scheduledCheckIn);
        signal.throwIfAborted();
        summary = await this.service.sync({ ...context, trigger: 'scheduled' });
        signal.throwIfAborted();
        // A run that gave way to an account's or a lookup's check leaves this to the runs behind it, unless
        // the last upkeep is GAVE_WAY_UPKEEP_MINUTES old. One queued again at once for the lookups or the
        // parcels it left does it at most once in a window of the runs every 2 minutes: the upkeep keeps their pace.
        const sinceUpkeep = Date.now() - this.#upkeptAt;
        if (summary.gave_way ? sinceUpkeep >= GAVE_WAY_UPKEEP_MINUTES * 60_000
          : !(summary.lookups_left || summary.budget_left) || sinceUpkeep >= RUN_MINUTES * 60_000) {
          archived = await this.scheduledUpkeep(jobId, kind, signal);
          this.#upkeptAt = Date.now();
          this.state.lastAutoArchived = archived;
          upkeep = true;
        }
        this.state.lastScheduledSync = Date.now() / 1_000;
      } else {
        throw new TypeError('Unknown synchronization job kind');
      }
      signal.throwIfAborted();
      const result: JsonObject = { ...summary, auto_archived: archived, ...upkeep ? { upkeep } : {} };
      await this.service.client.finishSyncJob(jobId, this.workerId, { result });
      finishScheduledSyncCheckIn(scheduledCheckIn, 'ok');
      this.state.lastSummary = result;
      this.state.lastError = null;
      logOperationalEvent('sync_job_completed', { job_id: jobId, kind, ...this.lane === 'readers' ? { lane: this.lane } : {}, ...result });
      if (summary.gave_way || summary.lookups_left || summary.budget_left) await this.queueScheduledRunAgain();
    } catch (error) {
      if (error instanceof WorkerShutdown || signal.reason instanceof WorkerShutdown) {
        // The replacement resumes the same persisted Sentry check-in. Shutdown
        // is not a carrier failure and must not finish a successfully handed-off job.
        await this.releaseOwnedJob();
        return true;
      }
      if (await this.withdrawn(jobId, kind, error, signal.reason)) {
        logOperationalEvent('sync_job_dropped', { job_id: jobId, kind, reason: 'job_withdrawn' });
        return true;
      }
      finishScheduledSyncCheckIn(scheduledCheckIn, 'error');
      const capturedErrorType = errorType(error);
      this.state.lastError = capturedErrorType;
      logOperationalEvent('sync_job_failed', {
        job_id: jobId,
        kind,
        ...this.lane === 'readers' ? { lane: this.lane } : {},
        error_type: capturedErrorType,
      }, 'error');
      captureOperationalError(error, {
        component: 'sync-worker',
        operation: 'process_job',
        jobId,
        trigger: kind,
      });
      try {
        if (!signal.aborted) await this.service.client.finishSyncJob(jobId, this.workerId, {
          error: 'Tracking refresh failed. Try again.',
        });
      } catch (finishError) {
        if (await this.withdrawn(jobId, kind, finishError)) {
          logOperationalEvent('sync_job_dropped', { job_id: jobId, kind, reason: 'job_withdrawn' });
          return true;
        }
        logOperationalEvent('sync_job_finish_failed', {
          job_id: jobId,
          error_type: errorType(finishError),
        }, 'error');
        captureOperationalError(finishError, {
          component: 'sync-worker',
          operation: 'finish_job',
          jobId,
          trigger: kind,
        });
      }
    } finally {
      clearInterval(heartbeat);
      await renewal;
      this.#activeJob = null;
      this.#ownedJob = null;
    }
    return true;
  }

  /** What a scheduled run does after its checks: redetections, archiving and the stores' upkeep. Returns the parcels archived. */
  private async scheduledUpkeep(jobId: string, kind: string, signal: AbortSignal): Promise<number> {
    // After a scraper release, parcels its new rules point elsewhere are checked once more.
    if (await this.service.queueRedetections(signal) > 0) this.wake();
    const archived = await this.service.client.archiveDeliveredBefore(
      new Date(Date.now() - AUTO_ARCHIVE_DAYS * 86_400_000),
    );
    try {
      const maintenance = await this.service.client.maintainSyncAudit();
      if (maintenance.abandoned > 0 || maintenance.purged > 0) {
        logOperationalEvent('tracking_sync_audit_maintained', maintenance);
      }
      if (maintenance.abandoned > 0) {
        captureOperationalError(new Error('Tracking sync attempts were abandoned'), {
          component: 'tracking-sync-audit',
          operation: 'mark_abandoned',
          failureCount: maintenance.abandoned,
        });
      }
    } catch (maintenanceError) {
      logOperationalEvent('tracking_sync_audit_maintenance_failed', {
        error_type: errorType(maintenanceError),
      }, 'error');
      captureOperationalError(maintenanceError, {
        component: 'tracking-sync-audit',
        operation: 'maintenance',
        jobId,
        trigger: kind,
      });
    }
    try {
      // Lookups without an account end here: 30 days after delivery, or 90 days without news.
      // So do the links whose sharing an account stopped 30 days ago, and the alerts of finished journeys.
      const forgotten = await this.service.client.forgetExpiredParcelLinks();
      recordParcelsForgotten('expired', forgotten);
      recordParcelsForgotten('stopped', { links: forgotten.stopped, packages: 0 });
      recordParcelAlertRemoved('delivered', forgotten.alerts);
      if (forgotten.links > 0 || forgotten.packages > 0 || forgotten.stopped > 0 || forgotten.alerts > 0) {
        logOperationalEvent('parcel_links_forgotten', forgotten);
      }
      recordPublicLookupUsage(await this.service.client.publicLookupUsageSummary());
    } catch (maintenanceError) {
      logOperationalEvent('parcel_link_maintenance_failed', {
        error_type: errorType(maintenanceError),
      }, 'error');
      captureOperationalError(maintenanceError, {
        component: 'parcel-links',
        operation: 'maintenance',
        jobId,
        trigger: kind,
      });
    }
    try {
      // What readers said of a parcel is deleted 90 days after they said it.
      const forgotten = await this.service.client.forgetOldParcelFeedback();
      if (forgotten > 0) logOperationalEvent('parcel_feedback_forgotten', { answers: forgotten });
    } catch (maintenanceError) {
      logOperationalEvent('parcel_feedback_maintenance_failed', {
        error_type: errorType(maintenanceError),
      }, 'error');
      captureOperationalError(maintenanceError, {
        component: 'parcel-feedback',
        operation: 'maintenance',
        jobId,
        trigger: kind,
      });
    }
    try {
      // What phones sent of shops' pages: a census after 90 days, a page a reader sent after 30.
      const forgotten = await this.service.client.forgetOldShopPages();
      if (forgotten.census > 0 || forgotten.samples > 0) logOperationalEvent('shop_pages_forgotten', forgotten);
    } catch (maintenanceError) {
      logOperationalEvent('shop_pages_maintenance_failed', {
        error_type: errorType(maintenanceError),
      }, 'error');
      captureOperationalError(maintenanceError, {
        component: 'shop-pages',
        operation: 'maintenance',
        jobId,
        trigger: kind,
      });
    }
    try {
      // A notice waits a day in the Android app's inbox; what no phone came for goes here too.
      const forgotten = await this.service.client.forgetExpiredPushInbox();
      if (forgotten > 0) logOperationalEvent('push_inbox_forgotten', { notices: forgotten });
    } catch (maintenanceError) {
      logOperationalEvent('push_inbox_maintenance_failed', {
        error_type: errorType(maintenanceError),
      }, 'error');
      captureOperationalError(maintenanceError, {
        component: 'push-inbox',
        operation: 'maintenance',
        jobId,
        trigger: kind,
      });
    }
    try {
      // The review's cases and signals go 10 days after no parcel follows their number.
      const forgotten = await this.service.client.forgetUnfollowedTrackingReview();
      if (forgotten.cases > 0 || forgotten.signals > 0) logOperationalEvent('tracking_review_forgotten', forgotten);
    } catch (maintenanceError) {
      logOperationalEvent('tracking_review_maintenance_failed', {
        error_type: errorType(maintenanceError),
      }, 'error');
      captureOperationalError(maintenanceError, {
        component: 'tracking-review',
        operation: 'maintenance',
        jobId,
        trigger: kind,
      });
    }
    try {
      // An email forwarded to an account's address is kept 30 days.
      const forgotten = await this.service.client.forgetOldInboundMail();
      if (forgotten > 0) logOperationalEvent('inbound_mail_forgotten', { emails: forgotten });
    } catch (maintenanceError) {
      logOperationalEvent('inbound_mail_maintenance_failed', {
        error_type: errorType(maintenanceError),
      }, 'error');
      captureOperationalError(maintenanceError, {
        component: 'inbound-email',
        operation: 'maintenance',
        jobId,
        trigger: kind,
      });
    }
    try {
      // A parcel an email added from a doubtful code (toVerify.ts) that no scan confirmed within its week, and that its
      // reader left as it came, is put away; any other parcel whose week is over just loses its mark.
      const putAway = await this.service.client.putAwayUnconfirmedParcels();
      if (putAway > 0) {
        recordEmailDoubtfulParcel('put_away', putAway);
        logOperationalEvent('parcels_to_verify_put_away', { parcels: putAway });
      }
    } catch (maintenanceError) {
      logOperationalEvent('parcels_to_verify_maintenance_failed', {
        error_type: errorType(maintenanceError),
      }, 'error');
      captureOperationalError(maintenanceError, {
        component: 'packages',
        operation: 'put_away_unconfirmed',
        jobId,
        trigger: kind,
      });
    }
    try {
      // The usage dashboard's counts for today, and the last additions of yesterday.
      await this.service.client.recordUsageMetrics();
    } catch (maintenanceError) {
      logOperationalEvent('usage_metrics_failed', {
        error_type: errorType(maintenanceError),
      }, 'error');
      captureOperationalError(maintenanceError, {
        component: 'usage-metrics',
        operation: 'record',
        jobId,
        trigger: kind,
      });
    }
    try {
      await this.service.client.recordCarrierQuality();
    } catch (maintenanceError) {
      logOperationalEvent('carrier_quality_failed', {
        error_type: errorType(maintenanceError),
      }, 'error');
      captureOperationalError(maintenanceError, {
        component: 'usage-metrics',
        operation: 'record_carrier_quality',
        jobId,
        trigger: kind,
      });
    }
    return archived;
  }

  /**
   * Queues a scheduled run that gave way again, behind the checks it gave way to and ahead of
   * a release's re-checks, or one that left lookups due or ran out of its time. Should that fail,
   * the next window's run takes the parcels it left.
   */
  private async queueScheduledRunAgain(): Promise<void> {
    try {
      await this.service.client.enqueueSyncJob({ scheduled: true });
    } catch (error) {
      logOperationalEvent('scheduled_sync_enqueue_failed', { error_type: errorType(error) }, 'error');
    }
  }

  /**
   * A scheduled run whose worker stopped three times is failed by the next claim, which
   * cannot close its Sentry check-in. The next run closes it as an error before opening
   * its own, so the monitor alerts instead of timing it out behind the newer check-in.
   */
  private async closeLostScheduledRuns(): Promise<void> {
    try {
      const lost = await this.service.client.takeLostScheduledRuns(new Date(Date.now() - LOST_RUN_WINDOW_MS));
      for (const run of lost) {
        finishScheduledSyncCheckIn(run.checkIn, 'error');
        logOperationalEvent('sync_job_failed', {
          job_id: run.id,
          kind: 'scheduled',
          error_type: 'WorkerLeaseExpired',
          attempts: run.attempts,
        }, 'error');
      }
    } catch (error) {
      // The run goes on: a check-in left open still times out in Sentry.
      captureOperationalError(error, { component: 'sync-worker', operation: 'close_lost_runs' });
    }
  }

  /**
   * Whether a package job that lost its lease was taken on purpose: its parcel
   * was deleted, or its carrier changed. When that cannot be read, the lost
   * lease is reported.
   */
  private async withdrawn(jobId: string, kind: string, ...errors: unknown[]): Promise<boolean> {
    if (kind !== 'package' || !errors.some((error) => error instanceof SyncJobLeaseLost)) return false;
    try {
      return await this.service.client.syncJobWithdrawn(jobId);
    } catch {
      return false;
    }
  }
}

class ScheduledSync {
  #timer: NodeJS.Timeout | null = null;
  #stopped = false;

  constructor(
    readonly client: SupabaseServiceClient,
    readonly worker: SyncJobWorker,
    readonly state: BackgroundState,
  ) {}

  start(): void {
    if (this.#stopped || this.#timer) return;
    this.schedule(8_000, true);
  }

  stop(): void {
    this.#stopped = true;
    if (this.#timer) clearTimeout(this.#timer);
    this.#timer = null;
  }

  private schedule(delayMs: number, starting = false): void {
    this.state.nextScheduledSync = (Date.now() + delayMs) / 1_000;
    this.#timer = setTimeout(() => {
      this.#timer = null;
      void inBackgroundScope('sync-scheduler', () => this.enqueueAndReschedule(starting));
    }, delayMs);
    this.#timer.unref();
  }

  /**
   * Whether a scheduled run already finished in the schedule's current window. A
   * start, such as a deploy's, then waits for the next one rather than adding a run.
   * When it cannot be read, the start runs as before.
   */
  private async ranThisWindow(): Promise<boolean> {
    try {
      const finished = await this.client.lastScheduledRunFinishedAt();
      return finished !== null && finished.getTime() >= syncWindowStart().getTime();
    } catch {
      return false;
    }
  }

  private async enqueueAndReschedule(starting = false): Promise<void> {
    if (this.#stopped) return;
    if (starting && await this.ranThisWindow()) {
      if (!this.#stopped) this.schedule(secondsUntilNextSync() * 1_000);
      return;
    }
    try {
      await this.client.enqueueSyncJob({ scheduled: true });
      this.state.lastError = null;
      this.worker.wake();
    } catch (error) {
      const capturedErrorType = errorType(error);
      this.state.lastError = capturedErrorType;
      logOperationalEvent('scheduled_sync_enqueue_failed', {
        error_type: capturedErrorType,
      }, 'error');
      // The worker reports a database that stays unreachable. A refusal is reported here.
      if (!databaseUnavailable(error)) {
        captureOperationalError(error, {
          component: 'sync-scheduler',
          operation: 'enqueue_scheduled_job',
          trigger: 'scheduled',
        });
      }
    }
    if (!this.#stopped) this.schedule(secondsUntilNextSync() * 1_000);
  }
}

interface BackgroundRuntime {
  client: SupabaseServiceClient;
  state: BackgroundState;
  worker: SyncJobWorker;
  /**
   * The readers' lane's workers (READER_LANE_SLOTS), none when it is off. Their state is their own: readiness follows
   * the other worker's heartbeat.
   */
  readerWorkers: SyncJobWorker[];
  scheduler: ScheduledSync;
  friendshipWorker: FriendshipPushWorker;
  /** "Added from your email": each parcel an email added, to its account's browsers and phones. */
  emailAddedWorker: EmailAddedPushWorker;
  /** "Added by Claude": each parcel an assistant added, to its account's browsers and phones. */
  assistantAddedWorker: AssistantAddedPushWorker;
  /** "Last day to collect is tomorrow": to the readers of a parcel at its pickup point, by notification or email. */
  pickupReminderWorker: PickupReminderWorker;
  reviews: ReviewQueueReplay;
}

const globalBackground = globalThis as typeof globalThis & {
  __deliveryBackgroundRuntime?: BackgroundRuntime;
};

export function startBackgroundServices(): BackgroundRuntime | null {
  const client = serviceClient();
  if (!client) return null;
  const current = globalBackground.__deliveryBackgroundRuntime;
  if (current?.state.draining) return current;
  if (current?.client === client && current.friendshipWorker && current.emailAddedWorker && current.assistantAddedWorker
    && current.pickupReminderWorker && current.reviews) {
    current.worker.start();
    for (const reader of current.readerWorkers) reader.start();
    current.scheduler.start();
    current.friendshipWorker.start();
    current.emailAddedWorker.start();
    current.assistantAddedWorker.start();
    current.pickupReminderWorker.start();
    current.reviews.start();
    return current;
  }
  current?.worker.stop();
  for (const reader of current?.readerWorkers ?? []) reader.stop();
  current?.scheduler.stop();
  current?.friendshipWorker?.stop();
  current?.emailAddedWorker?.stop();
  current?.assistantAddedWorker?.stop();
  current?.pickupReminderWorker?.stop();
  current?.reviews?.stop();
  const state = initialState();
  const notifier = pushServices(client);
  // The delivery email needs no push channel: it is sent wherever mail is configured.
  const emails = deliveryEmailService(client);
  // The Android app's inbox needs nothing but the database, so every deployment has a channel to send to.
  const service = new TrackingSyncService(client, undefined, notifier, undefined, emails, { readerLane: readerLaneEnabled() });
  const worker = new SyncJobWorker(service, state);
  const readerWorkers = service.readerLane
    ? Array.from({ length: READER_LANE_SLOTS }, () => new SyncJobWorker(service, initialState(), undefined, 'readers')) : [];
  const scheduler = new ScheduledSync(client, worker, state);
  const friendshipWorker = new FriendshipPushWorker(new FriendshipPushService(
    client, notifier.web, notifier.native, notifier.fcm, notifier.unifiedpush, notifier.inbox,
  ));
  const emailAddedWorker = new EmailAddedPushWorker(new EmailAddedPushService(
    client, notifier.web, notifier.native, notifier.fcm, notifier.unifiedpush, notifier.inbox,
  ));
  const assistantAddedWorker = new AssistantAddedPushWorker(new AssistantAddedPushService(
    client, notifier.web, notifier.native, notifier.fcm, notifier.unifiedpush, notifier.inbox,
  ));
  const reminders = new PickupReminderService(
    client, notifier.web, notifier.native, notifier.fcm, notifier.unifiedpush, notifier.inbox,
  );
  reminders.emails = emails;
  reminders.wakeSync = wakeSyncWorker;
  const pickupReminderWorker = new PickupReminderWorker(reminders);
  // Once per deployed version, the support backlog is replayed against it.
  const reviews = new ReviewQueueReplay(client);
  const runtime = {
    client, state, worker, readerWorkers, scheduler, friendshipWorker, emailAddedWorker, assistantAddedWorker, pickupReminderWorker, reviews,
  };
  globalBackground.__deliveryBackgroundRuntime = runtime;
  // Each scrape reads the queue this worker serves.
  readSyncQueueWith(() => client.syncQueue());
  worker.start();
  for (const reader of readerWorkers) reader.start();
  scheduler.start();
  friendshipWorker.start();
  emailAddedWorker.start();
  assistantAddedWorker.start();
  pickupReminderWorker.start();
  reviews.start();
  // A shop's link that named no parcel yet is asked again every few minutes' run (shopWaits.ts).
  startShopWaits(client);
  // The parcels shops follow through the API, after every reader's (shopApi/worker.ts).
  startShopApi(client, service);
  // Sign-in codes Auth could not send, and a day's sends near the mail service's allowance (email/limits.ts).
  startOutgoingEmailWatch(client);
  logOperationalEvent('background_services_started', {
    sync_enabled: true,
    reader_lane: readerWorkers.length > 0,
    web_push_enabled: Boolean(notifier.web),
    native_push_enabled: Boolean(notifier.native),
    fcm_push_enabled: Boolean(notifier.fcm),
    unifiedpush_push_enabled: Boolean(notifier.unifiedpush),
    delivery_email_enabled: Boolean(emails),
  });
  return runtime;
}

export function wakeSyncWorker(): void {
  globalBackground.__deliveryBackgroundRuntime?.worker.wake();
  for (const reader of globalBackground.__deliveryBackgroundRuntime?.readerWorkers ?? []) reader.wake();
}

export function wakeFriendshipWorker(): void { globalBackground.__deliveryBackgroundRuntime?.friendshipWorker?.wake(); }

export function wakeEmailAddedWorker(): void { globalBackground.__deliveryBackgroundRuntime?.emailAddedWorker?.wake(); }

export function wakeAssistantAddedWorker(): void { globalBackground.__deliveryBackgroundRuntime?.assistantAddedWorker?.wake(); }

export function backgroundState(): BackgroundState | null {
  return globalBackground.__deliveryBackgroundRuntime?.state ?? null;
}

export async function drainBackgroundServices(): Promise<void> {
  const runtime = globalBackground.__deliveryBackgroundRuntime;
  if (!runtime) return;
  runtime.state.draining = true;
  runtime.scheduler.stop();
  runtime.friendshipWorker.stop();
  runtime.emailAddedWorker.stop();
  runtime.assistantAddedWorker.stop();
  runtime.pickupReminderWorker.stop();
  runtime.reviews.stop();
  stopShopWaits();
  stopOutgoingEmailWatch();
  await Promise.all([runtime.worker.drain(), ...runtime.readerWorkers.map((reader) => reader.drain()), stopShopApi()]);
}
