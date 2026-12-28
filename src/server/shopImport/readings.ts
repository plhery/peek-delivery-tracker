import 'server-only';

import { createHash } from 'node:crypto';
import { classifyWording } from 'universal-parcel-scraper';
import type { ApiShopReturn, ApiStage } from '../../generated/apiContract';
import { HttpError } from '../api';
import { namesPickupNetwork } from '../inboundEmail/delivered';
import { isRecord, type JsonObject } from '../types';
import type { ShopRules } from './rules';

/**
 * What the phone read on a shop's page for one parcel it added from that shop (`POST /api/packages/:id/shop-reading`),
 * and how it meets what Peek's server follows itself (docs/ARCHITECTURE.md, Import from shops; served.ts serves it):
 *
 * - a parcel only the phone can follow (Amazon's own delivery without a link): its updates are the parcel's scans, and
 *   the reading sets its stage, status line and expected day;
 * - a parcel the server follows from a link with no places (Amazon's share link): its check keeps the stage, status
 *   line and expected day, and the phone's updates are kept beside its rows (`packages.shop_updates`) and shown in
 *   their place when the parcel is served (`withShopReading`), so they notify nothing and the check never meets them.
 *   The number the page shows (`number`), which the shared page never names, is kept too (`packages.shop_number`): an
 *   outside carrier's makes the check ask that carrier with it, as the parcel's delivery partner, and follow the parcel
 *   there once it has scanned it; the shop's own (Amazon Logistics') is listed beside the link;
 * - a parcel the server follows from a carrier's number: the carrier gives the scans, and a reading is refused.
 *
 * That the parcel goes back to the shop is said on the shop's orders page alone, for any of them and long after its
 * delivery (`readShopReturn`): it is kept beside the parcel's rows too (`packages.shop_return`), whose stage stays the
 * delivery's, so nothing is checked again and calling the return off leaves the parcel delivered.
 */

/** Updates a reading keeps, the newest. */
export const MOST_SHOP_UPDATES = 50;
/** How far a reading's time may be from the server's: an app sends one as soon as it has read the page. */
const OLDEST_READING_MS = 24 * 60 * 60 * 1000;
const LATEST_READING_MS = 5 * 60 * 1000;
const STAGES: ReadonlySet<string> = new Set<ApiStage>(['pending', 'registered', 'accepted', 'in_transit', 'out_for_delivery',
  'delivered', 'customs', 'failed_attempt', 'ready_for_pickup', 'returned', 'exception']);
/** To the nanosecond: an Android phone's clock writes 3, 6 or 9 decimals. */
const DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const CODE = /^[A-Z0-9_]{1,64}$/;
/** A carrier's number, as the handover to a delivery partner takes it. */
const NUMBER = /^[A-Z0-9]{4,40}$/;

export interface ShopUpdate {
  /** `shop:<shop>:<hash>`: the same update read again keeps its id. */
  id: string;
  at: string;
  occurred_at: string;
  stage: ApiStage;
  text: string;
  place: string | null;
  /** When Peek first had the update: kept from one reading to the next, so an update read again is no news. */
  seen_at?: string;
}

export interface ShopReading {
  site: string;
  rulesVersion: string;
  readAt: string;
  stage: ApiStage | null;
  statusText: string | null;
  expectedDelivery: string | null | undefined;
  updates: ShopUpdate[];
  /** The carrier's number the page shows, capitals and digits alone; null where it shows none. */
  number: string | null;
}

/** How far a parcel's return to its shop has come, `called_off` where the orders page says nothing of one any more. */
const RETURN_STATES: ReadonlySet<unknown> = new Set<ApiShopReturn>(['under_way', 'back', 'called_off']);

export interface ShopReturnReading {
  readAt: string;
  state: ApiShopReturn;
  text: string | null;
}

/** A parcel's return as it is stored (`packages.shop_return`): when each step was first read, in the shop's words. */
export interface ShopReturn {
  started_at?: string;
  text?: string | null;
  back_at?: string;
  back_text?: string | null;
}

