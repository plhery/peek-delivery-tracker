import {
  apiRoute,
  HttpError,
  json,
  parseUuid,
  requireService,
  requireUser,
  requireUserClient,
  type ApiContext,
  type RouteParameters,
} from '../../../../../src/server/api';
import { keptByOwner } from '../../../../../src/server/toVerify';
import { servedOwnParcel } from '../../../../../src/server/usualPlace';
import { clientInputs } from '../../../../../src/server/suggestedInputs';
import { SupabaseError } from '../../../../../src/server/supabase';

interface PackageParameters extends RouteParameters {
  id: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * The owner says the parcel arrived, which its carrier never said, or takes that back. The mark is no scan: the
 * schedule stops checking the parcel while it holds, and what its carrier says after it wins (eventPlaces.ts).
 */
async function markDelivered(context: ApiContext<PackageParameters>, delivered: boolean): Promise<Response> {
  const { id } = await context.route.params;
  const client = requireUserClient(context);
  const found = await client.getPackage(parseUuid(id, 'package id'));
  if (!found) throw new HttpError(404, 'Package not found');
  // A parcel merged into another still answers to its old id: mark the one found.
  const packageId = String(found.id);
  try {
    await client.setPackageDelivered(packageId, delivered);
  } catch (error) {
    if (error instanceof SupabaseError && error.status === 404) {
      throw new HttpError(404, 'Package not found', undefined, { cause: error });
    }
    throw error;
  }
  await keptByOwner(requireService(context), requireUser(context).id, found);
  const parcel = await client.getPackage(packageId);
  if (!parcel) throw new HttpError(404, 'Package not found');
  return json(await servedOwnParcel(client, parcel, clientInputs(context.request)));
}

export const PUT = apiRoute<PackageParameters>((context) => markDelivered(context, true), { serviceRequired: true });
export const DELETE = apiRoute<PackageParameters>((context) => markDelivered(context, false), { serviceRequired: true });
