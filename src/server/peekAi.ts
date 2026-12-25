import 'server-only';

import { createHash } from 'node:crypto';
import { DateTime, FixedOffsetZone, IANAZone, type Zone } from 'luxon';
import { placesForEvents, placeTimeZone, type EventPoint } from 'universal-parcel-scraper/places';
import type { ApiPackageRow, ApiPeekAi, ApiPeekAiParcelsAbout, ApiPeekAiSays } from '../generated/apiContract';
import { generatedScans } from '../lib/generatedTrack';
import { currentEvent } from '../lib/stages';
import { toParcel } from '../store/apiRepo';
import type { ParcelWithEvents, TrackingEvent } from '../types';
import { checkedAt } from './checkedAt';
import { scanDay } from './eventIdentity';
import { captureOperationalError, logOperationalEvent } from './observability';
import {
  ARRIVAL_STAGES, codePoints, encodingKeys, orderedScans, PHYSICAL_STAGES, predictArrival, scanMilestones, snapshotFeatures,
  statusKey, withCarrierDay, withEncodings, withTargetEncoding, type AiFeatures, type AiParcel, type AiScan, type ModelContext, type PeekAiModelDoc,
} from './peekAiModel';
import { isRecord, type JsonObject } from './types';

/**
 * Peek AI: when Peek has a strong hint of when a parcel will come, it says so (`peek_ai`), as Peek's own estimate
 * beside the carrier's. Five hints held up on the parcels Peek has followed, each right at least 7 times in 10:
 *
 * - the carrier says today, nothing has gone out for delivery by the afternoon and a check has just heard from the
 *   carrier: not today;
 * - out for delivery on a round that left in the morning: by the hour most of that carrier's deliveries come by, or,
 *   late in the day, not today;
 * - the carrier's day passed yesterday and a scan came since: today or tomorrow, once the server has seen it right on
 *   its own cases (`PROVEN`);
 * - a carrier's day two days ahead or more that parcels like it usually beat: maybe sooner, as sure as parcels as
 *   likely as this one to beat it did (`hourly.sooner`);
 * - no carrier date: a day, today or tomorrow, this week or the end of next week, where the model is sure enough, with
 *   the day the model finds likeliest when one stands out (`likely_day`).
 *
 * And it doubts a carrier's day that parcels like this one came after at least every other time (`later`,
 * `PeekAiDoubt`): one given while the parcel has only its label, and one for the next delivery day when the model
 * finds the parcel behind. The apps keep the carrier's date and mark it; the call says how often it came later.
 *
 * How sure is sure enough is measured on parcels the model had not learned from, apart for parcels that stay in one
 * country, cross a border or show no origin, and a carrier whose parcels the calls did not hold for gets none.
 *
 * A model trained on any hour of the day (`PeekAiBlob.hourly`) is read at the current hour, with the scans stored by
 * now, and its out-for-delivery tables say what held for parcels still out at this hour. One trained on mornings and
 * afternoons alone is read at the latest 08:00 or 14:00.
 *
 * The model and its tables are trained in private on production data and stored in the database (`peek_ai_models`);
 * the server loads the newest at start and every hour (`keepPeekAiModel`). A server whose database stores none reads the
 * one that comes with the code (`models/peek-ai.json`, `shippedPeekAiModel`). With none loaded, Peek AI says nothing.
 * Each call carries about how many parcels it was measured on (`parcels_about`), which its "Why" names in words.
 *
 * Every estimate served is stored once a day for each parcel and call (`peek_ai_estimates`), with what it stood on and
 * the carrier's own date then, so how often each kind turns out right can be counted (`metrics.peek_ai_estimate_weeks`).
 * The rows wait in memory and go to the database once a minute, off the request; the parcel's arrival is added hourly.
 */

/** What Peek AI says of a parcel, as the API serves it (`peek_ai`, contracts/openapi.json). */
export type PeekAi = ApiPeekAi;

/** Each table holds how often its call was right and, in `parcels`, how many parcels that was measured on. */
interface HourSure { from: number | null; sure?: Record<string, number>; parcels?: Record<string, number> }
/** By `by`, for rounds that left before `startBefore`: later rounds end later. */
interface ByTime { by: string; startBefore?: string; sure: number; days: number; parcels?: number; shares: number[] }
interface LateOut { from: number; sure: number; parcels?: number }
/** Out for delivery and no arrival known at an hour: it comes by `by`, or not that day (`notToday`). */
interface OutHour { by?: string; notToday?: boolean; sure: number; parcels?: number }
/** A carrier's out-for-delivery hours, and its deliveries by each hour from 08:00 for the sheet's strip. */
interface OutTable { hours: Record<string, OutHour>; shares?: number[] }

/** A call by when: made from this chance of arriving by its day, and how often it was right then. */
type Claim = [from: number, sure: number];
/**
 * The calls with no carrier date, for parcels of one lane: today or tomorrow, by a day, by the end of next week, and
 * by a day further ahead than `dayAhead` (`far`), where the model was measured on those.
 */
interface LaneClaims { soon: Claim; day: Claim; week: Claim; far?: Claim }

/**
 * The carrier's day doubted: how often parcels came after it, for each case that was at least every other time.
 */
export interface PeekAiDoubt {
  /** With only a label, no scan of the parcel itself: how often it came after the carrier's day, on how many parcels. */
  label?: { sure: number; parcels?: number };
  /**
   * Moving, the carrier's day at most `ahead` delivery days away: [the model's chance of coming after it from, how
   * often it came after], ascending.
   */
  behind?: { ahead: number; steps: Array<[number, number]>; parcels?: number };
  /** Carriers whose day is not doubted. */
  quiet?: string[];
}

/**
 * What a model trained on any hour of the day carries besides: read at the current hour, with the scans Peek had
 * stored by then and the carrier's date, as it was trained.
 */
export interface PeekAiHourly {
  /** Out for delivery, by carrier and hour of the parcel's clock; `default` says only "not today". */
  out: Record<string, OutTable>;
  /** With no carrier date, by the parcel's lane (`domestic`, `cross`, `unknown`), `default` for any other. */
  claims: Record<string, LaneClaims>;
  /** A day up to this many days ahead is named; a later one within next week is "by the end of next week". */
  dayAhead: number;
  /** A day further ahead is named too, up to this many days, from the lane's `far` chance: before next week's end, or when that call does not hold. */
  farAhead?: number;
  /** The likeliest day is named from its chance on: [chance from, how often it was the day], ascending. */
  likely: Array<[number, number]>;
  /**
   * How sure "maybe sooner" is, from the parcel's chance of coming before the carrier's day on: [chance from, how often
   * sooner held], ascending. A call says the step its chance reaches, and never less than `sure.sooner`.
   */
  sooner?: Array<[number, number]>;
  /** Carriers the calls did not hold for: with no carrier date (`noDate`), and sooner than their date (`sooner`). */
  quiet: { noDate: string[]; sooner: string[] };
  /** The carrier's day doubted (`later`); a model without it doubts none. */
  doubt?: PeekAiDoubt;
}

/** The document the database stores (`peek_ai_models.model`), written by the private training. */
export interface PeekAiBlob extends ModelContext {
  version: string;
  trainedThrough: string;
  parcels: number;
  /** A parcel's clock when no scan gives its zone: the destination's offset in hours, else `defaultOffset`. */
  offsets: Record<string, number>;
  defaultOffset: number;
  notToday: Record<string, HourSure>;
  byTime: Record<string, ByTime>;
  lateOut: Record<string, LateOut>;
  ofdUnreliable: string[];
  claims: { tau: number; byDayWidth: number; weekTau: number; soonerLead: number; soonerTau: number; recentCheckHours: number };
  sure: Record<string, number>;
  hourly?: PeekAiHourly;
  model: PeekAiModelDoc;
}

/** A call right at most this often, for Peek's word: a measured "10 in 10" comes from too few parcels. */
const MAX_SURE = 0.95;
/**
 * A call right less often than this is not said: a model whose measure slipped below 7 in 10 stays quiet. How often
 * its calls should hold above that is the training's choice, between holding more often and saying more, sooner.
 */
const MIN_SURE = 0.7;
/**
 * A doubt on the carrier's day (`later`) is said from every other time: it claims no day of its own, and the apps say
 * how often such parcels came later, in those words.
 */
const MIN_DOUBT = 0.5;
/**
 * A call the training measured on a wider set of parcels than the server makes it for waits for the server's own cases
 * (`peek_ai_call_cases`): it is made once this many are known and it was right on at least `MIN_SURE` of the latest
 * this many, so a call that stops holding goes quiet again.
 */
const PROVEN = 30;
/** How far back those latest cases may go: a call that comes up on few parcels takes months to gather them. */
const PROVEN_DAYS = 365;
/** Hours since a check after which the model's calls wait for the next one: the scans may be behind the carrier's. */
const FRESH_HOURS = 36;
const DEFAULT_DELIVERY_DAYS: readonly number[] = [0, 1, 2, 3, 4, 5];
const NOT_DUE: ReadonlySet<string> = new Set(['delivered', 'returned', 'ready_for_pickup', 'failed_attempt']);
/** The calls that name no day of their own: they take back the carrier's day or doubt it. */
const NAMES_NO_DAY: ReadonlySet<string> = new Set(['not_today', 'later']);
const SNAPSHOT_HOURS = [14, 8] as const;
const CACHE_SIZE = 5000;

