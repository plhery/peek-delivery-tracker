/**
 * A link to a number: `/track#<number>`, the number percent-encoded after the `#`, which the browser never sends: the
 * server sees `/track` and answers it with the page at `/`. The page puts the number in the front door's field, or in
 * the deliveries' Add for someone signed in, and waits for the reader to track it: a link is someone else's, so it asks
 * no carrier by itself.
 */
export const TRACK_PATH = '/track';
/** The most the field takes from a link, as from a share. */
const MAX_LENGTH = 10_000;

let held: string | null = null;

const atTrackPath = (location: Location) => location.pathname.replace(/\/$/, '') === TRACK_PATH;

/**
 * Takes a link's number out of the address before the app starts, so it never reaches the router, the history, an
 * error report or anything else that reads the address. The page keeps its path and query. Runs from
 * `instrumentation-client.ts`, so it imports nothing.
 */
export function holdTrackLink(location: Location = window.location, history: History = window.history): void {
  if (!atTrackPath(location) || location.hash.length < 2) return;
  let text = location.hash.slice(1);
  try { text = decodeURIComponent(text); } catch { /* A `%` that starts no escape is part of the text. */ }
  history.replaceState(history.state, '', `${location.pathname}${location.search}`);
  text = text.trim().slice(0, MAX_LENGTH);
  held = text || null;
}

/**
 * The number the page was opened with, given once, to whichever of the front door and the deliveries opens first. The
 * address moves to `/`, the page it shows: a reload, a parcel opened from there or Back finds the app's own address.
 */
export function takeTrackLink(location: Location = window.location, history: History = window.history): string | null {
  const text = held;
  held = null;
  if (atTrackPath(location)) history.replaceState(history.state, '', `/${location.search}${location.hash}`);
  return text;
}
