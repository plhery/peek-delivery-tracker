// The server image's `migrate` command (docs/SELF-HOSTING.md). It runs when someone types it, or at the image's start
// with MIGRATE_ON_START=true (scripts/start.sh), which Peek's own deployment never sets. bundle.mjs builds it into one
// script, pg included.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXIT, parseCommand, USAGE } from './plan';
import { run } from './run';

const settings = parseCommand(process.argv.slice(2), process.env);
if ('help' in settings) {
  console.log(USAGE);
  process.exit(EXIT.done);
}
if ('error' in settings) {
  console.error(`${settings.error}\n\n${USAGE}`);
  process.exit(EXIT.usage);
}
// pg fills in what a URL leaves out from the PG* variables: MIGRATION_DATABASE_URL alone names the database.
for (const name of Object.keys(process.env)) if (name.startsWith('PG')) delete process.env[name];

process.exitCode = await run({
  ...settings,
  // Beside the command: /app/supabase/migrations in the image.
  migrationsDir: settings.migrationsDir ?? path.join(path.dirname(fileURLToPath(import.meta.url)), 'supabase', 'migrations'),
  output: { out: (line) => console.log(line), err: (line) => console.error(line) },
});
