import { describe, expect, it, vi } from 'vitest';
import { ChallengeError, IndeterminateError, NoHistoryError, RateLimitedError } from 'universal-parcel-scraper';

const sentry = vi.hoisted(() => ({ count: vi.fn(), newTraces: 0, initialized: false }));
vi.mock('@sentry/node', async (importOriginal) => ({
  ...await importOriginal<typeof import('@sentry/node')>(),
  metrics: { count: sentry.count },
  startNewTrace: (callback: () => unknown) => { sentry.newTraces++; return callback(); },
}));
vi.mock('./observability', async (importOriginal) => ({
  ...await importOriginal<typeof import('./observability')>(),
  initObservability: () => sentry.initialized,
}));

const metrics = await import('./metrics');
/** Prometheus sees a new series at 0 first; the next scrape carries its count. */
const scraped = async (source = metrics) => { await source.metricsText(); return source.metricsText(); };

describe('prometheus carrier metrics', () => {
  it('counts Braspress lookups by the CPF as found, not found, refused or failed', async () => {
    const lookup = { carrier: 'braspress', finalStep: 'direct', errorType: null, durationMs: 1200, attempts: 1 } as const;
    metrics.prometheusStepRecorder.lookup({ ...lookup, outcome: 'ok' });
    metrics.prometheusStepRecorder.lookup({ ...lookup, outcome: 'not_found', errorType: 'NotFoundError' });
    metrics.prometheusStepRecorder.lookup({ ...lookup, outcome: 'not_found', errorType: 'NotFoundError' });
    metrics.prometheusStepRecorder.lookup({ ...lookup, outcome: 'invalid_input', errorType: 'InvalidInputError' });
    metrics.prometheusStepRecorder.lookup({ ...lookup, finalStep: 'retry', outcome: 'transport', errorType: 'TransportError', attempts: 2 });
    metrics.prometheusStepRecorder.lookup({ ...lookup, carrier: 'jamef', outcome: 'ok' });
    const text = await scraped();
    expect(text).toContain('braspress_cpf_lookup_total{outcome="found"} 1');
    expect(text).toContain('braspress_cpf_lookup_total{outcome="not_found"} 2');
    expect(text).toContain('braspress_cpf_lookup_total{outcome="refused"} 1');
    expect(text).toContain('braspress_cpf_lookup_total{outcome="failed"} 1');
  });

  it('counts retry outcomes separately from first attempts and transitions from other steps', async () => {
    const first = { carrier: 'fedex', step: 'trawl', attempt: 1, outcome: 'challenge', errorType: 'ChallengeError',
      durationMs: 100, fallbackFrom: null, fallbackReason: null, fallbackErrorType: null } as const;
    metrics.prometheusStepRecorder.step(first);
    const retry = { ...first, attempt: 2, fallbackFrom: 'trawl', fallbackReason: 'challenge' } as const;
    metrics.prometheusStepRecorder.step({ ...retry, outcome: 'ok', errorType: null });
    metrics.prometheusStepRecorder.step(retry);
    metrics.prometheusStepRecorder.step({ ...retry, outcome: 'budget', errorType: 'BudgetExceededError' });
    metrics.prometheusStepRecorder.step({ ...retry, fallbackFrom: 'api', outcome: 'ok', errorType: null });
    const text = await scraped();
    for (const outcome of ['ok', 'challenge', 'budget']) {
      expect(text).toContain(`carrier_recovery_total{carrier="fedex",from_step="trawl",to_step="trawl",reason="challenge",outcome="${outcome}"} 1`);
    }
    expect(text).toContain('carrier_recovery_total{carrier="fedex",from_step="api",to_step="trawl",reason="challenge",outcome="ok"} 1');
    expect(text).toContain('carrier_fallback_total{carrier="fedex",from_step="trawl",to_step="trawl",reason="challenge"} 3');
    expect(text).not.toContain('carrier_recovery_total{carrier="fedex",from_step="none"');
  });

  it('separates retry routes, observed family, dated history and failed residential transport', async () => {
    const record = { carrier: 'fedex', step: 'trawl', attempt: 2, outcome: 'ok', errorType: null,
      durationMs: 2000, fallbackFrom: 'trawl', fallbackReason: 'challenge', fallbackErrorType: 'ChallengeError',
      networkRoute: 'residential', networkFamily: 'unknown', historyAvailable: false } as const;
    metrics.prometheusStepRecorder.step(record);
    metrics.prometheusStepRecorder.step({ ...record, outcome: 'transport' });
    metrics.prometheusStepRecorder.step({ ...record, networkRoute: 'default', networkFamily: 'IPv4' });
    metrics.prometheusStepRecorder.step({ ...record, attempt: 2, fallbackFrom: 'api', historyAvailable: true });
    const text = await scraped();
    expect(text).toContain('fedex_network_attempt_total{attempt="retry",route="residential",outcome="ok",family="unknown",history="no"} 1');
    expect(text).toContain('fedex_network_attempt_total{attempt="retry",route="residential",outcome="transport",family="unknown",history="no"} 1');
    expect(text).toContain('fedex_network_attempt_total{attempt="retry",route="default",outcome="ok",family="ipv4",history="no"} 1');
    expect(text).toContain('fedex_network_attempt_total{attempt="initial",route="residential",outcome="ok",family="unknown",history="yes"} 1');
  });

  it('keeps the datacenter route its own label in both route series and their bytes', async () => {
    const record = { carrier: 'fedex', step: 'trawl', attempt: 2, outcome: 'ok', errorType: null,
      durationMs: 3000, fallbackFrom: 'trawl', fallbackReason: 'challenge', fallbackErrorType: 'ChallengeError',
      networkRoute: 'datacenter', networkAttempt: 'retry', networkFamily: 'unknown', historyAvailable: true, networkBytes: 777 } as const;
    metrics.prometheusStepRecorder.step(record);
    metrics.prometheusStepRecorder.step({ ...record, outcome: 'challenge', historyAvailable: false, networkBytes: 23 });
    const text = await scraped();
    expect(text).toContain('fedex_network_attempt_total{attempt="retry",route="datacenter",outcome="ok",family="unknown",history="yes"} 1');
    expect(text).toContain('fedex_network_attempt_total{attempt="retry",route="datacenter",outcome="challenge",family="unknown",history="no"} 1');
    expect(text).toContain('browser_network_attempt_total{carrier="fedex",attempt="retry",route="datacenter",outcome="ok",family="unknown",partial="no",history="yes",window="none",reason="none"} 1');
    expect(text).toContain('browser_network_bytes_total{carrier="fedex",attempt="retry",route="datacenter"} 800');
  });

  it('compares native residential recoveries with normal recoveries without inferring IP family', async () => {
    const record = { carrier: 'poste-italiane', step: 'browser', attempt: 3, outcome: 'ok', errorType: null,
      durationMs: 2000, fallbackFrom: 'trawl', fallbackReason: 'challenge', fallbackErrorType: 'ChallengeError',
      networkAttempt: 'retry', networkRoute: 'residential', networkFamily: 'unknown', historyAvailable: true, historyPartial: true } as const;
    metrics.prometheusStepRecorder.step(record);
    metrics.prometheusStepRecorder.step({ ...record, networkRoute: 'default', historyAvailable: false, historyPartial: false });
    metrics.prometheusStepRecorder.step({ ...record, outcome: 'transport' });
    const text = await scraped();
    expect(text).toContain('browser_network_attempt_total{carrier="poste-italiane",attempt="retry",route="residential",outcome="ok",family="unknown",partial="yes",history="yes",window="none",reason="none"} 1');
    expect(text).toContain('browser_network_attempt_total{carrier="poste-italiane",attempt="retry",route="default",outcome="ok",family="unknown",partial="no",history="no",window="none",reason="none"} 1');
    expect(text).toContain('browser_network_attempt_total{carrier="poste-italiane",attempt="retry",route="residential",outcome="transport",family="unknown",partial="no",history="no",window="none",reason="none"} 1');
    expect(text).toContain('browser_network_attempt_duration_seconds_count{carrier="poste-italiane",attempt="retry",route="residential",outcome="ok"} 1');
  });

  it('counts a browser window trial by window and failure reason', async () => {
    const record = { carrier: 'royal-mail', step: 'browser', attempt: 1, outcome: 'challenge', errorType: 'ChallengeError',
      durationMs: 9000, fallbackFrom: null, fallbackReason: null, fallbackErrorType: null,
      error: new ChallengeError('Royal Mail', 'refused', { reason: 'edge_refused' }),
      networkAttempt: 'initial', networkRoute: 'default', historyAvailable: false, historyPartial: false, browserWindow: 'headed' } as const;
    metrics.prometheusStepRecorder.step(record);
    const headless = { ...record, outcome: 'ok', errorType: null, error: undefined, historyAvailable: true, browserWindow: 'headless' } as const;
    metrics.prometheusStepRecorder.step(headless);
    const text = await scraped();
    expect(text).toContain('browser_network_attempt_total{carrier="royal-mail",attempt="initial",route="default",outcome="challenge",family="unknown",partial="no",history="no",window="headed",reason="edge_refused"} 1');
    expect(text).toContain('browser_network_attempt_total{carrier="royal-mail",attempt="initial",route="default",outcome="ok",family="unknown",partial="no",history="yes",window="headless",reason="none"} 1');
  });

  it('records steps, fallbacks and lookups with low-cardinality labels', async () => {
    metrics.prometheusStepRecorder.step({
      carrier: 'ups', step: 'direct', attempt: 1, outcome: 'challenge', errorType: 'ChallengeError', durationMs: 250,
      fallbackFrom: null, fallbackReason: null, fallbackErrorType: null,
    });
    metrics.prometheusStepRecorder.step({
      carrier: 'ups', step: 'trawl', attempt: 2, outcome: 'ok', errorType: null, durationMs: 4000,
      fallbackFrom: 'direct', fallbackReason: 'challenge', fallbackErrorType: 'ChallengeError',
    });
    metrics.prometheusStepRecorder.lookup({ carrier: 'ups', finalStep: 'trawl', outcome: 'ok', errorType: null, durationMs: 4300, attempts: 2 });
    metrics.recordStatusMapping('ups', 'wording:delivered');
    metrics.recordStatusMapping('ups', 'carrier_map');
    metrics.recordDetection('high');
    const text = await scraped();
    expect(text).toContain('carrier_step_total{carrier="ups",step="direct",outcome="challenge",error_type="ChallengeError",reason="none"} 1');
    expect(text).toContain('carrier_fallback_total{carrier="ups",from_step="direct",to_step="trawl",reason="challenge"} 1');
    expect(text).toContain('carrier_lookup_total{carrier="ups",final_step="trawl",outcome="ok",attempts="2",reason="none",purpose="tracking"} 1');
    expect(text).toContain('carrier_status_mapping_total{carrier="ups",stage_source="wording"} 1');
    expect(text).toContain('carrier_status_mapping_total{carrier="ups",stage_source="carrier_map"} 1');
    expect(text).toContain('carrier_detection_total{result="high"} 1');
    expect(text).toContain('carrier_step_duration_seconds_bucket{le="0.25",carrier="ups",step="direct",outcome="challenge"} 1');
  });

  it('labels a failure with the reason the scraper gave it, and only a reason code', async () => {
    const refused = new ChallengeError('ZTO', 'ZTO verification did not complete', { reason: 'verification_refused' });
    metrics.prometheusStepRecorder.step({
      carrier: 'zto', step: 'trawl', attempt: 2, outcome: 'challenge', errorType: 'ChallengeError', durationMs: 9000,
      fallbackFrom: 'direct', fallbackReason: 'challenge', fallbackErrorType: 'ChallengeError', error: new Error('wrapped', { cause: refused }),
    });
    metrics.prometheusStepRecorder.lookup({
      carrier: 'zto', finalStep: 'trawl', outcome: 'challenge', errorType: 'ChallengeError', durationMs: 9500, attempts: 2, error: refused,
    });
    metrics.prometheusStepRecorder.step({
      carrier: 'zto', step: 'direct', attempt: 1, outcome: 'challenge', errorType: 'ChallengeError', durationMs: 300,
      fallbackFrom: null, fallbackReason: null, fallbackErrorType: null,
      error: new ChallengeError('ZTO', 'Captcha', { reason: 'Provider wording' }),
    });
    const text = await scraped();
    expect(text).toContain('carrier_step_total{carrier="zto",step="trawl",outcome="challenge",error_type="ChallengeError",reason="verification_refused"} 1');
    expect(text).toContain('carrier_lookup_total{carrier="zto",final_step="trawl",outcome="challenge",attempts="2",reason="verification_refused",purpose="tracking"} 1');
    expect(text).toContain('carrier_step_total{carrier="zto",step="direct",outcome="challenge",error_type="ChallengeError",reason="none"} 1');
    expect(text).not.toContain('Provider wording');
  });

  it('counts an unreadable JD verification without reporting a successful lookup', async () => {
    metrics.prometheusStepRecorder.lookup({ carrier: 'jd-logistics', finalStep: 'trawl', outcome: 'challenge',
      errorType: 'ChallengeError', durationMs: 1000, attempts: 2,
      error: new ChallengeError('JD Logistics', 'Unanswered verification', { reason: 'verification_unreadable' }) });
    expect(await scraped()).toContain('carrier_lookup_total{carrier="jd-logistics",final_step="trawl",outcome="challenge",attempts="2",reason="verification_unreadable",purpose="tracking"} 1');
  });

  it('counts a lookup our own pacing refused as paced, apart from the carrier\'s own refusals', async () => {
    const paced = new RateLimitedError('Correios', 60_000, 'Seven reads in ten minutes', { reason: 'self_paced' });
    const step = { carrier: 'correios-br', step: 'trawl', attempt: 1, outcome: 'rate_limited', errorType: 'RateLimitedError',
      durationMs: 2, fallbackFrom: null, fallbackReason: null, fallbackErrorType: null } as const;
    metrics.prometheusStepRecorder.step({ ...step, error: paced });
    metrics.prometheusStepRecorder.step({ ...step, error: new RateLimitedError('Correios', 60_000) });
    const lookup = { carrier: 'correios-br', finalStep: 'trawl', outcome: 'rate_limited', errorType: 'RateLimitedError',
      durationMs: 2, attempts: 1 } as const;
    metrics.prometheusStepRecorder.lookup({ ...lookup, error: paced });
    metrics.prometheusStepRecorder.lookup({ ...lookup, error: new Error('wrapped', { cause: paced }) });
    metrics.prometheusStepRecorder.lookup({ ...lookup, error: new RateLimitedError('Correios') });
    const text = await scraped();
    expect(text).toContain('carrier_step_total{carrier="correios-br",step="trawl",outcome="paced",error_type="RateLimitedError",reason="self_paced"} 1');
    expect(text).toContain('carrier_step_total{carrier="correios-br",step="trawl",outcome="rate_limited",error_type="RateLimitedError",reason="none"} 1');
    expect(text).toContain('carrier_lookup_total{carrier="correios-br",final_step="trawl",outcome="paced",attempts="1",reason="self_paced",purpose="tracking"} 2');
    expect(text).toContain('carrier_lookup_total{carrier="correios-br",final_step="trawl",outcome="rate_limited",attempts="1",reason="none",purpose="tracking"} 1');
  });

  it('tells a provider with no history yet apart from an indeterminate failure', async () => {
    // A provider's own subclass, as 17TRACK has.
    const empty = new (class SeventeenTrackNoHistoryError extends NoHistoryError {})('17track');
    metrics.prometheusStepRecorder.step({
      carrier: 'india-post', step: 'direct', attempt: 1, outcome: 'indeterminate', errorType: 'SeventeenTrackNoHistoryError',
      durationMs: 300, fallbackFrom: null, fallbackReason: null, fallbackErrorType: null, error: new Error('wrapped', { cause: empty }),
    });
    metrics.prometheusStepRecorder.step({
      carrier: 'india-post', step: 'provider', attempt: 2, outcome: 'indeterminate', errorType: 'IndeterminateError', durationMs: 300,
      fallbackFrom: 'direct', fallbackReason: 'indeterminate', fallbackErrorType: 'SeventeenTrackNoHistoryError', fallbackError: empty,
      error: new IndeterminateError('ship24'),
    });
    metrics.prometheusStepRecorder.lookup({
      carrier: 'india-post', finalStep: 'direct', outcome: 'indeterminate', errorType: 'NoHistoryError', durationMs: 600, attempts: 2,
      error: new NoHistoryError('india-post'),
    });
    const text = await scraped();
    expect(text).toContain('carrier_step_total{carrier="india-post",step="direct",outcome="no_history",error_type="SeventeenTrackNoHistoryError",reason="none"} 1');
    expect(text).toContain('carrier_step_total{carrier="india-post",step="provider",outcome="indeterminate",error_type="IndeterminateError",reason="none"} 1');
    expect(text).toContain('carrier_fallback_total{carrier="india-post",from_step="direct",to_step="provider",reason="no_history"} 1');
    expect(text).toContain('carrier_lookup_total{carrier="india-post",final_step="direct",outcome="no_history",attempts="2",reason="none",purpose="tracking"} 1');
  });

  it('files a carrier whose tracking does not know the item as no history, not as a failure', async () => {
    const unknown = new IndeterminateError('seur', 'Unknown shipment', { reason: 'portal_not_found' });
    expect(metrics.stepOutcome('indeterminate', new Error('wrapped', { cause: unknown }))).toBe('no_history');
    expect(metrics.stepOutcome('indeterminate', new IndeterminateError('ukrposhta', 'Unknown', { reason: 'status_api_not_found' })))
      .toBe('no_history');
    // ORLEN Paczka holding the number without showing its scans.
    expect(metrics.stepOutcome('indeterminate', new IndeterminateError('orlen-paczka', 'No tracking', { reason: 'tracking_withheld' })))
      .toBe('no_history');
    expect(metrics.stepOutcome('indeterminate', new IndeterminateError('seur', 'Outage page', { reason: 'maintenance_page' })))
      .toBe('indeterminate');
    expect(metrics.stepOutcome('indeterminate', new IndeterminateError('seur'))).toBe('indeterminate');
    // DPD Germany placing the parcel with DPD France, which the next step asks.
    expect(metrics.stepOutcome('indeterminate', new IndeterminateError('DPD Germany', 'Activity abroad', { reason: 'other_country' })))
      .toBe('handed_off');
    // JD Logistics saying nothing without the phone's last digits, which only the reader has.
    expect(metrics.stepOutcome('indeterminate', new IndeterminateError('jd-logistics', 'Digits first', { reason: 'phone_required' })))
      .toBe('input_required');
    metrics.prometheusStepRecorder.step({
      carrier: 'seur', step: 'direct', attempt: 1, outcome: 'indeterminate', errorType: 'IndeterminateError', durationMs: 200,
      fallbackFrom: null, fallbackReason: null, fallbackErrorType: null, error: unknown,
    });
    const text = await scraped();
    expect(text).toContain('carrier_step_total{carrier="seur",step="direct",outcome="no_history",error_type="IndeterminateError",reason="portal_not_found"} 1');
  });

  it('serves what another bundled copy of the module recorded', async () => {
    // Next evaluates this module once per bundle: the scheduled sync records in
    // the instrumentation copy while the scrape endpoint reads its own copy.
    vi.resetModules();
    const recording = await import('./metrics');
    vi.resetModules();
    const scraping = await import('./metrics');
    expect(scraping.prometheusStepRecorder).not.toBe(recording.prometheusStepRecorder);

    recording.prometheusStepRecorder.lookup({ carrier: 'dpd', finalStep: 'direct', outcome: 'ok', errorType: null, durationMs: 400, attempts: 1 });
    recording.recordStatusMapping('dpd', 'none');
    const text = await scraped(scraping);
    expect(text).toContain('carrier_lookup_total{carrier="dpd",final_step="direct",outcome="ok",attempts="1",reason="none",purpose="tracking"} 1');
    expect(text).toContain('carrier_status_mapping_total{carrier="dpd",stage_source="none"} 1');
    expect(scraping.registry).toBe(recording.registry);
  });

  it('records residential retry bandwidth and keeps its route distinct from default', async () => {
    const base = { carrier: 'fedex', step: 'trawl', outcome: 'ok' as const, errorType: null,
      durationMs: 1200, attempt: 2, fallbackFrom: 'trawl', fallbackReason: 'challenge' as const, fallbackErrorType: 'ChallengeError', networkRoute: 'residential' as const,
      networkAttempt: 'retry' as const, networkFamily: 'unknown' as const, historyAvailable: true };
    const observed = { ...base, networkBytes: 12345 }, invalid = { ...base, networkBytes: -1 };
    metrics.prometheusStepRecorder.step(observed);
    metrics.prometheusStepRecorder.step(invalid);
    const text = await scraped();
    expect(text).toContain('browser_network_bytes_total{carrier="fedex",attempt="retry",route="residential"} 12345');
    expect(text).toContain('fedex_network_attempt_total{attempt="retry",route="residential",outcome="ok",family="unknown",history="yes"} 2');
  });

  it('counts who served each refresh, so provider use on a carrier with its own adapter is visible', async () => {
    expect(metrics.refreshSource('la-poste', 'la-poste')).toBe('adapter');
    expect(metrics.refreshSource('la-poste', 'unknown')).toBe('provider');
    expect(metrics.refreshSource('unknown', 'unknown')).toBe('provider');
    expect(metrics.refreshSource('dhl', 'swiss-post')).toBe('other_adapter');
    expect(metrics.refreshSource('dhl', null)).toBe('none');
    metrics.recordRefresh('la-poste', 'la-poste', 'updated');
    metrics.recordRefresh('la-poste', 'la-poste', 'updated');
    metrics.recordRefresh('la-poste', 'unknown', 'updated');
    metrics.recordRefresh('la-poste', null, 'error');
    const text = await scraped();
    expect(text).toContain('carrier_refresh_total{carrier="la-poste",served_by="adapter",outcome="updated"} 2');
    expect(text).toContain('carrier_refresh_total{carrier="la-poste",served_by="provider",outcome="updated"} 1');
    expect(text).toContain('carrier_refresh_total{carrier="la-poste",served_by="none",outcome="error"} 1');
  });

  it('counts review signals by code and catalog ids, never by a name a provider gave', async () => {
    metrics.recordRoutingSignal('carrier_coverage_discovered', 'unknown', 'Example Parcel Co');
    metrics.recordRoutingSignal('direct_support_opportunity', 'unknown', 'example-post');
    metrics.recordSyncAnomaly('dpd', 'progress_disappeared');
    metrics.recordHealthIncident('provider', '17TRACK', 'recovered');
    const text = await scraped();
    expect(text).toContain('tracking_routing_signal_total{signal="carrier_coverage_discovered",carrier="unknown",subject="uncatalogued"} 1');
    expect(text).toContain('tracking_routing_signal_total{signal="direct_support_opportunity",carrier="unknown",subject="example-post"} 1');
    expect(text).not.toContain('Example Parcel Co');
    expect(text).toContain('tracking_sync_anomaly_total{carrier="dpd",anomaly="progress_disappeared"} 1');
    expect(text).toContain('tracking_health_incident_total{kind="provider",subject="17TRACK",state="recovered"} 1');
  });

  it('counts an account\'s push batches by app and the transport they went by', async () => {
    metrics.recordAccountPushSent('failed', 'unifiedpush');
    metrics.recordAccountPushSent('sent', 'fcm');
    metrics.recordAccountPushSent('sent', 'apns');
    metrics.recordAccountPushSent('skipped', 'webpush');
    const text = await scraped();
    expect(text).toContain('account_push_sent_total{outcome="failed",app="android",transport="unifiedpush"} 1');
    expect(text).toContain('account_push_sent_total{outcome="sent",app="android",transport="fcm"} 1');
    expect(text).toContain('account_push_sent_total{outcome="sent",app="ios",transport="apns"} 1');
    expect(text).toContain('account_push_sent_total{outcome="skipped",app="web",transport="webpush"} 1');
  });

  it('adds up what each proxy tunnel carried by routed host, ignoring a count that is not one', async () => {
    metrics.recordTrackingProxyBytes('tracking.example', 21000);
    metrics.recordTrackingProxyBytes('tracking.example', 4000);
    metrics.recordTrackingProxyBytes('tracking.example', -1);
    metrics.recordTrackingProxyBytes('tracking.example', Number.NaN);
    expect(await scraped()).toContain('tracking_proxy_bytes_total{host="tracking.example"} 25000');
  });

  it('counts scheduled runs that gave way by whose check went ahead, both from 0', async () => {
    expect(await metrics.metricsText()).toContain('scheduled_sync_gave_way_total{to="lookup"} 0');
    metrics.recordScheduledRunGaveWay('lookup');
    metrics.recordScheduledRunGaveWay('lookup');
    const text = await scraped();
    expect(text).toContain('scheduled_sync_gave_way_total{to="lookup"} 2');
    expect(text).toContain('scheduled_sync_gave_way_total{to="account"} 0');
  });

  it('reads the sync worker queue once per scrape, and shows nothing of a read that fails', async () => {
    const queue = {
      account: { queued: 0, oldestSeconds: 0 },
      lookup: { queued: 3, oldestSeconds: 412 },
      scheduled: { queued: 1, oldestSeconds: 30 },
      release: { queued: 0, oldestSeconds: 0 },
    };
    const read = vi.fn().mockResolvedValueOnce(queue).mockRejectedValueOnce(new Error('unreachable'));
    metrics.readSyncQueueWith(read);
    let text = await metrics.metricsText();
    expect(read).toHaveBeenCalledTimes(1);
    expect(text).toContain('sync_jobs_queued{kind="lookup"} 3');
    expect(text).toContain('sync_jobs_queued{kind="account"} 0');
    expect(text).toContain('sync_jobs_oldest_wait_seconds{kind="lookup"} 412');
    expect(text).toContain('sync_jobs_oldest_wait_seconds{kind="scheduled"} 30');
    text = await metrics.metricsText();
    expect(read).toHaveBeenCalledTimes(2);
    expect(text).not.toContain('sync_jobs_queued{');
    expect(text).not.toContain('sync_jobs_oldest_wait_seconds{');
    metrics.readSyncQueueWith(null);
  });

  it('shows the scheduled run backlog of each kind, its longest wait in seconds', async () => {
    metrics.recordScheduledBacklog('lookup', 42, 3 * 60 * 60_000 + 29_600);
    metrics.recordScheduledBacklog('account', 0, 0);
    const text = await metrics.metricsText();
    expect(text).toContain('scheduled_sync_due{kind="lookup"} 42');
    expect(text).toContain('scheduled_sync_overdue_seconds{kind="lookup"} 10830');
    expect(text).toContain('scheduled_sync_overdue_seconds{kind="account"} 0');
    // A server's first run knows how many are due, not since when.
    metrics.recordScheduledBacklog('account', 7, null);
    const first = await metrics.metricsText();
    expect(first).toContain('scheduled_sync_due{kind="account"} 7');
    expect(first).not.toContain('scheduled_sync_overdue_seconds{kind="account"}');
    metrics.recordScheduledBacklog('account', 0, 0);
    // A run that could not list the lookups knows nothing of them.
    metrics.recordScheduledBacklog('lookup', null);
    const unknown = await metrics.metricsText();
    expect(unknown).not.toContain('scheduled_sync_due{kind="lookup"}');
    expect(unknown).not.toContain('scheduled_sync_overdue_seconds{kind="lookup"}');
    expect(unknown).toContain('scheduled_sync_due{kind="account"} 0');
  });

  it('shows how long the parcels a carrier\'s limits held back have waited, by carrier, and nothing once none has', async () => {
    metrics.recordScheduledHeldBack(new Map([['correios-br', 81 * 60_000]]));
    expect(await metrics.metricsText()).toContain('scheduled_sync_held_overdue_seconds{carrier="correios-br"} 4860');
    metrics.recordScheduledHeldBack(new Map());
    expect(await metrics.metricsText()).not.toContain('scheduled_sync_held_overdue_seconds{');
    // A run that could not list the followed lookups knows no carrier's.
    metrics.recordScheduledHeldBack(new Map([['correios-br', 60_000]]));
    metrics.recordScheduledHeldBack(null);
    expect(await metrics.metricsText()).not.toContain('scheduled_sync_held_overdue_seconds{');
  });

  it('shows the parcels the scheduled run stopped checking of each kind, and none for a kind it could not list', async () => {
    metrics.recordChecksStopped('account', 12);
    metrics.recordChecksStopped('lookup', 3);
    expect(await metrics.metricsText()).toContain('scheduled_checks_stopped{kind="account"} 12');
    metrics.recordChecksStopped('lookup', null);
    const text = await metrics.metricsText();
    expect(text).not.toContain('scheduled_checks_stopped{kind="lookup"}');
    expect(text).toContain('scheduled_checks_stopped{kind="account"} 12');
    // The backlog of the same kind stays.
    metrics.recordScheduledBacklog('account', 4, 0);
    metrics.recordChecksStopped('account', null);
    expect(await metrics.metricsText()).toContain('scheduled_sync_due{kind="account"} 4');
  });

  it('shows no backlog for a kind no scheduled run has read for 15 minutes', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      metrics.recordScheduledBacklog('account', 3, 60_000);
      vi.advanceTimersByTime(14 * 60_000);
      metrics.recordScheduledBacklog('lookup', 5, 120_000);
      metrics.recordScheduledHeldBack(new Map([['correios-br', 60_000]]));
      expect(await metrics.metricsText()).toContain('scheduled_sync_due{kind="account"} 3');
      vi.advanceTimersByTime(60_000);
      const stale = await metrics.metricsText();
      expect(stale).not.toContain('scheduled_sync_due{kind="account"}');
      expect(stale).not.toContain('scheduled_sync_overdue_seconds{kind="account"}');
      expect(stale).toContain('scheduled_sync_due{kind="lookup"} 5');
      metrics.recordScheduledBacklog('account', 1, 0);
      expect(await metrics.metricsText()).toContain('scheduled_sync_due{kind="account"} 1');
      expect(await metrics.metricsText()).toContain('scheduled_sync_held_overdue_seconds{carrier="correios-br"} 60');
      vi.advanceTimersByTime(14 * 60_000);
      expect(await metrics.metricsText()).not.toContain('scheduled_sync_held_overdue_seconds{');
    } finally {
      vi.useRealTimers();
    }
  });

  it('labels a lookup with the attempts it took, capped to keep the label set small', async () => {
    metrics.prometheusStepRecorder.lookup({ carrier: 'la-poste', finalStep: 'retry', outcome: 'ok', errorType: null, durationMs: 3200, attempts: 3 });
    metrics.prometheusStepRecorder.lookup({ carrier: 'la-poste', finalStep: 'retry', outcome: 'challenge', errorType: 'UpstreamHttpError', durationMs: 6000, attempts: 40 });
    const text = await scraped();
    expect(text).toContain('carrier_lookup_total{carrier="la-poste",final_step="retry",outcome="ok",attempts="3",reason="none",purpose="tracking"} 1');
    expect(text).toContain('carrier_lookup_total{carrier="la-poste",final_step="retry",outcome="challenge",attempts="9",reason="none",purpose="tracking"} 1');
  });

  it('shows a new series at 0 before counting it, so a restart cannot hide its first update', async () => {
    // Prometheus's increase() needs a sample before the first update: a series
    // that first appears already at 1 counts nothing, after every deploy.
    const series = 'carrier_refresh_total{carrier="bpost",served_by="adapter",outcome="updated"}';
    const duration = 'carrier_step_duration_seconds_count{carrier="bpost",step="direct",outcome="ok"}';
    metrics.recordRefresh('bpost', 'bpost', 'updated');
    metrics.recordRefresh('bpost', 'bpost', 'updated');
    metrics.prometheusStepRecorder.step({ carrier: 'bpost', step: 'direct', attempt: 1, outcome: 'ok', errorType: null,
      durationMs: 300, fallbackFrom: null, fallbackReason: null, fallbackErrorType: null });
    const first = await metrics.metricsText();
    expect(first).toContain(`${series} 0`);
    expect(first).toContain(`${duration} 0`);
    const second = await metrics.metricsText();
    expect(second).toContain(`${series} 2`);
    expect(second).toContain(`${duration} 1`);
    // Once shown, a series counts at once.
    metrics.recordRefresh('bpost', 'bpost', 'updated');
    expect(await metrics.metricsText()).toContain(`${series} 3`);
  });

  it('counts lookups, link reads, kept and forgotten parcels by outcome only', async () => {
    metrics.recordPublicLookup('created');
    metrics.recordPublicLookup('created');
    metrics.recordPublicLookup('limited_daily');
    metrics.recordPublicDetection('asked');
    metrics.recordPublicDetection('limited_global');
    metrics.recordPublicParcelRead('ok');
    metrics.recordPublicParcelRead('not_found');
    metrics.recordParcelClaim('kept');
    metrics.recordParcelClaim('unavailable');
    metrics.recordParcelsForgotten('asked', { links: 1, packages: 1 });
    metrics.recordParcelsForgotten('expired', { links: 4, packages: 0 });
    const text = await scraped();
    expect(text).toContain('public_lookup_total{outcome="created"} 2');
    expect(text).toContain('public_lookup_total{outcome="limited_daily"} 1');
    expect(text).toContain('public_detection_total{outcome="asked"} 1');
    expect(text).toContain('public_detection_total{outcome="limited_global"} 1');
    expect(text).toContain('public_parcel_read_total{outcome="ok"} 1');
    expect(text).toContain('public_parcel_read_total{outcome="not_found"} 1');
    expect(text).toContain('parcel_claim_total{outcome="kept"} 1');
    expect(text).toContain('parcel_claim_total{outcome="unavailable"} 1');
    expect(text).toContain('parcel_forgotten_total{kind="link",reason="asked"} 1');
    expect(text).toContain('parcel_forgotten_total{kind="package",reason="asked"} 1');
    expect(text).toContain('parcel_forgotten_total{kind="link",reason="expired"} 4');
    // Nothing was forgotten, so no series appears for it.
    expect(text).not.toContain('parcel_forgotten_total{kind="package",reason="expired"}');
  });

  it('counts App Attest checks by kind, outcome and reason, and lookups by the proof they came with and who sent them', async () => {
    metrics.recordNativeVerification('attestation', 'rejected', 'environment', 'apple');
    metrics.recordNativeVerification('account_lookup', 'missing', 'legacy', 'apple');
    metrics.recordNativeVerification('account_lookup', 'missing', 'legacy', 'apple');
    metrics.recordLookupProof('lookup', 'app_attest');
    metrics.recordLookupProof('detection', 'turnstile');
    metrics.recordLookupProof('lookup', 'refused', 'linux_chrome');
    const text = await scraped();
    expect(text).toContain('native_verification_total{kind="attestation",outcome="rejected",reason="environment",platform="apple"} 1');
    expect(text).toContain('native_verification_total{kind="account_lookup",outcome="missing",reason="legacy",platform="apple"} 2');
    expect(text).toContain('lookup_proof_total{kind="lookup",proof="app_attest",client="other"} 1');
    expect(text).toContain('lookup_proof_total{kind="detection",proof="turnstile",client="other"} 1');
    expect(text).toContain('lookup_proof_total{kind="lookup",proof="refused",client="linux_chrome"} 1');
  });

  it('counts assistant tool calls by the kind of assistant, the tool and how each ended', async () => {
    metrics.recordAssistantToolCall('claude', 'add_parcels', 'ok');
    metrics.recordAssistantToolCall('claude', 'add_parcels', 'ok');
    metrics.recordAssistantToolCall('home_assistant', 'api_parcels', 'scope');
    metrics.recordAssistantToolCall('chatgpt', 'find_carriers', 'empty');
    metrics.recordAssistantToolCall('chatgpt', 'find_carriers', 'invalid');
    const text = await scraped();
    expect(text).toContain('assistant_tool_calls_total{assistant="claude",tool="add_parcels",outcome="ok"} 2');
    expect(text).toContain('assistant_tool_calls_total{assistant="home_assistant",tool="api_parcels",outcome="scope"} 1');
    expect(text).toContain('assistant_tool_calls_total{assistant="chatgpt",tool="find_carriers",outcome="empty"} 1');
    expect(text).toContain('assistant_tool_calls_total{assistant="chatgpt",tool="find_carriers",outcome="invalid"} 1');
  });

  it('counts delivery emails by how they ended and why, and nothing else', async () => {
    metrics.recordDeliveryEmail('sent', 'none');
    metrics.recordDeliveryEmail('sent', 'none');
    metrics.recordDeliveryEmail('failed', 'smtp');
    metrics.recordDeliveryEmail('skipped', 'no_address');
    metrics.recordDeliveryEmail('skipped', 'account_cap', 3);
    metrics.recordDeliveryEmail('skipped', 'service_cap', 0);
    const text = await scraped();
    expect(text).toContain('delivery_email_total{outcome="sent",reason="none"} 2');
    expect(text).toContain('delivery_email_total{outcome="failed",reason="smtp"} 1');
    expect(text).toContain('delivery_email_total{outcome="skipped",reason="no_address"} 1');
    expect(text).toContain('delivery_email_total{outcome="skipped",reason="account_cap"} 3');
    // Nothing was skipped for everyone's allowance, so no series appears for it.
    expect(text).not.toContain('reason="service_cap"');
    const series = text.split('\n').filter((line) => line.startsWith('delivery_email_total{'));
    expect(series.every((line) => /^delivery_email_total\{outcome="[a-z]+",reason="[a-z_]+"\} \d+$/.test(line))).toBe(true);
  });

  it('counts delivery emails sent by how they name the parcel\'s shop', async () => {
    metrics.recordDeliveryEmailShop('delivered', 'line');
    metrics.recordDeliveryEmailShop('delivered', 'line');
    metrics.recordDeliveryEmailShop('ready_for_pickup', 'title');
    const text = await scraped();
    expect(text).toContain('delivery_email_shop_total{stage="delivered",shop="line"} 2');
    expect(text).toContain('delivery_email_shop_total{stage="ready_for_pickup",shop="title"} 1');
  });

  it('counts emails received at forwarding addresses by how they ended and why', async () => {
    metrics.recordInboundEmail('added', 'carrier');
    metrics.recordInboundEmail('added', 'carrier');
    metrics.recordInboundEmail('ignored', 'subject');
    metrics.recordInboundEmail('confirmation', 'icloud');
    const text = await scraped();
    expect(text).toContain('inbound_email_total{ending="added",reason="carrier"} 2');
    expect(text).toContain('inbound_email_total{ending="ignored",reason="subject"} 1');
    expect(text).toContain('inbound_email_total{ending="confirmation",reason="icloud"} 1');
  });

  it('counts emails whose links were followed on after one named a parcel, by whether another parcel came', async () => {
    metrics.recordInboundEmailNextLink('added');
    metrics.recordInboundEmailNextLink('none');
    metrics.recordInboundEmailNextLink('added');
    const text = await scraped();
    expect(text).toContain('inbound_email_next_link_total{outcome="added"} 2');
    expect(text).toContain('inbound_email_next_link_total{outcome="none"} 1');
  });

  it('counts mailing-tool links followed, in order confirmations and other emails', async () => {
    metrics.recordInboundEmailRedirectLinks('followed', 2);
    metrics.recordInboundEmailRedirectLinks('followed_order_confirmation', 1);
    metrics.recordInboundEmailRedirectLinks('followed', 1);
    const text = await scraped();
    expect(text).toContain('inbound_email_redirect_link_total{outcome="followed"} 3');
    expect(text).toContain('inbound_email_redirect_link_total{outcome="followed_order_confirmation"} 1');
  });

  it('counts Airmee short links in emails, read or not', async () => {
    metrics.recordInboundEmailAirmeeShortLink('read');
    metrics.recordInboundEmailAirmeeShortLink('read');
    metrics.recordInboundEmailAirmeeShortLink('unread');
    const text = await scraped();
    expect(text).toContain('inbound_email_airmee_short_link_total{outcome="read"} 2');
    expect(text).toContain('inbound_email_airmee_short_link_total{outcome="unread"} 1');
  });

  it('counts emails whose hidden ParcelDelivery data was there, and what it filled', async () => {
    metrics.recordInboundEmailParcelDelivery('present');
    metrics.recordInboundEmailParcelDelivery('present');
    metrics.recordInboundEmailParcelDelivery('order');
    const text = await scraped();
    expect(text).toContain('inbound_email_parcel_delivery_total{use="present"} 2');
    expect(text).toContain('inbound_email_parcel_delivery_total{use="order"} 1');
  });

  it('counts shop links read by platform, what brought them and outcome', async () => {
    metrics.recordShopLink('shopify', 'email', 'no_tracking_yet');
    metrics.recordShopLink('shopify', 'wait', 'resolved');
    metrics.recordShopLink('shopify', 'wait', 'resolved');
    const text = await scraped();
    expect(text).toContain('shop_link_total{platform="shopify",via="email",outcome="no_tracking_yet"} 1');
    expect(text).toContain('shop_link_total{platform="shopify",via="wait",outcome="resolved"} 2');
  });

  it('counts emails\' doubtful codes by the ladder\'s row, outcome and reason', async () => {
    metrics.recordInboundEmailShortCode({ row: '3', outcome: 'added', reason: 'tracking_label' });
    metrics.recordInboundEmailShortCode({ row: '0', outcome: 'refused', reason: 'several' });
    metrics.recordInboundEmailShortCode({ row: '3', outcome: 'added', reason: 'tracking_label' });
    const text = await scraped();
    expect(text).toContain('inbound_email_short_code_total{row="3",outcome="added",reason="tracking_label"} 2');
    expect(text).toContain('inbound_email_short_code_total{row="0",outcome="refused",reason="several"} 1');
  });

  it('counts what became of parcels an email added from a doubtful code', async () => {
    metrics.recordEmailDoubtfulParcel('added');
    metrics.recordEmailDoubtfulParcel('added');
    metrics.recordEmailDoubtfulParcel('put_away', 3);
    metrics.recordEmailDoubtfulParcel('put_away', 0);
    const text = await scraped();
    expect(text).toContain('email_doubtful_parcel_total{event="added"} 2');
    expect(text).toContain('email_doubtful_parcel_total{event="put_away"} 3');
  });

  it('counts provider postcode requests by provider and step', async () => {
    metrics.recordProviderInput('17TRACK', 'asked');
    metrics.recordProviderInput('17TRACK', 'supplied');
    metrics.recordProviderInput('17TRACK', 'history');
    const text = await scraped();
    expect(text).toContain('provider_input_total{provider="17TRACK",step="asked"} 1');
    expect(text).toContain('provider_input_total{provider="17TRACK",step="supplied"} 1');
    expect(text).toContain('provider_input_total{provider="17TRACK",step="history"} 1');
  });

  it('counts checksum rejections by carrier and detection rule only', async () => {
    metrics.recordChecksumRejection('yamato', 'yamato-1');
    metrics.recordChecksumRejection('yamato', 'yamato-1');
    metrics.recordChecksumRejection('fedex', 'fedex-1');
    const text = await scraped();
    expect(text).toContain('carrier_checksum_rejection_total{carrier="yamato",rule="yamato-1"} 2');
    expect(text).toContain('carrier_checksum_rejection_total{carrier="fedex",rule="fedex-1"} 1');
    // Sentry gets the same two ids, in a trace of its own.
    sentry.initialized = true;
    metrics.recordChecksumRejection('fedex', 'fedex-1');
    sentry.initialized = false;
    expect(sentry.count.mock.calls).toEqual([['tracking.checksum_rejection', 1, { attributes: { carrier: 'fedex', rule: 'fedex-1' } }]]);
    expect(sentry.newTraces).toBe(1);
  });

  it('counts typo candidates by checksum, carrier, origin and first check only', async () => {
    metrics.recordTypoCandidate('s10', 'la-poste', 'lookup', 'unanswered');
    metrics.recordTypoCandidate('s10', 'la-poste', 'lookup', 'unanswered');
    metrics.recordTypoCandidate('s10', 'dhl', 'lookup', 'answered');
    metrics.recordTypoCandidate('ups', 'ups', 'account', 'unanswered');
    const text = await scraped();
    expect(text).toContain('typo_candidate_total{checksum="s10",carrier="la-poste",origin="lookup",first_check="unanswered"} 2');
    expect(text).toContain('typo_candidate_total{checksum="s10",carrier="dhl",origin="lookup",first_check="answered"} 1');
    expect(text).toContain('typo_candidate_total{checksum="ups",carrier="ups",origin="account",first_check="unanswered"} 1');
    sentry.initialized = true;
    sentry.count.mockClear();
    sentry.newTraces = 0;
    metrics.recordTypoCandidate('s10', 'swiss-post', 'account', 'answered');
    sentry.initialized = false;
    expect(sentry.count.mock.calls).toEqual([['tracking.typo_candidate', 1, { attributes: { checksum: 's10', carrier: 'swiss-post', origin: 'account', first_check: 'answered' } }]]);
    expect(sentry.newTraces).toBe(1);
  });

  it('counts DPD app sessions by outcome and what began them', async () => {
    metrics.recordDpdAppSession('opened', 'refused');
    metrics.recordDpdAppSession('opened', 'refused');
    metrics.recordDpdAppSession('failed', 'lookup');
    const text = await scraped();
    expect(text).toContain('dpd_app_session_total{outcome="opened",trigger="refused"} 2');
    expect(text).toContain('dpd_app_session_total{outcome="failed",trigger="lookup"} 1');
  });

  it('serves yesterday\'s lookups and detections per client as gauges', async () => {
    metrics.recordPublicLookupUsage({ buckets: 40, p50: 2, p90: 9, max: 15, detection: { buckets: 31, p50: 3, p90: 12, max: 60 } });
    let text = await metrics.metricsText();
    expect(text).toContain('public_lookup_clients 40');
    expect(text).toContain('public_lookups_per_client{stat="p50"} 2');
    expect(text).toContain('public_lookups_per_client{stat="p90"} 9');
    expect(text).toContain('public_lookups_per_client{stat="max"} 15');
    expect(text).toContain('public_detection_clients 31');
    expect(text).toContain('public_detections_per_client{stat="p90"} 12');
    expect(text).toContain('public_detections_per_client{stat="max"} 60');
    // The next day's summary replaces it.
    metrics.recordPublicLookupUsage({ buckets: 3, p50: 1, p90: 1, max: 1, detection: { buckets: 0, p50: 0, p90: 0, max: 0 } });
    text = await metrics.metricsText();
    expect(text).toContain('public_lookup_clients 3');
    expect(text).toContain('public_lookups_per_client{stat="max"} 1');
    expect(text).toContain('public_detection_clients 0');
  });

  it('only exposes the endpoint with a reasonably long token', () => {
    expect(metrics.metricsToken({})).toBeNull();
    expect(metrics.metricsToken({ METRICS_TOKEN: 'short' })).toBeNull();
    expect(metrics.metricsToken({ METRICS_TOKEN: ' a-token-of-sixteen-chars ' })).toBe('a-token-of-sixteen-chars');
  });
});
