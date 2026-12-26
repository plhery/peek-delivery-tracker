import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import * as pages from 'universal-parcel-scraper/pages';
import { withoutPages } from '../test/carrierHelp';
import { pageStatus } from '../test/parcelCode';
import { renderOnPeek } from '../test/site';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { LINK_ID, OTHER_LINK_ID, OWNER_KEY, pendingView, testParcel, testView } from '../test/parcelLinks';
import type { ParcelWithEvents, Stage, TrackingEvent } from '../types';
import { I18nProvider } from '../i18n';
import { takeCarrierHandoff } from '../lib/carrierHandoff';
import { saveDevicePostcode } from '../lib/devicePostcode';
import { POSTCODES_STORAGE_KEY } from '../lib/postcodeMemory';
import { carrierPages } from '../lib/carrierPages';
import { everyCarrierPages } from '../lib/carrierPagesCode';
import { carrierInfo, localizedCarrierUrl } from '../lib/carriers';
import { CHATGPT_VISIT_STORAGE_KEY, forgetSentCode, noteSentCode } from '../lib/codeFirst';
import { ACCOUNT_INVITATION_STORAGE_KEY } from './accountInvitation';
import { ParcelLinkError, type ParcelLinkView } from './links';
import { ParcelEntry as ParcelPage } from './ParcelEntry';
import { NoticeToast } from './parcel/Toast';
import { clearPendingKeep, onKeepOutcome, PENDING_KEEP_STORAGE_KEY, pendingKeep, rememberPendingKeep, announceKeepOutcome, type KeepOutcome } from './pending';
import { resetShopShown } from '../lib/shopShown';
import { archiveRecent, forgetAllRecents, freezeRecent, markRecentDelivered, MAX_RECENTS, recentFor, rememberParcel } from './recents';
import { noteLink } from './deviceNotes';
import { SAMPLE_LINK_ID } from './sample';
import { PeekSessionProvider, type PeekSession } from './session';
import { servingGuides } from '../test/guidePages';
import { resetShownToday } from '../lib/shownToday';
import { resetDeliveryFactsShown } from '../lib/deliveryFactsShown';

// GZYL stands for a carrier that writes its route ahead and has no help page, YunExpress for one with none and Ciblex for
// one with no page to type a number in, whatever the catalog gives them.
everyCarrierPages.provide(withoutPages(pages, { helpUrl: ['gzyl', 'yunexpress'], trackingSearchUrl: ['ciblex'] }));
/** DHL's help page as an English reader opens it. */
const DHL_HELP = localizedCarrierUrl('dhl', carrierPages('dhl').helpUrl!, 'en');

const mocks = vi.hoisted(() => ({ read: vi.fn(), forget: vi.fn(), addPostcode: vi.fn(), changeCarrier: vi.fn() }));
vi.mock('./links', async (original) => ({
  ...await original<typeof import('./links')>(),
  readParcelLink: mocks.read,
  forgetParcelLink: mocks.forget,
  addParcelPostcode: mocks.addPostcode,
  changeParcelCarrier: mocks.changeCarrier,
}));

const HOUR = 3_600_000;
const ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();
const scan = (stage: Stage, hoursAgo: number, description = `Scan at ${stage}`, extra: Partial<TrackingEvent> = {}): TrackingEvent =>
  ({ id: `${stage}-${hoursAgo}`, parcelId: 'parcel-1', stage, description, occurredAt: ago(hoursAgo), ...extra });
/** A view of a parcel with its own scans, checked two minutes ago. */
function view(events: TrackingEvent[], parcel: Partial<ParcelWithEvents> = {}, owner = true): ParcelLinkView {
  const shown = testView({ owner, parcel: { lastSyncedAt: ago(2 / 60), createdAt: ago(100), ...parcel } });
  return { ...shown, parcel: { ...shown.parcel, events } };
}
const journey = [scan('registered', 50), scan('accepted', 30), scan('in_transit', 6)];

function open(session?: PeekSession, props: Partial<Parameters<typeof ParcelPage>[0]> = {}) {
  const page = <><ParcelPage linkId={LINK_ID} {...props} /><NoticeToast /></>;
  return renderOnPeek(session ? <PeekSessionProvider value={session}>{page}</PeekSessionProvider> : page, { wrapper: servingGuides });
}
const card = () => screen.getByRole('region', { name: screen.getByRole('heading', { level: 1 }).textContent! });
/** Under the journal: when the carrier was last asked. */
const freshness = () => document.querySelector<HTMLElement>('.peekp-fresh')!;
const clipboard = (writeText: (text: string) => Promise<void>) => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });

beforeEach(() => {
  resetShownToday();
  mocks.read.mockReset();
  mocks.forget.mockReset().mockResolvedValue(undefined);
  mocks.addPostcode.mockReset();
  mocks.changeCarrier.mockReset();
  history.replaceState(null, '', `/p/${LINK_ID}`);
  document.title = 'Peek — Universal Parcel Tracker';
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  forgetAllRecents();
  clearPendingKeep();
  Reflect.deleteProperty(navigator, 'share');
  Reflect.deleteProperty(navigator, 'clipboard');
  history.replaceState(null, '', '/');
});

describe('ParcelPage', () => {
  it('loads a link opened directly: the status is the headline, with the carrier, the estimate, the number and the journey', async () => {
    mocks.read.mockResolvedValue(testView({ parcel: {
      expectedDelivery: '2099-01-05', lastSyncedAt: ago(2 / 60),
      events: [scan('registered', 24, 'Scan 1'), scan('in_transit', 6, 'Scan 2')],
    } }));
    open();
    expect(screen.getByText('Checking for updates', { selector: '[role="status"]' })).toBeVisible();
    expect(document.title).toBe('Checking for updates · Peek');
    expect(await pageStatus('In transit')).toBeVisible();
    const page = document.querySelector('main')!;
    expect(page).toHaveAttribute('data-entrance', 'direct');
    expect(page).toHaveAttribute('data-live', 'true');
    expect(within(card()).getByLabelText('DHL')).toBeVisible();
    expect(within(card()).getByText(/^Expected: /)).toBeVisible();
    expect(within(card()).getByRole('img', { name: 'Step 4 of 6: In transit' })).toBeVisible();
    // The card dates nothing but the parcel: the last check is told under the journal, with the way to ask again.
    expect(within(card()).queryByText(/Updated/)).toBeNull();
    expect(freshness()).toHaveTextContent('Updated: 2 min ago');
    expect(within(freshness()).getByRole('button', { name: 'Check now' })).toBeEnabled();
    expect(screen.getByText('Tracking number').parentElement).toHaveTextContent('1234567899');
    expect(screen.getByRole('link', { name: 'Open the DHL website' })).toHaveAttribute('href', expect.stringContaining('1234567899'));
    expect(screen.getByText('Scan 2')).toBeVisible();
    // Pip wears the carrier's label, is hidden from assistive tech, and keeps the name the browser moves it by.
    expect(document.querySelector('.peekp-pip .parcel-illustration__label-name')).toHaveTextContent('DHL');
    expect(document.querySelector('.peekp-pip .parcel-illustration__label-number')).toHaveTextContent('1234567899');
    expect(document.querySelector('.peekp-pip svg')).toHaveAttribute('aria-hidden', 'true');
    expect(document.querySelector<HTMLElement>('.peekp-pip')!.style.viewTransitionName).toBe('peek-pip');
    expect(recentFor(LINK_ID)).toMatchObject({ carrier: 'dhl', stage: 'in_transit' });
    expect(document.title).toMatch(/^In transit · .+/);
    // The owner is told when Peek forgets the parcel, and is offered an account under the card and in the header.
    expect(screen.getByText('Peek forgets this parcel 30 days after delivery.')).toBeVisible();
    expect(screen.getByRole('button', { name: /^All your parcels in one place\s*Create an account$/ })).toBeVisible();
    // It can be closed only once it has been shown on a few visits.
    expect(screen.queryByRole('button', { name: 'Hide for now' })).toBeNull();
    expect(within(document.querySelector('header')!).getByRole('button', { name: 'Sign in' })).toBeVisible();
    // Nothing else is on this device, and the parcel is still on its way: the page ends with its journey.
    expect(screen.queryByRole('heading', { level: 2, name: 'Also on this device' })).toBeNull();
    expect(screen.queryByRole('heading', { level: 2, name: 'Waiting for something else?' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy.html');
    // The foot names the code as the landing's does.
    const code = screen.getByRole('link', { name: 'GitHub' });
    expect(code).toHaveAttribute('href', 'https://github.com/plhery/peek-delivery-tracker');
    expect(code).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('opens revealed from the door with the lookup’s answer, settles when the first check lands, then offers the parcel’s own link', async () => {
    vi.useFakeTimers();
    const copied = vi.fn(async () => undefined);
    clipboard(copied);
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: pendingView() });
    mocks.read.mockResolvedValue(testView());
    open(undefined, { entrance: 'reveal', initial: pendingView() });
    expect(document.querySelector('main')).toHaveAttribute('data-entrance', 'reveal');
    expect(screen.getByRole('heading', { level: 1, name: 'Checking for updates' })).toBeVisible();
    expect(screen.getByText('Checking for updates…')).toBeVisible();
    // Nothing is dated before the first answer.
    expect(freshness()).toBeNull();
    expect(document.title).toBe('Finding the carrier… · Peek');
    expect(card()).not.toHaveAttribute('data-settled');
    expect(mocks.read).not.toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(1_400); });
    const toast = screen.getByText('This parcel has its own link').closest('[role=status]') as HTMLElement;
    expect(toast).toHaveTextContent(`localhost/p/${LINK_ID}`);
    await act(async () => { await vi.advanceTimersByTimeAsync(600); });
    // The first check landed: the step fills, the sparks twinkle, and it is not called news.
    expect(screen.getByRole('heading', { level: 1, name: 'In transit' })).toBeVisible();
    expect(card()).toHaveAttribute('data-settled', 'true');
    expect(card().querySelectorAll('.peekp-pip__sparks svg')).toHaveLength(4);
    expect(screen.queryByText('New update')).toBeNull();
    await act(async () => { within(toast).getByRole('button', { name: 'Copy' }).click(); });
    expect(copied).toHaveBeenCalledWith(`http://localhost/p/${LINK_ID}`);
    expect(screen.getByText('Link copied')).toBeVisible();
    expect(screen.queryByText('This parcel has its own link')).toBeNull();
    await act(async () => { await vi.advanceTimersByTimeAsync(4_000); });
    expect(screen.queryByText('Link copied')).toBeNull();
  });

  it('tells its owner that its updates from the shop stopped and where to start them again, and a viewer nothing', async () => {
    const stopped = { carrier: 'amazon-logistics' as const, trackingNumber: 'FR0000000001', fromShop: { id: 'amazon' as const, name: 'Amazon' },
      shop: { site: 'amazon.fr', readAt: '2026-10-01T09:00:00.000Z', paused: 'disconnected' as const } };
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView({ parcel: stopped }) });
    mocks.read.mockResolvedValue(testView({ parcel: stopped }));
    open();
    const note = await screen.findByText('Updates from Amazon stopped');
    expect(note.closest('[role=note]')).toHaveTextContent('You disconnected amazon.fr. Connect it again to keep following this parcel.Open Peek on the device you connected amazon.fr on.');
    cleanup();
    mocks.read.mockResolvedValue(testView({ owner: false, parcel: stopped }));
    open();
    await pageStatus('In transit');
    expect(screen.queryByText('Updates from Amazon stopped')).toBeNull();
  });

  it('shows the shop the link names in a badge under the carrier, counted shown, and none on a gift on its way', async () => {
    const tracked = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    resetShopShown();
    history.replaceState(null, '', `/p/${LINK_ID}#n=Boots&s=${encodeURIComponent('Corner Shop')}`);
    mocks.read.mockResolvedValue(testView({ owner: false }));
    open();
    await screen.findByText('Boots');
    const badge = card().querySelector('.peekp-card__marks .shop-badge');
    expect(badge).toHaveTextContent(/^Corner ShopFrom Corner Shop$/);
    expect(card()).toHaveClass('peekp-card--rows1');
    expect(tracked).toHaveBeenCalledWith('shop-badge-page-shown', undefined, undefined, 'other');
    cleanup();
    forgetAllRecents();
    tracked.mockClear();
    const gift = testView({ owner: false });
    mocks.read.mockResolvedValue({ ...gift, link: { ...gift.link, gift: true } });
    open();
    await pageStatus();
    expect(document.querySelector('.shop-badge')).toBeNull();
    expect(tracked).not.toHaveBeenCalledWith('shop-badge-page-shown', expect.anything(), expect.anything(), expect.anything());
    tracked.mockRestore();
  });

  it('shows a viewer the masked number, the name the link carries and the carrier’s page without the number, and nothing an owner does', async () => {
    history.replaceState(null, '', `/p/${LINK_ID}#n=${encodeURIComponent('For Mum')}`);
    mocks.read.mockResolvedValue(testView({ owner: false }));
    open();
    expect(await screen.findByText('For Mum')).toBeVisible();
    expect(screen.getByRole('heading', { level: 1, name: 'In transit' })).toBeVisible();
    expect(screen.getByText('Tracking number').parentElement).toHaveTextContent('••• 99');
    expect(document.querySelector('.parcel-illustration__label-number')).toHaveTextContent('••• 99');
    expect(document.body).not.toHaveTextContent('1234567899');
    expect(screen.queryByRole('button', { name: 'Copy tracking number' })).toBeNull();
    // The carrier's page for typing a number in, not the parcel's own.
    expect(screen.getByRole('link', { name: 'Open the DHL website' }))
      .toHaveAttribute('href', 'https://www.dhl.de/en/privatkunden/dhl-sendungsverfolgung.html');
    expect(screen.queryByRole('button', { name: 'Forget it now' })).toBeNull();
    // A masked number cannot be kept: the header's button is the one way to an account.
    expect(screen.queryByRole('button', { name: /Create an account/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeVisible();
    expect(document.title).toMatch(/^For Mum · In transit/);
    // A name is the device's own: a viewer can give one too.
    expect(screen.getByRole('button', { name: 'Edit parcel name' })).toBeVisible();
    expect(mocks.read).toHaveBeenCalledWith(LINK_ID, expect.objectContaining({ key: null }));
  });

  it('shows a viewer no carrier link when the carrier has no page to type the number in', async () => {
    mocks.read.mockResolvedValue(testView({ owner: false, parcel: { carrier: 'ciblex' } }));
    open();
    expect(await screen.findByText('Tracking number')).toBeVisible();
    expect(screen.getByText('Tracking number').parentElement).toHaveTextContent('••• 99');
    expect(screen.queryByRole('link', { name: /^Open the .+ website$/ })).toBeNull();
  });

  it('says a forgotten link is gone the same way as one that never existed, and leads back to the front door', async () => {
    mocks.read.mockResolvedValue('unavailable');
    open();
    expect(await screen.findByRole('heading', { level: 1, name: 'This parcel has been forgotten' })).toBeVisible();
    expect(screen.getByText(/Peek forgets parcels 30 days after delivery/)).toBeVisible();
    expect(screen.getByText('A link that never existed shows the same page, so links can’t be guessed.')).toBeVisible();
    await waitFor(() => expect(document.title).toBe('This parcel has been forgotten · Peek'));
    expect(screen.queryByRole('button', { name: 'Share this parcel' })).toBeNull();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Where’s my parcel?' }));
    expect(location.pathname).toBe('/');
  });

  it('keeps this device’s own lookup the service forgot as it was last shown, with nothing left to share or alert, and removes it from the device alone', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: view(journey), name: 'Boots' });
    mocks.read.mockResolvedValue('unavailable');
    open();
    expect(await screen.findByText(/^Peek has forgotten this parcel and no longer updates it\. Showing the update from /)).toBeVisible();
    expect(screen.getByRole('heading', { level: 1, name: 'In transit' })).toBeVisible();
    expect(document.querySelector('main')).not.toHaveAttribute('data-live');
    expect(screen.queryByRole('button', { name: 'Share this parcel' })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Notify me/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Forget it now' })).toBeNull();
    expect(screen.queryByText(/Peek forgets this parcel/)).toBeNull();
    expect(freshness()).toBeNull();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Remove from this device' }));
    expect(recentFor(LINK_ID)).toBeNull();
    expect(mocks.forget).not.toHaveBeenCalled();
    expect(location.pathname).toBe('/');
    expect(await screen.findByText('Parcel removed from this device')).toBeVisible();
    expect(mocks.read).toHaveBeenCalledOnce();
  });

  it('archives a parcel that has arrived from its actions, and the list folds it away', async () => {
    const delivered = view([...journey, scan('delivered', 0, 'Left in the mailbox')]);
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: delivered, name: 'Boots' });
    mocks.read.mockResolvedValue(delivered);
    open();
    const archive = await screen.findByRole('button', { name: 'Archive' });
    expect(screen.queryByRole('button', { name: 'Archive parcel' })).toBeNull();
    await userEvent.setup().click(archive);
    expect(recentFor(LINK_ID)?.archivedAt).toEqual(expect.any(String));
    expect(mocks.forget).not.toHaveBeenCalled();
    expect(location.pathname).toBe('/');
    expect(await screen.findByText('Boots archived')).toBeVisible();
  });

  it('archives a parcel on its way from the foot of the page, and restores it from its actions', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: view(journey), name: 'Boots' });
    archiveRecent(LINK_ID, true);
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByRole('button', { name: 'Restore parcel' }));
    expect(recentFor(LINK_ID)?.archivedAt).toBeUndefined();
    expect(await screen.findByText('Boots restored')).toBeVisible();
    expect(location.pathname).toBe(`/p/${LINK_ID}`);
    // On its way, the page's actions are its alerts and sharing: archiving waits at its foot.
    expect(screen.queryByRole('button', { name: 'Archive' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Archive parcel' }));
    expect(recentFor(LINK_ID)?.archivedAt).toEqual(expect.any(String));
  });

  it('shows the device’s last answer while offline, and says from when', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: view(journey) });
    mocks.read.mockRejectedValue(new ParcelLinkError('offline'));
    open();
    // The scan is six hours old: in the first hours of a day it is yesterday's.
    const banner = await screen.findByText(/^You’re offline\. Showing the update from (yesterday, )?\d\d:\d\d\.$/);
    expect(banner).toHaveAttribute('role', 'status');
    expect(screen.getByRole('heading', { level: 1, name: 'In transit' })).toBeVisible();
    expect(freshness()).toHaveAttribute('data-kind', 'offline');
    expect(freshness()).toHaveTextContent('Offline');
    expect(within(freshness()).getByRole('button', { name: 'Check now' })).toBeVisible();
    // Being offline is not the carrier's trouble.
    expect(screen.queryByText('Couldn’t get the latest update')).toBeNull();
  });

  it('keeps the last answer on screen when a read fails, flags it and says why', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: view(journey) });
    mocks.read.mockRejectedValue(new ParcelLinkError('server'));
    open();
    expect(await within(card()).findByText('Couldn’t get the latest update')).toBeVisible();
    expect(screen.getByRole('note')).toHaveTextContent('Something went wrong. Please try again.');
    expect(screen.getByRole('heading', { level: 1, name: 'In transit' })).toBeVisible();
    // Checked two minutes ago: in the first minutes of a day, that is yesterday.
    expect(freshness()).toHaveTextContent(/^As of (yesterday, )?\d\d:\d\d$/);
  });

  it('asks to check the connection when no answer came, and says when the parcel was last checked', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: view(journey) });
    mocks.read.mockRejectedValue(new ParcelLinkError('server', { down: { planned: false, backAround: null, unanswered: true } }));
    open();
    // Checked two minutes ago, not at its scan of six hours ago.
    const checked = new Date(Date.now() - 2 * 60_000).toTimeString().slice(0, 5);
    const banner = (await screen.findByText(/^Check your internet connection and try again\. Last checked: /)).closest('[role="status"]');
    expect(banner).toHaveTextContent(new RegExp(`Last checked: (yesterday, )?${checked}$`));
    expect(screen.getByRole('heading', { level: 1, name: 'In transit' })).toBeVisible();
    expect(screen.queryByText('Couldn’t get the latest update')).toBeNull();
  });

  it('explains why nothing can be shown when the first read fails, and tries again on request', async () => {
    mocks.read.mockRejectedValueOnce(new ParcelLinkError('server')).mockResolvedValue(testView());
    const user = userEvent.setup();
    open();
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Please try again.');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await pageStatus('In transit')).toBeVisible();
    expect(mocks.read).toHaveBeenLastCalledWith(LINK_ID, expect.objectContaining({ advance: true }));
  });

  it('checks again from under the journal, announces what it found, and tells the new scan', async () => {
    const delivered = view([...journey, scan('delivered', 0, 'Left in the mailbox')]);
    mocks.read.mockResolvedValueOnce(view(journey)).mockResolvedValueOnce(delivered).mockResolvedValue(delivered);
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByRole('button', { name: 'Check now' }));
    expect(await pageStatus('Delivered')).toBeVisible();
    expect(mocks.read).toHaveBeenLastCalledWith(LINK_ID, expect.objectContaining({ advance: true }));
    expect(screen.getByText('Tracking updated')).toHaveAttribute('role', 'status');
    const news = screen.getByText('New update').closest('[role=status]')!;
    expect(news).toHaveTextContent('New update · Left in the mailbox');
    expect(document.querySelector('main')).toHaveAttribute('data-news', 'true');
    expect(document.title).toMatch(/^Delivered at \d\d:\d\d · Peek$/);
    // The journey is over: nothing is left to check, and the box opens.
    expect(screen.queryByRole('button', { name: /Check now/ })).toBeNull();
    expect(within(card()).getByText(/^Today, \d\d:\d\d$/)).toBeVisible();
    await waitFor(() => expect(document.querySelector('.peekp-pip')).toHaveClass('peekp-pip--hero', 'peekp-pip--open'));
    // The open box keeps its carrier's label: the front flap rests above it.
    expect(document.querySelector('.peekp-pip .parcel-illustration__label-name')).toHaveTextContent('DHL');
    expect(screen.getByText('Peek forgets this parcel on 30 Dec.')).toBeVisible();
  });

  it('says “No new updates” when a check finds nothing', async () => {
    mocks.read.mockResolvedValue(view(journey));
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByRole('button', { name: /Check now/ }));
    expect(await screen.findByText('No new updates')).toHaveAttribute('role', 'status');
    expect(screen.queryByText('New update')).toBeNull();
  });

  it('says it is still checking while the check it queued has yet to land, never “No new updates”', async () => {
    const before = view(journey);
    const landed = view([...journey, scan('out_for_delivery', 0, 'On the van')]);
    let next: ParcelLinkView = { ...before, checkQueued: true };
    mocks.read.mockResolvedValueOnce(before).mockImplementation(async () => next);
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByRole('button', { name: /Check now/ }));
    expect(await screen.findByText('Still checking. Updates will appear here.')).toHaveAttribute('role', 'status');
    expect(screen.queryByText('No new updates')).toBeNull();
    next = landed;
    await waitFor(() => expect(screen.getByText('New update').closest('[role=status]')).toHaveTextContent('New update · On the van'), { timeout: 4_000 });
    expect(screen.queryByText('Still checking. Updates will appear here.')).toBeNull();
    expect(screen.queryByText('No new updates')).toBeNull();
  });

  it.each([['the last day to collect', { pickupDeadline: '2026-12-28' }], ['a return', { returnScan: 'scan' }], ['another delivery date', { expectedDelivery: '2026-12-29' }]])('says “Tracking updated” when a check brings %s with no new scan', async (_, brought) => {
    const before = view(journey, { expectedDelivery: '2026-12-28' });
    mocks.read.mockResolvedValueOnce(before).mockResolvedValue({ ...before, parcel: { ...before.parcel, ...brought } });
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByRole('button', { name: /Check now/ }));
    expect(await screen.findByText('Tracking updated')).toHaveAttribute('role', 'status');
    expect(screen.queryByText('No new updates')).toBeNull();
  });

  it('says why a check failed, not “No new updates”', async () => {
    mocks.read.mockResolvedValueOnce(view(journey)).mockRejectedValue(new ParcelLinkError('server'));
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByRole('button', { name: /Check now/ }));
    const status = await screen.findByText('Something went wrong. Please try again.', { selector: '[role=status]' });
    expect(status).toBeInTheDocument();
    expect(screen.queryByText('No new updates')).toBeNull();
  });

  it('returns home from the name and from “Track another parcel”', async () => {
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    const { unmount } = open();
    await pageStatus();
    await act(async () => { await user.click(screen.getByRole('button', { name: 'Peek' })); });
    expect(location.pathname).toBe('/');
    unmount();
    expect(document.title).toBe('Peek — Universal Parcel Tracker');
    history.replaceState(null, '', `/p/${LINK_ID}`);
    open();
    await act(async () => { await user.click(await screen.findByRole('button', { name: 'Track another parcel' })); });
    expect(location.pathname).toBe('/');
  });
});

