import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode, type Ref } from 'react';
import { Icon } from '../../components/Icon';
import { SmallPip } from '../../components/Pip';
import { useI18n } from '../../i18n';
import { Code } from '../Code';
import { FREE_PARCELS, type ShopParcelPage, type TrialAnswer } from '../types';
import { JourneyCard } from './JourneyCard';
import { CopyButton, KeyBox, Problem, Segments, Small } from './pieces';
import { useDoing, useReading, useShop } from './shared';
import { inSeconds, scanWords, shortAddress, standing, trialWords } from './words';

const TEST_NUMBER = 'PEEK-TEST-JOURNEY';
/** The test parcel's story, as its four scans tell it. */
const STEPS = ['Collected', 'Through customs', 'Out for delivery', 'Delivered'] as const;

type State = 'done' | 'now' | 'later';
function Step({ step, state, title, note, heading, children }: { step: number; state: State; title: string; note?: string; heading?: Ref<HTMLHeadingElement>; children?: ReactNode }) {
  return <li className={`shop-step shop-step--${state}`} aria-current={state === 'now' ? 'step' : undefined}>
    <span className="shop-step__ball" aria-hidden="true">{state === 'done' ? <Icon name="check" /> : step}</span>
    <div className="shop-step__body">
      <div className="shop-step__head"><h2 ref={heading} tabIndex={heading ? -1 : undefined}>{title}{state === 'done' && <span className="sr-only">, done</span>}</h2>{note && <span>{note}</span>}</div>
      {children}
    </div>
  </li>;
}

/**
 * From a test key to a live one, in four steps on one page. What is done is read from the shop and from this browser's
 * note, so that it goes on where it was left.
 */
export function SetUp() {
  const { shop, said, api, reload, liveKey, setUp: { note, change } } = useShop();
  const step = note.calls ? 4 : note.seen || shop.callback ? 3 : 2;
  const journey = useJourney();
  const arrived = journey.page?.route.at(-1);
  const test = shop.keys.find((key) => key.mode === 'test');
  const { doing, error, run } = useDoing(said);

  // What follows a button that is gone takes the keyboard from it: the next step, then the live key.
  const heading = useRef<HTMLHeadingElement>(null);
  const open = step === 4 && liveKey.made ? 'live key' : step;
  const before = useRef(open);
  useEffect(() => {
    if (before.current !== open) heading.current?.focus();
    before.current = open;
  }, [open]);

  return <ol className="shop-steps">
    <Step step={1} state="done" title="Your test key">{test?.key
      ? <KeyBox value={test.key} what="the test key" />
      : <><Small disabled={doing !== null} onClick={() => void run('key', async () => { await api.makeKey('test'); await reload(); })}>Make one</Small>{error && <Problem>{error}</Problem>}</>}</Step>
    {step === 2
      ? <Step step={2} state="now" title={arrived ? 'There it is' : 'Send a test parcel'} heading={heading}>
        {journey.page && arrived ? <Journey page={journey.page} /> : <SendOne testKey={test?.key ?? 'peek_test_…'} journey={journey} onSent={() => heading.current?.focus()} />}
      </Step>
      : <Step step={2} state="done" title="Send a test parcel" note={arrived?.status === 'delivered' ? `Delivered in ${arrived.place.name}` : undefined} />}
    {step === 3 ? <Step step={3} state="now" title="Where should Peek call?" heading={heading}><Callback /></Step>
      : step < 3 ? <Step step={3} state="later" title="Say where Peek should call" />
        : <Step step={3} state="done" title={shop.callback ? 'Where Peek calls' : 'You ask Peek'} note={shop.callback ? shortAddress(shop.callback.url) : undefined} />}
    {step === 4 ? <Step step={4} state="now" title={liveKey.made ? 'Your live key' : 'Ready for real parcels?'} heading={heading}><GoLive onLater={() => change({ later: true })} /></Step>
      : <Step step={4} state="later" title="Go live" />}
  </ol>;
}

interface JourneyReading { page: ShopParcelPage | null; error: string | null; again: () => Promise<void> }
/** The test parcel, as the server has it: looked for until it comes, then followed to its door. */
function useJourney(): JourneyReading {
  const { api, said } = useShop();
  const [opened] = useState(() => Date.now());
  const read = useCallback(async () => {
    const { parcels } = await api.parcels({ search: TEST_NUMBER });
    const sent = parcels.find(({ parcel }) => parcel.number === TEST_NUMBER);
    return { page: sent ? await api.parcel(sent.parcel.id) : null };
  }, [api]);
  // A page left open all day asks less and less often.
  const { value, error, again } = useReading(read, (last, at) => (last?.page?.parcel.ended ? null : at - opened > 600_000 ? 20_000 : 2_500), said);
  return { page: value?.page ?? null, error, again };
}

function SendOne({ testKey, journey, onSent }: { testKey: string; journey: JourneyReading; onSent: () => void }) {
  const { api, account, said } = useShop();
  const { doing, error, run } = useDoing(said);
  const sent = journey.page !== null;
  const command = `curl ${account.apiUrl}/parcels \\\n  -H "Authorization: Bearer ${testKey}" \\\n  --json '{ "number": "${TEST_NUMBER}" }'`;
  return <>
    <p>Paste this in a terminal. The parcel goes from Hamburg to Zürich in a minute.</p>
    <div className="shop-terminal"><Code language="shell" label="The command that sends a test parcel" wrap>{command}</Code><CopyButton text={command} what="the command" /></div>
    {(error ?? journey.error) && <Problem>{error ?? journey.error}</Problem>}
    <div className="shop-step__foot">
      <div role="status" className="shop-waiting"><SmallPip look={[-0.9, 0.1]} blinks /><span>{sent ? 'It’s on its way' : 'Peek is waiting for it'}<i aria-hidden="true">…</i></span></div>
      {!sent && <Small disabled={doing !== null} onClick={() => void run('send', async () => {
        await api.follow({ number: TEST_NUMBER, reference: 'order-1042' });
        await journey.again();
        onSent();
      })}>{doing ? 'Sending it…' : 'Send it for me'}</Small>}
    </div>
  </>;
}