// One model and cache per process: Next compiles the routes and the instrumentation that loads the model into different
// module instances, so a module variable set at start would stay empty where the routes read it.
const stateKey = Symbol.for('peek.peekAiModel');
const processState = globalThis as typeof globalThis & { [stateKey]?: PeekAiState };
const state: PeekAiState = processState[stateKey] ??= { blob: null, placed: new Map(), records: {}, noted: new Set(), estimates: [] };

/** How a call the server proves on its own cases turned out: the cases known, and those it was right on. */
export interface PeekAiCallRecord { cases: number; right: number }
/** A case of such a call: the parcel, the carrier's day it was made after, and when it stops holding. */
export interface PeekAiCase { package_id: string; why: 'missed_date'; carrier_day: string; holds_until: string }

interface PeekAiState {
  blob: PeekAiBlob | null;
  placed: Map<string, Placed>;
  records: Partial<Record<PeekAiCase['why'], PeekAiCallRecord>>;
  /** The cases this process noted, each once; `note` stores one. */
  noted: Set<string>;
  note?: (found: PeekAiCase) => Promise<void>;
  /** The estimates served and not stored yet; `store` stores a batch of them. */
  estimates: PeekAiEstimate[];
  store?: (estimates: PeekAiEstimate[]) => Promise<number>;
  /** Set while the server keeps the model and hasn't yet heard from the database whether one is stored. */
  awaitingModel?: boolean;
}

/**
 * An estimate as it is stored (`peek_ai_estimates`): the parcel, its day and the offset of its clock when it was served,
 * what Peek AI said and how sure, the carrier the model read it as and the carrier's own date then (`carrier_expected`,
 * from `carrier_expected_from` for a window), the model's version, and what the call stood on (`basis`): the chances
 * by day or hour it showed, how far the parcel had come and, for the model's calls, the features it read.
 */
export interface PeekAiEstimate {
  package_id: string;
  shown_on: string;
  first_shown_at: string;
  says: string;
  why: string;
  day: string | null;
  hour: string | null;
  carrier_day: string | null;
  ends_at: string;
  utc_offset: number;
  sure: number;
  carrier: string;
  carrier_expected: string | null;
  carrier_expected_from: string | null;
  model_version: string;
  basis: JsonObject;
}

/** What Peek AI said of a parcel, with what it was said from: the parcel's clock then, the carrier the model read it as, its features. */
export interface PeekAiCall {
  ai: PeekAi;
  local: DateTime;
  carrier: string;
  features: AiFeatures | null;
  version: string;
}

/** Estimates waiting to be stored, at most: more are dropped until the database takes them again. */
const ESTIMATES_WAITING = 5_000;
const ESTIMATES_BATCH = 500;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The model Peek AI reads, or null while none is loaded. */
export function peekAiBlob(): PeekAiBlob | null {
  return state.blob;
}

/**
 * Whether the server offers Peek AI: a model is loaded, or the server keeps one and its database hasn't answered yet,
 * so Peek's own site keeps its switches through a start. A server with no model, such as a copy that took the file
 * out and stored none, hides them (`peekAi` in the page's settings and in `/api/public/instance`).
 */
export function peekAiOffered(): boolean {
  return state.blob !== null || state.awaitingModel === true;
}

/** Puts how a call turned out on the server's own cases in place. Tests use it; the server keeps it with `keepPeekAiModel`. */
export function setPeekAiCallRecord(why: PeekAiCase['why'], record: PeekAiCallRecord | null): void {
  if (record) state.records[why] = record;
  else delete state.records[why];
}

/** Whether a call proven on the server's own cases may be made: `PROVEN` cases known, right at least `MIN_SURE` of them. */
function proven(why: PeekAiCase['why']): number | null {
  const record = state.records[why];
  // Rounded down to hundredths, as the model's figures are, so it never says more than its cases show.
  return record && record.cases >= PROVEN && record.right / record.cases >= MIN_SURE ? Math.floor(record.right / record.cases * 100) / 100 : null;
}

/** Notes a case of a call the server proves, once per process; one that fails to be stored is noted again next time. */
function noteCase(found: PeekAiCase): void {
  const key = `${found.why}|${found.package_id}|${found.carrier_day}`;
  if (!state.note || state.noted.has(key)) return;
  if (state.noted.size >= CACHE_SIZE) state.noted.clear();
  state.noted.add(key);
  state.note(found).catch(() => { state.noted.delete(key); });
}

/** Puts a model in place, or takes it away. Tests use it; the server keeps it with `keepPeekAiModel`. */
export function setPeekAiBlob(blob: PeekAiBlob | null): void {
  state.blob = blob;
  placedCache.clear();
}

export interface PeekAiModelSource {
  latestPeekAiModelVersion(): Promise<string | null>;
  peekAiModel(version: string): Promise<unknown>;
  /** How a call turned out on the server's latest `cases` known cases of the last `days` days (`peek_ai_call_record`). */
  peekAiCallRecord?(why: PeekAiCase['why'], cases: number, days: number): Promise<PeekAiCallRecord>;
  /** Stores a case of a call the server proves, keeping the first noted for the parcel and day (`peek_ai_call_cases`). */
  notePeekAiCase?(found: PeekAiCase): Promise<void>;
  /** Stores estimates served, each once (`note_peek_ai_estimates`): how many were new. */
  notePeekAiEstimates?(estimates: PeekAiEstimate[]): Promise<number>;
  /** Adds the arrival and the latest check to the estimates still waiting for them (`settle_peek_ai_estimates`). */
  settlePeekAiEstimates?(): Promise<number>;
}

/** Stores the estimates waiting, a batch at a time; a batch that fails waits for the next minute. */
async function storeEstimates(store: NonNullable<PeekAiState['store']>): Promise<void> {
  while (state.estimates.length && state.store === store) {
    const batch = state.estimates.splice(0, ESTIMATES_BATCH);
    try {
      await store(batch);
      estimatesReported = false;
    } catch (error) {
      state.estimates.unshift(...batch.slice(0, ESTIMATES_WAITING - state.estimates.length));
      if (!estimatesReported) captureOperationalError(error, { component: 'api', operation: 'note_peek_ai_estimates' });
      estimatesReported = true;
      return;
    }
  }
}
let estimatesReported = false;

/** The model that comes with the code, as Peek AI reads it; null with none, or one it cannot read, which it reports. */
async function shippedBlob(read: (() => Promise<unknown>) | undefined): Promise<PeekAiBlob | null> {
  try {
    const document = read ? await read() : null;
    if (document === null || document === undefined) return null;
    const blob = peekAiBlobFrom(document);
    if (!blob) throw new Error('Shipped Peek AI model is malformed');
    return blob;
  } catch (error) {
    captureOperationalError(error, { component: 'api', operation: 'load_peek_ai_model' });
    return null;
  }
}

/**
 * Loads the newest stored model now and every hour after, with how the calls the server proves on its own cases turned
 * out; a model or record that fails to load leaves the one in place. A database that stores none leaves the model that
 * comes with the code (`shipped`), read once. Stores the estimates served each minute (`storeEvery`), and adds their
 * parcels' arrivals each hour.
 */
export function keepPeekAiModel(source: PeekAiModelSource, { every = 3_600_000, storeEvery = 60_000, shipped }: {
  every?: number; storeEvery?: number; shipped?: () => Promise<unknown>;
} = {}): () => void {
  const note = source.notePeekAiCase ? (found: PeekAiCase) => source.notePeekAiCase!(found) : undefined;
  if (note) state.note = note;
  const store = source.notePeekAiEstimates ? (estimates: PeekAiEstimate[]) => source.notePeekAiEstimates!(estimates) : undefined;
  if (store) state.store = store;
  const storing = store ? setInterval(() => void storeEstimates(store), storeEvery) : null;
  storing?.unref?.();
  state.awaitingModel = true;
  let own: PeekAiBlob | null | undefined;
  const put = (blob: PeekAiBlob, from: 'database' | 'code') => {
    setPeekAiBlob(blob);
    logOperationalEvent('peek_ai_model_loaded', { version: blob.version, from });
  };
  const load = async () => {
    if (source.settlePeekAiEstimates) {
      try {
        const settled = await source.settlePeekAiEstimates();
        if (settled > 0) logOperationalEvent('peek_ai_estimates_settled', { estimates: settled });
      } catch (error) {
        captureOperationalError(error, { component: 'api', operation: 'settle_peek_ai_estimates' });
      }
    }
    if (source.peekAiCallRecord) {
      try {
        const record = await source.peekAiCallRecord('missed_date', PROVEN, PROVEN_DAYS);
        setPeekAiCallRecord('missed_date', record);
        logOperationalEvent('peek_ai_call_record', { why: 'missed_date', cases: record.cases, right: record.right,
          made: proven('missed_date') !== null });
      } catch (error) {
        captureOperationalError(error, { component: 'api', operation: 'load_peek_ai_call_record' });
      }
    }
    try {
      const version = await source.latestPeekAiModelVersion();
      if (version === null) {
        // None stored: the one that comes with the code, read once.
        if (own === undefined) own = await shippedBlob(shipped);
        if (own === null) setPeekAiBlob(null);
        else if (state.blob !== own) put(own, 'code');
      } else if (state.blob?.version !== version) {
        const blob = peekAiBlobFrom(await source.peekAiModel(version));
        if (blob) put(blob, 'database');
        else captureOperationalError(new Error('Stored Peek AI model is malformed'), { component: 'api', operation: 'load_peek_ai_model' });
      }
      // Only an answer settles it: while the database fails to give one, the switches stay.
      state.awaitingModel = false;
    } catch (error) {
      captureOperationalError(error, { component: 'api', operation: 'load_peek_ai_model' });
    }
  };
  void load();
  const timer = setInterval(() => void load(), every);
  timer.unref?.();
  return () => {
    clearInterval(timer);
    if (storing) clearInterval(storing);
    state.awaitingModel = false;
    if (note && state.note === note) delete state.note;
    if (store && state.store === store) {
      delete state.store;
      state.estimates.length = 0;
    }
  };
}

