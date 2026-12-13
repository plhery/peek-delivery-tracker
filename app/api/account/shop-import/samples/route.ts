import { apiRoute, HttpError, json, readJsonObject, requireService, requireUser } from '../../../../../src/server/api';
import { appBuild, appPlatform } from '../../../../../src/server/nativeVerification';
import { openShopImport } from '../../../../../src/server/shopImport/access';
import { keepShopPageSample, MOST_SAMPLE_BODY, shopPageSample } from '../../../../../src/server/shopImport/pages';
import { siteShop } from '../../../../../src/server/shopImport/rules';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * A page of a shop's site a reader chose to send, masked on the phone by the reader (shared/shop-import/reader.js):
 * its layout, a picture of it and its census, kept 30 days without the account, device or address that sent it
 * (shopImport/pages.ts). Only for a shop whose rules ask for samples (`samples`). Answers whether it was kept.
 */
export const POST = apiRoute(async (context) => {
  const user = requireUser(context);
  openShopImport(user);
  const body = await readJsonObject(context.request, MOST_SAMPLE_BODY);
  const site = typeof body.site === 'string' ? body.site : '';
  const shop = siteShop(site);
  if (!shop) throw new HttpError(400, 'Send the shop\'s site, such as amazon.fr');
  if (shop.samples !== true) throw new HttpError(409, 'This shop takes no pages now');
  const sample = shopPageSample(body);
  const platform = appPlatform(context.request) ?? 'web';
  const outcome = await keepShopPageSample(requireService(context), {
    shop: shop.shop, site, platform, build: appBuild(context.request, platform === 'apple' ? 'ios' : platform),
    rulesVersion: typeof body.rulesVersion === 'string' && body.rulesVersion.length <= 40 ? body.rulesVersion : null,
  }, sample);
  return json({ kept: outcome === 'stored' });
}, { serviceRequired: true });
