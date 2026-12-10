import { useLayoutEffect, useSyncExternalStore } from 'react';
import { ENTRY_FRAME_ATTRIBUTE, ENTRY_HINT_ATTRIBUTE, ENTRY_INITIAL_PROPERTY, type EntryHint } from './entryHintConfig';

const never = () => () => undefined;
const read = (): EntryHint | null => {
  const value = document.documentElement.dataset[ENTRY_HINT_ATTRIBUTE];
  return value === 'app' || value === 'account' || value === 'device' ? value : null;
};

/**
 * The hint the page was marked with before its first paint, or null: on the
 * server, while the page comes alive, and where nothing was found. `settled`
 * says the page knows who is looking: from then on what it draws is right,
 * and the mark goes. A visitor's own parcels need no such wait.
 */
export function useEntryHint(settled: boolean): EntryHint | null {
  const hint = useSyncExternalStore(never, read, () => null);
  const live = useSyncExternalStore(never, () => true, () => false);
  useLayoutEffect(() => {
    if (!live || !(settled || read() === 'device')) return;
    const root = document.documentElement;
    delete root.dataset[ENTRY_HINT_ATTRIBUTE];
    delete root.dataset[ENTRY_FRAME_ATTRIBUTE];
    root.style.removeProperty(ENTRY_INITIAL_PROPERTY);
  }, [live, settled]);
  return hint;
}

const readFrame = () => document.documentElement.dataset[ENTRY_FRAME_ATTRIBUTE] !== undefined;

/** Whether the page was marked, before its first paint, as about to show a saved sign-in's deliveries: false on the server. */
export function useEntryFrame(): boolean {
  return useSyncExternalStore(never, readFrame, () => false);
}
