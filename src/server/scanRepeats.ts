/**
 * A carrier's repeats of its own scan.
 *
 * Now and then a carrier sends one step several times over, each time with its
 * own seconds: J&T Express Australia answers one failed delivery ten times in
 * three minutes. Every row is stored. A scan right after another in the
 * parcel's timeline, from the same source (a provider's row the carrier's
 * answer took over counts as the carrier's) and in the same stage, words and
 * place, within an hour of the first of them (a day for a USPS or BRT
 * departure, which its carrier re-dates), tells the reader nothing new. Nor
 * does one later in the very stage, words and place of the run's first while
 * nothing comes between: the parcel sits still, and the apps say since when
 * (`repeatFolds`). A delivery round or attempt told again later is a new one.
 * Rows of one instant come between none of them: the carrier's other code for
 * a scan at its second (FAN Courier tells a delivery round under two codes)
 * splits no run, nor does a scan of another stage at a notice's instant.
 * The apps show such a run as its newest scan, the others served with
 * `relay_of` its id (eventPlaces.ts), and only the run's first scan announces
 * (push.ts): a copy stored later announces nothing, even stamped before it. A scan La Poste lists twice at one
 * instant, in two wordings, is shown once (`wordingTwins`). A delivery round a carrier's answer lists several times at
 * one instant, each time with another delivery window in its words, is a run too (`oneRound`). Two rows of one minute
 * and place that read alike, a scan told under two codes or in two languages, are one line whatever lies between them
 * (`oneLine`): the newest is shown, and the first announces. So are a parcel's announcements before anyone has it, from
 * any source, a common scan the next moves on seconds later, and one step told twice within minutes (`laterLeads`), each
 * of which announces.
 */
import { stepRank } from '../lib/stages';
import { REDATED_DEPARTURE_WITHIN_MS, redatedDeparture, UNWORDED_STEP } from './eventIdentity';
import { servedTemplate } from './scanTemplates';
import { isRecord, type JsonObject } from './types';

export type RepeatScan = {
  id: string; source: string; stage: string; description: string; location: string; at: number; held?: boolean;
  /** The common scan its words are (`servedTemplate`), whatever its stage has them say: a repeat can be told a stage on. */
  template?: string;
};

/** A run takes a scan in other words or another place than its first's up to an hour after the first. */
export const RUN_MS = 60 * 60 * 1_000;

/** Stages whose scan told again later is news: the parcel went out again, the courier tried again. */
const ROUNDS: ReadonlySet<string> = new Set(['out_for_delivery', 'failed_attempt']);

/** The source of a stored row: its carrier, or the universal provider that told it. Empty for none. */
export function scanSource(providerEventId: unknown, universalProvider: unknown): string {
  const carrier = typeof providerEventId === 'string' ? providerEventId.split(':')[0]! : '';
  return carrier && typeof universalProvider === 'string' && universalProvider ? `${carrier}/${universalProvider}` : carrier;
}

function repeatScan(event: JsonObject, held: ReadonlySet<string>, parcelCarrier?: unknown): RepeatScan {
  const template = servedTemplate({ ...event, stage: null }, parcelCarrier)?.id;
  return {
    id: String(event.id), source: scanSource(event.provider_event_id, event.universal_provider),
    stage: String(event.stage ?? ''), description: String(event.description ?? '').trim(),
    location: typeof event.location === 'string' ? event.location.trim() : '', at: Date.parse(String(event.occurred_at)),
    ...(template ? { template } : {}),
    ...(typeof event.provider_event_id === 'string' && held.has(event.provider_event_id) ? { held: true } : {}),
  };
}

/** A carrier's own row: neither Peek's nor a universal provider's. */
const carrierRow = (scan: RepeatScan) => !['', 'app'].includes(scan.source) && !scan.source.startsWith('unknown');

/**
 * Whether two rows come from one source. A universal row a carrier's answer holds (`held`, providerCopies.ts) is that
 * carrier's scan: it is the source of any carrier's row.
 */
const sameSource = (a: RepeatScan, b: RepeatScan) => a.source === b.source
  || (Boolean(a.held) !== Boolean(b.held) && carrierRow(a.held ? b : a));

