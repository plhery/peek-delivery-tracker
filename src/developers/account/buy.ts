import { ShopRefused } from './api';

export type Currency = 'eur' | 'usd';

/** Where buying a pack starts, for every button that sells one. Nothing takes money yet: the buttons show once packs are on sale. */
export async function buyPack(parcels: number, currency: Currency): Promise<void> {
  throw new ShopRefused(`The pack of ${parcels.toLocaleString('en-GB')} can’t be bought in ${currency === 'eur' ? 'euros' : 'dollars'} yet.`, 503);
}
