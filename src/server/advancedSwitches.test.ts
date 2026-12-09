import { describe, expect, it } from 'vitest';
import { notificationPreferences, notificationPreferencesResponse } from './validation';

const OFFERED = ['lastScanLocation', 'lastScanTime'];

describe('advanced switches in the preferences', () => {
  it('takes the switches this server offers, each true or false, and leaves out the rest', () => {
    expect(notificationPreferences({ advanced: { lastScanTime: true } }, OFFERED).advanced).toEqual({ lastScanTime: true });
    expect(notificationPreferences({}, OFFERED).advanced).toBeNull();
    for (const advanced of [{ other: true }, { lastScanTime: 'yes' }, ['lastScanTime'], 'lastScanTime']) {
      expect(() => notificationPreferences({ advanced } as never, OFFERED)).toThrow('Name advanced switches this server offers');
    }
    // None is offered yet.
    expect(() => notificationPreferences({ advanced: { lastScanTime: true } })).toThrow('Name advanced switches this server offers');
    expect(notificationPreferences({ advanced: {} }).advanced).toEqual({});
  });

  it('gives each switch this server offers as on or off', () => {
    expect(notificationPreferencesResponse({ advanced_switches: ['lastScanTime', 'retired'] }, false, OFFERED).advanced)
      .toEqual({ lastScanLocation: false, lastScanTime: true });
    expect(notificationPreferencesResponse({}, false, OFFERED).advanced).toEqual({ lastScanLocation: false, lastScanTime: false });
    expect(notificationPreferencesResponse({}, false).advanced).toEqual({});
  });
});
