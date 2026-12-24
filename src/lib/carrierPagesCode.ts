import { CARD_CARRIERS } from '../generated/cardCarriers';
import type { CarrierId } from '../types';
import { laterCode } from './laterCode';

/**
 * Every carrier's search and help pages, as the scraper lists them: 80 KB of addresses. A parcel's page fetches them
 * only for a carrier the short list doesn't have (`useCarrierPages`), and the carrier picker as it opens. The screens
 * of an account bring them along (AccountScreens.tsx).
 */
export const everyCarrierPages = laterCode(() => import('universal-parcel-scraper/pages'), () => false);

/**
 * Whether `carrierPages` (carrierPages.ts) can tell these carriers' pages: at once for those with a page on Peek. For
 * any other, all are fetched, and a page that shows their links waits; `goOn` is called if they can't be fetched.
 */
export function useCarrierPages(ids: readonly (CarrierId | null | undefined)[], goOn: () => void): boolean {
  const known = ids.every((id) => !id || id === 'unknown' || Object.hasOwn(CARD_CARRIERS, id));
  return everyCarrierPages.useCode(!known, goOn) !== undefined || known;
}
