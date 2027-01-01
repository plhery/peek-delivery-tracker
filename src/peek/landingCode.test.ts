import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const order = vi.hoisted((): string[] => []);
vi.mock('../i18n', () => ({ readerLocale: () => 'de', loadMessages: async (locale: string) => { order.push(`${locale} asked`); await Promise.resolve(); order.push(`${locale} here`); } }));
vi.mock('./lookup/doorCode', () => ({ doorCode: { load: async () => { order.push('door'); } } }));
import { fetchLandingCode } from './landingCode';

beforeEach(() => { vi.useFakeTimers(); order.length = 0; });
afterEach(() => { vi.useRealTimers(); document.head.replaceChildren(); });

it('fetches the landing\'s words, then what reads a number', async () => {
  const fetched = fetchLandingCode('fr');
  await vi.runAllTimersAsync();
  await fetched;
  expect(order.splice(0)).toEqual(['fr asked', 'fr here', 'door']);
  // An English page's landing is in the reader's language.
  void fetchLandingCode('en');
  await vi.runAllTimersAsync();
  expect(order).toEqual(['de asked', 'de here', 'door']);
});

it('leaves a slow connection to what the landing is drawn with', async () => {
  void fetchLandingCode('fr');
  // The landing's own scripts come one after the other.
  for (let script = 0; script < 4; script += 1) {
    await vi.advanceTimersByTimeAsync(300);
    document.head.appendChild(document.createElement('link')).dispatchEvent(new Event('load'));
    expect(order).not.toContain('door');
  }
  await vi.advanceTimersByTimeAsync(400);
  expect(order).toContain('door');
});
