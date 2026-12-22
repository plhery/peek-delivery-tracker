/**
 * An iPhone reader who came from ChatGPT signs in with an emailed code first: ChatGPT's own browser often loses the way
 * back from Google or Apple, and a code never leaves the page ([AUTHENTICATION.md](../../docs/AUTHENTICATION.md)).
 */
export const CHATGPT_VISIT_STORAGE_KEY = 'sdt.web.chatgptVisit.v1'; // gitleaks:allow -- sessionStorage name, not a credential
/**
 * The address a code went to, for the reader who leaves ChatGPT to read it: the page may load again meanwhile, in the
 * same tab or a new one, so the browser keeps it for as long as the code works.
 */
export const SENT_CODE_STORAGE_KEY = 'sdt.web.sentCode.v1'; // gitleaks:allow -- localStorage name, not a credential
/** GoTrue's `GOTRUE_MAILER_OTP_EXP`. */
const CODE_LASTS_MS = 30 * 60_000;

/** The sheet of a parcel's page that asked for the code: to keep the parcel, or to be emailed about it too. */
export type CodeSheet = 'keep' | 'email';
interface SentCode { email: string; at: number; path?: string; sheet?: CodeSheet }

// Without usable storage the visit lasts as long as the page.
let visit = false;

/** Notes, for this tab, a page load that a link in ChatGPT led to. */
export function noteChatGPTVisit(): void {
  visit = true;
  try { window.sessionStorage.setItem(CHATGPT_VISIT_STORAGE_KEY, '1'); } catch { /* Known until the page goes. */ }
}

/** Whether this reader is offered the emailed code before Google and Apple. */
export function codeComesFirst(): boolean {
  if (typeof window === 'undefined' || !/\biPhone\b/.test(navigator.userAgent)) return false;
  try { return visit || window.sessionStorage.getItem(CHATGPT_VISIT_STORAGE_KEY) !== null; } catch { return visit; }
}

/** Notes the address a code was just sent to and, on a parcel's page, the sheet that asked for it. */
export function noteSentCode(email: string, sheet?: CodeSheet, now = Date.now()): void {
  const note: SentCode = { email, at: now, ...(sheet ? { path: window.location.pathname, sheet } : {}) };
  try { window.localStorage.setItem(SENT_CODE_STORAGE_KEY, JSON.stringify(note)); } catch { /* The open page has it. */ }
}

function sentCode(now: number): SentCode | null {
  try {
    const note = JSON.parse(window.localStorage.getItem(SENT_CODE_STORAGE_KEY) ?? 'null') as Partial<SentCode> | null;
    if (!note) return null;
    const age = now - Number(note.at);
    if (typeof note.email === 'string' && note.email && age >= 0 && age < CODE_LASTS_MS) return note as SentCode;
    forgetSentCode();
  } catch { /* Nothing usable was kept. */ }
  return null;
}

/** The address whose code still works, for a reader the code comes first for. */
export function sentCodeAddress(now = Date.now()): string | null {
  return codeComesFirst() ? sentCode(now)?.email ?? null : null;
}

/** The sheet to open again on this page, whose code the reader went to read. */
export function sentCodeSheet(now = Date.now()): CodeSheet | null {
  const note = codeComesFirst() ? sentCode(now) : null;
  return note?.path === window.location.pathname && (note.sheet === 'keep' || note.sheet === 'email') ? note.sheet : null;
}

/** The reader closed the sheet: it stays closed on the next load, and has the code's field when they open it again. */
export function closeSentCodeSheet(now = Date.now()): void {
  const note = sentCode(now);
  if (note?.sheet) noteSentCode(note.email, undefined, note.at);
}

/** The code did its work, or the reader wants another address. */
export function forgetSentCode(): void {
  try { window.localStorage.removeItem(SENT_CODE_STORAGE_KEY); } catch { /* Nothing was stored. */ }
}
