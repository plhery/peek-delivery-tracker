import { act, render, screen, waitFor, within } from '@testing-library/react';
import { renderOnPeek } from '../test/site';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import {
  disablePushNotifications,
  enablePushNotifications,
  getNotificationPreferences,
  inspectPushState,
  PushSetupError,
  saveNotificationPreferences,
} from '../lib/pushNotifications';
import { NotificationControl } from './NotificationControl';
import { notificationInvitationDismissed } from '../lib/notificationInvitation';
import { SilentRequestError } from '../lib/silentRequest';
import { IPHONE_LINKEDIN, IPHONE_SAFARI_27, restoreAlertBrowser, stubBell } from '../test/alertBrowser';

const mocks = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: mocks.track }));

vi.mock('../lib/pushNotifications', async (original) => ({
  ...await original<typeof import('../lib/pushNotifications')>(),
  inspectPushState: vi.fn(),
  enablePushNotifications: vi.fn(),
  disablePushNotifications: vi.fn(),
  getNotificationPreferences: vi.fn(),
  saveNotificationPreferences: vi.fn(),
}));

let agent: MockInstance | undefined;
function browse(userAgent: string) {
  agent = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
}
// A link followed in a test would leave the page.
const stay = (event: Event) => event.preventDefault();

afterEach(() => {
  agent?.mockRestore();
  agent = undefined;
  document.removeEventListener('click', stay, true);
});

beforeEach(() => {
  mocks.track.mockReset();
  vi.mocked(inspectPushState).mockReset();
  vi.mocked(enablePushNotifications).mockReset();
  vi.mocked(disablePushNotifications).mockReset();
  vi.mocked(getNotificationPreferences).mockReset().mockResolvedValue({
    enabledStages: ['out_for_delivery', 'delivered'],
    quietHoursStart: null,
    quietHoursEnd: null,
    timezone: 'Europe/Zurich',
  });
  vi.mocked(saveNotificationPreferences).mockReset().mockImplementation(
    async (preferences) => ({ enabledStages: ['delivered'], quietHoursStart: null, quietHoursEnd: null, timezone: 'Europe/Zurich', ...preferences }),
  );
});

