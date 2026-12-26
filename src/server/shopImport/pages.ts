import 'server-only';

import { HttpError } from '../api';
import { recordShopPageSample } from '../metrics';
import { errorType, logOperationalEvent } from '../observability';
import type { SupabaseServiceClient } from '../supabase';
import type { JsonObject } from '../types';

/**
 * What the phones send of a shop's page (shared/shop-import/reader.js): the census of a page their reader didn't
 * understand, in counts and shapes, with the read's outcome; and a page a reader chose to send, masked on the phone
 * (its layout and a picture of it). Both are kept without the account, device or address that sent them. A read also says
 * why a page didn't come, which is counted.
 */

export type ShopPageKind = 'orders' | 'track' | 'other';

/** What a page is made of, as the reader counts it: no word of the page is in it. */
export interface ShopPageCensus {
  page: ShopPageKind;
  host: string | null;
  path: string | null;
  language: string | null;
  width: number | null;
  elements: number;
  fingerprint: string;
  selectors: { rule: string; selector: string; count: number }[];
  links: { path: string; params: string[]; count: number }[];
}

const PAGES: ReadonlySet<string> = new Set<ShopPageKind>(['orders', 'track', 'other']);
const MOST_SELECTORS = 120;
const MOST_LINKS = 40;
/** A page's masked layout, a little longer than the reader's cut. */
export const MOST_LAYOUT = 1_000_000;
/** A JPEG of the masked page. */
export const MOST_SCREENSHOT = 2_000_000;
/** A sample's body: its layout, its picture in base64 and its census. */
export const MOST_SAMPLE_BODY = 4_500_000;

const count = (value: unknown, most = 10_000_000) =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= most ? value : null;

function text(value: unknown, most: number, pattern?: RegExp): string | null {
  if (typeof value !== 'string' || !value || value.length > most) return null;
  return !pattern || pattern.test(value) ? value : null;
}

