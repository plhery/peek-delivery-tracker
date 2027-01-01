import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useId, useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '../../components/Icon';
import { useI18n } from '../../i18n';
import { carrierChoiceSections } from '../../lib/carrierPicker';
import { carrierInfo, detectCarrierMatch } from '../../lib/carriers';
import { useSheetDialog } from '../../lib/modal';
import type { CarrierId } from '../../types';
import type { ListedParcel, ShopKey } from '../types';
import type { Given } from './api';
import { HOW_TO_ANSWER, PARCELS_PATH } from './paths';
import { CarrierTile, KeyBox, Problem } from './pieces';
import { useDoing, useShop } from './shared';
import { longDay, needOf, timeInSentence } from './words';

// Every carrier and its countries, for the one question that asks for a carrier.
const CarrierPickerSheet = dynamic(() => import('../../components/CarrierPickerSheet').then((module) => module.CarrierPickerSheet), { ssr: false });

/** What takes the keyboard after a dialog no button opened, such as a key made once its shop signed in again. */
const pageUnder = () => document.querySelector<HTMLElement>('.shop-main');

/** A question over the page. `children` are given what closes it. */
function Dialog({ title, onClose, first, held = false, children, beside }: {
  title: string; onClose: () => void;
  /** What takes the keyboard first. */
  first?: RefObject<HTMLElement | null>;
  /** Stays open whatever is pressed, as while a key that shows once is on it. */
  held?: boolean;
  children: (close: () => void) => ReactNode;
  /** What opens over it: outside, as a press in there is not one beside the dialog. */
  beside?: ReactNode;
}) {
  const id = useId();
  const [dialog, close] = useSheetDialog<HTMLDivElement>(true, onClose, first, held, held ? pageUnder : undefined);
  return createPortal(<>
    <div className="sheet-backdrop" onClick={close}>
      <div ref={dialog} className="sheet shop-dialog" role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1} onClick={(event) => event.stopPropagation()}>
        <div className="sheet__grabber" aria-hidden="true" />
        <div className="shop-dialog__head">
          <h2 id={id}>{title}</h2>
          {!held && <button type="button" className="sheet__close" onClick={close} aria-label="Close"><Icon name="close" /></button>}
        </div>
        {children(close)}
      </div>
    </div>
    {beside}
  </>, document.body);
}

const ASKED = {
  postcode: {
    label: 'Delivery postcode', placeholder: '8001', mode: 'text', code: 'postcode',
    title: (name: string) => `Where is ${name} going?`, says: (who: string) => `${who} only tells someone who knows the postcode.`, docs: 'the postcode',
  },
  phone_last4: {
    label: 'Last four digits', placeholder: '4512', mode: 'numeric', code: 'phone',
    title: (name: string) => `Whose phone is on ${name}?`, says: (who: string) => `${who} only tells someone who knows the recipient’s phone number.`, docs: 'the digits',
  },
} as const;

/** What a carrier wants before it shows a parcel: who asks, and the one thing to give. */
export function NeedDialog({ listed, onClose, onGiven }: { listed: ListedParcel; onClose: () => void; onGiven: (listed: ListedParcel) => void }) {
  const { api, said } = useShop();
  const { doing, error, run } = useDoing(said);
  const { parcel, askedBy } = listed;
  const need = needOf(parcel) ?? 'postcode';
  const name = parcel.reference ?? parcel.number;
  const field = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  const give = (given: Given, close: () => void) => run('ask', async () => {
    const after = await api.give(parcel.id, given);
    onGiven(after);
    close();
  });
  if (need === 'carrier') return <CarrierDialog listed={listed} name={name} doing={doing !== null} error={error} give={give} onClose={onClose} />;
  const asked = ASKED[need];
  const who = askedBy ?? 'The carrier';
  return <Dialog title={asked.title(name)} onClose={onClose} first={field}>{(close) => <form className="shop-form" noValidate onSubmit={(event: FormEvent) => {
    event.preventDefault();
    if (!value.trim()) { field.current?.focus(); return; }
    void give(need === 'postcode' ? { postcode: value } : { phone_last4: value }, close);
  }}>
    <div className="shop-asker"><CarrierTile carrier={parcel.carrier ?? parcel.carriers[0]} large /><p>{asked.says(who)}</p></div>
    <label className="shop-field">{asked.label}
      <input ref={field} value={value} onChange={(event) => setValue(event.target.value)} placeholder={asked.placeholder} inputMode={asked.mode} autoComplete="off" maxLength={16} aria-invalid={error ? true : undefined} />
    </label>
    {error && <Problem>{error}</Problem>}
    <button type="submit" className="button button--primary" disabled={doing !== null}>{doing ? `Asking ${who}…` : `Ask ${who}`}</button>
    <p className="shop-dialog__foot">Your server can answer this too: <Link href={HOW_TO_ANSWER}>send the number again with {asked.docs}</Link>.</p>
    <ToParcel id={parcel.id} />
  </form>}</Dialog>;
}

