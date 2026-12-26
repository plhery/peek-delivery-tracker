import type {
  ApiCarrierDetectionRequest,
  ApiCarrierDetectionResponse,
  ApiClaimParcelsRequest,
  ApiClaimParcelsResponse,
  ApiDeleteParcelAlertRequest,
  ApiParcelAlertRequest,
  ApiParcelAlertStatusRequest,
  ApiParcelAlertStatusResponse,
  ApiParcelFeedbackRequest,
  ApiParcelLinkCarrierRequest,
  ApiParcelLinkPostcodeRequest,
  ApiParcelShareResponse,
  ApiPublicLookupRequest,
  ApiPublicLookupResponse,
  ApiPublicParcelResponse,
  ApiShareParcelRequest,
  ApiUpdateParcelLinkRequest,
} from '../generated/apiContract';
import type { Locale } from '../i18n';
import { authenticatedFetch, type ApiAuth } from '../lib/apiClient';
import { isDemoBuild } from '../lib/buildMode';
import { CLIENT_INPUTS } from '../lib/clientInputs';
import { devicePostcodeHeaders } from '../lib/devicePostcode';
import { announcedMaintenance, deviceOnline, serverDown, unanswered, type MaintenanceNotice } from '../lib/maintenance';
import { catalogCode, catalogReaders } from '../lib/catalogCode';
import { ENTRY_HINT_ATTRIBUTE } from '../lib/entryHintConfig';
import { laterCode } from '../lib/laterCode';
import { pageLocale } from '../lib/locale';
import { userErrorKey } from '../lib/userMessages';
import type { CarrierId } from '../types';
import {
  isParcelLinkId,
  ParcelLinkError,
  parcelLinkView,
  type CarrierAnswer,
  type ParcelAlertInput,
  type ParcelClaim,
  type ParcelClaimResult,
  type ParcelLinkChanges,
  type ParcelLinkRead,
  type ParcelLinkReadOptions,
  type ParcelLinksClient,
  type ParcelLinkView,
  type ParcelLookup,
  type ParcelLookupInput,
  type ParcelShare,
  type ParcelShareClient,
} from './linkModel';
import { dropEarlyRead, takeEarlyRead } from './earlyRead';
import { SAMPLE_LINK_ID } from './sample';
import { canVerifyLookup, forgetLookupProof, getLookupProof, lookupProof, LookupVerificationError } from './lookup/verification';

export * from './linkModel';

const OWNER_KEY = /^[A-Za-z0-9_-]{43}$/;
const REQUEST_TIMEOUT_MS = 30_000;
/** When a refusal names no delay. */
const DEFAULT_RETRY_SECONDS = 60;
/** The server is down, and nothing says whether that was announced. */
const UNANNOUNCED: MaintenanceNotice = { planned: false, backAround: null };

/** A request that got no answer: the device is offline, or, while it is online, the server is down. */
function noAnswer(cause: unknown): ParcelLinkError {
  return deviceOnline() ? new ParcelLinkError('server', { down: UNANNOUNCED, cause }) : new ParcelLinkError('offline', { cause });
}

function retryAfterSeconds(response: Response): number | null {
  const value = response.headers.get('Retry-After')?.trim();
  if (!value) return null;
  const seconds = /^\d+$/.test(value) ? Number(value) : Math.ceil((Date.parse(value) - Date.now()) / 1_000);
  return Number.isFinite(seconds) ? Math.max(1, seconds) : null;
}

/**
 * Every answer that is not a success becomes one typed failure; the response itself never escapes. Only the
 * service's own not-found, a 404 with its JSON error, means the link leads nowhere: a proxy's 404 (its text
 * "404 page not found" while the server is up and the app isn't yet) is the server failing, and forgets nothing.
 */
