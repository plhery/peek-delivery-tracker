import { trackAction } from './analytics';
import { APP_SHORTCUT_PARAM, APP_SHORTCUTS, type AppShortcut } from './appShortcut';

/**
 * The task of the icon's menu the app was opened for ([appShortcut.ts](./appShortcut.ts)), once: the address drops it,
 * so a reload or a later screen does nothing, and it is counted (`shortcut-add`, `shortcut-paste`). Null when the
 * address names none.
 */
export function takeAppShortcut(location: Location = window.location): AppShortcut | null {
  const params = new URLSearchParams(location.search);
  const value = params.get(APP_SHORTCUT_PARAM);
  if (value === null) return null;
  params.delete(APP_SHORTCUT_PARAM);
  const search = params.toString();
  window.history.replaceState(window.history.state, '', `${location.pathname}${search ? `?${search}` : ''}${location.hash}`);
  const task = APP_SHORTCUTS.find((known) => known === value) ?? null;
  if (task) trackAction(`shortcut-${task}`);
  return task;
}
