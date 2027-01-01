/**
 * The carrier catalog the apps read from `/api/carriers`: every carrier, with what a released app reads no differently
 * left out, as apps built before their 16 MiB limit refuse a catalog over 4 MiB (the route's test keeps it under
 * 3.5 MiB while they are in use):
 * - an adapter equal to the carrier's id, unless the apps' code names it (`APP_NAMED_ADAPTERS`): they read a missing
 *   adapter as none;
 * - a link rule's `www.` domain, when the same rules hold the domain without it: an app matches a link's host by
 *   suffix and ranks rules by the longest domain that matches, which drops by 4 for every rule that matched alike;
 * - an alias equal to the carrier's name, unless Peek translates that name: the picker tries the name first.
 * A carrier's names in its readers' own writing (中通快递 for ZTO Express) go under `localNames`: an app that took them for
 * `displayNames` without knowing them would give each Chinese character a section in its picker, and no longer find the
 * carrier by its Latin name.
 */

/** The adapters the apps' code names: the help line under an optional postcode, and the universal providers. */
export const APP_NAMED_ADAPTERS: ReadonlySet<string> = new Set([
  'universal', 'a-tu-hora-express', 'arrow-xl', 'asendia', 'canpar', 'dhl', 'dx', 'gebrueder-weiss', 'gls-de', 'paack',
  'relaytech', 'spring-gds', 'trunkrs', 'xdp',
]);

export interface CatalogLinkRule { [field: string]: unknown; domains: string[] }

export interface CatalogCarrier {
  [field: string]: unknown;
  displayName: string;
  displayNames?: Record<string, string>;
  /** Served alone: the `displayNames` of a carrier that has a name of its own in some languages. */
  localNames?: Record<string, string>;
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
    // A name Peek translates, as the unknown carrier's, is given in English too (`latinNameBeside`).
    if (carrier.displayNames && !carrier.displayNames.en) {
      entry.localNames = carrier.displayNames;
      delete entry.displayNames;
    }
    const translated = Object.values(entry.displayNames ?? {}).some((name) => name !== carrier.displayName);
    if (carrier.aliases?.includes(carrier.displayName) && !translated) {
      const aliases = carrier.aliases.filter((alias) => alias !== carrier.displayName);
      if (aliases.length) entry.aliases = aliases;
      else delete entry.aliases;
    }
    return [id, entry];
  }));
}

/** A carrier's page on the site, as the apps read it beside the catalog. */
export interface ServedCarrierPage {
  /** The page's id, which the site leads on to its address in each language. */
  page: string;
  /** Always empty: released iPhone apps read no page without it, and link the page's status section where it names a language. */
  statuses: [];
  /** The carrier's own page for a claim or complaint about a parcel, which its page cites (`CARRIER_CLAIM_PAGES`). */
  claim: string;
}

/** The carriers' pages the apps link, by the carrier's id in the catalog: those that cite a claim page (`CARRIER_CLAIM_PAGES`). */
export function servedCarrierPages(claims: Readonly<Record<string, { page: string; url: string }>>): Record<string, ServedCarrierPage> {
  return Object.fromEntries(Object.entries(claims).map(([catalog, { page, url }]) => [catalog, { page, statuses: [], claim: url }]));
}
