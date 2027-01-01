'use client';

import { lazy, Suspense, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import { ProgressTrack } from '../../components/ProgressTrack';
import { I18nProvider } from '../../i18n';
import { useLive, useNear } from '../../lib/inView';
import type { Messages } from '../../lib/messages';
import { STILL_SCAN } from '../../peek/landing/journey';
import type { JourneyStep } from './journey';
import { Switch } from './Switch';

// The map's shapes are the page's largest file: they come after the page, and without them the card stands.
const Nothing: ComponentType<{ scan: number }> = () => null;
const JourneyMap = lazy<ComponentType<{ scan: number }>>(() => import('../../peek/landing/JourneyMap').catch(() => ({ default: Nothing })));

/**
 * The same parcel twice: as the landing's card shows it to who waits for it, and as the call a shop's server gets. The
 * switch moves both along. `calls` are the four calls, drawn by the server; `mark` is the carrier's, `brand` its colours.
 */
export function Twice({ steps, calls, mark, brand, head, words }: {
  steps: readonly Pick<JourneyStep, 'label' | 'title' | 'detail' | 'track'>[];
  calls: readonly ReactNode[];
  mark: ReactNode;
  brand: CSSProperties;
  /** What stands over the call: its address, and that it is signed. */
  head: ReactNode;
  /** What the card's map and track say in words. */
  words: Partial<Messages>;
}) {
  const [scan, setScan] = useState(STILL_SCAN);
  // Nothing is said until the reader moves the parcel.
  const [moved, setMoved] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const near = useNear(card);
  const live = useLive(card);
  const { title, detail, track } = steps[scan];
  return <div className="dev-twice">
    <div ref={card} className="landing-journey dev-journey" style={brand} data-paused={!live || undefined}>
      <div className="landing-journey__card" role="img" aria-label={`The parcel as Peek shows it: ${title}. ${detail}.`} data-scan={scan}>
        <I18nProvider initialLocale="en" addressLocale="en" initialWords={words}>
          <div className="landing-journey__map">
            {near && <Suspense fallback={null}><JourneyMap scan={scan} /></Suspense>}
            <div className="landing-journey__top">{mark}</div>
          </div>
          <div className="landing-journey__text">
            <div className="landing-stack">
              {steps.map((step, index) => <div key={step.label} data-on={index === scan || undefined}><strong>{step.title}</strong><span>{step.detail}</span></div>)}
            </div>
            <ProgressTrack stage={track} />
          </div>
        </I18nProvider>
      </div>
    </div>
    <div className="dev-twice__switch">
      <Switch label="Move the parcel along" options={steps.map(({ label }, index) => ({ value: String(index), label }))} value={String(scan)}
        onChange={(value) => { setScan(Number(value)); setMoved(true); }} />
      <span className="sr-only" role="status">{moved ? `${title}. ${detail}.` : ''}</span>
    </div>
    <div className="dev-card dev-twice__call">
      {head}
      {calls.map((call, index) => <div key={steps[index].label} hidden={index !== scan}>{call}</div>)}
    </div>
  </div>;
}
