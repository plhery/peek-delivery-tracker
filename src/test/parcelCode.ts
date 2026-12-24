// A test that draws a parcel page or the device's parcels at once imports this file: their code is in hand, as on a
// page that opens on them.
import { screen, waitFor } from '@testing-library/react';
import { expect } from 'vitest';
import * as deviceParcels from '../peek/lookup/DeviceParcels';
import { deviceCode } from '../peek/lookup/deviceCode';
import * as parts from '../peek/parcel/CatalogParts';
import { catalogParts, parcelCode } from '../peek/parcelCode';
import * as screens from '../peek/ParcelScreens';

deviceCode.provide(deviceParcels);
catalogParts.provide(parts);
parcelCode.provide(screens);

/** The status of a parcel's page once the whole page stands: the card that comes first says it too, without the rest. */
export async function pageStatus(name?: string): Promise<HTMLElement> {
  await waitFor(() => expect(document.querySelector('.peekp-footer')).not.toBeNull());
  return screen.getByRole('heading', { level: 1, name });
}
