import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { LINK_ID, OTHER_LINK_ID, OWNER_KEY, pendingView, testView } from '../../test/parcelLinks';
import { RefreshTimeoutError, type EventPlace, type ParcelWithEvents, type Stage } from '../../types';
import { linkNote, noteLink } from '../deviceNotes';
import { ParcelLinkError } from '../links';
import { archiveRecent, forgetAllRecents, forgetRecent, freezeRecent, markRecentDelivered, MAX_RECENTS, recentFor, RECENTS_STORAGE_KEY, rememberParcel, strandedParcels, useRecents, type RecentParcel } from '../recents';
import { deviceListDown, deviceListReadAt, forgetDeviceChecks, forgetDeviceParcels, leadParcel, onDeviceListDown, refreshDeviceParcelsNow, watchDeviceParcels } from './deviceList';

const mocks = vi.hoisted(() => ({ read: vi.fn(), forget: vi.fn(), removeAlert: vi.fn() }));
vi.mock('../links', async (original) => ({
  ...await original<typeof import('../links')>(), readParcelLink: mocks.read, forgetParcelLink: mocks.forget, removeParcelAlert: mocks.removeAlert,
}));

const THIRD_LINK_ID = 'p5Rt9wJq2LbX';
const zurich: EventPlace = { latitude: 47.38, longitude: 8.54, precision: 'city', country: 'CH', name: 'Zürich' };
/** The test parcels' scans are an hour apart from this morning on. */
const now = Date.parse('2026-10-01T14:00:00.000Z');
const HOUR = 3_600_000;

/** A parcel of the device. `placed` gives its scans a place, which a lead card needs to draw a route. */
function recent(id: string, stages: Stage[], { placed = true, parcel = {} }: { placed?: boolean; parcel?: Partial<ParcelWithEvents> } = {}): RecentParcel {
  const view = testView({ id, stages, parcel });
  if (placed) view.parcel.events = view.parcel.events.map((event) => ({ ...event, place: zurich }));
  return {
    id, key: null, name: null, carrier: view.parcel.carrier, stage: stages.at(-1) ?? null, syncStatus: view.parcel.syncStatus,
    expectedDelivery: view.parcel.expectedDelivery ?? null, updatedAt: null, lastSeenAt: new Date(now).toISOString(), snapshot: view,
  };
}

describe('leadParcel', () => {
  it('leads with the parcel the deliveries would call Next up, wherever it stands in the list', () => {
    const moving = recent(LINK_ID, ['accepted', 'in_transit']);
    const today = recent(OTHER_LINK_ID, ['accepted', 'out_for_delivery']);
    const waiting = recent(THIRD_LINK_ID, ['accepted', 'ready_for_pickup']);
    expect(leadParcel([moving, today], now)).toBe(today);
    expect(leadParcel([moving, today, waiting], now)).toBe(waiting);
  });

  it('only lets a parcel with a located scan lead', () => {
    const today = recent(LINK_ID, ['accepted', 'out_for_delivery'], { placed: false });
    const moving = recent(OTHER_LINK_ID, ['accepted', 'in_transit']);
    expect(leadParcel([today, moving], now)).toBe(moving);
    expect(leadParcel([today], now)).toBeNull();
    expect(leadParcel([], now)).toBeNull();
  });

  it('leaves a parcel that needs attention to its section, as the deliveries do', () => {
    const held = recent(LINK_ID, ['accepted', 'customs']);
    const arrived = recent(OTHER_LINK_ID, ['accepted', 'delivered']);
    expect(leadParcel([held, arrived], now)).toBe(arrived);
    expect(leadParcel([held], now)).toBeNull();
    // Nor does one the carrier hasn't moved for days.
    const moving = recent(OTHER_LINK_ID, ['accepted', 'in_transit']);
    expect(leadParcel([moving], now)).toBe(moving);
    expect(leadParcel([moving], now + 5 * 24 * HOUR)).toBeNull();
  });

  it('leads with a parcel that just arrived, for a day', () => {
    const arrived = recent(LINK_ID, ['accepted', 'delivered']);
    expect(leadParcel([arrived], now)).toBe(arrived);
    // A day after the journey ended the parcel rests among the others.
    expect(leadParcel([arrived], now + 25 * HOUR)).toBeNull();
    const moving = recent(OTHER_LINK_ID, ['accepted', 'in_transit']);
    expect(leadParcel([arrived, moving], now)).toBe(moving);
  });

  it('never leads with a parcel no longer updated', () => {
    const moving = recent(LINK_ID, ['registered', 'in_transit']);
    expect(leadParcel([{ ...moving, frozen: new Date(now).toISOString() }], now)).toBeNull();
  });
});

