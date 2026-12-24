import { useI18n } from '../i18n';
import { trackAction } from '../lib/analytics';
import { carrierInfo } from '../lib/carrierAnswers';
import { carrierPages } from '../lib/carrierPages';
import { localizedCarrierUrl } from '../lib/parcelAnswers';
import type { CarrierId } from '../types';
import { Filled } from './Filled';

/**
 * Under the status of a parcel whose carrier shows steps it never scanned (`scheduledDelivery`, `writtenDelivery`):
 * they are estimates, and the seller or the carrier is who to ask, its name linking to its help page when it has one.
 * With `askOnly`, only who to ask, when a line above already says the steps are no real scans (`writtenAheadLine`).
 */
export function EstimatesNote({ carrier, askOnly = false }: { carrier: CarrierId; askOnly?: boolean }) {
  const { t, locale } = useI18n();
  const info = carrierInfo(carrier, locale);
  const { helpUrl } = carrierPages(info.id);
  if (!helpUrl) return <>{t(askOnly ? 'parcel.estimatesAsk' : 'parcel.estimates', { carrier: info.name })}</>;
  const help = <a href={localizedCarrierUrl(info.id, helpUrl, locale)} target="_blank" rel="noopener noreferrer"
    onClick={() => trackAction('parcel-carrier-help')}>{info.name}</a>;
  return <Filled text={t(askOnly ? 'parcel.estimatesAskHelp' : 'parcel.estimatesHelp', { carrier: info.name })} pieces={{ help }} />;
}
