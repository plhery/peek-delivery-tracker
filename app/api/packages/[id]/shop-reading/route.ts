import {
  apiRoute,
  HttpError,
  json,
  parseUuid,
  readJsonObject,
  requireService,
  requireUser,
  requireUserClient,
  type RouteParameters,
} from '../../../../../src/server/api';
import { openShopImport } from '../../../../../src/server/shopImport/access';
import { checkedShopReading } from '../../../../../src/server/shopImport/routes';
import { SupabaseError } from '../../../../../src/server/supabase';
import { clientInputs } from '../../../../../src/server/suggestedInputs';
import { servedOwnParcel } from '../../../../../src/server/usualPlace';

interface PackageParameters extends RouteParameters {
  id: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * What the phone read on the shop's page for a parcel it added from that shop (shopImport/readings.ts): the status,
 * the expected day and the updates list, with times and places. A parcel only the phone follows takes them as its
 * scans and summary; one the server follows from a link keeps its own summary and shows the updates among its rows; one
 * its carrier follows takes none (409). Answers the parcel as served.
 */
export const POST = apiRoute<PackageParameters>(async (context) => {
  const user = requireUser(context);
  const settings = openShopImport(user);
  const { id } = await context.route.params;
  const packageId = parseUuid(id, 'package id');
  const body = await readJsonObject(context.request);
  const client = requireUserClient(context);
  const reading = checkedShopReading(await client.getPackage(packageId), settings, body, 'account');
  if (!await requireService(context).applyShopReading(user.id, packageId, reading.site, reading.write)) {
    reading.count('not_found');
    throw new HttpError(404, 'Package not found');
  }
  reading.count('stored');
  const saved = await client.getPackage(packageId);
  if (!saved) throw new SupabaseError('The package could not be reloaded');
  return json({ package: await servedOwnParcel(client, saved, clientInputs(context.request)) });
}, { serviceRequired: true });
