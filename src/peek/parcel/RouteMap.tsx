import { useState } from 'react';
import { pipMood } from '../../components/map/Pip';
import { defaultMode, formatKm, type Route } from '../../components/map/route';
import { WorldMap, type Rect } from '../../components/map/WorldMap';
import { useI18n } from '../../i18n';
import { formatJourneyDuration } from '../../lib/passport';
import { isFinal, lookStage } from '../../lib/stages';
import type { ParcelWithEvents, Stage } from '../../types';
import { MapFrame } from './MapFrame';

const INSETS = {
  card: { top: 48, right: 18, bottom: 56, left: 18 },
  tile: { top: 36, right: 36, bottom: 72, left: 36 },
};

/** How long the journey took, from the first scan to the last. */
function journeyDuration(parcel: ParcelWithEvents, languageTag: string): string | null {
  const times = parcel.events.filter((event) => event.stage !== 'pending').map((event) => Date.parse(event.occurredAt)).filter(Number.isFinite);
  const duration = Math.max(...times) - Math.min(...times);
  return times.length > 1 && duration > 0 ? formatJourneyDuration(duration, languageTag) : null;
}

/**
 * The parcel's route in the card's own ink, with Pip beside the parcel's
 * place: across the top of the card on a phone, as a tile of its own beside
 * the card on a wide screen. The drawing is decorative; the button over it
 * opens the whole map.
 */
export function RouteMap({ route, parcel, stage, shape, pip, covered, room = 0, onOpen }: {
  route: Route | null;
  parcel: ParcelWithEvents;
  stage: Stage | null;
  shape: 'card' | 'tile';
  /** Pip stands on the map unless the card already shows him. */
  pip: boolean;
  /** What the card writes over the map below its top row, such as a second carrier's mark. */
  covered?: Rect | null;
  /** How much lower the route starts, below a second carrier's mark. */
  room?: number;
  onOpen: () => void;
}) {
  const { t, languageTag, distanceUnit } = useI18n();
  const [time] = useState(() => new Date());
  const current = stage ?? undefined;
  const finished = !!stage && isFinal(stage);
  const mood = pip ? pipMood(lookStage(parcel) ?? undefined) : null;
  const duration = finished ? journeyDuration(parcel, languageTag) : null;
  const insets = { ...INSETS[shape], top: INSETS[shape].top + room };
  return <MapFrame shape={shape} onOpen={route ? onOpen : undefined} drawing={route
      && <WorldMap route={route} mode={defaultMode(route, current)} time={time} look="tint" labels="ends" context={false}
        live={!finished} peek pip={mood && { mood, ceiling: INSETS[shape].top }} languageTag={languageTag} insets={insets} covered={covered} className="peekp-map__canvas" />}>
    {shape === 'tile' && route && route.stops.length > 0 && <p className="peekp-map__facts">
      {route.km >= 1 && <span>{finished ? formatKm(route.km, languageTag, distanceUnit) : t('map.soFar', { distance: formatKm(route.km, languageTag, distanceUnit) })}</span>}
      {route.countries.length > 1 && <span>{t('map.countries.many', { count: route.countries.length })}</span>}
      {duration && <span>{duration}</span>}
    </p>}
  </MapFrame>;
}
