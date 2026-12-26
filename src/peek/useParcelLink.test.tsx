import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LINK_ID, OTHER_LINK_ID, OWNER_KEY, pendingView, testView } from '../test/parcelLinks';
import { linkNote, noteLink } from './deviceNotes';
import { firstCheckLanded, ParcelLinkError, type ParcelLinkRead, type ParcelLinkView } from './links';
import { forgetAllRecents, hasUnopenedNews, recentFor, rememberParcel, renameParcel } from './recents';
import type { Stage } from '../types';
import { I18nProvider, loadMessages, useI18n, type Locale } from '../i18n';
import { SAMPLE_LINK_ID } from './sample';
import { newScan, useParcelLink } from './useParcelLink';

const mocks = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock('./links', async (original) => ({
  ...await original<typeof import('./links')>(),
  readParcelLink: mocks.read,
}));

let hidden = false;
function setHidden(value: boolean) {
  hidden = value;
  document.dispatchEvent(new Event('visibilitychange'));
}
/** Lets the pending reads settle, then moves the clock. */
async function pass(milliseconds: number) {
  await act(async () => { await vi.advanceTimersByTimeAsync(milliseconds); });
}
const answers = (...results: (ParcelLinkRead | Error)[]) => {
  for (const result of results) {
    if (result instanceof Error) mocks.read.mockRejectedValueOnce(result);
    else mocks.read.mockResolvedValueOnce(result);
  }
};

beforeEach(() => {
  vi.useFakeTimers();
  mocks.read.mockReset();
  mocks.read.mockResolvedValue(testView());
  hidden = false;
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  forgetAllRecents();
  history.replaceState(null, '', '/');
});

