import { useState } from 'react';

/**
 * Where a shop is in its set-up, kept by this browser: what the server can't tell, such as a step passed over. In
 * another browser the set-up goes on from what the shop has.
 */
export interface SetUpNote {
  /** The test parcel was seen, and the next step asked for. */
  seen?: boolean;
  /** How the shop hears of its parcels: Peek calls it, or it asks. */
  calls?: 'called' | 'asks';
  /** The set-up was left for later. */
  later?: boolean;
}

export const SET_UP_STORAGE_KEY = 'sdt.web.shopSetUp.v1'; // gitleaks:allow -- localStorage name, not a credential

function read(userId: string): SetUpNote {
  try {
    const note = JSON.parse(window.localStorage.getItem(SET_UP_STORAGE_KEY) ?? 'null') as (SetUpNote & { userId?: unknown }) | null;
    if (note?.userId !== userId) return {};
    return { seen: note.seen === true, later: note.later === true, ...(note.calls === 'called' || note.calls === 'asks' ? { calls: note.calls } : {}) };
  } catch {
    return {};
  }
}

export function useSetUpNote(userId: string): [SetUpNote, (change: SetUpNote) => void] {
  const [note, setNote] = useState(() => read(userId));
  const change = (next: SetUpNote) => {
    const changed = { ...note, ...next };
    setNote(changed);
    try { window.localStorage.setItem(SET_UP_STORAGE_KEY, JSON.stringify({ userId, ...changed })); } catch { /* It starts over after a reload. */ }
  };
  return [note, change];
}
