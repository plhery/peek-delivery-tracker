import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DESKTOP_EDGE, IPHONE_SAFARI, restoreAlertBrowser, stubAlertBrowser, TEST_PUSH_ENDPOINT, TEST_PUSH_KEY } from '../test/alertBrowser';
import { registerPwaServiceWorker } from '../lib/pwaUpdates';
import { LINK_ID, OTHER_LINK_ID, OWNER_KEY, testView } from '../test/parcelLinks';
import { AlertError, alertFailure, alertSupport, deviceAlert, endKeptParcelAlert, followAlertLanguage, turnOffAlert, turnOnAlert } from './alerts';
import { forgetAllLinkNotes, linkNote, noteLink } from './deviceNotes';
import { ParcelLinkError } from './links';
import { forgetAllRecents, rememberParcel } from './recents';

const mocks = vi.hoisted(() => ({ set: vi.fn(), remove: vi.fn(), active: vi.fn() }));
vi.mock('./links', async (original) => ({
  ...await original<typeof import('./links')>(),
  setParcelAlert: mocks.set,
  removeParcelAlert: mocks.remove,
  parcelAlertActive: mocks.active,
}));

const SERVER = { available: true, vapidPublicKey: TEST_PUSH_KEY };
const DEMO = { available: true, vapidPublicKey: null };
const ENDPOINT = TEST_PUSH_ENDPOINT;
const IPHONE = IPHONE_SAFARI;
const browser = stubAlertBrowser;

const turnOn = (overrides: Partial<Parameters<typeof turnOnAlert>[0]> = {}) =>
  turnOnAlert({ linkId: LINK_ID, key: null, alerts: SERVER, preset: 'important', locale: 'de', ...overrides });
const failed = async (operation: Promise<unknown>) => operation.then(() => null, (reason: unknown) => reason);

beforeEach(() => {
  mocks.set.mockReset().mockResolvedValue(undefined);
  mocks.remove.mockReset().mockResolvedValue(undefined);
  mocks.active.mockReset().mockResolvedValue(true);
});
afterEach(() => {
  vi.useRealTimers();
  restoreAlertBrowser();
  forgetAllLinkNotes();
  forgetAllRecents();
});

describe('what a browser can do about alerts', () => {
  it('says so without asking the browser anything', () => {
    const { requestPermission, pushManager } = browser();
    expect(alertSupport(SERVER)).toBe('ready');
    expect(alertSupport(DEMO)).toBe('ready');
    expect(alertSupport({ available: false, vapidPublicKey: null })).toBe('unavailable');
    expect(alertSupport(undefined)).toBe('unavailable');
    expect(requestPermission).not.toHaveBeenCalled();
    expect(pushManager.getSubscription).not.toHaveBeenCalled();
  });

  it('knows a refusal, and a browser without notifications or without push', () => {
    browser({ permission: 'denied' });
    expect(alertSupport(SERVER)).toBe('blocked');
    vi.stubGlobal('PushManager', undefined);
    // The demo's alerts need no push service; the server's do.
    expect(alertSupport(SERVER)).toBe('unsupported');
    expect(alertSupport(DEMO)).toBe('blocked');
    vi.stubGlobal('Notification', undefined);
    expect(alertSupport(DEMO)).toBe('unsupported');
  });

  it('sends an iPhone outside a Home Screen app to the steps, and lets one inside it through', () => {
    browser({ userAgent: IPHONE });
    expect(alertSupport(SERVER)).toBe('install');
    // Where the server sends nothing, the steps would lead nowhere.
    expect(alertSupport({ available: false, vapidPublicKey: null })).toBe('unavailable');
    Object.defineProperty(navigator, 'standalone', { configurable: true, value: true });
    expect(alertSupport(SERVER)).toBe('ready');
  });
});

