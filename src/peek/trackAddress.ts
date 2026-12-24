/**
 * A link to a number: `/track#<number>`, the number percent-encoded after the `#`, which the browser never sends: the
 * server sees `/track` and answers it with the page at `/`. The page puts the number in the front door's field, or in
 * the deliveries' Add for someone signed in, and waits for the reader to track it: a link is someone else's, so it asks
 * no carrier by itself. `/track/<number>` leads there with a `/` after the `#`, which tells the two apart in the counts.
 */
export const TRACK_PATH = '/track';
/** The most the field takes from a link, as from a share. */
const MAX_LENGTH = 10_000;

/** What tells a link that came from `/track/<number>`: no number starts with it. */
const FROM_ADDRESS = '/';
const CAMPAIGN = ['utm_source', 'utm_medium', 'utm_campaign'];

/** `address`: whether the number stood in the address's path (`/track/<number>`) rather than after its `#`. */
export interface TrackLink { text: string; address: boolean }

let held: TrackLink | null = null;

/**
 * The number in `/track/<number>`, when it looks like one: letters and digits, at least four of them digits, with the
 * spaces, dots and dashes a label prints. Anything else is no address of the site's. Assistants also write
 * `/tracking/<number>`, and either below a language (`/zh/track/<number>`), as the landing's addresses are.
 */
export function trackPathNumber(pathname: string): string | null {
  const [, segment] = /^(?:\/[a-z]{2}(?:-[a-z]{2})?)?\/track(?:ing)?\/([^/]+)\/?$/i.exec(pathname) ?? [];
  if (!segment) return null;
  let text: string;
  try { text = decodeURIComponent(segment).trim(); } catch { return null; }
  if (!/^[a-z\d][a-z\d .-]{4,58}[a-z\d]$/i.test(text)) return null;
  return text.replace(/\D/g, '').length >= 4 && text.replace(/[ .-]/g, '').length >= 6 ? text : null;
}

/** Where the site answers a number named in another of those addresses, or null: for `/track/<number>` itself too. */
export function trackPathMeant(pathname: string): string | null {
  if (pathname.startsWith(`${TRACK_PATH}/`)) return null;
  const number = trackPathNumber(pathname);
  return number && `${TRACK_PATH}/${encodeURIComponent(number)}`;
}

/** The link a number named in the path leads to, with the campaign it was opened from. */
export function trackLinkOf(number: string, query: URLSearchParams): string {
  const campaign = new URLSearchParams(CAMPAIGN.flatMap((name) => query.has(name) ? [[name, query.get(name)!]] : [])).toString();
  return `${TRACK_PATH}${campaign && `?${campaign}`}#${FROM_ADDRESS}${encodeURIComponent(number)}`;
}

const atTrackPath = (location: Location) => location.pathname.replace(/\/$/, '') === TRACK_PATH;

/**
 * Takes a link's number out of the address before the app starts, so it never reaches the router, the history, an
 * error report or anything else that reads the address. The page keeps its path and query. Says whether there was one.
 * Runs from `instrumentation-client.ts`, so it imports nothing.
 */
export function holdTrackLink(location: Location = window.location, history: History = window.history): boolean {
  if (!atTrackPath(location) || location.hash.length < 2) return false;
  let text = location.hash.slice(1);
  try { text = decodeURIComponent(text); } catch { /* A `%` that starts no escape is part of the text. */ }
  history.replaceState(history.state, '', `${location.pathname}${location.search}`);
  const address = text.startsWith(FROM_ADDRESS);
  text = text.slice(address ? FROM_ADDRESS.length : 0).trim().slice(0, MAX_LENGTH);
  held = text ? { text, address } : null;
  return held !== null;
}

/**
 * The number the page was opened with, given once, to whichever of the front door and the deliveries opens first. The
 * address moves to `/`, the page it shows: a reload, a parcel opened from there or Back finds the app's own address.
 */
export function takeTrackLink(location: Location = window.location, history: History = window.history): TrackLink | null {
  const link = held;
  held = null;
  if (atTrackPath(location)) history.replaceState(history.state, '', `/${location.search}${location.hash}`);
  return link;
}

const bare = (text: string) => text.replace(/[^a-z\d]/gi, '').toUpperCase();

/** Whether what the reader adds or tracks is still the link's number, however it is spaced, not another typed in its place. */
export const linkNames = (link: TrackLink, text: string): boolean => bare(link.text).includes(bare(text));
