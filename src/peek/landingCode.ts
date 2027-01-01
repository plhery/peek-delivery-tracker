import { loadMessages, readerLocale, type Locale } from '../i18n';
import { doorCode } from './lookup/doorCode';

/** How long no file may have come for the page's other downloads to count as over, or as too slow to wait for. */
const QUIET_MS = 400;

/** Once the page's files have stopped coming for a moment: a style sheet's or a script's `load` is heard on its way down. */
function othersFirst(): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      document.removeEventListener('load', again, true);
      resolve();
    };
    let quiet = setTimeout(done, QUIET_MS);
    const again = () => {
      clearTimeout(quiet);
      quiet = setTimeout(done, QUIET_MS);
    };
    document.addEventListener('load', again, true);
  });
}

/**
 * What the landing needs besides the code the router fetches with it, for a page that is about to open it in its place
 * (`useLanding`, which alone imports this file): its words, which a document names beside its scripts (`PageWords`),
 * then what reads the number handed over, the carrier catalog among it. That one is a third of it all and nothing is drawn
 * with it: on a slow connection it comes after the code the landing is drawn with. The landing an English page opens names
 * no language: it is in the reader's.
 */
export async function fetchLandingCode(locale: Locale): Promise<void> {
  await loadMessages(locale === 'en' ? readerLocale() : locale);
  await othersFirst();
  await doorCode.load();
}