/** The parcel's own page, from a list whose row opens the question instead. */
function ToParcel({ id }: { id: string }) {
  if (usePathname() === `${PARCELS_PATH}/${id}`) return null;
  return <p className="shop-dialog__foot"><Link href={`${PARCELS_PATH}/${id}`} prefetch={false}>See the parcel</Link></p>;
}

function CarrierDialog({ listed: { parcel }, name, doing, error, give, onClose }: {
  listed: ListedParcel; name: string; doing: boolean; error: string | null; give: (given: Given, close: () => void) => Promise<void>; onClose: () => void;
}) {
  const { t } = useI18n();
  const [carrier, setCarrier] = useState<CarrierId | null>(null);
  const [picking, setPicking] = useState(false);
  const chooser = useRef<HTMLButtonElement>(null);
  const chosen = carrier && carrierInfo(carrier);
  const sections = carrierChoiceSections({ detection: detectCarrierMatch(parcel.number), check: { status: 'idle' }, t });
  return <Dialog title={`Who has ${name}?`} onClose={onClose} first={chooser} beside={picking && <CarrierPickerSheet selected={carrier ?? 'unknown'} sections={sections}
    onClose={() => setPicking(false)} onSelect={(choice) => { if (choice !== 'auto') setCarrier(choice); setPicking(false); }} />}>{(close) => <div className="shop-form">
    <div className="shop-asker"><CarrierTile carrier={null} large /><p>No carrier Peek asked knows <span className="shop-mono">{parcel.number}</span>.</p></div>
    <div className="shop-field"><span id={`carrier-of-${parcel.id}`}>Carrier</span>
      <button ref={chooser} type="button" className="shop-chooser" aria-haspopup="dialog" aria-describedby={`carrier-of-${parcel.id}`} onClick={() => setPicking(true)}>
        {chosen && <CarrierTile carrier={chosen.id} />}<span>{chosen ? chosen.name : 'Choose it'}</span><Icon name="chevron" />
      </button>
    </div>
    {error && <Problem>{error}</Problem>}
    <button type="button" className="button button--primary" disabled={doing || !carrier} onClick={() => carrier && void give({ carrier }, close)}>
      {!chosen ? 'Ask the carrier' : doing ? `Asking ${chosen.name}…` : `Ask ${chosen.name}`}
    </button>
    <p className="shop-dialog__foot">Your server can answer this too: <Link href={HOW_TO_ANSWER}>send the number again with the carrier</Link>.</p>
    <ToParcel id={parcel.id} />
  </div>}</Dialog>;
}

