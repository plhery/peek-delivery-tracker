#!/usr/bin/env node
// Signs Import from shops' rules (every shared/shop-import/*.json with a `shop`) into shared/shop-import/signatures.json:
// an ECDSA P-256 signature over the UTF-8 of each file's compact JSON (JSON.stringify of the file parsed), which the
// server serves beside the rules and the apps check against the keys in trust.json. The private key is
// SHOP_RULES_SIGNING_KEY (PKCS#8 DER, base64), else the maintainer's Keychain entry `peek-shop-rules-signing`; it never
// enters the repository. `--check` only verifies the committed signatures, and fails on any missing or wrong one.
import { execFileSync } from 'node:child_process';
import { createPrivateKey, createPublicKey, sign, verify } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const folder = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'shared', 'shop-import');
const signaturesFile = path.join(folder, 'signatures.json');

/** Each rules file's shop and the bytes its signature covers. */
const rules = fs.readdirSync(folder).filter((name) => name.endsWith('.json')).sort().flatMap((name) => {
  const value = JSON.parse(fs.readFileSync(path.join(folder, name), 'utf8'));
  return value && typeof value === 'object' && typeof value.shop === 'string' ? [{ shop: value.shop, bytes: Buffer.from(JSON.stringify(value), 'utf8') }] : [];
});

if (process.argv.includes('--check')) {
  const trust = JSON.parse(fs.readFileSync(path.join(folder, 'trust.json'), 'utf8'));
  const keys = trust.keys.map((key) => createPublicKey({ key: Buffer.from(key, 'base64'), format: 'der', type: 'spki' }));
  const signatures = fs.existsSync(signaturesFile) ? JSON.parse(fs.readFileSync(signaturesFile, 'utf8')) : {};
  const bad = rules.filter(({ shop, bytes }) => typeof signatures[shop] !== 'string'
    || !keys.some((key) => verify('sha256', bytes, key, Buffer.from(signatures[shop], 'base64'))));
  if (bad.length) {
    console.error(`Shop rules not signed with a trusted key: ${bad.map(({ shop }) => shop).join(', ')}. Run npm run shop-rules:sign.`);
    process.exit(1);
  }
  console.log(`Shop rules signed: ${rules.map(({ shop }) => shop).join(', ')}.`);
} else {
  const encoded = process.env.SHOP_RULES_SIGNING_KEY?.trim()
    || execFileSync('security', ['find-generic-password', '-s', 'peek-shop-rules-signing', '-w'], { encoding: 'utf8' }).trim();
  const key = createPrivateKey({ key: Buffer.from(encoded, 'base64'), format: 'der', type: 'pkcs8' });
  const signatures = Object.fromEntries(rules.map(({ shop, bytes }) => [shop, sign('sha256', bytes, key).toString('base64')]));
  fs.writeFileSync(signaturesFile, `${JSON.stringify(signatures, null, 2)}\n`);
  console.log(`Signed shop rules: ${rules.map(({ shop }) => shop).join(', ')}.`);
}
