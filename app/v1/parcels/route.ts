import { addParcels, parcelPage, parcelQuery, parcelsGiven } from '../../../src/server/shopApi/parcels';
import { shopBody, shopJson, shopRoute } from '../../../src/server/shopApi/route';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Follows a parcel, or up to a hundred sent as a list, where each is answered on its own (docs/SHOP_API.md). */
export const POST = shopRoute(async ({ request, store, customerId, mode }) => {
  const { list, results } = await addParcels(store, customerId, mode, await shopBody(request));
  if (list) return shopJson({ results: results.map((result) => ('refusal' in result ? result.refusal.body() : { parcel: result.parcel })) });
  const only = results[0]!;
  if ('refusal' in only) throw only.refusal;
  return shopJson(only.parcel, only.created ? 201 : 200);
});

/** The shop's parcels: one by its reference, those of a status, or those changed since a moment. */
export const GET = shopRoute(async ({ request, store, customerId, mode }) => {
  const { rows, next } = await parcelPage(store, customerId, parcelQuery(request.nextUrl.searchParams, mode));
  return shopJson({ parcels: parcelsGiven(rows), next });
});
