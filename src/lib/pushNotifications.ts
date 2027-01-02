import type { AlertsReason } from './analytics';
import { ApiAuthenticationError, authenticatedFetch, type ApiAuth } from './apiClient';
import type { Locale } from '../i18n';
import { linkAlertsUse, moveLinkAlerts, prepareLinkAlertMove } from '../peek/alerts';
import { activeWorker } from './pwaUpdates';
import { accountsLeft, forgetLeft, leaveOtherAccounts, leftWithAlerts, noteLeft, noteRenewalCheck, noteSent, renewalCheckDue, sentEndpoint, wasSent } from './pushAccounts';
import { decodePublicKey } from './pushKey';
import { askForNotifications, SilentRequestError } from './silentRequest';
import type {
  ApiOkResponse,
  ApiNotificationPreferences,
  ApiNotificationStage,
  ApiPushConfigResponse,
  ApiPushSubscriptionResponse,
  ApiPushSubscriptionStatusResponse,
} from '../generated/apiContract';

export type NotificationPreferences = ApiNotificationPreferences;
export type NotificationStage = ApiNotificationStage;

export {
  ALL_NOTIFICATION_STAGES,
  DELIVERY_DAY_NOTIFICATION_STAGES,
  IMPORTANT_NOTIFICATION_STAGES,
} from './notificationPresets';

export type PushState =
  | { kind: 'unsupported' }
  | { kind: 'install' }
  | { kind: 'unavailable' }
  | { kind: 'prompt'; publicKey: string }
  | { kind: 'blocked' }
  | { kind: 'enabled'; publicKey: string };

const nameOf = (error: unknown) => (error as Partial<Error> | null | undefined)?.name;

/**
 * What kept the account's alerts from turning on, with the word analytics counts it by. A browser's own error keeps its
 * name and message, by which `userErrorKey` finds the reader's words.
 */
export class PushSetupError extends Error {
  constructor(readonly reason: AlertsReason, message: string, cause?: unknown) {
    super(message, { cause });
    this.name = nameOf(cause) ?? 'PushSetupError';
  }
}

/** Why turning the account's alerts on failed, as `alertFailure` says it of a parcel link's: one fixed word, never the error itself. */
export function pushFailure(error: unknown): AlertsReason {
  if (error instanceof SilentRequestError) return 'silent';
  if (error instanceof PushSetupError) return error.reason;
  // The sign-in ended, or another account's took its place meanwhile.
  if (error instanceof ApiAuthenticationError || nameOf(error) === 'AbortError') return 'signed-out';
  // Of the requests' own failures, the line dropped or their time ran out.
  return error instanceof TypeError || nameOf(error) === 'TimeoutError' ? 'offline' : 'other';
}

type BadgeNavigator = { clearAppBadge?: () => Promise<void> };
type VisibilityDocument = Pick<
  Document,
  'visibilityState' | 'addEventListener' | 'removeEventListener'
>;

/** Clear stale OS app badges on launch and whenever the PWA returns to the foreground. */
export function enableAppBadgeClearing(
  appNavigator: BadgeNavigator = navigator as BadgeNavigator,
  page: VisibilityDocument = document,
): () => void {
  const clearWhenVisible = () => {
    if (page.visibilityState !== 'visible') return;
    void appNavigator.clearAppBadge?.().catch(() => undefined);
  };

  clearWhenVisible();
  page.addEventListener('visibilitychange', clearWhenVisible);
  return () => page.removeEventListener('visibilitychange', clearWhenVisible);
}

async function request<T>(path: string, auth?: ApiAuth, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Content-Type', 'application/json');
  const response = await authenticatedFetch(path, auth, { ...init, headers });
  const body = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) throw new PushSetupError(response.status >= 500 ? 'server' : 'refused', body.error || 'Notification settings are unavailable');
  return body as T;
}

function supported(): boolean {
  return (
    'serviceWorker' in navigator &&
    typeof window.PushManager !== 'undefined' &&
    typeof window.Notification !== 'undefined'
  );
}