describe('NotificationControl', () => {
  it('enables alerts and shows the configured cadence', async () => {
    vi.mocked(inspectPushState).mockResolvedValue({ kind: 'prompt', publicKey: 'public' });
    vi.mocked(enablePushNotifications).mockResolvedValue(true);
    const apiAuth = {
      userId: 'user-1',
      getAccessToken: vi.fn().mockResolvedValue('token'),
    };
    const user = userEvent.setup();
    renderOnPeek(<NotificationControl apiAuth={apiAuth} />);

    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(await screen.findByText(/hourly, day and night, up to every 10 minutes/i)).toBeInTheDocument();
    await user.click(screen.getByRole('switch', { name: 'Notifications' }));
    expect(inspectPushState).toHaveBeenCalledWith(apiAuth);
    expect(enablePushNotifications).toHaveBeenCalledWith('public', apiAuth, 'en');
    expect(await screen.findByText("You’re all set for parcel updates")).toBeInTheDocument();
    expect(notificationInvitationDismissed(apiAuth.userId)).toBe(true);
  });

  it('says it is at work while Peek installs, then what to do if the browser could not', async () => {
    // The line that lost the installation fails the look after it too.
    vi.mocked(inspectPushState).mockResolvedValueOnce({ kind: 'prompt', publicKey: 'public' }).mockRejectedValue(new Error('offline'));
    let fail!: (reason: Error) => void;
    vi.mocked(enablePushNotifications).mockImplementation(() => new Promise((_resolve, reject) => { fail = reject; }));
    const user = userEvent.setup();
    renderOnPeek(<NotificationControl />);
    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    await user.click(await screen.findByRole('switch', { name: 'Notifications' }));
    expect(screen.getByText('Enabling…')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'Notifications' })).toBeDisabled();
    expect(screen.queryByRole('alert')).toBeNull();
    await act(async () => fail(new Error('This browser could not install Peek')));
    expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t turn on notifications. Check your connection and try again.');
    expect(screen.queryByText('Enabling…')).toBeNull();
    expect(screen.getByRole('switch', { name: 'Notifications' })).toBeEnabled();
  });

  it('turns alerts off for only this device', async () => {
    vi.mocked(inspectPushState)
      .mockResolvedValueOnce({ kind: 'enabled', publicKey: 'public' })
      .mockResolvedValueOnce({ kind: 'prompt', publicKey: 'public' });
    vi.mocked(disablePushNotifications).mockResolvedValue();
    const user = userEvent.setup();
    renderOnPeek(<NotificationControl />);
    await user.click(await screen.findByRole('button', { name: 'Notifications enabled' }));
    await user.click(screen.getByRole('switch', { name: 'Notifications' }));
    expect(disablePushNotifications).toHaveBeenCalled();
    expect(await screen.findByText(/Know when your parcel needs you/i)).toBeInTheDocument();
  });

  it('remembers an explicit switch-off even if server cleanup fails', async () => {
    vi.mocked(inspectPushState).mockResolvedValue({ kind: 'enabled', publicKey: 'public' });
    vi.mocked(disablePushNotifications).mockRejectedValue(new Error('offline'));
    const apiAuth = { userId: 'user-1', getAccessToken: vi.fn() };
    const user = userEvent.setup();
    renderOnPeek(<NotificationControl apiAuth={apiAuth} />);
    await user.click(await screen.findByRole('button', { name: 'Notifications enabled' }));
    await user.click(screen.getByRole('switch', { name: 'Notifications' }));
    expect(notificationInvitationDismissed(apiAuth.userId)).toBe(true);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('says a browser without notifications can’t show them, and offers the app on whichever phone', async () => {
    vi.mocked(inspectPushState).mockResolvedValue({ kind: 'unsupported' });
    const user = userEvent.setup();
    renderOnPeek(<NotificationControl />);
    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(await screen.findByText('This browser can’t show notifications. Try another browser, or the Peek app on your phone.')).toBeInTheDocument();
    expect(screen.queryByText('Notifications in the Peek app')).toBeNull();
    expect(screen.queryByRole('switch', { name: 'Notifications' })).toBeNull();
    const sheet = screen.getByRole('dialog', { name: 'Notifications' });
    expect(sheet.querySelector('.notification-app-qr img')).toHaveAttribute('src', '/settings/app-qr.svg');
    document.addEventListener('click', stay, true);
    await user.click(within(sheet).getByRole('link', { name: 'Get' }));
    expect(within(sheet).getByRole('link', { name: 'Get' })).toHaveAttribute('href', '/app?utm_source=settings');
    expect(mocks.track).toHaveBeenCalledWith('notifications-app-get');
  });

  it('offers no app on a site with none, and gives the Home Screen steps where notifications need them', async () => {
    browse(IPHONE_SAFARI_27);
    vi.mocked(inspectPushState).mockResolvedValue({ kind: 'install' });
    const user = userEvent.setup();
    const { unmount } = render(<NotificationControl />);
    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    const sheet = screen.getByRole('dialog', { name: 'Notifications' });
    expect(await within(sheet).findByText('Open Peek from your Home Screen and turn on notifications')).toBeVisible();
    expect(within(sheet).queryByText('Notifications in the Peek app')).toBeNull();
    expect(within(sheet).queryByRole('link', { name: 'Get' })).toBeNull();
    expect(sheet.querySelector('.notification-app-qr, .notification-app-offer')).toBeNull();
    unmount();

    vi.mocked(inspectPushState).mockResolvedValue({ kind: 'prompt', publicKey: 'public' });
    render(<NotificationControl />);
    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    const again = screen.getByRole('dialog', { name: 'Notifications' });
    expect(await within(again).findByRole('switch', { name: 'Notifications' })).toBeVisible();
    expect(within(again).queryByText('On your phone too')).toBeNull();
    expect(again.querySelector('img[src="/settings/app-qr.svg"]')).toBeNull();
  });

  describe('in Safari on an iPhone or iPad, outside the Home Screen', () => {
    const apiAuth = { userId: 'user-1', getAccessToken: vi.fn().mockResolvedValue('token') };
    async function open() {
      vi.mocked(inspectPushState).mockResolvedValue({ kind: 'install' });
      const user = userEvent.setup();
      renderOnPeek(<NotificationControl apiAuth={apiAuth} />);
      await user.click(screen.getByRole('button', { name: 'Notifications' }));
      const sheet = screen.getByRole('dialog', { name: 'Notifications' });
      await within(sheet).findByText('Notifications in the Peek app');
      return { user, sheet };
    }

    it('offers the Peek app signed in to the account, then the Home Screen with its steps a tap away', async () => {
      browse(IPHONE_SAFARI_27);
      const { user, sheet } = await open();
      expect(within(sheet).getByText('Know when your parcel needs you')).toBeVisible();
      expect(within(sheet).queryByText(/add Peek to your Home Screen, then open it there/)).toBeNull();
      expect(within(sheet).getByText('Sign in with this account. Your parcels come along.')).toBeVisible();
      expect(within(sheet).queryByRole('switch', { name: 'Notifications' })).toBeNull();
      expect(sheet.querySelector('.notification-app-qr, .notification-app-offer')).toBeNull();
      // The choices still show, for every device of the account.
      expect(await within(sheet).findByRole('group', { name: 'Which updates? On all your devices' })).toBeVisible();

      const get = within(sheet).getByRole('link', { name: 'Get' });
      expect(new URL(get.getAttribute('href')!).searchParams.get('ct')).toBe('web-settings');
      document.addEventListener('click', stay, true);
      await user.click(get);
      expect(mocks.track).toHaveBeenCalledWith('notifications-app-get');

      expect(within(sheet).getByText('Or put Peek on your Home Screen.')).toBeVisible();
      expect(within(sheet).queryByRole('list')).toBeNull();
      await user.click(within(sheet).getByRole('button', { name: 'Show the steps' }));
      expect(within(sheet).getAllByRole('listitem')).toHaveLength(4);
      expect(within(sheet).getByText('Open Peek from your Home Screen and turn on notifications')).toBeVisible();
      expect(within(sheet).queryByRole('button', { name: 'Show the steps' })).toBeNull();
    });

    it('keeps the way to Safari in an app’s own browser, after the app', async () => {
      browse(IPHONE_LINKEDIN);
      const { sheet } = await open();
      expect(within(sheet).getByText('Notifications in the Peek app').compareDocumentPosition(within(sheet).getByText('Notifications need Safari.'))
        & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(within(sheet).queryByText('Or put Peek on your Home Screen.')).toBeNull();
    });
  });

  it.each(['prompt', 'enabled'] as const)('when %s, says the choices are for every device and offers the app on either phone under the switch', async (kind) => {
    vi.mocked(inspectPushState).mockResolvedValue({ kind, publicKey: 'public' });
    const apiAuth = { userId: 'user-1', getAccessToken: vi.fn().mockResolvedValue('token') };
    const user = userEvent.setup();
    renderOnPeek(<NotificationControl apiAuth={apiAuth} />);
    await user.click(await screen.findByRole('button', { name: kind === 'enabled' ? 'Notifications enabled' : 'Notifications' }));
    expect(await screen.findByRole('group', { name: 'Which updates? On all your devices' })).toBeVisible();
    // Both are drawn here; the stylesheet shows the code on a computer, as the landing's, and the row anywhere else.
    const [code, row] = screen.getAllByText('On your phone too').map((title) => title.closest('.notification-app-qr, .notification-app-offer'));
    expect(code).toHaveClass('notification-app-qr');
    expect(code?.querySelector('img')).toHaveAttribute('src', '/settings/app-qr.svg');
    expect(within(code as HTMLElement).getByText('Get the Peek app and sign in with this account.')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'Notifications' }).closest('.settings-device-control')?.nextElementSibling).toBe(code);
    // `/app` sends an iPhone or an iPad to the App Store and an Android phone to the Android app's steps.
    expect(row).toHaveClass('notification-app-offer');
    expect(code?.nextElementSibling).toBe(row);
    document.addEventListener('click', stay, true);
    await user.click(within(row as HTMLElement).getByRole('link', { name: 'Get' }));
    expect(within(row as HTMLElement).getByRole('link', { name: 'Get' })).toHaveAttribute('href', '/app?utm_source=settings');
    expect(mocks.track).toHaveBeenCalledWith('notifications-app-get');
    expect(screen.queryByText('Notifications in the Peek app')).toBeNull();
  });

  it('saves event presets and clears the retired quiet hours', async () => {
    vi.mocked(getNotificationPreferences).mockResolvedValue({
      enabledStages: ['out_for_delivery', 'delivered'], quietHoursStart: '22:00', quietHoursEnd: '08:00', timezone: 'Europe/Zurich',
    });
    vi.mocked(inspectPushState).mockResolvedValue({ kind: 'enabled', publicKey: 'public' });
    const apiAuth = {
      userId: 'user-1',
      getAccessToken: vi.fn().mockResolvedValue('token'),
    };
    const user = userEvent.setup();
    renderOnPeek(<NotificationControl apiAuth={apiAuth} />);

    await user.click(await screen.findByRole('button', { name: 'Notifications enabled' }));
    await user.click(await screen.findByRole('radio', { name: /important steps/i }));
    expect(screen.queryByRole('checkbox', { name: /quiet hours/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save preferences' }));

    expect(saveNotificationPreferences).toHaveBeenCalledWith({
      enabledStages: [
        'customs', 'exception', 'out_for_delivery', 'failed_attempt', 'ready_for_pickup',
        'delivered', 'returned',
      ],
      quietHoursStart: null,
      quietHoursEnd: null,
    }, apiAuth);
    expect(await screen.findByText('Preferences saved')).toBeInTheDocument();
  });

  it('says “Preferences saved” of the choice that was saved alone, and opens again on it', async () => {
    vi.mocked(inspectPushState).mockResolvedValue({ kind: 'enabled', publicKey: 'public' });
    const apiAuth = { userId: 'user-1', getAccessToken: vi.fn().mockResolvedValue('token') };
    const user = userEvent.setup();
    renderOnPeek(<NotificationControl apiAuth={apiAuth} />);
    await user.click(await screen.findByRole('button', { name: 'Notifications enabled' }));
    await user.click(await screen.findByRole('radio', { name: /important steps/i }));
    await user.click(screen.getByRole('button', { name: 'Save preferences' }));
    expect(await screen.findByText('Preferences saved')).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: /every scan/i }));
    expect(screen.queryByText('Preferences saved')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.click(screen.getByRole('button', { name: 'Notifications enabled' }));
    expect(screen.getByRole('radio', { name: /important steps/i })).toBeChecked();
    expect(saveNotificationPreferences).toHaveBeenCalledOnce();
  });

  it('asks again when it is opened again after the settings could not be loaded', async () => {
    vi.mocked(inspectPushState).mockRejectedValueOnce(new Error('offline')).mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ kind: 'prompt', publicKey: 'public' });
    const user = userEvent.setup();
    renderOnPeek(<NotificationControl />);
    await act(async () => undefined);
    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(await screen.findByText('Open these settings again to retry.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(await screen.findByRole('switch', { name: 'Notifications' })).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('says where Edge put its question, and turns alerts on once it is answered there', async () => {
    vi.stubGlobal('Notification', { permission: 'default' });
    const bell = stubBell();
    vi.mocked(inspectPushState).mockResolvedValue({ kind: 'prompt', publicKey: 'public' });
    vi.mocked(enablePushNotifications).mockRejectedValueOnce(new SilentRequestError()).mockResolvedValue(true);
    const user = userEvent.setup();
    renderOnPeek(<NotificationControl />);
    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    await user.click(await screen.findByRole('switch', { name: 'Notifications' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Click the bell at the left of the address bar: Edge put its question there.');
    await bell.answer('granted');
    expect(await screen.findByRole('switch', { name: 'Notifications' })).toBeChecked();
    expect(screen.queryByRole('alert')).toBeNull();
    restoreAlertBrowser();
  });

  it('says how to allow notifications once they were refused, not to open the settings again', async () => {
    vi.mocked(inspectPushState).mockResolvedValueOnce({ kind: 'prompt', publicKey: 'public' }).mockResolvedValue({ kind: 'blocked' });
    vi.mocked(enablePushNotifications).mockRejectedValue(new PushSetupError('blocked', 'Notifications were not allowed'));
    const user = userEvent.setup();
    renderOnPeek(<NotificationControl />);
    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    await user.click(await screen.findByRole('switch', { name: 'Notifications' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Notifications are blocked. Allow them in your browser’s site settings.');
    expect(screen.queryByText('Open these settings again to retry.')).toBeNull();
    expect(mocks.track).toHaveBeenLastCalledWith('notifications-enable', 'error', undefined, 'blocked');
  });

  it('calls nothing blocked when the question was only closed, and asks again at the next press', async () => {
    vi.mocked(inspectPushState).mockResolvedValue({ kind: 'prompt', publicKey: 'public' });
    vi.mocked(enablePushNotifications).mockRejectedValueOnce(new PushSetupError('dismissed', 'Notifications were not allowed')).mockResolvedValue(true);
    const user = userEvent.setup();
    renderOnPeek(<NotificationControl />);
    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    const asked = await screen.findByRole('switch', { name: 'Notifications' });
    await user.click(asked);
    await waitFor(() => expect(mocks.track).toHaveBeenLastCalledWith('notifications-enable', 'error', undefined, 'dismissed'));
    await waitFor(() => expect(asked).toBeEnabled());
    expect(asked).not.toBeChecked();
    expect(screen.queryByRole('alert')).toBeNull();
    await user.click(asked);
    await waitFor(() => expect(asked).toBeChecked());
  });
});