/** A census as the reader writes it, or null for anything else; entries that aren't counts and shapes are left out. */
export function shopPageCensus(value: unknown): ShopPageCensus | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const census = value as Record<string, unknown>;
  const fingerprint = text(census.fingerprint, 8, /^[0-9a-f]{8}$/);
  const elements = count(census.elements);
  if (typeof census.page !== 'string' || !PAGES.has(census.page) || !fingerprint || elements === null) return null;
  const selectors = (Array.isArray(census.selectors) ? census.selectors : []).slice(0, MOST_SELECTORS).flatMap((entry: unknown) => {
    const found = entry && typeof entry === 'object' ? entry as Record<string, unknown> : {};
    const rule = text(found.rule, 60, /^[a-z]+(?:\.[a-z]+)+$/);
    const selector = text(found.selector, 300);
    const counted = count(found.count);
    return rule && selector && counted !== null ? [{ rule, selector, count: counted }] : [];
  });
  const links = (Array.isArray(census.links) ? census.links : []).slice(0, MOST_LINKS).flatMap((entry: unknown) => {
    const found = entry && typeof entry === 'object' ? entry as Record<string, unknown> : {};
    const path = text(found.path, 300, /^[\w/*.~-]*$/);
    const params = Array.isArray(found.params) && found.params.length <= 20
      && found.params.every((name) => text(name, 40, /^[A-Za-z_][\w.-]*$/) !== null) ? found.params as string[] : null;
    const counted = count(found.count);
    return path && params && counted !== null ? [{ path, params, count: counted }] : [];
  });
  return {
    page: census.page as ShopPageKind,
    host: text(census.host, 120, /^[a-z0-9.-]+$/i),
    path: text(census.path, 300, /^[\w/*.~-]*$/),
    language: text(census.language, 35, /^[A-Za-z]{2,3}(?:[-_][A-Za-z0-9]{1,8}){0,3}$/),
    width: count(census.width, 10_000),
    elements,
    fingerprint,
    selectors,
    links,
  };
}

const FAILURES = ['slow', 'http', 'network', 'off_site', 'crashed', 'no_page'] as const;

/** Why a shop's page didn't come on the phone (`ShopReadFailure` in the contract): a host at most, never an address. */
export interface ShopReadFailure {
  reason: typeof FAILURES[number];
  status: number | null;
  code: number | null;
  host: string | null;
}

/** Why a read's page didn't come, as an app says it, or null for anything else; a detail that isn't one is left out. */
export function shopReadFailure(value: unknown): ShopReadFailure | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const failure = value as Record<string, unknown>;
  const reason = FAILURES.find((known) => known === failure.reason);
  if (!reason) return null;
  const status = count(failure.status, 599);
  const code = typeof failure.code === 'number' && Number.isInteger(failure.code) && Math.abs(failure.code) < 100_000 ? failure.code : null;
  return { reason, status: status !== null && status >= 400 ? status : null, code, host: text(failure.host, 120, /^[a-z0-9.-]+$/i) };
}

/** The rules whose every selector found nothing on the page, as a log line names them: `orders.card,orders.links`. */
function emptyRules(census: ShopPageCensus): string {
  const found = new Map<string, number>();
  for (const { rule, count: counted } of census.selectors) found.set(rule, (found.get(rule) ?? 0) + counted);
  return [...found].filter(([, counted]) => counted === 0).map(([rule]) => rule).join(',');
}

export interface ShopPageSource {
  shop: string;
  site: string;
  platform: 'apple' | 'android' | 'web';
  build: string | null;
  rulesVersion: string | null;
}

/**
 * Counts a read that ended on a page the reader didn't understand, with the page's census, and logs it. Storing it
 * never fails the read's report.
 */
export async function keepShopPageCensus(
  service: SupabaseServiceClient,
  source: ShopPageSource,
  outcome: 'not_understood' | 'failed',
  census: ShopPageCensus,
): Promise<void> {
  logOperationalEvent('shop_import_census', {
    shop: source.shop, site: source.site, platform: source.platform, app_build: source.build, rules_version: source.rulesVersion,
    outcome, page: census.page, host: census.host, path: census.path, language: census.language, width: census.width,
    elements: census.elements, fingerprint: census.fingerprint, empty_rules: emptyRules(census),
  });
  try {
    await service.recordShopPageCensus({
      shop: source.shop, site: source.site, platform: source.platform, app_build: source.build ?? '', outcome,
      page: census.page, path: census.path ?? '', fingerprint: census.fingerprint, rules_version: source.rulesVersion ?? '',
      census: census as unknown as JsonObject,
    });
  } catch (error) {
    logOperationalEvent('shop_import_census_failed', { site: source.site, error_type: errorType(error) }, 'warning');
  }
}

export type ShopSampleWhy = 'failed' | 'not_understood' | 'missing';
const WHYS: ReadonlySet<string> = new Set<ShopSampleWhy>(['failed', 'not_understood', 'missing']);

export interface ShopPageSample {
  why: ShopSampleWhy;
  page: ShopPageKind;
  census: ShopPageCensus;
  layout: string;
  layoutCut: boolean;
  /** The JPEG in base64, checked. */
  screenshot: string | null;
}

/** A sample as an app sends it (`POST /api/account/shop-import/samples`), or a 400 that says what is wrong. */
export function shopPageSample(body: Record<string, unknown>): ShopPageSample {
  if (typeof body.why !== 'string' || !WHYS.has(body.why)) throw new HttpError(400, `why must be one of ${[...WHYS].join(', ')}`);
  const census = shopPageCensus(body.census);
  if (!census) throw new HttpError(400, 'Send the page\'s census as the reader answers it');
  if (typeof body.layout !== 'string' || !body.layout || body.layout.length > MOST_LAYOUT) {
    throw new HttpError(400, `layout must be the reader's masked page, at most ${MOST_LAYOUT} characters`);
  }
  let screenshot: string | null = null;
  if (body.screenshot !== undefined && body.screenshot !== null) {
    const bytes = typeof body.screenshot === 'string' && /^[A-Za-z0-9+/]+={0,2}$/.test(body.screenshot)
      ? Buffer.from(body.screenshot, 'base64') : null;
    if (!bytes || bytes.length > MOST_SCREENSHOT || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
      throw new HttpError(400, `screenshot must be a JPEG in base64, at most ${MOST_SCREENSHOT} bytes`);
    }
    screenshot = bytes.toString('base64');
  }
  return { why: body.why as ShopSampleWhy, page: census.page, census, layout: body.layout, layoutCut: body.layoutCut === true, screenshot };
}

/** Keeps a page a reader sent; `full` when the day's samples are in, and nothing is kept. Counted and logged either way. */
export async function keepShopPageSample(service: SupabaseServiceClient, source: ShopPageSource, sample: ShopPageSample): Promise<'stored' | 'full'> {
  const outcome = await service.recordShopPageSample({
    shop: source.shop, site: source.site, platform: source.platform, app_build: source.build, why: sample.why, page: sample.page,
    rules_version: source.rulesVersion, census: sample.census as unknown as JsonObject, layout: sample.layout,
    layout_cut: sample.layoutCut, screenshot: sample.screenshot,
  });
  recordShopPageSample(source.shop, source.site, sample.why, source.platform, outcome);
  logOperationalEvent('shop_import_sample', {
    shop: source.shop, site: source.site, platform: source.platform, app_build: source.build, rules_version: source.rulesVersion,
    why: sample.why, page: sample.page, path: sample.census.path, fingerprint: sample.census.fingerprint,
    layout_chars: sample.layout.length, layout_cut: sample.layoutCut, screenshot_bytes: sample.screenshot ? Math.floor(sample.screenshot.length * 3 / 4) : 0,
    outcome,
  });
  return outcome;
}
