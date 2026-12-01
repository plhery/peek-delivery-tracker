import { describe, expect, it } from 'vitest';
import { appleSignInConfiguration } from './appleSignIn';
import { emailSettings } from './email/config';
import { SettingError, settingReason } from './settingError';
import { siteHosts } from './siteHosts';

describe('settingReason', () => {
  it('gives the message of a setting the server cannot start with', () => {
    expect(settingReason(new SettingError('SMTP_HOST needs EMAIL_FROM'))).toBe('SMTP_HOST needs EMAIL_FROM');
    let thrown: unknown;
    try {
      emailSettings({ NODE_ENV: 'test', SMTP_HOST: 'smtp.example.com' });
    } catch (error) {
      thrown = error;
    }
    expect(settingReason(thrown)).toBe('SMTP_HOST needs EMAIL_FROM');
    expect(() => siteHosts({ NODE_ENV: 'test', CANONICAL_ORIGIN: 'ftp://peek.example.com' })).toThrow(SettingError);
    expect(() => appleSignInConfiguration({ NODE_ENV: 'test', APPLE_SIGN_IN_KEY_ID: 'KEY1234567' })).toThrow(SettingError);
  });

  it('gives nothing of any other error, whose message may hold a value', () => {
    expect(settingReason(new Error('connect ECONNREFUSED db.internal:5432'))).toBeUndefined();
    expect(settingReason(new TypeError('Invalid URL'))).toBeUndefined();
    expect(settingReason('SMTP_HOST needs EMAIL_FROM')).toBeUndefined();
  });
});
