import type { Locale } from '../i18n';
import type { AlertsReason } from '../lib/analytics';
import { authenticatedFetch, type ApiAuth } from '../lib/apiClient';
import { pageLocale } from '../lib/locale';
import { decodePublicKey } from '../lib/pushKey';
import { activeWorker } from '../lib/pwaUpdates';
import { askForNotifications } from '../lib/silentRequest';
import { uid } from '../lib/uid';
import type { ApiPushSubscriptionStatusResponse } from '../generated/apiContract';
import { linkNote, notedAlerts, noteLink, type DeviceAlert } from './deviceNotes';
import { ParcelLinkError, parcelAlertActive, removeParcelAlert, setParcelAlert, type ParcelAlertPreset, type ParcelAlerts } from './links';
import { ownerKeyFor, recentFor } from './recents';

/**
 * "Notify me" without an account: this browser's notifications for one parcel
 * link. Nothing is asked of the browser before someone chooses "Turn on".
 *
 * - `ready`: the browser can be asked.
 * - `install`: an iPhone or iPad outside a Home Screen app, where Safari sends none.
 * - `blocked`: notifications were refused for this site.
 * - `unsupported`: this browser has no notifications.
 * - `unavailable`: this server sends none.
 */
export type AlertSupport = 'ready' | 'install' | 'blocked' | 'unsupported' | 'unavailable';

/**
 * Why turning alerts on stopped short of the server. A refused request reaches the caller as its `ParcelLinkError`.
 * `silent`: Edge put its question behind the bell in its address bar. `worker`: the browser could not install the
 * page's service worker, as when the line drops meanwhile; trying again installs it again.
 */
export class AlertError extends Error {
  constructor(readonly kind: 'blocked' | 'dismissed' | 'silent' | 'unsupported' | 'worker' | 'failed', cause?: unknown) {
    super(`Parcel alert: ${kind}`, { cause });
    this.name = 'AlertError';
  }
}

const REFUSED_KINDS: readonly string[] = ['unavailable', 'stopped', 'full', 'burst', 'daily', 'refused', 'validation'];

/** Why turning alerts on failed, as analytics counts it: one fixed word, never the error itself. */
export function alertFailure(error: unknown): AlertsReason {
  if (error instanceof AlertError) return error.kind === 'failed' ? 'subscription' : error.kind;
  if (!(error instanceof ParcelLinkError)) return 'other';
  if (error.kind === 'offline' || error.down?.unanswered) return 'offline';
  return REFUSED_KINDS.includes(error.kind) ? 'refused' : 'server';
}

/** A demo alert's address: no push service stands behind it. */
const LOCAL_ENDPOINT = 'demo:';

/** As the account's notification settings tell it: iOS only delivers Web Push to a site on the Home Screen. */
function needsInstallation(): boolean {
  return (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
    && !window.matchMedia?.('(display-mode: standalone)').matches
    && !(navigator as Navigator & { standalone?: boolean }).standalone;
}

const hasNotifications = () => typeof window.Notification !== 'undefined';
const hasPush = () => 'serviceWorker' in navigator && typeof window.PushManager !== 'undefined';

/** What this browser can do about alerts for a link, without asking it anything. */
export function alertSupport(alerts: ParcelAlerts | undefined): AlertSupport {
  if (!alerts?.available) return 'unavailable';
  if (needsInstallation()) return 'install';
  // A link without a push key is the device demo's: its alerts never leave the browser.
  if (!hasNotifications() || (alerts.vapidPublicKey && !hasPush())) return 'unsupported';
  return Notification.permission === 'denied' ? 'blocked' : 'ready';
}

function pushKeys(subscription: PushSubscription): { endpoint: string; keys: { p256dh: string; auth: string } } {
  const { endpoint, keys } = subscription.toJSON();
  if (!endpoint || !keys?.p256dh || !keys.auth) throw new AlertError('failed');
  return { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } };
}

