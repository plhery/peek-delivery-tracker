import 'server-only';

import { authSettings, httpOrigin, serviceSettings } from './supabaseSettings';
import { siteAuth } from './siteSettings';
import { SupabaseServiceClient } from './supabase';

interface ServiceRuntime {
  signature: string;
  client: SupabaseServiceClient;
}

const globalRuntime = globalThis as typeof globalThis & {
  __deliveryServiceRuntime?: ServiceRuntime;
};

/**
 * The Supabase origins a page may connect to: the one built into its scripts, and the public one resolved by
 * `siteAuth()` (`SUPABASE_PUBLIC_URL`, then runtime `NEXT_PUBLIC_SUPABASE_URL`, then the built one).
 * Never exposes the server-only `SUPABASE_URL`.
 */
export function pageSupabaseOrigins(env: NodeJS.ProcessEnv = process.env): string[] {
  const built = httpOrigin(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '');
  const runtimePublic = httpOrigin(env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '');
  const configured = httpOrigin(siteAuth(env)?.url ?? '');
  return [...new Set([built, runtimePublic, configured].filter((origin): origin is string => origin !== null))];
}

export function authConfiguration(): { url: string; publishableKey: string } | null {
  return authSettings();
}

export function serviceClient(): SupabaseServiceClient | null {
  const settings = serviceSettings();
  if (!settings) return null;
  const signature = `${settings.url}\u0000${settings.serviceRoleKey}`;
  if (globalRuntime.__deliveryServiceRuntime?.signature !== signature) {
    globalRuntime.__deliveryServiceRuntime = {
      signature,
      client: new SupabaseServiceClient(settings.url, settings.serviceRoleKey),
    };
  }
  return globalRuntime.__deliveryServiceRuntime.client;
}

export function deliveryServiceConfigured(): boolean {
  try {
    return serviceClient() !== null;
  } catch {
    return false;
  }
}
