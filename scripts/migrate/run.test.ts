// The `migrate` command against Postgres, on synthetic migrations in a database of its own. It runs where
// TEST_DATABASE_URL names a disposable server, as CI's migration job does (scripts/test-migrations.sh).
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Client } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { EXIT } from './plan';
import { LOCK_KEY, run, type RunOptions } from './run';

const testDatabaseUrl = process.env.TEST_DATABASE_URL;

async function migrate(options: Partial<RunOptions> & Pick<RunOptions, 'databaseUrl' | 'migrationsDir'>, onLine?: (line: string) => void) {
  const lines: string[] = [];
  const code = await run({
    mode: 'apply', lockWaitMs: 2000, statementTimeoutMs: 60_000, lockTries: 3, lockRetryMs: 100, lockPollMs: 100,
    lockTimeout: '200ms',
    output: {
      out: (line) => {
        lines.push(line);
        onLine?.(line);
      },
      err: (line) => lines.push(`! ${line}`),
    },
    ...options,
  });
  return { code, output: lines.join('\n') };
}

describe('migrate without a database', () => {
  it('fails without showing the URL when it cannot connect', async () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'migrate-'));
    try {
      writeFileSync(path.join(directory, '20990101000000_first.sql'), 'select 1;\n');
      const databaseUrl = 'postgresql://migrator:s3cret-pass@127.0.0.1:1/postgres';
      const { code, output } = await migrate({ databaseUrl, migrationsDir: directory, mode: 'status' });
      expect(code).toBe(EXIT.failed);
      expect(output).toMatch(/^! Cannot connect to the database: /);
      expect(output).not.toContain('s3cret-pass');
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it('says so, without the URL, when MIGRATION_DATABASE_URL cannot be read', async () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'migrate-'));
    try {
      writeFileSync(path.join(directory, '20990101000000_first.sql'), 'select 1;\n');
      const databaseUrl = 'postgresql://migrator:s3cret/pass@127.0.0.1:1/postgres';
      const { code, output } = await migrate({ databaseUrl, migrationsDir: directory });
      expect(code).toBe(EXIT.failed);
      expect(output).toMatch(/^! MIGRATION_DATABASE_URL is not a URL: .*percent-encoded/);
      expect(output).not.toMatch(/s3cret|127\.0\.0\.1/);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it('fails when the folder holds no migrations', async () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'migrate-'));
    try {
      const { code, output } = await migrate({ databaseUrl: 'postgresql://127.0.0.1:1/postgres', migrationsDir: directory });
      expect(code).toBe(EXIT.failed);
      expect(output).toBe(`! No migrations in ${directory}.`);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});

