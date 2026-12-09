import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SUPPORTED_LOCALES } from '../lib/locale';
import { stubPeekEnv } from '../test/peekEnv';
import { webAppManifestResponse } from './webAppManifest';

afterEach(() => { vi.unstubAllEnvs(); });

/** A language's manifest as its address answers it. */
async function manifestIn(locale: 'en' | 'de') {
  const response = webAppManifestResponse(locale);
  expect(response.headers.get('Content-Type')).toBe('application/manifest+json');
  return await response.json() as Record<string, unknown>;
}

describe('the installed app', () => {
  it('is Peek on Peek’s own site, opening at its root and receiving what is shared to it', async () => {
    stubPeekEnv();
    const manifest = await manifestIn('en');
    expect(manifest).toMatchObject({
      name: 'Peek — Universal Parcel Tracker',
      short_name: 'Peek',
      description: 'Private parcel tracking, with notifications and history synced across your devices.',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      id: '/',
    });
    expect(manifest.share_target).toEqual({
      action: '/share-target',
      method: 'POST',
      enctype: 'multipart/form-data',
      params: { title: 'title', text: 'text', url: 'url' },
    });
  });

  it('is the same app installed from a page in any language, described in that language', async () => {
    stubPeekEnv();
    const [manifest, german] = await Promise.all([manifestIn('en'), manifestIn('de')]);
    expect(german.lang).toBe('de');
    expect(german.description).not.toBe(manifest.description);
    const names = (shortcuts: unknown) => (shortcuts as { name: string }[]).map(({ name }) => name);
    expect(names(german.shortcuts)).toEqual(['Paket hinzufügen', 'Sendungsnummer einfügen']);
    const withoutNames = (shortcuts: unknown) => (shortcuts as { name: string }[]).map((shortcut) => ({ ...shortcut, name: undefined }));
    const widgetWithoutWords = (widgets: unknown) => (widgets as Record<string, unknown>[]).map((widget) => ({
      ...widget, name: undefined, short_name: undefined, description: undefined, screenshots: undefined,
    }));
    expect((german.widgets as Array<{ name: string }>)[0]!.name).toBe('Pakete');
    expect({
      ...german, name: manifest.name, description: manifest.description, lang: manifest.lang,
      shortcuts: withoutNames(german.shortcuts), widgets: widgetWithoutWords(german.widgets),
    }).toEqual({ ...manifest, shortcuts: withoutNames(manifest.shortcuts), widgets: widgetWithoutWords(manifest.widgets) });
  });

  it('puts the parcels on their way on Windows 11’s Widgets Board, with a picture of it in each language', async () => {
    stubPeekEnv();
    expect((await manifestIn('en')).widgets).toEqual([{
      name: 'Parcels',
      short_name: 'Parcels',
      description: 'See the parcels on their way at a glance, the next one first.',
      tag: 'parcels',
      ms_ac_template: '/widgets/parcels.json',
      type: 'application/json',
      update: 3_600,
      multiple: false,
      icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
      screenshots: [{ src: '/widgets/parcels-picker-en.png', sizes: '600x608', type: 'image/png', label: 'Parcels' }],
    }]);
    for (const locale of SUPPORTED_LOCALES) {
      const picture = readFileSync(resolve(import.meta.dirname, `../../public/widgets/parcels-picker-${locale}.png`));
      // A PNG's width and height, at bytes 16 and 20.
      expect([picture.readUInt32BE(16), picture.readUInt32BE(20)]).toEqual([600, 608]);
    }
  });

  it('offers adding and pasting a parcel from its icon’s menu, each opening the app for that task', async () => {
    stubPeekEnv();
    const manifest = await manifestIn('en');
    expect(manifest.shortcuts).toEqual([
      { name: 'Add parcel', url: '/?shortcut=add', icons: [{ src: '/icons/shortcut-add.png', sizes: '96x96', type: 'image/png' }] },
      { name: 'Paste tracking number', url: '/?shortcut=paste', icons: [{ src: '/icons/shortcut-paste.png', sizes: '96x96', type: 'image/png' }] },
    ]);
    expect(manifest.categories).toEqual(['shopping', 'productivity', 'utilities']);
  });

  it('takes the site’s name at each request, and is a plain parcel tracker without one', async () => {
    expect((await manifestIn('en')).short_name).toBe('Parcel Tracker');
    vi.stubEnv('SITE_NAME', 'Colis');
    expect((await manifestIn('en')).short_name).toBe('Colis');
  });
});
