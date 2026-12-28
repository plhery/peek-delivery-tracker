/**
 * The words of a parcel's note that were typed and not saved: closing its sheet or the whole page by mistake, as a
 * phone's Back does, loses none of them, and the sheet opens on them again. They stay on this device, under the reader
 * and the parcel, for a day at most, and go once saved, given up with Cancel, or at a sign-out.
 */
const STORAGE_KEY = 'deliveryTrackerNoteDrafts';
const KEPT_MS = 24 * 60 * 60_000;
/** Whose drafts are those of the parcels this browser looked up without an account. */
export const GUEST = 'guest';

interface Draft {
  text: string;
  /** The saved note they were typed over. */
  over: string;
  at: number;
}

export interface NoteDraft {
  /** The words left over the note as it is saved now. A note changed since, here or elsewhere, has none: it is newer. */
  read(saved: string): string | null;
  /** Keeps the words typed over the saved note. An emptied field, or one back on that note, leaves nothing to keep. */
  keep(text: string, saved: string): void;
  /** The note was saved as `text`: words typed meanwhile are over that one now, and the saved ones go. */
  saved(text: string): void;
  forget(): void;
}

function load(now = Date.now()): Record<string, Draft> {
  try {
    const kept = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, Draft> | null;
    return Object.fromEntries(Object.entries(kept ?? {}).filter(([, draft]) => typeof draft?.text === 'string'
      && typeof draft.over === 'string' && now - draft.at >= 0 && now - draft.at < KEPT_MS));
  } catch {
    return {};
  }
}

function write(drafts: Record<string, Draft>): void {
  try {
    if (Object.keys(drafts).length) localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Without storage, or room in it, the words last as long as their sheet.
  }
}

/** The draft of one parcel's note, for an account (its id) or the browser's own reader (`GUEST`). */
export function noteDraft(reader: string, parcelId: string): NoteDraft {
  const name = `${reader}:${parcelId}`;
  const forget = () => {
    const { [name]: gone, ...others } = load();
    if (gone) write(others);
  };
  const keep = (text: string, saved: string) => {
    if (!text.trim() || text.trim() === saved.trim()) forget();
    else write({ ...load(), [name]: { text, over: saved, at: Date.now() } });
  };
  return {
    read(saved) {
      const draft = load()[name];
      return draft && draft.over.trim() === saved.trim() ? draft.text : null;
    },
    keep,
    saved(text) {
      const draft = load()[name];
      if (draft) keep(draft.text, text);
    },
    forget,
  };
}

/** At a page's start: drafts older than a day go, whether their notes are opened again or not. */
export function forgetOldNoteDrafts(): void {
  try {
    if (localStorage.getItem(STORAGE_KEY) !== null) write(load());
  } catch { /* Nothing was kept. */ }
}

/** At a sign-out, and when a browser forgets all its parcels. */
export function forgetNoteDrafts(): void {
  write({});
}
