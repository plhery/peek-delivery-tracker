import { apiRoute, HttpError, json, parseUuid, requireService, requireUser, type RouteParameters } from '../../../../../src/server/api';
import { shopPageLink } from '../../../../../src/server/shopWaits';

interface OrderParameters extends RouteParameters {
  orderId: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** The shop's order page that stands for the order, for its owner to open (`shop_page`). The answer holds the link. */
export const GET = apiRoute<OrderParameters>(async (context) => {
  const id = parseUuid((await context.route.params).orderId, 'order id');
  const url = await shopPageLink(requireService(context), requireUser(context).id, { orderId: id });
  if (!url) throw new HttpError(404, 'No shop page is kept for this order');
  return json({ url });
}, { serviceRequired: true, capability: true });