describe('turning alerts on', () => {
  it('asks for permission, subscribes with the server’s key and tells the server, with the page’s language and the preset', async () => {
    const { requestPermission, pushManager } = browser();
    const alert = await turnOn({ key: OWNER_KEY });
    expect(requestPermission).toHaveBeenCalledTimes(1);
    expect(pushManager.subscribe).toHaveBeenCalledExactlyOnceWith({ userVisibleOnly: true, applicationServerKey: expect.any(ArrayBuffer) });
    expect(mocks.set).toHaveBeenCalledExactlyOnceWith(LINK_ID, {
      subscription: { endpoint: ENDPOINT, keys: { p256dh: 'p256dh-key', auth: 'auth-secret' } }, preset: 'important', locale: 'de', timezone: 'UTC',
    }, OWNER_KEY);
    // The server words the alert's times on the browser's clock, here the tests' UTC.
    expect(alert).toEqual({ preset: 'important', endpoint: ENDPOINT, locale: 'de', timezone: 'UTC' });
    expect(linkNote(LINK_ID).alert).toEqual(alert);
  });

  it('reuses the browser’s subscription and does not ask again once allowed: changing the preset is the same request', async () => {
    const { requestPermission, pushManager } = browser({ permission: 'granted', existing: true });
    await turnOn();
    await turnOn({ preset: 'delivery' });
    expect(requestPermission).not.toHaveBeenCalled();
    expect(pushManager.subscribe).not.toHaveBeenCalled();
    expect(mocks.set).toHaveBeenLastCalledWith(LINK_ID, expect.objectContaining({ preset: 'delivery' }), null);
    expect(linkNote(LINK_ID).alert).toEqual({ preset: 'delivery', endpoint: ENDPOINT, locale: 'de', timezone: 'UTC' });
  });

  it('stops at a refusal or a closed prompt, before any subscription', async () => {
    const denied = browser({ answer: 'denied' });
    expect(await failed(turnOn())).toMatchObject({ name: 'AlertError', kind: 'blocked' });
    expect(denied.pushManager.subscribe).not.toHaveBeenCalled();
    const closed = browser({ answer: 'default' });
    expect(await failed(turnOn())).toMatchObject({ kind: 'dismissed' });
    expect(closed.pushManager.getSubscription).not.toHaveBeenCalled();
    browser({ answer: 'default', userAgent: DESKTOP_EDGE });
    expect(await failed(turnOn())).toMatchObject({ kind: 'silent' });
    // Already refused: the browser is not asked again.
    const blocked = browser({ permission: 'denied' });
    expect(await failed(turnOn())).toMatchObject({ kind: 'blocked' });
    expect(blocked.requestPermission).not.toHaveBeenCalled();
    expect(mocks.set).not.toHaveBeenCalled();
    expect(linkNote(LINK_ID).alert).toBeUndefined();
  });

  it('does not ask where it cannot work: no server push, or an iPhone outside its Home Screen app', async () => {
    const { requestPermission } = browser();
    expect(await failed(turnOn({ alerts: { available: false, vapidPublicKey: null } }))).toMatchObject({ kind: 'unsupported' });
    browser({ userAgent: IPHONE });
    expect(await failed(turnOn())).toMatchObject({ kind: 'unsupported' });
    expect(requestPermission).not.toHaveBeenCalled();
  });

  it('waits for a service worker that is still installing, however long a slow line takes', async () => {
    vi.useFakeTimers();
    const { install, pushManager } = browser({ installing: true });
    await registerPwaServiceWorker();
    const outcome = vi.fn();
    const waiting = turnOn().finally(outcome);
    await vi.advanceTimersByTimeAsync(120_000);
    expect(outcome).not.toHaveBeenCalled();
    expect(pushManager.getSubscription).not.toHaveBeenCalled();
    install('activated');
    expect(await waiting).toMatchObject({ endpoint: ENDPOINT });
    expect(mocks.set).toHaveBeenCalledTimes(1);
  });

  it('says so when the service worker could not be installed, and installs it again on the next try', async () => {
    const { install, register, registration, worker } = browser({ installing: true });
    await registerPwaServiceWorker();
    const waiting = failed(turnOn());
    await vi.waitFor(() => expect(register).toHaveBeenCalledTimes(2));
    install('redundant');
    expect(await waiting).toMatchObject({ name: 'AlertError', kind: 'worker' });
    expect(mocks.set).not.toHaveBeenCalled();
    register.mockImplementationOnce(async () => Object.assign(registration, { active: Object.assign(worker, { state: 'activated' }) }));
    expect(await turnOn()).toMatchObject({ endpoint: ENDPOINT });
  });

  it('gives up on a subscription the browser refuses', async () => {
    const { pushManager } = browser();
    pushManager.subscribe.mockRejectedValueOnce(new DOMException('Registration failed', 'AbortError'));
    expect(await failed(turnOn())).toMatchObject({ kind: 'failed' });
    expect(mocks.set).not.toHaveBeenCalled();
  });

  it('names each failure with one word for analytics, never the error itself', () => {
    expect(['blocked', 'dismissed', 'silent', 'unsupported', 'worker', 'failed'].map((kind) => alertFailure(new AlertError(kind as AlertError['kind']))))
      .toEqual(['blocked', 'dismissed', 'silent', 'unsupported', 'worker', 'subscription']);
    expect(['offline', 'server', 'unconfigured', 'full', 'stopped', 'unavailable', 'burst', 'validation']
      .map((kind) => alertFailure(new ParcelLinkError(kind as ParcelLinkError['kind']))))
      .toEqual(['offline', 'server', 'server', 'refused', 'refused', 'refused', 'refused', 'refused']);
    expect(alertFailure(new ParcelLinkError('server', { down: { planned: false, backAround: null, unanswered: true } }))).toBe('offline');
    expect(alertFailure(new TypeError('secret detail'))).toBe('other');
  });

  it('passes the server’s refusal on, and drops a subscription it made only for this alert', async () => {
    const fresh = browser();
    mocks.set.mockRejectedValueOnce(new ParcelLinkError('full'));
    expect(await failed(turnOn())).toMatchObject({ kind: 'full' });
    expect(fresh.subscription.unsubscribe).toHaveBeenCalledTimes(1);
    expect(linkNote(LINK_ID).alert).toBeUndefined();
    // A subscription that was there before belongs to other parcels or an account too: it stays.
    const kept = browser({ permission: 'granted', existing: true });
    mocks.set.mockRejectedValueOnce(new ParcelLinkError('unconfigured'));
    const refusal = await failed(turnOn());
    expect(refusal).toBeInstanceOf(ParcelLinkError);
    expect(refusal).not.toBeInstanceOf(AlertError);
    expect(kept.subscription.unsubscribe).not.toHaveBeenCalled();
  });

  it('keeps one parcel’s subscription when the server refuses another’s, turned on in the same wait', async () => {
    const { install, pushManager, subscription } = browser({ installing: true });
    await registerPwaServiceWorker();
    mocks.set.mockImplementation(async (id: string) => {
      if (id !== OTHER_LINK_ID) return;
      await vi.waitFor(() => expect(linkNote(LINK_ID).alert).toBeDefined());
      throw new ParcelLinkError('full');
    });
    const taken = turnOn(), refused = failed(turnOn({ linkId: OTHER_LINK_ID }));
    await new Promise((resolve) => { setTimeout(resolve); });
    install('activated');
    expect(await taken).toMatchObject({ endpoint: ENDPOINT });
    expect(await refused).toMatchObject({ kind: 'full' });
    // Neither found one before it, so each made its own: the browser holds a single one.
    expect(pushManager.subscribe).toHaveBeenCalledTimes(2);
    expect(subscription.unsubscribe).not.toHaveBeenCalled();
  });

  it('in the demo asks for permission and remembers the alert, without a push service', async () => {
    const { requestPermission, pushManager } = browser();
    const alert = await turnOn({ alerts: DEMO, preset: 'all', locale: 'en' });
    expect(requestPermission).toHaveBeenCalledTimes(1);
    expect(pushManager.subscribe).not.toHaveBeenCalled();
    expect(alert.endpoint).toMatch(/^demo:/);
    expect(mocks.set).toHaveBeenCalledWith(LINK_ID, { subscription: { endpoint: alert.endpoint, keys: { p256dh: 'demo', auth: 'demo' } }, preset: 'all', locale: 'en', timezone: 'UTC' }, null);
    // Changing the preset keeps the same stand-in address.
    expect((await turnOn({ alerts: DEMO, preset: 'delivery' })).endpoint).toBe(alert.endpoint);
  });
});

