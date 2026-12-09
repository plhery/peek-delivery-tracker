import 'server-only';
import type { MetadataRoute } from 'next';
import { appShortcutAddress } from '../lib/appShortcut';
import { WIDGET_TAG, WIDGET_UPDATE_SECONDS } from '../lib/widgetBoard';
import { documentLanguage, type Locale } from '../lib/locale';
import { siteTitle, wordsIn } from './sitePreview';
import { siteName } from './siteSettings';

/**
 * The installed app, named and described in a language. Every language's
 * manifest names the same app (`id`, `start_url` and `scope` are `/`), so
 * installing it from a page in any language gives one app, which opens in the
 * reader's language.
 */
export function webAppManifest(locale: Locale): MetadataRoute.Manifest {
  const t = wordsIn(locale);
  return {
    name: siteTitle(t),
    short_name: siteName(),
    description: t('preview.site.description'),
    lang: documentLanguage(locale),
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#F4F5F1',
    theme_color: '#F4F5F1',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    share_target: {
      action: '/share-target',
      method: 'POST',
      enctype: 'multipart/form-data',
      params: { title: 'title', text: 'text', url: 'url' },
    },
    // The icon's menu, as the Mac's menu bar has them: a right click on Peek in Windows' taskbar or Start menu.
    shortcuts: [
      { name: t('app.addParcel'), url: appShortcutAddress('add'), icons: [{ src: '/icons/shortcut-add.png', sizes: '96x96', type: 'image/png' }] },
      { name: t('menuBar.paste'), url: appShortcutAddress('paste'), icons: [{ src: '/icons/shortcut-paste.png', sizes: '96x96', type: 'image/png' }] },
    ],
    categories: ['shopping', 'productivity', 'utilities'],
    // Windows 11's Widgets Board: the parcels on the way, which the worker draws (src/lib/widgetBoardWorker.ts).
    widgets: [{
      name: t('widget.listGalleryName'),
      short_name: t('widget.listGalleryName'),
      description: t('widget.listGalleryDescription'),
      tag: WIDGET_TAG,
      ms_ac_template: '/widgets/parcels.json',
      type: 'application/json',
      update: WIDGET_UPDATE_SECONDS,
      multiple: false,
      icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
      screenshots: [{ src: `/widgets/parcels-picker-${locale}.png`, sizes: '600x608', type: 'image/png', label: t('widget.listGalleryName') }],
    }],
  } as MetadataRoute.Manifest;
}

/** A language's manifest as its own address answers it: `/manifest.webmanifest` in English, `/de/manifest.webmanifest` in German. */
export function webAppManifestResponse(locale: Locale): Response {
  return new Response(JSON.stringify(webAppManifest(locale)), {
    headers: { 'Content-Type': 'application/manifest+json' },
  });
}
