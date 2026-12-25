import '../../cascade';
import { useState } from 'react';
import { useParcelRoute } from '../../components/ParcelMap';
import { pipMood } from '../../components/map/Pip';
import { WorldMap, type Insets } from '../../components/map/WorldMap';
import { useI18n } from '../../i18n';
import { currentEvent } from '../../lib/stages';
import type { ParcelWithEvents } from '../../types';

/**
 * The installed app's first screen's journey on the app's own map, in its carrier's ink: the route as far as the scan,
 * the parcel's dot, and Pip beside it in the scan's mood. It is framed once for the whole journey (`whole`), so only the
 * parcel moves, and keeps between the question and the parcel's name (`insets`); Pip stays above that name (`floor`).
 */
export default function AppDoorMap({ parcel, whole, insets, floor }: { parcel: ParcelWithEvents; whole: ParcelWithEvents; insets: Insets; floor: number }) {
  const { languageTag } = useI18n();
  const { route } = useParcelRoute(parcel, languageTag);
  const { route: framing } = useParcelRoute(whole, languageTag);
  const [time] = useState(() => new Date());
  const stage = currentEvent(parcel.events)?.stage;
  const mood = pipMood(stage);
  if (!route) return null;
  return <WorldMap route={route} framing={framing ?? undefined} mode="journey" time={time} look="tint" labels="ends" context={false}
    live={stage !== 'delivered'} glide pip={mood && { mood, floor }} languageTag={languageTag} insets={insets} className="door-app__canvas" />;
}
