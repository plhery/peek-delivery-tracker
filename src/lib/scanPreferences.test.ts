import { describe, expect, it } from 'vitest';
import { scanPreferences, scanPreferenceMetadata } from './scanPreferences';

describe('scan preferences', () => {
  it('defaults off and accepts only booleans', () => {
    expect(scanPreferences(undefined)).toEqual({ lastScanLocation: false, lastScanTime: false });
    expect(scanPreferences({ peek_last_scan_location: 'true', peek_last_scan_time: true })).toEqual({ lastScanLocation: false, lastScanTime: true });
    expect(scanPreferences({ peek_last_scan_location: true })).toEqual({ lastScanLocation: true, lastScanTime: false });
  });
  it('only writes changed presentation keys', () => {
    expect(scanPreferenceMetadata({ lastScanLocation: false })).toEqual({ peek_last_scan_location: false });
    expect(scanPreferenceMetadata({ lastScanTime: true })).toEqual({ peek_last_scan_time: true });
    expect(scanPreferenceMetadata({})).toEqual({});
  });
});