function text(value: unknown, name: string, most: number): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') throw new HttpError(400, `${name} must be text`);
  const trimmed = value.replace(/\s+/g, ' ').trim();
  if (codePoints(trimmed) > most) throw new HttpError(400, `${name} can be at most ${most} characters`);
  return trimmed || null;
}

function codePoints(value: string): number {
  return [...value].length;
}

function stageOf(rules: ShopRules, stage: unknown, code: unknown): ApiStage | null {
  if (stage !== undefined && stage !== null) {
    if (typeof stage !== 'string' || !STAGES.has(stage)) throw new HttpError(400, 'stage must be one of Peek\'s stages');
    return stage as ApiStage;
  }
  if (code === undefined || code === null) return null;
  if (typeof code !== 'string' || !CODE.test(code)) throw new HttpError(400, 'code must be the page\'s code');
  return rules.codes[code] ?? null;
}

/**
 * The stage an update's own words tell, for one the phone gave none: its rules know the shops' usual words, and a page can
 * say them longer or in another language ("Package is out for delivery.", "Falha na entrega ...").
 */
function wordedStage(words: string): ApiStage | null {
  const { stage, source } = classifyWording(words, 'in_transit');
  return source !== 'none' && STAGES.has(stage) ? stage : null;
}

/** An update's id: its site, its minute and its words, so a later read of the same update finds it. */
function updateId(shop: string, site: string, occurredAt: string, words: string): string {
  const hash = createHash('sha256').update(JSON.stringify([site, occurredAt.slice(0, 16), words.toLocaleLowerCase('en-US')])).digest('hex');
  return `shop:${shop}:${hash.slice(0, 32)}`;
}

/** What every reading says: the site its parcel came from, the rules its page was read with, and when. */
function readFrom(body: JsonObject, site: string, now: Date): { rulesVersion: string; readAt: string } {
  if (body.site !== site) throw new HttpError(400, 'site must be the site the parcel came from');
  const rulesVersion = text(body.rulesVersion, 'rulesVersion', 40);
  if (!rulesVersion) throw new HttpError(400, 'Send rulesVersion');
  if (body.readAt === undefined) return { rulesVersion, readAt: now.toISOString() };
  if (typeof body.readAt !== 'string' || !DATE_TIME.test(body.readAt)) throw new HttpError(400, 'readAt must be a date and time');
  const at = Date.parse(body.readAt);
  if (!(at > now.getTime() - OLDEST_READING_MS && at < now.getTime() + LATEST_READING_MS)) {
    throw new HttpError(400, 'readAt must be within the last day');
  }
  return { rulesVersion, readAt: new Date(Math.min(at, now.getTime())).toISOString() };
}

/**
 * What the orders page says of the parcel's return, or null for a reading of its Track page. The two come from two
 * pages, so a reading that says both is a 400.
 */
export function readShopReturn(body: JsonObject, site: string, now = new Date()): ShopReturnReading | null {
  if (body.returned === undefined) return null;
  const { readAt } = readFrom(body, site, now);
  if (['status', 'expectedDelivery', 'updates', 'number'].some((key) => body[key] !== undefined)) {
    throw new HttpError(400, 'Send returned without the Track page\'s reading');
  }
  if (!isRecord(body.returned) || !RETURN_STATES.has(body.returned.state)) {
    throw new HttpError(400, 'returned.state must be under_way, back or called_off');
  }
  return { readAt, state: body.returned.state as ApiShopReturn, text: text(body.returned.text, 'returned.text', 200) };
}

/** What a reading changes in a parcel's return. */
export type ShopReturnChange = 'started' | 'back' | 'called_off';

/**
 * A parcel's return after a reading, with what changed, or null where nothing did: each step keeps the first time it was
 * read. One the shop has back stays so, whatever its orders page says or leaves out later; one no longer said is off.
 */
