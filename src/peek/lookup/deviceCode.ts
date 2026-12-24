import { ENTRY_HINT_ATTRIBUTE } from '../../lib/entryHintConfig';
import { laterCode } from '../../lib/laterCode';

/**
 * The front door's list of the device's parcels, with their routes. A first visit to the landing has none to list. A
 * browser with parcels on the device, which the entry hint marks, asks for it at once.
 */
export const deviceCode = laterCode(() => import('./DeviceParcels'), () => document.documentElement.dataset[ENTRY_HINT_ATTRIBUTE] === 'device');