describe('the alert a browser has', () => {
  it('is the noted one while the browser still allows it and holds the same subscription', async () => {
    browser({ permission: 'granted', existing: true });
    expect(await deviceAlert(LINK_ID)).toBeNull();
    noteLink(LINK_ID, { alert: { preset: 'all', endpoint: ENDPOINT } });
    expect(await deviceAlert(LINK_ID)).toEqual({ preset: 'all', endpoint: ENDPOINT });
  });

  it('is gone once the permission is withdrawn or the subscription changed, whatever was noted', async () => {
    const granted = browser({ permission: 'granted', existing: true });
    noteLink(LINK_ID, { alert: { preset: 'all', endpoint: ENDPOINT } });
    granted.drop();
    expect(await deviceAlert(LINK_ID)).toBeNull();
    expect(linkNote(LINK_ID).alert).toBeUndefined();

    noteLink(LINK_ID, { alert: { preset: 'all', endpoint: ENDPOINT } });
    browser({ permission: 'denied', existing: true });
    expect(await deviceAlert(LINK_ID)).toBeNull();
    expect(linkNote(LINK_ID).alert).toBeUndefined();

    // A demo alert has no subscription to compare: the permission alone decides.
    noteLink(LINK_ID, { alert: { preset: 'all', endpoint: 'demo:1' } });
    browser({ permission: 'granted' });
    expect(await deviceAlert(LINK_ID)).toEqual({ preset: 'all', endpoint: 'demo:1' });
    expect(mocks.active).not.toHaveBeenCalled();
  });

  it('is gone once the server ended it, and stays while the server cannot be asked', async () => {
    browser({ permission: 'granted', existing: true });
    noteLink(LINK_ID, { alert: { preset: 'all', endpoint: ENDPOINT } });
    expect(await deviceAlert(LINK_ID)).toEqual({ preset: 'all', endpoint: ENDPOINT });
    expect(mocks.active).toHaveBeenCalledExactlyOnceWith(LINK_ID, ENDPOINT);

    mocks.active.mockRejectedValueOnce(new ParcelLinkError('offline'));
    expect(await deviceAlert(LINK_ID)).toEqual({ preset: 'all', endpoint: ENDPOINT });
    expect(linkNote(LINK_ID).alert).toBeDefined();

    mocks.active.mockResolvedValueOnce(false);
    expect(await deviceAlert(LINK_ID)).toBeNull();
    expect(linkNote(LINK_ID).alert).toBeUndefined();

    // An alert turned on again while the server was asked about the old one stays.
    noteLink(LINK_ID, { alert: { preset: 'all', endpoint: ENDPOINT } });
    mocks.active.mockImplementationOnce(async () => {
      noteLink(LINK_ID, { alert: { preset: 'delivery', endpoint: ENDPOINT } });
      return false;
    });
    expect(await deviceAlert(LINK_ID)).toBeNull();
    expect(linkNote(LINK_ID).alert).toEqual({ preset: 'delivery', endpoint: ENDPOINT });
  });

  it('turns off on the server and on the device, leaving the browser’s subscription for its other uses', async () => {
    const { subscription } = browser({ permission: 'granted', existing: true });
    await turnOffAlert(LINK_ID);
    expect(mocks.remove).not.toHaveBeenCalled();
    noteLink(LINK_ID, { alert: { preset: 'all', endpoint: ENDPOINT } });
    await turnOffAlert(LINK_ID);
    expect(mocks.remove).toHaveBeenCalledExactlyOnceWith(LINK_ID, ENDPOINT);
    expect(linkNote(LINK_ID).alert).toBeUndefined();
    expect(subscription.unsubscribe).not.toHaveBeenCalled();
    // A server that cannot be reached leaves the alert noted: it is still on.
    noteLink(LINK_ID, { alert: { preset: 'all', endpoint: ENDPOINT } });
    mocks.remove.mockRejectedValueOnce(new ParcelLinkError('offline'));
    await expect(turnOffAlert(LINK_ID)).rejects.toMatchObject({ kind: 'offline' });
    expect(linkNote(LINK_ID).alert).toBeDefined();
  });
});

