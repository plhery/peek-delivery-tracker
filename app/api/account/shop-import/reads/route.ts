import { apiRoute, HttpError, json, readJsonObject, requireService, requireUser } from '../../../../../src/server/api';
import { recordShopImportRead } from '../../../../../src/server/metrics';
import { appBuild, appPlatform } from '../../../../../src/server/nativeVerification';
import { openShopImport } from '../../../../../src/server/shopImport/access';
import { keepShopPageCensus, shopPageCensus } from '../../../../../src/server/shopImport/pages';
import { siteShop } from '../../../../../src/server/shopImport/rules';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** How a read of a shop's site can end on the phone. */
const OUTCOMES = new Set(['read', 'nothing', 'not_understood', 'signed_out', 'check', 'disconnected', 'failed']);
/** The outcomes that stop the phone reading the site until the reader acts, and mark its parcels still out. */
const PAUSES = new Set(['signed_out', 'check', 'disconnected']);

/**
 * How a read of a shop's site ended on the phone, counts only (`{ site, outcome }`). Signed out, a check to answer or
 * the site disconnected marks the account's parcels from that site still out as paused, so every device says their
 * updates stopped; a read clears it. A read that failed or didn't understand its page may bring the page's census
 * (counts and shapes, no words), kept without the account (shopImport/pages.ts). Answers how many parcels changed.
 */
export const POST = apiRoute(async (context) => {
  const user = requireUser(context);
  openShopImport(user);
  const body = await readJsonObject(context.request, 65_536);
  const site = typeof body.site === 'string' ? body.site : '';
  const shop = siteShop(site);
  if (!shop) throw new HttpError(400, 'Send the shop\'s site, such as amazon.fr');
  const outcome = typeof body.outcome === 'string' ? body.outcome : '';
  if (!OUTCOMES.has(outcome)) throw new HttpError(400, `outcome must be one of ${[...OUTCOMES].join(', ')}`);
  const platform = appPlatform(context.request) ?? 'web';
  recordShopImportRead(shop.shop, site, outcome, platform);
  const census = outcome === 'failed' || outcome === 'not_understood' ? shopPageCensus(body.census) : null;
  if (census) {
    const app = platform === 'apple' ? 'ios' : platform;
    await keepShopPageCensus(requireService(context), {
      shop: shop.shop, site, platform, build: appBuild(context.request, app),
      rulesVersion: typeof body.rulesVersion === 'string' && body.rulesVersion.length <= 40 ? body.rulesVersion : null,
    }, outcome as 'failed' | 'not_understood', census);
  }
  const paused = PAUSES.has(outcome) ? outcome as 'signed_out' | 'check' | 'disconnected' : outcome === 'read' || outcome === 'nothing' ? null : undefined;
  const parcels = paused === undefined ? 0 : await requireService(context).pauseShopSite(user.id, site, paused);
  return json({ parcels });
}, { serviceRequired: true });
