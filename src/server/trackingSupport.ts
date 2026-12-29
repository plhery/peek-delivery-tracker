import 'server-only';

import { randomUUID } from 'node:crypto';
import { CARRIER_DEFINITIONS, recognitionCandidates, type CarrierId, type CarrierResult } from 'universal-parcel-scraper';
import { DateTime } from 'luxon';
import { latestResultTime, resultTimezone } from 'universal-parcel-scraper/app';
import type { ApiCarrierDetectionResponse, ApiCarrierId } from '../generated/apiContract';
import { detectCarrierMatch, isPickupCode, normalizeTrackingNumber } from '../lib/carriers';
import { unansweredShape } from '../peek/lookup/reading';
import { spanishPersonalId } from './cpfNumbers';
import { directHistoryNumber } from './directLocalHistory';
import { newestScanDay } from './eventIdentity';
import { captureOperationalError, errorType, logOperationalEvent } from './observability';
import type { SupabaseServiceClient } from './supabase';
import { directCarrier, hasRoutingProgress } from './trackingRouting';
import type { JsonObject } from './types';

/** Carriers detection offers under another id: the Add check promotes an Amazon Logistics number Amazon Shipping tracks (carrierDetection.ts). */
const DETECTED_AS: Readonly<Record<string, string>> = { 'amazon-shipping': 'amazon-logistics' };

/**
 * Carriers with no tracker of their own that an adapter could read, so none is due and the universal providers answer
 * their numbers: the tracking box on TipTop's site posts to ChinaParcels' universal tracker (https://www.tiptop56.com),
 * Juxi Express has no tracking page left, and StarinTlship's opens a tracker that answers no request.
 */
const NO_TRACKER: ReadonlySet<string> = new Set(['juxi-express', 'starintlship', 'tiptop']);

/**
 * Whether a number nobody answered for is a shop's order number, or an order reference no shop is named for, filed under
 * no carrier or under the shop itself (AliExpress is a carrier too): no carrier issues it, and its parcel says where the
 * tracking number is (`unansweredParcelShape`). Filed under another carrier, its shape counts like any other.
 */
export function unansweredOrderNumber(trackingNumber: string, configuredCarrier: string, answeredBy: string | null = null): boolean {
  if (answeredBy) return false;
  const shape = unansweredShape(normalizeTrackingNumber(trackingNumber));
  if (shape?.kind === 'orderReference') return configuredCarrier === 'unknown';
  return shape?.kind === 'order' && (configuredCarrier === 'unknown' || configuredCarrier === shape.shop);
}

/**
 * Whether a number is four or five digits and nothing else, filed under no carrier and answered for by none: no
 * carrier's detection claims so short a number, so it leaves no shape to learn. Under a carrier picked by hand it is
 * that carrier's number, and counts like any other.
 */
export function unansweredShortNumber(trackingNumber: string, configuredCarrier: string, answeredBy: string | null = null): boolean {
  return !answeredBy && configuredCarrier === 'unknown' && /^\d{4,5}$/.test(normalizeTrackingNumber(trackingNumber));
}

/**
 * Capture a detection gap before a successful provider can hide it.
 * `answeredBy` is the carrier that tracked this number directly: the parcel's
 * own carrier, or the local carrier its origin handed the parcel to. Either
 * way the number is where it belongs, whatever its shape suggests.
 */
