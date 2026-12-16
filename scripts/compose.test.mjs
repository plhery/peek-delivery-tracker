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

// compose.supabase.yaml: the Supabase a server of one's own runs beside it, which self-hosting.yml boots and checks.
describe('compose.supabase.yaml', () => {
  const text = readFileSync(path.join(root, 'compose.supabase.yaml'), 'utf8');
  const supabase = load(text);
  const services = supabase.services;

  it('adds Postgres, Auth, PostgREST and their gateway, with the images pinned', () => {
    assert.deepEqual(Object.keys(services), ['migrate', 'peek', 'supabase-db', 'supabase-auth', 'supabase-rest',
      'supabase-gateway']);
    for (const name of ['supabase-db', 'supabase-auth', 'supabase-rest', 'supabase-gateway']) {
      assert.match(services[name].image, /^[a-z/-]+:v?\d+(\.\d+){1,3}$/, name);
      assert.equal(services[name].restart, 'unless-stopped', name);
    }
  });

  it('starts each part once those it needs are ready, and Auth\'s tables before the migrations', () => {
    assert.deepEqual(services.migrate.depends_on, { 'supabase-auth': { condition: 'service_healthy' } });
    assert.deepEqual(services['supabase-auth'].depends_on, { 'supabase-db': { condition: 'service_healthy' } });
    assert.deepEqual(services['supabase-rest'].depends_on, { 'supabase-db': { condition: 'service_healthy' } });
    assert.deepEqual(services.peek.depends_on, {
      'supabase-gateway': { condition: 'service_healthy' }, 'supabase-rest': { condition: 'service_started' },
    });
  });

  it('reaches Supabase through the gateway, publishes nothing else, and keeps the database\'s secrets out of the server', () => {
    assert.deepEqual(services.peek.environment, { SUPABASE_URL: 'http://supabase-gateway:8000', POSTGRES_PASSWORD: '', JWT_SECRET: '' });
    assert.deepEqual(services['supabase-gateway'].ports, ['8000:8000']);
    for (const name of ['supabase-db', 'supabase-auth', 'supabase-rest']) assert.equal(services[name].ports, undefined, name);
    const gateway = load(supabase.configs['supabase-gateway'].content);
    assert.deepEqual(gateway.consumers.map((consumer) => consumer.keyauth_credentials[0].key), [
      '${SUPABASE_PUBLISHABLE_KEY:?set SUPABASE_PUBLISHABLE_KEY in .env (keys --supabase)}',
      '${SUPABASE_SERVICE_ROLE_KEY:?set SUPABASE_SERVICE_ROLE_KEY in .env (keys --supabase)}',
    ]);
    // Every route but the links in Auth's emails and the providers' returns asks for one of the two keys.
    for (const service of gateway.services) {
      const keyed = service.plugins.some((plugin) => plugin.name === 'key-auth');
      assert.equal(keyed, !/^auth-(verify|callback|authorize)$/.test(service.name), service.name);
    }
  });

  it('signs in as the roles and with the secret keys --supabase makes', () => {
    assert.match(services['supabase-auth'].environment.GOTRUE_DB_DATABASE_URL, /^postgres:\/\/supabase_auth_admin:\$\{POSTGRES_PASSWORD\}@supabase-db:5432\/postgres$/);
    assert.match(services['supabase-rest'].environment.PGRST_DB_URI, /^postgres:\/\/authenticator:\$\{POSTGRES_PASSWORD\}@supabase-db:5432\/postgres$/);
    assert.equal(services['supabase-auth'].environment.GOTRUE_JWT_SECRET, '${JWT_SECRET}');
    assert.equal(services['supabase-rest'].environment.PGRST_JWT_SECRET, '${JWT_SECRET}');
    assert.match(supabase.configs['supabase-roles'].content, /alter user authenticator with password :'pgpass';\nalter user supabase_auth_admin with password :'pgpass';/);
    assert.match(readFileSync(path.join(root, 'scripts/keys.mjs'), 'utf8'), /postgresql:\/\/postgres:\$\{password\}@supabase-db:5432\/postgres/);
  });

  it('reads only settings .env.example lists', () => {
    const example = readFileSync(path.join(root, '.env.example'), 'utf8');
    const names = [...new Set([...text.matchAll(/\$\{([A-Z][A-Z0-9_]*)/g)].map((match) => match[1]))];
    assert.deepEqual(names.filter((name) => !new RegExp(`^(# )?${name}=`, 'm').test(example)), []);
  });
});

