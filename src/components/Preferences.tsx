import { useEffect, useId } from 'react';
import { LanguageControl, useI18n } from '../i18n';
import { trackAction } from '../lib/analytics';
import { useAppearance, type Appearance } from '../lib/appearance';
import type { ApiAuth } from '../lib/apiClient';
import { laterCode } from '../lib/laterCode';
import { useMarkNewUpdatesChoice } from '../lib/newUpdate';
import { useShowPeekAiChoice } from '../lib/peekAi';
import { swipeActionPreference, useSwipeActionChoice } from '../lib/swipeAction';
import { clockPreference, distancePreference, weightPreference } from '../lib/units';
import { useSite } from '../SiteContext';
import { AdvancedSettings } from './AdvancedSettings';
import { PeekAiSparkle } from './PeekAiParts';

/** The delivery postcode's row reads the carrier catalog, which the landing's first scripts leave out: fetched once its Settings show. */
const postcodeRowCode = laterCode(() => import('./DeliveryPostcodeSetting'), () => false);

/**
 * What swiping a card left does, kept in this browser alone as the time format is: counted once as it shows, and as it
 * changes.
 */
function SwipeActionSetting() {
  const { t } = useI18n();
  const [action, setAction] = useSwipeActionChoice();
  const id = useId();
  useEffect(() => { trackAction('swipe-action-shown'); }, []);
  return <div className="language-control language-control--account settings-swipe">
    <span className="settings-mark__text"><label htmlFor={`${id}-select`}>{t('settings.swipeAction')}</label><small id={`${id}-hint`}>{t('settings.swipeActionHint')}</small></span>
    <select id={`${id}-select`} aria-describedby={`${id}-hint`} value={action} onChange={(event) => {
      const next = swipeActionPreference(event.target.value);
      setAction(next);
      trackAction(next === 'delete' ? 'swipe-action-delete' : 'swipe-action-archive');
    }}>
      <option value="archive">{t('settings.swipeArchive')}</option>
      <option value="delete">{t('settings.swipeDelete')}</option>
    </select>
  </div>;
}

/**
 * The reader’s preferences: appearance, time format, distance and weight units, the new-update mark and Peek AI, kept in
 * this browser, then the advanced switches once there are any. Peek AI's switch only where the server offers it. With `apiAuth`, the mark's, Peek AI's and the advanced
 * switches' choices follow the account to its other devices, and the account's delivery postcode shows; with `devicePostcode`, the
 * one a guest keeps on this device; with `language`, the language too. With `swipe`, where the list's cards can be swiped, what a
 * swipe left does, in this browser alone.
 */
export function PreferenceSettings({ apiAuth, language = false, devicePostcode = false, swipe = false }: {
  apiAuth?: ApiAuth;
  language?: boolean;
  devicePostcode?: boolean;
  swipe?: boolean;
}) {
  const { t, clock, setClock, distance, setDistance, weight, setWeight, automatic } = useI18n();
  const [appearance, setAppearance] = useAppearance();
  const [markNewUpdates, setMarkNewUpdates] = useMarkNewUpdatesChoice(apiAuth);
  const [showPeekAi, setShowPeekAi] = useShowPeekAiChoice(apiAuth);
  const { peekAi } = useSite();
  const postcodeRows = postcodeRowCode.useCode(Boolean(apiAuth) || devicePostcode);
  return <><section className="settings-group" aria-labelledby="settings-preferences"><h3 className="settings-group__title" id="settings-preferences">{t('settings.preferences')}</h3>
    <div className="settings-box"><fieldset className="settings-appearance"><legend>{t('native.appearance.title')}</legend>
      <div>{(['system', 'light', 'dark'] as Appearance[]).map((option) => <button type="button" key={option} aria-pressed={appearance === option} onClick={() => { setAppearance(option); trackAction('appearance-change'); }}><span className={`settings-mini-screen settings-mini-screen--${option}`} aria-hidden="true"><i /><i /></span>{t(`native.appearance.${option}`)}</button>)}</div>
    </fieldset>
      {language && <LanguageControl className="language-control--account" />}
      <label className="language-control language-control--account">
        <span>{t('settings.timeFormat')}</span>
        <select value={clock} onChange={(event) => setClock(clockPreference(event.target.value))}>
          <option value="auto">{t('settings.automatic', { value: t(automatic.use24HourTime ? 'settings.clock24' : 'settings.clock12') })}</option>
          <option value="24">{t('settings.clock24')}</option>
          <option value="12">{t('settings.clock12')}</option>
        </select>
      </label>
      <label className="language-control language-control--account">
        <span>{t('settings.distanceUnits')}</span>
        <select value={distance} onChange={(event) => setDistance(distancePreference(event.target.value))}>
          <option value="auto">{t('settings.automatic', { value: t(automatic.distanceUnit === 'mi' ? 'settings.milesShort' : 'settings.kilometersShort') })}</option>
          <option value="km">{t('settings.kilometers')}</option>
          <option value="mi">{t('settings.miles')}</option>
        </select>
      </label>
      <label className="language-control language-control--account">
        <span>{t('settings.weightUnits')}</span>
        <select value={weight} onChange={(event) => setWeight(weightPreference(event.target.value))}>
          <option value="auto">{t('settings.automatic', { value: t(automatic.weightUnit === 'lb' ? 'settings.poundsShort' : 'settings.kilogramsShort') })}</option>
          <option value="kg">{t('settings.kilograms')}</option>
          <option value="lb">{t('settings.pounds')}</option>
        </select>
      </label>
      <button className="settings-row settings-mark" type="button" role="switch" aria-checked={markNewUpdates} aria-labelledby="settings-mark-label" aria-describedby="settings-mark-hint"
        onClick={() => { setMarkNewUpdates(!markNewUpdates); trackAction(markNewUpdates ? 'new-updates-off' : 'new-updates-on'); }}>
        <span className="settings-mark__text"><span id="settings-mark-label">{t('settings.markNewUpdates')}</span><small id="settings-mark-hint">{t('settings.markNewUpdatesHint')}</small></span>
        <span className="settings-switch" aria-hidden="true" />
      </button>
      {swipe && <SwipeActionSetting />}
      {peekAi && <button className="settings-row settings-mark" type="button" role="switch" aria-checked={showPeekAi} aria-labelledby="settings-peek-ai-label" aria-describedby="settings-peek-ai-hint"
        onClick={() => { setShowPeekAi(!showPeekAi); trackAction(showPeekAi ? 'peek-ai-off' : 'peek-ai-on'); }}>
        <span className="settings-mark__text"><span id="settings-peek-ai-label" className="settings-peek-ai"><PeekAiSparkle />{t('peekAi.name')}</span><small id="settings-peek-ai-hint">{t('settings.peekAiHint')}</small></span>
        <span className="settings-switch" aria-hidden="true" />
      </button>}
      {postcodeRows && (apiAuth ? <postcodeRows.DeliveryPostcodeSetting apiAuth={apiAuth} />
        : devicePostcode && <postcodeRows.DevicePostcodeSetting />)}
    </div>
  </section>
  <AdvancedSettings apiAuth={apiAuth} /></>;
}
