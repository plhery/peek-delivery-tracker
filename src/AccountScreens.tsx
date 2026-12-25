import './cascade';
// What opens over the deliveries or beside them: a parcel's page, the sheet that adds one, an order's page, the
// passport and friends. The deliveries draw without this file and fetch it once they have (`accountScreensCode`). It
// brings the carrier catalog, which they start without.
import type { ComponentProps } from 'react';
import * as pages from 'universal-parcel-scraper/pages';
import { AddParcelSheet as AddSheet } from './components/AddParcelSheet';
import { ParcelDetail as Detail } from './components/ParcelDetail';
import { everyCarrierPages } from './lib/carrierPagesCode';
import { type GivenBefore, useGivenBefore, useHeldNumbers } from './lib/givenBefore';
import { numberAsItStands } from './lib/numberAsItStands';
import { deviceRegion } from './lib/postcodeExample';

export { Friends } from './components/Friends';
export { OrderPage } from './components/orders/OrderPage';
export { Passport } from './components/Passport';

// Any of the deliveries may open here, with links to its carrier's own pages.
everyCarrierPages.provide(pages);

/** The sheet that adds a parcel, with what the reader gave before to offer. */
export function AddParcelSheet({ parcels, settingsPostcode, ...sheet }: GivenBefore
  & Omit<ComponentProps<typeof AddSheet>, 'usedCarriers' | 'postcodes' | 'heldNumbers'>) {
  return <AddSheet {...sheet} {...useGivenBefore({ parcels, settingsPostcode })} heldNumbers={useHeldNumbers(parcels)} />;
}

/** A parcel's page, with what the reader gave before for a change of carrier to offer. */
export function ParcelDetail({ parcels, settingsPostcode, ...detail }: GivenBefore
  & Omit<ComponentProps<typeof Detail>, 'usedCarriers' | 'postcodes'>) {
  return <Detail {...detail} {...useGivenBefore({ parcels, settingsPostcode })} />;
}

/** The parcel a text typed on an order's page adds as it stands, read from where the device is; null when Add has a say first. */
export const numberToAdd = (text: string) => numberAsItStands(text, deviceRegion());
