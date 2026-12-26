/**
 * What made the page reload for code a newer build replaced, sent with `code-reload` ([ANALYTICS.md](../../docs/ANALYTICS.md)):
 * the error screen by itself, its button, a language's texts, a screen's code that came later, or a file the page starts
 * with (startingCode.ts).
 */
export type CodeReloadCause = 'error-screen' | 'error-button' | 'language' | 'screens' | 'start';

const CAUSES: readonly string[] = ['error-screen', 'error-button', 'language', 'screens', 'start'] satisfies CodeReloadCause[];
/** Where a tab keeps when it last reloaded for code (laterCode.ts), at most once in this long, and why. */
export const CODE_RELOAD_KEY = 'sdt.code-reload.v1';
export const CODE_RELOAD_EVERY_MS = 60_000;
export const CODE_RELOAD_CAUSE_KEY = 'sdt.code-reload.cause';
/** A note older than this was left by a reload whose page counted nothing: it is no longer this load's. */
const FRESH_MS = 60_000;

/**
 * Notes, just before the page reloads for its code, why. A request sent as a page goes may be lost, so the page the
 * reload brings counts it (`takeCodeReload`).
 */
export function noteCodeReload(cause: CodeReloadCause, now = Date.now()): void {
  try { sessionStorage.setItem(CODE_RELOAD_CAUSE_KEY, `${now} ${cause}`); } catch { /* Counting must never stop the reload. */ }
}

/** Why this page load came from a reload for code, once: the note is gone after it is read. */
export function takeCodeReload(now = Date.now()): CodeReloadCause | undefined {
  let note: string | null;
  try {
    note = sessionStorage.getItem(CODE_RELOAD_CAUSE_KEY);
    if (note === null) return undefined;
    sessionStorage.removeItem(CODE_RELOAD_CAUSE_KEY);
  } catch { return undefined; }
  const [at, cause] = note.split(' ');
  const age = now - Number(at);
  return age >= 0 && age < FRESH_MS && CAUSES.includes(cause) ? cause as CodeReloadCause : undefined;
}
