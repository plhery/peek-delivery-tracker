import 'server-only';

import { CARRIER_TRUCK, carrierBrandFamily, carrierDecal, litEdge, mix, type CarrierPalette, type TruckDecalShape } from '../brand';
import { PARCEL, flapPoints } from '../components/Icon';
import { PIP_FRAME } from '../components/map/pipGeometry';
import type { CardCarrier } from '../lib/carrierAnswers';
import { carrierInfo } from '../lib/carriers';
import { CARRIER_LIVERIES } from './liveries';
import { PICTURE_FACES, writable } from './pictureFont';

/**
 * The carrier's truck, its name and Pip as pictures draw them, with every paint resolved: a picture has no style sheet.
 * The delivery email's card (email/card.tsx) and the Windows widget's pictures (widgetPictures.tsx) draw these.
 */

/** A drawing's two colours: its ink and the surface it stands on, as `#rrggbb`. */
export interface Tint { tone: string; surface: string }

/** The wordmarks the app sets by hand, by brand family. */
const WORDMARKS: Record<string, string> = { dhl: 'DHL', gls: 'GLS', ups: 'UPS' };

/**
 * The carrier's truck in its own livery. On a dark surface, as the app paints it there, the windshield is lit, the
 * tyres darker with a faint rim, and an outline that would vanish into the surface lights up (`litEdge`).
 */
export function truckSvg(carrier: CardCarrier, palette: CarrierPalette, dark = false): string {
  const { viewBox, strokeWidth, body, cab, windshield, wheels } = CARRIER_TRUCK;
  const paints: CarrierPalette = dark ? { ...palette, edge: litEdge(palette.truck, palette['surface-dark'], palette.edge) } : palette;
  const paint = (value: string) => value.startsWith('#') ? value : paints[value as keyof CarrierPalette];
  const decal = (shape: TruckDecalShape) => shape.type === 'circle' ? `<circle cx="${shape.cx}" cy="${shape.cy}" r="${shape.r}" fill="${paint(shape.fill)}"/>`
    : shape.type === 'polygon' ? `<path d="${shape.d}" fill="${paint(shape.fill)}"/>`
      : `<path d="${shape.d}" stroke="${paint(shape.stroke)}" stroke-width="${shape.strokeWidth}"/>`;
  const { tire, hub } = wheels;
  const tyre = dark
    ? `fill="${tire.dark}" stroke="${tire.rim}" stroke-opacity="${tire.rimOpacity}" stroke-width="${tire.rimWidth}"`
    : `fill="${paint(tire.fill)}"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewBox.width} ${viewBox.height}" fill="none" stroke-linecap="round" stroke-linejoin="round">`
    + `<rect x="${body.x}" y="${body.y}" width="${body.width}" height="${body.height}" rx="${body.rx}" fill="${paint(body.fill)}" stroke="${paint(body.stroke)}" stroke-width="${strokeWidth}"/>`
    + `<path d="${cab.d}" fill="${paint(cab.fill)}" stroke="${paint(cab.stroke)}" stroke-width="${strokeWidth}"/>`
    + `<path d="${windshield.d}" fill="${dark ? windshield.dark : paint(windshield.fill)}"/>`
    + CARRIER_LIVERIES[carrierDecal(carrier.id)].map(decal).join('')
    + wheels.centers.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${tire.r}" ${tyre}/><circle cx="${x}" cy="${y}" r="${hub.r}" fill="${paint(hub.fill)}"/>`).join('')
    + '</svg>';
}

/** The carrier's name as its mark writes it, or its Latin one where the picture's face lacks a character of it. */
export function wordmark(carrier: CardCarrier): { family: string; name: string | null } {
  const family = carrierBrandFamily(carrier.id);
  return { family, name: writable(WORDMARKS[family] ?? carrier.name, ...PICTURE_FACES) ?? writable(carrierInfo(carrier.id).name, ...PICTURE_FACES) };
}

