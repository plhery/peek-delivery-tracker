import { appPlatform } from './nativeVerification';
import { captureOperationalError } from './observability';
import type { SupabaseServiceClient } from './supabase';

/**
 * Says on the link of a lookup just made where it was made, by what the request's user-agent names. Only counted
 * (`metrics.first_news_days`): any failure leaves it unsaid and is reported, and the lookup goes on all the same.
 */
export async function noteLookupApp(service: SupabaseServiceClient, linkId: string, request: Request): Promise<void> {
  try {
    await service.markLookupApp(linkId, appPlatform(request) ?? 'web');
  } catch (error) {
    captureOperationalError(error, { component: 'parcel-links', operation: 'looked_up_on' });
  }
}
