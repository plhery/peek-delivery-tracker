import { laterCode } from '../lib/laterCode';

/**
 * The front door: the landing and the field on it. The pages that open on it bring it along (DoorClientApplication.tsx,
 * AccountClientApplication.tsx). A parcel's address leads there when its reader leaves the parcel or changes its
 * carrier: it fetches the door with the rest of the parcel's page, after the card (ParcelClientApplication.tsx).
 */
export const frontDoorCode = laterCode(() => import('./FrontDoor'), () => false);
