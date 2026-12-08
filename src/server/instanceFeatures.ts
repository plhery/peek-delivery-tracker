import { randomUUID } from 'node:crypto';
import { readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { DEFAULT_INSTANCE_FEATURES, isInstanceFeatures, type InstanceFeatures } from '../lib/instanceFeatures';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Explicit account IDs only. A malformed list or absent absolute storage path disables administration. */
export function featureConfiguration(env: Record<string, string | undefined> = process.env) {
  const file = env.INSTANCE_FEATURES_FILE?.trim();
  const admins = (env.INSTANCE_ADMIN_IDS ?? '').split(',').map(id => id.trim().toLowerCase()).filter(Boolean);
  if (!file || !isAbsolute(file) || !admins.length || admins.some(id => !UUID.test(id))) return null;
  return { file, admins };
}

export function isInstanceAdmin(id: string, env: Record<string, string | undefined> = process.env): boolean {
  return featureConfiguration(env)?.admins.includes(id.toLowerCase()) ?? false;
}

/** Missing state starts off. Unreadable or malformed state is an error, not a reason to overwrite it. */
export function readInstanceFeatures(file: string): InstanceFeatures {
  let value: unknown;
  try { value = JSON.parse(readFileSync(file, 'utf8')); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { ...DEFAULT_INSTANCE_FEATURES };
    throw error;
  }
  if (!isInstanceFeatures(value)) throw new Error('Invalid instance feature configuration');
  return { lastScanLocation: value.lastScanLocation, lastScanTime: value.lastScanTime };
}

/** Merge and atomically replace the file in one synchronous operation in the single app process. */
export function saveInstanceFeatures(file: string, patch: Partial<InstanceFeatures>): InstanceFeatures {
  const flags = { ...readInstanceFeatures(file), ...patch };
  const temporary = file + '.' + randomUUID() + '.tmp';
  try {
    writeFileSync(temporary, JSON.stringify(flags, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
    renameSync(temporary, file);
  } finally {
    rmSync(temporary, { force: true });
  }
  return flags;
}

/** Refuse unknown keys and non-booleans rather than coercing client input. */
export function featurePatch(value: Record<string, unknown>): Partial<InstanceFeatures> | null {
  const keys = Object.keys(value);
  if (!keys.length || keys.some(key => !['lastScanLocation', 'lastScanTime'].includes(key) || typeof value[key] !== 'boolean')) return null;
  return Object.fromEntries(keys.map(key => [key, value[key]])) as Partial<InstanceFeatures>;
}
