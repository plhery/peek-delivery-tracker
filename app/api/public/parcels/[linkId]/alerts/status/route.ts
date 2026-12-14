import {
  apiRoute,
  json,
  readJsonObject,
  requireService,
  type RouteParameters,
} from '../../../../../../../src/server/api';
import { isParcelLinkId } from '../../../../../../../src/server/publicParcels';
import { pushEndpoint } from '../../../../../../../src/server/validation';

interface LinkParameters extends RouteParameters {
  linkId: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// A browser's page asks once per parcel it shows with an alert, and its list once per parcel on its way.
const limits = { limit: 60, window: 60, bucket: 'public-parcel-alert-status' };

/**
 * Whether the browser's alert on this link is still on. The server ends one
 * with the journey, or once the push service refused it, while the browser
 * keeps its subscription, so only the server can say. Knowing the endpoint is
 * the right to ask, as to turn the alert off; an unknown link answers off.
 */
export const POST = apiRoute<LinkParameters>(async (context) => {
  const { linkId } = await context.route.params;
  const endpoint = pushEndpoint((await readJsonObject(context.request)).endpoint);
  const active = isParcelLinkId(linkId) && await requireService(context).parcelLinkAlertActive(linkId, endpoint);
  return json({ active });
}, { authenticated: false, serviceRequired: true, capability: true, publicRateLimit: limits });