describe('ParcelPage stages and troubles', () => {
  async function shown(parcelView: ParcelLinkView) {
    mocks.read.mockResolvedValue(parcelView);
    open();
    await pageStatus();
  }

  it('says a label was made but nothing was scanned yet', async () => {
    await shown(view([scan('registered', 20)]));
    expect(screen.getByRole('heading', { level: 1, name: 'Label created' })).toBeVisible();
    expect(within(card()).getByText('No delivery date yet')).toBeVisible();
    expect(within(card()).getByText('DHL hasn’t scanned the parcel yet. That usually happens within a day or two.')).toBeVisible();
    expect(within(card()).queryByText(/^The sender has created the label/)).toBeNull();
    expect(freshness()).toHaveTextContent('Last checked: 2 min ago');
  });

  it('says Peek could not read a carrier that gave no answer yet, rather than that the carrier has not scanned the parcel', async () => {
    await shown(view([scan('pending', 60, 'Tracking added')], { syncStatus: 'waiting', carrierUnanswered: true }));
    expect(within(card()).getByText('Peek hasn’t been able to read DHL’s tracking yet.')).toBeVisible();
    expect(screen.queryByText(/hasn’t scanned the parcel yet/)).toBeNull();
  });

  it('asks its reader to wait for nothing, and tells of no failed update, while the carrier needs the delivery postcode', async () => {
    const tracked = scan('pending', 72, 'Tracking added');
    const needed = { carrier: 'dpd', needsDetail: 'postcode', createdAt: ago(72) } as const;
    await shown(view([tracked], { ...needed, syncStatus: 'waiting' }, true));
    expect(screen.getByRole('heading', { level: 1, name: 'Delivery postcode needed' })).toBeVisible();
    const waits = /hasn’t scanned the parcel yet|first update|latest update|hasn’t been able/;
    expect(within(card()).queryByText(waits)).toBeNull();
    cleanup();
    await shown(view([tracked], { ...needed, syncStatus: 'error', syncError: 'carrier:input_required', carrierUnanswered: true }, true));
    expect(screen.getByRole('heading', { level: 1, name: 'Delivery postcode needed' })).toBeVisible();
    expect(within(card()).queryByText(waits)).toBeNull();
  });

  it('says when a parcel past its expected day was expected, muted, in place of the estimate', async () => {
    const day = new Date(Date.now() - 72 * HOUR);
    const passed = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    await shown(view([scan('accepted', 120), scan('in_transit', 80)], { expectedDeliveryPassed: passed }));
    const parts = new Intl.DateTimeFormat('en', { weekday: 'short', day: 'numeric', month: 'short' }).formatToParts(day);
    const part = (type: string) => parts.find((entry) => entry.type === type)!.value;
    expect(within(card()).getByText(`Was expected ${part('weekday')} ${part('day')} ${part('month')}`))
      .toHaveClass('peekp-card__detail', 'peekp-card__detail--muted');
    expect(within(card()).queryByText('No delivery date yet')).toBeNull();
  });

  it('says the sender still has the parcel once its label is a day old', async () => {
    await shown(view([scan('registered', 30)], { carrier: 'chronopost' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Label created' })).toBeVisible();
    expect(within(card()).getByText('The sender hasn’t handed it to Chronopost yet.')).toBeVisible();
    expect(within(card()).queryByText(/hasn’t scanned the parcel yet/)).toBeNull();
  });

  it('leaves the quiet note off a label the sender has kept for days', async () => {
    await shown(view([scan('registered', 140)], { carrier: 'chronopost' }));
    expect(within(card()).getByText('The sender hasn’t handed it to Chronopost yet.')).toBeVisible();
    expect(screen.queryByText(/go quiet on long flights/)).toBeNull();
  });

  it('no longer promises a first scan within a day or two once two days have passed, and after a week asks to check the number', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    const waiting = (hours: number, more: Partial<ParcelWithEvents> = {}) =>
      view([scan('pending', hours, 'Tracking added')], { syncStatus: 'waiting', createdAt: ago(hours), ...more });
    // A page opened again shows this device's last copy until its answer comes.
    const says = (words: string) => waitFor(() => expect(card().querySelector('.peekp-card__note')?.textContent).toBe(words));
    await shown(waiting(40));
    await says('DHL hasn’t scanned the parcel yet. That usually happens within a day or two.');
    cleanup();
    await shown(waiting(50));
    await says('The carrier hasn’t found this shipment yet. Check the tracking details or try again later.');
    cleanup();
    await shown(waiting(170));
    await says('Still not found after a week: check the number with the sender.');
    cleanup();
    // The carrier has the order: nobody needs to check the number.
    await shown(waiting(170, { carrierListed: true }));
    await says('The sender hasn’t handed it to DHL yet.');
    cleanup();
    // Not told what a check in progress may answer, nor what a carrier that gave no answer never said.
    await shown(waiting(170, { carrierUnanswered: true }));
    await says('Peek hasn’t been able to read DHL’s tracking yet.');
    expect(counted.mock.calls.filter(([name]) => name === 'parcel-not-scanned-shown').map((call) => call[3])).toEqual(['new', 'not-found', 'week', 'sender']);
  });

  it('says a parcel was announced to a carrier that gets it after a flight, not that its sender still has it', async () => {
    for (const hours of [5, 140]) {
      await shown(view([scan('registered', hours)], { carrier: 'gofo' }));
      expect(within(card()).getByText('Announced to GOFO Express, not received yet')).toHaveClass('peekp-card__note');
      expect(screen.queryByText(/hasn’t handed it|hasn’t scanned|go quiet on long flights/)).toBeNull();
      cleanup();
    }
  });

  it('tells the reader of a parcel announced three weeks ago to ask the seller, not its carrier', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    await shown(view([scan('registered', 22 * 24)], { carrier: 'dhl' }));
    expect(within(card()).getByText('The sender hasn’t handed it to DHL yet.')).toBeVisible();
    const note = screen.getByRole('note');
    expect(note.querySelector('p')).toHaveTextContent(/^Nothing new for over three weeks\. If it still hasn’t arrived, ask the seller\.$/);
    expect(within(note).queryByRole('link')).toBeNull();
    expect(within(note).getByRole('button', { name: 'Already have it? Mark as delivered' })).toBeVisible();
    expect(counted.mock.calls.filter(([name]) => name === 'parcel-not-scanned-shown').map((call) => call[3]).sort()).toEqual(['seller', 'sender']);
  });

  it('says once on the card that the carrier posts a schedule, for a label whose carrier wrote the rest ahead, and says so in the history', async () => {
    await shown(view([scan('registered', 140)], { carrier: 'gzyl', writtenAheadBy: 'gzyl' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Label created' })).toBeVisible();
    expect(within(card()).getByText(`${carrierInfo('gzyl', 'en').name} posts a schedule, not real scans`)).toBeVisible();
    expect(screen.queryByText(/written in advance|hasn’t handed it|hasn’t scanned the parcel yet|go quiet on long flights/)).toBeNull();
    expect(screen.getByText(`${carrierInfo('gzyl', 'en').name}’s schedule, not real scans.`))
      .toBeVisible();
  });

  it('shows the steps the carrier wrote in advance open, says it posts a schedule, the line above who to ask', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    onTestFinished(() => counted.mockRestore());
    await shown(view([scan('registered', 30)], { carrier: 'gzyl', writtenAheadBy: 'gzyl', writtenAheadEvents: [
      { stage: 'in_transit', description: 'Departed from the origin hub', occurredAt: ago(20) },
      { stage: 'delivered', description: 'Delivered', occurredAt: ago(5) },
    ] }));
    expect(screen.getByRole('heading', { level: 1, name: 'Label created' })).toBeVisible();
    // Not flagged yet: the line is a note on the card, and the track runs on dashed to the written delivery.
    expect(within(card()).getByText(`${carrierInfo('gzyl', 'en').name} posts a schedule, not real scans. The parcel may not be there yet.`))
      .toHaveClass('peekp-card__note');
    expect(within(card()).queryByText(/Peek stopped checking/)).toBeNull();
    expect(card().querySelectorAll('.progress-track__dot--written')).toHaveLength(4);
    // The timeline holds the delivery: the seller is who to ask, GZYL having no help page; the line said the rest.
    expect(screen.queryByText(/shows estimates rather than real scans/)).toBeNull();
    expect(within(card()).getByText('If you have any questions, contact the seller.')).toHaveClass('peekp-card__note');
    const predicted = document.querySelector<HTMLDetailsElement>('.tracking-journal__predicted')!;
    expect(predicted).toHaveAttribute('open');
    expect([...predicted.querySelectorAll('li p')].map(line => line.textContent)).toEqual(['Delivered', 'Departed from the origin hub']);
    expect(screen.getByText('1 update')).toBeVisible();
    expect(counted.mock.calls.filter(([name]) => name === 'parcel-written-ahead-step-shown')).toHaveLength(1);
    expect(counted.mock.calls.filter(([name]) => name === 'parcel-written-ahead-shown')).toHaveLength(0);
  });

  it('shows the carrier’s outage on the card’s flag and the schedule’s line as a note while its site is down', async () => {
    await shown(view([scan('registered', 140)], { carrier: 'gzyl', writtenAheadBy: 'gzyl', carrierOutage: { carrier: 'gzyl', since: ago(3) } }));
    expect(within(card()).getByText(`${carrierInfo('gzyl', 'en').name}’s tracking is having problems`)).toBeVisible();
    expect(within(card()).getByText(`${carrierInfo('gzyl', 'en').name} posts a schedule, not real scans. The parcel may not be there yet.`)).toHaveClass('peekp-card__note');
  });

  it('says on the card’s flag that Peek stopped checking once it did', async () => {
    await shown(view([scan('in_transit', 45 * 24)], { carrier: 'gzyl', writtenAheadBy: 'gzyl', checksStoppedAt: ago(10), writtenAheadEvents: [
      { stage: 'delivered', description: 'Delivered', occurredAt: ago(30 * 24 + 10) },
    ] }));
    // Weeks without a scan: the flag names the schedule, and that Peek stopped checking, in place of the notes' lines.
    expect(within(card()).getByText(`${carrierInfo('gzyl', 'en').name}’s schedule, not real scans · Peek stopped checking`)).toBeVisible();
    expect(within(card()).queryByText('Peek stopped checking: this carrier adds no real scans.')).toBeNull();
  });

  it('says the carrier posts a schedule after a real scan too, and stays in transit', async () => {
    await shown(view([scan('in_transit', 30)], { carrier: 'gzyl', writtenAheadBy: 'gzyl', writtenAheadEvents: [
      { stage: 'delivered', description: 'Delivered', occurredAt: ago(5) },
    ] }));
    expect(screen.getByRole('heading', { level: 1, name: 'In transit' })).toBeVisible();
    expect(within(card()).getByText(`${carrierInfo('gzyl', 'en').name} posts a schedule, not real scans. The parcel may not be there yet.`))
      .toHaveClass('peekp-card__note');
    expect(within(card()).getByText('If you have any questions, contact the seller.')).toHaveClass('peekp-card__note');
    expect(document.querySelector<HTMLDetailsElement>('.tracking-journal__predicted')).toHaveAttribute('open');
    expect(screen.getByText('1 update')).toBeVisible();
  });

  it('folds the steps the carrier wrote in advance behind the predictions line once a scan is newer, and stays in transit', async () => {
    await shown(view([scan('in_transit', 2)], { carrier: 'gzyl', writtenAheadBy: 'gzyl', writtenAheadEvents: [
      { stage: 'delivered', description: 'Delivered', occurredAt: ago(5) },
    ] }));
    expect(screen.getByRole('heading', { level: 1, name: 'In transit' })).toBeVisible();
    expect(within(card()).queryByText(/written in advance/)).toBeNull();
    const predicted = document.querySelector<HTMLDetailsElement>('.tracking-journal__predicted')!;
    expect(predicted).not.toHaveAttribute('open');
    expect(within(predicted).getByText('Show them')).toBeVisible();
    expect([...predicted.querySelectorAll('li p')].map(line => line.textContent)).toEqual(['Delivered']);
    expect(predicted.querySelector('time')).toHaveTextContent(/^Written in advance for /);
    // The card says the carrier shows estimates, and the seller is who to ask.
    expect(within(card()).getByText(
      `${carrierInfo('gzyl', 'en').name} shows estimates rather than real scans. If you have any questions, contact the seller.`)).toBeVisible();
    expect(screen.queryByText(/Nothing confirms this delivery/)).toBeNull();
    expect(screen.getByText('1 update')).toBeVisible();
  });

  it('keeps a number no carrier knows on a neutral card, and says to open the page again', async () => {
    await shown(view([scan('pending', 60, 'Tracking added; the carrier has not announced it yet')], { carrier: 'unknown', syncStatus: 'waiting' }));
    expect(screen.getByRole('heading', { level: 1, name: 'No tracking history yet' })).toBeVisible();
    expect(card()).toHaveClass('peekp-card--neutral');
    expect(within(card()).getByText('Carrier not found yet')).toBeVisible();
    expect(within(card()).getByText('Peek hasn’t found 1234567899 yet.')).toBeVisible();
    expect(screen.getByText('Open this page tomorrow and Peek will ask the carriers again.')).toBeVisible();
    expect(document.querySelector('.parcel-illustration__label')).toBeNull();
    // The headline says it already: no flag, and no journal of one line.
    expect(card().querySelector('.peekp-card__flag')).toBeNull();
    expect(screen.queryByText('Tracking history')).toBeNull();
  });

  describe('the question about who delivers it', () => {
    const asked = (values: Partial<ParcelWithEvents> = {}, owner = true, link: Partial<ParcelLinkView['link']> = {}): ParcelLinkView => {
      const page = view([scan('pending', 60, 'Tracking added')], { carrier: 'unknown', syncStatus: 'waiting', likelyCarrier: { carrier: 'brt', since: ago(30) },
        carrierQuestion: { kind: 'guess', choices: [{ carriers: ['brt'] }, { name: 'DPD', carriers: ['dpd-de', 'dpd-pl'] }] }, ...values }, owner);
      return { ...page, link: { ...page.link, ...link } };
    };
    /** The owner's page, on the device that holds the link's key. */
    const openAsked = async (page: ParcelLinkView) => {
      rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: page });
      await shown(page);
    };
    const question = () => screen.queryByRole('region', { name: 'Do you know who delivers it?' });

    it('names no carrier as probable, asks the one tapped at once and shows its answer in place', async () => {
      const user = userEvent.setup();
      const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
      onTestFinished(() => counted.mockRestore());
      mocks.changeCarrier.mockResolvedValue({ view: view(journey, { carrier: 'brt' }) });
      await openAsked(asked());
      expect(within(card()).getByText('Carrier not found yet')).toBeVisible();
      expect(within(card()).getByText('Peek hasn’t found 1234567899 yet.')).toBeVisible();
      expect(screen.queryByText(/Probably|Looks like/)).toBeNull();
      expect(within(question()!).getAllByRole('button').map((button) => button.textContent)).toEqual(['BRT', 'DPD', 'Another carrier']);
      await user.click(within(question()!).getByRole('button', { name: 'BRT' }));
      expect(mocks.changeCarrier).toHaveBeenCalledExactlyOnceWith(LINK_ID, OWNER_KEY, { trackingNumber: '1234567899', carrier: 'brt' });
      expect(await pageStatus('In transit')).toBeVisible();
      expect(question()).toBeNull();
      expect(window.location.pathname).toBe(`/p/${LINK_ID}`);
      const answered = counted.mock.calls.filter(([name]) => name === 'parcel-carrier-ask-answered');
      expect(answered).toEqual([['parcel-carrier-ask-answered', 'success', 'first', 'guess']]);
    });

    it('is asked while the first check still runs, under "Checking for updates"', async () => {
      const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
      onTestFinished(() => counted.mockRestore());
      mocks.changeCarrier.mockResolvedValue({ view: view(journey, { carrier: 'brt' }) });
      await openAsked(asked({ syncStatus: 'syncing', lastSyncedAt: undefined, likelyCarrier: undefined }));
      expect(await pageStatus('Checking for updates')).toBeVisible();
      expect(within(question()!).getAllByRole('button').map((button) => button.textContent)).toEqual(['BRT', 'DPD', 'Another carrier']);
      expect(counted).toHaveBeenCalledWith('parcel-carrier-ask-shown', undefined, undefined, 'early-guess');
      await userEvent.click(within(question()!).getByRole('button', { name: 'BRT' }));
      expect(await pageStatus('In transit')).toBeVisible();
      expect(question()).toBeNull();
    });

    it('says how the page learns of it: by opening it again, or from the alert this device has', async () => {
      await openAsked(asked());
      expect(screen.getByText('Open this page tomorrow and Peek will ask the carriers again.')).toBeVisible();
      act(() => noteLink(LINK_ID, { alert: { preset: 'important', endpoint: 'https://push.example.test/1' } }));
      expect(screen.getByText('Peek keeps asking the carriers and tells you when it’s found.')).toBeVisible();
      expect(screen.queryByText(/^Open this page tomorrow/)).toBeNull();
    });

    it('says why when the change is refused, and keeps the question', async () => {
      mocks.changeCarrier.mockRejectedValue(new ParcelLinkError('offline'));
      await openAsked(asked());
      await userEvent.click(within(question()!).getByRole('button', { name: 'BRT' }));
      expect(await within(question()!).findByRole('alert')).not.toBeEmptyDOMElement();
      expect(within(question()!).getByRole('button', { name: 'BRT' })).toBeEnabled();
    });

    it('opens the postcode field of a carrier that needs one, and names it nowhere before', async () => {
      const user = userEvent.setup();
      await openAsked(asked({ likelyCarrier: undefined, carrierQuestion: { kind: 'several', choices: [{ carriers: ['mondial-relay'] }] } }, true,
        { inputSuggested: { carrier: 'mondial-relay', field: 'dpdPostcode' } }));
      expect(screen.queryByText(/may have this parcel/)).toBeNull();
      await user.click(within(question()!).getByRole('button', { name: 'Mondial Relay' }));
      expect(await screen.findByRole('dialog', { name: 'Add postcode' })).toBeVisible();
      expect(mocks.changeCarrier).not.toHaveBeenCalled();
    });

    it('takes a carrier that needs phone digits to the front door, its field ready', async () => {
      await openAsked(asked({ likelyCarrier: undefined, trackingNumber: 'JT0805136742918', carrierQuestion: { kind: 'several', choices: [{ carriers: ['j-and-t-cn'] }] } }, true,
        { inputSuggested: { carrier: 'j-and-t-cn', field: 'phoneDigits' } }));
      expect(screen.queryByText(/may have this parcel/)).toBeNull();
      await userEvent.click(within(question()!).getByRole('button', { name: 'J&T Express China' }));
      expect(takeCarrierHandoff()).toEqual({ text: 'JT0805136742918', pick: true, link: LINK_ID, carrier: 'j-and-t-cn' });
      expect(mocks.changeCarrier).not.toHaveBeenCalled();
    });

    it('says to check the number after a week, or when no carrier’s numbers look like it', async () => {
      await openAsked(asked({ createdAt: ago(8 * 24) }));
      expect(within(card()).getByText('Still not found after a week: check the number with the sender.')).toBeVisible();
      expect(question()).toBeVisible();
      expect(screen.queryByText(/^Open this page again/)).toBeNull();
      cleanup();
      await openAsked(asked({ likelyCarrier: undefined, carrierQuestion: { kind: 'none', choices: [] } }));
      expect(within(card()).getByText('Peek doesn’t recognize this number: check it against the shipping email.')).toBeVisible();
      expect(within(question()!).getAllByRole('button').map((button) => button.textContent)).toEqual(['Choose the carrier']);
      expect(screen.queryByText(/^Open this page again/)).toBeNull();
    });

    it('is not asked of someone the parcel is shared with, who reads the number masked', async () => {
      await shown(asked({}, false));
      expect(question()).toBeNull();
      expect(screen.queryByText(/BRT/)).toBeNull();
    });
  });

  it('calls a number that carriers use too a shop’s order number only once its first check found no carrier', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    // A made-up number of GLS's eleven digits, which Zara's orders have too.
    const numbered = { carrier: 'unknown', trackingNumber: '54500000017' } as const;
    const tracked = scan('pending', 0, 'Tracking added');
    await shown(view([tracked], { ...numbered, syncStatus: 'syncing', lastSyncedAt: undefined }));
    expect(screen.queryByText(/^This looks like an order number/)).toBeNull();
    expect(counted.mock.calls.filter(([name]) => name === 'parcel-order-hint-zara')).toHaveLength(0);
    cleanup();
    await shown(view([tracked], { ...numbered, syncStatus: 'waiting' }));
    expect(within(card()).getByText(/^This looks like an order number from Zara\./)).toBeVisible();
    expect(counted.mock.calls.filter(([name]) => name === 'parcel-order-hint-zara')).toHaveLength(1);
    counted.mockRestore();
  });

  it('says where the tracking number is when the number no carrier knows looks like an order number, and lets its owner choose the carrier', async () => {
    const unknown = (trackingNumber: string, owner = true) =>
      view([scan('pending', 60, 'Tracking added')], { carrier: 'unknown', syncStatus: 'waiting', trackingNumber }, owner);
    // A synthetic Amazon order number, stored without its hyphens.
    await shown(unknown('30245719832294617'));
    expect(within(card()).getByText('Carrier not found yet')).toBeVisible();
    expect(within(card()).getByText('This looks like an order number from Amazon. The tracking number is in the shipping email or on the order page.')).toBeVisible();
    expect(screen.queryByText(/^Open this page again/)).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Choose the carrier' }));
    expect(takeCarrierHandoff()).toEqual({ text: '30245719832294617', pick: true, link: LINK_ID });

    cleanup();
    await shown(unknown('10293'));
    expect(within(card()).getByText('This is shorter than most tracking numbers. If it’s an order number, check the shipping email or the order page.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Choose the carrier' })).toBeVisible();

    // A synthetic Shein package number: where the carrier's tracking number is, counted once as it shows.
    cleanup();
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    await shown(unknown('C25120374019286'));
    expect(within(card()).getByText(/^This looks like a Shein package number,/)).toBeVisible();
    expect(counted.mock.calls.filter(([name]) => name === 'parcel-shein-package-hint')).toHaveLength(1);
    // A synthetic TikTok Shop order number: its shop's note, counted by shop.
    cleanup();
    await shown(unknown('577000000000000001'));
    expect(within(card()).getByText(/^This looks like a TikTok Shop order number,/)).toBeVisible();
    expect(counted.mock.calls.filter(([name]) => name === 'parcel-order-hint-tiktok')).toHaveLength(1);
    expect(counted.mock.calls.filter(([name]) => String(name).startsWith('parcel-order-hint-'))).toHaveLength(1);
    // A synthetic AliExpress order number its reader filed under AliExpress, where no scan will come for it.
    cleanup();
    const filed = (trackingNumber: string) =>
      view([scan('pending', 60, 'Tracking added')], { carrier: 'aliexpress', syncStatus: 'waiting', trackingNumber }, true);
    await shown(filed('3071234567890123'));
    expect(await within(card()).findByText('This looks like an order number from AliExpress. The tracking number is in the shipping email or on the order page.')).toBeVisible();
    expect(within(card()).queryByText(/hasn’t scanned/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Choose the carrier' })).toBeVisible();
    // Any other number under AliExpress still waits for a scan.
    cleanup();
    await shown(filed('4071234567890123'));
    expect(within(card()).queryByText(/^This looks like an order number/)).toBeNull();
    // A synthetic order reference no shop is named for (20 digits from 92): a shop's order number, counted apart.
    cleanup();
    await shown(unknown('92830571946203817468'));
    expect(within(card()).getByText('This looks like a shop’s order number, not a tracking number. The tracking number is in the shipping email or on the order page.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Choose the carrier' })).toBeVisible();
    expect(counted.mock.calls.filter(([name]) => name === 'parcel-order-reference-hint')).toHaveLength(1);
    counted.mockRestore();

    // A synthetic J&T Germany number with a 0 typed twice, whose check digit adds up without it: the note names that
    // number, and the front door looks it up, asking J&T Germany first.
    cleanup();
    await shown(unknown('JTDE5800577482005'));
    expect(within(card()).getByText('One character too many for J&T Express Germany: did you mean JTDE580057748205?')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Choose the carrier' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Track JTDE580057748205' }));
    expect(takeCarrierHandoff()).toEqual({ text: 'JTDE580057748205', pick: false, carrier: 'j-and-t-de' });
    // Without a reading whose check digit adds up, the note asks to compare the number, and suggests none.
    cleanup();
    await shown(unknown('JTDE5800057748257'));
    expect(within(card()).getByText(/^This starts like a J&T Express Germany tracking number but has one character too many/)).toBeVisible();
    expect(screen.queryByRole('button', { name: /^Track JTDE/ })).toBeNull();

    // A carrier's number keeps the usual words, and the carrier the number's own format points to wins.
    cleanup();
    await shown(unknown('12345678'));
    expect(within(card()).getByText('Peek hasn’t found 12345678 yet.')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Choose the carrier' })).toBeNull();
    cleanup();
    await shown(view([scan('pending', 60, 'Tracking added')], { carrier: 'unknown', syncStatus: 'waiting', trackingNumber: '10293',
      likelyCarrier: { carrier: 'brt', since: ago(1) } }));
    expect(within(card()).getByText('Carrier not found yet')).toBeVisible();
    expect(screen.queryByText(/BRT|^This is shorter/)).toBeNull();
  });

  it('says plainly that the chosen carrier does not issue the number, once and without a failed update', async () => {
    await shown(view([scan('pending', 60, 'Tracking added')], { syncStatus: 'error', syncError: 'carrier:refused_number' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Check the tracking number' })).toBeVisible();
    const refusal = 'This carrier doesn’t issue tracking numbers like this one. Check the number, or choose another carrier.';
    expect(within(card()).getByText(refusal)).toBeVisible();
    expect(screen.getAllByText(refusal)).toHaveLength(1);
    expect(card().querySelector('.peekp-card__flag')).toBeNull();
    expect(screen.queryByText('Couldn’t get the latest update')).toBeNull();
    // The carrier will never answer for it: there is nothing to be told about.
    expect(screen.queryByRole('button', { name: /^Notify me/ })).toBeNull();
  });

  it('lets the owner choose another carrier for a number its carrier refuses, stopped knowing or withholds, and only the owner', async () => {
    for (const syncError of ['carrier:refused_number', 'carrier:number_unknown', 'carrier:tracking_withheld']) {
      cleanup();
      await shown(view([scan('pending', 60, 'Tracking added')], { syncStatus: 'error', syncError }));
      await userEvent.click(screen.getByRole('button', { name: 'Choose another carrier' }));
      expect(takeCarrierHandoff()).toEqual({ text: '1234567899', pick: true, link: LINK_ID });
    }
    cleanup();
    await shown(view([scan('pending', 60, 'Tracking added')], { syncStatus: 'error', syncError: 'carrier:refused_number' }, false));
    expect(screen.queryByRole('button', { name: 'Choose another carrier' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Change carrier' })).toBeNull();
  });

  it('keeps changing the carrier and its support in the owner’s ••• menu, and its support in a viewer’s', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    await shown(view(journey));
    const more = screen.getByText('•••').closest('summary')!;
    expect(more).toHaveAccessibleName('Parcel actions');
    await userEvent.click(more);
    const support = await screen.findByRole('link', { name: 'Contact DHL support' });
    expect(support).toHaveAttribute('href', DHL_HELP);
    expect(support).toHaveAttribute('target', '_blank');
    // Escape closes the menu and gives the keyboard back to its button.
    await userEvent.keyboard('{Escape}');
    expect(more.closest('details')).not.toHaveAttribute('open');
    expect(more).toHaveFocus();
    await userEvent.click(more);
    await userEvent.click(await screen.findByRole('link', { name: 'Contact DHL support' }));
    expect(counted).toHaveBeenCalledWith('parcel-carrier-help');
    await waitFor(() => expect(more.closest('details')).not.toHaveAttribute('open'));
    await userEvent.click(more);
    await userEvent.click(await screen.findByRole('button', { name: 'Change carrier' }));
    expect(takeCarrierHandoff()).toEqual({ text: '1234567899', pick: true, link: LINK_ID });

    cleanup();
    await shown(view(journey, {}, false));
    await userEvent.click(screen.getByText('•••'));
    expect(await screen.findByRole('link', { name: 'Contact DHL support' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Change carrier' })).toBeNull();
  });

  it('waits for a carrier it could not reach for a parcel with no scans, without a failed update', async () => {
    await shown(view([scan('pending', 60, 'Tracking added')], { syncStatus: 'error', syncError: 'carrier:transport' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Waiting for DHL' })).toBeVisible();
    expect(screen.getByText('DHL couldn’t be reached yet. Peek keeps trying.')).toBeVisible();
    expect(card().querySelector('.peekp-card__flag')).toBeNull();
    expect(screen.queryByText('The tracking service couldn’t be reached. Try again later.')).toBeNull();
  });

  it('says calmly that the carrier’s site is down, links its page for the number, and says nothing once the parcel is delivered', async () => {
    const outage = { carrier: 'dhl' as const, since: ago(3), trackingUrl: 'https://www.dhl.com/en/track?tracking-id=1234567899' };
    await shown(view(journey, { syncStatus: 'error', syncError: 'carrier:transport', carrierOutage: outage }));
    expect(within(card()).getByText('DHL’s tracking is having problems').closest('p')).toHaveClass('peekp-card__flag--calm');
    expect(within(card()).queryByText('Couldn’t get the latest update')).toBeNull();
    expect(screen.getByText('DHL’s tracking is having problems right now. Your tracking will update as soon as it’s back.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Check on DHL’s site' })).toHaveAttribute('href', outage.trackingUrl);
    expect(screen.queryByText('The tracking service couldn’t be reached. Try again later.')).toBeNull();
    cleanup();
    await shown(view([...journey, scan('delivered', 1)], { carrierOutage: outage }));
    expect(screen.queryByText(/tracking is having problems/)).toBeNull();
  });

  it('says that the carrier can’t be checked while it refuses every check, and counts it and the link to its page', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    const refusal = { carrier: 'dhl' as const, since: ago(5), trackingUrl: 'https://www.dhl.com/en/track?tracking-id=1234567899' };
    await shown(view(journey, { syncStatus: 'error', syncError: 'carrier:challenge', carrierRefusal: refusal }));
    expect(within(card()).getByText('Can’t check DHL right now').closest('p')).toHaveClass('peekp-card__flag--calm');
    expect(within(card()).queryByText('Couldn’t get the latest update')).toBeNull();
    expect(screen.getByText('DHL isn’t answering Peek right now.')).toBeVisible();
    const link = screen.getByRole('link', { name: 'Check on DHL’s site' });
    expect(link).toHaveAttribute('href', refusal.trackingUrl);
    expect(screen.queryByRole('link', { name: 'Open the DHL website' })).toBeNull();
    link.click();
    expect(counted.mock.calls.filter(([name]) => name === 'carrier-refusal-shown' || name === 'parcel-carrier-link'))
      .toEqual([['carrier-refusal-shown'], ['parcel-carrier-link', undefined, undefined, 'refusal']]);
    cleanup();
    await shown(view([...journey, scan('delivered', 1)], { carrierRefusal: refusal }));
    expect(screen.queryByText(/Can’t check|isn’t answering/)).toBeNull();
  });

  it('asks for the right number instead of waiting for a carrier when the number is a placeholder', async () => {
    await shown(view([scan('pending', 60, 'Tracking added')], { carrier: 'unknown', syncStatus: 'error', syncError: 'carrier:placeholder_number' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Check the tracking number' })).toBeVisible();
    expect(within(card()).getByText('This doesn’t look like a real tracking number. Check the number in your order and add the parcel again.')).toBeVisible();
    expect(screen.queryByText(/^No carrier knows/)).toBeNull();
    expect(screen.queryByText(/^Keep this page/)).toBeNull();
    // No carrier will ever answer: there is nothing to be told about.
    expect(screen.queryByRole('button', { name: /found/i })).toBeNull();
  });

  it('gives a label’s day as any other, and Peek AI’s “?” after a day it doubts, counted shown', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    onTestFinished(() => counted.mockRestore());
    const doubts = () => counted.mock.calls.filter(([name]) => name === 'peek-ai-doubt-shown');
    await shown(view([scan('registered', 20)], { expectedDelivery: '2099-01-05' }));
    expect(within(card()).getByText(/^Expected: /)).toBeVisible();
    expect(screen.queryByRole('img', { name: 'Peek AI: maybe after that day' })).toBeNull();
    expect(doubts()).toHaveLength(0);
    // A fresh visit, with no copy of the page kept from the first.
    cleanup();
    forgetAllRecents();
    resetShownToday();
    await shown(view([scan('registered', 20)], { expectedDelivery: '2099-01-05', peekAi: { says: 'later', why: 'label', carrier_day: '2099-01-05', sure: 0.62 } }));
    expect(within(within(card()).getByText(/^Expected: /)).getByRole('img', { name: 'Peek AI: maybe after that day' })).toHaveTextContent('?');
    expect(screen.getByText('DHL hasn’t scanned the parcel yet. At this stage, parcels arrived after the carrier’s date 6 times in 10.')).toBeVisible();
    expect(doubts()).toHaveLength(1);
  });

  it('flags a parcel at customs', async () => {
    await shown(view([...journey, scan('customs', 2)], { expectedDelivery: '2099-01-05' }));
    expect(screen.getByRole('heading', { level: 1, name: 'At customs' })).toBeVisible();
    expect(within(card()).getByText('Customs clearance')).toBeVisible();
    expect(within(card()).getByText(/^Expected: /)).toBeVisible();
  });

  it.each(['exception', 'failed_attempt'] as const)('quotes what the carrier said for %s', async (stage) => {
    await shown(view([...journey, scan(stage, 2, 'Address incomplete. Kept at the depot.')]));
    const note = screen.getByRole('note');
    expect(within(note).getByText('What DHL says')).toBeVisible();
    expect(note.querySelector('blockquote')).toHaveTextContent('Address incomplete. Kept at the depot.');
    expect(within(card()).getByText(stage === 'exception' ? 'The carrier reported a problem' : 'Check the carrier’s next steps')).toBeVisible();
    // The estimate no longer helps.
    expect(card().querySelector('.peekp-card__detail')).toBeNull();
  });

  it('names the carrier whose words it quotes, where another than the page\'s told the scan', async () => {
    await shown(view([...journey, scan('failed_attempt', 2, 'Nobody was home.', { carrier: 'la-poste' })]));
    const note = screen.getByRole('note');
    expect(within(note).getByText('What La Poste / Colissimo says')).toBeVisible();
    expect(note.querySelector('blockquote')).toHaveTextContent('Nobody was home.');
  });

  it('flags a customs request until the carrier moves on, and quotes what it asked', async () => {
    const held = scan('customs', 2, 'Waiting for customs payment', { recipientAction: 'duties' });
    await shown(view([...journey, held]));
    expect(within(card()).getByText('Import duties or taxes to pay')).toBeVisible();
    expect(screen.getByRole('note').querySelector('blockquote')).toHaveTextContent('Waiting for customs payment');
    cleanup();

    await shown(view([...journey, held, scan('in_transit', 1)]));
    expect(within(card()).queryByText('Import duties or taxes to pay')).toBeNull();
    expect(screen.queryByText('What DHL says')).toBeNull();
  });

  it('says who can give the carrier the right address, under what the carrier says, and counts it once a day', async () => {
    resetShownToday();
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    onTestFinished(() => counted.mockRestore());
    const counts = (name: string) => counted.mock.calls.filter(([action]) => action === name);
    const wrong = scan('failed_attempt', 2, 'Wrong address');
    const page = 'https://www.myhermes.de/service/fragen/empfangen/warum-kann-meine-sendung-nicht-zugestellt-werden.html';
    const asked = { deliveryRequest: { kind: 'address', scan: wrong.id, who: 'recipient', carrier: 'hermes-de', url: page } } as const;
    // A later scan in the same place leaves it waiting.
    const events = [...journey, wrong, scan('in_transit', 1, 'Held at the depot')];
    await shown(view(events, { carrier: 'hermes-de', ...asked }));
    expect(within(card()).getByText('The address is wrong or incomplete')).toBeVisible();
    const [line, says] = screen.getAllByRole('note');
    expect(line).toHaveTextContent('You can correct it at Hermes Germany. Peek can’t pass an address on.');
    expect(says!.querySelector('blockquote')).toHaveTextContent('Wrong address');
    const link = within(line!).getByRole('link', { name: 'Get help from Hermes Germany' });
    expect(link).toHaveAttribute('href', page);
    // jsdom opens no page.
    link.addEventListener('click', (event) => event.preventDefault());
    await userEvent.click(link);
    expect(counts('parcel-delivery-request-open')).toEqual([['parcel-delivery-request-open', undefined, undefined, 'recipient']]);
    cleanup();

    // A viewer is told as much, and has nowhere to go on to.
    await shown(view(events, { carrier: 'hermes-de', deliveryRequest: { ...asked.deliveryRequest, url: undefined } }, false));
    expect(screen.getAllByRole('note')[0]).toHaveTextContent('You can correct it at Hermes Germany.');
    expect(within(screen.getAllByRole('note')[0]!).queryByRole('link')).toBeNull();
    expect(counts('parcel-delivery-request-shown')).toEqual([['parcel-delivery-request-shown', undefined, undefined, 'recipient']]);
    cleanup();

    await shown(view(events, { carrier: 'austrian-post', deliveryRequest: { kind: 'address', scan: wrong.id, who: 'sender', carrier: 'austrian-post' } }));
    expect(screen.getAllByRole('note')[0]).toHaveTextContent(/^Only the sender can correct it\. Tell the shop now\.$/);
    cleanup();

    // Where nobody is known to correct it, the help page of the carrier that delivers.
    await shown(view(events, { carrier: 'yanwen', deliveryRequest: { kind: 'address', scan: wrong.id, who: 'contact', carrier: 'dhl' } }));
    expect(screen.getAllByRole('note')[0]).toHaveTextContent('Contact DHL or the shop. Peek can’t pass an address on.');
    expect(within(screen.getAllByRole('note')[0]!).getByRole('link', { name: 'Get help from DHL' })).toHaveAttribute('href', DHL_HELP);
  });

  it('shows where a parcel waits for pickup, with a way to get there', async () => {
    await shown(view([...journey, scan('ready_for_pickup', 2)], { pickupPoint: 'Example Kiosk\nExample Street 1, 9999 Sampleville' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Ready for pickup' })).toBeVisible();
    const pickup = screen.getByRole('region', { name: 'Pickup point' });
    expect(within(pickup).getByText('Example Kiosk')).toBeVisible();
    expect(within(pickup).getByRole('link', { name: 'Directions' })).toBeVisible();
    expect(card().querySelector('.peekp-card__flag')).toBeNull();
  });

  it('says that the round goes to a pickup point where the carrier says so', async () => {
    await shown(view([...journey.slice(0, 2), scan('out_for_delivery', 0)], { roundToPickupPoint: true }));
    expect(screen.getByRole('heading', { level: 1, name: 'On its way to the pickup point' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Out for delivery' })).toBeNull();
  });

  it('says since when a parcel waits at its pickup point once its carrier has said nothing more for three weeks', async () => {
    const waits = scan('ready_for_pickup', 25 * 24);
    await shown(view([waits], { waitingScan: waits.id }));
    expect(screen.getByRole('heading', { level: 1, name: 'Ready for pickup' })).toBeVisible();
    expect(card()).toHaveTextContent(/Waiting since \w{3} \d+ \w+(?: \d{4})?\. It may have gone back to the sender\./);
  });

  it('says when a parcel was returned, and what to do about it', async () => {
    await shown(view([...journey, scan('returned', 0)]));
    expect(screen.getByRole('heading', { level: 1, name: 'Returned to sender' })).toBeVisible();
    expect(within(card()).queryByText(/On its way back/)).toBeNull();
    expect(screen.getByRole('note')).toHaveTextContent('DHL sent it back to the sender. Contact the sender about a refund or a new delivery.');
    expect(screen.queryByRole('button', { name: /Check now/ })).toBeNull();
    expect(within(card()).queryByText(/still scanning it on its way back/)).toBeNull();
  });

  it('says a parcel was sent back where its carrier never says when the sender has it, in its news too', async () => {
    const refused = scan('exception', 30, 'Refused by the recipient');
    await shown(view([...journey.slice(0, 2), refused], { returnScan: refused.id, sentBack: true }));
    expect(screen.getByRole('heading', { level: 1, name: 'Sent back' })).toBeVisible();
    expect(within(card()).getByText(/^On its way back since /)).toBeVisible();
    cleanup();

    await shown(view([...journey, scan('returned', 0, '')], { sentBack: true }));
    expect(screen.getByRole('heading', { level: 1, name: 'Sent back' })).toBeVisible();
    expect(screen.queryByText('Returned to sender')).toBeNull();
    expect(screen.getByRole('note')).toHaveTextContent('DHL sent it back to the sender. Contact the sender about a refund or a new delivery.');
  });

  it('says a return is in progress from its start, since when, in the carrier\'s words and with what to do', async () => {
    const refused = scan('exception', 30, 'Refused by the recipient');
    await shown(view([...journey.slice(0, 2), refused, scan('in_transit', 2, 'Arrived at the terminal')], { returnScan: refused.id }));
    expect(screen.getByRole('heading', { level: 1, name: 'Return in progress' })).toBeVisible();
    expect(within(card()).getByText(/^On its way back since /)).toBeVisible();
    expect(card().querySelector('.peekp-card__flag')).toBeNull();
    const notes = screen.getAllByRole('note');
    expect(notes.map((note) => note.querySelector('blockquote')?.textContent).filter(Boolean)).toEqual(['Refused by the recipient']);
    expect(notes.at(-1)).toHaveTextContent('DHL is taking it back to the sender. Contact the sender about a refund or a new delivery.');
    expect(screen.getByRole('button', { name: /^Notify me/ })).toBeVisible();
  });

  it('says why it goes back under its status, by the last problem before the return, to a link’s viewer too', async () => {
    const missed = scan('failed_attempt', 72, 'Zustellversuch: Empfänger nicht angetroffen', { template: { id: 'recipient_absent', language: 'de' } });
    const back = scan('exception', 60, 'Wird zurückgesendet');
    const events = [scan('registered', 90), missed, back, scan('in_transit', 2, 'Arrived at the terminal')];
    const reason = () => [...card().querySelectorAll('.peekp-card__note')].map((note) => note.textContent);
    for (const owner of [true, false]) {
      await shown(view(events, { returnScan: back.id, returnReasonScan: missed.id }, owner));
      expect(reason()).toEqual([expect.stringMatching(/^\S.*\d.* · Delivery attempted, recipient absent$/)]);
      expect(card().querySelector('.peekp-card__detail')!.compareDocumentPosition(card().querySelector('.peekp-card__note')!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
      cleanup();
    }
    await shown(view([...events, scan('returned', 1)], { returnReasonScan: missed.id }));
    expect(reason()).toEqual([expect.stringMatching(/ · Delivery attempted, recipient absent$/)]);
    cleanup();
    await shown(view(events, { returnScan: back.id }));
    expect(reason()).toEqual([]);
  });

  it('names the carrier that takes it back by the scan that tells of the return, under way, over and held', async () => {
    const refused = scan('exception', 30, 'Refused by the recipient', { carrier: 'la-poste' });
    await shown(view([...journey.slice(0, 2), refused, scan('in_transit', 2, 'Arrived at the terminal')], { returnScan: refused.id }));
    expect(screen.getAllByRole('note').at(-1)).toHaveTextContent('La Poste / Colissimo is taking it back to the sender.');
    cleanup();

    const back = scan('returned', 3, 'Returned', { carrier: 'la-poste' });
    await shown(view([...journey, back]));
    expect(screen.getByRole('note')).toHaveTextContent('La Poste / Colissimo sent it back to the sender.');
    cleanup();

    await shown(view([...journey, back, scan('in_transit', 1)], { returnHeld: true }));
    expect(within(card()).getByText('La Poste / Colissimo is still scanning it on its way back, so Peek keeps following it.')).toBeVisible();
  });

  it('names the shop the reader sends a parcel back to, and says nothing of a carrier taking it back', async () => {
    const shop = { site: 'amazon.de', readAt: null, paused: null } as const;
    const started = scan('exception', 5, 'Return started');
    await shown(view([...journey, scan('delivered', 90), started], { returnScan: started.id, shop: { ...shop, returned: 'under_way' } }));
    expect(screen.getByRole('heading', { level: 1, name: 'Return in progress' })).toBeVisible();
    expect(within(card()).queryByText(/On its way back/)).toBeNull();
    expect(screen.getAllByRole('note').map((note) => note.textContent)).toEqual([expect.stringMatching(/^What Amazon says.*Return started/)]);
    cleanup();

    await shown(view([...journey, scan('delivered', 90), started, scan('returned', 1, 'Return complete')], { shop: { ...shop, returned: 'back' } }));
    expect(screen.getByRole('heading', { level: 1, name: 'Returned to sender' })).toBeVisible();
    expect(screen.queryByRole('note')).toBeNull();
  });

  it('no longer waits for its sender to hand it over once its return is in progress', async () => {
    const label = scan('registered', 40);
    await shown(view([label]));
    expect(within(card()).getByText('The sender hasn’t handed it to DHL yet.')).toBeVisible();
    cleanup();

    await shown(view([label], { returnScan: label.id }));
    expect(screen.getByRole('heading', { level: 1, name: 'Return in progress' })).toBeVisible();
    expect(within(card()).queryByText('The sender hasn’t handed it to DHL yet.')).toBeNull();
  });

  it('says a held return is still scanned on its way back, stays returned and keeps its alerts', async () => {
    await shown(view([...journey, scan('returned', 3), scan('in_transit', 1)], { returnHeld: true }));
    expect(screen.getByRole('heading', { level: 1, name: 'Returned to sender' })).toBeVisible();
    expect(within(card()).getByText(/^On its way back since /)).toBeVisible();
    expect(within(card()).getByText('DHL is still scanning it on its way back, so Peek keeps following it.')).toBeVisible();
    expect(screen.getByRole('note')).toHaveTextContent('DHL is taking it back to the sender. Contact the sender about a refund or a new delivery.');
    expect(screen.getByRole('button', { name: /^Notify me/ })).toBeVisible();
  });

  it('marks the held return its headline names in the journal, not a problem scanned after it', async () => {
    await shown(view([...journey, scan('returned', 3), scan('exception', 1)], { returnHeld: true }));
    expect(screen.getByRole('heading', { level: 1, name: 'Returned to sender' })).toBeVisible();
    expect(document.querySelector('.tracking-journal [aria-current="step"]')).toHaveTextContent('Scan at returned');
  });

  it('keeps alerts on offer while a return is followed, and not after', async () => {
    await shown(view([...journey, scan('returned', 1)], { returnFollowedUntil: new Date(Date.now() + 48 * HOUR).toISOString() }));
    expect(screen.getByRole('button', { name: /^Notify me/ })).toBeVisible();
    cleanup();

    await shown(view([...journey, scan('returned', 1)], { returnFollowedUntil: ago(1) }));
    expect(screen.getByRole('heading', { level: 1, name: 'Returned to sender' })).toBeVisible();
    expect(screen.queryByRole('button', { name: /^Notify me/ })).toBeNull();
  });

  it('keeps alerts on offer while a delivery only a tracking service reported is unconfirmed, and not after', async () => {
    await shown(view([...journey, scan('delivered', 1)], { unconfirmedDeliveryUntil: new Date(Date.now() + 48 * HOUR).toISOString() }));
    expect(screen.getByRole('button', { name: /^Notify me/ })).toBeVisible();
    cleanup();

    await shown(view([...journey, scan('delivered', 1)], { unconfirmedDeliveryUntil: ago(1) }));
    expect(screen.queryByRole('button', { name: /^Notify me/ })).toBeNull();
  });

  it('explains a parcel that went quiet, and links its carrier’s help', async () => {
    await shown(view([scan('accepted', 140), scan('in_transit', 120)]));
    const day = new Intl.DateTimeFormat('en', { weekday: 'short', day: 'numeric', month: 'short' }).formatToParts(new Date(ago(120)));
    const part = (type: string) => day.find((entry) => entry.type === type)!.value;
    expect(within(card()).getByText(`No tracking update since ${part('weekday')} ${part('day')} ${part('month')}`)).toBeVisible();
    const note = screen.getByRole('note');
    expect(note.querySelector('p')).toHaveTextContent(/^Parcels often go quiet on long flights, at customs or over a weekend\.$/);
    expect(within(note).getByRole('link', { name: 'Get help from DHL' })).toHaveAttribute('href', DHL_HELP);
    expect(freshness()).toHaveTextContent('Last checked: 2 min ago');
  });

  it('speaks of no flight and no customs to the reader of a quiet parcel that has none ahead', async () => {
    const quiet = [scan('accepted', 140), scan('in_transit', 120)];
    await shown(view(quiet, { pastBorders: true }));
    expect(within(card()).getByText(/^No tracking update since /)).toBeVisible();
    const note = screen.getByRole('note');
    expect(note.querySelector('p')).toBeNull();
    expect(within(note).getByRole('link', { name: 'Get help from DHL' })).toHaveAttribute('href', DHL_HELP);
    expect(within(note).getByRole('button', { name: 'Already have it? Mark as delivered' })).toBeVisible();
    cleanup();
    // YunExpress has no help page: its owner can still say they have it, and a visitor has nothing to do.
    const other = { carrier: 'yunexpress', trackingNumber: 'YT0000000000000001', pastBorders: true } as const;
    await shown(view(quiet, other));
    expect(screen.getByRole('note')).toHaveTextContent(/^Already have it\? Mark as delivered$/);
    cleanup();
    await shown(view(quiet, other, false));
    expect(screen.queryByRole('note')).toBeNull();
    cleanup();
    // Three weeks on, it is told to ask the seller all the same.
    await shown(view([scan('accepted', 40 * 24)], { pastBorders: true }));
    expect(screen.getByRole('note').querySelector('p')).toHaveTextContent(/^Nothing new for over three weeks\./);
  });

  it('points a parcel out for delivery on a day that has ended on its clock to its carrier\'s support, and shows no note without it', async () => {
    const out = [scan('in_transit', 40), scan('out_for_delivery', 30)];
    // The round is not over yet on the parcel's clock: still out for delivery, no note.
    await shown(view(out, { deliveryRoundEndsAt: new Date(Date.now() + HOUR).toISOString() }));
    expect(within(card()).queryByText(/^No tracking update since /)).toBeNull();
    expect(screen.queryByRole('note')).toBeNull();
    cleanup();

    await shown(view(out, { deliveryRoundEndsAt: ago(1) }));
    // Its flag says no delivery was recorded, not since when nothing came: the van left that day.
    expect(within(card()).getByText('No delivery recorded yet')).toBeVisible();
    expect(within(card()).queryByText(/^No tracking update since /)).toBeNull();
    // No in-transit reasons for a parcel already on the van: only the way to its carrier's support.
    const note = screen.getByRole('note');
    expect(note.querySelector('p')).toBeNull();
    expect(within(note).getByRole('link', { name: 'Questions? Contact DHL support.' })).toHaveAttribute('href', DHL_HELP);
    cleanup();

    // YunExpress has no help page: the line under the status stays, with no note.
    await shown(view(out, { carrier: 'yunexpress', trackingNumber: 'YT0000000000000001', deliveryRoundEndsAt: ago(1) }));
    expect(within(card()).getByText('No delivery recorded yet')).toBeVisible();
    expect(screen.queryByRole('note')).toBeNull();
  });

  it('marks the reader’s own parcel as delivered on this device, from the quiet note and the ••• menu, and takes it back', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    await shown(view([scan('accepted', 40 * 24)]));
    expect(counted).toHaveBeenCalledWith('parcel-mark-delivered-quiet-shown');
    await userEvent.click(within(screen.getByRole('note')).getByRole('button', { name: 'Already have it? Mark as delivered' }));
    expect(counted).toHaveBeenCalledWith('parcel-mark-delivered-quiet', 'success');
    expect(recentFor(LINK_ID)).toMatchObject({ stage: 'delivered', markedDeliveredAt: expect.any(String) });
    expect(await screen.findByText('Marked as delivered by you')).toBeVisible();
    // The carrier is asked nothing on the reader's behalf any more.
    mocks.read.mockClear();
    await act(async () => { window.dispatchEvent(new Event('online')); });
    await waitFor(() => expect(mocks.read).toHaveBeenCalledWith(LINK_ID, expect.objectContaining({ hidden: true })));
    await userEvent.click(screen.getByText('•••'));
    await userEvent.click(await screen.findByRole('button', { name: 'Mark as not delivered' }));
    expect(counted).toHaveBeenCalledWith('parcel-mark-delivered-undo', 'success');
    expect(recentFor(LINK_ID)).not.toHaveProperty('markedDeliveredAt');
    await waitFor(() => expect(screen.queryByText('Marked as delivered by you')).toBeNull());

    // Someone the parcel was shared with has nothing to mark.
    cleanup();
    await shown(view(journey, {}, false));
    await userEvent.click(screen.getByText('•••'));
    expect(screen.queryByRole('button', { name: 'Mark as delivered' })).toBeNull();
  });

  it('says to ask the seller once a parcel has had no news for three weeks', async () => {
    await shown(view([scan('accepted', 40 * 24)]));
    expect(within(card()).getByText(/^No tracking update since /)).toBeVisible();
    expect(screen.getByRole('note').querySelector('p')).toHaveTextContent(/^Nothing new for over three weeks\. If it still hasn’t arrived, ask the seller\.$/);
    expect(screen.queryByText(/go quiet on long flights/)).toBeNull();
    // The card says Peek still asks.
    expect(freshness()).toHaveTextContent('Last checked: 2 min ago');
  });

  it('says a quiet parcel’s carrier shows nothing of its leg abroad, and links no help a carrier has no page for', async () => {
    await shown(view([scan('accepted', 140)], { carrier: 'spring-gds', trackingNumber: '100000000000000001' }));
    const note = screen.getByRole('note');
    expect(note).toHaveTextContent('PostNL doesn’t track it in the destination country, so it may arrive with no new scan.');
    expect(within(note).getByRole('link', { name: 'Get help from PostNL' })).toBeVisible();
    cleanup();
    await shown(view([scan('accepted', 140)], { carrier: 'yunexpress', trackingNumber: 'YT0000000000000001' }));
    expect(screen.getByRole('note')).not.toHaveTextContent('destination country');
    expect(within(screen.getByRole('note')).queryByRole('link')).toBeNull();
  });

  it('says a generated track looks so, and neither maps its places nor calls them updates', async () => {
    // A new place every 23 h 55 min 11 s: no network moves a parcel so.
    const move = (step: number) => scan('in_transit', 2 + (3 - step) * 86_111 / 3_600, 'In transit', {
      id: `move-${step}`, location: `Place ${step}`, place: { latitude: 52 + step / 10, longitude: -1, precision: 'city', country: 'GB', name: `Place ${step}` },
    });
    // The place the track starts from is not known to the map.
    await shown(view([{ ...move(0), place: undefined }, move(1), move(2), move(3)]));
    expect(within(card()).getByText('These updates look generated')).toBeVisible();
    expect(screen.getByRole('note')).toHaveTextContent(/^Evenly spaced updates, each in a new place: most likely generated, not real scans\.$/);
    expect(freshness()).toHaveTextContent('Last checked: 2 min ago');
    expect(card()).not.toHaveClass('peekp-card--map');
  });

  it('says what the carrier’s check failed with, keeping the last thing known', async () => {
    await shown(view(journey, { syncStatus: 'error', syncError: 'carrier:not_found', expectedDelivery: '2099-01-05' }));
    expect(screen.getByRole('heading', { level: 1, name: 'In transit' })).toBeVisible();
    expect(within(card()).getByText('Couldn’t get the latest update')).toBeVisible();
    expect(screen.getByRole('note').textContent).not.toMatch(/carrier:not_found/);
    expect(screen.getByRole('note').textContent!.length).toBeGreaterThan(20);
    expect(freshness()).toHaveTextContent(/^As of (yesterday, )?\d\d:\d\d$/);
  });

  it('says so when the carrier cannot be followed automatically', async () => {
    await shown(view([scan('pending', 1, 'Tracking added')], { carrier: 'amazon-logistics', trackingNumber: 'TBA000000000009', syncStatus: 'unsupported' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Check the carrier’s website' })).toBeVisible();
    expect(screen.getByRole('note')).toHaveTextContent('Amazon Logistics deliveries are usually tracked in Your Orders on Amazon.');
    expect(within(screen.getByRole('note')).getByRole('link', { name: /here’s how to find the number/ })).toHaveAttribute('href', '/guides/amazon-order-tracking');
  });

  it('names both carriers of a journey handed from one to another', async () => {
    await shown(view(journey, {
      carrier: 'swiss-post', trackingNumber: 'TESTDELIVERYLEG01', originalCarrier: 'aliexpress', originalTrackingNumber: 'TESTORIGINLEG0001',
      trackingSource: 'swiss-post', activeTrackingNumber: 'TESTDELIVERYLEG01',
    }));
    // The card carries both marks, the delivering carrier's under the first, and says who delivers.
    expect([...card().querySelectorAll('.peekp-card__top .carrier-mark')].map((mark) => mark.getAttribute('title'))).toEqual(['AliExpress / Cainiao', 'Swiss Post']);
    expect(card().querySelector('.peekp-card__delivery')).toHaveTextContent('Swiss Post');
    expect(within(card()).getByText('Delivery with Swiss Post')).toBeVisible();
    // Each carrier's website stands under its own number, below the card, with no more words.
    expect(within(card()).queryByRole('link')).not.toBeInTheDocument();
    const links = screen.getAllByRole('link', { name: /^Open the .+ website$/ });
    expect(links.map((link) => link.previousElementSibling!.querySelector('button')!.getAttribute('aria-label'))).toEqual([
      'Copy tracking number — Swiss Post', 'Copy tracking number — AliExpress / Cainiao',
    ]);
    expect(links.map((link) => link.textContent)).toEqual(['Open the Swiss Post website', 'Open the AliExpress / Cainiao website']);
  });

  it('names the carrier its carrier says will deliver, under the number it follows', async () => {
    await shown(view(journey, { carrier: 'chronopost', trackingNumber: 'XY123456789FR', deliveryCarrier: 'dpd-de', deliveryTrackingNumber: '01234567890123' }));
    expect([...card().querySelectorAll('.peekp-card__top .carrier-mark')].map((mark) => mark.getAttribute('title'))).toEqual(['Chronopost', 'DPD Germany']);
    expect(within(card()).getByText('Delivery with DPD Germany')).toBeVisible();
    const links = screen.getAllByRole('link', { name: /^Open the .+ website$/ });
    expect(links.map((link) => link.previousElementSibling!.querySelector('button')!.getAttribute('aria-label'))).toEqual([
      'Copy tracking number — Chronopost', 'Copy tracking number — DPD Germany',
    ]);
  });

  it('says the page of the carrier that will deliver is not ready while that carrier does not know the number', async () => {
    await shown(view(journey, { carrier: 'chronopost', trackingNumber: 'XY123456789FR', deliveryCarrier: 'dpd-de', deliveryTrackingNumber: '01234567890123',
      deliveryUnlisted: true }));
    expect(screen.getByRole('link', { name: 'Open the DPD Germany website — Not ready yet' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Open the Chronopost website' })).toBeVisible();
  });

  it('shows the number the carrier tracks the parcel by under the one typed', async () => {
    await shown(view(journey, { carrier: 'hermes-de', trackingNumber: '00000000000001', canonicalTrackingNumber: 'H0000000000001' }));
    expect([...document.querySelectorAll('.peekp-number__row > div > span')].map((label) => label.textContent))
      .toEqual(['Tracking number', 'Hermes Germany tracks this as']);
    expect(screen.getByText('H0000000000001')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Copy tracking number — Hermes Germany tracks this as' })).toBeVisible();
  });

  it('keeps a single mark for a parcel one carrier carries', async () => {
    await shown(view(journey));
    expect(card().querySelectorAll('.carrier-mark')).toHaveLength(1);
    expect(card().querySelector('.peekp-card__delivery')).toBeNull();
    expect(within(card()).queryByText(/^Delivery with/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Open the .+ website$/ }).previousElementSibling).toHaveClass('peekp-number__row');
  });

  it('tells the estimate the carrier gave before it changed it', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: view(journey, { expectedDelivery: '2099-01-05' }) });
    await shown(view(journey, { expectedDelivery: '2099-01-06' }));
    expect(await within(card()).findByText(/^Was: .*5 Jan/)).toBeVisible();
  });

  it('shows what the carrier told about the shipment', async () => {
    await shown(view(journey, { senderName: 'Example Shop', weightKg: 1.2, dimensionsText: '30 × 20 × 10 cm', pickupPoint: 'Example Kiosk' }));
    expect(screen.getByText('From Example Shop')).toBeVisible();
    expect(screen.getByText('Weight').nextElementSibling).toHaveTextContent('1.2 kg');
    expect(screen.getByText('Dimensions').nextElementSibling).toHaveTextContent('30 × 20 × 10 cm');
    expect(screen.getByText('Pickup point').nextElementSibling).toHaveTextContent('Example Kiosk');
  });

  it('tells its owner alone who the parcel is for, and once delivered who took it and where it was addressed to, counting the last two', async () => {
    resetDeliveryFactsShown();
    const tracked = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    onTestFinished(() => tracked.mockRestore());
    const counts = () => ['parcel-received-by-shown', 'parcel-delivery-address-shown']
      .map((action) => tracked.mock.calls.filter(([name]) => name === action).length);
    const told = { receiverName: 'Alex Example', receiverAddress: '1 Sample Street\n9999 Sampletown', signedBy: 'N. Example' };
    const delivered = [...journey, scan('delivered', 2)];
    const listed = () => [...document.querySelectorAll('.peekp-facts dt')].map((term) => [term.textContent, term.nextElementSibling!.textContent]);
    await shown(view(journey, told));
    expect(listed()).toEqual([['Recipient', 'Alex Example']]);
    expect(counts()).toEqual([0, 0]);
    cleanup();

    await shown(view(delivered, told));
    expect(listed()).toEqual([['Received by', 'N. Example'], ['Recipient', 'Alex Example'], ['Delivery address', '1 Sample Street\n9999 Sampletown']]);
    expect(counts()).toEqual([1, 1]);
    cleanup();

    // The carrier says the recipient took it, without a name.
    await shown(view(delivered, { id: 'another', signedByRecipient: true }));
    expect(listed()).toEqual([['Received by', 'Recipient']]);
    expect(counts()).toEqual([2, 1]);
    cleanup();

    // The server sends a viewer none of it; the page wouldn't show it either.
    await shown(view(delivered, { ...told, id: 'a third' }, false));
    expect(listed()).toEqual([]);
    expect(document.body).not.toHaveTextContent(/Alex Example|N\. Example|Sample Street|Recipient|Received by|Delivery address/);
    expect(counts()).toEqual([2, 1]);
  });

  it('weighs and measures the parcel in pounds and inches for a browser in the United States, never rewriting the carrier’s scans', async () => {
    const zone = vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions')
      .mockReturnValue({ ...new Intl.DateTimeFormat().resolvedOptions(), timeZone: 'America/Chicago' });
    mocks.read.mockResolvedValue(view([...journey.slice(0, 2), scan('in_transit', 6, 'Weighed 1.2 kg at the depot')], {
      weightKg: 1.2, dimensionsText: '30 × 20 × 10 cm',
    }));
    renderOnPeek(<I18nProvider><ParcelPage linkId={LINK_ID} /></I18nProvider>, { wrapper: servingGuides });
    await pageStatus();
    expect(screen.getByText('Weight').nextElementSibling).toHaveTextContent('2.6 lb');
    expect(screen.getByText('Dimensions').nextElementSibling).toHaveTextContent('11.8 × 7.9 × 3.9 in');
    expect(screen.getByText('Weighed 1.2 kg at the depot')).toBeVisible();
    zone.mockRestore();
  });

  it('lists the import charges first, and sends a viewer without the number to whoever shared the parcel to pay online', async () => {
    const importCharges = { currency: 'EUR', customs: 23.41, carrier_fee: 11, carrier_fee_online: 8.09 };
    const ask = 'To pay online, ask the person who shared this parcel for its tracking number.';
    await shown(view(journey, { carrier: 'poste-italiane', importCharges, weightKg: 1.2 }));
    const facts = screen.getByText('Import charges').closest('dl')!;
    expect(within(facts).getAllByRole('term').map((term) => term.textContent)).toEqual(['Import charges', 'Weight']);
    expect(screen.getByText('Import charges').nextElementSibling).toHaveTextContent('€34.41 (€31.50 if paid online)');
    // The owner reads the number.
    expect(screen.queryByText(ask)).toBeNull();
    cleanup();

    await shown(view(journey, { carrier: 'poste-italiane', importCharges }, false));
    expect(screen.getByText(ask)).toBeVisible();
    cleanup();

    // Paid at the door only, as once the online window closes, or paid: nothing to ask for.
    await shown(view(journey, { carrier: 'poste-italiane', importCharges: { ...importCharges, carrier_fee_online: undefined } }, false));
    expect(screen.getByText('Import charges').nextElementSibling).toHaveTextContent(/^€34\.41$/);
    expect(screen.queryByText(ask)).toBeNull();
    cleanup();

    await shown(view(journey, { carrier: 'poste-italiane', importCharges: { ...importCharges, paid: true, status_code: 'PAGATO' } }, false));
    expect(screen.getByText('Import charges').nextElementSibling).toHaveTextContent('Paid (€34.41 on delivery, €31.50 online)');
    expect(screen.queryByText(ask)).toBeNull();
  });

  it('links La Poste\'s page to pay the import charges while they are owed, wherever the number shows', async () => {
    resetShownToday();
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    onTestFinished(() => counted.mockRestore());
    const shownCount = () => counted.mock.calls.filter(([action]) => action === 'parcel-import-charges-shown').length;
    const importCharges = { currency: 'EUR', customs: 12, payment_url: 'https://www.laposte.fr/frais-douane/TEST00000001' };
    const pay = () => screen.queryByRole('link', { name: 'Pay online at La Poste / Colissimo' });
    await shown(view(journey, { carrier: 'la-poste', importCharges }));
    expect(pay()).toHaveAttribute('href', importCharges.payment_url);
    expect(shownCount()).toBe(1);
    cleanup();

    for (const [events, charges, owner] of [
      [journey, { ...importCharges, paid: true }, true],
      [journey, { ...importCharges, payment_url: 'https://example.com/pay' }, true],
      [[...journey, scan('delivered', 1)], importCharges, true],
      [journey, importCharges, false],
    ] as const) {
      await shown(view([...events], { carrier: 'la-poste', importCharges: charges }, owner));
      expect(screen.getByText('Import charges')).toBeVisible();
      expect(pay()).toBeNull();
      cleanup();
    }
    expect(shownCount()).toBe(1);
  });

  it('draws the route across the card once a scan has a place, behind a button that opens the map', async () => {
    const place = { latitude: 47.4, longitude: 8.5, precision: 'city' as const, country: 'CH', name: 'Sampleville' };
    await shown(view([...journey, scan('out_for_delivery', 1, 'With the courier', { place })]));
    expect(card()).toHaveClass('peekp-card--map');
    expect(card().querySelector('.peekp-map__drawing')).toHaveAttribute('aria-hidden', 'true');
    expect(within(card()).getByRole('button', { name: 'Open the map' })).toBeInTheDocument();
    // On the map Pip is the ink one: the kraft parcel stays out.
    expect(document.querySelector('.peekp-pip')).toBeNull();
  });

  it('puts the map beside the card on a wide screen, and keeps Pip in the card when the parcel has arrived', async () => {
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({ matches: query.includes('min-width'), addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    const germany = { latitude: 53.5, longitude: 10, precision: 'city' as const, country: 'DE', name: 'Exampletown' };
    const switzerland = { latitude: 47.4, longitude: 8.5, precision: 'city' as const, country: 'CH', name: 'Sampleville' };
    await shown(view([scan('accepted', 30, 'Accepted', { place: germany }), scan('delivered', 1, 'Delivered', { place: switzerland })]));
    expect(document.querySelector('.peekp-columns')).toHaveAttribute('data-beside', 'true');
    expect(card()).toHaveClass('peekp-card--hero');
    expect(document.querySelector('.peekp-map--tile')).toBeInTheDocument();
    expect(card().querySelector('.peekp-map')).toBeNull();
    // A parcel that crossed a border invites to the passport.
    const teaser = screen.getByRole('region', { name: 'Across borders' });
    expect(teaser).toHaveTextContent('First scan: Germany. Sign in to collect stamps like this one.');
    expect(teaser.querySelector('.parcel-stamp')).toHaveAttribute('aria-hidden', 'true');
    // One invitation at a time: the passport's stands in for the account's.
    expect(screen.queryByRole('button', { name: /Create an account/ })).toBeNull();
  });

  it('winds down a day after the journey ended, and keeps the forget date at the foot', async () => {
    const signIn = vi.fn();
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    mocks.read.mockResolvedValue(view([scan('accepted', 600), scan('delivered', 500)]));
    const user = userEvent.setup();
    open({ account: 'visitor', signIn });
    expect(await pageStatus('Delivered')).toBeVisible();
    // No card about forgetting: the day is a line of the footer, beside the way to forget the parcel at once.
    const foot = within(document.querySelector('footer')!);
    expect(foot.getByText('Peek forgets this parcel on 30 Dec.')).toBeVisible();
    expect(foot.getByRole('button', { name: 'Forget it now' })).toBeVisible();
    expect(screen.getAllByRole('button', { name: 'Forget it now' })).toHaveLength(1);
    expect(screen.queryByText('The link stops working and the number is deleted.')).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Waiting for something else?' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Name it' })).toBeNull();
    await waitFor(() => expect(document.querySelector('.peekp-pip')).toHaveClass('peekp-pip--open'));
    expect(document.querySelector('.peekp-pip')).not.toHaveClass('peekp-pip--hero');
    // The account is offered under the card, as on any other day.
    await user.click(screen.getByRole('button', { name: /Create an account/ }));
    expect(signIn).toHaveBeenCalledWith(LINK_ID, false);
    await act(async () => { await user.click(screen.getAllByRole('button', { name: 'Track another parcel' })[1]); });
    expect(location.pathname).toBe('/');
  });

  it('lists a visitor’s other parcels on this device at the foot, each a link to its page, with the account that would keep them', async () => {
    const signIn = vi.fn();
    const scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    const moving = 'p5Rt9wXb2LmQ';
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: testView({ id: OTHER_LINK_ID, stages: ['registered', 'delivered'] }), name: 'Coffee beans', now: Date.now() - 60_000 });
    // Last seen an hour ago, on its way then: the page asks again.
    rememberParcel({ id: moving, view: testView({ id: moving, owner: false }), now: Date.now() - HOUR });
    mocks.read.mockImplementation(async (id: string) => id === moving ? testView({ id, owner: false, stages: ['registered', 'out_for_delivery'] }) : testView());
    const user = userEvent.setup();
    open({ account: 'visitor', signIn });
    const others = within(await screen.findByRole('region', { name: 'Also on this device' }));
    await waitFor(() => expect(mocks.read).toHaveBeenCalledWith(moving, expect.objectContaining({ key: null })));
    expect(mocks.read).not.toHaveBeenCalledWith(OTHER_LINK_ID, expect.anything());
    const links = others.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([`/p/${OTHER_LINK_ID}`, `/p/${moving}`]);
    expect(links[0]).toHaveTextContent(/^Coffee beansDelivered · /);
    await waitFor(() => expect(links[1]).toHaveTextContent('••• 99Out for delivery'));
    // The list takes the place of the question a lone parcel ends on, and leads to one more parcel too.
    expect(screen.queryByRole('heading', { level: 2, name: 'Waiting for something else?' })).toBeNull();
    expect(others.getByRole('button', { name: 'Track another parcel' })).toBeVisible();
    expect(others.queryByRole('button', { name: /^See all/ })).toBeNull();
    expect(others.getByText('Kept in this browser only.')).toBeVisible();
    await user.click(others.getByRole('button', { name: 'Sign in to keep them on all your devices' }));
    expect(signIn).toHaveBeenCalledExactlyOnceWith(LINK_ID, false);
    // The other parcel's page opens on its card.
    await user.click(links[0]);
    expect(location.pathname).toBe(`/p/${OTHER_LINK_ID}`);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
  });

  it('lists a copy no longer updated of a parcel that was on its way as such, without its estimate, and never reads it', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: testView({ id: OTHER_LINK_ID, parcel: { expectedDelivery: '2099-01-05' } }), name: 'Boots', now: Date.now() - HOUR });
    freezeRecent(OTHER_LINK_ID);
    mocks.read.mockResolvedValue(testView());
    open({ account: 'visitor', signIn: vi.fn() });
    const others = within(await screen.findByRole('region', { name: 'Also on this device' }));
    expect(others.getByRole('link')).toHaveTextContent(/^BootsIn transit · No longer updated$/);
    await waitFor(() => expect(mocks.read).toHaveBeenCalled());
    expect(mocks.read).not.toHaveBeenCalledWith(OTHER_LINK_ID, expect.anything());
  });

  it('lists three of the device’s other parcels and leads to the front door for the rest; someone signed in has their deliveries instead', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    ['a2Bc3dEf4GhJ', 'b3Cd4eFg5HjK', 'c4De5fGh6JkM', 'd5Ef6gHj7KmN'].forEach((id, index) => rememberParcel({
      id, view: testView({ id, owner: false, stages: ['registered', 'delivered'] }), name: `Parcel ${index + 1}`, now: Date.now() - (index + 1) * 60_000,
    }));
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    const visit = open({ account: 'visitor', signIn: vi.fn() });
    const others = within(await screen.findByRole('region', { name: 'Also on this device' }));
    expect(others.getAllByRole('link').map((link) => link.querySelector('strong')!.textContent)).toEqual(['Parcel 1', 'Parcel 2', 'Parcel 3']);
    await act(async () => { await user.click(others.getByRole('button', { name: 'See all 5' })); });
    expect(location.pathname).toBe('/');
    visit.unmount();
    history.replaceState(null, '', `/p/${LINK_ID}`);
    open({ account: 'signed-in', signIn: vi.fn(), deliveries: [], openDeliveries: vi.fn(), keep: vi.fn() });
    await pageStatus();
    expect(screen.queryByRole('region', { name: 'Also on this device' })).toBeNull();
  });
});

describe('ParcelPage actions', () => {
  it('names the parcel on this device, shows the name with the status, and takes it back', async () => {
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByRole('button', { name: 'Name it' }));
    const field = screen.getByRole('textbox', { name: 'Parcel name' });
    expect(field).toHaveFocus();
    await user.type(field, '  New sneakers ');
    await user.click(screen.getByRole('button', { name: 'Save name' }));
    expect(within(card()).getByText('New sneakers')).toBeVisible();
    // The keyboard is back on the button the form replaced.
    expect(screen.getByRole('button', { name: 'Edit parcel name' })).toHaveFocus();
    expect(screen.getByRole('heading', { level: 1, name: 'In transit' })).toBeVisible();
    expect(recentFor(LINK_ID)).toMatchObject({ name: 'New sneakers' });
    expect(document.title).toMatch(/^New sneakers · In transit/);
    // Escape and Cancel leave the name alone; an empty name removes it.
    await user.click(screen.getByRole('button', { name: 'Edit parcel name' }));
    expect(screen.getByRole('textbox', { name: 'Parcel name' })).toHaveValue('New sneakers');
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Edit parcel name' }));
    // Escape cancels from the form's buttons as from its field.
    await user.tab();
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('textbox', { name: 'Parcel name' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'In transit' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Edit parcel name' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(recentFor(LINK_ID)!.name).toBe('New sneakers');
    await user.click(screen.getByRole('button', { name: 'Edit parcel name' }));
    await user.clear(screen.getByRole('textbox', { name: 'Parcel name' }));
    await user.keyboard('{Enter}');
    expect(recentFor(LINK_ID)!.name).toBeNull();
    expect(screen.getByRole('button', { name: 'Name it' })).toBeVisible();
    // The name never left the device.
    expect(mocks.read.mock.calls.every(([, options]) => !JSON.stringify(options).includes('sneakers'))).toBe(true);
  });

  it('offers no name for a link from someone else that a hundred lookups of the device’s own leave no room for', async () => {
    const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    for (let index = 0; index < MAX_RECENTS; index += 1) {
      const id = `k7Qm2xHd9R${ALPHABET[Math.floor(index / 32)]}${ALPHABET[index % 32]}`;
      rememberParcel({ id, key: OWNER_KEY, view: testView({ id }), now: Date.now() - index * 60_000 });
    }
    history.replaceState(null, '', `/p/${LINK_ID}#n=${encodeURIComponent('For Mum')}`);
    mocks.read.mockResolvedValue(testView({ owner: false }));
    open();
    // The name the link carries still shows; the device keeps nothing of the link.
    expect(await screen.findByText('For Mum')).toBeVisible();
    expect(recentFor(LINK_ID)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Edit parcel name' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Name it' })).toBeNull();
  });

  it('shares the link, and only the link, through the system’s share sheet', async () => {
    history.replaceState(null, '', `/p/${LINK_ID}#n=${encodeURIComponent('For Mum')}`);
    const share = vi.fn(async () => undefined);
    Object.defineProperty(navigator, 'share', { configurable: true, value: share });
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByRole('button', { name: 'Share' }));
    expect(share).toHaveBeenCalledWith({ url: `http://localhost/p/${LINK_ID}` });
    expect(screen.queryByText('Link copied')).toBeNull();
    // Closing the sheet without a choice says nothing.
    share.mockRejectedValueOnce(new DOMException('Cancelled', 'AbortError'));
    await user.click(screen.getByRole('button', { name: 'Share this parcel' }));
    expect(share).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(/copy the link/)).toBeNull();
  });

  it('copies the link where there is no share sheet, and says so; says when it cannot', async () => {
    const copied = vi.fn<(text: string) => Promise<void>>(async () => undefined);
    const user = userEvent.setup();
    clipboard(copied);
    mocks.read.mockResolvedValue(testView());
    open();
    await user.click(await screen.findByRole('button', { name: 'Share' }));
    expect(copied).toHaveBeenCalledWith(`http://localhost/p/${LINK_ID}`);
    expect(await screen.findByText('Link copied')).toBeVisible();
    copied.mockRejectedValueOnce(new Error('denied'));
    await user.click(screen.getByRole('button', { name: 'Share' }));
    expect(await screen.findByText('Couldn’t copy the link. Copy it from the address bar instead.')).toBeVisible();
    expect(screen.queryByText('Link copied')).toBeNull();
  });

  it('copies the tracking number, and says when it cannot', async () => {
    const copied = vi.fn<(text: string) => Promise<void>>(async () => undefined);
    const user = userEvent.setup();
    clipboard(copied);
    mocks.read.mockResolvedValue(testView());
    open();
    await user.click(await screen.findByRole('button', { name: 'Copy tracking number' }));
    expect(copied).toHaveBeenCalledWith('1234567899');
    expect(await screen.findByText('Copied')).toBeInTheDocument();
    copied.mockRejectedValueOnce(new Error('denied'));
    await user.click(screen.getByRole('button', { name: 'Copy tracking number' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Copying is unavailable. Press and hold the tracking number instead.');
  });

  it('forgets the parcel after asking once: on the server, on this device, then back to the front door with a quiet word', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByRole('button', { name: 'Forget it now' }));
    const dialog = screen.getByRole('dialog', { name: 'Forget this parcel?' });
    expect(dialog).toHaveAccessibleDescription('The link stops working and the number is deleted.');
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus();
    // Cancelling forgets nothing.
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(mocks.forget).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Forget it now' }));
    await act(async () => { await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Forget it now' })); });
    expect(mocks.forget).toHaveBeenCalledExactlyOnceWith(LINK_ID, OWNER_KEY);
    expect(recentFor(LINK_ID)).toBeNull();
    expect(location.pathname).toBe('/');
    expect(screen.getByText('Parcel forgotten')).toHaveAttribute('class', 'peekp-toast__text');
  });

  it('keeps the parcel and says why when forgetting fails, and treats a link already gone as forgotten', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    mocks.read.mockResolvedValue(testView());
    mocks.forget.mockRejectedValueOnce(new ParcelLinkError('offline')).mockRejectedValueOnce(new ParcelLinkError('server'))
      .mockRejectedValueOnce(new ParcelLinkError('unavailable'));
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByRole('button', { name: 'Forget it now' }));
    const confirm = () => within(screen.getByRole('dialog')).getByRole('button', { name: 'Forget it now' });
    await user.click(confirm());
    expect(await screen.findByRole('alert')).toHaveTextContent('Check your internet connection and try again.');
    expect(recentFor(LINK_ID)).not.toBeNull();
    await user.click(confirm());
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t forget this parcel. Try again.'));
    expect(location.pathname).toBe(`/p/${LINK_ID}`);
    await act(async () => { await user.click(confirm()); });
    expect(recentFor(LINK_ID)).toBeNull();
    expect(location.pathname).toBe('/');
  });

  it('asks the owner for the postcode another carrier wants, and shows the parcel once the carrier accepts it', async () => {
    const asked = testView({ parcel: { carrier: 'dpd' } });
    asked.link = { ...asked.link, inputNeeded: { carrier: 'dhl', field: 'dpdPostcode' } };
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: asked });
    mocks.read.mockResolvedValue(asked);
    mocks.addPostcode.mockRejectedValueOnce(new ParcelLinkError('refused'))
      .mockRejectedValueOnce(new ParcelLinkError('server', { down: { planned: false, backAround: null, unanswered: true } }))
      .mockResolvedValueOnce(view(journey));
    const user = userEvent.setup();
    open();
    const prompt = await screen.findByText('DHL has this parcel. Add the delivery postcode to track it.');
    await user.click(within(prompt.parentElement!).getByRole('button', { name: 'Add postcode' }));
    const sheet = screen.getByRole('dialog', { name: 'Add postcode' });
    await user.type(within(sheet).getByRole('textbox'), ' 99999 ');
    await user.click(within(sheet).getByRole('button', { name: 'Add postcode' }));
    expect(await within(sheet).findByRole('alert')).toHaveTextContent('DHL doesn’t have this parcel for that postcode. Check it and try again.');
    expect(mocks.addPostcode).toHaveBeenLastCalledWith(LINK_ID, OWNER_KEY, 'dhl', '99999', undefined);
    await user.click(within(sheet).getByRole('button', { name: 'Add postcode' }));
    await waitFor(() => expect(within(sheet).getByRole('alert')).toHaveTextContent('Check your internet connection and try again.'));
    await user.click(within(sheet).getByRole('button', { name: 'Add postcode' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(mocks.addPostcode).toHaveBeenCalledTimes(3);
    expect(screen.queryByText('DHL has this parcel. Add the delivery postcode to track it.')).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'In transit' })).toBeVisible();
  });

  it('keeps a postcode the carrier can’t be asked about, and says that Peek keeps trying', async () => {
    const asked = testView({ parcel: { carrier: 'unknown' } });
    asked.link = { ...asked.link, inputNeeded: { carrier: 'gls-de', field: 'dpdPostcode' } };
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: asked });
    mocks.read.mockResolvedValue(asked);
    const kept = testView({ parcel: { carrier: 'gls-de' } });
    mocks.addPostcode.mockResolvedValueOnce({ ...kept, postcodeKept: true });
    const user = userEvent.setup();
    open();
    const ask = 'GLS has this parcel. Add the delivery postcode to track it.';
    await user.click(within((await screen.findByText(ask)).parentElement!).getByRole('button', { name: 'Add postcode' }));
    const sheet = screen.getByRole('dialog', { name: 'Add postcode' });
    await user.type(within(sheet).getByRole('textbox'), '10115');
    await user.click(within(sheet).getByRole('button', { name: 'Add postcode' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(await screen.findByText('GLS couldn’t be reached yet. Peek keeps trying.')).toBeVisible();
    expect(screen.queryByText(ask)).toBeNull();
  });

  it('asks the owner for the postcode the parcel’s own carrier needs to find it', async () => {
    const asked = testView({ parcel: { carrier: 'spring-gds' } });
    asked.link = { ...asked.link, inputNeeded: { carrier: 'spring-gds', field: 'dpdPostcode' } };
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: asked });
    mocks.read.mockResolvedValue(asked);
    const user = userEvent.setup();
    open();
    const prompt = await screen.findByText('PostNL needs the delivery postcode to find this parcel.');
    await user.click(within(prompt.parentElement!).getByRole('button', { name: 'Add postcode' }));
    expect(screen.getByRole('dialog', { name: 'Add postcode' })).toHaveTextContent('PostNL needs the delivery postcode to find this parcel.');
    expect(screen.queryByText('PostNL has this parcel. Add the delivery postcode to track it.')).toBeNull();
  });

  it('sends a postcode from the country the parcel goes to with that country', async () => {
    const asked = testView({ parcel: { carrier: 'spring-gds', trackingNumber: '3SABCD826405193', destinationCountry: 'BE' } });
    asked.link = { ...asked.link, inputNeeded: { carrier: 'spring-gds', field: 'dpdPostcode' } };
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: asked });
    mocks.read.mockResolvedValue(asked);
    mocks.addPostcode.mockResolvedValueOnce(view(journey));
    const user = userEvent.setup();
    open();
    const prompt = await screen.findByText('PostNL needs the delivery postcode to find this parcel.');
    await user.click(within(prompt.parentElement!).getByRole('button', { name: 'Add postcode' }));
    const sheet = screen.getByRole('dialog', { name: 'Add postcode' });
    expect(within(sheet).getByRole('combobox', { name: 'Delivery country' })).toHaveValue('BE');
    await user.type(within(sheet).getByRole('textbox'), '1000');
    await user.click(within(sheet).getByRole('button', { name: 'Add postcode' }));
    await waitFor(() => expect(mocks.addPostcode).toHaveBeenCalledWith(LINK_ID, OWNER_KEY, 'spring-gds', '1000', 'BE'));
  });

  it('offers the postcode a carrier the number points to may have the parcel with, without saying it has it', async () => {
    // Synthetic: eight digits, as Mondial Relay's shipment numbers, that it tracks only with the delivery postcode.
    const suggested = testView({ parcel: { carrier: 'unknown', trackingNumber: '99999990' } });
    suggested.link = { ...suggested.link, inputSuggested: { carrier: 'mondial-relay', field: 'dpdPostcode' } };
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: suggested });
    mocks.read.mockResolvedValue(suggested);
    mocks.addPostcode.mockRejectedValueOnce(new ParcelLinkError('refused')).mockResolvedValueOnce(view(journey));
    const user = userEvent.setup();
    open();
    const words = 'Mondial Relay may have this parcel. Add the delivery postcode to track it.';
    const prompt = await screen.findByText(words);
    await user.click(within(prompt.parentElement!).getByRole('button', { name: 'Add postcode' }));
    const sheet = screen.getByRole('dialog', { name: 'Add postcode' });
    expect(sheet).toHaveTextContent(words);
    expect(screen.queryByText('Mondial Relay has this parcel. Add the delivery postcode to track it.')).toBeNull();
    await user.type(within(sheet).getByRole('textbox'), '75001');
    await user.click(within(sheet).getByRole('button', { name: 'Add postcode' }));
    expect(await within(sheet).findByRole('alert'))
      .toHaveTextContent('Mondial Relay doesn’t have this parcel for that postcode. Check it and try again.');
    expect(mocks.addPostcode.mock.lastCall?.slice(0, 4)).toEqual([LINK_ID, OWNER_KEY, 'mondial-relay', '75001']);
    await user.click(within(sheet).getByRole('button', { name: 'Add postcode' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.queryByText(words)).toBeNull();
  });

  it('offers the phone digits a carrier the number points to may have the parcel with, through the front door', async () => {
    // JT and 13 digits fit J&T and J&T China, which shows them only with the last 4 digits of a phone.
    const suggested = testView({ parcel: { carrier: 'unknown', trackingNumber: 'JT0805136742918' } });
    suggested.link = { ...suggested.link, inputSuggested: { carrier: 'j-and-t-cn', field: 'phoneDigits' } };
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: suggested });
    mocks.read.mockResolvedValue(suggested);
    open();
    const prompt = await screen.findByText('J&T Express China may have this parcel. Add the last 4 digits of the recipient’s or sender’s phone to track it.');
    expect(screen.queryByRole('button', { name: 'Add postcode' })).toBeNull();
    await userEvent.click(within(prompt.parentElement!).getByRole('button', { name: 'Add the digits' }));
    // The front door takes the number with that carrier chosen, and moves this link to it.
    expect(takeCarrierHandoff()).toEqual({ text: 'JT0805136742918', pick: true, link: LINK_ID, carrier: 'j-and-t-cn' });
  });

  it('asks the owner for the house number the parcel’s own carrier needs, through the front door, and no one else', async () => {
    const parcel = { carrier: 'trans-o-flex', trackingNumber: '9000000001', syncStatus: 'error', syncError: 'carrier:input_required' } as const;
    const asking = testView({ parcel });
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    const asks = () => counted.mock.calls.filter(([name]) => name === 'house-number-shown');
    // While the carrier's site is down, that is what the page says, and nothing is asked.
    const down = testView({ parcel: { ...parcel, carrierOutage: { carrier: 'trans-o-flex', since: '2026-09-10T12:00:00Z' } } });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: down });
    mocks.read.mockResolvedValue(down);
    const first = open();
    expect(await screen.findByText(/tracking is having problems right now/)).toBeInTheDocument();
    expect(asks()).toEqual([]);
    first.unmount();
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: asking });
    mocks.read.mockResolvedValue(asking);
    const { unmount } = open();
    const words = 'trans-o-flex shows this parcel only with the house number of the delivery address.';
    expect(await screen.findByText(words)).toBeInTheDocument();
    expect(asks()).toEqual([['house-number-shown', undefined, 'page']]);
    counted.mockRestore();
    expect(screen.queryByText(/More information is needed/)).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Add the house number' }));
    expect(takeCarrierHandoff()).toEqual({ text: '9000000001', pick: true, link: LINK_ID, carrier: 'trans-o-flex' });
    unmount();
    // Someone the link was shared with is told that the check needs more, and offered nothing.
    window.localStorage.clear();
    open();
    expect(await screen.findByText(/More information is needed/)).toBeInTheDocument();
    expect(screen.queryByText(words)).toBeNull();
  });

  it('lets the owner give the phone digits again when the parcel’s own carrier refused them or got none, through the front door, and no one else', async () => {
    for (const syncError of ['carrier:input_required', 'carrier:invalid_input'] as const) {
      const asking = testView({ parcel: { carrier: 'j-and-t-cn', trackingNumber: 'JT0805136742918', syncStatus: 'error', syncError } });
      rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: asking });
      mocks.read.mockResolvedValue(asking);
      const { unmount } = open();
      await userEvent.click(await screen.findByRole('button', { name: 'Update tracking details' }));
      expect(takeCarrierHandoff()).toEqual({ text: 'JT0805136742918', pick: true, link: LINK_ID, carrier: 'j-and-t-cn' });
      unmount();
      // Someone the link was shared with is told that the check needs more, and offered nothing.
      window.localStorage.clear();
      const shared = open();
      await waitFor(() => expect(document.querySelector('.peekp-notes')).not.toBeNull());
      expect(screen.queryByRole('button', { name: 'Update tracking details' })).toBeNull();
      shared.unmount();
    }
    // A carrier that takes no detail for the number has nothing to be given.
    const none = testView({ parcel: { carrier: 'swiss-post', trackingNumber: '990000000000000001', syncStatus: 'error', syncError: 'carrier:input_required' } });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: none });
    mocks.read.mockResolvedValue(none);
    open();
    expect(await screen.findByText(/More information is needed/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Update tracking details' })).toBeNull();
  });

  it('asks the owner for another postcode once the parcel’s own carrier refused its own, starting from the one this device keeps', async () => {
    onTestFinished(() => window.localStorage.clear());
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    onTestFinished(() => counted.mockRestore());
    saveDevicePostcode({ postcode: '2511 CV', country: 'NL' });
    const refused = testView({ parcel: { carrier: 'spring-gds', trackingNumber: '3SABCD826405193', dpdPostcode: '1011 AB', postcodeRefused: true } });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: refused });
    mocks.read.mockResolvedValue(refused);
    mocks.addPostcode.mockResolvedValueOnce(view(journey));
    const user = userEvent.setup();
    open();
    const words = 'PostNL didn’t find this parcel with postcode 1011 AB.';
    const prompt = await screen.findByText(words);
    await user.click(within(prompt.parentElement!).getByRole('button', { name: 'Edit postcode' }));
    const sheet = screen.getByRole('dialog', { name: 'Edit postcode' });
    expect(sheet).toHaveTextContent(words);
    expect(within(sheet).getByRole('textbox')).toHaveValue('2511 CV');
    await user.click(within(sheet).getByRole('button', { name: 'Edit postcode' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(mocks.addPostcode.mock.lastCall?.slice(0, 4)).toEqual([LINK_ID, OWNER_KEY, 'spring-gds', '2511 CV']);
    // The postcode taken is kept for the next lookup, as one given at the front door is.
    expect(JSON.parse(window.localStorage.getItem(POSTCODES_STORAGE_KEY)!)).toEqual([expect.objectContaining({ carrier: 'spring-gds', postcode: '2511 CV' })]);
    expect(counted).toHaveBeenCalledWith('parcel-link-postcode-shown', undefined, undefined, 'refused');
    expect(counted).toHaveBeenCalledWith('parcel-link-postcode', 'success', undefined, 'refused');
  });

  it('names the postcode beside a number to check that its carrier finds only with the right one', async () => {
    const unknown = testView({ parcel: { carrier: 'mondial-relay', trackingNumber: '00000001', dpdPostcode: '75001', postcodeRefused: true,
      syncStatus: 'error', syncError: 'carrier:number_unknown', events: [] } });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: unknown });
    mocks.read.mockResolvedValue(unknown);
    open();
    const prompt = await screen.findByText('Mondial Relay didn’t find this parcel with postcode 75001.');
    expect(within(prompt.parentElement!).getByRole('button', { name: 'Edit postcode' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 1, name: 'Check the tracking number' })).toBeVisible();
    expect(within(card()).getByText('The carrier doesn’t know this number yet. A parcel from abroad can take days to show up.')).toBeVisible();
  });

  it('asks the owner for other phone digits once the parcel’s own carrier refused those given, and looks it up again with them', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    onTestFinished(() => counted.mockRestore());
    const refused = testView({ parcel: { carrier: 'j-and-t-cn', trackingNumber: 'JT0805136742918', phoneDigits: '0123', phoneDigitsRefused: true,
      syncStatus: 'error', syncError: 'carrier:input_required' } });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: refused });
    mocks.read.mockResolvedValue(refused);
    mocks.changeCarrier.mockRejectedValueOnce(new ParcelLinkError('server')).mockResolvedValueOnce({ id: LINK_ID, key: OWNER_KEY, view: view(journey) });
    const user = userEvent.setup();
    open();
    const words = 'J&T Express China didn’t find this parcel with the phone digits 0123.';
    const prompt = await screen.findByText(words);
    // The prompt is the only ask.
    expect(screen.queryByText(/More information is needed/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Update tracking details' })).toBeNull();
    await user.click(within(prompt.parentElement!).getByRole('button', { name: 'Edit the digits' }));
    const sheet = screen.getByRole('dialog', { name: 'Edit the digits' });
    expect(sheet).toHaveTextContent(words);
    const field = within(sheet).getByRole('textbox', { name: 'Last 4 digits of the phone number' });
    const send = within(sheet).getByRole('button', { name: 'Edit the digits' });
    expect(field).toHaveValue('');
    // Fewer than 4, or those refused already, are not sent.
    await user.type(field, '45');
    expect(send).toBeDisabled();
    await user.clear(field);
    await user.type(field, '0123');
    expect(send).toBeDisabled();
    await user.clear(field);
    await user.type(field, '4567');
    await user.click(send);
    expect(await within(sheet).findByRole('alert')).toBeInTheDocument();
    await user.click(send);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(mocks.changeCarrier).toHaveBeenLastCalledWith(LINK_ID, OWNER_KEY, { trackingNumber: 'JT0805136742918', carrier: 'j-and-t-cn', phoneDigits: '4567' });
    expect(screen.queryByText(words)).toBeNull();
    const calls = counted.mock.calls.filter(([action]) => action.startsWith('phone-digits'));
    expect(calls).toEqual([['phone-digits-refused-shown'], ['phone-digits-refused-given', 'error'], ['phone-digits-refused-given', 'success']]);
  });

  it('asks the owner for the phone digits the parcel’s carrier shows more with, and stays closed if those are refused', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    onTestFinished(() => counted.mockRestore());
    const parcel = { carrier: 'jd-logistics', trackingNumber: 'JD0123456789012' } as const;
    const lookup = testView({ parcel });
    const without = { ...lookup, link: { ...lookup.link, phoneDigitsShowMore: true as const } };
    const refused = testView({ parcel: { ...parcel, phoneDigits: '4567', phoneDigitsRefused: true } });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: without });
    mocks.read.mockResolvedValue(without);
    mocks.changeCarrier.mockResolvedValueOnce({ id: LINK_ID, key: OWNER_KEY, view: lookup });
    const user = userEvent.setup();
    open();
    const words = 'JD Logistics shows its scans with the last 4 digits of the recipient’s or sender’s phone.';
    const prompt = await screen.findByText(words);
    await user.click(within(prompt.parentElement!).getByRole('button', { name: 'Add the digits' }));
    const sheet = await screen.findByRole('dialog', { name: 'Add the digits' });
    // It leaves with its animation, as in a browser.
    for (const part of [sheet, sheet.closest('.sheet-backdrop')!]) part.animate = () => ({ finished: new Promise((resolve) => setTimeout(resolve, 260)) }) as unknown as Animation;
    expect(sheet).toHaveTextContent(words);
    expect(sheet).toHaveTextContent('Never shown on shared links.');
    await user.type(within(sheet).getByRole('textbox', { name: 'Last 4 digits of the phone number' }), '4567');
    await user.click(within(sheet).getByRole('button', { name: 'Add the digits' }));
    expect(mocks.changeCarrier).toHaveBeenLastCalledWith(LINK_ID, OWNER_KEY, { trackingNumber: parcel.trackingNumber, carrier: parcel.carrier, phoneDigits: '4567' });
    await waitFor(() => expect(screen.queryByText(words)).toBeNull());
    // The carrier answers later that they are not this parcel's.
    mocks.read.mockResolvedValue(refused);
    await user.click(await screen.findByRole('button', { name: /Check now/ }));
    expect(await screen.findByRole('button', { name: 'Edit the digits' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(counted.mock.calls.filter(([action]) => action.startsWith('phone-digits')))
      .toEqual([['phone-digits-more-shown'], ['phone-digits-more-given', 'success'], ['phone-digits-refused-shown']]);
  });

  it('asks the owner of a waiting DHL lookup for the postcode that names the place, and counts it by that reason', async () => {
    onTestFinished(() => window.localStorage.clear());
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    onTestFinished(() => counted.mockRestore());
    const waiting = testView({ owner: true, parcel: { carrier: 'dhl', trackingNumber: '00340434161094000001', pickupPostcodeAsked: true } });
    const lookup = { ...waiting, link: { ...waiting.link, postcodeShowsMore: true as const } };
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: lookup });
    mocks.read.mockResolvedValue(lookup);
    mocks.addPostcode.mockResolvedValueOnce(view(journey, { carrier: 'dhl', dpdPostcode: '10115' }));
    const user = userEvent.setup();
    open();
    const words = 'DHL shows the pickup point only with the delivery postcode.';
    const prompt = await screen.findByText(words);
    await user.click(within(prompt.parentElement!).getByRole('button', { name: 'Add postcode' }));
    const sheet = await screen.findByRole('dialog', { name: 'Add postcode' });
    expect(sheet).toHaveTextContent(words);
    await user.type(within(sheet).getByRole('textbox'), '10115');
    await user.click(within(sheet).getByRole('button', { name: 'Add postcode' }));
    await waitFor(() => expect(screen.queryByText(words)).toBeNull());
    expect(counted.mock.calls.filter(([action]) => action.startsWith('parcel-link-postcode'))).toEqual([
      ['parcel-link-postcode-shown', undefined, undefined, 'pickup'], ['parcel-link-postcode', 'success', undefined, 'pickup'],
    ]);
  });

  /** A lookup made without what its carrier shows more with, by the link's field that says so. */
  const MORE = {
    postcodeShowsMore: { carrier: 'dpd-de', trackingNumber: '01234567890123', words: 'DPD Germany shows more with the delivery postcode.' },
    phoneDigitsShowMore: { carrier: 'jd-logistics', trackingNumber: 'JD0123456789012',
      words: 'JD Logistics shows its scans with the last 4 digits of the recipient’s or sender’s phone.' },
  } as const;
  const MORE_FIELDS = Object.keys(MORE) as (keyof typeof MORE)[];
  const showsMore = (field: keyof typeof MORE, parcel: Partial<ParcelLinkView['parcel']> = {}, link: Partial<ParcelLinkView['link']> = {},
    owner = true): ParcelLinkView => {
    const { carrier, trackingNumber } = MORE[field];
    const lookup = testView({ owner, parcel: { carrier, trackingNumber, ...parcel } });
    return { ...lookup, link: { ...lookup.link, [field]: true, ...link } };
  };

  it.each([
    ['postcodeShowsMore', 'Add postcode', '10117', mocks.addPostcode],
    ['phoneDigitsShowMore', 'Add the digits', '4567', mocks.changeCarrier],
  ] as const)('keeps a keyboard in the field while Enter’s answer is awaited, and after a refusal (%s)', async (more, action, typed, send) => {
    onTestFinished(() => window.localStorage.clear());
    const lookup = showsMore(more);
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: lookup });
    mocks.read.mockResolvedValue(lookup);
    let refuse!: (reason: Error) => void;
    send.mockReturnValueOnce(new Promise((_, reject) => { refuse = reject; }));
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByRole('button', { name: action }));
    const field = within(await screen.findByRole('dialog', { name: action })).getByRole('textbox');
    await user.type(field, `${typed}{Enter}`);
    // A browser takes the focus from a field that is disabled.
    expect(field).toBeEnabled();
    expect(field).toHaveAttribute('readonly');
    act(() => refuse(new ParcelLinkError('refused')));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(field).toHaveFocus();
    expect(field).not.toHaveAttribute('readonly');
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('asks the owner for the postcode the parcel’s carrier shows more with, and stays closed if that one is refused later', async () => {
    onTestFinished(() => window.localStorage.clear());
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    onTestFinished(() => counted.mockRestore());
    const lookup = showsMore('postcodeShowsMore');
    const { carrier } = lookup.parcel;
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: lookup });
    mocks.read.mockResolvedValue(lookup);
    mocks.addPostcode.mockRejectedValueOnce(new ParcelLinkError('refused'))
      .mockResolvedValueOnce(view(journey, { carrier, dpdPostcode: '10115' }));
    const user = userEvent.setup();
    open();
    const words = 'DPD Germany shows more with the delivery postcode.';
    const prompt = await screen.findByText(words);
    await user.click(within(prompt.parentElement!).getByRole('button', { name: 'Add postcode' }));
    const sheet = await screen.findByRole('dialog', { name: 'Add postcode' });
    expect(sheet).toHaveTextContent(words);
    await user.type(within(sheet).getByRole('textbox'), '10117');
    await user.click(within(sheet).getByRole('button', { name: 'Add postcode' }));
    expect(await within(sheet).findByRole('alert')).toHaveTextContent('DPD Germany doesn’t have this parcel for that postcode. Check it and try again.');
    await user.clear(within(sheet).getByRole('textbox'));
    await user.type(within(sheet).getByRole('textbox'), '10115');
    await user.click(within(sheet).getByRole('button', { name: 'Add postcode' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(mocks.addPostcode.mock.lastCall?.slice(0, 4)).toEqual([LINK_ID, OWNER_KEY, carrier, '10115']);
    expect(screen.queryByText(words)).toBeNull();
    // The carrier answers later that it could not check it: said on the page, with no sheet in the way.
    mocks.read.mockResolvedValue(view(journey, { carrier, dpdPostcode: '10115', dpdPostcodeVerified: false }));
    await user.click(await screen.findByRole('button', { name: /Check now/ }));
    expect(await screen.findByRole('button', { name: 'Edit postcode' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(counted.mock.calls.filter(([action]) => action.startsWith('parcel-link-postcode'))).toEqual([
      ['parcel-link-postcode-shown', undefined, undefined, 'more'], ['parcel-link-postcode', 'error', undefined, 'more'],
      ['parcel-link-postcode', 'success', undefined, 'more'], ['parcel-link-postcode-shown', undefined, undefined, 'unverified'],
    ]);
  });

  it.each([
    ['postcodeShowsMore', 'Add postcode', { dpdPostcode: '10117', dpdPostcodeVerified: false }, 'Edit postcode'],
    ['phoneDigitsShowMore', 'Add the digits', { phoneDigits: '0472', phoneDigitsRefused: true }, 'Edit the digits'],
  ] as const)('opens no sheet by itself when a %s ask goes while its sheet is open and another comes later', async (field, add, given, edit) => {
    onTestFinished(() => window.localStorage.clear());
    const { carrier, trackingNumber } = MORE[field];
    const lookup = showsMore(field);
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: lookup });
    mocks.read.mockResolvedValue(lookup);
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByRole('button', { name: add }));
    await screen.findByRole('dialog', { name: add });
    // The owner's other device has given it, or its carrier shows the parcel by now.
    mocks.read.mockResolvedValue(testView({ parcel: { carrier, trackingNumber } }));
    act(() => { window.dispatchEvent(new Event('online')); });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    mocks.read.mockResolvedValue(testView({ parcel: { carrier, trackingNumber, ...given } }));
    act(() => { window.dispatchEvent(new Event('online')); });
    expect(await screen.findByRole('button', { name: edit })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it.each(MORE_FIELDS.flatMap((field) => ([
    ['another carrier’s postcode', {}, { inputNeeded: { carrier: 'gls-de', field: 'dpdPostcode' } }, 'Add postcode'],
    ['a tracking service’s postcode', { providerInputNeeded: { provider: 'Example Tracking', field: 'dpdPostcode' } }, {}, 'Add postcode'],
    ['another detail for one it refused', { syncError: 'carrier:invalid_input' }, {}, 'Update tracking details'],
    ['another carrier for a number it refuses', { syncError: 'carrier:refused_number' }, {}, 'Choose another carrier'],
  ] as const).map((row) => [field, ...row] as const)))('has no %s ask beside %s', async (field, _, parcel, link, asked) => {
    const lookup = showsMore(field, parcel, link);
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: lookup });
    mocks.read.mockResolvedValue(lookup);
    open();
    expect(await screen.findByRole('button', { name: asked })).toBeInTheDocument();
    expect(screen.queryByText(MORE[field].words)).toBeNull();
  });

  it.each(MORE_FIELDS.flatMap((field) => ([
    ['marked as delivered', markRecentDelivered],
    ['archived', archiveRecent],
  ] as const).map((row) => [field, ...row] as const)))('has no %s ask once its reader has the parcel %s', async (field, _, put) => {
    const lookup = showsMore(field);
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: lookup });
    mocks.read.mockResolvedValue(lookup);
    open();
    expect(await screen.findByText(MORE[field].words)).toBeInTheDocument();
    act(() => { put(LINK_ID, true); });
    await waitFor(() => expect(screen.queryByText(MORE[field].words)).toBeNull());
  });

  it.each(MORE_FIELDS)('has no %s ask on a page of someone who only has the link', async (field) => {
    mocks.read.mockResolvedValue(showsMore(field, {}, {}, false));
    open();
    await screen.findByRole('heading', { level: 1 });
    expect(screen.queryByText(MORE[field].words)).toBeNull();
  });

  it('never offers again the postcode its carrier could not check', async () => {
    onTestFinished(() => window.localStorage.clear());
    saveDevicePostcode({ postcode: '8000', country: 'CH' });
    const unchecked = testView({ parcel: { carrier: 'dpd', dpdPostcode: '8000', dpdPostcodeVerified: false } });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: unchecked });
    mocks.read.mockResolvedValue(unchecked);
    const user = userEvent.setup();
    open();
    const prompt = await screen.findByText(`${carrierInfo('dpd').name} didn’t accept postcode 8000, so it shows fewer details.`);
    await user.click(within(prompt.parentElement!).getByRole('button', { name: 'Edit postcode' }));
    expect(within(screen.getByRole('dialog', { name: 'Edit postcode' })).getByRole('textbox')).toHaveValue('');
  });

  it('asks the owner for the postcode a tracking service wants, under the parcel’s own carrier', async () => {
    const asked = testView({ parcel: { carrier: 'dhl', syncStatus: 'waiting', providerInputNeeded: { provider: 'Example Tracking', field: 'dpdPostcode' } } });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: asked });
    mocks.read.mockResolvedValue(asked);
    mocks.addPostcode.mockResolvedValueOnce(view(journey));
    const user = userEvent.setup();
    open();
    const words = 'Example Tracking needs the delivery postcode to look up this parcel.';
    const prompt = await screen.findByText(words);
    await user.click(within(prompt.parentElement!).getByRole('button', { name: 'Add postcode' }));
    const sheet = screen.getByRole('dialog', { name: 'Add postcode' });
    expect(sheet).toHaveTextContent(words);
    await user.type(within(sheet).getByRole('textbox'), '10115');
    await user.click(within(sheet).getByRole('button', { name: 'Add postcode' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(mocks.addPostcode.mock.lastCall?.slice(0, 4)).toEqual([LINK_ID, OWNER_KEY, 'dhl', '10115']);
    window.localStorage.clear();
  });

  it('asks nobody but the holder of the owner key for a postcode', async () => {
    const asked = testView();
    asked.link = { ...asked.link, inputNeeded: { carrier: 'dhl', field: 'dpdPostcode' } };
    mocks.read.mockResolvedValue(asked);
    open();
    expect(await pageStatus()).toBeVisible();
    expect(screen.queryByText('DHL has this parcel. Add the delivery postcode to track it.')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Add postcode' })).toBeNull();
    const suggested = testView({ parcel: { carrier: 'unknown', trackingNumber: '99999990' } });
    suggested.link = { ...suggested.link, inputSuggested: { carrier: 'mondial-relay', field: 'dpdPostcode' } };
    mocks.read.mockResolvedValue(suggested);
    cleanup();
    open();
    expect(await pageStatus()).toBeVisible();
    expect(screen.queryByText('Mondial Relay may have this parcel. Add the delivery postcode to track it.')).toBeNull();
  });
});

