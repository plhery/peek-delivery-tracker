import { SHOP_ACCOUNT_PATH } from '../developers/paths';

/**
 * The page of a shop's own account someone opened before signing in with Google, Apple or another provider. The
 * provider returns to `/` alone, so the page is noted for this tab before leaving, and the deliveries go back to it
 * once signed in.
 */
export const PENDING_SHOP_PAGE_STORAGE_KEY = 'sdt.web.pendingShopPage.v1'; // gitleaks:allow -- sessionStorage name, not a credential
const MAX_AGE_MS = 15 * 60_000;
const OWN_PAGE = new RegExp(`^${SHOP_ACCOUNT_PATH}(?:/[a-zA-Z0-9_-]{1,80}){0,2}$`);

/** Notes the page that is open, one of the account's own; anywhere else, nothing. */
export function rememberPendingShopPage(now = Date.now()): void {
  try {
    const { pathname } = window.location;
    if (!OWN_PAGE.test(pathname)) return;
    window.sessionStorage.setItem(PENDING_SHOP_PAGE_STORAGE_KEY, JSON.stringify({ path: pathname, at: now }));
  } catch { /* Without session storage the deliveries open, and Settings leads back. */ }
}

/** The noted page's address, once: the note is dropped whether it is used or not. */
export function takePendingShopPage(now = Date.now()): string | null {
  try {
    const written = window.sessionStorage.getItem(PENDING_SHOP_PAGE_STORAGE_KEY);
    if (written === null) return null;
    window.sessionStorage.removeItem(PENDING_SHOP_PAGE_STORAGE_KEY);
    const note = JSON.parse(written) as { path?: unknown; at?: unknown } | null;
    const age = now - Number(note?.at);
    return typeof note?.path === 'string' && OWN_PAGE.test(note.path) && age >= 0 && age < MAX_AGE_MS ? note.path : null;
  } catch {
    return null;
  }
}
