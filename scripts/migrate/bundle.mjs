// Builds the image's `migrate` command (cli.ts) into one script with its Postgres client, since the server image holds
// only the modules the server uses: `node scripts/migrate/bundle.mjs <outfile>` (Dockerfile).
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const [outfile] = process.argv.slice(2);
if (!outfile) {
  console.error('usage: node scripts/migrate/bundle.mjs <outfile>');
  process.exit(2);
}

await build({
  entryPoints: [fileURLToPath(new URL('./cli.ts', import.meta.url))],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node26',
  // pg loads its native bindings only when asked for them, which the command never does.
  external: ['pg-native'],
  // pg is CommonJS: its require() of Node's own modules needs a require inside an ES module.
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
  logLevel: 'warning',
});
