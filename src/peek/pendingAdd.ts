import { isWishOf, newWish } from '../lib/signInWish';

/**
 * "Add it after signing in": what a visitor typed at the door when it asked
 * them to sign in (several numbers in one text, or no lookups left for the
 * day), held for this tab so it survives the round trip to a sign-in provider.
 * The deliveries' add sheet opens with it once, for the account of the sign-in
 * begun for it (signInWish.ts); another account does not see it.
 */
export const PENDING_ADD_STORAGE_KEY = 'sdt.peek.pendingAdd.v1'; // gitleaks:allow -- sessionStorage name, not a credential
const MAX_AGE_MS = 60 * 60_000;
const MAX_LENGTH = 10_000;

// Without usable storage the note lasts as long as the page, which covers signing in with an emailed code.
let memory: string | null = null;

/**
 * Notes the text to add once someone is signed in, and returns the wish the sign-in is to be started for. With `step`,
 * the sign-in step opens for it, and any sign-in started there is.
 */
export function rememberPendingAdd(text: string, { step = false, now = Date.now() }: { step?: boolean; now?: number } = {}): string | null {
  const typed = text.trim().slice(0, MAX_LENGTH);
  if (!typed) return null;
  const wish = newWish();
  memory = JSON.stringify({ text: typed, at: now, wish, ...(step ? { step: true } : {}) });
  try { window.sessionStorage.setItem(PENDING_ADD_STORAGE_KEY, memory); } catch { /* The page keeps it. */ }
  return wish;
}

function freshNote(now: number): { text: string; wish?: unknown; step?: unknown } | null {
  let note = memory;
  try { note = window.sessionStorage.getItem(PENDING_ADD_STORAGE_KEY) ?? memory; } catch { /* The page's copy. */ }
  try {
    const parsed = JSON.parse(note ?? 'null') as { text?: unknown; at?: unknown; wish?: unknown; step?: unknown } | null;
    const age = now - Number(parsed?.at);
    return parsed && typeof parsed.text === 'string' && parsed.text && age >= 0 && age < MAX_AGE_MS
      ? { ...parsed, text: parsed.text } : null;
  } catch {
    return null;
  }
}

/** The wish of the text the sign-in step was opened for. */
export function stepWish(now = Date.now()): string | null {
  const note = freshNote(now);
  return note?.step === true && typeof note.wish === 'string' ? note.wish : null;
}

/** Drops the note: the visitor closed the sheet, and a later sign-in adds nothing by surprise. */
export function clearPendingAdd(): void {
  memory = null;
  try { window.sessionStorage.removeItem(PENDING_ADD_STORAGE_KEY); } catch { /* Nothing was stored. */ }
}

/**
 * The text to add, dropped as it is read; nothing once an hour has passed, nor for an account (`userId`) other than the
 * one it waits for. The demo has no accounts, and takes any.
 */
export function takePendingAdd(userId?: string, now = Date.now()): string | null {
  const note = freshNote(now);
  clearPendingAdd();
  return note && (userId === undefined || isWishOf(note.wish, userId)) ? note.text : null;
}
