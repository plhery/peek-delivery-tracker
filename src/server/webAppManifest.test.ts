import { afterEach, describe, expect, it, vi } from 'vitest';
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
    expect({ ...german, name: manifest.name, description: manifest.description, lang: manifest.lang, shortcuts: withoutNames(german.shortcuts) })
      .toEqual({ ...manifest, shortcuts: withoutNames(manifest.shortcuts) });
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
