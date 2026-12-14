import { useCallback, useSyncExternalStore } from 'react';

/**
 * What swiping a card left does, parcel or order: archive it, or delete it once the reader confirms. Kept in this
 * browser alone, as the time format is: an account's other devices keep their own.
 */
export type SwipeAction = 'archive' | 'delete';

export const SWIPE_ACTION_STORAGE_KEY = 'deliveryTrackerSwipeAction';
const CHANGED = 'peek:swipe-action';

/** A saved choice; anything else, or nothing, archives. */
export function swipeActionPreference(saved: string | null): SwipeAction {
  return saved === 'delete' ? 'delete' : 'archive';
}

// Storage that cannot be read or written keeps the choice for as long as the page lives.
let memory: SwipeAction = 'archive';
let storageFailed = false;

function read(): SwipeAction {
  if (storageFailed) return memory;
  try { return swipeActionPreference(window.localStorage.getItem(SWIPE_ACTION_STORAGE_KEY)); } catch { return memory; }
}

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === SWIPE_ACTION_STORAGE_KEY || event.key === null) notify(); };
  window.addEventListener(CHANGED, notify);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGED, notify);
    window.removeEventListener('storage', onStorage);
  };
}

/** Saves the choice for this browser. */
export function setSwipeAction(next: SwipeAction): void {
  memory = next;
  try {
    window.localStorage.setItem(SWIPE_ACTION_STORAGE_KEY, next);
    storageFailed = false;
  } catch {
    storageFailed = true;
  }
  window.dispatchEvent(new Event(CHANGED));
}

/** What a swipe left on a card does here. */
export function useSwipeAction(): SwipeAction {
  return useSyncExternalStore(subscribe, read, () => 'archive');
}

/** The choice with its setter, for Settings. */
export function useSwipeActionChoice(): [SwipeAction, (next: SwipeAction) => void] {
  return [useSwipeAction(), useCallback((next: SwipeAction) => setSwipeAction(next), [])];
}
