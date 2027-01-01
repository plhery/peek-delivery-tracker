import catalog from '../../shared/analytics.json';
import { noteChatGPTVisit } from './codeFirst';
import { type CodeReloadCause, takeCodeReload } from './codeReloads';
import { countBrowser, forgetCountingId } from './counting';
import { PAGE_LANGUAGES, pageLocale, SUPPORTED_LOCALES } from './locale';
import type { PushKind } from './pushKinds';
import type { ShopId } from './shops';
import type { ShopPause } from '../types';
import type { StoreApp } from './storeApps';
import type { AddWay } from './addWays';
import { webStore } from './webStore';

export type AnalyticsOutcome = 'success' | 'error' | 'started' | 'accepted';
type Configuration = { endpoint: string; hostname: string; webWebsite: string; iosWebsite: string; androidWebsite?: string };
/**
 * A part of the landing, sent with `landing-view` as it is shown and `landing-open` as its link is followed
 * ([ANALYTICS.md](../../docs/ANALYTICS.md)).
 */
export type LandingPart = 'pill-rating' | 'ways' | 'moves' | 'estimate' | 'reviews' | 'auto-shops' | 'auto-email' | 'auto-assistant' | 'more' | 'more-rating' | 'who';
/**
 * Where on a screen an invitation stands, when one screen holds it in more than one place, the landing's part an event is
 * about, the kind of notification opened, whether a parcel's card or its page showed it (`card`, `page`), or the note
 * Import from shops is offered under: a number only the shop's account tracks (`account`), or its order number (`order`),
 * or what a link to a number filled: the front door's field (`door`) or the deliveries' Add (`add`). A house number's ask
 * also says a parcel's change of carrier (`change`).
 */
export type AnalyticsSpot = 'parcel' | 'alerts' | 'home' | 'landing' | 'footer' | 'get-app' | 'android' | 'settings' | 'card' | 'page' | 'banner' | 'account' | 'order' | 'sign-in' | 'app' | 'door' | 'add' | 'change'
  | LandingPart | PushKind | AppFunction | CarrierAskSpot;
/** A function an assistant calls in the page (pageTools.ts), sent with `app-function` as the Android app's are. */
export type AppFunction = 'list-parcels' | 'get-parcel' | 'open-parcel' | 'add-parcel';
/** Why an assistant's call failed, sent with `app-function` ([ANALYTICS.md](../../docs/ANALYTICS.md)). */
export type AppFunctionFailure = 'invalid' | 'not-found' | 'demo' | 'failed';
/** Why a browser's alerts for a parcel link didn't turn on, as one fixed word ([ANALYTICS.md](../../docs/ANALYTICS.md)). */
export type AlertsReason = 'blocked' | 'dismissed' | 'silent' | 'unsupported' | 'worker' | 'subscription' | 'offline' | 'refused' | 'server' | 'other';
/** A Turnstile error code's family, its first three digits. */
type WidgetFamily = '100' | '102' | '103' | '104' | '105' | '106' | '110' | '120' | '200' | '300' | '400' | '600';
/**
 * Why the browser check a lookup needs failed, sent with `door-verification` as one fixed word, or a widget
 * error by its six-digit code ([ANALYTICS.md](../../docs/ANALYTICS.md)).
 */
export type VerificationReason = 'setup' | 'script' | `widget-${WidgetFamily}${string}` | 'widget' | 'timeout' | 'refused' | 'unanswered' | 'proof' | 'other';
/** Why a photo or PDF did not join a parcel's note, sent with `parcel-file-add` ([ANALYTICS.md](../../docs/ANALYTICS.md)). */
export type FileReason = 'too-big' | 'type' | 'parcel-full' | 'account-full' | 'device-full' | 'unreadable' | 'offline' | 'failed';
/** The shop of an order's card or a parcel's line (shopShown.ts): one Peek knows, or another. */
export type ShopReason = ShopId | 'other';
/**
 * Why the owner of a lookup is asked for a postcode, sent with `parcel-link-postcode-shown` and `parcel-link-postcode`
 * ([ANALYTICS.md](../../docs/ANALYTICS.md)).
 */
