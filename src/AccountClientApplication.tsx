'use client';

import './cascade';
import type { ComponentProps } from 'react';
import * as account from './AccountApplication';
import { accountCode } from './accountCode';
import { ClientApplication } from './ClientApplication';
import * as door from './peek/FrontDoor';
import { frontDoorCode } from './peek/frontDoorCode';
import { demoCode } from './store/demoCode';
import * as demo from './store/demoRepo';

// The pages that open on the account's screens bring their code along: the server draws them with it, and the browser
// has it before the page comes alive. Leaving them leads to the front door, which comes along too.
accountCode.provide(account);
demoCode.provide(demo);
frontDoorCode.provide(door);

/** The application for an address that opens on the account's screens: the demo's, an invitation's. */
export function AccountClientApplication(props: ComponentProps<typeof ClientApplication>) {
  return <ClientApplication {...props} />;
}
