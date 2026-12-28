// Adopts a Universal Parcel Scraper release, for .github/workflows/adopt-scraper.yml:
// which version to move to, and what that version changes among the things the
// database holds its own copy of. Every command also runs locally; the gate asks
// production's ledger of migrations through SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.
//
//   node scripts/adopt-scraper.mjs due                    whether this run is its slot's adoption (reads package.json and npm)
//   node scripts/adopt-scraper.mjs resolve [--version=1.2.3] [--database-ready]
//   node scripts/adopt-scraper.mjs provenance --version=1.2.3   fails unless the scraper's release workflow built it
//   node scripts/adopt-scraper.mjs snapshot <file>        before installing the release
//   node scripts/adopt-scraper.mjs gate <file> [--database-ready]   exits 3 when the release waits for a migration
//   node scripts/adopt-scraper.mjs peers
//   node scripts/adopt-scraper.mjs holds <package.json> --version=1.2.3   prints whether it pins that release or a newer one
//   node scripts/adopt-scraper.mjs held --version=1.2.3   the database gate's verdict for a release it stops (reads the adopt runs)
import { appendFile, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

export const PACKAGE_NAME = 'universal-parcel-scraper';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const registryUrl = `https://registry.npmjs.org/${PACKAGE_NAME}`;

// ---------------------------------------------------------------------------
// Versions
// ---------------------------------------------------------------------------

// A stable release is X.Y.Z. A prerelease of the scraper's main branch is X.Y.Z-main.N.
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-main\.(0|[1-9]\d*))?$/;

export function parseVersion(value) {
  const match = typeof value === 'string' ? versionPattern.exec(value) : null;
  const numbers = match?.slice(1).map((part) => (part === undefined ? null : Number(part)));
  if (!numbers || numbers.some((number) => number !== null && !Number.isSafeInteger(number))) {
    throw new TypeError(`Not a scraper release version: ${JSON.stringify(value)?.slice(0, 80)}`);
  }
  const [major, minor, patch, prerelease] = numbers;
  return { major, minor, patch, prerelease };
}

/** Semver precedence: a prerelease comes before the release it leads to. */
export function compareVersions(first, second) {
  const a = parseVersion(first);
  const b = parseVersion(second);
  for (const part of ['major', 'minor', 'patch']) {
    if (a[part] !== b[part]) return a[part] < b[part] ? -1 : 1;
  }
  if (a.prerelease === b.prerelease) return 0;
  if (a.prerelease === null) return 1;
  if (b.prerelease === null) return -1;
  return a.prerelease < b.prerelease ? -1 : 1;
}

/** The exact release package.json pins. */
export function pinnedVersion(manifest) {
  const pinned = manifest.dependencies?.[PACKAGE_NAME];
  try {
    parseVersion(pinned);
  } catch {
    throw new Error(`package.json must pin ${PACKAGE_NAME} to an exact release, not ${JSON.stringify(pinned)}`);
  }
  return pinned;
}

/**
 * The release to move to: the requested one, otherwise the newer of npm's
 * `latest` and `next`. `adopt` is false when the app is already on it or newer.
 * `databaseReady` vouches for the migration of one release, so it needs the request.
 */
export function chooseTarget({ current, requested = '', distTags = {}, databaseReady = false }) {
  parseVersion(current);
  if (databaseReady && !requested) {
    throw new Error('database_ready confirms the migration of one release: pass -f version=<version> with it.');
  }
  let version = requested;
  if (requested) {
    parseVersion(requested);
  } else {
    const published = ['latest', 'next'].filter((tag) => distTags[tag] !== undefined).map((tag) => {
      try {
        parseVersion(distTags[tag]);
      } catch {
        throw new Error(`npm tags ${JSON.stringify(distTags[tag])} as ${tag}, which is not a scraper release version`);
      }
      return distTags[tag];
    });
    if (published.length === 0) throw new Error(`npm has no latest or next ${PACKAGE_NAME} release`);
    version = published.reduce((newest, candidate) => (compareVersions(candidate, newest) > 0 ? candidate : newest));
  }
  return { version, adopt: compareVersions(version, current) > 0 };
}

/** Whether a package.json already pins `version` or a newer release, as main does after another run adopted it. */
export function holdsRelease(manifest, version) {
  return compareVersions(pinnedVersion(manifest), version) >= 0;
}

// ---------------------------------------------------------------------------
// Slots
// ---------------------------------------------------------------------------

const MINUTE = 60_000;
// A slot starts 7 past every even hour from 06:07 to 22:07 UTC, and the last
// one lasts until the first of the next day.
const FIRST_SLOT = 6 * 60 + 7;
const LAST_SLOT = 22 * 60 + 7;
const SLOT_LENGTH = 120;

/** When the slot `now` falls in started. */
export function adoptionSlot(now) {
  const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const minute = Math.floor((now.getTime() - midnight) / MINUTE);
  if (minute < FIRST_SLOT) return new Date(midnight - (24 * 60 - LAST_SLOT) * MINUTE);
  const slot = FIRST_SLOT + Math.floor((minute - FIRST_SLOT) / SLOT_LENGTH) * SLOT_LENGTH;
  return new Date(midnight + Math.min(slot, LAST_SLOT) * MINUTE);
}

/** When the slot after `slot` starts: two hours on, or 06:07 the next day after the night's slot. */
export function nextSlot(slot) {
  const minute = slot.getUTCHours() * 60 + slot.getUTCMinutes();
  return new Date(slot.getTime() + (minute === LAST_SLOT ? 24 * 60 - LAST_SLOT + FIRST_SLOT : SLOT_LENGTH) * MINUTE);
}

const clock = (date) => `${date.toISOString().slice(11, 16)} UTC`;

/**
 * What a run that leaves its slot to another says in its summary instead of a bare success: the slot's
 * adoption (`adopted`: its run's `url` and the `version` it took, if its artifact still names it), or the
 * release that failed in the slot (`failed`: its run's `url`, its `version` and when that Adopt job started).
 */
