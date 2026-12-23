// The image's start (scripts/start.sh), with stand-ins for node, migrate, curl and sleep that log their calls.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const script = path.join(root, 'scripts', 'start.sh');
const bin = mkdtempSync(path.join(tmpdir(), 'peek-start-'));
after(() => rmSync(bin, { recursive: true, force: true }));

const stub = (name, body) => {
  writeFileSync(path.join(bin, name), `#!/bin/sh\necho "${name} $*" >> "$START_LOG"\n${body}\n`);
  chmodSync(path.join(bin, name), 0o755);
};
stub('node', 'exit 0');
stub('migrate', 'if [ "${1:-}" = --after-server ]; then exit "${AFTER_EXIT:-0}"; fi\nexit "${MIGRATE_EXIT:-0}"');
stub('curl', 'exit "${CURL_EXIT:-0}"');
stub('sleep', 'exit 0');

const SERVER = 'node --import ./precompressed-static.mjs server.js';
let runs = 0;

/** Runs start.sh; it returns once the process it leaves behind has finished too, as that one holds its stderr. */
function start(env) {
  runs += 1;
  const log = path.join(bin, `log-${runs}`);
  writeFileSync(log, '');
  const result = spawnSync('/bin/sh', [script], {
    cwd: bin,
    env: { PATH: `${bin}:/usr/bin:/bin`, START_LOG: log, ...env },
    encoding: 'utf8',
    timeout: 20_000,
  });
  const calls = readFileSync(log, 'utf8').split('\n').map((line) => line.trimEnd()).filter(Boolean);
  return { code: result.status, stderr: result.stderr, calls };
}

describe('the image start', () => {
  it('only starts the server unless MIGRATE_ON_START is true', () => {
    for (const env of [{}, { MIGRATE_ON_START: 'false' }, { MIGRATE_ON_START: '' }]) {
      const run = start(env);
      assert.equal(run.code, 0);
      assert.deepEqual(run.calls, [SERVER]);
    }
  });

  it('refuses any other value', () => {
    for (const value of ['1', 'yes', 'TRUE']) {
      const run = start({ MIGRATE_ON_START: value });
      assert.equal(run.code, 2);
      assert.match(run.stderr, /MIGRATE_ON_START must be true or false/);
      assert.deepEqual(run.calls, []);
    }
  });

  it('migrates, then starts the server', () => {
    const run = start({ MIGRATE_ON_START: 'true' });
    assert.equal(run.code, 0);
    assert.deepEqual(run.calls, ['migrate', SERVER]);
  });

  it('applies the migrations that follow their server once it answers', () => {
    // The server and the process that waits for it start together, in either order.
    const run = start({ MIGRATE_ON_START: 'true', MIGRATE_EXIT: '3' });
    assert.equal(run.code, 0);
    assert.equal(run.calls[0], 'migrate');
    assert.ok(run.calls.includes(SERVER));
    assert.deepEqual(run.calls.slice(1).filter((call) => call !== SERVER), [
      'curl -fsS -o /dev/null --max-time 5 http://127.0.0.1:3000/health/live',
      'migrate --after-server',
    ]);
    assert.ok(start({ MIGRATE_ON_START: 'true', MIGRATE_EXIT: '3', PORT: '8080' }).calls
      .includes('curl -fsS -o /dev/null --max-time 5 http://127.0.0.1:8080/health/live'));
  });

  it('keeps the server when those fail, or when it never answers', () => {
    const failed = start({ MIGRATE_ON_START: 'true', MIGRATE_EXIT: '3', AFTER_EXIT: '1' });
    assert.equal(failed.code, 0);
    assert.ok(failed.calls.includes('migrate --after-server'));
    assert.match(failed.stderr, /migrate --after-server failed \(exit 1\); the server keeps serving/);

    const silent = start({ MIGRATE_ON_START: 'true', MIGRATE_EXIT: '3', CURL_EXIT: '7' });
    assert.equal(silent.code, 0);
    assert.equal(silent.calls.filter((call) => call.startsWith('curl ')).length, 150);
    assert.equal(silent.calls.filter((call) => call.startsWith('sleep ')).length, 149);
    assert.ok(!silent.calls.includes('migrate --after-server'));
    assert.match(silent.stderr, /the server did not answer in 5 minutes; run migrate --after-server once it does/);
  });

  it('starts an older image without migrating, and nothing after a failed migrate', () => {
    const older = start({ MIGRATE_ON_START: 'true', MIGRATE_EXIT: '5' });
    assert.equal(older.code, 0);
    assert.deepEqual(older.calls, ['migrate', SERVER]);
    assert.match(older.stderr, /the database is newer than this image/);
    for (const code of [1, 2, 4]) {
      const failed = start({ MIGRATE_ON_START: 'true', MIGRATE_EXIT: String(code) });
      assert.equal(failed.code, code);
      assert.deepEqual(failed.calls, ['migrate']);
      assert.match(failed.stderr, new RegExp(`migrate failed \\(exit ${code}\\), so the server does not start`));
    }
  });

  it('is how the image starts, and Peek\'s own deploy never sets it', () => {
    const dockerfile = readFileSync(path.join(root, 'Dockerfile'), 'utf8');
    assert.match(dockerfile, /\nCOPY scripts\/start\.sh \.\/start\.sh\n/);
    assert.match(dockerfile, /\nCMD \["\/bin\/sh", "\/app\/start\.sh"\]\n/);
    assert.doesNotMatch(readFileSync(path.join(root, '.github/workflows/deploy.yml'), 'utf8'), /MIGRATE_ON_START/);
  });

  it('keeps an idle connection open longer than the proxy in front, which would send a request over one just closed', () => {
    const dockerfile = readFileSync(path.join(root, 'Dockerfile'), 'utf8');
    // Traefik closes its own after 90 seconds.
    assert.ok(Number(/ KEEP_ALIVE_TIMEOUT=(\d+) /.exec(dockerfile)?.[1]) > 90_000);
  });
});
