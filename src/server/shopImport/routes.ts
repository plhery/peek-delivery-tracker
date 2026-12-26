import 'server-only';

import type { NextRequest } from 'next/server';
import { holdsAnswer, HttpError, json, noContent } from '../api';
import { wakeSyncWorker } from '../background';
import { recordShopImportRead, recordShopImportReadFailure, recordShopImportReading, recordShopImportReturn, recordShopImportSettings } from '../metrics';
import { appBuild, appPlatform, type NativePlatform } from '../nativeVerification';
import { logOperationalEvent } from '../observability';
import { isRecord, type JsonObject } from '../types';
import type { ShopImportWho } from './access';
import { shopReadFailure } from './pages';
import { keptShopUpdates, nextShopReturn, onNamedClock, readShopReading, readShopReturn, shopEventRows, storedShopUpdates } from './readings';
import { SHOP_RULES_SCHEMA, servedShopRules, shopRulesTag, shopSiteEnabled, siteShop, type ShopRules } from './rules';
import { shopFollow, type ShopFollow } from './served';
import type { ShopImportSettings } from './settings';
import { SupabaseError, type SupabaseServiceClient } from '../supabase';

/**
 * What the account's routes of Import from shops and the guests' share (app/api/account/shop-import,
 * app/api/public/shop-import): the rules served, a read's outcome counted, a reading checked and written for its parcel.
 */

/**
 * The shops and their sites, each enabled or paused with a reason, and the rules the apps read their pages with, in the
 * format `schema` names: an app that reads another schema gets no shop. Tagged, so an app that sends the tag back gets a
 * 304 while nothing changed.
 */
export function shopRulesAnswer(request: NextRequest, settings: ShopImportSettings, who: ShopImportWho): Response {
  const asked = request.nextUrl.searchParams.get('schema');
  const shops = asked === null || asked === String(SHOP_RULES_SCHEMA) ? forOlderApps(request, servedShopRules(settings)) : [];
  const tag = shopRulesTag(shops);
  // The apps keep the last answer themselves and send its tag back.
  const headers = { ETag: tag };
  recordShopImportSettings(appPlatform(request) ?? 'web', who);
  if (holdsAnswer(request, tag)) return noContent(304, headers);
  return json({ schema: SHOP_RULES_SCHEMA, shops }, 200, headers);
}

/**
 * The first build of each app whose Continue opens the shop's sign-in. iPhone 1.1.33 (8868) and Android 1.1.40 (34)
 * show Import from shops with a Continue that opens nothing: they are served no shop, so they hide its row.
 */
const SIGN_IN_FROM: Readonly<Record<NativePlatform, number>> = { apple: 8891, android: 35 };

/**
 * Shops that serve their orders page to a visitor who isn't signed in and only then send them to the sign-in (Temu,
 * AliExpress), and the first build of each app whose sign-in waits for the shop reader to understand the orders page.
 * An older one counts the site connected at the orders' address, reads the sign-in, opens it again and loops: it is
 * served those shops paused.
 */
const ORDERS_BEFORE_SIGN_IN = new Set(['temu', 'aliexpress']);
const READER_WAITS_FROM: Readonly<Record<NativePlatform, number>> = { apple: 9199, android: 37 };

/**
 * The first build of each app that opens a shop whose rules ask for a computer's pages (`computer`) as a computer's
 * browser. An older one opens AliExpress and Shein as a phone, whose pages the rules can't read: it is served them paused.
 */
const COMPUTER_FROM: Readonly<Record<NativePlatform, number>> = { apple: 9362, android: 41 };

/**
 * The shops served to the app build a request's user-agent names. iPhone and Mac builds are numbered by the commit they
 * are built from (scripts/upload-ios-app.sh), so a local build (1) isn't held back; Android's is its versionCode.
 */