export function dueSummary(slot, { adopted, failed }) {
  if (adopted) {
    return `### The ${clock(slot)} slot already adopted ${adopted.version ?? 'a release'}\n\n`
      + `[That run](${adopted.url}) adopted it, so this one adopts nothing. A newer release waits for the `
      + `${clock(nextSlot(slot))} slot, or adopts at once by hand: \`gh workflow run adopt-scraper.yml\`.`;
  }
  const retry = new Date(Math.min(nextSlot(slot).getTime(), Date.parse(failed.startedAt) + SLOT_LENGTH * MINUTE));
  return `### Universal Parcel Scraper ${failed.version} already failed in the ${clock(slot)} slot\n\n`
    + `[That run](${failed.url}) failed with it, so this one adopts nothing. A newer release adopts at once, `
    + `and this one is tried again from ${clock(retry)}.`;
}

/**
 * The title the workflow's `run-name` gives a run dispatched by hand, without the
 * `slot` input the server's timer sets. Every other run has the workflow's name.
 */
export const BY_HAND_TITLE = 'Adopt scraper release by hand';

/**
 * The run that adopted in this slot, if any: its Push job, which runs only for a
 * newer release that passed the app's tests and the database gate, started once
 * the slot had begun and pushed or is pushing. A run that found nothing newer,
 * or whose release failed, leaves the slot to a later run, so a release
 * published since does not wait for the next slot. So does a run by hand: an
 * urgent release does not hold back the ones after it. `runs` are the
 * workflow's runs, each with its `display_title` and `jobs`.
 */
export function slotAdoption(slot, runs) {
  return runs.find((run) => run.display_title !== BY_HAND_TITLE && run.jobs.some((job) => job.name === 'Push'
    && (job.status === 'in_progress' || (job.status === 'completed' && job.conclusion === 'success'))
    && Date.parse(job.started_at) >= slot.getTime()));
}

/** The artifact by which a run's Adopt job names the release it tries. */
export function releaseArtifact(version) {
  return `release-${version}`;
}

/** The release a run tried, from its artifacts. */
export function triedRelease(artifacts) {
  return artifacts.find(({ name }) => name.startsWith(releaseArtifact('')))?.name.slice(releaseArtifact('').length);
}

/** The Adopt job's steps that run the release: one failing is the release's fault, not the runner's. */
export const RELEASE_STEPS = new Set(['Install the release', "Check the scraper's optional peers",
  'Regenerate the contract and the iPhone resources', 'Write the adoption as a patch', 'Test the app with the release',
  'Test the Android core with the release']);

/**
 * Since when a release that failed waits: the slot's start, or a slot's length ago in the night's longer slot. A run
 * tries a release that failed at 22:07 again from 00:07, once the app may have been fixed, not only at 06:07.
 */
export function failureHeldSince(slot, now) {
  return new Date(Math.max(slot.getTime(), now.getTime() - SLOT_LENGTH * MINUTE));
}

/** Whether a run's Adopt job, started since `since`, failed at a step that runs its release. */
export function releaseFailed(since, run) {
  return run.jobs.some((job) => job.name === 'Adopt' && job.status === 'completed' && job.conclusion === 'failure'
    && Date.parse(job.started_at) >= since.getTime()
    && (job.steps ?? []).some((step) => step.conclusion === 'failure' && RELEASE_STEPS.has(step.name)));
}

/** How long a release the database gate stops waits before the first run of each slot fails again. */
export const HELD_ALERT_HOURS = 4;

/** The name of the Database gate job's step for `version`: it fails when the run has to notify. */
export function heldStep(version) {
  return `Held release ${version}`;
}

/**
 * What the Database gate job does with release `version`, stopped at `now`: `failures` are the gate's failures for it
 * so far (`url`, `startedAt`). The first run it stops fails, which notifies. Once the release has waited
 * HELD_ALERT_HOURS, the first run of each slot fails again, and in the night's longer slot the first run a slot's
 * length after the last failure (failureHeldSince), so a held adoption never looks green for long; other runs pass
 * and link to the first failure.
 */
export function gateHold(version, now, failures) {
  const sorted = [...failures].sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt));
  const first = sorted[0];
  if (!first) {
    return { fail: true, message: `Universal Parcel Scraper ${version} waits for a migration. The adopt job's summary lists what it changes.` };
  }
  const hours = Math.floor((now.getTime() - Date.parse(first.startedAt)) / (60 * MINUTE));
  const since = failureHeldSince(adoptionSlot(now), now);
  if (hours >= HELD_ALERT_HOURS && !sorted.some((failure) => Date.parse(failure.startedAt) >= since.getTime())) {
    return { fail: true, message: `Universal Parcel Scraper ${version} has waited ${hours} h for its migration, since ${first.url}. `
      + 'Write the migration with the lines that run\'s adopt job lists and apply it, or adopt it by hand once applied.' };
  }
  return { fail: false, message: `Universal Parcel Scraper ${version} still waits for its migration, which ${first.url} reported first.` };
}

/**
 * The run since `since` (failureHeldSince) whose release `version` failed, such
 * as the app's tests with it: that release waits for the next slot, or two
 * hours in the night's, instead of failing every later run of this one, while a
 * newer release still adopts at once. A run by hand counts too: the release
 * fails the same way whoever started the run. `runs` carry their `jobs` and
 * `artifacts`.
 */
export function slotFailure(since, version, runs) {
  return runs.find((run) => releaseFailed(since, run)
    && (run.artifacts ?? []).some((artifact) => artifact.name === releaseArtifact(version)));
}

// ---------------------------------------------------------------------------
// What the database enforces
// ---------------------------------------------------------------------------

/** The constraints and functions in supabase/migrations that copy each facet. */
export const ENFORCED_BY = {
  carriers: ['packages_carrier_check', 'create_owned_package', 'change_owned_package_carrier'],
  inputs: [
    'packages_dpd_postcode_check', 'packages_tracking_url_check',
    'create_owned_package', 'change_owned_package_carrier',
  ],
  numberShapes: ['packages_tracking_number_format_check', 'create_owned_package', 'create_one_off_parcel'],
  forcedCarriers: ['change_owned_package_carrier'],
  stages: [
    'tracking_events_stage_check', 'packages_current_stage_check', 'notification_preferences_stages_check',
    'set_owned_notification_preferences',
  ],
  providers: ['tracking_provider_health_provider_check'],
  canonicalInputs: [
    'packages_tracking_url_check', 'packages_dpd_postcode_check', 'packages_phone_digits_check',
    'create_owned_package', 'change_owned_package_carrier',
  ],
};