/**
 * Keeps an estimate served to be stored with the next batch (`PeekAiEstimate`), when the server stores them: the caller
 * notes each parcel's call once a day, and the database keeps the first of each for the parcel's day. For a parcel
 * stored under an id, with a time the call stops holding.
 */
export function noteShownEstimate(row: JsonObject, made: PeekAiCall, now = new Date()): void {
  if (!state.store || state.estimates.length >= ESTIMATES_WAITING) return;
  const estimate = shownEstimate(row, made, now);
  if (estimate) state.estimates.push(estimate);
}

/** The estimate as it is stored, or null for a parcel with no stored id or a call with no end. */
export function shownEstimate(row: JsonObject, made: PeekAiCall, now = new Date()): PeekAiEstimate | null {
  const { ai, local, carrier, features, version } = made;
  if (typeof row.id !== 'string' || !UUID.test(row.id) || !ai.ends_at) return null;
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const shown = DateTime.fromJSDate(now, { zone: local.zone });
  const basis: JsonObject = {
    ...ai.parcels_about ? { parcels_about: ai.parcels_about } : {},
    ...ai.out_since ? { out_since: ai.out_since } : {},
    ...ai.start_before ? { start_before: ai.start_before } : {},
    ...ai.last ? { last: ai.last as unknown as JsonObject } : {},
    ...ai.days ? { days: ai.days as unknown as JsonObject[] } : {},
    ...ai.likely_day ? { likely_day: ai.likely_day, likely_sure: ai.likely_sure ?? null } : {},
    ...ai.hours ? { hours: ai.hours as unknown as JsonObject[] } : {},
    ...features ? { features: features as JsonObject } : {},
  };
  return {
    package_id: row.id, shown_on: shown.toISODate()!, first_shown_at: now.toISOString(), says: ai.says, why: ai.why,
    day: ai.day ?? null, hour: ai.time ?? null, carrier_day: ai.carrier_day ?? null, ends_at: ai.ends_at, utc_offset: shown.offset,
    sure: ai.sure, carrier, carrier_expected: text(row.expected_delivery), carrier_expected_from: text(data.expected_delivery_from),
    model_version: version, basis,
  };
}

const numbers = (value: unknown) => isRecord(value) && Object.values(value).every((item) => typeof item === 'number');
const CLAIMS = ['tau', 'byDayWidth', 'weekTau', 'soonerLead', 'soonerTau', 'recentCheckHours'] as const;
const SURE = ['missed_date', 'sooner', 'today_or_tomorrow', 'by_day', 'this_week', 'by_end_of_next_week'] as const;
const has = (value: Record<string, unknown>, keys: readonly string[]) => keys.every((key) => typeof value[key] === 'number');

/** The stored document as a model, or null when it lacks what Peek AI reads. */
export function peekAiBlobFrom(value: unknown): PeekAiBlob | null {
  if (!isRecord(value) || typeof value.version !== 'string' || !isRecord(value.model)) return null;
  const model = value.model;
  const encoding = isRecord(model.targetEncoding) ? model.targetEncoding : null;
  const claims = isRecord(value.claims) ? value.claims : null;
  const hourly = value.hourly === undefined ? null : hourlyFrom(value.hourly);
  // A model read on the hour brings its encodings; one read mornings and afternoons, its one target encoding.
  const encoded = value.hourly === undefined
    ? encoding !== null && Array.isArray(encoding.prior) && isRecord(encoding.keys) && typeof encoding.k === 'number'
    : hourly !== null && isRecord(model.encodings) && Object.values(model.encodings).every((item) => isRecord(item)
      && Array.isArray(item.horizons) && Array.isArray(item.prior) && isRecord(item.keys));
  const ok = typeof model.horizon === 'number' && Array.isArray(model.features) && Array.isArray(model.trees)
    && isRecord(model.categories) && encoded && isRecord(value.deliveryDays) && isRecord(value.homeCountries)
    && numbers(value.offsets) && typeof value.defaultOffset === 'number' && isRecord(value.notToday)
    && isRecord(value.notToday.default) && isRecord(value.byTime) && isRecord(value.lateOut) && isRecord(value.lateOut.default)
    && has(value.lateOut.default, ['from', 'sure']) && Array.isArray(value.ofdUnreliable) && claims !== null && numbers(claims)
    && has(claims, CLAIMS) && numbers(value.sure) && has(value.sure as Record<string, unknown>, SURE);
  return ok ? value as unknown as PeekAiBlob : null;
}

/** The hourly part of a stored document, or null when it lacks what Peek AI reads of it. */
function hourlyFrom(value: unknown): PeekAiHourly | null {
  if (!isRecord(value) || !isRecord(value.out) || !isRecord(value.claims) || typeof value.dayAhead !== 'number'
    || !Array.isArray(value.likely) || !isRecord(value.quiet)) return null;
  const pair = (item: unknown) => Array.isArray(item) && item.length === 2 && item.every((part) => typeof part === 'number');
  const tables = Object.values(value.out).every((table) => isRecord(table) && isRecord(table.hours)
    && Object.values(table.hours).every((hour) => isRecord(hour) && typeof hour.sure === 'number'));
  const claims = isRecord(value.claims.default)
    && Object.values(value.claims).every((lane) => isRecord(lane) && pair(lane.soon) && pair(lane.day) && pair(lane.week)
      && (lane.far === undefined || pair(lane.far)));
  const strings = (list: unknown) => Array.isArray(list) && list.every((item) => typeof item === 'string');
  return tables && claims && value.likely.every(pair) && strings(value.quiet.noDate) && strings(value.quiet.sooner)
    && (value.farAhead === undefined || typeof value.farAhead === 'number')
    && (value.sooner === undefined || (Array.isArray(value.sooner) && value.sooner.every(pair)))
    && (value.doubt === undefined || doubtFrom(value.doubt, pair, strings)) ? value as unknown as PeekAiHourly : null;
}

/** Whether the doubt part of a stored document holds what Peek AI reads of it. */
function doubtFrom(value: unknown, pair: (item: unknown) => boolean, strings: (list: unknown) => boolean): boolean {
  if (!isRecord(value)) return false;
  const { label, behind, quiet } = value;
  const count = (parcels: unknown) => parcels === undefined || typeof parcels === 'number';
  return (label === undefined || (isRecord(label) && typeof label.sure === 'number' && count(label.parcels)))
    && (behind === undefined || (isRecord(behind) && typeof behind.ahead === 'number' && Array.isArray(behind.steps)
      && behind.steps.every(pair) && count(behind.parcels)))
    && (quiet === undefined || strings(quiet));
}

const mod = (a: number, b: number) => ((a % b) + b) % b;
const round2 = (x: number) => Math.round(x * 100) / 100;
const capped = (sure: number) => Math.min(MAX_SURE, sure);
/**
 * About how many parcels a call stands on, for its "Why", which says it in words and never as a number ("thousands of
 * parcels"): left out under two dozen, and when the table does not say.
 */
function counted(parcels: number | undefined): { parcels_about?: ApiPeekAiParcelsAbout } {
  if (typeof parcels !== 'number' || !Number.isInteger(parcels) || parcels < 24) return {};
  return { parcels_about: parcels >= 1_000 ? 'thousands' : parcels >= 100 ? 'hundreds' : 'dozens' };
}
/** A wall time "HH:MM" as hours, or null. */
const wallHours = (time: unknown) => {
  const hm = typeof time === 'string' ? /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time) : null;
  return hm ? Number(hm[1]) + Number(hm[2]) / 60 : null;
};
/** Days since 1970-01-01 of a moment's date on its clock. */
const ordinal = (time: DateTime) => Math.round(Date.UTC(time.year, time.month - 1, time.day) / 86_400_000);
const isoDay = (day: number) => new Date(day * 86_400_000).toISOString().slice(0, 10);
const dayOf = (text: string) => Math.round(Date.parse(`${text}T00:00:00Z`) / 86_400_000);

/** Whether the carrier delivers on a day (days since 1970-01-01). */
type Delivers = (day: number) => boolean;

