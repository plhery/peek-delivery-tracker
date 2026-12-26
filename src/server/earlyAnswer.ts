import 'server-only';
import type { StoredParcelLink } from './supabase';
import { isRecord, type JsonObject } from './types';

/**
 * Whether the page of a lookup without an account shows its carrier's answer while the first check still asks others
 * (docs/ROUTING.md, "The first answer, early"). Off, a check keeps none and no page reads one.
 */
export const SHOWS_EARLY_ANSWER: boolean = true;

/**
 * What the parcel's own carrier alone makes of it: the stage, the status line and the scans, as its link reads them. It
 * is shown, never stored with the parcel: the check's end writes the parcel as if there had been none.
 */
export interface EarlyAnswer extends JsonObject {
  stage: string;
  text: string | null;
  events: JsonObject[];
}

/** A lookup's link with its carrier's early answer beside Peek's own "Tracking added", all the parcel holds yet. */
export function withEarlyAnswer(found: StoredParcelLink, answer: unknown): StoredParcelLink {
  if (!isRecord(answer) || typeof answer.stage !== 'string' || !Array.isArray(answer.events)) return found;
  const { tracking_events: stored } = found.package;
  return { ...found, package: { ...found.package, current_stage: answer.stage, last_status_text: typeof answer.text === 'string' ? answer.text : null,
    tracking_events: [...Array.isArray(stored) ? stored : [], ...answer.events.filter(isRecord)] } };
}

/**
 * What the check's end made of the early answer: the `same` status and scans, `more` scans under the same status, a
 * `newer` status from a later scan, another status from none (`changed`), or nothing left of it (`lost`).
 */
export type EarlyOutcome = 'same' | 'more' | 'newer' | 'changed' | 'lost';

const newest = (rows: readonly JsonObject[]) => Math.max(0,
  ...rows.map((row) => Date.parse(String(row.occurred_at ?? ''))).filter(Number.isFinite));

export function earlyOutcome(early: EarlyAnswer, stage: unknown, rows: readonly JsonObject[]): EarlyOutcome {
  if (stage === 'pending' || !rows.length) return 'lost';
  if (stage !== early.stage) return newest(rows) > newest(early.events) ? 'newer' : 'changed';
  const shown = new Set(early.events.map((row) => row.provider_event_id));
  return rows.every((row) => shown.has(row.provider_event_id)) ? 'same' : 'more';
}