/** Facets where only a new entry asks something of the database: one the release no longer gives asks nothing. */
const ADDED_ONLY = new Set(['canonicalInputs']);

const facetTitles = {
  carriers: 'Carrier ids',
  inputs: 'Inputs a carrier asks for',
  numberShapes: 'Tracking numbers that are not plain letters and digits',
  forcedCarriers: 'Tracking numbers that always belong to one carrier',
  stages: 'Stages',
  providers: 'Universal providers',
  canonicalInputs: 'Links, postcodes and phone digits as the scraper keeps them',
};

const facetNotes = {
  canonicalInputs: 'These are the made-up inputs of `INPUT_FIXTURES` in `scripts/adopt-scraper.mjs`, as the release keeps them. '
    + 'Check that the database takes each new form; when it already does, continue with `database_ready=true`.',
  forcedCarriers: 'The app copies this shape too, in `src/server/validation.ts`.',
  stages: 'A stage the app notifies about also joins the default of `notification_preferences.enabled_stages` '
    + 'and raises the limit on how many stages an account enables. '
    + 'A stage is also part of the API: edit the `Stage` enum in `contracts/openapi.json` by hand.',
};

// Carriers the database recognises by number: it moves a matching parcel to them.
const carriersForcedByNumber = ['quickpac'];

/**
 * Whether a detection pattern can only match the uppercase letters and digits
 * the database stores. A pattern this does not understand counts as wider.
 */
export function matchesOnlyLettersAndDigits(pattern) {
  const groups = []; // for each open group, whether it is a lookahead
  let inClass = false;
  for (let index = 0; index < pattern.length; index += 1) {
    const character = pattern[index];
    const consumes = !groups.includes(true); // a lookahead consumes nothing
    if (character === '\\') {
      index += 1;
      if (consumes && pattern[index] !== 'd') return false;
    } else if (inClass) {
      if (character === ']') inClass = false;
      else if (consumes && !/[A-Z0-9-]/.test(character)) return false;
    } else if (character === '[') {
      inClass = true;
      if (consumes && pattern[index + 1] === '^') return false;
    } else if (character === '(') {
      const opener = pattern.slice(index, index + 3);
      if (opener.startsWith('(?') && !['(?:', '(?=', '(?!'].includes(opener)) return false;
      groups.push(opener === '(?=' || opener === '(?!');
      if (opener.startsWith('(?')) index += 2;
    } else if (character === ')') {
      groups.pop();
    } else if (character === '{') {
      const end = pattern.indexOf('}', index);
      if (!/^\{\d+(?:,\d*)?\}$/.test(pattern.slice(index, end + 1))) return false;
      index = end;
    } else if (consumes && !/[A-Z0-9|?*+^$]/.test(character)) {
      return false;
    }
  }
  return true;
}

function inputFacet(carrier, requirement, once = '') {
  return [
    `${carrier}: ${requirement.field}${once}`,
    `validator ${requirement.validator}`,
    requirement.optional ? 'optional' : 'required',
    ...(requirement.whenTrackingNumber ? [`for numbers matching ${requirement.whenTrackingNumber}`] : []),
    ...(requirement.pattern ? [`pattern ${requirement.pattern}`] : []),
    // A link of the carrier's own that is kept in the input's place: the database takes it for that carrier too.
    ...(requirement.replacedByUrl ? [`or its link ${requirement.replacedByUrl}`] : []),
  ].join(', ');
}

/**
 * The part of a release the database copies, as sorted lists of plain strings.
 * Names, colors, links, refresh timing and ordinary detection rules are left
 * out: the database does not know them.
 */
export function databaseFacets({ catalog, stages, providers }) {
  const carriers = Object.keys(catalog).sort();
  const inputs = [];
  const numberShapes = [];
  const forcedCarriers = [];
  for (const carrier of carriers) {
    for (const requirement of catalog[carrier].tracking?.requirements ?? []) {
      inputs.push(inputFacet(carrier, requirement));
    }
    const { pickupInput } = catalog[carrier].tracking ?? {};
    if (pickupInput) inputs.push(inputFacet(carrier, pickupInput, ' once the parcel waits'));
    for (const rule of catalog[carrier].detectionRules ?? []) {
      if (!matchesOnlyLettersAndDigits(rule.pattern)) numberShapes.push(`${carrier}: ${rule.pattern}`);
      if (carriersForcedByNumber.includes(carrier) && rule.confidence === 'high') {
        forcedCarriers.push(`${carrier}: ${rule.pattern}`);
      }
    }
  }
  return {
    carriers,
    inputs: inputs.sort(),
    numberShapes: numberShapes.sort(),
    forcedCarriers: forcedCarriers.sort(),
    stages: [...stages].sort(),
    providers: [...providers].sort(),
  };
}

const amazonShare = '0f1e2d3c-4b5a-4968-8776-a5b4c3d2e1f0'; // gitleaks:allow: made-up share token
const steadfastToken = 'Ab3dEf6hIj9kLm2nOp5qRs8tUv1wXy4z'; // gitleaks:allow: made-up link token

/**
 * Made-up inputs of each form the database checks for itself: a carrier's link (or the id a
 * reader types, `typed`, which the scraper turns into one), a postcode, phone digits. `number`
 * is the tracking number as the add path passes it.
 */