function forOlderApps(request: NextRequest, shops: ShopRules[]): ShopRules[] {
  const platform = appPlatform(request);
  if (!platform) return shops;
  const build = Number(appBuild(request, platform === 'apple' ? 'ios' : 'android') ?? Number.NaN);
  if (!Number.isInteger(build) || (platform === 'apple' && build === 1)) return shops;
  if (build < SIGN_IN_FROM[platform]) return [];
  const held = (rules: ShopRules) => (build < READER_WAITS_FROM[platform] && ORDERS_BEFORE_SIGN_IN.has(rules.shop))
    || (build < COMPUTER_FROM[platform] && rules.computer === true);
  return shops.map((rules) => rules.enabled && held(rules) ? { ...rules, enabled: false, reason: 'paused' } : rules);
}

/** How a read of a shop's site can end on the phone. */
const OUTCOMES = new Set(['read', 'nothing', 'not_understood', 'signed_out', 'check', 'disconnected', 'failed']);

export type ShopReadOutcome = 'read' | 'nothing' | 'not_understood' | 'signed_out' | 'check' | 'disconnected' | 'failed';

/**
 * A read's report (`{ site, outcome }`), counted; anything malformed is a 400. Why a page of a read that failed or didn't
 * understand its page didn't come (`failure`) is counted too, and logged without the account.
 */
export function countedShopRead(request: NextRequest, body: JsonObject, who: ShopImportWho): {
  shop: ShopRules; site: string; outcome: ShopReadOutcome; platform: NativePlatform | 'web';
} {
  const site = typeof body.site === 'string' ? body.site : '';
  const shop = siteShop(site);
  if (!shop) throw new HttpError(400, 'Send the shop\'s site, such as amazon.fr');
  const outcome = typeof body.outcome === 'string' ? body.outcome : '';
  if (!OUTCOMES.has(outcome)) throw new HttpError(400, `outcome must be one of ${[...OUTCOMES].join(', ')}`);
  const platform = appPlatform(request) ?? 'web';
  recordShopImportRead(shop.shop, site, outcome, platform, who);
  const failure = outcome === 'failed' || outcome === 'not_understood' ? shopReadFailure(body.failure) : null;
  if (failure) {
    recordShopImportReadFailure(shop.shop, site, failure.reason, platform, who);
    logOperationalEvent('shop_import_read_failed', {
      shop: shop.shop, site, platform, app_build: appBuild(request, platform === 'apple' ? 'ios' : platform), who, outcome,
      rules_version: typeof body.rulesVersion === 'string' && body.rulesVersion.length <= 40 ? body.rulesVersion : null, ...failure,
    });
  }
  return { shop, site, outcome: outcome as ShopReadOutcome, platform };
}

/** What a reading writes on its parcel (apply_shop_reading, apply_link_shop_reading). */
export interface ShopReadingWrite {
  readAt: string;
  values: JsonObject;
  events: JsonObject[];
  updates: Array<Record<string, string>> | null;
}

/** A reading for a parcel added from a shop, checked against the parcel and the settings, ready to be written. */
export interface CheckedShopReading {
  rules: ShopRules;
  site: string;
  follow: ShopFollow;
  /** Null for a return the parcel holds already: nothing to write. */
  write: ShopReadingWrite | null;
  /**
   * The number the reading gives a parcel the server follows from a share link, where the parcel doesn't hold it yet:
   * once written, the parcel is checked at once, which asks that carrier with it, or lists it where only the shop's
   * account follows it. The apps send it while the parcel shows no delivery number.
   */
  number: string | null;
  /** Counts how the write ended: stored, or not found when the parcel went in between. */
  count(outcome: 'stored' | 'not_found'): void;
}

/**
 * Checks what the phone read on the shop's page for `parcel`, the stored row of a parcel it added from that shop, or
 * null for none (readings.ts): 404 for a parcel not added from a shop, 409 for one its carrier follows or whose site is
 * paused, 400 for a malformed reading. A parcel only the phone follows takes the updates as its scans and summary; one
 * the server follows from a link keeps them beside its rows (`shop_updates`), and the carrier's number the page shows
 * (`shop_number`). Its return, which the orders page tells, is taken for any of them (`shop_return`). Each refusal is
 * counted, and each step of a return; a malformed reading is logged too, with the app and the rule it broke.
 */
