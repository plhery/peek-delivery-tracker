import { balanceOf } from '../../../src/server/shopApi/balance';
import { shopJson, shopRoute } from '../../../src/server/shopApi/route';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** How many parcels the shop has left, and until when. */
export const GET = shopRoute(async ({ store, customerId }) => shopJson(balanceOf(await store.packs(customerId), new Date())));
