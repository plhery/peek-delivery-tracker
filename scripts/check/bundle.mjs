// Builds the image's `check` command (cli.ts) into one script with its mail client, as migrate's bundle.mjs does:
// `node scripts/check/bundle.mjs <outfile>` (Dockerfile).
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const [outfile] = process.argv.slice(2);
if (!outfile) {
  console.error('usage: node scripts/check/bundle.mjs <outfile>');
  process.exit(2);
}

await build({
  entryPoints: [fileURLToPath(new URL('./cli.ts', import.meta.url))],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node26',
  plugins: [{
    // The settings it reads are the server's own modules, which refuse to load in a browser bundle; this is none.
    name: 'server-only',
    setup(builder) {
      builder.onResolve({ filter: /^server-only$/ }, () => ({ path: 'server-only', namespace: 'server-only' }));
      builder.onLoad({ filter: /.*/, namespace: 'server-only' }, () => ({ contents: '' }));
    },
  }],
  // nodemailer is CommonJS: its require() of Node's own modules needs a require inside an ES module.
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
  logLevel: 'warning',
});