export function checkedShopReading(request: Request, parcel: JsonObject | null, settings: ShopImportSettings, body: JsonObject, who: ShopImportWho): CheckedShopReading {
  const site = typeof parcel?.shop_site === 'string' ? parcel.shop_site : null;
  const rules = site ? siteShop(site) : null;
  if (!parcel || !site || !rules) {
    recordShopImportReading(rules?.shop ?? 'unknown', site ?? 'unknown', 'unknown', 'not_found', who);
    throw new HttpError(404, 'Package not found');
  }
  const follow = shopFollow(parcel);
  const wellFormed = <Read>(read: () => Read): Read => {
    try {
      return read();
    } catch (error) {
      if (error instanceof HttpError) {
        recordShopImportReading(rules.shop, site, follow, 'malformed', who);
        const platform = appPlatform(request);
        // The refusal names the field and its rule, never what the phone read.
        logOperationalEvent('shop_reading_refused', { site, follow, who, platform: platform ?? 'web',
          build: platform && appBuild(request, platform === 'apple' ? 'ios' : 'android'), reason: error.message }, 'warning');
      }
      throw error;
    }
  };
  const returned = wellFormed(() => readShopReturn(body, site));
  if (follow === 'carrier' && !returned) {
    recordShopImportReading(rules.shop, site, follow, 'carrier', who);
    throw new HttpError(409, 'Its carrier tells this parcel\'s updates');
  }
  if (!shopSiteEnabled(settings, rules.shop, site)) {
    recordShopImportReading(rules.shop, site, follow, 'paused', who);
    throw new HttpError(409, 'Import from that site is paused', undefined, { code: 'shop_paused' });
  }
  if (returned) {
    const step = nextShopReturn(parcel.shop_return, returned);
    return { rules, site, follow, write: step && { readAt: returned.readAt, values: { shop_return: step.next as JsonObject | null }, events: [], updates: null },
      number: null, count: (outcome) => {
        recordShopImportReading(rules.shop, site, follow, outcome, who);
        if (outcome === 'stored' && step) recordShopImportReturn(rules.shop, site, step.change, who);
      } };
  }
  const reading = onNamedClock(wellFormed(() => readShopReading(body, rules, site)), storedShopUpdates(parcel), rules.shop,
    rules.sites.find((entry) => entry.site === site)?.timeZone);
  // Only a parcel the server follows from a share link takes a number, checked at once where it is new to the parcel.
  const number = follow === 'server' ? reading.number : null;
  const listed = isRecord(parcel.carrier_data) ? parcel.carrier_data.delivery_tracking_number : null;
  const fresh = number && number !== parcel.shop_number && number !== listed ? number : null;
  const write: ShopReadingWrite = follow === 'phone' ? {
    readAt: reading.readAt,
    values: {
      ...reading.stage ? { current_stage: reading.stage } : {},
      ...reading.statusText ? { last_status_text: reading.statusText } : {},
      ...reading.expectedDelivery !== undefined ? { expected_delivery: reading.expectedDelivery } : {},
    },
    events: shopEventRows(reading),
    updates: null,
  } : {
    readAt: reading.readAt, values: number ? { shop_number: number } : {}, events: [],
    updates: keptShopUpdates(reading, parcel.shop_updates) as unknown as Array<Record<string, string>>,
  };
  return { rules, site, follow, write, number: fresh, count: (outcome) => recordShopImportReading(rules.shop, site, follow, outcome, who) };
}

/**
 * Checks the parcel a reading gave a carrier's number at once (`CheckedShopReading.number`), which asks that carrier
 * with it: an account's parcel for `userId`, a guest's without. One that can't be queued waits for its scheduled check.
 */
export async function checkShopNumber(service: SupabaseServiceClient, packageId: string, userId: string | null): Promise<void> {
  try {
    await service.enqueueSyncJob({ ...userId ? { userId } : {}, packageId, reason: 'changed' });
    wakeSyncWorker();
  } catch (error) {
    if (!(error instanceof SupabaseError)) throw error;
  }
}
