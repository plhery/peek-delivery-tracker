import 'server-only';

import { createHash } from 'node:crypto';
import aliexpress from '../../../shared/shop-import/aliexpress.json';
import amazon from '../../../shared/shop-import/amazon.json';
import ebay from '../../../shared/shop-import/ebay.json';
import shein from '../../../shared/shop-import/shein.json';
import signatures from '../../../shared/shop-import/signatures.json';
import temu from '../../../shared/shop-import/temu.json';
import type { ApiOrderStage, ApiStage } from '../../generated/apiContract';
import { shopId, type ShopId } from '../../lib/shops';
import { shopImportConfigured, type ShopImportSettings } from './settings';

/**
 * The rules the apps read a shop's pages with (`shared/shop-import/<shop>.json`): data only, never code. `schema` is
 * the format the apps' reader understands; `version` changes with every edit. Each shop and site has `enabled`, the
 * kill switch a commit changes; `SHOP_IMPORT_PAUSED` pauses one at the next restart without a commit. The apps ignore
 * fields they don't know, so adding one keeps the schema. Each file is signed (`npm run shop-rules:sign`, signatures.json)
 * with a key the server never holds: the apps read only rules that verify against the keys and shop domains they carry
 * (trust.json).
 */
export interface ShopRules {
  shop: string;
  name: string;
  schema: number;
  version: string;
  enabled: boolean;
  reason?: string;
  /** Page-state codes the shop's pages carry, and the stage each gives a package. */
  codes: Record<string, ApiStage>;
  sites: ShopSite[];
  [key: string]: unknown;
}

export interface ShopSite {
  site: string;
  hosts: string[];
  /** The zone the reader takes a page's hours in where the page names none. */
  timeZone?: string;
  enabled: boolean;
  reason?: string;
}

/** The schema the server's rules are written in; an app that reads another gets no shop. */
export const SHOP_RULES_SCHEMA = 1;

const STAGES: ReadonlySet<string> = new Set<ApiStage>(['pending', 'registered', 'accepted', 'in_transit', 'out_for_delivery',
  'delivered', 'customs', 'failed_attempt', 'ready_for_pickup', 'returned', 'exception']);
const ORDER_STAGES: ReadonlySet<string> = new Set<ApiOrderStage>(['ordered', 'preparing', 'shipped', 'out_for_delivery', 'delivered',
  'cancelled']);
const SITE = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;
const HOST = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;
/** The longest regular expression the rules may hold: the apps and the reader run them on every page. */
const PATTERN_LENGTH = 300;

/**
 * The regular expressions in a rules file, by path: `paths.language`, `read.orders.nothingToSend`,
 * `read.track.share.token`, `read.orders.share.token` and every `…Pattern`.
 */
function patterns(value: unknown, at = ''): [string, unknown][] {
  if (Array.isArray(value)) return value.flatMap((entry, index) => patterns(entry, `${at}[${index}]`));
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, entry]) => {
    const where = at ? `${at}.${key}` : key;
    const pattern = key.endsWith('Pattern') || where === 'paths.language' || where === 'read.orders.nothingToSend'
      || where === 'read.track.share.token' || where === 'read.orders.share.token';
    return pattern ? [[where, entry] as [string, unknown]] : patterns(entry, where);
  });
}

