import 'server-only';
import { open, readdir } from 'node:fs/promises';
import path from 'node:path';
import { followsItsServer, migrationOrder, shortfall } from '../../scripts/migrate/plan';
import { logOperationalEvent } from './observability';

/**
 * What the database lacks of the migrations the server was built with (docs/SELF-HOSTING.md): those `migrate` applies
 * (`missing`) and those `migrate --after-server` does once it serves (`afterServer`): the first that follows its server
 * and all after it.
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
  const handle = await open(/* turbopackIgnore: true */ file, 'r');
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
): Promise<(MigrationGap & { behind: boolean }) | UncheckedMigrations> {
  let names: string[];
  try {
    // The image carries the folder itself (Dockerfile): left to find it here, the build would ship the whole project.
    names = (await readdir(/* turbopackIgnore: true */ directory)).filter((file) => file.endsWith('.sql')).map((file) => file.slice(0, -4)).sort();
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
  return shortfall(migrationOrder(await Promise.all(lacking.map(async (name) => ({
    name, afterServer: await startsAfterItsServer(path.join(directory, `${name}.sql`)).catch(() => false),
  })))));
}

/**
 * Checks now, and again every 10 minutes while the database lacks any of the server's migrations or does not answer.
 * They log an error, with the command that applies them, or at info when all of them follow their server.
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
    const lacking = result.missing + result.afterServer > 0;
    if (lacking) {
      const command = result.missing > 0 ? 'migrate' : 'migrate --after-server';
      logOperationalEvent('database_migrations_missing', { ...fields, run: command }, result.behind ? 'error' : 'info');
    } else if (previous) {
      logOperationalEvent('database_migrations_complete', {});
    }
    state.__deliveryMigrationGap = lacking ? { missing: result.missing, afterServer: result.afterServer } : null;
    if (lacking) again();
  };
  void run();
  return () => {
    stopped = true;
    if (timer) clearTimeout(timer);
  };
}
