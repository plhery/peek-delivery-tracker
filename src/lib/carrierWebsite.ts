import type { CarrierId } from '../types';
import { carrierPages } from './carrierPages';
import { carrierInfo } from './carriers';

/**
 * Whether the catalog gives the carrier a page to send a reader to: its tracking page, its page for typing a number in,
 * or its help page. Without one, no message tells the reader to check the carrier's website.
 */
export function carrierHasWebsite(id: CarrierId): boolean {
  const { trackingSearchUrl, helpUrl } = carrierPages(id);
  return Boolean(carrierInfo(id).trackingUrl || trackingSearchUrl || helpUrl);
}
