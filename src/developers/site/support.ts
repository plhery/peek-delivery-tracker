import type { Site } from '../../lib/site';

/**
 * Peek's support address, scrambled as the help page serves it (`public/support.html`), so that a harvester reading a
 * page finds none, and nothing in front of the site rewrites it.
 */
export const SUPPORT_MAIL = '5b333e3737341b2b3e3e302f293a38303e2975383436';

/** How a reader writes to whoever runs the site. */
export interface Contact {
  /** The scrambled address, where the site has one. */
  mail: string | null;
  /** Where the link leads until the page runs, and for good where there is no address. */
  page: string;
}

/** The help page's address is the maintainer's: a site that doesn't serve that page sends its readers to the code's issues. */
export function contactOf(site: Pick<Site, 'legalPages' | 'source'>): Contact {
  return site.legalPages ? { mail: SUPPORT_MAIL, page: '/support.html' } : { mail: null, page: `${site.source}/issues` };
}
