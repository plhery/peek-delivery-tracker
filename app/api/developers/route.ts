import { apiRoute, json, requireUser } from '../../../src/server/api';
import { answeringRefusals, openShop, shopAccount, shopStore } from '../../../src/server/shopApi/account';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** What a shop's own pages show: its packs, keys, callbacks and counts, or that it isn't set up yet. */
export const GET = apiRoute(async (context) => json(await shopAccount(shopStore(context), requireUser(context).id, context.request.url)), { serviceRequired: true });

/** Sets the shop up, with its free parcels and a test key. */
export const POST = apiRoute(async (context) => answeringRefusals(async () => {
  const store = shopStore(context);
  const userId = requireUser(context).id;
  await openShop(store, userId);
  return json(await shopAccount(store, userId, context.request.url));
}), { serviceRequired: true });
