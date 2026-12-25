import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { it } from 'node:test';
import { execFileSync } from 'node:child_process';
import { load } from 'js-yaml';
import { DEPLOY_JOB, DEPLOY_STEP, HANDOFF_JOB, MAX_WAIT_MS } from './deploy-gate.mjs';

const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

// GitHub runs none of a workflow it cannot parse ("workflow file issue"), and the checks below read the files as text.
// A `: ` inside a plain `run:` line is the usual slip: write the step as a block (`run: |`).
it('keeps every workflow and GitHub file valid YAML', () => {
  const files = readdirSync(new URL('../.github', import.meta.url), { recursive: true })
    .filter((file) => /\.ya?ml$/.test(file)).map((file) => `.github/${file}`).sort();
  assert.ok(files.includes('.github/workflows/deploy.yml'), 'the workflows were not found');
  for (const file of files) {
    let parsed;
    try {
      parsed = load(read(file));
    } catch (error) {
      assert.fail(`${file} is not valid YAML: ${error.message}`);
    }
    if (file.startsWith('.github/workflows/')) {
      assert.ok(parsed?.on && parsed.jobs && typeof parsed.jobs === 'object', `${file} must say when it runs and list its jobs`);
    }
  }
});

// The browser journeys run in Playwright's image, which holds only its own version's browsers.
it('runs the browser journeys in the image of the installed Playwright', () => {
  const lock = JSON.parse(read('package-lock.json')).packages;
  const image = read('.github/workflows/ci.yml').match(/mcr\.microsoft\.com\/playwright:v([0-9.]+)-noble@sha256:[0-9a-f]{64}/);
  assert.ok(image, 'ci.yml must name the Playwright image by version and digest');
  for (const name of ['playwright-core', '@playwright/test']) {
    assert.equal(lock[`node_modules/${name}`].version, image[1],
      `${name} moved without the browser image in ci.yml: use mcr.microsoft.com/playwright:v${lock[`node_modules/${name}`].version}-noble with its digest`);
  }
});

// A push to main that only changes content would otherwise cancel the native tests in progress.
it('lets a run on main finish in CI and the native apps, and replaces only a pull request\'s', () => {
  for (const workflow of ['ci.yml', 'ios.yml', 'android.yml']) {
    assert.match(read(`.github/workflows/${workflow}`), /\nconcurrency:\n {2}group: [a-z]+-\$\{\{ github\.event\.pull_request\.number \|\| github\.ref \}\}\n {2}cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}\n/,
      `${workflow} must not cancel a run in progress on main`);
  }
});

// Self-hosted instances follow a slower channel than the per-commit image (#95). A channel only points at an image CI
// published for a commit that passed it, and its release never becomes the latest, which the F-Droid build opens.
it('moves the nightly and weekly server channels to published images, without taking the latest release', () => {
  const workflow = read('.github/workflows/server-channels.yml');
  const crons = load(workflow).on.schedule.map((entry) => entry.cron);
  assert.equal(crons.length, 2, 'one schedule for each channel');
  assert.equal(workflow.split(`github.event.schedule == '${crons[1]}' && 'weekly'`).length - 1, 3,
    'the run name, the concurrency group and CHANNEL must all read the weekly schedule as the weekly channel');
  assert.doesNotMatch(workflow, /build-push-action|docker (?:buildx )?build /, 'the channels retag CI\'s images, never build');
  assert.match(workflow, /actions\/workflows\/ci\.yml\/runs\?branch=main&event=push/);
  assert.match(workflow, /imagetools create --prefer-index=false -t "\$IMAGE:\$DATED" -t "\$IMAGE:\$CHANNEL" "\$IMAGE:\$COMMIT-multiarch"\n/,
    'the channel tags must copy the commit\'s multi-arch index and keep its digest');
  assert.match(workflow, /imagetools inspect "\$image:\$sha-multiarch"/, 'a channel only takes a commit with both images');
  assert.match(workflow, /"\$\(digest "\$IMAGE:\$CHANNEL"\)" = "\$\(digest "\$IMAGE:\$COMMIT-multiarch"\)"/);
  assert.match(workflow, /\n {10}node scripts\/release-notes\.mjs "\$previous" > notes\.md\n {10}gh release create [\s\S]*?--notes-file notes\.md --latest=false\n/);
});

