import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { runInNewContext } from 'node:vm';
import { planChanges, selectSuites, successfulBaseline } from './ci-changes.mjs';
import { BY_HAND_TITLE, RELEASE_STEPS, heldStep } from './adopt-scraper.mjs';

const none = { web: false, migrations: false, ios: false, android: false };
const web = { ...none, web: true };
const ios = { ...none, ios: true };
const android = { ...none, android: true };
const native = { ...ios, android: true };
const both = { ...web, ios: true };
const clients = { ...both, android: true };
const all = { web: true, migrations: true, ios: true, android: true };
const sha = digit => digit.repeat(40);
const successful = (head, overrides = {}) => ({
  id: 1, head_sha: head, head_branch: 'main', event: 'push', conclusion: 'success', ...overrides,
});

describe('test suite boundaries', () => {
  it('skips application suites for documentation, including native documentation', () => {
    assert.deepEqual(selectSuites([
      'README.md', 'docs/DEPLOYMENT.md', 'docs/assets/hero-light.webp', 'ios/README.md', 'android/README.md',
      'AGENTS.md', '.github/ISSUE_TEMPLATE/bug_report.yml', '.github/pull_request_template.md',
    ]), none);
  });

  it('runs the SQL suite for migrations and its test harness', () => {
    for (const file of ['supabase/migrations/example.sql', 'supabase/tests/assertions.sql', 'scripts/test-migrations.sh']) {
      assert.deepEqual(selectSuites([file]), { ...none, migrations: true });
    }
  });

  it('runs the SQL suite and the web checks for the image\'s migrate command', () => {
    for (const file of ['scripts/migrate/run.ts', 'scripts/migrate/bundle.mjs']) {
      assert.deepEqual(selectSuites([file]), { ...none, web: true, migrations: true });
    }
  });

  it('runs native tests for native code and build configuration', () => {
    for (const file of ['ios/PeekDeliveryTracker/Parcel.swift', 'ios/Configuration/Local.xcconfig.example',
      'ios/PeekDeliveryTracker/GeneratedAPIContract.swift',
      'ios/PeekDeliveryTracker/Resources/Assets.xcassets/AppIcon.appiconset/AppIcon.png',
      'ios/PeekDeliveryTracker/Resources/en.lproj/InfoPlist.strings']) {
      assert.deepEqual(selectSuites([file]), ios, file);
    }
    for (const file of ['android/app/src/main/kotlin/com/example/Parcel.kt', 'android/core/build.gradle.kts',
      'android/gradle/libs.versions.toml', 'android/app/src/test/snapshots/marks_light.png',
      'android/core/src/main/kotlin/com/plhery/peekdeliverytracker/core/api/GeneratedApiContract.kt']) {
      assert.deepEqual(selectSuites([file]), android, file);
    }
  });

  it('runs both native apps for the generated data, the widget sample and the build settings the Android build takes from the iPhone app', () => {
    for (const file of ['ios/PeekDeliveryTracker/Resources/CarrierCatalog.json',
      'ios/PeekDeliveryTracker/Resources/WorldDetail.pack', 'ios/PeekDeliveryTracker/Resources/DetectionGolden.json',
      'ios/DeliveryWidgetExtension/WidgetSample/sample-0-half-light.png',
      'ios/DeliveryWidgetExtension/WidgetSample/snapshots.json', 'ios/Configuration/Shared.xcconfig']) {
      assert.deepEqual(selectSuites([file]), native, file);
    }
  });

  it('runs all web suites for client, server, browser and build inputs', () => {
    for (const file of ['src/components/ParcelMap.tsx', 'src/server/trackingSync.ts', 'app/layout.tsx',
      'app/api/packages/route.ts', 'public/privacy.html', 'e2e/parcel-journeys.spec.ts', 'Dockerfile', 'compose.yaml',
      'compose.supabase.yaml', 'next.config.ts', 'instrumentation-client.ts', 'playwright.config.ts', 'scripts/test-pwa-build.mjs', 'PRIVACY.md',
      'TERMS.md', 'SUPPORT.md', 'content/guides/index.json', 'models/peek-ai.json']) {
      assert.deepEqual(selectSuites([file]), web, file);
    }
  });

  it('keeps browser and native coverage for dependencies and shared generator inputs', () => {
    for (const file of ['package.json', 'package-lock.json', 'shared/locales/en.json',
      'contracts/openapi.json', 'src/brand/identities.json', 'src/components/map/world.json',
      'src/components/map/detail.json', 'public/atlas/37_27.bin', 'scripts/generate-api-contract.mjs',
      'scripts/generate-ios-resources.mjs', 'scripts/generate-icons.mjs']) {
      assert.deepEqual(selectSuites([file]), clients, file);
    }
    for (const file of ['scripts/prepare-personal-ios-project.mjs', 'scripts/validate-ios-install.mjs',
      'scripts/check-mac-entitlements.mjs', 'scripts/refresh-ios-app.sh']) {
      assert.deepEqual(selectSuites([file]), both, file);
    }
  });

  it('combines every area in the range and runs everything for unknown paths or CI policy changes', () => {
    assert.deepEqual(selectSuites(['docs/SCRAPER.md', 'ios/Parcel.swift', 'supabase/tests/assertions.sql']),
      { ...ios, migrations: true });
    assert.deepEqual(selectSuites(['android/app/build.gradle.kts', 'src/client.ts']), { ...web, android: true });
    for (const file of ['new-runtime/worker.js', '.github/workflows/ci.yml', '.github/workflows/ios.yml',
      '.github/workflows/android.yml', 'scripts/ci-changes.mjs', 'scripts/ci-changes.test.mjs']) {
      assert.deepEqual(selectSuites([file]), all);
    }
  });
});