describe('watchDeviceParcels', () => {
  const MINUTE = 60_000;
  const pass = (milliseconds: number) => vi.advanceTimersByTimeAsync(milliseconds);
  const watch = () => watchDeviceParcels(() => [recentFor(LINK_ID)].filter((recent) => recent !== null));
  let hidden = false;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    hidden = false;
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
    mocks.read.mockReset();
    mocks.read.mockResolvedValue(testView({ stages: ['registered', 'in_transit', 'out_for_delivery'] }));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    forgetAllRecents();
    forgetDeviceChecks();
  });

  it('reads a parcel on its way again once its answer is stale, while the list stays open', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    const stop = watch();
    await pass(4 * MINUTE);
    expect(mocks.read).not.toHaveBeenCalled();
    await pass(MINUTE);
    expect(mocks.read).toHaveBeenCalledOnce();
    expect(mocks.read).toHaveBeenCalledWith(LINK_ID, { key: OWNER_KEY, signal: expect.any(AbortSignal) });
    expect(recentFor(LINK_ID)?.stage).toBe('out_for_delivery');
    stop();
  });

  it('reads a parcel its reader marked as delivered without asking for a check, and keeps the mark older scans leave', async () => {
    const worker = new EventTarget();
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: worker });
    onTestFinished(() => { delete (navigator as { serviceWorker?: unknown }).serviceWorker; });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    markRecentDelivered(LINK_ID, true, Date.now());
    const stop = watch();
    onTestFinished(stop);
    await pass(0);
    worker.dispatchEvent(new MessageEvent('message', { data: { type: 'sdt:server-update', linkId: LINK_ID } }));
    await pass(0);
    expect(mocks.read).toHaveBeenCalledWith(LINK_ID, { key: OWNER_KEY, signal: expect.any(AbortSignal), hidden: true });
    expect(recentFor(LINK_ID)).toMatchObject({ stage: 'delivered', markedDeliveredAt: expect.any(String) });
  });

  it('reads a parcel a push told of news for at once, fresh or not, and once more after a round that was running', async () => {
    const worker = new EventTarget();
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: worker });
    onTestFinished(() => { delete (navigator as { serviceWorker?: unknown }).serviceWorker; });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false }), now: Date.now() });
    const stop = watchDeviceParcels(() => [recentFor(LINK_ID), recentFor(OTHER_LINK_ID)].filter((recent) => recent !== null));
    onTestFinished(stop);
    await pass(0);
    expect(mocks.read).not.toHaveBeenCalled();
    const push = (linkId?: string) => worker.dispatchEvent(new MessageEvent('message', { data: { type: 'sdt:server-update', linkId } }));
    // A push for a parcel this list does not have, or naming none, is not the list's.
    push('n0tOnThisDevice');
    push();
    await pass(0);
    expect(mocks.read).not.toHaveBeenCalled();
    push(OTHER_LINK_ID);
    await pass(0);
    expect(mocks.read).toHaveBeenCalledOnce();
    expect(mocks.read).toHaveBeenLastCalledWith(OTHER_LINK_ID, { key: null, signal: expect.any(AbortSignal) });
    expect(recentFor(OTHER_LINK_ID)?.stage).toBe('out_for_delivery');
    // News while a read runs: the parcel is read again once it is done.
    let answer: (view: unknown) => void = () => undefined;
    mocks.read.mockImplementationOnce(() => new Promise((resolve) => { answer = resolve; }));
    push(LINK_ID);
    await pass(0);
    push(LINK_ID);
    answer(testView({ stages: ['registered', 'in_transit', 'out_for_delivery'] }));
    await pass(0);
    expect(mocks.read.mock.calls.map(([id]) => id)).toEqual([OTHER_LINK_ID, LINK_ID, LINK_ID]);
    stop();
    push(LINK_ID);
    await pass(0);
    expect(mocks.read).toHaveBeenCalledTimes(3);
  });

  it('keeps its own lookup the server forgot, no longer updated and never read again, and drops a shared link’s copy', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() - 10 * MINUTE });
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false }), now: Date.now() - 10 * MINUTE });
    mocks.read.mockResolvedValue('unavailable');
    const stop = watchDeviceParcels(() => [recentFor(LINK_ID), recentFor(OTHER_LINK_ID)].filter((recent) => recent !== null));
    await pass(0);
    expect(recentFor(LINK_ID)).toMatchObject({ key: null, frozen: expect.any(String), snapshot: testView() });
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
    await pass(20 * MINUTE);
    expect(mocks.read).toHaveBeenCalledTimes(2);
    stop();
  });

  it('leaves a parcel that changed while it was read as it now is: forgotten, or given its owner key by a move', async () => {
    rememberParcel({ id: LINK_ID, view: testView({ owner: false }), now: Date.now() - 10 * MINUTE });
    mocks.read.mockImplementationOnce(async () => {
      rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
      return 'unavailable';
    });
    const stop = watch();
    await pass(0);
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY, snapshot: testView() });
    expect(recentFor(LINK_ID)?.frozen).toBeUndefined();
    stop();

    forgetAllRecents();
    forgetDeviceChecks();
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() - 10 * MINUTE });
    mocks.read.mockImplementationOnce(async () => {
      forgetRecent(LINK_ID);
      return testView();
    });
    const again = watch();
    await pass(0);
    expect(recentFor(LINK_ID)).toBeNull();
    again();
  });

  it('leaves an archived parcel as it was until it is restored', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() - 10 * MINUTE });
    archiveRecent(LINK_ID, true);
    const stop = watch();
    await pass(20 * MINUTE);
    expect(mocks.read).not.toHaveBeenCalled();
    archiveRecent(LINK_ID, false);
    await pass(MINUTE);
    expect(mocks.read).toHaveBeenCalledOnce();
    stop();
  });

  const returned = (held: boolean) => testView({ stages: ['in_transit', 'returned'], parcel: held ? { returnHeld: true } : {} });

  it('reads a returned parcel again twice a day', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: returned(false), now: Date.now() });
    mocks.read.mockResolvedValue(returned(false));
    const stop = watch();
    await pass(11 * 60 * MINUTE);
    expect(mocks.read).not.toHaveBeenCalled();
    await pass(60 * MINUTE);
    expect(mocks.read).toHaveBeenCalledOnce();
    stop();
  });

  it('reads a held return, which the server still follows, as often as a parcel on its way', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: returned(true), now: Date.now() });
    mocks.read.mockResolvedValue(returned(true));
    const stop = watch();
    await pass(5 * MINUTE);
    expect(mocks.read).toHaveBeenCalledOnce();
    stop();
  });

  it('waits while the list is out of sight, and reads at once when it is shown again', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    const stop = watch();
    hidden = true;
    await pass(10 * MINUTE);
    expect(mocks.read).not.toHaveBeenCalled();
    hidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
    await pass(0);
    expect(mocks.read).toHaveBeenCalledOnce();
    stop();
  });

  it('reads a few parcels at once, in the list’s order, and begins no other after one that fails', async () => {
    const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((letter) => `q7Qm2xHd9R3${letter}`);
    for (const id of ids) rememberParcel({ id, key: OWNER_KEY, view: testView({ id }), now: Date.now() - HOUR });
    const answers = new Map<string, { answer: (view: unknown) => void; fail: (error: unknown) => void }>();
    mocks.read.mockImplementation((id: string) => new Promise((answer, fail) => { answers.set(id, { answer, fail }); }));
    const stop = watchDeviceParcels(() => ids.map(recentFor).filter((recent) => recent !== null));
    onTestFinished(stop);
    await pass(0);
    expect([...answers.keys()]).toEqual(ids.slice(0, 4));
    // The next begins as soon as one has answered, whichever that is, and each answer shows as it comes.
    answers.get(ids[2]!)!.answer(testView({ id: ids[2]!, stages: ['registered', 'in_transit', 'out_for_delivery'] }));
    await pass(0);
    expect([...answers.keys()]).toEqual(ids.slice(0, 5));
    expect(recentFor(ids[2]!)?.stage).toBe('out_for_delivery');
    answers.get(ids[0]!)!.fail(new ParcelLinkError('server'));
    answers.get(ids[1]!)!.answer(testView({ id: ids[1]!, stages: ['registered', 'in_transit', 'out_for_delivery'] }));
    for (const id of [ids[3]!, ids[4]!]) answers.get(id)!.answer(testView({ id }));
    await pass(0);
    expect(answers.size).toBe(5);
    expect(recentFor(ids[1]!)?.stage).toBe('out_for_delivery');
    // The next round, a minute later, reads what this one left.
    await pass(MINUTE);
    expect(mocks.read.mock.calls.slice(5).map(([id]) => id)).toEqual([ids[0], ids[5], ids[6]]);
  });

  it('keeps watching after a round that ran into trouble', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() - 60 * MINUTE });
    mocks.read.mockRejectedValueOnce(new ParcelLinkError('offline'));
    const stop = watch();
    await pass(0);
    expect(mocks.read).toHaveBeenCalledOnce();
    expect(recentFor(LINK_ID)?.stage).toBe('in_transit');
    await pass(MINUTE);
    expect(mocks.read).toHaveBeenCalledTimes(2);
    expect(recentFor(LINK_ID)?.stage).toBe('out_for_delivery');
    stop();
  });

  it('keeps the parcel through the server down for maintenance, says so, and stops saying so once a round reads again', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() - 60 * MINUTE });
    const fetch = vi.fn().mockResolvedValue(Response.json({ planned: true, mode: 'soft', since: null, backAround: '2026-10-01T15:00:00.000Z' }));
    vi.stubGlobal('fetch', fetch);
    onTestFinished(() => { vi.unstubAllGlobals(); });
    const heard = vi.fn();
    const unsubscribe = onDeviceListDown(heard);
    // The proxy's 404 while the app starts, which no longer forgets the parcel.
    mocks.read.mockRejectedValueOnce(new ParcelLinkError('server', { down: { planned: false, backAround: null } }));
    const stop = watch();
    onTestFinished(stop);
    await pass(0);
    expect(recentFor(LINK_ID)?.stage).toBe('in_transit');
    // The edge says the maintenance was announced, and until when.
    await vi.waitFor(() => expect(deviceListDown()).toEqual({ planned: true, backAround: '2026-10-01T15:00:00.000Z' }));
    expect(fetch).toHaveBeenCalledOnce();
    expect(deviceListReadAt([recentFor(LINK_ID)!])).toBe(recentFor(LINK_ID)!.lastSeenAt);
    await pass(MINUTE);
    expect(mocks.read).toHaveBeenCalledTimes(2);
    expect(deviceListDown()).toBeNull();
    expect(recentFor(LINK_ID)?.stage).toBe('out_for_delivery');
    expect(heard).toHaveBeenCalled();
    unsubscribe();
  });

  it('speaks of the connection through a line that failed, though the edge announces nothing, and of maintenance once it is one', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() - 60 * MINUTE });
    const fetch = vi.fn().mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockImplementation(async () => Response.json({ planned: false, mode: null, since: null, backAround: null }));
    vi.stubGlobal('fetch', fetch);
    onTestFinished(() => { vi.unstubAllGlobals(); });
    const silence = { planned: false, backAround: null, unanswered: true } as const;
    const unannounced = { planned: false, backAround: null };
    mocks.read.mockRejectedValueOnce(new ParcelLinkError('server', { down: silence }))
      .mockRejectedValueOnce(new ParcelLinkError('server', { down: silence }))
      .mockRejectedValueOnce(new ParcelLinkError('server', { down: unannounced }))
      .mockRejectedValueOnce(new ParcelLinkError('server', { down: silence }));
    const stop = watch();
    onTestFinished(stop);
    await pass(0);
    expect(deviceListDown()).toEqual(silence);
    // The edge could not be asked either: it is with the next round, and answers without the server.
    await pass(MINUTE);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(deviceListDown()).toEqual(silence);
    // Something answers in the server's place; a request lost after it changes nothing.
    await pass(MINUTE);
    expect(deviceListDown()).toEqual(unannounced);
    await pass(MINUTE);
    expect(deviceListDown()).toEqual(unannounced);
    await pass(MINUTE);
    expect(deviceListDown()).toBeNull();
  });

  it('keeps asking, every 10 s at most, about a lookup its carrier has not answered yet', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: pendingView(), now: Date.now() });
    mocks.read.mockResolvedValue(pendingView());
    const stop = watch();
    // After 2, 3, 4.5 and 6.75 s, then every 10 s.
    await pass(16_250);
    expect(mocks.read).toHaveBeenCalledTimes(4);
    await pass(MINUTE);
    expect(mocks.read).toHaveBeenCalledTimes(10);
    mocks.read.mockResolvedValue(testView());
    await pass(10_000);
    expect(recentFor(LINK_ID)).toMatchObject({ stage: 'in_transit', syncStatus: 'ok' });
    // Answered: the list is back to its pace, and the answer is fresh.
    await pass(MINUTE);
    expect(mocks.read).toHaveBeenCalledTimes(11);
    stop();
  });

  it('stops reading once stopped: no timer, no listener, and a read on its way is called off', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() - 60 * MINUTE });
    // Like a fetch, the read gives up once called off.
    mocks.read.mockImplementationOnce((_id: string, { signal }: { signal: AbortSignal }) => new Promise((_resolve, reject) => {
      signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
    }));
    const listening = [vi.spyOn(document, 'addEventListener'), vi.spyOn(window, 'addEventListener')];
    const unlistening = [vi.spyOn(document, 'removeEventListener'), vi.spyOn(window, 'removeEventListener')];
    const stop = watch();
    await pass(0);
    expect(mocks.read).toHaveBeenCalledOnce();
    const [, { signal }] = mocks.read.mock.calls[0] as [string, { signal: AbortSignal }];
    stop();
    await pass(0);
    expect(signal.aborted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
    expect(unlistening.map((spy) => spy.mock.calls)).toEqual(listening.map((spy) => spy.mock.calls));
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('focus'));
    window.dispatchEvent(new Event('online'));
    await pass(60 * MINUTE);
    expect(mocks.read).toHaveBeenCalledOnce();
  });
});