async function failure(response: Response, accountParcel = false): Promise<ParcelLinkError> {
  const payload = await response.json().catch(() => null) as { error?: unknown; scope?: unknown; code?: unknown } | null;
  const message = typeof payload?.error === 'string' ? payload.error : undefined;
  const retry = retryAfterSeconds(response);
  if (response.status === 404 && (payload?.code === 'parcel_unavailable' || (accountParcel && message === 'Package not found'))) return new ParcelLinkError('unavailable');
  if (serverDown(response.status, payload)) {
    return new ParcelLinkError('server', { message, retryAfterSeconds: retry, down: announcedMaintenance(payload) ?? UNANNOUNCED });
  }
  if (response.status === 410) return new ParcelLinkError('stopped');
  if (response.status === 409) return new ParcelLinkError('full', { message });
  if (response.status === 429) {
    return new ParcelLinkError(payload?.scope === 'daily' ? 'daily' : 'burst', {
      message, retryAfterSeconds: retry ?? DEFAULT_RETRY_SECONDS,
    });
  }
  // The server's wording picks advice the app already has; the wording itself stays out of the screen.
  const guidance = message ? userErrorKey(new Error(message)) : null;
  const kind = response.status === 400 ? 'validation'
    : response.status === 503 && /not configured/i.test(message ?? '') ? 'unconfigured' : 'server';
  return new ParcelLinkError(kind, { message, guidance, retryAfterSeconds: retry });
}

async function answer<T>(response: Response): Promise<T> {
  const payload: unknown = await response.json().catch(() => null);
  if (!payload || typeof payload !== 'object') throw new ParcelLinkError('server', { message: 'Unreadable answer' });
  return payload as T;
}

/** What a lookup tells about its number besides the number itself: named fields only, so a name stays on the device. */
async function lookupDetails(input: ParcelLookupInput): Promise<ApiParcelLinkCarrierRequest> {
  const { detectCarrier, normalizeTrackingNumber, timeZoneRegion } = await catalogReaders();
  const trackingNumber = normalizeTrackingNumber(input.trackingNumber);
  const language = pageLocale();
  return {
    // Like adding to an account: the carrier the number's shape says, unless one was chosen.
    carrier: input.carrier ?? detectCarrier(trackingNumber),
    ...(input.trackingUrl?.trim() ? { trackingUrl: input.trackingUrl.trim() } : {}),
    ...(input.deliveryAddress ? { deliveryAddress: input.deliveryAddress } : {}),
    ...(input.dpdPostcode?.trim() ? { dpdPostcode: input.dpdPostcode.trim() } : {}),
    ...(input.dpdPostcode?.trim() && input.dpdPostcodeCountry ? { dpdPostcodeCountry: input.dpdPostcodeCountry } : {}),
    ...(input.phoneDigits?.trim() ? { phoneDigits: input.phoneDigits.trim() } : {}),
    // A carrier that words its scans in several languages answers the parcel in the page's.
    ...(language ? { language } : {}),
    ...lookupCountryHint(timeZoneRegion()),
  };
}

/** The browser clock's country, sent as the apps send their region (`timeZoneRegion`). */
function lookupCountryHint(country: string | null): { lookupCountryHint?: string } {
  return country ? { lookupCountryHint: country } : {};
}

/**
 * Parcel links through the public API. The requests carry no cookie, no
 * referrer and no sign-in: the link id is the capability, and the owner key
 * goes along only when this device holds it.
 */
