// The server image's `check` command (check.ts). bundle.mjs builds it into one script with its mail client
// (Dockerfile); `node scripts/check/cli.ts` runs it from a checkout.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import { transportOptions } from '../../src/server/email/transport';
import { check, exitCode, line } from './check';

const USAGE = `usage: check
Checks the server's settings, then asks Supabase, the database and the SMTP server whether they take them. Exit codes:
0 nothing failed, 1 something failed, 2 usage. It changes nothing and sends no email.`;

if (process.argv.length > 2) {
  console.error(USAGE);
  process.exit(2);
}

const findings = await check({
  env: process.env,
  // The server's own: MIGRATIONS_DIR, or beside the command (/app/supabase/migrations in the image).
  migrationsDir: process.env.MIGRATIONS_DIR?.trim()
    || path.join(path.dirname(fileURLToPath(import.meta.url)), 'supabase', 'migrations'),
  fetch,
  verifySmtp: async (settings) => {
    const transporter = nodemailer.createTransport(transportOptions(settings));
    try {
      await transporter.verify();
    } finally {
      transporter.close();
    }
  },
});
for (const finding of findings) console.log(line(finding));
process.exitCode = exitCode(findings);
