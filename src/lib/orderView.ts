import type { ApiParcelOrder, ApiShopWait } from '../generated/apiContract';
import type { CarrierId } from '../types';
import type { ParcelStatusFilter } from './parcelView';

/** What narrows the list, as its parcels take it (`viewParcels`): its search, and the status and the carrier chosen. */
export interface OrderViewOptions {
  query: string;
  status: ParcelStatusFilter;
  carrier?: CarrierId;
}

/** A shop's order number as two compare: its letters and digits, in capitals, as keep_account_order compares them. */
export const orderNumberKey = (number: string) => number.toUpperCase().replace(/[^\p{L}\p{N}]/gu, '');

function holds(texts: readonly (string | null | undefined)[], query: string): boolean {
  const wanted = query.trim().toLocaleLowerCase();
  return !wanted || texts.some((text) => text?.toLocaleLowerCase().includes(wanted));
}

/** Whether an order without a tracking number answers a search: by its name, its note, its shop or the shop's number for it. */
export function orderMatchesSearch(order: Pick<ApiParcelOrder, 'label' | 'note' | 'from_shop' | 'shop_order'>, query: string): boolean {
  if (holds([order.label, order.note, order.from_shop?.name], query)) return true;
  const number = orderNumberKey(query);
  return /\d/.test(number) && orderNumberKey(order.shop_order ?? '').includes(number);
}

/** Whether a wait for a shop to ship answers a search: by its name (`name`, as its card says it), its shop or the shop's platform. */
export function shopWaitMatchesSearch(wait: Pick<ApiShopWait, 'shop_name' | 'platform_name'>, name: string, query: string): boolean {
  return holds([name, wait.shop_name, wait.platform_name], query);
}

/**
 * The orders the list's search and filters leave: one still to come is on its way, one its shop delivered is delivered,
 * one archived is archived, and one cancelled is only among all of them. An order has no carrier, no expected day and
 * nothing that needs attention, so those filters leave none.
 */
export function viewOrders(orders: readonly ApiParcelOrder[], { query, status, carrier }: OrderViewOptions): ApiParcelOrder[] {
  if (carrier) return [];
  return orders.filter((order) => {
    if (status === 'archived') return Boolean(order.archived_at);
    if (status === 'delivered') return !order.archived_at && order.stage === 'delivered';
    if (status === 'active') return !order.archived_at && order.stage !== 'delivered' && order.stage !== 'cancelled';
    return status === 'all';
  }).filter((order) => orderMatchesSearch(order, query));
}

/** The waits for a shop to ship the list's search and filters leave: one Peek still asks for is on its way. */
export function viewShopWaits(waits: readonly ApiShopWait[], { query, status, carrier }: OrderViewOptions, name: (wait: ApiShopWait) => string): ApiShopWait[] {
  if (carrier) return [];
  return waits.filter((wait) => (status === 'all' || (status === 'active' && !wait.expired_at)) && shopWaitMatchesSearch(wait, name(wait), query));
}
