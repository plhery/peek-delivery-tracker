import type { Locale } from '../lib/locale';
import { carrierPath } from './paths';

/** The address of a carrier page's status section, beside its heading's own (`statusHeading`). */
export const STATUS_ANCHOR = 'statuses';

/**
 * Where a reader of `locale` reads what a carrier's statuses mean: the status section of the carrier's page in that
 * language, or null where it has none. `pages` is that language's list (`CARRIER_STATUS_PAGES`). The address names
 * the page by its id, which leads on to the page's own address in that language.
 */
export function carrierStatusesPath(pages: string, carrier: string, locale: Locale): string | null {
  for (const entry of pages.split(' ')) {
    const [catalog, page = catalog] = entry.split('=');
    if (catalog === carrier) return `${carrierPath(locale, page)}#${STATUS_ANCHOR}`;
  }
  return null;
}
