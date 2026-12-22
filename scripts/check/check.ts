// The server image's `check` command (docs/SELF-HOSTING.md): reads the server's settings as the server does, then asks
// Supabase, the database and the SMTP server whether they take them. It changes nothing, sends no email and prints no
// secret: only addresses, setting names, counts and error codes.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { assistantSettings } from '../../src/server/assistants/settings';
import { emailSettings, type EmailSettings } from '../../src/server/email/config';
import { inboundEmailSettings } from '../../src/server/inboundEmail/settings';
import { checkVapidKeys, pushSettings } from '../../src/server/pushSettings';
import { settingReason } from '../../src/server/settingError';
import { siteHosts } from '../../src/server/siteHosts';
import { siteAuth } from '../../src/server/siteSettings';
import { authSettings, serviceSettings, type ServiceSettings } from '../../src/server/supabaseSettings';
import { followsItsServer, migrationOrder, shortfall } from '../migrate/plan';

/** ok passes; warn passes but asks something of you; fail makes the command exit 1; off is a service left unset. */
export type Outcome = 'ok' | 'warn' | 'fail' | 'off';

export interface Finding {
  outcome: Outcome;
  text: string;
}

export interface CheckOptions {
  env: NodeJS.ProcessEnv;
  /** The image's migrations: MIGRATIONS_DIR, or the folder beside the command. */
  migrationsDir: string;
  fetch: typeof fetch;
  /** Connects to the SMTP server and logs in as the server would, sending nothing (nodemailer's verify). */
  verifySmtp: (settings: EmailSettings) => Promise<unknown>;
}

const TIMEOUT_MS = 10_000;

/** Why a request got no answer: the system's error code (ENOTFOUND, ECONNREFUSED…), or the timeout. */
function unanswered(error: unknown): string {
  if (error instanceof Error && error.name === 'TimeoutError') return `no answer in ${TIMEOUT_MS / 1_000} s`;
  const cause = error instanceof Error ? (error.cause as { code?: unknown } | undefined) : undefined;
  return typeof cause?.code === 'string' ? cause.code : 'no answer';
}

type Answer = { status: number; body: unknown } | { error: string };

async function ask(options: CheckOptions, url: string, key: string, body?: unknown): Promise<Answer> {
  try {
    const response = await options.fetch(url, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        Accept: 'application/json',
        apikey: key,
        Authorization: `Bearer ${key}`,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      redirect: 'manual',
    });
    const text = await response.text();
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      // Not JSON: a gateway's page, read by its status alone.
    }
    return { status: response.status, body: parsed };
  } catch (error) {
    return { error: unanswered(error) };
  }
}

/** Reads one group of settings as the server does at start: a malformed one fails with what it must be. */
function readSetting<T>(findings: Finding[], read: () => T): T | undefined {
  try {
    return read();
  } catch (error) {
    findings.push({ outcome: 'fail', text: settingReason(error) ?? 'A setting could not be read' });
    return undefined;
  }
}

async function checkAuth(options: CheckOptions, origin: string, key: string, whose: string): Promise<Finding> {
  const answer = await ask(options, `${origin}/auth/v1/settings`, key);
  if ('error' in answer) return { outcome: 'fail', text: `Supabase Auth at ${origin} (${whose}) did not answer: ${answer.error}` };
  if (answer.status === 200) return { outcome: 'ok', text: `Supabase Auth at ${origin} (${whose}) takes the publishable key` };
  if (answer.status === 401 || answer.status === 403) {
    return { outcome: 'fail', text: `Supabase Auth at ${origin} (${whose}) refuses the publishable key` };
  }
  return { outcome: 'fail', text: `Supabase Auth at ${origin} (${whose}) answered ${answer.status}` };
}

/** PostgREST's code for a function the database does not have. */
const NO_FUNCTION = 'PGRST202';

function errorCode(body: unknown): string | null {
  return body !== null && typeof body === 'object' && typeof (body as { code?: unknown }).code === 'string'
    ? (body as { code: string }).code
    : null;
}

async function imageMigrations(directory: string): Promise<string[] | null> {
  try {
    return (await readdir(directory)).filter((file) => file.endsWith('.sql')).map((file) => file.slice(0, -4)).sort();
  } catch {
    return null;
  }
}