export const INPUT_FIXTURES = [
  { carrier: 'amazon-order', number: '0F1E2D3C4B5A49688776A5B4C3D2E1F0', link: `https://www.amazon.co.uk/progress-tracker/package/share/?ref=ppx_pt2_mob_ap_st_rcpt&shareToken=${amazonShare}&vt=SHARED_PACKAGE_TRACKING` },
  { carrier: 'amazon-order', number: '0F1E2D3C4B5A49688776A5B4C3D2E1F0', link: `https://www.amazon.in/progress-tracker/package/share/?unauthenticated=1&giftView=1&vt=SHARED_GIFT_TRACKING&ref=ppx_pt2_mob_ap_st_rcpt&shareToken=${amazonShare}` },
  { carrier: 'amazon-order', number: '0F1E2D3C4B5A49688776A5B4C3D2E1F0', link: `https://amazon.com.au/progress-tracker/package/share/?shareToken=${amazonShare}&vt=SHARED_PACKAGE_TRACKING` },
  { carrier: 'dachser', number: '9019999999986', link: 'https://customeriberia.dachser.com/customerarea/utilidades/seguimiento-publico/detalle?cliente=generico&numeroUnico=9019999999986&fecha=20260513&clave=TESTKEY9' },
  { carrier: 'dachser', number: '9010000005678', link: 'https://customeriberia.dachser.com/customerarea/utilidades/seguimiento-publico/detalle?numeroUnico=9010000005678&hash=AbCdEf12' },
  { carrier: 'planzer', number: '9999012345678', link: 'https://trackandtrace.planzergroup.com/shared/sendungen/9999012345678?accessKey=abcdefghijklmnopqrstuvwxyzABCDEF' },
  { carrier: 'planzer', number: '9100000000000000000001', link: 'https://tracking.app.planzer.ch/delivery/info?deliveryNumber=61000001&system=1&t=a000synthetic-token-0' },
  { carrier: 'planzer', number: '123450061000002', link: 'https://tracking.app.planzer.ch/delivery/info?deliveryNumber=61000002&t=synthetic%2Ftoken%2B%3D.' },
  { carrier: 'max-pakket', number: 'MXTT88F27D091ABA1889', link: 'https://emens.mendrix.cloud/TrackAndTrace/tnt?Tracecode=MXTT88F27D091ABA1889&OrderId=39118&utm_source=email' },
  { carrier: 'instabox', number: 'IB9990000001', link: 'https://track.instabox.com/sv/IB9990000001/locker-to-locker-recipient?authCode=synthetic-notification-code' },
  { carrier: 'instabox', number: 'IB9990000002', link: 'https://track.instabox.com/sv-SE/IB9990000002?c=synthetic-notification-code' },
  { carrier: 'budbee', number: '9900000000017', link: 'https://track.budbee.com/sv/9900000000017?authCode=synthetic-link-code&utm_source=sms' },
  { carrier: 'budbee', number: '9900000000017', link: 'https://tracking.budbee.com/9900000000017?auth=synthetic%2Flink%2Bcode%3D' },
  { carrier: 'budbee', number: 'AB12CD34EF56', link: 'https://track.budbee.com/AB12CD34EF56' },
  { carrier: 'nz-couriers', number: 'ZZZZ047193', link: 'https://receiver.nzcouriers.co.nz/?consignmentid=CU..ZZZZ047193.Z.0000000.1&utm_source=email' },
  { carrier: 'castle-parcels', number: 'ZZZZ047194', link: 'https://receiver.castleparcels.co.nz/?consignmentid=CU..ZZZZ047194.Z.0000000.12' },
  { carrier: 'now-couriers', number: 'ZZZZ047194', link: 'https://receiver.nowcouriers.co.nz/?request_id=3&customer_number=ZZ00000&consignment_id=ZZZZ047194' },
  { carrier: 'post-haste', number: 'ZZZZ047194', link: 'https://receiver.posthaste.co.nz/?key_type=customerlabel&customer_id=0000000&consignment_id_ref=ZZZZ047194' },
  { carrier: 'trans-o-flex', number: '900000000000000149101155', link: 'https://trans-o-flex.com/sendungsverfolgung/tracking/?type=barcode&ref=900000000000000149101155&zip=10115&streetno=12a&utm_source=mail' },
  { carrier: 'trans-o-flex', number: '1234567890', link: 'https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=1234567890&zip=10115&streetno=12a' },
  { carrier: 'steadfast', number: steadfastToken.toUpperCase(), link: `https://steadfast.com.bd/tl/${steadfastToken}?utm_source=sms` },
  { carrier: 'steadfast', number: steadfastToken.toUpperCase(), typed: steadfastToken },
  { carrier: 'pickup-mtaani', number: 'PUM-ZZZ-ZZZ-AB1CD', link: 'https://new.pickupmtaani.com/track-package?package=PUM-ZZZ-ZZZ-Ab1cD' },
  { carrier: 'temu-order', number: 'NG020000006117', link: 'https://share.temu.com/aB3dE5gH7j?from=share' },
  { carrier: '7hours-express', number: 'XY7KP2QR9T', link: 'https://api.7hoursexpress.com/tracking/?objectId=Xy7Kp2Qr9T&utm_source=sms' },
  { carrier: '7hours-express', number: 'XY7KP2QR9T', typed: 'Xy7Kp2Qr9T' },
  { carrier: 'trusk', number: 'AB3DE5GH7J', link: 'https://track.trusk.com/fr/aB3dE5gH7j/' },
  { carrier: 'trusk', number: 'AB3DE5GH7J', typed: 'aB3dE5gH7j' },
  { carrier: 'maersk-ecommerce', number: 'TEST0001AB', link: 'https://www.trackyourparcel.eu/index.php?KC=Test-0001ab&AN=TESTSHOP01&utm_source=email' },
  { carrier: 'maersk-ecommerce', number: 'TEST0001AB', link: 'https://trackyourparcel.eu/?an=TESTSHOP01&kc=Test-0001ab&hash=0123456789abcdef0123456789abcdef01234567' },
  { carrier: 'maersk-ecommerce', number: 'TYPTESA00000001', link: 'https://www.trackyourparcel.eu/?country=GBR&postcode=zz99+9zz&orderref=TYPTESA00000001' },
  { carrier: 'mondial-relay', number: '12345678', link: 'https://www.mondialrelay.fr/suivi-de-colis/?numeroExpedition=12345678&codeMarque=ZZ&utm_source=email' },
  { carrier: 'mondial-relay', number: '12345678', link: 'https://www.mondialrelay.com/public/permanent/tracking.aspx?ens=ZZTEST11&exp=12345678&language=fr' },
  { carrier: 'mondial-relay', number: '12345678', postcode: 'f-75001' },
  { carrier: 'mondial-relay', number: '12345678', postcode: '1000' },
  { carrier: 'dpd', number: '05212345678901', postcode: 'sw1a 1aa' },
  { carrier: 'dpd', number: '05212345678901', postcode: 'D-10115' },
  { carrier: 'dpd-de', number: '01234567890123', postcode: ' 10115 ' },
  { carrier: 'gls-ch', number: '12345678901', postcode: '8000' },
  { carrier: 'colis-prive', number: 'AB1234567890', postcode: 'b-1000' },
  { carrier: 'colis-prive', number: 'AB1234567890', postcode: 'L 1234' },
  { carrier: 'colis-prive', number: 'AB1234567890', postcode: '75001' },
  { carrier: 'heppner', number: '123456789', postcode: '75001' },
  { carrier: 'paack', number: 'PK1234567890', postcode: 'e14 5ab' },
  { carrier: 'paack', number: 'PK1234567890', postcode: '28001' },
  { carrier: 'maersk-ecommerce', number: 'TYPTESA00000001', postcode: 'zz99 9zz' },
  { carrier: 'trunkrs', number: '400000001', postcode: '1000zz' },
  { carrier: 'idexpress', number: 'IDE123456789012', phone: '1234' },
  { carrier: 'j-and-t-eg', number: 'JEG000000000000', phone: '1234' },
  { carrier: 'jd-logistics', number: 'JDX000000000000', phone: '1234' },
  { carrier: 'j-and-t-co', number: 'JTC000000000000', phone: '1234' },
];

