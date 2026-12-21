import {
  apiRoute,
  HttpError,
  json,
  parseUuid,
  requireService,
  requireUser,
  requireUserClient,
  type RouteParameters,
} from '../../../../../src/server/api';
import { keptByOwner } from '../../../../../src/server/toVerify';
import { servedOwnParcel } from '../../../../../src/server/usualPlace';
import { clientInputs } from '../../../../../src/server/suggestedInputs';
import { SupabaseError } from '../../../../../src/server/supabase';
import { DELIVERIES_FULL_MESSAGE } from '../../../../../src/server/validation';

interface PackageParameters extends RouteParameters {
  id: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const POST = apiRoute<PackageParameters>(async (context) => {
  const { id } = await context.route.params;
  const client = requireUserClient(context);
  const original = await client.getPackage(parseUuid(id, 'package id'));
  if (!original) throw new HttpError(404, 'Package not found');
  // A parcel merged into another still answers to its old id: restore the one found.
  const packageId = String(original.id);
  try {
    await client.restorePackage(packageId);
  } catch (error) {
    if (error instanceof SupabaseError && error.code === 'P0001') {
      throw new HttpError(409, DELIVERIES_FULL_MESSAGE, undefined, {
        cause: error,
      });
    }
    throw error;
  }
  await keptByOwner(requireService(context), requireUser(context).id, original);
  return json(await servedOwnParcel(client, await client.getPackage(packageId) ?? { ...original, archived_at: null }, clientInputs(context.request)));
}, { serviceRequired: true });
