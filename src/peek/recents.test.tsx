import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { normalizeTrackingNumber } from '../lib/carriers';
import {
  archiveRecent,
  cleanParcelName,
  forgetAllRecents,
  forgetRecent,
  freezeRecent,
  frozenOnTheWay,
  HALF_TYPED_MS,
  halfTypedLookups,
  hasUnopenedNews,
  markRecentDelivered,
  markRecentSeen,
  MAX_RECENTS,
  ownerKeyFor,
  recentFor,
  RECENTS_STORAGE_KEY,
  rememberParcel,
  renameParcel,
  SEEN_BEFORE_ANY_NEWS,
  strandedParcels,
  useRecents,
} from './recents';
import { LINK_ID, OTHER_LINK_ID, OWNER_KEY, pendingView, testView } from '../test/parcelLinks';
import { linkNote, noteLink } from './deviceNotes';

const NOW = Date.parse('2026-10-02T08:00:00Z');
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const id = (index: number) => `k7Qm2xHd9R${ALPHABET[Math.floor(index / 32)]}${ALPHABET[index % 32]}`;

afterEach(() => { forgetAllRecents(); vi.restoreAllMocks(); });

describe('the parcels of this device', () => {
  it('remembers a parcel with its key, its headline and the last answer', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView({ parcel: { expectedDelivery: '2026-10-03' } }), now: NOW });
    expect(recentFor(LINK_ID)).toEqual({
      id: LINK_ID, key: OWNER_KEY, name: null, carrier: 'dhl', stage: 'in_transit', syncStatus: 'ok',
      expectedDelivery: '2026-10-03', updatedAt: '2026-10-01T10:00:00.000Z', lastSeenAt: '2026-10-02T08:00:00.000Z',
      snapshot: testView({ parcel: { expectedDelivery: '2026-10-03' } }), openedNews: SEEN_BEFORE_ANY_NEWS,
    });
    expect(JSON.parse(localStorage.getItem(RECENTS_STORAGE_KEY)!)).toHaveLength(1);
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
  });

  it('keeps the key and the name through later answers, and takes a link’s name only when it has none', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: NOW });
    rememberParcel({ id: LINK_ID, view: testView({ stages: ['registered', 'in_transit', 'delivered'] }), suggestedName: '  From   Ada ', now: NOW + 1 });
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY, name: 'From Ada', stage: 'delivered' });
    rememberParcel({ id: LINK_ID, view: testView(), suggestedName: 'Another name', now: NOW + 2 });
    expect(recentFor(LINK_ID)!.name).toBe('From Ada');
    renameParcel(LINK_ID, 'New sneakers');
    rememberParcel({ id: LINK_ID, view: testView(), suggestedName: 'Another name', now: NOW + 3 });
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY, name: 'New sneakers' });
    renameParcel(LINK_ID, '   ');
    expect(recentFor(LINK_ID)!.name).toBeNull();
    renameParcel(OTHER_LINK_ID, 'Nothing to rename');
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
  });

  it('cleans names: no control characters, at most 80 characters', () => {
    expect(cleanParcelName('  a\u0000b​c \n d ')).toBe('a b c d');
    expect([...cleanParcelName('🎁'.repeat(90))!]).toHaveLength(80);
    expect(cleanParcelName('')).toBeNull();
    expect(cleanParcelName(null)).toBeNull();
  });

  it('lists the newest first and keeps a hundred', () => {
    for (let index = 0; index < MAX_RECENTS + 3; index += 1) {
      rememberParcel({ id: id(index), view: testView({ id: id(index) }), now: NOW + index });
    }
    const { result } = renderHook(() => useRecents());
    expect(result.current).toHaveLength(MAX_RECENTS);
    expect(result.current[0].id).toBe(id(MAX_RECENTS + 2));
    expect(result.current.at(-1)!.id).toBe(id(3));
    act(() => rememberParcel({ id: id(5), view: testView({ id: id(5) }), now: NOW + 1_000 }));
    expect(result.current[0].id).toBe(id(5));
    act(() => forgetRecent(id(5)));
    expect(result.current.some((recent) => recent.id === id(5))).toBe(false);
    act(() => forgetAllRecents());
    expect(result.current).toEqual([]);
    expect(localStorage.getItem(RECENTS_STORAGE_KEY)).toBeNull();
  });

  it('keeps its own lookups when newer links push the list past a hundred: links opened from someone else make way', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), name: 'Coffee beans', now: NOW });
    for (let index = 0; index < MAX_RECENTS + 5; index += 1) {
      rememberParcel({ id: id(index), view: testView({ id: id(index), owner: false }), now: NOW + 1 + index });
    }
    const { result } = renderHook(() => useRecents());
    expect(result.current).toHaveLength(MAX_RECENTS);
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY, name: 'Coffee beans' });
    expect(result.current.at(-1)!.id).toBe(LINK_ID);
    // The oldest links opened from someone else went: ninety-nine of them stay beside the lookup.
    expect(result.current.filter((recent) => !recent.key).map((recent) => recent.id)).toEqual(
      Array.from({ length: MAX_RECENTS - 1 }, (_, index) => id(MAX_RECENTS + 4 - index)),
    );
  });

  it('keeps a hundred lookups of its own, and no link opened from someone else once they fill the list', () => {
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false }), now: NOW + 1_000 });
    for (let index = 0; index < MAX_RECENTS + 2; index += 1) {
      rememberParcel({ id: id(index), key: OWNER_KEY, view: testView({ id: id(index) }), now: NOW + index });
    }
    const { result } = renderHook(() => useRecents());
    expect(result.current).toHaveLength(MAX_RECENTS);
    expect(result.current.every((recent) => recent.key === OWNER_KEY)).toBe(true);
    expect(result.current.at(-1)!.id).toBe(id(2));
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
  });

  it('keeps the owner key of a parcel saved in a way it cannot read, and gives it back when the link answers again', () => {
    const unreadable = { ...validRecent(), id: LINK_ID, key: OWNER_KEY, name: 'Coffee beans', snapshot: { version: 2 } };
    localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify([unreadable, validRecent()]));
    const { result } = renderHook(() => useRecents());
    expect(result.current.map((recent) => recent.id)).toEqual([OTHER_LINK_ID]);
    expect(strandedParcels()).toEqual([{ id: LINK_ID, key: OWNER_KEY }]);
    expect(ownerKeyFor(LINK_ID)).toBe(OWNER_KEY);
    // Another parcel's answer is saved: the unreadable one stays as it was.
    act(() => renameParcel(OTHER_LINK_ID, 'Shoes'));
    expect(JSON.parse(localStorage.getItem(RECENTS_STORAGE_KEY)!)).toContainEqual(unreadable);
    // Its link answers: the parcel is listed again, with its key.
    act(() => rememberParcel({ id: LINK_ID, view: testView(), now: NOW }));
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY });
    expect(strandedParcels()).toEqual([]);
    expect(JSON.parse(localStorage.getItem(RECENTS_STORAGE_KEY)!)).toHaveLength(2);
  });

  it('keeps the owner keys a list that is no longer JSON still shows, until the parcel is forgotten', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: NOW });
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false }), now: NOW + 1 });
    localStorage.setItem(RECENTS_STORAGE_KEY, localStorage.getItem(RECENTS_STORAGE_KEY)!.slice(0, -40));
    expect(recentFor(LINK_ID)).toBeNull();
    expect(strandedParcels()).toEqual([{ id: LINK_ID, key: OWNER_KEY }]);
    rememberParcel({ id: id(1), view: testView({ id: id(1), owner: false }), now: NOW + 2 });
    expect(ownerKeyFor(LINK_ID)).toBe(OWNER_KEY);
    forgetRecent(LINK_ID);
    expect(ownerKeyFor(LINK_ID)).toBeNull();
    expect(JSON.parse(localStorage.getItem(RECENTS_STORAGE_KEY)!).map((recent: { id: string }) => recent.id)).toEqual([id(1)]);
  });

  it('returns the same list while nothing changes, and follows another tab', () => {
    rememberParcel({ id: LINK_ID, view: testView(), now: NOW });
    const { result, rerender } = renderHook(() => useRecents());
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
    const other = [{ ...first[0], id: OTHER_LINK_ID, snapshot: testView({ id: OTHER_LINK_ID }) }];
    act(() => {
      localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify(other));
      window.dispatchEvent(new StorageEvent('storage', { key: RECENTS_STORAGE_KEY }));
    });
    expect(result.current.map((recent) => recent.id)).toEqual([OTHER_LINK_ID]);
    act(() => { window.dispatchEvent(new StorageEvent('storage', { key: 'something.else' })); });
    expect(result.current.map((recent) => recent.id)).toEqual([OTHER_LINK_ID]);
  });

  it('ignores what it cannot read and ids that are not links', () => {
    localStorage.setItem(RECENTS_STORAGE_KEY, '{broken');
    expect(recentFor(LINK_ID)).toBeNull();
    localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify([{ id: LINK_ID }, 'x', null, { ...validRecent(), id: 'nope' }, validRecent()]));
    const { result } = renderHook(() => useRecents());
    expect(result.current.map((recent) => recent.id)).toEqual([OTHER_LINK_ID]);
    rememberParcel({ id: 'not-a-link', view: testView(), now: NOW });
    expect(recentFor('not-a-link')).toBeNull();
  });

  it('keeps working in memory when storage refuses, without throwing', () => {
    const denied = () => { throw new DOMException('denied', 'SecurityError'); };
    vi.spyOn(window.localStorage, 'getItem').mockImplementation(denied);
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(denied);
    vi.spyOn(window.localStorage, 'removeItem').mockImplementation(denied);
    const { result } = renderHook(() => useRecents());
    expect(result.current).toEqual([]);
    act(() => rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: NOW }));
    expect(result.current.map((recent) => recent.id)).toEqual([LINK_ID]);
    act(() => renameParcel(LINK_ID, 'Kept in memory'));
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY, name: 'Kept in memory' });
    act(() => forgetRecent(LINK_ID));
    expect(result.current).toEqual([]);
    act(() => forgetAllRecents());
  });
});

