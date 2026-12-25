import 'server-only';

import { ImageResponse } from 'next/og';
import type { CSSProperties } from 'react';
import { CARRIER_PALETTES, CARRIER_TRUCK, carrierBrand, mix } from '../../brand';
import { PIP_FRAME } from '../../components/map/pipGeometry';
import type { Rect } from '../../components/map/layout';
import { formatKm, type DistanceUnit, type Route } from '../../components/map/route';
import type { CarrierInfo } from '../../lib/carriers';
import type { Translate } from '../../lib/messages';
import { formatJourneyDuration } from '../../lib/passport';
import { CORE_STAGES, stageMeta } from '../../lib/stages';
import type { ParcelWithEvents } from '../../types';
import { pipSvg, truckSvg, wordmark } from '../carrierDrawings';
import { fitted, GEIST, PICTURE_FACES, PICTURE_FONTS, textWidth, writable } from '../pictureFont';
import { journeyMap, LABEL_SIZE, type Tint } from './cardMap';
import type { ScanEmailStage } from './types';

/** The card's width in CSS pixels: the column of the email it is shown in. Every measure below is in these. */
const WIDTH = 456;
/** Drawn larger than it is shown, so it stays sharp on a dense screen. */
export const CARD_PIXELS = 1040;
const SCALE = CARD_PIXELS / WIDTH;
/** The map across the top of the card, with the room the app's own card keeps around the route. */
const MAP = { height: 236, insets: { top: 48, right: 18, bottom: 56, left: 18 } };
/** The carrier and the time, in the top corners: how far from the card's top and sides, and how far a long name keeps off the time. */
const TOP = { inset: 16, height: 18, left: 20, right: 16, gap: 12 };
/** The carrier's truck, with the space between it and the name. */
const TRUCK = { width: 27, gap: 7 };
/** The sizes the carrier's name and the time are written in. */
const NAME_SIZE = 12;
const TIME_SIZE = 11;
/** How far under the first carrier's mark a second one stands, as on the app's card. */
const MARK_GAP = 7;
/**
 * A second carrier's mark adds a line to the top row: the route starts below it, and the map grows by that much, as on
 * the app's shared card.
 */
const HANDOVER_ROOM = 24;
/** "Delivered", the line under it with the space above it, and the track with the space around it. */
const HEADLINE = 28 * 1.125;
const FACTS = 8 + 15 * 1.5;
const TRACK = 18 + 3 + 20;
/** Without a map Pip stands beside the words, this wide, as on the app's card. */
const BESIDE = { pip: 96, gap: 12 };
const INK = '#20251e';
/** A card whose carrier is not known, as the app paints it. */
const NEUTRAL: Tint = { tone: '#657060', surface: '#eceee7' };

/** CSS pixels of the card as pixels of the picture. */
const u = (value: number) => value * SCALE;
/** The picture's one face has one weight: an outline in the text's own colour makes it heavier. */
const heavy = (width: number, color: string) => ({ WebkitTextStroke: `${u(width)}px ${color}` });

