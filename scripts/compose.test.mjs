// compose.yaml (docs/SELF-HOSTING.md): Peek beside a Supabase project of one's own, with `migrate` before the server
// and `migrate --after-server` once it is healthy.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';
import { load } from 'js-yaml';

const root = path.resolve(import.meta.dirname, '..');
const compose = load(readFileSync(path.join(root, 'compose.yaml'), 'utf8'));
const { migrate, peek, 'migrate-after-server': afterServer } = compose.services;

describe('compose.yaml', () => {
  it('runs the published weekly image, or PEEK_IMAGE, in all three services', () => {
    assert.deepEqual(Object.keys(compose.services), ['migrate', 'peek', 'migrate-after-server']);
    for (const service of [migrate, peek, afterServer]) {
      assert.equal(service.image, '${PEEK_IMAGE:-ghcr.io/plhery/delivery-tracker:weekly}');
    }
  });

  it('migrates before the server starts, and after it once it is healthy', () => {
    assert.deepEqual(peek.depends_on, { migrate: { condition: 'service_completed_successfully' } });
    assert.deepEqual(afterServer.depends_on, { peek: { condition: 'service_healthy' } });
    assert.deepEqual(afterServer.command, ['migrate', '--after-server']);
    for (const service of [migrate, afterServer]) {
      assert.equal(service.restart, 'no');
      assert.deepEqual(Object.keys(service.environment), ['MIGRATION_DATABASE_URL']);
      assert.match(service.environment.MIGRATION_DATABASE_URL, /^\$\{MIGRATION_DATABASE_URL:\?/);
    }
  });

  it('keeps the owner\'s password out of the server, which never migrates itself', () => {
    assert.equal(peek.env_file, '.env');
    assert.deepEqual(peek.environment, { MIGRATE_ON_START: 'false', MIGRATION_DATABASE_URL: '' });
  });

  it('gives the server its volume and stop grace period (docs/SELF-HOSTING.md)', () => {
    assert.match(readFileSync(path.join(root, 'Dockerfile'), 'utf8'), /\nENV STATIC_ARCHIVE_DIR=\/app\/static-archive\n/);
    assert.deepEqual(peek.volumes, ['static-archive:/app/static-archive']);
    assert.deepEqual(Object.keys(compose.volumes), ['static-archive']);
    assert.equal(peek.stop_grace_period, '30s');
    assert.equal(peek.restart, 'unless-stopped');
  });

  describe('the migrate service', () => {
    const bin = mkdtempSync(path.join(tmpdir(), 'peek-compose-'));
    after(() => rmSync(bin, { recursive: true, force: true }));
    writeFileSync(path.join(bin, 'migrate'), '#!/bin/sh\nexit "$MIGRATE_EXIT"\n');
    chmodSync(path.join(bin, 'migrate'), 0o755);
    const [shell, flag, line] = migrate.command;

    it('lets the server start after 0, 3 or 5, and after nothing else', () => {
      assert.deepEqual([shell, flag], ['/bin/sh', '-c']);
      // Compose turns $$ into $.
      const script = line.replaceAll('$$', '$');
      for (const code of [0, 1, 2, 3, 4, 5]) {
        const result = spawnSync('/bin/sh', ['-c', script], { env: { PATH: `${bin}:/usr/bin:/bin`, MIGRATE_EXIT: String(code) } });
        assert.equal(result.status, [0, 3, 5].includes(code) ? 0 : 1, `migrate exit ${code}`);
      }
    });
  });
});