function validRecent() {
  return {
    id: OTHER_LINK_ID, key: null, name: null, carrier: 'dhl', stage: 'in_transit', syncStatus: 'ok',
    expectedDelivery: null, updatedAt: null, lastSeenAt: '2026-10-02T08:00:00.000Z', snapshot: testView({ id: OTHER_LINK_ID }),
  };
}

describe('an archived parcel', () => {
  it('stays archived through later answers and once forgotten by the service, until it is restored', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: NOW });
    archiveRecent(LINK_ID, true, NOW + 1_000);
    expect(recentFor(LINK_ID)?.archivedAt).toBe('2026-10-02T08:00:01.000Z');
    // Archiving it again keeps the first date.
    archiveRecent(LINK_ID, true, NOW + 2_000);
    rememberParcel({ id: LINK_ID, view: testView({ stages: ['in_transit', 'delivered'] }), now: NOW + 3_000 });
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY, stage: 'delivered', archivedAt: '2026-10-02T08:00:01.000Z' });
    freezeRecent(LINK_ID, NOW + 4_000);
    expect(recentFor(LINK_ID)).toMatchObject({ frozen: expect.any(String), archivedAt: '2026-10-02T08:00:01.000Z' });

    archiveRecent(LINK_ID, false);
    expect(recentFor(LINK_ID)?.archivedAt).toBeUndefined();
    expect(localStorage.getItem(RECENTS_STORAGE_KEY)).not.toContain('archivedAt');
    archiveRecent(OTHER_LINK_ID, true);
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
  });

  it('is not listed when its date is not text', () => {
    rememberParcel({ id: LINK_ID, view: testView(), now: NOW });
    const [saved] = JSON.parse(localStorage.getItem(RECENTS_STORAGE_KEY)!) as object[];
    localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify([{ ...saved, archivedAt: 3 }]));
    expect(recentFor(LINK_ID)).toBeNull();
  });
});

