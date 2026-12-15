import { apiRoute, requireUser } from '../../../../src/server/api';
import { openShopImport } from '../../../../src/server/shopImport/access';
import { shopRulesAnswer } from '../../../../src/server/shopImport/routes';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Import from shops: the shops and their sites, each enabled or paused with a reason, and the rules the apps read their
 * pages with, in the format `schema` names: an app that reads another schema gets no shop.
 */
export const GET = apiRoute(async (context) => {
  requireUser(context);
  return shopRulesAnswer(context.request, openShopImport(), 'account');
});
