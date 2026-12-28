import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { load } from 'js-yaml';
import {
  BY_HAND_TITLE,
  ENFORCED_BY,
  adoptionSlot,
  canonicalInputs,
  chooseTarget,
  compareVersions,
  continueCommand,
  databaseFacets,
  declarationLine,
  declaredChanges,
  decideGate,
  dueSummary,
  diffDatabaseFacets,
  failureHeldSince,
  gateHold,
  gateReport,
  heldStep,
  holdsRelease,
  installedRelease,
  matchesOnlyLettersAndDigits,
  nextSlot,
  parseVersion,
  peerMismatches,
  pinnedVersion,
  provenanceProblem,
  RELEASE_BUILD,
  readMigrations,
  retry,
  slotAdoption,
  slotFailure,
  triedRelease,
  waitUntilServed,
} from './adopt-scraper.mjs';

const postcode = {
  field: 'dpdPostcode',
  validator: 'swissPostcode',
  label: 'Delivery postcode',
  type: 'text',
  pattern: '^[0-9]{4}$',
  maxLength: 4,
};

function release(overrides = {}) {
  return {
    catalog: {
      'swiss-post': {
        displayName: 'Swiss Post',
        color: '#ffcc00',
        tracking: { mode: 'automatic', adapter: 'swiss-post', refresh: { minMinutes: 30 } },
        detectionRules: [{ pattern: '^9[89]\\d{16}$', confidence: 'high' }],
      },
      dpd: {
        displayName: 'DPD',
        color: '#dc0032',
        tracking: { mode: 'automatic', adapter: 'dpd', requirements: [postcode] },
        detectionRules: [{ pattern: '^\\d{14}$', confidence: 'low' }],
      },
      unknown: { displayName: 'Unknown', tracking: { mode: 'link-only', adapter: null }, detectionRules: [] },
    },
    stages: ['pending', 'in_transit', 'delivered'],
    providers: ['Ship24', '17TRACK'],
    ...overrides,
  };
}

function changesBetween(before, after) {
  return diffDatabaseFacets(databaseFacets(before), databaseFacets(after));
}

describe('scraper release versions', () => {
  it('accepts stable releases and prereleases of main', () => {
    assert.deepEqual(parseVersion('0.2.0'), { major: 0, minor: 2, patch: 0, prerelease: null });
    assert.deepEqual(parseVersion('1.10.3-main.12'), { major: 1, minor: 10, patch: 3, prerelease: 12 });
  });

  it('rejects everything else', () => {
    for (const value of [
      '', 'latest', 'v1.2.3', '1.2', '1.2.3.4', '01.2.3', '1.2.3-main', '1.2.3-main.01', '1.2.3-beta.1',
      '1.2.3-main.1.2', '1.2.3+build', ' 1.2.3', '1.2.3\n', '^1.2.3', '1.2.3 && true', '1.2.99999999999999999999',
      undefined, null, 123, ['1.2.3'],
    ]) {
      assert.throws(() => parseVersion(value), TypeError, JSON.stringify(value));
    }
  });

  it('orders releases by semver precedence', () => {
    const ordered = [
      '0.2.0', '0.2.1-main.1', '0.2.1-main.2', '0.2.1-main.10', '0.2.1', '0.3.0-main.1', '0.10.0', '1.0.0',
    ];
    assert.deepEqual([...ordered].reverse().sort(compareVersions), ordered);
    assert.equal(compareVersions('0.3.0-main.4', '0.3.0-main.4'), 0);
    assert.equal(compareVersions('0.3.0', '0.3.0-main.4'), 1);
    assert.equal(compareVersions('0.3.0-main.4', '0.3.0'), -1);
    assert.equal(compareVersions('0.3.0-main.4', '0.2.9'), 1);
  });

  it('reads the exact pin from package.json', () => {
    assert.equal(pinnedVersion({ dependencies: { 'universal-parcel-scraper': '0.2.0' } }), '0.2.0');
    assert.throws(() => pinnedVersion({ dependencies: { 'universal-parcel-scraper': '^0.2.0' } }), /exact release/);
    assert.throws(() => pinnedVersion({ dependencies: {} }), /exact release/);
  });
});

