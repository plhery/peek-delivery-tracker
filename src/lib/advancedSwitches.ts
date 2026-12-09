import { accountChoice } from './accountChoice';
import { ADVANCED_SWITCHES } from './advancedSwitchList';
import type { ApiAuth } from './apiClient';
import { saveAdvancedSwitch } from '../store/notificationPreferences';

/**
 * The advanced switches' choices (docs/ADVANCED.md): each off until switched on, kept in this browser, and following
 * the account to its other devices like the other preferences.
 */
const choices = new Map(ADVANCED_SWITCHES.map(({ name }) => [name, accountChoice({
  storageKey: `peekAdvanced:${name}`,
  unsavedKey: `peekAdvancedUnsaved:${name}`,
  field: (preferences) => preferences.advanced ? preferences.advanced[name] === true : undefined,
  initial: false,
  save: (on, auth) => saveAdvancedSwitch(name, on, auth),
})]));

function choiceOf(name: string) {
  const choice = choices.get(name);
  if (!choice) throw new Error(`No advanced switch is named ${name}: declare it in shared/advanced-switches.json`);
  return choice;
}

/** Whether the advanced switch `name` is on here. */
export function useAdvancedSwitch(name: string): boolean {
  return choiceOf(name).useValue();
}

/** The advanced switch `name` with its switch; an account's follows it to its other devices. */
export function useAdvancedSwitchChoice(name: string, auth: ApiAuth | undefined): [boolean, (on: boolean) => void] {
  return choiceOf(name).useChoice(auth);
}
