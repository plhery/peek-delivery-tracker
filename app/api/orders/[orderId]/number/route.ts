import { addAccountParcel } from '../../../../../src/server/accountAdd';
import { apiRoute, parseUuid, type RouteParameters } from '../../../../../src/server/api';

interface OrderParameters extends RouteParameters {
  orderId: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Gives an order its tracking number: the order becomes a parcel, added as Add adds one, with its title and note. */
export const POST = apiRoute<OrderParameters>(async (context) => {
  const id = parseUuid((await context.route.params).orderId, 'order id');
  return addAccountParcel(context, id);
}, { serviceRequired: true });
