import { holdsSignIn } from './auth/savedSignIn';
import { ENTRY_HINT_ATTRIBUTE } from './lib/entryHintConfig';
import { laterCode } from './lib/laterCode';
import { holdsRequestedParcel } from './lib/requestedParcel';

/**
 * The screens behind the front door: the deliveries, signing in, an
 * invitation, the demo. A visitor's page comes without their code. A browser
 * about to open on them asks for it at once: the entry hint says so at `/`
 * and at the landing, a saved sign-in at any address.
 */
export const accountCode = laterCode(() => import('./AccountApplication'), opensOnAccount);

function opensOnAccount(): boolean {
  const hint = document.documentElement.dataset[ENTRY_HINT_ATTRIBUTE];
  return hint === 'app' || hint === 'account' || holdsSignIn();
}

/**
 * Whether the address opens on a parcel's page or a tab beside the deliveries,
 * or a sign-in brings back the parcel its address asked for.
 */
function opensOverDeliveries(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.has('parcel') || params.has('view') || holdsRequestedParcel();
}

/**
 * What opens over the deliveries or beside them: a parcel's page, the sheet
 * that adds one, an order's page, the passport and friends. The deliveries
 * draw without their code and fetch it once they have, so the two never share
 * a slow connection. An address that opens on one of them asks for it with
 * the deliveries' own.
 */
export const accountScreensCode = laterCode(() => import('./AccountScreens'), () => opensOnAccount() && opensOverDeliveries());
