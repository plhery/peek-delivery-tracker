import { apiRoute, json, readJsonObject } from '../../../../src/server/api';
import { answeringRefusals, ownShop, setCallback } from '../../../../src/server/shopApi/account';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Where Peek calls the shop, `{"url": "https://…"}`, or nowhere with null. Answers with the secret its calls are signed with. */
export const PUT = apiRoute(async (context) => answeringRefusals(async () => {
  const { store, customer } = await ownShop(context);
  const { url } = await readJsonObject(context.request);
  return json(await setCallback(store, customer.id, url));
}), { serviceRequired: true });
