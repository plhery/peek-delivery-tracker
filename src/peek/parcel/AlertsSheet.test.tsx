import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import contractFixture from '../../../contracts/fixtures/delivery-api.json';
import { SiteProvider } from '../../SiteContext';
import { PEEK_SITE, renderOnPeek } from '../../test/site';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DESKTOP_EDGE, IPHONE_CHROME, IPHONE_FACEBOOK, IPHONE_LINKEDIN, IPHONE_SAFARI, IPHONE_SAFARI_27, IPHONE_X, restoreAlertBrowser, stubAlertBrowser, stubBell, TEST_PUSH_ENDPOINT, TEST_PUSH_KEY,
} from '../../test/alertBrowser';
import type { ApiPublicParcelResponse } from '../../generated/apiContract';
import { registerPwaServiceWorker } from '../../lib/pwaUpdates';
import { LINK_ID, OWNER_KEY } from '../../test/parcelLinks';
import { alertsForAll, setAlertsForAll } from '../alertsForAll';
import { forgetAllLinkNotes, linkNote, noteLink } from '../deviceNotes';
import { ParcelLinkError, parcelLinkView, type ParcelAlerts } from '../links';
import { AlertsSheet } from './AlertsSheet';

const mocks = vi.hoisted(() => ({ set: vi.fn(), remove: vi.fn(), track: vi.fn() }));
vi.mock('../links', async (original) => ({ ...await original<typeof import('../links')>(), setParcelAlert: mocks.set, removeParcelAlert: mocks.remove }));
vi.mock('../../lib/analytics', async (original) => ({ ...await original<typeof import('../../lib/analytics')>(), trackAction: mocks.track }));

const SERVER: ParcelAlerts = { available: true, vapidPublicKey: TEST_PUSH_KEY };
const WINDOW = 'Today, 13:00–17:00';

function open(props: Partial<Parameters<typeof AlertsSheet>[0]> = {}) {
  const handlers = { onCalendar: vi.fn(() => true), onSignIn: vi.fn(), onClose: vi.fn() };
  const view = renderOnPeek(<AlertsSheet linkId={LINK_ID} ownerKey={null} alerts={SERVER} initialPreset="important" calendar={WINDOW} {...handlers} {...props} />);
  return { ...handlers, ...view };
}
const preset = (name: string) => screen.getByRole('button', { name });
const way = (name: RegExp) => screen.getByRole('radio', { name });

beforeEach(() => {
  mocks.set.mockReset().mockResolvedValue(undefined);
  mocks.remove.mockReset().mockResolvedValue(undefined);
  mocks.track.mockReset();
});
afterEach(() => {
  restoreAlertBrowser();
  forgetAllLinkNotes();
  setAlertsForAll(null);
});

