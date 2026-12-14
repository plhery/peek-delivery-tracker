import { useSyncExternalStore } from 'react';

/**
 * The delivery postcode a guest saves in Settings, kept on this device with its country. Peek gives it to their lookups
 * as it gives an account the one saved in its Settings (src/server/accountPostcode.ts): the requests this device makes
 * with a link's owner key, and the lookups it makes, send it (`X-Peek-Postcode`), and `none` once it is forgotten, and
 * the link keeps it; no one with the link sees it. The add field offers it first. An account's stays with the account.
 */
export const DEVICE_POSTCODE_STORAGE_KEY = 'sdt.deliveryPostcode.v1'; // gitleaks:allow -- public localStorage name
const eventName = 'device-postcode-change';

export interface DevicePostcode { postcode: string; country: string }

// As postcodeCountry.ts reads them, without the carrier catalog it carries: every page's requests read this file.
const printed = (postcode: string) => postcode.trim().toUpperCase().replace(/\s+/g, ' ');
const anyCountryPostcode = (postcode: string) => /^(?=.{3,12}$)(?=.*\d)[A-Z0-9]+(?:[ -][A-Z0-9]+)*$/.test(postcode);

// Storage that cannot be read or written leaves the postcode working for as long as the page lives.
let memory: string | null = null;
let storageFailed = false;
/** `undefined` when none was ever saved here; `null` once it was forgotten, which the next requests tell the server. */
let cached: { raw: string | null; value: DevicePostcode | null | undefined } = { raw: null, value: undefined };

function stored(): string | null {
  if (storageFailed) return memory;
  try { return window.localStorage.getItem(DEVICE_POSTCODE_STORAGE_KEY); } catch { return memory; }
}

function parsed(raw: string | null): DevicePostcode | null | undefined {
  if (!raw) return undefined;
  try {
    const value: unknown = JSON.parse(raw);
    if (value === null) return null;
    if (!value || typeof value !== 'object') return undefined;
    const { postcode, country } = value as Partial<DevicePostcode>;
    return typeof postcode === 'string' && anyCountryPostcode(postcode) && typeof country === 'string' && /^[A-Z]{2}$/.test(country)
      ? { postcode, country } : undefined;
  } catch {
    // A damaged one is none.
    return undefined;
  }
}

function read(): DevicePostcode | null | undefined {
  const raw = stored();
  if (raw !== cached.raw) cached = { raw, value: parsed(raw) };
  return cached.value;
}

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== DEVICE_POSTCODE_STORAGE_KEY) return;
    storageFailed = false;
    notify();
  };
  window.addEventListener(eventName, notify);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(eventName, notify);
    window.removeEventListener('storage', onStorage);
  };
}

/** The delivery postcode this device keeps, or null when it keeps none. */
export function devicePostcode(): DevicePostcode | null {
  return read() ?? null;
}

/** The delivery postcode this device keeps, as it changes. */
export function useDevicePostcode(): DevicePostcode | null {
  return useSyncExternalStore(subscribe, devicePostcode, () => null);
}

/** Keeps the delivery postcode on this device, printed as carriers read it, or forgets it (`null`). */
export function saveDevicePostcode(value: DevicePostcode | null): void {
  memory = JSON.stringify(value ? { postcode: printed(value.postcode), country: value.country } : null);
  try {
    window.localStorage.setItem(DEVICE_POSTCODE_STORAGE_KEY, memory);
    storageFailed = false;
  } catch {
    storageFailed = true;
  }
  window.dispatchEvent(new Event(eventName));
}

/** What a request made with a link's owner key, or a lookup, tells the server of this device's postcode: nothing until one is saved. */
export function devicePostcodeHeaders(): Record<string, string> {
  const value = read();
  if (value === undefined) return {};
  return { 'X-Peek-Postcode': value ? `${value.country} ${value.postcode}` : 'none' };
}