/**
 * What a release keeps of each input fixture, as the database receives it, one entry per link,
 * postcode or phone digits. A fixture the release refuses gives none: a refusal reaches no row.
 */
export function canonicalInputs({ normalizeCarrierInputs, capabilityUrlFromTyped }, fixtures = INPUT_FIXTURES) {
  const entries = new Set();
  for (const { carrier, number, link = '', typed, postcode = '', phone = '' } of fixtures) {
    let kept;
    try {
      kept = normalizeCarrierInputs(carrier, number, typed ? capabilityUrlFromTyped(carrier, typed) ?? '' : link, postcode, phone);
    } catch (error) {
      if (error instanceof TypeError) continue; // how the scraper refuses an input
      throw error;
    }
    if (kept.trackingUrl) entries.add(`${carrier} link: ${kept.trackingUrl}`);
    if (kept.postcode) entries.add(`${carrier} postcode: ${kept.postcode}`);
    if (kept.phoneDigits) entries.add(`${carrier} phone: ${kept.phoneDigits}`);
  }
  return [...entries].sort();
}

/** The facets that differ, with what each gained and lost. */
export function diffDatabaseFacets(before, after) {
  return Object.keys(ENFORCED_BY).flatMap((facet) => {
    const was = new Set(before[facet]);
    const is = new Set(after[facet]);
    const added = [...is].filter((entry) => !was.has(entry));
    const removed = ADDED_ONLY.has(facet) ? [] : [...was].filter((entry) => !is.has(entry));
    return added.length > 0 || removed.length > 0 ? [{ facet, added, removed }] : [];
  });
}

export function continueCommand(version) {
  return `gh workflow run adopt-scraper.yml -f version=${version} -f database_ready=true`;
}

// ---------------------------------------------------------------------------
// Migrations that already made a change
// ---------------------------------------------------------------------------

const declarationPrefix = '-- Database gate: ';
const declarationPattern = /^-- Database gate: (\S+) (added|removed) (\S.*)$/;

/** The line a migration carries for each change it makes the database accept. */
export function declarationLine({ facet, change, entry }) {
  return `${declarationPrefix}${facet} ${change} ${entry}`;
}

/** The migrations in supabase/migrations, in the order they are applied. */
export async function readMigrations(directory = path.join(root, 'supabase', 'migrations')) {
  const names = (await readdir(directory)).filter((file) => file.endsWith('.sql')).sort();
  return Promise.all(names.map(async (file) => ({
    name: file.slice(0, -'.sql'.length),
    sql: await readFile(path.join(directory, file), 'utf8'),
  })));
}

/** Facets whose entries are ids, which never end in a full stop. */
const ID_FACETS = new Set(['carriers', 'providers', 'stages']);

/**
 * The changes each migration declares, in the order of `migrations`. A line about ids may list several,
 * separated by commas (never by spaces alone), and one closed with a full stop, as a sentence, still declares them, as does an
 * input's line that ends in `optional.` or `required.`; a pattern is taken as written.
 */
export function declaredChanges(migrations) {
  return migrations.flatMap(({ name, sql }) => sql.split('\n').filter((line) => line.startsWith(declarationPrefix))
    .flatMap((line) => {
      const match = declarationPattern.exec(line.trimEnd());
      if (!match || !Object.hasOwn(ENFORCED_BY, match[1])) {
        throw new Error(`${name} has a database gate line the gate does not understand: ${line.slice(0, 200)}`);
      }
      const entries = ID_FACETS.has(match[1]) ? match[3].replace(/\.$/, '').split(/\s*,\s*/)
        : [match[1] === 'inputs' ? match[3].replace(/, (optional|required)\.$/, ', $1') : match[3]];
      // An id holds no space: ids listed with spaces alone would read as one id no release names.
      if (entries.some((entry) => !entry || (ID_FACETS.has(match[1]) && /\s/.test(entry)))) {
        throw new Error(`${name} has a database gate line the gate does not understand: ${line.slice(0, 200)}`);
      }
      return entries.map((entry) => ({ migration: name, facet: match[1], change: match[2], entry }));
    }));
}

/** The added and removed entries no migration has made yet. */
export function pendingChanges(changes) {
  return changes.flatMap(({ facet, added, removed, madeBy = {} }) => [
    ...added.map((entry) => ({ facet, change: 'added', entry })),
    ...removed.map((entry) => ({ facet, change: 'removed', entry })),
  ].filter(({ entry }) => !madeBy[entry]));
}

/**
 * Adds to each change `madeBy`: the migration that made each entry, when it declares
 * the entry and production has applied it. For one entry, the latest migration that
 * names it decides, so a migration that undoes a change takes it back.
 * `missingMigrations(names)` answers which of them production lacks.
 */
export async function findMigrationsThatMadeChanges(changes, declarations, missingMigrations) {
  const latest = new Map(declarations.map((declaration) => [`${declaration.facet}\n${declaration.entry}`, declaration]));
  const declared = changes.map(({ facet, added, removed }) => Object.fromEntries([
    ...added.map((entry) => [entry, 'added']),
    ...removed.map((entry) => [entry, 'removed']),
  ].flatMap(([entry, change]) => {
    const declaration = latest.get(`${facet}\n${entry}`);
    return declaration?.change === change ? [[entry, declaration.migration]] : [];
  })));
  const names = [...new Set(declared.flatMap(Object.values))].sort();
  const missing = new Set(names.length > 0 ? await missingMigrations(names) : []);
  return changes.map((change, index) => ({
    ...change,
    madeBy: Object.fromEntries(Object.entries(declared[index]).filter(([, migration]) => !missing.has(migration))),
  }));
}

