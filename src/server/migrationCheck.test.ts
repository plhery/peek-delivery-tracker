import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./observability', async (original) => ({
  ...await original<typeof import('./observability')>(), logOperationalEvent: vi.fn(),
}));

import {
  checkMigrations, migrationGap, migrationsDirectory, MIGRATION_RECHECK_MS, startMigrationCheck, type MigrationLedger,
} from './migrationCheck';
import { logOperationalEvent } from './observability';

let directory: string;
const stops: (() => void)[] = [];

async function migration(name: string, sql = 'select 1;\n'): Promise<void> {
  await writeFile(path.join(directory, `${name}.sql`), sql);
}

function ledger(answer: (names: string[]) => string[] | Promise<string[]>): MigrationLedger & { asked: string[][] } {
  const asked: string[][] = [];
  return {
    asked,
    async missingMigrations(names) {
      asked.push(names);
      return answer(names);
    },
  };
}

function start(source: MigrationLedger): void {
  stops.push(startMigrationCheck(source, directory));
}

beforeEach(async () => {
  directory = await mkdtemp(path.join(tmpdir(), 'migration-check-'));
  vi.mocked(logOperationalEvent).mockClear();
});

afterEach(async () => {
  for (const stop of stops.splice(0)) stop();
  vi.useRealTimers();
  // The gap is kept per process, as the server keeps it.
  (globalThis as { __deliveryMigrationGap?: unknown }).__deliveryMigrationGap = null;
  await rm(directory, { recursive: true, force: true });
});

describe('migrationsDirectory', () => {
  it('reads MIGRATIONS_DIR, or supabase/migrations where the server runs', () => {
    expect(migrationsDirectory({ MIGRATIONS_DIR: ' /srv/migrations ' } as unknown as NodeJS.ProcessEnv)).toBe('/srv/migrations');
    expect(migrationsDirectory({} as NodeJS.ProcessEnv)).toBe(path.join(process.cwd(), 'supabase', 'migrations'));
  });
});

describe('checkMigrations', () => {
  it('asks for every migration by name, in order, and splits what is missing by who applies it', async () => {
    await migration('20261002000000_b');
    await migration('20261001000000_a');
    await migration('20261003000000_late', '-- After its server.\ndrop function public.old();\n');
    await writeFile(path.join(directory, 'README.md'), 'not a migration');
    const source = ledger(() => ['20261002000000_b', '20261003000000_late']);
    await expect(checkMigrations(source, directory)).resolves.toEqual({ missing: 1, afterServer: 1, behind: true });
    expect(source.asked).toEqual([['20261001000000_a', '20261002000000_b', '20261003000000_late']]);
  });

  it('counts a missing name it has no file for as one migrate applies', async () => {
    await migration('20261001000000_a');
    await expect(checkMigrations(ledger(() => ['20261009000000_gone']), directory))
      .resolves.toEqual({ missing: 1, afterServer: 0, behind: true });
  });

  it('counts those after the first that follows its server with it, as migrate stops there', async () => {
    await migration('20261001000000_late', '-- After its server.\n');
    await migration('20261002000000_b');
    await expect(checkMigrations(ledger((names) => [...names].reverse()), directory))
      .resolves.toEqual({ missing: 0, afterServer: 2, behind: true });
  });

  it('cannot tell without migrations, or when the database does not answer', async () => {
    await expect(checkMigrations(ledger(() => []), path.join(directory, 'absent'))).resolves.toBe('no_migrations');
    await migration('20261001000000_a');
    await expect(checkMigrations(ledger(() => { throw new Error('PostgREST answered 404'); }), directory))
      .resolves.toBe('database');
    expect(logOperationalEvent).toHaveBeenCalledWith('database_migrations_unchecked',
      { reason: 'database', message: 'PostgREST answered 404' }, 'warning');
  });
});

describe('startMigrationCheck', () => {
  it('logs missing migrations as an error, keeps them for /health and asks again until they are applied', async () => {
    vi.useFakeTimers();
    await migration('20261001000000_a');
    await migration('20261002000000_late', '-- After its server.\n');
    let lacking = ['20261001000000_a', '20261002000000_late'];
    const source = ledger(() => lacking);
    start(source);
    await vi.waitFor(() => expect(migrationGap()).toEqual({ missing: 1, afterServer: 1 }));
    expect(logOperationalEvent).toHaveBeenCalledWith('database_migrations_missing',
      { missing: 1, after_server: 1, run: 'migrate' }, 'error');

    lacking = ['20261002000000_late'];
    await vi.advanceTimersByTimeAsync(MIGRATION_RECHECK_MS);
    await vi.waitFor(() => expect(migrationGap()).toEqual({ missing: 0, afterServer: 1 }));
    expect(logOperationalEvent).toHaveBeenCalledWith('database_migrations_missing',
      { missing: 0, after_server: 1, run: 'migrate --after-server' }, 'info');

    lacking = [];
    await vi.advanceTimersByTimeAsync(MIGRATION_RECHECK_MS);
    await vi.waitFor(() => expect(migrationGap()).toBeNull());
    expect(logOperationalEvent).toHaveBeenCalledWith('database_migrations_complete', {});
    await vi.advanceTimersByTimeAsync(MIGRATION_RECHECK_MS * 3);
    expect(source.asked).toHaveLength(3);
  });

  it('names --after-server, as an error, when migrate has stopped before migrations the server needs', async () => {
    await migration('20261001000000_late', '-- After its server.\n');
    await migration('20261002000000_b');
    start(ledger((names) => names));
    await vi.waitFor(() => expect(migrationGap()).toEqual({ missing: 0, afterServer: 2 }));
    expect(logOperationalEvent).toHaveBeenCalledWith('database_migrations_missing',
      { missing: 0, after_server: 2, run: 'migrate --after-server' }, 'error');
  });

  it('says nothing and asks once when the database has them all', async () => {
    vi.useFakeTimers();
    await migration('20261001000000_a');
    const source = ledger(() => []);
    start(source);
    await vi.waitFor(() => expect(source.asked).toHaveLength(1));
    await vi.advanceTimersByTimeAsync(MIGRATION_RECHECK_MS * 2);
    expect(source.asked).toHaveLength(1);
    expect(migrationGap()).toBeNull();
    expect(logOperationalEvent).not.toHaveBeenCalled();
  });

  it('asks again after the database did not answer, and stops when stopped', async () => {
    vi.useFakeTimers();
    await migration('20261001000000_a');
    const source = ledger(() => { throw new Error('timeout'); });
    const stop = startMigrationCheck(source, directory);
    await vi.waitFor(() => expect(vi.getTimerCount()).toBe(1));
    expect(source.asked).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(MIGRATION_RECHECK_MS);
    await vi.waitFor(() => expect(source.asked).toHaveLength(2));
    await vi.waitFor(() => expect(vi.getTimerCount()).toBe(1));
    stop();
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(MIGRATION_RECHECK_MS * 2);
    expect(source.asked).toHaveLength(2);
  });

  it('logs once and stops when the server has no migrations to compare', async () => {
    vi.useFakeTimers();
    const source = ledger(() => []);
    stops.push(startMigrationCheck(source, path.join(directory, 'absent')));
    await vi.waitFor(() => expect(logOperationalEvent).toHaveBeenCalledWith('database_migrations_unchecked',
      { reason: 'no_migrations', directory: path.join(directory, 'absent') }));
    await vi.advanceTimersByTimeAsync(MIGRATION_RECHECK_MS * 2);
    expect(source.asked).toHaveLength(0);
  });
});
