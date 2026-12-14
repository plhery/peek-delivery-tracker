/**
 * The names this browser gave its parcels, by link, where the push worker reads them (public/push-sw.js): a link's
 * alert comes without its parcel's name, which the service never learns, and the worker leads its line with it as the
 * service leads an account's ("Birthday gift · one step closer"). They stay in this browser, beside the clock it
 * writes times on (savePushClockPreference in src/i18n.tsx).
 */
export const PUSH_NAMES_CACHE = 'peek-preferences';
export const PUSH_NAMES_PATH = '/__peek/parcels/names';

let saved: string | null = null;
let saving: Promise<void> = Promise.resolve();

/**
 * Keeps `names` for the push worker, unless this page already did; none takes the entry away. One write at a time, in
 * the order they come, so the last list is the one kept.
 */
export function savePushNames(names: Readonly<Record<string, string>>): Promise<void> {
  const text = JSON.stringify(names);
  if (text === saved) return saving;
  saved = text;
  saving = saving.then(async () => {
    try {
      const cache = await globalThis.caches.open(PUSH_NAMES_CACHE);
      if (text !== '{}') await cache.put(PUSH_NAMES_PATH, new Response(text, { headers: { 'Content-Type': 'application/json' } }));
      else await cache.delete(PUSH_NAMES_PATH);
    } catch {
      // Without them, a link's notification shows as the service sent it; the next change tries again.
      if (saved === text) saved = null;
    }
  });
  return saving;
}

/** Forgets what this page saved, so that the next call saves again. For tests. */
export function resetPushNames(): void {
  saved = null;
}