describe('useParcelLink', () => {
  it('clears its parcel’s mark on this device’s list once the page is in front, and again as news lands', async () => {
    const at = (newsAt: string) => testView({ parcel: { newsAt, lastSyncedAt: '2026-11-15T08:00:00Z' } });
    rememberParcel({ id: LINK_ID, view: at('2026-11-15T09:00:00Z') });
    rememberParcel({ id: LINK_ID, view: at('2026-11-15T10:00:00Z') });
    expect(hasUnopenedNews(recentFor(LINK_ID)!)).toBe(true);
    const state = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    hidden = true;
    answers(at('2026-11-15T10:00:00Z'), at('2026-11-15T11:00:00Z'));
    renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    // Opened in a tab in the background, the news waits to be seen.
    expect(hasUnopenedNews(recentFor(LINK_ID)!)).toBe(true);
    state.mockReturnValue('visible');
    act(() => setHidden(false));
    expect(recentFor(LINK_ID)!.openedNews).toBe('2026-11-15T10:00:00Z');
    await pass(30_000);
    expect(mocks.read).toHaveBeenCalledTimes(2);
    expect(recentFor(LINK_ID)!.openedNews).toBe('2026-11-15T11:00:00Z');
    expect(hasUnopenedNews(recentFor(LINK_ID)!)).toBe(false);
  });

  it('opens a link directly: reads at once, remembers the parcel, then reads again more slowly while nothing changes, up to 10 minutes', async () => {
    const hook = renderHook(() => useParcelLink(LINK_ID));
    expect(hook.result.current).toMatchObject({ status: 'loading', view: null, live: true, checking: false });
    await pass(0);
    expect(hook.result.current).toMatchObject({ status: 'ready', view: testView(), trouble: null, checking: false });
    expect(mocks.read).toHaveBeenCalledTimes(1);
    // The page asks to be told when a link's sharing was stopped.
    expect(mocks.read).toHaveBeenLastCalledWith(LINK_ID, expect.objectContaining({ key: null, advance: false, tellStopped: true }));
    expect(recentFor(LINK_ID)).toMatchObject({ key: null, stage: 'in_transit' });
    const waits = [30_000, 60_000, 120_000, 240_000, 480_000, 600_000, 600_000];
    for (const [index, wait] of waits.entries()) {
      await pass(wait - 1);
      expect(mocks.read).toHaveBeenCalledTimes(index + 1);
      await pass(1);
      expect(mocks.read).toHaveBeenCalledTimes(index + 2);
    }
  });

  it('keeps to the server’s 2 minutes while the parcel is out for delivery, and asks after 30 s again once an answer brings news', async () => {
    const delivering = testView({ stages: ['registered', 'in_transit', 'out_for_delivery'] });
    const delivered = testView({ stages: ['registered', 'in_transit', 'out_for_delivery', 'delivered'] });
    answers(delivering, delivering, delivering, delivering, delivering, delivered);
    renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    for (const [index, wait] of [30_000, 60_000, 120_000, 120_000, 120_000].entries()) {
      await pass(wait - 1);
      expect(mocks.read).toHaveBeenCalledTimes(index + 1);
      await pass(1);
    }
    expect(mocks.read).toHaveBeenCalledTimes(6);
    // The delivery was news: the next read comes 30 s later.
    await pass(30_000);
    expect(mocks.read).toHaveBeenCalledTimes(7);
  });

  it('after a lookup, waits 1 s and backs off to 10 s until the first check lands, then settles at 30 s', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: pendingView() });
    answers(pendingView(), pendingView(), pendingView(), pendingView(), pendingView(), pendingView());
    const hook = renderHook(() => useParcelLink(LINK_ID, pendingView()));
    expect(hook.result.current).toMatchObject({ status: 'ready', checking: true, live: true });
    expect(firstCheckLanded(hook.result.current.view!)).toBe(false);
    expect(mocks.read).not.toHaveBeenCalled();
    const waits = [1_000, 1_500, 2_250, 3_375, 5_062, 7_593];
    for (const [index, wait] of waits.entries()) {
      await pass(wait - 1);
      expect(mocks.read).toHaveBeenCalledTimes(index);
      await pass(1);
      expect(mocks.read).toHaveBeenCalledTimes(index + 1);
    }
    // The owner key this device holds goes with every read.
    expect(mocks.read).toHaveBeenLastCalledWith(LINK_ID, expect.objectContaining({ key: OWNER_KEY }));
    expect(hook.result.current.checking).toBe(true);
    // The seventh read is the default answer: the story has landed.
    await pass(10_000);
    expect(hook.result.current).toMatchObject({ checking: false, view: testView() });
    await pass(29_999);
    expect(mocks.read).toHaveBeenCalledTimes(7);
    await pass(1);
    expect(mocks.read).toHaveBeenCalledTimes(8);
  });

  it('reads again after 1 s, backing off to 10 s, while an answer says a check is on its way, then settles at 30 s', async () => {
    const queued = { ...testView(), checkQueued: true as const };
    const checked = testView({ stages: ['registered', 'in_transit', 'out_for_delivery'] });
    answers(queued, queued, checked);
    const hook = renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    // A check on its way is no first check: the page shows the parcel as it stands.
    expect(hook.result.current).toMatchObject({ status: 'ready', checking: false });
    for (const [index, wait] of [1_000, 1_500].entries()) {
      await pass(wait - 1);
      expect(mocks.read).toHaveBeenCalledTimes(index + 1);
      await pass(1);
    }
    expect(mocks.read).toHaveBeenCalledTimes(3);
    expect(hook.result.current.news?.stage).toBe('out_for_delivery');
    await pass(29_999);
    expect(mocks.read).toHaveBeenCalledTimes(3);
    await pass(1);
    expect(mocks.read).toHaveBeenCalledTimes(4);
  });

  it('keeps the quick reads for a check on its way to three minutes, and starts them over for the next one', async () => {
    const queued = { ...testView(), checkQueued: true as const };
    mocks.read.mockResolvedValue(queued);
    renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    // 1, 2.5, 4.75, 8.1, 13.2 and 20.8 s, then every 10 s up to 180.8 s; then 30 s, as nothing it says counts as quiet.
    await pass(180_780);
    expect(mocks.read).toHaveBeenCalledTimes(23);
    await pass(29_999);
    expect(mocks.read).toHaveBeenCalledTimes(23);
    await pass(1);
    expect(mocks.read).toHaveBeenCalledTimes(24);
    // The check lands with nothing new; the parcel's next check is queued 30 s later and read after 1 s.
    mocks.read.mockResolvedValueOnce(testView()).mockResolvedValueOnce(queued).mockResolvedValue(testView());
    await pass(30_000);
    expect(mocks.read).toHaveBeenCalledTimes(25);
    await pass(30_000);
    expect(mocks.read).toHaveBeenCalledTimes(26);
    await pass(1_000);
    expect(mocks.read).toHaveBeenCalledTimes(27);
  });

  it('is catching up until its first answer, and for three minutes at most while an answer says a check is on its way', async () => {
    const queued = { ...testView(), checkQueued: true as const };
    rememberParcel({ id: LINK_ID, view: testView() });
    answers(queued, queued, testView());
    const hook = renderHook(() => useParcelLink(LINK_ID));
    // The device's last answer shows at once, before the link was read.
    expect(hook.result.current).toMatchObject({ status: 'ready', catchingUp: true });
    await pass(0);
    expect(hook.result.current.catchingUp).toBe(true);
    await pass(1_000);
    expect(hook.result.current.catchingUp).toBe(true);
    await pass(1_500);
    expect(hook.result.current.catchingUp).toBe(false);
    // The next check is queued at the 30 s read; one that has not landed after three minutes holds nothing back.
    mocks.read.mockResolvedValue(queued);
    await pass(30_000);
    expect(hook.result.current.catchingUp).toBe(true);
    await pass(170_000);
    expect(hook.result.current.catchingUp).toBe(true);
    await pass(30_000);
    expect(hook.result.current.catchingUp).toBe(false);
  });

  it('keeps its pace while the tab is hidden, and reads at once when it is shown again', async () => {
    const hook = renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    act(() => setHidden(true));
    expect(hook.result.current.live).toBe(false);
    // In the background nothing changes on screen either: the page asks ever more slowly, up to 10 minutes.
    for (const [index, wait] of [30_000, 60_000, 120_000, 240_000, 480_000, 600_000].entries()) {
      await pass(wait - 1);
      expect(mocks.read).toHaveBeenCalledTimes(index + 1);
      await pass(1);
      expect(mocks.read).toHaveBeenCalledTimes(index + 2);
    }
    // Its reads say it is out of sight, so they do not count as the link opened.
    expect(mocks.read.mock.calls.map(([, options]) => options.hidden)).toEqual([false, true, true, true, true, true, true]);
    await pass(60_000);
    act(() => setHidden(false));
    expect(hook.result.current.live).toBe(true);
    await pass(0);
    expect(mocks.read).toHaveBeenCalledTimes(8);
    expect(mocks.read.mock.calls.at(-1)![1].hidden).toBe(false);
    // The window's focus comes with it: one read answers both.
    await act(async () => { window.dispatchEvent(new Event('focus')); });
    await pass(0);
    expect(mocks.read).toHaveBeenCalledTimes(8);
  });

  it('keeps its pace through a glance at another tab, and reads on coming back to the window once its answer is 30 s old', async () => {
    renderHook(() => useParcelLink(LINK_ID));
    await pass(10_000);
    act(() => setHidden(true));
    act(() => setHidden(false));
    await pass(0);
    expect(mocks.read).toHaveBeenCalledTimes(1);
    await pass(20_000);
    expect(mocks.read).toHaveBeenCalledTimes(2);
    await pass(29_999);
    await act(async () => { window.dispatchEvent(new Event('focus')); });
    expect(mocks.read).toHaveBeenCalledTimes(2);
    await pass(1);
    await act(async () => { window.dispatchEvent(new Event('focus')); });
    await pass(0);
    expect(mocks.read).toHaveBeenCalledTimes(3);
  });

  it('gets its first answer even when it opens in a hidden tab, and keeps asking there', async () => {
    hidden = true;
    const hook = renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    expect(hook.result.current).toMatchObject({ status: 'ready', live: false });
    await pass(29_999);
    expect(mocks.read).toHaveBeenCalledTimes(1);
    await pass(1);
    expect(mocks.read).toHaveBeenCalledTimes(2);
  });

  it('tells a scan that arrives while the page is open, and counts the ones that land in a background tab', async () => {
    const moved = testView({ stages: ['registered', 'in_transit', 'out_for_delivery'] });
    const delivered = testView({ stages: ['registered', 'in_transit', 'out_for_delivery', 'delivered'] });
    answers(testView(), moved, moved, delivered);
    const hook = renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    // The first answer of a visit is not news.
    expect(hook.result.current).toMatchObject({ news: null, unseen: 0 });
    await pass(30_000);
    expect(hook.result.current.news).toMatchObject({ stage: 'out_for_delivery' });
    expect(hook.result.current.unseen).toBe(0);
    act(() => hook.result.current.dismissNews());
    expect(hook.result.current.news).toBeNull();
    // The same answer again tells nothing.
    await pass(30_000);
    expect(hook.result.current.news).toBeNull();
    act(() => setHidden(true));
    await pass(60_000);
    expect(hook.result.current).toMatchObject({ news: { stage: 'delivered' }, unseen: 1 });
    // The same delivery read again in the background is not counted twice.
    await pass(30_000);
    expect(mocks.read).toHaveBeenCalledTimes(5);
    expect(hook.result.current.unseen).toBe(1);
    act(() => setHidden(false));
    expect(hook.result.current.unseen).toBe(0);
    expect(hook.result.current.news).toMatchObject({ stage: 'delivered' });
    await pass(0);
  });

  it('tells what changed since this device last looked, and keeps the estimate the carrier gave before', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView({ parcel: { expectedDelivery: '2099-01-05' } }) });
    answers(
      testView({ stages: ['registered', 'in_transit', 'out_for_delivery'], parcel: { expectedDelivery: '2099-01-06' } }),
      testView({ stages: ['registered', 'in_transit', 'out_for_delivery'], parcel: { expectedDelivery: '2099-01-06' } }),
    );
    const hook = renderHook(() => useParcelLink(LINK_ID));
    expect(hook.result.current.seenAt).toBe(recentFor(LINK_ID)!.lastSeenAt);
    await pass(0);
    expect(hook.result.current).toMatchObject({ news: { stage: 'out_for_delivery' }, previousEstimate: '2099-01-05' });
    await pass(30_000);
    expect(hook.result.current.previousEstimate).toBe('2099-01-05');
  });

  it('does not call a first check landing, or a scan older than the one shown, news', () => {
    expect(newScan(null, testView())).toBeNull();
    expect(newScan(pendingView(), testView())).toBeNull();
    expect(newScan(testView(), testView())).toBeNull();
    // Nor one after its carrier's answer showed early, while that check still ran.
    expect(newScan(testView({ stages: ['registered', 'in_transit'], parcel: { syncStatus: 'syncing', lastSyncedAt: undefined } }), testView({ stages: ['registered', 'in_transit', 'delivered'] }))).toBeNull();
    expect(newScan(testView({ stages: ['registered', 'in_transit', 'delivered'] }), testView())).toBeNull();
    expect(newScan(testView(), testView({ stages: ['registered', 'in_transit', 'delivered'] }))).toMatchObject({ stage: 'delivered' });
  });

  it('shows the device’s last answer while offline, keeps trying, and recovers', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    renameParcel(LINK_ID, 'New sneakers');
    answers(new ParcelLinkError('offline'), new TypeError('unexpected'));
    const hook = renderHook(() => useParcelLink(LINK_ID));
    expect(hook.result.current).toMatchObject({ status: 'ready', view: testView(), name: 'New sneakers' });
    await pass(0);
    expect(hook.result.current).toMatchObject({ status: 'ready', view: testView(), trouble: { kind: 'offline' } });
    await pass(1_000);
    expect(hook.result.current.trouble).toMatchObject({ kind: 'server' });
    await act(async () => { window.dispatchEvent(new Event('online')); });
    await pass(0);
    expect(hook.result.current).toMatchObject({ status: 'ready', trouble: null });
    expect(mocks.read).toHaveBeenCalledTimes(3);
  });

  it('waits as long as a limit asks before reading again', async () => {
    answers(testView(), new ParcelLinkError('burst', { retryAfterSeconds: 45 }));
    const hook = renderHook(() => useParcelLink(LINK_ID));
    await pass(30_000);
    expect(hook.result.current.trouble).toMatchObject({ kind: 'burst' });
    await pass(44_999);
    expect(mocks.read).toHaveBeenCalledTimes(2);
    await pass(1);
    expect(mocks.read).toHaveBeenCalledTimes(3);
  });

  it('stays loading with the reason when a first answer cannot come', async () => {
    answers(new ParcelLinkError('offline'));
    const hook = renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    expect(hook.result.current).toMatchObject({ status: 'loading', view: null, trouble: { kind: 'offline' } });
  });

  it('ends at a link that leads nowhere: no more reads, and the device’s copy of someone else’s link goes', async () => {
    rememberParcel({ id: LINK_ID, view: testView({ owner: false }) });
    answers('unavailable');
    const hook = renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    expect(hook.result.current).toMatchObject({ status: 'unavailable', view: null, name: null, live: false });
    expect(recentFor(LINK_ID)).toBeNull();
    await pass(120_000);
    act(() => setHidden(true));
    act(() => setHidden(false));
    await act(async () => { window.dispatchEvent(new Event('online')); });
    await pass(0);
    expect(mocks.read).toHaveBeenCalledTimes(1);
  });

  it('keeps the device’s own lookup the service forgot as it was last shown, and never reads it again', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), name: 'Boots', now: Date.parse('2026-11-01T10:00:00Z') });
    answers('unavailable');
    const hook = renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    expect(hook.result.current).toMatchObject({
      status: 'ready', frozen: true, view: testView(), name: 'Boots', live: false, checking: false, trouble: null, seenAt: '2026-11-01T10:00:00.000Z',
    });
    expect(recentFor(LINK_ID)).toMatchObject({ key: null, frozen: expect.any(String) });
    await pass(600_000);
    await act(async () => { window.dispatchEvent(new Event('online')); });
    expect(mocks.read).toHaveBeenCalledTimes(1);
    // Opened again, the copy is shown without a read.
    hook.unmount();
    const again = renderHook(() => useParcelLink(LINK_ID));
    await pass(60_000);
    expect(again.result.current).toMatchObject({ status: 'ready', frozen: true, view: testView() });
    expect(mocks.read).toHaveBeenCalledTimes(1);
  });

  it('checks on request with `advance`, and restarts the clock from that answer', async () => {
    const hook = renderHook(() => useParcelLink(LINK_ID));
    await pass(20_000);
    const delivered = testView({ stages: ['registered', 'in_transit', 'delivered'] });
    let answer: (view: ParcelLinkRead) => void = () => undefined;
    mocks.read.mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    let refreshed: ReturnType<typeof hook.result.current.refresh> = Promise.resolve(false);
    act(() => { refreshed = hook.result.current.refresh(); });
    expect(hook.result.current.refreshing).toBe(true);
    expect(mocks.read).toHaveBeenLastCalledWith(LINK_ID, expect.objectContaining({ advance: true }));
    await act(async () => { answer(delivered); await refreshed; });
    // The check says it brought a new scan.
    expect(await refreshed).toBe(true);
    expect(hook.result.current).toMatchObject({ refreshing: false, view: delivered });
    await pass(29_999);
    expect(mocks.read).toHaveBeenCalledTimes(2);
    await pass(1);
    expect(mocks.read).toHaveBeenCalledTimes(3);
  });

  it('reads at once when a push tells of news for its parcel, or names no parcel, and not for another one', async () => {
    const worker = new EventTarget();
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: worker });
    try {
      const hook = renderHook(() => useParcelLink(LINK_ID));
      await pass(10_000);
      expect(mocks.read).toHaveBeenCalledTimes(1);
      const push = (data: unknown) => act(() => { worker.dispatchEvent(new MessageEvent('message', { data })); });
      push({ type: 'sdt:server-update', linkId: OTHER_LINK_ID });
      push({ type: 'something-else', linkId: LINK_ID });
      await pass(0);
      expect(mocks.read).toHaveBeenCalledTimes(1);
      const delivered = testView({ stages: ['registered', 'in_transit', 'delivered'] });
      answers(delivered);
      push({ type: 'sdt:server-update', linkId: LINK_ID });
      await pass(0);
      expect(mocks.read).toHaveBeenCalledTimes(2);
      expect(hook.result.current.view).toEqual(delivered);
      // A worker from before links were named in its word.
      push({ type: 'sdt:server-update' });
      await pass(0);
      expect(mocks.read).toHaveBeenCalledTimes(3);
      hook.unmount();
      push({ type: 'sdt:server-update', linkId: LINK_ID });
      await pass(0);
      expect(mocks.read).toHaveBeenCalledTimes(3);
    } finally {
      delete (navigator as { serviceWorker?: unknown }).serviceWorker;
    }
  });

  it('takes the owner key a link for the iPhone app carried out of the address, and never adopts it', async () => {
    history.replaceState(null, '', `/p/${LINK_ID}#k=${OWNER_KEY}&n=Boots`);
    answers(testView({ owner: false }));
    const hook = renderHook(() => useParcelLink(LINK_ID));
    expect(location.hash).toBe('#n=Boots');
    await pass(0);
    expect(hook.result.current).toMatchObject({ name: 'Boots' });
    expect(recentFor(LINK_ID)).toMatchObject({ name: 'Boots', key: null });
  });

  it('takes the name in the address once, saves it for a parcel without a name, and leaves the address alone', async () => {
    history.replaceState(null, '', `/p/${LINK_ID}#n=${encodeURIComponent('From Ada')}`);
    answers(testView({ owner: false }));
    const hook = renderHook(() => useParcelLink(LINK_ID));
    // Until the first answer says what the link is, nothing it carries is shown: it may be a gift.
    expect(hook.result.current).toMatchObject({ name: null, words: { name: null, note: null, from: null } });
    await pass(0);
    expect(hook.result.current).toMatchObject({ name: 'From Ada', words: { name: 'From Ada', note: null, from: null } });
    expect(recentFor(LINK_ID)).toMatchObject({ name: 'From Ada', key: null });
    expect(location.hash).toBe(`#n=${encodeURIComponent('From Ada')}`);
    act(() => renameParcel(LINK_ID, 'My own name'));
    expect(hook.result.current.name).toBe('My own name');
    await pass(30_000);
    expect(recentFor(LINK_ID)!.name).toBe('My own name');
  });

  it('takes the shop the address names, keeps it on the device, and lets the device’s own shop win', async () => {
    history.replaceState(null, '', `/p/${LINK_ID}#n=Boots&s=Temu`);
    answers(testView({ owner: false }));
    const hook = renderHook(() => useParcelLink(LINK_ID));
    expect(hook.result.current.shop).toBeNull();
    await pass(0);
    expect(hook.result.current.shop).toEqual({ id: 'temu', name: 'Temu' });
    expect(recentFor(LINK_ID)).toMatchObject({ name: 'Boots', shop: 'Temu' });
    act(() => rememberParcel({ id: LINK_ID, view: testView({ owner: false }), shop: 'Corner Shop' }));
    expect(hook.result.current.shop).toEqual({ id: null, name: 'Corner Shop' });
  });

  it('keeps what a gift’s link carries to itself until the parcel is delivered, on the page and on the device', async () => {
    history.replaceState(null, '', `/p/${LINK_ID}#n=${encodeURIComponent('trail running shoes')}&s=Temu&g=${encodeURIComponent('Happy birthday!')}&f=Sam`);
    const gift = (stages: Stage[]): ParcelLinkView => {
      const view = testView({ owner: false, stages });
      return { ...view, link: { ...view.link, gift: true } };
    };
    answers(gift(['accepted', 'in_transit']), gift(['accepted', 'in_transit', 'delivered']));
    const hook = renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    expect(hook.result.current).toMatchObject({ status: 'ready', name: null, shop: null, words: { name: null, note: null, from: null } });
    // The device's list does not learn the name or the shop either.
    expect(recentFor(LINK_ID)).toMatchObject({ name: null });
    expect(recentFor(LINK_ID)?.shop).toBeUndefined();
    expect(location.hash).toContain('g=Happy');
    await pass(30_000);
    expect(hook.result.current).toMatchObject({ name: 'trail running shoes', shop: { id: 'temu', name: 'Temu' },
      words: { name: 'trail running shoes', note: 'Happy birthday!', from: 'Sam' } });
    expect(recentFor(LINK_ID)).toMatchObject({ name: 'trail running shoes', shop: 'Temu' });
  });

  it('reveals server-held words on delivery without ever putting them in the address', async () => {
    history.replaceState(null, '', `/p/${LINK_ID}`);
    const words = { name: 'trail running shoes', note: 'Happy birthday!', from: 'Sam' };
    const underway = testView({ owner: false, stages: ['accepted', 'in_transit'] });
    const delivered = testView({ owner: false, stages: ['accepted', 'in_transit', 'delivered'] });
    answers({ ...underway, link: { ...underway.link, gift: true } },
      { ...delivered, link: { ...delivered.link, gift: true, giftWords: words } });
    const { result } = renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    expect(result.current.status).toBe('ready');
    expect(result.current.words).toEqual({ name: null, note: null, from: null });
    expect(recentFor(LINK_ID)?.name).toBeNull();
    await act(() => result.current.refresh());
    expect(result.current.words).toEqual(words);
    expect(recentFor(LINK_ID)?.name).toBe(words.name);
    expect(location.hash).toBe('');
  });

  it('shows a gift’s note and who it is from on the way when its sender asked, and keeps the name for the delivery', async () => {
    history.replaceState(null, '', `/p/${LINK_ID}`);
    const underway = testView({ owner: false, stages: ['accepted', 'in_transit'] });
    answers({ ...underway, link: { ...underway.link, gift: true, giftWords: { name: null, note: 'Happy birthday!', from: 'Sam', early: true } } });
    const { result } = renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    expect(result.current.words).toEqual({ name: null, shop: null, note: 'Happy birthday!', from: 'Sam', early: true });
    expect(result.current.name).toBeNull();
    expect(recentFor(LINK_ID)?.name).toBeNull();
  });

  it('shows a gift’s sender everything it carries all along', async () => {
    history.replaceState(null, '', `/p/${LINK_ID}#g=${encodeURIComponent('Happy birthday!')}`);
    const view = testView();
    answers({ ...view, link: { ...view.link, gift: true } });
    const hook = renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    expect(hook.result.current.words.note).toBe('Happy birthday!');
  });

  it('tells a link whose sharing was stopped from one that leads nowhere, forgets the device’s copy and stops reading', async () => {
    rememberParcel({ id: LINK_ID, view: testView({ owner: false }), name: 'From Ada' });
    noteLink(LINK_ID, { alert: { preset: 'all', endpoint: 'demo:1' } });
    answers(new ParcelLinkError('stopped'));
    const hook = renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    expect(hook.result.current).toMatchObject({ status: 'stopped', view: null, name: null, trouble: null, live: false });
    expect(recentFor(LINK_ID)).toBeNull();
    expect(linkNote(LINK_ID)).toEqual({});
    await pass(120_000);
    setHidden(true);
    setHidden(false);
    await pass(0);
    expect(mocks.read).toHaveBeenCalledTimes(1);
  });

  it('takes an answer the page got itself, as after changing what the link shows', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), name: 'New sneakers' });
    const hook = renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    const view = testView();
    const changed: ParcelLinkView = { ...view, link: { ...view.link, gift: true, shared: false } };
    act(() => hook.result.current.adopt(changed));
    expect(hook.result.current.view).toEqual(changed);
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY, name: 'New sneakers', snapshot: changed });
    // Once the link is gone, a late answer changes nothing: the device keeps its last copy of its own lookup.
    answers('unavailable');
    await pass(30_000);
    act(() => hook.result.current.adopt(testView()));
    expect(hook.result.current).toMatchObject({ status: 'ready', frozen: true, view: changed });
  });

  it('reads a parcel filed anew with its postcode after 1 s, however quiet the page had become', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    const hook = renderHook(() => useParcelLink(LINK_ID));
    // Read at 0, 30 s, 90 s and 3 min 30 s: the next read is 4 minutes away.
    await pass(0);
    for (const wait of [30_000, 60_000, 120_000]) await pass(wait);
    expect(mocks.read).toHaveBeenCalledTimes(4);
    act(() => hook.result.current.adopt(pendingView()));
    expect(hook.result.current.checking).toBe(true);
    answers(pendingView());
    await pass(999);
    expect(mocks.read).toHaveBeenCalledTimes(4);
    await pass(1);
    expect(mocks.read).toHaveBeenCalledTimes(5);
    await pass(3_000);
    expect(mocks.read).toHaveBeenCalledTimes(6);
    // Its first check landing is not news.
    expect(hook.result.current).toMatchObject({ checking: false, view: testView(), news: null });
  });

  it('keeps an answer the page got itself over a read sent before it, and reads again', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    const hook = renderHook(() => useParcelLink(LINK_ID));
    await pass(0);
    let answer: (view: ParcelLinkRead) => void = () => undefined;
    mocks.read.mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    await pass(30_000);
    const view = testView();
    const stopped: ParcelLinkView = { ...view, link: { ...view.link, shared: false } };
    act(() => hook.result.current.adopt(stopped));
    await act(async () => { answer(view); });
    expect(hook.result.current.view).toEqual(stopped);
    expect(recentFor(LINK_ID)!.snapshot).toEqual(stopped);
    answers(stopped);
    await pass(60_000);
    expect(mocks.read).toHaveBeenCalledTimes(3);
  });

  it('stops reading when the page closes, and ignores an answer that arrives afterwards', async () => {
    let answer: (view: ParcelLinkRead) => void = () => undefined;
    mocks.read.mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    const hook = renderHook(() => useParcelLink(LINK_ID));
    const signal = mocks.read.mock.calls[0][1].signal as AbortSignal;
    hook.unmount();
    expect(signal.aborted).toBe(true);
    await act(async () => { answer(testView()); });
    await pass(120_000);
    expect(mocks.read).toHaveBeenCalledTimes(1);
    expect(recentFor(LINK_ID)).toBeNull();
  });
});

