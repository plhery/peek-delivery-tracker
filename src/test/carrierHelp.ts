import type * as Pages from 'universal-parcel-scraper/pages';

type Page = keyof ReturnType<typeof Pages.carrierPages>;

/**
 * The scraper's carrier pages with these carriers' pages of each kind taken away (`helpUrl`, `trackingSearchUrl`), for
 * tests of a carrier that has none: whether a live carrier has one is the scraper catalog's to change. Use it in
 * `vi.mock('universal-parcel-scraper/pages', …)`.
 */
export function withoutPages(pages: typeof Pages, removed: Partial<Record<Page, readonly string[]>>): typeof Pages {
  return {
    ...pages,
    carrierPages: (id) => {
      const found = { ...pages.carrierPages(id) };
      for (const [page, ids] of Object.entries(removed) as [Page, readonly string[]][]) {
        if (ids.includes(id)) delete found[page];
      }
      return found;
    },
  };
}