/**
 * The gate's report in Markdown. It blocks unless `databaseReady` or every change was
 * made by a migration production has applied (`madeBy`).
 */
export function gateReport({ from, to, changes, databaseReady }) {
  if (changes.length === 0) {
    return `Universal Parcel Scraper ${to} changes nothing the database enforces, compared with ${from}.`;
  }
  const code = (text) => `\`${text}\``;
  const pending = databaseReady ? [] : pendingChanges(changes);
  let title = `### Universal Parcel Scraper ${to} changes what the database enforces, as applied migrations declare`;
  if (databaseReady) title = `### Universal Parcel Scraper ${to} changes what the database enforces, confirmed as applied`;
  if (pending.length > 0) title = `### Blocked: Universal Parcel Scraper ${to} changes what the database enforces`;
  const lines = [title, '', `Compared with ${from}:`];
  for (const { facet, added, removed, madeBy = {} } of changes) {
    const entry = (change, text) => `- ${change}: ${code(text)}${madeBy[text] ? `, applied by ${code(madeBy[text])}` : ''}`;
    lines.push('', `**${facetTitles[facet]}** (${ENFORCED_BY[facet].map(code).join(', ')})`, '');
    lines.push(...added.map((text) => entry('added', text)));
    lines.push(...removed.map((text) => entry('removed', text)));
    if (facetNotes[facet]) lines.push('', facetNotes[facet]);
  }
  if (pending.length > 0) {
    lines.push(
      '',
      'Nothing was pushed. Write the migration for the changes not applied yet, with these lines in it, and apply '
        + 'it to the production database. The next run adopts the release:',
      '',
      '```sql',
      ...pending.map(declarationLine),
      '```',
      '',
      'Or adopt it at once, once the migration is applied:',
      '',
      '```bash',
      continueCommand(to),
      '```',
    );
  }
  return lines.join('\n');
}

/**
 * What the gate decides for a release: its report, and whether it waits for a
 * migration. `databaseReady` vouches for every change without asking production.
 */
export async function decideGate({ before, after, migrations, missingMigrations, databaseReady = false }) {
  let changes = diffDatabaseFacets(before.facets, after.facets);
  if (changes.length > 0 && !databaseReady) {
    changes = await findMigrationsThatMadeChanges(changes, declaredChanges(migrations), missingMigrations);
  }
  return {
    blocked: !databaseReady && pendingChanges(changes).length > 0,
    report: gateReport({ from: before.version, to: after.version, changes, databaseReady }),
  };
}

// ---------------------------------------------------------------------------
// Peer pins
// ---------------------------------------------------------------------------

/**
 * Packages the release expects at one exact version while the app has another.
 * npm stays silent about them: .npmrc sets legacy-peer-deps.
 */
export function peerMismatches(peerDependencies = {}, installedVersions = {}) {
  return Object.entries(peerDependencies)
    .filter(([name, expected]) => /^\d+\.\d+\.\d+$/.test(expected)
      && installedVersions[name] !== undefined && installedVersions[name] !== expected)
    .map(([name, expected]) => ({ name, expected, installed: installedVersions[name] }));
}

// ---------------------------------------------------------------------------
// npm registry
// ---------------------------------------------------------------------------

/** Runs `task` until it succeeds; the last failure is thrown after `attempts`. */
export async function retry(task, { attempts, pauseMs, pause = delay }) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      if (attempt >= attempts) throw error;
      await pause(pauseMs);
    }
  }
}

async function registryDocument() {
  // The document `npm install` reads, so that both see the same releases.
  const response = await fetch(registryUrl, {
    headers: { accept: 'application/vnd.npm.install-v1+json; q=1.0, application/json; q=0.8, */*' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`The npm registry answered ${response.status} for ${PACKAGE_NAME}`);
  const document = await response.json();
  const versions = Object.entries(document.versions ?? {});
  const tarballs = Object.fromEntries(versions.map(([version, manifest]) => [version, manifest?.dist?.tarball]));
  const integrities = Object.fromEntries(versions.map(([version, manifest]) => [version, manifest?.dist?.integrity]));
  return { distTags: document['dist-tags'] ?? {}, tarballs, integrities };
}

/** Whether npm serves a tarball: it lists a release before its tarball stops answering 404. */
async function served(url) {
  const response = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(20_000) });
  return response.ok;
}

/**
 * Waits until npm lists a release and serves its tarball. npm scans a release for minutes
 * before listing it, then answers 404 for its tarball a while longer: a run started by
 * hand can name one in either state. This waits half an hour.
 */
export async function waitUntilServed(version, { tarballs = async () => (await registryDocument()).tarballs,
  isServed = served, attempts = 121, pauseMs = 15_000, pause = delay } = {}) {
  await retry(async () => {
    const tarball = (await tarballs())[version];
    if (!tarball || !(await isServed(tarball))) {
      console.error(`Waiting for npm to serve ${PACKAGE_NAME}@${version}${tarball ? ' (its tarball answers 404)' : ''}.`);
      throw new Error(`npm does not serve ${PACKAGE_NAME}@${version}`);
    }
  }, { attempts, pauseMs, pause });
}

// ---------------------------------------------------------------------------
// Provenance
// ---------------------------------------------------------------------------

/** Where every release is built: the scraper's release workflow on its main branch. */
export const RELEASE_BUILD = Object.freeze({
  repository: 'https://github.com/plhery/universal-parcel-scraper',
  path: '.github/workflows/release.yml',
  ref: 'refs/heads/main',
});

const SLSA_PROVENANCE = 'https://slsa.dev/provenance/v1';

/**
 * Why npm's build provenance for a release does not show that the release workflow built
 * the tarball npm serves, or null when it does. `attestations` is the registry's list for
 * the release (it checked their signatures when the release was published) and
 * `integrity` the tarball's `dist.integrity`, which `npm install` checks the tarball against.
 */
