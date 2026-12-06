import type { AssistantFamily } from './assistants/family';
import type { CarrierNamedBy } from './carrierNamedBy';
import { captureOperationalError } from './observability';
import type { SupabaseServiceClient } from './supabase';

const BY = ['hand', 'scan', 'email', 'link', 'lookup'] as const;

/**
 * How a parcel came into its account (`packages.added_by`): typed or pasted (`hand`), an app's camera (`scan`), an
 * email to the account's address, an assistant (and which kind), a link someone shared (`link`), or a lookup the
 * device made without an account, kept at sign-in (`lookup`).
 */
export type AddedBy =
  | { by: typeof BY[number] }
  | { by: 'assistant'; assistant: AssistantFamily };

/** The columns that say it, on a parcel or a shop's wait. */
export function addedByColumns(added: AddedBy): { added_by: string; added_by_assistant: string | null } {
  return { added_by: added.by, added_by_assistant: added.by === 'assistant' ? added.assistant : null };
}

/** What a shop's wait says, for the parcels it leads to; undefined for a wait kept before waits said so. */
export function waitAddedBy(row: { added_by?: unknown; added_by_assistant?: unknown }): AddedBy | undefined {
  if (row.added_by === 'assistant' && typeof row.added_by_assistant === 'string') {
    return { by: 'assistant', assistant: row.added_by_assistant as AssistantFamily };
  }
  return typeof row.added_by === 'string' && (BY as readonly string[]).includes(row.added_by)
    ? { by: row.added_by as Exclude<AddedBy['by'], 'assistant'> }
    : undefined;
}

/**
 * Says how a parcel the account has just added came in, and who named its carrier when Add said so. Only counted: any
 * failure leaves the parcel unlabelled and is reported, and the parcel is added all the same.
 */
export async function noteAddedBy(
  service: SupabaseServiceClient,
  userId: string,
  packageId: string,
  added: AddedBy,
  namedBy?: CarrierNamedBy | null,
): Promise<void> {
  try {
    await service.markAddedBy(userId, packageId, { ...addedByColumns(added), ...(namedBy ? { carrier_named_by: namedBy } : {}) });
  } catch (error) {
    captureOperationalError(error, { component: 'packages', operation: 'added_by' });
  }
}
