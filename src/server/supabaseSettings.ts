import 'server-only';

import { SettingError } from './settingError';

/** The origin a Supabase address names, or null when it is not an http(s) origin with nothing after it. */
export function httpOrigin(value: string): string | null {
  try {
    const url = new URL(value);
    if (
      !['http:', 'https:'].includes(url.protocol)
      || !url.hostname
      || url.username
      || url.password
      || (url.pathname !== '/' && url.pathname !== '')
      || url.search
      || url.hash
    ) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export interface ServiceSettings {
  /** `SUPABASE_URL`: how the server reaches Supabase, often an internal address. */
  url: string;
  serviceRoleKey: string;
}

/**
 * How the server reaches Supabase with the service role: `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Null when
 * neither is set; one without the other, or an address that is not an origin, throws. The image's `check` command reads
 * it too (docs/SELF-HOSTING.md).
 */
export function serviceSettings(env: NodeJS.ProcessEnv = process.env): ServiceSettings | null {
  const url = env.SUPABASE_URL?.trim() ?? '';
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '';
  if (!url && !serviceRoleKey) return null;
  const origin = httpOrigin(url);
  if (!origin || !serviceRoleKey) {
    throw new SettingError('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required');
  }
  return { url: origin, serviceRoleKey };
}

/**
 * How the server reaches Supabase Auth to check a session: `SUPABASE_URL` and the publishable key
 * (`SUPABASE_PUBLISHABLE_KEY`, or its old name `SUPABASE_ANON_KEY`). Null when neither is set.
 */
export function authSettings(env: NodeJS.ProcessEnv = process.env): { url: string; publishableKey: string } | null {
  const url = env.SUPABASE_URL?.trim() ?? '';
  const publishableKey = env.SUPABASE_PUBLISHABLE_KEY?.trim() || env.SUPABASE_ANON_KEY?.trim() || '';
  if (!url && !publishableKey) return null;
  const origin = httpOrigin(url);
  if (!origin || !publishableKey) {
    throw new SettingError('SUPABASE_URL and a Supabase publishable key are required');
  }
  return { url: origin, publishableKey };
}
