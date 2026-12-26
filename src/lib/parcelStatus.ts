import { isoDay, localizedCalendarDate, scanDate } from './format';
import { estimateDay, localizedDatePhrase, localizedDeliveryDate, numberToCheck, stageLabel, type MessageKey, type Translate } from './messages';
import type { CarrierId, Parcel, ParcelWithEvents, PlannedEvent } from '../types';
import { currentEvent, goesToPickupPoint, latestUpdate, returnInProgress, stageMeta, wasSentBack } from './stages';
import { activeTrackingCarrierId, carrierInfo, tracksAutomatically } from './carrierAnswers';
import { openDeliveryRequest } from './deliveryRequest';
import type { ParcelAttention } from './parcelPriority';

export interface ParcelDisplayStatus {
  label: string;
  tone: 'ok' | 'warn' | 'done';
  syncing: boolean;
}

/** The carrier's estimate while the parcel is on its way and the estimate's last day has not passed. */
export function liveEstimate(parcel: ParcelWithEvents, now: number): { value: string; day: Date; today: Date } | null {
  const value = parcel.expectedDelivery;
  const stage = currentEvent(parcel.events, parcel.returnHeld)?.stage;
  if (!value || returnInProgress(parcel) || openDeliveryRequest(parcel, now) || (stage && ['delivered', 'returned', 'ready_for_pickup', 'failed_attempt', 'exception'].includes(stage))) return null;
  const day = estimateDay(value);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return day && day >= today ? { value, day, today } : null;
}

/** The day (YYYY-MM-DD) of the estimate the page still goes by (`liveEstimate`), on this device's calendar. */
export function liveEstimateDay(parcel: ParcelWithEvents, now: number): string | null {
  const live = liveEstimate(parcel, now);
  return live && isoDay(live.day);
}

/**
 * The carrier's estimate while it still explains what happens next: the parcel is on its way and its last day has not
 * passed. Out for delivery already says the parcel comes today, so only the hours a carrier gives for today are kept,
 * not a day, nor the last day of a window.
 */
export function parcelDeliveryEstimate(parcel: ParcelWithEvents, now = Date.now()): string | null {
  const live = liveEstimate(parcel, now);
  if (!live) return null;
  const { value, day, today } = live;
  if (currentEvent(parcel.events, parcel.returnHeld)?.stage === 'out_for_delivery') {
    const first = parcel.expectedDeliveryFrom ? estimateDay(parcel.expectedDeliveryFrom) : null;
    const hours = /^\S+[ T]\d{2}:\d{2}/.test(value.trim());
    if (day.getTime() !== today.getTime() || !hours || (first && first < today)) return null;
  }
  return value;
}

/**
 * The day the carrier last expected the parcel, once it has passed, for the parcel's page alone to say so, muted: "Was
 * expected Tue 17 Nov". The server keeps the rule (`expectedDeliveryPassed`, passedEstimate.ts); the page shows it where
 * it shows no estimate of its own, once the day has passed on this device's clock too, for the week the server gives it (a
 * copy kept on the device, which no check updates, keeps it no longer), and not once the parcel is archived. Cards,
 * widgets, share lines and the sort by delivery date leave it out.
 */
export function parcelPassedEstimate(parcel: ParcelWithEvents, now = Date.now()): Date | null {
  if (!parcel.expectedDeliveryPassed || parcel.archivedAt || parcelDeliveryEstimate(parcel, now)) return null;
  const day = estimateDay(parcel.expectedDeliveryPassed);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const oldest = new Date(today);
  oldest.setDate(oldest.getDate() - PASSED_ESTIMATE_DAYS);
  return day && day < today && day >= oldest ? day : null;
}

/**
 * The last day to collect a parcel as a sentence written on `today` goes on: "collect by Mon 28 Dec", "collect by
 * tomorrow" on the day before, "last day to collect" on the day. Null once it has passed. Both are days, as `2026-12-28`.
 */
export function collectByWords(lastDay: string, today: string, t: Translate, languageTag: string): string | null {
  const day = estimateDay(lastDay);
  const written = estimateDay(today);
  if (!day || !written || day < written) return null;
  if (day.getTime() === written.getTime()) return t('parcel.collectToday');
  const tomorrow = new Date(written.getFullYear(), written.getMonth(), written.getDate() + 1);
  return day.getTime() === tomorrow.getTime() ? t('parcel.collectTomorrow')
    : t('parcel.collectBy', { date: localizedCalendarDate(day, languageTag, written.getTime()) });
}

