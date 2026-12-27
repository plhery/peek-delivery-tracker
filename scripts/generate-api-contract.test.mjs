import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const script = fileURLToPath(new URL('./generate-api-contract.mjs', import.meta.url));

/** A checkout with the scraper `installed` and `locked`, holding only what the generator reads first. */
function checkout(installed, locked) {
  const root = mkdtempSync(path.join(tmpdir(), 'contract-'));
  const scraper = path.join(root, 'node_modules', 'universal-parcel-scraper');
  mkdirSync(path.join(root, 'scripts'));
  mkdirSync(scraper, { recursive: true });
  cpSync(script, path.join(root, 'scripts', 'generate-api-contract.mjs'));
  writeFileSync(path.join(scraper, 'package.json'), JSON.stringify({ name: 'universal-parcel-scraper', version: installed, type: 'module', exports: './index.js' }));
  writeFileSync(path.join(scraper, 'index.js'), 'export const CARRIER_CATALOG = {}, RECIPIENT_ACTIONS = [], STAGES = [];\n');
  writeFileSync(path.join(root, 'package-lock.json'), JSON.stringify({ packages: { 'node_modules/universal-parcel-scraper': { version: locked } } }));
  return root;
}

test('writes nothing from a scraper other than the locked one', (t) => {
  const root = checkout('0.2.0', '0.1.0');
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const run = spawnSync(process.execPath, [path.join(root, 'scripts', 'generate-api-contract.mjs')], { encoding: 'utf8' });
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /universal-parcel-scraper 0\.2\.0 is installed, but package-lock\.json locks 0\.1\.0/);
  assert.doesNotMatch(run.stdout, /Wrote/);
});

test('reads on past a scraper that is the locked one', (t) => {
  const root = checkout('0.1.0', '0.1.0');
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const run = spawnSync(process.execPath, [path.join(root, 'scripts', 'generate-api-contract.mjs')], { encoding: 'utf8' });
  // The stand-in checkout has no contract, so the generator stops at reading it.
  assert.notEqual(run.status, 0);
  assert.doesNotMatch(run.stderr, /package-lock\.json locks/);
  assert.match(run.stderr, /openapi\.json/);
});

/**
 * Runs the generator on the real scraper catalog and contract, with carriers `ids` added to the catalog and the
 * contract's `schemas` added to its own.
 */
function generateWith(t, ids, schemas = {}) {
  const root = checkout('0.1.0', '0.1.0');
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const scraper = import.meta.resolve('universal-parcel-scraper');
  writeFileSync(path.join(root, 'node_modules', 'universal-parcel-scraper', 'index.js'), [
    `import { CARRIER_CATALOG as catalog } from ${JSON.stringify(scraper)};`,
    `export { RECIPIENT_ACTIONS, STAGES } from ${JSON.stringify(scraper)};`,
    'const [carrier] = Object.values(catalog);',
    `export const CARRIER_CATALOG = { ...catalog, ${ids.map((id) => `${JSON.stringify(id)}: carrier`).join(', ')} };`,
  ].join('\n'));
  mkdirSync(path.join(root, 'contracts'));
  const contract = JSON.parse(readFileSync(fileURLToPath(new URL('../contracts/openapi.json', import.meta.url)), 'utf8'));
  Object.assign(contract.components.schemas, schemas);
  writeFileSync(path.join(root, 'contracts', 'openapi.json'), JSON.stringify(contract, null, 2));
  const run = spawnSync(process.execPath, [path.join(root, 'scripts', 'generate-api-contract.mjs')], { encoding: 'utf8' });
  return { root, run };
}

