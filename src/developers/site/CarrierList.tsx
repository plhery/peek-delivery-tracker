'use client';

import { useDeferredValue, useId, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { contrast } from '../../brand';
import { CarrierTruck, TruckDefinitions } from '../../components/CarrierMark';
import { carrierBrand } from '../../lib/carrierBrand';
import { foundCarriers, goodToKnow, sentWith, unpackedCarriers, type ListedCarrier, type Shown } from './packedCarriers';
import { Switch } from './Switch';

/** Rows drawn at first; each "Show more" draws so many times as many. */
const FIRST_ROWS = 40;
const MORE_TIMES = 5;

const SHOWN = [{ value: 'all', label: 'All' }, { value: 'postcode', label: 'Needs a postcode' }, { value: 'limited', label: 'Not always' }] as const;

/** A carrier's own colour for its name, or its ink where that is too pale to read on the white card. */
function nameStyle(style: CSSProperties): CSSProperties {
  const colors = style as Record<string, string>;
  return contrast(colors['--carrier-brand-light']!, '#ffffff') >= 4.5 ? style : { ...style, '--carrier-brand-light': colors['--carrier-ink-light'] } as CSSProperties;
}

/** With `all`, its truck's livery comes from the file of them all, which is heavy: the first rows take each its own. */
function Row({ carrier, trucks, all }: { carrier: ListedCarrier; trucks: string; all: boolean }) {
  const { family, style } = carrierBrand(carrier);
  const note = goodToKnow(carrier);
  return <tr>
    <th scope="row"><span className="dev-carriers__name" data-family={family} style={nameStyle(style)}><CarrierTruck carrier={carrier} shared={trucks} all={all} />{carrier.name}</span></th>
    <td className="dev-carriers__id">{carrier.id}</td>
    <td>{sentWith(carrier)}</td>
    <td className="dev-carriers__note" data-limited={carrier.traits.has('limited') || undefined}>{note}</td>
  </tr>;
}

/** Every carrier the API reads, with a search over them. `packed` holds them all; the page arrives with the first drawn. */
export function CarrierList({ packed, count, icon }: { packed: string; count: string; icon: ReactNode }) {
  const carriers = useMemo(() => unpackedCarriers(packed), [packed]);
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState<Shown>('all');
  const [rows, setRows] = useState(FIRST_ROWS);
  const searched = useDeferredValue(query);
  const found = useMemo(() => foundCarriers(carriers, searched, shown), [carriers, searched, shown]);
  const trucks = useId();
  const asked = searched.trim() !== '' || shown !== 'all';
  return <>
    <div className="dev-carriers__ways">
      <label className="dev-carriers__search">{icon}<input type="search" value={query} placeholder={`Search ${count} carriers`} aria-label="Search carriers" autoComplete="off" autoCorrect="off" spellCheck={false}
        onChange={(event) => { setQuery(event.target.value); setRows(FIRST_ROWS); }} /></label>
      <Switch label="Show" options={SHOWN} value={shown} onChange={(value) => { setShown(value as Shown); setRows(FIRST_ROWS); }} />
    </div>
    <p className="sr-only" role="status">{asked ? `${found.length} ${found.length === 1 ? 'carrier' : 'carriers'}` : ''}</p>
    <div className="dev-card dev-carriers__card">
      <TruckDefinitions id={trucks} />
      {found.length ? <table className="dev-table">
        <thead><tr><th scope="col">Carrier</th><th scope="col">Id</th><th scope="col">Send</th><th scope="col">Good to know</th></tr></thead>
        <tbody>{found.slice(0, rows).map((carrier, index) => <Row key={carrier.id} carrier={carrier} trucks={trucks} all={index >= FIRST_ROWS} />)}</tbody>
      </table> : <p className="dev-carriers__none">No carrier by that name.</p>}
      {found.length > rows && <button type="button" className="button button--secondary dev-carriers__more" onClick={() => setRows(rows * MORE_TIMES)}>Show more</button>}
    </div>
  </>;
}