// The arm64 image follows CI on main, built and checked as CI's amd64 one is; Peek's own deploy never waits for it.
it('builds the arm64 image as CI builds the amd64 one, once CI passes, apart from the deploy', () => {
  const ci = load(read('.github/workflows/ci.yml'));
  const arm = load(read('.github/workflows/image-arm64.yml'));
  assert.deepEqual(arm.on.workflow_run, { workflows: ['CI'], types: ['completed'], branches: ['main'] });
  const job = arm.jobs.image;
  assert.equal(job['runs-on'], 'ubuntu-24.04-arm');
  assert.match(job.if, /github\.event\.workflow_run\.conclusion == 'success' && github\.event\.workflow_run\.event == 'push'/);
  const step = (steps, name) => steps.find((entry) => entry.name === name);
  const ciBuild = step(ci.jobs.image.steps, 'Build the image').with;
  const armBuild = step(job.steps, 'Build the image').with;
  assert.equal(armBuild['build-args'], ciBuild['build-args'].replaceAll('github.sha', 'env.COMMIT'));
  assert.equal(armBuild.labels, ciBuild.labels.replaceAll('github.sha', 'env.COMMIT'));
  assert.equal(armBuild.platforms, 'linux/arm64');
  assert.equal(step(job.steps, 'Start the container and check it').run, step(ci.jobs.image.steps, 'Start the container and check it').run);
  const publish = step(job.steps, 'Publish the image').run;
  assert.match(publish, /\n {2}docker buildx imagetools create -t "\$MULTIARCH" "\$AMD64" "\$IMAGE" 2>&1 \| tee create\.log && break\n/);
  // Only the registry's "not found" for the image it has just accepted is asked again, a few times.
  assert.match(publish, /\n {2}grep -q ': not found' create\.log && \[ "\$attempt" -lt 4 \] \|\| exit 1\n/);
  assert.ok(!ci.jobs.deploy.needs.includes('image-arm64'));
  assert.doesNotMatch(read('.github/workflows/deploy.yml'), /arm64|multiarch/);
});

// Self-hosting as docs/SELF-HOSTING.md says, with compose.supabase.yaml: on the image CI published, apart from the deploy.
it('runs the published image with Compose and its own Supabase once CI passes, apart from the deploy', () => {
  const ci = load(read('.github/workflows/ci.yml'));
  const workflow = load(read('.github/workflows/self-hosting.yml'));
  assert.deepEqual(workflow.on.workflow_run, { workflows: ['CI'], types: ['completed'], branches: ['main'] });
  assert.deepEqual(workflow.permissions, {});
  const job = workflow.jobs.compose;
  assert.deepEqual(job.permissions, { contents: 'read' });
  assert.match(job.if, /github\.event\.workflow_run\.conclusion == 'success' && github\.event\.workflow_run\.event == 'push'/);
  assert.match(job.steps.find((entry) => entry.id === 'ref').run, /echo "IMAGE=\$image" >> "\$GITHUB_ENV"/);
  assert.match(job.steps.at(-1).run, /\nscripts\/self-hosting-test\.sh "\$IMAGE"\n/);
  assert.ok(!ci.jobs.deploy.needs.includes('self-hosting'));
  assert.doesNotMatch(read('.github/workflows/deploy.yml'), /self-hosting|compose/);
  // The test follows the guide's own commands: its backups, `migrate status`, `check` and the smoke test.
  const test = read('scripts/self-hosting-test.sh');
  const guide = read('docs/SELF-HOSTING.md');
  for (const command of [
    'npx supabase db dump --remote="$DATABASE_URL" -f roles.sql --role-only',
    'npx supabase db dump --remote="$DATABASE_URL" -f schema.sql',
    'npx supabase db dump --remote="$DATABASE_URL" -f data.sql --use-copy --data-only',
  ]) {
    assert.ok(guide.includes(command), command);
    assert.ok(test.includes(command.replace('npx supabase', 'npx --yes supabase').replace('$DATABASE_URL', '$database')), command);
  }
  assert.ok(guide.includes("psql --single-transaction --variable ON_ERROR_STOP=1 \\\n  --file roles.sql --file schema.sql \\\n  --command 'SET session_replication_role = replica' \\\n  --file data.sql --dbname \"$DATABASE_URL\""));
  assert.ok(test.includes("psql --single-transaction --variable ON_ERROR_STOP=1 \\\n    --file roles.sql --file schema.sql \\\n    --command 'SET session_replication_role = replica' \\\n    --file data.sql --dbname \"$database\""));
});

