import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import webpush from 'web-push';
import { check, type CheckOptions, exitCode, type Finding, line } from './check';

const SERVICE_KEY = 'service-role-key-for-tests';
const PUBLISHABLE_KEY = 'publishable-key-for-tests';
const SMTP_PASSWORD = 'smtp-password-for-tests';

type Settings = Record<string, string | undefined>;

const env = (extra: Settings = {}): NodeJS.ProcessEnv => ({
  SUPABASE_URL: 'https://db.example.com',
  SUPABASE_SERVICE_ROLE_KEY: SERVICE_KEY,
  SUPABASE_PUBLIC_URL: 'https://db.example.com',
  SUPABASE_PUBLISHABLE_KEY: PUBLISHABLE_KEY,
  CANONICAL_ORIGIN: 'https://peek.example.com',
  ...extra,
}) as unknown as NodeJS.ProcessEnv;

let migrationsDir: string;
beforeAll(() => {
  migrationsDir = mkdtempSync(path.join(tmpdir(), 'peek-check-'));
  writeFileSync(path.join(migrationsDir, '20990101000000_first.sql'), 'create table t (id int);\n');
  writeFileSync(path.join(migrationsDir, '20990102000000_second.sql'), 'alter table t add column c int;\n');
  writeFileSync(path.join(migrationsDir, '20990103000000_late.sql'), '-- After its server.\nalter table t drop column c;\n');
});
afterAll(() => rmSync(migrationsDir, { recursive: true, force: true }));

type Route = (request: { url: string; key: string; body: unknown }) => { status: number; body: unknown } | Error;

/** A Supabase that answers each path as `routes` says, and every other one with 404. */
function supabase(routes: Record<string, Route>): CheckOptions['fetch'] {
  return (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    const headers = new Headers(init?.headers);
    const route = routes[`${url.origin}${url.pathname}`] ?? routes[url.pathname];
    const answer = route
      ? route({ url: url.href, key: headers.get('apikey') ?? '', body: init?.body ? JSON.parse(String(init.body)) : undefined })
      : { status: 404, body: { message: 'not found' } };
    if (answer instanceof Error) throw answer;
    return new Response(JSON.stringify(answer.body), { status: answer.status });
  }) as CheckOptions['fetch'];
}

const healthy: Record<string, Route> = {
  '/auth/v1/settings': ({ key }) => (key === PUBLISHABLE_KEY ? { status: 200, body: {} } : { status: 401, body: {} }),
  '/rest/v1/rpc/missing_migrations': ({ key }) => (key === SERVICE_KEY || key === PUBLISHABLE_KEY
    ? { status: 200, body: [] }
    : { status: 401, body: { code: 'PGRST301' } }),
  '/rest/v1/rpc/app_notices': ({ key }) => (key === SERVICE_KEY ? { status: 200, body: [] } : { status: 401, body: { code: '42501' } }),
};

async function run(
  extra: Settings = {},
  routes: Record<string, Route> = healthy,
  verifySmtp: CheckOptions['verifySmtp'] = async () => undefined,
): Promise<Finding[]> {
  return check({ env: env(extra), migrationsDir, fetch: supabase(routes), verifySmtp });
}

const texts = (findings: Finding[]) => findings.map(line);

