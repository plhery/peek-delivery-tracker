import type * as Carriers from '../lib/carriers';

/**
 * The carriers module with these carriers' help pages taken away, for tests of a carrier that has none: whether a live
 * carrier has one is the scraper catalog's to change. Use it in `vi.mock('…/lib/carriers', …)`.
 */
export function withoutHelpPages(carriers: typeof Carriers, ids: readonly string[]): typeof Carriers {
  return {
    ...carriers,
    carrierInfo: (id, locale) => {
      const info = carriers.carrierInfo(id, locale);
      if (!ids.includes(id)) return info;
      const { helpUrl, ...rest } = info;
      void helpUrl;
      return rest;
    },
  };
}