/**
 * The alert this browser still has on the link, or null. A browser that
 * withdrew its permission or lost its push subscription has none, whatever it
 * noted earlier, and neither has one the server ended: it ends an alert with
 * the journey, or once the push service refused the subscription, which the
 * browser keeps. A server that can't be asked leaves the noted alert on.
 */
export async function deviceAlert(linkId: string): Promise<DeviceAlert | null> {
  const noted = linkNote(linkId).alert;
  if (!noted) return null;
  if (noted.move) return noted;
  let live = hasNotifications() && Notification.permission === 'granted';
  if (live && !noted.endpoint.startsWith(LOCAL_ENDPOINT)) {
    try {
      const registration = hasPush() ? await navigator.serviceWorker.getRegistration() : undefined;
      live = (await registration?.pushManager.getSubscription())?.endpoint === noted.endpoint
        && await parcelAlertActive(linkId, noted.endpoint).catch(() => true);
    } catch {
      live = false;
    }
  }
  // Only the alert asked about: one turned on or changed meanwhile stays.
  if (!live && sameAlert(linkNote(linkId).alert, noted)) noteLink(linkId, { alert: null });
  return live ? noted : null;
}

function sameAlert(one: DeviceAlert | undefined, other: DeviceAlert): boolean {
  return one?.endpoint === other.endpoint && one.preset === other.preset && one.locale === other.locale
    && one.timezone === other.timezone && !one.move;
}

/** The browser's IANA time zone, which the server words a link's alert in, or none where the browser has no name for it. */
export function deviceTimeZone(): string | undefined {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return typeof zone === 'string' && zone.length > 0 && zone.length <= 64 ? zone : undefined;
  } catch {
    return undefined;
  }
}

/** The alert as noted once the server was given its language and the browser's zone. */
function noted(alert: Omit<DeviceAlert, 'timezone'>, timezone: string | undefined): DeviceAlert {
  return { ...alert, ...timezone ? { timezone } : {} };
}

/**
 * Turns this browser's alerts on for a link, or changes what they announce.
 * This is the one place that asks for the notification permission and creates
 * a push subscription. The browser's subscription is shared with every other
 * parcel and with a signed-in account, so an existing one is reused.
 */
export async function turnOnAlert({ linkId, key, alerts, preset, locale }: {
  linkId: string;
  /** The owner key, when this device holds it: an owner's alert outlives a stop of the sharing. */
  key?: string | null;
  alerts: ParcelAlerts | undefined;
  preset: ParcelAlertPreset;
  locale: Locale;
}): Promise<DeviceAlert> {
  const support = alertSupport(alerts);
  if (support === 'blocked') throw new AlertError('blocked');
  if (support !== 'ready') throw new AlertError('unsupported');
  const { permission, silent } = await askForNotifications();
  if (silent) throw new AlertError('silent');
  if (permission !== 'granted') throw new AlertError(permission === 'denied' ? 'blocked' : 'dismissed');

  let subscription: PushSubscription | null = null;
  let created = false;
  let address: { endpoint: string; keys: { p256dh: string; auth: string } };
  if (alerts!.vapidPublicKey) {
    const registration = await activeWorker();
    if (!registration) throw new AlertError('worker');
    try {
      subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: decodePublicKey(alerts!.vapidPublicKey) });
        created = true;
      }
    } catch (error) {
      throw new AlertError('failed', error);
    }
    address = pushKeys(subscription);
  } else {
    const noted = linkNote(linkId).alert?.endpoint;
    address = { endpoint: noted?.startsWith(LOCAL_ENDPOINT) ? noted : `${LOCAL_ENDPOINT}${uid()}`, keys: { p256dh: 'demo', auth: 'demo' } };
  }

  const timezone = deviceTimeZone();
  try {
    await setParcelAlert(linkId, { subscription: address, preset, locale, timezone }, key);
  } catch (error) {
    // A subscription made for this alert alone does not outlive its refusal.
    if (created && !linkAlertsUse(address.endpoint)) await subscription?.unsubscribe().catch(() => false);
    throw error;
  }
  const alert = noted({ preset, endpoint: address.endpoint, locale }, timezone);
  noteLink(linkId, { alert });
  return alert;
}