test('names a carrier that starts with a digit for Swift and Kotlin without an entry for it', (t) => {
  const { root, run } = generateWith(t, ['1688-express', '007-cargo']);
  assert.equal(run.status, 0, run.stderr);
  const swift = readFileSync(path.join(root, 'ios', 'PeekDeliveryTracker', 'GeneratedAPIContract.swift'), 'utf8');
  const kotlin = readFileSync(path.join(root, 'android', 'core', 'src', 'main', 'kotlin', 'com', 'plhery', 'peekdeliverytracker',
    'core', 'api', 'GeneratedApiContract.kt'), 'utf8');
  assert.match(swift, /static let oneThousandSixHundredEightyEightExpress = CarrierID\(rawValue: "1688-express"\)/);
  assert.match(swift, /static let zeroZeroSevenCargo = CarrierID\(rawValue: "007-cargo"\)/);
  assert.match(kotlin, /val OneThousandSixHundredEightyEightExpress: CarrierId get\(\) = CarrierId\("1688-express"\)/);
  assert.match(kotlin, /val ZeroZeroSevenCargo: CarrierId get\(\) = CarrierId\("007-cargo"\)/);
  // The list reads arrays of ids, so no class initializer grows with the catalog.
  assert.match(kotlin, /private object CarrierIdEntries\d+ \{\n    val ids = arrayOf\([^)]*"1688-express",\n        "007-cargo",/);
});

test('names a value holding a character other than - and _ as separate words', (t) => {
  const { root, run } = generateWith(t, []);
  assert.equal(run.status, 0, run.stderr);
  const swift = readFileSync(path.join(root, 'ios', 'PeekDeliveryTracker', 'GeneratedAPIContract.swift'), 'utf8');
  const kotlin = readFileSync(path.join(root, 'android', 'core', 'src', 'main', 'kotlin', 'com', 'plhery', 'peekdeliverytracker',
    'core', 'api', 'GeneratedApiContract.kt'), 'utf8');
  assert.match(swift, /case parcelsRead = "parcels:read"/);
  assert.match(kotlin, /@SerialName\("parcels:read"\) ParcelsRead\("parcels:read"\)/);
});

test('writes an object whose values are all strings as a dictionary of strings', (t) => {
  const { root, run } = generateWith(t, []);
  assert.equal(run.status, 0, run.stderr);
  const typeScript = readFileSync(path.join(root, 'src', 'generated', 'apiContract.ts'), 'utf8');
  const swift = readFileSync(path.join(root, 'ios', 'PeekDeliveryTracker', 'GeneratedAPIContract.swift'), 'utf8');
  const kotlin = readFileSync(path.join(root, 'android', 'core', 'src', 'main', 'kotlin', 'com', 'plhery', 'peekdeliverytracker',
    'core', 'api', 'GeneratedApiContract.kt'), 'utf8');
  assert.match(typeScript, /"messages": Array<Record<string, string>>;/);
  assert.match(swift, /var messages: \[\[String: String\]\]/);
  assert.match(kotlin, /val messages: List<Map<String, String>>,/);
});

test('reads Peek AI leniently in Swift, so an estimate it cannot read leaves out only that', (t) => {
  const { root, run } = generateWith(t, []);
  assert.equal(run.status, 0, run.stderr);
  const swift = readFileSync(path.join(root, 'ios', 'PeekDeliveryTracker', 'GeneratedAPIContract.swift'), 'utf8');
  for (const name of ['ParcelFields', 'PublicPackage']) {
    const decoder = swift.match(new RegExp(`extension ${name} \\{\\n    init\\(from decoder: Decoder\\) throws \\{[\\s\\S]*?\\n    \\}`))?.[0];
    assert.ok(decoder, name);
    assert.match(decoder, /peekAi = try\? values\.decodeIfPresent\(PeekAi\.self, forKey: \.peekAi\)/);
    // So are the detail its status asks for, why its check takes long and its pickup point's hours.
    for (const [field, type] of [['needsDetail', 'NeededDetail'], ['checkingReason', 'CheckingReason'], ['pickupHours', 'PickupHours']]) {
      assert.match(decoder, new RegExp(`${field} = try\\? values\\.decodeIfPresent\\(${type}\\.self, forKey: \\.${field}\\)`));
    }
    assert.match(decoder, /syncStatus = try values\.decode\(SyncStatus\.self, forKey: \.syncStatus\)/);
  }
});

test('holds a Swift parcel\'s fields by reference, each read and changed through the parcel', (t) => {
  const { root, run } = generateWith(t, []);
  assert.equal(run.status, 0, run.stderr);
  const swift = readFileSync(path.join(root, 'ios', 'PeekDeliveryTracker', 'GeneratedAPIContract.swift'), 'utf8');
  const { properties } = JSON.parse(readFileSync(fileURLToPath(new URL('../contracts/openapi.json', import.meta.url)), 'utf8'))
    .components.schemas.PackageRow;
  const parcel = swift.slice(swift.indexOf('struct Parcel: '), swift.indexOf('private struct ParcelFields: '));
  const stored = swift.slice(swift.indexOf('private struct ParcelFields: '), swift.indexOf('fileprivate enum CodingKeys', swift.indexOf('private struct ParcelFields: ')));
  // One stored field, the reference; each of the contract's is a computed one over it.
  assert.deepEqual(parcel.match(/^ {4}(private )?(var|let) \w+: [^{\n]*$/gm), ['    private var box: Box']);
  assert.equal(parcel.match(/^ {8}get \{ box\.fields\.\w+ \}\n {8}set \{ change \{ \$0\.\w+ = newValue \} \}$/gm).length, Object.keys(properties).length);
  assert.equal(stored.match(/^ {4}var /gm).length, Object.keys(properties).length);
  // Made as before: a field that may be missing can be left out, any other can't.
  assert.match(parcel, /^ {8}trackingNumber: String,$/m);
  assert.match(parcel, /^ {8}note: String\? = nil,$/m);
});

test('reads a parcel\'s Peek AI leniently in Kotlin, so that a value added later drops only Peek AI', (t) => {
  const { root, run } = generateWith(t, []);
  assert.equal(run.status, 0, run.stderr);
  const kotlin = readFileSync(path.join(root, 'android', 'core', 'src', 'main', 'kotlin', 'com', 'plhery', 'peekdeliverytracker',
    'core', 'api', 'GeneratedApiContract.kt'), 'utf8');
  const lenient = kotlin.match(/@SerialName\("peek_ai"\) @Serializable\(with = LenientPeekAiSerializer::class\) val peekAi: PeekAi\? = null,/g);
  assert.equal(lenient?.length, 2);
  for (const type of ['NeededDetail', 'CheckingReason', 'PickupHours']) {
    assert.equal(kotlin.match(new RegExp(`@Serializable\\(with = Lenient${type}Serializer::class\\) val \\w+: ${type}\\? = null,`, 'g'))?.length, 2, type);
  }
});

test('stops on two carriers given one Swift and Kotlin name, naming both, and writes nothing', (t) => {
  const { run } = generateWith(t, ['2go', 'two-go']);
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /CarrierId values 2go and two-go are both named twoGo in Swift; name one of them in swiftEnumCaseNames/);
  assert.doesNotMatch(run.stdout, /Wrote/);
});

test('says how to name a carrier whose first word starts with a digit after a separator', (t) => {
  const { run } = generateWith(t, ['-9lives']);
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /Cannot make a Swift or Kotlin identifier of -9lives: its first word must start with a letter\. Name an enum value in swiftEnumCaseNames/);
  assert.doesNotMatch(run.stdout, /Wrote/);
});

