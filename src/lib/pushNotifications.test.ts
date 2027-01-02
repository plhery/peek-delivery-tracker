import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { forgetAllLinkNotes, linkNote, noteLink } from '../peek/deviceNotes';
import { forgetAllRecents, rememberParcel } from '../peek/recents';
import { LINK_ID, OTHER_LINK_ID, OWNER_KEY, testView } from '../test/parcelLinks';
import { deviceAlert, followAlertLanguage } from '../peek/alerts';
import { ParcelLinkError } from '../peek/linkModel';
import { DESKTOP_EDGE, stubAlertBrowser, TEST_PUSH_ENDPOINT, TEST_PUSH_KEY } from '../test/alertBrowser';
import { leaveOtherAccounts } from './pushAccounts';
import { ApiAuthenticationError } from './apiClient';
import { decodePublicKey } from './pushKey';
import {
  disablePushNotifications,
  enableAppBadgeClearing,
  enablePushNotifications,
  followPushNotificationLocale,
  getNotificationPreferences,
  inspectPushState,
  pushFailure,
  releasePushSubscription,
  renewPushSubscription,
  saveNotificationPreferences,
} from './pushNotifications';
import { userErrorKey } from './userMessages';

const links = vi.hoisted(() => ({ setParcelAlert: vi.fn() }));
vi.mock('../peek/links', async (original) => ({
  ...await original<typeof import('../peek/links')>(),
  setParcelAlert: links.setParcelAlert,
}));

const getSubscription = vi.fn();
const subscribe = vi.fn();
const getRegistration = vi.fn();
const registration = { active: {}, pushManager: { getSubscription, subscribe } };

function response(body: unknown, ok = true): Response {
  return { ok, json: vi.fn().mockResolvedValue(body) } as unknown as Response;
}

beforeEach(() => {
  Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, get: () => 0 });
  vi.stubGlobal('PushManager', function PushManager() {});
  vi.stubGlobal('Notification', {
    permission: 'default',
    requestPermission: vi.fn().mockResolvedValue('granted'),
  });
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: { getRegistration },
  });
  getRegistration.mockReset().mockResolvedValue(registration);
  getSubscription.mockReset().mockResolvedValue(null);
  subscribe.mockReset();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ available: true, publicKey: 'AQID' })));
  links.setParcelAlert.mockReset().mockResolvedValue(undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  forgetAllLinkNotes();
  forgetAllRecents();
});

describe('inspectPushState', () => {
  it('offers installation only on iOS browsers with an available push service', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('iPhone');
    vi.stubGlobal('PushManager', undefined);
    await expect(inspectPushState()).resolves.toEqual({ kind: 'install' });
    vi.mocked(fetch).mockResolvedValueOnce(response({ available: false }));
    await expect(inspectPushState()).resolves.toEqual({ kind: 'unavailable' });
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
    await expect(inspectPushState()).resolves.toEqual({ kind: 'unsupported' });
  });

  it('recognizes iPad desktop user agents and installed standalone apps', async () => {
    vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel');
    vi.spyOn(navigator, 'maxTouchPoints', 'get').mockReturnValue(5);
    await expect(inspectPushState()).resolves.toEqual({ kind: 'install' });
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
    await expect(inspectPushState()).resolves.toEqual({ kind: 'prompt', publicKey: 'AQID' });
  });
  it('explains unsupported and server-unavailable installations', async () => {
    vi.stubGlobal('PushManager', undefined);
    await expect(inspectPushState()).resolves.toEqual({ kind: 'unsupported' });
    expect(fetch).not.toHaveBeenCalled();

    vi.stubGlobal('PushManager', function PushManager() {});
    vi.mocked(fetch).mockResolvedValueOnce(response({ available: false, publicKey: null }));
    await expect(inspectPushState()).resolves.toEqual({ kind: 'unavailable' });
  });

  it('distinguishes blocked, ready, and subscribed devices', async () => {
    vi.stubGlobal('Notification', { permission: 'denied', requestPermission: vi.fn() });
    await expect(inspectPushState()).resolves.toEqual({ kind: 'blocked' });

    vi.stubGlobal('Notification', { permission: 'default', requestPermission: vi.fn() });
    await expect(inspectPushState()).resolves.toEqual({ kind: 'prompt', publicKey: 'AQID' });

    getSubscription.mockResolvedValueOnce({ endpoint: 'https://push.example/token' });
    await expect(inspectPushState()).resolves.toEqual({ kind: 'enabled', publicKey: 'AQID' });
  });

  it('shows a kept browser subscription as off once the server stopped delivering to it', async () => {
    const auth = { userId: 'user-1', getAccessToken: vi.fn().mockResolvedValue('token') };
    getSubscription.mockResolvedValue({ endpoint: 'https://push.example/token' });
    vi.mocked(fetch)
      .mockResolvedValueOnce(response({ available: true, publicKey: 'AQID' }))
      .mockResolvedValueOnce(response({ active: false }))
      .mockResolvedValueOnce(response({ available: true, publicKey: 'AQID' }))
      .mockResolvedValueOnce(response({ active: true }));

    await expect(inspectPushState(auth)).resolves.toEqual({ kind: 'prompt', publicKey: 'AQID' });
    await expect(inspectPushState(auth)).resolves.toEqual({ kind: 'enabled', publicKey: 'AQID' });
    expect(fetch).toHaveBeenNthCalledWith(2, '/api/push/subscriptions/status', expect.objectContaining({
      method: 'POST', body: JSON.stringify({ endpoint: 'https://push.example/token' }),
    }));
  });
});