describe('the alert of a parcel an account has just kept', () => {
  const auth = { userId: 'user-1', getAccessToken: async () => 'token' };
  const answers = (response: () => Promise<Response>) => {
    const fetch = vi.fn<typeof globalThis.fetch>(response);
    vi.stubGlobal('fetch', fetch);
    return fetch;
  };
  beforeEach(() => { noteLink(LINK_ID, { alert: { preset: 'important', endpoint: ENDPOINT } }); });

  it('ends once the account’s notifications reach this browser and tell of the parcel', async () => {
    const fetch = answers(async () => Response.json({ active: true, expired: false }));
    const ending = endKeptParcelAlert(LINK_ID, auth);
    // The device forgets the parcel, and its alert's note, right after.
    forgetAllLinkNotes();
    await ending;
    const [path, init] = fetch.mock.calls[0];
    expect([init?.method, path, JSON.parse(String(init?.body))]).toEqual(['POST', '/api/push/subscriptions/status', { endpoint: ENDPOINT }]);
    expect(mocks.remove).toHaveBeenCalledExactlyOnceWith(LINK_ID, ENDPOINT);
  });

  it('goes on in a browser the account’s notifications don’t reach, or while the server can’t say', async () => {
    answers(async () => Response.json({ active: false, expired: false }));
    await endKeptParcelAlert(LINK_ID, auth);
    answers(async () => Response.json({ error: 'Unavailable' }, { status: 503 }));
    await endKeptParcelAlert(LINK_ID, auth);
    answers(() => Promise.reject(new TypeError('Failed to fetch')));
    await endKeptParcelAlert(LINK_ID, auth);
    expect(mocks.remove).not.toHaveBeenCalled();
  });

  it('asks nothing about a parcel without one, and fails nobody when it could not be ended', async () => {
    const fetch = answers(async () => Response.json({ active: true, expired: false }));
    await endKeptParcelAlert(OTHER_LINK_ID, auth);
    expect(fetch).not.toHaveBeenCalled();
    mocks.remove.mockRejectedValueOnce(new ParcelLinkError('offline'));
    await expect(endKeptParcelAlert(LINK_ID, auth)).resolves.toBeUndefined();
  });
});

