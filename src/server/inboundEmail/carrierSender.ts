import 'server-only';

import { CARRIER_DEFINITIONS } from 'universal-parcel-scraper';
import { parseTrackingInput } from '../../lib/carriers';
import type { CarrierId } from '../../types';

/**
 * Second-level labels a country's domains are registered under: "example.co.uk" is one site, not "co.uk"'s,
 * "example.gob.mx" one of Mexico's government sites, not the government's, and "example.app.br" or "example.log.br"
 * one of Brazil's apps or carriers, not every app's.
 */
const SECOND_LEVELS = new Set(['co', 'com', 'org', 'net', 'gov', 'gob', 'go', 'gouv', 'ac', 'edu', 'or', 'ne', 'app', 'log']);
/**
 * Shops that also deliver. The catalogue lists their delivery arm on their own domain, but their emails are a
 * shop's: they name the shop's parcels, carried by anyone.
 */
const SHOPS = new Set(['amazon', 'ebay', 'aliexpress', 'allegro', 'ozon', 'wildberries', 'shopee', 'lazada', 'mercadolibre', 'mercadolivre', 'temu', 'shein',
  'walmart', 'costco', 'trendyol', 'joom', 'konga']);
/** A name short enough to be another company's in another country is not taken across endings. */
const SHORTEST_SHARED_NAME = 3;
/**
 * Words a carrier's site is named after that other companies' sites are too: "courier.gr" is one carrier's, but a
 * notification service's "courier.com" or an app's "app.link" is nobody's. They name a carrier on their own domain only.
 */
const COMMON_NAMES = new Set(['app', 'log', 'courier', 'logistics', 'parcel', 'express', 'post', 'track', 'tracking',
  'delivery', 'cargo', 'mail', 'shop']);
/**
 * Help desks: they host a carrier's help pages as they do any shop's, and send a shop's support replies from their own
 * domain under the name of whoever answers ("Alex"), not the shop's.
 */
const HELP_DESKS = new Set(['zendesk.com', 'freshdesk.com', 'zohodesk.com', 'intercom.help', 'helpscoutdocs.com']);
/**
 * Sites that show other companies' pages under their own name, as help desks do: a carrier's page there is not its
 * own site. Paxi's tracking page is on Firebase's web.app, which "web.de" would otherwise share a name with.
 */
const PLATFORMS = new Set(['web.app', 'firebaseapp.com', 'github.io', 'herokuapp.com', 'azurewebsites.net', 'vercel.app',
  'netlify.app', 'pages.dev', '17track.net', 'parcelsapp.com', ...HELP_DESKS]);
/**
 * Free mail whose addresses are people's though a carrier goes by its domain or its name: Yandex's mail is on Yandex
 * Delivery's domain, Belgium's Skynet is an internet provider. A carrier's mail comes from a host under it, if any.
 */
const PEOPLES_MAIL = new Set(['yandex.ru', 'yandex.com', 'yandex.by', 'yandex.kz', 'yandex.ua', 'ya.ru', 'skynet.be']);

/** The domain a site is registered as, and its name: "tracking.example.co.uk" is "example.co.uk", named "example". */
export function site(host: string): { domain: string; name: string } | null {
  const labels = host.toLowerCase().split('.').filter(Boolean);
  if (labels.length < 2) return null;
  const count = labels.length >= 3 && labels.at(-1)!.length === 2 && SECOND_LEVELS.has(labels.at(-2)!) ? 3 : 2;
  return { domain: labels.slice(-count).join('.'), name: labels.at(-count)! };
}

function host(url: string | undefined): string | null {
  if (!url) return null;
  try { return new URL(url.replace(/\{[^{}]*\}/g, 'x')).hostname; } catch { return null; }
}

interface CarrierSites {
  byDomain: Map<string, CarrierId[]>;
  byName: Map<string, CarrierId[]>;
  /** The sites under each name. */
  domains: Map<string, Set<string>>;
}

let sites: CarrierSites | undefined;
/**
 * Each carrier's own sites, as the catalogue names them: where it shows a parcel, its help page and the links it
 * sends. A carrier writes its emails from one of them, or from the same name under another country's ending.
 */
