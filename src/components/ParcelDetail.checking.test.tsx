import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CHECK_GIVE_UP_MS, CHECK_MIN_SHOWN_MS, CHECK_SHOW_AFTER_MS, CHECK_SLOW_AFTER_MS, resetParcelChecks } from '../lib/parcelCheck';
import { testParcel } from '../test/parcelLinks';
import { renderOnPeek } from '../test/site';
import { RefreshTimeoutError, type ParcelWithEvents } from '../types';
import { ParcelCard } from './ParcelCard';
import { ParcelDetail } from './ParcelDetail';

const tracked = vi.hoisted(() => vi.fn());
vi.mock('../lib/analytics', async (importOriginal) => ({ ...await importOriginal<typeof import('../lib/analytics')>(), trackAction: tracked }));

const NOW = Date.parse('2026-12-11T09:30:00.000Z');
const HOUR = 3_600_000;
const iso = (offset: number) => new Date(NOW + offset).toISOString();
const auth = { userId: 'user-1', getAccessToken: async () => 'token' };
/** Out for delivery this morning, last checked two hours ago, and checked with DHL again as the app opens. */
const parcel: ParcelWithEvents = testParcel({
  id: 'parcel-ofd', label: 'New trainers', lastSyncedAt: iso(-2 * HOUR), checkedAt: iso(-2 * HOUR), newsAt: iso(-2.5 * HOUR),
  checkingSince: iso(0),
  events: [
    { id: 'handed', parcelId: 'parcel-ofd', stage: 'in_transit', description: 'Handed to DHL', occurredAt: iso(-26 * HOUR) },
    { id: 'round', parcelId: 'parcel-ofd', stage: 'out_for_delivery', description: 'Out for delivery', occurredAt: iso(-2.5 * HOUR) },
  ],
});
const counted = () => tracked.mock.calls.map(([name]) => name).filter((name) => String(name).startsWith('parcel-checking-'));
const pass = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

function pageOf(values: Partial<ParcelWithEvents> = {}, onRefresh: () => Promise<boolean> = vi.fn()) {
  return <ParcelDetail parcel={{ ...parcel, ...values }} apiAuth={auth} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
    onSetNotificationsMuted={vi.fn()} onRefresh={onRefresh} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />;
}
const cardOf = (values: Partial<ParcelWithEvents> = {}) => <ParcelCard parcel={{ ...parcel, ...values }} onOpen={vi.fn()} />;
/** The answer: the check ended, the carrier answered, with a new scan when `news`. */
const answered = (news: boolean): Partial<ParcelWithEvents> => ({
  checkingSince: undefined, checkedAt: iso(4_000), lastSyncedAt: iso(4_000), newsAt: news ? iso(4_000) : parcel.newsAt,
});

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  vi.setSystemTime(NOW);
  resetParcelChecks();
  tracked.mockClear();
});
afterEach(() => {
  resetParcelChecks();
  vi.useRealTimers();
});

