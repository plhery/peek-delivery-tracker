import { laterCode } from '../lib/laterCode';

/**
 * The front door: the landing and the field on it. The pages that open on it bring it along (DoorClientApplication.tsx,
 * AccountClientApplication.tsx). A parcel's address leads there when its reader leaves the parcel or changes its
 * carrier: it fetches the door after the rest of its page (ParcelClientApplication.tsx).
 */
export const frontDoorCode = laterCode(() => Promise.all([import('./FrontDoor'), import('../cascade')]).then(([door]) => door), () => false);
