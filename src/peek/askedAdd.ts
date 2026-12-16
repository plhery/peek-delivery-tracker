/**
 * A number an assistant in the browser asked Add to hold for a guest (`add_parcel`, devicePageTools.ts): it waits here
 * until the front door's field takes it, once a parcel's page over the door has closed.
 */
let asked: string | null = null;
const listeners = new Set<() => void>();

const tell = () => { for (const listener of listeners) listener(); };

export function askAdd(text: string): void {
  asked = text;
  tell();
}

/** The number waiting, or null. */
export const askedAdd = (): string | null => asked;

/** The number waiting, given once. */
export function takeAskedAdd(): string | null {
  const text = asked;
  asked = null;
  if (text !== null) tell();
  return text;
}

export function onAskedAdd(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
