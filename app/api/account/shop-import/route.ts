import { apiRoute, json, noContent, requireUser } from '../../../../src/server/api';
import { recordShopImportSettings } from '../../../../src/server/metrics';
import { appPlatform } from '../../../../src/server/nativeVerification';
import { openShopImport } from '../../../../src/server/shopImport/access';
import { SHOP_RULES_SCHEMA, servedShopRules, shopRulesTag } from '../../../../src/server/shopImport/rules';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Import from shops, for an account it is open to (SHOP_IMPORT_ACCOUNTS); otherwise not there (404), which keeps the
 * apps' rows hidden. The shops and their sites, each enabled or paused with a reason, and the rules the apps read their
 * pages with, in the format `schema` names: an app that reads another schema gets no shop.
 */
export const GET = apiRoute(async (context) => {
  const settings = openShopImport(requireUser(context));
  const asked = context.request.nextUrl.searchParams.get('schema');
  const shops = asked === null || asked === String(SHOP_RULES_SCHEMA) ? servedShopRules(settings) : [];
  const tag = shopRulesTag(shops);
  // The apps keep the last answer themselves and send its tag back.
  const headers = { ETag: tag };
  recordShopImportSettings(appPlatform(context.request) ?? 'web');
  if (context.request.headers.get('if-none-match') === tag) return noContent(304, headers);
  return json({ schema: SHOP_RULES_SCHEMA, shops }, 200, headers);
});
