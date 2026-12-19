import { apiRoute, HttpError, json, parseUuid, requireService, requireUser, type RouteParameters } from '../../../../../src/server/api';
import { shopPageLink } from '../../../../../src/server/shopWaits';

interface PackageParameters extends RouteParameters {
  id: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** The shop's order page the parcel came from, for its owner to open (`shop_page`). The answer holds the link. */
export const GET = apiRoute<PackageParameters>(async (context) => {
  const id = parseUuid((await context.route.params).id, 'package id');
  const url = await shopPageLink(requireService(context), requireUser(context).id, { packageId: id });
  if (!url) throw new HttpError(404, 'No shop page is kept for this parcel');
  return json({ url });
}, { serviceRequired: true, capability: true });
