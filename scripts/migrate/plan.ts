// What the image's `migrate` command does, without a database: its arguments and settings, which migrations are pending,
// where `migrate` stops and how it exits (docs/SELF-HOSTING.md). run.ts carries it out.

export const AFTER_SERVER_LINE = '-- After its server.';

export const EXIT = {
  /** Nothing left to apply. */
  done: 0,
  /** A connection, lock, migration or record failed. */
  failed: 1,
  /** The command was called wrongly. */
  usage: 2,
  /** Only migrations that follow their server are left: `migrate --after-server` once the new server serves. */
  afterServer: 3,
  /** `status` only: migrations are pending that `migrate` applies. */
  pending: 4,
  /** The database records migrations the image lacks: the image is older than the database, and applies nothing. */
  older: 5,
} as const;
export type ExitCode = (typeof EXIT)[keyof typeof EXIT];

export type Mode = 'apply' | 'after-server' | 'status';

export interface Migration {
  /** The file name without `.sql`, as the migration records it in public.applied_migrations. */
  name: string;
  /** Its first line is `-- After its server.`: it is applied once the server it serves is live. */
  afterServer: boolean;
}

/** A migration follows its server when its first line says so. */
export function followsItsServer(sql: string): boolean {
  const end = sql.indexOf('\n');
  return (end < 0 ? sql : sql.slice(0, end)).trimEnd() === AFTER_SERVER_LINE;
}

