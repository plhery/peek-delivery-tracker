import 'server-only';

import { createHash } from 'node:crypto';
import { accountList, listsAccount, type AccountList } from '../accountList';
import { SettingError } from '../settingError';

/**
 * Import from shops: the apps read a reader's orders in the shop's own pages, signed in on the phone, and add the
 * parcels the reader picks (docs/ARCHITECTURE.md). It is off for every account the settings don't open it to.
 */
export interface ShopImportSettings {
  /** The accounts it is open to, by id (`SHOP_IMPORT_ACCOUNTS`), or every account (`*`). */
  accounts: AccountList;
  /** The share of the other accounts it is open to, 0 to 100, by a hash of the account id (`SHOP_IMPORT_PERCENT`). */
  percent: number;
  /** Shops and sites paused without a commit (`SHOP_IMPORT_PAUSED`: `amazon`, `amazon.de`). */
  paused: ReadonlySet<string>;
}

const PAUSED_ENTRY = /^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/;

/**
 * Reads the settings: null when no account may import, which leaves every route of it answering 404. A malformed
 * setting throws, so a deployment fails at startup.
 */
export function shopImportSettings(env: NodeJS.ProcessEnv = process.env): ShopImportSettings | null {
  let accounts: AccountList;
  try {
    accounts = accountList(env.SHOP_IMPORT_ACCOUNTS, 'SHOP_IMPORT_ACCOUNTS');
  } catch {
    throw new SettingError('SHOP_IMPORT_ACCOUNTS lists account ids, emails, or *');
  }
  const percentText = env.SHOP_IMPORT_PERCENT?.trim() ?? '';
  if (percentText && !/^(?:100|[1-9]?\d)$/.test(percentText)) throw new SettingError('SHOP_IMPORT_PERCENT must be a whole number from 0 to 100');
  const percent = percentText ? Number(percentText) : 0;
  const paused = (env.SHOP_IMPORT_PAUSED ?? '').split(',').map((entry) => entry.trim().toLowerCase()).filter(Boolean);
  if (paused.some((entry) => !PAUSED_ENTRY.test(entry))) throw new SettingError('SHOP_IMPORT_PAUSED lists shops and sites, such as amazon or amazon.de');
  if (!accounts.everyone && !accounts.ids.size && !accounts.emails.size && !percent) return null;
  return { accounts, percent, paused: new Set(paused) };
}

/** The same reading for request handling: a malformed set opens it to no one, and startup reports it. */
export function shopImportConfigured(env: NodeJS.ProcessEnv = process.env): ShopImportSettings | null {
  try {
    return shopImportSettings(env);
  } catch {
    return null;
  }
}

/** Whether the account may import: listed, or in the share `SHOP_IMPORT_PERCENT` opens it to, which keeps an account in as it grows. */
export function shopImportOpenTo(settings: ShopImportSettings, account: { id: string; email?: string | null }): boolean {
  if (listsAccount(settings.accounts, account)) return true;
  if (!settings.percent) return false;
  return createHash('sha256').update(`shop-import:${account.id.toLowerCase()}`).digest().readUInt16BE(0) % 100 < settings.percent;
}