export function createApiLinks(request: typeof fetch = (input, init) => fetch(input, init)): ParcelLinksClient {
  async function send(path: string, init: Omit<RequestInit, 'headers'> & { headers?: Record<string, string> }, signal?: AbortSignal): Promise<Response> {
    const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
    try {
      return await request(path, {
        ...init,
        headers: { ...init.headers, 'X-Peek-Inputs': CLIENT_INPUTS },
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
      });
    } catch (error) {
      // The caller's own cancellation is not a failure to report.
      if (signal?.aborted) throw error;
      throw noAnswer(error);
    }
  }
  // The owner's requests say which delivery postcode this device keeps, which the link keeps for its checks (devicePostcode.ts).
  const keyHeader = (key: string | null | undefined): Record<string, string> | undefined =>
    key && OWNER_KEY.test(key) ? { 'X-Parcel-Key': key, ...devicePostcodeHeaders() } : undefined;
  const write = (method: string, path: string, body: unknown, signal?: AbortSignal, key?: string | null) => send(path, {
    method, headers: { 'Content-Type': 'application/json', ...keyHeader(key) }, body: JSON.stringify(body),
  }, signal);
  /**
   * A page that verifies waits for its verification, started as the visitor types, rather than
   * send a request the server would refuse for having no proof. If that verification fails, the
   * request goes without one: a server that verifies no one still answers, and a refusal is not
   * verified again. The refusal carries why: the page's check that failed, or the proof refused.
   */
  async function protectedPost(path: string, body: unknown, signal?: AbortSignal,
    { method = 'POST', key, owned = false }: { method?: string; key?: string; owned?: boolean } = {}) {
    const verifiedFirst = !lookupProof() && canVerifyLookup();
    const first = verifiedFirst
      ? await getLookupProof(signal).then((proof) => ({ proof, failure: null }), (error: unknown) => {
        if (signal?.aborted) throw error;
        return { proof: null, failure: error instanceof LookupVerificationError ? error : new LookupVerificationError('other') };
      })
      : { proof: lookupProof(), failure: null };
    const current = first.proof;
    const call = (proof: string | null) => send(path, {
      method, headers: {
        'Content-Type': 'application/json', ...owned ? devicePostcodeHeaders() : {}, ...keyHeader(key),
        ...(proof ? { 'X-Lookup-Proof': proof } : {}),
      },
      body: JSON.stringify(body),
    }, signal);
    const response = await call(current);
    if (response.status !== 403 || response.headers.get('X-Lookup-Verification') !== 'required') return response;
    forgetLookupProof(current);
    // Verification said it verifies no one, yet the server asks for it: the setup disagrees.
    if (verifiedFirst && (first.failure || current)) throw first.failure ?? new LookupVerificationError('proof');
    const verified = await getLookupProof(signal, true);
    if (!verified) throw new LookupVerificationError('setup');
    const retried = await call(verified);
    if (retried.status === 403 && retried.headers.get('X-Lookup-Verification') === 'required') {
      forgetLookupProof(verified);
      throw new LookupVerificationError('proof');
    }
    return retried;
  }

  return {
    mode: 'api',

    async detectCarrierPublic(number, signal, prefixOfSaved, carrierHint) {
      const { isCatalogCarrier, normalizeTrackingNumber, timeZoneRegion, typedNumber } = await catalogReaders();
      const trackingNumber = normalizeTrackingNumber(number);
      const body: ApiCarrierDetectionRequest = { trackingNumber, ...typedNumber(number, trackingNumber), ...(prefixOfSaved ? { prefixOfSaved } : {}),
        ...(carrierHint ? { carrierHint } : {}), ...lookupCountryHint(timeZoneRegion()) };
      const response = await protectedPost('/api/public/detect', body, signal);
      if (!response.ok) throw await failure(response);
      const result = await answer<ApiCarrierDetectionResponse>(response);
      if (result.trackingNumber !== trackingNumber || !isCatalogCarrier(result.carrier)
        || (result.carrier === 'amazon-shipping' && !['available', 'expired'].includes(result.amazonShippingStatus ?? ''))) {
        throw new ParcelLinkError('server', { message: 'Unreadable carrier answer' });
      }
      return result;
    },

    async lookupParcel(input, signal) {
      const details = await lookupDetails(input);
      const { carrierTrackingNumber } = await catalogReaders();
      const carrierFrom = details.carrier === 'unknown' ? 'none' : input.carrier ? input.carrierFrom : 'format';
      // A Tiui folio and a JRS Express reference keep their hyphens, which their trackers need.
      const body: ApiPublicLookupRequest = {
        trackingNumber: carrierTrackingNumber(input.trackingNumber, details.carrier), ...details, ...(carrierFrom ? { carrierFrom } : {}),
      };
      // This device owns the lookup it makes.
      const response = await protectedPost('/api/public/parcels', body, signal, { owned: true });
      if (!response.ok) throw await failure(response);
      const result = await answer<ApiPublicLookupResponse>(response);
      const view = parcelLinkView(result);
      if (typeof result.key !== 'string' || !OWNER_KEY.test(result.key)) {
        throw new ParcelLinkError('server', { message: 'Unreadable parcel link answer' });
      }
      return { id: view.link.id, key: result.key, view };
    },

    async readParcelLink(id, { key, signal, tellStopped = false, hidden = false, advance = false } = {}) {
      // A malformed id is a link that leads nowhere; it is not worth a request.
      if (!isParcelLinkId(id)) return 'unavailable';
      // The owner's refresh asks for a check before one is due; the server decides whether it may.
      const query = hidden ? '?hidden=true' : advance && keyHeader(key) ? '?refresh=true' : '';
      // The page may have asked before its code was here; its owner's own requests say more.
      let early: Response | null = null;
      if (query || keyHeader(key)) dropEarlyRead();
      else {
        try { early = await takeEarlyRead(id); } catch (error) { throw noAnswer(error); }
      }
      signal?.throwIfAborted();
      const response = early ?? await send(`/api/public/parcels/${id}${query}`, { headers: keyHeader(key) }, signal);
      if (response.status === 410 && !tellStopped) return 'unavailable';
      if (!response.ok) {
        const error = await failure(response);
        if (error.kind === 'unavailable') return 'unavailable';
        throw error;
      }
      return parcelLinkView(await answer<ApiPublicParcelResponse>(response));
    },

    async forgetParcelLink(id, key) {
      if (!isParcelLinkId(id) || !OWNER_KEY.test(key)) throw new ParcelLinkError('unavailable');
      const response = await send(`/api/public/parcels/${id}`, { method: 'DELETE', headers: keyHeader(key) });
      if (!response.ok) throw await failure(response);
    },

    async updateParcelLink(id, key, changes, signal) {
      if (!isParcelLinkId(id) || !OWNER_KEY.test(key)) throw new ParcelLinkError('unavailable');
      // Named switches only: a name or a gift note is never part of it.
      const body: ApiUpdateParcelLinkRequest = {
        ...(typeof changes.showNumber === 'boolean' ? { showNumber: changes.showNumber } : {}),
        ...(typeof changes.gift === 'boolean' ? { gift: changes.gift } : {}),
        ...(changes.giftWords ? { giftWords: changes.giftWords } : {}),
        ...(typeof changes.shared === 'boolean' ? { shared: changes.shared } : {}),
      };
      const response = await write('PATCH', `/api/public/parcels/${id}`, body, signal, key);
      if (!response.ok) throw await failure(response);
      return parcelLinkView(await answer<ApiPublicParcelResponse>(response));
    },

    async addParcelPostcode(id, key, carrier, postcode, country, signal) {
      if (!isParcelLinkId(id) || !OWNER_KEY.test(key)) throw new ParcelLinkError('unavailable');
      const body: ApiParcelLinkPostcodeRequest = { carrier, postcode, ...(country ? { postcodeCountry: country } : {}) };
      const response = await write('POST', `/api/public/parcels/${id}/postcode`, body, signal, key);
      if (response.status === 422) throw new ParcelLinkError('refused');
      if (response.status === 409) {
        // Nothing is asked any more: the parcel as it now stands.
        const current = await send(`/api/public/parcels/${id}`, { headers: keyHeader(key) }, signal);
        if (!current.ok) throw await failure(current);
        return parcelLinkView(await answer<ApiPublicParcelResponse>(current));
      }
      if (!response.ok) throw await failure(response);
      return parcelLinkView(await answer<ApiPublicParcelResponse>(response));
    },

    async changeParcelCarrier(id, key, input, signal) {
      if (!isParcelLinkId(id) || !OWNER_KEY.test(key)) throw new ParcelLinkError('unavailable');
      const body: ApiParcelLinkCarrierRequest = await lookupDetails(input);
      const response = await protectedPost(`/api/public/parcels/${id}/carrier`, body, signal, { method: 'PATCH', key });
      if (!response.ok) throw await failure(response);
      return { id, key, view: parcelLinkView(await answer<ApiPublicParcelResponse>(response)) };
    },

    async setParcelAlert(id, alert, key) {
      if (!isParcelLinkId(id)) throw new ParcelLinkError('unavailable');
      const { endpoint, keys } = alert.subscription;
      const body: ApiParcelAlertRequest = {
        subscription: { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } }, preset: alert.preset, locale: alert.locale,
        ...alert.timezone ? { timezone: alert.timezone } : {},
      };
      const response = await write('PUT', `/api/public/parcels/${id}/alerts`, body, undefined, key);
      if (!response.ok) throw await failure(response);
    },

    async removeParcelAlert(id, endpoint) {
      // A link that cannot exist has no alert to remove.
      if (!isParcelLinkId(id)) return;
      const body: ApiDeleteParcelAlertRequest = { endpoint };
      const response = await write('DELETE', `/api/public/parcels/${id}/alerts`, body);
      if (!response.ok) throw await failure(response);
    },

    async parcelAlertActive(id, endpoint) {
      if (!isParcelLinkId(id)) return false;
      const body: ApiParcelAlertStatusRequest = { endpoint };
      const response = await write('POST', `/api/public/parcels/${id}/alerts/status`, body);
      if (!response.ok) throw await failure(response);
      return (await answer<ApiParcelAlertStatusResponse>(response)).active === true;
    },

    async sendFeedback(id, feedback, key) {
      if (!isParcelLinkId(id)) throw new ParcelLinkError('unavailable');
      const response = await write('POST', `/api/public/parcels/${id}/feedback`, feedback, undefined, key);
      if (!response.ok) throw await failure(response);
    },
  };
}

