import 'server-only';

import { SettingError } from '../settingError';

/**
 * Import from shops: the apps read a reader's orders in the shop's own pages, signed in on the phone, and add the
 * parcels the reader picks (docs/ARCHITECTURE.md). Open to every account and guest; the one setting pauses shops or sites.
 */
export interface ShopImportSettings {
  /** Shops and sites paused without a commit (`SHOP_IMPORT_PAUSED`: `amazon`, `amazon.de`). */
  paused: ReadonlySet<string>;
}

const PAUSED_ENTRY = /^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/;

/** Reads the settings. A malformed setting throws, so a deployment fails at startup. */
export function shopImportSettings(env: NodeJS.ProcessEnv = process.env): ShopImportSettings {
  const paused = (env.SHOP_IMPORT_PAUSED ?? '').split(',').map((entry) => entry.trim().toLowerCase()).filter(Boolean);
  if (paused.some((entry) => !PAUSED_ENTRY.test(entry))) throw new SettingError('SHOP_IMPORT_PAUSED lists shops and sites, such as amazon or amazon.de');
  return { paused: new Set(paused) };
}

/** The same reading for request handling: null for a malformed setting, which startup reports. */
export function shopImportConfigured(env: NodeJS.ProcessEnv = process.env): ShopImportSettings | null {
  try {
    return shopImportSettings(env);
  } catch {
    return null;
  }
}