test('gives a Swift property the coding key the app\'s snake-case decoder reads its JSON name as', (t) => {
  const property = { type: 'string' };
  const { root, run } = generateWith(t, [], {
    SyntheticNames: {
      type: 'object',
      additionalProperties: false,
      properties: { en: property, 'pt-br': property, tracking_url: property, created_at: property, 'parcels:read': property },
    },
  });
  assert.equal(run.status, 0, run.stderr);
  const swift = readFileSync(path.join(root, 'ios', 'PeekDeliveryTracker', 'GeneratedAPIContract.swift'), 'utf8');
  const kotlin = readFileSync(path.join(root, 'android', 'core', 'src', 'main', 'kotlin', 'com', 'plhery', 'peekdeliverytracker',
    'core', 'api', 'GeneratedApiContract.kt'), 'utf8');
  const keys = /struct SyntheticNames:[^]*?private enum CodingKeys: String, CodingKey \{\n([^}]*)\}/.exec(swift)?.[1];
  assert.ok(keys, 'SyntheticNames has its coding keys');
  // convertFromSnakeCase leaves a name without an underscore as it is, and joins the words of one with.
  assert.deepEqual(keys.trim().split('\n').map((line) => line.trim()), [
    'case en', 'case ptBr = "pt-br"', 'case trackingURL = "trackingUrl"', 'case createdAt', 'case parcelsRead = "parcels:read"',
  ]);
  assert.match(kotlin, /@SerialName\("pt-br"\)/);
});

test('refuses a JSON name whose words Swift\'s snake-case decoder may read another way', (t) => {
  const { run } = generateWith(t, [], {
    SyntheticNames: { type: 'object', additionalProperties: false, properties: { 'pick_up-code': { type: 'string' } } },
  });
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /Cannot tell how Swift's convertFromSnakeCase reads pick_up-code/);
});