// A channel moves only once a database upgrades from the weekly image to the new one (server-upgrade.yml).
it('moves a server channel only once a database upgrades from the weekly image to the new one', () => {
  const workflow = load(read('.github/workflows/server-channels.yml'));
  const { pick, upgrade, channel } = workflow.jobs;
  assert.equal(upgrade.uses, './.github/workflows/server-upgrade.yml');
  assert.equal(upgrade.needs, 'pick');
  assert.deepEqual(upgrade.with, { from: '${{ needs.pick.outputs.weekly }}', to: '${{ needs.pick.outputs.image }}:${{ needs.pick.outputs.commit }}' });
  assert.deepEqual(upgrade.permissions, { contents: 'read', packages: 'read' });
  assert.deepEqual(channel.needs, ['pick', 'upgrade']);
  // Skipped only when there is no weekly image yet; a failed upgrade leaves the channel where it is.
  assert.match(channel.if, /needs\.upgrade\.result == 'success' \|\| \(needs\.upgrade\.result == 'skipped' && needs\.pick\.outputs\.weekly == ''\)/);
  assert.ok(channel.steps.some((entry) => entry.name === "Move the channel's tags"));
  assert.ok(!pick.steps.some((entry) => /imagetools create/.test(entry.run ?? '')), 'the tags move after the upgrade');
  assert.match(pick.steps.find((entry) => entry.id === 'move').run, /echo "weekly=\$IMAGE:weekly"/);
});

it('upgrades a database between published images with a read-only token, on the Postgres CI tests with', () => {
  const text = read('.github/workflows/server-upgrade.yml');
  const workflow = load(text);
  assert.deepEqual(Object.keys(workflow.on).sort(), ['workflow_call', 'workflow_dispatch']);
  assert.deepEqual(workflow.permissions, { contents: 'read', packages: 'read' });
  assert.deepEqual([...text.matchAll(/secrets\.([A-Z_]+)/g)].map((match) => match[1]), ['GITHUB_TOKEN']);
  const ci = load(read('.github/workflows/ci.yml'));
  assert.equal(workflow.jobs.upgrade.services.postgres.image, ci.jobs.migrations.services.postgres.image);
  assert.match(workflow.jobs.upgrade.steps.at(-1).run, /\nscripts\/test-image-upgrade\.sh "\$\(reference "\$FROM"\)" "\$\(reference "\$TO"\)"\n$/);
});

// The image carries `migrate` (docs/SELF-HOSTING.md): someone types it, or start.sh runs it with MIGRATE_ON_START=true
// (scripts/start.test.mjs). Peek's own deploy does neither.
it('tests the migrate command on every migration change, and never runs it in a deploy', () => {
  const steps = load(read('.github/workflows/ci.yml')).jobs.migrations.steps.map((entry) => entry.run ?? '').join('\n');
  assert.match(steps, /npx vitest run --config vitest\.server\.config\.ts scripts\/migrate/);
  assert.match(steps, /bootstrap\.sql\n[^]*node scripts\/migrate\/bundle\.mjs "\$RUNNER_TEMP\/migrate\.mjs"\n[^]*--after-server[^]*status/);
  const dockerfile = read('Dockerfile');
  assert.match(dockerfile, /\nRUN node scripts\/migrate\/bundle\.mjs \/app\/migrate\.mjs\b/);
  assert.match(dockerfile, /\nCOPY supabase\/migrations \.\/supabase\/migrations\n/);
  for (const line of dockerfile.split('\n').filter((entry) => /^(?:CMD|ENTRYPOINT|HEALTHCHECK|\s+CMD)\b/.test(entry))) {
    assert.doesNotMatch(line, /migrate/, line);
  }
  for (const file of ['.github/workflows/deploy.yml', 'scripts/check-production-migrations.sh']) {
    assert.doesNotMatch(read(file), /\bmigrate\b(?!\.)/, file);
  }
});

