// Carries out the image's `migrate` command against Postgres (docs/SELF-HOSTING.md); plan.ts decides what it applies.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { Client } from 'pg';
import {
  applyExit, duration, EXIT, type ExitCode, followsItsServer, type Migration, migrationOrder, plan, redact, type Settings,
  statusExit,
} from './plan';

/** The session advisory lock every `migrate` holds while it applies: "peekmig" read as a number. */
export const LOCK_KEY = '31636683660028263';
/** A migration that cannot have its table locks within this fails rather than queue every query behind it. */
const LOCK_TIMEOUT = '4s';

export interface MigrationFile extends Migration {
  sql: string;
}

/** The folder's `*.sql` files, in the order they are applied. */
export function readMigrations(directory: string): MigrationFile[] {
  return migrationOrder(readdirSync(directory).filter((file) => file.endsWith('.sql')).map((file) => {
    const sql = readFileSync(path.join(directory, file), 'utf8');
    return { name: file.slice(0, -'.sql'.length), afterServer: followsItsServer(sql), sql };
  }));
}

export interface Output {
  out(line: string): void;
  err(line: string): void;
}

export type RunOptions = Omit<Settings, 'migrationsDir'> & {
  migrationsDir: string;
  output: Output;
  connectTimeoutMs?: number;
  /** How often a waiting `migrate` asks for the lock again. */
  lockPollMs?: number;
  /** The lock_timeout of each migration, as Postgres reads it. */
  lockTimeout?: string;
};

/** Ends the run with this message and exit code. */
class Stop extends Error {
  constructor(message: string, readonly code: ExitCode = EXIT.failed) {
    super(message);
  }
}

interface PostgresError {
  code?: unknown;
  message?: unknown;
  detail?: unknown;
  hint?: unknown;
}

const sqlState = (error: unknown): string | undefined => {
  const code = (error as PostgresError | null)?.code;
  return typeof code === 'string' && /^[0-9A-Z]{5}$/.test(code) ? code : undefined;
};

/** Postgres's error code and message, and its detail and hint when it gives them. */
function describe(error: unknown): string {
  const { message, detail, hint } = (error ?? {}) as PostgresError;
  const code = sqlState(error);
  let text = `${code ? `${code} ` : ''}${typeof message === 'string' && message ? message : String(error)}`;
  if (typeof detail === 'string' && detail) text += ` (${detail})`;
  if (typeof hint === 'string' && hint) text += ` Hint: ${hint}`;
  return text;
}

async function recordedNames(client: Client): Promise<string[]> {
  const table = await client.query<{ present: boolean; started: boolean }>(
    "select to_regclass('public.applied_migrations') is not null as present, to_regclass('public.packages') is not null as started");
  if (!table.rows[0].present) {
    // The first migration creates the parcels and a later one the records: between the two, nothing says what was applied.
    if (table.rows[0].started) {
      throw new Stop("The database has Peek's tables but no public.applied_migrations, which records the migrations applied, so"
        + ' nothing was applied. If this is a first install that was cut short, start again from an empty database. If it holds'
        + ' parcels, keep it: restore public.applied_migrations from the backup it came from.');
    }
    return [];
  }
  return (await client.query<{ name: string }>('select name from public.applied_migrations')).rows.map((row) => row.name);
}

/** Which of `names` public.applied_migrations lacks, or null when the database has no such table yet. */
async function unrecorded(client: Client, names: string[]): Promise<string[] | null> {
  const table = await client.query<{ present: boolean }>("select to_regclass('public.applied_migrations') is not null as present");
  if (!table.rows[0].present) return null;
  const result = await client.query<{ name: string }>(
    `select wanted.name from unnest($1::text[]) as wanted(name)
     where not exists (select 1 from public.applied_migrations as applied where applied.name = wanted.name)
     order by wanted.name`,
    [names],
  );
  return result.rows.map((row) => row.name);
}

