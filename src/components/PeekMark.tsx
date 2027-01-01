import { Mark } from '../brand/Mark';
import { useI18n } from '../i18n';

export { Mark as PeekMark };

/** The mark beside the name and what the app does, for wherever the name stands alone. */
export function PeekLockup({ className = '' }: { className?: string }) {
  const { t } = useI18n();
  return <span className={`peek-lockup ${className}`.trim()}>
    <Mark size={28} />
    <span className="peek-lockup__text"><span className="peek-lockup__name">{t('app.title')}</span><span className="peek-lockup__tagline">{t('app.tagline')}</span></span>
  </span>;
}
