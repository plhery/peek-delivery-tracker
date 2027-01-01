import { useEffect, useLayoutEffect, type RefObject } from 'react';
import { DOOR_FIELD_ID } from './carrierHandoffConfig';
import { forgetTabTitle, readServedTitle } from './tabTitle';

/**
 * A carrier's page or a guide whose field opened the landing in its place (`useLanding`), and the way back.
 *
 * The two share a document then: the browser's Back shows the page as the router kept it. The app starts once in a
 * document, so every other move between them, such as Forward or Back after a reload, loads the page the address names.
 */
interface Opener { path: string; language: string; typed: string }
type Travel = (event: PopStateEvent) => void;

/** The page that opened the landing in this document. */
let opener: Opener | null = null;
/** The landing is on its way to that page's place. */
let arriving = false;
/** The browser loads the landing instead. */
let loading = false;
/** What the screen shown does when the reader goes Back or Forward, once it is live. */
let travel: Travel | null = null;

/** The addresses of the pages with such a field, and of the others beside them: none is the app's. */
const PAGES = /^(?:\/[a-z]{2}(?:-[a-z]{2})?)?\/(?:carriers|guides)(?:\/|$)/;

/**
 * Hears Back and Forward ahead of the router, which would show what they lead to in this document. Chromium calls a
 * window's listeners in the order they came, a capturing one no earlier: this one comes before the router starts.
 */
export function watchTravel(): void {
  const { pathname: from } = window.location;
  // The reader went Back or Forward before this script was here: the document is still the other screen's.
  if (PAGES.test(from) ? document.getElementById(DOOR_FIELD_ID) : document.querySelector('form[data-handoff]')) return window.location.reload();
  window.addEventListener('popstate', (event) => {
    if (travel) return travel(event);
    const { pathname: to } = window.location;
    if (to !== from && (PAGES.test(from) || PAGES.test(to))) loadInstead(event);
  }, true);
}

/** The screen answers Back and Forward until it goes. */
function whileShown(way: Travel): () => void {
  travel = way;
  return () => { if (travel === way) travel = null; };
}

/** The landing is about to open in this page's place, for what was typed in its field. */
export function leaveInPlace(typed = ''): void {
  opener = { path: window.location.pathname, language: document.documentElement.lang, typed };
  arriving = true;
}

/** Whether the landing was opened in a page's place in this document. */
export const leftInPlace = (): boolean => opener !== null;

/** The browser loads the landing, as from any link. */
export function loadLanding(landing: string): void {
  loading = true;
  window.location.assign(landing);
}

/**
 * Whether it does: should the router still open the landing in the page's place meanwhile, what the page handed over is
 * for the document on its way.
 */
export const landingLoads = (): boolean => loading;

/** Puts back what was typed, unless the browser put something there itself. */
function refill(field: HTMLTextAreaElement | null, typed: string): void {
  if (field && !field.value) field.value = typed;
}

/** On a page with such a field: what the document and the field held, when Back has brought it. */
export function useReturn(field: RefObject<HTMLTextAreaElement | null>): void {
  useEffect(() => {
    if (!opener) return;
    const { path, language, typed } = opener;
    document.documentElement.lang = language;
    refill(field.current, typed);
    // A link within the page leaves its path as it is.
    return whileShown((event) => { if (window.location.pathname !== path) loadInstead(event); });
  }, [field]);
}

/** In the app: its first screen starts at the top, wherever the page before it stood, and Back finds that page. */
export function useArrival(): void {
  useLayoutEffect(() => {
    if (arriving) {
      arriving = false;
      readServedTitle();
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    const settle = whileShown((event) => {
      const { pathname } = window.location;
      // The router brings the opener back, where it noted what the address showed.
      if (PAGES.test(pathname) && !(opener?.path === pathname && event.state?.__NA)) loadInstead(event);
    });
    return () => {
      settle();
      forgetTabTitle();
    };
  }, []);
}

/** The browser loads the page of the address it has gone to, before the router looks for it. */
function loadInstead(event: Event): void {
  event.stopImmediatePropagation();
  const { href, pathname } = window.location;
  // Reloaded, a page comes back as far down as it was in Safari, and at its top in Chrome. A screen of the app starts at its
  // top, where a reload would keep how far down the page before it is; an address with a part of the page in it leads there
  // without a load, though.
  if (PAGES.test(pathname) || href.includes('#')) window.location.reload();
  else window.location.replace(href);
}