describe('adoption slots', () => {
  const at = (time) => adoptionSlot(new Date(time)).toISOString();

  it('starts one 7 past every even hour from 06:07 to 22:07 UTC', () => {
    assert.equal(at('2026-10-21T06:07:00Z'), '2026-10-21T06:07:00.000Z');
    assert.equal(at('2026-10-21T08:06:59Z'), '2026-10-21T06:07:00.000Z');
    assert.equal(at('2026-10-21T08:07:00Z'), '2026-10-21T08:07:00.000Z');
    assert.equal(at('2026-10-21T13:45:57Z'), '2026-10-21T12:07:00.000Z');
    assert.equal(at('2026-10-21T22:07:00Z'), '2026-10-21T22:07:00.000Z');
  });

  it('lets the last one run until the first of the next day', () => {
    assert.equal(at('2026-10-21T23:59:00Z'), '2026-10-21T22:07:00.000Z');
    assert.equal(at('2026-10-22T03:00:00Z'), '2026-10-21T22:07:00.000Z');
    assert.equal(at('2026-10-22T06:06:59Z'), '2026-10-21T22:07:00.000Z');
    assert.equal(at('2026-11-01T00:30:00Z'), '2026-10-31T22:07:00.000Z');
  });

  const slot = new Date('2026-10-21T12:07:00Z');
  const run = (id, ...jobs) => ({ id, jobs: [{ name: 'Due', status: 'completed', conclusion: 'success', started_at: '2026-10-21T13:00:00Z' }, ...jobs] });
  const job = (name) => (started_at, conclusion = 'success', status = 'completed') => ({ name, status, conclusion, started_at });
  const adopt = job('Adopt');
  const push = job('Push');

  it('finds the run that pushed a release, or is pushing one, in the slot', () => {
    assert.equal(slotAdoption(slot, [run(1, adopt('2026-10-21T12:07:00Z'), push('2026-10-21T12:20:00Z'))])?.id, 1);
    assert.equal(slotAdoption(slot, [run(1, adopt('2026-10-21T12:07:00Z'), push('2026-10-21T12:20:00Z', null, 'in_progress'))])?.id, 1);
  });

  it('leaves the slot to a later run after one that found nothing newer or whose release failed', () => {
    assert.equal(slotAdoption(slot, [
      // Nothing newer than the app's release: the push is skipped.
      run(1, adopt('2026-10-21T12:07:00Z'), push('2026-10-21T12:09:00Z', 'skipped')),
      // The release failed the app's tests, or the database gate stopped it.
      run(2, adopt('2026-10-21T12:37:00Z', 'failure'), push('2026-10-21T12:50:00Z', 'skipped')),
      // The push failed or was cancelled.
      run(3, adopt('2026-10-21T13:07:00Z'), push('2026-10-21T13:20:00Z', 'failure')),
      run(4, adopt('2026-10-21T13:37:00Z'), push('2026-10-21T13:50:00Z', 'cancelled')),
    ]), undefined);
  });

  it("counts the timer's runs and the backup runs, not a run by hand", () => {
    const pushed = (id, event, display_title = 'Adopt scraper release') => ({
      ...run(id, adopt('2026-10-21T12:30:00Z'), push('2026-10-21T12:40:00Z')), event, display_title,
    });
    const byHand = pushed(1, 'workflow_dispatch', BY_HAND_TITLE);
    assert.equal(slotAdoption(slot, [byHand]), undefined);
    // The timer's dispatch, a scheduled run and one a CI run on main started.
    for (const event of ['workflow_dispatch', 'schedule', 'workflow_run']) {
      assert.equal(slotAdoption(slot, [byHand, pushed(2, event)])?.id, 2, event);
    }
  });

  it('ignores pushes still queued or started before the slot', () => {
    assert.equal(slotAdoption(slot, [
      run(1, adopt('2026-10-21T13:10:00Z'), push(null, null, 'queued')),
      run(2, adopt('2026-10-21T11:50:00Z'), push('2026-10-21T12:06:59Z')),
      run(3),
    ]), undefined);
  });

  // A run whose Adopt job failed at `step`, having recorded the release it tried.
  const failed = (id, version, step, started_at = '2026-10-21T12:07:00Z') => ({
    ...run(id, { ...adopt(started_at, 'failure'), steps: [
      { name: 'Take main as it is now', conclusion: 'success' },
      { name: step, conclusion: 'failure' },
    ] }),
    artifacts: [{ name: `release-${version}` }],
  });

  it('finds the run of the slot whose release failed, for that release only', () => {
    const runs = [failed(1, '0.689.0', 'Test the app with the release')];
    assert.equal(slotFailure(slot, '0.689.0', runs)?.id, 1);
    // A newer release adopts at once.
    assert.equal(slotFailure(slot, '0.689.1-main.3270', runs), undefined);
    // A release that failed in a run by hand waits too.
    const byHand = { ...failed(2, '0.689.0', 'Test the app with the release'), event: 'workflow_dispatch', display_title: BY_HAND_TITLE };
    assert.equal(slotFailure(slot, '0.689.0', [byHand])?.id, 2);
    for (const step of ['Install the release', "Check the scraper's optional peers",
      'Regenerate the contract and the iPhone resources', 'Write the adoption as a patch']) {
      assert.equal(slotFailure(slot, '0.689.0', [failed(1, '0.689.0', step)])?.id, 1);
    }
  });

  it('holds a failed release for the rest of a day slot, and for two hours in the night', () => {
    const since = (slotStart, now) => failureHeldSince(new Date(slotStart), new Date(now)).toISOString();
    assert.equal(since('2026-10-21T12:07:00Z', '2026-10-21T14:06:00Z'), '2026-10-21T12:07:00.000Z');
    assert.equal(since('2026-10-21T22:07:00Z', '2026-10-21T23:50:00Z'), '2026-10-21T22:07:00.000Z');
    assert.equal(since('2026-10-21T22:07:00Z', '2026-10-22T00:30:00Z'), '2026-10-21T22:30:00.000Z');
    // The 22:07 slot's failure holds at 23:50, and the release is tried again at 00:30.
    const night = [failed(1, '0.689.0', 'Test the app with the release', '2026-10-21T22:11:00Z')];
    const nightSlot = '2026-10-21T22:07:00Z';
    assert.equal(slotFailure(failureHeldSince(new Date(nightSlot), new Date('2026-10-21T23:50:00Z')), '0.689.0', night)?.id, 1);
    assert.equal(slotFailure(failureHeldSince(new Date(nightSlot), new Date('2026-10-22T00:30:00Z')), '0.689.0', night), undefined);
  });

  it('tries a release again after a failure of the runner, or one in the slot before', () => {
    assert.equal(slotFailure(slot, '0.689.0', [
      failed(1, '0.689.0', 'Run npm ci'),
      failed(2, '0.689.0', 'Test the app with the release', '2026-10-21T11:40:00Z'),
      // Cancelled, or still running: no failure yet.
      { ...failed(3, '0.689.0', 'Test the app with the release'), jobs: [adopt('2026-10-21T12:30:00Z', 'cancelled')] },
      { ...failed(4, '0.689.0', 'Test the app with the release'), jobs: [adopt('2026-10-21T12:30:00Z', null, 'in_progress')] },
    ]), undefined);
  });

  it('starts the next slot two hours on, or at 06:07 after the night', () => {
    const after = (time) => nextSlot(new Date(time)).toISOString();
    assert.equal(after('2026-10-21T06:07:00Z'), '2026-10-21T08:07:00.000Z');
    assert.equal(after('2026-10-21T20:07:00Z'), '2026-10-21T22:07:00.000Z');
    assert.equal(after('2026-10-21T22:07:00Z'), '2026-10-22T06:07:00.000Z');
    assert.equal(after('2026-10-31T22:07:00Z'), '2026-11-01T06:07:00.000Z');
  });

  it('says in its summary which run adopted in the slot, or which release failed there', () => {
    assert.equal(triedRelease([{ name: 'adoption-patch' }, { name: 'release-0.1059.2' }]), '0.1059.2');
    assert.equal(triedRelease([]), undefined);
    const url = 'https://github.com/example/runs/1';
    const adopted = dueSummary(new Date('2026-10-21T22:07:00Z'), { adopted: { url, version: '0.1059.2' } });
    assert.ok(adopted.startsWith('### The 22:07 UTC slot already adopted 0.1059.2\n\n'));
    assert.ok(adopted.includes(`[That run](${url})`) && adopted.includes('the 06:07 UTC slot'));
    assert.ok(adopted.includes('`gh workflow run adopt-scraper.yml`'));
    assert.ok(dueSummary(new Date('2026-10-21T12:07:00Z'), { adopted: { url } }).startsWith('### The 12:07 UTC slot already adopted a release\n'));
    const failedAt = (slotStart, startedAt) => dueSummary(new Date(slotStart), { failed: { url, version: '0.689.0', startedAt } });
    assert.ok(failedAt('2026-10-21T12:07:00Z', '2026-10-21T12:40:00Z')
      .startsWith('### Universal Parcel Scraper 0.689.0 already failed in the 12:07 UTC slot\n'));
    assert.ok(failedAt('2026-10-21T12:07:00Z', '2026-10-21T12:40:00Z').endsWith('tried again from 14:07 UTC.'));
    // The night's slot holds it for two hours.
    assert.ok(failedAt('2026-10-21T22:07:00Z', '2026-10-21T22:11:00Z').endsWith('tried again from 00:11 UTC.'));
    assert.ok(failedAt('2026-10-21T22:07:00Z', '2026-10-22T05:00:00Z').endsWith('tried again from 06:07 UTC.'));
  });
});