export type PostcodeAskReason = 'other' | 'own' | 'suggested' | 'refused' | 'unverified' | 'provider' | 'more' | 'pickup';
/** Why a reader waits for a parcel's check, sent with the `parcel-checking-*` events: the apps or a link opened, or a refresh. */
export type CheckReason = 'opened' | 'refresh';
/**
 * What a parcel's number told when "Do you know who delivers it?" showed: one carrier (`guess`), several or none, with
 * `early-` before it while the parcel's first check still ran. Sent with the `parcel-carrier-ask-*` events
 * ([ANALYTICS.md](../../docs/ANALYTICS.md)).
 */
export type CarrierAskReason = `${'' | 'early-'}${'guess' | 'several' | 'none'}`;
/** Which of the question's buttons was tapped: a carrier by its place, or "Another carrier". */
export type CarrierAskSpot = 'first' | 'second' | 'third' | 'other';
/**
 * Which of a pasted text's several numbers Add added: all of them, some or one, or those it offered with more left in
 * the field, sent with `add-several-add`.
 */
export type AddSeveralReason = 'all' | 'some' | 'one' | 'more';
/** A link to a number whose number stood in the address (`/track/<number>`), sent with the `track-link-*` events. */
export type TrackLinkReason = 'address';
/** Sent with `parcel-carrier-link` where the parcel's page says that its carrier refuses every check. */
export type CarrierLinkReason = 'refusal';
/**
 * Who a parcel's page said can give its carrier the right address, sent with the `parcel-delivery-request-*` events
 * ([ANALYTICS.md](../../docs/ANALYTICS.md)).
 */
export type DeliveryRequestReason = 'recipient' | 'sender' | 'contact';
/**
 * What a parcel's page says of one no carrier has scanned, sent with `parcel-not-scanned-shown`
 * ([ANALYTICS.md](../../docs/ANALYTICS.md)).
 */
export type NotScannedReason = 'new' | 'flight' | 'sender' | 'not-found' | 'week' | 'seller';
/** Why a Paste button pasted nothing: the browser kept the clipboard, or it held no text. */
export type PasteReason = 'blocked' | 'empty';
/** Why adding a number failed, sent with `parcel-add`, `parcel-lookup` and `order-number` ([ANALYTICS.md](../../docs/ANALYTICS.md)). */
export type AddFailure = 'duplicate' | 'limit' | 'refused' | 'check' | 'signed-out' | 'offline' | 'server';
export type AnalyticsReason = AddFailure | AddSeveralReason | PasteReason | CarrierLinkReason | TrackLinkReason | CarrierAskReason | AlertsReason | VerificationReason | FileReason | CodeReloadCause | ShopReason | ShopPause | PostcodeAskReason | StoreApp | AddWay
  | AppFunctionFailure | CheckReason | DeliveryRequestReason | NotScannedReason;
type Event = { screen: string; name?: string; outcome?: AnalyticsOutcome; spot?: AnalyticsSpot; reason?: AnalyticsReason; mode: 'demo' | 'account' | 'anonymous' };
let config: Configuration | null = null;
let startup: Promise<void> | undefined;
let screen = 'welcome';
let mode: Event['mode'] = 'anonymous';
let lastView = '';
let cache: string | undefined;
let queue: Event[] = [];
let sending = false;
let disabled = false;
/** This page load is the app's, whose views count the browser as seen ([counting.ts](./counting.ts)). */
let counts = false;
/** The app opens in the place of such a page: counted on its first screen. */
let opensNext = false;

/** The campaign keys a landing address may carry to analytics. Any other query can hold a tracking number, and stays. */
const CAMPAIGN_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const;

/**
 * The site that linked to this page, as its origin and path, or nothing when it is this
 * site or none. Its query and fragment are its own business. An Android app that opened
 * the page names itself as `android-app://<package>/`.
 */