export function nextShopReturn(stored: unknown, reading: ShopReturnReading): { next: ShopReturn | null; change: ShopReturnChange } | null {
  const kept: ShopReturn | null = isRecord(stored) ? stored : null;
  if (kept?.back_at) return null;
  if (reading.state === 'called_off') return kept ? { next: null, change: 'called_off' } : null;
  if (reading.state === 'back') return { next: { ...kept, back_at: reading.readAt, back_text: reading.text }, change: 'back' };
  return kept?.started_at ? null : { next: { started_at: reading.readAt, text: reading.text }, change: 'started' };
}

/**
 * What else a shop's delivered step may say of a locker or a point: the recipient took the parcel from it, in the
 * languages of the shops' sites ("Collected from Amazon Locker"), or sends it back there ("Return started"). A point named
 * after its collections says neither ("punto de recogida", "ponto de retirada").
 */
const COLLECTED = /(?<!\p{L}|p[uo]nto\s+(?:de\s+)?)(?:returns?|refund|collected|picked\s+up|retir[ée]e?|récupérée?|abgeholt|recogid[oa]|retirad[oa]|ritirat[oa]|recolhid[oa]|levantad[oa]|opgehaald|afgehaald|odebran[aeoy]|uthämtat|hämtat)(?!\p{L})/iu;

/** The code of a page whose parcel was taken from its locker or point (`codes`, shared/shop-import/amazon.json). */
const PICKED_UP = 'PICKED_UP';

/**
 * The updates, oldest first, with a parcel left at a locker or a pickup point waiting there, not delivered. Shops word
 * that step as a delivery ("Delivered to Amazon Locker"): it is one of a page that says the parcel waits (`waiting`), in
 * any language, and one that names a pickup network or point, no collection and no return. The newest update of such a
 * page is that step too where neither the page nor its words gave it a stage (`unstaged`). The newest update of a page
 * that says the parcel was collected (`collected`) ends the parcel, whatever its words.
 */
function atPickupPoint(updates: ShopUpdate[], { waiting, collected }: { waiting: boolean; collected: boolean }, unstaged: ReadonlySet<string>): ShopUpdate[] {
  const newest = updates.at(-1);
  return updates.map((update) => {
    if (collected && update === newest) return update;
    const left = update.stage === 'delivered' && (waiting || (namesPickupNetwork(update.text) && !COLLECTED.test(update.text)));
    return left || (waiting && update === newest && unstaged.has(update.id)) ? { ...update, stage: 'ready_for_pickup' } : update;
  });
}

