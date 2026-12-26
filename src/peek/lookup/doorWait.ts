import { useSyncExternalStore } from 'react';
import { DOOR_WAIT_ATTRIBUTE, DOOR_WAIT_NUMBER, type DoorWait } from '../../lib/doorWaitConfig';

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const told = () => { for (const listener of listeners) listener(); };

/** Whether the text in the door's field waits to be looked up, as the document is marked (`DOOR_WAIT_ATTRIBUTE`). */
export const doorWaits = () => document.documentElement.hasAttribute(DOOR_WAIT_ATTRIBUTE);
export const useDoorWaits = () => useSyncExternalStore(subscribe, doorWaits, () => false);

export function startDoorWait(text: string): void {
  document.documentElement.setAttribute(DOOR_WAIT_ATTRIBUTE, (DOOR_WAIT_NUMBER.test(text.trim()) ? 'number' : 'text') satisfies DoorWait);
  told();
}

export function endDoorWait(): void {
  if (!doorWaits()) return;
  document.documentElement.removeAttribute(DOOR_WAIT_ATTRIBUTE);
  told();
}
