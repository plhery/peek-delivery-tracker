import { describe, expect, it } from 'vitest';
import {
  applyExit, duration, EXIT, followsItsServer, type Migration, migrationOrder, parseCommand, plan, redact, shortfall,
  statusExit,
} from './plan';

const migration = (name: string, afterServer = false): Migration => ({ name, afterServer });
const history = [
  migration('20990101000000_first'),
  migration('20990102000000_second'),
  migration('20990103000000_late', true),
  migration('20990104000000_after_late'),
  migration('20990105000000_later', true),
];
const names = (list: Migration[]) => list.map((entry) => entry.name);

describe('migrations that follow their server', () => {
  it('are the ones whose first line says so', () => {
    expect(followsItsServer('-- After its server.\nalter table t drop column c;\n')).toBe(true);
    expect(followsItsServer('-- After its server.\r\nselect 1;\r\n')).toBe(true);
    expect(followsItsServer('-- After its server.')).toBe(true);
    expect(followsItsServer('-- Before its server.\n-- After its server.\n')).toBe(false);
    expect(followsItsServer('\n-- After its server.\n')).toBe(false);
    expect(followsItsServer('-- After its server. And more\n')).toBe(false);
  });
});

describe('the order', () => {
  it('is the file names\', byte by byte', () => {
    const order = migrationOrder([migration('20990102000000_b'), migration('20990101000000_z'), migration('20990101000000_a_b'),
      migration('20990101000000_a')]);
    expect(names(order)).toEqual(['20990101000000_a', '20990101000000_a_b', '20990101000000_z', '20990102000000_b']);
  });
});

describe('the plan', () => {
  it('takes every migration as pending on a database that records none', () => {
    const steps = plan(history, [], 'apply');
    expect(names(steps.pending)).toEqual(names(history));
    expect(steps.applied).toBe(0);
    expect(names(steps.apply)).toEqual(['20990101000000_first', '20990102000000_second']);
    expect(steps.stop?.name).toBe('20990103000000_late');
    expect(applyExit(steps)).toBe(EXIT.afterServer);
  });

  it('stops before the first pending migration that follows its server, and applies nothing after it', () => {
    const steps = plan(history, ['20990101000000_first', '20990102000000_second'], 'apply');
    expect(steps.apply).toEqual([]);
    expect(steps.stop?.name).toBe('20990103000000_late');
    expect(names(steps.pending)).toEqual(['20990103000000_late', '20990104000000_after_late', '20990105000000_later']);
  });

  it('applies every pending migration with --after-server', () => {
    const steps = plan(history, ['20990101000000_first'], 'after-server');
    expect(names(steps.apply)).toEqual(names(history.slice(1)));
    expect(steps.stop).toBeNull();
    expect(applyExit(steps)).toBe(EXIT.done);
  });

  it('skips what the database already has, even past a late migration it still lacks', () => {
    // Production applies a late migration after those named after it.
    const steps = plan(history, ['20990101000000_first', '20990102000000_second', '20990104000000_after_late'], 'apply');
    expect(names(steps.pending)).toEqual(['20990103000000_late', '20990105000000_later']);
    expect(steps.apply).toEqual([]);
    expect(names(plan(history, ['20990101000000_first', '20990102000000_second', '20990104000000_after_late'], 'after-server').apply))
      .toEqual(['20990103000000_late', '20990105000000_later']);
  });

  it('applies up to the next migration that follows its server, or to the end', () => {
    const steps = plan(history, names(history.slice(0, 3)), 'apply');
    expect(names(steps.apply)).toEqual(['20990104000000_after_late']);
    expect(steps.stop?.name).toBe('20990105000000_later');
    const plain = plan(history.slice(0, 2), [], 'apply');
    expect(names(plain.apply)).toEqual(names(history.slice(0, 2)));
    expect(plain.stop).toBeNull();
    expect(applyExit(plain)).toBe(EXIT.done);
  });

  it('applies nothing when the database records migrations the image lacks', () => {
    for (const mode of ['apply', 'after-server'] as const) {
      const steps = plan(history.slice(0, 2), ['20990101000000_first', '20990109000000_newer', '20990108000000_new'], mode);
      expect(steps.unknown).toEqual(['20990108000000_new', '20990109000000_newer']);
      expect(names(steps.pending)).toEqual(['20990102000000_second']);
      expect(steps.apply).toEqual([]);
      expect(applyExit(steps)).toBe(EXIT.older);
    }
  });

  it('counts what the database lacks by the command that applies it', () => {
    const pending = (recorded: string[]) => plan(history, recorded, 'status').pending;
    // `migrate` stops before the late one: what comes after it waits for --after-server too.
    expect(shortfall(pending([]))).toEqual({ missing: 2, afterServer: 3, behind: true });
    expect(shortfall(pending(names(history.slice(0, 2))))).toEqual({ missing: 0, afterServer: 3, behind: true });
    expect(shortfall([migration('20990103000000_late', true)])).toEqual({ missing: 0, afterServer: 1, behind: false });
    expect(shortfall([])).toEqual({ missing: 0, afterServer: 0, behind: false });
  });

  it('reads status without applying anything', () => {
    expect(plan(history, [], 'status').apply).toEqual([]);
    expect(statusExit(plan(history, names(history), 'status'))).toBe(EXIT.done);
    expect(statusExit(plan(history, [], 'status'))).toBe(EXIT.pending);
    expect(statusExit(plan(history, names(history.slice(0, 2)), 'status'))).toBe(EXIT.afterServer);
    expect(statusExit(plan(history, [...names(history), '20990109000000_newer'], 'status'))).toBe(EXIT.older);
    expect(plan(history, [...names(history), '20990109000000_newer'], 'status').unknown).toEqual(['20990109000000_newer']);
  });
});

