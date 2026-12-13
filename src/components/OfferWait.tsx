import { useI18n } from '../i18n';

/**
 * Where a Settings page's content goes until the server answers what it offers the account: a placeholder, or once the
 * read failed, a word and a button that reads again.
 */
export function OfferWait({ label, failed, onRetry }: { label: string; failed: boolean; onRetry: () => void }) {
  const { t } = useI18n();
  return failed
    ? <div className="offer-wait" role="alert"><p>{t('native.error.invalidResponse')}</p>
      <button className="button button--secondary" type="button" onClick={onRetry}>{t('common.retry')}</button></div>
    : <div className="offer-wait" role="status" aria-label={label}><div className="skeleton" /></div>;
}
