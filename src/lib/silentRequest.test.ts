import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DESKTOP_EDGE, restoreAlertBrowser, stubAlertBrowser, stubBell } from '../test/alertBrowser';
import { askForNotifications, mayStaySilent, useOnceAllowed } from './silentRequest';

const CHROME = DESKTOP_EDGE.replace(/ Edg\/.*/, '');

afterEach(() => { vi.useRealTimers(); restoreAlertBrowser(); });

/** A browser that answers `answer` after `ms`; `question`: it takes the reader out of the page to ask. */
async function ask({ userAgent = DESKTOP_EDGE, answer = 'default', ms = 1_500, question = false }: {
  userAgent?: string; answer?: 'default' | 'granted' | 'denied'; ms?: number; question?: boolean;
} = {}) {
  vi.useFakeTimers();
  const { requestPermission } = stubAlertBrowser({ answer, userAgent });
  requestPermission.mockImplementation(async () => {
    if (question) window.dispatchEvent(new Event('blur'));
    await new Promise((resolve) => { setTimeout(resolve, ms); });
    return answer;
  });
  const asked = askForNotifications();
  await vi.advanceTimersByTimeAsync(ms);
  return asked;
}

describe('askForNotifications', () => {
  it('knows Edge kept its question behind the bell', async () => {
    expect(await ask()).toEqual({ permission: 'default', silent: true });
  });

  it.each([
    ['the reader closed the question', { question: true }],
    ['the question stood for a while', { ms: 6_000 }],
    ['the reader said no', { answer: 'denied' as const }],
    ['the reader said yes', { answer: 'granted' as const }],
    ['another browser answers', { userAgent: CHROME }],
  ])('is not silence when %s', async (_, browser) => {
    expect(await ask(browser)).toEqual({ permission: (browser as { answer?: string }).answer ?? 'default', silent: false });
  });

  it('asks nothing once notifications are allowed', async () => {
    const { requestPermission } = stubAlertBrowser({ permission: 'granted', userAgent: DESKTOP_EDGE });
    expect(await askForNotifications()).toEqual({ permission: 'granted', silent: false });
    expect(requestPermission).not.toHaveBeenCalled();
  });
});

describe('useOnceAllowed', () => {
  it('gives one yes to the last place that asked and is still there', async () => {
    stubAlertBrowser({ userAgent: DESKTOP_EDGE });
    const bell = stubBell();
    const [card, settings] = [renderHook(() => useOnceAllowed()), renderHook(() => useOnceAllowed())];
    const [fromCard, fromSettings] = [vi.fn(), vi.fn()];
    card.result.current(fromCard);
    settings.result.current(fromSettings);
    await bell.answer('default');
    await bell.answer('granted');
    await bell.answer('granted');
    expect(fromSettings).toHaveBeenCalledOnce();
    expect(fromCard).not.toHaveBeenCalled();

    card.result.current(fromCard);
    settings.result.current(fromSettings);
    settings.unmount();
    await bell.answer('default');
    await bell.answer('granted');
    expect(fromCard).toHaveBeenCalledOnce();
    expect(fromSettings).toHaveBeenCalledOnce();
  });
});

it('expects silence of desktop Edge only', () => {
  expect(mayStaySilent(DESKTOP_EDGE)).toBe(true);
  expect(mayStaySilent(CHROME)).toBe(false);
  expect(mayStaySilent('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Mobile Safari/537.36 EdgA/157.0.0.0')).toBe(false);
  expect(mayStaySilent('Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 EdgiOS/157.0 Mobile/15E148 Safari/604.1')).toBe(false);
});
