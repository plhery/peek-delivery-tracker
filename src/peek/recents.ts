import { useSyncExternalStore } from 'react';
import { markOvertaken, withDeliveryMark } from '../lib/markedDelivery';
import { forgetNoteDrafts, GUEST, noteDraft } from '../lib/noteDraft';
import { clipNote } from '../lib/parcelNote';
import { shopName } from '../lib/shops';
import { currentEvent, isFinal } from '../lib/stages';
import type { CarrierId, Stage, SyncStatus } from '../types';
import { forgetAllLinkNotes, forgetLinkNote } from './deviceNotes';
import { deviceOrderCount } from './deviceOrders';
import { deviceNoteFiles, deviceNoteFilesOf, forgetAllDeviceNoteFiles, forgetDeviceNoteFiles, moveDeviceNoteFiles } from './noteFiles';
import { isParcelLinkId, type ParcelLinkView } from './linkModel';
import { cleanParcelName } from './parcelName';
import { savePushNames } from './pushNames';

export { cleanParcelName, MAX_NAME_LENGTH } from './parcelName';

/**
 * "On this device": the parcels this browser looked up or opened through a
 * link. Their names and owner keys live here and nowhere else.
 */
export const RECENTS_STORAGE_KEY = 'sdt.peek.parcels.v1'; // gitleaks:allow -- public localStorage name
/**
 * The list keeps a hundred parcels, less the orders the device keeps ([deviceOrders.ts](./deviceOrders.ts)). A
 * lookup's copy the service has forgotten makes way first, then links opened from someone else: the owner key of a
 * lookup of this device's own is the only way to forget the parcel or keep it in an account.
 */
export const MAX_RECENTS = 100;
const eventName = 'peek-recents-change';
/** What a parcel opened before its first scan keeps as seen: any scan is news after it. */
export const SEEN_BEFORE_ANY_NEWS = '1970-01-01T00:00:00Z';

export interface RecentParcel {
  id: string;
  /** The owner key, when this device made the lookup. */
  key: string | null;
  /** The name this device gave the parcel. */
  name: string | null;
  carrier: CarrierId;
  /** What a list row needs for its headline, without opening the snapshot. */
  stage: Stage | null;
  syncStatus: SyncStatus;
  expectedDelivery: string | null;
  /** When the carrier last reported something. */
  updatedAt: string | null;
  /** When this device last got an answer for the parcel. */
  lastSeenAt: string;
  /** The last answer, shown while offline. */
  snapshot: ParcelLinkView;
  /**
   * The parcel's `newsAt` as this device last opened it, or SEEN_BEFORE_ANY_NEWS: a later one marks its card.
   * A parcel saved before the mark has none, and starts as seen with its next answer.
   */
  openedNews?: string;
  /**
   * When this device found that the service had forgotten its lookup. The parcel then stays as it was last
   * shown, no longer updated and without its key, until it is removed from the device.
   */
  frozen?: string;
  /**
   * When this device archived the parcel: the list shows it under Archived, never leads with it nor reads it in the
   * background, and an account it is kept in archives it too. Its alerts stay as they were.
   */
  archivedAt?: string;
  /**
   * The private note this device keeps about its own lookup, which goes into an account with it. Its photos and PDFs
   * are kept apart ([noteFiles.ts](./noteFiles.ts)).
   */
  note?: string;
  /**
   * The shop the parcel came from, as `/api/orders` stores a name (lib/shops.ts): the shop of the order whose number
   * it is. It stays on the device, as the name does, and goes into an account with the parcel.
   */
  shop?: string;
  /**
   * When this device's reader marked the parcel as delivered, which its carrier never said (markedDelivery.ts). The
   * snapshot shows the mark as its last step; an answer whose scans overtake it takes it away.
   */
  markedDeliveredAt?: string;
}

/**
 * A saved parcel this version cannot read, such as one another version wrote,
 * that still has its link and owner key. It is kept as it was saved, never
 * listed, and forgotten with the others.
 */
export interface StrandedParcel {
  id: string;
  key: string;
}