function shareLink(value: unknown): ParcelShare | null {
  if (!value || typeof value !== 'object') return null;
  const link = value as Partial<ParcelShare>;
  if (!isParcelLinkId(link.id)) throw new ParcelLinkError('server', { message: 'Unreadable share answer' });
  return { id: link.id, showNumber: link.showNumber === true, gift: link.gift === true, createdAt: String(link.createdAt ?? ''), ...(link.giftWords ? { giftWords: link.giftWords } : {}) };
}

/**
 * Sharing one of the signed-in account's parcels through a parcel link.
 * Always the API. An expired sign-in fails as it does everywhere else in the
 * app, with `ApiAuthenticationError`.
 */
export function createAccountShare(auth: ApiAuth): ParcelShareClient {
  async function call(packageId: string, init: RequestInit): Promise<Response> {
    let response: Response;
    try {
      response = await authenticatedFetch(`/api/packages/${encodeURIComponent(packageId)}/share`, auth, init);
    } catch (error) {
      if (unanswered(error)) throw noAnswer(error);
      throw error;
    }
    if (!response.ok) throw await failure(response, true);
    return response;
  }
  return {
    async current(parcelId) {
      return shareLink((await answer<ApiParcelShareResponse>(await call(parcelId, {}))).link);
    },
    async share(parcel, changes = {}) {
      const body: ApiShareParcelRequest = {
        ...(typeof changes.showNumber === 'boolean' ? { showNumber: changes.showNumber } : {}),
        ...(typeof changes.gift === 'boolean' ? { gift: changes.gift } : {}),
        ...(changes.giftWords ? { giftWords: changes.giftWords } : {}),
      };
      const link = shareLink((await answer<ApiParcelShareResponse>(await call(parcel.id, { method: 'PUT', body: JSON.stringify(body) }))).link);
      if (!link) throw new ParcelLinkError('server', { message: 'Unreadable share answer' });
      return link;
    },
    async stop(parcelId) {
      await call(parcelId, { method: 'DELETE' });
    },
  };
}