function outsideReferrer(referrer: string, hostname: string): string | undefined {
  try {
    const from = new URL(referrer);
    if (!['http:', 'https:', 'android-app:'].includes(from.protocol) || !from.host) return undefined;
    const site = (host: string) => host.toLowerCase().replace(/^www\./, '');
    if (site(from.hostname) === site(hostname)) return undefined;
    return `${from.protocol}//${from.host}${from.pathname}`;
  } catch { return undefined; }
}

/**
 * AI assistants whose links name them in `utm_source` but whose apps send no referrer, by that
 * name, with the site Umami counts them under (its referrers and its AI channel).
 */
const ASSISTANTS = new Map([
  ['chatgpt.com', 'chatgpt.com'], ['chatgpt', 'chatgpt.com'], ['chat.openai.com', 'chatgpt.com'],
  ['perplexity.ai', 'perplexity.ai'], ['perplexity', 'perplexity.ai'],
  ['copilot.microsoft.com', 'copilot.microsoft.com'], ['copilot.com', 'copilot.microsoft.com'], ['copilot', 'copilot.microsoft.com'],
  ['gemini.google.com', 'gemini.google.com'], ['gemini', 'gemini.google.com'],
  ['claude.ai', 'claude.ai'], ['claude', 'claude.ai'],
]);

/** The assistant the landing address's `utm_source` names, as the referrer it did not send. */
function assistantReferrer(search: string): string | undefined {
  const source = new URLSearchParams(search).get('utm_source')?.trim().toLowerCase().replace(/^www\./, '');
  const site = source ? ASSISTANTS.get(source) : undefined;
  return site ? `https://${site}/` : undefined;
}

/** The landing address's campaign, as a query Umami reads: only the campaign keys, each shortened. */
function campaignQuery(search: string): string {
  const given = new URLSearchParams(search);
  const kept = new URLSearchParams();
  for (const key of CAMPAIGN_KEYS) {
    const value = given.get(key)?.trim().slice(0, 100);
    if (value) kept.set(key, value);
  }
  const query = kept.toString();
  return query ? `?${query}` : '';
}

/**
 * Where this page load came from, read once as the page starts, before the app can
 * change its address. Umami counts sources from page views alone, so it rides on the
 * load's first view. An AI assistant that sent no referrer is counted as one, as if it had.
 */
let arrival: { referrer?: string; campaign: string } | null = typeof window === 'undefined' ? null
  : {
    referrer: outsideReferrer(document.referrer, location.hostname) ?? assistantReferrer(location.search),
    campaign: campaignQuery(location.search),
  };
// Whatever is counted, a visit from ChatGPT on an iPhone signs in another way (codeFirst.ts).
if (arrival?.referrer && new URL(arrival.referrer).hostname.replace(/^www\./, '') === 'chatgpt.com') noteChatGPTVisit();

/** A browser whose reader once turned statistics off keeps them off. No screen sets it. */
const analyticsPreferenceKey = 'sdt.analytics.enabled';
function analyticsEnabled() {
  try { return localStorage.getItem(analyticsPreferenceKey) !== 'false'; } catch { return false; }
}
/** The browser asks sites not to track it, with Do Not Track or Global Privacy Control. */
export function browserDeclinesTracking(): boolean {
  try {
    return navigator.doNotTrack === '1'
      || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
  } catch { return false; }
}
/**
 * A crawl through full browsers that don't say a program drives them, whose thousands of one-page visits a day all give
 * a screen no monitor has, 1280 × 1200.
 */
function crawlerScreen(): boolean {
  return window.screen.width === 1280 && window.screen.height === 1200;
}
/**
 * Nothing is counted for a reader who asked not to be, nor for a browser driven by a program
 * (a headless crawler, a test run): it is no visitor. This decides only what is counted; the
 * page reads and draws the same for everyone.
 */
