import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { trackAction, type CarrierAskSpot } from '../lib/analytics';
import { noteCarrierPick } from '../lib/carrierAsk';
import { addressForm, carrierInfo, carrierRequirements } from '../lib/carriers';
import type { CarrierId, CarrierQuestion as Question } from '../types';
import { CarrierTruck } from './CarrierMark';
import { Icon } from './Icon';

const CarrierPickerSheet = lazy(() => import('./CarrierPickerSheet').then((module) => ({ default: module.CarrierPickerSheet })));

const SPOTS: readonly CarrierAskSpot[] = ['first', 'second', 'third'];

/** Whether the carrier can't be asked about the number before the reader gives a postcode, a house number, phone digits or a link. */
function needsInput(carrier: CarrierId, number: string): boolean {
  return carrierRequirements(carrier, number).some(({ optional }) => !optional) || addressForm(carrier, number, undefined, {}) !== null;
}

/**
 * "Do you know who delivers it?", for a parcel no carrier was found for: the carriers its number fits, likeliest first,
 * without a word on which one it is, then any other. The one tapped is asked at once; one that needs a postcode opens
 * its field instead. A name several companies share opens the list of them first.
 */
export function CarrierQuestion({ question, early = false, note, parcelId, trackingNumber, used = [], inputFor, onAsk, onInput }: {
  question: Question;
  /** The parcel's first check still runs: it may find the carrier, which takes the question away. */
  early?: boolean;
  /** What to do about the number, above the question, where the page doesn't say it already. */
  note?: string;
  /** The parcel's own id, or its link's, which the tap is noted under. */
  parcelId: string;
  trackingNumber: string;
  /** The carriers of the reader's latest parcels, offered first behind "Another carrier". */
  used?: readonly CarrierId[];
  /** The carrier among them that finds the number only with an input it takes as optional, such as J&T China's phone digits. */
  inputFor?: CarrierId;
  /** Files the parcel under the carrier, which is asked at once. It rejects with the words to show. */
  onAsk: (carrier: CarrierId) => Promise<void>;
  /** Opens the field the carrier needs. */
  onInput: (carrier: CarrierId) => void;
}) {
  const { t, locale } = useI18n();
  const title = useId();
  const { kind, choices } = question;
  const told = early ? `early-${kind}` as const : kind;
  const [picking, setPicking] = useState<{ spot: CarrierAskSpot; name?: string; carriers: readonly CarrierId[] } | null>(null);
  const [asking, setAsking] = useState<{ carrier: CarrierId; spot: CarrierAskSpot } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => { live.current = false; };
  }, []);
  useEffect(() => { trackAction('parcel-carrier-ask-shown', undefined, undefined, told); }, [told, parcelId]);

  async function ask(carrier: CarrierId, spot: CarrierAskSpot) {
    noteCarrierPick(parcelId, [carrier], spot, told);
    if (carrier === inputFor || needsInput(carrier, trackingNumber)) return onInput(carrier);
    setError(null);
    setAsking({ carrier, spot });
    try {
      await onAsk(carrier);
    } catch (reason) {
      if (live.current) setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      if (live.current) setAsking(null);
    }
  }

  function tap(spot: CarrierAskSpot, carriers: readonly CarrierId[], name?: string) {
    trackAction('parcel-carrier-ask-pick', undefined, spot, told);
    if (carriers.length === 1) void ask(carriers[0]!, spot);
    else setPicking({ spot, carriers, ...(name ? { name } : {}) });
  }

  const sections = picking ? [
    ...(picking.carriers.length ? [{ key: 'fits', title: picking.name ?? t('picker.section.fits'), carriers: picking.carriers }] : []),
    ...(!picking.name && used.length ? [{ key: 'used', title: t('picker.section.used'), carriers: used }] : []),
  ] : [];

  return <section className="carrier-question" aria-labelledby={title}>
    {note && <p className="carrier-question__note">{note}</p>}
    <p id={title} className="carrier-question__title">{t('link.ask.question')}</p>
    {kind === 'none'
      ? <button type="button" className="button button--primary carrier-question__only" disabled={!!asking} onClick={() => tap('other', [])}>
        {asking ? t('link.postcode.checking', { carrier: carrierInfo(asking.carrier, locale).name }) : t('link.chooseCarrier')}</button>
      : <div className="carrier-question__choices">
        {choices.map(({ name, carriers }, index) => {
          const carrier = carrierInfo(carriers[0]!, locale);
          const spot = SPOTS[index]!;
          return <button type="button" key={carrier.id} className="carrier-question__choice" disabled={!!asking} onClick={() => tap(spot, carriers, name)}>
            <CarrierTruck carrier={carrier} />
            <span>{asking?.spot === spot ? t('link.postcode.checking', { carrier: carrierInfo(asking.carrier, locale).name }) : name ?? carrier.name}</span>
          </button>;
        })}
        <button type="button" className="carrier-question__choice" disabled={!!asking} onClick={() => tap('other', [])}>
          <Icon name="search" />
          <span>{asking?.spot === 'other' ? t('link.postcode.checking', { carrier: carrierInfo(asking.carrier, locale).name }) : t('link.ask.other')}</span>
        </button>
      </div>}
    {error && <p className="carrier-question__error" role="alert">{error}</p>}
    {picking && <Suspense fallback={null}>
      <CarrierPickerSheet selected="unknown" sections={sections} onClose={() => setPicking(null)} onSelect={(choice) => {
        const { spot } = picking;
        setPicking(null);
        if (choice !== 'auto') void ask(choice, spot);
      }} />
    </Suspense>}
  </section>;
}