type DemoLinks = ReturnType<typeof import('./demoLinks').createDemoLinks>;
/**
 * The demo's links, made once. Their code, which reads numbers with the catalog, comes with their first use; a browser
 * with parcels on the device asks for it at once and comes alive with it, so its parcels are read as the page appears.
 */
export const demoLinksCode = laterCode<DemoLinks>(
  () => Promise.all([import('./demoLinks'), catalogCode.load()]).then(([{ createDemoLinks }]) => createDemoLinks()),
  () => isDemoBuild && document.documentElement.dataset[ENTRY_HINT_ATTRIBUTE] === 'device',
);
async function demo(): Promise<DemoLinks> {
  await demoLinksCode.load();
  return demoLinksCode.read()!;
}

/** This browser's demo, in a build without an API. */
function laterDemoLinks(): ParcelLinksClient {
  return {
    mode: 'demo',
    detectCarrierPublic: async (...args) => (await demo()).detectCarrierPublic(...args),
    lookupParcel: async (...args) => (await demo()).lookupParcel(...args),
    readParcelLink: async (...args) => (await demo()).readParcelLink(...args),
    forgetParcelLink: async (...args) => (await demo()).forgetParcelLink(...args),
    updateParcelLink: async (...args) => (await demo()).updateParcelLink(...args),
    addParcelPostcode: async (...args) => (await demo()).addParcelPostcode(...args),
    changeParcelCarrier: async (...args) => (await demo()).changeParcelCarrier(...args),
    setParcelAlert: async (...args) => (await demo()).setParcelAlert(...args),
    removeParcelAlert: async (...args) => (await demo()).removeParcelAlert(...args),
    parcelAlertActive: async (...args) => (await demo()).parcelAlertActive(...args),
    sendFeedback: async (...args) => (await demo()).sendFeedback(...args),
  };
}

