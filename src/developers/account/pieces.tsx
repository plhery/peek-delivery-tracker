import Link from 'next/link';
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import { CarrierTruck } from '../../components/CarrierMark';
import { Icon } from '../../components/Icon';
import { carrierBrand, NO_CARRIER_STYLE } from '../../lib/carrierBrand';
import { carrierInfo, isCatalogCarrier } from '../../lib/carriers';
import { PARCELS_PATH } from './paths';
import type { ListedParcel, ShopCallEntry } from '../types';
import { detail, needOf, standing } from './words';
import { useI18n } from '../../i18n';

/** The signs the rest of the site has no use for. */
const GLYPHS = {
  key: 'M14.5 9.5a5 5 0 1 1-3-4.6 5 5 0 0 1 3 4.6Zm-.6 2L21 18.5V21h-3v-2h-2v-2h-2l-1.9-1.9M8.2 9.2h.01',
  callback: 'M4 7h12a4 4 0 0 1 0 8H8m3-4-4 4 4 4',
  alert: 'M12 4 2.8 20h18.4L12 4Zm0 6v5m0 2.4v.1',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
} as const;
export function Glyph({ name }: { name: keyof typeof GLYPHS }) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={GLYPHS[name]} /></svg>;
}

/** A titled part of a page, with what acts on it beside its title. */
export function Group({ title, side, children }: { title: string; side?: ReactNode; children: ReactNode }) {
  const id = useId();
  return <section className="shop-group" aria-labelledby={id}>
    <div className="shop-group__head"><h2 id={id}>{title}</h2>{side}</div>
    {children}
  </section>;
}

export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => <div className={`shop-card ${className}`.trim()}>{children}</div>;

/** A row of a card: what it is, and what can be done with it. */
export function Line({ icon, title, about, mono = false, children }: { icon?: ReactNode; title: ReactNode; about: ReactNode; mono?: boolean; children?: ReactNode }) {
  return <div className="shop-line">
    <div className="shop-line__what">
      {icon}
      <div className="shop-two"><strong>{title}</strong><span className={mono ? 'shop-mono' : undefined}>{about}</span></div>
    </div>
    {children && <div className="shop-line__do">{children}</div>}
  </div>;
}

export const Tile = ({ children, tone = 'plain' }: { children: ReactNode; tone?: 'good' | 'bad' | 'plain' }) => <span className={`shop-tile shop-tile--${tone}`}>{children}</span>;

export function Small({ tone, ...button }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'bad' }) {
  return <button type="button" {...button} className={`shop-small${tone ? ` shop-small--${tone}` : ''}`} />;
}

/** One of a few, such as which parcels show. */
export function Segments<Key extends string>({ label, options, value, onChange }: {
  label: string; options: readonly { key: Key; label: string; disabled?: boolean }[]; value: Key | null; onChange: (key: Key) => void;
}) {
  return <div className="shop-segments" role="group" aria-label={label}>
    {options.map((option) => <button key={option.key} type="button" aria-pressed={option.key === value} disabled={option.disabled} onClick={() => onChange(option.key)}>{option.label}</button>)}
  </div>;
}

/** Copies `text`, and says so where it was pressed. */
export function CopyButton({ text, what }: { text: string; what: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch { setState('failed'); }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2_400);
  };
  return <>
    <button type="button" className="shop-copy" aria-label={`Copy ${what}`} onClick={() => void copy()}>
      <Icon name={state === 'copied' ? 'check' : 'copy'} />
      <span>{state === 'copied' ? 'Copied' : state === 'failed' ? 'Select it' : 'Copy'}</span>
    </button>
    <span role="status" className="sr-only">{state === 'copied' ? 'Copied' : state === 'failed' ? 'It couldn’t be copied. Select it instead.' : ''}</span>
  </>;
}

/** A key or a secret, whole, with the button that copies it. */
export function KeyBox({ value, what, once = false }: { value: string; what: string; once?: boolean }) {
  return <div className={`shop-key${once ? ' shop-key--once' : ''}`}><code>{value}</code><CopyButton text={value} what={what} /></div>;
}

/** What went wrong, and why, said at once. */
export function Problem({ title, children }: { title?: string; children?: ReactNode }) {
  return <div className="shop-problem" role="alert"><Glyph name="alert" /><div>{title && <strong>{title}</strong>}{children}</div></div>;
}

export const TestPill = () => <span className="shop-pill">Test</span>;

const known = (carrier: string | null | undefined) => (carrier && isCatalogCarrier(carrier) ? carrierInfo(carrier) : null);
/** A carrier's own colours, for what is drawn in them. */
export function carrierStyle(carrier: string | null | undefined): CSSProperties {
  const info = known(carrier);
  return info ? carrierBrand(info).style as CSSProperties : NO_CARRIER_STYLE;
}

export function CarrierTile({ carrier, large = false }: { carrier: string | null | undefined; large?: boolean }) {
  const info = known(carrier);
  return <span className={`shop-tile shop-tile--carrier${large ? ' shop-tile--large' : ''}`} style={carrierStyle(carrier)} aria-hidden="true">
    {info ? <CarrierTruck carrier={info} /> : <Icon name="parcel" />}
  </span>;
}

/** A parcel in a list. One whose carrier asks for something opens the question. */
export function ParcelRow({ listed, now, onAsk }: { listed: ListedParcel; now: number; onAsk: (listed: ListedParcel) => void }) {
  const { t } = useI18n();
  const { parcel } = listed;
  const need = needOf(parcel);
  const inside = <>
    <CarrierTile carrier={parcel.carrier ?? parcel.carriers[0]} />
    <span className="shop-two"><strong className={need ? 'shop-bad' : undefined}>{standing(parcel, t)}</strong><span>{detail(listed, now)}</span></span>
    {parcel.test && <TestPill />}
    <span className="shop-mono shop-parcel__reference">{parcel.reference ?? parcel.number}</span>
    <Icon name="chevron" />
  </>;
  return <li>{need
    ? <button type="button" className="shop-parcel" aria-haspopup="dialog" onClick={() => onAsk(listed)}>{inside}</button>
    : <Link className="shop-parcel" href={`${PARCELS_PATH}/${parcel.id}`} prefetch={false}>{inside}</Link>}</li>;
}

/** How the shop's server took a call: its own status, or where the call stands. */
export function CallState({ call }: { call: ShopCallEntry }) {
  const tried = call.attempts > 0;
  const [tone, said] = call.state === 'answered' ? ['good', String(call.answer ?? 'Answered')]
    : call.state === 'sending' ? ['plain', 'Calling']
      : call.state === 'waiting' && !tried ? ['plain', 'Waiting']
        : ['bad', call.answer === null ? 'No answer' : String(call.answer)];
  return <span className={`shop-status shop-status--${tone}`}>{said}</span>;
}

/** Whether a call got no answer and can be made again. One being made can't. */
export const unanswered = (call: ShopCallEntry) => call.state === 'failed' || (call.state === 'waiting' && call.attempts > 0);

/** What fills a card before its first answer, and what stands there when none came. */
export function Waiting({ error, again, rows = 3 }: { error: string | null; again: () => void; rows?: number }) {
  if (error) return <div className="shop-failed"><p role="alert">{error}</p><Small onClick={again}>Try again</Small></div>;
  return <Card><div role="status" className="shop-skeleton"><span className="sr-only">Loading</span>{Array.from({ length: rows }, (_, row) => <i key={row} aria-hidden="true" />)}</div></Card>;
}