describe('a lookup the service has forgotten', () => {
  it('keeps the copy of its own lookup, without its key or notes, and drops a copy of someone else’s link', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), name: 'Boots', now: NOW });
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false }), now: NOW });
    noteLink(LINK_ID, { muted: true });
    expect(freezeRecent(LINK_ID, NOW + 1_000)).toBe(true);
    expect(recentFor(LINK_ID)).toMatchObject({ key: null, name: 'Boots', frozen: '2026-10-02T08:00:01.000Z', snapshot: testView() });
    expect(ownerKeyFor(LINK_ID)).toBeNull();
    expect(linkNote(LINK_ID)).toEqual({});
    // Found gone again, the copy stays as it was.
    expect(freezeRecent(LINK_ID, NOW + 2_000)).toBe(true);
    expect(recentFor(LINK_ID)?.frozen).toBe('2026-10-02T08:00:01.000Z');
    expect(freezeRecent(OTHER_LINK_ID)).toBe(false);
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
  });

  it('marks the copy of a parcel still on its way, not one whose journey ended', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: NOW });
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: testView({ id: OTHER_LINK_ID, stages: ['in_transit', 'delivered'] }), now: NOW });
    expect(frozenOnTheWay(recentFor(LINK_ID)!)).toBe(false);
    freezeRecent(LINK_ID);
    freezeRecent(OTHER_LINK_ID);
    expect(frozenOnTheWay(recentFor(LINK_ID)!)).toBe(true);
    expect(frozenOnTheWay(recentFor(OTHER_LINK_ID)!)).toBe(false);
  });

  it('gives way to a new lookup of the same number, and to any parcel when the list is full', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: NOW });
    freezeRecent(LINK_ID);
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: testView({ id: OTHER_LINK_ID }), now: NOW + 1 });
    expect(recentFor(LINK_ID)).toBeNull();
    // Its name goes along, unless the new lookup was given one.
    renameParcel(OTHER_LINK_ID, 'Lamp');
    freezeRecent(OTHER_LINK_ID);
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), suggestedName: 'Boots', now: NOW + 2 });
    expect(recentFor(LINK_ID)?.name).toBe('Lamp');
    freezeRecent(LINK_ID);
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: testView({ id: OTHER_LINK_ID }), name: 'Desk lamp', now: NOW + 3 });
    expect(recentFor(OTHER_LINK_ID)?.name).toBe('Desk lamp');

    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView({ parcel: { trackingNumber: '1234567898' } }), now: NOW - 1 });
    freezeRecent(LINK_ID);
    for (let index = 0; index < MAX_RECENTS - 1; index += 1) {
      rememberParcel({ id: id(index), view: testView({ id: id(index), owner: false }), now: NOW - 10_000 - index });
    }
    // A link opened from someone else, older than the copy, still keeps its place before it.
    expect(recentFor(LINK_ID)).toBeNull();
    expect(recentFor(id(MAX_RECENTS - 2))).not.toBeNull();
  });
});

