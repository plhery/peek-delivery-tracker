import { usePathname } from 'next/navigation';
import { useRef } from 'react';
import { useI18n } from '../i18n';
import { trackAction } from '../lib/analytics';
import { LANDING_PATH } from '../lib/experience';
import { useSeen } from '../peek/landing/counts';
import { DONATE_URL } from '../peek/landing/links';
import { useSite } from '../SiteContext';

/**
 * A foot's link to give to Peek's author, only where the site names them (`AUTHOR_LINKS`). Not on the landing at `/home`:
 * the iPhone app opens that page inside itself, where the App Store allows no such link. Counts itself as shown, once per
 * page load, and as followed ([ANALYTICS.md](../../docs/ANALYTICS.md)).
 */
export function DonateLink({ spot }: { spot: 'landing' | 'deliveries' }) {
  const { t } = useI18n();
  const { author } = useSite();
  const inTheApps = usePathname() === LANDING_PATH;
  const offered = author && !inTheApps;
  const link = useRef<HTMLAnchorElement>(null);
  useSeen(link, `donate-${spot}`, () => trackAction('donate-view', undefined, spot), offered);
  if (!offered) return null;
  return <a ref={link} href={DONATE_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackAction('donate-open', undefined, spot)}>{t('landing.footer.donate')}</a>;
}
