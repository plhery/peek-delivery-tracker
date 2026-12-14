import { afterEach, describe, expect, it } from 'vitest';
import { DEVICE_POSTCODE_STORAGE_KEY, devicePostcode, devicePostcodeHeaders, saveDevicePostcode } from './devicePostcode';

afterEach(() => window.localStorage.clear());

describe('the delivery postcode this device keeps', () => {
  it('says nothing until one is saved, the postcode once saved, and none once forgotten', () => {
    expect(devicePostcode()).toBeNull();
    expect(devicePostcodeHeaders()).toEqual({});
    saveDevicePostcode({ postcode: ' sw1a   1aa ', country: 'GB' });
    expect(devicePostcode()).toEqual({ postcode: 'SW1A 1AA', country: 'GB' });
    expect(devicePostcodeHeaders()).toEqual({ 'X-Peek-Postcode': 'GB SW1A 1AA' });
    saveDevicePostcode(null);
    expect(devicePostcode()).toBeNull();
    expect(devicePostcodeHeaders()).toEqual({ 'X-Peek-Postcode': 'none' });
  });

  it('reads a damaged or foreign value as none ever saved', () => {
    for (const stored of ['{', '"8001"', '{"postcode":"8001"}', '{"postcode":"8001","country":"Switzerland"}', '{"postcode":"x","country":"CH"}']) {
      window.localStorage.setItem(DEVICE_POSTCODE_STORAGE_KEY, stored);
      expect(devicePostcode()).toBeNull();
      expect(devicePostcodeHeaders()).toEqual({});
    }
  });
});