describe('news since this device last opened a parcel', () => {
  /** An answer once the parcel's first check has landed, with the time Peek stored its latest scan. */
  const scanned = (newsAt?: string, overrides: Parameters<typeof testView>[0] = {}) =>
    testView({ ...overrides, parcel: { newsAt, lastSyncedAt: '2026-11-15T08:00:00Z', ...overrides.parcel } });
  const marked = () => hasUnopenedNews(recentFor(LINK_ID)!);

  it('starts a parcel as seen, marks a scan stored after that until the parcel is opened, and keeps that in the browser', () => {
    rememberParcel({ id: LINK_ID, view: scanned('2026-11-15T09:00:00.12+00:00'), now: NOW });
    expect(marked()).toBe(false);
    // Read while the server was checking it: the answer is no news, and a later one still is.
    rememberParcel({ id: LINK_ID, view: scanned('2026-11-15T09:00:00.12+00:00', { parcel: { syncStatus: 'syncing' } }), now: NOW + 1 });
    expect(marked()).toBe(false);
    rememberParcel({ id: LINK_ID, view: scanned('2026-11-15T10:00:00.5+00:00'), now: NOW + 2 });
    expect(marked()).toBe(true);
    markRecentSeen(LINK_ID, '2026-11-15T10:00:00.5+00:00');
    expect(marked()).toBe(false);
    expect(JSON.parse(localStorage.getItem(RECENTS_STORAGE_KEY)!)[0]).toMatchObject({ openedNews: '2026-11-15T10:00:00.5+00:00' });
    // Other parcels keep theirs.
    markRecentSeen(OTHER_LINK_ID, '2026-11-15T10:00:00.5+00:00');
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
  });

  it('marks the first scan of a parcel listed while its carrier had nothing to tell', () => {
    rememberParcel({ id: LINK_ID, view: scanned(undefined, { stages: [] }), now: NOW });
    expect(recentFor(LINK_ID)!.openedNews).toBe(SEEN_BEFORE_ANY_NEWS);
    expect(marked()).toBe(false);
    rememberParcel({ id: LINK_ID, view: scanned('2026-11-15T09:00:00Z'), now: NOW + 1 });
    expect(marked()).toBe(true);
  });

  it('takes a lookup’s first answer as seen: what the carrier first tells is not news', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: pendingView(), now: NOW });
    rememberParcel({ id: LINK_ID, view: scanned('2026-11-15T09:00:00Z'), now: NOW + 1 });
    expect(marked()).toBe(false);
  });

  it.each([
    ['before the mark', {}],
    // The version before noted every parcel as seen before any news, as links did not tell theirs.
    ['while its link told no news', { seenNews: SEEN_BEFORE_ANY_NEWS }],
  ])('starts a parcel saved %s as seen with its next answer: nobody comes back to a wall of dots', (_, noted) => {
    rememberParcel({ id: LINK_ID, view: scanned('2026-11-15T09:00:00Z'), now: NOW });
    // As a version before saved it: no news in its answer.
    const [saved] = JSON.parse(localStorage.getItem(RECENTS_STORAGE_KEY)!);
    delete saved.openedNews;
    delete saved.snapshot.parcel.newsAt;
    localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify([{ ...saved, ...noted }]));
    expect(recentFor(LINK_ID)!.openedNews).toBeUndefined();
    expect(marked()).toBe(false);
    rememberParcel({ id: LINK_ID, view: scanned('2026-11-15T10:00:00Z'), now: NOW + 1 });
    expect(marked()).toBe(false);
    rememberParcel({ id: LINK_ID, view: scanned('2026-11-15T11:00:00Z'), now: NOW + 2 });
    expect(marked()).toBe(true);
  });
});

