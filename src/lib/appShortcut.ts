/**
 * The tasks of the installed app's icon menu, as the web app's manifest lists them (`shortcuts`): Windows shows them on
 * a right click of Peek's icon in the taskbar or the Start menu, Android on a long press, ChromeOS and Linux in their own
 * menus. Each opens `/` with `?shortcut=<task>`, which [appShortcutLaunch.ts](./appShortcutLaunch.ts) takes.
 */
export const APP_SHORTCUTS = ['add', 'paste'] as const;
export type AppShortcut = (typeof APP_SHORTCUTS)[number];

export const APP_SHORTCUT_PARAM = 'shortcut';

/** The app's address for a task of its icon menu. */
export function appShortcutAddress(task: AppShortcut): string {
  return `/?${APP_SHORTCUT_PARAM}=${task}`;
}