type Stored = StrandedParcel & Record<string, unknown>;

const EMPTY: RecentParcel[] = [];
const NONE: Stored[] = [];
// Storage that cannot be read or written leaves the list working for as long as the page lives.
let memory: string | null = null;
let storageFailed = false;
let cached: { raw: string | null; list: RecentParcel[]; stranded: Stored[] } = { raw: null, list: EMPTY, stranded: NONE };

function isRecent(value: unknown): value is RecentParcel {
  if (!value || typeof value !== 'object') return false;
  const recent = value as Partial<RecentParcel>;
  return isParcelLinkId(recent.id) && typeof recent.carrier === 'string' && typeof recent.lastSeenAt === 'string'
    && (recent.key === null || typeof recent.key === 'string') && (recent.name === null || typeof recent.name === 'string')
    && (recent.frozen === undefined || typeof recent.frozen === 'string')
    && (recent.archivedAt === undefined || typeof recent.archivedAt === 'string')
    && (recent.note === undefined || typeof recent.note === 'string')
    && (recent.shop === undefined || typeof recent.shop === 'string')
    && (recent.markedDeliveredAt === undefined || typeof recent.markedDeliveredAt === 'string')
    && !!recent.snapshot && typeof recent.snapshot === 'object'
    && !!recent.snapshot.link && !!recent.snapshot.parcel && Array.isArray(recent.snapshot.parcel.events);
}

function stored(): string | null {
  if (storageFailed) return memory;
  try { return window.localStorage.getItem(RECENTS_STORAGE_KEY); } catch { return memory; }
}

function isStranded(value: unknown): value is Stored {
  if (!value || typeof value !== 'object') return false;
  const { id, key } = value as Partial<StrandedParcel>;
  return isParcelLinkId(id) && typeof key === 'string' && key.length > 0;
}

/** The owner keys a list that is no longer JSON still shows: every parcel is saved with its id and key first. */
function keysIn(raw: string): Stored[] {
  return [...raw.matchAll(/"id":"([^"\\]+)","key":"([A-Za-z0-9_-]+)"/g)]
    .map(([, id, key]) => ({ id, key }))
    .filter((found) => isParcelLinkId(found.id));
}

function load(): typeof cached {
  const raw = stored();
  if (raw === cached.raw) return cached;
  let list = EMPTY;
  let stranded = NONE;
  try {
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (Array.isArray(value)) {
      list = value.filter(isRecent);
      stranded = value.filter((entry) => !isRecent(entry) && isStranded(entry));
    }
  } catch {
    // A damaged list lists nothing, and keeps the owner keys it still shows.
    stranded = raw ? keysIn(raw) : NONE;
  }
  cached = { raw, list, stranded };
  return cached;
}

function read(): RecentParcel[] {
  return load().list;
}

/** The names this device gave its parcels, by link, where the push worker reads them (pushNames.ts). */
function shareNames(list: readonly RecentParcel[]) {
  void savePushNames(Object.fromEntries(list.flatMap((recent) => recent.name ? [[recent.id, recent.name]] : [])));
}

function write(list: RecentParcel[], stranded: readonly Stored[] = load().stranded) {
  const ordered = [...list].sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt));
  // The orders take their room; an order is kept only while there is some, so a lookup's own copy always fits.
  const most = Math.max(1, MAX_RECENTS - deviceOrderCount());
  const owned = ordered.filter((recent) => recent.key).slice(0, most);
  const viewed = ordered.filter((recent) => !recent.key && !recent.frozen).slice(0, Math.max(0, most - owned.length));
  const frozen = ordered.filter((recent) => recent.frozen).slice(0, Math.max(0, most - owned.length - viewed.length));
  const kept = new Set([...owned, ...viewed, ...frozen]);
  const listed = new Set([...kept].map((recent) => recent.id));
  const saved: object[] = [
    ...ordered.filter((recent) => kept.has(recent)),
    ...stranded.filter((entry, index) => !listed.has(entry.id) && stranded.findIndex((other) => other.id === entry.id) === index).slice(0, MAX_RECENTS),
  ];
  memory = saved.length ? JSON.stringify(saved) : null;
  try {
    if (memory) window.localStorage.setItem(RECENTS_STORAGE_KEY, memory);
    else window.localStorage.removeItem(RECENTS_STORAGE_KEY);
    storageFailed = false;
  } catch {
    storageFailed = true;
  }
  shareNames([...kept]);
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(eventName));
}