/** Replacing a key: a second live one beside the first, or the first turned off at once when someone else has it. */
export function ReplaceKeyDialog({ current, onClose }: { current: ShopKey; onClose: () => void }) {
  const { api, said, reload, liveKey } = useShop();
  const { doing, error, run } = useDoing(said);
  const [off, setOff] = useState(false);
  const live = current.mode === 'live';
  const make = (close: () => void) => (live
    ? () => { close(); liveKey.make(); }
    : () => void run('make', async () => { await api.makeKey('test'); await reload(); close(); }));
  const title = off ? 'That key is off' : `Replace the ${current.mode} key?`;
  return <Dialog title={title} onClose={onClose}>{(close) => <div className="shop-form">
    <p className="shop-dialog__text" aria-live="polite">{off ? 'Nobody gets in with it now, your shop included, until it has a new one.'
      : live ? 'Peek makes a second one. Both work until you turn the old one off, so your shop never stops.'
        : 'The old one stops working at once.'}</p>
    {error && <Problem>{error}</Problem>}
    <div className="shop-form__buttons">
      <button type="button" className="button button--primary" disabled={doing !== null} onClick={make(close)}>{doing === 'make' ? 'Making it…' : 'Make the new key'}</button>
      {live && !off && <button type="button" className="button shop-danger" disabled={doing !== null} onClick={() => void run('off', async () => {
        await api.turnOff(current.id);
        setOff(true);
        await reload();
      })}>{doing === 'off' ? 'Turning it off…' : 'Someone has my key. Turn it off now'}</button>}
    </div>
  </div>}</Dialog>;
}

/** The old key, or either of two, turned off for good. */
export function TurnOffDialog({ current, last, onClose }: { current: ShopKey; last: boolean; onClose: () => void }) {
  const { api, said, reload, now } = useShop();
  const { doing, error, run } = useDoing(said);
  return <Dialog title={`Turn off …${current.hint}?`} onClose={onClose}>{(close) => <div className="shop-form">
    <p className="shop-dialog__text">{current.lastUsedAt ? `Your shop used it last at ${timeInSentence(current.lastUsedAt, now)}.` : 'Your shop never used it.'}{last ? ' It’s the only live one.' : ' The other one goes on working.'}</p>
    {error && <Problem>{error}</Problem>}
    <button type="button" className="button shop-danger" disabled={doing !== null} onClick={() => void run('off', async () => {
      await api.turnOff(current.id);
      await reload();
      close();
    })}>{doing ? 'Turning it off…' : 'Turn it off'}</button>
  </div>}</Dialog>;
}

/** A live key just made, the one time it shows. */
export function MadeKeyDialog({ value, onCopied }: { value: string; onCopied: () => void }) {
  return <Dialog title="Your new live key" onClose={onCopied} held>{() => <div className="shop-form">
    <KeyBox value={value} what="the live key" once />
    <p className="shop-dialog__text">Copy it now: Peek shows it once.</p>
    <button type="button" className="button button--primary" onClick={onCopied}>I’ve copied it</button>
  </div>}</Dialog>;
}

