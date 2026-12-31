import 'server-only';

import { laterAtOneInstant } from '../lib/stages';
import { checkedAt } from './checkedAt';
import { rowsShownUnder, shownEvents, shownStage, withEventPlaces, withoutPlaceholderAnswers } from './eventPlaces';
import { recordParcelFeedback } from './metrics';
import { logOperationalEvent } from './observability';
import { servedWrittenAhead, servedWrittenSteps } from './plannedSteps';
import { deployedVersion } from './reviewQueues';
import type { SupabaseServiceClient } from './supabase';
import { isRecord, type JsonObject } from './types';
import type { ParcelFeedbackValues } from './validation';

/**
 * What a reader says of a parcel: that what is shown is right, what is off,
 * who carries a parcel no carrier was found for, or that it hasn't come and
 * what the page said of it then. An answer is kept with
 * the parcel's number and what the service held about it, and with nothing
 * that says who gave it: no account, link, device or address.
 */

const SHOWN_EVENTS = 6;

function cut(value: unknown, limit: number): string | null {
  return typeof value === 'string' && value ? [...value].slice(0, limit).join('') : null;
}

/**
 * What the service holds about a parcel when an answer arrives: its stage,
 * which heads its page (`shownStage`: an account's read has none of its own), its carrier's status line, its last check, when
 * its carrier last answered (`checked_at`, checkedAt.ts) and its newest scans, as its timeline shows them: without
 * a provider's copies of its carrier's scans, or Peek's own "Tracking added"
 * once carrier scans reach back to it, each marked `under` when the timeline shows it as a line
 * under another row (another carrier's copy of that scan, a repeat or a notice), the carrier the page says writes the
 * timeline in advance (`written_ahead_by`) and the newest steps it wrote that the page
 * shows greyed (`written_ahead_events`), and Peek AI's estimate as the page gives it (`peek_ai`), for an answer that
 * says the estimate was wrong. A placeholder number's parcel is held as
 * it is shown, without what was stored from it (`withoutPlaceholderAnswers`). A private
 * tracking link, a postcode and a name the reader gave the parcel are left out.
 */
export function shownParcel(row: JsonObject): JsonObject {
  const events = shownEvents(row)
    .sort((a, b) => Date.parse(String(b.occurred_at)) - Date.parse(String(a.occurred_at))
      || laterAtOneInstant({ stage: a.stage, tie: a.tie_order }, { stage: b.stage, tie: b.tie_order })
      || String(b.id).localeCompare(String(a.id)));
  const under = rowsShownUnder(row);
  const ai = withEventPlaces(row, { line: false }).peek_ai;
  const checked = checkedAt(row);
  row = withoutPlaceholderAnswers(row);
  const carrierData = isRecord(row.carrier_data) ? row.carrier_data : {};
  const writtenAheadBy = servedWrittenAhead(row);
  const written = servedWrittenSteps(row, events).reverse();
  const shown = (event: JsonObject) => ({
    stage: cut(event.stage, 40),
    description: cut(event.description, 200),
    location: cut(event.location, 100),
    occurred_at: cut(event.occurred_at, 40),
    ...under.has(String(event.id)) ? { under: true } : {},
  });
  return {
    stage: cut(shownStage(row), 40),
    status: cut(row.last_status_text, 300),
    sync_status: cut(row.sync_status, 40),
    sync_error: cut(row.sync_error, 200),
    last_synced_at: cut(row.last_synced_at, 40),
    checked_at: cut(checked, 40),
    expected_delivery: cut(row.expected_delivery, 40),
    provider: cut(carrierData.tracking_provider, 60),
    active_carrier: cut(carrierData.active_tracking_carrier, 60),
    delivery_carrier: cut(carrierData.delivery_carrier, 60),
    event_count: events.length,
    events: events.slice(0, SHOWN_EVENTS).map(shown),
    ...writtenAheadBy ? { written_ahead_by: writtenAheadBy } : {},
    ...written.length ? { written_ahead_events: written.slice(0, SHOWN_EVENTS).map(shown) } : {},
    ...isRecord(ai) ? {
      peek_ai: { says: cut(ai.says, 40), why: cut(ai.why, 40), day: cut(ai.day, 20), time: cut(ai.time, 10), carrier_day: cut(ai.carrier_day, 20) },
    } : {},
  };
}

/** An answer as it is kept: a reader's, or a connected assistant's report from a chat (`assistant`, `chat`). */
export type KeptParcelFeedback = Omit<ParcelFeedbackValues, 'app' | 'asked'> & {
  app: ParcelFeedbackValues['app'] | 'assistant';
  asked: ParcelFeedbackValues['asked'] | 'chat';
};

/**
 * Keeps an answer about the parcel of `row`, reached through an account or a
 * link, with the build of the app that gave it (`appBuild`). An answer the table refuses (`full`, `closed`) is counted and logged;
 * its reader is thanked like any other.
 */
export async function keepParcelFeedback(
  service: SupabaseServiceClient,
  row: JsonObject,
  values: KeptParcelFeedback,
  via: 'account' | 'link',
  build: string | null,
): Promise<'stored' | 'replaced' | 'full' | 'closed'> {
  const carrier = cut(row.carrier, 100) ?? 'unknown';
  const outcome = await service.recordParcelFeedback({
    id: values.id,
    tracking_number: String(row.tracking_number ?? ''),
    carrier,
    answer: values.answer,
    reasons: values.reasons,
    note: values.note,
    carrier_name: values.carrierName,
    tracking_page: values.trackingPage,
    page_said: values.pageSaid,
    asked: values.asked,
    via,
    app: values.app,
    app_build: build,
    locale: values.locale,
    server_version: deployedVersion(),
    shown: shownParcel(row),
  });
  recordParcelFeedback(values.answer, via, values.app, outcome);
  logOperationalEvent('parcel_feedback', {
    tracking_number: String(row.tracking_number ?? ''),
    answer: values.answer,
    reasons: values.reasons.join(',') || null,
    page_said: values.pageSaid,
    carrier,
    asked: values.asked,
    via,
    app: values.app,
    outcome,
  });
  return outcome;
}
