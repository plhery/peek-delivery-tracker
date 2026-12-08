export interface InstanceFeatures {
  lastScanLocation: boolean;
  lastScanTime: boolean;
}

export const DEFAULT_INSTANCE_FEATURES: InstanceFeatures = { lastScanLocation: false, lastScanTime: false };

export function isInstanceFeatures(value: unknown): value is InstanceFeatures {
  if (!value || typeof value !== 'object') return false;
  const flags = value as Partial<InstanceFeatures>;
  return typeof flags.lastScanLocation === 'boolean' && typeof flags.lastScanTime === 'boolean';
}