describe('ParcelPage keeping', () => {
  const methods = () => ({
    configured: true, googleEnabled: true, appleEnabled: true, emailOtpEnabled: true,
    signInWithGoogle: vi.fn(async () => undefined), signInWithApple: vi.fn(async () => undefined),
    sendCode: vi.fn(async () => undefined), verifyCode: vi.fn(async () => undefined),
  });

  it('notes a parcel before leaving its Keep sheet for the custom provider', async () => {
    const signInWithOidc = vi.fn(async () => undefined);
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    open({ account: 'visitor', signIn: vi.fn(), signInWith: { ...methods(),
      googleEnabled: false, appleEnabled: false, emailOtpEnabled: false,
      oidcName: 'Authentik', signInWithOidc } });
    await user.click(await screen.findByRole('button', { name: /Create an account/ }));
    expect(pendingKeep()).toBeNull();
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Continue with Authentik' }));
    expect(signInWithOidc).toHaveBeenCalledOnce();
    expect(pendingKeep()).toBe(LINK_ID);
  });

  it('leads a visitor to the sign-in step where signing in is its own step, noting the parcel', async () => {
    const signIn = vi.fn();
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    open({ account: 'visitor', signIn });
    await user.click(await screen.findByRole('button', { name: /Create an account/ }));
    expect(signIn).toHaveBeenCalledExactlyOnceWith(LINK_ID, false);
    expect(screen.queryByRole('dialog')).toBeNull();
    // The header's button leads to the same step.
    await user.click(within(document.querySelector('header')!).getByRole('button', { name: 'Sign in' }));
    expect(signIn).toHaveBeenCalledTimes(2);
    expect(signIn).toHaveBeenLastCalledWith(LINK_ID, false);
  });

  it('lets a visitor close the invitation to an account once it has been shown on a few visits, and keeps the header’s way in', async () => {
    localStorage.setItem(ACCOUNT_INVITATION_STORAGE_KEY, JSON.stringify({ displays: 5, lastShownAt: Date.now() - 2 * HOUR }));
    const signIn = vi.fn();
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    const page = open({ account: 'visitor', signIn });
    await user.click(await screen.findByRole('button', { name: 'Hide for now' }));
    expect(screen.queryByRole('button', { name: /Create an account/ })).toBeNull();
    expect(signIn).not.toHaveBeenCalled();
    expect(within(document.querySelector('header')!).getByRole('button', { name: 'Sign in' })).toBeVisible();
    page.unmount();
    open({ account: 'visitor', signIn });
    await pageStatus();
    expect(screen.queryByRole('button', { name: /Create an account/ })).toBeNull();
  });

  it('lets a visitor close the invitation to an account on the first visit where the site reminds no one, and keeps it away', async () => {
    const signIn = vi.fn();
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    const elsewhere = () => render(<PeekSessionProvider value={{ account: 'visitor', signIn }}><ParcelPage linkId={LINK_ID} /></PeekSessionProvider>, { wrapper: servingGuides });
    const page = elsewhere();
    await user.click(await screen.findByRole('button', { name: 'Hide for now' }));
    expect(screen.queryByRole('button', { name: /Create an account/ })).toBeNull();
    expect(within(document.querySelector('header')!).getByRole('button', { name: 'Sign in' })).toBeVisible();
    page.unmount();
    // A month on, where Peek's own site would bring it back for a visit.
    const closed = JSON.parse(localStorage.getItem(ACCOUNT_INVITATION_STORAGE_KEY)!);
    localStorage.setItem(ACCOUNT_INVITATION_STORAGE_KEY, JSON.stringify({ ...closed, lastShownAt: Date.now() - 31 * 24 * HOUR, hiddenUntil: Date.now() - HOUR }));
    elsewhere();
    await pageStatus();
    expect(screen.queryByRole('button', { name: /Create an account/ })).toBeNull();
  });

  it('offers the ways to sign in on the page itself, and notes the parcel only when one is taken', async () => {
    const signInWith = methods();
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: view(journey, { expectedDelivery: '2099-01-05' }), name: 'New sneakers' });
    mocks.read.mockResolvedValue(view(journey, { expectedDelivery: '2099-01-05' }));
    const user = userEvent.setup();
    open({ account: 'visitor', signIn: vi.fn(), signInWith });
    await user.click(await screen.findByRole('button', { name: /Create an account/ }));
    const sheet = screen.getByRole('dialog', { name: 'Sign in to keep it' });
    expect(sheet).toHaveAttribute('aria-modal', 'true');
    expect(within(sheet).getByText('New sneakers')).toBeVisible();
    expect(within(sheet).getByText(/^In transit · Expected: /)).toBeVisible();
    expect(within(sheet).getAllByText(/^It joins your deliveries with its name and history/).length).toBeGreaterThan(0);
    expect(pendingKeep()).toBeNull();
    await user.click(within(sheet).getByRole('button', { name: 'Continue with Google' }));
    expect(signInWith.signInWithGoogle).toHaveBeenCalledOnce();
    expect(pendingKeep()).toBe(LINK_ID);
    // Closing the sheet takes the wish back.
    await user.click(within(sheet).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(pendingKeep()).toBeNull();
    // An emailed code notes the parcel when the code is confirmed. The header's button opens the same sheet.
    await user.click(within(document.querySelector('header')!).getByRole('button', { name: 'Sign in' }));
    await user.click(screen.getByRole('button', { name: 'Sign in with email' }));
    await user.type(screen.getByLabelText('Email address'), 'owner@example.test');
    await user.click(screen.getByRole('button', { name: 'Email me a code' }));
    expect(signInWith.sendCode).toHaveBeenCalledWith('owner@example.test');
    expect(pendingKeep()).toBeNull();
    await user.type(await screen.findByLabelText('Sign-in code'), '123456');
    await user.click(screen.getByRole('button', { name: 'View my parcels' }));
    expect(signInWith.verifyCode).toHaveBeenCalledWith('owner@example.test', '123456');
    expect(pendingKeep()).toBe(LINK_ID);
  });

  it('opens the sheet again with the field for the code, on a page an iPhone reader from ChatGPT comes back to', async () => {
    const iPhone = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) Mobile/15E148 Safari/604.1');
    sessionStorage.setItem(CHATGPT_VISIT_STORAGE_KEY, '1');
    onTestFinished(() => {
      iPhone.mockRestore();
      sessionStorage.removeItem(CHATGPT_VISIT_STORAGE_KEY);
      forgetSentCode();
    });
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    const signInWith = methods();
    const session = { account: 'visitor', signIn: vi.fn(), signInWith } as const;
    const { unmount } = open(session);
    await user.click(await screen.findByRole('button', { name: /Create an account/ }));
    await user.type(screen.getByLabelText('Email address'), 'reader@example.test');
    await user.click(screen.getByRole('button', { name: 'Email me a code' }));
    expect(await screen.findByLabelText('Sign-in code')).toBeVisible();
    unmount();

    const back = open(session);
    const sheet = await screen.findByRole('dialog', { name: 'Sign in to keep it' });
    expect(within(sheet).getByLabelText('Sign-in code')).toHaveFocus();
    await user.type(within(sheet).getByLabelText('Sign-in code'), '123456');
    await user.click(within(sheet).getByRole('button', { name: 'View my parcels' }));
    expect(signInWith.verifyCode).toHaveBeenCalledWith('reader@example.test', '123456');
    expect(pendingKeep()).toBe(LINK_ID);
    back.unmount();
    clearPendingKeep();

    // A sheet the reader closed stays closed, and still has the code's field when they open it.
    noteSentCode('reader@example.test', 'keep');
    const closed = open(session);
    await user.click(within(await screen.findByRole('dialog', { name: 'Sign in to keep it' })).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    closed.unmount();
    open(session);
    await user.click(await screen.findByRole('button', { name: /Create an account/ }));
    expect(screen.getByLabelText('Sign-in code')).toBeVisible();
  });

  it('signs in for the email from the alerts: the sheet promises it, and the note carries the wish', async () => {
    const signInWith = methods();
    const emailing = () => {
      const shown = testView();
      return { ...shown, link: { ...shown.link, alerts: { available: true, vapidPublicKey: null, email: true } } };
    };
    mocks.read.mockResolvedValue(emailing());
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    const user = userEvent.setup();
    const { unmount } = open({ account: 'visitor', signIn: vi.fn(), signInWith });
    const notify = await screen.findByRole('button', { name: /^Notify me/ });
    // What the page itself counts as it shows is told elsewhere.
    counted.mockClear();
    await user.click(notify);
    expect(counted.mock.calls).toEqual([['parcel-link-alerts-open']]);
    await user.click(within(screen.getByText('An email when it arrives').closest('.peeks-account') as HTMLElement).getByRole('button', { name: 'Sign in' }));
    // Signing in is counted as ever, and the email row apart.
    expect(counted.mock.calls).toEqual([['parcel-link-alerts-open'], ['parcel-link-sign-in'], ['parcel-link-email']]);
    const sheet = await screen.findByRole('dialog', { name: 'Sign in to keep it' });
    expect(within(sheet).getAllByText(/Peek emails the address you sign in with when it arrives/).length).toBeGreaterThan(0);
    expect(within(sheet).queryByText(/notifies you like your other parcels/)).toBeNull();
    expect(pendingKeep()).toBeNull();
    await user.click(within(sheet).getByRole('button', { name: 'Continue with Google' }));
    expect(JSON.parse(sessionStorage.getItem(PENDING_KEEP_STORAGE_KEY)!)).toMatchObject({ id: LINK_ID, email: true });
    // The page's other ways in keep the parcel without asking for the email.
    await user.click(within(sheet).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    counted.mockClear();
    await user.click(within(document.querySelector('header')!).getByRole('button', { name: 'Sign in' }));
    expect(counted.mock.calls).toEqual([['parcel-link-sign-in']]);
    counted.mockRestore();
    const plain = screen.getByRole('dialog', { name: 'Sign in to keep it' });
    expect(within(plain).getAllByText(/notifies you like your other parcels/).length).toBeGreaterThan(0);
    await user.click(within(plain).getByRole('button', { name: 'Continue with Google' }));
    expect(JSON.parse(sessionStorage.getItem(PENDING_KEEP_STORAGE_KEY)!)).not.toHaveProperty('email');
    unmount();
    clearPendingKeep();

    // Where signing in is its own step, the wish goes with the parcel.
    const signIn = vi.fn();
    open({ account: 'visitor', signIn });
    await user.click(await screen.findByRole('button', { name: /^Notify me/ }));
    await user.click(within(screen.getByText('An email when it arrives').closest('.peeks-account') as HTMLElement).getByRole('button', { name: 'Sign in' }));
    expect(signIn).toHaveBeenCalledExactlyOnceWith(LINK_ID, true);
  });

  it('offers nothing to keep while the account is still being checked', async () => {
    mocks.read.mockResolvedValue(testView());
    open({ account: 'checking', signIn: vi.fn() });
    await pageStatus();
    expect(screen.queryByRole('button', { name: /Create an account/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull();
  });

  function signedIn(keep: PeekSession['keep'], extra: Partial<PeekSession> = {}) {
    const openDeliveries = vi.fn();
    const session: PeekSession = { account: 'signed-in', signIn: vi.fn(), keep, deliveries: [], openDeliveries, ...extra };
    return { session, openDeliveries };
  }
  const heard = () => {
    const outcomes: KeepOutcome[] = [];
    const stop = onKeepOutcome((outcome) => outcomes.push(outcome));
    stop();
    return outcomes;
  };

  it('adds the parcel to the account of someone signed in with one tap, and lets the deliveries say so', async () => {
    const kept: KeepOutcome = { id: LINK_ID, outcome: 'kept', packageId: 'package-1', name: null };
    const keep = vi.fn(async () => kept);
    const { session, openDeliveries } = signedIn(keep);
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    open(session);
    const add = await screen.findByRole('button', { name: 'Add to my deliveries' });
    expect(screen.getByText('It notifies you like your other parcels. The person who shared it sees nothing of yours.')).toBeVisible();
    expect(screen.queryByRole('button', { name: /Create an account/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull();
    expect(screen.queryByText('Shared with you')).toBeNull();
    await act(async () => { await user.click(add); });
    expect(keep).toHaveBeenCalledExactlyOnceWith(LINK_ID);
    expect(openDeliveries).toHaveBeenCalledExactlyOnceWith(undefined);
    // The outcome waits for the deliveries to hear it.
    expect(heard()).toEqual([kept]);
  });

  it('opens the parcel the account already had', async () => {
    const already: KeepOutcome = { id: LINK_ID, outcome: 'already', packageId: 'package-7', name: null };
    const { session, openDeliveries } = signedIn(vi.fn(async () => already));
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    open(session);
    await act(async () => { await user.click(await screen.findByRole('button', { name: 'Add to my deliveries' })); });
    expect(openDeliveries).toHaveBeenCalledExactlyOnceWith('package-7');
    expect(heard()).toEqual([already]);
  });

  it.each([
    ['quota', 'Your list is full. Archive or delete a few parcels, then add this one.'],
    ['unavailable', 'This parcel has been forgotten'],
    ['failed', 'Couldn’t add this parcel. Check the details and try again.'],
  ] as const)('stays on the page and says why when keeping ends with %s', async (outcome, message) => {
    const { session, openDeliveries } = signedIn(vi.fn(async () => ({ id: LINK_ID, outcome, name: null })));
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    open(session);
    await user.click(await screen.findByRole('button', { name: 'Add to my deliveries' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(openDeliveries).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Add to my deliveries' })).toBeEnabled();
    expect(heard()).toEqual([]);
  });

  it('says the parcel could not be added when the request itself fails', async () => {
    const { session } = signedIn(vi.fn(async () => { throw new ParcelLinkError('offline'); }));
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    open(session);
    await user.click(await screen.findByRole('button', { name: 'Add to my deliveries' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t add this parcel.');
  });

  it('waits for a parcel that is being kept after signing in, then follows it to the deliveries', async () => {
    rememberPendingKeep(LINK_ID);
    const keep = vi.fn();
    const { session, openDeliveries } = signedIn(keep);
    mocks.read.mockResolvedValue(testView());
    open(session);
    const add = await screen.findByRole('button', { name: 'Add to my deliveries' });
    expect(add).toBeDisabled();
    expect(add).toHaveAttribute('aria-busy', 'true');
    const kept: KeepOutcome = { id: LINK_ID, outcome: 'kept', packageId: 'package-1', name: 'New sneakers' };
    await act(async () => { clearPendingKeep(LINK_ID); announceKeepOutcome(kept); await Promise.resolve(); });
    expect(openDeliveries).toHaveBeenCalledExactlyOnceWith(undefined);
    expect(keep).not.toHaveBeenCalled();
    expect(heard()).toEqual([kept]);
  });

  it('tells someone signed in that they already follow the parcel, and opens it', async () => {
    const own = testParcel({ id: 'package-9', label: 'New sneakers' });
    const { session, openDeliveries } = signedIn(vi.fn(), { deliveries: [own] });
    mocks.read.mockResolvedValue(testView());
    const user = userEvent.setup();
    open(session);
    const note = (await screen.findByText('You already follow this parcel')).closest<HTMLElement>('[role="note"]')!;
    expect(note).toHaveTextContent('You already follow this parcel');
    expect(note).toHaveTextContent('It’s in your deliveries as “New sneakers”.');
    expect(screen.queryByRole('button', { name: 'Add to my deliveries' })).toBeNull();
    await user.click(within(note).getByRole('button', { name: 'Open it' }));
    expect(openDeliveries).toHaveBeenCalledExactlyOnceWith('package-9');
    // Home is the deliveries for someone signed in.
    await user.click(screen.getByRole('button', { name: 'Peek' }));
    expect(openDeliveries).toHaveBeenLastCalledWith();
  });

  it('marks a link someone else shared, and offers to add it only when the link lets it be kept', async () => {
    const shared = testView({ owner: false });
    const { session } = signedIn(vi.fn());
    mocks.read.mockResolvedValue({ ...shared, link: { ...shared.link, kind: 'shared', canKeep: true, forgetAt: null } });
    const { unmount } = open(session);
    expect(await screen.findByText('Shared with you')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Add to my deliveries' })).toBeEnabled();
    // A link shared from an account is not Peek's to forget.
    expect(screen.queryByText(/Peek forgets this parcel/)).toBeNull();
    unmount();
    mocks.read.mockResolvedValue(shared);
    open(session);
    expect(await screen.findByText('Shared with you')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Add to my deliveries' })).toBeNull();
  });

  it('invites a visitor who can add a shared parcel to sign in for it', async () => {
    const shared = testView({ owner: false });
    const signIn = vi.fn();
    mocks.read.mockResolvedValue({ ...shared, link: { ...shared.link, canKeep: true }, parcel: { ...shared.parcel, trackingNumber: '1234567899' }, numberHint: null });
    const user = userEvent.setup();
    open({ account: 'visitor', signIn });
    await user.click(await screen.findByRole('button', { name: /Create an account/ }));
    expect(signIn).toHaveBeenCalledWith(LINK_ID, false);
    expect(screen.queryByRole('button', { name: 'Forget it now' })).toBeNull();
  });
});

describe('ParcelPage for the sample parcel', () => {
  /** The sample as the browser tells it: a lookup's owner view that cannot be kept. */
  function sampleView(events: TrackingEvent[] = journey): ParcelLinkView {
    const shown = view(events, { label: 'Moon lamp 🌙', expectedDelivery: '2099-01-05' });
    return { ...shown, link: { ...shown.link, id: SAMPLE_LINK_ID, forgetAt: null, canKeep: false, alerts: { available: true, vapidPublicKey: null } } };
  }
  const openSample = (session?: PeekSession, props: Partial<Parameters<typeof ParcelPage>[0]> = {}) => open(session, { linkId: SAMPLE_LINK_ID, ...props });

  beforeEach(() => {
    history.replaceState(null, '', '/sample');
    mocks.read.mockResolvedValue(sampleView());
  });

  it('shows the parcel as its owner would see it, says that it is a sample, and promises nothing about forgetting it', async () => {
    openSample();
    expect(await pageStatus('In transit')).toBeVisible();
    expect(mocks.read).toHaveBeenCalledWith(SAMPLE_LINK_ID, expect.anything());
    expect(screen.getByText('Sample parcel')).toBeVisible();
    expect(within(card()).getByText('Moon lamp 🌙')).toBeVisible();
    await waitFor(() => expect(document.title).toMatch(/^Moon lamp 🌙 · In transit/));
    expect(screen.getByText('Tracking number').parentElement).toHaveTextContent('1234567899');
    expect(screen.getByRole('button', { name: /^Notify me/ })).toBeVisible();
    expect(screen.getAllByRole('button', { name: 'Share' }).length).toBeGreaterThan(0);
    // Nothing of it is stored: no promise to forget, nothing to forget now, nothing to keep.
    expect(screen.queryByText('Peek forgets this parcel 30 days after delivery.')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Forget it now' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Create an account/ })).not.toBeInTheDocument();
    expect(screen.queryByText('Shared with you')).not.toBeInTheDocument();
    expect(recentFor(SAMPLE_LINK_ID)).toBeNull();
  });

  it('ends on its own invitation: no button in the header, and none of the device’s parcels at its foot', async () => {
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: testView({ id: OTHER_LINK_ID, stages: ['registered', 'delivered'] }) });
    openSample({ account: 'visitor', signIn: vi.fn() });
    await pageStatus('In transit');
    expect(screen.getByRole('heading', { level: 2, name: 'Following more than one?' })).toBeVisible();
    expect(within(document.querySelector('header')!).queryByRole('button', { name: 'Sign in' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Also on this device' })).toBeNull();
  });

  it('opens revealed from the door without offering a link of its own', async () => {
    vi.useFakeTimers();
    openSample(undefined, { entrance: 'reveal', initial: sampleView() });
    expect(screen.getByRole('heading', { level: 1, name: 'In transit' })).toBeVisible();
    expect(document.querySelector('main')).toHaveAttribute('data-entrance', 'reveal');
    await act(async () => { await vi.advanceTimersByTimeAsync(5_000); });
    expect(screen.queryByText('This parcel has its own link')).not.toBeInTheDocument();
  });

  it('takes another name for as long as the page lives', async () => {
    const user = userEvent.setup();
    openSample();
    await pageStatus('In transit');
    await user.click(screen.getByRole('button', { name: 'Edit parcel name' }));
    const input = screen.getByRole('textbox', { name: 'Parcel name' });
    expect(input).toHaveValue('Moon lamp 🌙');
    await user.clear(input);
    await user.type(input, 'Night light{Enter}');
    expect(within(card()).getByText('Night light')).toBeVisible();
    // Taking the name away leaves the parcel without one.
    await user.click(screen.getByRole('button', { name: 'Edit parcel name' }));
    await user.clear(screen.getByRole('textbox', { name: 'Parcel name' }));
    await user.keyboard('{Enter}');
    expect(within(card()).queryByText('Night light')).not.toBeInTheDocument();
    expect(within(card()).queryByText('Moon lamp 🌙')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Name it' })).toBeVisible();
    expect(recentFor(SAMPLE_LINK_ID)).toBeNull();
  });

  it('leads a visitor to a parcel of their own, to signing in, and to the demo deliveries', async () => {
    const user = userEvent.setup();
    const signIn = vi.fn();
    const arrived = vi.fn();
    window.addEventListener('popstate', arrived);
    openSample({ account: 'visitor', signIn });
    await pageStatus('In transit');
    expect(screen.getByRole('heading', { level: 2, name: 'Waiting for a real one?' })).toBeVisible();
    expect(screen.getByText('Paste a tracking number or a carrier link, no account needed.')).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: 'Following more than one?' })).toBeVisible();

    // Signing in keeps nothing: there is no parcel to keep.
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(signIn).toHaveBeenCalledExactlyOnceWith(undefined, false);
    expect(pendingKeep()).toBeNull();

    // The demo opens in place; a modified click is the browser's, for a new tab.
    const demo = screen.getByRole('link', { name: 'Try the demo' });
    expect(demo).toHaveAttribute('href', '/demo');
    const modified = new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true });
    act(() => { demo.dispatchEvent(modified); });
    expect(modified.defaultPrevented).toBe(false);
    expect(location.pathname).toBe('/sample');
    await user.click(demo);
    expect(location.pathname).toBe('/demo');
    expect(arrived).toHaveBeenCalledOnce();
    window.removeEventListener('popstate', arrived);

    history.replaceState(null, '', '/sample');
    await user.click(screen.getByRole('button', { name: 'Track your parcel' }));
    expect(location.pathname).toBe('/');

    // The way back to the landing, which a visitor finds at `/`.
    history.replaceState(null, '', '/sample');
    const homePage = screen.getByRole('link', { name: 'Home page' });
    expect(homePage).toHaveAttribute('href', '/');
    await user.click(homePage);
    expect(location.pathname).toBe('/');
  });

  it('offers someone signed in the way back to their deliveries, and no account', async () => {
    const user = userEvent.setup();
    const openDeliveries = vi.fn();
    const keep = vi.fn();
    openSample({ account: 'signed-in', signIn: vi.fn(), keep, openDeliveries, deliveries: [] });
    await pageStatus('In transit');
    expect(screen.getByText('Sample parcel')).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Following more than one?' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Try the demo' })).not.toBeInTheDocument();
    // A sample is not added to an account.
    expect(screen.queryByRole('button', { name: 'Add to my deliveries' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Track your parcel' }));
    expect(openDeliveries).toHaveBeenCalledExactlyOnceWith();
    expect(keep).not.toHaveBeenCalled();

    // Their `/` is their deliveries: the landing is at its own address.
    const homePage = screen.getByRole('link', { name: 'Home page' });
    expect(homePage).toHaveAttribute('href', '/home');
    await user.click(homePage);
    expect(location.pathname).toBe('/home');
    expect(openDeliveries).toHaveBeenCalledOnce();
  });

  it('opens the alerts without the account’s pitch: the sample joins no deliveries', async () => {
    const user = userEvent.setup();
    openSample({ account: 'visitor', signIn: vi.fn() });
    await pageStatus('In transit');
    await user.click(screen.getByRole('button', { name: /^Notify me/ }));
    const sheet = screen.getByRole('dialog', { name: 'Notify me when it arrives' });
    expect(within(sheet).queryByText('Notifications on all your devices')).not.toBeInTheDocument();
  });
});