describe('a parcel checked with its carrier as the app opens', () => {
  it('sweeps its status words on the card with no word added, and says it only to screen readers', () => {
    render(cardOf());
    const words = screen.getByText('Out for delivery');
    expect(words).toHaveClass('check-sweep');
    expect(document.querySelector('.parcel-card')).not.toHaveTextContent(/check/i);
    expect(screen.getByRole('button', { name: /checking with DHL/ })).toBeInTheDocument();
    expect(counted()).toEqual(['parcel-checking-shown']);
  });

  it('looks exactly as before when no check is under way, or the mark is a stale copy', () => {
    const { unmount } = render(cardOf({ checkingSince: undefined }));
    expect(document.querySelector('.check-sweep')).toBeNull();
    unmount();
    renderOnPeek(pageOf({ id: 'stale', checkingSince: iso(-11 * 60_000) }));
    expect(document.querySelector('.check-sweep, .tracking-journal__checking')).toBeNull();
    expect(counted()).toEqual([]);
  });

  it('sweeps the page’s status, tops today’s history with a placeholder, holds Pip’s question, and says it is still at it from 10 s', () => {
    renderOnPeek(pageOf());
    expect(document.querySelector('.detail__state')).toHaveClass('check-sweep');
    const ghost = document.querySelector('.tracking-journal__checking')!;
    expect(ghost).toHaveAttribute('aria-hidden', 'true');
    expect(ghost).toHaveTextContent('Checking with DHL…');
    // Atop today's scans, not a day of its own.
    expect(ghost.closest('ol')!.querySelectorAll(':scope > li')).toHaveLength(2);
    expect(ghost.closest('.tracking-journal__days > li')!.querySelector('h3')).toHaveTextContent(/^today$/i);
    expect(document.querySelector('.detail [role="status"].sr-only')).toHaveTextContent('Checking with DHL…');
    expect(document.querySelector('.peekfb-bubble')).toBeNull();
    expect(screen.queryByText('Still checking with DHL…', { selector: '.detail__check-line' })).toBeNull();
    pass(CHECK_SLOW_AFTER_MS);
    expect(screen.getByText('Still checking with DHL…', { selector: '.detail__check-line' })).toBeVisible();
  });

  it('says what a parcel’s first check found in a line that stood there, empty, since the page opened', () => {
    const fresh = { events: [], lastSyncedAt: undefined, checkedAt: undefined, newsAt: undefined, createdAt: iso(-2_000), checkingSince: undefined, syncStatus: 'syncing' as const };
    const { rerender } = renderOnPeek(pageOf(fresh));
    const line = document.querySelector('.detail p[role="status"].sr-only');
    expect(line).toBeInTheDocument();
    expect(line).toBeEmptyDOMElement();
    rerender(pageOf({ ...answered(true), syncStatus: 'ok' }));
    expect(line).toBeInTheDocument();
    expect(line).toHaveTextContent('Out for delivery');
  });

  it('says that a number without a carrier is not found yet while its first check waits or runs, and no longer once it ended', () => {
    const first = { trackingNumber: 'QX7300412266', carrier: 'unknown' as const, events: [], lastSyncedAt: undefined, checkedAt: undefined, newsAt: undefined,
      createdAt: iso(-2_000), checkingSince: undefined, syncStatus: 'syncing' as const };
    const line = () => screen.queryByText(/^Peek hasn’t found \S+ yet\.$/);
    const { rerender } = renderOnPeek(pageOf({ ...first, syncStatus: 'pending' }));
    const shown = (values: Partial<ParcelWithEvents>) => { rerender(pageOf({ ...first, ...values })); return line(); };
    expect(line()).toHaveTextContent('Peek hasn’t found QX7300412266 yet.');
    expect(shown({})).toBeVisible();
    expect(document.querySelector('.detail__state')).toHaveTextContent('Checking for updates');
    // The question that comes after ten seconds stands beside it.
    expect(shown({ carrierQuestion: { kind: 'several', choices: [{ carriers: ['brt'] }] } })).toBeVisible();
    // The check ended: the status says it, and a later check, whose page reads "Checking for updates" too, adds nothing.
    expect(shown({ lastSyncedAt: iso(0), checkedAt: iso(0), syncStatus: 'waiting' })).toBeNull();
    expect(document.querySelector('.detail__state')).toHaveTextContent('No tracking history yet');
    expect(shown({ lastSyncedAt: iso(0), checkedAt: iso(0) })).toBeNull();
    // A carrier known, a delivery its reader marked, or a parcel put away.
    expect(shown({ carrier: 'dhl' })).toBeNull();
    expect(shown({ events: [{ id: 'marked', parcelId: 'parcel-ofd', stage: 'delivered', description: 'Delivered', occurredAt: iso(-1_000) }], markedDeliveredAt: iso(-1_000) })).toBeNull();
    expect(shown({ archivedAt: iso(-1_000) })).toBeNull();
  });

  it('leaves it to the note that says more: an order number, a number like no carrier’s, a week without an answer, a postcode asked for', () => {
    const first = { trackingNumber: 'QX7300412266', carrier: 'unknown' as const, events: [], lastSyncedAt: undefined, checkedAt: undefined, newsAt: undefined,
      createdAt: iso(-2_000), checkingSince: undefined, syncStatus: 'syncing' as const };
    const { rerender } = renderOnPeek(pageOf(first));
    for (const [note, values] of [
      [/^This looks like an order number from Amazon\./, { trackingNumber: '402-1234567-1234567' }],
      [/^This starts like a UPS tracking number/, { trackingNumber: '1Z999AA1012345678' }],
      ['Peek doesn’t recognize this number: check it against the shipping email.', { carrierQuestion: { kind: 'none', choices: [] } }],
      ['Still not found after a week: check the number with the sender.',
        { createdAt: iso(-8 * 24 * HOUR), carrierQuestion: { kind: 'several', choices: [{ carriers: ['brt'] }] } }],
      [/Mondial Relay/, { inputNeeded: { carrier: 'mondial-relay', field: 'dpdPostcode' } }],
      [/postcode/, { inputSuggested: { carrier: 'mondial-relay', field: 'dpdPostcode' } }],
    ] as [string | RegExp, Partial<ParcelWithEvents>][]) {
      rerender(pageOf({ ...first, ...values }));
      expect(screen.getAllByText(note)[0]).toBeVisible();
      expect(document.querySelector('.detail__state')).toHaveTextContent('Checking for updates');
      expect(screen.queryByText(/^Peek hasn’t found/)).toBeNull();
    }
  });

  it('gives the placeholder a day of its own when no scan came today', () => {
    renderOnPeek(pageOf({ events: parcel.events.slice(0, 1) }));
    const day = document.querySelector('.tracking-journal__checking')!.closest('.tracking-journal__days > li')!;
    expect(day.querySelector('h3')).toHaveTextContent(/^today$/i);
    expect(day.querySelectorAll('.tracking-journal__events > li')).toHaveLength(1);
    expect(day.nextElementSibling?.querySelector('h3')).toHaveTextContent(/^yesterday$/i);
  });

  it('settles as the carrier answers: the sweep stays its short minimum, then the news shows and Pip asks', () => {
    const { rerender } = renderOnPeek(pageOf());
    pass(200);
    rerender(pageOf(answered(true)));
    expect(document.querySelector('.detail__state')).toHaveClass('check-sweep');
    pass(CHECK_MIN_SHOWN_MS);
    expect(document.querySelector('.check-sweep, .tracking-journal__checking')).toBeNull();
    expect(document.querySelector('.peekfb-bubble')).not.toBeNull();
    expect(counted()).toEqual(['parcel-checking-shown', 'parcel-checking-news']);
  });

  it('says the refresh is still checking until its check ends', async () => {
    const refresh = async () => { throw new RefreshTimeoutError(); };
    const { rerender } = renderOnPeek(pageOf({ checkingSince: undefined }, refresh));
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Check now' })); });
    expect(screen.getByText('Still checking. Updates will appear here.')).toBeVisible();
    rerender(pageOf({}, refresh));
    expect(screen.getByText('Still checking. Updates will appear here.')).toBeVisible();
    rerender(pageOf(answered(false), refresh));
    expect(screen.queryByText('Still checking. Updates will appear here.')).toBeNull();
  });

  it('counts an answer with nothing new apart from one with news', () => {
    const { rerender } = render(cardOf());
    pass(1_000);
    rerender(cardOf(answered(false)));
    expect(document.querySelector('.check-sweep')).toBeNull();
    expect(counted()).toEqual(['parcel-checking-shown', 'parcel-checking-no-news']);
  });

  it('counts why the reader waits for the check: a refresh, an opening, or none an older server names', () => {
    const reasons = () => tracked.mock.calls.filter(([name]) => String(name).startsWith('parcel-checking-')).map((call) => call[3]);
    const refreshed = render(cardOf({ id: 'refreshed', checkingReason: 'refresh' }));
    pass(1_000);
    refreshed.rerender(cardOf({ id: 'refreshed', ...answered(true) }));
    refreshed.unmount();
    const opened = render(cardOf({ id: 'opened', checkingReason: 'opened' }));
    pass(1_000);
    opened.rerender(cardOf({ id: 'opened', ...answered(false) }));
    opened.unmount();
    const older = render(cardOf({ id: 'older' }));
    pass(1_000);
    older.rerender(cardOf({ id: 'older', ...answered(false) }));
    expect(counted()).toEqual(['parcel-checking-shown', 'parcel-checking-news', 'parcel-checking-shown', 'parcel-checking-no-news',
      'parcel-checking-shown', 'parcel-checking-no-news']);
    expect(reasons()).toEqual(['refresh', 'refresh', 'opened', 'opened', undefined, undefined]);
  });

  it('gives up after 45 s: the card says when the parcel was last checked, the page that the carrier didn’t answer, and Pip asks', () => {
    const { unmount } = render(cardOf());
    pass(CHECK_GIVE_UP_MS);
    expect(document.querySelector('.check-sweep')).toBeNull();
    expect(screen.getByText(/^checked .+ ago$/, { selector: '.parcel-card__checked' })).toBeInTheDocument();
    expect(counted()).toEqual(['parcel-checking-shown', 'parcel-checking-no-answer']);
    unmount();
    renderOnPeek(pageOf());
    expect(screen.getByText('DHL didn’t answer just now.', { selector: '.detail__no-answer' })).toBeVisible();
    expect(document.querySelector('.tracking-journal__checking')).toBeNull();
    expect(document.querySelector('.peekfb-bubble')).not.toBeNull();
  });

  it('says the carrier didn’t answer when the server’s check heard nothing, and forgets it once a later check does', () => {
    const { rerender } = render(cardOf());
    pass(1_000);
    rerender(cardOf({ checkingSince: undefined, lastSyncedAt: iso(3_000) }));
    expect(screen.getByText(/^checked .+ ago$/, { selector: '.parcel-card__checked' })).toBeInTheDocument();
    expect(counted()).toEqual(['parcel-checking-shown', 'parcel-checking-no-answer']);
    rerender(cardOf({ checkingSince: undefined, lastSyncedAt: iso(20 * 60_000), checkedAt: iso(20 * 60_000) }));
    expect(document.querySelector('.parcel-card__checked')).toBeNull();
  });

  it('waits a moment before it shows a check that starts while the reader looks, and shows none that ends by then', () => {
    const { rerender } = render(cardOf({ checkingSince: undefined }));
    rerender(cardOf());
    expect(document.querySelector('.check-sweep')).toBeNull();
    pass(CHECK_SHOW_AFTER_MS);
    expect(screen.getByText('Out for delivery')).toHaveClass('check-sweep');

    resetParcelChecks();
    tracked.mockClear();
    const quick = render(cardOf({ id: 'quick', checkingSince: undefined }));
    quick.rerender(cardOf({ id: 'quick' }));
    pass(100);
    quick.rerender(cardOf({ id: 'quick', ...answered(true) }));
    pass(CHECK_SHOW_AFTER_MS);
    expect(quick.container.querySelector('.check-sweep')).toBeNull();
    expect(counted()).toEqual([]);
  });
});