/** Checks a rules file's shape; the tests run it on every file, so a malformed one never ships. */
export function checkShopRules(rules: unknown): ShopRules {
  const fail = (what: string): never => {
    throw new Error(`Shop rules: ${what}`);
  };
  if (!rules || typeof rules !== 'object') return fail('not an object');
  const value = rules as Record<string, unknown>;
  if (typeof value.shop !== 'string' || !/^[a-z0-9-]{2,32}$/.test(value.shop)) fail('shop must be a short lowercase id');
  if (typeof value.name !== 'string' || !value.name) fail('name is missing');
  if (value.schema !== SHOP_RULES_SCHEMA) fail(`schema must be ${SHOP_RULES_SCHEMA}`);
  if (typeof value.version !== 'string' || !/^\d{4}-\d{2}-\d{2}\.\d+$/.test(value.version)) fail('version must be a date and a serial');
  if (typeof value.enabled !== 'boolean') fail('enabled must be true or false');
  if (value.samples !== undefined && typeof value.samples !== 'boolean') fail('samples must be true or false');
  if (value.computer !== undefined && typeof value.computer !== 'boolean') fail('computer must be true or false');
  if (value.shareCarrier !== undefined && !(typeof value.shareCarrier === 'string' && /^[a-z0-9-]{2,64}$/.test(value.shareCarrier))) {
    fail('shareCarrier must be a carrier\'s id');
  }
  const codes = value.codes;
  if (!codes || typeof codes !== 'object' || Object.values(codes).some((stage) => typeof stage !== 'string' || !STAGES.has(stage))) {
    fail('codes must map each code to a stage');
  }
  if (!Array.isArray(value.sites) || !value.sites.length) fail('sites is empty');
  const seen = new Set<string>();
  for (const site of value.sites as unknown[]) {
    const entry = site as Record<string, unknown> | null;
    if (!entry || typeof entry.site !== 'string' || !SITE.test(entry.site)) fail('a site has no name');
    const name = String(entry!.site);
    if (seen.has(name)) fail(`${name} is listed twice`);
    seen.add(name);
    if (!Array.isArray(entry!.hosts) || !entry!.hosts.length || entry!.hosts.some((host) => typeof host !== 'string' || !HOST.test(host))) {
      fail(`${name} needs its hosts`);
    }
    if (typeof entry!.enabled !== 'boolean') fail(`${name}: enabled must be true or false`);
    if (entry!.enabled === false && typeof entry!.reason !== 'string') fail(`${name}: a disabled site says why`);
  }
  // Every path the apps' contract requires (contracts/openapi.json, ShopImportRules.paths): an app drops a shop that
  // lacks one. A shop with no page of its own to share a parcel from gives its Track pages' path as `share`.
  const paths = value.paths as Record<string, unknown> | undefined;
  const pathList = (entry: unknown) => Array.isArray(entry) && entry.every((path) => typeof path === 'string');
  if (!paths || typeof paths !== 'object' || !pathList(paths.signIn) || !pathList(paths.checks)
    || ['orders', 'track', 'share'].some((key) => typeof paths[key] !== 'string')) {
    fail('paths needs signIn and checks, each a list, and orders, track and share, each a path');
  }
  // The stages an orders page's own JSON gives: an order's (`state.stage`) and a package's (`state.package.stage`).
  const state = (value.read as { orders?: { state?: Record<string, unknown> } } | undefined)?.orders?.state;
  const stageCodes = (rule: unknown): unknown[] => Object.values((rule as { codes?: object } | undefined)?.codes ?? {});
  if (stageCodes(state?.stage).some((stage) => typeof stage !== 'string' || !ORDER_STAGES.has(stage))) {
    fail('read.orders.state.stage.codes must map each code to an order stage');
  }
  if (stageCodes((state?.package as { stage?: unknown } | undefined)?.stage).some((stage) => typeof stage !== 'string' || !STAGES.has(stage))) {
    fail('read.orders.state.package.stage.codes must map each code to a stage');
  }
  // A share link is asked of the shop by a POST, as its Share button does: under its Track pages' path from one of them,
  // and to a path that names a share from the orders page, whose links one carrier follows.
  const share = (value.read as { track?: { share?: { path?: unknown } } } | undefined)?.track?.share;
  const track = (value.paths as { track?: unknown } | undefined)?.track;
  if (share && (typeof share.path !== 'string' || typeof track !== 'string' || !share.path.startsWith(`${track.replace(/\/$/, '')}/`))) {
    fail('read.track.share.path must be under paths.track');
  }
  const listed = (value.read as { orders?: { share?: { path?: unknown } } } | undefined)?.orders?.share;
  if (listed && (typeof listed.path !== 'string' || !/^\/(?:[\w-]+\/)*share\/[\w/-]+$/.test(listed.path))) {
    fail('read.orders.share.path must name a share');
  }
  if (Boolean(listed) !== (value.shareCarrier !== undefined)) fail('read.orders.share and shareCarrier go together');
  for (const [where, pattern] of patterns(value)) {
    if (typeof pattern !== 'string' || pattern.length > PATTERN_LENGTH) fail(`${where} must be a regular expression of at most ${PATTERN_LENGTH} characters`);
    try {
      new RegExp(String(pattern));
    } catch {
      fail(`${where} is not a regular expression`);
    }
  }
  return value as ShopRules;
}