/** The day `b` delivery days after day `snap`; `snap` itself for none, or the next delivery day when it isn't one. */
function endDay(delivers: Delivers, snap: number, b: number): number {
  const ahead = b === 0 && !delivers(snap) ? 1 : b;
  let day = snap;
  for (let n = 0; n < ahead; day++) if (delivers(day + 1)) n++;
  return day;
}

/** Delivery days after day `a` up to and including day `b`. */
function daysBetween(delivers: Delivers, a: number, b: number): number {
  let n = 0;
  for (let day = a + 1; day <= b; day++) if (delivers(day)) n++;
  return n;
}

const dateDay = (year: number, month: number, date: number) => Math.round(Date.UTC(year, month - 1, date) / 86_400_000);
/** The n-th weekday (0 for Monday) of a month, or its last for n = -1, in days since 1970-01-01. */
function nthWeekday(year: number, month: number, weekday: number, n: number): number {
  if (n < 0) {
    const last = dateDay(year, month + 1, 0);
    return last - mod(mod(last + 3, 7) - weekday, 7);
  }
  const first = dateDay(year, month, 1);
  return first + mod(weekday - mod(first + 3, 7), 7) + (n - 1) * 7;
}

/** Easter Sunday of a year (the Gregorian computus), in days since 1970-01-01. */
function easterSunday(year: number): number {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  return dateDay(year, 3, 22) + h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451);
}

/** Orthodox Easter Sunday of a year (the Julian computus, 13 days behind until 2100), in days since 1970-01-01. */
function orthodoxEasterSunday(year: number): number {
  const d = (19 * (year % 19) + 15) % 30;
  return dateDay(year, 3, 22) + d + (2 * (year % 4) + 4 * (year % 7) - d + 34) % 7 + 13;
}

/** A year to read holidays from: a date, a day from Easter Sunday or the Orthodox one, the n-th weekday of a month (0 for Monday, -1 for its last), the first weekday on or after a date. */
function yearOf(year: number) {
  const easter = easterSunday(year), orthodox = orthodoxEasterSunday(year);
  return {
    date: (month: number, date: number) => dateDay(year, month, date),
    easter: (days: number) => easter + days,
    orthodox: (days: number) => orthodox + days,
    nth: (month: number, weekday: number, n: number) => nthWeekday(year, month, weekday, n),
    from: (month: number, date: number, weekday: number) => dateDay(year, month, date) + mod(weekday - mod(dateDay(year, month, date) + 3, 7), 7),
  };
}
type Year = ReturnType<typeof yearOf>;

/**
 * Holidays in a year: `days`, and `moves`, those that also close a weekday when they fall on a weekend: the Friday
 * before a Saturday and the Monday after a Sunday ('nearest'), or the first weekday after it not closed already ('next').
 */
interface Holidays { days(y: Year): number[]; moves?: { to: 'nearest' | 'next'; days(y: Year): number[] } }

// The national holidays of the countries Peek's parcels go to the most, without the regional ones. A day only some of
// a country's carriers close on is theirs (CARRIER_HOLIDAYS); a day Peek isn't sure about stays a delivery day.
const NATIONAL_HOLIDAYS: Record<string, Holidays> = {
  // The six USPS, UPS and FedEx all close on.
  US: { days: (y) => [y.nth(5, 0, -1), y.nth(9, 0, 1), y.nth(11, 3, 4)],
    moves: { to: 'nearest', days: (y) => [y.date(1, 1), y.date(7, 4), y.date(12, 25)] } },
  DE: { days: (y) => [y.date(1, 1), y.easter(-2), y.easter(1), y.date(5, 1), y.easter(39), y.easter(50), y.date(10, 3), y.date(12, 25), y.date(12, 26)] },
  // Whit Monday is a working day for many (the solidarity day).
  FR: { days: (y) => [y.date(1, 1), y.easter(1), y.date(5, 1), y.date(5, 8), y.easter(39), y.date(7, 14), y.date(8, 15), y.date(11, 1), y.date(11, 11), y.date(12, 25)] },
  // Saint Francis's Day, 4 October, is a holiday again from 2026.
  IT: { days: (y) => [y.date(1, 1), y.date(1, 6), y.easter(1), y.date(4, 25), y.date(5, 1), y.date(6, 2), y.date(8, 15), y.date(10, 4), y.date(11, 1), y.date(12, 8), y.date(12, 25), y.date(12, 26)] },
  ES: { days: (y) => [y.date(1, 1), y.date(1, 6), y.easter(-2), y.date(5, 1), y.date(8, 15), y.date(10, 12), y.date(11, 1), y.date(12, 6), y.date(12, 8), y.date(12, 25)] },
  // Christmas Eve is a holiday from 2025.
  PL: { days: (y) => [y.date(1, 1), y.date(1, 6), y.easter(1), y.date(5, 1), y.date(5, 3), y.easter(60), y.date(8, 15), y.date(11, 1), y.date(11, 11), y.date(12, 24), y.date(12, 25), y.date(12, 26)] },
  // Some couriers deliver on the other bank holidays.
  GB: { days: (y) => [y.date(1, 1), y.date(12, 25), y.date(12, 26)] },
  CA: { days: (y) => [y.easter(-2), y.from(5, 18, 0), y.nth(9, 0, 1), y.nth(10, 0, 2)],
    moves: { to: 'next', days: (y) => [y.date(1, 1), y.date(7, 1), y.date(12, 25), y.date(12, 26)] } },
  // The King's Birthday and Labour Day differ by state.
  AU: { days: (y) => [y.easter(-2), y.easter(1), y.date(4, 25)],
    moves: { to: 'next', days: (y) => [y.date(1, 1), y.date(1, 26), y.date(12, 25), y.date(12, 26)] } },
  BE: { days: (y) => [y.date(1, 1), y.easter(1), y.date(5, 1), y.easter(39), y.easter(50), y.date(7, 21), y.date(8, 15), y.date(11, 1), y.date(11, 11), y.date(12, 25)] },
  // Those nearly every canton keeps.
  CH: { days: (y) => [y.date(1, 1), y.easter(-2), y.easter(1), y.easter(39), y.easter(50), y.date(8, 1), y.date(12, 25), y.date(12, 26)] },
  // King's Day is kept on the Saturday before when it falls on a Sunday.
  NL: { days: (y) => [y.date(1, 1), y.easter(1), mod(y.date(4, 27) + 3, 7) === 6 ? y.date(4, 26) : y.date(4, 27), y.easter(39), y.easter(50), y.date(12, 25), y.date(12, 26)] },
  AT: { days: (y) => [y.date(1, 1), y.date(1, 6), y.easter(1), y.date(5, 1), y.easter(39), y.easter(50), y.easter(60), y.date(8, 15), y.date(10, 26), y.date(11, 1), y.date(12, 8), y.date(12, 25), y.date(12, 26)] },
  PT: { days: (y) => [y.date(1, 1), y.easter(-2), y.date(4, 25), y.date(5, 1), y.easter(60), y.date(6, 10), y.date(8, 15), y.date(10, 5), y.date(11, 1), y.date(12, 1), y.date(12, 8), y.date(12, 25)] },
  MX: { days: (y) => [y.date(1, 1), y.nth(2, 0, 1), y.nth(3, 0, 3), y.date(5, 1), y.date(9, 16), y.nth(11, 0, 3), y.date(12, 25)] },
  // Its days from Easter follow the Orthodox one.
  GR: { days: (y) => [y.date(1, 1), y.date(1, 6), y.orthodox(-48), y.date(3, 25), y.orthodox(1), y.date(5, 1), y.date(8, 15), y.date(10, 28), y.date(12, 25), y.date(12, 26)] },
  // Midsummer Eve and Christmas Eve close nearly everything.
  SE: { days: (y) => [y.date(1, 1), y.date(1, 6), y.easter(-2), y.easter(1), y.date(5, 1), y.easter(39), y.date(6, 6), y.from(6, 19, 4), y.date(12, 24), y.date(12, 25), y.date(12, 26)] },
  // Saint Brigid's Day is 1 February when it is a Friday, else the first Monday of February.
  IE: { days: (y) => [y.date(1, 1), mod(y.date(2, 1) + 3, 7) === 4 ? y.date(2, 1) : y.nth(2, 0, 1), y.date(3, 17), y.easter(1), y.nth(5, 0, 1), y.nth(6, 0, 1), y.nth(8, 0, 1), y.nth(10, 0, -1), y.date(12, 25), y.date(12, 26)] },
  BR: { days: (y) => [y.date(1, 1), y.easter(-2), y.date(4, 21), y.date(5, 1), y.date(9, 7), y.date(10, 12), y.date(11, 2), y.date(11, 15), y.date(11, 20), y.date(12, 25)] },
};

