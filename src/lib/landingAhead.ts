import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { holdsSignIn } from '../auth/savedSignIn';
import { verifyLookupAhead } from '../peek/lookup/verification';
import { carrierHandoffLanding } from './carrierHandoff';
import { leaveInPlace, leftInPlace, loadLanding, useReturn } from './inPlace';
import type { Locale } from './locale';

/** The scripts and style sheets a page of the site starts with, as its server writes their addresses. */
const STARTING_FILES = /\b(?:src|href)="(\/_next\/static\/[^"?#]+\.(?:js|css))"/g;
/** How long the landing may take to open in the page's place before the browser loads it instead. */
const IN_PLACE_MS = 4_000;
/** The router keeps the whole page it fetches ahead: without a word on it, a page the server writes anew each time is fetched on the tap. */
const WHOLE = { kind: 'full' } as Parameters<ReturnType<typeof useRouter>['prefetch']>[1];

/** What the page has asked for ahead already. */
let asked = false;

/** Fetches what the document of the landing starts with, for the browser's cache to hold, and the carrier catalog last. */
async function fetchDocument(landing: string): Promise<void> {
  const response = await fetch(landing, { priority: 'low' });
  const files = new Set(Array.from((await response.text()).matchAll(STARTING_FILES), ([, file]) => file!));
  // Read to its end: a file is kept once it has come whole.
  await Promise.all(Array.from(files, (file) => fetch(file, { priority: 'low' }).then((answer) => answer.arrayBuffer())));
  await import('./catalogReaders');
}

/**
 * The way from a page's field (a carrier's page, a guide's number checker) to the landing.
 *
 * - `ahead` is for someone writing in the field. It fetches the landing and what reads a number there, and checks the
 *   browser, the longest wait of a first lookup (`verifyLookupAhead`): once a page, naming the landing's address alone,
 *   never what is typed. What can't be fetched, the landing asks for as it opens.
 * - `open` shows the landing in the page's place, without loading a document: the check that runs goes on, where a new
 *   document would end it and begin another. When the landing isn't there soon, the browser loads it as any link.
 *
 * `opening` is true while the landing is on its way to the page's place: no document loads, so the browser itself shows
 * nothing of the wait.
 *
 * A browser with a sign-in saved always loads the landing: the script a document starts with marks what stays out of
 * sight until that sign-in is restored (`ENTRY_HINT_BOOTSTRAP`). So does a page the reader came back to from the landing:
 * the app starts once in a document.
 */
export function useLanding(locale: Locale, field: RefObject<HTMLTextAreaElement | null>): { ahead: () => void; open: () => void; opening: boolean } {
  const router = useRouter();
  const landing = carrierHandoffLanding(locale);
  const late = useRef<ReturnType<typeof setTimeout>>(undefined);
  const gone = useRef(false);
  const [opening, setOpening] = useState(false);
  useReturn(field);
  useEffect(() => {
    gone.current = false;
    // The browser is on its way elsewhere: to a link's page, or to the landing where the router loads it itself.
    const settle = () => {
      clearTimeout(late.current);
      late.current = undefined;
    };
    window.addEventListener('beforeunload', settle);
    window.addEventListener('pagehide', settle);
    // Safari on iOS has no `beforeunload`.
    const leave = (event: MouseEvent) => { if (event.target instanceof Element && event.target.closest('a[href]')) settle(); };
    document.addEventListener('click', leave);
    // The landing was loaded after all, and the reader is back on this page, which the browser had kept as it was.
    const back = (event: PageTransitionEvent) => { if (event.persisted) setOpening(false); };
    window.addEventListener('pageshow', back);
    // Back to another part of this page: the router drops the landing it is fetching, and the reader stays here.
    const stay = () => {
      settle();
      setOpening(false);
    };
    window.addEventListener('popstate', stay);
    return () => {
      window.removeEventListener('beforeunload', settle);
      window.removeEventListener('pagehide', settle);
      document.removeEventListener('click', leave);
      window.removeEventListener('pageshow', back);
      window.removeEventListener('popstate', stay);
      settle();
      gone.current = true;
      asked = false;
    };
  }, []);
  const ahead = useCallback(() => {
    if (asked || gone.current) return;
    asked = true;
    verifyLookupAhead(locale);
    if (holdsSignIn() || leftInPlace()) return void fetchDocument(landing).catch(() => undefined);
    router.prefetch(landing, WHOLE);
    void import('../peek/landingCode').then(({ fetchLandingCode }) => fetchLandingCode(locale)).catch(() => undefined);
  }, [router, landing, locale]);
  const open = useCallback(() => {
    // Track pressed twice opens it once.
    if (late.current) return;
    if (holdsSignIn() || leftInPlace()) return loadLanding(landing);
    late.current = setTimeout(() => {
      late.current = undefined;
      setOpening(false);
      // The router drops the landing it is fetching: it would open here too while its document loads.
      window.history.replaceState(null, '', window.location.href);
      loadLanding(landing);
    }, IN_PLACE_MS);
    setOpening(true);
    leaveInPlace(field.current?.value);
    // The app scrolls to its own top: the router would to the page's first box, under the space `scroll-padding` keeps.
    router.push(landing, { scroll: false });
  }, [router, landing, field]);
  return { ahead, open, opening };
}