describe('a number half typed', () => {
  // Looked up here a minute before NOW, with no scan yet.
  const halfTyped = (number = '1234567', overrides: { stages?: ('pending' | 'in_transit')[]; createdAt?: string } = {}) => {
    const view = testView({ id: OTHER_LINK_ID, parcel: { trackingNumber: number, syncStatus: 'pending' }, stages: overrides.stages ?? ['pending'] });
    return { ...view, link: { ...view.link, createdAt: overrides.createdAt ?? new Date(NOW - 60_000).toISOString() } };
  };

  it('is the start of the number looked up next, minutes later', () => {
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: halfTyped(), now: NOW - 60_000 });
    expect(halfTypedLookups('1234567899', normalizeTrackingNumber, NOW).map(({ id }) => id)).toEqual([OTHER_LINK_ID]);
    // Spaces and case are the number's spelling, not another number.
    expect(halfTypedLookups('12345 67899', normalizeTrackingNumber, NOW).map(({ id }) => id)).toEqual([OTHER_LINK_ID]);
    // The same number, a number it doesn't start, or one shorter is another lookup.
    expect(halfTypedLookups('1234567', normalizeTrackingNumber, NOW)).toEqual([]);
    expect(halfTypedLookups('2234567899', normalizeTrackingNumber, NOW)).toEqual([]);
    expect(halfTypedLookups('123456', normalizeTrackingNumber, NOW)).toEqual([]);
  });

  it('stays once it is older, has a scan, is named or archived here, or isn’t this device’s lookup', () => {
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: halfTyped(), now: NOW });
    expect(halfTypedLookups('1234567899', normalizeTrackingNumber, NOW + HALF_TYPED_MS + 1)).toEqual([]);
    rememberParcel({ id: OTHER_LINK_ID, view: halfTyped('1234567', { stages: ['pending', 'in_transit'] }), now: NOW });
    expect(halfTypedLookups('1234567899', normalizeTrackingNumber, NOW)).toEqual([]);
    rememberParcel({ id: OTHER_LINK_ID, view: halfTyped(), name: 'Shoes', now: NOW });
    expect(halfTypedLookups('1234567899', normalizeTrackingNumber, NOW)).toEqual([]);
    rememberParcel({ id: OTHER_LINK_ID, view: halfTyped(), name: null, now: NOW });
    archiveRecent(OTHER_LINK_ID, true, NOW);
    expect(halfTypedLookups('1234567899', normalizeTrackingNumber, NOW)).toEqual([]);
    forgetAllRecents();
    rememberParcel({ id: OTHER_LINK_ID, view: halfTyped(), now: NOW });
    expect(halfTypedLookups('1234567899', normalizeTrackingNumber, NOW)).toEqual([]);
  });
});

