'use client';

import './cascade.door';
import type { ComponentProps } from 'react';
import { ClientApplication } from './ClientApplication';
import * as door from './peek/FrontDoor';
import { frontDoorCode } from './peek/frontDoorCode';

// The landing's addresses bring the front door along: the server draws it, and the browser has it before the page comes
// alive.
frontDoorCode.provide(door);

/** The application for an address that opens on the landing, or on the deliveries of someone signed in. */
export function DoorClientApplication(props: ComponentProps<typeof ClientApplication>) {
  return <ClientApplication {...props} />;
}
