import { useEffect, useSyncExternalStore } from 'react';
import { trackAction } from './analytics';
import { useI18n } from '../i18n';
import { useShowPeekAi } from './peekAi';
import type { ParcelWithEvents } from '../types';
import { WIDGET_CACHE, WIDGET_COUNTS, type WidgetCounts } from './widgetBoard';
import { widgetBoardHere, writeWidgetBoard } from './widgetBoardCache';
import { widgetSnapshot } from './widgetBoardSnapshot';

let counted = false;

/** Sends what the widget counted while the app was closed (`widget-place`, `widget-remove`, `widget-show`), once. */
async function sendWidgetCounts(): Promise<void> {
  const cache = await caches.open(WIDGET_CACHE);
  const kept = await cache.match(WIDGET_COUNTS);
  if (!kept) return;
  await cache.delete(WIDGET_COUNTS);
  const counts = await kept.json() as Partial<WidgetCounts>;
  const times = (value: unknown, most: number) => Math.min(Math.max(Math.trunc(Number(value) || 0), 0), most);
  for (let index = 0; index < times(counts.place, 5); index += 1) trackAction('widget-place');
  for (let index = 0; index < times(counts.remove, 5); index += 1) trackAction('widget-remove');
  for (let index = 0; index < times(Array.isArray(counts.shown) ? counts.shown.length : 0, 14); index += 1) trackAction('widget-show');
}

const DARK = '(prefers-color-scheme: dark)';

/** Whether Windows is in dark mode, which the board follows; the app's own choice of appearance aside. */
function useSystemDark(): boolean {
  return useSyncExternalStore((changed) => {
    const media = window.matchMedia?.(DARK);
    media?.addEventListener('change', changed);
    return () => media?.removeEventListener('change', changed);
  }, () => window.matchMedia?.(DARK).matches ?? false, () => false);
}

/**
 * Keeps the Widgets Board's widget in step with the deliveries: the account's parcels, or with `links` a visitor's
 * (each a link's, by its id, under the name the device gave it), in the reader's language, with Peek AI's words where
 * Settings shows them. Null leaves its words as they are, as the demo's parcels and a list still loading do.
 */
export function useWidgetBoard(parcels: ParcelWithEvents[] | null, links = false): void {
  const { t, locale, languageTag, use24HourTime } = useI18n();
  const peekAi = useShowPeekAi();
  const dark = useSystemDark();
  useEffect(() => {
    if (counted || !widgetBoardHere()) return;
    counted = true;
    void sendWidgetCounts().catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!parcels || !widgetBoardHere()) return;
    const wording = { t, locale, languageTag, use24HourTime, origin: window.location.origin, peekAi, theme: dark ? 'dark' as const : 'light' as const, links };
    void writeWidgetBoard(JSON.stringify(widgetSnapshot(parcels, wording)));
  }, [parcels, links, t, locale, languageTag, use24HourTime, peekAi, dark]);
}
