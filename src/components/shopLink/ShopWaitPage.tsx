import type { ApiShopWait } from '../../generated/apiContract';
import { useI18n } from '../../i18n';
import { shopPlatformBrand } from '../../lib/carrierBrand';
import type { CardOrigin } from '../../lib/cardTransition';
import { localizedCalendarDate } from '../../lib/format';
import { CardPage } from '../CardPage';
import { PlatformMark } from '../CarrierMark';
import { ProgressTrack } from '../ProgressTrack';
import { findShopWaitCard, shopWaitName, shopWaitStatus } from './ShopWaitCards';

/**
 * The page of a parcel a shop has yet to ship, opened out of its card: a parcel's page in the colours of the shop's
 * platform, which says who is waited for and until when Peek asks, and offers to stop. The shop's link stays on the
 * server, so the page shows none.
 */
export function ShopWaitPage({ wait, origin, onClose, onRemove }: {
  wait: ApiShopWait;
  origin: CardOrigin | null;
  onClose: () => void;
  /** Stops the wait and closes the page. */
  onRemove: () => void;
}) {
  const { t, languageTag } = useI18n();
  const name = shopWaitName(wait, t);
  const expired = wait.expired_at !== null;
  const stop = t(expired ? 'shopWait.remove' : 'shopWait.stop');
  return <CardPage
    name={name}
    title={t('detail.label')}
    style={shopPlatformBrand(wait.platform).style}
    origin={origin}
    findCard={() => findShopWaitCard(wait.id)}
    menuLabel={t('detail.parcelActions')}
    onClose={onClose}
    menu={<button type="button" className="detail__actions-menu-danger" onClick={onRemove}>{stop}</button>}
  >
    <section className="detail__hero">
      <div className="detail__hero-meta"><span className="detail__carrier"><PlatformMark platform={wait.platform} name={wait.platform_name} /></span></div>
      <div className="detail__title-row"><h1 className="detail__title">{name}</h1></div>
      {wait.shop_name && <p className="detail__sender">{t('parcel.sender', { sender: wait.shop_name })}</p>}
      <p className="detail__state">{shopWaitStatus(wait, t)}</p>
      <p className="detail__handover">{expired ? t('shopWait.expiredHint') : t('shopWait.until', { date: localizedCalendarDate(new Date(wait.expires_at), languageTag) })}</p>
      <div className="detail__progress"><ProgressTrack stage={null} /></div>
    </section>
    <section className="detail__information shop-wait-page__actions">
      <button type="button" className="shop-wait-page__stop" onClick={onRemove}>{stop}</button>
    </section>
  </CardPage>;
}