/**
 * Every shop's rules, as committed, in the order the apps list them. A site served off with the reason `unchecked` isn't
 * offered by the apps. docs/SHOPS.md says how to finish one.
 */
export const SHOP_RULES: readonly ShopRules[] = [checkShopRules(amazon), checkShopRules(aliexpress), checkShopRules(temu), checkShopRules(ebay),
  checkShopRules(shein)];

/** Each shop's signature over its committed file's compact JSON (signatures.json). */
const SIGNATURES: Readonly<Record<string, string>> = signatures;

/**
 * The rules as an app is served them: with the pauses `SHOP_IMPORT_PAUSED` adds, and `signed`, the committed file as the
 * signature covers it, which newer apps read in place of the rest and narrow with its `enabled` and `reason`.
 */
export function servedShopRules(settings: ShopImportSettings, all: readonly ShopRules[] = SHOP_RULES): ShopRules[] {
  return all.map((rules) => {
    const shopPaused = settings.paused.has(rules.shop);
    const signature = SIGNATURES[rules.shop];
    return {
      ...rules,
      ...signature ? { signed: { rules: JSON.stringify(rules), signature } } : {},
      ...shopPaused && rules.enabled ? { enabled: false, reason: 'paused' } : {},
      sites: rules.sites.map((site) => settings.paused.has(site.site) && site.enabled ? { ...site, enabled: false, reason: 'paused' } : site),
    };
  });
}

/** Whether a shop's site may be read now: the shop and the site enabled, neither paused. */
export function shopSiteEnabled(settings: ShopImportSettings, shop: string, site: string, all: readonly ShopRules[] = SHOP_RULES): boolean {
  const rules = servedShopRules(settings, all).find((entry) => entry.shop === shop);
  return Boolean(rules?.enabled && rules.sites.some((entry) => entry.site === site && entry.enabled));
}

/**
 * The shops an app may import from now, enabled and not paused with a site that is too, which the pages offer the apps
 * for where a number is one of theirs. None while the pause setting is malformed, which startup reports.
 */
export function offeredShops(env: NodeJS.ProcessEnv = process.env, all: readonly ShopRules[] = SHOP_RULES): ShopId[] {
  const settings = shopImportConfigured(env);
  if (!settings) return [];
  return all.filter((rules) => rules.enabled && !settings.paused.has(rules.shop)
    && rules.sites.some((site) => site.enabled && !settings.paused.has(site.site)))
    .flatMap((rules) => shopId(rules.shop) ?? []);
}

/** The shop a site belongs to, or null for a site no rules list. */
export function siteShop(site: string, all: readonly ShopRules[] = SHOP_RULES): ShopRules | null {
  return all.find((rules) => rules.sites.some((entry) => entry.site === site)) ?? null;
}

/** The answer's validator: it changes with any rule or pause. */
export function shopRulesTag(served: readonly ShopRules[]): string {
  return `"${createHash('sha256').update(JSON.stringify(served)).digest('base64url').slice(0, 22)}"`;
}