describe('a release the database gate holds', () => {
  const first = { url: 'https://example.test/first', startedAt: '2026-11-11T06:09:00Z' };
  const at = (time, failures) => gateHold('1.2.3', new Date(time), failures);

  it('fails the first run it stops', () => {
    assert.equal(at('2026-11-11T06:09:00Z', []).fail, true);
    assert.equal(heldStep('1.2.3'), 'Held release 1.2.3');
  });

  it('lets the runs after it pass for a few hours, linking to the first failure', () => {
    const verdict = at('2026-11-11T08:20:00Z', [first]);
    assert.equal(verdict.fail, false);
    assert.match(verdict.message, /which https:\/\/example\.test\/first reported first/);
    assert.equal(at('2026-11-11T10:06:00Z', [first]).fail, false);
  });

  it('fails the first run of each slot once the release has waited four hours', () => {
    const late = at('2026-11-11T10:09:00Z', [first]);
    assert.equal(late.fail, true);
    assert.match(late.message, /has waited 4 h for its migration, since https:\/\/example\.test\/first/);
    const reported = { url: 'https://example.test/again', startedAt: '2026-11-11T10:09:30Z' };
    assert.equal(at('2026-11-11T11:40:00Z', [reported, first]).fail, false);
    assert.equal(at('2026-11-11T12:08:00Z', [reported, first]).fail, true);
    // The night's slot, from 22:07 until 06:07, fails again a slot's length after its last failure.
    const night = { url: 'https://example.test/night', startedAt: '2026-11-11T22:08:00Z' };
    assert.equal(at('2026-11-11T23:30:00Z', [night, reported, first]).fail, false);
    assert.equal(at('2026-11-12T00:09:00Z', [night, reported, first]).fail, true);
    const midnight = { url: 'https://example.test/midnight', startedAt: '2026-11-12T00:09:30Z' };
    assert.equal(at('2026-11-12T01:40:00Z', [midnight, night, reported, first]).fail, false);
    assert.equal(at('2026-11-12T03:00:00Z', [midnight, night, reported, first]).fail, true);
    assert.equal(at('2026-11-12T06:08:00Z', [{ ...midnight, startedAt: '2026-11-12T05:00:00Z' }, night, reported, first]).fail, true);
  });

  it('fails again through a night when no CI run lands on main: the schedule runs then too', () => {
    const workflow = load(readFileSync(new URL('../.github/workflows/adopt-scraper.yml', import.meta.url), 'utf8'));
    // The minutes of the day a cron such as '7,37 6-23 * * *' starts a run.
    const field = (text, size) => text.split(',').flatMap((part) => {
      if (part === '*') return [...Array(size).keys()];
      const [from, to = from] = part.split('-').map(Number);
      return Array.from({ length: to - from + 1 }, (_, index) => from + index);
    });
    const minutes = workflow.on.schedule.flatMap(({ cron }) => {
      const [minute, hour] = cron.split(' ');
      return field(hour, 24).flatMap((h) => field(minute, 60).map((m) => h * 60 + m));
    });
    // The server's timer at each slot, and the schedule, from a release held at 14:11 until the morning's slot.
    const timer = [6, 8, 10, 12, 14, 16, 18, 20, 22].map((hour) => hour * 60 + 7);
    const runs = [...new Set(['2026-11-16', '2026-11-17'].flatMap((day) => [...timer, ...minutes]
      .map((minute) => Date.parse(day) + minute * 60_000)))]
      .filter((time) => time > Date.parse('2026-11-16T14:11:00Z') && time < Date.parse('2026-11-17T06:30:00Z'))
      .sort((a, b) => a - b);
    const failures = [{ url: 'https://example.test/first', startedAt: '2026-11-16T14:11:00Z' }];
    for (const run of runs) {
      // Each run's Database gate starts a few minutes after the run.
      const now = new Date(run + 4 * 60_000);
      if (gateHold('1.2.3', now, failures).fail) failures.push({ url: `https://example.test/${run}`, startedAt: now.toISOString() });
    }
    const night = failures.map(({ startedAt }) => startedAt.slice(11, 16)).filter((time) => time > '22:30' || time < '06:00');
    assert.ok(night.length >= 2, `failed only at ${failures.map(({ startedAt }) => startedAt.slice(11, 16)).join(', ')}`);
  });
});

describe('the release to adopt', () => {
  it('adopts a requested release that is newer', () => {
    assert.deepEqual(chooseTarget({ current: '0.2.0', requested: '0.3.0-main.2' }), {
      version: '0.3.0-main.2', adopt: true,
    });
    assert.deepEqual(chooseTarget({ current: '0.3.0-main.2', requested: '0.3.0' }), { version: '0.3.0', adopt: true });
  });

  it('never downgrades and has nothing to adopt on the pinned release', () => {
    assert.equal(chooseTarget({ current: '0.3.0', requested: '0.3.0' }).adopt, false);
    assert.equal(chooseTarget({ current: '0.3.0', requested: '0.2.9' }).adopt, false);
    assert.equal(chooseTarget({ current: '0.3.0', requested: '0.3.0-main.9' }).adopt, false);
    assert.equal(chooseTarget({ current: '0.3.0', distTags: { latest: '0.3.0', next: '0.3.0-main.9' } }).adopt, false);
  });

  it('defaults to the newer of latest and next', () => {
    assert.deepEqual(chooseTarget({ current: '0.2.0', distTags: { latest: '0.2.0', next: '0.3.0-main.1' } }), {
      version: '0.3.0-main.1', adopt: true,
    });
    assert.equal(chooseTarget({ current: '0.2.0', distTags: { latest: '0.3.0', next: '0.3.0-main.7' } }).version, '0.3.0');
    assert.equal(chooseTarget({ current: '0.2.0', distTags: { latest: '0.2.1' } }).version, '0.2.1');
  });

  it('rejects a malformed request, pin or tag', () => {
    assert.throws(() => chooseTarget({ current: '0.2.0', requested: 'next' }), /Not a scraper release version/);
    assert.throws(() => chooseTarget({ current: 'main', requested: '0.3.0' }), /Not a scraper release version/);
    assert.throws(() => chooseTarget({ current: '0.2.0', distTags: { latest: '0.2.0', next: '0.0.0-stage' } }), /as next/);
    assert.throws(() => chooseTarget({ current: '0.2.0', distTags: {} }), /no latest or next/);
  });

  it('finds the release, or a newer one, already on main', () => {
    const pinning = (version) => ({ dependencies: { 'universal-parcel-scraper': version } });
    assert.equal(holdsRelease(pinning('0.3.0-main.2'), '0.3.0-main.2'), true);
    assert.equal(holdsRelease(pinning('0.3.0'), '0.3.0-main.2'), true);
    assert.equal(holdsRelease(pinning('0.3.0-main.1'), '0.3.0-main.2'), false);
    assert.throws(() => holdsRelease(pinning('^0.3.0'), '0.3.0'), /exact release/);
  });

  it('takes database_ready only for one named release', () => {
    assert.throws(
      () => chooseTarget({ current: '0.2.0', distTags: { latest: '0.3.0' }, databaseReady: true }),
      /pass -f version=<version>/,
    );
    assert.deepEqual(chooseTarget({ current: '0.2.0', requested: '0.3.0', databaseReady: true }), {
      version: '0.3.0', adopt: true,
    });
  });
});

