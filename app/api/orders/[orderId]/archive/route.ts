import { apiRoute, HttpError, json, parseUuid, requireService, requireUser, type RouteParameters } from '../../../../../src/server/api';
import { setOrderArchived } from '../../../../../src/server/parcelOrders';

interface OrderParameters extends RouteParameters {
  orderId: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Archives an order: off the list, no longer an open parcel against the limit. */
export const POST = apiRoute<OrderParameters>(async (context) => {
  const id = parseUuid((await context.route.params).orderId, 'order id');
  const order = await setOrderArchived(requireService(context), requireUser(context).id, id, true);
  if (!order) throw new HttpError(404, 'Order not found');
  return json(order);
}, { serviceRequired: true });
