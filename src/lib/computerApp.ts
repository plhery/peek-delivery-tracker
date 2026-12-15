import { useSyncExternalStore } from 'react';
import { trackAction } from './analytics';
import { computerSystem, installedFromOffer, installState, subscribeInstallState, takeInstallPrompt } from './installPrompt';
import { runsInstalled } from './webStore';

/**
 * Peek installed on a computer that has no app of its own: Windows, Linux or ChromeOS. A Mac has the Mac app, a phone
 * or a tablet its store's. On Windows the Microsoft Store installs it, where the site has a listing (`MICROSOFT_STORE_ID`);
 * elsewhere Chrome and Edge install the web app with their own prompt ([installPrompt.ts](./installPrompt.ts)).
 * [ANALYTICS.md](../../docs/ANALYTICS.md) says what is counted.
 */

/** Where the offer stands: the landing's apps, or Settings; the landing's foot links the Store's page too. */
export type ComputerAppSpot = 'landing' | 'settings' | 'footer';

/**
 * How the offer installs Peek, on which system: the browser's prompt, or the Microsoft Store's page. Windows' offer
 * names Windows; Linux's and ChromeOS's name a desktop app.
 */
export type ComputerApp = { system: 'windows' | 'linux' } & (
  | { kind: 'prompt'; install: (spot: ComputerAppSpot) => Promise<boolean> }
  | { kind: 'store'; href: (spot: ComputerAppSpot) => string });

/** The app's page in the Microsoft Store, opened in the Store's app, with the place on the site as its campaign. */
export function microsoftStoreLink(id: string, spot: ComputerAppSpot): string {
  return `https://apps.microsoft.com/detail/${encodeURIComponent(id)}?mode=direct&cid=web-${spot}`;
}

/** Shows the browser's prompt; whether the reader installed Peek. */
async function install(spot: ComputerAppSpot): Promise<boolean> {
  const prompt = takeInstallPrompt();
  if (!prompt) return false;
  trackAction('computer-app-install', 'started', spot);
  try {
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome !== 'accepted') return false;
    trackAction('computer-app-install', 'accepted', spot);
    installedFromOffer();
    return true;
  } catch { return false; }
}

/** What the offer depends on, as one value that changes only when one of them does. */
type Offer = 'none' | 'prompt-windows' | 'prompt-linux' | 'store';

function offer(microsoftStore: string | undefined): Offer {
  const system = computerSystem();
  if (!system || runsInstalled()) return 'none';
  const { held, installed } = installState();
  // Windows' app is the Microsoft Store's, where the site has a listing.
  if (system === 'windows' && microsoftStore && !installed) return 'store';
  return held ? `prompt-${system}` : 'none';
}

/**
 * How this page may offer Peek on this computer, or null: on Windows the Microsoft Store's page where the site has a
 * listing, else the browser's prompt where it holds one. Nothing where Peek runs as the app or was installed in this
 * browser, on a Mac, a phone or a tablet, or before the page runs.
 */
export function useComputerApp(microsoftStore: string | undefined): ComputerApp | null {
  const state = useSyncExternalStore(subscribeInstallState, () => offer(microsoftStore), () => 'none' as Offer);
  if (state === 'prompt-windows' || state === 'prompt-linux') return { system: state === 'prompt-windows' ? 'windows' : 'linux', kind: 'prompt', install };
  if (state === 'store' && microsoftStore) return { system: 'windows', kind: 'store', href: (spot) => microsoftStoreLink(microsoftStore, spot) };
  return null;
}
