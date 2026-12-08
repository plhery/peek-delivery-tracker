// Its own module, so the device's notes read a remembered question without the carrier catalog.
/** What this browser remembers of the question, for one parcel. Nothing of it leaves the browser. */
export interface FeedbackMemory {
  /** When the reader last answered. */
  at?: string;
  /** The scan the page ended on then. */
  scan?: string;
  /** The scan its reader last said was right; any other answer since forgets it. */
  right?: string;
  /** The scan the question was asked about on the way back from the carrier's site. */
  back?: string;
}

/** Where the memory of one parcel's question is kept. */
export interface FeedbackNotes {
  read(): FeedbackMemory;
  write(memory: FeedbackMemory): void;
}

function text(value: unknown, limit: number): string | undefined {
  return typeof value === 'string' && value.length <= limit ? value : undefined;
}

/** A stored memory, read back: anything else is no memory. */
export function feedbackMemory(value: unknown): FeedbackMemory | null {
  if (!value || typeof value !== 'object') return null;
  const { at, scan, right, back } = value as Record<string, unknown>;
  const answered = text(at, 40);
  const kept: FeedbackMemory = {
    ...(answered && Number.isFinite(Date.parse(answered)) ? { at: answered, scan: text(scan, 80) ?? '', ...(text(right, 80) ? { right: text(right, 80) } : {}) } : {}),
    ...(text(back, 80) ? { back: text(back, 80) } : {}),
  };
  return kept.at || kept.back ? kept : null;
}
