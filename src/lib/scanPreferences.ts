export interface ScanPreferences {
  lastScanLocation: boolean;
  lastScanTime: boolean;
}

export const DEFAULT_SCAN_PREFERENCES: ScanPreferences = { lastScanLocation: false, lastScanTime: false };

/** Auth user metadata is user-editable; these are presentation preferences, never authorization. */
export function scanPreferences(metadata: Record<string, unknown> | undefined): ScanPreferences {
  return {
    lastScanLocation: metadata?.peek_last_scan_location === true,
    lastScanTime: metadata?.peek_last_scan_time === true,
  };
}

export function scanPreferenceMetadata(patch: Partial<ScanPreferences>): Record<string, boolean> {
  return {
    ...(typeof patch.lastScanLocation === 'boolean' ? { peek_last_scan_location: patch.lastScanLocation } : {}),
    ...(typeof patch.lastScanTime === 'boolean' ? { peek_last_scan_time: patch.lastScanTime } : {}),
  };
}
