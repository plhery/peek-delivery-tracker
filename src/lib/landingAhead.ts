import { verifyLookupAhead } from '../peek/lookup/verification';
import type { Locale } from './locale';

/** The scripts and style sheets a page of the site starts with, as its server writes their addresses. */
const STARTING_FILES = /\b(?:src|href)="(\/_next\/static\/[^"?#]+\.(?:js|css))"/g;

let asked = false;

/**
 * Fetches what the landing starts with, and the carrier catalog its field reads a number with, while someone writes in
 * a field that opens it (a carrier's page, a guide's number checker): the browser then has them when Track is pressed.
 * Only the browser's cache holds the files; the catalog is the largest, and comes last. The request names the landing's
 * address alone, never what is typed. The browser is checked meanwhile too, the longest wait of a first lookup
 * (`verifyLookupAhead`). Once a page; what can't be fetched, the landing asks for as it opens.
 */
export function fetchLandingAhead(landing: string, locale: Locale): void {
  if (asked) return;
  asked = true;
  verifyLookupAhead(locale);
  void fetch(landing, { priority: 'low' }).then(async (response) => {
    const files = new Set(Array.from((await response.text()).matchAll(STARTING_FILES), ([, file]) => file!));
    // Read to its end: a file is kept once it has come whole.
    await Promise.all(Array.from(files, (file) => fetch(file, { priority: 'low' }).then((answer) => answer.arrayBuffer())));
  }).catch(() => undefined).then(() => import('./catalogReaders')).catch(() => undefined);
}
