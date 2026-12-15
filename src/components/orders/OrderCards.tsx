import { useRef, type CSSProperties } from 'react';
import type { ApiParcelOrder } from '../../generated/apiContract';
import { useI18n, type Translate } from '../../i18n';
import { trackAction } from '../../lib/analytics';
import { NO_CARRIER_STYLE, shopPlatformBrand } from '../../lib/carrierBrand';
import { localizedCalendarDate } from '../../lib/format';
import { shopReason, useShopShown } from '../../lib/shopShown';
import { useCardSwipe } from '../CardSwipe';
import { AwaitedMark, PlatformMark } from '../CarrierMark';
import { Icon } from '../Icon';
import { NameWithMark } from '../note/NoteMark';

/** Opens an order's page out of its card; `forNumber` when "Add number" was pressed, and the field takes the keyboard. */
export type OpenOrder = (order: ApiParcelOrder, card: HTMLElement, forNumber: boolean) => void;

/** Archives or deletes an order from its card swiped left; a refusal is thrown, and said under the card. */
export type OrderAction = (order: ApiParcelOrder) => Promise<unknown>;

/** An order its shop delivered or cancelled: nothing more to wait for. */
const settled = (order: ApiParcelOrder) => order.stage === 'delivered' || order.stage === 'cancelled';

/**
 * The orders the reader keeps before they have a tracking number: a card each, drawn as a parcel's card is, in the
 * grid the caller gives, after its parcels. An order that names its shop wears the shop's colours and truck
 * (`src/brand/platforms.json`), neutral for a shop Peek doesn't know, with the day it was ordered where a parcel shows
 * its date; one that names none has a truck still to come where a carrier's mark stands and "Add number" there. Those
 * settled come last. Pressing a card opens the order's page (OrderPage.tsx); swiping it left archives or deletes it, as
 * a parcel's card does.
 */
export function OrderCards({ orders, onOpen, onArchive, onDelete }: {
  orders: readonly ApiParcelOrder[];
  onOpen: OpenOrder;
  onArchive?: OrderAction;
  onDelete?: OrderAction;
}) {
  if (!orders.length) return null;
  return <>{listedOrders(orders).map((order) => <OrderCard key={order.id} order={order} onOpen={onOpen} onArchive={onArchive} onDelete={onDelete} />)}</>;
}

/** Orders in the order a list draws them, an account's or a guest's: those still to come first, those settled last. */
export function listedOrders(orders: readonly ApiParcelOrder[]): ApiParcelOrder[] {
  return [...orders.filter((order) => !settled(order)), ...orders.filter(settled)];
}

/** An order's colours: its shop's, as a parcel's card wears its carrier's, else neutral. */
export function orderStyle(order: ApiParcelOrder): CSSProperties {
  return order.from_shop ? shopPlatformBrand(order.from_shop.id ?? '').style : NO_CARRIER_STYLE;
}

/** Where an order stands: the stage its shop or an assistant gave, else waiting for its shop to ship, or for a number. */
export function orderStatus(order: ApiParcelOrder, t: Translate): string {
  const shop = order.from_shop?.name;
  switch (order.stage) {
    case 'preparing': return t('order.stage.preparing');
    case 'shipped': return t('order.stage.shipped');
    case 'out_for_delivery': return t('stage.out_for_delivery');
    case 'delivered': return t('stage.delivered');
    case 'cancelled': return t('order.stage.cancelled');
    default: return shop ? t('shopWait.status', { shop }) : t('order.status');
  }
}

/** The day an order was placed, as the reader's calendar writes it; null when unknown. */
export function orderedDay(order: ApiParcelOrder, languageTag: string): string | null {
  return order.ordered_on ? localizedCalendarDate(new Date(`${order.ordered_on}T12:00:00`), languageTag) : null;
}

/** Where a carrier's mark stands: the shop's truck and name, else a truck still to come. */
export function OrderMark({ order }: { order: ApiParcelOrder }) {
  const { t } = useI18n();
  const shop = order.from_shop;
  return shop ? <PlatformMark platform={shop.id ?? ''} name={shop.name} /> : <AwaitedMark name={t('order.mark')} />;
}

/**
 * One order's card; on the front door (`door`), a visitor's list draws its own orders with it, as its parcels' cards
 * are, swiped away as they are there, and a search there says which are `archived`.
 */
export function OrderCard({ order, onOpen, onArchive, onDelete, door = false, archived = false }: {
  order: ApiParcelOrder;
  onOpen: OpenOrder;
  onArchive?: OrderAction;
  onDelete?: OrderAction;
  door?: boolean;
  archived?: boolean;
}) {
  const { t, languageTag } = useI18n();
  const card = useRef<HTMLButtonElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const noted = Boolean(order.note?.trim());
  const spoken = noted ? `${order.label}, ${t('note.hasNote')}` : order.label;
  const shop = order.from_shop;
  const stage = orderStatus(order, t);
  const status = archived ? `${stage} · ${t('app.archived')}` : stage;
  const ordered = orderedDay(order, languageTag);
  useShopShown('shop-order-shown', order.id, shop);
  const { row, swipe, busy, error, tray, dialog } = useCardSwipe(faceRef, {
    // On the front door a card leaves its list as a parcel's does there, the cards after it taking its place.
    kind: 'order', name: order.label, reflow: !door,
    onArchive: onArchive && (() => onArchive(order)), onDelete: onDelete && (() => onDelete(order)),
  });
  const open = (forNumber: boolean) => {
    // A press that ends a swipe opens nothing.
    if (swipe.current?.consumeClick()) return;
    if (shop) trackAction('shop-order-open', undefined, undefined, shopReason(shop));
    if (card.current) onOpen(order, card.current, forNumber);
  };
  // The card is one button, and "Add number" a second one over it: a button cannot hold another.
  const face = <>
    <button ref={card} type="button" className="order-card__open" disabled={busy} aria-busy={busy || undefined}
      aria-label={t('parcel.aria', { name: shop ? `${spoken}, ${shop.name}` : spoken, status: ordered ? `${status}, ${t('order.ordered', { date: ordered })}` : status })}
      onClick={() => open(false)} />
    <span className={door ? 'door-parcel__top' : 'parcel-card__top'}>
      <OrderMark order={order} />
      {ordered ? <span className="order-card__ordered" aria-hidden="true">{t('order.ordered', { date: ordered })}</span>
        : !shop && <button type="button" className="order-card__add" aria-label={t('order.addNumber')} onClick={() => open(true)}>
          <Icon name="plus" />{t('order.addShort')}
        </button>}
    </span>
    <strong className={door ? undefined : 'parcel-card__label'}>{noted ? <NameWithMark name={order.label} /> : order.label}</strong>
    <span className={door ? 'door-parcel__state' : 'parcel-card__state'}>{status}</span>
  </>;
  const style = orderStyle(order);
  if (door && !tray) return <div className="door-parcel order-card order-card__face" data-order={order.id} data-shop={shop?.id ?? undefined} style={style}>{face}</div>;
  return <div ref={row} className={`parcel-card-swipe order-card${door ? ' door-swipe' : ''}`} data-order={order.id} data-shop={shop?.id ?? undefined} style={style}>
    <div className="parcel-card-swipe__clip">
      {tray}
      <div ref={faceRef} className={`${door ? 'door-parcel' : 'parcel-card'} order-card__face`}>{face}</div>
    </div>
    {error && <p className="parcel-card__error" role="alert">{error}</p>}
    {dialog}
  </div>;
}

/** The card an order's page goes back into. */
export function findOrderCard(id: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-order="${CSS.escape(id)}"] .order-card__open`);
}
