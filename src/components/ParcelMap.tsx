import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '../i18n';
import { withoutGeneratedScans } from '../lib/generatedTrack';
import { useNear } from '../lib/inView';
import { useModalDialog } from '../lib/modal';
import { countryName } from 'universal-parcel-scraper/app';
import type { ParcelWithEvents, Stage } from '../types';
import { Icon } from './Icon';
import { countryLabel, useWorld } from './map/geography';
import { countryPlace, defaultMode, flag, formatKm, hasNearView, placeFromEvent, placeName, remainingKmAt, routeFromEvents, type MapMode, type Route } from './map/route';
import { pipMood } from './map/Pip';
import { WorldMap, type PipPlacing, type Rect } from './map/WorldMap';

/**
 * The parcel's route once its scans have places and the map data has loaded.
 * `placed` is known at once, so the card can keep room for the map while it loads.
 * A card that draws no map passes `wanted` as false, and never asks for the map data.
 */
export function useParcelRoute(parcel: ParcelWithEvents, languageTag: string, wanted = true): { placed: boolean; route: Route | null } {
  const { t } = useI18n();
  const placed = wanted && withoutGeneratedScans(parcel.events).some((event) => event.place);
  const ready = useWorld(placed);
  const near = parcel.usualPlace ? t('map.usualPlace', { place: parcel.usualPlace.name }) : undefined;
  const route = useMemo(() => {
    if (!placed || !ready) return null;
    // The town the parcel is addressed to says more than its country: "To Lyon, 340 km to go". Without it, once the
    // parcel is in the country of the town where the account's parcels are usually delivered, the server names that
    // town, which the map heads for as an estimate: "Usually delivered near Lyon".
    const label = parcel.destinationCountry ? countryLabel(parcel.destinationCountry) : null;
    const destination = parcel.destinationPlace ? placeFromEvent(parcel.destinationPlace)
      : parcel.usualPlace ? { ...placeFromEvent(parcel.usualPlace), estimate: near }
        : parcel.destinationCountry && label
          ? countryPlace(parcel.destinationCountry, countryName(parcel.destinationCountry, languageTag), label) : undefined;
    return routeFromEvents(parcel.events, destination, (code) => countryName(code, languageTag));
  }, [placed, ready, parcel.events, parcel.destinationCountry, parcel.destinationPlace, parcel.usualPlace, near, languageTag]);
  return { placed, route };
}

/** The opened map has room for a facility's own name, so it says "Zürich-Mülligen" where the card says "Zürich". */
function useRouteLabel(route: Route): string {
  const { t } = useI18n();
  const origin = route.origin ? placeName(route.origin.place, true) : '';
  if (route.destination?.estimate) return t('map.labelUsual', { from: origin, to: route.destination.name });
  const finish = route.destination ?? route.current?.place;
  const end = finish ? placeName(finish, true) : origin;
  return end === origin ? t('map.labelOne', { place: origin }) : t('map.label', { from: origin, to: end });
}

/** Pip keeps below the top row of the parcel's page, and of Next up alike, so both show the same picture. */
const pip = (stage: Stage | undefined, floor?: number): PipPlacing | null => {
  const mood = pipMood(stage);
  return mood && { mood, ceiling: 52, floor };
};

/**
 * A second carrier's mark adds a line to the top of the opened card's map. The card grows by two lines, and its route
 * starts that much lower, so it keeps the room it has on any other card. Pip keeps his ceiling: beside the parcel's
 * dot, he only keeps off the mark. The card's CSS gives the same height.
 */
export const HANDOVER_ROOM = 40;

/**
 * The shop's pill, where it goes under the carrier's mark for want of room beside it, takes the room a second carrier's
 * mark does. Under both marks, it adds a line to them.
 */
export const SHOP_ROOM = 24;

/** The smallest box around the marks a card writes over its map, either of them absent. */
export function coveredBoth(first: Rect | null, second: Rect | null): Rect | null {
  if (!first || !second) return first ?? second;
  const x = Math.min(first.x, second.x);
  const y = Math.min(first.y, second.y);
  return {
    x, y,
    width: Math.max(first.x + first.width, second.x + second.width) - x,
    height: Math.max(first.y + first.height, second.y + second.height) - y,
  };
}

/** On the opened map he keeps clear of what lies over it: the summary and the button that closes it. */
const pipOnMap = (stage: Stage | undefined): PipPlacing | null => {
  const mood = pipMood(stage);
  return mood && { mood, inset: true };
};

/** The parcel's dot pulses until the journey is over. */
const travelling = (stage?: Stage) => stage !== 'delivered' && stage !== 'returned';