export async function inspectPushState(auth?: ApiAuth): Promise<PushState> {
  const needsInstallation = (/iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
    && !window.matchMedia?.('(display-mode: standalone)').matches
    && !(navigator as Navigator & { standalone?: boolean }).standalone;
  if (!supported() && !needsInstallation) return { kind: 'unsupported' };
  const config = await request<ApiPushConfigResponse>('/api/push/config', auth);
  if (!config.available || !config.publicKey) return { kind: 'unavailable' };
  if (needsInstallation) return { kind: 'install' };
  if (Notification.permission === 'denied') return { kind: 'blocked' };
  // On a first visit the browser may still be installing the worker, or have failed to: it has no subscription then.
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  // The browser keeps its subscription after the server removed or expired it,
  // so a signed-in device counts as enabled only while the server delivers to it.
  const active = subscription && (!auth || (await request<ApiPushSubscriptionStatusResponse>(
    '/api/push/subscriptions/status',
    auth,
    { method: 'POST', body: JSON.stringify({ endpoint: subscription.endpoint }) },
  )).active);
  return active
    ? { kind: 'enabled', publicKey: config.publicKey }
    : { kind: 'prompt', publicKey: config.publicKey };
}

export async function getNotificationPreferences(
  auth: ApiAuth,
): Promise<NotificationPreferences> {
  return request<ApiNotificationPreferences>('/api/push/preferences', auth);
}

export async function saveNotificationPreferences(
  preferences: Partial<NotificationPreferences>,
  auth: ApiAuth,
): Promise<NotificationPreferences> {
  return request<ApiNotificationPreferences>('/api/push/preferences', auth, {
    method: 'PATCH',
    body: JSON.stringify(preferences),
  });
}

export async function enablePushNotifications(
  publicKey: string,
  auth?: ApiAuth,
  locale: Locale = 'en',
): Promise<boolean> {
  const { permission, silent } = await askForNotifications();
  if (silent) throw new SilentRequestError();
  if (permission !== 'granted') throw new PushSetupError(permission === 'denied' ? 'blocked' : 'dismissed', 'Notifications were not allowed');
  // An account that left this browser goes off the subscription before this one goes on it, now if it couldn't be before:
  // afterwards the server would no longer know that its alerts came here, nor this browser that they should come back.
  await (auth ? leaveOtherAccounts(() => auth.userId) : accountsLeft());
  const registration = await activeWorker();
  if (!registration) throw new PushSetupError('worker', 'This browser could not install Peek');
  const refused = (error: Error) => { throw new PushSetupError('subscription', error.message, error); };
  const subscribe = () => registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: decodePublicKey(publicKey),
  }).catch(refused);
  const register = async (subscription: PushSubscription, created: boolean) => {
    try {
      const result = await request<ApiPushSubscriptionResponse>('/api/push/subscriptions', auth, {
        method: 'POST',
        body: JSON.stringify({ ...subscription.toJSON(), locale }),
      });
      if (auth) {
        noteSent(auth.userId, { endpoint: subscription.endpoint, locale });
        forgetLeft(auth.userId);
      }
      return result.testSent;
    } catch (error) {
      // An alert on a parcel link, turned on meanwhile, keeps it.
      if (created && !linkAlertsUse(subscription.endpoint)) await subscription.unsubscribe();
      throw error;
    }
  };
  const existing = await registration.pushManager.getSubscription().catch(refused);
  if (!existing) return register(await subscribe(), true);
  if (await register(existing, false)) return true;
  // A kept subscription can be one the push service already dropped. Replace it
  // once rather than registering an endpoint that cannot receive alerts. The
  // alerts this browser turned on for parcel links move to the new one, which
  // then stays for them even if the account's request fails. The account's come
  // back at its next start here if this ends halfway.
  if (auth) noteLeft(auth.userId, existing.endpoint);
  await request<ApiOkResponse>('/api/push/subscriptions', auth, {
    method: 'DELETE',
    body: JSON.stringify({ endpoint: existing.endpoint }),
  }).catch(() => undefined);
  prepareLinkAlertMove(existing.endpoint, decodePublicKey(publicKey));
  await existing.unsubscribe().catch(() => false);
  const replacement = await subscribe();
  await moveLinkAlerts(existing.endpoint, replacement);
  return register(replacement, true);
}

/**
 * Gives the account's push subscription on this browser the app's language,
 * which the server writes its alerts in, without resetting the delivery cursor
 * or sending a welcome alert. It asks the browser for nothing, and the server
 * only when this subscription last gave the account another language: without
 * a permission and a subscription there is nothing to update.
 */
export async function followPushNotificationLocale(locale: Locale, auth: ApiAuth): Promise<void> {
  if (!supported() || Notification.permission !== 'granted') return;
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription || wasSent(auth.userId, subscription.endpoint, locale)) return;
  await request<ApiOkResponse>('/api/push/subscriptions', auth, {
    method: 'PATCH', body: JSON.stringify({ endpoint: subscription.endpoint, locale }),
  });
  noteSent(auth.userId, { endpoint: subscription.endpoint, locale });
}

