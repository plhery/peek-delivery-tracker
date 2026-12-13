import type { ApiOrderStage } from '../generated/apiContract';

/** How far an order has gone, as its shop shows it (`stage`): the same for an account's orders and a guest's. */
export const ORDER_STAGES = ['ordered', 'preparing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'] as const satisfies readonly ApiOrderStage[];

export function isOrderStage(value: unknown): value is ApiOrderStage {
  return ORDER_STAGES.includes(value as ApiOrderStage);
}

/** Whether a value is a calendar day written YYYY-MM-DD, as an order's `ordered_on` is. */
export function isCalendarDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(day) && new Date(day).toISOString().slice(0, 10) === value;
}