/**
 * Pip as he stands on the parcel's map in the app: his box open once it is
 * delivered, shut and looking up while it waits at its pickup point. The kraft
 * parcel's geometry in the card's ink mixed toward its surface.
 */
export function pipSvg({ tone, surface }: Tint, open: boolean): string {
  const toward = (amount: number) => mix(surface, tone, amount);
  const deep = mix(tone, '#000000', .18);
  const paper = mix(surface, '#ffffff', .62);
  const blush = mix(toward(.56), '#f0707e', .55);
  const flap = (name: keyof typeof PARCEL.flaps, fill: string) => `<polygon points="${flapPoints(PARCEL.flaps[name], open)}" fill="${fill}" stroke="${tone}" stroke-opacity=".24" stroke-width=".7"/>`;
  const glints = [tone, toward(.72), tone, toward(.86), toward(.72), tone];
  // Happy, or his two eyes raised toward the dot above him and his mouth a line.
  const face = open
    ? `<path d="M14.25 37.5Q26.25 21 38.25 37.5M57.75 37.5Q69.75 21 81.75 37.5" stroke="${deep}" stroke-width="4.5" stroke-linecap="round"/>`
      + [25.25, 68.75].map((x) => `<ellipse cx="${x}" cy="55.5" rx="9.75" ry="4.8" fill="${blush}" opacity=".55"/>`).join('')
      + `<path d="M33.75 53.25Q48 78 62.25 53.25Z" fill="${deep}" stroke="${deep}" stroke-width="2.7" stroke-linejoin="round"/>`
      + `<path d="M41.1 66Q48 61.5 54.9 66Q48 71.4 41.1 66Z" fill="${blush}"/>`
    : [26.25, 69.75].map((x) => `<ellipse cx="${x}" cy="33" rx="15" ry="17.25" fill="${paper}"/>`
      + `<circle cx="${x - 2.52}" cy="27.54" r="8.1" fill="${deep}"/><circle cx="${x - 5.22}" cy="24.54" r="2.4" fill="${paper}"/>`).join('')
      + `<path d="M41.25 59.25H54.75" stroke="${deep}" stroke-width="3.6" stroke-linecap="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PIP_FRAME.width} ${PIP_FRAME.height}" fill="none">`
    + `<ellipse cx="150" cy="286" rx="84" ry="10" fill="${deep}" opacity=".14"/>`
    + `<path d="${PARCEL.inside}" fill="${deep}"/>`
    // Shut, two of the flaps are folded under the other two.
    + (open ? flap('backLeft', toward(.62)) : '') + flap('backRight', toward(.4))
    + `<path d="${PARCEL.left}" fill="${toward(.56)}"/><path d="${PARCEL.right}" fill="${toward(.84)}"/>`
    + `<path d="${PARCEL.left}" fill="${paper}" opacity=".07"/>`
    + `<path d="${PARCEL.hairlines}" stroke="${tone}" stroke-opacity=".25" stroke-width=".8"/>`
    + `<path d="${PARCEL.edges}" stroke="${paper}" stroke-width="1" opacity=".4"/>`
    // The face is on the side, under the front flaps: open, the left one is a brim over his eyes.
    + `<g transform="${PARCEL.facePlane}">${face}</g>`
    + (open ? flap('frontRight', toward(.5)) : '') + flap('frontLeft', toward(.36))
    + (open
      ? PARCEL.glints.map(({ x, y, size }, index) => `<path d="${PARCEL.glint}" transform="translate(${x} ${y}) scale(${size / 2})" fill="${glints[index]}"/>`).join('')
      : `<path d="${PARCEL.tape}" fill="${toward(.2)}"/><path d="${PARCEL.seam}" stroke="${toward(.7)}" stroke-opacity=".6" stroke-width="1" stroke-dasharray="3 3"/>`)
    + '</svg>';
}