describe('refreshDeviceParcelsNow', () => {
  const pass = (milliseconds: number) => vi.advanceTimersByTimeAsync(milliseconds);
  const listed = () => [LINK_ID, OTHER_LINK_ID, THIRD_LINK_ID].map(recentFor).filter((recent) => recent !== null);

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    mocks.read.mockReset();
  });
  afterEach(() => {
    vi.useRealTimers();
    forgetAllRecents();
    forgetDeviceChecks();
  });

  it('asks for a check of each parcel on its way, fresh or not, and leaves archived, arrived and frozen ones', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView({ stages: ['registered', 'in_transit'] }), now: Date.now() });
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false, stages: ['registered', 'in_transit'] }), now: Date.now() });
    rememberParcel({ id: THIRD_LINK_ID, key: OWNER_KEY, view: testView({ id: THIRD_LINK_ID, stages: ['registered', 'delivered'] }), now: Date.now() });
    mocks.read.mockImplementation(async (id: string) => testView({ id, owner: id === LINK_ID, stages: ['registered', 'in_transit', 'out_for_delivery'] }));
    await expect(refreshDeviceParcelsNow(listed())).resolves.toBe(true);
    // A shared link's copy is read without a key, which the server reads as it stands.
    expect(mocks.read.mock.calls).toEqual([
      [LINK_ID, { key: OWNER_KEY, signal: expect.any(AbortSignal), advance: true }],
      [OTHER_LINK_ID, { key: null, signal: expect.any(AbortSignal), advance: true }],
    ]);
    expect(recentFor(LINK_ID)?.stage).toBe('out_for_delivery');
    // Nothing new the second time.
    mocks.read.mockClear();
    archiveRecent(OTHER_LINK_ID, true);
    await expect(refreshDeviceParcelsNow(listed())).resolves.toBe(false);
    expect(mocks.read.mock.calls.map(([id]) => id)).toEqual([LINK_ID]);
  });

  it('takes a last day to collect or a return as news, though they come with no new scan', async () => {
    const waits = testView({ stages: ['registered', 'ready_for_pickup'] });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: waits, now: Date.now() });
    mocks.read.mockResolvedValue({ ...waits, parcel: { ...waits.parcel, pickupDeadline: '2026-12-28' } });
    await expect(refreshDeviceParcelsNow(listed())).resolves.toBe(true);
    await expect(refreshDeviceParcelsNow(listed())).resolves.toBe(false);
    mocks.read.mockResolvedValue({ ...waits, parcel: { ...waits.parcel, returnScan: waits.parcel.events[0]!.id } });
    await expect(refreshDeviceParcelsNow(listed())).resolves.toBe(true);
    // Neither ending is news.
    mocks.read.mockResolvedValue(waits);
    await expect(refreshDeviceParcelsNow(listed())).resolves.toBe(false);
  });

  it('reads a parcel whose check is on its way again until it lands, then gives up after a minute', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView({ stages: ['registered', 'in_transit'] }), now: Date.now() });
    mocks.read.mockResolvedValueOnce({ ...testView({ stages: ['registered', 'in_transit'] }), checkQueued: true })
      .mockResolvedValueOnce({ ...testView({ stages: ['registered', 'in_transit'] }), checkQueued: true })
      .mockResolvedValueOnce(testView({ stages: ['registered', 'in_transit', 'out_for_delivery'] }));
    const landed = refreshDeviceParcelsNow(listed());
    await pass(2_000);
    expect(mocks.read).toHaveBeenCalledTimes(2);
    expect(mocks.read).toHaveBeenLastCalledWith(LINK_ID, { key: OWNER_KEY, signal: expect.any(AbortSignal), advance: false });
    await pass(3_000);
    await expect(landed).resolves.toBe(true);

    mocks.read.mockReset();
    mocks.read.mockResolvedValue({ ...testView({ stages: ['registered', 'in_transit', 'out_for_delivery'] }), checkQueued: true });
    const waited = refreshDeviceParcelsNow(listed());
    const failed = expect(waited).rejects.toBeInstanceOf(RefreshTimeoutError);
    await pass(61_000);
    await failed;
  });

  it('goes on saying the server is down when a read beside the one that found so was answered', async () => {
    const answers: (() => void)[] = [];
    for (const id of [LINK_ID, OTHER_LINK_ID]) rememberParcel({ id, key: OWNER_KEY, view: testView({ id, stages: ['registered', 'in_transit'] }), now: Date.now() - 2 * HOUR });
    mocks.read.mockImplementation((id: string) => id === LINK_ID
      ? Promise.reject(new ParcelLinkError('server', { down: { planned: false, backAround: null } }))
      : new Promise((resolve) => { answers.push(() => resolve(testView({ id }))); }));
    const refresh = expect(refreshDeviceParcelsNow(listed())).rejects.toBeInstanceOf(ParcelLinkError);
    await pass(0);
    answers.shift()!();
    await refresh;
    expect(deviceListDown()).not.toBeNull();
    forgetDeviceChecks();
    expect(deviceListDown()).toBeNull();
    const stop = watchDeviceParcels(listed);
    onTestFinished(stop);
    await pass(0);
    answers.shift()!();
    await pass(0);
    expect(deviceListDown()).not.toBeNull();
  });

  it('waits for the checks of every parcel it asked about, and keeps what others answered beside one that failed', async () => {
    const stages: Stage[] = ['registered', 'in_transit'];
    for (const id of [LINK_ID, OTHER_LINK_ID, THIRD_LINK_ID]) rememberParcel({ id, key: OWNER_KEY, view: testView({ id, stages }), now: Date.now() });
    mocks.read.mockImplementation(async (id: string, { advance }: { advance: boolean }) => ({ ...testView({ id, stages }), checkQueued: advance && id !== OTHER_LINK_ID }));
    const landed = refreshDeviceParcelsNow(listed());
    await pass(2_000);
    await expect(landed).resolves.toBe(false);
    expect(mocks.read.mock.calls.map(([id, { advance }]) => [id, advance])).toEqual([
      [LINK_ID, true], [OTHER_LINK_ID, true], [THIRD_LINK_ID, true], [LINK_ID, false], [THIRD_LINK_ID, false],
    ]);

    const failed = new ParcelLinkError('server');
    mocks.read.mockImplementation(async (id: string) => {
      if (id === LINK_ID) throw failed;
      return testView({ id, stages: [...stages, 'out_for_delivery'] });
    });
    await expect(refreshDeviceParcelsNow(listed())).rejects.toBe(failed);
    expect(recentFor(OTHER_LINK_ID)?.stage).toBe('out_for_delivery');
  });

  it('stops at the first trouble, saying when the server is down for maintenance', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView({ stages: ['registered', 'in_transit'] }), now: Date.now() });
    const down = new ParcelLinkError('server', { down: { planned: false, backAround: null } });
    mocks.read.mockRejectedValue(down);
    await expect(refreshDeviceParcelsNow(listed())).rejects.toBe(down);
    expect(deviceListDown()).not.toBeNull();
  });
});

