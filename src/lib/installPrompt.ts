import { onIPhoneOrIPad } from './appStore';
import { forgetStoreLaunch, rememberStoreLaunch } from './webStore';

/**
 * Chrome's and Edge's offer to install the web app (`beforeinstallprompt`), held from the moment the page starts
 * ([instrumentation-client.ts](../../instrumentation-client.ts)) for the page's own offer ([computerApp.ts](./computerApp.ts)),
 * on a computer that has no app of its own. Nothing here counts or draws: it loads before everything else.
 */

/** Chrome's and Edge's install prompt, which the page may show once, from a tap. */
export interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** Kept once the web app was installed in this browser: a page in a tab then offers it no more. */
const INSTALLED_KEY = 'peek.appInstalled';

let held: InstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();

function changed() {
  for (const listener of listeners) listener();
}

/**
 * Windows, Linux or ChromeOS, or null: a Mac, which has the Mac app, an iPhone, an iPad, an Android phone or tablet. An
 * Android tablet that asks for desktop pages names Linux in its user agent, and Android as its platform.
 */
export function computerSystem(
  userAgent = typeof navigator === 'undefined' ? '' : navigator.userAgent,
  platform = typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform,
): 'windows' | 'linux' | null {
  if (!userAgent || platform === 'Android' || onIPhoneOrIPad() || /Android|Macintosh|Mac OS X/.test(userAgent)) return null;
  if (/Windows NT/.test(userAgent)) return 'windows';
  return /Linux|CrOS/.test(userAgent) ? 'linux' : null;
}

function markInstalled() {
  installed = true;
  try {
    localStorage.setItem(INSTALLED_KEY, '1');
  } catch { /* Storage refused: the offer comes back with the next page. */ }
}

/**
 * Holds the browser's install prompt, on a computer without an app of its own, and notes when Edge opened Peek as the
 * Microsoft Store's app. Called once, before the app renders; what it returns lets go of the browser's events.
 */
export function holdInstallPrompt(): () => void {
  const listening = new AbortController();
  const release = () => listening.abort();
  if (typeof window === 'undefined') return release;
  rememberStoreLaunch();
  if (!computerSystem()) return release;
  const { signal } = listening;
  try {
    installed = localStorage.getItem(INSTALLED_KEY) === '1';
  } catch { /* Storage refused: nothing kept. */ }
  if (window.matchMedia?.('(display-mode: standalone)').matches) markInstalled();
  window.addEventListener('beforeinstallprompt', (event) => {
    // The browser's own way stays: its address bar keeps offering to install.
    event.preventDefault();
    // The browser offers it again: the app is no longer installed here.
    installed = false;
    held = event as InstallPromptEvent;
    changed();
  }, { signal });
  window.addEventListener('appinstalled', () => {
    held = null;
    markInstalled();
    // Installed by the browser itself: the app is no longer the Microsoft Store's, if it once was.
    forgetStoreLaunch();
    changed();
  }, { signal });
  // Installed from another tab: this one offers it no more either.
  window.addEventListener('storage', (event) => {
    if (event.key !== INSTALLED_KEY || event.newValue !== '1') return;
    held = null;
    installed = true;
    changed();
  }, { signal });
  return release;
}

/** The held prompt, taken: a prompt shows once, and the next one comes with the next page. */
export function takeInstallPrompt(): InstallPromptEvent | null {
  const prompt = held;
  held = null;
  if (prompt) changed();
  return prompt;
}

/** The reader installed the app from the page's offer. */
export function installedFromOffer(): void {
  markInstalled();
  changed();
}

/** Whether the browser holds a prompt, and whether the app was installed in this browser. */
export function installState(): { held: boolean; installed: boolean } {
  return { held: held !== null, installed };
}

export function subscribeInstallState(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Forgets the held prompt. Tests only. */
export function resetInstallPrompt(): void {
  held = null;
  installed = false;
  changed();
}

/** Hands the page a prompt, as the browser would. Tests only. */
export function holdPromptForTest(event: Pick<InstallPromptEvent, 'prompt' | 'userChoice'>): void {
  held = event as InstallPromptEvent;
  installed = false;
  changed();
}