/** A drawing on the card. The renderer takes it as an image, from the document itself: nothing is fetched. */
function Drawing({ svg, width, height, style }: { svg: string; width: number; height: number; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`} width={u(width)} height={u(height)} alt="" style={style} />;
}

/** The carrier's mark: its truck, and its name in its own colour, cut where it is wider than its `room`. */
function CarrierMark({ carrier, room }: { carrier: CarrierInfo; room: number }) {
  const palette = carrierBrand(carrier.color, CARRIER_PALETTES[carrier.id]);
  const brand = palette['brand-light'];
  const { family, name } = wordmark(carrier);
  return <div style={{ display: 'flex', alignItems: 'center', height: u(TOP.height), fontSize: u(NAME_SIZE), color: brand, whiteSpace: 'nowrap' }}>
    <Drawing svg={truckSvg(carrier, palette)} width={TRUCK.width} height={TRUCK.width * CARRIER_TRUCK.viewBox.height / CARRIER_TRUCK.viewBox.width} />
    {/* DHL's wordmark leans. */}
    {name && <span style={{ marginLeft: u(TRUCK.gap), ...heavy(.6, brand), ...(family === 'dhl' ? { transform: 'skewX(-12deg)' } : {}) }}>{fitted(name, NAME_SIZE, room - TRUCK.width - TRUCK.gap, ...PICTURE_FACES)}</span>}
    {name && family === 'gls' && <span style={{ color: '#b98a00', ...heavy(.6, '#b98a00') }}>.</span>}
  </div>;
}

/** The widest a mark may be with nothing beside it. */
const MARK_ROOM = WIDTH - TOP.left - TOP.right;

/** The box a second carrier's mark takes on the card, in CSS pixels: the map keeps its route, names and Pip off it. */
function secondMarkBox(carrier: CarrierInfo): Rect {
  const { family, name } = wordmark(carrier);
  const words = name ? TRUCK.gap + textWidth(family === 'gls' ? `${name}.` : name, NAME_SIZE, ...PICTURE_FACES) : 0;
  return { x: TOP.left, y: TOP.inset + TOP.height + MARK_GAP, width: Math.min(TRUCK.width + words + 2, MARK_ROOM), height: TOP.height };
}

/** What the app's map tells of a finished journey: how far, through how many countries, in how long. */
function journeyFacts(route: Route, parcel: ParcelWithEvents, timed: boolean, t: Translate, languageTag: string, distanceUnit: DistanceUnit): string | null {
  const times = parcel.events.filter((event) => event.stage !== 'pending').map((event) => Date.parse(event.occurredAt)).filter(Number.isFinite);
  const duration = Math.max(...times) - Math.min(...times);
  const facts = [
    route.km >= 1 ? formatKm(route.km, languageTag, distanceUnit) : null,
    route.countries.length > 1 ? t('map.countries.many', { count: route.countries.length }) : null,
    // A length in hours needs the delivery on the carrier's clock.
    timed && times.length > 1 && duration > 0 ? formatJourneyDuration(duration, languageTag) : null,
  ].filter(Boolean);
  return facts.length ? writable(facts.join(' · '), ...PICTURE_FACES) : null;
}

export interface DeliveryCardInput {
  parcel: ParcelWithEvents;
  /** Null when no carrier is known: the card stays neutral and names none. */
  carrier: CarrierInfo | null;
  /** The carrier that delivered a parcel handed over by the first: its mark stands under the first one. */
  delivery?: CarrierInfo | null;
  /** When it was delivered, as the email's sentence says it: "Today, 14:12". Null without a usable time. */
  when: string | null;
  /** Whether the scan it tells carries the carrier's own clock time. */
  timed: boolean;
  t: Translate;
  languageTag: string;
  /** What the card shows: the parcel delivered, or waiting at its pickup point. Left out, delivered. */
  stage?: ScanEmailStage;
  /** The unit the journey's length is written in. Left out, kilometres. */
  distanceUnit?: DistanceUnit;
}

export interface DeliveryCard {
  png: Uint8Array;
  /** The two ends the map names, when it names both. */
  ends: { from: string; to: string } | null;
  /** Whether the card has a map at all. */
  mapped: boolean;
}

/**
 * The picture in a delivery email: the parcel's card as the app shows it once
 * it has arrived. The journey on the map, with Pip beside the place it ended,
 * his box open when it was delivered and shut while it waits to be collected;
 * the carrier, with the one it handed the parcel to under it, and when;
 * "Delivered" or "Ready for pickup", what the journey came to, and the track
 * filled as far as it got. It carries no parcel name, number or address. A
 * parcel none of whose scans could be placed gets the card without the map.
 *
 * Every word on it is checked against the picture's own face first: the
 * renderer would otherwise fetch a font for it from the web.
 */
export async function deliveryCard({ parcel, carrier, delivery = null, when, timed, t, languageTag, stage = 'delivered', distanceUnit = 'km' }: DeliveryCardInput): Promise<DeliveryCard> {
  const palette = carrier ? carrierBrand(carrier.color, CARRIER_PALETTES[carrier.id]) : null;
  const tint: Tint = palette ? { tone: palette['ink-light'], surface: palette['surface-light'] } : NEUTRAL;
  const { tone, surface } = tint;
  const second = carrier && delivery;
  const top = TOP.height + (second ? MARK_GAP + TOP.height : 0);
  const mapHeight = MAP.height + (second ? HANDOVER_ROOM : 0);
  // Pip keeps his ceiling: beside the parcel's dot, he only keeps off the second mark.
  const map = await journeyMap(parcel, languageTag, { width: WIDTH, height: mapHeight }, { ...MAP.insets, top: MAP.insets.top + (second ? HANDOVER_ROOM : 0) }, tint,
    { ceiling: MAP.insets.top, covered: second ? secondMarkBox(second) : undefined, stage });
  const open = stage === 'delivered';
  const headline = writable(t(`stage.${stage}`), ...PICTURE_FACES) ?? '';
  // A long name for the stage gets smaller, on its one line, to leave Pip his room.
  const room = WIDTH - 40 - (map ? 0 : BESIDE.pip + BESIDE.gap);
  const headlineSize = Math.min(28, 28 * room / Math.max(textWidth(headline, 28, ...PICTURE_FACES) - .8 * [...headline].length, 1));
  const reached = stageMeta(stage).progress;
  const facts = map ? journeyFacts(map.route, parcel, timed, t, languageTag, distanceUnit) : null;
  const time = when ? writable(when, ...PICTURE_FACES) : null;
  // The time keeps its one line, and the first carrier's name leaves it its room.
  const beside = MARK_ROOM - (time ? textWidth(time, TIME_SIZE, ...PICTURE_FACES) + TOP.gap : 0);
  const from = map?.route.origin?.place.name;
  const to = (map?.route.destination ?? map?.route.current?.place)?.name;
  const pipHeight = (width: number) => width * PIP_FRAME.height / PIP_FRAME.width;
  const words = HEADLINE + (facts ? FACTS : 0);
  const height = map ? mapHeight + words + TRACK : TOP.inset + top + BESIDE.gap + Math.max(words, pipHeight(BESIDE.pip)) + TRACK;
  const clear = `rgba(${[1, 3, 5].map((offset) => parseInt(surface.slice(offset, offset + 2), 16)).join(', ')}, `;

  const response = new ImageResponse(
    <div style={{ display: 'flex', flexDirection: 'column', position: 'relative', width: '100%', height: '100%', overflow: 'hidden', borderRadius: u(24), background: surface, color: INK, fontFamily: GEIST.name }}>
      {map && <div style={{ display: 'flex', position: 'relative', width: u(WIDTH), height: u(mapHeight) }}>
        <Drawing svg={map.svg} width={WIDTH} height={mapHeight} style={{ position: 'absolute', left: 0, top: 0 }} />
        {map.labels.map((label) => <div key={label.id} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'absolute', left: u(label.x), top: u(label.y), width: u(label.width), height: u(22),
          borderRadius: u(7), color: tone, whiteSpace: 'nowrap', lineHeight: 1,
          // A country is named in spaced capitals on the bare map; a town on a chip of the card's surface.
          ...(label.kind === 'area' ? { fontSize: u(10.5), letterSpacing: u(.84) } : { fontSize: u(LABEL_SIZE), background: `${clear}.92)`, ...heavy(.25, tone) }),
        }}>{label.text}</div>)}
        {/* The drawing fades into the card where the words begin; Pip stands in front of the fade. */}
        <div style={{ display: 'flex', position: 'absolute', left: 0, top: 0, width: u(WIDTH), height: u(mapHeight), backgroundImage: `linear-gradient(to bottom, ${clear}0) 78%, ${surface} 100%)` }} />
        {map.pip && <Drawing svg={pipSvg(tint, open)} width={map.pip.width} height={pipHeight(map.pip.width)} style={{ position: 'absolute', left: u(map.pip.x), top: u(map.pip.y) }} />}
      </div>}
      <div style={{
        display: 'flex', height: u(top),
        ...(map ? { position: 'absolute', left: u(TOP.left), right: u(TOP.right), top: u(TOP.inset) } : { position: 'relative', margin: `${u(TOP.inset)}px ${u(TOP.right)}px 0 ${u(TOP.left)}px` }),
      }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {carrier && <CarrierMark carrier={carrier} room={beside} />}
          {second && <div style={{ display: 'flex', marginTop: u(MARK_GAP) }}><CarrierMark carrier={second} room={MARK_ROOM} /></div>}
        </div>
        {time && <div style={{ display: 'flex', alignItems: 'center', position: 'absolute', right: 0, top: 0, height: u(TOP.height), fontSize: u(TIME_SIZE), color: tone, whiteSpace: 'nowrap' }}>{time}</div>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${u(20)}px`, ...(map ? {} : { marginTop: u(BESIDE.gap) }) }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: u(headlineSize), lineHeight: `${u(HEADLINE)}px`, letterSpacing: u(-.8 * headlineSize / 28), whiteSpace: 'nowrap', ...heavy(.7, INK) }}>{headline}</div>
          {facts && <div style={{ display: 'flex', marginTop: u(8), fontSize: u(15), lineHeight: 1.5, color: tone, whiteSpace: 'nowrap', ...heavy(.2, tone) }}>{facts}</div>}
        </div>
        {!map && <Drawing svg={pipSvg(tint, open)} width={BESIDE.pip} height={pipHeight(BESIDE.pip)} />}
      </div>
      <div style={{ display: 'flex', padding: `${u(18)}px ${u(20)}px ${u(20)}px` }}>
        {CORE_STAGES.map((step, index) => <div key={step} style={{
          display: 'flex', flex: 1, height: u(3), marginLeft: index ? u(4) : 0, borderRadius: u(1.5),
          background: index <= reached ? mix(tone, surface, .45) : mix(surface, INK, .14),
        }} />)}
      </div>
    </div>,
    { width: CARD_PIXELS, height: Math.round(u(height)), fonts: PICTURE_FONTS },
  );
  return {
    png: new Uint8Array(await response.arrayBuffer()),
    ends: from && to && from !== to ? { from, to } : null,
    mapped: map !== null,
  };
}
