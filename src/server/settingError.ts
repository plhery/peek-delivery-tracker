/**
 * A setting the server cannot start with. Its message names the setting and what it must be, never its value, so the
 * startup log can say why the server stopped on a deployment without Sentry.
 */
export class SettingError extends Error {
  override name = 'SettingError';
}

/** What a startup log may say about why the server stopped: a setting's message, and nothing from any other error. */
export function settingReason(error: unknown): string | undefined {
  return error instanceof Error && error.name === 'SettingError' ? error.message : undefined;
}
