/**
 * A carrier's notices in the stage of its scan before them.
 *
 * An adapter gives a notice to the recipient, such as DPD Poland's "Mail notification", the stage
 * of the scan before it, with `stage_source` `none`, and the sync stores it in that stage
 * (`scanStages`, disputedDelivery.ts). It tells the reader nothing new: the apps show it as a line
 * under that scan (`relay_of`, eventPlaces.ts), so the headline and its time stay on the scan, and
 * it announces nothing, at the check that brings it or a later one (push.ts). A scan in transit is
 * none of them, as one no rule reads is in transit in `none` too, and news that the parcel moves,
 * but for one stored as a notice its carrier's map says keeps the stage, or as a label told again (`kept_stage`,
 * keptNotices). One that names a place the page would not name otherwise keeps a line of its own there
 * (`noticesElsewhere`, eventPlaces.ts), and announces nothing either.
 * Such a notice after a delivery or a return, stored pending (`scanStages`), goes under that scan too. A scan that tells
 * of a return (`return_state`) is news in any stage.
 *
 * So is a problem told again in the opening words of the scan that told it (`restated`): GLS writes "The parcel is stored
 * in the parcel center. It cannot be delivered as further address information is needed.", then the first sentence alone
 * for as long as it keeps the parcel. The page quotes what the carrier waits for, which only the first scan says. The
 * alerts don't read the words, so such a scan still announces itself.
 */
import { currentScan, laterAtOneInstant } from '../lib/stages';
import { returnState } from './returnState';
import { readWords, scanSource } from './scanRepeats';
import type { JsonObject } from './types';

export type NoticeScan = {
  id: string; source: string; stage: string; stageSource: string | null; at: number;
  /** Stored as a notice its carrier's map says keeps the stage of the scan before it. */
  kept?: boolean;
  /** Says that a return starts or was called off (returnInProgress.ts). */
  tellsReturn?: boolean;
  /** The scan's words and place as a reader tells them apart (`readWords`), where the caller folds a problem told again. */
  words?: string; place?: string;
};

/**
 * The source of a carrier's answer stored when the parcel was added, before its carrier was known: the carrier's later
 * answers tell those scans again, and each joins the row it repeats, so that row is the scan of the carrier's notices.
 */
const ADD_TIME_SOURCE = 'unknown';

/** Stages a notice in `none` can't be told apart in unless it is stored as one, or that no stage of a scan's own is in. */
const NOT_NOTICES = new Set(['pending', 'in_transit']);

/** The stages after which the sync stores a notice that keeps the stage pending (`scanStages`, disputedDelivery.ts). */
const ENDS = new Set(['delivered', 'returned']);

/** A stored or served row as `stageNotices` reads it. */
export function noticeScan(event: JsonObject): NoticeScan {
  return {
    id: String(event.id), source: scanSource(event.provider_event_id, event.universal_provider), stage: String(event.stage ?? ''),
    stageSource: typeof event.stage_source === 'string' ? event.stage_source : null, at: Date.parse(String(event.occurred_at)),
    ...(keptStage(event.kept_stage) ? { kept: true } : {}), ...(returnState(event) ? { tellsReturn: true } : {}),
    words: readWords(event.description), place: readWords(event.location),
  };
}

/** Whether a row's `kept_stage`, as JSON or as text, marks it a notice. */
export function keptStage(value: unknown): boolean {
  return value === true || value === 'true';
}