/** Refusals that hold for as long as the link does: the alert has nothing to update, and is not tried again. */
const SETTLED: readonly string[] = ['unavailable', 'stopped', 'full', 'validation'];

/**
 * Gives this browser's alerts on parcel links the app's language, which the
 * server writes them in, as when the reader turned them on, and the browser's
 * time zone, which it words their times in. It asks the browser for nothing,
 * and the server only about an alert last given another language or zone that
 * this browser still receives. One link at a time; a failure leaves the rest
 * for the next start or change of language.
 */
export async function followAlertLanguage(locale: Locale): Promise<void> {
  if (pendingMoves().length) await retryMoves();
  const timezone = deviceTimeZone();
  const behind = (alert: DeviceAlert) => alert.locale !== locale || (timezone !== undefined && alert.timezone !== timezone);
  const stale = () => notedAlerts().filter(([, alert]) => !alert.move && behind(alert) && !alert.endpoint.startsWith(LOCAL_ENDPOINT));
  if (stale().length === 0 || !hasNotifications() || Notification.permission !== 'granted' || !hasPush()) return;
  const subscription = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
  if (!subscription) return;
  const address = pushKeys(subscription);
  for (const [linkId] of stale()) {
    // Read as it is now: the reader may have changed or turned off the alert while an earlier link was asked.
    const alert = linkNote(linkId).alert;
    // An alert on another subscription no longer reaches this browser: the parcel page forgets it.
    if (!alert || !behind(alert) || alert.endpoint !== address.endpoint) continue;
    try {
      await setParcelAlert(linkId, { subscription: address, preset: alert.preset, locale, timezone }, recentFor(linkId)?.key);
    } catch (error) {
      if (!(error instanceof ParcelLinkError) || !SETTLED.includes(error.kind)) throw error;
    }
    const current = linkNote(linkId).alert;
    if (current?.endpoint === alert.endpoint) noteLink(linkId, { alert: noted({ ...current, locale }, timezone) });
  }
}

/**
 * Turns this browser's alerts off for a link. The browser's push subscription
 * stays: other parcels and a signed-in account may be using it.
 */
export async function turnOffAlert(linkId: string): Promise<void> {
  const off = moving.then(async () => {
    const noted = linkNote(linkId).alert;
    if (!noted) return;
    await removeParcelAlert(linkId, noted.endpoint);
    noteLink(linkId, { alert: null });
  });
  moving = off.catch(() => undefined);
  await off;
}

/**
 * Ends this browser's alert on a parcel the account has just kept, where the account's notifications tell of the parcel
 * from now on. The device forgets the parcel and the alert's note with it, so nobody could turn it off here once the
 * account has left. Without the account's notifications here, the alert goes on. Never rejects: the parcel is kept.
 */
export async function endKeptParcelAlert(linkId: string, auth: ApiAuth): Promise<void> {
  const endpoint = linkNote(linkId).alert?.endpoint;
  if (!endpoint) return;
  try {
    const response = await authenticatedFetch('/api/push/subscriptions/status', auth, { method: 'POST', body: JSON.stringify({ endpoint }) });
    if (response.ok && (await response.json() as ApiPushSubscriptionStatusResponse).active) await removeParcelAlert(linkId, endpoint);
  } catch { /* The server passes over the alert while the account's notifications go here. */ }
}

/**
 * Whether alerts this browser turned on for parcel links use a push
 * subscription. They share it with a signed-in account's.
 */
export function linkAlertsUse(endpoint: string): boolean {
  return notedAlerts().some(([, alert]) => alert.endpoint === endpoint);
}

