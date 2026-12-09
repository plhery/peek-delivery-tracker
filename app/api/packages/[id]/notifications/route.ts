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
import { keptByOwner } from '../../../../../src/server/toVerify';
import { servedOwnParcel } from '../../../../../src/server/usualPlace';
import { clientInputs } from '../../../../../src/server/suggestedInputs';
import { SupabaseError } from '../../../../../src/server/supabase';
import { packageNotificationValues } from '../../../../../src/server/validation';

interface PackageParameters extends RouteParameters {
  id: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const PATCH = apiRoute<PackageParameters>(async (context) => {
  const { id } = await context.route.params;
  const requestedId = parseUuid(id, 'package id');
  const { muted, emailMuted } = packageNotificationValues(await readJsonObject(context.request));
  const client = requireUserClient(context);
  const found = await client.getPackage(requestedId);
  if (!found) throw new HttpError(404, 'Package not found');
  // A parcel merged into another still answers to its old id: change the one found.
  const packageId = String(found.id);
  try {
    if (muted !== undefined) await client.updatePackage(packageId, { notifications_muted: muted });
    if (emailMuted !== undefined) await client.updatePackage(packageId, { email_muted: emailMuted });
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
}, { serviceRequired: true });
