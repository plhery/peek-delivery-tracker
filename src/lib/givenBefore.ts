import { useMemo } from 'react';
import type { ApiDeliveryPostcode } from '../generated/apiContract';
import type { ParcelWithEvents } from '../types';
import { usedCarrierIds } from './carrierPicker';
import { carrierInfo, parcelNumbers } from './carriers';
import { givenPostcodeCountry } from './postcodeCountry';
import { usePostcodeMemory } from './postcodeMemory';

/** The deliveries, and the delivery postcode saved in Settings. */
export interface GivenBefore {
  parcels: readonly ParcelWithEvents[];
  settingsPostcode: ApiDeliveryPostcode | null;
}

/** What Add and a parcel's page offer from what the reader gave before: the carriers they use, and their postcodes. */
export function useGivenBefore({ parcels, settingsPostcode }: GivenBefore) {
  const usedCarriers = useMemo(
    () => usedCarrierIds(parcels, (carrier) => carrierInfo(carrier).capabilities.selectable),
    [parcels],
  );
  const devicePostcodes = usePostcodeMemory();
  // The delivery postcode saved in Settings first, then the account's parcels', then the ones this device gave without
  // it. A postcode stored without its country is from the carrier's home where its lookup reads the country, and where
  // its field takes only its own countries'.
  const postcodes = useMemo(
    () => [
      ...settingsPostcode ? [{ carrier: null, postcode: settingsPostcode.postcode, country: settingsPostcode.country }] : [],
      ...[...parcels]
        .filter((parcel) => parcel.dpdPostcode)
        .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
        .map(({ carrier, dpdPostcode, dpdPostcodeCountry }) => ({
          carrier, postcode: dpdPostcode, country: givenPostcodeCountry(carrier, dpdPostcodeCountry),
        })),
      ...devicePostcodes,
    ],
    [settingsPostcode, parcels, devicePostcodes],
  );
  return { usedCarriers, postcodes };
}

/** The numbers the deliveries hold already, each with its parcel's id. */
export const useHeldNumbers = (parcels: readonly ParcelWithEvents[]) => useMemo(() => parcelNumbers(parcels), [parcels]);