/** Reads a reading's body for a parcel of `site`; anything malformed is a 400. */
export function readShopReading(body: JsonObject, rules: ShopRules, site: string, now = new Date()): ShopReading {
  const { rulesVersion, readAt } = readFrom(body, site, now);
  const status = body.status === undefined || body.status === null ? {} : body.status;
  if (!isRecord(status)) throw new HttpError(400, 'status must be an object');
  let expectedDelivery: string | null | undefined;
  if (body.expectedDelivery === null) expectedDelivery = null;
  else if (body.expectedDelivery !== undefined) {
    if (typeof body.expectedDelivery !== 'string' || !(DAY.test(body.expectedDelivery) || DATE_TIME.test(body.expectedDelivery))
      || !Number.isFinite(Date.parse(body.expectedDelivery))) {
      throw new HttpError(400, 'expectedDelivery must be a day or a date and time');
    }
    expectedDelivery = body.expectedDelivery;
  }
  const sent = body.updates ?? [];
  if (!Array.isArray(sent)) throw new HttpError(400, 'updates must be a list');
  if (sent.length > MOST_SHOP_UPDATES) throw new HttpError(400, `Send at most ${MOST_SHOP_UPDATES} updates`);
  const byId = new Map<string, ShopUpdate>();
  const unstaged = new Set<string>();
  for (const entry of sent) {
    if (!isRecord(entry)) throw new HttpError(400, 'Each update must be an object');
    if (typeof entry.at !== 'string' || !DATE_TIME.test(entry.at) || !Number.isFinite(Date.parse(entry.at))) {
      throw new HttpError(400, 'Each update needs its date and time, with its offset');
    }
    const words = text(entry.text, 'An update\'s text', 200);
    if (!words) throw new HttpError(400, 'Each update needs its text');
    const occurredAt = new Date(Date.parse(entry.at)).toISOString();
    const id = updateId(rules.shop, site, occurredAt, words);
    const stage = stageOf(rules, entry.stage, entry.code);
    if (stage) unstaged.delete(id);
    else unstaged.add(id);
    byId.set(id, {
      id, at: entry.at, occurred_at: occurredAt, text: words,
      stage: stage ?? wordedStage(words) ?? 'in_transit',
      place: text(entry.place, 'An update\'s place', 120),
    });
  }
  const said = stageOf(rules, status.stage, status.code);
  const collected = status.code === PICKED_UP;
  const updates = atPickupPoint([...byId.values()].sort((a, b) => Date.parse(a.occurred_at) - Date.parse(b.occurred_at)),
    { waiting: said === 'ready_for_pickup', collected }, unstaged);
  const newest = updates.at(-1);
  // A page that calls the drop-off at a point a delivery leaves the parcel waiting there, as its newest update does.
  const stage = said === 'delivered' && !collected && newest?.stage === 'ready_for_pickup' ? newest.stage : said ?? newest?.stage ?? null;
  const written = text(body.number, 'number', 60)?.toUpperCase().replace(/[\s-]/g, '') ?? null;
  if (written !== null && !NUMBER.test(written)) throw new HttpError(400, 'number must be the carrier\'s number, 4 to 40 letters and digits');
  return {
    site, rulesVersion, readAt, updates, expectedDelivery, number: written,
    stage,
    statusText: text(status.text, 'status.text', 200) ?? newest?.text ?? null,
  };
}

/** An update as the parcel holds it from an earlier reading. */
interface StoredShopUpdate {
  id: string;
  text: string;
  at: string;
}

/** The updates earlier readings gave the parcel: its scans where only the phone follows it, those beside its rows else. */
export function storedShopUpdates(parcel: JsonObject): StoredShopUpdate[] {
  const list = (value: unknown) => Array.isArray(value) ? value.filter(isRecord) : [];
  return [
    ...list(parcel.tracking_events).map((row) => ({ id: row.provider_event_id, text: row.description, at: row.time })),
    ...list(parcel.shop_updates).map((row) => ({ id: row.id, text: row.text, at: row.at })),
  ].filter((row): row is StoredShopUpdate => typeof row.id === 'string' && row.id.startsWith('shop:') && typeof row.text === 'string'
    && typeof row.at === 'string' && DATE_TIME.test(row.at) && Number.isFinite(Date.parse(row.at)));
}

const MINUTE_MS = 60_000;

/** The minutes a date and time is written ahead of UTC. */
function writtenOffset(at: string): number {
  const offset = /([+-])(\d{2}):(\d{2})$/.exec(at);
  return offset ? (offset[1] === '-' ? -1 : 1) * (Number(offset[2]) * 60 + Number(offset[3])) : 0;
}

/** The minutes `zone` was ahead of UTC at that instant. */
function zoneOffset(zone: string, at: number): number {
  const name = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' }).formatToParts(at)
    .find((part) => part.type === 'timeZoneName')?.value ?? '';
  return writtenOffset(name);
}

/** The same wall clock `minutes` further ahead of UTC. */
function aheadBy(at: string, minutes: number): string {
  const offset = writtenOffset(at) + minutes;
  const two = (value: number) => String(value).padStart(2, '0');
  return `${at.replace(/(?:Z|[+-]\d{2}:\d{2})$/, '')}${offset < 0 ? '-' : '+'}${two(Math.floor(Math.abs(offset) / 60))}:${two(Math.abs(offset) % 60)}`;
}

