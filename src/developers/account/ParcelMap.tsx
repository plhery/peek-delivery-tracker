import { useMemo, useState } from 'react';
import { pipMood } from '../../components/map/Pip';
import { buildRoute, placeFromEvent } from '../../components/map/route';
import { WorldMap } from '../../components/map/WorldMap';
import type { RouteScan } from '../types';

/** Room for the carrier's mark, for the names beside the first and the last place, and for the card's own words, which the map fades into. */
const INSETS = { top: 60, right: 32, bottom: 62, left: 18 };
const routeOf = (scans: readonly RouteScan[]) => buildRoute(scans.map(({ at, status, text, place }) => ({ at, description: text, stage: status, place: placeFromEvent(place) })));

/** A parcel's way on Peek's own map, framed on `whole` so that only the parcel moves when an earlier step is looked at. */
export default function ParcelMap({ route, whole }: { route: readonly RouteScan[]; whole: readonly RouteScan[] }) {
  const [time] = useState(() => new Date());
  const [drawn, framing] = useMemo(() => [routeOf(route), routeOf(whole)], [route, whole]);
  const stage = route.at(-1)?.status;
  const mood = pipMood(stage);
  return <WorldMap route={drawn} framing={framing} mode="journey" time={time} look="tint" labels="ends" context={false}
    live={stage !== 'delivered' && stage !== 'returned'} glide pip={mood && { mood, ceiling: 44 }} insets={INSETS} className="shop-journey__canvas" />;
}
