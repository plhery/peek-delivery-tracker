'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useI18n } from '../../i18n';
import { Code } from '../Code';
import type { ShopParcelPage } from '../types';
import { ShopRefused } from './api';
import { NeedDialog, StopDialog } from './dialogs';
import { JourneyCard } from './JourneyCard';
import { CALLBACKS_PATH, PARCELS_PATH } from './paths';
import { CallState, Card, CopyButton, Group, Line, Problem, Segments, Small, TestPill, Waiting } from './pieces';
import { useDoing, useReading, useShop } from './shared';
import { callsDue, callWords, dayAndTime, detail, needOf, scanWords, standing, stirring } from './words';

/** How soon a parcel's page reads it again: while its story goes on, or while a call about it is under way. */
function soon(page: ShopParcelPage | 'gone' | null, at: number): number | null {
  if (!page || page === 'gone') return null;
  if (stirring(page)) return 2_500;
  const calls = page.calls.filter((call) => call.state === 'sending' || call.state === 'waiting').map((call) => callsDue(call.nextTryAt ?? new Date(at).toISOString(), at)!);
  return calls.length ? Math.min(...calls) : null;
}

export function ParcelPage({ id }: { id: string }) {
  const { api, said, reload, setTitle, shop } = useShop();
  const { t } = useI18n();
  const router = useRouter();
  const read = useCallback(async () => {
    try { return await api.parcel(id); } catch (error) {
      if (error instanceof ShopRefused && error.status === 404) return 'gone' as const;
      throw error;
    }
  }, [api, id]);
  const { value: page, at, error, again } = useReading(read, soon, said);
  const [view, setView] = useState<'parcel' | 'json'>('parcel');
  const [asking, setAsking] = useState(false);
  const [stopping, setStopping] = useState(false);
  const sending = useDoing(said);
  const name = page && page !== 'gone' ? page.parcel.reference ?? page.parcel.number : null;
  useEffect(() => {
    setTitle(name);
    return () => setTitle(null);
  }, [name, setTitle]);

  if (!page) return <Waiting error={error} again={() => void again()} rows={5} />;
  if (page === 'gone') {
    return <div className="shop-empty"><h2>No such parcel</h2><p>Ended parcels are deleted after 30 days.</p><div><Link className="button button--secondary" href={PARCELS_PATH}>Back to the parcels</Link></div></div>;
  }
  const { parcel, calls, route, carrierName } = page;
  const need = needOf(parcel);
  const json = JSON.stringify(parcel, null, 2);
  const about = need || !parcel.scan || parcel.expected || parcel.pickup_point ? detail(page, at) : scanWords(parcel.scan);
  return <>
    {view === 'parcel'
      ? <JourneyCard large carrier={parcel.carrier ?? parcel.carriers[0] ?? null} status={parcel.status} title={standing(parcel, t)} about={about} route={route} bad={need !== null}>
        {need && <button type="button" className="button shop-button shop-ink" aria-haspopup="dialog" onClick={() => setAsking(true)}>{need === 'postcode' ? 'Give the postcode' : need === 'phone_last4' ? 'Give the digits' : 'Say which carrier'}</button>}
      </JourneyCard>
      : <div className="shop-json"><Code language="json" label="The parcel as JSON">{json}</Code><CopyButton text={json} what="the JSON" /></div>}
    <div className="shop-views"><Segments label="View" options={[{ key: 'parcel', label: 'The parcel' }, { key: 'json', label: 'The JSON' }]} value={view} onChange={setView} /></div>
    <Group title="What Peek told your server" side={shop.callback && calls.length > 0 && <Small disabled={sending.doing !== null} onClick={() => void sending.run('again', async () => { await api.callAgain({ parcel: id }); await again(); })}>{sending.doing ? 'Sending it…' : 'Send the last one again'}</Small>}>
      <Card>{calls.length
        ? calls.map((call) => <Line key={call.id} mono title={(call.type === 'parcel.updated' && call.text) || callWords(call, t)} about={call.type}><span className="shop-when">{dayAndTime(call.triedAt ?? call.createdAt, at)}</span><CallState call={call} /></Line>)
        : shop.callback ? <Line title="Nothing yet" about="Peek calls when the parcel changes." />
          : <Line title="Nothing" about="Peek doesn’t know where to call."><Link className="shop-small" href={CALLBACKS_PATH}>Say where</Link></Line>}</Card>
      {sending.error && <Problem>{sending.error}</Problem>}
    </Group>
    <div className="shop-parcel-foot">
      <p className="shop-mono">{[parcel.reference, `${carrierName ?? ''} ${parcel.number}`.trim()].filter(Boolean).join(', ')}{parcel.test && <TestPill />}</p>
      <Small tone="bad" onClick={() => setStopping(true)}>Stop following</Small>
    </div>
    {asking && need && <NeedDialog listed={page} onClose={() => setAsking(false)} onGiven={() => { void again(); void reload(); }} />}
    {stopping && <StopDialog id={id} name={name!} onClose={() => setStopping(false)} onStopped={() => { void reload(); router.replace(PARCELS_PATH); }} />}
  </>;
}