describe('what the database enforces', () => {
  it('projects carriers, inputs, wider numbers, stages and providers', () => {
    assert.deepEqual(databaseFacets(release()), {
      carriers: ['dpd', 'swiss-post', 'unknown'],
      inputs: ['dpd: dpdPostcode, validator swissPostcode, required, pattern ^[0-9]{4}$'],
      numberShapes: [],
      forcedCarriers: [],
      stages: ['delivered', 'in_transit', 'pending'],
      providers: ['17TRACK', 'Ship24'],
    });
  });

  it('ignores what the database does not know', () => {
    const after = release();
    after.catalog.dpd = {
      ...after.catalog.dpd,
      displayName: 'DPD Switzerland',
      color: '#000000',
      trackingUrlTemplate: 'https://carrier.example/{trackingNumber}',
      tracking: {
        ...after.catalog.dpd.tracking,
        refresh: { minMinutes: 5 },
        requirements: [{ ...postcode, label: 'Postcode', help: 'Four digits.', maxLength: 5 }],
      },
      detectionRules: [{ pattern: '^0\\d{13}$', confidence: 'high' }, { pattern: '^(?=.{14}$)[A-Z]{2}\\d+$', confidence: 'low' }],
    };
    after.stages.reverse();
    after.providers.reverse();
    assert.deepEqual(changesBetween(release(), after), []);
  });

  it('reports new and removed carriers', () => {
    const after = release();
    after.catalog['example-post'] = { tracking: { mode: 'automatic', adapter: 'universal' }, detectionRules: [] };
    delete after.catalog['swiss-post'];
    assert.deepEqual(changesBetween(release(), after), [
      { facet: 'carriers', added: ['example-post'], removed: ['swiss-post'] },
    ]);
  });

  it('reports an input that becomes optional, moves to another field or is new', () => {
    const optional = release();
    optional.catalog.dpd.tracking.requirements = [{ ...postcode, optional: true }];
    assert.deepEqual(changesBetween(release(), optional), [{
      facet: 'inputs',
      added: ['dpd: dpdPostcode, validator swissPostcode, optional, pattern ^[0-9]{4}$'],
      removed: ['dpd: dpdPostcode, validator swissPostcode, required, pattern ^[0-9]{4}$'],
    }]);

    const renamed = release();
    renamed.catalog.dpd.tracking.requirements = [{ ...postcode, field: 'postcode' }];
    assert.deepEqual(changesBetween(release(), renamed)[0].added, [
      'dpd: postcode, validator swissPostcode, required, pattern ^[0-9]{4}$',
    ]);

    const conditional = release();
    conditional.catalog['swiss-post'].tracking.requirements = [{
      field: 'trackingUrl', validator: 'planzerSharedUrl', whenTrackingNumber: '^99990\\d{8}$', type: 'url',
    }];
    assert.deepEqual(changesBetween(release(), conditional), [{
      facet: 'inputs',
      added: ['swiss-post: trackingUrl, validator planzerSharedUrl, required, for numbers matching ^99990\\d{8}$'],
      removed: [],
    }]);

    const waiting = release();
    waiting.catalog['swiss-post'].tracking.pickupInput = { ...postcode, optional: true };
    assert.deepEqual(changesBetween(release(), waiting), [{
      facet: 'inputs',
      added: ['swiss-post: dpdPostcode once the parcel waits, validator swissPostcode, optional, pattern ^[0-9]{4}$'],
      removed: [],
    }]);

    const replaced = release();
    replaced.catalog.dpd.tracking.requirements = [{ ...postcode, replacedByUrl: 'exampleShopUrl' }];
    assert.deepEqual(changesBetween(release(), replaced), [{
      facet: 'inputs',
      added: ['dpd: dpdPostcode, validator swissPostcode, required, pattern ^[0-9]{4}$, or its link exampleShopUrl'],
      removed: ['dpd: dpdPostcode, validator swissPostcode, required, pattern ^[0-9]{4}$'],
    }]);
  });

  it('reports stages and providers the database has never seen', () => {
    const after = release({ stages: ['pending', 'in_transit', 'delivered', 'lost'], providers: ['Ship24', 'Example'] });
    assert.deepEqual(changesBetween(release(), after), [
      { facet: 'stages', added: ['lost'], removed: [] },
      { facet: 'providers', added: ['Example'], removed: ['17TRACK'] },
    ]);
  });

  it('reports a tracking number that is more than letters and digits', () => {
    const after = release();
    after.catalog.dpd.detectionRules = [{ pattern: '^\\d{4}/\\d{8}$', confidence: 'high' }];
    assert.deepEqual(changesBetween(release(), after), [
      { facet: 'numberShapes', added: ['dpd: ^\\d{4}/\\d{8}$'], removed: [] },
    ]);
  });

  it('reports a changed number shape of a carrier the database recognises by number', () => {
    const quickpac = (pattern, confidence = 'high') => {
      const result = release();
      result.catalog.quickpac = {
        tracking: { mode: 'automatic', adapter: 'planzer' },
        detectionRules: [{ pattern, confidence }],
      };
      return result;
    };
    assert.deepEqual(databaseFacets(quickpac('^44\\d{16}$')).forcedCarriers, ['quickpac: ^44\\d{16}$']);
    assert.deepEqual(changesBetween(quickpac('^44\\d{16}$'), quickpac('^45\\d{18}$')), [
      { facet: 'forcedCarriers', added: ['quickpac: ^45\\d{18}$'], removed: ['quickpac: ^44\\d{16}$'] },
    ]);
    assert.deepEqual(changesBetween(quickpac('^44\\d{16}$'), quickpac('^44\\d{16}$', 'low')), [
      { facet: 'forcedCarriers', added: [], removed: ['quickpac: ^44\\d{16}$'] },
    ]);
  });

  it('tells plain detection patterns from wider ones', () => {
    for (const pattern of [
      '^9[89]\\d{16}$',
      '^[A-Z]{2}\\d{9}CH$',
      '^(JJD|JVGL)[A-Z0-9]{8,}$',
      '^(?=.{13}$|.{15}$)3S[A-Z]{1,4}\\d+$',
      '^(?:(?=[A-Z0-9]{8}$)(?=.*[A-Z])(?=.*\\d)[A-Z0-9]{8}|\\d{11})$',
      '^06(?:0[6-9]|1\\d)\\d{10}$',
      '^(?!(?:PZ|XU|XW))[A-Z]{2}\\d{9}(?!CH$|FR$)[A-Z]{2}$',
      '^(?![^A-Z])(?!.*[/_a-z])[A-Z]{3}\\d{9}$',
    ]) {
      assert.equal(matchesOnlyLettersAndDigits(pattern), true, pattern);
    }
    for (const pattern of [
      '^\\d{4}/\\d{8}$', '^AB.{8}$', '^\\w{12}$', '^[^0-9]{4}\\d{8}$', '^[a-z]{2}\\d{9}$', '^\\d{4}_\\d{4}$',
      '^(?![(])/\\d+$', '^(?=(?:AB|CD)\\d)\\S{12}$', '^(?<=A)\\d{8}$', '^[A-Z]{2,x}$',
    ]) {
      assert.equal(matchesOnlyLettersAndDigits(pattern), false, pattern);
    }
  });

  it('names constraints and functions that exist in the migrations', () => {
    const migrations = path.resolve(import.meta.dirname, '..', 'supabase', 'migrations');
    const sql = readdirSync(migrations).map((name) => readFileSync(path.join(migrations, name), 'utf8')).join('\n');
    for (const name of Object.values(ENFORCED_BY).flat()) {
      assert.ok(sql.includes(name), `${name} is not in supabase/migrations`);
    }
  });

  it('projects the installed release', async () => {
    const { version, facets } = await installedRelease();
    parseVersion(version);
    assert.ok(facets.carriers.includes('unknown'));
    assert.ok(facets.stages.includes('delivered'));
    assert.ok(facets.providers.length > 0);
    assert.ok(facets.canonicalInputs.length > 0);
    assert.deepEqual(diffDatabaseFacets(facets, facets), []);
  });
});

