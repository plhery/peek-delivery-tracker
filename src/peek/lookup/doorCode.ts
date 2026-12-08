import { ENTRY_HINT_ATTRIBUTE } from '../../lib/entryHintConfig';
import { laterCode } from '../../lib/laterCode';

export type DoorWorks = typeof import('./doorWorks');

/** The door's field, as the server draws it. */
export const DOOR_FIELD_ID = 'door-tracking';

/**
 * What the front door reads the field with, and draws its answers with: the carrier catalog's code. The landing starts
 * without it. A browser with parcels on the device asks for it as soon as the page's own code runs, and comes alive
 * with it, as with their list.
 */
export const doorCode = laterCode(() => import('./doorWorks'), () => document.documentElement.dataset[ENTRY_HINT_ATTRIBUTE] === 'device');

// A first visit at the landing (the server drew it with its door, and no saved sign-in or parcels take its place) asks
// for it then too, without holding the page back: Paste and Track wait for it, the rest of the page does not. Any other
// browser asks for it once the door is live.
if (typeof window !== 'undefined' && document.documentElement.dataset[ENTRY_HINT_ATTRIBUTE] === undefined
  && document.getElementById(DOOR_FIELD_ID) !== null) void doorCode.load().catch(() => undefined);

/**
 * Fetches with `load` once the door's code, which Paste and Track wait for, has come or failed to: what the landing
 * fetches as it comes alive never shares a slow connection with it. Where nothing asked for the door's code, at once.
 */
export function afterDoor<T>(load: () => Promise<T>): Promise<T> {
  return doorCode.settled().then(load);
}
