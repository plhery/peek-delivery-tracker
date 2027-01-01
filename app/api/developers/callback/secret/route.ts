import { json } from '../../../../../src/server/api';
import { ownShop, shopRoute } from '../../../../../src/server/shopApi/account';
import { newCallbackSecret } from '../../../../../src/server/shopApi/keys';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** The secret the shop's calls are signed with. */
export const GET = shopRoute(async (context) => json({ secret: (await ownShop(context)).customer.callback_secret }));

/** Makes another. The one before signs beside it for a day. */
export const POST = shopRoute(async (context) => {
  const { store, customer } = await ownShop(context);
  const changed = await store.replaceCallbackSecret(customer.id, newCallbackSecret());
  return json({ secret: changed?.callback_secret ?? null, oldSecretUntil: changed?.callback_previous_until ?? null });
});
