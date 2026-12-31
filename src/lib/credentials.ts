/**
 * What error reports and logs leave out: access values, and a house number with the postcode beside it, a reader's
 * address. Everything else stays, the parcel's number, any other postcode, phone digits, bodies, queries and
 * addresses included (docs/OBSERVABILITY.md). Shared by the server's reports and the pages'.
 */

export const FILTERED = '[Filtered]';

/** An address of any scheme, as text holds it. */
const ADDRESS = /\b[a-z][a-z\d+.-]*:\/\/[^\s"'`<>\\)]+/gi;

/** The words of a name that say its value is an access value. */
const CREDENTIAL_WORD = /^(?:auth|authorization|bearer|jwt|token|tokens|secret|secrets|session|sessions|sessionid|sid|password|passwd|pwd|passcode|otp|csrf|xsrf|credential|credentials|cookie|cookies|key|keys|apikey|signature|sig|nonce|verifier|dsn|p256dh)$/;

/** Names told whole: Peek's own, and a signed assertion's by its end, as a page's `AssertionError: …` is none. */
const CREDENTIAL_NAME = /^(?:x-peek-recipient|preview)$|assertion$/i;

/**
 * Whether a field, header, query parameter or cookie named so holds an access value: a key, a token,
 * a password, a session, a signature or a cookie (`api_key`, `accessToken`, `set-cookie`).
 */
export function credentialName(name: string): boolean {
  if (CREDENTIAL_NAME.test(name)) return true;
  return name.replace(/([a-z\d])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z\d]+/)
    .some((word) => CREDENTIAL_WORD.test(word));
}

/** What a house number is called, in Peek's requests (`deliveryAddress`) and in trans-o-flex's links and lookups. */
const HOUSE_NUMBER = /^(?:houseNumber|streetno)$/i;
/** And the postcode of the same address. */
const HOUSE_POSTCODE = /^(?:postcode|zip)$/i;

/** Tells the names whose values are left out, among those written together: a postcode only beside a house number. */
function filteredAmong(names: readonly string[]): (name: string) => boolean {
  const address = names.some((name) => HOUSE_NUMBER.test(name));
  return (name) => credentialName(name) || (address && (HOUSE_NUMBER.test(name) || HOUSE_POSTCODE.test(name)));
}

