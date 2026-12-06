import { vi } from 'vitest';
import { PEEK_ENV } from './peekSettings';

export { PEEK_ENV };

/**
 * Sets Peek's own settings for this test; `vi.unstubAllEnvs()` takes them away. No version of the iPhone app is held
 * back and no rating of it is stated, so nothing asks the App Store which version is live or how it is rated; a test
 * of the held-back app or of the rating sets its own.
 */
export function stubPeekEnv(): void {
  for (const [name, value] of Object.entries(PEEK_ENV)) vi.stubEnv(name, value);
  vi.stubEnv('APP_STORE_HELD_BACK', '');
  vi.stubEnv('APP_STORE_RATING', 'off');
}