/**
 * Where something the card writes over its map stands, as a box of the map, which keeps its route, its names and Pip
 * clear of it. `frame` is the card the map is drawn across, from its top left corner; the mark gets the returned ref.
 */
export function useCoveredBox<Mark extends HTMLElement>(frame: RefObject<HTMLElement | null>, shown: boolean): [RefObject<Mark | null>, Rect | null] {
  const mark = useRef<Mark>(null);
  const [box, setBox] = useState<Rect | null>(null);
  useLayoutEffect(() => {
    const element = mark.current;
    const within = frame.current;
    if (!shown || !element || !within || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      // Offsets belong to the page's own layout, whatever the card's flight does to it on the screen.
      let x = 0;
      let y = 0;
      for (let node: HTMLElement | null = element; node && node !== within; node = node.offsetParent as HTMLElement | null) {
        x += node.offsetLeft;
        y += node.offsetTop;
      }
      const { offsetWidth: width, offsetHeight: height } = element;
      setBox(previous => !width || !height ? null
        : previous?.x === x && previous.y === y && previous.width === width && previous.height === height ? previous : { x, y, width, height });
    });
    observer.observe(element);
    observer.observe(within);
    return () => observer.disconnect();
  }, [frame, shown]);
  return [mark, shown ? box : null];
}

/**
 * The route, drawn in the card's own ink across the top of the parcel's card, with Pip beside the parcel's place.
 * `covered` is what the card writes over the map below its top row; `room` is how much lower the route starts.
 */
export function RouteEngraving({ route, stage, onOpen, covered, room = 0 }: { route: Route | null; stage?: Stage; onOpen: () => void; covered?: Rect | null; room?: number }) {
  const { languageTag } = useI18n();
  const [time] = useState(() => new Date());
  // The globe button beside the bell is the accessible way in; the drawing is a large tap target.
  return <div className="detail__engraving" onClick={onOpen} aria-hidden="true" data-card-picture="">
    {route && <WorldMap route={route} mode={defaultMode(route, stage)} time={time} look="tint" labels="ends" context={false} live={travelling(stage)} peek
      pip={pip(stage)} languageTag={languageTag} insets={{ top: 40 + room, right: 16, bottom: 44, left: 16 }} covered={covered} className="detail__engraving-map" />}
  </div>;
}

/**
 * The same engraving on the Next up card, so opening the card lands on the same picture.
 * The card is one button: the drawing takes no touches of its own. Its title is written over the bottom of the map, so Pip stays above it.
 */
export function NextUpEngraving({ route, stage }: { route: Route | null; stage?: Stage }) {
  const { languageTag } = useI18n();
  const [time] = useState(() => new Date());
  return <span className="parcel-card__engraving" aria-hidden="true">
    {route && <WorldMap route={route} mode={defaultMode(route, stage)} time={time} look="tint" labels="ends" context={false} live={travelling(stage)}
      pip={pip(stage, 140)} languageTag={languageTag} insets={{ top: 40, right: 16, bottom: 28, left: 16 }} className="parcel-card__engraving-map" />}
  </span>;
}

/** Room for the date in the card's top row, and for the land to fade in from under the words, which end short of the route. */
const CARD_ROUTE_INSETS = { top: 36, right: 20, bottom: 16, left: 78 };

/**
 * A parcel's whole journey, small, at the end of its card. It belongs to the
 * card's picture and is not there to be read: no names, no Pip, no pulse, and
 * a line and dots as pale as the map they lie on. The card it stands in gives the
 * ink (`--tone`) and the surface (`--tone-surface`). It is drawn once the card
 * comes near the screen, so a long list draws only what is looked at.
 */
export function CardRoute({ route }: { route: Route | null }) {
  const { languageTag } = useI18n();
  const [time] = useState(() => new Date());
  const frame = useRef<HTMLSpanElement>(null);
  const near = useNear(frame);
  return <span ref={frame} className="card-route" aria-hidden="true">
    {route && near && <WorldMap route={route} mode="journey" time={time} look="tint" labels="none" context={false} live={false} quiet
      languageTag={languageTag} insets={CARD_ROUTE_INSETS} className="card-route__map" />}
  </span>;
}

