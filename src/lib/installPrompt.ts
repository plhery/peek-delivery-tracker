import { onIPhoneOrIPad } from './appStore';
import { rememberStoreLaunch } from './webStore';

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

/** Windows, Linux or ChromeOS, or null: a Mac, which has the Mac app, an iPhone, an iPad, an Android phone or tablet. */
export function computerSystem(userAgent = typeof navigator === 'undefined' ? '' : navigator.userAgent): 'windows' | 'linux' | null {
  if (!userAgent || onIPhoneOrIPad() || /Android|Macintosh|Mac OS X/.test(userAgent)) return null;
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
 * Microsoft Store's app. Called once, before the app renders.
 */
export function holdInstallPrompt(): void {
  if (typeof window === 'undefined') return;
  rememberStoreLaunch();
  if (!computerSystem()) return;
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
  });
  window.addEventListener('appinstalled', () => {
    held = null;
    markInstalled();
    changed();
  });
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
