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
import { checkedShopReading, checkShopNumber } from '../../../../../src/server/shopImport/routes';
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
 * scans and summary; one the server follows from a link keeps its own summary and shows the updates among its rows, and
 * is checked at once with the carrier's number the page shows; one its carrier follows takes none (409). Any of them
 * takes what the shop's orders page says of its return. Answers the parcel as served.
 */
export const POST = apiRoute<PackageParameters>(async (context) => {
  const user = requireUser(context);
  const settings = openShopImport();
  const { id } = await context.route.params;
  const packageId = parseUuid(id, 'package id');
  const body = await readJsonObject(context.request);
  const client = requireUserClient(context);
  const reading = checkedShopReading(context.request, await client.getPackage(packageId), settings, body, 'account');
  if (reading.write && !await requireService(context).applyShopReading(user.id, packageId, reading.site, reading.write)) {
    reading.count('not_found');
    throw new HttpError(404, 'Package not found');
  }
  reading.count('stored');
  if (reading.number) await checkShopNumber(requireService(context), packageId, user.id);
  const saved = await client.getPackage(packageId);
  if (!saved) throw new SupabaseError('The package could not be reloaded');
  return json({ package: await servedOwnParcel(client, saved, clientInputs(context.request)) });
}, { serviceRequired: true });