/**
 * Brings the account's alerts back to this browser when it lost them without anybody turning them off.
 *
 * - The push service dropped the subscription that carried them: it answered that the address is gone, and the server
 *   turned the account's row off. Turning alerts off and signing out in Settings delete that row instead, so an expired
 *   one is a subscription the reader still wants. It asks about the subscription the browser holds and the one this
 *   browser last gave the account, at most once a day.
 * - The account left this browser, as when its sign-in expired, and is back (`leaveOtherAccounts`).
 *
 * It uses only a permission already granted. The welcome notification says alerts reach this device again. Resolves
 * whether they do.
 */
export async function renewPushSubscription(locale: Locale, auth: ApiAuth, now = Date.now()): Promise<boolean> {
  if (!supported() || Notification.permission !== 'granted') return false;
  await accountsLeft();
  let lost = leftWithAlerts(auth.userId);
  if (!lost) {
    if (!renewalCheckDue(auth.userId, now)) return false;
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) return false;
    const subscription = await registration.pushManager.getSubscription();
    const endpoints = [...new Set([subscription?.endpoint, sentEndpoint(auth.userId)])]
      .filter((endpoint): endpoint is string => Boolean(endpoint));
    for (const endpoint of endpoints) {
      const state = await request<ApiPushSubscriptionStatusResponse>('/api/push/subscriptions/status', auth, {
        method: 'POST', body: JSON.stringify({ endpoint }),
      });
      // Alerts still reach the subscription the browser holds, whatever became of an older one.
      if (state.active && endpoint === subscription?.endpoint) break;
      lost ||= state.expired;
    }
    if (endpoints.length) noteRenewalCheck(auth.userId, now);
  }
  if (!lost) return false;
  const config = await request<ApiPushConfigResponse>('/api/push/config', auth);
  if (!config.available || !config.publicKey) return false;
  const reached = await enablePushNotifications(config.publicKey, auth, locale);
  noteRenewalCheck(auth.userId, now);
  return reached;
}

/**
 * Swaps this browser's push subscription for a new one when the server may
 * still send the account's alerts to it. Those stop: the push service refuses
 * the old one, and the server's next send to it drops the account's row. The
 * alerts this browser turned on for parcel links move to the new subscription;
 * without any, the browser keeps none.
 */
async function replaceSubscription(registration: ServiceWorkerRegistration, old: PushSubscription): Promise<void> {
  const key = old.options?.applicationServerKey;
  prepareLinkAlertMove(old.endpoint, key);
  await old.unsubscribe();
  if (!key || !linkAlertsUse(old.endpoint)) return;
  const replacement = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  await moveLinkAlerts(old.endpoint, replacement);
  if (!linkAlertsUse(replacement.endpoint)) await replacement.unsubscribe();
}

/** Alerts turned off, or an account deleted, leave nothing to follow, renew or bring back here. */
function forgetAccount(userId: string): void {
  noteSent(userId, null);
  forgetLeft(userId);
}

/**
 * Stops the account's alerts on this browser: the toggle in its settings, and
 * signing out. The browser's push subscription also carries the alerts it
 * turned on for parcel links, so once the server says it dropped the account's
 * row, the subscription stays while they use it. When the server can't be
 * told, the subscription is replaced instead, and the error is the caller's.
 */
export async function disablePushNotifications(auth?: ApiAuth): Promise<void> {
  if (auth) forgetAccount(auth.userId);
  if (!('serviceWorker' in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (!registration || !subscription) return;
  try {
    await request<ApiOkResponse>('/api/push/subscriptions', auth, {
      method: 'DELETE',
      body: JSON.stringify({ endpoint: subscription.endpoint }),
      // Sent though the page is closed right after signing out.
      keepalive: true,
    });
  } catch (error) {
    await replaceSubscription(registration, subscription).catch(() => undefined);
    throw error;
  }
  if (!linkAlertsUse(subscription.endpoint)) await subscription.unsubscribe();
}

/**
 * Lets go of this browser's push subscription once the server holds no row of
 * the account's for it, as after the account was deleted. It stays while
 * alerts this browser turned on for parcel links use it.
 */
export async function releasePushSubscription(userId?: string): Promise<void> {
  if (userId) forgetAccount(userId);
  if (!('serviceWorker' in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (subscription && !linkAlertsUse(subscription.endpoint)) await subscription.unsubscribe();
}
