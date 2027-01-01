import { act, render, screen } from '@testing-library/react';
import { StrictMode, type ReactNode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { messagesFor } from './server/requestLocale';
import { SUPPORTED_LOCALES, type Locale } from './lib/locale';

// What `next/dynamic` is in a build of the App Router; outside one it is the Pages Router's, which waits another way.
vi.mock('next/dynamic', async () => ({ default: (await import('next/dist/shared/lib/app-dynamic')).default }));
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }));

/** The page as a browser has it before any language's words are there. */
async function freshPage() {
  vi.resetModules();
  vi.doMock('./lib/wordsInHand', () => ({ wordsInHand: new Map() }));
  const { PageWords } = await import('./PageWords');
  const { LanguageControl, useI18n } = await import('./i18n');
  function Title() {
    const { t } = useI18n();
    return <h1>{t('app.emptyTitle')}</h1>;
  }
  const page = (locale: Locale, more?: ReactNode) => <StrictMode><PageWords locale={locale}><Title />{more}</PageWords></StrictMode>;
  return { page, LanguageControl, ...await import('./lib/inPlace'), loadMessages: (await import('./i18n')).loadMessages };
}

beforeEach(() => { window.localStorage.clear(); document.cookie = 'sdt.locale=; Path=/; Max-Age=0'; });

it.each(SUPPORTED_LOCALES)('draws a page in %s with the words fetched for it', async (locale) => {
  const { page } = await freshPage();
  const { container } = render(page(locale));
  // Never another language, nor a message's key, while they are on their way.
  expect(container).toBeEmptyDOMElement();
  expect(await screen.findByRole('heading')).toHaveTextContent(messagesFor(locale)['app.emptyTitle']);
});

it('leaves the server\'s page standing until its words are there, then comes alive on it as it is', async () => {
  const server = await freshPage();
  // The server has read the language for an earlier page.
  render(server.page('de')).unmount();
  await act(async () => { await import('../shared/locales/de.json'); });
  const written = renderToString(server.page('de'));
  expect(written).toContain(messagesFor('de')['app.emptyTitle']);

  const browser = await freshPage();
  const container = document.body.appendChild(document.createElement('div'));
  container.innerHTML = written;
  const heading = container.querySelector('h1');
  const mismatches = vi.fn();
  let root!: ReturnType<typeof hydrateRoot>;
  act(() => { root = hydrateRoot(container, browser.page('de'), { onRecoverableError: mismatches }); });
  expect(container.innerHTML).toBe(written);
  const alive = () => Object.keys(heading!).some((key) => key.startsWith('__react'));
  expect(alive()).toBe(false);
  for (let tries = 0; tries < 100 && !alive(); tries++) await act(() => new Promise<void>((done) => { setTimeout(done, 20); }));
  expect(alive()).toBe(true);
  expect(container.querySelector('h1')).toBe(heading);
  expect(heading).toHaveTextContent(messagesFor('de')['app.emptyTitle']);
  expect(mismatches).not.toHaveBeenCalled();
  act(() => root.unmount());
  container.remove();
});

it('is there at once in the place of a page that fetched its words, and waits for them elsewhere', async () => {
  const { page, loadMessages, leaveInPlace } = await freshPage();
  await loadMessages('fr');
  // A document that starts with this page is drawn as its server drew it.
  const { container, unmount } = render(page('fr'));
  expect(container).toBeEmptyDOMElement();
  unmount();
  leaveInPlace();
  render(page('fr'));
  expect(screen.getByRole('heading')).toHaveTextContent(messagesFor('fr')['app.emptyTitle']);
});

it('changes to a language the page came without, English included', async () => {
  const { page, LanguageControl } = await freshPage();
  render(page('fr', <LanguageControl />));
  const { default: userEvent } = await import('@testing-library/user-event');
  await userEvent.setup().selectOptions(await screen.findByRole('combobox'), 'en');
  await vi.waitFor(() => expect(screen.getByRole('heading')).toHaveTextContent('No parcels yet'));
});