export function optedOut() {
  try {
    return !analyticsEnabled() || browserDeclinesTracking()
      || navigator.webdriver === true || crawlerScreen()
      || localStorage.getItem('umami.disabled') === '1';
  } catch { return true; }
}

/** Starts collection once per page load. `open: false` is a page that is not the app, a guide: its load is no app open. */
export function startAnalytics({ open = true }: { open?: boolean } = {}): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (optedOut()) { forgetCountingId(); return Promise.resolve(); }
  // The app may open in the place of a page that is not the app, whose collection has started.
  if (open && !counts && startup) {
    if (GUIDE_SCREEN.test(screen)) opensNext = true;
    else enqueue({ screen, mode, name: 'app-open' });
  }
  if (open) counts = true;
  return startup ??= (async () => {
    try {
      const response = await fetch('/api/analytics/config', { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(5_000) });
      const value = response.ok ? await response.json() as Configuration | null : null;
      if (!value || value.hostname !== location.hostname || location.protocol !== 'https:') return;
      const endpoint = new URL(value.endpoint);
      if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password || endpoint.pathname !== '/api/send'
        || endpoint.search || endpoint.hash || !/^[0-9a-f-]{36}$/i.test(value.webWebsite)) return;
      config = value;
      if (open && queue.length < 30) queue.push({ screen, mode, name: 'app-open' });
      const reloaded = takeCodeReload();
      if (reloaded && queue.length < 30) queue.push({ screen, mode, name: 'code-reload', reason: reloaded });
    } catch { /* Analytics must never affect the app. */ }
    finally { if (!config) { disabled = true; queue = []; } else void flush(); }
  })();
}

function enqueue(event: Event) {
  if (typeof window === 'undefined' || optedOut()) return;
  // Only queue during initialization; do not accumulate while disabled or offline.
  if (disabled || queue.length >= 30) return;
  queue.push(event);
  void flush();
}

async function flush() {
  if (sending || !config) return;
  sending = true;
  try {
    while (queue.length && config) {
      const event = queue.shift()!;
      if (optedOut()) { queue = []; break; }
      const source = !event.name ? arrival : null;
      if (source) arrival = null;
      // A view knows whether the reader is signed in; the app-open queued before it may not.
      if (counts && !event.name && event.mode !== 'demo') void countBrowser(event.mode === 'account');
      const locale = pageLocale();
      const store = webStore();
      // The build the page runs, by its day (next.config.ts), as the apps send their version and build: how long readers
      // keep an old one open or installed.
      const version = process.env.PEEK_BUILD_DAY;
      try {
        const response = await fetch(config.endpoint, {
          method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
          signal: AbortSignal.timeout(5_000),
          headers: { 'Content-Type': 'application/json', ...(cache ? { 'x-umami-cache': cache } : {}) },
          body: JSON.stringify({ type: 'event', payload: {
            website: config.webWebsite, hostname: config.hostname, url: `/${event.screen}${source?.campaign ?? ''}`, title: event.screen,
            ...(source?.referrer ? { referrer: source.referrer } : {}),
            language: navigator.language, screen: `${window.screen.width}x${window.screen.height}`,
            ...(event.name ? { name: event.name } : {}),
            data: { platform: window.matchMedia?.('(display-mode: standalone)').matches ? 'pwa' : 'web',
              ...(store ? { store } : {}), ...(version ? { version } : {}), mode: event.mode, ...(locale ? { locale } : {}), ...(event.outcome ? { outcome: event.outcome } : {}),
              ...(event.spot ? { spot: event.spot } : {}), ...(event.reason ? { reason: event.reason } : {}) },
          } }),
        });
        if (response.ok) {
          const result = await response.json() as { cache?: unknown };
          if (typeof result.cache === 'string') cache = result.cache;
        }
      } catch { /* Drop failed events; no replay of stale/offline actions. */ }
    }
  } finally { sending = false; }
}