/** Chosen once: the API where the build has one, this browser's demo where it has none. */
const client: ParcelLinksClient = isDemoBuild ? laterDemoLinks() : createApiLinks();

/** Whether lookups stay in this browser (`demo`) or go to the server (`api`). */
export const parcelLinksMode = client.mode;

/** Sharing the demo deliveries' parcels, in a build without an API: their links live in this browser. */
export const demoAccountShare: ParcelShareClient | null = isDemoBuild ? {
  current: async (...args) => (await demo()).accountShare.current(...args),
  share: async (...args) => (await demo()).accountShare.share(...args),
  stop: async (...args) => (await demo()).accountShare.stop(...args),
} : null;

let sample: Promise<typeof import('./sampleLink')> | undefined;
/**
 * The sample parcel's story, told by the browser in every build. Its code, which tells it with the catalog, is
 * fetched once: ahead, while a first visit's landing is idle (`FrontDoor`), or when the sample opens.
 */
export function sampleStory(): Promise<typeof import('./sampleLink')> {
  return sample ??= import('./sampleLink').catch((error: unknown) => {
    sample = undefined;
    throw error;
  });
}

/** Which carrier a number belongs to, asked before anyone signs in. */
export function detectCarrierPublic(trackingNumber: string, signal?: AbortSignal, prefixOfSaved?: boolean, carrierHint?: CarrierId): Promise<CarrierAnswer> {
  return client.detectCarrierPublic(trackingNumber, signal, prefixOfSaved, carrierHint);
}

/** Follows one parcel without an account. The owner key in the answer is given this once. */
export async function lookupParcel(input: ParcelLookupInput, signal?: AbortSignal): Promise<ParcelLookup> {
  // The catalog reads the number, here and where the answer is handed over (`halfTypedLookups`).
  await catalogCode.load();
  return client.lookupParcel(input, signal);
}

/** Changes a lookup's carrier on the same link, with its owner key. It counts as a lookup. */
export async function changeParcelCarrier(id: string, key: string, input: ParcelLookupInput, signal?: AbortSignal): Promise<ParcelLookup> {
  await catalogCode.load();
  return client.changeParcelCarrier(id, key, input, signal);
}

/**
 * Reads a parcel through its link: as its owner with the key, as a viewer
 * without. A link whose sharing was stopped reads as unavailable, unless
 * `tellStopped` asks for the `stopped` failure a parcel page tells apart.
 */
export function readParcelLink(id: string, options?: ParcelLinkReadOptions): Promise<ParcelLinkRead> {
  // The sample is told by the browser, in every build.
  return id === SAMPLE_LINK_ID ? sampleStory().then(({ readSampleLink }) => readSampleLink(options)) : client.readParcelLink(id, options);
}

/** Opens the sample parcel at the beginning of its story, told in the reader's language. */
export async function startSample(locale: Locale): Promise<ParcelLinkView> {
  const { readSampleLink, restartSample } = await sampleStory();
  restartSample();
  return readSampleLink({ locale });
}

/** Forgets a lookup on the server. Only the owner key can. */
export function forgetParcelLink(id: string, key: string): Promise<void> {
  return client.forgetParcelLink(id, key);
}

/** Changes what a looked-up parcel's link shows. Only the owner key can; the answer is the owner's view. */
export function updateParcelLink(id: string, key: string, changes: ParcelLinkChanges, signal?: AbortSignal): Promise<ParcelLinkView> {
  return client.updateParcelLink(id, key, changes, signal);
}