describe('successful workflow baselines', () => {
  it('chooses the nearest main ancestor instead of a recently rerun older commit', () => {
    const runs = [successful(sha('1')), successful(sha('2'))];
    assert.equal(successfulBaseline(runs, [sha('3'), sha('2'), sha('1')], 9), sha('2'));
  });

  it('ignores the current target, current run, failures, other branches, PRs and unrelated history', () => {
    const runs = [
      successful(sha('4')), successful(sha('3'), { id: 9 }),
      successful(sha('3'), { conclusion: 'cancelled' }), successful(sha('3'), { conclusion: 'failure' }),
      successful(sha('3'), { head_branch: 'topic' }), successful(sha('3'), { event: 'pull_request' }),
      successful(sha('3'), { head_sha: '--invalid' }), successful(sha('8')), successful(sha('2')),
    ];
    assert.equal(successfulBaseline(runs, [sha('4'), sha('3'), sha('2')], 9), sha('2'));
    assert.equal(successfulBaseline([], [sha('4'), sha('3')], 9), null);
  });
});

function withRepository(run) {
  const directory = mkdtempSync(path.join(tmpdir(), 'delivery-ci-changes-'));
  const git = args => execFileSync('git', args, { cwd: directory, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const commit = (file, contents = 'synthetic\n') => {
    mkdirSync(path.dirname(path.join(directory, file)), { recursive: true });
    writeFileSync(path.join(directory, file), contents);
    git(['add', '--', file]);
    git(['commit', '-qm', 'Synthetic fixture']);
    return git(['rev-parse', 'HEAD']).trim();
  };
  git(['init', '-q', '-b', 'main']);
  git(['config', 'user.name', 'CI fixture']);
  git(['config', 'user.email', 'ci@example.invalid']);
  try { run({ git, commit }); } finally { rmSync(directory, { recursive: true, force: true }); }
}

function pushPlan({ git, target, baseline, runs, workflow = 'ci.yml', before }) {
  return planChanges({
    eventName: 'push', event: { ref: 'refs/heads/main', before }, sha: target,
    runId: 9, repository: 'example/app', workflow,
    command(program, args) {
      if (program === 'git') return git(args);
      assert.equal(program, 'gh');
      assert.ok(args[1].includes(`/workflows/${workflow}/runs?`));
      return JSON.stringify({ workflow_runs: runs ?? [successful(baseline)] });
    },
  });
}

describe('Git range selection', () => {
  it('includes an untested earlier web commit when a later docs push replaces its queued run', () => {
    withRepository(({ git, commit }) => {
      const baseline = commit('README.md');
      const untested = commit('src/client.ts');
      const target = commit('docs/DEPLOYMENT.md');
      const plan = pushPlan({ git, target, baseline, before: untested });
      assert.equal(plan.base, baseline);
      assert.deepEqual(plan.suites, web);
      assert.ok(plan.files.includes('src/client.ts'));
    });
  });

  it('uses the native workflow history to cover canceled native runs across multiple commits', () => {
    withRepository(({ git, commit }) => {
      const baseline = commit('README.md');
      const canceled = commit('ios/Parcel.swift');
      const target = commit('docs/DEPLOYMENT.md');
      const plan = pushPlan({ git, target, workflow: 'ios.yml', runs: [
        successful(canceled, { conclusion: 'cancelled' }), successful(baseline),
      ] });
      assert.equal(plan.base, baseline);
      assert.deepEqual(plan.suites, ios);
    });
  });

  it('compares an Android run with the last one of its own workflow that passed', () => {
    withRepository(({ git, commit }) => {
      const baseline = commit('README.md');
      commit('android/core/build.gradle.kts');
      const target = commit('docs/DEPLOYMENT.md');
      const plan = pushPlan({ git, target, baseline, workflow: 'android.yml' });
      assert.equal(plan.base, baseline);
      assert.deepEqual(plan.suites, android);
    });
  });

  it('ignores a successful commit that is not on the target history after a force push', () => {
    withRepository(({ git, commit }) => {
      const baseline = commit('README.md');
      const removed = commit('ios/Parcel.swift');
      git(['reset', '--hard', baseline]);
      const target = commit('docs/DEPLOYMENT.md');
      const plan = pushPlan({ git, target, runs: [successful(removed)] });
      assert.equal(plan.base, null);
      assert.deepEqual(plan.suites, all);
    });
  });

  it('includes both the deleted and added areas when a file is renamed', () => {
    withRepository(({ git, commit }) => {
      commit('README.md');
      const baseline = commit('ios/Parcel.swift');
      git(['mv', 'ios/Parcel.swift', 'Parcel.ts']);
      git(['commit', '-qm', 'Move synthetic fixture']);
      const target = git(['rev-parse', 'HEAD']).trim();
      const plan = pushPlan({ git, target, baseline });
      assert.ok(plan.files.includes('ios/Parcel.swift'));
      assert.ok(plan.files.includes('Parcel.ts'));
      assert.deepEqual(plan.suites, all);
    });
  });

  it('compares the PR merge target with its base and does not use push history', () => {
    withRepository(({ git, commit }) => {
      const base = commit('README.md');
      git(['checkout', '-qb', 'topic']);
      commit('ios/Parcel.swift');
      git(['checkout', '-q', 'main']);
      const baseSha = commit('src/existing-main.ts');
      git(['merge', '--no-ff', '-qm', 'Synthetic PR merge', 'topic']);
      const target = git(['rev-parse', 'HEAD']).trim();
      const plan = planChanges({
        eventName: 'pull_request', event: { pull_request: { base: { sha: baseSha } } },
        sha: target, workflow: 'ios.yml', command(program, args) {
          assert.equal(program, 'git');
          return git(args);
        },
      });
      assert.notEqual(plan.base, base);
      assert.equal(plan.base, baseSha);
      assert.deepEqual(plan.files, ['ios/Parcel.swift']);
      assert.deepEqual(plan.suites, ios);
    });
  });

  it('runs all suites when workflow history, checkout history or the diff is unavailable', () => {
    withRepository(({ git, commit }) => {
      const baseline = commit('README.md');
      const target = commit('docs/DEPLOYMENT.md');
      const options = {
        eventName: 'push', event: { ref: 'refs/heads/main' }, sha: target,
        repository: 'example/app', workflow: 'ci.yml',
      };
      for (const failed of ['gh', 'rev-list', 'diff']) {
        const plan = planChanges({ ...options, command(program, args) {
          if (program === failed || args[0] === failed) throw new Error('Unavailable');
          return program === 'git' ? git(args) : JSON.stringify({ workflow_runs: [successful(baseline)] });
        } });
        assert.equal(plan.base, null);
        assert.deepEqual(plan.suites, all);
      }
      assert.deepEqual(planChanges({ ...options, sha: sha('8'), command: (_, args) => git(args) }).suites, all);
    });
  });
});

describe('deployment gating', () => {
  const workflow = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
  const expression = workflow.match(/  deploy:[\s\S]*?if: >-\s*\$\{\{([\s\S]*?)\}\}/)?.[1];
  const allowed = (overrides = {}, canceled = false) => runInNewContext(expression, {
    always: () => true, cancelled: () => canceled,
    github: { event_name: 'push', ref: 'refs/heads/main' }, vars: { DEPLOY_ENABLED: 'true' },
    needs: {
      changes: { result: 'success', outputs: { web: 'true', migrations: 'false' } },
      checks: { result: 'success' }, server: { result: 'success' }, unit: { result: 'success' },
      browser: { result: 'success' }, image: { result: 'success' }, migrations: { result: 'skipped' }, ...overrides,
    },
  });

  it('allows intentionally skipped migrations and successful selected migrations', () => {
    assert.ok(expression, 'The deployment must have an explicit gate.');
    assert.equal(allowed(), true);
    assert.equal(allowed({ migrations: { result: 'success' },
      changes: { result: 'success', outputs: { web: 'true', migrations: 'true' } } }), true);
  });

  it('blocks failed or canceled checks and selected suites that were skipped', () => {
    for (const suite of ['changes', 'checks', 'server', 'unit', 'browser', 'image', 'migrations']) {
      for (const result of ['failure', 'cancelled']) assert.equal(allowed({ [suite]: { result } }), false);
    }
    assert.equal(allowed({ changes: { result: 'success', outputs: { web: 'true', migrations: 'true' } } }), false);
    for (const suite of ['server', 'browser']) assert.equal(allowed({ [suite]: { result: 'skipped' } }), false);
    assert.equal(allowed({}, true), false);
    assert.equal(allowed({ changes: { result: 'success', outputs: { web: 'false', migrations: 'false' } } }), false);
  });
});

describe('scraper adoption validation', () => {
  const workflow = readFileSync(new URL('../.github/workflows/adopt-scraper.yml', import.meta.url), 'utf8');

  it('keeps database and peer gates and tests the app with the release, leaving the build to CI', () => {
    assert.ok(workflow.includes('node scripts/adopt-scraper.mjs gate'));
    assert.ok(workflow.includes('node scripts/adopt-scraper.mjs peers'));
    assert.ok(workflow.includes('npm run contract:generate'));
    assert.ok(workflow.includes('npm run ios:resources'));
    // A release that breaks the app's types or unit tests never reaches main,
    // and the job holding the push token still runs nothing of the release.
    const [adopt, push] = workflow.split(/\n  push:\n/);
    assert.ok(push, 'The push job must exist.');
    const tests = adopt.indexOf('npm test');
    assert.ok(adopt.includes('npm run typecheck') && tests > 0);
    assert.ok(adopt.indexOf('Write the adoption as a patch') < tests && tests < adopt.indexOf('Hand the patch to the push job'));
    assert.doesNotMatch(workflow, /npm (?:audit|run (?:lint|test:[\w:-]+|build))\b/);
    assert.doesNotMatch(push, /\bnpm\b/);
    assert.ok(workflow.includes('PUSH_TOKEN: ${{ secrets.SCRAPER_ADOPTION_TOKEN }}'));
  });

  it('adopts the newest release once in each 2-hour slot, or by hand, not on each release', () => {
    const triggers = workflow.match(/\non:\n([\s\S]*?)\n\S/)?.[1] ?? '';
    assert.match(triggers, /\n  schedule:\n(?:\s*#.*\n)*\s+- cron: '7,37 \* \* \* \*'/);
    assert.match(triggers, /\n  workflow_dispatch:/);
    assert.doesNotMatch(workflow, /repository_dispatch|client_payload/);
  });

  it('lets the first scheduled, CI-started or backup run of a slot adopt, and another dispatched run always', () => {
    const triggers = workflow.match(/\non:\n([\s\S]*?)\n\S/)?.[1] ?? '';
    assert.match(triggers, /\n  workflow_run:\n\s+workflows: \[CI\]\n\s+types: \[completed\]\n\s+branches: \[main\]/);
    const due = workflow.match(/\n  due:\n([\s\S]*?)\n  adopt:\n/)?.[1];
    assert.ok(due, 'The due job must come before the adopt job.');
    assert.match(due, /if: >-\n\s+github\.event_name == 'schedule' \|\| \(github\.event_name == 'workflow_dispatch' && inputs\.backup == true\)\n\s+\|\| \(github\.event_name == 'workflow_run' && github\.event\.workflow_run\.conclusion == 'success'\)\n/);
    // The server's timer starts a backup in the night's slot, which adopts only as a scheduled run would.
    assert.match(triggers, /\n      backup:\n\s+description: [^\n]+\n\s+required: false\n\s+type: boolean\n\s+default: false\n/);
    // It reads the workflow's runs, jobs and artifacts, the app's pin and npm's tags, and nothing of a release runs there.
    assert.match(due, /permissions:\n\s+actions: read\n\s+contents: read\n/);
    assert.match(due, /sparse-checkout: \|\n\s+\/scripts\/adopt-scraper\.mjs\n\s+\/package\.json\n/);
    assert.match(due, /run: node scripts\/adopt-scraper\.mjs due\n/);
    assert.doesNotMatch(due, /\bnpm\b|secrets\./);
    // The check knows a run's adoption by the push job's name, and a release that failed by the
    // adopt job's name, the step that failed and the artifact naming the release.
    assert.match(workflow, /\n  adopt:\n    name: Adopt\n/);
    assert.match(workflow, /\n  push:\n    name: Push\n/);
    for (const step of RELEASE_STEPS) assert.ok(workflow.includes(`- name: ${step}\n`), `No step named ${step}`);
    assert.match(workflow, /- name: Record the release this run tries\n\s+if: steps\.target\.outputs\.adopt == 'true'\n[\s\S]*?name: release-\$\{\{ steps\.target\.outputs\.version \}\}\n/);
    // It leaves out a run by hand by its title: a dispatch without the slot input the server's timer sets.
    assert.ok(workflow.startsWith('name: Adopt scraper release\n'));
    assert.ok(workflow.includes(`\nrun-name: \${{ github.event_name == 'workflow_dispatch' && inputs.slot != true && '${BY_HAND_TITLE}' || 'Adopt scraper release' }}\n`));
    assert.match(workflow, /\n      slot:\n {8}description: .+\n {8}required: false\n {8}type: boolean\n {8}default: false\n/);
    // Only a dispatched run, the timer's at its slot or one by hand, skips the Due job.
    assert.match(workflow, /\n    needs: due\n    if: >-\n      !cancelled\(\) && github\.repository == 'plhery\/peek-delivery-tracker'\n      && \(\(github\.event_name == 'workflow_dispatch' && inputs\.backup != true\) \|\| needs\.due\.outputs\.due == 'true'\)\n/);
    // Due is skipped then, and a skipped ancestor skips the push unless it says !cancelled().
    const push = workflow.match(/\n  push:\n([\s\S]*?)\n    runs-on:/)?.[1] ?? '';
    assert.match(push, /if: "!cancelled\(\) && needs\.adopt\.result == 'success' && needs\.adopt\.outputs\.adopt == 'true'"/);
  });

  it('fails the first run a release that waits for a migration stops, then once a slot after a few hours', () => {
    assert.match(workflow, /if \[ "\$status" = 3 \]; then echo 'blocked=true' >> "\$GITHUB_OUTPUT"; else exit "\$status"; fi/);
    const gate = workflow.match(/\n  gate:\n([\s\S]*?)\n  push:\n/)?.[1];
    assert.ok(gate, 'The gate job must sit between adopt and push.');
    // A skipped job's name is never filled in: the release goes in the step's name, which finds the earlier failures.
    assert.match(gate, /^    name: Database gate\n/);
    assert.ok(gate.includes(`- name: ${heldStep('${{ needs.adopt.outputs.version }}')}\n`));
    assert.ok(gate.includes('run: node scripts/adopt-scraper.mjs held "--version=$VERSION"\n'));
    assert.match(gate, /if: "!cancelled\(\) && needs\.adopt\.outputs\.blocked == 'true'"/);
    assert.match(gate, /permissions:\n\s+actions: read\n\s+contents: read\n/);
    assert.doesNotMatch(gate, /\bnpm\b|secrets\./);
  });

  it('makes the adoption again, without failing, when main changed one of its files after it was prepared', () => {
    const step = workflow.match(/      - name: Commit the adoption\n[\s\S]*?        run: \|\n([\s\S]*?)\n\n/)?.[1];
    assert.ok(step, 'The adoption commit step must exist.');
    const script = step.split('\n').map(line => line.replace(/^          /, '')).join('\n');
    const directory = mkdtempSync(path.join(tmpdir(), 'delivery-adoption-again-'));
    const repository = path.join(directory, 'main');
    const git = (...args) => execFileSync('git', args, { cwd: repository, encoding: 'utf8' }).trim();
    try {
      mkdirSync(path.join(repository, 'scripts'), { recursive: true });
      mkdirSync(path.join(repository, 'src', 'generated'), { recursive: true });
      writeFileSync(path.join(repository, 'scripts', 'adopt-scraper.mjs'),
        readFileSync(new URL('./adopt-scraper.mjs', import.meta.url)));
      writeFileSync(path.join(repository, 'package.json'), JSON.stringify({ dependencies: { 'universal-parcel-scraper': '1.0.0' } }));
      writeFileSync(path.join(repository, 'src', 'generated', 'carriers.ts'), 'prepared\n');
      git('init', '--quiet');
      git('-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '--quiet', '--allow-empty', '-m', 'empty');
      git('add', '.');
      git('-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '--quiet', '-m', 'base');
      const base = git('rev-parse', 'HEAD');
      // A carrier page landed meanwhile and regenerated the carriers' links.
      writeFileSync(path.join(repository, 'src', 'generated', 'carriers.ts'), 'a carrier page later\n');
      git('-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '--quiet', '-am', 'carrier page');
      const head = git('rev-parse', 'HEAD');
      const run = (again) => {
        const output = path.join(directory, `output-${again}`);
        const summary = path.join(directory, `summary-${again}`);
        writeFileSync(output, '');
        writeFileSync(summary, '');
        execFileSync('bash', ['-e', '-o', 'pipefail', '-c', script], {
          cwd: repository, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
          env: { ...process.env, VERSION: '1.1.0', BASE: base, ADOPTION_FILES: 'package.json src/generated/carriers.ts',
            AGAIN: String(again), MAX_AGAIN: '3', RUNNER_TEMP: directory, GITHUB_OUTPUT: output, GITHUB_STEP_SUMMARY: summary },
        });
        return { output: readFileSync(output, 'utf8'), summary: readFileSync(summary, 'utf8') };
      };
      const first = run(0);
      assert.equal(first.output, 'again=true\n');
      assert.match(first.summary, /main changed src\/generated\/carriers\.ts after the adoption was prepared, so a new run makes it again/);
      assert.equal(git('rev-parse', 'HEAD'), head, 'Nothing is committed.');
      // The fourth run in a row fails, and says why.
      assert.throws(() => run(3), error => error.status === 1);
      assert.match(readFileSync(path.join(directory, 'stopped'), 'utf8'), /main changed src\/generated\/carriers\.ts after the adoption was prepared, 4 runs in a row/);
      // The Again job starts the same release again, as its slot's adoption unless this run was one by hand.
      const again = workflow.match(/\n  again:\n([\s\S]*)$/)?.[1] ?? '';
      assert.match(again, /needs: \[adopt, push\]\n\s+if: "!cancelled\(\) && needs\.push\.outputs\.again == 'true'"/);
      assert.match(again, /permissions:\n\s+actions: write\n\s+steps:/);
      assert.ok(again.includes("SLOT: ${{ github.event_name != 'workflow_dispatch' || inputs.slot == true }}"));
      assert.ok(again.includes('-f "version=$VERSION" -f "slot=$SLOT" -f "database_ready=$DATABASE_READY" -f "again=$((AGAIN + 1))"'));
      assert.doesNotMatch(again, /\bnpm\b|secrets\./);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it('refuses to push without the token that starts validation workflows', () => {
    const step = workflow.match(/      - name: Push to main[\s\S]*?        run: \|\n([\s\S]*?)(?=\n      - name:)/)?.[1];
    assert.ok(step, 'The adoption push step must exist.');
    const script = step.split('\n').map(line => line.replace(/^          /, '')).join('\n');
    const directory = mkdtempSync(path.join(tmpdir(), 'delivery-adoption-token-'));
    try {
      assert.throws(() => execFileSync('bash', ['-e', '-c', script], {
        env: { ...process.env, PUSH_TOKEN: '', RUNNER_TEMP: directory }, encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      }), error => error.status === 1 && error.stdout.includes('Nothing was pushed.'));
      assert.match(readFileSync(path.join(directory, 'stopped'), 'utf8'), /SCRAPER_ADOPTION_TOKEN is required/);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
