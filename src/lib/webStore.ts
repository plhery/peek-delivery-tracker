/**
 * The store that installed the web app, which its statistics name (`store`, [ANALYTICS.md](../../docs/ANALYTICS.md)):
 * Edge opens the app the Microsoft Store installed with this referrer, on its first page alone, so the page keeps it.
 */
const MICROSOFT_STORE_REFERRER = 'app-info://platform/microsoft-store';
const STORE_KEY = 'peek.installedFrom';

/** The page runs as the installed app, in its own window. */
export function runsInstalled(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)').matches === true;
}

/** Keeps that the Microsoft Store's app opened this page. Called once, as the page starts. */
export function rememberStoreLaunch(referrer = typeof document === 'undefined' ? '' : document.referrer): void {
  if (!referrer.startsWith(MICROSOFT_STORE_REFERRER)) return;
  try {
    localStorage.setItem(STORE_KEY, 'microsoft');
  } catch { /* Storage refused: the app goes uncounted as the Store's. */ }
}

/** Forgets the Microsoft Store's app, as the browser installs the app itself. */
export function forgetStoreLaunch(): void {
  try {
    localStorage.removeItem(STORE_KEY);
  } catch { /* Storage refused: nothing was kept. */ }
}

/** `microsoft` when the page runs as the app the Microsoft Store installed. */
export function webStore(): 'microsoft' | undefined {
  if (!runsInstalled()) return undefined;
  try {
    return localStorage.getItem(STORE_KEY) === 'microsoft' ? 'microsoft' : undefined;
  } catch { return undefined; }
}
