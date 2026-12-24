import { ENTRY_HINT_ATTRIBUTE, ENTRY_HINT_KEYS } from '../lib/entryHintConfig';
import { laterCode } from '../lib/laterCode';

/**
 * The demo's deliveries: its sample parcels, and the carrier catalog they are read with, which an account's own
 * deliveries start without. A browser left in the demo asks for them as it opens on it again.
 */
export const demoCode = laterCode(() => import('./demoRepo'), () => {
  if (document.documentElement.dataset[ENTRY_HINT_ATTRIBUTE] !== 'app') return false;
  try { return window.localStorage.getItem(ENTRY_HINT_KEYS.experience) === 'demo'; } catch { return false; }
});
