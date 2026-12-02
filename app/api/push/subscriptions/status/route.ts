import {
  apiRoute,
  json,
  readJsonObject,
  requireService,
  requireUser,
} from '../../../../../src/server/api';
import { pushEndpoint } from '../../../../../src/server/validation';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// A browser keeps its subscription after the server removed or expired it, so
// only the server can say whether alerts still reach this device, and whether
// the push service dropped the one they used, which the app then replaces.
export const POST = apiRoute(async (context) => {
  const endpoint = pushEndpoint((await readJsonObject(context.request)).endpoint);
  return json(await requireService(context).pushSubscriptionStatus(requireUser(context).id, endpoint));
}, { serviceRequired: true });