/** The migrations' names in the order they are applied: by file name, as `sort` orders them in C. */
export function migrationOrder<T extends { name: string }>(migrations: T[]): T[] {
  return [...migrations].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

export interface Plan<T extends Migration = Migration> {
  /** The image's migrations the database has not recorded, in order. */
  pending: T[];
  /** What this run applies, in order. */
  apply: T[];
  /** The first pending migration that follows its server, where `migrate` stops; null when it does not stop. */
  stop: T | null;
  /** Names the database records that the image does not have: the image is older than the database. */
  unknown: string[];
  /** How many of the image's migrations the database records. */
  applied: number;
}

/** Which of `migrations` (in order) the database lacks, given the names it records, and which this mode applies. */
export function plan<T extends Migration>(migrations: T[], recorded: Iterable<string>, mode: Mode): Plan<T> {
  const names = new Set(recorded);
  const known = new Set(migrations.map((migration) => migration.name));
  const unknown = [...names].filter((name) => !known.has(name)).sort();
  const pending = migrations.filter((migration) => !names.has(migration.name));
  const applied = migrations.length - pending.length;
  const stopAt = pending.findIndex((migration) => migration.afterServer);
  const stop = stopAt < 0 ? null : pending[stopAt];
  // An older image against a newer database applies nothing: its migrations may undo the newer ones.
  if (unknown.length > 0 || mode === 'status') return { pending, apply: [], stop, unknown, applied };
  if (mode === 'after-server') return { pending, apply: pending, stop: null, unknown, applied };
  return { pending, apply: stop ? pending.slice(0, stopAt) : pending, stop, unknown, applied };
}

/**
 * What a database lacks, by the command that applies it: `migrate` the migrations before the first that follows its
 * server (`missing`), `migrate --after-server` that one and all after it (`afterServer`). `behind`: one of them is a
 * migration the running server may already need, whichever command applies it.
 */
export function shortfall(pending: Migration[]): { missing: number; afterServer: number; behind: boolean } {
  const stop = pending.findIndex((migration) => migration.afterServer);
  const missing = stop < 0 ? pending.length : stop;
  return { missing, afterServer: pending.length - missing, behind: pending.some((migration) => !migration.afterServer) };
}

/** How `migrate status` exits for a plan: what `migrate` would find. */
export function statusExit(status: Plan): ExitCode {
  if (status.unknown.length > 0) return EXIT.older;
  if (status.pending.length === 0) return EXIT.done;
  return status.pending[0].afterServer ? EXIT.afterServer : EXIT.pending;
}

/** How `migrate` or `migrate --after-server` exits once it applied its plan without failing. */
export function applyExit(applied: Plan): ExitCode {
  if (applied.unknown.length > 0) return EXIT.older;
  return applied.stop ? EXIT.afterServer : EXIT.done;
}

export interface Settings {
  mode: Mode;
  databaseUrl: string;
  /** null: the migrations beside the command (the image's /app/supabase/migrations). */
  migrationsDir: string | null;
  /** How long to wait for another `migrate` to finish. */
  lockWaitMs: number;
  /** A migration's statement_timeout. */
  statementTimeoutMs: number;
  /** How many times a migration that cannot have its table locks within lock_timeout is tried. */
  lockTries: number;
  /** The pause between those tries. */
  lockRetryMs: number;
}

export const USAGE = `Applies the migrations this image carries to the database MIGRATION_DATABASE_URL names.

  migrate                 apply the pending migrations, stopping before the first that
                          follows its server ("-- After its server.")
  migrate --after-server  apply every pending migration, once the new server is serving
  migrate status          list what is applied and pending, and change nothing

  --migrations-dir <dir>  apply the migrations of another folder instead of the image's

MIGRATION_DATABASE_URL needs a direct or session-mode connection: migrate holds a session
advisory lock, which a transaction-mode pooler does not keep.

Settings (environment):
  MIGRATION_LOCK_WAIT_SECONDS          wait for another migrate to finish (60)
  MIGRATION_STATEMENT_TIMEOUT_SECONDS  a migration's statement_timeout (600)
  MIGRATION_LOCK_TRIES                 tries of a migration whose table locks are busy (5)
  MIGRATION_LOCK_RETRY_SECONDS         the pause between those tries (10)

Exit codes: 0 nothing left, 1 failure, 2 usage, 3 only migrations that follow their
server are left, 4 (status) migrations are pending that migrate applies, 5 the database
records migrations this image lacks (an older image applies nothing).`;

type Environment = Record<string, string | undefined>;

function seconds(env: Environment, name: string, fallback: number): number | string {
  const value = env[name]?.trim();
  if (!value) return fallback * 1000;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? Math.round(number * 1000) : `${name} must be a number of seconds`;
}

/** The command's settings from its arguments and environment, or what is wrong with them. */
export function parseCommand(args: string[], env: Environment): Settings | { help: true } | { error: string } {
  let mode: Mode = 'apply';
  let migrationsDir: string | null = null;
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === '--help' || arg === '-h' || arg === 'help') return { help: true };
    if (arg === '--after-server' && mode === 'apply') mode = 'after-server';
    else if (arg === 'status' && mode === 'apply') mode = 'status';
    else if (arg === '--migrations-dir' && index + 1 < args.length && migrationsDir === null) migrationsDir = args[++index];
    else if (arg.startsWith('--migrations-dir=') && migrationsDir === null) migrationsDir = arg.slice('--migrations-dir='.length);
    else return { error: `Unexpected argument: ${arg}` };
  }
  if (migrationsDir === '') return { error: '--migrations-dir needs a folder' };
  const databaseUrl = env.MIGRATION_DATABASE_URL?.trim() ?? '';
  if (!databaseUrl) return { error: 'Set MIGRATION_DATABASE_URL to the database to migrate.' };
  const lockWaitMs = seconds(env, 'MIGRATION_LOCK_WAIT_SECONDS', 60);
  const statementTimeoutMs = seconds(env, 'MIGRATION_STATEMENT_TIMEOUT_SECONDS', 600);
  const lockRetryMs = seconds(env, 'MIGRATION_LOCK_RETRY_SECONDS', 10);
  const tries = env.MIGRATION_LOCK_TRIES?.trim() || '5';
  for (const value of [lockWaitMs, statementTimeoutMs, lockRetryMs]) if (typeof value === 'string') return { error: value };
  if (!/^[1-9][0-9]{0,2}$/.test(tries)) return { error: 'MIGRATION_LOCK_TRIES must be a whole number from 1' };
  if (statementTimeoutMs === 0) return { error: 'MIGRATION_STATEMENT_TIMEOUT_SECONDS must be more than 0' };
  return {
    mode,
    databaseUrl,
    migrationsDir,
    lockWaitMs: lockWaitMs as number,
    statementTimeoutMs: statementTimeoutMs as number,
    lockTries: Number(tries),
    lockRetryMs: lockRetryMs as number,
  };
}

/** A message with the database URL, and the password in it, taken out. */
export function redact(message: string, databaseUrl: string): string {
  const passwords: string[] = [];
  try {
    const { password } = new URL(databaseUrl);
    if (password) passwords.push(password, decodeURIComponent(password));
  } catch {
    // Not a URL, or a password that is not valid percent-encoding: the URL and the password as written are taken out.
  }
  let redacted = databaseUrl ? message.split(databaseUrl).join('<MIGRATION_DATABASE_URL>') : message;
  for (const password of passwords) redacted = redacted.split(password).join('<password>');
  return redacted;
}

/** A duration as the command prints it. */
export function duration(ms: number): string {
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`;
}
