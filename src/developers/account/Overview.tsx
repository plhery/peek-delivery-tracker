import Link from 'next/link';
import { useCallback, useState } from 'react';
import { SmallPip } from '../../components/Pip';
import { PackPile } from '../PackPile';
import { PACKS, type ListedParcel, type Shop, type ShopKey } from '../types';
import { MadeKeyDialog, NeedDialog, ReplaceKeyDialog, TurnOffDialog } from './dialogs';
import { CALLBACKS_PATH, HOW_TO_SEND, PACKS_PATH, PARCELS_PATH } from './paths';
import { Card, CopyButton, Glyph, Group, Line, ParcelRow, Problem, Small, Tile, Waiting } from './pieces';
import { useReading, useShop } from './shared';
import { ago, count, longDay, needAHand, parcels, shortAddress, shortened, timeInSentence } from './words';

export function Overview() {
  const { shop } = useShop();
  return <>
    <Balance />
    {shop.parcels.needs > 0 ? <NeedAHand /> : <OnTheWay />}
    <Calls />
    <Keys />
  </>;
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
/** What's left, in one line: until when, for how long at this pace, or what happens now that it's used up. */
function balanceWords({ left, low, pace, parcels: { following }, packs }: Shop): string {
  if (!left) return `New parcels are turned away.${following > 1 ? ` The ${count(following)} on their way carry on.` : following ? ' The one on its way carries on.' : ''}`;
  if (low && pace) return `${capital(pace)} at your usual pace`;
  const open = packs.filter((pack) => pack.left > 0).sort((a, b) => Date.parse(a.expiresAt) - Date.parse(b.expiresAt));
  const [first] = open;
  if (!first) return '';
  return first.left >= left ? `Good until ${longDay(first.expiresAt)}` : `${count(first.left)} of them until ${longDay(first.expiresAt)}, the rest longer`;
}

function Balance() {
  const { shop, account } = useShop();
  const newest = shop.packs.find((pack) => pack.refundedAt === null);
  // The balance's own pack, where it is one of those drawn to scale.
  const pile = PACKS.find((pack) => pack.parcels === newest?.parcels);
  const share = newest ? Math.min(100, (shop.left / newest.parcels) * 100) : 0;
  return <section className={`shop-balance${shop.left ? '' : ' shop-balance--empty'}`} aria-label="Your balance">
    <div>
      <p className="shop-balance__left"><strong>{count(shop.left)}</strong> <span>{shop.left === 1 ? 'parcel' : 'parcels'} left</span></p>
      <div className="shop-balance__bar" aria-hidden="true"><i style={{ width: `${share}%` }} /></div>
      <p>{balanceWords(shop)}</p>
      {(account.onSale || shop.low) && <Link className="button shop-button shop-ink" href={PACKS_PATH}>{account.onSale ? 'Buy a pack' : 'See the packs'}</Link>}
    </div>
    <div className="shop-balance__picture" aria-hidden="true">{pile ? <PackPile parcels={pile.parcels} side={18} /> : <SmallPip />}</div>
  </section>;
}

function NeedAHand() {
  const { api, shop, said, reload } = useShop();
  const read = useCallback(() => api.parcels({ filter: 'needs' }), [api]);
  const { value, at, error, again } = useReading(read, () => null, said);
  const [asked, setAsked] = useState<ListedParcel | null>(null);
  return <Group title={needAHand(shop.parcels.needs)} side={<Link className="shop-link" href={PARCELS_PATH}>{`See all ${count(shop.parcels.following)}`}</Link>}>
    {value ? <Card><ul className="shop-rows">{value.parcels.slice(0, 5).map((listed) => <ParcelRow key={listed.parcel.id} listed={listed} now={at} onAsk={setAsked} />)}</ul></Card>
      : <Waiting error={error} again={() => void again()} rows={Math.min(shop.parcels.needs, 5)} />}
    {asked && <NeedDialog listed={asked} onClose={() => setAsked(null)} onGiven={() => { void again(); void reload(); }} />}
  </Group>;
}

function OnTheWay() {
  const { shop: { parcels: { following, ended } } } = useShop();
  if (!following && !ended) {
    return <Group title="Parcels"><Card><Line title="None yet" about="Send one from your shop and it shows up here."><Link className="shop-small" href={HOW_TO_SEND}>How to send one</Link></Line></Card></Group>;
  }
  return <Group title="Parcels"><Card>
    <Line title={following ? `${parcels(following)} on ${following === 1 ? 'its' : 'their'} way` : 'None on its way'} about={ended ? `${count(ended)} arrived or ended in the last 30 days` : 'None needs a hand'}><Link className="shop-small" href={PARCELS_PATH}>See them</Link></Line>
  </Card></Group>;
}

function callsWords({ callback, callsToday: { made, failed } }: Shop, now: number): string {
  if (callback?.failingSince) return `No answer since ${timeInSentence(callback.failingSince, now)}`;
  if (!made) return 'No calls today';
  const calls = `${count(made)} ${made === 1 ? 'call' : 'calls'} today`;
  return failed ? `${calls}, ${count(failed)} unanswered` : made === 1 ? `${calls}, answered` : `${calls}, all answered`;
}

function Calls() {
  const { shop, now } = useShop();
  const { callback } = shop;
  const silent = Boolean(callback?.failingSince);
  return <Group title="Callbacks"><Card>{callback
    ? <Line icon={<Tile tone={silent ? 'bad' : 'good'}><Glyph name={silent ? 'alert' : 'callback'} /></Tile>} title={shortAddress(callback.url)} about={callsWords(shop, now)}>
      <Link className="shop-small" href={CALLBACKS_PATH}>See them</Link>
    </Line>
    : <Line icon={<Tile><Glyph name="callback" /></Tile>} title="Peek calls nowhere" about="Your server can hear of every change as it happens.">
      <Link className="shop-small" href={CALLBACKS_PATH}>Say where</Link>
    </Line>}</Card></Group>;
}

function KeyRow({ current, children }: { current: ShopKey; children: React.ReactNode }) {
  const { now } = useShop();
  const live = current.mode === 'live';
  return <Line mono icon={<Tile tone={live ? 'good' : 'plain'}><Glyph name="key" /></Tile>} title={live ? 'Live' : 'Test'} about={shortened(`peek_${current.mode}_`, current.hint)}>
    <span className="shop-used">{current.lastUsedAt ? `used ${ago(current.lastUsedAt, now)}` : 'never used'}</span>
    {children}
  </Line>;
}

function Keys() {
  const { shop, liveKey, api, said, reload } = useShop();
  const [asked, setAsked] = useState<{ current: ShopKey; to: 'replace' | 'off' } | null>(null);
  const live = shop.keys.filter((key) => key.mode === 'live');
  const test = shop.keys.find((key) => key.mode === 'test');
  const [making, setMaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const makeTest = async () => {
    setMaking(true);
    setError(null);
    try { await api.makeKey('test'); await reload(); } catch (reason) { setError(said(reason)); } finally { setMaking(false); }
  };
  return <Group title="Keys" side={live.length === 1 && <Small disabled={liveKey.making} onClick={liveKey.make}>{liveKey.making ? 'Making it…' : 'New key'}</Small>}>
    <Card>
      {live.map((key) => <KeyRow key={key.id} current={key}>
        {live.length > 1 ? <Small aria-label={`Turn off the live key ending in ${key.hint}`} onClick={() => setAsked({ current: key, to: 'off' })}>Turn off</Small>
          : <Small aria-label="Replace the live key" onClick={() => setAsked({ current: key, to: 'replace' })}>Replace</Small>}
      </KeyRow>)}
      {!live.length && <Line icon={<Tile><Glyph name="key" /></Tile>} title="Live" about="For real parcels"><Small disabled={liveKey.making} onClick={liveKey.make}>{liveKey.making ? 'Making it…' : 'Make one'}</Small></Line>}
      {test ? <KeyRow current={test}>
        {test.key && <CopyButton text={test.key} what="the test key" />}
        <Small aria-label="Replace the test key" onClick={() => setAsked({ current: test, to: 'replace' })}>Replace</Small>
      </KeyRow> : <Line icon={<Tile><Glyph name="key" /></Tile>} title="Test" about="For parcels that cost nothing"><Small disabled={making} onClick={() => void makeTest()}>{making ? 'Making it…' : 'Make one'}</Small></Line>}
    </Card>
    {(error ?? liveKey.error) && <Problem>{error ?? liveKey.error}</Problem>}
    {asked?.to === 'replace' && <ReplaceKeyDialog current={asked.current} onClose={() => setAsked(null)} />}
    {asked?.to === 'off' && <TurnOffDialog current={asked.current} last={live.length === 1} onClose={() => setAsked(null)} />}
    {liveKey.made && <MadeKeyDialog value={liveKey.made} onCopied={liveKey.copied} />}
  </Group>;
}
