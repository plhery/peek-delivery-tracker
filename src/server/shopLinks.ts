import 'server-only';

import {
  normalizeTrackingNumber, resolveShopTrackingLink, shopTrackingLinks, type ShopLinkFailure, type ShopLinkParcel,
  type ShopLinkResolution, type ShopOrder, type ShopTrackingLink,
} from 'universal-parcel-scraper';
import type { NumberInText } from '../peek/lookup/reading';
import { recordShopLink } from './metrics';
import { captureOperationalError, withoutRequestTrail } from './observability';
import { publicFetch } from './publicFetch';

/** The most shop tracking-page links one text is resolved for: an email links its order's page once or twice. */
export const MOST_SHOP_LINKS = 3;
/** The time all of one text's links take, resolved side by side. */
const RESOLVE_MS = 8_000;

/**
 * A shop link that named no parcel, and why. `link` opens a page with the reader's name and address: the platform's
 * page itself, for a mailing tool's redirect that led to one. It stays in memory, for a wait to keep in its owner's row
 * (shopWaits.ts), and is never logged, reported or answered; so does `session`, the cookies a Shopify order page gave,
 * so that the wait asks as the same browser.
 */
export interface UnresolvedShopLink {
  platform: string | null;
  shop: string | null;
  reason: ShopLinkFailure;
  link: ShopTrackingLink;
  session?: string;
  /** What the platform says of the order (its number and stage), before the shop ships. */
  order?: ShopOrder;
}

/**
 * A platform's own link that named parcels, kept for its owner as an unresolved one is (shopWaits.ts follows it): the
 * parcels it named, with the stage the shop gives each.
 */
export interface ResolvedShopLink {
  link: ShopTrackingLink;
  parcels: ShopLinkParcel[];
  session?: string;
}

export interface ShopLinkReading {
  numbers: NumberInText[];
  unresolved: UnresolvedShopLink[];
  /** The platforms' own links that named parcels; a mailing tool's redirect is never one. */
  resolved?: ResolvedShopLink[];
  /**
   * Set when a redirect was followed after an earlier one named a parcel, one more click at the shop's mailing tool:
   * the numbers only those later redirects named.
   */
  nextLinks?: string[];
  /**
   * The values the platforms' own links hold that are none of their parcels' numbers, where the platform answered for
   * the order: a text that prints one after "Tracking ID" names the order, not a parcel.
   */
  orderIds?: string[];
  /** The redirects followed, each one click at the shop's mailing tool; absent when none was. */
  clicks?: number;
}

export type Resolver = (link: ShopTrackingLink, options: { signal?: AbortSignal; timeoutMs: number; session?: string }) => Promise<ShopLinkResolution>;

/**
 * What a link names, its requests kept to the public internet (`publicFetch`): a link a reader pastes or an email
 * brings may name any host, and none in the server's own network is asked. No error report lists the addresses asked.
 */
export const resolvePublicly: Resolver = (link, options) => withoutRequestTrail(() => (
  resolveShopTrackingLink(link, { ...options, fetcher: publicFetch })));

/** A key under which a link holds a parcel's number, as Shipup's `trackingNumber`: a return's, which its page leaves out, is one too. */
const PARCEL_KEY = /^tracking[-_]?(?:no|numbers?|id)$/i;

/** The values a link's address holds, in the parts of its path and its query's but a parcel's number, as numbers are compared. */
function addressValues(address: string): string[] {
  const url = URL.parse(address);
  if (!url) return [];
  const parts = url.pathname.split('/').map((part) => {
    try {
      return decodeURIComponent(part);
    } catch {
      return part;
    }
  });
  const values = [...url.searchParams].flatMap(([key, value]) => (PARCEL_KEY.test(key) ? [] : [value]));
  return [...parts, ...values].flatMap((value) => normalizeTrackingNumber(value) ?? []);
}

/** The longest number of no courier's that an email's shop link leaves out: a shop's own shipment or order number is that short. */
const MOST_SHORT_NUMBER = 8;

/** A platform's parcels without the numbers as short as a shop's own that it names no known courier for. */
export function withoutShortNumbers(parcels: readonly ShopLinkParcel[]): ShopLinkParcel[] {
  return parcels.filter(({ trackingNumber, carrier }) => carrier !== 'unknown'
    || (normalizeTrackingNumber(trackingNumber) ?? '').length > MOST_SHORT_NUMBER);
}