const pendingMoves = () => notedAlerts().filter(([, alert]) => alert.move);
const RETRY_MS = 60_000;
let timer: ReturnType<typeof setTimeout> | undefined;
let moving: Promise<void> = Promise.resolve();

function scheduleMoves() {
  clearTimeout(timer);
  const next = Math.min(...pendingMoves().map(([, alert]) => alert.move!.retryAt));
  if (Number.isFinite(next)) timer = setTimeout(() => { void retryMoves(); }, Math.max(1000, next - Date.now()));
}

/** Save the intent before unsubscribing, including when the replacement subscription itself fails. */
export function prepareLinkAlertMove(endpoint: string, key: ArrayBuffer | null) {
  for (const [id, alert] of notedAlerts()) {
    if (alert.endpoint === endpoint) noteLink(id, { alert: { ...alert, move: {
      publicKey: key ? btoa(String.fromCharCode(...new Uint8Array(key))) : '', retryAt: alert.move?.retryAt ?? 0,
    } } });
  }
  if (pendingMoves().length) {
    clearTimeout(timer);
    timer = setTimeout(() => { void retryMoves(); }, RETRY_MS);
  }
}

function postpone(until: number) {
  for (const [id, alert] of pendingMoves()) {
    noteLink(id, { alert: { ...alert, move: { ...alert.move!, retryAt: Math.max(until, alert.move!.retryAt) } } });
  }
}

async function deliverMoves(subscription?: PushSubscription) {
  const due = pendingMoves().filter(([, alert]) => alert.move!.retryAt <= Date.now());
  if (!due.length) return;
  if (!subscription) {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration || Notification.permission !== 'granted') return postpone(Date.now() + RETRY_MS);
    subscription = await registration.pushManager.getSubscription() ?? await registration.pushManager.subscribe({
      userVisibleOnly: true, applicationServerKey: decodePublicKey(due[0]![1].move!.publicKey),
    });
  }
  const address = pushKeys(subscription);
  const timezone = deviceTimeZone();
  for (const [id] of due) {
    const alert = linkNote(id).alert;
    if (!alert?.move) continue;
    const locale = alert.locale ?? pageLocale() ?? 'en';
    noteLink(id, { alert: { ...alert, endpoint: address.endpoint } });
    try {
      await setParcelAlert(id, { subscription: address, preset: alert.preset, locale, timezone }, ownerKeyFor(id));
    } catch (error) {
      // A shared throttle pauses the batch. A refusal for this link leaves the other links free to move: one that
      // holds for as long as the link does ends its alert, which the old subscription no longer receives either.
      if (error instanceof ParcelLinkError && error.retryAfterSeconds !== null) throw error;
      const current = linkNote(id).alert;
      if (current?.move && current.endpoint === address.endpoint) {
        noteLink(id, { alert: error instanceof ParcelLinkError && SETTLED.includes(error.kind) ? null
          : { ...current, move: { ...current.move, retryAt: Date.now() + RETRY_MS } } });
      }
      continue;
    }
    const current = linkNote(id).alert;
    if (current?.move && current.endpoint === address.endpoint) {
      noteLink(id, { alert: noted({ endpoint: address.endpoint, preset: alert.preset, locale }, timezone) });
    }
  }
}

function retryMoves(subscription?: PushSubscription): Promise<void> {
  moving = moving.then(() => deliverMoves(subscription)).catch((error: unknown) => {
    const seconds = error instanceof ParcelLinkError ? error.retryAfterSeconds : null;
    postpone(Date.now() + (seconds ? seconds * 1000 : RETRY_MS));
  }).finally(scheduleMoves);
  return moving;
}

/** Keep the new subscription for every intended move, including those still waiting on a rate limit. */
export async function moveLinkAlerts(from: string, to: PushSubscription): Promise<void> {
  for (const [id, alert] of pendingMoves()) {
    if (alert.endpoint === from) noteLink(id, { alert: { ...alert, endpoint: to.endpoint } });
  }
  await retryMoves(to);
}
