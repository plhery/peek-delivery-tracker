import { trackAction } from './analytics';
import { APP_SHORTCUT_PARAM, APP_SHORTCUTS, type AppShortcut } from './appShortcut';
import { WIDGET_VIA } from './widgetBoard';

/**
 * The task of the icon's menu the app was opened for ([appShortcut.ts](./appShortcut.ts)), once: the address drops it,
 * so a reload or a later screen does nothing, and it is counted (`shortcut-add`, `shortcut-paste`). The Widgets Board's
 * widget opens the add sheet the same way, marked `via=widget`, and counts as `widget-add`. Null when the address
 * names none.
 */
export function takeAppShortcut(location: Location = window.location): AppShortcut | null {
  const params = new URLSearchParams(location.search);
  const value = params.get(APP_SHORTCUT_PARAM);
  if (value === null) return null;
  const fromWidget = params.get('via') === WIDGET_VIA;
  params.delete(APP_SHORTCUT_PARAM);
  params.delete('via');
  const search = params.toString();
  window.history.replaceState(window.history.state, '', `${location.pathname}${search ? `?${search}` : ''}${location.hash}`);
  const task = APP_SHORTCUTS.find((known) => known === value) ?? null;
  if (task) trackAction(fromWidget ? `widget-${task}` : `shortcut-${task}`);
  return task;
}