/**
 * What a shop link names for an account nobody asks, as an email's or its wait's: no courier is likely to know a short
 * number the shop files under "Other", as with one a shop's email labels without a courier (parcelsFromText.ts). A
 * link left with none waits for a better number with its order (`ordered`), and without one is left: the shop has
 * shipped, so nothing says it is still to.
 */
export function unattended(resolution: ShopLinkResolution, ordered = false): ShopLinkResolution {
  if (resolution.status !== 'resolved') return resolution;
  const { parcels: all, ...page } = resolution;
  const parcels = withoutShortNumbers(all);
  if (parcels.length || !all.length) return { ...resolution, parcels };
  return { ...page, status: 'unresolved', reason: ordered || page.order ? 'no_tracking_yet' : 'unsupported' };
}

/** `resolvePublicly` for an email's links (`unattended`). */
export const resolveForEmail: Resolver = async (link, options) => unattended(await resolvePublicly(link, options));

/**
 * The parcels a text's shop tracking-page links name (parcelLab's `delivery-status.com`, as H&M's "Follow package", or
 * a Shopify shop's order page), each with the carrier the shop's platform names, read with a few requests to that
 * platform. `redirects`, an email's mailing-tool redirects worded like tracking or like viewing the order ("View your
 * order"), come after them, one at a time and `MOST_SHOP_LINKS` links in
 * all: one that names a parcel does not stop the next, as an email's second parcel has its own link, though following
 * each counts as the reader's click. Each is followed to the carrier's or the platform's link, never loading a page
 * that is neither. All take `RESOLVE_MS` together. Nothing of the page but the numbers, the carriers, the order's
 * number and the stages the shop gives is kept: no name, no address. A platform's own link that named parcels comes
 * back with them (`resolved`), for the account to keep with its parcels (shopWaits.ts). `via`, what brought the text,
 * counts each link read (shop_link_total); a reading that adds nothing, as a dry run, gives none.
 */
export async function shopLinkNumbers(
  text: string,
  resolve: Resolver = resolvePublicly,
  redirects: readonly ShopTrackingLink[] = [],
  via?: string,
): Promise<ShopLinkReading> {
  const deadline = Date.now() + RESOLVE_MS;
  const direct = shopTrackingLinks(text).slice(0, MOST_SHOP_LINKS);
  const known = new Set(direct.map(({ url }) => url));
  const numbers: ShopLinkParcel[] = [];
  const unresolved: UnresolvedShopLink[] = [];
  const resolved: ResolvedShopLink[] = [];
  const orderIds = new Set<string>();
  const read = (link: ShopTrackingLink, resolution: ShopLinkResolution) => {
    if (via) recordShopLink(resolution.platform ?? link.platform, via, resolution.status === 'resolved' ? 'resolved' : resolution.reason);
    const page = (resolution.status === 'unresolved' ? resolution.link : undefined) ?? link;
    const answered = resolution.status === 'resolved' ? resolution.parcels.length > 0 : resolution.reason === 'no_tracking_yet';
    if (answered && page.platform !== 'redirect') for (const value of addressValues(page.url)) orderIds.add(value);
    if (resolution.status === 'resolved') {
      numbers.push(...resolution.parcels);
      if (link.platform !== 'redirect' && resolution.parcels.length) {
        resolved.push({ link, parcels: resolution.parcels, ...resolution.session ? { session: resolution.session } : {} });
      }
    } else {
      unresolved.push({
        platform: resolution.platform ?? null, shop: resolution.shop ?? null, reason: resolution.reason, link: resolution.link ?? link,
        ...resolution.session ? { session: resolution.session } : {}, ...resolution.order ? { order: resolution.order } : {},
      });
    }
    return resolution.status === 'resolved';
  };
  const resolutions = await Promise.all(direct.map((link) => resolveSafely(link, resolve)));
  resolutions.forEach((resolution, index) => read(direct[index], resolution));
  const followed = [...new Map(redirects.filter(({ url }) => !known.has(url)).map((link) => [link.url, link])).values()];
  // How many parcels were named when a redirect first named one, and whether one was followed after it.
  let named: number | undefined;
  let next = false;
  let clicks = 0;
  for (const link of followed.slice(0, MOST_SHOP_LINKS - direct.length)) {
    const left = deadline - Date.now();
    if (left < 1_000) break;
    next ||= named !== undefined;
    clicks++;
    if (read(link, await resolveSafely(link, resolve, left))) named ??= numbers.length;
  }
  const found = parcelNumbers(numbers);
  for (const { normalized } of found) orderIds.delete(normalized);
  const clicked = { ...clicks ? { clicks } : {}, ...resolved.length ? { resolved } : {}, ...orderIds.size ? { orderIds: [...orderIds] } : {} };
  if (!next) return { numbers: found, unresolved, ...clicked };
  const earlier = new Set(parcelNumbers(numbers.slice(0, named)).map(({ normalized }) => normalized));
  return { numbers: found, unresolved, nextLinks: found.map(({ normalized }) => normalized).filter((number) => !earlier.has(number)), ...clicked };
}