export function provenanceProblem(version, integrity, attestations) {
  const provenance = (attestations ?? []).find((entry) => entry?.predicateType === SLSA_PROVENANCE);
  if (!provenance) return 'npm holds no build provenance for it';
  let statement;
  try {
    statement = JSON.parse(Buffer.from(provenance.bundle.dsseEnvelope.payload, 'base64').toString('utf8'));
  } catch {
    return 'its build provenance cannot be read';
  }
  const subject = (statement?.subject ?? []).find((entry) => entry?.name === `pkg:npm/${PACKAGE_NAME}@${version}`);
  if (!subject) return 'its build provenance is for another release';
  const digest = /^sha512-(.+)$/.exec(integrity ?? '')?.[1];
  if (!digest || Buffer.from(digest, 'base64').toString('hex') !== subject.digest?.sha512) {
    return 'its build provenance is for another tarball than the one npm serves';
  }
  const workflow = statement.predicate?.buildDefinition?.externalParameters?.workflow ?? {};
  if (Object.entries(RELEASE_BUILD).some(([key, expected]) => workflow[key] !== expected)) {
    return `it was built by ${workflow.path ?? 'an unnamed workflow'} on ${workflow.ref ?? 'an unnamed ref'} of ${
      workflow.repository ?? 'an unnamed repository'}`;
  }
  return null;
}

async function attestationsOf(version) {
  return retry(async () => {
    const response = await fetch(`https://registry.npmjs.org/-/npm/v1/attestations/${PACKAGE_NAME}@${version}`, {
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`The npm registry answered ${response.status} for the attestations of ${PACKAGE_NAME}@${version}`);
    return (await response.json()).attestations;
  }, { attempts: 3, pauseMs: 10_000 }).catch((error) => {
    if (/answered 404/.test(error.message)) return [];
    throw error;
  });
}

/**
 * Stops a release that the scraper's release workflow did not build, before npm installs
 * it and runs its scripts: a stolen npm token or login could publish one by hand.
 */
async function checkProvenance(version) {
  const { integrities } = await retry(registryDocument, { attempts: 3, pauseMs: 5_000 });
  const problem = provenanceProblem(version, integrities[version], await attestationsOf(version));
  if (problem) {
    throw new Error(`${PACKAGE_NAME} ${version} is not adopted: ${problem}. A release must be built by ${
      RELEASE_BUILD.path} on main of ${RELEASE_BUILD.repository}.`);
  }
  console.log(`${PACKAGE_NAME} ${version} was built by ${RELEASE_BUILD.path} on main of ${RELEASE_BUILD.repository}.`);
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

async function readJson(file) {
  return JSON.parse(await readFile(file, 'utf8'));
}

async function installedManifest(name) {
  return readJson(path.join(root, 'node_modules', name, 'package.json'));
}

/** The installed release and its database facets. */
export async function installedRelease() {
  const scraper = await import(PACKAGE_NAME);
  if (typeof scraper.universalSources !== 'function') {
    throw new Error(`The installed ${PACKAGE_NAME} does not export universalSources`);
  }
  // A missing function would throw TypeErrors, which read as refused inputs.
  for (const name of ['normalizeCarrierInputs', 'capabilityUrlFromTyped']) {
    if (typeof scraper[name] !== 'function') throw new Error(`The installed ${PACKAGE_NAME} does not export ${name}`);
  }
  return {
    version: (await installedManifest(PACKAGE_NAME)).version,
    facets: {
      ...databaseFacets({
        catalog: scraper.CARRIER_CATALOG,
        stages: scraper.STAGES,
        // Every provider the router can ask, the opt-in one included.
        providers: [...new Set([...(scraper.UNIVERSAL_SOURCES ?? []), ...scraper.universalSources(true)])],
      }),
      canonicalInputs: canonicalInputs(scraper),
    },
  };
}

async function github(pathname) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is required to read the adoption runs');
  const response = await fetch(`${process.env.GITHUB_API_URL ?? 'https://api.github.com'}${pathname}`, {
    headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${token}`, 'x-github-api-version': '2022-11-28' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${pathname}`);
  return response.json();
}

/**
 * Whether this run is its slot's adoption: no other run has adopted since the
 * slot began, and the release it would take has not failed in this slot. A run
 * queued behind another one starts its adoption after it was created, so the
 * runs of the slot before are looked at too, unless they ended before this
 * slot began.
 */
async function due() {
  const repository = process.env.GITHUB_REPOSITORY;
  const ownRun = Number(process.env.GITHUB_RUN_ID);
  if (!repository || !ownRun) throw new Error('GITHUB_REPOSITORY and GITHUB_RUN_ID are required to look for the slot\'s adoption');
  const now = new Date();
  const slot = adoptionSlot(now);
  const held = failureHeldSince(slot, now);
  const ask = (pathname) => retry(() => github(pathname), { attempts: 3, pauseMs: 5_000 });
  const query = new URLSearchParams({ created: `>=${new Date(slot.getTime() - SLOT_LENGTH * MINUTE).toISOString()}`, per_page: '100' });
  const { workflow_runs: listed } = await ask(`/repos/${repository}/actions/workflows/adopt-scraper.yml/runs?${query}`);
  const runs = [];
  for (const run of listed) {
    if (run.id === ownRun || Date.parse(run.updated_at) < slot.getTime()) continue;
    const { jobs } = await ask(`/repos/${repository}/actions/runs/${run.id}/jobs?per_page=100`);
    runs.push({ ...run, jobs });
  }
  const adoption = slotAdoption(slot, runs);
  // The release this run would take, asked only when one of the slot's runs failed with its release.
  let failure;
  let target;
  if (!adoption && runs.some((run) => releaseFailed(held, run))) {
    const current = pinnedVersion(await readJson(path.join(root, 'package.json')));
    target = chooseTarget({ current, distTags: (await retry(registryDocument, { attempts: 3, pauseMs: 5_000 })).distTags });
    if (target.adopt) {
      for (const run of runs.filter((candidate) => releaseFailed(held, candidate))) {
        run.artifacts = (await ask(`/repos/${repository}/actions/runs/${run.id}/artifacts?per_page=100`)).artifacts;
      }
      failure = slotFailure(held, target.version, runs);
    }
  }
  if (adoption) {
    // The summary names the release when the run's artifact still does: looking it up never stops the check.
    const artifacts = await ask(`/repos/${repository}/actions/runs/${adoption.id}/artifacts?per_page=100`)
      .then((answer) => answer.artifacts, () => []);
    await summarize(dueSummary(slot, { adopted: { url: adoption.html_url, version: triedRelease(artifacts) } }));
  } else if (failure) {
    const adopt = failure.jobs.find((job) => job.name === 'Adopt' && job.conclusion === 'failure');
    await summarize(dueSummary(slot, { failed: { url: failure.html_url, version: target.version, startedAt: adopt.started_at } }));
  } else {
    console.log(`Nothing adopted in the ${clock(slot)} slot yet: this run adopts.`);
  }
  const outputs = `due=${!adoption && !failure}\n`;
  process.stdout.write(outputs);
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, outputs);
}

async function summarize(markdown) {
  console.log(markdown);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`);
}

/**
 * The Database gate job: the gate's earlier failures for `version`, from the adopt workflow's failed runs of the last
 * week, decide whether this run fails (gateHold).
 */
async function held(version) {
  const repository = process.env.GITHUB_REPOSITORY;
  if (!repository) throw new Error('GITHUB_REPOSITORY is required to read the adoption runs');
  const ask = (pathname) => retry(() => github(pathname), { attempts: 3, pauseMs: 5_000 });
  const now = new Date();
  const query = new URLSearchParams({ status: 'failure', created: `>=${new Date(now.getTime() - 7 * 24 * 60 * MINUTE).toISOString()}`, per_page: '100' });
  const { workflow_runs: runs } = await ask(`/repos/${repository}/actions/workflows/adopt-scraper.yml/runs?${query}`);
  const failures = [];
  for (const run of runs) {
    const { jobs } = await ask(`/repos/${repository}/actions/runs/${run.id}/jobs?per_page=100`);
    for (const job of jobs) {
      if (job.name === 'Database gate' && job.conclusion === 'failure'
        && (job.steps ?? []).some((step) => step.conclusion === 'failure' && step.name === heldStep(version))) {
        failures.push({ url: job.html_url, startedAt: job.started_at });
      }
    }
  }
  const verdict = gateHold(version, now, failures);
  await summarize(verdict.message);
  if (verdict.fail) {
    console.error(`::error::${verdict.message}`);
    process.exitCode = 1;
  }
}

async function resolveTarget(requested, databaseReady) {
  const current = pinnedVersion(await readJson(path.join(root, 'package.json')));
  const distTags = requested ? {} : (await retry(registryDocument, { attempts: 3, pauseMs: 5_000 })).distTags;
  const target = chooseTarget({ current, requested, distTags, databaseReady });
  if (target.adopt) await waitUntilServed(target.version);
  const outputs = `version=${target.version}\ncurrent=${current}\nadopt=${target.adopt}\n`;
  process.stdout.write(outputs);
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, outputs);
  if (!target.adopt) {
    await summarize(`### Nothing to adopt\n\nThe app is on Universal Parcel Scraper ${current}${
      target.version === current ? '.' : `, which is newer than ${target.version}.`}`);
  }
}

/**
 * Which of the named migrations production lacks, from its ledger of applied
 * migrations. The names are public, so the publishable key may ask, as the deployment does.
 */
async function productionLacks(names) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error('SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are required to ask production which migrations it has');
  }
  return retry(async () => {
    const response = await fetch(`${url.replace(/\/+$/, '')}/rest/v1/rpc/missing_migrations`, {
      method: 'POST',
      headers: { apikey: key, 'content-type': 'application/json' },
      body: JSON.stringify({ p_names: names }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`The database answered ${response.status} when asked which migrations it has`);
    const missing = await response.json();
    if (!Array.isArray(missing) || missing.some((name) => typeof name !== 'string')) {
      throw new Error('The database answered something else than a list of migrations');
    }
    return missing;
  }, { attempts: 3, pauseMs: 5_000 });
}

async function gate(snapshotFile, databaseReady) {
  const { blocked, report } = await decideGate({
    before: await readJson(snapshotFile),
    after: await installedRelease(),
    migrations: await readMigrations(),
    missingMigrations: productionLacks,
    databaseReady,
  });
  await summarize(report);
  if (blocked) process.exitCode = 3;
}

async function checkPeers() {
  const release = await installedManifest(PACKAGE_NAME);
  const installed = {};
  for (const name of Object.keys(release.peerDependencies ?? {})) {
    installed[name] = (await installedManifest(name).catch(() => ({}))).version;
  }
  const mismatches = peerMismatches(release.peerDependencies, installed);
  if (mismatches.length === 0) {
    console.log(`The app's pins match what ${PACKAGE_NAME} ${release.version} expects.`);
    return;
  }
  await summarize([
    `### Universal Parcel Scraper ${release.version} expects other versions than the app pins`,
    '',
    ...mismatches.map(({ name, expected, installed: has }) => `- \`${name}\` ${expected}, the app has ${has}`),
    '',
    'Move these pins and the scraper in one commit.',
  ].join('\n'));
  process.exitCode = 1;
}

