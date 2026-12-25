import '../cascade';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { countryFlag, countryName } from 'universal-parcel-scraper/app';
import { useI18n } from '../i18n';
import { trackAction } from '../lib/analytics';
import type { ApiAuth } from '../lib/apiClient';
import { saveDevicePostcode, useDevicePostcode } from '../lib/devicePostcode';
import { anyCountryPostcode, COUNTRIES, postcodeFormCountry, printedPostcode } from '../lib/postcodeCountry';
import { countryPostcodeExample, deviceCountry } from '../lib/postcodeExample';
import { loadNotificationPreferences, saveDeliveryPostcode, useNotificationPreferences } from '../store/notificationPreferences';
import { Icon } from './Icon';

type Status = 'idle' | 'saving' | 'saved' | 'invalid' | 'failed';
type SavedPostcode = { postcode: string; country: string };

/**
 * Settings > Preferences: the account's delivery postcode and the country it is from. Peek gives it to the carriers
 * that need a postcode or show more with one (src/server/accountPostcode.ts), and the Add sheet offers it first
 * (src/lib/postcodeMemory.ts). The country starts on the saved one, otherwise this device's. Save follows the field once
 * the postcode or its country is not what is saved; otherwise a ✕ there forgets the saved one.
 */
export function DeliveryPostcodeSetting({ apiAuth }: { apiAuth: ApiAuth }) {
  const saved = useNotificationPreferences(apiAuth)?.deliveryPostcode ?? null;
  useEffect(() => { void loadNotificationPreferences(apiAuth, { once: true }).catch(() => undefined); }, [apiAuth]);
  return <PostcodeForm saved={saved} save={(value) => saveDeliveryPostcode(value, apiAuth)} />;
}

/**
 * A guest's Settings: the delivery postcode this device keeps (src/lib/devicePostcode.ts), which its lookups are given
 * as an account's are given its own, and the front door offers first. Counted as an account's row, in its own mode.
 */
export function DevicePostcodeSetting() {
  const saved = useDevicePostcode();
  return <PostcodeForm saved={saved} save={async (value) => { saveDevicePostcode(value); }} />;
}

function PostcodeForm({ saved, save }: { saved: SavedPostcode | null; save: (value: SavedPostcode | null) => Promise<unknown> }) {
  const { languageTag, t } = useI18n();
  const [typed, setTyped] = useState<string>();
  const [chosen, setChosen] = useState<string>();
  const [status, setStatus] = useState<Status>('idle');
  const [home] = useState(() => deviceCountry());
  useEffect(() => { trackAction('delivery-postcode-shown'); }, []);

  const postcode = printedPostcode(typed ?? saved?.postcode ?? '');
  // A postcode only one country writes so (1234-567) is from that one.
  const country = postcodeFormCountry(postcode) ?? chosen ?? saved?.country ?? home;
  const changed = Boolean(postcode && country) && (postcode !== saved?.postcode || country !== saved?.country);
  const example = countryPostcodeExample(country) ?? countryPostcodeExample(home) ?? countryPostcodeExample('DE')!;
  const busy = status === 'saving';
  // This device's country leads the list; the others follow by name.
  const countries = useMemo(() => {
    const named = COUNTRIES.map((code) => ({ code, name: countryName(code, languageTag) }))
      .sort((a, b) => a.name.localeCompare(b.name, languageTag));
    const first = named.filter(({ code }) => code === home);
    return { first, others: named.filter(({ code }) => code !== home) };
  }, [home, languageTag]);

  async function change(value: SavedPostcode | null) {
    setStatus('saving');
    try {
      await save(value);
      setTyped(undefined);
      setChosen(undefined);
      setStatus(value ? 'saved' : 'idle');
      trackAction(value ? 'delivery-postcode-save' : 'delivery-postcode-clear');
    } catch {
      setStatus('failed');
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !changed || !country) return;
    if (!anyCountryPostcode(postcode)) setStatus('invalid');
    else void change({ postcode, country });
  }

  const option = ({ code, name }: { code: string; name: string }) =>
    <option key={code} value={code}>{`${countryFlag(code)} ${name}`}</option>;
  return <form className="settings-postcode" noValidate aria-labelledby="settings-postcode-label" onSubmit={submit}>
    <span className="settings-mark__text">
      <label id="settings-postcode-label" htmlFor="settings-postcode-input">{t('settings.deliveryPostcode')}</label>
      <small id="settings-postcode-hint">{t('settings.deliveryPostcodeHint')}</small>
    </span>
    <span className="postcode-input">
      <input id="settings-postcode-input" className="field__input field__input--postcode" value={typed ?? saved?.postcode ?? ''}
        placeholder={example} autoComplete="postal-code" autoCapitalize="characters" autoCorrect="off" spellCheck={false}
        maxLength={12} disabled={busy} aria-describedby="settings-postcode-hint" aria-invalid={status === 'invalid' || undefined}
        onChange={(event) => { setTyped(event.target.value); setStatus('idle'); }} />
      <span className="postcode-country">
        <span aria-hidden="true">{country ? `${countryFlag(country)} ${country}` : '🌐'}</span>
        <select aria-label={t('add.requirement.postcodeCountry')} value={country ?? ''} disabled={busy}
          onChange={(event) => { setChosen(event.target.value); setStatus('idle'); }}>
          {!country && <option value="" disabled />}
          {countries.first.map(option)}
          {countries.first.length > 0 && <option disabled>──────</option>}
          {countries.others.map(option)}
        </select>
      </span>
      {changed ? <button className="button button--secondary" type="submit" disabled={busy} aria-busy={busy || undefined}>
        {t('settings.deliveryPostcodeSave')}
      </button>
        : saved && <button className="settings-postcode__forget" type="button" disabled={busy} aria-label={t('add.forgetPostcode')}
          onClick={() => void change(null)}><Icon name="close" /></button>}
    </span>
    {status === 'saved' && <small className="settings-postcode__note" role="status">{t('settings.deliveryPostcodeSaved')}</small>}
    {status === 'invalid' && <p className="sheet__error" role="alert">{t('settings.deliveryPostcodeInvalid', { example })}</p>}
    {status === 'failed' && <p className="sheet__error" role="alert">{t('notifications.error.save')}</p>}
  </form>;
}
