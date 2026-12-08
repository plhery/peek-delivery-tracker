import { ENTRY_HINT_ATTRIBUTE } from '../../lib/entryHintConfig';
import { laterCode } from '../../lib/laterCode';

export type DoorWorks = typeof import('./doorWorks');

/**
 * What the front door reads the field with, and draws its answers with: the carrier catalog's code. The landing starts
 * without it and fetches it once live; a browser with parcels on the device asks for it at once, as for their list.
 */
export const doorCode = laterCode(() => import('./doorWorks'), () => document.documentElement.dataset[ENTRY_HINT_ATTRIBUTE] === 'device');
