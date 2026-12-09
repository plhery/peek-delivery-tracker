import type * as Pages from 'universal-parcel-scraper/pages';

/**
 * The scraper's carrier pages with these carriers' help pages taken away, for tests of a carrier that has none: whether
 * a live carrier has one is the scraper catalog's to change. Use it in `vi.mock('universal-parcel-scraper/pages', …)`.
 */
export function withoutHelpPages(pages: typeof Pages, ids: readonly string[]): typeof Pages {
  return {
    ...pages,
    carrierPages: (id) => {
      const found = pages.carrierPages(id);
      if (!ids.includes(id)) return found;
      const { helpUrl, ...rest } = found;
      void helpUrl;
      return rest;
    },
  };
}
