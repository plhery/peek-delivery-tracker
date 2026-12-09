import { describe, expect, it } from 'vitest';
import { carrierInfo } from './carriers';
import { readWidgetPictureFile, tileHeight, widgetPictureFile, widgetPictureUrl, WIDGET_SURFACES } from './widgetPictures';

const dhl = carrierInfo('dhl');

describe("the Windows widget's pictures", () => {
  it('names each picture by what it draws, under a key of its drawing and its colours', () => {
    expect(widgetPictureFile({ kind: 'truck', carrier: dhl, theme: 'dark' })).toMatch(/^truck\.dhl\.[a-z0-9]+\.dark\.png$/);
    expect(widgetPictureFile({ kind: 'mark', carrier: dhl, theme: 'light', locale: 'pt-br' })).toMatch(/^mark\.dhl\.[a-z0-9]+\.light\.pt-br\.png$/);
    expect(widgetPictureFile({ kind: 'pip', carrier: dhl, theme: 'light', open: true })).toMatch(/^pip\.dhl\.[a-z0-9]+\.light\.open\.png$/);
    expect(widgetPictureFile({ kind: 'surface', carrier: dhl, theme: 'any', width: 268, height: 116, radius: 14 }))
      .toMatch(/^surface\.dhl\.[a-z0-9]+\.268x116\.14\.any\.png$/);
    expect(widgetPictureUrl('https://peektracker.com', { kind: 'truck', carrier: dhl, theme: 'light' }))
      .toMatch(/^https:\/\/peektracker\.com\/widgets\/pictures\/truck\.dhl\./);
    // Another carrier's colours, another key.
    const key = (file: string) => file.split('.')[2];
    expect(key(widgetPictureFile({ kind: 'truck', carrier: carrierInfo('ups'), theme: 'light' })))
      .not.toBe(key(widgetPictureFile({ kind: 'truck', carrier: dhl, theme: 'light' })));
  });

  it('reads back each name it gives, and an older key as the name it has now', () => {
    const file = widgetPictureFile({ kind: 'surface', carrier: dhl, theme: 'dark', width: 130, height: 82, radius: 12 });
    expect(readWidgetPictureFile(file)).toEqual({
      picture: { kind: 'surface', carrier: dhl, theme: 'dark', width: 130, height: 82, radius: 12 }, file,
    });
    const mark = widgetPictureFile({ kind: 'mark', carrier: dhl, theme: 'light', locale: 'de' });
    expect(readWidgetPictureFile(mark.replace(/\.[a-z0-9]+\.light/, '.old1.light'))?.file).toBe(mark);
  });

  it.each([
    'truck.no-such-carrier.abc.light.png',
    'truck.dhl.abc.sepia.png',
    'mark.dhl.abc.light.xx.png',
    'pip.dhl.abc.light.ajar.png',
    // Only the sizes the layouts draw.
    'surface.dhl.abc.4000x4000.0.light.png',
    'surface.dhl.abc.268x116.14.png',
    'truck.dhl.abc.light.png.svg',
    '../truck.dhl.abc.light.png',
  ])('finds no picture named %s', (file) => {
    expect(readWidgetPictureFile(file)).toBeNull();
  });

  it("draws the surfaces of the widget's layouts alone", () => {
    expect(WIDGET_SURFACES).toEqual(new Set([
      '300x146.0', '300x304.0', '300x462.0',
      `268x${tileHeight('medium', 2)}.14`, `268x${tileHeight('large', 2)}.14`, `268x${tileHeight('large', 3)}.14`,
      '130x82.12',
      ...[tileHeight('medium', 3), tileHeight('medium', 4), tileHeight('large', 4), tileHeight('large', 5), tileHeight('large', 6)].map((height) => `268x${height}.12`),
    ]));
    expect(tileHeight('medium', 2)).toBe(116);
  });
});