/**
 * A guides page counts under its language and the guide's id, never its address: `guides/fr`, `guides/fr/<id>`.
 * A carrier's page does the same, in any language a page is written in: `carriers/fr`, `carriers/fr/<id>`,
 * `carriers/nl/<id>`; and the page on connecting an assistant, `assistants/fr`.
 */
const PAGE_ID = '(?:/[a-z0-9]+(?:-[a-z0-9]+)*)?';
const GUIDE_SCREEN = new RegExp(`^(?:guides/(?:${SUPPORTED_LOCALES.join('|')})${PAGE_ID}|carriers/(?:${PAGE_LANGUAGES.join('|')})${PAGE_ID}|assistants/(?:${SUPPORTED_LOCALES.join('|')}))$`);

export function trackScreen(next: string, nextMode: Event['mode'] = mode) {
  if (!catalog.screens.includes(next) && !GUIDE_SCREEN.test(next)) return;
  screen = next; mode = nextMode;
  const key = `${nextMode}:${next}`;
  if (lastView === key) return;
  lastView = key;
  enqueue({ screen, mode });
  if (!opensNext) return;
  opensNext = false;
  enqueue({ screen, mode, name: 'app-open' });
}

export function trackAction(name: string, outcome?: AnalyticsOutcome, spot?: AnalyticsSpot, reason?: AnalyticsReason) {
  if (!catalog.actions.includes(name)) return;
  enqueue({ screen, mode, name, outcome, ...(spot ? { spot } : {}), ...(reason ? { reason } : {}) });
}

/** An order a guest kept on the device, brought into the account on signing in: it was counted as the guest kept it. */
function movedOrder(body: unknown): boolean {
  try {
    const value: unknown = typeof body === 'string' ? JSON.parse(body) : body;
    return Boolean(value && typeof value === 'object' && (value as Record<string, unknown>).from_device === true);
  } catch { return false; }
}

/** A parcel's change that holds its note, or removes what its emails said, and not its name. */
function noteAlone(body: unknown): boolean {
  try {
    const value: unknown = typeof body === 'string' ? JSON.parse(body) : body;
    if (!value || typeof value !== 'object' || Object.hasOwn(value, 'label')) return false;
    return Object.hasOwn(value, 'note') || Object.hasOwn(value, 'remove_email_note');
  } catch { return false; }
}

/** The browser's time zone, given to the account by itself: nobody changed a setting. */
function zoneAlone(body: unknown): boolean {
  try {
    const value: unknown = typeof body === 'string' ? JSON.parse(body) : body;
    return Boolean(value && typeof value === 'object' && Object.keys(value).join() === 'timezone');
  } catch { return false; }
}

/** Only fixed event names leave this mapper. Paths, IDs and request bodies never do. */
export function apiAnalyticsEvent(path: string, method = 'GET', body?: unknown): string | undefined {
  const pathname = path.split(/[?#]/, 1)[0];
  if (pathname === '/api/friends' && method === 'POST') {
    try {
      const value = typeof body === 'string' ? JSON.parse(body) : body;
      const action = value?.action;
      if (typeof action === 'string' && Object.hasOwn(catalog.friendActions, action))
        return catalog.friendActions[action as keyof typeof catalog.friendActions];
    } catch { /* Malformed requests are not analytics input. */ }
    return;
  }
  // A note saved or deleted, or what the emails said kept or removed, counts as such where it happens, never as a
  // rename.
  if (method === 'PATCH' && /^\/api\/packages\/[^/]+$/.test(pathname) && noteAlone(body)) return;
  if (method === 'POST' && pathname === '/api/orders' && movedOrder(body)) return;
  if (method === 'PATCH' && pathname === '/api/push/preferences' && zoneAlone(body)) return;
  return catalog.operations.find((rule) => rule.method === method && new RegExp(rule.path).test(pathname))?.event;
}

export function trackOverlay(next: string) {
  const previous = screen;
  trackScreen(next);
  return () => { if (screen === next) trackScreen(previous); };
}
