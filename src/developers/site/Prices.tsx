import { SmallPip } from '../../components/Pip';
import { PackPile } from '../PackPile';
import { SHOP_ACCOUNT_PATH } from '../paths';
import { FREE_PARCELS, PACKS } from '../types';
import { Choice, ChoiceSwitch, When } from './Choice';
import type { Contact } from './support';
import { WriteToPeek } from './WriteToPeek';

const CURRENCIES = [{ value: 'eur', label: '€', name: 'euros' }, { value: 'usd', label: '$', name: 'dollars' }] as const;
const written = (count: number) => count.toLocaleString('en-GB');
/** What one parcel of a pack costs, in cents to one decimal. */
const each = ({ parcels, price }: { parcels: number; price: number }) => `${(price / parcels * 100).toFixed(1)} cents each`;

/** What the free parcels and the packs cost, drawn to scale: one box is fifty parcels, and Pip is the first. */
export function Prices({ contact }: { contact: Contact }) {
  const most = PACKS[PACKS.length - 1].parcels;
  return <Choice first="eur">
    <ChoiceSwitch label="Currency" options={CURRENCIES} />
    <ul className="dev-packs">
      <li>
        <div className="dev-packs__pile"><SmallPip /></div>
        <strong>Free</strong><span>{FREE_PARCELS} parcels</span><small>once</small>
        <a className="button button--primary" href={SHOP_ACCOUNT_PATH}>Get a test key</a>
      </li>
      {PACKS.map((pack) => <li key={pack.parcels}>
        <div className="dev-packs__pile"><PackPile parcels={pack.parcels} /></div>
        <strong>{CURRENCIES.map(({ value, label }) => <When key={value} is={value} inline>{label}{pack.price}</When>)}</strong>
        <span>{written(pack.parcels)} parcels</span><small>{each(pack)}</small>
      </li>)}
    </ul>
    <p className="dev-small">Prices without VAT. A pack is good for a year. More than {written(most)} parcels? <WriteToPeek className="dev-link" contact={contact} subject={`More than ${written(most)} parcels`}>Write to Peek</WriteToPeek></p>
  </Choice>;
}
