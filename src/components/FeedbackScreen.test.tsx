import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import de from '../../shared/locales/de.json';
import { FEEDBACK_WORDS } from '../lib/feedbackWords';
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
afterEach(() => { vi.restoreAllMocks(); document.cookie = 'sdt.locale=; Path=/; Max-Age=0'; });

it.each(SUPPORTED_LOCALES.filter((locale) => locale !== 'en'))('says all of its words in %s from those the server sends', async (locale) => {
  const messages = messagesFor(locale);
  const { FeedbackScreen } = await import('./FeedbackScreen');
  for (const online of [false, true]) {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);
    for (const [title, description, button] of SCREENS) {
      const down = online && title === 'offline.title';
      const { container } = render(<FeedbackScreen title={title} description={description} initialLocale={locale} initialWords={words(locale)} />);
      const text = (selector: string) => container.querySelector(selector)?.textContent;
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