describe('useParcelLink in the reader’s language', () => {
  /** The hook under the app's languages, with the way to choose another. */
  function follow(linkId: string) {
    let choose: (locale: Locale) => void = () => undefined;
    const hook = renderHook(() => {
      choose = useI18n().setLocale;
      return useParcelLink(linkId);
    }, { wrapper: I18nProvider });
    return { hook, choose: (locale: Locale) => choose(locale) };
  }
  // A language that is loaded shows as soon as it is chosen.
  beforeEach(async () => { await loadMessages('fr'); });
  afterEach(() => { localStorage.clear(); document.cookie = 'sdt.locale=; Max-Age=0; Path=/'; });

  it('says which language it reads in, and has the sample told again in another one, without counting a scan', async () => {
    mocks.read.mockResolvedValue(testView({ id: SAMPLE_LINK_ID }));
    const { hook, choose } = follow(SAMPLE_LINK_ID);
    await pass(0);
    expect(mocks.read).toHaveBeenCalledTimes(1);
    expect(mocks.read).toHaveBeenLastCalledWith(SAMPLE_LINK_ID, expect.objectContaining({ locale: 'en', advance: false }));
    // The sample is no parcel of this device.
    expect(recentFor(SAMPLE_LINK_ID)).toBeNull();
    act(() => choose('fr'));
    await pass(0);
    expect(mocks.read).toHaveBeenCalledTimes(2);
    expect(mocks.read).toHaveBeenLastCalledWith(SAMPLE_LINK_ID, expect.objectContaining({ locale: 'fr', advance: false }));
    expect(hook.result.current).toMatchObject({ status: 'ready', news: null });
  });

  it('leaves a parcel link alone when the language changes: its words are the carrier’s', async () => {
    const { choose } = follow(LINK_ID);
    await pass(0);
    expect(mocks.read).toHaveBeenCalledTimes(1);
    act(() => choose('fr'));
    await pass(0);
    expect(mocks.read).toHaveBeenCalledTimes(1);
    // Its next read names the new language all the same.
    await pass(30_000);
    expect(mocks.read).toHaveBeenLastCalledWith(LINK_ID, expect.objectContaining({ locale: 'fr' }));
  });
});
