import type { Opening, OpeningPage } from './openingTimesConfig';

/** The first paint is told to the page's scripts a moment after it: a page that came alive before then waits for it. */
export const PAINT_TOLD_MS = 1_000;

/**
 * The measure the page's first script began (`openingTimesBootstrap`), while the page is still the one that opened.
 * Another page's word ends it uncounted: the reader has gone on, or a sign-in that had run out led to the front door.
 */
function openingOf(page: OpeningPage): Opening | undefined {
  const opening = typeof window === 'undefined' ? undefined : window.peekOpening;
  if (opening && opening.page !== page) {
    opening.end(false);
    delete window.peekOpening;
    return undefined;
  }
  return opening;
}

/** Both moments are known: the measure goes. */
function settle(opening: Opening): void {
  if (opening.works === undefined || (opening.shown === undefined && !opening.sent)) return;
  delete window.peekOpening;
  window.setTimeout(() => opening.end(), opening.shown === undefined ? PAINT_TOLD_MS : 0);
}

/** The page's answer stands: a parcel's card, the deliveries. `sent` when it came with the page as the server sent it. */
export function openingShown(page: OpeningPage, sent = false): void {
  const opening = openingOf(page);
  if (!opening || opening.sent || opening.shown !== undefined) return;
  if (sent) opening.sent = true;
  else opening.shown = performance.now();
  settle(opening);
}

/** What the page is for works: its buttons, or its field. */
export function openingWorks(page: OpeningPage): void {
  const opening = openingOf(page);
  if (!opening || opening.works !== undefined) return;
  opening.works = performance.now();
  settle(opening);
}