describe('the Notify me sheet', () => {
  it('offers this browser’s notifications and the calendar, chooses what to hear about, and asks the browser only on “Turn on”', async () => {
    const { requestPermission, pushManager } = stubAlertBrowser();
    const user = userEvent.setup();
    open({ ownerKey: OWNER_KEY });
    const sheet = screen.getByRole('dialog', { name: 'Notify me when it arrives' });
    expect(way(/^Notifications in this browser/)).toBeChecked();
    expect(within(sheet).getByText('Works while this page is closed. Stops when the parcel is delivered.')).toBeVisible();
    expect(way(/^Add the delivery window to my calendar/)).not.toBeChecked();
    expect(within(sheet).getByText('Today, 13:00–17:00 · as a calendar file')).toBeVisible();
    const group = screen.getByRole('group', { name: 'Tell me about' });
    expect(within(group).getAllByRole('button').map((button) => [button.textContent, button.getAttribute('aria-pressed')]))
      .toEqual([['Every scan', 'false'], ['Important steps', 'true'], ['Delivery day only', 'false']]);
    // Opening the sheet asked nothing of the browser.
    expect(requestPermission).not.toHaveBeenCalled();
    expect(pushManager.subscribe).not.toHaveBeenCalled();

    await user.click(preset('Delivery day only'));
    expect(preset('Delivery day only')).toHaveAttribute('aria-pressed', 'true');
    expect(mocks.set).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Turn on' }));
    expect(requestPermission).toHaveBeenCalledTimes(1);
    expect(mocks.set).toHaveBeenCalledExactlyOnceWith(LINK_ID, {
      subscription: { endpoint: TEST_PUSH_ENDPOINT, keys: { p256dh: 'p256dh-key', auth: 'auth-secret' } }, preset: 'delivery', locale: 'en', timezone: 'UTC',
    }, OWNER_KEY);
    expect(await screen.findByText('Notifications are on in this browser')).toBeVisible();
    expect(screen.getByText('Peek notifies this browser until the parcel is delivered.')).toBeVisible();
    expect(linkNote(LINK_ID).alert).toEqual({ preset: 'delivery', endpoint: TEST_PUSH_ENDPOINT, locale: 'en', timezone: 'UTC' });
    expect(mocks.track).toHaveBeenCalledWith('parcel-link-alerts', 'success');
    expect(screen.queryByRole('button', { name: 'Turn on' })).toBeNull();
  });

  it('once on, changes what it announces at once, and turns off', async () => {
    stubAlertBrowser({ permission: 'granted', existing: true });
    noteLink(LINK_ID, { alert: { preset: 'important', endpoint: TEST_PUSH_ENDPOINT } });
    const user = userEvent.setup();
    open();
    expect(screen.getByText('Notifications are on in this browser')).toBeVisible();
    expect(preset('Important steps')).toHaveAttribute('aria-pressed', 'true');
    await user.click(preset('Every scan'));
    expect(mocks.set).toHaveBeenCalledExactlyOnceWith(LINK_ID, expect.objectContaining({ preset: 'all' }), null);
    await waitFor(() => expect(preset('Every scan')).toHaveAttribute('aria-pressed', 'true'));
    expect(screen.getByRole('status')).toHaveTextContent('Preferences saved');
    // A change is not a second "turned on".
    expect(mocks.track).not.toHaveBeenCalledWith('parcel-link-alerts', 'success');

    mocks.set.mockRejectedValueOnce(new ParcelLinkError('offline'));
    await user.click(preset('Delivery day only'));
    expect(await screen.findByRole('alert')).toHaveTextContent(/connection/i);
    expect(preset('Every scan')).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: 'Turn off' }));
    expect(mocks.remove).toHaveBeenCalledExactlyOnceWith(LINK_ID, TEST_PUSH_ENDPOINT);
    expect(await screen.findByRole('button', { name: 'Turn on' })).toBeVisible();
    expect(linkNote(LINK_ID).alert).toBeUndefined();
    expect(mocks.track).toHaveBeenCalledWith('parcel-link-alerts-off', 'success');
  });

  it('offers a visitor the same alerts for every parcel here, and keeps one turned off quiet', async () => {
    stubAlertBrowser({ permission: 'granted', existing: true });
    noteLink(LINK_ID, { alert: { preset: 'important', endpoint: TEST_PUSH_ENDPOINT } });
    const user = userEvent.setup();
    const { unmount } = open({ everyParcel: true });
    const every = screen.getByRole('switch', { name: /^For every parcel in this browser/ });
    expect(every).toHaveAttribute('aria-checked', 'false');
    await user.click(every);
    expect(every).toHaveAttribute('aria-checked', 'true');
    expect(alertsForAll()).toBe('important');
    // What this parcel announces is what every parcel does.
    await user.click(preset('Delivery day only'));
    await waitFor(() => expect(alertsForAll()).toBe('delivery'));

    await user.click(screen.getByRole('button', { name: 'Turn off' }));
    expect(await screen.findByRole('button', { name: 'Turn on' })).toBeVisible();
    expect(linkNote(LINK_ID).muted).toBe(true);
    expect(alertsForAll()).toBe('delivery');
    await user.click(screen.getByRole('button', { name: 'Turn on' }));
    await waitFor(() => expect(linkNote(LINK_ID).alert).toBeDefined());
    expect(linkNote(LINK_ID).muted).toBeUndefined();
    unmount();

    // Someone signed in, and the sample, have no such switch.
    open();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });

  it('keeps the alert on, and says so, when it cannot be turned off', async () => {
    stubAlertBrowser({ permission: 'granted', existing: true });
    noteLink(LINK_ID, { alert: { preset: 'important', endpoint: TEST_PUSH_ENDPOINT } });
    mocks.remove.mockRejectedValueOnce(new ParcelLinkError('server'));
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole('button', { name: 'Turn off' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t update notification settings. Try again.');
    expect(screen.getByText('Notifications are on in this browser')).toBeVisible();
    expect(mocks.track).toHaveBeenCalledWith('parcel-link-alerts-off', 'error');
  });

  it('forgets an alert the browser no longer has, and offers to turn it on again', async () => {
    stubAlertBrowser({ permission: 'granted' });
    noteLink(LINK_ID, { alert: { preset: 'important', endpoint: TEST_PUSH_ENDPOINT } });
    open();
    expect(await screen.findByRole('button', { name: 'Turn on' })).toBeVisible();
    expect(linkNote(LINK_ID).alert).toBeUndefined();
  });

  it('says what to do when the browser refuses, and when the prompt is closed without an answer', async () => {
    const refused = stubAlertBrowser({ answer: 'denied' });
    const user = userEvent.setup();
    const first = open();
    await user.click(screen.getByRole('button', { name: 'Turn on' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Notifications are blocked for this site. Allow them in your browser’s site settings, then choose Turn on again.');
    // Blocked now: the way is no longer offered, and the calendar is what remains.
    expect(way(/^Notifications in this browser/)).toBeDisabled();
    expect(way(/^Add the delivery window to my calendar/)).toBeChecked();
    expect(screen.queryByRole('group', { name: 'Tell me about' })).toBeNull();
    expect(mocks.set).not.toHaveBeenCalled();
    expect(mocks.track).toHaveBeenCalledExactlyOnceWith('parcel-link-alerts', 'error', undefined, 'blocked');
    expect(refused.pushManager.subscribe).not.toHaveBeenCalled();
    first.unmount();

    mocks.track.mockReset();
    stubAlertBrowser({ answer: 'default' });
    open();
    await user.click(screen.getByRole('button', { name: 'Turn on' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('The browser didn’t get a yes. Choose Turn on to be asked again.');
    expect(screen.getByRole('button', { name: 'Turn on' })).toBeEnabled();
    expect(mocks.track).toHaveBeenCalledExactlyOnceWith('parcel-link-alerts', 'error', undefined, 'dismissed');
  });

  it('says where Edge put its question, and turns the alert on once it is answered there', async () => {
    stubAlertBrowser({ answer: 'default', userAgent: DESKTOP_EDGE });
    const bell = stubBell();
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole('button', { name: 'Turn on' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Click the bell at the left of the address bar: Edge put its question there.');
    expect(mocks.track.mock.calls).toEqual([['parcel-link-alerts', 'error', undefined, 'silent'], ['notifications-silent-shown', undefined, 'page']]);
    await bell.answer('granted');
    expect(await screen.findByText('Notifications are on in this browser')).toBeVisible();
    expect(mocks.set).toHaveBeenCalledTimes(1);
    expect(mocks.track).toHaveBeenLastCalledWith('notifications-silent-allowed', 'success', 'page');
  });

  it('opens on plain guidance where notifications are blocked, missing, or not sent by this server', () => {
    stubAlertBrowser({ permission: 'denied' });
    const blocked = open();
    expect(way(/^Notifications in this browser/)).toBeDisabled();
    expect(screen.getByText('Notifications are blocked for this site. Allow them in your browser’s site settings, then choose Turn on again.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Add to calendar' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Turn on' })).toBeNull();
    blocked.unmount();

    vi.stubGlobal('Notification', undefined);
    const missing = open();
    expect(screen.getByText('This browser can’t show notifications.')).toBeVisible();
    missing.unmount();

    stubAlertBrowser();
    open({ alerts: { available: false, vapidPublicKey: null }, calendar: null });
    expect(screen.getByText('Notifications are temporarily unavailable. Try again later.')).toBeVisible();
    // Nothing can be done here: no button pretends otherwise.
    expect(screen.queryByRole('button', { name: 'Turn on' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Add to calendar' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeVisible();
  });

  it('stays at work while a first visit still installs the service worker, then turns them on', async () => {
    const { install } = stubAlertBrowser({ installing: true });
    await registerPwaServiceWorker();
    open();
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: 'Turn on' }));
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    vi.useRealTimers();
    expect(screen.getByRole('button', { name: 'Enabling…' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByRole('alert')).toBeNull();
    await act(async () => install('activated'));
    expect(await screen.findByText('Notifications are on in this browser')).toBeVisible();
    expect(mocks.track).toHaveBeenCalledExactlyOnceWith('parcel-link-alerts', 'success');
  });

  it('asks to try again when the service worker could not be installed, and never says the browser can’t', async () => {
    const { install } = stubAlertBrowser({ installing: true });
    await registerPwaServiceWorker();
    open();
    await userEvent.click(screen.getByRole('button', { name: 'Turn on' }));
    await act(async () => install('redundant'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t turn on notifications. Check your connection and try again.');
    expect(screen.getByRole('button', { name: 'Turn on' })).toBeEnabled();
    expect(mocks.track).toHaveBeenCalledExactlyOnceWith('parcel-link-alerts', 'error', undefined, 'worker');
  });

  it.each([
    [new ParcelLinkError('full'), 'Peek already notifies as many browsers as it can for this parcel.'],
    [new ParcelLinkError('unconfigured'), 'Notifications are temporarily unavailable. Try again later.'],
    [new ParcelLinkError('stopped'), 'This parcel isn’t shared any more'],
    [new ParcelLinkError('unavailable'), 'This parcel has been forgotten'],
    [new ParcelLinkError('server'), 'Couldn’t turn on notifications. Check your connection and try again.'],
  ])('says why the server refused: %s', async (refusal, message) => {
    const { subscription } = stubAlertBrowser();
    mocks.set.mockRejectedValueOnce(refusal);
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole('button', { name: 'Turn on' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(screen.getByRole('button', { name: 'Turn on' })).toBeEnabled();
    expect(linkNote(LINK_ID).alert).toBeUndefined();
    // The subscription made for this alert alone is dropped again.
    expect(subscription.unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('adds the delivery window to the calendar instead, and says when the file could not be made', async () => {
    stubAlertBrowser();
    const user = userEvent.setup();
    const { onCalendar } = open();
    await user.click(way(/^Add the delivery window to my calendar/));
    expect(screen.queryByRole('group', { name: 'Tell me about' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Add to calendar' }));
    expect(onCalendar).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Calendar file ready');
    expect(mocks.track).toHaveBeenCalledWith('parcel-link-calendar', 'success');
    onCalendar.mockReturnValueOnce(false);
    await user.click(screen.getByRole('button', { name: 'Add to calendar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t make the calendar file. Try again.');
    expect(mocks.track).toHaveBeenCalledWith('parcel-link-calendar', 'error');
  });

  it('offers no calendar without an estimate', () => {
    stubAlertBrowser();
    open({ calendar: null });
    expect(screen.queryByRole('radio', { name: /calendar/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Turn on' })).toBeVisible();
  });

  it('invites a visitor to sign in for what an account does, and promises no email', async () => {
    stubAlertBrowser();
    const user = userEvent.setup();
    const { onSignIn, onClose, unmount } = open();
    expect(screen.getByText('Notifications on all your devices')).toBeVisible();
    expect(screen.getByText('Sign in, and this parcel joins your deliveries, with notifications wherever you turn them on.')).toBeVisible();
    expect(document.body).not.toHaveTextContent(/e-?mail/i);
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSignIn).toHaveBeenCalledExactlyOnceWith(false);
    unmount();
    // Someone signed in already has an account.
    open({ onSignIn: undefined });
    expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull();
  });

  it('says what signing in adds where the server emails accounts: an email when the parcel arrives', async () => {
    stubAlertBrowser();
    const user = userEvent.setup();
    const { onSignIn, onClose, unmount } = open({ alerts: { ...SERVER, email: true } });
    expect(screen.getByText('An email when it arrives')).toBeVisible();
    expect(screen.getByText('Sign in, and Peek writes to the address you sign in with.')).toBeVisible();
    expect(screen.queryByText('Notifications on all your devices')).toBeNull();
    // The browser's own alerts are offered as before.
    expect(way(/^Notifications in this browser/)).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    // The email is what they signed in for.
    expect(onSignIn).toHaveBeenCalledExactlyOnceWith(true);
    unmount();
    // Someone signed in is not asked to.
    open({ alerts: { ...SERVER, email: true }, onSignIn: undefined });
    expect(document.body).not.toHaveTextContent(/e-?mail/i);
  });

  it('keeps saying it once this browser’s alerts are on', () => {
    stubAlertBrowser({ permission: 'granted', existing: true });
    noteLink(LINK_ID, { alert: { preset: 'important', endpoint: TEST_PUSH_ENDPOINT } });
    open({ alerts: { ...SERVER, email: true } });
    expect(screen.getByText('Notifications are on in this browser')).toBeVisible();
    expect(screen.getByText('An email when it arrives')).toBeVisible();
  });

  it('shows an iPhone outside its Home Screen app the steps there instead of a button that cannot work', async () => {
    const { requestPermission } = stubAlertBrowser({ userAgent: IPHONE_SAFARI });
    const user = userEvent.setup();
    const { onCalendar, onSignIn } = open();
    const sheet = screen.getByRole('dialog', { name: 'Notifications on iPhone' });
    expect(within(sheet).getByText('iPhone only sends notifications from sites on your Home Screen.')).toBeVisible();
    expect(within(sheet).getAllByRole('listitem').map((step) => step.textContent))
      .toEqual(['1Open your browser’s Share menu', '2Choose Add to Home Screen', '3Open Peek from your Home Screen and tap Notify me']);
    expect(screen.queryByRole('button', { name: 'Turn on' })).toBeNull();
    expect(screen.queryByRole('radio')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Or add to calendar' }));
    expect(onCalendar).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Sign in for notifications on all your devices' }));
    expect(onSignIn).toHaveBeenCalledExactlyOnceWith(false);
    expect(requestPermission).not.toHaveBeenCalled();
  });

  it('offers that iPhone the email first where the server emails accounts: it needs no Home Screen', async () => {
    stubAlertBrowser({ userAgent: IPHONE_SAFARI });
    const user = userEvent.setup();
    const { onSignIn, onClose, unmount } = open({ alerts: { ...SERVER, email: true } });
    const sheet = screen.getByRole('dialog', { name: 'Notifications on iPhone' });
    const after = (first: Element, second: Element) => first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING;
    const email = within(sheet).getByText('An email when it arrives');
    const safari = within(sheet).getByText('iPhone only sends notifications from sites on your Home Screen.');
    expect(within(sheet).getByText('Sign in, and Peek writes to the address you sign in with.')).toBeVisible();
    expect(after(email, safari)).toBeTruthy();
    expect(after(safari, within(sheet).getByRole('list'))).toBeTruthy();
    expect(within(sheet).getAllByRole('listitem')).toHaveLength(3);
    // The row stands in for the plain sign-in button; the calendar stays.
    expect(screen.queryByRole('button', { name: 'Sign in for notifications on all your devices' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Or add to calendar' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSignIn).toHaveBeenCalledExactlyOnceWith(true);
    unmount();
    // Someone signed in gets the steps alone.
    open({ alerts: { ...SERVER, email: true }, onSignIn: undefined, calendar: null });
    expect(screen.getByText('iPhone only sends notifications from sites on your Home Screen.')).toBeVisible();
    expect(document.body).not.toHaveTextContent(/e-?mail/i);
    expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual(['Close']);
  });

  it('starts Safari 27 from the page menu of its address bar, drawn with the site’s address', () => {
    stubAlertBrowser({ userAgent: IPHONE_SAFARI_27 });
    open();
    const steps = within(screen.getByRole('dialog', { name: 'Notifications on iPhone' })).getAllByRole('listitem');
    expect(steps.map((step) => step.textContent)).toEqual([
      `1Tap Page Menu in Safari’s address bar${window.location.hostname}`,
      '2Tap Share',
      '3Tap View More, then Add to Home Screen',
      '4Open Peek from your Home Screen and tap Notify me',
    ]);
    // The drawing repeats what the sentence says, so it is kept from screen readers.
    expect(within(steps[0]).getByText(window.location.hostname).closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('starts Chrome from the Share button of its address bar, and names no Safari there', () => {
    stubAlertBrowser({ userAgent: IPHONE_CHROME });
    open();
    const sheet = screen.getByRole('dialog', { name: 'Notifications on iPhone' });
    expect(within(sheet).getByText('iPhone only sends notifications from sites on your Home Screen.')).toBeVisible();
    expect(within(sheet).getAllByRole('listitem').map((step) => step.textContent))
      .toEqual(['1Tap Share in the address bar', '2Choose Add to Home Screen', '3Open Peek from your Home Screen and tap Notify me']);
    expect(sheet).not.toHaveTextContent(/Safari/);
  });

  describe('where the iPhone app notifies for a link', () => {
    const APP: ParcelAlerts = { ...SERVER, email: true, app: true, appOrigin: 'https://old.example' };
    // A link followed in a test would leave the page.
    const stay = (event: Event) => event.preventDefault();
    beforeEach(() => document.addEventListener('click', stay, true));
    afterEach(() => {
      document.removeEventListener('click', stay, true);
      localStorage.clear();
    });

    it('offers the app first, then the email, and folds the Home Screen steps into a line', async () => {
      stubAlertBrowser({ userAgent: IPHONE_SAFARI });
      const user = userEvent.setup();
      open({ alerts: APP });
      const sheet = screen.getByRole('dialog', { name: 'Notifications on iPhone' });
      const after = (first: Element, second: Element) => first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING;
      const app = within(sheet).getByText('Notifications in the Peek app');
      expect(within(sheet).getByText('No account needed. This parcel comes along.')).toBeVisible();
      expect(after(app, within(sheet).getByText('An email when it arrives'))).toBeTruthy();
      expect(within(sheet).queryByText('iPhone only sends notifications from sites on your Home Screen.')).toBeNull();
      expect(within(sheet).getByText('Or, without the app, put Peek on your Home Screen.')).toBeVisible();
      expect(within(sheet).queryByRole('list')).toBeNull();
      await user.click(within(sheet).getByRole('button', { name: 'Show the steps' }));
      expect(within(sheet).getAllByRole('listitem')).toHaveLength(3);
      expect(within(sheet).queryByRole('button', { name: 'Show the steps' })).toBeNull();
      expect(screen.getByRole('button', { name: 'Or add to calendar' })).toBeVisible();
      // Counted once as it shows, whatever is opened in the sheet after.
      expect(mocks.track.mock.calls).toEqual([['parcel-link-app-shown']]);
    });

    it('offers the app from the answer the server sends for the link', () => {
      stubAlertBrowser({ userAgent: IPHONE_SAFARI });
      const answer = contractFixture.publicParcel as ApiPublicParcelResponse;
      open({ alerts: parcelLinkView({ ...answer, link: { ...answer.link, alerts: APP } }).link.alerts });
      expect(screen.getByText('Notifications in the Peek app')).toBeVisible();
      expect(screen.getByRole('link', { name: 'Get' })).toHaveAttribute('href', expect.stringContaining('ct=web-notify'));
    });

    it('offers no app on a site with none on the App Store, whatever the server says', () => {
      stubAlertBrowser({ userAgent: IPHONE_SAFARI });
      render(<AlertsSheet linkId={LINK_ID} ownerKey={null} alerts={APP} initialPreset="important" calendar={WINDOW} onCalendar={vi.fn(() => true)} onSignIn={vi.fn()} onClose={vi.fn()} />);
      const sheet = screen.getByRole('dialog', { name: 'Notifications on iPhone' });
      expect(within(sheet).queryByText('Notifications in the Peek app')).toBeNull();
      expect(within(sheet).queryByRole('link', { name: 'Get' })).toBeNull();
      expect(within(sheet).getByText('An email when it arrives')).toBeVisible();
      expect(within(sheet).getAllByRole('listitem')).toHaveLength(3);
    });

    it('neither offers nor opens the app while the site holds it back from iPhones and iPads', () => {
      stubAlertBrowser({ userAgent: IPHONE_SAFARI });
      // Even where this browser went for the app before.
      localStorage.setItem('peek.appStoreVisited', '1');
      render(<SiteProvider site={{ ...PEEK_SITE, appStoreHeldBack: true }}>
        <AlertsSheet linkId={LINK_ID} ownerKey={OWNER_KEY} alerts={APP} initialPreset="important" calendar={WINDOW} onCalendar={vi.fn(() => true)} onSignIn={vi.fn()} onClose={vi.fn()} />
      </SiteProvider>);
      const sheet = screen.getByRole('dialog', { name: 'Notifications on iPhone' });
      expect(within(sheet).queryByText('Notifications in the Peek app')).toBeNull();
      expect(within(sheet).queryByRole('link', { name: /^(Get|Open)$/ })).toBeNull();
      expect(mocks.track).not.toHaveBeenCalled();
      expect(within(sheet).getByText('An email when it arrives')).toBeVisible();
      expect(within(sheet).getAllByRole('listitem')).toHaveLength(3);
    });

    it('goes to the App Store first, then opens the parcel in the app with its owner key and name', async () => {
      stubAlertBrowser({ userAgent: IPHONE_SAFARI });
      const user = userEvent.setup();
      const { unmount } = open({ alerts: APP, ownerKey: OWNER_KEY, name: 'Boots' });
      const get = screen.getByRole('link', { name: 'Get' });
      expect(get).toHaveAttribute('href', expect.stringContaining('ct=web-notify'));
      await user.click(get);
      expect(mocks.track).toHaveBeenCalledWith('parcel-link-app-get');
      const appLink = screen.getByRole('link', { name: 'Open' });
      expect(appLink).toHaveAttribute('href', `https://old.example/p/${LINK_ID}#k=${OWNER_KEY}&n=Boots`);
      await user.click(appLink);
      expect(mocks.track).toHaveBeenCalledWith('parcel-link-app-open');
      unmount();
      // This browser remembers it went for the app; a viewer's link carries no key.
      open({ alerts: { ...APP, appOrigin: null } });
      expect(screen.getByRole('link', { name: 'Open' })).toHaveAttribute('href', `peekdeliverytracker://p/${LINK_ID}`);
    });

    it('keeps the way to Safari in an app’s own browser, after the app', () => {
      stubAlertBrowser({ userAgent: IPHONE_LINKEDIN });
      open({ alerts: { ...APP, email: false } });
      const sheet = screen.getByRole('dialog', { name: 'Notifications on iPhone' });
      expect(within(sheet).getByText('Notifications in the Peek app').compareDocumentPosition(within(sheet).getByText('Notifications need Safari.'))
        & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(within(sheet).queryByText('Or, without the app, put Peek on your Home Screen.')).toBeNull();
    });
  });

  describe('in an app’s own browser, which has no way to the Home Screen', () => {
    // A link followed in a test would leave the page.
    const stay = (event: Event) => event.preventDefault();
    let writeText: ReturnType<typeof vi.fn>;
    beforeEach(() => {
      document.addEventListener('click', stay, true);
      writeText = vi.fn(async () => undefined);
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    });
    afterEach(() => {
      document.removeEventListener('click', stay, true);
      Reflect.deleteProperty(navigator, 'clipboard');
      vi.useRealTimers();
    });

    it('says notifications need Safari and opens the page there, in place of the steps', () => {
      const { requestPermission } = stubAlertBrowser({ userAgent: IPHONE_LINKEDIN });
      const { onCalendar, onSignIn } = open();
      const sheet = screen.getByRole('dialog', { name: 'Notifications on iPhone' });
      expect(within(sheet).getByText('Notifications need Safari.')).toBeVisible();
      expect(within(sheet).queryByText('iPhone only sends notifications from sites on your Home Screen.')).toBeNull();
      expect(within(sheet).queryByRole('list')).toBeNull();
      const safari = within(sheet).getByRole('link', { name: 'Open in Safari' });
      expect(safari).toHaveAttribute('href', `x-safari-${window.location.href}`);
      vi.useFakeTimers();
      fireEvent.click(safari);
      expect(mocks.track).toHaveBeenCalledExactlyOnceWith('safari-open', 'started');
      // Safari came up: this app went to the background, and nothing changes here.
      fireEvent.blur(window);
      act(() => { vi.advanceTimersByTime(5_000); });
      expect(within(sheet).getByRole('link', { name: 'Open in Safari' })).toBeVisible();
      expect(mocks.track).toHaveBeenCalledTimes(1);
      // The email and the calendar stay.
      fireEvent.click(screen.getByRole('button', { name: 'Or add to calendar' }));
      expect(onCalendar).toHaveBeenCalledTimes(1);
      fireEvent.click(screen.getByRole('button', { name: 'Sign in for notifications on all your devices' }));
      expect(onSignIn).toHaveBeenCalledExactlyOnceWith(false);
      expect(requestPermission).not.toHaveBeenCalled();
    });

    it('offers the link to copy when the page is still in sight after the tap', async () => {
      stubAlertBrowser({ userAgent: IPHONE_LINKEDIN });
      open();
      vi.useFakeTimers();
      fireEvent.click(screen.getByRole('link', { name: 'Open in Safari' }));
      act(() => { vi.advanceTimersByTime(2_000); });
      expect(screen.getByRole('link', { name: 'Open in Safari' })).toBeVisible();
      act(() => { vi.advanceTimersByTime(1_000); });
      expect(mocks.track).toHaveBeenLastCalledWith('safari-open', 'error');
      expect(screen.queryByRole('link', { name: 'Open in Safari' })).toBeNull();
      vi.useRealTimers();
      fireEvent.click(screen.getByRole('button', { name: 'Copy link' }));
      expect(await screen.findByText('Link copied. Paste it in Safari.')).toBeVisible();
      expect(writeText).toHaveBeenCalledExactlyOnceWith(window.location.href);
      expect(mocks.track).toHaveBeenLastCalledWith('safari-link-copy', 'success');
    });

    it('opens a window for Safari in Facebook, which follows no link there', () => {
      stubAlertBrowser({ userAgent: IPHONE_FACEBOOK });
      const opened = vi.spyOn(window, 'open').mockReturnValue(null);
      open();
      const safari = screen.getByRole('link', { name: 'Open in Safari' });
      // The sheet itself keeps the link from being followed.
      document.removeEventListener('click', stay, true);
      expect(fireEvent.click(safari)).toBe(false);
      expect(opened).toHaveBeenCalledExactlyOnceWith(`x-safari-${window.location.href}`, '_blank');
    });

    it('offers the link to copy at once in an app that lets no page out, and says where else to look when it cannot', async () => {
      stubAlertBrowser({ userAgent: IPHONE_X });
      writeText.mockRejectedValue(new DOMException('Not allowed', 'NotAllowedError'));
      open();
      expect(screen.queryByRole('link', { name: 'Open in Safari' })).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Copy link' }));
      expect(await screen.findByText('Open this page in Safari from the app’s menu.')).toBeVisible();
      expect(mocks.track).toHaveBeenCalledExactlyOnceWith('safari-link-copy', 'error');
    });

    it('still offers the email first, then Safari', () => {
      stubAlertBrowser({ userAgent: IPHONE_LINKEDIN });
      open({ alerts: { ...SERVER, email: true } });
      const sheet = screen.getByRole('dialog', { name: 'Notifications on iPhone' });
      const email = within(sheet).getByText('An email when it arrives');
      expect(email.compareDocumentPosition(within(sheet).getByText('Notifications need Safari.')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(within(sheet).queryByText('iPhone only sends notifications from sites on your Home Screen.')).toBeNull();
      expect(within(sheet).getByRole('link', { name: 'Open in Safari' })).toBeVisible();
    });
  });

  it('in the demo says that nothing is sent, before and after turning on', async () => {
    const { pushManager } = stubAlertBrowser();
    const user = userEvent.setup();
    open({ alerts: { available: true, vapidPublicKey: null } });
    expect(screen.getByText('This is the demo: nothing is sent.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Turn on' }));
    expect(await screen.findByText('Notifications are on in this browser')).toBeVisible();
    expect(screen.getByText('This is the demo: nothing is sent.')).toBeVisible();
    expect(pushManager.subscribe).not.toHaveBeenCalled();
    expect(linkNote(LINK_ID).alert!.endpoint).toMatch(/^demo:/);
  });

  it('starts from the preset the page proposes, and closes on Escape', async () => {
    stubAlertBrowser();
    const user = userEvent.setup();
    const { onClose } = open({ initialPreset: 'all' });
    expect(preset('Every scan')).toHaveAttribute('aria-pressed', 'true');
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