/** Peek's paths whose id is a capability: a shared parcel's link, an invite's preview, a relay's endpoint. */
const CAPABILITY_ID = /^(\/(?:p|i)|\/api\/public\/(?:parcels|relay))\/[^/?#]+/;
/** Peek's paths whose query is a capability: an unsubscribe token, an invite's preview. */
const CAPABILITY_QUERY = /^\/(?:api\/email\/unsubscribe|api\/friends\/invite-image|invite)(?:\/|$)/;

/**
 * A shop's tracking page, which opens on the reader's name and address: parcelLab's `<shop>.delivery-status.com` and
 * its portal, ParcelPanel's own addresses, and Shopify's customer accounts on `shopify.com`. Its whole path and query
 * are a capability.
 */
const SHOP_PAGE = /^[a-z][a-z\d+.-]*:\/\/(?:[^@/?#]*@)?(?:[a-z\d-]+\.)*(?:delivery-status\.com|parcellab\.com|parcelpanel\.com|shopify\.com)(?::\d+)?$/i;
/**
 * An order's page on a Shopify shop's own domain: `/<shop id>/orders/<token>`, whose key opens the order, or
 * ParcelPanel's `/apps/parcelpanel` and Track123's `/apps/track123`, whose query names the order and its buyer's email.
 */
const SHOP_ORDER_PATH = /^\/(?:\d{5,15}\/(?:account\/)?orders\/[\da-f]{32}|(?:[a-z]{2,3}(?:-[a-z\d]{2,4})?\/)?apps\/(?:parcelpanel|track123))(?:[/?#]|$)/i;

/**
 * A carrier's short link that redirects to its parcel's page with the code that opens it, with its scheme or as a
 * message writes it: Budbee's `bdb.ee/<code>` and `budbee.com/s/<code>`.
 */
const SHORT_LINK = /(?<![\w.@-])((?:https?:\/\/)?(?:www\.)?(?:bdb\.ee|budbee\.com\/s)\/)[\w-]+/gi;

/** Whether an origin and the path after it are a shop's tracking page's. */
const shopPage = (origin: string, rest: string) => SHOP_PAGE.test(origin) || SHOP_ORDER_PATH.test(rest);

/** Whether an address is a shop's tracking page (`SHOP_PAGE`, `SHOP_ORDER_PATH`), whose path and query are filtered whole. */
export function shopPageAddress(address: string): boolean {
  const trimmed = address.trim();
  const origin = /^[a-z][a-z\d+.-]*:\/\/[^/?#]*/i.exec(trimmed)?.[0];
  return !!origin && shopPage(origin, trimmed.slice(origin.length));
}

/** Whether every query value on the path is a capability. */
export function capabilityQuery(path: string): boolean {
  return CAPABILITY_QUERY.test(path);
}

/** The name of a query's pair, decoded; none for one without a value. */
function pairName(pair: string): string {
  const separator = pair.indexOf('=');
  const name = separator < 0 ? '' : pair.slice(0, separator);
  try { return decodeURIComponent(name.replace(/\+/g, ' ')); } catch { return name; }
}

/** A query, without its `?`, with what is left out filtered, or every value on a path whose query is a capability. */
export function scrubQuery(query: string, path = ''): string {
  const capability = capabilityQuery(path);
  const pairs = query.split('&');
  const filtered = filteredAmong(pairs.map(pairName));
  return pairs.map((pair) => pair.includes('=') && (capability || filtered(pairName(pair)))
    ? `${pair.slice(0, pair.indexOf('='))}=${FILTERED}` : pair).join('&');
}

/**
 * An address, or a path, as reports keep it: whole, except its user and password, its fragment, where
 * sign-in tokens and invite codes travel, its access values, a carrier's short link's code and Peek's capability ids (`/p/:id`).
 */
export function scrubAddress(whole: string): string {
  const address = whole.replace(SHORT_LINK, `$1${FILTERED}`);
  const hash = address.indexOf('#');
  const located = hash < 0 ? address : address.slice(0, hash);
  const origin = /^[a-z][a-z\d+.-]*:\/\/[^/?#]*/i.exec(located)?.[0] ?? '';
  const rest = located.slice(origin.length);
  if (origin && shopPage(origin, rest)) {
    return origin.replace(/\/\/[^@/]*@/, '//') + (rest.replace(/^\/$/, '') || hash >= 0 ? `/${FILTERED}` : '');
  }
  const question = rest.indexOf('?');
  const path = question < 0 ? rest : rest.slice(0, question);
  return origin.replace(/\/\/[^@/]*@/, '//') + path.replace(CAPABILITY_ID, '$1/:id')
    + (question < 0 ? '' : `?${scrubQuery(rest.slice(question + 1), path)}`) + (hash < 0 ? '' : `#${FILTERED}`);
}

/** Whether an address opens a page only its holder is meant to open: it holds an access value, in its fragment too, or is a shop's or short link that opens one. */
export function privateAddress(address: string): boolean {
  const read = address.replace('#', address.includes('?') ? '&' : '?');
  return scrubAddress(read) !== read;
}

/** A name, then `:` or `=` and its value, as in a header line, JSON, cut short or not, or a form. */
const NAMED_VALUE = /(["']?)([A-Za-z][\w.-]{0,60})\1(\s*[:=]\s*)("(?:\\.|[^"\\])*(?:"|$)|'(?:\\.|[^'\\])*'|[^\s,;&<>"'}\]]+)/g;

/** A form field's name and value, as a page's hidden input holds a token. */
const FORM_FIELD = /(\bname\s*=\s*["']([^"']{1,80})["'][^>]*?\bvalue\s*=\s*["'])([^"']*)/gi;

/**
 * Text with its access values filtered: in addresses, after a credential's name, in a form field named
 * after one, a bearer or basic authorization, and Peek's own tokens; and a delivery address's house number
 * and postcode after their names. Everything else stays.
 */
export function withoutCredentials(text: string): string {
  const filtered = filteredAmong(Array.from(text.matchAll(NAMED_VALUE), ([, , name]) => name));
  return text.replace(ADDRESS, scrubAddress).replace(SHORT_LINK, `$1${FILTERED}`)
    .replace(FORM_FIELD, (match, before: string, name: string) => credentialName(name) ? `${before}${FILTERED}` : match)
    .replace(/\b(Bearer|Basic)\s+[A-Za-z\d._~+/-]+=*/gi, `$1 ${FILTERED}`)
    .replace(/\bpeek_(?:at|rt|pat|ac)_[A-Za-z\d_-]+/g, FILTERED)
    .replace(NAMED_VALUE, (match, quote: string, name: string, separator: string, value: string) =>
      !filtered(name) || value.startsWith(FILTERED.slice(0, -1)) ? match
        : `${quote}${name}${quote}${separator}${value.startsWith('"') ? `"${FILTERED}"` : FILTERED}`);
}

/** A copy where a string or object under a name left out reads `[Filtered]`, and every other string is scrubbed. */
export function scrubValue<T>(value: T, ancestors = new Set<object>()): T {
  if (typeof value === 'string') return withoutCredentials(value) as T;
  if (!value || typeof value !== 'object') return value;
  if (ancestors.has(value) || ancestors.size > 20) return '[Truncated]' as T;
  ancestors.add(value);
  const filtered = filteredAmong(Array.isArray(value) ? [] : Object.keys(value));
  const copy = Array.isArray(value)
    ? value.map((item: unknown) => scrubValue(item, ancestors))
    : Object.fromEntries(Object.entries(value).map(([key, item]) =>
      [key, filtered(key) && (typeof item === 'string' || (item && typeof item === 'object')) ? FILTERED
        : scrubValue(item, ancestors)]));
  ancestors.delete(value);
  return copy as T;
}

/** A request's query, in any of the shapes Sentry gives it (text, pairs or an object), scrubbed like an address's. */
export function scrubQueryString(query: unknown, path: string): unknown {
  if (typeof query === 'string') return scrubQuery(query.replace(/^\?/, ''), path);
  const names = Array.isArray(query) ? query.map((pair: unknown) => Array.isArray(pair) ? String(pair[0]) : '') : Object.keys(query ?? {});
  const among = filteredAmong(names);
  const filtered = (name: string) => capabilityQuery(path) || among(name);
  if (Array.isArray(query)) {
    return query.map((pair: unknown) => Array.isArray(pair) && typeof pair[0] === 'string' && filtered(pair[0])
      ? [pair[0], FILTERED] : pair);
  }
  if (query && typeof query === 'object') {
    return Object.fromEntries(Object.entries(query).map(([name, value]) => [name, filtered(name) ? FILTERED : value]));
  }
  return query;
}