/** Adds the delivery postcode another carrier asks for. Only the owner key can; the sample asks for none. */
export function addParcelPostcode(id: string, key: string, carrier: CarrierId, postcode: string, country?: string, signal?: AbortSignal): Promise<ParcelLinkView> {
  return client.addParcelPostcode(id, key, carrier, postcode, country, signal);
}

/** Turns a browser's alerts on for a link, or changes what they announce. */
export function setParcelAlert(id: string, alert: ParcelAlertInput, key?: string | null): Promise<void> {
  // The sample's alert is this browser's note alone.
  return id === SAMPLE_LINK_ID ? Promise.resolve() : client.setParcelAlert(id, alert, key);
}

/** Turns a browser's alerts off for a link. */
export function removeParcelAlert(id: string, endpoint: string): Promise<void> {
  return id === SAMPLE_LINK_ID ? Promise.resolve() : client.removeParcelAlert(id, endpoint);
}

/** Whether the server still has a browser's alert on a link. The sample's is the browser's note alone. */
export function parcelAlertActive(id: string, endpoint: string): Promise<boolean> {
  return id === SAMPLE_LINK_ID ? Promise.resolve(true) : client.parcelAlertActive(id, endpoint);
}

/** Says whether a link's parcel is shown right, or who carries it. The sample's answer goes nowhere. */
export function sendLinkFeedback(id: string, feedback: ApiParcelFeedbackRequest, key?: string | null): Promise<void> {
  return id === SAMPLE_LINK_ID ? Promise.resolve() : client.sendFeedback(id, feedback, key);
}

/**
 * The same answer about one of the signed-in account's parcels. Always the
 * API; it is kept without the account.
 */
export function createAccountFeedback(auth: ApiAuth): (packageId: string, feedback: ApiParcelFeedbackRequest) => Promise<void> {
  return async (packageId, feedback) => {
    let response: Response;
    try {
      response = await authenticatedFetch(`/api/packages/${encodeURIComponent(packageId)}/feedback`, auth, {
        method: 'POST', body: JSON.stringify(feedback),
      });
    } catch (error) {
      if (unanswered(error)) throw noAnswer(error);
      throw error;
    }
    if (!response.ok) throw await failure(response, true);
  };
}

/**
 * Marks a parcel the account has just taken from this device as delivered, as the device had it marked. A failure
 * leaves it unmarked: the mark is the reader's word, which they can give again.
 */
export async function markKeptDelivered(packageId: string | undefined, auth: ApiAuth): Promise<void> {
  if (!packageId) return;
  await authenticatedFetch(`/api/packages/${encodeURIComponent(packageId)}/delivered`, auth, { method: 'PUT' }).catch(() => undefined);
}

/**
 * Keeps looked-up parcels in the signed-in account. Always the API: the demo
 * has no accounts. An expired sign-in fails as it does everywhere else in the
 * app, with `ApiAuthenticationError`.
 */
export async function claimParcelLinks(links: ParcelClaim[], auth: ApiAuth, signal?: AbortSignal): Promise<ParcelClaimResult[]> {
  const body: ApiClaimParcelsRequest = {
    links: links.map(({ id, key, label, note, muted, archived, shop }) => ({
      id,
      ...(key ? { key } : {}),
      ...(label?.trim() ? { label: label.trim() } : {}),
      ...(note?.trim() ? { note: note.trim() } : {}),
      ...(muted ? { muted } : {}),
      ...(archived ? { archived } : {}),
      ...(shop?.trim() ? { shop: shop.trim() } : {}),
    })),
  };
  let response: Response;
  try {
    response = await authenticatedFetch('/api/packages/claim', auth, { method: 'POST', body: JSON.stringify(body), signal });
  } catch (error) {
    if (unanswered(error)) throw noAnswer(error);
    throw error;
  }
  if (!response.ok) throw await failure(response, true);
  const { results } = await answer<ApiClaimParcelsResponse>(response);
  if (!Array.isArray(results)) throw new ParcelLinkError('server', { message: 'Unreadable claim answer' });
  return results;
}