describe('the language and time zone of a browser’s alerts', () => {
  const KEYS = { endpoint: ENDPOINT, keys: { p256dh: 'p256dh-key', auth: 'auth-secret' } };

  it('gives an alert in another language the app’s, with what it announces, and asks nothing once it has it', async () => {
    const { requestPermission, pushManager } = browser({ permission: 'granted', existing: true });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    noteLink(LINK_ID, { alert: { preset: 'delivery', endpoint: ENDPOINT, locale: 'de' } });
    // Noted before alerts kept their language: sent once.
    noteLink(OTHER_LINK_ID, { alert: { preset: 'all', endpoint: ENDPOINT } });
    await followAlertLanguage('fr');
    expect(mocks.set.mock.calls).toEqual([
      [LINK_ID, { subscription: KEYS, preset: 'delivery', locale: 'fr', timezone: 'UTC' }, OWNER_KEY],
      [OTHER_LINK_ID, { subscription: KEYS, preset: 'all', locale: 'fr', timezone: 'UTC' }, undefined],
    ]);
    expect(linkNote(LINK_ID).alert).toEqual({ preset: 'delivery', endpoint: ENDPOINT, locale: 'fr', timezone: 'UTC' });
    expect(linkNote(OTHER_LINK_ID).alert).toEqual({ preset: 'all', endpoint: ENDPOINT, locale: 'fr', timezone: 'UTC' });

    mocks.set.mockClear();
    pushManager.getSubscription.mockClear();
    await followAlertLanguage('fr');
    expect(mocks.set).not.toHaveBeenCalled();
    expect(pushManager.getSubscription).not.toHaveBeenCalled();
    expect(requestPermission).not.toHaveBeenCalled();
    expect(pushManager.subscribe).not.toHaveBeenCalled();
  });

  it('leaves alone what this browser no longer receives, and the demo’s', async () => {
    noteLink(LINK_ID, { alert: { preset: 'all', endpoint: ENDPOINT, locale: 'de' } });
    noteLink(OTHER_LINK_ID, { alert: { preset: 'all', endpoint: 'demo:1', locale: 'de' } });
    // Not allowed: nothing is asked of the browser, nor of the server.
    const { requestPermission } = browser();
    await followAlertLanguage('it');
    expect(requestPermission).not.toHaveBeenCalled();
    // Allowed, without a subscription.
    browser({ permission: 'granted' });
    await followAlertLanguage('it');
    // On a subscription the browser has since replaced.
    noteLink(LINK_ID, { alert: { preset: 'all', endpoint: 'https://push.example.test/send/old', locale: 'de' } });
    browser({ permission: 'granted', existing: true });
    await followAlertLanguage('it');
    expect(mocks.set).not.toHaveBeenCalled();
    expect(linkNote(LINK_ID).alert?.locale).toBe('de');
    expect(linkNote(OTHER_LINK_ID).alert?.locale).toBe('de');
  });

  it('notes a link that has nothing to update, and leaves the rest for later when the server cannot answer', async () => {
    browser({ permission: 'granted', existing: true });
    noteLink(LINK_ID, { alert: { preset: 'all', endpoint: ENDPOINT, locale: 'de' } });
    noteLink(OTHER_LINK_ID, { alert: { preset: 'important', endpoint: ENDPOINT, locale: 'de' } });
    mocks.set.mockRejectedValueOnce(new ParcelLinkError('unavailable')).mockRejectedValueOnce(new ParcelLinkError('offline'));
    await expect(followAlertLanguage('pl')).rejects.toMatchObject({ kind: 'offline' });
    expect(linkNote(LINK_ID).alert?.locale).toBe('pl');
    expect(linkNote(OTHER_LINK_ID).alert?.locale).toBe('de');

    await followAlertLanguage('pl');
    expect(mocks.set).toHaveBeenLastCalledWith(OTHER_LINK_ID, { subscription: KEYS, preset: 'important', locale: 'pl', timezone: 'UTC' }, undefined);
    expect(mocks.set).toHaveBeenCalledTimes(3);
    expect(linkNote(OTHER_LINK_ID).alert).toEqual({ preset: 'important', endpoint: ENDPOINT, locale: 'pl', timezone: 'UTC' });
  });

  it('keeps a preset chosen while it asked, and leaves an alert turned off meanwhile off', async () => {
    browser({ permission: 'granted', existing: true });
    noteLink(LINK_ID, { alert: { preset: 'all', endpoint: ENDPOINT, locale: 'de' } });
    noteLink(OTHER_LINK_ID, { alert: { preset: 'all', endpoint: ENDPOINT, locale: 'de' } });
    mocks.set.mockImplementationOnce(async () => {
      noteLink(LINK_ID, { alert: { preset: 'delivery', endpoint: ENDPOINT, locale: 'es' } });
      noteLink(OTHER_LINK_ID, { alert: null });
    });
    await followAlertLanguage('es');
    expect(mocks.set).toHaveBeenCalledTimes(1);
    expect(linkNote(LINK_ID).alert).toEqual({ preset: 'delivery', endpoint: ENDPOINT, locale: 'es', timezone: 'UTC' });
    expect(linkNote(OTHER_LINK_ID).alert).toBeUndefined();
  });

  it('gives an alert the browser’s time zone once it is somewhere else, and none where the browser names no zone', async () => {
    browser({ permission: 'granted', existing: true });
    noteLink(LINK_ID, { alert: { preset: 'all', endpoint: ENDPOINT, locale: 'de', timezone: 'UTC' } });
    noteLink(OTHER_LINK_ID, { alert: { preset: 'important', endpoint: ENDPOINT, locale: 'de', timezone: 'UTC' } });
    await followAlertLanguage('de');
    expect(mocks.set).not.toHaveBeenCalled();

    const zone = vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions');
    zone.mockReturnValue({ ...new Intl.DateTimeFormat().resolvedOptions(), timeZone: 'America/Bogota' });
    noteLink(OTHER_LINK_ID, { alert: { preset: 'important', endpoint: ENDPOINT, locale: 'de', timezone: 'America/Bogota' } });
    await followAlertLanguage('de');
    expect(mocks.set.mock.calls).toEqual([[LINK_ID, { subscription: KEYS, preset: 'all', locale: 'de', timezone: 'America/Bogota' }, undefined]]);
    expect(linkNote(LINK_ID).alert).toEqual({ preset: 'all', endpoint: ENDPOINT, locale: 'de', timezone: 'America/Bogota' });

    // A browser without a zone's name keeps what the server was last given.
    zone.mockReturnValue({ ...new Intl.DateTimeFormat().resolvedOptions(), timeZone: undefined as unknown as string });
    mocks.set.mockClear();
    await followAlertLanguage('de');
    await followAlertLanguage('fr');
    expect(mocks.set.mock.calls.map(([id, input]) => [id, input]).sort()).toEqual([
      [LINK_ID, { subscription: KEYS, preset: 'all', locale: 'fr' }],
      [OTHER_LINK_ID, { subscription: KEYS, preset: 'important', locale: 'fr' }],
    ].sort());
    expect(linkNote(LINK_ID).alert).toEqual({ preset: 'all', endpoint: ENDPOINT, locale: 'fr', timezone: 'America/Bogota' });
    zone.mockRestore();
  });
});
