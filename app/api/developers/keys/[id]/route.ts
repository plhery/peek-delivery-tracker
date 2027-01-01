import { apiRoute, HttpError, noContent, parseUuid } from '../../../../../src/server/api';
import { ownShop } from '../../../../../src/server/shopApi/account';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Turns a key off, at once. */
export const DELETE = apiRoute<{ id: string }>(async (context) => {
  const { store, customer } = await ownShop(context);
  const id = parseUuid((await context.route.params).id, 'key');
  if (!await store.revokeKey(customer.id, id, new Date().toISOString())) throw new HttpError(404, 'This key is off already');
  return noContent();
}, { serviceRequired: true });