export function trackingSupportContext(trackingNumber: string, configuredCarrier: string, answeredBy: string | null = null): JsonObject {
  const number = trackingNumber.replace(/[\s.-]/g, '').toUpperCase();
  const detection = detectCarrierMatch(number);
  const reasons: string[] = [];
  const offered = (carrier: string) => detection.candidates.some((candidate) => candidate === (DETECTED_AS[carrier] ?? carrier));
  if (detection.carrier === 'unknown') {
    // A shape several carriers issue leaves no gap once the filed one, among them, tracked the number. While detection
    // offers only other carriers, the gap stays open even though the filed carrier tracked it: detection has its shape
    // to learn.
    // Six digits filed under no carrier are a pickup code, not a shape detection misses: the apps ask for the
    // parcel's tracking number instead. Nor is the token of the link that opens a parcel, an Amazon order's, which
    // its carrier takes from that link rather than from a label. Nor is a Spanish DNI or NIE, a person's id that no
    // carrier issues (spanishPersonalId).
    if (!detection.candidates.length) {
      const linkToken = CARRIER_DEFINITIONS[configuredCarrier as CarrierId]?.tracking.linkToken === true;
      if (!linkToken && (configuredCarrier !== 'unknown' || !isPickupCode(number)) && !spanishPersonalId(number)) reasons.push('unknown_shape');
    } else if (answeredBy !== configuredCarrier || !offered(configuredCarrier)) reasons.push('ambiguous_shape');
  } else if (detection.carrier === 'intl-post' && answeredBy !== configuredCarrier) {
    // An S10 number detection leaves to international post is where it belongs once the carrier it is filed under
    // tracked it, whether the post its suffix names or a courier that carries such numbers (Matkahuolto).
    reasons.push('generic_postal');
  }
  // A link-only carrier has no adapter by design: Peek reads its parcels from the shop's link (Amazon's own delivery
  // through the order's), so none is due. Nor is one for a carrier without a tracker (`NO_TRACKER`).
  if (!['unknown', 'intl-post'].includes(configuredCarrier) && !directCarrier(configuredCarrier) && !NO_TRACKER.has(configuredCarrier)
    && CARRIER_DEFINITIONS[configuredCarrier as CarrierId]?.tracking.mode !== 'link-only') {
    reasons.push('no_direct_adapter');
  }
  if (!['unknown', 'intl-post'].includes(configuredCarrier)
    && detection.carrier !== 'intl-post' && detection.candidates.length
    && !offered(configuredCarrier) && answeredBy !== configuredCarrier && !(answeredBy && offered(answeredBy))) {
    reasons.push('carrier_mismatch');
  }
  return {
    tracking_number: number,
    configured_carrier: configuredCarrier,
    detection_carrier: detection.carrier,
    detection_confidence: detection.confidence,
    detection_candidates: detection.candidates.slice(0, 32),
    // An order number leaves detection nothing to learn, whatever carriers its digits fit, nor do four or five digits.
    reasons: unansweredOrderNumber(number, configuredCarrier, answeredBy) || unansweredShortNumber(number, configuredCarrier, answeredBy)
      ? [] : reasons,
    ...(process.env.IMAGE_COMMIT ? { app_version: process.env.IMAGE_COMMIT.slice(0, 100) } : {}),
  };
}

/** Whether detection offers `carrier` among the carriers the context's shape fits. */
export function detectionOffers(context: JsonObject, carrier: string): boolean {
  return Array.isArray(context.detection_candidates) && context.detection_candidates.includes(DETECTED_AS[carrier] ?? carrier);
}

/** Reasons a check settles at its end, from the carrier it filed the parcel under and the one that confirmed the number. */
const GAP_REASONS = new Set(['ambiguous_shape', 'generic_postal']);

/**
 * The context a check records when it begins. Whether a shape several carriers issue, or an S10 number detection
 * leaves to international post, leaves a gap depends on the check's answer, and so does a carrier the shape does not
 * fit (`carrier_mismatch`): a destination post filed for an S10 item that its own post confirms is where it belongs.
 * Those reasons wait for its end (`trackingSupportGap`): a check whose carrier confirms the number opens no case. An
 * open case keeps the reason until a check ends: one cut short never does.
 */
export function trackingSupportStart(trackingNumber: string, configuredCarrier: string, answeredBy: string | null = null): JsonObject {
  const context = trackingSupportContext(trackingNumber, configuredCarrier, answeredBy);
  context.reasons = (context.reasons as string[]).filter((reason) => !GAP_REASONS.has(reason) && reason !== 'carrier_mismatch');
  return context;
}

/**
 * The ambiguous shape or generic postal number a check leaves, and a filed carrier the shape does not fit that nothing
 * confirmed (`support_carrier_mismatch`), from the carrier it filed the parcel under and the one that confirmed the
 * number. When a carrier that could have settled it failed its lookup in the check (`failed`: rate
 * limited or down), the gap is undecided: such a check opens no case for it, the outage being health monitoring's, and
 * a case already open keeps it. An S10 number is the filed carrier's to confirm; a shape several carriers issue, the
 * filed one's if the shape fits it, or else any carrier it fits.
 */
export function trackingSupportGap(
  trackingNumber: string, filedCarrier: string, answeredBy: string | null, failed: (carrier: string) => boolean = () => false,
): JsonObject {
  const context = trackingSupportContext(trackingNumber, filedCarrier, answeredBy);
  const reasons = context.reasons as string[];
  const reason = reasons.find((tag) => GAP_REASONS.has(tag));
  // The filed carrier the shape does not fit, which neither it nor a carrier the shape fits confirmed: either could.
  const mismatch = reasons.includes('carrier_mismatch');
  if (!reason && !mismatch) return {};
  const candidates = context.detection_candidates as string[];
  const settling = !reason ? [filedCarrier, ...candidates]
    : reason === 'generic_postal' || candidates.includes(DETECTED_AS[filedCarrier] ?? filedCarrier) ? [filedCarrier] : candidates;
  return { ...(reason ? { support_gap_reason: reason } : {}), ...(mismatch ? { support_carrier_mismatch: true } : {}),
    ...(settling.some(failed) ? { support_gap_undecided: true } : {}) };
}

