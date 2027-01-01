import 'server-only';

import { createHash, randomBytes, randomInt } from 'node:crypto';

const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

function randomText(length: number): string {
  return Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
}

export type KeyMode = 'live' | 'test';

export interface NewKey { key: string; hash: string; hint: string }

/** A key for a shop: `peek_live_` or `peek_test_`, then 32 letters and digits. Only its hash is kept. */
export function newKey(mode: KeyMode): NewKey {
  const key = `peek_${mode}_${randomText(32)}`;
  return { key, hash: keyHash(key), hint: key.slice(-4) };
}

export function keyHash(key: string): string {
  return createHash('sha256').update(key).digest('hex');
}

/** Whether a text has a key's shape: anything else is refused without asking the database. */
export function isKey(text: string): boolean {
  return /^peek_(?:live|test)_[0-9A-Za-z]{32}$/.test(text);
}

export const PARCEL_ID = /^pcl_[0-9A-Za-z]{22}$/;
export const CALLBACK_ID = /^msg_[0-9A-Za-z]{22}$/;

/** The id of a parcel (`pcl`) or of a call to a shop's server (`msg`). */
export function newId(kind: 'pcl' | 'msg'): string {
  return `${kind}_${randomText(22)}`;
}

/** The secret a shop's calls are signed with, as Standard Webhooks writes one. */
export function newCallbackSecret(): string {
  return `whsec_${randomBytes(32).toString('base64')}`;
}
