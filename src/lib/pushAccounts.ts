import { authenticatedFetch } from './apiClient';
import type { Locale } from './locale';
import type { ApiLeavePushSubscriptionResponse } from '../generated/apiContract';

/**
 * Which accounts this browser's push subscription was given to, by notes in local storage: what lets an account that
 * left without turning its alerts off stop getting them here, and get them back when it returns.
 */

/** What to do in a browser without usable storage: nothing is noted, so nothing is read back. */
function stored<T>(work: (storage: Storage) => T, otherwise: T): T {
  try {
    return work(localStorage);
  } catch {
    return otherwise;
  }
}

/**
 * The language this browser's push subscription last gave an account, with the
 * subscription's address, so a start that changes nothing asks the server nothing.
 */
const SENT = 'deliveryTrackerPushLocale:';

/** An account another one replaced here, until it is taken off: by the time the server can be asked, nobody may be signed in. */
const REPLACED = 'deliveryTrackerPushReplaced:';

export function wasSent(userId: string, endpoint: string, locale: Locale): boolean {
  return stored((storage) => storage.getItem(SENT + userId) === `${locale} ${endpoint}`, false);
}

export function noteSent(userId: string, sent: { endpoint?: string; locale: Locale } | null): void {
  stored((storage) => {
    storage.removeItem(REPLACED + userId);
    if (sent?.endpoint) storage.setItem(SENT + userId, `${sent.locale} ${sent.endpoint}`);
    else storage.removeItem(SENT + userId);
  }, undefined);
}

const address = (sent: string | null) => sent?.slice(sent.indexOf(' ') + 1) || null;

/** The subscription address this browser last gave the account, which the browser may since have let go of. */
export function sentEndpoint(userId: string): string | null {
  return stored((storage) => address(storage.getItem(SENT + userId)), null);
}

/** An account whose alerts reached this browser when it left, or until their address was replaced. They come back by themselves at its next start here. */
const LEFT = 'deliveryTrackerPushLeft:';

export function noteLeft(userId: string, endpoint: string): void {
  stored((storage) => storage.setItem(LEFT + userId, endpoint), undefined);
}

export function leftWithAlerts(userId: string): boolean {
  return stored((storage) => storage.getItem(LEFT + userId) !== null, false);
}

/** The account's alerts are on here again, or were turned off here: nothing is left to bring back. */
export function forgetLeft(userId: string): void {
  stored((storage) => storage.removeItem(LEFT + userId), undefined);
}

function notedAccounts(): { userId: string; endpoint: string }[] {
  return stored((storage) => Array.from({ length: storage.length }, (_, index) => storage.key(index) ?? '')
    .filter((key) => key.startsWith(SENT))
    .flatMap((key) => {
      const endpoint = address(storage.getItem(key));
      return endpoint ? [{ userId: key.slice(SENT.length), endpoint }] : [];
    }), []);
}

/** When this browser last asked whether the push service dropped the account's subscription: once a day is enough. */
const CHECKED = 'deliveryTrackerPushCheck:';
const RENEWAL_CHECK_MS = 24 * 60 * 60 * 1_000;

export function renewalCheckDue(userId: string, now: number): boolean {
  return stored((storage) => !(now - Number(storage.getItem(CHECKED + userId) ?? 0) < RENEWAL_CHECK_MS), true);
}

/** Without storage the check runs again on the next start. `null` makes it due at once. */
export function noteRenewalCheck(userId: string, now: number | null): void {
  stored((storage) => now === null ? storage.removeItem(CHECKED + userId) : storage.setItem(CHECKED + userId, String(now)), undefined);
}

let leaving: Promise<void> = Promise.resolve();

/** Settles once the accounts that left this browser have been taken off its alerts, or could not be. */
export const accountsLeft = (): Promise<void> => leaving;

/**
 * Takes the accounts that are no longer signed in here off this browser's alerts: one whose sign-in the server ended,
 * or another account replaced. They have no sign-in left to say so with, so the subscription's address says it, which
 * only this browser and the server know. The alerts this browser turned on for parcel links keep that address. Those on
 * parcels the account kept since go on too while nobody else signs in, if its own notifications never came here.
 * Turning alerts off and signing out in Settings tell the server themselves and leave no note. An account that can't
 * be taken off now keeps its note, for the next time the page learns who is signed in, and so does one whose
 * notifications weren't on here, for when another account signs in.
 */
export function leaveOtherAccounts(signedIn: () => string | null): Promise<void> {
  leaving = leaving.then(async () => {
    for (const { userId, endpoint } of notedAccounts()) {
      const now = signedIn();
      if (userId === now) {
        stored((storage) => storage.removeItem(REPLACED + userId), undefined);
        continue;
      }
      if (now !== null) stored((storage) => storage.setItem(REPLACED + userId, endpoint), undefined);
      const replaced = now !== null || stored((storage) => storage.getItem(REPLACED + userId) !== null, false);
      // The answer may never be read, as when the page is left: the account's next start here asks how it stands.
      noteRenewalCheck(userId, null);
      try {
        const response = await authenticatedFetch('/api/public/push/subscriptions', undefined, {
          method: 'DELETE',
          body: JSON.stringify({ userId, endpoint, replaced }),
          // Sent though the page is left right after, as to sign in with a provider.
          keepalive: true,
        });
        if (!response.ok) continue;
        const { had } = await response.json() as ApiLeavePushSubscriptionResponse;
        if (had) noteLeft(userId, endpoint);
        if (had || replaced) noteSent(userId, null);
      } catch { /* The next account is still taken off; this one at the page's next turn. */ }
    }
  });
  return leaving;
}
