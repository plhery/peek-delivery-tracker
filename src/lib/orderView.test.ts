import { describe, expect, it } from 'vitest';
import type { ApiParcelOrder, ApiShopWait } from '../generated/apiContract';
import { viewOrders, viewShopWaits } from './orderView';
import type { ParcelStatusFilter } from './parcelView';

const order = (id: string, more: Partial<ApiParcelOrder> = {}): ApiParcelOrder => ({ id, label: id, note: null, created_at: '2026-12-04T10:00:00Z', ...more });

const KETTLE = order('Kettle', { note: 'For the office', from_shop: { id: 'amazon', name: 'Amazon' }, shop_order: '402-0000000-0000001' });
const SHOES = order('Running shoes');
const LAMP = order('Desk lamp', { from_shop: { id: null, name: 'Corner Lamps' }, stage: 'delivered' });
const SCARF = order('Scarf', { stage: 'cancelled' });
const MUG = order('Travel mug', { archived_at: '2026-12-06T10:00:00Z' });
const ORDERS = [KETTLE, SHOES, LAMP, SCARF, MUG];
const WAIT: ApiShopWait = {
  id: 'wait', platform: 'parcellab', platform_name: 'parcelLab', shop_name: 'H&M', label: 'Wool coat',
  created_at: '2026-12-05T10:00:00Z', expires_at: '2026-12-19T10:00:00Z', expired_at: null,
};

describe('the orders a search and filters leave', () => {
  it('finds an order by its name, its note, its shop or the shop’s number for it', () => {
    const found = (query: string) => viewOrders(ORDERS, { query, status: 'all' }).map(({ label }) => label);
    expect(found('')).toEqual(ORDERS.map(({ label }) => label));
    expect(found('  KETTLE ')).toEqual(['Kettle']);
    expect(found('office')).toEqual(['Kettle']);
    expect(found('amazon')).toEqual(['Kettle']);
    expect(found('corner')).toEqual(['Desk lamp']);
    expect(found('lamp')).toEqual(['Desk lamp']);
    expect(found('402-0000000-0000001')).toEqual(['Kettle']);
    expect(found('0000000 0000001')).toEqual(['Kettle']);
    expect(found('mug')).toEqual(['Travel mug']);
    expect(found('zzz')).toEqual([]);
    // Punctuation alone is no order number.
    expect(found('--')).toEqual([]);
  });

  it('leaves the orders a status stands for, and none under a carrier', () => {
    const under = (status: ParcelStatusFilter) => viewOrders(ORDERS, { query: '', status }).map(({ label }) => label);
    expect(under('active')).toEqual(['Kettle', 'Running shoes']);
    expect(under('delivered')).toEqual(['Desk lamp']);
    expect(under('archived')).toEqual(['Travel mug']);
    expect(under('attention')).toEqual([]);
    expect(under('today')).toEqual([]);
    expect(viewOrders(ORDERS, { query: '', status: 'all', carrier: 'ups' })).toEqual([]);
  });

  it('finds a wait for a shop to ship by its name, its shop or the shop’s platform', () => {
    const waits = [WAIT, { ...WAIT, id: 'over', shop_name: null, expired_at: '2026-12-19T10:00:00Z' }];
    const found = (query: string, status: ParcelStatusFilter = 'all') => viewShopWaits(waits, { query, status }, ({ label }) => label).map(({ id }) => id);
    expect(found('')).toEqual(['wait', 'over']);
    expect(found('coat')).toEqual(['wait', 'over']);
    expect(found('h&m')).toEqual(['wait']);
    expect(found('parcellab')).toEqual(['wait', 'over']);
    expect(found('zzz')).toEqual([]);
    expect(found('', 'active')).toEqual(['wait']);
    expect(found('', 'delivered')).toEqual([]);
    expect(viewShopWaits(waits, { query: '', status: 'all', carrier: 'ups' }, ({ label }) => label)).toEqual([]);
  });
});