/**
 * How long after its first scan a run takes scans: an hour, or a day for a USPS or BRT departure, which its carrier
 * re-dates up to a day on (`redatedDeparture`): a row stored before the re-date, which the sync could not move, is the same departure.
 */
const runWithin = (first: RepeatScan, scan: RepeatScan) =>
  redatedDeparture((carrierRow(first) ? first : scan).source, { description: first.description }) ? REDATED_DEPARTURE_WITHIN_MS : RUN_MS;

/**
 * A scan in the very stage, words and place of the run's first, any time later: the parcel sits still. A place in
 * other words is another, so a parcel the carrier moves between places it names never looks stuck.
 */
const still = (first: RepeatScan, scan: RepeatScan) => !ROUNDS.has(first.stage)
  && scan.stage === first.stage && scan.description === first.description && scan.location === first.location;

/** Two rows of one instant in La Poste's two wordings, or read in two stages. */
const twins = (first: RepeatScan, scan: RepeatScan) => scan.at === first.at
  && (readWords(scan.description) !== readWords(first.description) || scan.stage !== first.stage);

/** The words a wording opens with, up to its first punctuation: "Out for Delivery" of "Out for Delivery, Expected Delivery by 9:00pm". */
const opening = (description: unknown) => readWords(description).split(/\s*(?:[,.;:(]|->)/u)[0]!;

/**
 * Two rows of one delivery round: the parcel goes out once at an instant, in words that open alike. USPS words the
 * round anew as its delivery window moves, and the carriers that relay it (YunExpress, Shouwu, HuaHan) keep each wording.
 */
const oneRound = (first: RepeatScan, scan: RepeatScan) => first.stage === 'out_for_delivery' && scan.stage === first.stage
  && scan.at === first.at && opening(scan.description) !== '' && opening(scan.description) === opening(first.description);

const minuteOf = (scan: RepeatScan) => Math.floor(scan.at / 60_000);

/** Two rows in the same words; a step without any is shown by its stage's name. */
const sameWords = (first: RepeatScan, scan: RepeatScan) => !['', UNWORDED_STEP].includes(first.description)
  && readWords(scan.description) === readWords(first.description);

/** No step back, up to transit. */
const onward = (first: RepeatScan, scan: RepeatScan) => stepRank(first.stage) <= stepRank(scan.stage) && stepRank(scan.stage) <= stepRank('in_transit');

/**
 * Two rows of one minute and place that read as one line. In one stage: in the same words, or as one common scan that
 * the carrier tells under two codes (YWE's arrival, Anjun's clearance) or in two languages, which a reader of a third
 * reads twice in the same words; the apps keep the one's own words under the other's. In two stages: in the same words
 * up to transit, with no step back (Royal Mail's acceptance, seconds later its sort).
 */
const oneLine = (first: RepeatScan, scan: RepeatScan) => minuteOf(scan) === minuteOf(first)
  && readWords(scan.location) === readWords(first.location)
  && (scan.stage === first.stage ? sameWords(first, scan) || (first.template !== undefined && scan.template === first.template)
    : sameWords(first, scan) && onward(first, scan));

/** How much a round's words tell, so the row on top of its run is the one that names its window; 0 for any other scan. */
const roundWords = (scan: RepeatScan) => scan.stage === 'out_for_delivery' ? readWords(scan.description).split(' ').length : 0;

/** The order a run takes its scans in. */
const oldestFirst = (a: RepeatScan, b: RepeatScan) => a.at - b.at || roundWords(a) - roundWords(b) || a.id.localeCompare(b.id);

/**
 * Peek's own rows repeat nothing. At one instant, La Poste's two wordings of a scan are its words too, in whichever
 * stage each was read, and one of them may have no place: the timeline shows such a pair as one row (`wordingTwins`).
 */
const repeats = (first: RepeatScan, scan: RepeatScan) => first.source !== '' && first.source !== 'app'
  && sameSource(first, scan)
  && ((scan.stage === first.stage && scan.description === first.description)
    || (scan.at === first.at && productWords(scan.description) === productWords(first.description))
    || oneRound(first, scan))
  && (scan.location === first.location || (twins(first, scan) && (!scan.location || !first.location)))
  && (scan.at - first.at <= runWithin(first, scan) || still(first, scan));

/**
 * The runs of repeated scans, each in time order, two scans or more. Each instant's rows go on the runs they repeat
 * or start their own; a run that none of an instant's rows goes on ends there. Scans in `apart` join none. A round's
 * wordings go from the shortest to the fullest.
 */
export function repeatRuns(scans: readonly RepeatScan[], apart: ReadonlySet<string> = new Set()): string[][] {
  const ordered = scans.filter((scan) => Number.isFinite(scan.at)).sort(oldestFirst);
  const runs: string[][] = [];
  const close = (run: RepeatScan[]) => { if (run.length > 1) runs.push(run.map(({ id }) => id)); };
  let open: RepeatScan[][] = [];
  for (let start = 0; start < ordered.length;) {
    const at = ordered[start]!.at;
    let end = start;
    while (end < ordered.length && ordered[end]!.at === at) end += 1;
    const joined = new Set<RepeatScan[]>();
    const started: RepeatScan[][] = [];
    for (const scan of ordered.slice(start, end)) {
      const run = apart.has(scan.id) ? undefined
        : [...open, ...started].find((candidate) => !apart.has(candidate[0]!.id) && repeats(candidate[0]!, scan));
      if (run) {
        run.push(scan);
        joined.add(run);
      } else started.push([scan]);
    }
    for (const run of open) if (!joined.has(run)) close(run);
    open = [...open.filter((run) => joined.has(run)), ...started];
    start = end;
  }
  open.forEach(close);
  return runs;
}

/**
 * The rows of `scans`, in time order, that read as one line (`oneLine`), two or more to a line. Neither Peek's own rows
 * nor two sources' are one line.
 */
function sameLines(scans: readonly RepeatScan[]): RepeatScan[][] {
  const minutes = new Map<number, RepeatScan[][]>();
  for (const scan of scans) {
    if (scan.source === '' || scan.source === 'app' || !Number.isFinite(scan.at)) continue;
    const lines = minutes.get(minuteOf(scan)) ?? [];
    const line = lines.find((rows) => rows.some((row) => sameSource(row, scan) && oneLine(row, scan)));
    if (line) line.push(scan);
    else minutes.set(minuteOf(scan), [...lines, [scan]]);
  }
  return [...minutes.values()].flat().filter((line) => line.length > 1);
}

/**
 * Each scan of a run but the newest, with the newest's id: the row the apps show the run as (`leads`), and the newest
 * of each run that sat longer than a run of one step's copies lasts, with its first scan's id (`starts`): the apps
 * say "Same update since" that scan's time. Rows of a relay pair (`apart`) are already shown under another or have
 * one under them, and join no run. Rows whose identity is in `held` are their carrier's scans (`heldRows`).
 */
export function repeatFolds(
  events: readonly JsonObject[], apart: ReadonlySet<string> = new Set(), held: ReadonlySet<string> = new Set(),
): { leads: Map<string, string>; starts: Map<string, string> } {
  const scans = events.filter(isRecord).map((event) => repeatScan(event, held));
  const byId = new Map(scans.map((scan) => [scan.id, scan]));
  const runs = repeatRuns(scans, apart);
  return {
    leads: new Map(runs.flatMap((run) => run.slice(0, -1).map((id): [string, string] => [id, run.at(-1)!]))),
    starts: new Map(runs.flatMap((run) => {
      const first = byId.get(run[0]!)!;
      const newest = byId.get(run.at(-1)!)!;
      return newest.at - first.at > runWithin(first, newest) ? [[newest.id, first.id] as const] : [];
    })),
  };
}

/**
 * The scans that repeat one the parcel had before them: each scan of a run but its first, and each of `fresh` (the
 * scans just stored) in a run that holds one stored before, whatever its time. A copy the carrier sends later
 * stamped earlier repeats the scan already told.
 */
export function repeatedScans(scans: readonly RepeatScan[], fresh?: ReadonlySet<string>): string[] {
  const lines = sameLines([...scans].sort(oldestFirst)).map((line) => line.map(({ id }) => id));
  return [...new Set([...repeatRuns(scans), ...lines]
    .flatMap((run) => fresh && run.some((id) => !fresh.has(id)) ? run.filter((id) => fresh.has(id)) : run.slice(1)))];
}

/**
 * Each row the timeline would show in the words of a newer one of its source, minute and place (`oneLine`), with the
 * newest's id: YWE tells one arrival under two codes, five seconds apart, and each may head its own copies. `events` are
 * the rows the apps show, newest first; `held` as in `repeatFolds`.
 */
export function lineLeads(events: readonly JsonObject[], held: ReadonlySet<string> = new Set(), parcelCarrier?: unknown): Map<string, string> {
  return new Map(sameLines(events.map((event) => repeatScan(event, held, parcelCarrier)).reverse())
    .flatMap((line) => line.slice(0, -1).map(({ id }): [string, string] => [id, line.at(-1)!.id])));
}

/** The common scans that announce a parcel its carrier has yet to receive: its data, or its label. */
const ANNOUNCEMENTS: ReadonlySet<string> = new Set(['shipment_info_received', 'label_created']);

/**
 * The announcements of a parcel nobody has yet, by the common scan they are, two or more to a line: before its first
 * scan in another stage than `registered`, the line its sender booked with and the carrier that will deliver it each
 * say they received its data, minutes or days apart, at any place. A label and the data are two steps.
 */
function announcements(scans: readonly RepeatScan[]): RepeatScan[][] {
  const moved = scans.findIndex((scan) => scan.stage !== 'registered');
  const lines = new Map<string, RepeatScan[]>();
  for (const scan of moved < 0 ? scans : scans.slice(0, moved)) {
    if (scan.template && ANNOUNCEMENTS.has(scan.template)) lines.set(scan.template, [...lines.get(scan.template) ?? [], scan]);
  }
  return [...lines.values()].filter((line) => line.length > 1);
}

/**
 * A scan its source tells as one common scan in two stages within a minute, at one place and no step back: iMile
 * receives a parcel, and says half a minute later that it arrived at that centre.
 */
const oneArrival = (first: RepeatScan, scan: RepeatScan) => scan.stage !== first.stage && scan.at - first.at <= 60_000
  && first.template !== undefined && scan.template === first.template && sameSource(first, scan)
  && readWords(scan.location) === readWords(first.location) && onward(first, scan);

/**
 * The common scans a carrier can tell twice as it does one step: its hub and the post office there each take the parcel in,
 * a depot weighs it and packs it, a courier takes it and goes out, a shop has it and tells the recipient. Not a departure,
 * whose words can name another centre each time, nor a customs step, a hand-over, a reminder or a delay.
 */
const TOLD_TWICE: ReadonlySet<string> = new Set([
  'arrived_facility', 'processing_at_facility', 'processed_sorting_center', 'being_processed', 'on_the_way', 'picked_up',
  'out_for_delivery', 'ready_for_pickup', 'ready_at_shop', 'ready_at_locker',
]);

/** Stages such a step can be in: an attempt that failed, a problem and an end are each told for themselves. */
const UNDER_WAY: ReadonlySet<string> = new Set(['accepted', 'in_transit', 'out_for_delivery', 'ready_for_pickup']);

/** How long after a step's first scan another can tell it again. */
export const TOLD_AGAIN_MS = 15 * 60_000;

/** The centre's code in a scan's words: Ekart names each hub a parcel goes through in one city ("Received at MotherHub_XYZ_RTM"). */
const centreIn = (scan: RepeatScan) => /[\p{L}\d]+(?:_[\p{L}\d]+)+/u.exec(scan.description)?.[0];

/**
 * Two scans in a row that tell one step: of one source, in one stage, as one common scan and at one place, minutes after
 * the first scan of their line, `from` (USPS's "Arrived at USPS Facility" and "Arrived at Post Office"). Scans that name no
 * place can be two places', but for a round: the parcel goes out once.
 */
const oneStep = (first: RepeatScan, scan: RepeatScan, from: number) => scan.stage === first.stage && UNDER_WAY.has(scan.stage)
  && scan.at - from <= TOLD_AGAIN_MS && first.template !== undefined && scan.template === first.template
  && TOLD_TWICE.has(first.template) && sameSource(first, scan) && readWords(scan.location) === readWords(first.location)
  && centreIn(scan) === centreIn(first)
  && (first.location !== '' || scan.stage === 'out_for_delivery');

/**
 * Each row shown under a newer one that tells the same common scan, with that one's id: an announcement told again
 * (`announcements`), a scan the next moves on (`oneArrival`), or a step told twice (`oneStep`). Unlike a repeat's, each
 * such row was news as it came: it announces (`repeatedScans` leaves it), and the line keeps the newest's time and says
 * since when it was told, over more than an hour.
 * `events` are the rows the apps show, newest first, without those `lineLeads` puts under another; `held` as in `repeatFolds`.
 */
export function laterLeads(events: readonly JsonObject[], held: ReadonlySet<string> = new Set(), parcelCarrier?: unknown): Map<string, string> {
  const scans = events.map((event) => repeatScan(event, held, parcelCarrier)).reverse()
    .filter((scan) => scan.source !== '' && scan.source !== 'app' && Number.isFinite(scan.at));
  const leads = new Map<string, string>();
  let from: number | undefined;
  scans.forEach((scan, index) => {
    const next = scans[index + 1];
    from ??= scan.at;
    if (next && (oneArrival(scan, next) || oneStep(scan, next, from))) leads.set(scan.id, next.id);
    else from = undefined;
  });
  for (const line of announcements(scans)) for (const { id } of line.slice(0, -1)) leads.set(id, line.at(-1)!.id);
  const top = (id: string): string => leads.has(id) ? top(leads.get(id)!) : id;
  return new Map([...leads.keys()].map((id) => [id, top(id)]));
}

/** A row's words as a reader tells them apart. */
export function readWords(description: unknown): string {
  return String(description ?? '').normalize('NFC').toLocaleLowerCase('fr').replace(/\s+/g, ' ').trim();
}

/** A row's words with La Poste's product name read as the parcel it names ("votre Colissimo" as "votre colis"). */
function productWords(description: unknown): string {
  return readWords(description).replace(/(?<![\p{L}\p{N}])colissimo(?![\p{L}\p{N}])/gu, 'colis');
}

/**
 * The rows the timeline leaves out as twins of another: La Poste can list one scan twice at one instant, once
 * "votre colis" and once "votre Colissimo", and a carrier that copies its scans copies both, at times reading the two
 * in different stages. Of the rows of one source at one instant, in words that differ only so, with one place or
 * none, the timeline keeps the one with a place, then the first stored, so the parcel's news keeps its time, then the
 * one the source listed last (`tie_order`). A row in the kept one's very words and stage stays, a repeat
 * (`repeatLeads`).
 */
export function wordingTwins(events: readonly JsonObject[]): Set<string> {
  const groups = new Map<string, JsonObject[]>();
  for (const event of events.filter(isRecord)) {
    const source = scanSource(event.provider_event_id, event.universal_provider);
    const at = Date.parse(String(event.occurred_at));
    const words = productWords(event.description);
    if (!source || source === 'app' || !Number.isFinite(at) || !words) continue;
    const key = JSON.stringify([source, at, words]);
    groups.set(key, [...groups.get(key) ?? [], event]);
  }
  const place = (event: JsonObject) => typeof event.location === 'string' ? event.location.trim() : '';
  const tie = (event: JsonObject) => typeof event.tie_order === 'number' ? event.tie_order : -1;
  const left = new Set<string>();
  for (const group of groups.values()) {
    if (group.length < 2 || new Set(group.map(place).filter(Boolean)).size > 1) continue;
    const kept = [...group].sort((a, b) => Number(place(b) !== '') - Number(place(a) !== '')
      || String(a.stored_at ?? '').localeCompare(String(b.stored_at ?? '')) || tie(b) - tie(a) || String(b.id).localeCompare(String(a.id)))[0]!;
    for (const event of group) {
      if (readWords(event.description) !== readWords(kept.description) || event.stage !== kept.stage) left.add(String(event.id));
    }
  }
  return left;
}
