import { act, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../test/parcelCode';
import { CHECK_GIVE_UP_MS, CHECK_MIN_SHOWN_MS, CHECK_QUEUED_MS, CHECK_SLOW_AFTER_MS, resetParcelChecks } from '../lib/parcelCheck';
import { LINK_ID, testView } from '../test/parcelLinks';
import { servingGuides } from '../test/guidePages';
import { renderOnPeek } from '../test/site';
import type { ParcelWithEvents } from '../types';
import type { ParcelLinkView } from './links';
import { ParcelEntry as ParcelPage } from './ParcelEntry';
import { forgetAllRecents, recentFor } from './recents';

const tracked = vi.hoisted(() => vi.fn());
vi.mock('../lib/analytics', async (importOriginal) => ({ ...await importOriginal<typeof import('../lib/analytics')>(), trackAction: tracked }));
const mocks = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock('./links', async (original) => ({ ...await original<typeof import('./links')>(), readParcelLink: mocks.read }));

const NOW = Date.parse('2026-12-11T09:30:00.000Z');
const HOUR = 3_600_000;
const iso = (offset: number) => new Date(NOW + offset).toISOString();
/** A lookup last checked two hours ago, which opening its link checks with DHL again. */
function checking(parcel: Partial<ParcelWithEvents> = {}): ParcelLinkView {
  const view = testView({ parcel: { lastSyncedAt: iso(-2 * HOUR), checkedAt: iso(-2 * HOUR), newsAt: iso(-3 * HOUR), createdAt: iso(-50 * HOUR),
    checkingSince: iso(0), ...parcel } });
  return { ...view, parcel: { ...view.parcel, events: view.parcel.events.map((event, index) => ({ ...event, occurredAt: iso((index - 4) * HOUR)})) },
    checkQueued: true };
}
/** The answer: the check ended, the carrier answered, with a new scan when `news`. */
const answered = (news: boolean): ParcelLinkView => {
  const view = checking({ checkingSince: undefined, checkedAt: iso(4_000), lastSyncedAt: iso(4_000),
    newsAt: news ? iso(4_000) : iso(-3 * HOUR) });
  delete view.checkQueued;
  return view;
};
const counted = () => tracked.mock.calls.map(([name]) => name).filter((name) => String(name).startsWith('parcel-checking-'));
const pass = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const open = () => renderOnPeek(<ParcelPage linkId={LINK_ID} />, { wrapper: servingGuides });
const headline = () => screen.getByRole('heading', { level: 1 });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  vi.setSystemTime(NOW);
  resetParcelChecks();
  tracked.mockClear();
  mocks.read.mockReset();
  history.replaceState(null, '', `/p/${LINK_ID}`);
});
afterEach(() => {
  resetParcelChecks();
  forgetAllRecents();
  vi.useRealTimers();
  history.replaceState(null, '', '/');
});

