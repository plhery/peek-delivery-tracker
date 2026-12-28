import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { ApiAuthenticationError } from '../lib/apiClient';
import { createDemoRepo } from '../store/demoRepo';
import { LINK_ID, OTHER_LINK_ID, OWNER_KEY, testView } from '../test/parcelLinks';
import { askToKeep } from '../test/pendingKeep';
import { createDemoLinks } from './demoLinks';
import { ParcelLinkError, type ParcelLinksClient } from './links';
import {
  announceKeepOutcome,
  clearPendingKeep,
  keepParcelLink,
  keepPendingInDemo,
  keepPendingParcel,
  onKeepOutcome,
  PENDING_KEEP_STORAGE_KEY,
  pendingKeep,
  rememberPendingKeep,
  takeDoubtfulKeep,
  type KeepOutcome,
} from './pending';
import * as keptNotes from './keptNotes';
import { noteLink } from './deviceNotes';
import { archiveRecent, forgetAllRecents, markRecentDelivered, noteParcel, recentFor, rememberParcel, renameParcel, shopParcel } from './recents';

const mocks = vi.hoisted(() => ({
  claim: vi.fn(),
  endAlert: vi.fn(),
  demo: null as ParcelLinksClient | null,
}));
vi.mock('./links', async (original) => ({
  ...await original<typeof import('./links')>(),
  claimParcelLinks: mocks.claim,
  readParcelLink: (...call: Parameters<ParcelLinksClient['readParcelLink']>) => mocks.demo!.readParcelLink(...call),
  forgetParcelLink: (...call: Parameters<ParcelLinksClient['forgetParcelLink']>) => mocks.demo!.forgetParcelLink(...call),
}));

vi.mock('./alerts', async (original) => ({ ...await original<typeof import('./alerts')>(), endKeptParcelAlert: mocks.endAlert }));

const auth = { userId: 'user-1', getAccessToken: async () => 'token' };
let heard: KeepOutcome[] = [];
let stop = () => {};

beforeEach(() => {
  mocks.claim.mockReset();
  mocks.endAlert.mockReset().mockResolvedValue(undefined);
  heard = [];
  stop = onKeepOutcome((outcome) => heard.push(outcome));
});
afterEach(() => { stop(); clearPendingKeep(); forgetAllRecents(); sessionStorage.clear(); vi.restoreAllMocks(); });

describe('the note of a parcel to keep', () => {
  it('lasts for this tab, for a day, and holds only the link id and its wish', () => {
    const now = Date.parse('2026-10-02T08:00:00Z');
    expect(pendingKeep(now)).toBeNull();
    rememberPendingKeep(LINK_ID, { now });
    expect(pendingKeep(now)).toBe(LINK_ID);
    expect(JSON.parse(sessionStorage.getItem(PENDING_KEEP_STORAGE_KEY)!)).toEqual({ id: LINK_ID, at: now, wish: expect.any(String) });
    expect(localStorage.getItem(PENDING_KEEP_STORAGE_KEY)).toBeNull();
    expect(pendingKeep(now + 24 * 3_600_000 - 1)).toBe(LINK_ID);
    expect(pendingKeep(now + 24 * 3_600_000)).toBeNull();
    expect(pendingKeep(now - 1)).toBeNull();
    rememberPendingKeep('not a link', { now });
    expect(pendingKeep(now)).toBe(LINK_ID);
  });

  it('says that signing in was for the email only when it was', () => {
    const now = Date.parse('2026-10-02T08:00:00Z');
    rememberPendingKeep(LINK_ID, { email: true, now });
    expect(JSON.parse(sessionStorage.getItem(PENDING_KEEP_STORAGE_KEY)!)).toEqual({ id: LINK_ID, at: now, wish: expect.any(String), email: true });
    expect(pendingKeep(now)).toBe(LINK_ID);
    // A later wish to keep it replaces the note, email and all.
    rememberPendingKeep(LINK_ID, { now });
    expect(JSON.parse(sessionStorage.getItem(PENDING_KEEP_STORAGE_KEY)!)).toEqual({ id: LINK_ID, at: now, wish: expect.any(String) });
  });

  it('is dropped on request, for a given link only when it is the noted one', () => {
    rememberPendingKeep(LINK_ID);
    clearPendingKeep(OTHER_LINK_ID);
    expect(pendingKeep()).toBe(LINK_ID);
    clearPendingKeep(LINK_ID);
    expect(pendingKeep()).toBeNull();
    sessionStorage.setItem(PENDING_KEEP_STORAGE_KEY, '{broken');
    expect(pendingKeep()).toBeNull();
  });

  it('survives storage that refuses, for as long as the page lives', () => {
    const denied = () => { throw new DOMException('denied', 'SecurityError'); };
    vi.spyOn(window.sessionStorage, 'getItem').mockImplementation(denied);
    vi.spyOn(window.sessionStorage, 'setItem').mockImplementation(denied);
    vi.spyOn(window.sessionStorage, 'removeItem').mockImplementation(denied);
    rememberPendingKeep(LINK_ID);
    expect(pendingKeep()).toBe(LINK_ID);
    clearPendingKeep();
    expect(pendingKeep()).toBeNull();
  });
});

