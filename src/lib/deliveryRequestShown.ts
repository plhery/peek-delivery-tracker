import { useEffect } from 'react';
import type { ApiDeliveryRequest } from '../generated/apiContract';
import { trackAction } from './analytics';

const counted = new Set<string>();

/** Whether it is the first time today that this page load shows it for the parcel. */
function firstToday(what: string): boolean {
  const today = new Date();
  const key = `${what}:${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
  if (counted.has(key)) return false;
  counted.add(key);
  return true;
}

/** Counts `parcel-delivery-request-shown` when a parcel's page says who can answer its carrier: at most once a day for each parcel and line. */
export function useDeliveryRequestShown(parcelId: string, request: ApiDeliveryRequest | null): void {
  const reason = request?.who;
  useEffect(() => {
    if (reason && firstToday(`${parcelId}:${reason}`)) trackAction('parcel-delivery-request-shown', undefined, undefined, reason);
  }, [parcelId, reason]);
}

/** Counts `parcel-import-charges-shown` when a parcel's page links the carrier's page to pay its import charges, as often. */
export function usePaymentPageShown(parcelId: string, shown: boolean): void {
  useEffect(() => { if (shown && firstToday(`${parcelId}:pay`)) trackAction('parcel-import-charges-shown'); }, [parcelId, shown]);
}

/** Forgets what was counted, for tests. */
export function resetDeliveryRequestShown(): void {
  counted.clear();
}
