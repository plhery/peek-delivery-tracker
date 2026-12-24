import type { DeliveryPostcode } from './inboundEmail/deliveryPostcode';
import { recordEmailDoubtfulParcel } from './metrics';
import { captureOperationalError } from './observability';
import type { SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';

/**
 * A parcel an email added from a doubtful code is marked to verify for a week (`packages.verify_until`, migration
 * 20261210010000). The carrier's first answer with scans confirms it, which clears the mark, or contradicts the email
 * (firstAnswer.ts), which deletes the parcel before any of it is stored. Its owner's rename, note, file, share, mute,
 * carrier pick, archive or restore keeps it and clears the mark (`keptByOwner`), as does its number given again, by its
 * owner or for certain by an email, so the line its page shows never promises an archive that will not come; the
 * database keeps one with a note, a file or a share from both too.
 * Once the week has passed, the scheduled run's upkeep archives one with no scan its owner never kept.
 */
export const VERIFY_DAYS = 7;

/** What an email that adds a parcel from a doubtful code says of it, which the carrier's first answer is checked against. */
export interface ToVerify {
  /** When the email was written, as an ISO 8601 date and time; null when that is unknown, as of one forwarded by hand. */
  emailAt: string | null;
  /** The delivery postcode it gives (deliveryPostcode.ts), when it gives one. */
  postcode?: DeliveryPostcode | null;
  /** The shop that sends the parcel, as the email names it, when it names one. */
  shop?: string | null;
}

/** The longest shop name the mark keeps. */
const MOST_SHOP_LENGTH = 120;

/** What the mark keeps (`packages.verify_context`): email_at, the postcode, its country and the shop, each when given. */
export function verifyContext({ emailAt, postcode, shop }: ToVerify): JsonObject {
  const name = shop?.trim().slice(0, MOST_SHOP_LENGTH);
  return {
    ...emailAt ? { email_at: new Date(emailAt).toISOString() } : {},
    ...postcode?.postcode ? { postcode: postcode.postcode } : {},
    ...postcode?.postcode && postcode.country ? { country: postcode.country } : {},
    ...name ? { shop: name } : {},
  };
}

/** Marks a parcel just added to verify. A failure is reported and leaves the parcel added, unmarked. */
export async function markToVerify(
  service: SupabaseServiceClient,
  userId: string,
  packageId: string,
  verify: ToVerify,
  now = new Date(),
): Promise<void> {
  try {
    const until = new Date(now.getTime() + VERIFY_DAYS * 86_400_000).toISOString();
    await service.markToVerify(userId, packageId, until, verifyContext(verify));
    recordEmailDoubtfulParcel('added');
  } catch (error) {
    captureOperationalError(error, { component: 'packages', operation: 'mark_to_verify' });
  }
}

/**
 * Clears the mark once the owner wrote to the parcel: a row of the owner's read that shows it (`to_verify`), or the
 * parcel's id, whose mark goes if it has one. A failure is reported; the owner's write stands.
 */
export async function keptByOwner(service: SupabaseServiceClient, userId: string, parcel: JsonObject | string): Promise<void> {
  if (typeof parcel !== 'string' && parcel.to_verify !== true) return;
  try {
    await service.clearToVerify(userId, typeof parcel === 'string' ? parcel : String(parcel.id));
  } catch (error) {
    captureOperationalError(error, { component: 'packages', operation: 'clear_to_verify' });
  }
}
