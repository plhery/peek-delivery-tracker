'use client';

import { useEffect, useRef, type FormEvent, type KeyboardEvent } from 'react';
import { trackAction } from '../lib/analytics';
import { carrierHandoffLanding, writeCarrierHandoff } from '../lib/carrierHandoff';
import { fetchLandingAhead } from '../lib/landingAhead';
import type { Locale } from '../lib/locale';
import { openingWorks } from '../lib/openingTimes';
import { CarrierSwatch } from './CarrierIndex';

/**
 * The tracker on a carrier's page: what is typed here is looked up on the
 * landing in the page's language, at the landing's own address (at `/`,
 * someone signed in sees their deliveries), which asks the page's carrier
 * first about the number. What is typed never goes into an
 * address: the field has no name, so without a script the form opens the
 * landing alone; with one, the text waits for the landing in this tab's
 * session storage, noted by `CARRIER_HANDOFF_BOOTSTRAP` until the page is live.
 */
export function CarrierTracker({ locale, carrier, color, label, placeholder, action, note }: {
  locale: Locale;
  /** The page's carrier, handed to the landing with the text as a hint. */
  carrier: string;
  /** The carrier's colour, beside its name. */
  color: string;
  label: string;
  placeholder: string;
  action: string;
  /** That Peek is not the carrier, under the field. */
  note: string;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  const landing = carrierHandoffLanding(locale);

  // Someone who was in the field before the page came alive is about to track something too.
  useEffect(() => { if (document.activeElement === field.current) fetchLandingAhead(landing, locale); }, [landing, locale]);

  // How long the page took to work is measured for some openings.
  useEffect(() => openingWorks('carrier'), []);

  function track(event: FormEvent) {
    event.preventDefault();
    const text = field.current?.value.trim();
    if (!text) {
      field.current?.focus();
      return;
    }
    // Counted here, before the page goes: the landing's own lookup counts `parcel-lookup`.
    trackAction('carrier-page-lookup');
    writeCarrierHandoff(text, Date.now(), { carrier });
    window.location.assign(landing);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter tracks, as on the landing; a new line in a pasted message takes Shift. The Enter that picks an
    // input method's candidate is not one: Safari sends it after the composition ended, with key code 229.
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  return <form className="carrier-tracker" action={landing} method="get" noValidate onSubmit={track} data-handoff={carrier}>
    <label className="field__label" htmlFor="carrier-tracking"><CarrierSwatch color={color} />{label}</label>
    <div className="carrier-tracker__row">
      {/* A message pasted whole keeps its lines, as in the landing's own field. */}
      <textarea ref={field} id="carrier-tracking" className="field__input" rows={1} placeholder={placeholder}
        autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} enterKeyHint="go"
        aria-describedby="carrier-tracking-note" onFocus={() => fetchLandingAhead(landing, locale)} onKeyDown={onKeyDown} />
      <button className="button button--primary" type="submit">{action}</button>
    </div>
    <p className="carrier-tracker__note" id="carrier-tracking-note">{note}</p>
  </form>;
}
