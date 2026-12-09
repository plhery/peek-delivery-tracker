import declared from '../../shared/advanced-switches.json';

/**
 * A switch in Settings > Preferences > Advanced (docs/ADVANCED.md): off until an account switches it on. Its words are
 * the locales' `advanced.<name>` and `advanced.<name>Hint`, and its events `advanced-<name in kebab case>-on` and `-off`.
 */
export interface AdvancedSwitch {
  /** Its name, in camel case: how the account's preferences and the server name it. */
  name: string;
  /** Another switch it changes, which has to be on for this one to be switched. */
  requires?: string;
}

/** The switches the section holds, in its order: none yet, so the section doesn't show. */
export const ADVANCED_SWITCHES: readonly AdvancedSwitch[] = declared.switches as AdvancedSwitch[];

/** Their names, which are all the server takes. */
export const ADVANCED_SWITCH_NAMES: readonly string[] = ADVANCED_SWITCHES.map((item) => item.name);

/** A switch's on and off events: `advanced-<name in kebab case>-on` and `-off`. */
export function advancedSwitchEvent(name: string, on: boolean): string {
  return `advanced-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}-${on ? 'on' : 'off'}`;
}