/** The last day (YYYY-MM-DD) to collect a parcel waiting at its pickup point, where its carrier names one and it has not passed. */
export function lastDayToCollect(parcel: ParcelWithEvents, now = Date.now()): string | null {
  const day = parcel.pickupDeadline;
  if (!day || parcel.archivedAt || currentEvent(parcel.events, parcel.returnHeld)?.stage !== 'ready_for_pickup') return null;
  return day >= isoDay(new Date(now)) ? day : null;
}

/** Until when a parcel waiting at its pickup point can be collected (`collectByWords`), where its carrier says. */
export function parcelCollectBy(parcel: ParcelWithEvents, t: Translate, languageTag: string, now = Date.now()): string | null {
  const day = lastDayToCollect(parcel, now);
  return day && collectByWords(day, isoDay(new Date(now)), t, languageTag);
}

/** How many days after its expected day the parcel's page still says when the parcel was expected. */
const PASSED_ESTIMATE_DAYS = 7;

/**
 * Whether a parcel out for delivery with an estimate comes today: it was sent out today, whichever day the estimate
 * named, or the estimate names today. Sent out on an earlier day and due on a later one, it doesn't.
 */
export function parcelArrivesToday(parcel: ParcelWithEvents, now = Date.now()): boolean {
  const current = currentEvent(parcel.events, parcel.returnHeld);
  if (current?.stage !== 'out_for_delivery') return false;
  const live = liveEstimate(parcel, now);
  if (!live) return false;
  if (live.day.getTime() === live.today.getTime()) return true;
  const sent = scanDate(current)?.date;
  return !!sent && new Date(sent.getFullYear(), sent.getMonth(), sent.getDate()).getTime() === live.today.getTime();
}

export function parcelHasCarrierUpdate(parcel: ParcelWithEvents): boolean {
  const current = currentEvent(parcel.events, parcel.returnHeld);
  return Boolean(current && current.stage !== 'pending');
}

/** How long a number may go without a carrier before its reader is asked to check it: nine in ten found later are by then. */
const UNFOUND_WEEK_MS = 7 * 24 * 60 * 60_000;

/** Whether no carrier has been found for the parcel a week after it was added: its reader is asked to check the number. */
export function unfoundForAWeek(parcel: ParcelWithEvents, now = Date.now()): boolean {
  return parcel.carrier === 'unknown' && !parcelHasCarrierUpdate(parcel) && now - Date.parse(parcel.createdAt) >= UNFOUND_WEEK_MS;
}

/** Failures only the owner's details can fix. Any other failure of a parcel with no scans is its carrier's. */
const OWNER_FAILURES = new Set(['carrier:input_required', 'carrier:invalid_input', 'carrier:several_parcels']);

/**
 * The carrier a parcel with no scans waits for while nothing is asked of its owner: its own, which has not listed the
 * number yet or could not be reached. Null under no carrier, or a postal service not named yet.
 */
export function awaitedCarrier(parcel: ParcelWithEvents): CarrierId | null {
  if (parcelHasCarrierUpdate(parcel) || parcel.carrier === 'unknown' || parcel.carrier === 'intl-post'
    || !tracksAutomatically(activeTrackingCarrierId(parcel))) return null;
  const waits = parcel.syncStatus === 'waiting' ? !parcel.providerInputNeeded
    : parcel.syncStatus === 'error' && !numberToCheck(parcel.syncError) && !OWNER_FAILURES.has(parcel.syncError ?? '');
  return waits ? parcel.carrier : null;
}

const ATTENTION_LABELS: Record<ParcelAttention, MessageKey> = {
  returning: 'stage.returning',
  sync_error: 'attention.sync_error',
  failed_attempt: 'attention.failed_attempt',
  customs_tax_id: 'attention.customs_tax_id',
  customs_duties: 'attention.customs_duties',
  customs_documents: 'attention.customs_documents',
  address: 'attention.address',
  ready_for_pickup: 'attention.ready_for_pickup',
  exception: 'attention.exception',
  customs: 'attention.customs',
  generated: 'attention.generated',
  stalled: 'attention.stalled',
  not_announced: 'attention.not_announced',
};