describe('check', () => {
  it('passes a server whose Supabase, database and settings take what it is given', async () => {
    const findings = await run();
    expect(texts(findings)).toEqual([
      'ok    The Supabase, address, email, assistant and push settings read as the server reads them',
      'off   SMTP_HOST is not set: the server sends no email',
      "ok    Supabase Auth at https://db.example.com (browsers' address) takes the publishable key",
      'ok    Supabase at https://db.example.com takes the service role key',
      "ok    The database has all 3 of the image's migrations",
    ]);
    expect(exitCode(findings)).toBe(0);
  });

  it('asks Supabase Auth at the server\'s own address too when it is not the browsers\'', async () => {
    const findings = await run({ SUPABASE_URL: 'http://kong:8000' });
    expect(texts(findings)).toContain("ok    Supabase Auth at http://kong:8000 (the server's address) takes the publishable key");
    expect(texts(findings)).toContain('ok    Supabase at http://kong:8000 takes the service role key');
  });

  it('fails on missing or malformed settings, naming them and never their values', async () => {
    const findings = await run({ SUPABASE_SERVICE_ROLE_KEY: '', SUPABASE_PUBLIC_URL: 'not a url', CANONICAL_ORIGIN: 'peek' });
    expect(texts(findings).filter((text) => text.startsWith('fail'))).toEqual([
      'fail  SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required',
      'fail  SUPABASE_PUBLIC_URL and SUPABASE_PUBLISHABLE_KEY are required, the first an http(s) origin',
      expect.stringContaining('CANONICAL_ORIGIN'),
    ]);
    expect(texts(findings).join('\n')).not.toMatch(/peek\b(?!\.)|not a url/);
    expect(exitCode(findings)).toBe(1);
  });

  it('reads the Web Push settings as the server does, naming what it refuses and never a key', async () => {
    const { publicKey, privateKey } = webpush.generateVAPIDKeys();
    expect(exitCode(await run({ VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: privateKey }))).toBe(0);
    const local = await run({ VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: privateKey, CANONICAL_ORIGIN: 'http://localhost:3000' });
    expect(texts(local)).toContain(
      'fail  VAPID_SUBJECT, or CANONICAL_ORIGIN when it is unset, must be a mailto: address or an https: URL other than localhost',
    );
    expect(exitCode(await run({
      VAPID_PUBLIC_KEY: publicKey,
      VAPID_PRIVATE_KEY: privateKey,
      CANONICAL_ORIGIN: 'http://localhost:3000',
      VAPID_SUBJECT: 'mailto:push@peek.example.com',
    }))).toBe(0);
    const broken = await run({ VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: 'not-a-key' });
    expect(texts(broken)).toContain('fail  VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY must be a VAPID key pair in URL-safe base64');
    expect([...texts(local), ...texts(broken)].join('\n')).not.toMatch(new RegExp(`${publicKey}|${privateKey}|not-a-key`));
  });

  it('fails when Supabase refuses a key or does not answer', async () => {
    const refused = await run({ SUPABASE_PUBLISHABLE_KEY: 'another-key' });
    expect(texts(refused)).toContain("fail  Supabase Auth at https://db.example.com (browsers' address) refuses the publishable key");

    const wrongService = await run({ SUPABASE_SERVICE_ROLE_KEY: 'another-key' });
    expect(texts(wrongService)).toContain('fail  Supabase at https://db.example.com refuses SUPABASE_SERVICE_ROLE_KEY');

    // A publishable key in the service role's place reads the migrations, but not what only the service role may.
    const publishable = await run({ SUPABASE_SERVICE_ROLE_KEY: PUBLISHABLE_KEY });
    expect(texts(publishable)).toContain(
      'fail  SUPABASE_SERVICE_ROLE_KEY is not the service role key of Supabase at https://db.example.com');

    const down = await run({}, {
      '/auth/v1/settings': () => new TypeError('fetch failed', { cause: { code: 'ECONNREFUSED' } }),
      '/rest/v1/rpc/missing_migrations': () => new TypeError('fetch failed', { cause: { code: 'ENOTFOUND' } }),
    });
    expect(texts(down)).toEqual(expect.arrayContaining([
      "fail  Supabase Auth at https://db.example.com (browsers' address) did not answer: ECONNREFUSED",
      'fail  Supabase at https://db.example.com did not answer: ENOTFOUND',
    ]));
    for (const findings of [refused, wrongService, publishable, down]) {
      expect(exitCode(findings)).toBe(1);
      expect(texts(findings).join('\n')).not.toMatch(new RegExp(`${SERVICE_KEY}|${PUBLISHABLE_KEY}|another-key`));
    }
  });

  it('says which migrations the database lacks, and that only those after the server may wait', async () => {
    const lacking = (names: string[]): Route => () => ({ status: 200, body: names });
    const empty = await run({}, {
      ...healthy, '/rest/v1/rpc/missing_migrations': () => ({ status: 404, body: { code: 'PGRST202' } }),
      '/rest/v1/rpc/app_notices': () => ({ status: 404, body: { code: 'PGRST202' } }),
    });
    expect(texts(empty).filter((text) => !text.startsWith('ok'))).toEqual([
      'off   SMTP_HOST is not set: the server sends no email',
      "fail  The database at https://db.example.com has none of Peek's migrations: back up, then run `migrate`",
    ]);

    const behind = await run({}, {
      ...healthy, '/rest/v1/rpc/missing_migrations': lacking(['20990102000000_second', '20990103000000_late']),
    });
    expect(texts(behind)).toContain("fail  The database lacks 2 of the image's 3 migrations: back up, then run `migrate`");
    expect(exitCode(behind)).toBe(1);

    const late = await run({}, { ...healthy, '/rest/v1/rpc/missing_migrations': lacking(['20990103000000_late']) });
    expect(texts(late)).toContain(
      'warn  The database lacks 1 migrations that follow their server: run `migrate --after-server` once it serves');
    expect(exitCode(late)).toBe(0);

    // `migrate` stops before the late one, so it would apply nothing: the ordinary one after it needs --after-server too.
    writeFileSync(path.join(migrationsDir, '20990104000000_after_late.sql'), 'select 1;\n');
    try {
      const stopped = await run({}, {
        ...healthy, '/rest/v1/rpc/missing_migrations': lacking(['20990104000000_after_late', '20990103000000_late']),
      });
      expect(texts(stopped)).toContain(
        "fail  The database lacks 2 of the image's 4 migrations: run `migrate --after-server` once the server serves");
      expect(exitCode(stopped)).toBe(1);
    } finally {
      rmSync(path.join(migrationsDir, '20990104000000_after_late.sql'));
    }
  });

  it('logs in to the SMTP server as the server would, and fails with the error\'s code alone', async () => {
    const smtp = { SMTP_HOST: 'smtp.example.com', SMTP_USER: 'peek', SMTP_PASSWORD, EMAIL_FROM: 'Peek <hello@example.com>' };
    const passed: unknown[] = [];
    const ok = await run(smtp, healthy, async (settings) => passed.push(settings));
    expect(texts(ok)).toContain('ok    SMTP at smtp.example.com:587 takes the connection and the login');
    expect(passed).toEqual([expect.objectContaining({ host: 'smtp.example.com', port: 587, secure: false, password: SMTP_PASSWORD })]);

    const refused = await run(smtp, healthy, async () => {
      throw Object.assign(new Error(`Invalid login: 535 ${SMTP_PASSWORD}`), { code: 'EAUTH', responseCode: 535 });
    });
    expect(texts(refused)).toContain('fail  SMTP at smtp.example.com:587 refuses SMTP_USER and SMTP_PASSWORD (EAUTH 535)');
    expect(texts(refused).join('\n')).not.toContain(SMTP_PASSWORD);

    const down = await run({ ...smtp, SMTP_PORT: '465' }, healthy, async () => {
      throw Object.assign(new Error('connect ETIMEDOUT'), { code: 'ETIMEDOUT' });
    });
    expect(texts(down)).toContain('fail  SMTP at smtp.example.com:465 did not take the connection (ETIMEDOUT)');

    const partial = await run({ SMTP_HOST: 'smtp.example.com' });
    expect(texts(partial)).toContain('fail  SMTP_HOST needs EMAIL_FROM');
    expect(exitCode(partial)).toBe(1);
  });
});