const job = (workflow, id) => {
  const start = workflow.indexOf(`\n  ${id}:\n`);
  assert.ok(start >= 0, `no ${id} job`);
  const end = workflow.slice(start + 1).search(/\n {2}(?:# .*\n {2})*[a-z][a-z-]*:\n/);
  return end < 0 ? workflow.slice(start) : workflow.slice(start, start + 1 + end);
};
const step = (body, name) => {
  const start = body.indexOf(`- name: ${name}`);
  assert.ok(start >= 0, `no step ${name}`);
  return body.slice(start).split(/\n {6}- /)[0];
};

for (const repository of [
  'Dunky13/peek-delivery-tracker',
  'CustomOwner/ConfiguredImage',
  'OWNER/IMAGE',
  'plhery/peek-delivery-tracker',
  'custom-owner/configured.image',
]) {
  it(`uses a lowercase image repository for ${repository} throughout the image job`, () => {
    const image = job(read('.github/workflows/ci.yml'), 'image');
    const setup = step(image, 'Set image reference');
    assert.match(setup, /IMAGE_REPOSITORY: \$\{\{ vars\.CONTAINER_IMAGE_REPOSITORY \|\| github\.repository \}\}/);
    assert.doesNotMatch(image, /IMAGE: ghcr\.io/);
    assert.ok(image.indexOf('- name: Set image reference') < image.indexOf('- name: Build the image'));
    assert.match(step(image, 'Build the image'), /tags: \$\{\{ env\.IMAGE \}\}/);
    assert.match(step(image, 'Start the container and check it'), /"\$IMAGE"/);
    assert.match(step(image, 'Publish the image'), /docker push "\$IMAGE"/);
    const script = setup.split('run: |\n')[1];
    assert.ok(script, 'the selected repository is normalized before Docker uses it');
    const commit = 'a'.repeat(40);
    const directory = mkdtempSync(join(tmpdir(), 'peek-image-env-'));
    const envFile = join(directory, 'github.env');
    try {
      execFileSync('sh', ['-c', script], {
        encoding: 'utf8',
        env: { ...process.env, IMAGE_REPOSITORY: repository, GITHUB_SHA: commit, GITHUB_ENV: envFile },
      });
      assert.equal(readFileSync(envFile, 'utf8'), `IMAGE=ghcr.io/${repository.toLowerCase()}:${commit}\n`);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
}

// The screenshots are recorded on a Mac with Apple silicon, and Linux x86-64 draws text edges and
// blurs a little differently. GitHub's macos-<version> runners are Apple silicon.
it('checks the Android screenshots on a Mac with Apple silicon, and the core in two time zones', () => {
  const workflow = read('.github/workflows/android.yml');
  assert.match(job(workflow, 'changes'), /\n {8}run: node scripts\/ci-changes\.mjs android\.yml\n/);
  const screenshots = job(workflow, 'screenshots');
  assert.match(screenshots, /\n {4}runs-on: macos-\d+\n/);
  assert.match(screenshots, /\n {8}run: \.\/gradlew :app:testDebugUnitTest :app:verifyRoborazziDebug\n/);
  assert.equal(workflow.match(/run: .*Roborazzi/g).length, 1, 'only the Mac checks the screenshots');
  const build = job(workflow, 'build');
  for (const zone of ['UTC', 'Europe/Zurich']) {
    assert.match(build, new RegExp(`\n {10}TEST_TIME_ZONE: ${zone}\n {8}run: \\./gradlew :core:test\n`), zone);
  }
  assert.match(build, /\n {6}- run: npm run test:contract\n/);
  for (const id of ['build', 'screenshots']) {
    assert.match(job(workflow, id), /\n {4}if: needs\.changes\.outputs\.android == 'true'\n/, id);
  }
});

// The Linux jobs share one Gradle cache, saved by the first to finish. Saved by a job that resolves no test library,
// it left the core tests to download theirs on every run, until Maven Central answered 429 and failed the job.
it('lets only the Android build job save the Linux Gradle cache, and waits out a busy Maven Central', () => {
  const savers = [];
  for (const file of ['android.yml', 'adopt-scraper.yml']) {
    const workflow = load(read(`.github/workflows/${file}`));
    for (const [id, { 'runs-on': runner, steps = [] }] of Object.entries(workflow.jobs)) {
      const setup = steps.find(({ uses = '' }) => uses.startsWith('gradle/actions/setup-gradle@'));
      if (!setup) continue;
      if (setup.with['cache-read-only'] !== true) savers.push(`${file} ${id} ${runner}`);
      for (const { name, env = {} } of steps.filter((step) => step.run?.includes('./gradlew '))) {
        const options = env.GRADLE_OPTS ?? workflow.env?.GRADLE_OPTS ?? '';
        assert.match(options, /-Dorg\.gradle\.internal\.repository\.max\.tentatives=6 -Dorg\.gradle\.internal\.repository\.initial\.backoff=2000$/, `${file}: ${name}`);
      }
    }
  }
  assert.deepEqual(savers, ['android.yml build ubuntu-latest', 'android.yml screenshots macos-26']);
});

// On main no push replaces an Android run in progress, so a job that ends canceled timed out, lost its runner or
// was stopped, and must not read like a replaced run.
it('fails an Android run on main when one of its jobs failed or was canceled', () => {
  const workflow = read('.github/workflows/android.yml');
  const ids = [...workflow.matchAll(/\n {2}([a-z][a-z-]*):\n {4}name: /g)].map(match => match[1]).filter(id => id !== 'result');
  assert.deepEqual(ids, ['changes', 'build', 'screenshots', 'release']);
  const result = job(workflow, 'result');
  assert.match(result, new RegExp(`\\n {4}needs: \\[${ids.join(', ')}\\]\\n`), 'the result waits for every job');
  assert.match(result, /\n {4}if: \$\{\{ always\(\) && github\.event_name == 'push' \}\}\n/);
  assert.match(result, /select\(\.value\.result \| IN\("success", "skipped", "abandoned"\) \| not\)/);
});

// A download that breaks fails the emulator action before the app opens, so a step with tries of its own fetches
// the emulator and the action's own system image first.
it('downloads the emulator with three tries before the release build opens on it', () => {
  const release = job(read('.github/workflows/android.yml'), 'release');
  const download = step(release, 'Download the emulator and its system image');
  assert.ok(release.indexOf('- name: Download the emulator') < release.indexOf('- name: Open it on an emulator'));
  const open = load(release.replace(/^\n {2}release:/, 'release:')).release.steps.find(s => s.name === 'Open it on an emulator');
  assert.ok(download.includes(`'system-images;android-${open.with['api-level']};${open.with.target};${open.with.arch}'`));
  assert.match(download, /--install emulator /);
  assert.match(download, /for try in 1 2 3; do[\s\S]*then\n {14}exit 0[\s\S]*done\n {10}exit 1/);
});

// GitHub fails a job no runner took (it had no macOS runner free) without starting it. On main its run goes
// again while it is its workflow's newest; a job that failed after it started keeps the run failed.
it('re-runs a native run on main whose failed jobs never got a runner', () => {
  const workflow = read('.github/workflows/runner-retry.yml');
  const names = ['android.yml', 'ios.yml'].map(file => load(read(`.github/workflows/${file}`)).name);
  assert.deepEqual(load(workflow).on, { workflow_run: { workflows: names, types: ['completed'], branches: ['main'] } });
  assert.match(workflow, /\npermissions: \{\}\n/);
  assert.match(workflow, /\n {4}permissions:\n {6}actions: write\n {4}steps:/);
  for (const condition of ["conclusion == 'failure'", "event == 'push'", 'head_repository.full_name == github.repository', 'run_attempt < 3']) {
    assert.ok(workflow.includes(`github.event.workflow_run.${condition}`), condition);
  }
  assert.match(workflow, /runs\?branch=main&event=push&per_page=1/, 'only the newest run on main goes again');
  assert.match(workflow, /\(\.runner_id \/\/ 0\) == 0/);
  assert.match(workflow, /grep -q '\^ran ' failed\.txt[\s\S]*exit 0[\s\S]*gh run rerun "\$RUN" --failed/);
});

// Each suite runs once, wherever its job is.
it('runs every web suite', () => {
  const runs = Object.values(load(read('.github/workflows/ci.yml')).jobs).flatMap(({ steps }) => steps.map(({ run }) => run));
  for (const suite of ['lint', 'typecheck', 'test:scripts', 'test:contract', 'test:dev', 'test:coverage', 'test:coverage:server', 'test:deployment', 'test:pwa']) {
    assert.equal(runs.filter((run) => run === `npm run ${suite}`).length, 1, suite);
  }
});

// The browser journeys' builds leave the types to the checks job, whose own build and the image's read them too.
it('type-checks every commit, and leaves the types out of the browser journeys\' builds alone', () => {
  const { jobs } = load(read('.github/workflows/ci.yml'));
  const unread = Object.entries(jobs).flatMap(([id, { steps }]) => steps.filter((step) => step.env?.BUILD_WITHOUT_TYPES).map(() => id));
  assert.deepEqual(unread, ['browser']);
  assert.ok(jobs.checks.steps.some((step) => step.run === 'npm run typecheck'));
  assert.doesNotMatch(read('Dockerfile'), /BUILD_WITHOUT_TYPES/);
});

// An outage of the audit endpoint skips the audit; a vulnerability still fails the job.
it('audits the production dependencies through the script that tells the two apart', () => {
  const ci = read('.github/workflows/ci.yml');
  assert.match(job(ci, 'checks'), /\n {6}- run: node scripts\/npm-audit\.mjs --omit=dev\n/);
  assert.doesNotMatch(ci, /run: npm audit/);
});

// CI hands a tested commit over; deploy.yml waits for newer ones and deploys (scripts/deploy-gate.mjs).
it('hands a tested commit on main to the Deploy workflow, which alone deploys', () => {
  const ci = read('.github/workflows/ci.yml');
  const handoff = job(ci, 'deploy');
  assert.match(handoff, new RegExp(`\n {4}name: ${HANDOFF_JOB}\n`));
  // Every job of the workflow, so that one added or split off is waited for, and one that failed deploys nothing.
  const { deploy, ...tests } = load(ci).jobs;
  assert.deepEqual(deploy.needs, Object.keys(tests));
  for (const id of Object.keys(tests)) assert.ok(deploy.if.includes(`needs.${id}.result == 'success'`), id);
  assert.match(handoff, /github\.ref == 'refs\/heads\/main'/);
  assert.match(handoff, /\n {4}permissions:\n {6}contents: read\n {6}actions: write\n {4}steps:/);
  assert.match(handoff, /gh workflow run deploy\.yml --repo "\$GITHUB_REPOSITORY" --ref main -f commit="\$GITHUB_SHA" && break/);
  // A dispatch GitHub refuses for a moment is asked again, twice, before the job fails.
  assert.match(handoff, /for attempt in 1 2 3; do[\s\S]*exit 1[\s\S]*sleep/);
  // A re-run hands its commit over even once main has moved on: the gate stands it down when a newer
  // commit has been handed over, and otherwise deploys web changes no later push would deploy.
  assert.doesNotMatch(handoff, /GITHUB_RUN_ATTEMPT|exit 0/);
  assert.doesNotMatch(ci, /secrets\.DEPLOY_SSH|group: production-deploy/);
});

it('waits in a job a newer commit queues behind, and deploys in one that is never cut off', () => {
  const workflow = read('.github/workflows/deploy.yml');
  assert.match(workflow, /\non:\n {2}workflow_dispatch:\n/);
  assert.doesNotMatch(workflow, /\n {2}(push|pull_request|workflow_run):/);
  const settle = job(workflow, 'settle');
  // The waiting run stands down by itself once the newer commit passed, and runs queued behind it
  // each get their turn, rather than being cancelled.
  assert.match(settle, /concurrency:\n {6}group: production-deploy-wait\n {6}cancel-in-progress: false\n {6}queue: max\n/);
  assert.match(settle, /\n +node scripts\/deploy-gate\.mjs "--commit=\$COMMIT"/);
  const minutes = Number(settle.match(/timeout-minutes: (\d+)/)[1]);
  assert.ok(minutes * 60_000 > MAX_WAIT_MS + 5 * 60_000, 'the wait ends before the job times out');
  const deploy = job(workflow, 'deploy');
  assert.match(deploy, new RegExp(`\n {4}name: ${DEPLOY_JOB}\n {4}needs: settle\n {4}if: needs\\.settle\\.outputs\\.deploy == 'true'\n`));
  assert.match(deploy, /concurrency:\n {6}group: production-deploy\n {6}cancel-in-progress: false\n {6}queue: max\n/);
  assert.match(deploy, /COMMIT: \$\{\{ needs\.settle\.outputs\.commit \}\}/);
  assert.match(deploy, /ref: \$\{\{ needs\.settle\.outputs\.commit \}\}/);
  assert.match(step(deploy, DEPLOY_STEP), /"\$DEPLOY_SSH_TARGET" deploy "\$COMMIT"/);
  assert.ok(deploy.indexOf("- name: Check that production has this commit's migrations") < deploy.indexOf(`- name: ${DEPLOY_STEP}`));
  assert.doesNotMatch(deploy, /GITHUB_SHA/);
  // Neither a deploy queued behind another nor a re-run of the job may put back a commit that a
  // newer one replaced.
  const guard = step(deploy, 'Skip a commit that a newer one replaced');
  assert.doesNotMatch(guard, /\n {8}if:/);
  assert.match(guard, /\n +node \.deploy-policy\/scripts\/deploy-gate\.mjs "--commit=\$COMMIT" --at-once/);
  // A site that names no build, being down, leaves the gate to decide on CI alone rather than fail the step.
  for (const gated of [settle, guard]) {
    assert.match(gated, /DEPLOYED_SHA=\$\(curl .*\/health\/live.*\) \|\| DEPLOYED_SHA=''\n/);
  }
  // The Deploy job of a run started by hand may put the live build out again.
  assert.match(guard, /\n {10}BY_HAND: \$\{\{ inputs\.commit == '' \}\}\n/);
  for (const name of ["Check that production has this commit's migrations", DEPLOY_STEP, 'Wait until the public site serves this commit', 'Check the public site', 'Record the release in Sentry']) {
    assert.match(step(deploy, name), /\n {8}if: steps\.current\.outputs\.deploy == 'true'\n/, name);
  }
});

// A run that deployed nothing must not read as a deploy: one a newer commit replaced cancels
// itself, from a job of its own, which alone may; one CI did not pass fails in the gate. GitHub
// files the run under main's newest commit, so its name says which commit it deploys.
it('ends a run that deployed nothing as cancelled, and names each run after its commit', () => {
  const workflow = read('.github/workflows/deploy.yml');
  assert.match(workflow, /\nrun-name: Deploy \$\{\{ inputs\.commit \|\| 'the newest tested commit' \}\}\n/);
  assert.match(job(workflow, 'deploy'), /\n {6}replaced: \$\{\{ steps\.current\.outputs\.deploy == 'false' \}\}\n/);
  const standDown = job(workflow, 'stand-down');
  assert.match(standDown, /\n {4}needs: \[settle, deploy\]\n {4}if: \$\{\{ !cancelled\(\) && \(vars\.DEPLOY_ENABLED != 'true' \|\| needs\.settle\.outputs\.deploy == 'false' \|\| needs\.deploy\.outputs\.replaced == 'true'\) \}\}\n/);
  assert.match(standDown, /\n {4}permissions:\n {6}actions: write\n {4}steps:/);
  assert.match(standDown, /gh run cancel "\$GITHUB_RUN_ID" --repo "\$GITHUB_REPOSITORY" && break/);
  assert.match(standDown, /exit 1\n$/);
  assert.equal(workflow.match(/actions: write/g).length, 1, 'only the stand-down job may cancel the run');
});

// IndexNow compares the live sitemap with the one it last took (refs/indexnow/submitted), so it
// runs once the public site served the deploy's commit, even if the smoke check then failed: the
// pages of a deploy it missed go with the next. It runs in a job of its own, which alone may push,
// and never fails.
it('tells IndexNow once the site serves the deployed commit, from a job of its own, without ever failing it', () => {
  const workflow = read('.github/workflows/deploy.yml');
  const deploy = job(workflow, 'deploy');
  assert.doesNotMatch(deploy, /indexnow|sitemap|contents: write/i);
  const live = step(deploy, 'Wait until the public site serves this commit');
  assert.match(live, /\n {8}id: live\n/);
  // A commit older than the script is deployed without the wait, and still tells IndexNow.
  const script = live.split('run: |\n')[1];
  assert.ok(script, 'the wait is a script of several lines');
  const directory = mkdtempSync(join(tmpdir(), 'peek-wait-step-'));
  const wait = (env = {}) => execFileSync('bash', ['-e', '-o', 'pipefail', '-c', script], {
    cwd: directory, encoding: 'utf8', env: { ...process.env, DEPLOY_URL: 'https://peek.example', COMMIT: 'a'.repeat(40), ...env },
  });
  try {
    assert.match(wait(), /^::warning::a{40} has no scripts\/wait-for-commit\.sh: the deploy does not wait for the site to serve it\.\n$/);
    mkdirSync(join(directory, 'scripts'));
    writeFileSync(join(directory, 'scripts/wait-for-commit.sh'), '#!/bin/sh\necho "waited for $2 on $1"\nexit "${WAIT_EXIT:-0}"\n', { mode: 0o755 });
    assert.equal(wait(), `waited for ${'a'.repeat(40)} on https://peek.example\n`);
    assert.throws(() => wait({ WAIT_EXIT: '1' }), (error) => error.status === 1);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
  assert.ok(deploy.indexOf(`- name: ${DEPLOY_STEP}`) < deploy.indexOf('- name: Wait until the public site serves this commit'));
  assert.ok(deploy.indexOf('- name: Wait until the public site serves this commit') < deploy.indexOf('- name: Check the public site'));
  assert.match(deploy, /\n {4}outputs:\n(?: {6}#.*\n)* {6}live: \$\{\{ steps\.live\.outcome == 'success' \}\}\n/);
  assert.match(workflow, /\npermissions:\n {2}contents: read\n/);
  const indexNow = job(workflow, 'indexnow');
  assert.match(indexNow, /\n {4}needs: \[settle, deploy\]\n {4}if: \$\{\{ !cancelled\(\) && needs\.deploy\.outputs\.live == 'true' \}\}\n/);
  assert.match(indexNow, /\n {4}permissions:\n {6}contents: write\n {4}steps:/);
  assert.match(indexNow, /concurrency:\n {6}group: indexnow\n {6}cancel-in-progress: false\n {6}queue: max\n/);
  assert.match(indexNow, /ref: \$\{\{ needs\.settle\.outputs\.commit \}\}/);
  const tell = step(indexNow, 'Tell IndexNow about new and redated pages');
  assert.match(tell, /\n {8}continue-on-error: true\n/);
  assert.match(tell, /run: node scripts\/indexnow\.mjs --since=refs\/indexnow\/submitted "\$DEPLOY_URL"\n/);
});

// The app names its Sentry release after the image's commit; telling Sentry about a deploy is
// optional, and must never fail or precede it.
it('records the deployed commit in Sentry after the deploy, without ever failing it', () => {
  assert.match(read('.github/workflows/ci.yml'), /IMAGE_COMMIT=\$\{\{ github\.sha \}\}/);
  const deploy = job(read('.github/workflows/deploy.yml'), 'deploy');
  const start = deploy.indexOf('- name: Record the release in Sentry');
  assert.ok(start > deploy.indexOf('- name: Check the public site'), 'the release is recorded once the site answers');
  const release = step(deploy, 'Record the release in Sentry');
  assert.match(release, /\n {8}continue-on-error: true\n/);
  assert.match(release, /SENTRY_AUTH_TOKEN: \$\{\{ secrets\.SENTRY_AUTH_TOKEN \}\}/);
  assert.match(release, /if \[ -z "\$SENTRY_AUTH_TOKEN" \] \|\| \[ -z "\$SENTRY_PROJECT" \]; then[^]*?exit 0/);
  for (const command of ['releases new "$COMMIT"', 'releases set-commits "$COMMIT" --auto',
    'deploys new --release "$COMMIT" --env production']) {
    assert.ok(release.includes(command), command);
  }
});
