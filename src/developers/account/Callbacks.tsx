'use client';

import Link from 'next/link';
import { useCallback, useState } from 'react';
import { Icon } from '../../components/Icon';
import { useI18n } from '../../i18n';
import type { Shop, ShopCallEntry, TrialAnswer } from '../types';
import { AddressDialog, NewSecretDialog } from './dialogs';
import { PARCELS_PATH } from './paths';
import { CallState, Card, CarrierTile, Group, KeyBox, Line, Problem, Segments, Small, unanswered, Waiting } from './pieces';
import { useDoing, useReading, useShop } from './shared';
import { callsDue, callWords, dayAndTime, dayInSentence, inSeconds, nextTime, shortTime, timeInSentence, trialWords } from './words';

export function Callbacks() {
  const { shop, api, said, reload } = useShop();
  const [failed, setFailed] = useState(false);
  const read = useCallback(() => api.calls(failed), [api, failed]);
  const { value, at, error, stale, again } = useReading(read, (last, when) => {
    const due = (last?.calls ?? []).flatMap((call) => (call.state === 'sending' ? [3_000] : call.state === 'waiting' ? [callsDue(call.nextTryAt ?? new Date(when).toISOString(), when)!] : []));
    return due.length ? Math.min(...due) : null;
  }, said);
  const send = useDoing(said);
  const { callback } = shop;
  const sendAgain = (which: { call?: string }) => void send.run(which.call ?? 'all', async () => {
    await api.callAgain(which);
    await Promise.all([again(), reload()]);
  });
  const calls = value?.calls ?? [];
  return <>
    {callback?.failingSince && <Silent callback={callback} trying={send.doing === 'all'} onTry={() => sendAgain({})} />}
    {callback ? <Address key={callback.url} callback={callback} /> : <Nowhere />}
    {send.error && <Problem>{send.error}</Problem>}
    <Group title="The last seven days" side={<Segments label="Show" options={[{ key: 'all', label: 'All' }, { key: 'failed', label: 'Failed' }]} value={failed ? 'failed' : 'all'} onChange={(key) => setFailed(key === 'failed')} />}>
      <p role="status" className="sr-only">{value && !stale && failed ? calls.length ? `${calls.length} failed` : 'None failed' : ''}</p>
      <div className={stale ? 'shop-list--stale' : undefined} aria-busy={stale}>
        {!value ? <Waiting error={error} again={() => void again()} rows={5} />
          : calls.length ? <Card><ul className="shop-rows">{calls.map((call) => <CallRow key={call.id} call={call} now={at} again={callback && unanswered(call) ? () => sendAgain({ call: call.id }) : undefined} sending={send.doing === call.id} />)}</ul></Card>
            : <p className="shop-none">{failed ? 'None failed' : 'No calls yet'}</p>}
        {value && error && <Problem>{error}</Problem>}
      </div>
    </Group>
  </>;
}

type CallbackSettings = NonNullable<Shop['callback']>;

/** The shop's server gives no answer: since when, and what Peek does about it. */
function Silent({ callback: { failingSince, nextTryAt, triesUntil }, trying, onTry }: { callback: CallbackSettings; trying: boolean; onTry: () => void }) {
  const { now } = useShop();
  return <section className="shop-banner" aria-labelledby="shop-silent">
    <div><h2 id="shop-silent">Your server hasn’t answered since {timeInSentence(failingSince!, now)}</h2>
      <p>{nextTryAt ? `Peek tries again ${nextTime(nextTryAt, now)}${triesUntil ? `, and keeps trying until ${dayInSentence(triesUntil, now)}` : ''}.` : 'Once it’s back, send it the calls it missed.'}</p></div>
    <button type="button" className="button shop-button shop-ink" disabled={trying} onClick={onTry}>{trying ? 'Trying…' : 'Try now'}</button>
  </section>;
}

function Nowhere() {
  const [asked, setAsked] = useState(false);
  return <Card>
    <Line title="Peek calls nowhere" about="Give it an address on your server, and it calls whenever a parcel changes."><Small onClick={() => setAsked(true)}>Say where</Small></Line>
    {asked && <AddressDialog url={null} onClose={() => setAsked(false)} />}
  </Card>;
}

function Address({ callback }: { callback: CallbackSettings }) {
  const { api, said, reload, now } = useShop();
  const secret = useReading(api.secret, () => null, said);
  const [shown, setShown] = useState(false);
  const [asked, setAsked] = useState<'address' | 'secret' | null>(null);
  const [trial, setTrial] = useState<TrialAnswer | null>(null);
  const { doing, error, run } = useDoing(said);
  const words = trial && trialWords(trial, callback.url);
  const value = secret.value?.secret ?? null;
  return <>
    <Card>
      <Line mono title="Peek calls" about={callback.url}>
        <Small aria-label="Change the address Peek calls" onClick={() => setAsked('address')}>Change</Small>
        <Small disabled={doing !== null} onClick={() => void run('send', async () => { setTrial(null); setTrial(await api.tryCallback()); await reload(); })}>{doing ? 'Calling…' : 'Send a test'}</Small>
      </Line>
      <Line mono title="Signed with" about={`whsec_…${value?.slice(-4) ?? ''}`}>
        <Small aria-expanded={shown} disabled={!value} onClick={() => setShown(!shown)}>{shown ? 'Hide' : 'Show'}</Small>
        <Small aria-label="Replace the signing secret" onClick={() => setAsked('secret')}>Replace</Small>
      </Line>
      {shown && value && <div className="shop-shown"><KeyBox value={value} what="the signing secret" /></div>}
      {callback.oldSecretUntil && <p className="shop-old">The secret before it signs too until {timeInSentence(callback.oldSecretUntil, now)}.</p>}
    </Card>
    {words && (trial.ok ? <div className="shop-answered" role="status"><Icon name="check" /><strong>{words.title}</strong><span>{inSeconds(trial.ms)}</span></div> : <Problem title={words.title}>{words.about}</Problem>)}
    {(error ?? secret.error) && <Problem>{error ?? secret.error}</Problem>}
    {asked === 'address' && <AddressDialog url={callback.url} onClose={() => setAsked(null)} />}
    {asked === 'secret' && <NewSecretDialog onClose={() => setAsked(null)} onMade={(made) => secret.set({ secret: made })} />}
  </>;
}

function CallRow({ call, now, again, sending }: { call: ShopCallEntry; now: number; again?: () => void; sending: boolean }) {
  const { t } = useI18n();
  const name = call.reference ?? call.number;
  const when = call.triedAt ?? call.createdAt;
  return <li className="shop-call">
    <CarrierTile carrier={call.carrier} />
    <div className="shop-call__what">
      <div><Link href={`${PARCELS_PATH}/${call.parcelId}`} prefetch={false}>{callWords(call, t)}</Link> <span className="shop-mono">{name}</span></div>
      <span className="shop-mono shop-call__type">{call.type}</span>
    </div>
    {again && <Small disabled={sending} aria-label={`Send the call about ${name} again`} onClick={again}>{sending ? 'Sending…' : 'Send again'}</Small>}
    <div className="shop-call__end"><CallState call={call} /><time dateTime={when} title={dayAndTime(when, now)}>{shortTime(when, now)}</time></div>
  </li>;
}
