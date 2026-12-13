// Its own module, so the device's notes read a remembered question without the carrier catalog.
/** What this browser remembers of the question, for one parcel. Nothing of it leaves the browser. */
export interface FeedbackMemory {
  /** When the reader last answered. */
  at?: string;
  /** What the page showed then (`updateIdentity`). */
  scan?: string;
  /**
   * The answer was one a delivery issue may lie behind ("I haven't received it", a wrong status or estimate): until the
   * next update, the question's place points to the carrier instead.
   */
  contact?: true;
  /** What the page showed when the question was asked on the way back from the carrier's site. */
  back?: string;
}

/** Where the memory of one parcel's question is kept. */
export interface FeedbackNotes {
  read(): FeedbackMemory;
  write(memory: FeedbackMemory): void;
}

/** Longer than any update the page names. */
const UPDATE_LIMIT = 120;

function text(value: unknown, limit: number): string | undefined {
  return typeof value === 'string' && value.length <= limit ? value : undefined;
}

/** A stored memory, read back: anything else is no memory. */
export function feedbackMemory(value: unknown): FeedbackMemory | null {
  if (!value || typeof value !== 'object') return null;
  const { at, scan, back, contact } = value as Record<string, unknown>;
  const answered = text(at, 40);
  const kept: FeedbackMemory = {
    ...(answered && Number.isFinite(Date.parse(answered))
      ? { at: answered, scan: text(scan, UPDATE_LIMIT) ?? '', ...(contact === true ? { contact: true as const } : {}) } : {}),
    ...(text(back, UPDATE_LIMIT) ? { back: text(back, UPDATE_LIMIT) } : {}),
  };
  return kept.at || kept.back ? kept : null;
}
