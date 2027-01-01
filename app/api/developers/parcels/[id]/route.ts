import type { ShopParcelPage } from '../../../../../src/developers/types';
import { HttpError, json, noContent, readJsonObject } from '../../../../../src/server/api';
import { answeringRefusals, listCalls, listed, ownParcel, ownShop, parcelRoute, shopRoute, typeParcel } from '../../../../../src/server/shopApi/account';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type Parameters = { id: string };

/** A parcel with the calls Peek made about it and the places it was scanned in. */
export const GET = shopRoute<Parameters>(async (context) => {
  const { store, customer } = await ownShop(context);
  const row = await ownParcel(store, customer.id, (await context.route.params).id);
  const [calls, route] = await Promise.all([listCalls(store, customer.id, { parcelId: row.id }), parcelRoute(store, row)]);
  return json({ ...listed(row), calls, route } satisfies ShopParcelPage);
});

/** Gives what the carrier asked for: `postcode`, `phone_last4`, `carrier` or `country`. */
export const PATCH = shopRoute<Parameters>(async (context) => answeringRefusals(async () => {
  const { store, customer } = await ownShop(context);
  const row = await ownParcel(store, customer.id, (await context.route.params).id);
  if (row.ended) throw new HttpError(409, 'Peek has stopped looking for this parcel');
  const { postcode, phone_last4, carrier, country } = await readJsonObject(context.request);
  const given = Object.fromEntries(Object.entries({ postcode, phone_last4, carrier, country }).filter(([, value]) => value !== undefined));
  if (!Object.keys(given).length) throw new HttpError(400, 'Send what the carrier asks for');
  // The carrier the shop named before still says what its postcode looks like.
  return json(await typeParcel(store, customer.id, { ...(row.carrier && carrier === undefined ? { carrier: row.carrier } : {}), ...given, number: row.tracking_number }, row.test ? undefined : row.id));
}));

/** Stops following a parcel and deletes it. */
export const DELETE = shopRoute<Parameters>(async (context) => {
  const { store, customer } = await ownShop(context);
  const row = await ownParcel(store, customer.id, (await context.route.params).id);
  await store.deleteParcel(customer.id, row.id);
  return noContent();
});
