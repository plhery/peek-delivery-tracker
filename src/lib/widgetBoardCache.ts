import { computerSystem } from './installPrompt';
import { WIDGET_CACHE, WIDGET_REFRESH_MESSAGE, WIDGET_SNAPSHOT } from './widgetBoard';

/** What this page last wrote for the widget, so an unchanged list writes nothing; unknown until it writes. */
let written: string | null | undefined;

/** Only Windows has the Widgets Board, and only where the browser keeps files for the worker. */
export function widgetBoardHere(): boolean {
  return computerSystem() === 'windows' && typeof caches !== 'undefined' && 'serviceWorker' in navigator;
}

/** Leaves the widget's words for the worker, or takes them away with `null`, and tells the worker to draw it again. */
export async function writeWidgetBoard(text: string | null): Promise<void> {
  if (text === written) return;
  written = text;
  try {
    const cache = await caches.open(WIDGET_CACHE);
    if (text === null) await cache.delete(WIDGET_SNAPSHOT);
    else await cache.put(WIDGET_SNAPSHOT, new Response(text, { headers: { 'Content-Type': 'application/json' } }));
    const registration = await navigator.serviceWorker.getRegistration();
    registration?.active?.postMessage({ type: WIDGET_REFRESH_MESSAGE });
  } catch {
    written = undefined;
  }
}

/** Takes the reader's parcels off the widget as the account leaves this browser, whatever an earlier page wrote. */
export function clearWidgetBoard(): void {
  if (!widgetBoardHere()) return;
  written = undefined;
  void writeWidgetBoard(null);
}