function carrierSites(): CarrierSites {
  if (sites) return sites;
  const byDomain = new Map<string, CarrierId[]>();
  const byName = new Map<string, CarrierId[]>();
  const domains = new Map<string, Set<string>>();
  const add = (map: Map<string, CarrierId[]>, key: string, carrier: CarrierId) => {
    const carriers = map.get(key);
    if (!carriers) map.set(key, [carrier]);
    else if (!carriers.includes(carrier)) carriers.push(carrier);
  };
  for (const [id, definition] of Object.entries(CARRIER_DEFINITIONS)) {
    if (id === 'unknown') continue;
    const hosts = [host(definition.trackingUrlTemplate), host(definition.trackingSearchUrl), host(definition.helpUrl),
      ...definition.linkRules.flatMap((rule) => rule.domains)];
    for (const name of hosts) {
      const found = name ? site(name) : null;
      if (!found || SHOPS.has(found.name) || PLATFORMS.has(found.domain)) continue;
      add(byDomain, found.domain, id as CarrierId);
      add(byName, found.name, id as CarrierId);
      domains.set(found.name, (domains.get(found.name) ?? new Set()).add(found.domain));
    }
  }
  sites = { byDomain, byName, domains };
  return sites;
}

/**
 * The carriers an email address writes for: those whose own site is its domain, or else has its name under
 * another ending ("dpd.ch" beside "dpd.com"). Empty for a shop, a person and a shop that also delivers. A name is
 * taken across endings only as one company's: that of a single site, or of carriers that share their first word
 * ("dpd-fr", "dpd-pl"), not one several posts each write under ("post.ch", "post.at").
 */
export function carriersOfAddress(address: string): readonly CarrierId[] {
  const domain = (address.split('@')[1] ?? '').toLowerCase();
  const found = site(domain);
  if (!found || SHOPS.has(found.name) || PEOPLES_MAIL.has(domain)) return [];
  const known = carrierSites();
  const exact = known.byDomain.get(found.domain);
  if (exact) return exact;
  const named = found.name.length >= SHORTEST_SHARED_NAME && !COMMON_NAMES.has(found.name) ? known.byName.get(found.name) ?? [] : [];
  return known.domains.get(found.name)?.size === 1 || new Set(named.map((carrier) => carrier.split('-')[0])).size === 1 ? named : [];
}

/** Whether an email address is a help desk's (HELP_DESKS), whose sender's name is the person answering for a shop. */
export function helpDeskAddress(address: string): boolean {
  const found = site((address.split('@')[1] ?? '').toLowerCase());
  return !!found && HELP_DESKS.has(found.domain);
}

/**
 * The shop a help desk's address answers for, by the name its desk goes by ("example-shop" for
 * support@example-shop.zendesk.com), or the help desk's own domain. Null for any other address.
 */
export function helpDeskShop(address: string): string | null {
  if (!helpDeskAddress(address)) return null;
  const domain = (address.split('@')[1] ?? '').toLowerCase();
  return domain.slice(0, -site(domain)!.domain.length - 1).split('.').at(-1) || domain;
}

/**
 * The carriers whose own site a link leads to, as their emails' addresses do (carriersOfAddress): a parcel's page there.
 * On the site of a shop that also delivers (SHOPS), only a link that names a parcel, never one to an article or an order.
 */
export function carriersOfLink(link: string): readonly CarrierId[] {
  const name = host(link);
  if (!name) return [];
  if (!SHOPS.has(site(name)?.name ?? '')) return carriersOfAddress(`@${name}`);
  const { carrier, confidence } = parseTrackingInput(link);
  return confidence === 'high' && carrier !== 'unknown' ? [carrier] : [];
}

/** Whether a link leads to a carrier's own site, or names a parcel on a shop's (carriersOfLink). */
export const carrierLink = (link: string): boolean => carriersOfLink(link).length > 0;

/** A name however it is written: "La Poste - Colissimo" is "La Poste / Colissimo". */
const compactName = (name: string) => name.normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();

let carriersByName: Map<string, CarrierId[]> | undefined;

/**
 * The carriers a sender's name is one of the names of, however it is written. A carrier's email sent from a mailing
 * tool's domain still goes by the carrier's name. A shop that also delivers goes by its own (SHOPS).
 */