/**
 * Whether the Add sheet's recognition asks the carrier about this number over plain HTTP; any other it asks through a
 * browser, if at all. A carrier whose catalog entry names the numbers its HTTP recognition answers is asked only about those.
 */
function recognizedOverHttp(carrier: string, number: string): boolean {
  const tracking = CARRIER_DEFINITIONS[carrier as CarrierId]?.tracking;
  if (tracking?.recognitionRank == null) return false;
  return tracking.recognitionPattern === undefined || new RegExp(tracking.recognitionPattern).test(normalizeTrackingNumber(number));
}

/** Keep unresolved submissions even when the visitor never saves a parcel. */
export async function retainDetectionSupport(
  client: SupabaseServiceClient,
  answer: ApiCarrierDetectionResponse,
  userId?: string,
): Promise<void> {
  if (answer.carrier !== 'unknown' || isPickupCode(answer.trackingNumber) || spanishPersonalId(answer.trackingNumber)) return;
  // Nor is a shop's order number a case, or a number of four or five digits, unless carriers recognized it.
  if (!answer.recognized?.length
    && (unansweredOrderNumber(answer.trackingNumber, answer.carrier) || unansweredShortNumber(answer.trackingNumber, answer.carrier))) return;
  // The start of a number the account saved is that number still being typed, not a case.
  // When the check fails, the case opens as before.
  if (userId && await client.savedLongerTrackingNumber(userId, answer.trackingNumber).catch(() => false)) return;
  const choice = (answer.recognized?.length ?? 0) > 1;
  const context = trackingSupportContext(answer.trackingNumber, answer.carrier);
  context.reasons = [...context.reasons as string[], choice ? 'recognition_choice' : 'recognition_unknown'];
  // A carrier recognition asks only through a browser, which it skips once a universal provider
  // tracks the number, went unasked or could not answer: the parcel's own checks of it may still
  // confirm the number, so the case is held for them.
  if (!choice && recognitionCandidates(answer.trackingNumber, { phase: 'browser' }).some(({ carrier }) =>
    !answer.asked?.includes(carrier as ApiCarrierId) || answer.unanswered?.includes(carrier as ApiCarrierId))) {
    context.browser_pending = true;
  }
  const outcome = choice ? 'detection_choice' : 'detection_unknown';
  logOperationalEvent('carrier_detection_support', {
    tracking_number: answer.trackingNumber, outcome,
    asked_carriers: answer.asked?.join(',') ?? '',
    unanswered_carriers: answer.unanswered?.join(',') ?? '',
    recognized_carriers: answer.recognized?.join(',') ?? '',
  });
  try {
    await client.recordTrackingSupportObservation(answer.trackingNumber, context, { outcome }, new Date(), `detection:${randomUUID()}`);
  } catch (error) {
    logOperationalEvent('tracking_support_write_failed', {
      operation: 'detection', tracking_number: answer.trackingNumber, error_type: errorType(error),
    }, 'error');
    captureOperationalError(error, {
      component: 'tracking-support', operation: 'detection', trackingNumber: answer.trackingNumber, withoutRequest: true,
    });
  }
}

/**
 * A carrier that keeps only the day of its scans (Česká pošta, Israel Post) dates its progress by that day, on its own
 * clock, up to today there: no instant is made up from a day.
 */
function dayOnlyProgress(result: CarrierResult, carrier: string, now: Date): boolean {
  const today = DateTime.fromJSDate(now, { zone: resultTimezone(carrier, result) }).toISODate() ?? '';
  return newestScanDay(result, today) !== '';
}

/** Only accepted progress from this exact number can verify a direct fix. */
export function trackingSupportEvidence(
  parcel: JsonObject,
  result: CarrierResult,
  sourceCarrier: string,
  outcome: string,
  preserveSummary: boolean,
  now = new Date(),
): JsonObject {
  const number = directHistoryNumber(parcel, result);
  const provider = typeof result.tracking_provider === 'string' ? result.tracking_provider.slice(0, 80) : null;
  const directProgress = ['updated', 'unchanged'].includes(outcome) && !preserveSummary && !provider
    && directCarrier(sourceCarrier) && hasRoutingProgress(result)
    && (latestResultTime(result, sourceCarrier) > 0 || dayOnlyProgress(result, sourceCarrier, now));
  return {
    support_lookup_number: typeof number === 'string' ? number : null,
    support_provider: provider,
    support_direct_progress: directProgress,
    // A carrier the Add sheet's recognition could not ask over HTTP tracked the number, which, filed
    // under it, leaves no gap: what a held case waits for.
    support_settled: directProgress && typeof number === 'string' && !recognizedOverHttp(sourceCarrier, number)
      && (trackingSupportContext(number, sourceCarrier, sourceCarrier).reasons as string[]).length === 0,
  };
}
