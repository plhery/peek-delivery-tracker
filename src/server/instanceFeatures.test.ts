import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { featureConfiguration, featurePatch, isInstanceAdmin, readInstanceFeatures, saveInstanceFeatures } from './instanceFeatures';

const admin = '00000000-0000-4000-8000-000000000001';
const ordinary = '00000000-0000-4000-8000-000000000002';

describe('instance feature administration', () => {
  it('requires explicit valid account IDs and absolute storage path', () => {
    const env = { INSTANCE_ADMIN_IDS: admin.toUpperCase(), INSTANCE_FEATURES_FILE: '/config/features.json' };
    expect(isInstanceAdmin(admin, env)).toBe(true);
    expect(isInstanceAdmin(ordinary, env)).toBe(false);
    expect(featureConfiguration({ ...env, INSTANCE_ADMIN_IDS: '*' })).toBeNull();
    expect(featureConfiguration({ ...env, INSTANCE_FEATURES_FILE: 'relative.json' })).toBeNull();
    expect(featureConfiguration({})).toBeNull();
  });
  it('accepts only boolean feature keys', () => {
    expect(featurePatch({ lastScanLocation: true })).toEqual({ lastScanLocation: true });
    expect(featurePatch({ lastScanTime: 'true' })).toBeNull();
    expect(featurePatch({ lastScanTime: true, unknown: true })).toBeNull();
    expect(featurePatch({})).toBeNull();
  });
  it('starts off, persists and merges flags, and does not overwrite corrupt state', () => {
    const folder = mkdtempSync(join(tmpdir(), 'peek-features-'));
    try {
      const file = join(folder, 'features.json');
      expect(readInstanceFeatures(file)).toEqual({ lastScanLocation: false, lastScanTime: false });
      saveInstanceFeatures(file, { lastScanLocation: true });
      saveInstanceFeatures(file, { lastScanTime: true });
      expect(readInstanceFeatures(file)).toEqual({ lastScanLocation: true, lastScanTime: true });
      saveInstanceFeatures(file, { lastScanLocation: false });
      expect(readInstanceFeatures(file)).toEqual({ lastScanLocation: false, lastScanTime: true });
      writeFileSync(file, 'invalid');
      expect(() => saveInstanceFeatures(file, { lastScanTime: false })).toThrow();
    } finally { rmSync(folder, { recursive: true, force: true }); }
  });
});
