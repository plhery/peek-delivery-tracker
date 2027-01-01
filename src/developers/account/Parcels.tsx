'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Icon } from '../../components/Icon';
import { SmallPip } from '../../components/Pip';
import type { ListedParcel } from '../types';
import type { ParcelFilter } from './api';
import { NeedDialog, TypeDialog } from './dialogs';
import { HOW_TO_SEND } from './paths';
import { Card, ParcelRow, Problem, Segments, Small, Waiting } from './pieces';
import { useDoing, useReading, useShop } from './shared';
import { parcels, stirring } from './words';

const FILTERS: readonly { key: ParcelFilter; label: string }[] = [
  { key: 'all', label: 'All' }, { key: 'moving', label: 'On the way' }, { key: 'needs', label: 'Need a hand' }, { key: 'ended', label: 'Ended' },
];
const NONE: Record<ParcelFilter, string> = { all: 'No parcels yet', moving: 'None on its way', needs: 'None needs a hand', ended: 'None ended in the last 30 days' };
interface Page { parcels: ListedParcel[]; next: string | null }

export function Parcels() {
  const { api, said, reload } = useShop();
  const [filter, setFilter] = useState<ParcelFilter>('all');
  const [typed, setTyped] = useState('');
  const [search, setSearch] = useState('');
  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(typed.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [typed]);
  const read = useCallback((): Promise<Page> => api.parcels({ filter, search }), [api, filter, search]);
  const { value, at, error, stale, again } = useReading(read, (page) => (page?.parcels.some(stirring) ? 4_000 : null), said);
  // The pages after the first, for the list they were asked for.
  const [more, setMore] = useState<Page & { of: typeof read } | null>(null);
  const later = more?.of === read ? more : null;
  const rest = useDoing(said);
  const next = later ? later.next : value?.next ?? null;
  const first = new Set(value?.parcels.map(({ parcel }) => parcel.id));
  const shown = [...(value?.parcels ?? []), ...(later?.parcels ?? []).filter(({ parcel }) => !first.has(parcel.id))];
  const [asked, setAsked] = useState<ListedParcel | null>(null);
  const [typing, setTyping] = useState(false);
  const changed = () => { setMore(null); void again(); void reload(); };
  const dialogs = <>
    {asked && <NeedDialog listed={asked} onClose={() => setAsked(null)} onGiven={changed} />}
    {typing && <TypeDialog onClose={() => setTyping(false)} onFollowed={changed} />}
  </>;

  if (value && !stale && !shown.length && filter === 'all' && !search) {
    return <><div className="shop-empty">
      <SmallPip look={[-0.7, 0.3]} blinks />
      <h2>{NONE.all}</h2>
      <p>Send one from your shop and it shows up here.</p>
      <div><Link className="button button--primary" href={HOW_TO_SEND}>How to send one</Link><button type="button" className="button button--secondary" onClick={() => setTyping(true)}>Type one in</button></div>
    </div>{dialogs}</>;
  }
  return <>
    <div className="shop-find">
      <label className="shop-search"><Icon name="search" /><input type="search" placeholder="Order or tracking number" aria-label="Order or tracking number" value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" spellCheck={false} /></label>
      <Segments label="Show" options={FILTERS} value={filter} onChange={setFilter} />
    </div>
    <p role="status" className="sr-only">{value && !stale && (search || filter !== 'all') ? shown.length ? `${parcels(shown.length)}${next ? ' and more' : ''}` : search ? 'No parcel has that number' : NONE[filter] : ''}</p>
    <div className={`shop-list${stale ? ' shop-list--stale' : ''}`} aria-busy={stale}>
      {!value ? <Waiting error={error} again={() => void again()} rows={5} />
        : shown.length ? <Card><ul className="shop-rows">{shown.map((listed) => <ParcelRow key={listed.parcel.id} listed={listed} now={at} onAsk={setAsked} />)}</ul></Card>
          : <p className="shop-none">{search ? 'No parcel has that number' : NONE[filter]}</p>}
      {value && error && <Problem>{error}</Problem>}
      {rest.error && <Problem>{rest.error}</Problem>}
      {next && !stale && <div className="shop-more"><Small disabled={rest.doing !== null} onClick={() => void rest.run('more', async () => {
        const page = await api.parcels({ filter, search, cursor: next });
        setMore({ of: read, parcels: [...(later?.parcels ?? []), ...page.parcels], next: page.next });
      })}>{rest.doing ? 'Loading…' : 'Show more'}</Small></div>}
    </div>
    <div className="shop-list__foot"><p>Ended parcels are deleted after 30 days.</p><Small onClick={() => setTyping(true)}>Type one in</Small></div>
    {dialogs}
  </>;
}