async function main() {
  const { positionals: [command, file], values } = parseArgs({
    allowPositionals: true,
    options: {
      version: { type: 'string', default: '' },
      'database-ready': { type: 'boolean', default: false },
    },
  });
  if (command === 'due') return due();
  if (command === 'resolve') return resolveTarget(values.version.trim(), values['database-ready']);
  if (command === 'provenance' && values.version) return checkProvenance(values.version.trim());
  if (command === 'snapshot' && file) return writeFile(file, `${JSON.stringify(await installedRelease(), null, 2)}\n`);
  if (command === 'gate' && file) return gate(file, values['database-ready']);
  if (command === 'peers') return checkPeers();
  if (command === 'held' && values.version) return held(values.version.trim());
  if (command === 'holds' && file && values.version) {
    return void process.stdout.write(`${holdsRelease(await readJson(file), values.version.trim())}\n`);
  }
  throw new Error('Usage: adopt-scraper.mjs due | resolve [--version=X.Y.Z] [--database-ready] | provenance --version=X.Y.Z | snapshot <file> | gate <file> [--database-ready] | peers | holds <package.json> --version=X.Y.Z | held --version=X.Y.Z');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await main();
  } catch (error) {
    const message = String(error?.message ?? error).replace(/\s+/g, ' ');
    console.error(process.env.GITHUB_ACTIONS ? `::error::${message}` : message);
    if (process.env.GITHUB_STEP_SUMMARY) {
      await appendFile(process.env.GITHUB_STEP_SUMMARY, `### Scraper adoption stopped\n\n${message}\n`);
    }
    process.exitCode = 1;
  }
}
