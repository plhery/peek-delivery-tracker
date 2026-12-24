import type { CarrierPages } from 'universal-parcel-scraper/pages';
import { COMMON_CARRIER_PAGES } from '../generated/commonCarrierPages';
import type { CarrierId } from '../types';
import { everyCarrierPages } from './carrierPagesCode';

/**
 * The carrier's page for typing a number in and its help page, each when it has one: for a carrier with a page on Peek
 * from the short list that `npm run guides` writes, for any other once `everyCarrierPages` is here.
 */
export function carrierPages(id: CarrierId): CarrierPages {
  const every = everyCarrierPages.read();
  if (every) return every.carrierPages(id);
  const [trackingSearchUrl, helpUrl] = (Object.hasOwn(COMMON_CARRIER_PAGES, id) && COMMON_CARRIER_PAGES[id]) || [];
  return { ...trackingSearchUrl ? { trackingSearchUrl } : {}, ...helpUrl ? { helpUrl } : {} };
}