describe('links, postcodes and phone digits as the scraper keeps them', () => {
  const scraper = {
    normalizeCarrierInputs(carrier, number, link, postcode, phone) {
      if (postcode.startsWith('CH-')) throw new TypeError('Enter a Swiss postcode');
      return {
        trackingUrl: link ? link.replace('/fr/', '/').replace(/\/$/, '') : null,
        postcode: postcode ? postcode.toUpperCase().replace(' ', '') : null,
        phoneDigits: phone || null,
      };
    },
    capabilityUrlFromTyped: (carrier, typed) => `https://track.example.test/${typed}`,
  };

  it('keeps one entry per form and leaves out what the release refuses', () => {
    assert.deepEqual(canonicalInputs(scraper, [
      { carrier: 'trusk', number: 'AB3DE5GH7J', link: 'https://track.example.test/fr/aB3dE5gH7j/' },
      { carrier: 'trusk', number: 'AB3DE5GH7J', typed: 'aB3dE5gH7j' },
      { carrier: 'paack', number: 'PK1234567890', postcode: 'e14 5ab' },
      { carrier: 'idexpress', number: 'IDE123456789012', phone: '1234' },
      { carrier: 'gls-ch', number: '12345678901', postcode: 'CH-8000' },
    ]), ['idexpress phone: 1234', 'paack postcode: E145AB', 'trusk link: https://track.example.test/aB3dE5gH7j']);
  });

  it('stops on an error that is not a refusal', () => {
    const broken = { ...scraper, normalizeCarrierInputs: () => { throw new RangeError('broken'); } };
    assert.throws(() => canonicalInputs(broken, [{ carrier: 'paack', number: 'PK1234567890', postcode: '28001' }]), RangeError);
  });

  it('blocks a new form until a migration declares it, and lets a form go without one', async () => {
    const facets = (forms) => ({ ...databaseFacets(release()), canonicalInputs: forms });
    const before = { version: '0.2.0', facets: facets(['dpd postcode: SW1A 1AA', 'trusk link: https://track.example.test/aB3dE5gH7j']) };
    const after = { version: '0.3.0', facets: facets(['trusk link: https://track.example.test/fr/aB3dE5gH7j']) };
    const line = 'canonicalInputs added trusk link: https://track.example.test/fr/aB3dE5gH7j';
    const ledger = { missingMigrations: async () => [] };
    const held = await decideGate({ before, after, migrations: [], ...ledger });
    assert.equal(held.blocked, true);
    assert.ok(held.report.includes(`-- Database gate: ${line}`));
    assert.doesNotMatch(held.report, /removed|SW1A/);
    const declared = await decideGate({ before, after, migrations: [{ name: '20261220100000_trusk_links', sql: `-- Database gate: ${line}\n` }], ...ledger });
    assert.equal(declared.blocked, false);
    const gone = await decideGate({ before, after: { ...after, facets: facets([]) }, migrations: [], ...ledger });
    assert.equal(gone.blocked, false);
    assert.match(gone.report, /changes nothing the database enforces/);
  });
});

describe('the database gate report', () => {
  const changes = [
    { facet: 'carriers', added: ['example-post'], removed: [] },
    { facet: 'stages', added: ['lost'], removed: ['returned'] },
  ];

  it('names every change, what enforces it and how to continue', () => {
    const report = gateReport({ from: '0.2.0', to: '0.3.0-main.4', changes, databaseReady: false });
    assert.match(report, /^### Blocked: Universal Parcel Scraper 0\.3\.0-main\.4/);
    assert.match(report, /Compared with 0\.2\.0:/);
    assert.match(report, /\*\*Carrier ids\*\* \(`packages_carrier_check`, `create_owned_package`, `change_owned_package_carrier`\)/);
    assert.match(report, /- added: `example-post`/);
    assert.match(report, /- added: `lost`\n- removed: `returned`/);
    assert.match(report, /`set_owned_notification_preferences`\)/);
    assert.match(report, /notification_preferences\.enabled_stages/);
    assert.match(report, /contracts\/openapi\.json/);
    assert.ok(report.includes('gh workflow run adopt-scraper.yml -f version=0.3.0-main.4 -f database_ready=true'));
    assert.equal(continueCommand('1.2.3'), 'gh workflow run adopt-scraper.yml -f version=1.2.3 -f database_ready=true');
  });

  it('only reports once the database is ready', () => {
    const report = gateReport({ from: '0.2.0', to: '0.3.0', changes, databaseReady: true });
    assert.doesNotMatch(report, /Blocked|gh workflow run/);
    assert.match(report, /confirmed as applied/);
    assert.match(report, /- added: `example-post`/);
  });

  it('says so when nothing changed', () => {
    assert.equal(
      gateReport({ from: '0.2.0', to: '0.2.1', changes: [], databaseReady: false }),
      'Universal Parcel Scraper 0.2.1 changes nothing the database enforces, compared with 0.2.0.',
    );
  });
});