async function status(client: Client, migrations: MigrationFile[], output: Output): Promise<ExitCode> {
  const state = plan(migrations, await recordedNames(client), 'status');
  output.out(`Applied: ${state.applied} of this image's ${migrations.length} migrations.`);
  if (state.pending.length > 0) {
    output.out(`Pending (${state.pending.length}):`);
    for (const migration of state.pending) output.out(`  ${migration.name}${migration.afterServer ? '  (after its server)' : ''}`);
  } else {
    output.out('Pending: none.');
  }
  if (state.unknown.length > 0) {
    output.out(`Recorded in the database but not in this image (${state.unknown.length}): the image is older than the database.`);
    for (const name of state.unknown) output.out(`  ${name}`);
  }
  const code = statusExit(state);
  if (code === EXIT.pending) output.out('Run `migrate` to apply them.');
  if (code === EXIT.afterServer) output.out('Run `migrate --after-server` once the new server is serving.');
  return code;
}

/** Takes the advisory lock, waiting up to lockWaitMs for another `migrate` to let it go. */
async function lock(client: Client, options: RunOptions): Promise<boolean> {
  const deadline = Date.now() + options.lockWaitMs;
  let told = false;
  for (;;) {
    const { rows } = await client.query<{ locked: boolean }>(`select pg_try_advisory_lock(${LOCK_KEY}) as locked`);
    if (rows[0].locked) return true;
    const left = deadline - Date.now();
    if (left <= 0) return false;
    if (!told) {
      options.output.out(`Another migrate holds the lock: waiting up to ${duration(options.lockWaitMs)} for it.`);
      told = true;
    }
    await sleep(Math.min(options.lockPollMs ?? 1000, left));
  }
}

/**
 * Applies one migration in a transaction of its own, trying it again when its table locks are busy. `unrecordedSoFar`
 * holds the migrations this run applied before public.applied_migrations existed, which the one that creates it records.
 */
async function applyOne(client: Client, migration: MigrationFile, options: RunOptions, unrecordedSoFar: string[]): Promise<void> {
  const lockTimeout = options.lockTimeout ?? LOCK_TIMEOUT;
  for (let attempt = 1; ; attempt += 1) {
    try {
      await client.query('begin');
      await client.query(`set local lock_timeout = '${lockTimeout}'`);
      await client.query(`set local statement_timeout = ${options.statementTimeoutMs}`);
      await client.query(migration.sql);
      const missing = await unrecorded(client, [...unrecordedSoFar, migration.name]);
      if (missing !== null && missing.length > 0) {
        await client.query('rollback');
        throw new Stop(`${migration.name} did not record ${missing.join(', ')} in public.applied_migrations, so it was rolled back.`
          + ` A migration ends with: insert into public.applied_migrations (name) values ('${migration.name}') on conflict do nothing;`);
      }
      await client.query('commit');
      if (missing === null) unrecordedSoFar.push(migration.name);
      else unrecordedSoFar.length = 0;
      return;
    } catch (error) {
      if (error instanceof Stop) throw error;
      await client.query('rollback').catch(() => undefined);
      if (sqlState(error) === '55P03' && attempt < options.lockTries) {
        options.output.out(`${migration.name} did not get its locks within ${lockTimeout} and was rolled back`
          + ` (try ${attempt} of ${options.lockTries}); trying again in ${duration(options.lockRetryMs)}.`);
        await sleep(options.lockRetryMs);
        continue;
      }
      const tries = sqlState(error) === '55P03' ? ` after ${attempt} ${attempt === 1 ? 'try' : 'tries'}` : '';
      throw new Stop(`${migration.name} failed${tries} and was rolled back: ${describe(error)}`);
    }
  }
}