/**
 * The carrier writes the parcel's whole timeline in advance (`writtenAheadBy`) and nothing past the order's registration
 * is confirmed: the stage stays registered, or waiting without the registration, and, with no written step past the
 * scans to name (`writtenAheadStep`), one line says why (`writtenAheadLine`), on the card in place of the flag's words
 * and on the page under the status, where the history shows the carrier's pre-written steps open. Open parcels only.
 */
export function writtenAheadOnly(parcel: ParcelWithEvents): boolean {
  const stage = currentEvent(parcel.events, parcel.returnHeld)?.stage;
  return !!parcel.writtenAheadBy && !parcel.archivedAt && (stage === undefined || stage === 'pending' || stage === 'registered');
}

/** "Yusuda posts a pre-written timeline, not real scans", naming the carrier that wrote it. */
export function writtenAheadLine(parcel: ParcelWithEvents, t: Translate): string {
  return t('attention.writtenAhead', { carrier: carrierInfo(parcel.writtenAheadBy!).name });
}

/**
 * How far the route the carrier wrote in advance (`writtenAheadBy`) takes the parcel past its scans: the newest of the
 * written steps whose time has passed (`writtenAheadEvents`), dated after every scan the carrier made and no step back
 * from the parcel's stage; none for a parcel on its way back. Readers expect to see the parcel move, so the card's flag and the page name its stage, as
 * pre-written and no real scan (`writtenAheadStepLine`), the progress track draws it dashed, and the history shows the
 * written steps open. Every carrier that writes its route ahead alike. Open parcels only.
 */
export function writtenAheadStep(parcel: ParcelWithEvents): PlannedEvent | null {
  if (!parcel.writtenAheadBy || parcel.archivedAt || !parcel.writtenAheadEvents?.length || returnInProgress(parcel)) return null;
  const current = currentEvent(parcel.events, parcel.returnHeld);
  if (current?.stage === 'delivered' || current?.stage === 'returned') return null;
  // A status seen at a check carries the check's time, not the carrier's.
  const scanned = Math.max(-Infinity, ...parcel.events.filter((event) => event.stage !== 'pending' && !event.observed)
    .map((event) => scanDate(event)?.date.getTime() ?? -Infinity));
  const reached = current ? stageMeta(current.stage).progress : -1;
  let furthest: { step: PlannedEvent; at: number } | null = null;
  for (const step of parcel.writtenAheadEvents) {
    const at = scanDate(step)?.date.getTime();
    if (at === undefined || at <= scanned || stageMeta(step.stage).progress < reached) continue;
    if (!furthest || at >= furthest.at) furthest = { step, at };
  }
  return furthest?.step ?? null;
}

/**
 * The card's flag for the written step: "Carrier’s plan: Delivered 1 Dec (not a scan)", or once Peek stopped checking the
 * parcel (`checksStoppedAt`) "Carrier’s plan: Delivered 1 Dec · Peek stopped checking".
 */
export function writtenAheadStepLine(parcel: ParcelWithEvents, step: PlannedEvent, t: Translate, languageTag: string, now = Date.now()): string {
  return t(parcel.checksStoppedAt ? 'attention.writtenAheadPlanStopped' : 'attention.writtenAheadPlan',
    { stage: stageLabel(t, step.stage), date: writtenStepDay(step, languageTag, now) });
}

/**
 * The page's line for the written step, naming the carrier: "Xinghe Freight’s plan: Delivered on 1 Dec. Written when the
 * order was made, not a scan." Once Peek stopped checking the parcel (`checksStoppedAt`), a second line says so
 * (`detail.checksStopped`).
 */
export function writtenAheadPlanLine(parcel: ParcelWithEvents, step: PlannedEvent, t: Translate, languageTag: string, now = Date.now()): string {
  return t('detail.writtenAheadPlan', { carrier: carrierInfo(parcel.writtenAheadBy!).name, stage: stageLabel(t, step.stage),
    date: writtenStepDay(step, languageTag, now) });
}