/** The parcel as it moves: each step can be looked at again once it is there. */
function Journey({ page: { parcel, route } }: { page: ShopParcelPage }) {
  const { t } = useI18n();
  const { setUp: { change } } = useShop();
  const newest = route.length - 1;
  const [picked, setPicked] = useState<number | null>(null);
  const at = Math.min(picked ?? newest, newest);
  const scan = route[at]!;
  return <>
    <JourneyCard carrier={parcel.carrier} status={scan.status} title={standing({ status: scan.status, needs: [], ended: null }, t)} about={scanWords({ text: scan.text, place: scan.place.name })}
      route={route.slice(0, at + 1)} whole={route} />
    <div className="shop-step__foot">
      <Segments label="Steps of its way" value={String(at)} onChange={(key) => setPicked(Number(key) === newest ? null : Number(key))}
        options={STEPS.map((label, index) => ({ key: String(index), label, disabled: index > newest }))} />
      <button type="button" className="button button--primary shop-button" onClick={() => change({ seen: true })}>Next</button>
    </div>
  </>;
}

function Callback() {
  const { api, shop, said, reload, setUp: { change } } = useShop();
  const known = shop.callback;
  const field = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(known?.url ?? '');
  const [trial, setTrial] = useState<{ url: string; answer: TrialAnswer } | null>(null);
  const { doing, error, run, clear } = useDoing(said);
  const tried = trial?.url === url ? trial.answer : null;
  const answered = tried ? tried.ok : known?.url === url && known.answeredAt !== null;
  const wrong = tried && !tried.ok ? trialWords(tried, url) : null;
  const secret = useReading(answered ? api.secret : null, () => null, said);

  const send = (event: FormEvent) => {
    event.preventDefault();
    const address = url.trim();
    if (!address) { field.current?.focus(); return; }
    void run('send', async () => {
      const kept = address === known?.url ? address : (await api.setCallback(address)).url ?? address;
      setUrl(kept);
      setTrial({ url: kept, answer: await api.tryCallback() });
      await reload();
    });
  };
  // An address that never answered would only be called in vain.
  const ask = () => void run('ask', async () => {
    if (known && !known.answeredAt) { await api.setCallback(null); await reload(); }
    change({ calls: 'asks' });
  });

  return <>
    <p>An address on your server. Peek calls it whenever a parcel changes.</p>
    <form className="shop-address" noValidate onSubmit={send}>
      <label><span className="sr-only">Callback address</span>
        <input ref={field} type="url" className="shop-mono" value={url} onChange={(event) => { setUrl(event.target.value); clear(); }} placeholder="https://" autoComplete="off" spellCheck={false} aria-invalid={wrong || error ? true : undefined} />
      </label>
      <button type="submit" className={`button ${answered ? 'button--secondary' : 'button--primary'} shop-button--tall`} disabled={doing !== null}>{doing === 'send' ? 'Calling…' : answered ? 'Send another' : 'Send a test'}</button>
    </form>
    {wrong && <Problem title={wrong.title}>{wrong.about}</Problem>}
    {error && <Problem>{error}</Problem>}
    {answered ? <>
      {tried && <div className="shop-answered" role="status"><Icon name="check" /><strong>{trialWords(tried, url).title}</strong><span>{inSeconds(tried.ms)}</span></div>}
      {secret.value?.secret && <div className="shop-secret"><span>The secret each call is signed with</span><KeyBox value={secret.value.secret} what="the signing secret" /></div>}
      {secret.error && <Problem>{secret.error}</Problem>}
      <div className="shop-step__foot shop-step__foot--end"><button type="button" className="button button--primary shop-button" onClick={() => change({ calls: 'called' })}>Next</button></div>
    </> : <div className="shop-step__skip"><button type="button" className="shop-link shop-link--soft" disabled={doing !== null} onClick={ask}>I’d rather ask Peek myself</button></div>}
  </>;
}

function GoLive({ onLater }: { onLater: () => void }) {
  const { liveKey } = useShop();
  if (liveKey.made) return <>
    <KeyBox value={liveKey.made} what="the live key" once />
    <p className="shop-step__strong">Copy it now: Peek shows it once. Put it where your test key was, and real parcels start to count.</p>
    <div><button type="button" className="button button--primary" onClick={liveKey.copied}>I’ve copied it</button></div>
  </>;
  return <div className="shop-live">
    <SmallPip />
    <div>
      <p className="shop-step__strong">Your first {FREE_PARCELS} are free. Peek asks for nothing until they’re used.</p>
      {liveKey.error && <Problem>{liveKey.error}</Problem>}
      <div className="shop-live__buttons">
        <button type="button" className="button button--primary" disabled={liveKey.making} onClick={liveKey.make}>{liveKey.making ? 'Making it…' : 'Make a live key'}</button>
        <button type="button" className="shop-link shop-link--soft" onClick={onLater}>Look around first</button>
      </div>
    </div>
  </div>;
}
