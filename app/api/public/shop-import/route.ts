import { apiRoute } from '../../../../src/server/api';
import { openGuestShopImport } from '../../../../src/server/shopImport/access';
import { shopRulesAnswer } from '../../../../src/server/shopImport/routes';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Import from shops for guests, while SHOP_IMPORT_GUESTS opens it to them; otherwise not there (404), which keeps the
 * apps' rows hidden. The same shops and signed rules as an account's (GET /api/account/shop-import), with the same
 * format negotiation and tag.
 */
export const GET = apiRoute(async (context) => shopRulesAnswer(context.request, openGuestShopImport(), 'guest'), {
  authenticated: false,
  publicRateLimit: { limit: 60, window: 60, bucket: 'public-shop-import' },
});