/** The day a written step is planned for, on the reader's calendar, without its weekday: "1 Dec". */
function writtenStepDay(step: PlannedEvent, languageTag: string, now: number): string {
  const day = scanDate(step);
  return day ? localizedCalendarDate(day.date, languageTag, now, { weekday: false }) : '';
}

/**
 * What a parcel's flag says. One that went quiet names the day of its latest update (`latestUpdate`), so a parcel silent
 * for a month doesn't read as four days.
 */
export function attentionLabel(flag: ParcelAttention, parcel: ParcelWithEvents, t: Translate, languageTag: string, now = Date.now()): string {
  // A carrier that wrote its route ahead: the flag names how far that route goes, as no real scan, or, with no written step
  // past the scans and nothing confirmed past the order's registration, says the timeline is pre-written.
  if (flag === 'stalled' || flag === 'not_announced') {
    const step = writtenAheadStep(parcel);
    if (step) return writtenAheadStepLine(parcel, step, t, languageTag, now);
    if (writtenAheadOnly(parcel)) return writtenAheadLine(parcel, t);
  }
  const current = flag === 'stalled' ? currentEvent(parcel.events, parcel.returnHeld) : null;
  // A round that is over names its day in the status line: the flag says only what is missing.
  if (current?.stage === 'out_for_delivery') return t('attention.noDeliveryYet');
  if (flag === 'returning' && wasSentBack(parcel)) return t('stage.sent_back');
  const update = flag === 'stalled' ? latestUpdate(parcel) : null;
  const latest = update && scanDate(update);
  if (!latest) return t(ATTENTION_LABELS[flag]);
  return t('attention.stalledSince', { date: localizedCalendarDate(latest.date, languageTag, now) });
}

/** How long a parcel says that its carrier was corrected. */
export const AUTO_CHANGE_SHOWN_MS = 12 * 60 * 60_000;

/** The line on a carrier Peek corrected by itself a moment ago, naming the one before it. */
export function autoChangeLine(parcel: Parcel, t: Translate, locale?: string, now = Date.now()): string | null {
  const changedAt = Date.parse(parcel.autoChangedAt ?? '');
  const from = parcel.autoChangedFrom;
  // A parcel filed without a carrier found one: nothing was swapped.
  if (!from || from === parcel.carrier || from === 'unknown' || from === 'intl-post' || parcel.autoChangedTo !== parcel.carrier
    || !Number.isFinite(changedAt) || now < changedAt || now >= changedAt + AUTO_CHANGE_SHOWN_MS) return null;
  return t('parcel.autoChangedCarrier', { carrier: carrierInfo(from, locale).name });
}

/**
 * A universal provider's postcode request as the parcel page and the carrier editor word it: the provider needs the
 * delivery postcode, or found no parcel with the parcel's own, which the owner is asked to check.
 */
export function providerRequestText(request: NonNullable<ParcelWithEvents['providerInputNeeded']>, t: Translate): string {
  return request.refusedPostcode ? t('detail.postcodeRefused', { carrier: request.provider, postcode: request.refusedPostcode })
    : t('detail.providerInputNeeded', { provider: request.provider });
}

export function parcelIsUnannounced(parcel: ParcelWithEvents): boolean {
  return !parcelHasCarrierUpdate(parcel) && parcel.syncStatus === 'waiting';
}

/** The parcel's own carrier found no parcel with the postcode stored for it (PostNL's refusal), as its page says. */
function ownCarrierRefusedPostcode(parcel: ParcelWithEvents): boolean {
  return parcel.postcodeRefused === true && Boolean(parcel.dpdPostcode?.trim());
}

/** The parcel's own carrier refused the phone digits stored for it (J&T China's refusal), as its page says. */
export function ownCarrierRefusedDigits(parcel: ParcelWithEvents): boolean {
  return parcel.phoneDigitsRefused === true && Boolean(parcel.phoneDigits);
}

/**
 * What the parcel's carrier needs from its owner before the parcel can show a first scan (`needsDetail`), which its
 * status says in place of waiting for the carrier or of a failed update. Null while a check runs, for a number to check,
 * and once a scan says more.
 */
