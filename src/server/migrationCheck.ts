import 'server-only';
import { open, readdir } from 'node:fs/promises';
import path from 'node:path';
import { followsItsServer } from '../../scripts/migrate/plan';
import { logOperationalEvent } from './observability';

/**
 * What the database lacks of the migrations the server was built with (docs/SELF-HOSTING.md): those `migrate` applies
 * (`missing`) and those that follow their server (`afterServer`), applied by `migrate --after-server` once it serves.
 * It never stops the server or fails `/health`: it says so in the log and in `/health`'s answer.
 */
export interface MigrationGap {
  missing: number;
  afterServer: number;
}

/** A check that could not tell: the server has no migrations to compare, or the database did not answer. */
export type UncheckedMigrations = 'no_migrations' | 'database';

export interface MigrationLedger {
  missingMigrations(names: string[]): Promise<string[]>;
}

/** How often a server asks again while its database lacks migrations or did not answer. */
export const MIGRATION_RECHECK_MS = 10 * 60_000;

const state = globalThis as typeof globalThis & { __deliveryMigrationGap?: MigrationGap | null };

/** What the last answer found missing; null before it and when nothing is missing. */
export function migrationGap(): MigrationGap | null {
  return state.__deliveryMigrationGap ?? null;
}

/** The folder the image's migrations are in: `MIGRATIONS_DIR`, or `supabase/migrations` where the server runs. */
export function migrationsDirectory(env: NodeJS.ProcessEnv = process.env): string {
  return env.MIGRATIONS_DIR?.trim() || path.join(process.cwd(), 'supabase', 'migrations');
}

async function startsAfterItsServer(file: string): Promise<boolean> {
  const handle = await open(file, 'r');
  try {
    const buffer = Buffer.alloc(64);
    const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0);
    return followsItsServer(buffer.subarray(0, bytesRead).toString('utf8'));
  } finally {
    await handle.close();
  }
}

/** Asks the database which of the folder's migrations it has not recorded (`missing_migrations`). */
export async function checkMigrations(
  ledger: MigrationLedger,
  directory = migrationsDirectory(),
): Promise<MigrationGap | UncheckedMigrations> {
  let names: string[];
  try {
    names = (await readdir(directory)).filter((file) => file.endsWith('.sql')).map((file) => file.slice(0, -4)).sort();
  } catch {
    names = [];
  }
  if (names.length === 0) return 'no_migrations';
  let lacking: string[];
  try {
    lacking = await ledger.missingMigrations(names);
  } catch (error) {
    logOperationalEvent('database_migrations_unchecked', {
      reason: 'database', message: error instanceof Error ? error.message.slice(0, 200) : 'unknown',
    }, 'warning');
    return 'database';
  }
  const late = await Promise.all(lacking.map((name) =>
    startsAfterItsServer(path.join(directory, `${name}.sql`)).catch(() => false)));
  const afterServer = late.filter(Boolean).length;
  return { missing: lacking.length - afterServer, afterServer };
}

/**
 * Checks now, and again every 10 minutes while the database lacks any of the server's migrations or does not answer.
 * Missing migrations that `migrate` applies log an error; those that follow their server, at info.
 */
export function startMigrationCheck(ledger: MigrationLedger, directory = migrationsDirectory()): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let stopped = false;
  const again = () => {
    if (stopped) return;
    timer = setTimeout(() => void run(), MIGRATION_RECHECK_MS);
    timer.unref?.();
  };
  const run = async () => {
    const result = await checkMigrations(ledger, directory);
    if (result === 'no_migrations') {
      logOperationalEvent('database_migrations_unchecked', { reason: 'no_migrations', directory });
      return;
    }
    if (result === 'database') return again();
    const previous = migrationGap();
    const fields = { missing: result.missing, after_server: result.afterServer };
    if (result.missing > 0) {
      logOperationalEvent('database_migrations_missing', { ...fields, run: 'migrate' }, 'error');
    } else if (result.afterServer > 0) {
      logOperationalEvent('database_migrations_missing', { ...fields, run: 'migrate --after-server' });
    } else if (previous) {
      logOperationalEvent('database_migrations_complete', {});
    }
    const lacking = result.missing + result.afterServer > 0;
    state.__deliveryMigrationGap = lacking ? result : null;
    if (lacking) again();
  };
  void run();
  return () => {
    stopped = true;
    if (timer) clearTimeout(timer);
  };
}
