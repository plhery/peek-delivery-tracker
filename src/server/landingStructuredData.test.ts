import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubPeekEnv } from '../test/peekEnv';
import de from '../../shared/locales/de.json';
import en from '../../shared/locales/en.json';
import { UPSTREAM_SOURCE } from '../lib/source';
import { jsonForScript, landingStructuredData, peekOrganization } from './landingStructuredData';

afterEach(() => { vi.unstubAllEnvs(); });

describe('landingStructuredData', () => {
  let data: ReturnType<typeof landingStructuredData>;
  beforeEach(() => {
    stubPeekEnv();
    data = landingStructuredData({ origin: new URL('https://peek.example.test'), url: 'https://peek.example.test/', locale: 'en' });
  });

  it('names who makes Peek, with its public source, as one node the other pages name too', () => {
    expect(data['@context']).toBe('https://schema.org');
    expect(data['@graph'][2]).toEqual({
      '@type': 'Organization',
      '@id': 'https://peek.example.test/#organization',
      name: 'Peek',
      url: 'https://peek.example.test/',
      logo: { '@type': 'ImageObject', url: 'https://peek.example.test/icons/icon-512.png' },
      sameAs: [UPSTREAM_SOURCE],
    });
    expect(peekOrganization(new URL('https://peek.example.test'))).toEqual(data['@graph'][2]);
  });

  it('names the site, with the names people search for taken from its host, published by Peek', () => {
    expect(data['@graph'][0]).toEqual({
      '@type': 'WebSite',
      name: 'Peek',
      alternateName: ['Peek Tracker', 'peek.example.test'],
      url: 'https://peek.example.test/',
      inLanguage: ['en', 'de', 'fr', 'it', 'es', 'pt', 'pt-BR', 'pl', 'ru', 'zh', 'uk'],
      publisher: { '@id': 'https://peek.example.test/#organization' },
    });
    const local = landingStructuredData({ origin: new URL('http://127.0.0.1:3000'), url: 'http://127.0.0.1:3000/', locale: 'en' });
    expect(local['@graph'][0]).toMatchObject({ alternateName: ['Peek Tracker', '127.0.0.1'] });
  });

  it('describes the app with the page’s own words, free of charge, and claims nothing else', () => {
    expect(data['@graph'][1]).toEqual({
      '@type': 'WebApplication',
      name: 'Peek',
      alternateName: 'Peek — Universal Parcel Tracker',
      url: 'https://peek.example.test/',
      description: en['preview.landing.description'],
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Web, iOS, macOS, Windows',
      inLanguage: 'en',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    });
    const german = landingStructuredData({ origin: new URL('https://peek.example.test'), url: 'https://peek.example.test/de', locale: 'de' });
    expect(german['@graph'][1]).toMatchObject({ url: 'https://peek.example.test/de', inLanguage: 'de', description: de['preview.landing.description'] });
    // Android once its app is open to everyone on Google Play.
    vi.stubEnv('ANDROID_TEST_GROUP', '');
    const released = landingStructuredData({ origin: new URL('https://peek.example.test'), url: 'https://peek.example.test/', locale: 'en' });
    expect(released['@graph'][1]).toMatchObject({ operatingSystem: 'Web, iOS, macOS, Android, Windows' });
    // Three things are told, and nothing about what others think of them.
    expect(data['@graph']).toHaveLength(3);
  });
});

describe('jsonForScript', () => {
  it('writes JSON that reads back the same and cannot end its element', () => {
    const value = { text: '</script><script>alert(1)</script><!-- & -->', nested: ['a<b', 'c>d', 'e&f', 'Où est mon colis ?'] };
    const written = jsonForScript(value);
    expect(written).not.toMatch(/[<>&]/);
    expect(written).toContain('\\u003c/script\\u003e');
    expect(JSON.parse(written)).toEqual(value);
  });
});