describe('the bundled command', () => {
  const root = fileURLToPath(new URL('../..', import.meta.url));
  let directory: string;
  let server: ReturnType<typeof createServer>;
  let origin: string;
  beforeAll(async () => {
    directory = mkdtempSync(path.join(tmpdir(), 'peek-check-bundle-'));
    await promisify(execFile)(process.execPath, ['scripts/check/bundle.mjs', path.join(directory, 'check.mjs')], { cwd: root });
    server = createServer((request, response) => {
      const known = ['/auth/v1/settings', '/rest/v1/rpc/missing_migrations', '/rest/v1/rpc/app_notices'];
      const allowed = request.headers.apikey === SERVICE_KEY || request.headers.apikey === PUBLISHABLE_KEY;
      response.writeHead(known.includes(request.url ?? '') ? (allowed ? 200 : 401) : 404, { 'Content-Type': 'application/json' });
      response.end(request.url === '/auth/v1/settings' ? '{}' : '[]');
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  }, 60_000);
  afterAll(() => {
    server?.close();
    rmSync(directory, { recursive: true, force: true });
  });

  const command = (environment: Settings, args: string[] = []) => promisify(execFile)(
    process.execPath, [path.join(directory, 'check.mjs'), ...args],
    { env: { PATH: process.env.PATH, ...environment } as unknown as NodeJS.ProcessEnv },
  ).then(({ stdout }) => ({ code: 0, stdout }), (error: { code: number; stdout: string; stderr: string }) => error);

  it('runs on its own, with the image\'s migrations beside it or in MIGRATIONS_DIR', async () => {
    const result = await command(env({ SUPABASE_URL: origin, SUPABASE_PUBLIC_URL: origin, MIGRATIONS_DIR: migrationsDir }));
    expect(result.code).toBe(0);
    expect(result.stdout).toContain(`ok    Supabase at ${origin} takes the service role key`);
    expect(result.stdout).toContain("ok    The database has all 3 of the image's migrations");

    const unset = await command({});
    expect(unset.code).toBe(1);
    expect(unset.stdout).toContain('fail  SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required');

    const usage = await command({}, ['--now']);
    expect(usage.code).toBe(2);
  });

  it('is in the server image as `check`', () => {
    const dockerfile = readFileSync(path.join(root, 'Dockerfile'), 'utf8');
    expect(dockerfile).toMatch(/&& node scripts\/check\/bundle\.mjs \/app\/check\.mjs\n/);
    expect(dockerfile).toMatch(/exec node \/app\/check\.mjs "\$@"\\n' > \/usr\/local\/bin\/check/);
    expect(dockerfile).toMatch(/\nCOPY --from=build \/app\/migrate\.mjs \/app\/check\.mjs \.\/\n/);
  });
});