/** The service role key's reach: the migrations the database lacks (`missing_migrations`), then a call only the service role may make. */
async function checkDatabase(options: CheckOptions, service: ServiceSettings): Promise<Finding[]> {
  const names = await imageMigrations(options.migrationsDir);
  if (!names?.length) return [{ outcome: 'fail', text: `No migrations in ${options.migrationsDir} to compare with the database` }];
  const origin = service.url;
  const lacking = await ask(options, `${origin}/rest/v1/rpc/missing_migrations`, service.serviceRoleKey, { p_names: names });
  if ('error' in lacking) return [{ outcome: 'fail', text: `Supabase at ${origin} did not answer: ${lacking.error}` }];
  if (lacking.status === 401 || lacking.status === 403) {
    return [{ outcome: 'fail', text: `Supabase at ${origin} refuses SUPABASE_SERVICE_ROLE_KEY` }];
  }
  if (lacking.status === 404 && errorCode(lacking.body) === NO_FUNCTION) {
    return [{ outcome: 'fail', text: `The database at ${origin} has none of Peek's migrations: back up, then run \`migrate\`` }];
  }
  if (lacking.status !== 200 || !Array.isArray(lacking.body) || lacking.body.some((name) => typeof name !== 'string')) {
    return [{ outcome: 'fail', text: `Supabase at ${origin} answered ${lacking.status} to missing_migrations` }];
  }
  const missing = lacking.body as string[];
  const lack = shortfall(migrationOrder(await Promise.all(missing.map(async (name) => {
    const sql = await readFile(path.join(options.migrationsDir, `${name}.sql`), 'utf8').catch(() => '');
    return { name, afterServer: followsItsServer(sql) };
  }))));
  const findings: Finding[] = [];
  // Only the service role may list the app notices: a publishable key put in its place reads the migrations above.
  const notices = await ask(options, `${origin}/rest/v1/rpc/app_notices`, service.serviceRoleKey, {});
  if ('error' in notices) {
    findings.push({ outcome: 'fail', text: `Supabase at ${origin} did not answer: ${notices.error}` });
  } else if (notices.status === 200) {
    findings.push({ outcome: 'ok', text: `Supabase at ${origin} takes the service role key` });
  } else if (notices.status === 401 || notices.status === 403) {
    findings.push({ outcome: 'fail', text: `SUPABASE_SERVICE_ROLE_KEY is not the service role key of Supabase at ${origin}` });
  } else if (!(notices.status === 404 && missing.length > 0)) {
    findings.push({ outcome: 'fail', text: `Supabase at ${origin} answered ${notices.status} to app_notices` });
  }
  if (lack.missing > 0) {
    findings.push({
      outcome: 'fail',
      text: `The database lacks ${missing.length} of the image's ${names.length} migrations: back up, then run \`migrate\``,
    });
  } else if (lack.behind) {
    // `migrate` has stopped before one that follows its server, and the server may need those after it.
    findings.push({
      outcome: 'fail',
      text: `The database lacks ${missing.length} of the image's ${names.length} migrations: run \`migrate --after-server\` once the server serves`,
    });
  } else if (missing.length > 0) {
    findings.push({
      outcome: 'warn',
      text: `The database lacks ${missing.length} migrations that follow their server: run \`migrate --after-server\` once it serves`,
    });
  } else {
    findings.push({ outcome: 'ok', text: `The database has all ${names.length} of the image's migrations` });
  }
  return findings;
}

/** Connects and logs in as the server would, and says how it went with the error's code alone. */
async function checkSmtp(options: CheckOptions, settings: EmailSettings): Promise<Finding> {
  const server = `${settings.host}:${settings.port}`;
  try {
    await options.verifySmtp(settings);
    return { outcome: 'ok', text: `SMTP at ${server} takes the connection${settings.user === null ? '' : ' and the login'}` };
  } catch (error) {
    const { code, responseCode } = (error ?? {}) as { code?: unknown; responseCode?: unknown };
    const detail = [code, responseCode].filter((part) => typeof part === 'string' || typeof part === 'number').join(' ');
    const what = code === 'EAUTH' ? 'refuses SMTP_USER and SMTP_PASSWORD' : 'did not take the connection';
    return { outcome: 'fail', text: `SMTP at ${server} ${what}${detail ? ` (${detail})` : ''}` };
  }
}

export async function check(options: CheckOptions): Promise<Finding[]> {
  const { env } = options;
  const findings: Finding[] = [];
  const service = readSetting(findings, () => serviceSettings(env));
  if (service === null) findings.push({ outcome: 'fail', text: 'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required' });
  const serverAuth = readSetting(findings, () => authSettings(env));
  if (serverAuth === null) findings.push({ outcome: 'fail', text: 'SUPABASE_URL and a Supabase publishable key are required' });
  // The runtime settings alone: what an image was built with stands in only for settings left unset.
  const browserAuth = siteAuth(env, null);
  if (!browserAuth) {
    findings.push({ outcome: 'fail', text: 'SUPABASE_PUBLIC_URL and SUPABASE_PUBLISHABLE_KEY are required, the first an http(s) origin' });
  }
  readSetting(findings, () => siteHosts(env));
  const email = readSetting(findings, () => emailSettings(env));
  readSetting(findings, () => inboundEmailSettings(env));
  readSetting(findings, () => assistantSettings(env));
  readSetting(findings, () => checkVapidKeys(pushSettings(env).web));
  if (!findings.some((finding) => finding.outcome === 'fail')) {
    findings.push({ outcome: 'ok', text: 'The Supabase, address, email, assistant and push settings read as the server reads them' });
  }

  const network: Promise<Finding | Finding[]>[] = [];
  if (browserAuth) network.push(checkAuth(options, browserAuth.url, browserAuth.publishableKey, "browsers' address"));
  if (serverAuth && (serverAuth.url !== browserAuth?.url || serverAuth.publishableKey !== browserAuth?.publishableKey)) {
    network.push(checkAuth(options, serverAuth.url, serverAuth.publishableKey, "the server's address"));
  }
  if (service) network.push(checkDatabase(options, service));
  if (email) network.push(checkSmtp(options, email));
  else if (email === null) findings.push({ outcome: 'off', text: 'SMTP_HOST is not set: the server sends no email' });
  for (const result of await Promise.all(network)) findings.push(...[result].flat());
  return findings;
}

export function exitCode(findings: Finding[]): 0 | 1 {
  return findings.some((finding) => finding.outcome === 'fail') ? 1 : 0;
}

export function line(finding: Finding): string {
  return `${finding.outcome.padEnd(4)}  ${finding.text}`;
}
