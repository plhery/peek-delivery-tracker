import { signInBegins, signInCompletes, signInFor } from '../lib/signInWish';
import { rememberPendingKeep } from '../peek/pending';
import { LINK_ID } from './parcelLinks';

/** A visitor asked to keep the parcel, and the sign-in begun for it ended in this account. */
export function askToKeep(userId: string, options?: { email?: boolean }, id = LINK_ID): void {
  signInFor(rememberPendingKeep(id, options), () => signInBegins());
  signInCompletes(userId);
}
