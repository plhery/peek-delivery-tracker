import { useI18n } from '../i18n';
import { carrierPages } from 'universal-parcel-scraper/pages';
import { trackAction } from '../lib/analytics';
import { carrierInfo, localizedCarrierUrl } from '../lib/carriers';
import type { CarrierId } from '../types';
import { Filled } from './Filled';

/**
 * Under the status of a parcel whose carrier shows steps it never scanned (`scheduledDelivery`, `writtenDelivery`):
 * they are estimates, and the seller or the carrier is who to ask, its name linking to its help page when it has one.
 */
export function EstimatesNote({ carrier }: { carrier: CarrierId }) {
  const { t, locale } = useI18n();
  const info = carrierInfo(carrier, locale);
  const { helpUrl } = carrierPages(info.id);
  if (!helpUrl) return <>{t('parcel.estimates', { carrier: info.name })}</>;
  const help = <a href={localizedCarrierUrl(info.id, helpUrl, locale)} target="_blank" rel="noopener noreferrer"
    onClick={() => trackAction('parcel-carrier-help')}>{info.name}</a>;
  return <Filled text={t('parcel.estimatesHelp', { carrier: info.name })} pieces={{ help }} />;
}