async function apply(
  client: Client, migrations: MigrationFile[], options: RunOptions, starting: (name: string) => void,
): Promise<ExitCode> {
  const { output } = options;
  // Read under the lock: another migrate may have applied some meanwhile.
  const steps = plan(migrations, await recordedNames(client), options.mode);
  if (steps.unknown.length > 0) {
    throw new Stop(`The database records ${steps.unknown.length} migrations this image does not have, so the image is older`
      + ` than the database; nothing was applied. Use an image as new as the database:\n  ${steps.unknown.join('\n  ')}`, EXIT.older);
  }
  if (steps.pending.length === 0) {
    output.out(`Nothing to apply: the database has all ${migrations.length} migrations of this image.`);
    return EXIT.done;
  }
  const unrecordedSoFar: string[] = [];
  for (const migration of steps.apply) {
    const started = performance.now();
    starting(migration.name);
    await applyOne(client, migration, options, unrecordedSoFar);
    output.out(`Applied ${migration.name} in ${duration(performance.now() - started)}`);
  }
  if (unrecordedSoFar.length > 0) {
    throw new Stop(`These migrations were applied, but the database has no public.applied_migrations to record them:\n  ${unrecordedSoFar.join('\n  ')}`);
  }
  if (steps.stop) {
    const left = steps.pending.slice(steps.apply.length);
    output.out(`Stopped before ${steps.stop.name}, which follows its server. Left (${left.length}):`);
    for (const migration of left) output.out(`  ${migration.name}${migration.afterServer ? '  (after its server)' : ''}`);
    const needed = left.filter((migration) => !migration.afterServer).length;
    output.out('Once the new server is serving, run `migrate --after-server` to apply them.'
      + (needed > 0 ? ` Don't wait: the server may need the ${needed} that ${needed === 1 ? 'does' : 'do'} not follow it.` : ''));
  } else {
    output.out(`Done: ${steps.apply.length} applied, nothing left.`);
  }
  return applyExit(steps);
}

/** Runs `migrate`, `migrate --after-server` or `migrate status`, and gives its exit code. */
export async function run(options: RunOptions): Promise<ExitCode> {
  const fail = (message: string) => options.output.err(redact(message, options.databaseUrl));
  let migrations: MigrationFile[];
  try {
    migrations = readMigrations(options.migrationsDir);
  } catch (error) {
    fail(`Cannot read the migrations in ${options.migrationsDir}: ${describe(error)}`);
    return EXIT.failed;
  }
  if (migrations.length === 0) {
    fail(`No migrations in ${options.migrationsDir}.`);
    return EXIT.failed;
  }

  let client: Client;
  try {
    client = new Client({
      connectionString: options.databaseUrl,
      application_name: 'peek-migrate',
      connectionTimeoutMillis: options.connectTimeoutMs ?? 10_000,
    });
  } catch {
    fail('MIGRATION_DATABASE_URL is not a URL: a password\'s /, ?, #, @ and % are written percent-encoded (%2F, %3F, %23, %40, %25).');
    return EXIT.failed;
  }
  // A connection lost between queries is reported by the query that follows.
  client.on('error', () => undefined);
  let current = '';
  client.on('notice', (notice) => {
    if (notice.severity === 'WARNING') options.output.err(`${current ? `${current}: ` : ''}WARNING: ${notice.message}`);
  });
  try {
    await client.connect();
  } catch (error) {
    fail(`Cannot connect to the database: ${describe(error)}`);
    await client.end().catch(() => undefined);
    return EXIT.failed;
  }
  let locked = false;
  try {
    // The command's own queries are short; each migration sets its own statement_timeout.
    await client.query("set statement_timeout = '30s'");
    if (options.mode === 'status') return await status(client, migrations, options.output);
    locked = await lock(client, options);
    if (!locked) throw new Stop(`Another migrate still holds the lock after ${duration(options.lockWaitMs)}; nothing was applied.`);
    return await apply(client, migrations, options, (name) => { current = name; });
  } catch (error) {
    fail(error instanceof Stop ? error.message : describe(error));
    return error instanceof Stop ? error.code : EXIT.failed;
  } finally {
    if (locked) await client.query(`select pg_advisory_unlock(${LOCK_KEY})`).catch(() => undefined);
    await client.end().catch(() => undefined);
  }
}
