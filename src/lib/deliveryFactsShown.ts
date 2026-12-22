import { useEffect } from 'react';
import { trackAction } from './analytics';

const counted = new Set<string>();

const ACTIONS = { receivedBy: 'parcel-received-by-shown', deliveryAddress: 'parcel-delivery-address-shown' } as const;

/**
 * Counts a delivered parcel's page naming who took it (`parcel-received-by-shown`) and where it was addressed to
 * (`parcel-delivery-address-shown`): each at most once a day for each parcel on this page load. The lines only inform,
 * so there is no use of them to count.
 */
export function useDeliveryFactsShown(parcelId: string, shown: { receivedBy: boolean; deliveryAddress: boolean }): void {
  const { receivedBy, deliveryAddress } = shown;
  useEffect(() => {
    const today = new Date();
    for (const [fact, shows] of [['receivedBy', receivedBy], ['deliveryAddress', deliveryAddress]] as const) {
      const key = `${fact}:${parcelId}:${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
      if (!shows || counted.has(key)) continue;
      counted.add(key);
      trackAction(ACTIONS[fact]);
    }
  }, [parcelId, receivedBy, deliveryAddress]);
}

/** Forgets what was counted, for tests. */
export function resetDeliveryFactsShown(): void {
  counted.clear();
}
