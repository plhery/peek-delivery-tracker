import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type RefObject } from 'react';
import { CarrierMark } from '../../components/CarrierMark';
import { Icon } from '../../components/Icon';
import { ParcelStamp } from '../../components/ParcelStamp';
import { localizedDeliveryEstimate, useI18n } from '../../i18n';
import { trackAction } from '../../lib/analytics';
import { carrierBrand } from '../../lib/carrierBrand';
import type { MessageKey } from '../../lib/messages';
import { currentEvent } from '../../lib/stages';
import type { ParcelWithEvents } from '../../types';
import { SAMPLE_PATH } from '../sample';
import { APP_JOURNEY_STEPS, APP_JOURNEY_STILL, appJourneyHold, appJourneyParcel, appJourneyPing } from './appJourney';
import { landingCarrier } from './carriers';
import { lazyPicture, useLive, useReducedMotion } from './useLive';

// The map and its data come after the door's own code.
const AppDoorMap = lazyPicture(() => import('./AppDoorMap'));
const STEPS = Array.from({ length: APP_JOURNEY_STEPS }, (_, index) => index + 1);
/** Where the question ends and the parcel's name starts, from the top and from the foot of the picture. */
interface Room { top: number; bottom: number; width: number; height: number }

/** The step of the journey that shows: one more scan at a time while `playing`, from the first again after the last. */
function useStep(playing: boolean): number {
  const still = useReducedMotion();
  const [step, setStep] = useState(1);
  useEffect(() => {
    if (!playing || still) return;
    const timer = setTimeout(() => setStep((current) => current % APP_JOURNEY_STEPS + 1), appJourneyHold(step));
    return () => clearTimeout(timer);
  }, [playing, still, step]);
  return still ? APP_JOURNEY_STILL : step;
}

/**
 * What the parcel's card says at a step: its scan's stage, and the day it is expected while it is on its way. Its own
 * carrier answers every scan, so it needs none of the status line's cases, nor the carrier catalog they read, which the
 * landing fetches once it is live.
 */
function useStatus(parcel: ParcelWithEvents): string {
  const { t, languageTag, use24HourTime } = useI18n();
  const stage = currentEvent(parcel.events)?.stage ?? 'accepted';
  const coming = (stage === 'accepted' || stage === 'in_transit') && parcel.expectedDelivery;
  const expected = coming && t('parcel.expectedDay', { date: localizedDeliveryEstimate(undefined, coming, t, languageTag, undefined, use24HourTime) });
  return [t(`stage.${stage}` as MessageKey), expected].filter(Boolean).join(' · ');
}

function Status({ parcel, on }: { parcel: ParcelWithEvents; on: boolean }) {
  return <span data-on={on || undefined}>{useStatus(parcel)}</span>;
}

/**
 * The installed app's first screen, as the iPad and Mac apps open: a sample parcel crosses the world on its map, scan
 * by scan, under the question and its field, which stand over it (`body`, under the window's `header`). The parcel is
 * named at the foot of its map, with its stamp, and an alert lands with the scans worth one. A tap on the map opens the
 * sample parcel (`onOpen`), as Pip does on the landing. A narrow window gives the map its top, the question the rest,
 * as an iPhone does. The journey holds still once the field has text, while a page lies over the door, in a tab nobody
 * looks at, and for a reader who asked for less motion, who sees the parcel a day away.
 */