// Fewer of Peek's parcels go to these: only the days that close every carrier there, around Christmas and New Year's Day.
const CHRISTMAS: Holidays = { days: (y) => [y.date(1, 1), y.date(12, 25)] };
const CHRISTMAS_AND_BOXING_DAY: Holidays = { days: (y) => [y.date(1, 1), y.date(12, 25), y.date(12, 26)] };
const HOLIDAYS: Record<string, Holidays> = {
  ...Object.fromEntries(['AR', 'CL', 'CO', 'EC', 'MT', 'PE', 'UY'].map((country) => [country, CHRISTMAS])),
  ...Object.fromEntries(['BG', 'CY', 'CZ', 'DK', 'EE', 'FI', 'HR', 'HU', 'LT', 'LU', 'LV', 'NO', 'RO', 'SI', 'SK', 'ZA']
    .map((country) => [country, CHRISTMAS_AND_BOXING_DAY])),
  NZ: { days: () => [], moves: { to: 'next', days: (y) => [y.date(1, 1), y.date(1, 2), y.date(12, 25), y.date(12, 26)] } },
  ...NATIONAL_HOLIDAYS,
  // Réunion keeps France's, and 20 December, the day slavery ended there.
  RE: { days: (y) => [...NATIONAL_HOLIDAYS.FR!.days(y), y.date(12, 20)] },
};

// England's other bank holidays, which Royal Mail, Parcelforce and DPD close on too, with the weekday after a
// Christmas, Boxing or New Year's Day on a weekend.
const BANK_HOLIDAYS: Holidays = { days: (y) => [y.easter(-2), y.easter(1), y.nth(5, 0, 1), y.nth(5, 0, -1), y.nth(8, 0, -1)],
  moves: { to: 'next', days: (y) => [y.date(1, 1), y.date(12, 25), y.date(12, 26)] } };
// Amazon delivers on most holidays: it closes on Christmas Day, and in the US on New Year's Day and Thanksgiving too.
const amazonHolidays = (country: string): Holidays => ({ days: (y) => country === 'US' ? [y.date(1, 1), y.nth(11, 3, 4), y.date(12, 25)] : [y.date(12, 25)] });

// BRT (https://www.brt.it/it/news/2026/12/14/operativit-del-servizio-il-24-e-31-dicembre/) and Poste Italiane (its
// "Calendario operativo", linked from https://www.poste.it/aggiornamenti-operativi.html) deliver on neither eve, nor
// Poste Italiane on a 2 January that is a Saturday.
const ITALIAN_EVES: Holidays = { days: (y) => [y.date(12, 24), y.date(12, 31)] };

const BERCHTOLD_DAY: Holidays = { days: (y) => [y.date(1, 2)] };

/** Carriers whose holidays differ from their country's other carriers': more in one country, or their own in each. */
const CARRIER_HOLIDAYS: Record<string, { country: string; also: Holidays } | { instead: (country: string) => Holidays }> = {
  // The federal holidays it closes on besides the six.
  usps: { country: 'US', also: { days: (y) => [y.nth(1, 0, 3), y.nth(2, 0, 3), y.nth(10, 0, 2)],
    moves: { to: 'nearest', days: (y) => [y.date(6, 19), y.date(11, 11)] } } },
  'royal-mail': { country: 'GB', also: BANK_HOLIDAYS },
  parcelforce: { country: 'GB', also: BANK_HOLIDAYS },
  'dpd-uk': { country: 'GB', also: BANK_HOLIDAYS },
  // The national holidays it closes on besides the couriers'.
  'canada-post': { country: 'CA', also: { days: (y) => [y.easter(1), y.date(9, 30), y.date(11, 11)] } },
  brt: { country: 'IT', also: ITALIAN_EVES },
  'poste-italiane': { country: 'IT', also: { days: (y) => [...ITALIAN_EVES.days(y), ...mod(y.date(1, 2) + 3, 7) === 5 ? [y.date(1, 2)] : []] } },
  // They stay closed on 2 January too, a holiday in some cantons only: DPD's depots (https://www.dpd.com/ch/en/), Swiss Post
  // (https://www.post.ch/en/sending-parcels/sending-mail/christmas-mailing-deadlines), which also delivers GLS's parcels
  // there (https://gls-group.com/AT/de/versand-in-die-schweiz/), and Quickpac's depots
  // (https://myquickpac.ch/Res/DE/Document_PDF/Feiertagsliste_2022).
  ...Object.fromEntries(['dpd-ch', 'swiss-post', 'gls-ch', 'quickpac'].map((id) => [id, { country: 'CH', also: BERCHTOLD_DAY }])),
  'amazon-logistics': { instead: amazonHolidays },
  'amazon-order': { instead: amazonHolidays },
  'amazon-shipping': { instead: amazonHolidays },
};

/**
 * The days the carrier doesn't deliver on in the country, in the years given: the country's holidays (HOLIDAYS), with
 * the carrier's own where they differ (CARRIER_HOLIDAYS). None in a country not in the table.
 */
export function closedDays(country: string | null, years: readonly number[], carrier?: string): Set<number> {
  const closed = new Set<number>();
  const national = country ? HOLIDAYS[country] : undefined;
  if (!country || !national) return closed;
  const own = carrier ? CARRIER_HOLIDAYS[carrier] : undefined;
  const lists = !own ? [national] : 'instead' in own ? [own.instead(country)] : own.country === country ? [national, own.also] : [national];
  for (const year of years) {
    const y = yearOf(year);
    const moves = lists.flatMap(({ moves }) => moves ? moves.days(y).map((day) => ({ day, to: moves.to })) : []).sort((a, b) => a.day - b.day);
    for (const day of [...lists.flatMap((list) => list.days(y)), ...moves.map(({ day }) => day)]) closed.add(day);
    for (const { day, to } of moves) {
      const weekday = mod(day + 3, 7);
      if (weekday < 5) continue;
      if (to === 'nearest') closed.add(weekday === 5 ? day - 1 : day + 1);
      else {
        let next = day + 1;
        while (mod(next + 3, 7) >= 5 || closed.has(next)) next++;
        closed.add(next);
      }
    }
  }
  return closed;
}

/**
 * The country whose holidays a parcel's carrier keeps: the one it goes to, as its carrier or its reader's postcode says.
 * With neither, the one its newest placed scan is in, or the only one its carrier delivers in, whichever has holidays
 * Peek knows (a parcel still in China goes to its delivery carrier's country); with no such country at all, as for a
 * carrier of several whose scans name no place, the one it was looked up from.
 */
function holidayCountry(row: JsonObject, scans: readonly PlacedScan[], homes: readonly string[]): string | null {
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const destination = text(data.destination_country) ?? postcodeCountry(data);
  if (destination) return destination;
  const near = [[...scans].reverse().find((scan) => scan.country)?.country, homes.length === 1 ? homes[0] : null].filter((country) => country != null);
  return near.find((country) => HOLIDAYS[country]) ?? near[0] ?? text(data.lookup_country_hint);
}

/** The shortest run of delivery days holding at least `tau` of the chance, the likeliest of them: [a, b]. */
export function shortestRange(F: readonly number[], tau: number): { a: number; b: number } | null {
  const H = F.length - 1;
  for (let w = 0; w <= H; w++) {
    let best = -1;
    let mass = -Infinity;
    for (let a = 0; a + w <= H; a++) {
      const m = F[a + w]! - (a > 0 ? F[a - 1]! : 0);
      if (m > mass) [mass, best] = [m, a];
    }
    if (mass >= tau) return { a: best, b: best + w };
  }
  return null;
}

interface PlacedScan extends AiScan {
  zone: string | null;
  id: string;
  /** Dated by its day alone: it stands at the start of that day, or just after the scan before it, at no hour it was made. */
  dayAlone: boolean;
}

interface Placed {
  scans: PlacedScan[];
  /** The model's chances, and the features it read, by model version, snapshot moment and what the carrier says of the parcel itself. */
  F: Map<string, { F: number[] | null; features: AiFeatures | null }>;
}

const placedCache = state.placed;

const text = (value: unknown) => typeof value === 'string' ? value : null;

function point(value: unknown): EventPoint | null {
  if (!isRecord(value)) return null;
  const { latitude, longitude } = value;
  return typeof latitude === 'number' && typeof longitude === 'number' ? { latitude, longitude } : null;
}

/** The carrier the model reads the parcel as: the one now tracking it, else the one routing confirmed, else its own. */
function modelCarrier(row: JsonObject): string {
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const routing = isRecord(data.routing) ? data.routing : {};
  return text(data.active_tracking_carrier) ?? text(routing.confirmed_carrier) ?? String(row.carrier ?? '');
}

/** The country a stored postcode was given for (`postcode_country`), as a code. */
function postcodeCountry(data: JsonObject): string | null {
  const value = data.postcode_country;
  if (typeof value === 'string') return /^[A-Z]{2}$/.test(value) ? value : null;
  return isRecord(value) && typeof value.country === 'string' ? value.country : null;
}

/**
 * The scans as the model was trained on them, placed: the carrier's (not Peek's own rows), dated by the carrier and no
 * more than a day after they were stored, not stamped with the time the carrier's system wrote them, ordered by time
 * and then stage, and placed by their words and points on the parcel's way.
 */
