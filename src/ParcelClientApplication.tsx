'use client';

import type { ComponentProps } from 'react';
import { ClientApplication } from './ClientApplication';
import { frontDoorCode } from './peek/frontDoorCode';
import { parcelCode, parcelStart } from './peek/parcelCode';
import { ParcelEntry } from './peek/ParcelEntry';

// A parcel's address brings the first part of its page along: the server draws the page with it, and the browser, which
// has it before the page comes alive, draws the parcel's card while the rest, and the front door behind it, are on their way.
parcelStart.ParcelEntry = ParcelEntry;
if (typeof window !== 'undefined') for (const later of [parcelCode, frontDoorCode]) void later.load().catch(() => undefined);

/** The application for an address that opens on a parcel page. */
export function ParcelClientApplication(props: ComponentProps<typeof ClientApplication>) {
  return <ClientApplication {...props} />;
}
