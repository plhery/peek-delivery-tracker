import 'server-only';

import { createHash } from 'node:crypto';
import amazon from '../../../shared/shop-import/amazon.json';
import type { ApiStage } from '../../generated/apiContract';
import type { ShopImportSettings } from './settings';

/**
 * The rules the apps read a shop's pages with (`shared/shop-import/<shop>.json`): data only, never code. `schema` is
 * the format the apps' reader understands; `version` changes with every edit. Each shop and site has `enabled`, the
 * kill switch a commit changes; `SHOP_IMPORT_PAUSED` pauses one at the next restart without a commit. The apps ignore
 * fields they don't know, so adding one keeps the schema.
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
  enabled: boolean;
  reason?: string;
}

/** The schema the server's rules are written in; an app that reads another gets no shop. */
export const SHOP_RULES_SCHEMA = 1;

const STAGES: ReadonlySet<string> = new Set<ApiStage>(['pending', 'registered', 'accepted', 'in_transit', 'out_for_delivery',
  'delivered', 'customs', 'failed_attempt', 'ready_for_pickup', 'returned', 'exception']);
const SITE = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;
const HOST = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;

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
  return value as ShopRules;
}

/** Every shop's rules, as committed. */
export const SHOP_RULES: readonly ShopRules[] = [checkShopRules(amazon)];

/** The rules as an app is served them: with the pauses `SHOP_IMPORT_PAUSED` adds. */
export function servedShopRules(settings: ShopImportSettings, all: readonly ShopRules[] = SHOP_RULES): ShopRules[] {
  return all.map((rules) => {
    const shopPaused = settings.paused.has(rules.shop);
    return {
      ...rules,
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

/** The shop a site belongs to, or null for a site no rules list. */
export function siteShop(site: string, all: readonly ShopRules[] = SHOP_RULES): ShopRules | null {
  return all.find((rules) => rules.sites.some((entry) => entry.site === site)) ?? null;
}

/** The answer's validator: it changes with any rule or pause. */
export function shopRulesTag(served: readonly ShopRules[]): string {
  return `"${createHash('sha256').update(JSON.stringify(served)).digest('base64url').slice(0, 22)}"`;
}
