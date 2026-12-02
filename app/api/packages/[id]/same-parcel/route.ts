import {
  apiRoute,
  HttpError,
  json,
  parseUuid,
  readJsonObject,
  requireUserClient,
  type RouteParameters,
} from '../../../../../src/server/api';
import { servedOwnParcel } from '../../../../../src/server/usualPlace';
import { clientInputs } from '../../../../../src/server/suggestedInputs';
import { SupabaseError } from '../../../../../src/server/supabase';
import { sameParcelAnswer } from '../../../../../src/server/validation';

interface PackageParameters extends RouteParameters {
  id: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * The owner's answer about one parcel under two numbers: `merge` or `keep_both` for the parcel its card suggests,
 * `undo` or `dismiss` for the merge it holds. Answers with the parcel the card shows next, the kept one after a merge;
 * another parcel comes or goes, so the apps read the list again.
 */
export const POST = apiRoute<PackageParameters>(async (context) => {
  const { id } = await context.route.params;
  const requestedId = parseUuid(id, 'package id');
  const answer = sameParcelAnswer(await readJsonObject(context.request));
  const client = requireUserClient(context);
  const found = await client.getPackage(requestedId);
  if (!found) throw new HttpError(404, 'Package not found');
  // A parcel merged into another still answers to its old id: answer for the one found.
  const packageId = String(found.id);
  let result: string | boolean | null;
  try {
    result = await client.answerSameParcel(packageId, answer);
  } catch (error) {
    if (error instanceof SupabaseError && error.code === '23505') {
      throw new HttpError(409, 'The other number is in your parcels again', undefined, { cause: error });
    }
    throw error;
  }
  if (!result) {
    throw new HttpError(409, answer === 'merge' || answer === 'keep_both'
      ? 'These parcels no longer look like one' : 'This parcel holds no merge');
  }
  const shown = await client.getPackage(answer === 'merge' && typeof result === 'string' ? result : packageId);
  if (!shown) throw new HttpError(404, 'Package not found');
  return json(await servedOwnParcel(client, shown, clientInputs(context.request)));
}, { serviceRequired: true });