function placedScans(row: JsonObject, c: string): Placed {
  const raw = (Array.isArray(row.tracking_events) ? row.tracking_events.filter(isRecord) : []).filter((event) => {
    const id = text(event.provider_event_id);
    const occurred = Date.parse(String(event.occurred_at));
    const stored = Date.parse(String(event.stored_at));
    return id !== null && id.split(':')[0] !== 'app' && (event.observed === null || event.observed === undefined)
      && (event.written_at === null || event.written_at === undefined) && Number.isFinite(occurred)
      && (!Number.isFinite(stored) || occurred <= stored + 86_400_000);
  });
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  // As in training, which read a postcode's country stored with its postcode as text no place matches: only a
  // country stored alone reaches the places.
  const destination = text(data.destination_country) ?? (typeof data.postcode_country === 'string' ? text(data.postcode_country) : null);
  // Keyed by everything placing reads: a scan reworded or restaged in place is placed again.
  const key = createHash('sha1').update(JSON.stringify([row.id, c, destination, raw.map((event) => [
    event.id, event.stage, event.occurred_at, event.description, event.location, event.point, event.provider_code, event.provider_event_id,
    event.time, event.local_time,
  ])])).digest('base64');
  const hit = placedCache.get(key);
  if (hit) {
    placedCache.delete(key);
    placedCache.set(key, hit);
    return hit;
  }
  const scans: PlacedScan[] = raw.map((event) => {
    const stage = String(event.stage);
    const id = String(event.provider_event_id);
    return {
      id: String(event.id), stage, ts: Date.parse(String(event.occurred_at)) / 1000,
      description: stage === 'delivered' ? null : text(event.description), providerCode: text(event.provider_code),
      source: id.split(':')[0]!.slice(0, 40), country: null, lat: null, lon: null, precision: null, zone: null,
      dayAlone: scanDay(event) !== null,
    };
  });
  const ordered = orderedScans(scans) as PlacedScan[];
  const byId = new Map(raw.map((event) => [String(event.id), event]));
  try {
    // Each place's words cut as the training export cut them (Postgres's `left`, by character).
    const locations = ordered.map((scan) => {
      const location = text(byId.get(scan.id)?.location);
      return location === null ? null : codePoints(location, 120);
    });
    const places = placesForEvents(locations, {
      destinationCountry: destination,
      carriers: c ? [c] : [],
      points: ordered.map((scan) => point(byId.get(scan.id)?.point)),
      stages: ordered.map((scan) => scan.stage),
      times: ordered.map((scan) => new Date(scan.ts * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z')),
    });
    ordered.forEach((scan, index) => {
      const place = places[index];
      if (!place) return;
      Object.assign(scan, { country: place.country, lat: place.latitude, lon: place.longitude, precision: place.precision });
      try {
        scan.zone = placeTimeZone(place);
      } catch {
        scan.zone = null;
      }
    });
  } catch (error) {
    captureOperationalError(error, { component: 'api', operation: 'locate_peek_ai_scans' });
  }
  const placed: Placed = { scans: ordered, F: new Map() };
  placedCache.set(key, placed);
  if (placedCache.size > CACHE_SIZE) placedCache.delete(placedCache.keys().next().value!);
  return placed;
}

/**
 * The parcel's clock, as in training: the zone the carrier declares, else the place of its newest out-for-delivery
 * scan, else of its newest placed scan when that is in the destination country, else the destination's offset.
 */
function parcelClock(row: JsonObject, scans: readonly PlacedScan[], blob: PeekAiBlob): Zone {
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const fixed = () => {
    const dest = text(data.destination_country) ?? postcodeCountry(data);
    const hint = text(data.lookup_country_hint);
    const hours = dest ? blob.offsets[dest] ?? blob.defaultOffset : hint ? blob.offsets[hint] ?? blob.defaultOffset : blob.defaultOffset;
    return FixedOffsetZone.instance(hours * 60);
  };
  const zone = (name: string | null) => name && IANAZone.isValidZone(name) ? IANAZone.create(name) : null;
  if (typeof data.timezone === 'string' && data.timezone.trim()) return zone(data.timezone) ?? fixed();
  const end = [...scans].reverse().find((scan) => scan.zone && (scan.stage === 'out_for_delivery' || ARRIVAL_STAGES.has(scan.stage)));
  if (end) return zone(end.zone) ?? fixed();
  const endCountry = [...scans].reverse().find((scan) => scan.country && (scan.stage === 'out_for_delivery' || ARRIVAL_STAGES.has(scan.stage)))?.country;
  const dest = text(data.destination_country) ?? postcodeCountry(data) ?? endCountry ?? null;
  const lastCountry = [...scans].reverse().find((scan) => scan.country)?.country;
  const lastZone = [...scans].reverse().find((scan) => scan.zone)?.zone ?? null;
  if (dest && lastCountry === dest && lastZone) return zone(lastZone) ?? fixed();
  return fixed();
}

/** The latest 08:00 or 14:00 on the parcel's clock at or before `local`: the moments the model was trained at. */
function snapshot(local: DateTime): DateTime {
  const hour = SNAPSHOT_HOURS.find((h) => local.hour >= h);
  const at = (day: DateTime, h: number) => day.set({ hour: h, minute: 0, second: 0, millisecond: 0 });
  return hour !== undefined ? at(local, hour) : at(local.minus({ days: 1 }), 14);
}

/**
 * The model's chances of arriving within each number of delivery days of `snap`, with the features it read. A model
 * read on the hour (`blob.hourly`) also reads the country a lookup was made for, the carrier's open days (`delivers`),
 * the carrier's own date (`carrierDay`) and how soon parcels came after this status, the one before it and this place.
 */
function arrivalChances(row: JsonObject, placed: Placed, snap: DateTime, blob: PeekAiBlob, c: string, delivers: Delivers,
  carrierDay: number | null): { F: number[] | null; features: AiFeatures | null } {
  const t = snap.toSeconds();
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const parcel: AiParcel = {
    c, destinationCountry: text(data.destination_country), serviceName: text(data.service_name),
    // A link's row says whether it is a lookup (`lookup`) without naming the account: parcel_link_view.
    weightKg: data.weight_kg ?? null, lookup: typeof row.lookup === 'boolean' ? row.lookup : 'user_id' in row ? row.user_id === null : false,
    offset: snap.offset * 60, ...blob.hourly ? { countryHint: text(data.lookup_country_hint) } : {},
  };
  // The scans are placed once; what the carrier adds of the parcel itself, with no new scan, is read again.
  const key = JSON.stringify([blob.version, t, parcel.serviceName, parcel.weightKg, parcel.lookup, parcel.countryHint ?? null, carrierDay]);
  if (placed.F.has(key)) return placed.F.get(key)!;
  let features = snapshotFeatures(parcel, placed.scans, t, ordinal(snap), snap.hour, blob, blob.hourly ? delivers : undefined);
  let F: number[] | null = null;
  if (features && blob.hourly) {
    features = withCarrierDay(withEncodings(features, encodingKeys(placed.scans, t), blob.model), carrierDay, ordinal(snap), delivers);
    F = predictArrival(blob.model, features);
  } else if (features) {
    const newest = placed.scans.filter((scan) => scan.ts <= t).at(-1)!;
    F = predictArrival(blob.model, withTargetEncoding(features, statusKey(newest.providerCode, newest.description), blob.model));
  }
  const chances = { F, features };
  placed.F.set(key, chances);
  return chances;
}

/** The chance of each day from today, as the model spreads it over the carrier's delivery days. */
function dayStrip(F: readonly number[], delivers: Delivers, snap: number, today: number): PeekAi['days'] {
  const chance = new Map<number, number>();
  F.forEach((p, h) => {
    const day = endDay(delivers, snap, h);
    if (day >= today) chance.set(day, (chance.get(day) ?? 0) + p - (h > 0 ? F[h - 1]! : 0));
  });
  return [...chance].slice(0, 7).map(([day, p]) => ({ day: isoDay(day), p: round2(p) }));
}

/** The share of the carrier's deliveries in each hour from 08:00 to 20:00, from their running share by each hour. */
function hourStrip(shares: readonly number[]): PeekAi['hours'] {
  return shares.slice(0, 13).map((share, index) => ({
    time: `${String(8 + index).padStart(2, '0')}:00`, share: round2((shares[index + 1] ?? share) - (index > 0 ? share : 0)),
  }));
}

/** The step the second sentence of a no-date call names: the depot, customs, the destination country, else the last scan. */
function lastStep(scans: readonly PlacedScan[], dest: string | null, zone: Zone): PeekAi['last'] {
  const at = (scan: PlacedScan) => DateTime.fromSeconds(scan.ts, { zone }).toISO({ suppressMilliseconds: true })!;
  const origin = scans.find((scan) => scan.country)?.country ?? null;
  const abroad = dest !== null && origin !== null && origin !== dest;
  const depot = scans.find((scan) => scanMilestones(scan.stage, scan.description).has('depot'));
  if (depot) return { kind: 'depot', at: at(depot) };
  if (abroad) {
    const customs = scans.find((scan) => scan.stage === 'customs' || scanMilestones(scan.stage, scan.description).has('import'));
    if (customs) return { kind: 'customs', at: at(customs) };
    const reached = scans.find((scan) => scan.country === dest);
    if (reached) return { kind: 'country', at: at(reached), country: dest };
  }
  return { kind: 'scan', at: at(scans.at(-1)!) };
}

/**
 * The delivery days to the likeliest day, when its chance reaches a step of the model's table, with how often the
 * likeliest day at that step was the day.
 */
function likelyDay(F: readonly number[], steps: PeekAiHourly['likely']): { days: number; sure: number } | null {
  let days = 0;
  let top = -Infinity;
  F.forEach((chance, h) => {
    const mass = chance - (h > 0 ? F[h - 1]! : 0);
    if (mass > top) [top, days] = [mass, h];
  });
  const step = [...steps].reverse().find(([from]) => top >= from);
  return step ? { days, sure: round2(step[1]) } : null;
}

/**
 * How sure "maybe sooner" is at this chance of coming before the carrier's day: the step of the model's table it reaches,
 * and never less than the call's own record (`sure`), measured on every parcel it is made for.
 */
function soonerSure(chance: number, sure: number, steps: PeekAiHourly['sooner']): number {
  const step = steps ? [...steps].reverse().find(([from]) => chance >= from) : undefined;
  return Math.max(sure, step ? step[1] : 0);
}

/** Whether the carrier's estimate names an hour or a slot, not only a day. */
function namesHour(value: unknown): boolean {
  const time = /\d{2}:\d{2}/.exec(typeof value === 'string' ? value.slice(10) : '');
  return time !== null && !/T00:00(?::00)?(?:\.0+)?(?:Z|[+-]00:?00)?$/.test(String(value));
}

/**
 * What Peek AI says of a stored parcel at `now` (see the module's comment), or null: for an archived parcel, one
 * delivered, returned, waiting at a pickup point or after a delivery attempt by the scans the apps show (`served`), one
 * whose newest moves look generated (`generatedScans`), and whenever no hint is strong enough. While the parcel waits on
 * its reader (`waitsOnReader`), it only takes back or doubts the carrier's day.
 */
export function peekAiFor(row: JsonObject, served: JsonObject, now = new Date(), blob = state.blob): PeekAi | null {
  return peekAiCall(row, served, now, blob)?.ai ?? null;
}

/**
 * Whether the parcel goes nowhere until its reader answers, so its day depends on when they do: the carrier waits for
 * the right address (`delivery_request`), or customs for papers or a payment its newest scan asks for. A payment asked
 * for on the way holds nothing: customs is done, and it can be made at the door (La Poste).
 */
function waitsOnReader({ deliveryRequest }: ParcelWithEvents, newest: TrackingEvent | null): boolean {
  if (deliveryRequest) return true;
  return newest?.recipientAction === 'duties' ? newest.stage === 'customs' || newest.stage === 'exception' : Boolean(newest?.recipientAction);
}

/** What Peek AI says of a stored parcel at `now` (`peekAiFor`), with what it was said from (`PeekAiCall`), or null. */
export function peekAiCall(row: JsonObject, served: JsonObject, now = new Date(), blob = state.blob): PeekAiCall | null {
  if (!blob || row.archived_at || NOT_DUE.has(String(row.current_stage))) return null;
  const shown = toParcel(served as unknown as ApiPackageRow);
  const newest = currentEvent(shown.events, shown.returnHeld);
  if (newest && NOT_DUE.has(newest.stage)) return null;
  // Made-up moves say nothing of when it will come, and the apps tell the reader they look generated.
  if (generatedScans(shown.events).length) return null;
  const c = modelCarrier(row);
  const placed = placedScans(row, c);
  const zone = parcelClock(row, placed.scans, blob);
  const local = DateTime.fromJSDate(now, { zone });
  const read: { features?: AiFeatures | null } = {};
  const ai = call(row, c, placed, local, blob, read);
  if (!ai || !(ai.sure >= (ai.says === 'later' ? MIN_DOUBT : MIN_SURE))) return null;
  if (!NAMES_NO_DAY.has(ai.says) && waitsOnReader(shown, newest)) return null;
  const ends = endsAt(ai, local);
  return { ai: ends ? { ...ai, ends_at: ends } : ai, local, carrier: c, features: read.features ?? null, version: blob.version };
}

/** When a call stops holding, with the parcel's offset: so the apps drop it then, whatever their own clock. */
function endsAt(ai: PeekAi, local: DateTime): string | null {
  const day = (iso: string | undefined) => iso ? DateTime.fromISO(iso, { zone: local.zone }) : null;
  const [hour, minute] = (ai.time ?? '').split(':').map(Number);
  // A call on a missed date says the carrier's date was yesterday: it holds that day only, as `call` makes it.
  const end = ai.says === 'not_today' || ai.why === 'missed_date' ? local.startOf('day').plus({ days: 1 })
    : ai.says === 'by_time' ? (ai.time ? local.set({ hour, minute, second: 0, millisecond: 0 }) : null)
    : ai.says === 'sooner' ? day(ai.carrier_day)
    // A doubt on the carrier's day holds until that day is over: the parcel came after it, or it didn't.
    : ai.says === 'later' ? day(ai.carrier_day)?.plus({ days: 1 }) ?? null
    : day(ai.day)?.plus({ days: 1 }) ?? null;
  return end?.isValid ? end.toISO({ suppressMilliseconds: true }) : null;
}

/** When the hour or slot the carrier names ends, or null when it names only a day. */
function slotEnd(value: unknown, zone: Zone): DateTime | null {
  if (typeof value !== 'string' || !namesHour(value)) return null;
  const wall = /^(\d{4}-\d{2}-\d{2})[ T]+(\d{2}:\d{2})(?:[–-](\d{2}:\d{2}))?$/.exec(value.trim());
  const end = wall ? DateTime.fromISO(`${wall[1]}T${wall[3] ?? wall[2]}`, { zone }) : DateTime.fromISO(value.trim(), { setZone: true });
  return end.isValid ? end : null;
}

/**
 * What the hints say at `local`, the moment on the parcel's clock, before how often they were right is checked; a call
 * of the model leaves the features it read in `read`.
 */
function call(row: JsonObject, c: string, placed: Placed, local: DateTime, blob: PeekAiBlob, read: { features?: AiFeatures | null } = {}): PeekAi | null {
  const nowS = local.toSeconds();
  const past = placed.scans.filter((scan) => scan.ts <= nowS);
  const newest = past.at(-1);
  if (!newest || ARRIVAL_STAGES.has(newest.stage) || past.some((scan) => scan.stage === 'returned')) return null;
  const zone = local.zone;
  const today = ordinal(local);
  const days = blob.deliveryDays[c]?.length ? blob.deliveryDays[c]! : DEFAULT_DELIVERY_DAYS;
  const closed = closedDays(holidayCountry(row, past, blob.homeCountries[c] ?? []), [local.year, local.year + 1], c);
  const delivers: Delivers = (day) => days.includes(mod(day + 3, 7)) && !closed.has(day);
  // "Today or tomorrow" only when the carrier delivers on both.
  const orTomorrow = delivers(today) && delivers(today + 1);
  const estimate = /^\d{4}-\d{2}-\d{2}/.exec(typeof row.expected_delivery === 'string' ? row.expected_delivery.trim() : '')?.[0];
  const carrierDay = estimate ? dayOf(estimate) : null;
  // A check no source answered tells nothing of the parcel: the time counts from the last one that did.
  const checked = Date.parse(String(checkedAt(row)));
  const checkedHours = Number.isFinite(checked) ? (local.toMillis() - checked) / 3_600_000 : Infinity;
  const localIso = (scan: PlacedScan) => DateTime.fromSeconds(scan.ts, { zone }).toISO({ suppressMilliseconds: true })!;
  const hourNow = local.hour + local.minute / 60;
  // Not today never contradicts an hour or slot the carrier names for today before it has passed.
  const slot = slotEnd(row.expected_delivery, zone);
  const slotOpen = slot !== null && slot > local && ordinal(slot.setZone(zone)) === today;
  const hourly = blob.hourly;
  const doubt = hourly?.doubt && !hourly.doubt.quiet?.includes(c) ? hourly.doubt : null;

  // Only a label so far: the model reads nothing before the parcel's first scan, and a day the carrier names this
  // early often doesn't hold.
  if (!past.some((scan) => PHYSICAL_STAGES.has(scan.stage))) {
    const rule = doubt?.label;
    if (!rule || carrierDay === null || carrierDay < today || checkedHours > FRESH_HOURS) return null;
    return { says: 'later', why: 'label', carrier_day: isoDay(carrierDay), sure: capped(rule.sure), ...counted(rule.parcels) };
  }

  // Out for delivery today: by the carrier's usual hour, or not today once it is late.
  const out = [...past].reverse().find((scan) => scan.stage === 'out_for_delivery');
  if (out && ordinal(DateTime.fromSeconds(out.ts, { zone })) === today) {
    if (blob.ofdUnreliable.includes(c) || slotOpen) return null;
    if (hourly) {
      // What held at this hour for parcels a check had just read as still out: sent out on a day with no hour, or
      // checked a while ago, it may have come since.
      if (out.dayAlone || checkedHours > blob.claims.recentCheckHours) return null;
      const own = hourly.out[c];
      const rule = own?.hours[String(local.hour)] ?? hourly.out.default?.hours[String(local.hour)];
      if (!rule) return null;
      if (rule.notToday) {
        return newest.stage === 'out_for_delivery' || newest.stage === 'exception'
          ? { says: 'not_today', why: 'late_out', sure: capped(rule.sure), out_since: localIso(out), ...counted(rule.parcels) } : null;
      }
      const bound = wallHours(rule.by);
      if (bound === null || !own?.shares || newest.stage !== 'out_for_delivery' || namesHour(row.expected_delivery) || hourNow >= bound) return null;
      return { says: 'by_time', why: 'out_for_delivery', time: rule.by, sure: capped(rule.sure), out_since: localIso(out),
        ...counted(rule.parcels), hours: hourStrip(own.shares) };
    }
    const late = blob.lateOut[c] ?? blob.lateOut.default!;
    if (hourNow >= late.from && (newest.stage === 'out_for_delivery' || newest.stage === 'exception')) {
      return { says: 'not_today', why: 'late_out', sure: capped(late.sure), out_since: localIso(out), ...counted(late.parcels) };
    }
    const rule = blob.byTime[c];
    // Sent out on a day with no hour, it may have gone out after the carrier's usual hour, and has no time to show.
    if (!rule || out.dayAlone || newest.stage !== 'out_for_delivery' || namesHour(row.expected_delivery)) return null;
    const bound = wallHours(rule.by);
    const before = wallHours(rule.startBefore);
    const left = DateTime.fromSeconds(out.ts, { zone });
    const leftAt = left.hour + left.minute / 60;
    // A round that left late ends late: the hour holds only for those that left before `startBefore`.
    if (bound === null || leftAt >= bound || (before !== null && leftAt >= before) || hourNow >= bound) return null;
    return { says: 'by_time', why: 'out_for_delivery', time: rule.by, sure: capped(rule.sure), out_since: localIso(out),
      ...before !== null ? { start_before: rule.startBefore } : {}, ...counted(rule.parcels), hours: hourStrip(rule.shares) };
  }

  // The carrier says today and nothing has gone out for delivery by the afternoon.
  if (carrierDay === today) {
    const rule = blob.notToday[c] ?? blob.notToday.default!;
    if (rule.from === null || local.hour < rule.from || checkedHours > blob.claims.recentCheckHours || slotOpen) return null;
    const reached = Object.keys(rule.sure ?? {}).map(Number).filter((hour) => hour <= local.hour);
    const hour = reached.length ? String(Math.max(...reached)) : null;
    return hour === null ? null : { says: 'not_today', why: 'no_out_for_delivery', carrier_day: isoDay(today), sure: capped(rule.sure![hour]!),
      ...counted(rule.parcels?.[hour]) };
  }

  if (checkedHours > FRESH_HOURS) return null;
  // The carrier's day was yesterday, and a scan came in the day since.
  if (carrierDay === today - 1) {
    if (!past.some((scan) => scan.ts > nowS - 86_400)) return null;
    const by = endDay(delivers, today, 1);
    // The training measured it on more parcels than this condition takes: it waits until it holds on the server's own.
    const id = typeof row.id === 'string' ? row.id : '';
    if (id) noteCase({ package_id: id, why: 'missed_date', carrier_day: isoDay(carrierDay),
      holds_until: DateTime.fromISO(isoDay(by), { zone }).plus({ days: 1 }).toISO({ suppressMilliseconds: true })! });
    const sure = proven('missed_date');
    return sure === null ? null : { says: orTomorrow && by <= today + 1 ? 'today_or_tomorrow' : 'by_day', why: 'missed_date', day: isoDay(by),
      carrier_day: isoDay(carrierDay), sure: capped(sure) };
  }
  if (carrierDay !== null && carrierDay < today) return null;

  // The model, before the parcel is out for delivery: at this hour with the scans stored by now, or at the latest
  // morning or afternoon it was trained at.
  const snap = hourly ? DateTime.fromSeconds(Math.max(local.startOf('hour').toSeconds(), newest.ts), { zone }) : snapshot(local);
  const { F, features } = arrivalChances(row, placed, snap, blob, c, delivers, carrierDay);
  read.features = features;
  if (!F || placed.scans.filter((scan) => scan.ts <= snap.toSeconds()).at(-1)?.stage === 'out_for_delivery') return null;
  const snapDay = ordinal(snap);
  const H = F.length - 1;
  const { byDayWidth, weekTau, soonerLead, soonerTau } = blob.claims;
  const { tau } = blob.claims;
  const strip = dayStrip(F, delivers, snapDay, today);
  const range = shortestRange(F, tau);
  const likely = hourly ? likelyDay(F, hourly.likely) : null;

  if (carrierDay !== null) {
    // Sooner than a window of days the carrier gives would only repeat its first day.
    const from = /^\d{4}-\d{2}-\d{2}/.exec(text(isRecord(row.carrier_data) ? row.carrier_data.expected_delivery_from : null) ?? '')?.[0];
    const before = daysBetween(delivers, snapDay, carrierDay);
    // The chance of coming by the delivery day before the carrier's.
    const early = before >= 1 ? F[Math.min(before - 1, H)]! : 0;
    if (!(from && dayOf(from) < carrierDay) && !hourly?.quiet.sooner.includes(c) && carrierDay - snapDay >= soonerLead && before >= 1
      && early >= soonerTau) {
      const first = range && range.a >= 1 ? endDay(delivers, snapDay, range.a) : null;
      const most = likely ? endDay(delivers, snapDay, likely.days) : null;
      return { says: 'sooner', why: 'ahead', carrier_day: isoDay(carrierDay), sure: capped(soonerSure(early, blob.sure.sooner!, hourly?.sooner)),
        ...counted(blob.parcels), days: strip,
        ...first !== null && first > today && first < carrierDay ? { day: isoDay(first) } : {},
        ...likely && most !== null && most < carrierDay ? { likely_day: isoDay(most), likely_sure: likely.sure } : {} };
    }
    // Later than the carrier's day: a day close enough for the model's chance of missing it to have held.
    const behind = doubt?.behind;
    if (!behind || before < 1 || before > behind.ahead) return null;
    const late = 1 - F[Math.min(before, H)]!;
    const step = [...behind.steps].reverse().find(([chance]) => late >= chance);
    return step ? { says: 'later', why: 'behind', carrier_day: isoDay(carrierDay), sure: capped(step[1]), ...counted(behind.parcels), days: strip } : null;
  }

  const dest = text(isRecord(row.carrier_data) ? row.carrier_data.destination_country : null);
  const said = (says: ApiPeekAiSays, day: number, sure = blob.sure[says]!) => ({ says, why: 'no_date' as const, day: isoDay(day),
    sure: capped(sure), ...counted(blob.parcels), last: lastStep(past, dest, zone), days: strip });
  if (hourly) {
    if (hourly.quiet.noDate.includes(c)) return null;
    const rules = hourly.claims[String(features?.lane)] ?? hourly.claims.default!;
    // The first day the parcel has come by often enough for each call: tomorrow, a day this week, or within next week.
    const by = ([from]: Claim) => {
      const within = F.findIndex((chance) => chance >= from);
      return within < 0 ? Infinity : endDay(delivers, snapDay, within);
    };
    const [soon, day, week] = [by(rules.soon), by(rules.day), by(rules.week)];
    const nextSunday = today + 13 - mod(today + 3, 7);
    // A day further ahead, where the model was measured on those: it says more than "by the end of next week" when
    // it comes before that Sunday, and stands in for it when that call does not hold.
    const far = rules.far && hourly.farAhead !== undefined ? { day: by(rules.far), sure: rules.far[1], ahead: hourly.farAhead } : null;
    const later = far && far.day > today + hourly.dayAhead && far.day <= today + far.ahead ? far : null;
    const made = soon <= today + 1 ? said(orTomorrow ? 'today_or_tomorrow' : 'by_day', soon, rules.soon[1])
      : day <= today + hourly.dayAhead ? said('by_day', day, rules.day[1])
      : later && later.day < nextSunday ? said('by_day', later.day, later.sure)
      : week <= nextSunday ? said('by_end_of_next_week', nextSunday, rules.week[1])
      : later ? said('by_day', later.day, later.sure) : null;
    // Its likeliest day, when one stands out: the day itself where that is the day already named.
    const most = likely ? endDay(delivers, snapDay, likely.days) : null;
    return made && likely && most !== null && isoDay(most) <= made.day ? { ...made, likely_day: isoDay(most), likely_sure: likely.sure } : made;
  }
  if (range && range.b - range.a <= byDayWidth) {
    const by = endDay(delivers, snapDay, range.b);
    if (by < today) return null;
    // A call made last night still holds this morning.
    return said(by <= today + 1 && orTomorrow ? 'today_or_tomorrow' : 'by_day', by);
  }
  const sunday = today + 6 - mod(today + 3, 7);
  const snapSunday = snapDay + 6 - mod(snapDay + 3, 7);
  const thisWeek = F[Math.min(daysBetween(delivers, snapDay, snapSunday), H)]!;
  if (mod(snapDay + 3, 7) <= 3 && thisWeek >= weekTau) return said('this_week', snapSunday);
  const nextWeek = F[Math.min(daysBetween(delivers, snapDay, snapSunday + 7), H)]!;
  if (thisWeek < 0.5 && nextWeek >= weekTau) return said(snapSunday + 7 === sunday ? 'this_week' : 'by_end_of_next_week', snapSunday + 7);
  return null;
}