function subscribe(notify: () => void) {
  // The names saved before the push worker read them, or by another tab, as the list is first shown.
  shareNames(read());
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== RECENTS_STORAGE_KEY) return;
    // Another tab's list replaces this page's copy.
    storageFailed = false;
    notify();
  };
  window.addEventListener(eventName, notify);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(eventName, notify);
    window.removeEventListener('storage', onStorage);
  };
}

/** The parcels of this device, newest first. */
export function useRecents(): RecentParcel[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** The same, read outside a component, such as by an assistant's call (devicePageTools.ts). */
export function deviceRecents(): RecentParcel[] {
  return read();
}

export function recentFor(id: string): RecentParcel | null {
  return read().find((recent) => recent.id === id) ?? null;
}

/** How many more parcels or orders the device can keep before a new parcel pushes out an old one. */
export function recentsRoom(): number {
  return Math.max(0, MAX_RECENTS - read().length - deviceOrderCount());
}

/** The parcels this device holds the owner key of but cannot list. */
export function strandedParcels(): StrandedParcel[] {
  return load().stranded.map(({ id, key }) => ({ id, key }));
}

/** The owner key this device holds for a link, listed or not. */
export function ownerKeyFor(id: string): string | null {
  const { list, stranded } = load();
  return list.find((recent) => recent.id === id)?.key ?? stranded.find((entry) => entry.id === id)?.key ?? null;
}

/**
 * Saves the latest answer for a parcel. A key or a name the device already
 * has stays; `suggestedName` (the name a shared link carries) is taken only
 * when the device has none. What the device opened stays too: a parcel starts
 * as seen as it is first listed, and again with its first answer, as the
 * server starts an account's parcel. A copy of a forgotten lookup of the same
 * number makes way: the new answer follows the parcel again.
 */
export function rememberParcel({ id, view, key, name, shop, suggestedName, suggestedShop, now = Date.now() }: {
  id: string;
  view: ParcelLinkView;
  key?: string | null;
  name?: string | null;
  /** The shop it came from; left out, the device's stays. */
  shop?: string | null;
  suggestedName?: string | null;
  /** The shop a shared link names, kept while the device has none for the parcel. */
  suggestedShop?: string | null;
  now?: number;
}): void {
  if (!isParcelLinkId(id)) return;
  const { list, stranded } = load();
  const existing = list.find((recent) => recent.id === id);
  const current = currentEvent(view.parcel.events, view.parcel.returnHeld);
  const firstAnswer = !existing?.snapshot.parcel.lastSyncedAt && !!view.parcel.lastSyncedAt;
  const kept = typeof existing?.openedNews === 'string' && !firstAnswer ? existing.openedNews : null;
  const number = view.parcel.trackingNumber;
  const superseded = (candidate: RecentParcel) => !!number && !!candidate.frozen && candidate.snapshot.parcel.trackingNumber === number;
  // A new lookup that takes a frozen copy's place takes its name, note, shop and files along.
  const replaced = list.filter((candidate) => candidate.id !== id && superseded(candidate));
  const note = existing?.note ?? replaced.find((candidate) => candidate.note)?.note;
  const fromShop = (shop !== undefined ? shopName(shop) : null) ?? existing?.shop ?? replaced.find((candidate) => candidate.shop)?.shop
    ?? shopName(suggestedShop) ?? undefined;
  const marked = existing?.markedDeliveredAt && !markOvertaken(view.parcel.events, existing.markedDeliveredAt, existing.snapshot.parcel.events)
    ? existing.markedDeliveredAt : undefined;
  const recent: RecentParcel = withMark({
    id,
    // A parcel saved in a way this version could not read gets its key back.
    key: key ?? existing?.key ?? stranded.find((entry) => entry.id === id)?.key ?? null,
    name: (name !== undefined ? cleanParcelName(name) : existing?.name) ?? replaced.find((candidate) => candidate.name)?.name
      ?? cleanParcelName(suggestedName),
    carrier: view.parcel.carrier,
    stage: current?.stage ?? null,
    syncStatus: view.parcel.syncStatus,
    expectedDelivery: view.parcel.expectedDelivery ?? null,
    updatedAt: current?.occurredAt ?? null,
    lastSeenAt: new Date(now).toISOString(),
    // A check under way as the parcel is saved is long over when the copy is next shown (parcelCheck.ts).
    snapshot: view.parcel.checkingSince ? { ...view, parcel: { ...view.parcel, checkingSince: undefined, checkingReason: undefined, checkingQueued: undefined } } : view,
    openedNews: kept ?? view.parcel.newsAt ?? SEEN_BEFORE_ANY_NEWS,
    ...(existing?.archivedAt ? { archivedAt: existing.archivedAt } : {}),
    ...(note ? { note } : {}),
    ...(fromShop ? { shop: fromShop } : {}),
  }, marked);
  write([recent, ...list.filter((candidate) => candidate.id !== id && !superseded(candidate))], stranded.filter((entry) => entry.id !== id));
  for (const old of replaced) void moveDeviceNoteFiles(old.id, id);
}

/** The parcel as its snapshot shows it with the device's mark of delivery, or without one: its headline follows. */
function withMark(recent: RecentParcel, markedAt: string | undefined): RecentParcel {
  const parcel = withDeliveryMark(recent.snapshot.parcel, markedAt);
  const current = currentEvent(parcel.events, parcel.returnHeld);
  const next: RecentParcel = {
    ...recent,
    stage: current?.stage ?? null,
    updatedAt: current?.occurredAt ?? null,
    snapshot: parcel === recent.snapshot.parcel ? recent.snapshot : { ...recent.snapshot, parcel },
    markedDeliveredAt: markedAt,
  };
  if (!markedAt) delete next.markedDeliveredAt;
  return next;
}

/**
 * Marks a parcel on this device as delivered by its reader's word, from now, or takes the mark back. Its link is then
 * read out of sight (deviceList.ts, useParcelLink.ts): the reader has it, so opening it no longer asks for checks.
 */
export function markRecentDelivered(id: string, delivered: boolean, now = Date.now()): void {
  const list = read();
  if (!list.some((recent) => recent.id === id && !!recent.markedDeliveredAt !== delivered)) return;
  const at = delivered ? new Date(now).toISOString() : undefined;
  write(list.map((recent) => recent.id === id ? withMark(recent, at) : recent));
}

/**
 * The service no longer has the link. A lookup this device made keeps its last answer, marked as no longer
 * updated, without its key and what the device noted about the link; a link opened from someone else goes, as the
 * answer doesn't say why it ended. Returns whether the parcel stays.
 */
export function freezeRecent(id: string, now = Date.now()): boolean {
  const { list } = load();
  const own = list.find((recent) => recent.id === id);
  if (own?.frozen) return true;
  if (!own?.key) {
    forgetRecent(id);
    return false;
  }
  forgetLinkNote(id);
  write(list.map((recent) => recent === own ? { ...recent, key: null, frozen: new Date(now).toISOString() } : recent));
  return true;
}

/** A copy no longer updated of a parcel that was still on its way: what its card says is old news, and it has no estimate. */
export function frozenOnTheWay(recent: RecentParcel): boolean {
  return !!recent.frozen && !(recent.stage && isFinal(recent.stage));
}

/**
 * Whether a scan reached the parcel after this device last opened it: the account's rule (`hasNewUpdate`), compared
 * here so that the alerts this list serves don't import the notification preferences that import them.
 */
export function hasUnopenedNews(recent: RecentParcel): boolean {
  const news = recent.snapshot.parcel.newsAt;
  return !!news && typeof recent.openedNews === 'string' && Date.parse(news) > Date.parse(recent.openedNews);
}

/** The parcel was opened with the news it holds: its card loses its mark. */
export function markRecentSeen(id: string, newsAt: string): void {
  const list = read();
  if (!list.some((recent) => recent.id === id && recent.openedNews !== newsAt)) return;
  write(list.map((recent) => recent.id === id ? { ...recent, openedNews: newsAt } : recent));
}

/** Names a parcel on this device; an empty name removes it. */
export function renameParcel(id: string, name: string | null): void {
  const list = read();
  if (!list.some((recent) => recent.id === id)) return;
  write(list.map((recent) => recent.id === id ? { ...recent, name: cleanParcelName(name) } : recent));
}

/** Says which shop a parcel on this device came from, as an order's number gives it the order's; a blank name changes nothing. */
export function shopParcel(id: string, shop: string | null | undefined): void {
  const name = shopName(shop);
  const list = read();
  if (!name || !list.some((recent) => recent.id === id && recent.shop !== name)) return;
  write(list.map((recent) => recent.id === id ? { ...recent, shop: name } : recent));
}

/** Keeps a private note about a parcel on this device; blank text removes it. */
export function noteParcel(id: string, note: string | null): void {
  const list = read();
  if (!list.some((recent) => recent.id === id)) return;
  const text = note?.trim() ? clipNote(note.trim()) : undefined;
  write(list.map((recent) => {
    if (recent.id !== id) return recent;
    const next = { ...recent, note: text };
    if (!text) delete next.note;
    return next;
  }));
}

/** Archives a parcel on this device, or brings it back to the list. */
export function archiveRecent(id: string, archived: boolean, now = Date.now()): void {
  const list = read();
  if (!list.some((recent) => recent.id === id && !!recent.archivedAt !== archived)) return;
  // Undefined is left out of what is saved.
  const archivedAt = archived ? new Date(now).toISOString() : undefined;
  write(list.map((recent) => recent.id === id ? { ...recent, archivedAt } : recent));
}

/** How long after its lookup a number can still be the start of the next one typed. */
export const HALF_TYPED_MS = 10 * 60_000;

/**
 * This device's own lookups that one of `number` takes the place of: the start of that number, looked up here within
 * the last minutes and with no scan yet, which was the number half typed. An older lookup, one with a scan, one named
 * or archived here, one with a note, and a link opened from someone else all stay.
 */
export function halfTypedLookups(number: string, normalizeTrackingNumber: (number: string) => string, now = Date.now()): (RecentParcel & { key: string })[] {
  const typed = normalizeTrackingNumber(number);
  return load().list.filter((recent): recent is RecentParcel & { key: string } => {
    const { link, parcel } = recent.snapshot;
    const start = normalizeTrackingNumber(parcel.trackingNumber);
    const age = now - Date.parse(link.createdAt);
    return Boolean(recent.key) && !recent.frozen && !recent.archivedAt && !recent.name && !recent.note && link.kind === 'lookup'
      && !deviceNoteFilesOf(deviceNoteFiles(), recent.id).length
      && start.length > 0 && typed.length > start.length && typed.startsWith(start)
      && age >= 0 && age <= HALF_TYPED_MS && parcel.events.every((event) => event.stage === 'pending');
  });
}

/** Drops the device's copy, with what it noted about the link. The server's is forgotten with `forgetParcelLink`. */
export function forgetRecent(id: string): void {
  const { list, stranded } = load();
  if (list.some((recent) => recent.id === id) || stranded.some((entry) => entry.id === id)) {
    write(list.filter((recent) => recent.id !== id), stranded.filter((entry) => entry.id !== id));
  }
  forgetLinkNote(id);
  noteDraft(GUEST, id).forget();
  void forgetDeviceNoteFiles(id);
}

export function forgetAllRecents(): void {
  write([], []);
  forgetAllLinkNotes();
  forgetNoteDrafts();
  void forgetAllDeviceNoteFiles();
}
