import { apiRoute, json, readJsonObject } from '../../../../src/server/api';
import { answeringRefusals, listParcels, ownShop, typeParcel } from '../../../../src/server/shopApi/account';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** The shop's parcels, newest change first, test ones among them: `filter` (moving, needs, ended), `search` and `cursor`. */
export const GET = apiRoute(async (context) => answeringRefusals(async () => {
  const { store, customer } = await ownShop(context);
  return json(await listParcels(store, customer.id, context.request.nextUrl.searchParams));
}), { serviceRequired: true });

/** Follows a parcel typed on the page, as the shop's server would. */
export const POST = apiRoute(async (context) => answeringRefusals(async () => {
  const { store, customer } = await ownShop(context);
  return json(await typeParcel(store, customer.id, await readJsonObject(context.request)), 201);
}), { serviceRequired: true });
