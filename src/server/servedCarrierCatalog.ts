/**
 * The carrier catalog the apps read from `/api/carriers`: every carrier, with what a released app reads no differently
 * left out, as apps built before their 16 MiB limit refuse a catalog over 4 MiB (the route's test keeps it under
 * 3.5 MiB while they are in use):
 * - an adapter equal to the carrier's id, unless the apps' code names it (`APP_NAMED_ADAPTERS`): they read a missing
 *   adapter as none;
 * - a link rule's `www.` domain, when the same rules hold the domain without it: an app matches a link's host by
 *   suffix and ranks rules by the longest domain that matches, which drops by 4 for every rule that matched alike;
 * - an alias equal to the carrier's name, which has no names in other languages: the picker tries the name first.
 */

/** The adapters the apps' code names: the help line under an optional postcode, and the universal providers. */
export const APP_NAMED_ADAPTERS: ReadonlySet<string> = new Set([
  'universal', 'a-tu-hora-express', 'arrow-xl', 'asendia', 'canpar', 'dhl', 'dx', 'gebrueder-weiss', 'gls-de', 'paack',
  'relaytech', 'spring-gds', 'xdp',
]);

export interface CatalogLinkRule { [field: string]: unknown; domains: string[] }

export interface CatalogCarrier {
  [field: string]: unknown;
  displayName: string;
  displayNames?: Record<string, string>;
  aliases?: string[];
  tracking: { [field: string]: unknown; adapter?: string | null };
  linkRules: CatalogLinkRule[];
}

export function servedCarriers(carriers: Readonly<Record<string, CatalogCarrier>>): Record<string, CatalogCarrier> {
  const ids = Object.keys(carriers);
  // The rules holding each domain, across carriers.
  const holders = new Map<string, Set<CatalogLinkRule>>();
  for (const id of ids) {
    for (const rule of carriers[id].linkRules) {
      for (const domain of rule.domains) holders.set(domain, (holders.get(domain) ?? new Set()).add(rule));
    }
  }
  const sameRules = (left: ReadonlySet<CatalogLinkRule> | undefined, right: ReadonlySet<CatalogLinkRule> | undefined) =>
    !!left && !!right && left.size === right.size && [...left].every((rule) => right.has(rule));
  const repeated = (domain: string) => domain.startsWith('www.') && sameRules(holders.get(domain), holders.get(domain.slice(4)));
  return Object.fromEntries(ids.map((id) => {
    const carrier = carriers[id];
    const entry: CatalogCarrier = { ...carrier };
    if (carrier.tracking.adapter === id && !APP_NAMED_ADAPTERS.has(id)) {
      entry.tracking = { ...carrier.tracking };
      delete entry.tracking.adapter;
    }
    if (carrier.linkRules.some((rule) => rule.domains.some(repeated))) {
      entry.linkRules = carrier.linkRules.map((rule) => ({ ...rule, domains: rule.domains.filter((domain) => !repeated(domain)) }));
    }
    const localized = Object.values(carrier.displayNames ?? {}).some((name) => name !== carrier.displayName);
    if (carrier.aliases?.includes(carrier.displayName) && !localized) {
      const aliases = carrier.aliases.filter((alias) => alias !== carrier.displayName);
      if (aliases.length) entry.aliases = aliases;
      else delete entry.aliases;
    }
    return [id, entry];
  }));
}

/** A carrier's page on the site, as the apps read it beside the catalog: the page's id there, and its languages. */
export interface ServedCarrierPage {
  /** The page's id, which the site leads on to its address in each language. */
  page: string;
  /** The languages whose page explains the carrier's statuses, in a section at `#statuses` (`carrierStatusesPath`). */
  statuses: string[];
  /** The carrier's own page for a claim or complaint about a parcel, which its page cites (`CARRIER_CLAIM_PAGES`). */
  claim?: string;
}

/**
 * The carriers' pages the apps link, by the carrier's id in the catalog: from the web's lists by language
 * (`CARRIER_STATUS_PAGES`), `<catalog id>` or `<catalog id>=<page id>` separated by spaces, and its claim pages.
 */
export function servedCarrierPages(lists: Readonly<Record<string, string>>,
  claims: Readonly<Record<string, { page: string; url: string }>> = {}): Record<string, ServedCarrierPage> {
  const pages: Record<string, ServedCarrierPage> = {};
  for (const [language, list] of Object.entries(lists)) {
    for (const entry of list.split(' ')) {
      const [catalog, page = catalog] = entry.split('=');
      if (!catalog) continue;
      pages[catalog] ??= { page, statuses: [] };
      pages[catalog].statuses.push(language);
    }
  }
  for (const [catalog, { page, url }] of Object.entries(claims)) {
    pages[catalog] = { ...pages[catalog] ?? { page, statuses: [] }, claim: url };
  }
  return pages;
}
