import { apiRoute, requireUser } from '../../../../src/server/api';
import { openShopImport } from '../../../../src/server/shopImport/access';
import { shopRulesAnswer } from '../../../../src/server/shopImport/routes';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Import from shops, for an account it is open to (SHOP_IMPORT_ACCOUNTS, _PERCENT or _GUESTS); otherwise not there (404), which keeps the
 * apps' rows hidden. The shops and their sites, each enabled or paused with a reason, and the rules the apps read their
 * pages with, in the format `schema` names: an app that reads another schema gets no shop.
 */
export const GET = apiRoute(async (context) => shopRulesAnswer(context.request, openShopImport(requireUser(context)), 'account'));
