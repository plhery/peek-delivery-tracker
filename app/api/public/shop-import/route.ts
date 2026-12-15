import { apiRoute } from '../../../../src/server/api';
import { openShopImport } from '../../../../src/server/shopImport/access';
import { shopRulesAnswer } from '../../../../src/server/shopImport/routes';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Import from shops for guests: the same shops and signed rules as an account's (GET /api/account/shop-import), with
 * the same format negotiation and tag.
 */
export const GET = apiRoute(async (context) => shopRulesAnswer(context.request, openShopImport(), 'guest'), {
  authenticated: false,
  publicRateLimit: { limit: 60, window: 60, bucket: 'public-shop-import' },
});
