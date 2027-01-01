import { describe, expect, it } from 'vitest';
import { GET } from '../../app/widgets/pictures/[file]/route';
import { carrierInfo } from '../lib/carriers';
import { widgetPalette, widgetPictureFile } from '../lib/widgetPictures';
import { wordmark } from './carrierDrawings';
import { drawWidgetPicture, surfaceTint } from './widgetPictures';

const dhl = carrierInfo('dhl');
const size = (png: ArrayBuffer) => {
  const view = new DataView(png);
  return [view.getUint32(16), view.getUint32(20)];
};
const get = (file: string) => GET(new Request(`https://peektracker.com/widgets/pictures/${file}`), { params: Promise.resolve({ file }) });
const channels = (hex: string) => [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16));
const distance = (first: number[], second: number[]) => Math.hypot(...first.map((value, index) => value - second[index]!));

describe("the Windows widget's pictures, drawn", () => {
  it('draws a truck, and a surface at twice its size, as PNGs sharp on the board', async () => {
    expect(size(await drawWidgetPicture({ kind: 'truck', carrier: dhl, theme: 'dark' }))).toEqual([96, 63]);
    expect(size(await drawWidgetPicture({ kind: 'surface', carrier: dhl, theme: 'light', width: 268, height: 116, radius: 14 }))).toEqual([536, 232]);
  });

  it("writes a carrier's Chinese name, or its Latin one where the face lacks a character of it", () => {
    expect(wordmark({ ...carrierInfo('zto'), name: '中通快递' }).name).toBe('中通快递');
    expect(wordmark({ ...carrierInfo('slkd'), name: '昇隆国际' }).name).toBe('SLKD');
  });

  it("tints a surface for a board that doesn't say its theme closer to the carrier's colours than the board is", () => {
    for (const id of ['dhl', 'ups', 'la-poste', 'gls-de', 'royal-mail', 'fedex', 'unknown'] as const) {
      const palette = widgetPalette(carrierInfo(id));
      const { rgb, alpha } = surfaceTint(palette);
      let tinted = 0;
      let plain = 0;
      for (const [board, surface] of [['#f6f6f6', palette['surface-light']], ['#2c2c2c', palette['surface-dark']]] as const) {
        const on = channels(board).map((value, index) => rgb[index]! * alpha + value * (1 - alpha));
        tinted += distance(on, channels(surface));
        plain += distance(channels(board), channels(surface));
      }
      expect(tinted, id).toBeLessThanOrEqual(plain);
    }
  });

  it('serves a picture for good, sends an older key to its name now, and finds no other', async () => {
    const file = widgetPictureFile({ kind: 'surface', carrier: dhl, theme: 'any', width: 130, height: 82, radius: 12 });
    const response = await get(file);
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('image/png');
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    const moved = await get(file.replace(/^surface\.dhl\.[a-z0-9]+\./, 'surface.dhl.old1.'));
    expect([moved.status, moved.headers.get('Location')]).toEqual([302, file]);
    const missing = await get('surface.dhl.old1.4000x4000.0.light.png');
    expect([missing.status, missing.headers.get('Cache-Control')]).toEqual([404, 'no-store']);
  });
});
