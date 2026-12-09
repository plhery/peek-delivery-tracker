import { useI18n } from '../i18n';
import { trackAction } from '../lib/analytics';
import type { ApiAuth } from '../lib/apiClient';
import { ADVANCED_SWITCHES, advancedSwitchEvent, type AdvancedSwitch } from '../lib/advancedSwitchList';
import { useAdvancedSwitch, useAdvancedSwitchChoice } from '../lib/advancedSwitches';
import type { MessageKey } from '../lib/messages';

/**
 * Settings > Preferences > Advanced (docs/ADVANCED.md): the tweaks a few readers want, each off until switched on. It
 * shows only once shared/advanced-switches.json declares a switch. With `apiAuth`, the choices follow the account.
 */
export function AdvancedSettings({ apiAuth }: { apiAuth?: ApiAuth }) {
  const { t } = useI18n();
  if (!ADVANCED_SWITCHES.length) return null;
  return <section className="settings-group" aria-labelledby="settings-advanced" aria-describedby="settings-advanced-lead">
    <h3 className="settings-group__title" id="settings-advanced">{t('settings.advanced')}</h3>
    <p className="settings-group__lead" id="settings-advanced-lead">{t('settings.advancedLead')}</p>
    <div className="settings-box">{ADVANCED_SWITCHES.map((item) => <AdvancedSwitchRow key={item.name} item={item} apiAuth={apiAuth} />)}</div>
  </section>;
}

function AdvancedSwitchRow({ item, apiAuth }: { item: AdvancedSwitch; apiAuth?: ApiAuth }) {
  const { t } = useI18n();
  const [on, setOn] = useAdvancedSwitchChoice(item.name, apiAuth);
  // A switch that changes another waits for that one to be on.
  const required = useAdvancedSwitch(item.requires ?? item.name);
  const id = `settings-advanced-${item.name}`;
  return <button className="settings-row settings-mark" type="button" role="switch" aria-checked={on} disabled={!!item.requires && !required}
    aria-labelledby={`${id}-label`} aria-describedby={`${id}-hint`}
    onClick={() => { setOn(!on); trackAction(advancedSwitchEvent(item.name, !on)); }}>
    <span className="settings-mark__text"><span id={`${id}-label`}>{t(`advanced.${item.name}` as MessageKey)}</span><small id={`${id}-hint`}>{t(`advanced.${item.name}Hint` as MessageKey)}</small></span>
    <span className="settings-switch" aria-hidden="true" />
  </button>;
}
