import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import de from '../../shared/locales/de.json';
import en from '../../shared/locales/en.json';
import { ENGLISH_FEEDBACK_WORDS, FEEDBACK_WORDS } from '../lib/feedbackWords';
import { SUPPORTED_LOCALES, type Locale } from '../lib/locale';
import { messagesFor } from '../server/requestLocale';
import type { MessageKey, Messages } from '../i18n';

vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }));

const words = (locale: Locale) => Object.fromEntries(FEEDBACK_WORDS.map((key) => [key, messagesFor(locale)[key]])) as Partial<Messages>;
/** The screens the server writes, with the button of each. */
const SCREENS: [MessageKey, MessageKey, MessageKey][] = [
  ['web.notFoundTitle', 'web.notFoundDescription', 'web.backHome'],
  ['offline.title', 'offline.description', 'app.tryAgain'],
  ['maintenance.title', 'maintenance.description', 'app.tryAgain'],
];

beforeEach(() => { vi.resetModules(); window.localStorage.clear(); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); document.cookie = 'sdt.locale=; Path=/; Max-Age=0'; });

it.each(SUPPORTED_LOCALES.filter((locale) => locale !== 'en'))('says all of its words in %s from those the server sends', async (locale) => {
  const messages = messagesFor(locale);
  const { FeedbackScreen } = await import('./FeedbackScreen');
  // Something answers the health check in the server's place.
  vi.stubGlobal('fetch', vi.fn(async () => new Response('error code: 1033', { status: 530 })));
  for (const online of [false, true]) {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);
    for (const [title, description, button] of SCREENS) {
      const down = online && title === 'offline.title';
      const { container } = render(<FeedbackScreen title={title} description={description} initialLocale={locale} initialWords={words(locale)} />);
      const text = (selector: string) => container.querySelector(selector)?.textContent;
      if (down) await waitFor(() => expect(text('h1')).toBe(messages['maintenance.title']));
      expect(text('h1')).toBe(messages[down ? 'maintenance.title' : title]);
      expect(text('.auth-card__intro')).toBe(messages[down ? 'maintenance.description' : description]);
      expect(text('.button')).toBe(messages[button]);
      expect(text('.peek-lockup__tagline')).toBe(messages['app.tagline']);
      expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(SUPPORTED_LOCALES.map((other) => messages[`language.${other}`]));
      expect(screen.getByLabelText(messages['language.label'])).toHaveValue(locale);
      cleanup();
    }
  }
});

it('stays the offline page on a device that says it is online, unless its server is what is down', async () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
  const { FeedbackScreen } = await import('./FeedbackScreen');
  const page = async (answer: () => Promise<Response>) => {
    const request = vi.fn(answer);
    vi.stubGlobal('fetch', request);
    render(<FeedbackScreen title="offline.title" description="offline.description" />);
    await waitFor(() => expect(request).toHaveBeenCalledWith('/health', expect.objectContaining({ cache: 'no-store' })));
    await act(async () => { await Promise.resolve(); });
    const words = screen.getByRole('heading', { level: 1 }).textContent;
    cleanup();
    return words;
  };
  expect(await page(async () => { throw new TypeError('Failed to fetch'); })).toBe(en['offline.title']);
  // The line is back, and the server was never down.
  expect(await page(async () => Response.json({ ok: true }))).toBe(en['offline.title']);
  expect(await page(async () => Response.json({ ok: false }, { status: 503 }))).toBe(en['maintenance.title']);
});

it('has its English words itself, for a page that failed before any language was there', async () => {
  expect(ENGLISH_FEEDBACK_WORDS).toEqual(Object.fromEntries(Object.keys(ENGLISH_FEEDBACK_WORDS).map((key) => [key, en[key as MessageKey]])));
  for (const locale of SUPPORTED_LOCALES) expect(ENGLISH_FEEDBACK_WORDS).toHaveProperty([`language.${locale}`]);
  vi.doMock('../lib/wordsInHand', () => ({ wordsInHand: new Map() }));
  const reload = vi.fn();
  vi.stubGlobal('location', { ...window.location, reload });
  const { FeedbackScreen } = await import('./FeedbackScreen');
  const { container } = render(<FeedbackScreen title="web.errorTitle" description="web.errorDescription" retry={vi.fn()} />);
  expect(container.querySelector('h1')).toHaveTextContent(en['web.errorTitle']);
  expect(container.querySelector('.auth-card__intro')).toHaveTextContent(en['web.errorDescription']);
  expect(container.querySelector('.button')).toHaveTextContent(en['app.tryAgain']);
  expect(container.querySelector('.peek-lockup__tagline')).toHaveTextContent(en['app.tagline']);
  expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(SUPPORTED_LOCALES.map((other) => en[`language.${other}`]));
  expect(screen.getByLabelText(en['language.label'])).toHaveValue('en');
  expect(reload).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

it('changes to another language and back, and keeps its few words to itself', async () => {
  const user = userEvent.setup();
  const { FeedbackScreen } = await import('./FeedbackScreen');
  const { loadMessages } = await import('../i18n');
  render(<FeedbackScreen title="web.notFoundTitle" description="web.notFoundDescription" initialLocale="de" initialWords={words('de')} />);
  await user.selectOptions(screen.getByRole('combobox'), 'fr');
  await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(messagesFor('fr')['web.notFoundTitle']));
  await user.selectOptions(screen.getByRole('combobox'), 'de');
  await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(de['web.notFoundTitle']));
  // Another screen of the same page still gets the whole language.
  expect((await loadMessages('de'))['app.emptyTitle']).toBe(de['app.emptyTitle']);
});

it('asks for the page that was wanted again from the offline page, and for home from the offline page’s own address', async () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  const { FeedbackScreen } = await import('./FeedbackScreen');
  const reload = vi.fn();
  const at = (pathname: string) => vi.stubGlobal('location', { ...window.location, pathname, reload });
  const press = () => {
    const again = screen.getByRole('link', { name: en['app.tryAgain'] });
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    // The browser would follow the link: nothing here can.
    const followed = vi.fn((event: Event) => { const kept = event.defaultPrevented; event.preventDefault(); return !kept; });
    document.addEventListener('click', followed, { once: true });
    act(() => { again.dispatchEvent(click); });
    return followed.mock.results[0]?.value as boolean;
  };
  at('/p/k7Qm2xHd9RtW');
  render(<FeedbackScreen title="offline.title" description="offline.description" />);
  expect(press()).toBe(false);
  expect(reload).toHaveBeenCalledOnce();
  at('/~offline');
  expect(press()).toBe(true);
  expect(reload).toHaveBeenCalledOnce();
  expect(screen.getByRole('link', { name: en['app.tryAgain'] })).toHaveAttribute('href', '/');
});
