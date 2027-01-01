import { useRef } from 'react';
import { useI18n } from '../i18n';
import { trackAction } from '../lib/analytics';
import { useSeen } from '../peek/landing/counts';
import { DONATE_URL } from '../peek/landing/links';
import { useSite } from '../SiteContext';

/**
 * A foot's link to give to Peek's author, only where the site names them (`AUTHOR_LINKS`). Counts itself as shown, once
 * per page load, and as followed ([ANALYTICS.md](../../docs/ANALYTICS.md)).
 */
export function DonateLink({ spot }: { spot: 'landing' | 'deliveries' }) {
  const { t } = useI18n();
  const { author } = useSite();
  const link = useRef<HTMLAnchorElement>(null);
  useSeen(link, `donate-${spot}`, () => trackAction('donate-view', undefined, spot), author);
  if (!author) return null;
  return <a ref={link} href={DONATE_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackAction('donate-open', undefined, spot)}>{t('landing.footer.donate')}</a>;
}