/**
 * The reading with its updates on the clock the parcel's page last named, under the ids they are stored with. A Track
 * page names the zone of its hours on some reads and not on others (one of amazon.es for a parcel that goes to
 * Portugal), and the reader takes the site's own (`siteZone`) where it names none: the whole history then stands an
 * hour off, as if each update were new. An offset the site's zone doesn't have is one the page named. Where more of the
 * reading's updates have a stored one's words and wall clock than its words and instant, one of them named and the
 * other not, they are the same updates: those read without a zone take the other's, whichever was read first. Two
 * updates of one reading are never taken for one.
 */
export function onNamedClock(reading: ShopReading, stored: readonly StoredShopUpdate[], shop: string, siteZone: string | undefined): ShopReading {
  if (!siteZone || !stored.length || !reading.updates.length) return reading;
  const named = (at: string) => writtenOffset(at) !== zoneOffset(siteZone, Date.parse(at));
  const step = (update: { text: string }, when: string | number) => `${when} ${update.text.toLocaleLowerCase('en-US')}`;
  const instant = (update: { text: string; at: string }) => step(update, Math.floor(Date.parse(update.at) / MINUTE_MS));
  const wall = (update: { text: string; at: string }) => step(update, update.at.slice(0, 16));
  const namedNow = reading.updates.some((update) => named(update.at));
  const otherwise = stored.filter((update) => named(update.at) !== namedNow);
  const byWall = new Map(otherwise.map((update) => [wall(update), update]));
  const instants = new Set(otherwise.map(instant));
  const same = reading.updates.filter((update) => byWall.has(wall(update)));
  const shifts = new Set(same.map((update) => writtenOffset(byWall.get(wall(update))!.at) - writtenOffset(update.at)));
  const moved = shifts.size === 1 && same.length > reading.updates.filter((update) => instants.has(instant(update))).length;
  const [shift] = shifts;
  const updates = moved && !namedNow ? reading.updates.map((update) => {
    const at = aheadBy(update.at, shift!);
    const occurredAt = new Date(Date.parse(at)).toISOString();
    return { ...update, at, occurred_at: occurredAt, id: updateId(shop, reading.site, occurredAt, update.text) };
  }) : reading.updates;
  // The stored update each one is, by its instant on the same clock; where the page names its zone only now, by its wall
  // clock, and that row moves to the right hour.
  const alike = new Map(stored.filter((update) => named(update.at) === (namedNow || moved)).map((update) => [instant(update), update.id]));
  const any = new Map(stored.map((update) => [instant(update), update.id]));
  const kept = updates.map((update) => ({ ...update, id: alike.get(instant(update))
    ?? (moved && namedNow ? byWall.get(wall(update))?.id : undefined) ?? any.get(instant(update)) ?? update.id }));
  return { ...reading, updates: new Set(kept.map((update) => update.id)).size === kept.length ? kept : updates };
}

/** The rows a reading writes on a parcel only the phone follows, as tracking_events stores them. */
export function shopEventRows(reading: ShopReading): JsonObject[] {
  return reading.updates.map((update) => ({
    provider_event_id: update.id,
    stage: update.stage,
    description: update.text,
    location: update.place,
    occurred_at: update.occurred_at,
    raw_data: { source: 'shop', site: reading.site, time: update.at },
  }));
}

/**
 * A reading's updates as a parcel the server follows keeps them (`packages.shop_updates`): each with when Peek first
 * had it, from the updates kept before (`stored`) or the reading's time for a new one. A reading with none, such as
 * one that gives only the number, leaves those kept before.
 */
export function keptShopUpdates(reading: ShopReading, stored: unknown): ShopUpdate[] {
  const kept = Array.isArray(stored) ? stored.filter(isRecord) : [];
  if (!reading.updates.length) return kept as unknown as ShopUpdate[];
  const seen = new Map<string, string>();
  for (const update of kept) {
    if (typeof update.id === 'string' && typeof update.seen_at === 'string') seen.set(update.id, update.seen_at);
  }
  return reading.updates.map((update) => ({ ...update, seen_at: seen.get(update.id) ?? reading.readAt }));
}
