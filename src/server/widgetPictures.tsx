import 'server-only';

import { ImageResponse } from 'next/og';
import type { ReactElement } from 'react';
import { CARRIER_TRUCK, type CarrierPalette } from '../brand';
import { PIP_FRAME } from '../components/map/pipGeometry';
// The catalog, which names any carrier a picture's file asks for (carrierAnswers.ts).
import '../lib/carriers';
import { widgetPalette, type WidgetPictureRequest } from '../lib/widgetPictures';
import { pipSvg, truckSvg, wordmark } from './carrierDrawings';
import { GEIST, PICTURE_FACES, PICTURE_FONTS, textWidth } from './pictureFont';

/** Pictures are drawn this many times their size on the widget, sharp at the board's largest scale. */
const SCALE = 4;
/** A row's truck, and the truck in a mark, as wide as the widget shows them. */
const TRUCK = { width: 24, height: 24 * CARRIER_TRUCK.viewBox.height / CARRIER_TRUCK.viewBox.width };
/** A mark: the truck, then the carrier's name in its colour, as the app's card writes it. */
const MARK = { height: 16, gap: 6, size: 12 };
/** Pip at the largest the widget shows him. */
const PIP_WIDTH = 120;
/** What the board paints behind a widget in each theme. */
const BOARD = { light: '#f6f6f6', dark: '#2c2c2c' };

const channels = (hex: string) => [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16));

/**
 * The one colour, with its opacity, that lies on the board's light background closest to the carrier's light surface,
 * and on its dark one closest to its dark surface: a card's surface on a board that doesn't say its theme, which the
 * board's own background shows through, so that its words, in the board's colours, read on it.
 */
export function surfaceTint(palette: CarrierPalette): { rgb: [number, number, number]; alpha: number } {
  const [light, dark] = [channels(BOARD.light), channels(BOARD.dark)];
  const [onLight, onDark] = [channels(palette['surface-light']), channels(palette['surface-dark'])];
  let best = { rgb: [0, 0, 0] as [number, number, number], alpha: 1, error: Infinity };
  for (let step = 2; step <= 60; step += 1) {
    const alpha = step / 100;
    let error = 0;
    const rgb = [0, 1, 2].map((index) => {
      const ideal = (onLight[index] + onDark[index] - (light[index] + dark[index]) * (1 - alpha)) / (2 * alpha);
      const value = Math.min(255, Math.max(0, Math.round(ideal)));
      error += (value * alpha + light[index] * (1 - alpha) - onLight[index]) ** 2 + (value * alpha + dark[index] * (1 - alpha) - onDark[index]) ** 2;
      return value;
    }) as [number, number, number];
    if (error < best.error) best = { rgb, alpha, error };
  }
  return { rgb: best.rgb, alpha: best.alpha };
}

function tintColor(palette: CarrierPalette): string {
  const { rgb, alpha } = surfaceTint(palette);
  return `rgba(${rgb.join(', ')}, ${alpha})`;
}

const svgSource = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

async function png(element: ReactElement, width: number, height: number, scale = SCALE): Promise<ArrayBuffer> {
  const response = new ImageResponse(element, { width: Math.round(width * scale), height: Math.round(height * scale), fonts: PICTURE_FONTS });
  return response.arrayBuffer();
}

/** The picture, as a PNG with a clear background. */
export async function drawWidgetPicture(picture: WidgetPictureRequest): Promise<ArrayBuffer> {
  const palette = widgetPalette(picture.carrier);
  switch (picture.kind) {
    case 'truck': {
      // eslint-disable-next-line @next/next/no-img-element
      return png(<img src={svgSource(truckSvg(picture.carrier, palette, picture.theme === 'dark'))} width={TRUCK.width * SCALE} height={TRUCK.height * SCALE} alt="" />,
        TRUCK.width, TRUCK.height);
    }
    case 'mark': {
      const brand = palette[`brand-${picture.theme}`];
      const { family, name } = wordmark(picture.carrier);
      const words = name ? MARK.gap + textWidth(family === 'gls' ? `${name}.` : name, MARK.size, ...PICTURE_FACES) + 1 : 0;
      const heavy = (color: string) => ({ WebkitTextStroke: `${.6 * SCALE}px ${color}` });
      return png(<div style={{ display: 'flex', alignItems: 'center', width: '100%', height: '100%', fontFamily: GEIST.name, fontSize: MARK.size * SCALE, color: brand }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={svgSource(truckSvg(picture.carrier, palette, picture.theme === 'dark'))} width={TRUCK.width * SCALE} height={TRUCK.height * SCALE} alt="" />
        {/* DHL's wordmark leans. */}
        {name && <span style={{ marginLeft: MARK.gap * SCALE, ...heavy(brand), ...(family === 'dhl' ? { transform: 'skewX(-12deg)' } : {}) }}>{name}</span>}
        {name && family === 'gls' && <span style={{ color: '#b98a00', ...heavy('#b98a00') }}>.</span>}
      </div>, TRUCK.width + words, MARK.height);
    }
    case 'pip': {
      const tint = { tone: palette[`ink-${picture.theme}`], surface: palette[`surface-${picture.theme}`] };
      const height = PIP_WIDTH * PIP_FRAME.height / PIP_FRAME.width;
      // eslint-disable-next-line @next/next/no-img-element
      return png(<img src={svgSource(pipSvg(tint, picture.open))} width={PIP_WIDTH * SCALE} height={height * SCALE} alt="" />, PIP_WIDTH, height);
    }
    case 'surface': {
      const background = picture.theme === 'any' ? tintColor(palette) : palette[`surface-${picture.theme}`];
      // A flat colour stays sharp drawn at twice its size.
      return png(<div style={{ display: 'flex', width: '100%', height: '100%', borderRadius: picture.radius * 2, background }} />,
        picture.width, picture.height, 2);
    }
  }
}