describe('a parcel this device marked as delivered', () => {
  const MARK = '2026-10-02T09:00:00.000Z';

  it('shows the mark as its last step, in its headline too, and takes it back', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: NOW });
    markRecentDelivered(LINK_ID, true, Date.parse(MARK));
    const marked = recentFor(LINK_ID)!;
    expect(marked).toMatchObject({ markedDeliveredAt: MARK, stage: 'delivered', updatedAt: MARK });
    expect(marked.snapshot.parcel.events.at(-1)).toMatchObject({ stage: 'delivered', occurredAt: MARK, marked: true });
    // Marking again keeps the first moment.
    markRecentDelivered(LINK_ID, true, Date.parse(MARK) + 60_000);
    expect(recentFor(LINK_ID)!.markedDeliveredAt).toBe(MARK);
    markRecentDelivered(LINK_ID, false);
    expect(recentFor(LINK_ID)).not.toHaveProperty('markedDeliveredAt');
    expect(recentFor(LINK_ID)).toMatchObject({ stage: 'in_transit', snapshot: testView() });
  });

  it('keeps the mark over a scan its carrier dated ahead before the tap, until the carrier says more', () => {
    const ahead = testView();
    ahead.parcel.events.push({ ...ahead.parcel.events[1], id: 'ahead', stage: 'out_for_delivery', occurredAt: '2026-10-02T14:00:00.000Z' });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: ahead, now: NOW });
    markRecentDelivered(LINK_ID, true, Date.parse(MARK));
    expect(recentFor(LINK_ID)).toMatchObject({ markedDeliveredAt: MARK, stage: 'delivered', updatedAt: MARK });
    rememberParcel({ id: LINK_ID, view: ahead, now: NOW + 1 });
    expect(recentFor(LINK_ID)).toMatchObject({ markedDeliveredAt: MARK, stage: 'delivered' });
    const later = structuredClone(ahead);
    later.parcel.events.push({ ...later.parcel.events[1], id: 'later', stage: 'failed_attempt', occurredAt: '2026-10-02T15:00:00.000Z' });
    rememberParcel({ id: LINK_ID, view: later, now: NOW + 2 });
    expect(recentFor(LINK_ID)).not.toHaveProperty('markedDeliveredAt');
    expect(recentFor(LINK_ID)!.stage).toBe('failed_attempt');
  });

  it('keeps the mark through answers that say nothing newer, and drops it once the carrier says more', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: NOW });
    markRecentDelivered(LINK_ID, true, Date.parse(MARK));
    rememberParcel({ id: LINK_ID, view: testView(), now: NOW + 1 });
    expect(recentFor(LINK_ID)).toMatchObject({ markedDeliveredAt: MARK, stage: 'delivered' });
    // A scan after the mark.
    const later = testView();
    later.parcel.events.push({ ...later.parcel.events[1], id: 'later', stage: 'out_for_delivery', occurredAt: '2026-10-02T10:00:00.000Z' });
    rememberParcel({ id: LINK_ID, view: later, now: NOW + 2 });
    expect(recentFor(LINK_ID)).not.toHaveProperty('markedDeliveredAt');
    expect(recentFor(LINK_ID)!.stage).toBe('out_for_delivery');
    // The carrier's delivery, even one dated before the mark.
    markRecentDelivered(LINK_ID, true, Date.parse('2026-10-02T11:00:00.000Z'));
    rememberParcel({ id: LINK_ID, view: testView({ stages: ['registered', 'in_transit', 'delivered'] }), now: NOW + 3 });
    expect(recentFor(LINK_ID)).not.toHaveProperty('markedDeliveredAt');
    expect(recentFor(LINK_ID)!.snapshot.parcel.events.some((event) => event.marked)).toBe(false);
  });
});