/** What follows an opening that says something whole: a stop, a colon or a dash, or a bracket. */
const STOP = /^(?:\s*\p{P}+\s|\s+\(|\s*[，。；：！？（])/u;

/**
 * Whether `words` are no more than the opening of `fuller`: its first sentence, or, told at one known place (`stays`), its
 * first words. Without a place, words that go on without a stop may be another step: Allegro One, which names none, writes
 * "accepted at the branch" after "accepted at the branch of dispatch" as the parcel moves.
 */
function opens(words: string, fuller: string, stays: boolean): boolean {
  const opening = words.replace(/[\s\p{P}]+$/u, '');
  if (opening === '' || fuller.length <= words.length || !fuller.startsWith(opening)) return false;
  const rest = fuller.slice(opening.length);
  return STOP.test(rest) || (stays && /^\s/u.test(rest));
}

/**
 * The scan whose problem `scan` tells again, at its place and in no more than its opening words (`opens`), with nothing
 * but problems told since, by any source. A scan of another stage between the two makes the second news: the parcel
 * moved, and is held once more.
 */
function restated(scan: NoticeScan, ordered: readonly NoticeScan[]): NoticeScan | undefined {
  const { words, place } = scan;
  if (words === undefined || scan.stage !== 'exception' || scan.tellsReturn) return undefined;
  const before = ordered.filter((other) => other.at < scan.at && other.stage !== 'pending' && other.source !== 'app').reverse();
  const moved = before.findIndex((other) => other.stage !== 'exception');
  return (moved < 0 ? before : before.slice(0, moved))
    .find((other) => other.source === scan.source && other.place === place && other.words !== undefined && opens(words, other.words, Boolean(place)));
}

/**
 * Each notice in the stage of its scan before it, with that scan's id: the newest scan of the
 * notice's source, or of the answer stored when the parcel was added (`ADD_TIME_SOURCE`), in a stage
 * dated at or before it, other such notices aside (a mail notice and a text message of one instant
 * both go under the scan); for a notice that keeps the stage stored pending, a delivery or a return
 * (RAM's proof of delivery returned and captured after the delivery). Peek's own rows are neither. Rows already shown with another (`paired`)
 * are no notices, but can be the scan before one.
 */
export function stageNotices(scans: readonly NoticeScan[], paired: ReadonlySet<string> = new Set()): Map<string, string> {
  const ordered = scans.filter((scan) => Number.isFinite(scan.at)).sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  const notices = new Map<string, string>();
  for (const notice of ordered) {
    if (notice.source === '' || notice.source === 'app' || paired.has(notice.id)) continue;
    const first = restated(notice, ordered);
    if (first) {
      notices.set(notice.id, notices.get(first.id) ?? first.id);
      continue;
    }
    if (notice.stageSource !== 'none' || notice.tellsReturn
      || (NOT_NOTICES.has(notice.stage) && !notice.kept)) continue;
    let lead: NoticeScan | undefined;
    for (const scan of ordered) {
      if (scan.at > notice.at) break;
      if (scan === notice || (scan.source !== notice.source && scan.source !== ADD_TIME_SOURCE) || scan.stage === 'pending'
        || notices.has(scan.id)) continue;
      // Another notice of the same instant in the same stage goes under the scan too.
      if (scan.at === notice.at && scan.stageSource === 'none' && !scan.tellsReturn && scan.stage === notice.stage) continue;
      if (!lead || scan.at > lead.at || (scan.at === lead.at && scan.stage === notice.stage)) lead = scan;
    }
    if (lead && (lead.stage === notice.stage || (notice.stage === 'pending' && ENDS.has(lead.stage)))) notices.set(notice.id, lead.id);
  }
  return notices;
}

/** Served scans newest first, those of one instant as `laterAtOneInstant` orders them. */
export function newestFirst(left: JsonObject, right: JsonObject): number {
  return (Date.parse(String(right.occurred_at)) || 0) - (Date.parse(String(left.occurred_at)) || 0)
    || laterAtOneInstant({ stage: left.stage, tie: left.tie_order }, { stage: right.stage, tie: right.tie_order });
}

/**
 * The id of the newest row its source dated after the scan the apps head the parcel with (`latest_notice`), or null
 * without one: a notice in that scan's stage, a row stored pending, or a label or an acceptance told after the parcel
 * moved on. The headline stays the scan's, and the apps count the days without an update from this row: a carrier that
 * wrote two days ago that a flight is late has not been silent since the scan before. Peek's own rows are none, nor is
 * a status seen at a check with no time of its own, another carrier's copy of a scan (`copies`, by id), nor a row in the
 * words and place of one its source told before: UPS writes the same warehouse scan every night a parcel sits.
 * `under` holds each row the apps show under another, by id.
 */
export function latestNotice(events: readonly JsonObject[], under: ReadonlySet<string>, copies: ReadonlySet<string>): string | null {
  const sorted = [...events].sort(newestFirst);
  const current = currentScan(sorted.filter((event) => event.stage !== 'pending' && !under.has(String(event.id))));
  if (!current) return null;
  const time = (event: JsonObject) => Date.parse(String(event.occurred_at));
  const said = (event: JsonObject) => JSON.stringify([scanSource(event.provider_event_id, event.universal_provider),
    readWords(event.description), readWords(event.location)]);
  const notice = sorted.find((event) => time(event) > time(current) && event.observed !== true && !copies.has(String(event.id))
    && !['', 'app'].includes(scanSource(event.provider_event_id, event.universal_provider))
    && !events.some((other) => other !== event && time(other) < time(event) && said(other) === said(event)));
  return notice ? String(notice.id) : null;
}