describe('keep outcomes', () => {
  it('reach every listener, and wait for the first one when nobody listens yet', () => {
    const outcome: KeepOutcome = { id: LINK_ID, outcome: 'kept', packageId: 'p1', name: null };
    announceKeepOutcome(outcome);
    expect(heard).toEqual([outcome]);
    stop();
    announceKeepOutcome({ ...outcome, outcome: 'already' });
    const late: KeepOutcome[] = [];
    const stopLate = onKeepOutcome((next) => late.push(next));
    expect(late).toEqual([{ ...outcome, outcome: 'already' }]);
    stopLate();
    const later: KeepOutcome[] = [];
    onKeepOutcome((next) => later.push(next))();
    expect(later).toEqual([]);
  });
});

describe('keeping after sign-in', () => {
  it('claims the noted parcel once with the device’s key and name, then drops the device’s copy', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    renameParcel(LINK_ID, 'New sneakers');
    askToKeep('user-1');
    let answer: (results: unknown) => void = () => undefined;
    mocks.claim.mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    const first = keepPendingParcel(auth);
    // A second render, or StrictMode's second effect, must not claim again.
    expect(await keepPendingParcel(auth)).toBeNull();
    answer([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }]);
    const outcome = { id: LINK_ID, outcome: 'kept', packageId: 'p1', name: 'New sneakers' };
    expect(await first).toEqual(outcome);
    expect(mocks.claim).toHaveBeenCalledTimes(1);
    expect(mocks.claim).toHaveBeenCalledWith([{ id: LINK_ID, key: OWNER_KEY, label: 'New sneakers' }], auth, undefined);
    expect(heard).toEqual([outcome]);
    expect(recentFor(LINK_ID)).toBeNull();
    expect(pendingKeep()).toBeNull();
    expect(await keepPendingParcel(auth)).toBeNull();
    expect(mocks.claim).toHaveBeenCalledTimes(1);
  });

  it('sends the device’s note with the claim, and marks its files for the account’s parcel before the copy goes', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    noteParcel(LINK_ID, 'Door code 4812');
    askToKeep('user-1');
    const handed = vi.spyOn(keptNotes, 'handOverNoteFiles').mockImplementation(async () => {
      // The link is still on the device while its files are handed over.
      expect(recentFor(LINK_ID)).not.toBeNull();
    });
    mocks.claim.mockResolvedValueOnce([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }]);
    await keepPendingParcel(auth);
    expect(mocks.claim).toHaveBeenCalledWith([{ id: LINK_ID, key: OWNER_KEY, label: null, note: 'Door code 4812' }], auth, undefined);
    expect(handed).toHaveBeenCalledWith(LINK_ID, 'p1', auth);
    expect(recentFor(LINK_ID)).toBeNull();
  });

  it('ends the device’s own alert on a parcel the account took, while the device still knows it, without waiting for it', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    askToKeep('user-1');
    mocks.endAlert.mockImplementation(() => {
      expect(recentFor(LINK_ID)).not.toBeNull();
      return new Promise(() => undefined);
    });
    mocks.claim.mockResolvedValueOnce([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }]);
    await keepPendingParcel(auth);
    expect(mocks.endAlert).toHaveBeenCalledExactlyOnceWith(LINK_ID, auth);
    expect(recentFor(LINK_ID)).toBeNull();

    // One the account has no room for stays the device's, alert and all.
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: testView({ id: OTHER_LINK_ID }) });
    mocks.claim.mockResolvedValueOnce([{ id: OTHER_LINK_ID, outcome: 'quota' }]);
    await keepParcelLink(OTHER_LINK_ID, auth);
    expect(mocks.endAlert).toHaveBeenCalledOnce();
  });

  it('sends the shop the device knows with the claim', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    shopParcel(LINK_ID, 'Lamp Shop');
    askToKeep('user-1');
    mocks.claim.mockResolvedValueOnce([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }]);
    await keepPendingParcel(auth);
    expect(mocks.claim).toHaveBeenCalledWith([{ id: LINK_ID, key: OWNER_KEY, label: null, shop: 'Lamp Shop' }], auth, undefined);
  });

  it('asks the account to keep quiet and archived, in the claim itself, a parcel that was so on this device', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    archiveRecent(LINK_ID, true);
    noteLink(LINK_ID, { muted: true });
    askToKeep('user-1');
    mocks.claim.mockResolvedValueOnce([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }]);
    await keepPendingParcel(auth);
    expect(mocks.claim.mock.calls[0][0]).toMatchObject([{ id: LINK_ID, muted: true, archived: true }]);
    noteLink(LINK_ID, { muted: false });
  });

  it('drops the device’s copy for a parcel the account already follows, and keeps it when the account cannot take it', async () => {
    for (const [result, kept] of [['already', false], ['quota', true], ['unavailable', true]] as const) {
      rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
      askToKeep('user-1');
      mocks.claim.mockResolvedValueOnce([{ id: LINK_ID, outcome: result }]);
      expect(await keepPendingParcel(auth)).toMatchObject({ outcome: result });
      expect(recentFor(LINK_ID) !== null).toBe(kept);
      // The server answered: asking again would not change it.
      expect(pendingKeep()).toBeNull();
    }
    expect(heard.map(({ outcome }) => outcome)).toEqual(['already', 'quota', 'unavailable']);
  });

  it('switches the email on for someone who signed in for it, once the parcel is in the account, and says whether it is', async () => {
    const emailOn = vi.fn(async () => true);
    const kept = [{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }];
    // Signing in to keep a parcel asks for no email.
    askToKeep('user-1');
    mocks.claim.mockResolvedValue(kept);
    expect(await keepPendingParcel(auth, emailOn)).toEqual({ id: LINK_ID, outcome: 'kept', packageId: 'p1', name: null });
    expect(emailOn).not.toHaveBeenCalled();

    for (const outcome of ['kept', 'already'] as const) {
      askToKeep('user-1', { email: true });
      mocks.claim.mockResolvedValue([{ id: LINK_ID, outcome, packageId: 'p1' }]);
      // The parcel is in the account before the email is switched, and the deliveries hear of both at once.
      emailOn.mockImplementationOnce(async () => {
        expect(mocks.claim).toHaveBeenCalled();
        expect(heard.some((said) => said.email)).toBe(false);
        return true;
      });
      mocks.claim.mockClear();
      expect(await keepPendingParcel(auth, emailOn)).toEqual({ id: LINK_ID, outcome, packageId: 'p1', name: null, email: true });
      expect(heard.pop()).toMatchObject({ outcome, email: true });
    }
    expect(emailOn).toHaveBeenCalledTimes(2);

    // A parcel the account cannot take leaves the email as it was.
    askToKeep('user-1', { email: true });
    mocks.claim.mockResolvedValue([{ id: LINK_ID, outcome: 'quota' }]);
    expect(await keepPendingParcel(auth, emailOn)).toEqual({ id: LINK_ID, outcome: 'quota', name: null });
    expect(emailOn).toHaveBeenCalledTimes(2);

    // An email that stayed off, or could not be switched, is not announced as on; the parcel is kept all the same.
    mocks.claim.mockResolvedValue(kept);
    for (const answer of [async () => false, async () => { throw new Error('offline'); }]) {
      askToKeep('user-1', { email: true });
      emailOn.mockImplementationOnce(answer);
      expect(await keepPendingParcel(auth, emailOn)).toEqual({ id: LINK_ID, outcome: 'kept', packageId: 'p1', name: null });
      expect(pendingKeep()).toBeNull();
    }
    // Nothing to switch it on with: the parcel is kept as before.
    askToKeep('user-1', { email: true });
    expect(await keepPendingParcel(auth)).toEqual({ id: LINK_ID, outcome: 'kept', packageId: 'p1', name: null });
  });

  it('keeps a link without a device copy by its id alone, and reads no answer as unavailable', async () => {
    mocks.claim.mockResolvedValueOnce([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }]).mockResolvedValueOnce([]);
    expect(await keepParcelLink(LINK_ID, auth)).toEqual({ id: LINK_ID, outcome: 'kept', packageId: 'p1', name: null });
    expect(mocks.claim).toHaveBeenCalledWith([{ id: LINK_ID, key: undefined, label: undefined }], auth, undefined);
    expect(await keepParcelLink(LINK_ID, auth)).toEqual({ id: LINK_ID, outcome: 'unavailable', name: null });
    // Keeping from the page itself says nothing to the deliveries app.
    expect(heard).toEqual([]);
  });

  it('marks the parcel as delivered in the account when the device had it marked', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetch);
    onTestFinished(() => { vi.unstubAllGlobals(); });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    markRecentDelivered(LINK_ID, true);
    mocks.claim.mockResolvedValueOnce([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }]);
    expect(await keepParcelLink(LINK_ID, auth)).toMatchObject({ outcome: 'kept', packageId: 'p1' });
    const marks = fetch.mock.calls.filter(([path]) => String(path).endsWith('/api/packages/p1/delivered'));
    expect(marks).toHaveLength(1);
    expect(marks[0][1]).toMatchObject({ method: 'PUT' });
    // One the device had not marked is kept as it is.
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: testView({ id: OTHER_LINK_ID }) });
    mocks.claim.mockResolvedValueOnce([{ id: OTHER_LINK_ID, outcome: 'kept', packageId: 'p2' }]);
    await keepParcelLink(OTHER_LINK_ID, auth);
    expect(fetch.mock.calls.filter(([path]) => String(path).includes('/delivered'))).toHaveLength(1);
  });

  it('leaves the note for the next visit when no answer comes, and says nothing when the sign-in ended', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    askToKeep('user-1');
    mocks.claim.mockRejectedValueOnce(new ParcelLinkError('offline'));
    expect(await keepPendingParcel(auth)).toEqual({ id: LINK_ID, outcome: 'failed', name: null });
    expect(pendingKeep()).toBe(LINK_ID);
    expect(recentFor(LINK_ID)).not.toBeNull();

    mocks.claim.mockRejectedValueOnce(new ApiAuthenticationError());
    expect(await keepPendingParcel(auth)).toBeNull();
    const ended = new AbortController();
    mocks.claim.mockImplementationOnce(async () => { ended.abort(); throw ended.signal.reason; });
    expect(await keepPendingParcel({ ...auth, signal: ended.signal })).toBeNull();
    expect(heard.map(({ outcome }) => outcome)).toEqual(['failed']);
    expect(pendingKeep()).toBe(LINK_ID);
  });

  it('claims nothing for an account the sign-in begun for it did not end in, and says which parcel to ask about', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    // Asked for, but this account came another way.
    rememberPendingKeep(LINK_ID, { email: true });
    const emailOn = vi.fn(async () => true);
    expect(await keepPendingParcel(auth, emailOn)).toBeNull();
    expect(takeDoubtfulKeep('user-1')).toBe(LINK_ID);
    expect(pendingKeep()).toBeNull();
    // Asked for and signed in, then someone else.
    askToKeep('user-2', { email: true });
    expect(await keepPendingParcel(auth, emailOn)).toBeNull();
    expect(takeDoubtfulKeep('user-1')).toBe(LINK_ID);
    expect(mocks.claim).not.toHaveBeenCalled();
    expect(emailOn).not.toHaveBeenCalled();
    expect(recentFor(LINK_ID)).not.toBeNull();
    // Their own is no matter for a question.
    askToKeep('user-1');
    expect(takeDoubtfulKeep('user-1')).toBeNull();
    expect(pendingKeep()).toBe(LINK_ID);
  });

  it('forgets an outcome nobody heard with the note', () => {
    stop();
    announceKeepOutcome({ id: LINK_ID, outcome: 'kept', packageId: 'p1', name: 'New sneakers' });
    clearPendingKeep();
    stop = onKeepOutcome((outcome) => heard.push(outcome));
    expect(heard).toEqual([]);
  });
});

