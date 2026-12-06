import { captureOperationalError } from './observability';
import type { SupabaseServiceClient } from './supabase';

const NAMED_BY = ['format', 'recognized', 'reader', 'none'] as const;

/**
 * Who named the carrier a parcel was added under (`packages.carrier_named_by`), as Add says with the number
 * (`carrierFrom`): the number's format, Add's check of the carriers (`recognized`), the reader by hand, or nobody.
 */
export type CarrierNamedBy = typeof NAMED_BY[number];

/**
 * What a parcel added under `carrier` keeps of the `carrierFrom` its client sent: `none` under no carrier, whatever
 * was said; null when the client said nothing it knows, or said none of a carrier it named.
 */
export function carrierNamedBy(from: unknown, carrier: string): CarrierNamedBy | null {
  if (typeof from !== 'string' || !(NAMED_BY as readonly string[]).includes(from)) return null;
  if (carrier === 'unknown') return 'none';
  return from === 'none' ? null : from as CarrierNamedBy;
}

/**
 * Says who named the carrier of a lookup just made. Only counted: any failure leaves it unsaid and is reported, and
 * the lookup goes on all the same.
 */
export async function noteLookupCarrierNamedBy(service: SupabaseServiceClient, packageId: string, namedBy: CarrierNamedBy): Promise<void> {
  try {
    await service.markLookupCarrierNamedBy(packageId, namedBy);
  } catch (error) {
    captureOperationalError(error, { component: 'packages', operation: 'carrier_named_by' });
  }
}
