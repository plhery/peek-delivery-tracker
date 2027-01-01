import { useI18n } from '../../i18n';
import { carrierBrand } from '../../lib/carrierBrand';
import { landingCarrier, type LandingCarrier, type LandingCarrierId } from './carriers';
import { RibbonTruck } from './RibbonTruck';
import { Road } from './Road';

/** The carriers that roll by, in their own liveries. */
export const RIBBON_CARRIERS: readonly LandingCarrierId[] = [
  'swiss-post', 'dhl', 'ups', 'dpd', 'gls-de', 'la-poste', 'spring-gds', 'fedex',
  'royal-mail', 'inpost', 'chronopost', 'usps', 'poste-italiane', 'postnord', 'mondial-relay', 'quickpac',
];
/** How many of them the description names. */
const NAMED = 5;
/** A carrier as the description says it: by its wordmark where that is shorter than its catalog name ("GLS"), spelled as a name. */
function spoken(carrier: LandingCarrier): string {
  const { name } = carrierBrand(carrier);
  return name.toLowerCase() === carrier.name.toLowerCase() ? carrier.name : name;
}

/** The carrier ribbon under the field: trucks rolling by. */
export function CarrierRibbon() {
  const { t, locale } = useI18n();
  const carriers = RIBBON_CARRIERS.map((id) => landingCarrier(id, locale));
  return <div className="door-ribbon">
    <p className="door-ribbon__caption">{t('landing.ribbon.caption', { first: carriers[0].name, last: landingCarrier('usps', locale).name })}</p>
    <Road label={t('landing.ribbon.label', { carriers: carriers.slice(0, NAMED).map(spoken).join(', ') })}>
      {carriers.map((carrier, index) => <RibbonTruck key={carrier.id} carrier={carrier} index={index} />)}
    </Road>
  </div>;
}
