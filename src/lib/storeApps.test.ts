import { describe, expect, it } from 'vitest';
import { storeAppDevice, storeAppsFor, type StoreApp } from './storeApps';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1';
const IPAD = 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0';
const LINUX = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const CHROMEOS = 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';

describe('storeAppDevice', () => {
  it('names the device by the app made for it', () => {
    expect(storeAppDevice(IPHONE, undefined, 5)).toBe('iphone');
    expect(storeAppDevice(IPAD, undefined, 5)).toBe('ipad');
    // An iPad's Safari says it is a Mac, but takes more than one finger.
    expect(storeAppDevice(MAC, undefined, 5)).toBe('ipad');
    expect(storeAppDevice(MAC, undefined, 0)).toBe('mac');
    expect(storeAppDevice(ANDROID, 'Android', 5)).toBe('android');
    // An Android tablet asking for computer pages names Linux, but Android as its platform.
    expect(storeAppDevice(LINUX, 'Android', 5)).toBe('android');
    expect(storeAppDevice(WINDOWS, 'Windows', 0)).toBe('windows');
  });

  it('names none for a computer with no app of its own, or one it can’t tell', () => {
    expect(storeAppDevice(LINUX, 'Linux', 0)).toBeNull();
    expect(storeAppDevice(CHROMEOS, 'Chrome OS', 0)).toBeNull();
    expect(storeAppDevice('', undefined, 0)).toBeNull();
  });
});

describe('storeAppsFor', () => {
  const every = () => true;
  const without = (...missing: StoreApp[]) => (app: StoreApp) => !missing.includes(app);

  it('lists the device’s own app alone', () => {
    for (const device of ['iphone', 'ipad', 'mac', 'windows'] as const) expect(storeAppsFor(device, every)).toEqual([device]);
  });

  it('lists Android’s app on Google Play and on F-Droid, where the site has it there', () => {
    expect(storeAppsFor('android', every)).toEqual(['android', 'fdroid']);
    expect(storeAppsFor('android', without('fdroid'))).toEqual(['android']);
  });

  it('lists every app the site has where the device has none, or none is known', () => {
    expect(storeAppsFor(null, every)).toEqual(['iphone', 'android', 'mac', 'windows', 'fdroid']);
    expect(storeAppsFor(null, without('mac', 'windows', 'fdroid'))).toEqual(['iphone', 'android']);
    expect(storeAppsFor('windows', without('windows'))).toEqual(['iphone', 'android', 'mac', 'fdroid']);
    expect(storeAppsFor('iphone', without('iphone', 'ipad', 'mac'))).toEqual(['android', 'windows', 'fdroid']);
    expect(storeAppsFor('android', () => false)).toEqual([]);
  });
});