describe.skipIf(!testDatabaseUrl)('migrate against Postgres', () => {
  const database = `migrate_test_${process.pid}_${Date.now()}`;
  let databaseUrl = '';
  let directory = '';
  let admin: Client;
  let peer: Client;

  const write = (name: string, sql: string) => writeFileSync(path.join(directory, `${name}.sql`), sql);
  const remove = (name: string) => rmSync(path.join(directory, `${name}.sql`));
  const record = (name: string) => `insert into public.applied_migrations (name) values ('${name}') on conflict do nothing;\n`;
  const recorded = async () => (await peer.query<{ name: string }>('select name from public.applied_migrations order by name')).rows
    .map((row) => row.name);
  const exists = async (relation: string) => (await peer.query<{ found: boolean }>('select to_regclass($1) is not null as found', [relation]))
    .rows[0].found;
  const column = async (name: string) => (await peer.query(
    "select 1 from information_schema.columns where table_schema = 'public' and table_name = 'things' and column_name = $1", [name],
  )).rowCount === 1;
  const options = () => ({ databaseUrl, migrationsDir: directory });

  beforeAll(async () => {
    admin = new Client({ connectionString: testDatabaseUrl });
    await admin.connect();
    await admin.query(`create database ${database}`);
    const url = new URL(testDatabaseUrl!);
    url.pathname = `/${database}`;
    databaseUrl = url.toString();
    peer = new Client({ connectionString: databaseUrl });
    await peer.connect();
    directory = mkdtempSync(path.join(tmpdir(), 'migrate-'));
    write('20990101000000_records', `create table public.applied_migrations (name text primary key, applied_at timestamptz not null default now());
create table public.things (id integer primary key);
${record('20990101000000_records')}`);
    write('20990102000000_second', `alter table public.things add column label text;\n${record('20990102000000_second')}`);
    write('20990103000000_late', `-- After its server.\nalter table public.things drop column label;\n${record('20990103000000_late')}`);
    write('20990104000000_after_late', `create table public.others (id integer);\n${record('20990104000000_after_late')}`);
  });

  afterAll(async () => {
    await peer?.end();
    await admin?.query(`drop database if exists ${database} with (force)`);
    await admin?.end();
    if (directory) rmSync(directory, { recursive: true, force: true });
  });

  it('reads the status of a database that records nothing', async () => {
    const { code, output } = await migrate({ ...options(), mode: 'status' });
    expect(code).toBe(EXIT.pending);
    expect(output).toContain("Applied: 0 of this image's 4 migrations.");
    expect(output).toContain('Pending (4):\n  20990101000000_records\n  20990102000000_second\n  20990103000000_late  (after its server)\n');
    expect(await exists('public.applied_migrations')).toBe(false);
  });

  it('applies nothing to a database with parcels and no record of its migrations, and says what may have happened', async () => {
    await peer.query('create table public.packages (id integer)');
    try {
      for (const mode of ['apply', 'after-server', 'status'] as const) {
        const { code, output } = await migrate({ ...options(), mode });
        expect(code).toBe(EXIT.failed);
        expect(output).toMatch(/^! The database has Peek's tables but no public\.applied_migrations/);
      }
      expect(await exists('public.things')).toBe(false);
    } finally {
      await peer.query('drop table public.packages');
    }
  });

  it('stops before the migration that follows its server, and applies it with --after-server', async () => {
    let result = await migrate(options());
    expect(result.code).toBe(EXIT.afterServer);
    expect(result.output).toMatch(/^Applied 20990101000000_records in [\d.]+ m?s\nApplied 20990102000000_second in [\d.]+ m?s\n/);
    expect(result.output).toContain('Stopped before 20990103000000_late, which follows its server. Left (2):');
    expect(result.output).toContain("run `migrate --after-server` to apply them. Don't wait: the server may need the 1 that does not follow it.");
    expect(await recorded()).toEqual(['20990101000000_records', '20990102000000_second']);
    expect(await column('label')).toBe(true);

    result = await migrate({ ...options(), mode: 'status' });
    expect(result.code).toBe(EXIT.afterServer);
    expect(result.output).toContain('Pending (2):\n  20990103000000_late  (after its server)\n  20990104000000_after_late\n');

    result = await migrate(options());
    expect(result.code).toBe(EXIT.afterServer);
    expect(result.output).not.toContain('Applied 2099');

    result = await migrate({ ...options(), mode: 'after-server' });
    expect(result.code).toBe(EXIT.done);
    expect(result.output).toMatch(/^Applied 20990103000000_late in [\d.]+ m?s\nApplied 20990104000000_after_late in [\d.]+ m?s\nDone: 2 applied, nothing left\.$/);
    expect(await column('label')).toBe(false);

    result = await migrate({ ...options(), mode: 'status' });
    expect(result.code).toBe(EXIT.done);
    expect(result.output).toBe("Applied: 4 of this image's 4 migrations.\nPending: none.");
    expect((await migrate(options())).output).toBe('Nothing to apply: the database has all 4 migrations of this image.');
  });

  it('rolls back a migration that fails and applies nothing after it', async () => {
    write('20990105000000_broken', `create table public.half (id integer);\nselect 1 / 0;\n${record('20990105000000_broken')}`);
    write('20990106000000_after_broken', record('20990106000000_after_broken'));
    const { code, output } = await migrate(options());
    expect(code).toBe(EXIT.failed);
    expect(output).toBe('! 20990105000000_broken failed and was rolled back: 22012 division by zero');
    expect(await exists('public.half')).toBe(false);
    expect(await recorded()).not.toContain('20990106000000_after_broken');
    remove('20990105000000_broken');
    remove('20990106000000_after_broken');
  });

  it('rolls back a migration that does not record itself', async () => {
    write('20990105000000_unrecorded', 'create table public.unrecorded (id integer);\n');
    const { code, output } = await migrate(options());
    expect(code).toBe(EXIT.failed);
    expect(output).toContain('! 20990105000000_unrecorded did not record 20990105000000_unrecorded in public.applied_migrations, so it was rolled back.');
    expect(await exists('public.unrecorded')).toBe(false);
    remove('20990105000000_unrecorded');
  });

  it('waits for another migrate, and gives up when it keeps the lock', async () => {
    write('20990107000000_waits', record('20990107000000_waits'));
    await peer.query(`select pg_advisory_lock(${LOCK_KEY})`);
    try {
      const started = Date.now();
      const { code, output } = await migrate({ ...options(), lockWaitMs: 500 });
      expect(Date.now() - started).toBeGreaterThanOrEqual(500);
      expect(code).toBe(EXIT.failed);
      expect(output).toBe('Another migrate holds the lock: waiting up to 500 ms for it.\n'
        + '! Another migrate still holds the lock after 500 ms; nothing was applied.');
      // Status takes no lock.
      expect((await migrate({ ...options(), mode: 'status' })).code).toBe(EXIT.pending);
    } finally {
      await peer.query(`select pg_advisory_unlock(${LOCK_KEY})`);
    }
    expect(await recorded()).not.toContain('20990107000000_waits');
    expect((await migrate(options())).code).toBe(EXIT.done);
    expect(await recorded()).toContain('20990107000000_waits');
  });

  it('tries a migration again while its table is locked, and fails once its tries are spent', async () => {
    write('20990108000000_alter_things', `alter table public.things add column note text;\n${record('20990108000000_alter_things')}`);
    await peer.query('begin');
    await peer.query('lock table public.things in access exclusive mode');
    let released: Promise<unknown> | null = null;
    // The lock goes once the first try has failed; the pause before the next leaves it time to.
    let result = await migrate({ ...options(), lockRetryMs: 1000 }, (line) => {
      if (line.includes('did not get its locks')) released ??= peer.query('commit');
    });
    await released;
    expect(result.code).toBe(EXIT.done);
    expect(result.output).toMatch(/^20990108000000_alter_things did not get its locks within 200ms and was rolled back \(try 1 of 3\); trying again in 1\.0 s\.\nApplied 20990108000000_alter_things in /);
    expect(await column('note')).toBe(true);

    write('20990109000000_alter_again', `alter table public.things add column other text;\n${record('20990109000000_alter_again')}`);
    await peer.query('begin');
    await peer.query('lock table public.things in access exclusive mode');
    try {
      result = await migrate({ ...options(), lockTries: 2 });
    } finally {
      await peer.query('rollback');
    }
    expect(result.code).toBe(EXIT.failed);
    expect(result.output).toContain('(try 1 of 2)');
    expect(result.output).toContain('! 20990109000000_alter_again failed after 2 tries and was rolled back: 55P03 ');
    expect(await column('other')).toBe(false);
    expect((await migrate(options())).code).toBe(EXIT.done);
    expect(await column('other')).toBe(true);
  });

  it('applies nothing to a database that records migrations the image lacks', async () => {
    write('20990110000000_pending', record('20990110000000_pending'));
    await peer.query("insert into public.applied_migrations (name) values ('20990199000000_newer')");
    try {
      const applied = await migrate({ ...options(), mode: 'after-server' });
      expect(applied.code).toBe(EXIT.older);
      expect(applied.output).toContain('the image is older than the database; nothing was applied');
      expect(applied.output).toContain('\n  20990199000000_newer');
      const status = await migrate({ ...options(), mode: 'status' });
      expect(status.code).toBe(EXIT.older);
      expect(status.output).toContain('Pending (1):\n  20990110000000_pending\n');
      expect(status.output).toContain('Recorded in the database but not in this image (1): the image is older than the database.\n  20990199000000_newer');
      expect(await recorded()).not.toContain('20990110000000_pending');
    } finally {
      await peer.query("delete from public.applied_migrations where name = '20990199000000_newer'");
    }
    expect((await migrate(options())).code).toBe(EXIT.done);
  });

  it('names itself to Postgres', async () => {
    let seen: string[] = [];
    await peer.query(`select pg_advisory_lock(${LOCK_KEY})`);
    try {
      await migrate({ ...options(), lockWaitMs: 300 }, () => {
        // Asked while it waits for the lock.
        void peer.query<{ application_name: string }>(
          'select application_name from pg_stat_activity where datname = current_database() and pid <> pg_backend_pid()',
        ).then(({ rows }) => { seen = rows.map((row) => row.application_name); });
      });
    } finally {
      await peer.query(`select pg_advisory_unlock(${LOCK_KEY})`);
    }
    expect(seen).toContain('peek-migrate');
  });
});