export function carriersNamed(name: string): readonly CarrierId[] {
  if (!carriersByName) {
    carriersByName = new Map();
    for (const [id, definition] of Object.entries(CARRIER_DEFINITIONS)) {
      if (id === 'unknown') continue;
      for (const written of [definition.displayName, ...(definition.aliases ?? []), ...Object.values(definition.displayNames ?? {})]) {
        const key = written ? compactName(written) : '';
        const carriers = key && ![...SHOPS].some((shop) => key.startsWith(shop)) ? carriersByName.get(key) ?? [] : null;
        if (carriers && !carriers.includes(id as CarrierId)) carriersByName.set(key, [...carriers, id as CarrierId]);
      }
    }
  }
  return carriersByName.get(compactName(name)) ?? [];
}

/**
 * The carriers that go by the name of an address's domain where the catalogue has no site of theirs: trans-o-flex, also
 * "TOF", writes from tof.de. Another company may have the same name, so the email has to prove it is theirs.
 */
export function carriersOfDomainName(address: string): readonly CarrierId[] {
  const domain = (address.split('@')[1] ?? '').toLowerCase();
  const found = site(domain);
  if (!found || found.name.length < SHORTEST_SHARED_NAME || COMMON_NAMES.has(found.name)
    || PLATFORMS.has(found.domain) || PEOPLES_MAIL.has(domain)) return [];
  return carriersNamed(found.name);
}

/** Words a carrier's sender puts after the carrier's name for the part of it that writes ("Example Post Pickup"). */
const SERVICE_WORDS = new Set(['pickup', 'relais', 'parcel', 'parcels', 'paket', 'colis', 'delivery', 'livraison', 'tracking', 'suivi',
  'notification', 'notifications', 'alerts', 'updates', 'service', 'info']);

/**
 * The carriers a sender goes by the name of (carriersNamed), alone or with only words for a service of theirs after it.
 * Any other word makes it another company's name ("UPS Store Example").
 */
export function carriersSigning(sender: string): readonly CarrierId[] {
  const words = sender.trim().split(/\s+/);
  while (words.length > 1 && !carriersNamed(words.join(' ')).length && SERVICE_WORDS.has(words.at(-1)!.toLowerCase())) words.pop();
  return carriersNamed(words.join(' '));
}

/**
 * Whether a name is a carrier's, or starts as one: with a service after it ("UPS Standard"), or without its country
 * ("Evri" for "Evri UK").
 */
export function namesCarrier(name: string): boolean {
  const words = name.trim().split(/\s+/);
  if (words.some((_, index) => carriersSigning(words.slice(0, index + 1).join(' ')).length)) return true;
  const short = compactName(name);
  return short.length >= SHORTEST_SHARED_NAME && [...carriersByName!.keys()].some((key) => key.startsWith(short));
}

/** The names the carriers go by, which their emails write where a shop's would stand. */
export function carrierNames(carriers: readonly CarrierId[]): string[] {
  return carriers.flatMap((carrier) => {
    const definition = CARRIER_DEFINITIONS[carrier];
    return definition ? [definition.displayName, ...(definition.aliases ?? [])] : [];
  });
}

let shortCodeNames: { carrier: CarrierId; name: RegExp }[] | undefined;

/**
 * The carriers that give a short code only beside their name (`namedOnlyRules`, Airmee's six letters and digits) which
 * a text names, by a name or an alias written whole however its words are joined ("trans-o-flex", "trans o flex"). A
 * short name in capitals ("TOF") counts only in capitals, as no everyday word.
 */
export function shortCodeCarriersNamed(text: string): readonly CarrierId[] {
  if (!shortCodeNames) {
    shortCodeNames = [];
    for (const [id, definition] of Object.entries(CARRIER_DEFINITIONS)) {
      if (!definition.namedOnlyRules?.length) continue;
      const names = [definition.displayName, ...(definition.aliases ?? []), ...Object.values(definition.displayNames ?? {})];
      for (const written of new Set(names.filter((name): name is string => Boolean(name)))) {
        // Letters and digits alone: nothing a regular expression reads otherwise.
        const words = written.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
        if (!words.length) continue;
        const capitals = written.length <= 4 && written === written.toUpperCase();
        shortCodeNames.push({
          carrier: id as CarrierId,
          name: new RegExp(String.raw`(?<![\p{L}\p{N}])${words.join(String.raw`[\s.-]?`)}(?![\p{L}\p{N}])`, capitals ? 'u' : 'iu'),
        });
      }
    }
  }
  return [...new Set(shortCodeNames.filter(({ name }) => name.test(text)).map(({ carrier }) => carrier))];
}
