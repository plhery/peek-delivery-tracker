import type { ApiDeliveryRequest } from '../generated/apiContract';
import { useShownToday } from './shownToday';

/** Counts `parcel-delivery-request-shown` when a parcel's page says who can answer its carrier, by who that is. */
export function useDeliveryRequestShown(parcelId: string, request: ApiDeliveryRequest | null): void {
  useShownToday('parcel-delivery-request-shown', parcelId, request !== null, request?.who);
}

/** Counts `parcel-import-charges-shown` when a parcel's page links the carrier's page to pay its import charges. */
export function usePaymentPageShown(parcelId: string, shown: boolean): void {
  useShownToday('parcel-import-charges-shown', parcelId, shown);
}