describe('the command line', () => {
  const env = { MIGRATION_DATABASE_URL: 'postgresql://migrator:secret@db.example.test:5432/postgres' };

  it('reads the mode, the folder and the defaults', () => {
    expect(parseCommand([], env)).toEqual({
      mode: 'apply', databaseUrl: env.MIGRATION_DATABASE_URL, migrationsDir: null,
      lockWaitMs: 60_000, statementTimeoutMs: 600_000, lockTries: 5, lockRetryMs: 10_000,
    });
    expect(parseCommand(['--after-server'], env)).toMatchObject({ mode: 'after-server' });
    expect(parseCommand(['status'], env)).toMatchObject({ mode: 'status' });
    expect(parseCommand(['--after-server', '--migrations-dir', '/old'], env)).toMatchObject({ mode: 'after-server', migrationsDir: '/old' });
    expect(parseCommand(['--migrations-dir=/old', 'status'], env)).toMatchObject({ mode: 'status', migrationsDir: '/old' });
    expect(parseCommand(['--help'], {})).toEqual({ help: true });
  });

  it('reads its waits and tries from the environment', () => {
    expect(parseCommand([], {
      ...env, MIGRATION_LOCK_WAIT_SECONDS: '1.5', MIGRATION_STATEMENT_TIMEOUT_SECONDS: '30', MIGRATION_LOCK_TRIES: '2',
      MIGRATION_LOCK_RETRY_SECONDS: '0',
    })).toMatchObject({ lockWaitMs: 1500, statementTimeoutMs: 30_000, lockTries: 2, lockRetryMs: 0 });
    for (const wrong of [
      { MIGRATION_LOCK_WAIT_SECONDS: 'soon' }, { MIGRATION_LOCK_RETRY_SECONDS: '-1' }, { MIGRATION_STATEMENT_TIMEOUT_SECONDS: '0' },
      { MIGRATION_LOCK_TRIES: '0' }, { MIGRATION_LOCK_TRIES: '2.5' },
    ]) {
      expect(parseCommand([], { ...env, ...wrong })).toHaveProperty('error');
    }
  });

  it('refuses without MIGRATION_DATABASE_URL, and reads no other variable for the database', () => {
    expect(parseCommand([], {})).toEqual({ error: 'Set MIGRATION_DATABASE_URL to the database to migrate.' });
    expect(parseCommand(['status'], { DATABASE_URL: env.MIGRATION_DATABASE_URL, PGHOST: 'db.example.test' }))
      .toEqual({ error: 'Set MIGRATION_DATABASE_URL to the database to migrate.' });
    expect(parseCommand([], { MIGRATION_DATABASE_URL: '  ' })).toHaveProperty('error');
  });

  it('refuses what it does not know', () => {
    for (const args of [['apply'], ['status', '--after-server'], ['--after-server', 'status'], ['--migrations-dir'],
      ['--migrations-dir='], ['--migrations-dir', 'a', '--migrations-dir', 'b'], ['status', 'status']]) {
      expect(parseCommand(args, env), args.join(' ')).toHaveProperty('error');
    }
  });
});

describe('output', () => {
  it('never shows the database URL or its password', () => {
    const url = 'postgresql://migrator:p%40ss-word@db.example.test:5432/postgres';
    expect(redact(`could not reach ${url}`, url)).toBe('could not reach <MIGRATION_DATABASE_URL>');
    expect(redact('auth failed for p@ss-word and p%40ss-word', url)).toBe('auth failed for <password> and <password>');
    expect(redact('nothing secret', 'not a url')).toBe('nothing secret');
    expect(redact('nothing secret', '')).toBe('nothing secret');
  });

  it('gives short durations in milliseconds and the others in seconds', () => {
    expect(duration(12.4)).toBe('12 ms');
    expect(duration(1234)).toBe('1.2 s');
  });
});
