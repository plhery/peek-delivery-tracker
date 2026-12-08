import { useRef, useSyncExternalStore, type CSSProperties } from 'react';
import { CarrierMark } from '../../components/CarrierMark';
import { ParcelIllustration } from '../../components/Icon';
import { PeekAiRecordGlyph, PeekAiSparkle, PeekAiStrip, PeekAiWhyGlyph } from '../../components/PeekAiParts';
import { useGuidePages } from '../../guides/GuidePagesContext';
import { useGuideHref } from '../../guides/GuideLinks';
import { useI18n } from '../../i18n';
import { carrierBrand } from '../../lib/carrierBrand';
import { peekAiCarrierWord, peekAiHeading, peekAiReason, peekAiRecord, type PeekAiWording } from '../../lib/peekAi';
import type { PeekAi } from '../../types';
import { landingCarrier, type LandingCarrierId } from './carriers';
import { followed, useShown } from './counts';
import { useRise } from './useLive';
import '../parcel/Sheets.css';
import './Estimate.css';

/** Three of the things Peek AI says: an hour on delivery day, a day sooner than the carrier's, and that today will not happen. */
type Case = 'hour' | 'sooner' | 'unlikely';
const CASES: readonly Case[] = ['hour', 'sooner', 'unlikely'];
const CARRIER: LandingCarrierId = 'royal-mail';
/** The share of the carrier's deliveries in each hour from 08:00, as the server gives them. */
const HOURS = [0.03, 0.07, 0.12, 0.16, 0.17, 0.14, 0.11, 0.09, 0.05, 0.03, 0.02, 0.01];
/** The day the server draws the picture on. A browser draws it on its own today. */
const SERVER_DAY = '2026-01-14';

const pad = (value: number) => String(value).padStart(2, '0');
const isoDay = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
/** The day changes too seldom to watch for it. */
const stays = () => () => {};
const thisDay = () => isoDay(new Date());

/** A fictional parcel's estimate in the shape the server gives, and the moment of `today` it is read at. */
function sample(kind: Case, today: string): { ai: PeekAi; now: number } {
  const [year, month, date] = today.split('-').map(Number) as [number, number, number];
  const day = (offset: number) => isoDay(new Date(year, month - 1, date + offset));
  const at = (hour: number, minute: number) => new Date(year, month - 1, date, hour, minute).getTime();
  if (kind === 'hour') return {
    now: at(10, 30),
    ai: {
      says: 'by_time', why: 'out_for_delivery', time: '16:00', start_before: '10:00', sure: 0.86, parcels_about: 'thousands',
      // No offset: the hours gone by are counted on the reader's own clock.
      out_since: `${today}T08:12:00Z`, hours: HOURS.map((share, index) => ({ time: `${pad(8 + index)}:00`, share })),
    },
  };
  if (kind === 'sooner') return {
    now: at(10, 30),
    ai: {
      says: 'sooner', why: 'ahead', sure: 0.82, parcels_about: 'thousands', day: day(1), carrier_day: day(3),
      days: [0.02, 0.34, 0.38, 0.2, 0.06].map((p, index) => ({ day: day(index), p })),
    },
  };
  return {
    now: at(14, 10),
    ai: {
      says: 'not_today', why: 'no_out_for_delivery', sure: 0.83, parcels_about: 'thousands', carrier_day: day(0),
      days: [0.11, 0.62, 0.21, 0.06].map((p, index) => ({ day: day(index), p })),
    },
  };
}

/** Peek AI's sheet as the app draws it, for one sample parcel. */
function EstimateSheet({ kind, today }: { kind: Case; today: string }) {
  const { t, locale, languageTag, use24HourTime } = useI18n();
  const sheet = useRef<HTMLDivElement>(null);
  const rise = useRise(sheet);
  const { ai, now } = sample(kind, today);
  const carrier = landingCarrier(CARRIER, locale);
  const wording: PeekAiWording = { t, languageTag, use24HourTime, now };
  return <div ref={sheet} className="sheet peeks peek-ai-sheet landing-ai__sheet landing-rise" data-rise={rise}>
    <div className="landing-ai__name"><PeekAiSparkle />{t('peekAi.name')}</div>
    <div className="peeks-preview" style={carrierBrand(carrier).style as CSSProperties}>
      <div className="peeks-preview__text">
        <CarrierMark carrier={carrier} />
        <strong>{peekAiHeading(ai, wording)}</strong>
        {/* A date is written by the engine (Intl.DateTimeFormat): a browser may write it differently from the server. */}
        <span className="peeks-preview__detail" suppressHydrationWarning>{peekAiCarrierWord(ai, carrier.name, null, wording)}</span>
      </div>
      <span className="peeks-preview__pip"><ParcelIllustration /></span>
    </div>
    <PeekAiStrip ai={ai} carrier={carrier.name} wording={wording} />
    <div className="peeks-switches">
      <div className="peeks-switch peek-ai-fact"><div>
        <span className="peeks-switch__icon"><PeekAiWhyGlyph /></span>
        <span className="peeks-switch__text"><strong>{t('peekAi.sheet.why')}</strong><small>{peekAiReason(ai, carrier.name, wording)}</small></span>
      </div></div>
      <div className="peeks-switch peek-ai-fact"><div>
        <span className="peeks-switch__icon"><PeekAiRecordGlyph /></span>
        <span className="peeks-switch__text"><strong>{t('peekAi.sheet.sure')}</strong><small>{peekAiRecord(ai, wording)}</small></span>
      </div></div>
    </div>
  </div>;
}

/**
 * "When will it really arrive?": Peek AI, Peek's own estimate beside the carrier's date, in the app's own sheets. A
 * wide screen shows three of the things it says; a narrow one the hour, with why and how often it is right. The
 * sheets are a picture: the words beside them say what they show.
 */
export function Estimate() {
  const { t } = useI18n();
  const guides = useGuidePages();
  const href = useGuideHref('peek-ai');
  const about = guides ? href : null;
  const today = useSyncExternalStore(stays, thisDay, () => SERVER_DAY);
  const title = useRef<HTMLHeadingElement>(null);
  useShown(title, 'estimate');
  const [before, after] = t('landing.ai.body').split('{{peekAi}}');
  return <section className="landing-section landing-ai" aria-labelledby="landing-ai-title">
    <div className="landing-ai__text">
      <h2 ref={title} id="landing-ai-title">{t('landing.ai.title')}</h2>
      <p>{before}<strong className="landing-ai__inline"><PeekAiSparkle />{t('peekAi.name')}</strong>{after}</p>
      <ul className="landing-chips">
        <li><PeekAiRecordGlyph />{t('landing.ai.right')}</li>
        <li><PeekAiWhyGlyph />{t('landing.ai.learned')}</li>
      </ul>
      {about && <a className="landing-ai__more" href={about} onClick={() => followed('estimate')}>{t('peekAi.about')}</a>}
    </div>
    <div className="landing-ai__picture" aria-hidden="true">
      {CASES.map((kind) => <EstimateSheet key={kind} kind={kind} today={today} />)}
    </div>
  </section>;
}