describe('migrations that already made a change', () => {
  const postcodeEntry = 'dpd: dpdPostcode, validator swissPostcode, optional, pattern ^[0-9]{4}$';
  const before = { version: '0.2.0', facets: databaseFacets(release()) };
  const after = (() => {
    const result = release();
    result.catalog['example-post'] = { tracking: { mode: 'automatic', adapter: 'universal' }, detectionRules: [] };
    result.catalog.dpd.tracking.requirements = [{ ...postcode, optional: true }];
    return { version: '0.3.0', facets: databaseFacets(result) };
  })();
  const declare = (...lines) => lines.map((line) => `-- Database gate: ${line}`).join('\n');
  const migration = (name, ...lines) => ({ name, sql: `${declare(...lines)}\nselect 1;\n` });
  const allChanges = [
    'carriers added example-post',
    `inputs added ${postcodeEntry}`,
    'inputs removed dpd: dpdPostcode, validator swissPostcode, required, pattern ^[0-9]{4}$',
  ];
  function ledger(missing = []) {
    const asked = [];
    return { asked, missingMigrations: async (names) => { asked.push(names); return names.filter((name) => missing.includes(name)); } };
  }

  it('lets a release through when applied migrations declare all it changes', async () => {
    const { asked, missingMigrations } = ledger();
    const { blocked, report } = await decideGate({
      before,
      after,
      migrations: [migration('20261017100000_example_post', allChanges[0]), migration('20261017110000_optional_dpd', ...allChanges.slice(1))],
      missingMigrations,
    });
    assert.equal(blocked, false);
    assert.deepEqual(asked, [['20261017100000_example_post', '20261017110000_optional_dpd']]);
    assert.match(report, /^### Universal Parcel Scraper 0\.3\.0 changes what the database enforces, as applied migrations declare/);
    assert.match(report, /- added: `example-post`, applied by `20261017100000_example_post`/);
    assert.match(report, /- removed: `dpd: dpdPostcode, validator swissPostcode, required, pattern \^\[0-9\]\{4\}\$`, applied by `20261017110000_optional_dpd`/);
    assert.doesNotMatch(report, /Blocked|gh workflow run|```sql/);
  });

  it('reads a carrier declared as a sentence, closed with a full stop, and a pattern as written', async () => {
    const { blocked } = await decideGate({
      before,
      after,
      migrations: [migration('20261017100000_example_post', `${allChanges[0]}.`), migration('20261017110000_optional_dpd', ...allChanges.slice(1))],
      missingMigrations: ledger().missingMigrations,
    });
    assert.equal(blocked, false);
    assert.deepEqual(declaredChanges([migration('20261017100000_example', 'carriers added example-post.', 'inputs added dpd: pattern ^[0-9]{4}.')])
      .map(({ entry }) => entry), ['example-post', 'dpd: pattern ^[0-9]{4}.']);
    // An input's line that ends in its requirement, closed as a sentence, declares the input.
    assert.deepEqual(declaredChanges([migration('20261017100000_example', 'inputs added example-post: postcode, validator internationalPostcode, optional.',
      'inputs removed dpd: dpdPostcode, validator swissPostcode, required.')]).map(({ entry }) => entry),
    ['example-post: postcode, validator internationalPostcode, optional', 'dpd: dpdPostcode, validator swissPostcode, required']);
  });

  it('reads a line that lists several ids as each of them', async () => {
    const listed = migration('20261017100000_example', 'carriers added example-post, example-courier, example-freight.');
    assert.deepEqual(declaredChanges([listed]).map(({ entry }) => entry), ['example-post', 'example-courier', 'example-freight']);
    const { blocked } = await decideGate({
      before: { version: '1.0.0', facets: { carriers: ['dhl'] } },
      after: { version: '1.0.1', facets: { carriers: ['dhl', 'example-courier', 'example-freight', 'example-post'] } },
      migrations: [listed],
      missingMigrations: ledger().missingMigrations,
    });
    assert.equal(blocked, false);
    for (const line of ['carriers added example-post,', 'carriers added example-post,, example-courier',
      'carriers added example-post example-courier']) {
      assert.throws(() => declaredChanges([migration('20261017100000_example', line)]), /does not understand/, line);
    }
  });

  it('blocks a change no applied migration declares', async () => {
    const cases = {
      'no migration declares it': [migration('20261017100000_example_post', allChanges[0])],
      'it is declared the other way': [migration('20261017100000_example_post', allChanges[0], 'inputs removed ' + postcodeEntry, allChanges[2])],
      'another pattern is declared': [migration('20261017100000_example_post', allChanges[0], allChanges[1].replace('{4}', '{5}'), allChanges[2])],
      'a later migration undoes it': [
        migration('20261017100000_example_post', ...allChanges),
        migration('20261017120000_drop_example_post', 'carriers removed example-post'),
      ],
    };
    for (const [why, migrations] of Object.entries(cases)) {
      const { blocked, report } = await decideGate({ before, after, migrations, missingMigrations: ledger().missingMigrations });
      assert.equal(blocked, true, why);
      assert.match(report, /^### Blocked: Universal Parcel Scraper 0\.3\.0/, why);
      assert.ok(report.includes('gh workflow run adopt-scraper.yml -f version=0.3.0 -f database_ready=true'), why);
    }
  });

  it('blocks a change whose migration production has not applied, and names the lines to declare', async () => {
    const { blocked, report } = await decideGate({
      before,
      after,
      migrations: [migration('20261017100000_example_post', allChanges[0]), migration('20261017110000_optional_dpd', ...allChanges.slice(1))],
      missingMigrations: ledger(['20261017110000_optional_dpd']).missingMigrations,
    });
    assert.equal(blocked, true);
    assert.match(report, /- added: `example-post`, applied by `20261017100000_example_post`/);
    assert.ok(report.includes(['```sql', ...allChanges.slice(1).map((line) => `-- Database gate: ${line}`), '```'].join('\n')));
  });

  it('asks production nothing when nothing is declared, nothing changed or the database is ready', async () => {
    const { asked, missingMigrations } = ledger();
    assert.equal((await decideGate({ before, after, migrations: [], missingMigrations })).blocked, true);
    assert.equal((await decideGate({ before, after: before, migrations: [migration('20261017100000_example_post', ...allChanges)], missingMigrations })).blocked, false);
    const ready = await decideGate({ before, after, migrations: [migration('20261017100000_example_post', ...allChanges)], missingMigrations, databaseReady: true });
    assert.equal(ready.blocked, false);
    assert.match(ready.report, /confirmed as applied/);
    assert.deepEqual(asked, []);
  });

  it('fails when production cannot say which migrations it has', async () => {
    await assert.rejects(decideGate({
      before,
      after,
      migrations: [migration('20261017100000_example_post', ...allChanges)],
      missingMigrations: async () => { throw new Error('The database answered 503'); },
    }), /503/);
  });

  it('reads declaration lines and refuses one it does not understand', () => {
    assert.deepEqual(declaredChanges([migration('20261017100000_example_post', allChanges[1])]), [
      { migration: '20261017100000_example_post', facet: 'inputs', change: 'added', entry: postcodeEntry },
    ]);
    assert.equal(declarationLine({ facet: 'inputs', change: 'added', entry: postcodeEntry }), `-- Database gate: ${allChanges[1]}`);
    for (const line of ['carrier added example-post', 'carriers adds example-post', 'carriers added ', 'carriers  added example-post']) {
      assert.throws(() => declaredChanges([migration('20261017100000_example_post', line)]), /does not understand/, line);
    }
  });

  it('understands the declarations in supabase/migrations', async () => {
    const migrations = await readMigrations();
    assert.deepEqual(migrations.map(({ name }) => name), [...migrations.map(({ name }) => name)].sort());
    assert.ok(declaredChanges(migrations).some(({ migration: name }) => name === '20261017234500_gls_austria_postcode'));
  });
});

describe('peer pins', () => {
  it('reports an exact peer version the app does not have', () => {
    const peers = { 'playwright-core': '1.64.0', sharp: '0.35.5', 'onnxruntime-web': '^1.30.0', absent: '2.0.0' };
    const installed = { 'playwright-core': '1.63.0', sharp: '0.35.5', 'onnxruntime-web': '1.29.0' };
    assert.deepEqual(peerMismatches(peers, installed), [
      { name: 'playwright-core', expected: '1.64.0', installed: '1.63.0' },
    ]);
    assert.deepEqual(peerMismatches(undefined, installed), []);
  });
});

describe('waiting for the registry', () => {
  it('retries until the release is served', async () => {
    const pauses = [];
    let calls = 0;
    const result = await retry(async () => {
      calls += 1;
      if (calls < 3) throw new Error('not served yet');
      return 'served';
    }, { attempts: 5, pauseMs: 10, pause: async (ms) => { pauses.push(ms); } });
    assert.equal(result, 'served');
    assert.deepEqual(pauses, [10, 10]);
  });

  it('waits for the tarball of a release npm already lists', async () => {
    const listed = [{}, { '0.3.0': 'https://registry.example/0.3.0.tgz' }];
    const answers = [false, false, true];
    const pauses = [];
    await waitUntilServed('0.3.0', {
      tarballs: async () => listed.shift() ?? { '0.3.0': 'https://registry.example/0.3.0.tgz' },
      isServed: async (url) => {
        assert.equal(url, 'https://registry.example/0.3.0.tgz');
        return answers.shift();
      },
      attempts: 5, pauseMs: 10, pause: async (ms) => { pauses.push(ms); },
    });
    assert.deepEqual(pauses, [10, 10, 10]);
    assert.deepEqual(answers, []);
  });

  it('stops waiting for a tarball that never comes', async () => {
    let asked = 0;
    await assert.rejects(waitUntilServed('0.3.0', {
      tarballs: async () => ({ '0.3.0': 'https://registry.example/0.3.0.tgz' }),
      isServed: async () => { asked += 1; return false; },
      attempts: 3, pauseMs: 0, pause: async () => {},
    }), /npm does not serve universal-parcel-scraper@0.3.0/);
    assert.equal(asked, 3);
  });

  it('gives up with the last failure', async () => {
    let calls = 0;
    await assert.rejects(retry(async () => {
      calls += 1;
      throw new Error(`attempt ${calls}`);
    }, { attempts: 3, pauseMs: 0, pause: async () => {} }), /attempt 3/);
    assert.equal(calls, 3);
  });
});

describe('the build provenance of a release', () => {
  const tarball = Buffer.from('a synthetic tarball');
  const integrity = `sha512-${createHash('sha512').update(tarball).digest('base64')}`;
  const attestations = ({ name = 'pkg:npm/universal-parcel-scraper@0.3.0',
    sha512 = createHash('sha512').update(tarball).digest('hex'), workflow = RELEASE_BUILD,
    predicateType = 'https://slsa.dev/provenance/v1' } = {}) => [
    { predicateType: 'https://github.com/npm/attestation/tree/main/specs/publish/v0.1', bundle: { dsseEnvelope: { payload: '' } } },
    {
      predicateType,
      bundle: {
        dsseEnvelope: {
          payload: Buffer.from(JSON.stringify({
            subject: [{ name, digest: { sha512 } }],
            predicate: { buildDefinition: { externalParameters: { workflow } } },
          })).toString('base64'),
        },
      },
    },
  ];

  it('accepts a release the release workflow built on main', () => {
    assert.equal(provenanceProblem('0.3.0', integrity, attestations()), null);
  });

  it('stops a release without build provenance', () => {
    assert.match(provenanceProblem('0.3.0', integrity, []), /no build provenance/);
    assert.match(provenanceProblem('0.3.0', integrity, undefined), /no build provenance/);
    assert.match(provenanceProblem('0.3.0', integrity, attestations({ predicateType: 'https://slsa.dev/provenance/v0.2' })),
      /no build provenance/);
  });

  it('stops a release built elsewhere', () => {
    for (const workflow of [
      { ...RELEASE_BUILD, ref: 'refs/heads/other' },
      { ...RELEASE_BUILD, path: '.github/workflows/other.yml' },
      { ...RELEASE_BUILD, repository: 'https://github.com/someone/universal-parcel-scraper' },
      {},
    ]) {
      assert.match(provenanceProblem('0.3.0', integrity, attestations({ workflow })), /^it was built by /);
    }
  });

  it('stops provenance that names another release or tarball', () => {
    assert.match(provenanceProblem('0.3.0', integrity, attestations({ name: 'pkg:npm/universal-parcel-scraper@0.2.0' })),
      /another release/);
    assert.match(provenanceProblem('0.3.0', integrity, attestations({ sha512: '00' })), /another tarball/);
    assert.match(provenanceProblem('0.3.0', undefined, attestations()), /another tarball/);
  });

  it('stops provenance it cannot read', () => {
    const [publish, provenance] = attestations();
    provenance.bundle.dsseEnvelope.payload = Buffer.from('not json').toString('base64');
    assert.match(provenanceProblem('0.3.0', integrity, [publish, provenance]), /cannot be read/);
  });

  it('is checked before npm installs the release', () => {
    const { steps } = load(readFileSync(new URL('../.github/workflows/adopt-scraper.yml', import.meta.url), 'utf8')).jobs.adopt;
    const provenance = steps.findIndex((step) => step.id === 'provenance');
    const firstInstall = steps.findIndex((step) => /\bnpm (ci|install)\b/.test(step.run ?? ''));
    assert.ok(provenance > -1 && provenance < firstInstall);
  });
});

describe('an adoption main moved under while it was tested', () => {
  const workflow = load(readFileSync(new URL('../.github/workflows/adopt-scraper.yml', import.meta.url), 'utf8'));
  const step = workflow.jobs.adopt.steps.find((candidate) => candidate.id === 'refresh');
  const owned = workflow.env.ADOPTION_FILES.trim().split(/\s+/);
  const git = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.test', ...args],
    { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  // Stands in for the app's generators: each output reads the pinned release, the installed one and a source file.
  const npm = `#!/bin/bash
set -e
made="$(cat package.json) $(cat node_modules/release.txt)"
case "$2" in
  contract:generate) echo "$made $(cat api.txt)" > contracts/openapi.json ;;
  ios:resources) echo "$made" > ios/PeekDeliveryTracker/Resources/CarrierCatalog.json ;;
  guides) echo "$made $(cat guides.txt)" > src/generated/carriers.ts; if [ -n "$STRAY" ]; then echo stray > stray.txt; fi ;;
esac
`;

  // main with every owned file, a work clone that prepared the adoption on it as the adopt job does, and a
  // clone that commits to main meanwhile.
  function prepared() {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'adopt-refresh-'));
    const bin = path.join(dir, 'bin');
    mkdirSync(bin);
    writeFileSync(path.join(bin, 'npm'), npm);
    chmodSync(path.join(bin, 'npm'), 0o755);
    const env = { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}` };
    const write = (root, file, text) => {
      mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      writeFileSync(path.join(root, file), text);
    };
    const seed = path.join(dir, 'seed');
    mkdirSync(seed);
    git(seed, 'init', '--quiet', '-b', 'main');
    for (const file of owned) write(seed, file, 'before\n');
    write(seed, 'package.json', 'release-1\n');
    write(seed, '.gitignore', 'node_modules/\n');
    write(seed, 'api.txt', 'api-1\n');
    write(seed, 'guides.txt', 'guides-1\n');
    git(seed, 'add', '-A');
    git(seed, 'commit', '--quiet', '-m', 'main');
    const origin = path.join(dir, 'origin.git');
    git(dir, 'clone', '--quiet', '--bare', seed, origin);
    const other = path.join(dir, 'other');
    git(dir, 'clone', '--quiet', `file://${origin}`, other);
    const work = path.join(dir, 'work');
    git(dir, 'clone', '--quiet', '--depth=1', `file://${origin}`, work);
    const base = git(work, 'rev-parse', 'HEAD');
    write(work, 'node_modules/release.txt', 'installed-2\n');
    write(work, 'package.json', 'release-2\n');
    for (const script of ['contract:generate', 'ios:resources', 'guides']) {
      execFileSync('npm', ['run', script], { cwd: work, env });
    }
    git(work, 'add', '--', ...owned);
    const temp = path.join(dir, 'temp');
    mkdirSync(path.join(temp, 'adoption'), { recursive: true });
    const patch = path.join(temp, 'adoption', 'adoption.patch');
    writeFileSync(patch, execFileSync('git', ['diff', '--cached', '--binary', '--full-index'], { cwd: work }));
    // A commit on main, as another change would push it, generating with the release main pins.
    const commit = (changes) => {
      for (const [file, text] of Object.entries(changes)) write(other, file, text);
      git(other, 'add', '-A');
      git(other, 'commit', '--quiet', '-m', 'meanwhile');
      git(other, 'push', '--quiet', 'origin', 'HEAD:main');
      return git(other, 'rev-parse', 'HEAD');
    };
    const refresh = (extra = {}) => {
      const output = path.join(temp, 'output');
      writeFileSync(output, '');
      execFileSync('bash', ['--noprofile', '--norc', '-eo', 'pipefail', '-c', step.run], {
        cwd: work, stdio: ['ignore', 'pipe', 'pipe'],
        env: { ...env, ...extra, BASE: base, ADOPTION_FILES: workflow.env.ADOPTION_FILES, RUNNER_TEMP: temp, GITHUB_OUTPUT: output },
      });
      return readFileSync(output, 'utf8').match(/^base=(\w+)$/m)?.[1];
    };
    // The files main ends with once the push job applies the patch on `onto`.
    const applied = (onto) => {
      const check = path.join(dir, `check-${onto.slice(0, 7)}`);
      git(dir, 'clone', '--quiet', `file://${origin}`, check);
      git(check, 'checkout', '--quiet', '--detach', onto);
      git(check, 'apply', '--index', patch);
      return (file) => readFileSync(path.join(check, file), 'utf8');
    };
    return { dir, base, patch, commit, refresh, applied, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
  }

  it('runs after the Android tests and hands its commit to the push job', () => {
    const steps = workflow.jobs.adopt.steps.map((candidate) => candidate.id ?? candidate.name);
    assert.ok(steps.indexOf('android') < steps.indexOf('refresh'));
    assert.ok(steps.indexOf('refresh') < steps.indexOf('Hand the patch to the push job'));
    assert.match(workflow.jobs.adopt.outputs.base, /steps\.refresh\.outputs\.base/);
  });

  it('keeps the adoption when main left its files alone', (t) => {
    const repo = prepared();
    t.after(repo.cleanup);
    const before = readFileSync(repo.patch, 'utf8');
    repo.commit({ 'README.md': 'docs\n' });
    assert.equal(repo.refresh(), repo.base);
    assert.equal(readFileSync(repo.patch, 'utf8'), before);
  });

  it('makes the adoption again on main when a commit regenerated one of its files', (t) => {
    const repo = prepared();
    t.after(repo.cleanup);
    const latest = repo.commit({ 'guides.txt': 'guides-2\n', 'src/generated/carriers.ts': 'release-1 installed-1 guides-2\n' });
    assert.equal(repo.refresh(), latest);
    const read = repo.applied(latest);
    assert.equal(read('src/generated/carriers.ts'), 'release-2 installed-2 guides-2\n');
    assert.equal(read('contracts/openapi.json'), 'release-2 installed-2 api-1\n');
    assert.equal(read('package.json'), 'release-2\n');
  });

  it('leaves a changed package.json or lockfile to a new run', (t) => {
    const repo = prepared();
    t.after(repo.cleanup);
    repo.commit({ 'package-lock.json': 'another dependency\n', 'src/generated/carriers.ts': 'release-1 installed-1 guides-1 again\n' });
    assert.equal(repo.refresh(), repo.base);
  });

  it('fails when making it again writes a file an adoption does not own', (t) => {
    const repo = prepared();
    t.after(repo.cleanup);
    repo.commit({ 'contracts/openapi.json': 'release-1 installed-1 api-2\n', 'api.txt': 'api-2\n' });
    assert.throws(() => repo.refresh({ STRAY: '1' }), (error) => {
      assert.match(String(error.stdout), /::error::The release changed files an adoption does not own\.\n\?\? stray\.txt/);
      return true;
    });
  });
});