export function awaitedDetail(parcel: ParcelWithEvents): 'postcode' | 'phone_digits' | null {
  if (parcelHasCarrierUpdate(parcel) || !['waiting', 'error'].includes(parcel.syncStatus) || numberToCheck(parcel.syncError)
    || ownCarrierRefusedPostcode(parcel) || ownCarrierRefusedDigits(parcel)) return null;
  return parcel.needsDetail ?? null;
}

/** Keep the app's sync lifecycle separate from the carrier's delivery stage. */
export function parcelDisplayStatus(parcel: ParcelWithEvents): ParcelDisplayStatus {
  const current = currentEvent(parcel.events, parcel.returnHeld);
  const hasCarrierUpdate = parcelHasCarrierUpdate(parcel);

  if (!hasCarrierUpdate && parcel.syncStatus === 'error' && numberToCheck(parcel.syncError)) {
    return { label: 'Check the tracking number', tone: 'warn', syncing: false };
  }
  if (!hasCarrierUpdate && !tracksAutomatically(activeTrackingCarrierId(parcel))) {
    return { label: 'Check tracking website', tone: 'warn', syncing: false };
  }

  if (!hasCarrierUpdate && (parcel.syncStatus === 'pending' || parcel.syncStatus === 'syncing')) {
    return { label: 'Checking for updates', tone: 'ok', syncing: true };
  }
  if (!hasCarrierUpdate && ownCarrierRefusedPostcode(parcel)) return { label: 'Not found with your postcode', tone: 'warn', syncing: false };
  if (!hasCarrierUpdate && ownCarrierRefusedDigits(parcel)) return { label: 'Not found with these phone digits', tone: 'warn', syncing: false };
  const detail = awaitedDetail(parcel);
  if (detail) return { label: detail === 'postcode' ? 'Delivery postcode needed' : 'Phone digits needed', tone: 'warn', syncing: false };
  if (awaitedCarrier(parcel)) return { label: 'Waiting for the carrier', tone: 'ok', syncing: false };
  if (!hasCarrierUpdate && parcel.syncStatus === 'error') {
    return { label: 'Update unavailable', tone: 'warn', syncing: false };
  }
  if (!hasCarrierUpdate && parcel.syncStatus === 'unsupported') {
    return {
      label: 'Check tracking website',
      tone: 'warn',
      syncing: false,
    };
  }
  if (!hasCarrierUpdate && parcel.syncStatus === 'waiting') {
    const request = parcel.providerInputNeeded;
    return {
      label: request?.refusedPostcode ? 'Not found with your postcode' : request ? 'Delivery postcode needed'
        : parcel.carrier === 'unknown' ? 'No tracking history yet' : 'Waiting for the carrier',
      tone: request ? 'warn' : 'ok',
      syncing: false,
    };
  }

  if (wasSentBack(parcel)) return { label: 'Sent back', tone: 'warn', syncing: false };
  if (returnInProgress(parcel)) return { label: 'Return in progress', tone: 'warn', syncing: false };
  if (goesToPickupPoint(parcel)) return { label: 'On its way to the pickup point', tone: 'ok', syncing: false };
  const meta = current ? stageMeta(current.stage) : null;
  return {
    label: meta?.label ?? 'Waiting for the carrier',
    tone: meta?.tone ?? 'ok',
    syncing: false,
  };
}