/** A parcel typed in by hand, as the shop's server would send it. */
export function TypeDialog({ onClose, onFollowed }: { onClose: () => void; onFollowed: (listed: ListedParcel) => void }) {
  const { api, said, reload } = useShop();
  const { doing, error, run } = useDoing(said);
  const field = useRef<HTMLInputElement>(null);
  const [number, setNumber] = useState('');
  const [reference, setReference] = useState('');
  return <Dialog title="Which parcel?" onClose={onClose} first={field}>{(close) => <form className="shop-form" noValidate onSubmit={(event) => {
    event.preventDefault();
    if (!number.trim()) { field.current?.focus(); return; }
    void run('follow', async () => {
      const listed = await api.follow({ number: number.trim(), ...(reference.trim() ? { reference: reference.trim() } : {}) });
      await reload();
      onFollowed(listed);
      close();
    });
  }}>
    <label className="shop-field">Tracking number
      <input ref={field} className="shop-mono" value={number} onChange={(event) => setNumber(event.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={80} aria-invalid={error ? true : undefined} />
    </label>
    <label className="shop-field">Your order number, if you like
      <input className="shop-mono" value={reference} onChange={(event) => setReference(event.target.value)} autoComplete="off" spellCheck={false} maxLength={200} />
    </label>
    {error && <Problem>{error}</Problem>}
    <button type="submit" className="button button--primary" disabled={doing !== null}>{doing ? 'Asking…' : 'Follow it'}</button>
  </form>}</Dialog>;
}

export function StopDialog({ name, id, onClose, onStopped }: { name: string; id: string; onClose: () => void; onStopped: () => void }) {
  const { api, said } = useShop();
  const { doing, error, run } = useDoing(said);
  return <Dialog title={`Stop following ${name}?`} onClose={onClose}>{(close) => <div className="shop-form">
    <p className="shop-dialog__text">Peek deletes it and calls about it no more.</p>
    {error && <Problem>{error}</Problem>}
    <div className="shop-form__buttons">
      <button type="button" className="button shop-danger" disabled={doing !== null} onClick={() => void run('stop', async () => { await api.stop(id); onStopped(); })}>{doing ? 'Stopping…' : 'Stop following'}</button>
      <button type="button" className="button button--secondary" disabled={doing !== null} onClick={close}>Keep it</button>
    </div>
  </div>}</Dialog>;
}

/** Where Peek calls, written anew, or nowhere. */
export function AddressDialog({ url, onClose }: { url: string | null; onClose: () => void }) {
  const { api, said, reload } = useShop();
  const { doing, error, run } = useDoing(said);
  const field = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(url ?? '');
  const keep = (to: string | null, close: () => void) => run(to === null ? 'none' : 'keep', async () => {
    await api.setCallback(to);
    await reload();
    close();
  });
  return <Dialog title="Where should Peek call?" onClose={onClose} first={field}>{(close) => <form className="shop-form" noValidate onSubmit={(event) => {
    event.preventDefault();
    if (!value.trim()) { field.current?.focus(); return; }
    if (value.trim() === url) close();
    else void keep(value.trim(), close);
  }}>
    <label className="shop-field">Callback address
      <input ref={field} type="url" className="shop-mono" value={value} onChange={(event) => setValue(event.target.value)} placeholder="https://" autoComplete="off" spellCheck={false} aria-invalid={error ? true : undefined} />
    </label>
    {error && <Problem>{error}</Problem>}
    <div className="shop-form__buttons">
      <button type="submit" className="button button--primary" disabled={doing !== null}>{doing === 'keep' ? 'Keeping it…' : 'Call there'}</button>
      {url && <button type="button" className="button button--secondary" disabled={doing !== null} onClick={() => void keep(null, close)}>{doing === 'none' ? 'Stopping…' : 'Don’t call at all'}</button>}
    </div>
  </form>}</Dialog>;
}

/** A new signing secret: the old one signs beside it for a day. */
export function NewSecretDialog({ onClose, onMade }: { onClose: () => void; onMade: (secret: string) => void }) {
  const { api, said, reload } = useShop();
  const { doing, error, run } = useDoing(said);
  const [made, setMade] = useState<{ secret: string; until: string | null } | null>(null);
  return <Dialog title={made ? 'The new secret' : 'Replace the signing secret?'} onClose={onClose}>{(close) => <div className="shop-form">
    {made && <KeyBox value={made.secret} what="the signing secret" />}
    <p className="shop-dialog__text" aria-live="polite">{made ? `Calls carry both signatures until ${made.until ? longDay(made.until) : 'tomorrow'}.` : 'Calls carry both signatures for a day, so your server has time to change.'}</p>
    {error && <Problem>{error}</Problem>}
    {made ? <button type="button" className="button button--primary" onClick={close}>Done</button>
      : <button type="button" className="button button--primary" disabled={doing !== null} onClick={() => void run('make', async () => {
        const { secret, oldSecretUntil } = await api.newSecret();
        if (secret) { setMade({ secret, until: oldSecretUntil }); onMade(secret); }
        await reload();
      })}>{doing ? 'Making it…' : 'Make the new secret'}</button>}
  </div>}</Dialog>;
}
