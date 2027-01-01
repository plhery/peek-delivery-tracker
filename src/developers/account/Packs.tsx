'use client';

import { useState } from 'react';
import { SmallPip } from '../../components/Pip';
import { PackPile } from '../PackPile';
import { FREE_PARCELS, PACKS, type ShopPack } from '../types';
import { buyPack, type Currency } from './buy';
import { WRITE_TO, writeTo } from './paths';
import { Card, Group, Line, Problem, Segments } from './pieces';
import { useDoing, useShop } from './shared';
import { count, longDay, parcels } from './words';

const SIGNS: Record<Currency, string> = { eur: '€', usd: '$' };
const each = (price: number, amount: number) => `${((price * 100) / amount).toFixed(1)} cents each`;

/** What a pack cost, as its row says it. */
function priceOf({ source, priceCents, currency, refundedAt }: ShopPack): string {
  if (refundedAt) return 'Refunded';
  if (source === 'purchase' && priceCents !== null) return `${SIGNS[currency ?? 'eur']}${(priceCents / 100).toFixed(priceCents % 100 ? 2 : 0)}`;
  return source === 'free' ? 'Free' : 'From Peek';
}

export function Packs() {
  const { shop, account: { onSale }, said } = useShop();
  const [currency, setCurrency] = useState<Currency>('eur');
  const { doing, error, run } = useDoing(said);
  return <>
    <div className="shop-packs__head">
      <p className="shop-packs__left"><strong>{count(shop.left)}</strong> <span>{shop.left === 1 ? 'parcel' : 'parcels'} left</span></p>
      <Segments label="Currency" options={[{ key: 'eur', label: '€' }, { key: 'usd', label: '$' }]} value={currency} onChange={setCurrency} />
    </div>
    <ul className="shop-packs">
      <li><div className="shop-packs__pile"><SmallPip /></div><strong>Free</strong><span>{parcels(FREE_PARCELS)}</span><small>once</small></li>
      {PACKS.map((pack) => <li key={pack.parcels}>
        <div className="shop-packs__pile"><PackPile parcels={pack.parcels} side={14} /></div>
        <strong>{SIGNS[currency]}{pack.price}</strong><span>{parcels(pack.parcels)}</span><small>{each(pack.price, pack.parcels)}</small>
        {onSale && <button type="button" className="button button--secondary shop-button" disabled={doing !== null} onClick={() => void run(String(pack.parcels), () => buyPack(pack.parcels, currency))}>Buy {count(pack.parcels)}</button>}
      </li>)}
    </ul>
    {error && <Problem>{error}</Problem>}
    <p className="shop-packs__foot">{onSale ? 'Prices without VAT. A new pack adds to what’s left.'
      : <>Packs go on sale soon. Need one before? Write to <a className="shop-link" href={writeTo('A pack for my shop')}>{WRITE_TO}</a>.</>}</p>
    <Group title="Your packs"><Card>{shop.packs.map((pack) => <Line key={pack.id} title={parcels(pack.parcels)} about={longDay(pack.createdAt)}><span className="shop-price">{priceOf(pack)}</span></Line>)}</Card></Group>
  </>;
}
