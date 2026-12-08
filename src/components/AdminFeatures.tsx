import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { useSite } from '../SiteContext';
import { trackAction } from '../lib/analytics';
import { authenticatedFetch, type ApiAuth } from '../lib/apiClient';
import { isInstanceFeatures, type InstanceFeatures } from '../lib/instanceFeatures';
import { useInstanceFeatures } from './InstanceFeaturesContext';

const PATH = '/api/admin/features';

/** Check the signed-in account with the server; never infer admin rights from browser storage. */
export function useAdminAccess(auth: ApiAuth | undefined, open: boolean): boolean {
  const { featureAdministration } = useSite();
  const { publish } = useInstanceFeatures();
  const [access, setAccess] = useState<{ auth: ApiAuth; allowed: boolean } | null>(null);
  useEffect(() => {
    if (!featureAdministration || !auth || !open) return;
    const controller = new AbortController();
    void authenticatedFetch(PATH, auth, { signal: controller.signal }).then(async response => {
      const data: unknown = response.ok ? await response.json() : null;
      if (!controller.signal.aborted) {
        if (isInstanceFeatures(data)) {
          publish(data);
          setAccess({ auth, allowed: true });
        } else setAccess({ auth, allowed: false });
      }
    }).catch(() => {
      if (!controller.signal.aborted) setAccess({ auth, allowed: false });
    });
    return () => controller.abort();
  }, [auth, featureAdministration, open, publish]);
  return Boolean(featureAdministration && auth && access?.auth === auth && access.allowed);
}

export function AdminFeatures({ auth, onBusy }: { auth: ApiAuth; onBusy: (busy: boolean) => void }) {
  const { t } = useI18n();
  const { flags, publish } = useInstanceFeatures();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => { trackAction('admin-features-shown'); }, []);

  async function toggle(key: keyof InstanceFeatures) {
    if (busy) return;
    setBusy(true);
    onBusy(true);
    setError(false);
    try {
      const response = await authenticatedFetch(PATH, auth, { method: 'PATCH', body: JSON.stringify({ [key]: !flags[key] }) });
      if (!response.ok) throw new Error('Feature save failed');
      const result: unknown = await response.json();
      if (!isInstanceFeatures(result)) throw new Error('Invalid feature response');
      publish(result);
      trackAction('admin-features-change', 'success');
    } catch {
      setError(true);
      trackAction('admin-features-change', 'error');
    } finally {
      setBusy(false);
      onBusy(false);
    }
  }

  return <section className="settings-group" aria-labelledby="admin-features-title">
    <h3 id="admin-features-title" className="settings-group__title">{t('admin.features')}</h3>
    <p className="settings-description">{t('admin.description')}</p>
    <div className="settings-box">
      <button className="settings-row settings-mark" type="button" role="switch" aria-checked={flags.lastScanLocation} aria-labelledby="admin-location-label" disabled={busy} onClick={() => void toggle('lastScanLocation')}>
        <span className="settings-mark__text"><span id="admin-location-label">{t('admin.lastScanLocation')}</span></span>
        <span className="settings-switch" aria-hidden="true" />
      </button>
      <button className="settings-row settings-mark" type="button" role="switch" aria-checked={flags.lastScanTime} aria-labelledby="admin-time-label" disabled={busy || !flags.lastScanLocation} onClick={() => void toggle('lastScanTime')}>
        <span className="settings-mark__text"><span id="admin-time-label">{t('admin.lastScanTime')}</span></span>
        <span className="settings-switch" aria-hidden="true" />
      </button>
    </div>
    {error && <p className="sheet__error" role="alert">{t('admin.saveFailed')}</p>}
  </section>;
}