function RouteSummary({ route, stage, time }: { route: Route; stage?: Stage; time: Date }) {
  const { t, languageTag, distanceUnit } = useI18n();
  const origin = route.origin;
  const current = route.current;
  if (!origin || !current) return null;
  const delivered = stage === 'delivered';
  // A finished journey has a length, not a distance "so far".
  const finished = delivered || stage === 'returned';
  const end = route.destination ?? current.place;
  // A delivery no scan places was in the destination country, which the route keeps; with none, the last stop is only where the parcel was last seen.
  // A town the map only estimates says so: "Usually delivered near Lyon, about 120 km to go".
  const estimate = Boolean(route.destination?.estimate);
  // The way left is measured from the last stop: newer scans with no place are mostly a stop or two in the same country,
  // so it holds until a customs scan, or one a day old that moves the parcel on, says it has likely gone further.
  const left = finished ? undefined : remainingKmAt(route, time);
  const endLabel = delivered && (route.latestLocated || route.destination) ? t('map.delivered')
    : estimate ? t('map.usually') : route.destination ? t('map.to') : route.latestLocated ? t('map.now') : t('map.lastSeen');
  const single = route.stops.length === 1 && !route.destination;
  return <div className="parcel-map__summary" data-single={single || undefined}>
    {!single && <div>
      <span>{t('map.from')}</span>
      <strong>{placeName(origin.place, true)}</strong>
      <small><span aria-hidden="true">{flag(origin.place.country)}</span> {countryName(origin.place.country, languageTag)}</small>
    </div>}
    <div data-end>
      <span>{endLabel}</span>
      <strong>{estimate ? end.name : placeName(end, true)}</strong>
      <small><span aria-hidden="true">{flag(end.country)}</span> {countryName(end.country, languageTag)}</small>
    </div>
    {!single && <p className="parcel-map__facts">
      {route.km >= 1 && <span>{finished ? formatKm(route.km, languageTag, distanceUnit) : t('map.soFar', { distance: formatKm(route.km, languageTag, distanceUnit) })}</span>}
      {left !== undefined && <span>{t(estimate ? 'map.toGoAbout' : 'map.toGo', { distance: formatKm(left, languageTag, distanceUnit) })}</span>}
      {route.countries.length > 1 && <span>{t('map.countries.many', { count: route.countries.length })}</span>}
    </p>}
  </div>;
}

/** The whole map, over the parcel: the journey on a globe, or the last mile up close. */
export function ParcelMapSheet({ route, stage, brand, onClose }: {
  route: Route;
  stage?: Stage;
  /** The carrier colours, so the parcel's own accent marks where it is now. */
  brand: CSSProperties;
  onClose: () => void;
}) {
  const { t, languageTag } = useI18n();
  const close = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const dialog = useModalDialog<HTMLDivElement>(true, onClose, close);
  const [time] = useState(() => new Date());
  const [chosen, setChosen] = useState<MapMode | null>(null);
  const [free, setFree] = useState(false);
  const [recenter, setRecenter] = useState(0);
  const [insets, setInsets] = useState({ top: 64, right: 0, bottom: 220, left: 0 });
  const mode = chosen ?? defaultMode(route, stage);
  const label = useRouteLabel(route);

  // The summary sits along the bottom on a phone and beside the map on a wide screen;
  // either way the route is framed in the space it leaves.
  useEffect(() => {
    const element = bar.current;
    const sheet = dialog.current;
    if (!element || !sheet || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const docked = element.offsetWidth < sheet.offsetWidth * .6;
      const next = docked
        ? { top: 24, right: 24, bottom: 24, left: element.offsetLeft + element.offsetWidth + 24 }
        : { top: 64, right: 0, bottom: sheet.offsetHeight - element.offsetTop + 12, left: 0 };
      setInsets((previous) => previous.top === next.top && previous.bottom === next.bottom && previous.left === next.left ? previous : next);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(sheet);
    return () => observer.disconnect();
  }, [dialog]);

  function change(next: MapMode) {
    if (next === mode) setRecenter((count) => count + 1);
    setChosen(next);
  }

  return createPortal(<div className="parcel-map" ref={dialog} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} style={brand}>
    <WorldMap route={route} mode={mode} time={time} night interactive sites detail label={label} languageTag={languageTag} insets={insets}
      live={travelling(stage)} pip={pipOnMap(stage)}
      recenter={recenter} onFreeChange={setFree} className="parcel-map__map" />
    <button ref={close} type="button" className="parcel-map__close" onClick={onClose} aria-label={t('map.close')}>
      <Icon name="close" />
    </button>
    <div className="parcel-map__bar" ref={bar}>
      <RouteSummary route={route} stage={stage} time={time} />
      {/* With every place close by there is only one view: no buttons, even once the map is moved. */}
      {hasNearView(route) && <div className="parcel-map__views" role="group" aria-label={t('map.view')}>
        <button type="button" aria-pressed={mode === 'journey' && !free} onClick={() => change('journey')}>
          <Icon name="globe" /><span>{t('map.journey')}</span>
        </button>
        <button type="button" aria-pressed={mode === 'now' && !free} onClick={() => change('now')}>
          <Icon name="location" /><span>{t('map.nearby')}</span>
        </button>
      </div>}
    </div>
  </div>, document.body);
}