describe('forgetDeviceParcels', () => {
  const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const shared = (index: number) => `q7Qm2xHd9R${ALPHABET[Math.floor(index / 32)]}${ALPHABET[index % 32]}`;
  beforeEach(() => { mocks.forget.mockReset(); mocks.forget.mockResolvedValue(undefined); });
  afterEach(() => { forgetAllRecents(); forgetDeviceChecks(); });

  it('forgets on the server a lookup that a hundred newer links did not push out, and one saved in a way it cannot read', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now });
    for (let index = 0; index < MAX_RECENTS + 3; index += 1) {
      rememberParcel({ id: shared(index), view: testView({ id: shared(index), owner: false }), now: now + 1 + index });
    }
    // A parcel another version saved: its answer cannot be read here, its link and key can.
    const saved = JSON.parse(localStorage.getItem(RECENTS_STORAGE_KEY)!) as object[];
    localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify([...saved, { id: THIRD_LINK_ID, key: OWNER_KEY, snapshot: null }]));
    const { result } = renderHook(() => useRecents());
    expect(result.current).toHaveLength(MAX_RECENTS);
    expect(strandedParcels()).toEqual([{ id: THIRD_LINK_ID, key: OWNER_KEY }]);

    await expect(forgetDeviceParcels(result.current)).resolves.toBe(0);
    expect(mocks.forget.mock.calls).toEqual([[LINK_ID, OWNER_KEY], [THIRD_LINK_ID, OWNER_KEY]]);
    expect(localStorage.getItem(RECENTS_STORAGE_KEY)).toBeNull();
  });

  it('keeps what the server could not forget', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now });
    localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify([
      ...JSON.parse(localStorage.getItem(RECENTS_STORAGE_KEY)!) as object[], { id: THIRD_LINK_ID, key: OWNER_KEY },
    ]));
    mocks.forget.mockImplementation(async (id: string) => { if (id === THIRD_LINK_ID) throw new ParcelLinkError('offline'); });
    await expect(forgetDeviceParcels([recentFor(LINK_ID)!])).resolves.toBe(1);
    expect(recentFor(LINK_ID)).toBeNull();
    expect(strandedParcels()).toEqual([{ id: THIRD_LINK_ID, key: OWNER_KEY }]);
  });

  it('waits for the server to take forgets again, then goes on, saying which parcel it has reached', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now });
    rememberParcel({ id: THIRD_LINK_ID, key: OWNER_KEY, view: testView({ id: THIRD_LINK_ID }), now: now - 1 });
    mocks.forget.mockRejectedValueOnce(new ParcelLinkError('burst', { retryAfterSeconds: 42 }));
    const wait = vi.fn(async () => {});
    const progress = vi.fn();
    await expect(forgetDeviceParcels([recentFor(LINK_ID)!, recentFor(THIRD_LINK_ID)!], progress, wait)).resolves.toBe(0);
    expect(wait.mock.calls).toEqual([[42_000]]);
    expect(progress.mock.calls).toEqual([[1, 2], [2, 2]]);
    expect(mocks.forget.mock.calls).toEqual([[LINK_ID, OWNER_KEY], [LINK_ID, OWNER_KEY], [THIRD_LINK_ID, OWNER_KEY]]);
    expect(localStorage.getItem(RECENTS_STORAGE_KEY)).toBeNull();
  });

  it('turns off this browser\'s alerts for a parcel someone shared, whose link keeps working, and keeps it while it cannot', async () => {
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false }), now });
    noteLink(OTHER_LINK_ID, { alert: { preset: 'important', endpoint: 'https://push.example/1' } });
    mocks.removeAlert.mockReset();
    mocks.removeAlert.mockRejectedValueOnce(new ParcelLinkError('offline')).mockResolvedValue(undefined);
    await expect(forgetDeviceParcels([recentFor(OTHER_LINK_ID)!])).resolves.toBe(1);
    expect(recentFor(OTHER_LINK_ID)).not.toBeNull();

    await expect(forgetDeviceParcels([recentFor(OTHER_LINK_ID)!])).resolves.toBe(0);
    expect(mocks.removeAlert.mock.calls).toEqual([[OTHER_LINK_ID, 'https://push.example/1'], [OTHER_LINK_ID, 'https://push.example/1']]);
    expect(mocks.forget).not.toHaveBeenCalled();
    expect(linkNote(OTHER_LINK_ID).alert).toBeUndefined();
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
  });

  it('takes a copy no longer updated off the device without asking the server', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now });
    freezeRecent(LINK_ID);
    mocks.removeAlert.mockReset();
    await expect(forgetDeviceParcels([recentFor(LINK_ID)!])).resolves.toBe(0);
    expect(mocks.forget).not.toHaveBeenCalled();
    expect(mocks.removeAlert).not.toHaveBeenCalled();
    expect(recentFor(LINK_ID)).toBeNull();
  });

  it('keeps a parcel the server still refuses after a few waits', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now });
    mocks.forget.mockRejectedValue(new ParcelLinkError('burst', { retryAfterSeconds: 60 }));
    const wait = vi.fn(async () => {});
    await expect(forgetDeviceParcels([recentFor(LINK_ID)!], undefined, wait)).resolves.toBe(1);
    expect(wait).toHaveBeenCalledTimes(3);
    expect(mocks.forget).toHaveBeenCalledTimes(4);
    expect(recentFor(LINK_ID)).not.toBeNull();
  });
});
