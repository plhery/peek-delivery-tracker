import { useRef } from 'react';
import type { ApiParcelOrder } from '../../generated/apiContract';
import { useI18n } from '../../i18n';
import { NO_CARRIER_STYLE } from '../../lib/carrierBrand';
import { AwaitedMark } from '../CarrierMark';
import { Icon } from '../Icon';
import { NameWithMark } from '../note/NoteMark';

/** Opens an order's page out of its card; `forNumber` when "Add number" was pressed, and the field takes the keyboard. */
export type OpenOrder = (order: ApiParcelOrder, card: HTMLElement, forNumber: boolean) => void;

/**
 * The orders the reader keeps before they have a tracking number: a card each, under the parcels on their way, drawn
 * as a parcel's card is, with a truck still to come where a carrier's mark stands and "Add number" where a parcel shows
 * its date. Pressing a card opens the order's page (OrderPage.tsx).
 */
export function OrderCards({ orders, onOpen }: { orders: readonly ApiParcelOrder[]; onOpen: OpenOrder }) {
  if (!orders.length) return null;
  return <div className="parcel-grid parcel-orders">
    {orders.map((order) => <OrderCard key={order.id} order={order} onOpen={onOpen} />)}
  </div>;
}

/** One order's card; on the front door (`door`), a visitor's list draws its own orders with it, as its parcels' cards are. */
export function OrderCard({ order, onOpen, door = false }: { order: ApiParcelOrder; onOpen: OpenOrder; door?: boolean }) {
  const { t } = useI18n();
  const card = useRef<HTMLButtonElement>(null);
  const noted = Boolean(order.note?.trim());
  const spoken = noted ? `${order.label}, ${t('note.hasNote')}` : order.label;
  const open = (forNumber: boolean) => { if (card.current) onOpen(order, card.current, forNumber); };
  // The card is one button, and "Add number" a second one over it: a button cannot hold another.
  const face = <>
    <button ref={card} type="button" className="order-card__open" aria-label={t('parcel.aria', { name: spoken, status: t('order.status') })}
      onClick={() => open(false)} />
    <span className={door ? 'door-parcel__top' : 'parcel-card__top'}>
      <AwaitedMark name={t('order.mark')} />
      <button type="button" className="order-card__add" aria-label={t('order.addNumber')} onClick={() => open(true)}>
        <Icon name="plus" />{t('order.addShort')}
      </button>
    </span>
    <strong className={door ? undefined : 'parcel-card__label'}>{noted ? <NameWithMark name={order.label} /> : order.label}</strong>
    <span className={door ? 'door-parcel__state' : 'parcel-card__state'}>{t('order.status')}</span>
  </>;
  if (door) return <div className="door-parcel order-card order-card__face" data-order={order.id} style={NO_CARRIER_STYLE}>{face}</div>;
  return <div className="parcel-card-swipe order-card" data-order={order.id} style={NO_CARRIER_STYLE}>
    <div className="parcel-card-swipe__clip">
      <div className="parcel-card order-card__face">{face}</div>
    </div>
  </div>;
}

/** The card an order's page goes back into. */
export function findOrderCard(id: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-order="${CSS.escape(id)}"] .order-card__open`);
}