export function parcelDisplayStatusKey(parcel: ParcelWithEvents): MessageKey {
  const current = currentEvent(parcel.events, parcel.returnHeld);
  const hasCarrierUpdate = parcelHasCarrierUpdate(parcel);
  // No carrier will answer for this number until its owner corrects it.
  if (!hasCarrierUpdate && parcel.syncStatus === 'error' && numberToCheck(parcel.syncError)) return 'status.checkNumber';
  if (!hasCarrierUpdate && !tracksAutomatically(activeTrackingCarrierId(parcel))) {
    return 'status.unsupported';
  }
  if (!hasCarrierUpdate && (parcel.syncStatus === 'pending' || parcel.syncStatus === 'syncing')) {
    return 'status.syncing';
  }
  // Its own carrier refused the postcode or the phone digits its owner gave: the owner should check those, not wait for
  // the carrier.
  if (!hasCarrierUpdate && ownCarrierRefusedPostcode(parcel)) return 'status.postcodeRefused';
  if (!hasCarrierUpdate && ownCarrierRefusedDigits(parcel)) return 'status.phoneDigitsRefused';
  // Its carrier shows nothing before its owner gives a detail: neither waiting nor a failed update.
  const detail = awaitedDetail(parcel);
  if (detail) return detail === 'postcode' ? 'status.inputNeeded' : 'status.phoneDigitsNeeded';
  // Its carrier has not listed the number yet, or could not be reached: Peek keeps asking.
  if (awaitedCarrier(parcel)) return 'status.waitingFor';
  if (!hasCarrierUpdate && parcel.syncStatus === 'error') return 'status.failed';
  if (!hasCarrierUpdate && parcel.syncStatus === 'unsupported') return 'status.unsupported';
  if (!hasCarrierUpdate && parcel.syncStatus === 'waiting') {
    // A provider that refused the parcel's own postcode asks for it all the same: the owner should check that one.
    if (parcel.providerInputNeeded) return parcel.providerInputNeeded.refusedPostcode ? 'status.postcodeRefused' : 'status.inputNeeded';
    return parcel.carrier !== 'unknown' ? 'status.unannounced' : 'status.noHistory';
  }
  if (wasSentBack(parcel)) return 'stage.sent_back';
  if (returnInProgress(parcel)) return 'stage.returning';
  if (goesToPickupPoint(parcel)) return 'stage.to_pickup_point';
  return current ? (`stage.${current.stage}` as MessageKey) : 'status.unannounced';
}

/**
 * The day of a parcel's out-for-delivery scan once that round is over on the parcel's clock (`deliveryRoundEndsAt`)
 * with no scan since, as the list's stalled flag reads it; none while the round lasts.
 */
export function roundOverDay(parcel: ParcelWithEvents, now = Date.now()): Date | null {
  const current = currentEvent(parcel.events, parcel.returnHeld);
  if (current?.stage !== 'out_for_delivery') return null;
  const ends = Date.parse(parcel.deliveryRoundEndsAt ?? '');
  return Number.isFinite(ends) && now >= ends ? scanDate(current)?.date ?? null : null;
}

/** What the status line says of a round, and once it is over: to the door, or to a pickup point (`goesToPickupPoint`). */
const ROUND_OVER: Readonly<Partial<Record<MessageKey, MessageKey>>> = {
  'stage.out_for_delivery': 'status.outForDeliveryOn', 'stage.to_pickup_point': 'status.toPickupPointOn',
};

/** Whether the status line names the day of a delivery round that is over (`roundOverDay`): "Out for delivery on Fri 4 Dec". */
export function parcelRoundOver(parcel: ParcelWithEvents, now = Date.now()): boolean {
  return ROUND_OVER[parcelDisplayStatusKey(parcel)] !== undefined && roundOverDay(parcel, now) !== null;
}

/**
 * The status line, which names the carrier a parcel waits for, and the day of a delivery round that is over with no scan since, given the reader's language.
 */
export function parcelStatusLabel(parcel: ParcelWithEvents, t: Translate, locale?: string, languageTag?: string, now = Date.now()): string {
  const key = parcelDisplayStatusKey(parcel);
  const over = ROUND_OVER[key];
  const roundDay = over && languageTag ? roundOverDay(parcel, now) : null;
  if (over && roundDay) return t(over, { when: localizedDatePhrase(localizedDeliveryDate(roundDay, t, languageTag!, now), t) });
  const named = key === 'status.waitingFor' ? awaitedCarrier(parcel) : null;
  return named ? t(key, { carrier: carrierInfo(named, locale).name }) : t(key);
}

/** The actual completion date shown beside a final-state status tag. */
export function localizedParcelCompletionDate(
  parcel: ParcelWithEvents,
  languageTag: string,
  t: Translate,
  now: number = Date.now(),
): string | null {
  const when = parcelCompletionScan(parcel);
  return when ? localizedDeliveryDate(when.date, t, languageTag, now) : null;
}

/** When a delivered or returned parcel's latest scan ended its journey, and whether the carrier gave the time. */
export function parcelCompletionScan(parcel: ParcelWithEvents): { date: Date; timed: boolean } | null {
  const current = currentEvent(parcel.events, parcel.returnHeld);
  return current?.stage === 'delivered' || current?.stage === 'returned' ? scanDate(current) : null;
}