describe('a link’s parcel checked with its carrier as the link opens', () => {
  it('sweeps the headline, tops the history with a placeholder, says it to screen readers, and is still at it from 10 s', async () => {
    mocks.read.mockResolvedValue(checking());
    open();
    await pass(0);
    expect(headline()).toHaveClass('check-sweep');
    const ghost = document.querySelector('.tracking-journal__checking')!;
    expect(ghost).toHaveAttribute('aria-hidden', 'true');
    expect(ghost).toHaveTextContent('Checking with DHL…');
    expect(screen.getAllByRole('status').some((line) => line.textContent === 'Checking with DHL…')).toBe(true);
    expect(document.querySelector('.peekp-card__check')).toBeNull();
    expect(counted()).toEqual(['parcel-checking-shown']);
    // The device keeps no mark of a check: its copy, shown again later, is not being checked.
    expect(recentFor(LINK_ID)?.snapshot.parcel).not.toHaveProperty('checkingSince');
    await pass(CHECK_SLOW_AFTER_MS);
    expect(screen.getByText('Still checking with DHL…', { selector: '.peekp-card__check' })).toBeVisible();
  });

  it('settles as the carrier answers, and counts the news', async () => {
    mocks.read.mockResolvedValueOnce(checking()).mockResolvedValue(answered(true));
    open();
    await pass(0);
    expect(headline()).toHaveClass('check-sweep');
    // The page reads again 2 s later, as a check is queued.
    await pass(2_000 + CHECK_MIN_SHOWN_MS);
    expect(document.querySelector('.check-sweep, .tracking-journal__checking')).toBeNull();
    expect(counted()).toEqual(['parcel-checking-shown', 'parcel-checking-news']);
  });

  it('says what a first check found in a line that stood there, empty, since the page opened', async () => {
    const first = checking({ lastSyncedAt: undefined, checkedAt: undefined, newsAt: undefined, createdAt: iso(-2_000), checkingSince: undefined, syncStatus: 'syncing' });
    mocks.read.mockResolvedValueOnce({ ...first, parcel: { ...first.parcel, events: [] } }).mockResolvedValue(answered(true));
    open();
    await pass(0);
    // The line before it says how a check asked for with the button ended.
    const line = document.querySelectorAll('p.sr-only[role="status"]')[1];
    expect(line).toBeEmptyDOMElement();
    await pass(2_000 + CHECK_MIN_SHOWN_MS);
    expect(line).toBeInTheDocument();
    expect(line).toHaveTextContent(/In transit/);
  });

  it('says the carrier didn’t answer once the page gives up', async () => {
    mocks.read.mockResolvedValue(checking());
    open();
    await pass(CHECK_GIVE_UP_MS);
    expect(document.querySelector('.check-sweep, .tracking-journal__checking')).toBeNull();
    expect(screen.getByText('DHL didn’t answer just now.', { selector: '.peekp-card__check--failed' })).toBeVisible();
    expect(counted()).toEqual(['parcel-checking-shown', 'parcel-checking-no-answer']);
  });

  it('is still at it while the check waits its turn in the queue, and gives the carrier its time once it is asked', async () => {
    mocks.read.mockResolvedValue(checking({ checkingQueued: true }));
    open();
    await pass(CHECK_GIVE_UP_MS + 30_000);
    expect(screen.getByText('Still checking with DHL…', { selector: '.peekp-card__check' })).toBeVisible();
    // Its turn comes: the page hears of it within ten seconds, and waits as long as for any carrier.
    mocks.read.mockResolvedValue(checking());
    await pass(10_000);
    await pass(CHECK_GIVE_UP_MS - 1_000 - 10_000);
    expect(screen.getByText('Still checking with DHL…', { selector: '.peekp-card__check' })).toBeVisible();
    await pass(11_000);
    expect(screen.getByText('DHL didn’t answer just now.', { selector: '.peekp-card__check--failed' })).toBeVisible();
    expect(counted()).toEqual(['parcel-checking-shown', 'parcel-checking-no-answer']);
  });

  it('blames no carrier for a check that never left the queue, and shows it no more', async () => {
    mocks.read.mockResolvedValue(checking({ checkingQueued: true }));
    open();
    await pass(CHECK_QUEUED_MS);
    expect(document.querySelector('.check-sweep, .tracking-journal__checking, .peekp-card__check')).toBeNull();
    expect(counted()).toEqual(['parcel-checking-shown', 'parcel-checking-no-news']);
    // Its turn comes after all: the parcel changes as it answers, with no mark before.
    mocks.read.mockResolvedValue(checking());
    await pass(60_000);
    expect(document.querySelector('.check-sweep, .tracking-journal__checking, .peekp-card__check')).toBeNull();
    mocks.read.mockResolvedValue(answered(true));
    await pass(120_000);
    expect(document.querySelector('.check-sweep, .tracking-journal__checking, .peekp-card__check')).toBeNull();
    expect(counted()).toEqual(['parcel-checking-shown', 'parcel-checking-no-news']);
  });

  it('looks as before when no check is under way', async () => {
    mocks.read.mockResolvedValue(answered(false));
    open();
    await pass(0);
    expect(headline()).not.toHaveClass('check-sweep');
    expect(document.querySelector('.check-sweep, .tracking-journal__checking, .peekp-card__check')).toBeNull();
    expect(counted()).toEqual([]);
  });
});
