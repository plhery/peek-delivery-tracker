import { ENTRY_HINT_ATTRIBUTE } from '../../lib/entryHintConfig';
import { laterCode } from '../../lib/laterCode';

export type DoorWorks = typeof import('./doorWorks');

/** The door's field, as the server draws it. */
export const DOOR_FIELD_ID = 'door-tracking';

/**
 * What the front door reads the field with, and draws its answers with: the carrier catalog's code. The landing starts
 * without it. A browser about to open on the door asks for it as soon as the page's own code runs, without waiting for
 * the page to come alive: one with parcels on the device, or one at the landing, which the server drew with its door,
 * with no saved sign-in to open on. Any other asks for it once the door is live.
 */
export const doorCode = laterCode(() => import('./doorWorks'), () => {
  const hint = document.documentElement.dataset[ENTRY_HINT_ATTRIBUTE];
  return hint === 'device' || (hint === undefined && document.getElementById(DOOR_FIELD_ID) !== null);
});

/**
 * Fetches with `load` once the door's code, which Paste and Track wait for, has come or failed to: what the landing
 * fetches as it comes alive never shares a slow connection with it. Where nothing asked for the door's code, at once.
 */
export function afterDoor<T>(load: () => Promise<T>): Promise<T> {
  return doorCode.settled().then(load);
}
