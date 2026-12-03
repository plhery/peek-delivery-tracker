import servedIds from './servedCarrierIds.json';

/**
 * The carrier catalog the apps read from `/api/carriers`. Released apps refuse a catalog over 4 MiB and read every
 * carrier in it, so this format serves the carriers it served when the catalog neared 2 MiB (`servedCarrierIds.json`),
 * with what a released app reads no differently left out:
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

const served: ReadonlySet<string> = new Set(servedIds);

export function servedCarriers(carriers: Readonly<Record<string, CatalogCarrier>>): Record<string, CatalogCarrier> {
  const ids = Object.keys(carriers).filter((id) => served.has(id));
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