describe('keeping in the demo', () => {
  beforeEach(() => { mocks.demo = createDemoLinks(window.localStorage); });

  async function lookedUp(name?: string) {
    const lookup = await mocks.demo!.lookupParcel({ trackingNumber: '1ZDEMO202600000092' });
    const view = await mocks.demo!.readParcelLink(lookup.id, { key: lookup.key, advance: true });
    if (view === 'unavailable') throw new Error('The demo link should exist');
    rememberParcel({ id: lookup.id, key: lookup.key, view, name });
    return lookup;
  }

  it('moves the noted parcel, with its history and name, into the demo deliveries and forgets the device copy', async () => {
    const repo = createDemoRepo(window.localStorage);
    const { id, key } = await lookedUp('Kind of Blue');
    expect(await keepPendingInDemo(repo)).toBeNull();
    rememberPendingKeep(id);
    const outcome = await keepPendingInDemo(repo);
    expect(outcome).toMatchObject({ id, outcome: 'kept', name: 'Kind of Blue' });
    const kept = (await repo.list()).find((parcel) => parcel.id === outcome!.packageId)!;
    expect(kept).toMatchObject({ trackingNumber: '1ZDEMO202600000092', label: 'Kind of Blue', carrier: 'ups' });
    expect(kept.events.map((event) => event.stage)).toEqual(['registered', 'accepted', 'in_transit']);
    expect(recentFor(id)).toBeNull();
    expect(await mocks.demo!.readParcelLink(id, { key })).toBe('unavailable');
    expect(pendingKeep()).toBeNull();
    expect(heard).toEqual([outcome]);
    expect(mocks.claim).not.toHaveBeenCalled();
  });

  it('answers “already” for a number the demo deliveries hold, and falls back to adding by number', async () => {
    const repo = createDemoRepo(window.localStorage);
    const first = await lookedUp();
    rememberPendingKeep(first.id);
    const { packageId } = (await keepPendingInDemo(repo))!;
    const again = await lookedUp();
    rememberPendingKeep(again.id);
    expect(await keepPendingInDemo(repo)).toMatchObject({ outcome: 'already', packageId });
    expect(recentFor(again.id)).toBeNull();

    const plain = { ...createDemoRepo(window.localStorage), adopt: undefined };
    await plain.deletePermanently!(packageId!);
    const third = await lookedUp('By number');
    rememberPendingKeep(third.id);
    expect(await keepPendingInDemo(plain)).toMatchObject({ outcome: 'kept' });
    expect((await plain.list()).find((parcel) => parcel.label === 'By number')?.events.map((event) => event.stage)).toEqual(['pending']);
  });

  it('keeps nothing for a link that is gone or that this device only views', async () => {
    const repo = createDemoRepo(window.localStorage);
    const before = (await repo.list()).length;
    rememberPendingKeep(LINK_ID);
    expect(await keepPendingInDemo(repo)).toEqual({ id: LINK_ID, outcome: 'unavailable', name: null });
    expect(pendingKeep()).toBeNull();

    const { id } = await mocks.demo!.lookupParcel({ trackingNumber: '1ZDEMO202600000002' });
    rememberPendingKeep(id);
    expect(await keepPendingInDemo(repo)).toMatchObject({ outcome: 'unavailable' });
    expect(await repo.list()).toHaveLength(before);
  });

  it('reports a failure without losing the note', async () => {
    const { id } = await lookedUp();
    rememberPendingKeep(id);
    const broken = { ...createDemoRepo(window.localStorage), adopt: async () => { throw new Error('storage is full'); } };
    expect(await keepPendingInDemo(broken)).toMatchObject({ id, outcome: 'failed' });
    expect(pendingKeep()).toBe(id);
    expect(recentFor(id)).not.toBeNull();
  });
});