/**
 * Whether a text's additions hold a parcel only redirects followed after one that named a parcel named
 * (ShopLinkReading.nextLinks): `added`, or `none` when those later clicks added nothing.
 */
export function nextLinkOutcome(nextLinks: readonly string[], additions: readonly { outcome: string; trackingNumber: string }[]): 'added' | 'none' {
  const later = new Set(nextLinks);
  return additions.some(({ outcome, trackingNumber }) => outcome === 'added' && later.has(normalizeTrackingNumber(trackingNumber) ?? trackingNumber))
    ? 'added' : 'none';
}

/**
 * What one link names, a failure of the resolver itself read as the platform being unavailable. `session` is what an
 * earlier resolution of the link gave (ShopLinkResolution.session).
 */
export async function resolveSafely(
  link: ShopTrackingLink, resolve: Resolver = resolvePublicly, timeoutMs = RESOLVE_MS, session?: string,
): Promise<ShopLinkResolution> {
  try {
    return await resolve(link, { timeoutMs, ...session ? { session } : {} });
  } catch (error) {
    captureOperationalError(error, { component: 'shop_links', operation: `resolve_${link.platform}` });
    return { platform: link.platform, ...(link.shop ? { shop: link.shop } : {}), status: 'unresolved', reason: 'unavailable' };
  }
}

/**
 * The numbers a shop's platform named, each once, as a text's numbers are read, with the link a carrier tracks by
 * where it needs one, as an Amazon Share tracking link an Amazon short link led to.
 */
export function parcelNumbers(parcels: readonly ShopLinkParcel[]): NumberInText[] {
  const numbers = new Map<string, NumberInText>();
  for (const parcel of parcels) {
    const normalized = normalizeTrackingNumber(parcel.trackingNumber);
    if (!normalized || numbers.has(normalized)) continue;
    numbers.set(normalized, { normalized, match: {
      trackingNumber: parcel.trackingNumber, carrier: parcel.carrier, confidence: parcel.confidence,
      candidates: parcel.carrier === 'unknown' ? [] : [parcel.carrier], preferred: [], source: 'link',
      ...parcel.trackingUrl ? { trackingUrl: parcel.trackingUrl } : {},
    } });
  }
  return [...numbers.values()];
}

/**
 * A text's numbers with its shop links' parcels: a number the text names itself keeps its place, and takes the
 * carrier the shop's platform names when the text's own reading was less sure; the links' other parcels follow. One of
 * `orderIds` (ShopLinkReading.orderIds) that no carrier's certain shape or link makes a parcel's is left out.
 */
export function withShopLinkNumbers(all: readonly NumberInText[], fromLinks: readonly NumberInText[], orderIds: readonly string[] = []): NumberInText[] {
  const numbers = all.filter(({ normalized, match }) => match.confidence === 'high' || !orderIds.includes(normalized));
  const linked = new Map(fromLinks.map((number) => [number.normalized, number]));
  const merged = numbers.map((number) => {
    const link = linked.get(number.normalized);
    return link && number.match.confidence !== 'high' && link.match.confidence === 'high' ? { ...number, match: { ...link.match, trackingNumber: number.match.trackingNumber } } : number;
  });
  const named = new Set(numbers.map(({ normalized }) => normalized));
  return [...merged, ...fromLinks.filter(({ normalized }) => !named.has(normalized))];
}
