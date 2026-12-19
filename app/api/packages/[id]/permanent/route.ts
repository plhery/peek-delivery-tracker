import {
  apiRoute,
  HttpError,
  json,
  parseUuid,
  requireUser,
  requireUserClient,
  type RouteParameters,
} from '../../../../../src/server/api';
import { recordEmailDoubtfulParcel } from '../../../../../src/server/metrics';
import { logOperationalEvent } from '../../../../../src/server/observability';

interface PackageParameters extends RouteParameters {
  id: string;
}

/** A parcel deleted this soon after it was added may have been added wrongly, as from an email misread. */
const SOON_MS = 86_400_000;

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const DELETE = apiRoute<PackageParameters>(async (context) => {
  const { id } = await context.route.params;
  const client = requireUserClient(context);
  const found = await client.getPackage(parseUuid(id, 'package id'));
  if (!found) throw new HttpError(404, 'Package not found');
  const age = Date.now() - Date.parse(String(found.created_at ?? ''));
  const soon = age >= 0 && age < SOON_MS;
  // Its stage and how it was added are read before it goes, and only when it is logged: getPackage's shape leaves them out.
  const facts = soon ? await client.deletedParcelFacts(String(found.id)).catch(() => null) : null;
  // A parcel merged into another still answers to its old id: delete the one found.
  if (!await client.deletePackage(String(found.id))) throw new HttpError(404, 'Package not found');
  // A parcel an email added from a doubtful code (toVerify.ts) its reader deleted before any scan confirmed it.
  if (found.to_verify === true) recordEmailDoubtfulParcel('reader_deleted');
  // The email checks pair it with the email that added it, if one did; no number is logged.
  if (soon) {
    logOperationalEvent('parcel_deleted_soon', {
      user_id: requireUser(context).id, package_id: String(found.id), minutes: Math.round(age / 60_000),
      carrier: String(found.carrier ?? 'unknown'), stage: facts?.stage ?? 'unknown', added_by: facts?.addedBy ?? 'unknown',
      ...facts?.addedByAssistant ? { added_by_assistant: facts.addedByAssistant } : {},
    });
  }
  return json({ ok: true });
}, { serviceRequired: true });