describe('notification preferences', () => {
  it('loads and saves account-wide event and quiet-hour settings', async () => {
    const preferences = {
      enabledStages: ['out_for_delivery', 'delivered'] as const,
      quietHoursStart: '22:00',
      quietHoursEnd: '08:00',
      timezone: 'Europe/Zurich',
    };
    const auth = {
      userId: 'user-1',
      getAccessToken: vi.fn().mockResolvedValue('token'),
    };
    vi.mocked(fetch)
      .mockResolvedValueOnce(response(preferences))
      .mockResolvedValueOnce(response(preferences));

    await expect(getNotificationPreferences(auth)).resolves.toEqual(preferences);
    await expect(saveNotificationPreferences({
      ...preferences,
      enabledStages: [...preferences.enabledStages],
    }, auth)).resolves.toEqual(preferences);

    expect(fetch).toHaveBeenNthCalledWith(
      1,
      '/api/push/preferences',
      expect.objectContaining({ headers: expect.any(Headers) }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      '/api/push/preferences',
      expect.objectContaining({ method: 'PATCH' }),
    );
  });
});

describe('app badge lifecycle', () => {
  it('clears the badge on launch and each return to the foreground', () => {
    let visibilityState: DocumentVisibilityState = 'visible';
    let onVisibilityChange: EventListener | undefined;
    const page = {
      get visibilityState() {
        return visibilityState;
      },
      addEventListener: vi.fn((_type: string, listener: EventListenerOrEventListenerObject) => {
        onVisibilityChange = listener as EventListener;
      }),
      removeEventListener: vi.fn(),
    } as unknown as Document;
    const clearAppBadge = vi.fn().mockResolvedValue(undefined);

    const cleanupBadgeClearing = enableAppBadgeClearing({ clearAppBadge }, page);
    expect(clearAppBadge).toHaveBeenCalledOnce();

    visibilityState = 'hidden';
    onVisibilityChange?.(new Event('visibilitychange'));
    expect(clearAppBadge).toHaveBeenCalledOnce();

    visibilityState = 'visible';
    onVisibilityChange?.(new Event('visibilitychange'));
    expect(clearAppBadge).toHaveBeenCalledTimes(2);

    cleanupBadgeClearing();
    expect(page.removeEventListener).toHaveBeenCalledWith(
      'visibilitychange',
      onVisibilityChange,
    );
  });

  it('is inert when the Badging API is unsupported', () => {
    const addEventListener = vi.fn();
    const page = {
      visibilityState: 'visible',
      addEventListener,
      removeEventListener: vi.fn(),
    } as unknown as Document;

    expect(() => enableAppBadgeClearing({}, page)).not.toThrow();
    expect(addEventListener).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
  });
});

describe('push subscription lifecycle', () => {
  it('reuses granted permission when retrying or re-enabling alerts', async () => {
    vi.stubGlobal('Notification', { permission: 'granted', requestPermission: vi.fn() });
    getSubscription.mockResolvedValue({ toJSON: () => ({ endpoint: 'https://push.example/token' }) });
    vi.mocked(fetch).mockResolvedValueOnce(response({ ok: true, testSent: true }));
    await expect(enablePushNotifications('AQID')).resolves.toBe(true);
    expect(Notification.requestPermission).not.toHaveBeenCalled();
    expect(subscribe).not.toHaveBeenCalled();
  });

  it('replaces a kept subscription the push service no longer accepts', async () => {
    vi.stubGlobal('Notification', { permission: 'granted', requestPermission: vi.fn() });
    const stale = {
      endpoint: 'https://push.example/stale',
      toJSON: () => ({ endpoint: 'https://push.example/stale' }),
      unsubscribe: vi.fn().mockResolvedValue(true),
    };
    const fresh = {
      endpoint: 'https://push.example/fresh',
      toJSON: () => ({ endpoint: 'https://push.example/fresh' }),
      unsubscribe: vi.fn(),
    };
    getSubscription.mockResolvedValue(stale);
    subscribe.mockResolvedValue(fresh);
    vi.mocked(fetch)
      .mockResolvedValueOnce(response({ ok: true, testSent: false }))
      .mockResolvedValueOnce(response({ ok: true }))
      .mockResolvedValueOnce(response({ ok: true, testSent: true }));

    await expect(enablePushNotifications('AQID')).resolves.toBe(true);
    const calls = vi.mocked(fetch).mock.calls.map(([, init]) => [init?.method, JSON.parse(String(init?.body)).endpoint]);
    expect(calls).toEqual([
      ['POST', 'https://push.example/stale'],
      ['DELETE', 'https://push.example/stale'],
      ['POST', 'https://push.example/fresh'],
    ]);
    expect(stale.unsubscribe).toHaveBeenCalledOnce();
    expect(fresh.unsubscribe).not.toHaveBeenCalled();
  });
  it('decodes VAPID keys and registers a new subscription', async () => {
    expect([...new Uint8Array(decodePublicKey('AQID'))]).toEqual([1, 2, 3]);
    const subscription = {
      endpoint: 'https://push.example/token',
      toJSON: () => ({ endpoint: 'https://push.example/token', keys: { p256dh: 'p', auth: 'a' } }),
      unsubscribe: vi.fn(),
    };
    subscribe.mockResolvedValue(subscription);
    vi.mocked(fetch).mockResolvedValueOnce(response({ testSent: true }));

    await expect(enablePushNotifications('AQID')).resolves.toBe(true);
    expect(subscribe).toHaveBeenCalledWith({
      userVisibleOnly: true,
      applicationServerKey: expect.any(ArrayBuffer),
    });
    expect(fetch).toHaveBeenCalledWith(
      '/api/push/subscriptions',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('offers alerts while a first visit still installs Peek, and turns them on once it has', async () => {
    const { install, pushManager, requestPermission } = stubAlertBrowser({ installing: true });
    vi.mocked(fetch).mockResolvedValueOnce(response({ available: true, publicKey: TEST_PUSH_KEY }));
    await expect(inspectPushState()).resolves.toEqual({ kind: 'prompt', publicKey: TEST_PUSH_KEY });

    vi.mocked(fetch).mockResolvedValueOnce(response({ testSent: true }));
    const enabling = enablePushNotifications(TEST_PUSH_KEY);
    await new Promise((resolve) => { setTimeout(resolve); });
    expect(requestPermission).toHaveBeenCalledOnce();
    expect(pushManager.subscribe).not.toHaveBeenCalled();
    install('activated');
    await expect(enabling).resolves.toBe(true);
    expect(fetch).toHaveBeenLastCalledWith('/api/push/subscriptions', expect.objectContaining({
      method: 'POST', body: expect.stringContaining(TEST_PUSH_ENDPOINT),
    }));
  });

  it('fails, rather than wait for ever, when the browser could not install Peek', async () => {
    const { install, pushManager } = stubAlertBrowser({ installing: true });
    const enabling = enablePushNotifications(TEST_PUSH_KEY);
    const failed = expect(enabling).rejects.toThrow('could not install Peek');
    await new Promise((resolve) => { setTimeout(resolve); });
    install('redundant');
    await failed;
    expect(pushManager.subscribe).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
    await expect(inspectPushState()).resolves.toEqual({ kind: 'prompt', publicKey: 'AQID' });
  });

  it('rolls back a new browser subscription when the server rejects it', async () => {
    const subscription = {
      endpoint: 'https://push.example/token',
      toJSON: () => ({ endpoint: 'https://push.example/token' }),
      unsubscribe: vi.fn().mockResolvedValue(true),
    };
    subscribe.mockResolvedValue(subscription);
    vi.mocked(fetch).mockResolvedValueOnce(response({ error: 'database offline' }, false));
    await expect(enablePushNotifications('AQID')).rejects.toThrow('database offline');
    expect(subscription.unsubscribe).toHaveBeenCalled();
  });

  describe('says in one word why it failed, and the reader the same as before', () => {
    const failure = async (auth?: Parameters<typeof enablePushNotifications>[1]) => {
      const error: unknown = await enablePushNotifications(TEST_PUSH_KEY, auth).then(() => null, (reason: unknown) => reason);
      return [pushFailure(error), userErrorKey(error)];
    };

    it('of the reader’s own no, a question closed and one Edge kept behind its bell', async () => {
      stubAlertBrowser({ answer: 'denied' });
      expect(await failure()).toEqual(['blocked', 'notifications.state.blockedBrowser']);
      stubAlertBrowser({ answer: 'default' });
      expect((await failure())[0]).toBe('dismissed');
      stubAlertBrowser({ answer: 'default', userAgent: DESKTOP_EDGE });
      expect((await failure())[0]).toBe('silent');
    });

    it('of a browser that installed no worker, or whose push service gave no subscription', async () => {
      const { install } = stubAlertBrowser({ installing: true });
      const failed = failure();
      install('redundant');
      expect(await failed).toEqual(['worker', null]);
      const { pushManager } = stubAlertBrowser();
      pushManager.subscribe.mockRejectedValueOnce(new DOMException('Registration failed - push service error', 'AbortError'));
      expect(await failure()).toEqual(['subscription', null]);
      pushManager.subscribe.mockRejectedValueOnce(new DOMException('Registration failed - permission denied', 'NotAllowedError'));
      expect(await failure()).toEqual(['subscription', 'notifications.state.blockedBrowser']);
      pushManager.getSubscription.mockRejectedValueOnce(new DOMException('Error retrieving push subscription.', 'AbortError'));
      expect(await failure()).toEqual(['subscription', null]);
    });

    it('of Peek, the line and the sign-in', async () => {
      stubAlertBrowser();
      const answers = vi.mocked(fetch);
      answers.mockResolvedValueOnce({ ...response({ error: 'Too many requests' }, false), status: 429 });
      expect(await failure()).toEqual(['refused', 'error.rateLimited']);
      answers.mockResolvedValueOnce({ ...response({}, false), status: 503 });
      expect(await failure()).toEqual(['server', null]);
      answers.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      expect(await failure()).toEqual(['offline', 'error.connection']);
      answers.mockRejectedValueOnce(new DOMException('Timed out', 'TimeoutError'));
      expect(await failure()).toEqual(['offline', null]);
      answers.mockRejectedValueOnce(new ApiAuthenticationError());
      expect(await failure()).toEqual(['signed-out', 'error.signIn']);
      const ended = AbortSignal.abort();
      expect(await failure({ userId: 'user-1', getAccessToken: async () => 'token', signal: ended })).toEqual(['signed-out', null]);
      expect(pushFailure(new Error('secret detail'))).toBe('other');
    });
  });

  it('leaves the subscription to an alert on a parcel link turned on in the same wait', async () => {
    const { install, subscription } = stubAlertBrowser({ installing: true });
    vi.mocked(fetch).mockImplementation(async () => {
      noteLink(LINK_ID, { alert: { preset: 'important', endpoint: TEST_PUSH_ENDPOINT, locale: 'en' } });
      return response({ error: 'database offline' }, false);
    });
    const failed = expect(enablePushNotifications(TEST_PUSH_KEY)).rejects.toThrow('database offline');
    install('activated');
    await failed;
    expect(subscription.unsubscribe).not.toHaveBeenCalled();
  });

  it('removes an existing subscription from server and browser', async () => {
    const subscription = {
      endpoint: 'https://push.example/token',
      unsubscribe: vi.fn().mockResolvedValue(true),
    };
    getSubscription.mockResolvedValue(subscription);
    vi.mocked(fetch).mockResolvedValueOnce(response({ ok: true }));
    await disablePushNotifications();
    expect(fetch).toHaveBeenCalledWith(
      '/api/push/subscriptions',
      expect.objectContaining({ method: 'DELETE' }),
    );
    expect(subscription.unsubscribe).toHaveBeenCalled();
  });

  it('unsubscribes locally when server cleanup is unavailable', async () => {
    const subscription = {
      endpoint: 'https://push.example/token',
      unsubscribe: vi.fn().mockResolvedValue(true),
    };
    getSubscription.mockResolvedValue(subscription);
    vi.mocked(fetch).mockRejectedValueOnce(new Error('offline'));

    await expect(disablePushNotifications()).rejects.toThrow('offline');
    expect(subscription.unsubscribe).toHaveBeenCalledOnce();
  });

  it('can remove only the local subscription after account deletion', async () => {
    const subscription = { endpoint: 'https://push.example/token', unsubscribe: vi.fn().mockResolvedValue(true) };
    getSubscription.mockResolvedValue(subscription);

    await releasePushSubscription();

    expect(subscription.unsubscribe).toHaveBeenCalledOnce();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('does not wait indefinitely when no worker registration exists', async () => {
    getRegistration.mockResolvedValueOnce(undefined);
    await expect(disablePushNotifications()).resolves.toBeUndefined();

    getRegistration.mockResolvedValueOnce(undefined);
    await expect(releasePushSubscription()).resolves.toBeUndefined();
    expect(getSubscription).not.toHaveBeenCalled();
  });
});

describe('the browser subscription that parcel links’ alerts share with the account', () => {
  const auth = { userId: 'user-1', getAccessToken: vi.fn().mockResolvedValue('token') };
  const KEY = new Uint8Array([1, 2, 3]).buffer;
  const pushSubscription = (endpoint: string) => ({
    endpoint,
    options: { applicationServerKey: KEY, userVisibleOnly: true },
    toJSON: () => ({ endpoint, keys: { p256dh: `${endpoint}#p256dh`, auth: `${endpoint}#auth` } }),
    unsubscribe: vi.fn().mockResolvedValue(true),
  });
  const SHARED = 'https://push.example/shared';
  const FRESH = 'https://push.example/fresh';
  const alertOn = (endpoint: string, linkId = LINK_ID) => noteLink(linkId, { alert: { preset: 'important', endpoint, locale: 'de' } });

  it('stays for the parcels’ alerts once the server dropped the account’s, and goes with the last of them', async () => {
    const shared = pushSubscription(SHARED);
    getSubscription.mockResolvedValue(shared);
    alertOn(SHARED);
    vi.mocked(fetch).mockResolvedValue(response({ ok: true }));

    await disablePushNotifications(auth);
    expect(fetch).toHaveBeenCalledWith('/api/push/subscriptions', expect.objectContaining({
      method: 'DELETE', body: JSON.stringify({ endpoint: SHARED }),
    }));
    expect(shared.unsubscribe).not.toHaveBeenCalled();
    expect(subscribe).not.toHaveBeenCalled();
    expect(linkNote(LINK_ID).alert?.endpoint).toBe(SHARED);

    // An alert on a subscription this browser no longer has keeps nothing.
    noteLink(LINK_ID, { alert: null });
    alertOn('https://push.example/older', OTHER_LINK_ID);
    await disablePushNotifications(auth);
    expect(shared.unsubscribe).toHaveBeenCalledOnce();
  });

  it('is replaced when the server can’t be told, so the account’s alerts stop and the parcels’ move to the new one', async () => {
    const shared = pushSubscription(SHARED);
    const fresh = pushSubscription(FRESH);
    getSubscription.mockResolvedValue(shared);
    subscribe.mockResolvedValue(fresh);
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    alertOn(SHARED);
    alertOn(SHARED, OTHER_LINK_ID);
    // The server takes one alert and cannot take the other now.
    links.setParcelAlert.mockImplementation(async (id: string) => { if (id === OTHER_LINK_ID) throw new Error('offline'); });
    vi.mocked(fetch).mockRejectedValueOnce(new Error('offline'));

    await expect(disablePushNotifications(auth)).rejects.toThrow('offline');
    expect(shared.unsubscribe).toHaveBeenCalledOnce();
    expect(subscribe).toHaveBeenCalledExactlyOnceWith({ userVisibleOnly: true, applicationServerKey: KEY });
    expect(links.setParcelAlert).toHaveBeenCalledWith(LINK_ID, {
      subscription: { endpoint: FRESH, keys: { p256dh: `${FRESH}#p256dh`, auth: `${FRESH}#auth` } }, preset: 'important', locale: 'de', timezone: 'UTC',
    }, OWNER_KEY);
    expect(links.setParcelAlert).toHaveBeenCalledWith(OTHER_LINK_ID, expect.anything(), null);
    expect(linkNote(LINK_ID).alert).toEqual({ preset: 'important', endpoint: FRESH, locale: 'de', timezone: 'UTC' });
    expect(linkNote(OTHER_LINK_ID).alert).toMatchObject({ endpoint: FRESH, move: expect.anything() });
    expect(fresh.unsubscribe).not.toHaveBeenCalled();
  });

  it('forgets a link\'s alert the server refuses for as long as the link lasts, and asks no more', async () => {
    getSubscription.mockResolvedValue(pushSubscription(SHARED));
    subscribe.mockResolvedValue(pushSubscription(FRESH));
    alertOn(SHARED);
    alertOn(SHARED, OTHER_LINK_ID);
    // The other link's sharing was stopped.
    links.setParcelAlert.mockImplementation(async (id: string) => { if (id === OTHER_LINK_ID) throw new ParcelLinkError('stopped'); });
    vi.mocked(fetch).mockRejectedValueOnce(new Error('offline'));

    await expect(disablePushNotifications(auth)).rejects.toThrow('offline');
    expect(linkNote(LINK_ID).alert).toMatchObject({ endpoint: FRESH });
    expect(linkNote(OTHER_LINK_ID).alert).toBeUndefined();
    getSubscription.mockResolvedValue(pushSubscription(FRESH));
    vi.stubGlobal('Notification', { permission: 'granted' });
    const asked = links.setParcelAlert.mock.calls.length;
    const clock = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 5 * 60_000);
    await followAlertLanguage('de');
    expect(links.setParcelAlert).toHaveBeenCalledTimes(asked);
    clock.mockRestore();
  });

  it('keeps every rate-limited move and retries it after the server interval', async () => {
    const shared = pushSubscription(SHARED);
    const fresh = pushSubscription(FRESH);
    getSubscription.mockResolvedValue(shared);
    subscribe.mockResolvedValue(fresh);
    alertOn(SHARED);
    const others = Array.from('23456789ABCDEFGHJKLM', (digit) => 'ABCDABCDABC' + digit);
    for (const id of others) alertOn(SHARED, id);
    vi.stubGlobal('Notification', { permission: 'granted' });
    const now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(now);
    for (let i = 0; i < 20; i++) links.setParcelAlert.mockResolvedValueOnce(undefined);
    links.setParcelAlert.mockRejectedValueOnce(new ParcelLinkError('burst', { retryAfterSeconds: 90 }));
    vi.mocked(fetch).mockRejectedValue(new Error('offline'));

    await expect(disablePushNotifications(auth)).rejects.toThrow('offline');
    expect(shared.unsubscribe).toHaveBeenCalledOnce();
    expect(fresh.unsubscribe).not.toHaveBeenCalled();
    getSubscription.mockResolvedValue(fresh);
    expect(await deviceAlert(LINK_ID)).toMatchObject({ endpoint: FRESH });
    clock.mockReturnValue(now + 89_999);
    await followAlertLanguage('de');
    expect(links.setParcelAlert).toHaveBeenCalledTimes(21);
    clock.mockReturnValue(now + 90_000);
    await followAlertLanguage('de');
    expect(links.setParcelAlert).toHaveBeenCalledTimes(22);
    expect(linkNote(others[19]!).alert).toEqual({ preset: 'important', endpoint: FRESH, locale: 'de', timezone: 'UTC' });
    clock.mockRestore();
  });

  it('stays after the account is deleted while the parcels’ alerts use it', async () => {
    const shared = pushSubscription(SHARED);
    getSubscription.mockResolvedValue(shared);
    alertOn(SHARED);
    await releasePushSubscription();
    expect(shared.unsubscribe).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('takes the parcels’ alerts along when the account replaces a subscription the push service dropped, and keeps the new one for them', async () => {
    vi.stubGlobal('Notification', { permission: 'granted', requestPermission: vi.fn() });
    const stale = pushSubscription(SHARED);
    const fresh = pushSubscription(FRESH);
    getSubscription.mockResolvedValue(stale);
    subscribe.mockResolvedValue(fresh);
    alertOn(SHARED);
    vi.mocked(fetch)
      .mockResolvedValueOnce(response({ ok: true, testSent: false }))
      .mockResolvedValueOnce(response({ ok: true }))
      .mockResolvedValueOnce(response({ error: 'database offline' }, false));

    await expect(enablePushNotifications('AQID', auth)).rejects.toThrow('database offline');
    expect(stale.unsubscribe).toHaveBeenCalledOnce();
    expect(links.setParcelAlert).toHaveBeenCalledWith(LINK_ID, expect.objectContaining({ subscription: expect.objectContaining({ endpoint: FRESH }) }), null);
    expect(linkNote(LINK_ID).alert?.endpoint).toBe(FRESH);
    // The account's request failed, but the parcels' alerts now use the new subscription.
    expect(fresh.unsubscribe).not.toHaveBeenCalled();
  });
});

describe('renewing a subscription the push service dropped', () => {
  const NOW = Date.parse('2026-12-02T08:00:00Z');
  const DAY = 24 * 60 * 60 * 1_000;
  const auth = { userId: 'user-1', getAccessToken: vi.fn().mockResolvedValue('token') };
  const subscriptionAt = (endpoint: string) => ({
    endpoint,
    toJSON: () => ({ endpoint, keys: { p256dh: 'p', auth: 'a' } }),
    unsubscribe: vi.fn().mockResolvedValue(true),
  });
  const requests = () => vi.mocked(fetch).mock.calls.map(([path, init]) => [
    path, init?.method ?? 'GET', init?.body ? JSON.parse(String(init.body)).endpoint : undefined,
  ]);

  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('Notification', { permission: 'granted', requestPermission: vi.fn() });
  });

  it('subscribes again when the push service dropped the subscription the account’s alerts used', async () => {
    const stale = subscriptionAt('https://push.example/stale');
    getSubscription.mockResolvedValue(stale);
    subscribe.mockResolvedValue(subscriptionAt('https://push.example/fresh'));
    vi.mocked(fetch)
      .mockResolvedValueOnce(response({ active: false, expired: true }))
      .mockResolvedValueOnce(response({ available: true, publicKey: 'AQID' }))
      .mockResolvedValueOnce(response({ ok: true, testSent: false }))
      .mockResolvedValueOnce(response({ ok: true }))
      .mockResolvedValueOnce(response({ ok: true, testSent: true }));

    await expect(renewPushSubscription('fr', auth, NOW)).resolves.toBe(true);
    expect(requests()).toEqual([
      ['/api/push/subscriptions/status', 'POST', 'https://push.example/stale'],
      ['/api/push/config', 'GET', undefined],
      ['/api/push/subscriptions', 'POST', 'https://push.example/stale'],
      ['/api/push/subscriptions', 'DELETE', 'https://push.example/stale'],
      ['/api/push/subscriptions', 'POST', 'https://push.example/fresh'],
    ]);
    expect(stale.unsubscribe).toHaveBeenCalledOnce();
    expect(Notification.requestPermission).not.toHaveBeenCalled();
    // Once a day is enough.
    vi.mocked(fetch).mockClear();
    await expect(renewPushSubscription('fr', auth, NOW + DAY / 2)).resolves.toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('asks about the subscription this browser last gave the account once the browser holds none', async () => {
    subscribe.mockResolvedValue(subscriptionAt('https://push.example/dropped'));
    vi.mocked(fetch).mockResolvedValueOnce(response({ ok: true, testSent: true }));
    await enablePushNotifications('AQID', auth, 'fr');
    getSubscription.mockResolvedValue(null);
    subscribe.mockResolvedValue(subscriptionAt('https://push.example/fresh'));
    vi.mocked(fetch).mockClear()
      .mockResolvedValueOnce(response({ active: false, expired: true }))
      .mockResolvedValueOnce(response({ available: true, publicKey: 'AQID' }))
      .mockResolvedValueOnce(response({ ok: true, testSent: true }));

    await expect(renewPushSubscription('fr', auth, NOW)).resolves.toBe(true);
    expect(requests()).toEqual([
      ['/api/push/subscriptions/status', 'POST', 'https://push.example/dropped'],
      ['/api/push/config', 'GET', undefined],
      ['/api/push/subscriptions', 'POST', 'https://push.example/fresh'],
    ]);
  });

  it('leaves alone alerts that still arrive, alerts turned off and a browser without the permission', async () => {
    getSubscription.mockResolvedValue(subscriptionAt('https://push.example/token'));
    vi.mocked(fetch).mockResolvedValueOnce(response({ active: true, expired: false }));
    await expect(renewPushSubscription('fr', auth, NOW)).resolves.toBe(false);

    // Turned off on another device: the account's row is gone, not expired.
    vi.mocked(fetch).mockResolvedValueOnce(response({ active: false, expired: false }));
    await expect(renewPushSubscription('fr', auth, NOW + DAY)).resolves.toBe(false);

    vi.stubGlobal('Notification', { permission: 'default', requestPermission: vi.fn() });
    await expect(renewPushSubscription('fr', auth, NOW + 2 * DAY)).resolves.toBe(false);
    expect(requests()).toEqual([
      ['/api/push/subscriptions/status', 'POST', 'https://push.example/token'],
      ['/api/push/subscriptions/status', 'POST', 'https://push.example/token'],
    ]);
    expect(subscribe).not.toHaveBeenCalled();
    expect(Notification.requestPermission).not.toHaveBeenCalled();
  });
});

describe('an account back in a browser it had left', () => {
  const NOW = Date.parse('2026-12-02T08:00:00Z');
  const ENDPOINT = 'https://push.example/token';
  const auth = { userId: 'user-1', getAccessToken: vi.fn().mockResolvedValue('token') };
  const subscription = {
    endpoint: ENDPOINT, toJSON: () => ({ endpoint: ENDPOINT, keys: { p256dh: 'p', auth: 'a' } }), unsubscribe: vi.fn().mockResolvedValue(true),
  };
  const asked = () => vi.mocked(fetch).mock.calls.map(([path, init]) => `${init?.method ?? 'GET'} ${String(path)}`);
  /** How the server answers each request, by its method and address. */
  let answers: Record<string, () => Response | Promise<Response>>;

  beforeEach(async () => {
    localStorage.clear();
    vi.stubGlobal('Notification', { permission: 'granted', requestPermission: vi.fn() });
    getSubscription.mockResolvedValue(subscription);
    subscription.unsubscribe.mockClear();
    answers = {
      'POST /api/push/subscriptions/status': () => response({ active: true, expired: false }),
      'GET /api/push/config': () => response({ available: true, publicKey: 'AQID' }),
      'POST /api/push/subscriptions': () => response({ ok: true, testSent: true }),
      'DELETE /api/push/subscriptions': () => response({ ok: true }),
      'DELETE /api/public/push/subscriptions': () => response({ had: true }),
    };
    vi.mocked(fetch).mockReset().mockImplementation(async (path, init) => answers[`${init?.method ?? 'GET'} ${String(path)}`]());
    await enablePushNotifications('AQID', auth, 'fr');
    // The day's check of the subscription is made.
    await renewPushSubscription('fr', auth, NOW);
    vi.mocked(fetch).mockClear();
  });

  it('gets its alerts back by itself at once, without a new question', async () => {
    await leaveOtherAccounts(() => null);
    await expect(renewPushSubscription('fr', auth, NOW + 60_000)).resolves.toBe(true);
    expect(asked()).toEqual(['DELETE /api/public/push/subscriptions', 'GET /api/push/config', 'POST /api/push/subscriptions']);
    expect(JSON.parse(String(vi.mocked(fetch).mock.calls[2][1]?.body))).toMatchObject({ endpoint: ENDPOINT, locale: 'fr' });
    expect(Notification.requestPermission).not.toHaveBeenCalled();

    // Once: later starts of the same sign-in ask nothing.
    vi.mocked(fetch).mockClear();
    await expect(renewPushSubscription('fr', auth, NOW + 120_000)).resolves.toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('waits until the browser took it off, so the alerts it gets back stay', async () => {
    let taken: (answer: Response) => void = () => undefined;
    answers['DELETE /api/public/push/subscriptions'] = () => new Promise((resolve) => { taken = resolve; });
    void leaveOtherAccounts(() => null);
    const back = renewPushSubscription('fr', auth, NOW + 60_000);
    await vi.waitFor(() => expect(asked()).toEqual(['DELETE /api/public/push/subscriptions']));
    taken(response({ had: true }));
    await expect(back).resolves.toBe(true);
    expect(asked()).toEqual(['DELETE /api/public/push/subscriptions', 'GET /api/push/config', 'POST /api/push/subscriptions']);
  });

  it('gets them back at once though the browser never read that it was taken off', async () => {
    answers['DELETE /api/public/push/subscriptions'] = () => Promise.reject(new TypeError('Load failed'));
    answers['POST /api/push/subscriptions/status'] = () => response({ active: false, expired: true });
    await leaveOtherAccounts(() => null);
    await expect(renewPushSubscription('fr', auth, NOW + 60_000)).resolves.toBe(true);
    expect(asked()).toEqual([
      'DELETE /api/public/push/subscriptions', 'POST /api/push/subscriptions/status', 'GET /api/push/config', 'POST /api/push/subscriptions',
    ]);
  });

  it('turns them on by hand only once the browser took it off', async () => {
    let taken: (answer: Response) => void = () => undefined;
    answers['DELETE /api/public/push/subscriptions'] = () => new Promise((resolve) => { taken = resolve; });
    void leaveOtherAccounts(() => null);
    const on = enablePushNotifications('AQID', auth, 'fr');
    await vi.waitFor(() => expect(asked()).toEqual(['DELETE /api/public/push/subscriptions']));
    await new Promise((resolve) => { setTimeout(resolve, 20); });
    expect(asked()).toHaveLength(1);
    taken(response({ had: true }));
    await on;
    expect(asked()).toEqual(['DELETE /api/public/push/subscriptions', 'POST /api/push/subscriptions']);
  });

  it('gets them back after another account had them here, though it could not be taken off when it left', async () => {
    answers['DELETE /api/public/push/subscriptions'] = () => response({ error: 'offline' }, false);
    await leaveOtherAccounts(() => null);
    const other = { ...auth, userId: 'user-2' };
    await leaveOtherAccounts(() => other.userId);
    vi.mocked(fetch).mockClear();
    answers['DELETE /api/public/push/subscriptions'] = () => response({ had: true });
    await enablePushNotifications('AQID', other, 'fr');
    expect(asked()).toEqual(['DELETE /api/public/push/subscriptions', 'POST /api/push/subscriptions']);
    expect(JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body))).toEqual({ userId: 'user-1', endpoint: ENDPOINT, replaced: true });

    await disablePushNotifications(other);
    await expect(renewPushSubscription('fr', auth, NOW + 60_000)).resolves.toBe(true);
  });

  it('keeps them off when it turns them off before they came back', async () => {
    await leaveOtherAccounts(() => null);
    await disablePushNotifications(auth);
    vi.mocked(fetch).mockClear();
    await renewPushSubscription('fr', auth, NOW + 60_000);
    expect(asked()).not.toContain('POST /api/push/subscriptions');
  });

  it('gets them back at its next start when the server could not take them now', async () => {
    await leaveOtherAccounts(() => null);
    answers['POST /api/push/subscriptions'] = () => response({ error: 'offline' }, false);
    await expect(renewPushSubscription('fr', auth, NOW + 60_000)).rejects.toThrow('offline');
    answers['POST /api/push/subscriptions'] = () => response({ ok: true, testSent: true });
    await expect(renewPushSubscription('fr', auth, NOW + 120_000)).resolves.toBe(true);
  });

  it('gets them back at its next start when the push service had dropped the address and the new one could not be given', async () => {
    const fresh = { endpoint: 'https://push.example/fresh', toJSON: () => ({ endpoint: 'https://push.example/fresh' }), unsubscribe: vi.fn().mockResolvedValue(true) };
    subscribe.mockResolvedValue(fresh);
    await leaveOtherAccounts(() => null);
    vi.mocked(fetch).mockClear();
    let given = 0;
    answers['POST /api/push/subscriptions'] = () => given++ === 0 ? response({ ok: true, testSent: false }) : response({ error: 'offline' }, false);
    await expect(renewPushSubscription('fr', auth, NOW + 60_000)).rejects.toThrow('offline');
    expect(asked()).toEqual(['GET /api/push/config', 'POST /api/push/subscriptions', 'DELETE /api/push/subscriptions', 'POST /api/push/subscriptions']);

    // The browser holds no address now, and the server no row that says one was dropped.
    getSubscription.mockResolvedValue(null);
    answers['POST /api/push/subscriptions/status'] = () => response({ active: false, expired: false });
    answers['POST /api/push/subscriptions'] = () => response({ ok: true, testSent: true });
    await expect(renewPushSubscription('fr', auth, NOW + 120_000)).resolves.toBe(true);
    vi.mocked(fetch).mockClear();
    await expect(renewPushSubscription('fr', auth, NOW + 180_000)).resolves.toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('keeps them off once they were turned off, by signing out in Settings too, and after the account was deleted', async () => {
    await disablePushNotifications(auth);
    await leaveOtherAccounts(() => null);
    await expect(renewPushSubscription('fr', auth, NOW + 60_000)).resolves.toBe(false);
    expect(asked()).toEqual(['DELETE /api/push/subscriptions']);

    await enablePushNotifications('AQID', auth, 'fr');
    vi.mocked(fetch).mockClear();
    await releasePushSubscription(auth.userId);
    await leaveOtherAccounts(() => null);
    await expect(renewPushSubscription('fr', auth, NOW + 60_000)).resolves.toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('leaves the alerts of a browser that no longer allows them off', async () => {
    await leaveOtherAccounts(() => null);
    vi.stubGlobal('Notification', { permission: 'denied', requestPermission: vi.fn() });
    await expect(renewPushSubscription('fr', auth, NOW + 60_000)).resolves.toBe(false);
    expect(asked()).toEqual(['DELETE /api/public/push/subscriptions']);
  });
});

describe('browser notification language', () => {
  it('registers the selected language with a new subscription', async () => {
    subscribe.mockResolvedValue({ toJSON: () => ({ endpoint: 'https://push.example/token', keys: { p256dh: 'p', auth: 'a' } }) });
    await enablePushNotifications('AQID', undefined, 'fr');
    const options = vi.mocked(fetch).mock.calls[0][1]!;
    expect(JSON.parse(String(options.body))).toMatchObject({ locale: 'fr' });
  });

  it('updates an existing device language without subscribing again or asking for permission', async () => {
    vi.stubGlobal('Notification', { permission: 'granted', requestPermission: vi.fn() });
    getSubscription.mockResolvedValue({ endpoint: 'https://push.example/token' });
    const auth = { userId: 'user-1', getAccessToken: vi.fn().mockResolvedValue('token') };
    await followPushNotificationLocale('it', auth);
    expect(fetch).toHaveBeenCalledWith('/api/push/subscriptions', expect.objectContaining({
      method: 'PATCH', body: JSON.stringify({ endpoint: 'https://push.example/token', locale: 'it' }),
    }));
    expect(subscribe).not.toHaveBeenCalled();
    expect(Notification.requestPermission).not.toHaveBeenCalled();
  });

  it('asks the server only when the language or the subscription changed since it was last sent', async () => {
    vi.stubGlobal('Notification', { permission: 'granted', requestPermission: vi.fn() });
    getSubscription.mockResolvedValue({ endpoint: 'https://push.example/token' });
    vi.mocked(fetch).mockResolvedValue(response({ ok: true }));
    const auth = { userId: 'user-1', getAccessToken: vi.fn().mockResolvedValue('token') };
    const patches = () => vi.mocked(fetch).mock.calls.filter(([, init]) => init?.method === 'PATCH').map(([, init]) => JSON.parse(String(init?.body)));

    await followPushNotificationLocale('fr', auth);
    // Every later start in the same language asks nothing.
    await followPushNotificationLocale('fr', auth);
    expect(patches()).toEqual([{ endpoint: 'https://push.example/token', locale: 'fr' }]);

    await followPushNotificationLocale('de', auth);
    getSubscription.mockResolvedValue({ endpoint: 'https://push.example/renewed' });
    await followPushNotificationLocale('de', auth);
    // Another account on this browser has its own subscription row.
    await followPushNotificationLocale('de', { ...auth, userId: 'user-2' });
    expect(patches()).toEqual([
      { endpoint: 'https://push.example/token', locale: 'fr' },
      { endpoint: 'https://push.example/token', locale: 'de' },
      { endpoint: 'https://push.example/renewed', locale: 'de' },
      { endpoint: 'https://push.example/renewed', locale: 'de' },
    ]);
  });

  it('tries again after a failed update, and needs none after turning alerts on in the language', async () => {
    vi.stubGlobal('Notification', { permission: 'granted', requestPermission: vi.fn() });
    const subscription = { endpoint: 'https://push.example/token', toJSON: () => ({ endpoint: 'https://push.example/token' }) };
    getSubscription.mockResolvedValue(subscription);
    const auth = { userId: 'user-1', getAccessToken: vi.fn().mockResolvedValue('token') };
    vi.mocked(fetch).mockResolvedValueOnce(response({ error: 'offline' }, false));
    await expect(followPushNotificationLocale('pl', auth)).rejects.toThrow('offline');
    vi.mocked(fetch).mockResolvedValue(response({ ok: true }));
    await followPushNotificationLocale('pl', auth);
    expect(vi.mocked(fetch)).toHaveBeenCalledTimes(2);

    // Turning alerts on sends the language with the subscription.
    vi.mocked(fetch).mockClear().mockResolvedValue(response({ ok: true, testSent: true }));
    await enablePushNotifications('AQID', auth, 'es');
    await followPushNotificationLocale('es', auth);
    expect(vi.mocked(fetch).mock.calls.map(([, init]) => init?.method)).toEqual(['POST']);

    // Turning them off forgets it: alerts turned on again later send it again.
    getSubscription.mockResolvedValue({ ...subscription, unsubscribe: vi.fn().mockResolvedValue(true) });
    await disablePushNotifications(auth);
    getSubscription.mockResolvedValue(subscription);
    await followPushNotificationLocale('es', auth);
    expect(vi.mocked(fetch).mock.calls.map(([, init]) => init?.method)).toEqual(['POST', 'DELETE', 'PATCH']);
  });

  it('does nothing when alerts are off', async () => {
    const auth = { userId: 'user-1', getAccessToken: vi.fn() };
    await followPushNotificationLocale('de', auth);
    // Allowed, but this browser has no subscription.
    vi.stubGlobal('Notification', { permission: 'granted', requestPermission: vi.fn() });
    await followPushNotificationLocale('de', auth);
    expect(fetch).not.toHaveBeenCalled();
    expect(subscribe).not.toHaveBeenCalled();
    expect(Notification.requestPermission).not.toHaveBeenCalled();
  });
});
