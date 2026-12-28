import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { I18nProvider } from '../i18n';
import { useAccountPush } from './accountPush';
import type { ApiAuth } from './apiClient';
import { LANGUAGE_SETTLES_MS } from './followLanguage';
import { followPushNotificationLocale, renewPushSubscription } from './pushNotifications';

vi.mock('./pushNotifications', () => ({ followPushNotificationLocale: vi.fn(async () => undefined), renewPushSubscription: vi.fn(async () => true) }));

const auth: ApiAuth = { userId: 'user-1', getAccessToken: async () => 'token' };
const wrapper = ({ children }: { children: ReactNode }) => <I18nProvider initialLocale="en">{children}</I18nProvider>;
const settle = () => act(async () => { await vi.advanceTimersByTimeAsync(LANGUAGE_SETTLES_MS); });

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.clearAllMocks(); });

it('brings a signed-in account’s alerts back, then gives them the app’s language, whatever came of the first', async () => {
  const { rerender } = renderHook(({ signedIn }: { signedIn?: ApiAuth }) => useAccountPush(signedIn), { wrapper, initialProps: {} });
  await settle();
  expect(renewPushSubscription).not.toHaveBeenCalled();

  vi.mocked(renewPushSubscription).mockRejectedValueOnce(new Error('offline'));
  rerender({ signedIn: auth });
  await settle();
  expect(renewPushSubscription).toHaveBeenCalledExactlyOnceWith('en', auth);
  expect(followPushNotificationLocale).toHaveBeenCalledExactlyOnceWith('en', auth);
  expect(vi.mocked(renewPushSubscription).mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(followPushNotificationLocale).mock.invocationCallOrder[0]);
});