export function AppJourney({ header, body, paused, onOpen }: {
  header: RefObject<HTMLElement | null>;
  body: RefObject<HTMLElement | null>;
  paused: boolean;
  onOpen: () => void;
}) {
  const { t, locale, languageTag, use24HourTime } = useI18n();
  const picture = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const live = useLive(picture);
  const step = useStep(live && !paused);
  const [now] = useState(() => Date.now());
  const parcels = useMemo(() => STEPS.map((at) => appJourneyParcel(at, t, now)), [t, now]);
  const parcel = parcels[step - 1];
  const carrier = landingCarrier('dhl', locale);
  const brand = carrierBrand(carrier).style as CSSProperties;
  const room = useRoom(picture, caption, header, body);
  // A window wide and tall enough has the map across it, with room either side of the route; a phone's has its top.
  const wide = room ? room.width >= 600 && room.height >= 600 : false;
  const side = room ? Math.round(Math.min(wide ? 110 : 40, room.width * .08)) : 0;

  function open(event: MouseEvent<HTMLAnchorElement>) {
    trackAction('app-door-open');
    // A modified click opens the sample the browser's way, in a new window.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onOpen();
  }

  return <>
    <div ref={picture} className="door-app__picture" style={{ ...brand, '--door-app-sky': room ? `${room.top + 40}px` : undefined } as CSSProperties}
      data-paused={!live || undefined}>
      {room && <Suspense fallback={null}>
        <AppDoorMap parcel={parcel} whole={parcels[APP_JOURNEY_STEPS - 1]} floor={room.height - room.bottom}
          insets={{ top: room.top + (wide ? 36 : 24), right: side, bottom: room.bottom + (wide ? 36 : 14), left: side }} />
      </Suspense>}
      <a className="door-app__open" href={SAMPLE_PATH} aria-label={t('landing.pip.open')} draggable={false} onClick={open} />
    </div>
    {/* It belongs to the picture: a tap on it opens the parcel as one on the map does, and the map says it already. */}
    <div ref={caption} className="door-app__caption" style={brand} aria-hidden="true">
      <div className="door-app__words">
        {/* The alert keeps its room when none shows, so the route holds still as alerts come and go. */}
        <div className="door-app__stack door-app__pings">
          <span className="door-app__ping" />
          {STEPS.map((at) => {
            const ping = appJourneyPing(at, { t, languageTag, use24HourTime });
            return ping && <span key={at} className="door-app__ping" data-on={at === step || undefined}><Icon name="bell" />{ping}</span>;
          })}
        </div>
        <CarrierMark carrier={carrier} />
        <strong className="door-app__name">{parcel.label}</strong>
        {/* Each scan's status takes as many lines as the longest, so the picture holds still as they come. */}
        <div className="door-app__stack door-app__status">
          {parcels.map((each, index) => <Status key={each.events.length} parcel={each} on={index === step - 1} />)}
        </div>
      </div>
      <ParcelStamp parcel={parcel} />
    </div>
  </>;
}

/**
 * Where the route has room on the picture: below what stands over its top (the window's header, and the question where
 * it stands on the map) and above the parcel's name. Measured again as the window, the question or the name change size,
 * and once the question has risen into place.
 */
function useRoom(picture: RefObject<HTMLElement | null>, caption: RefObject<HTMLElement | null>,
  header: RefObject<HTMLElement | null>, body: RefObject<HTMLElement | null>): Room | null {
  const [room, setRoom] = useState<Room | null>(null);
  useLayoutEffect(() => {
    const frame = picture.current;
    if (!frame || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const box = frame.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const floor = caption.current?.getBoundingClientRect().top ?? box.bottom;
      let top = 0;
      for (const over of [header.current, body.current]) {
        const rect = over?.getBoundingClientRect();
        if (rect && rect.height && rect.bottom > box.top && rect.top < floor) top = Math.max(top, rect.bottom - box.top);
      }
      const next = { top: Math.round(top), bottom: Math.round(box.bottom - floor), width: Math.round(box.width), height: Math.round(box.height) };
      setRoom((last) => last && last.top === next.top && last.bottom === next.bottom && last.width === next.width && last.height === next.height ? last : next);
    };
    const observer = new ResizeObserver(measure);
    for (const element of [frame, caption.current, header.current, body.current]) if (element) observer.observe(element);
    // The question rises into place: it is measured where it stops.
    const door = frame.closest('.door');
    door?.addEventListener('animationend', measure);
    measure();
    return () => {
      observer.disconnect();
      door?.removeEventListener('animationend', measure);
    };
  }, [picture, caption, header, body]);
  return room;
}
