# Contributing

Thanks for helping. Keep changes focused and explain the user problem they solve.

**Keep data from production and your own parcels out** of code, tests, screenshots, issue
logs and commit messages. Fixtures use public or synthetic values. Sanitize captures and
diagnostic exports before sharing them publicly. Published tracking numbers and live carrier tests belong to the
scraper; see its [corpus](https://github.com/plhery/universal-parcel-scraper/blob/main/CORPUS.md).

## Setup

```bash
nvm use        # Node 26
npm install
npm run dev    # self-contained demo, no account or database needed
```

The demo's sample parcels live in `shared/delivery-demo.json` in English, with their
translations in `shared/demo-locales/`; the demo writes them in the app's language.

Production mode needs Supabase and the server values in `.env.example`. Never expose a
service-role key through a `NEXT_PUBLIC_` variable.

## While you work

```bash
npm run check             # contract, types, the tests your change touches, lint
npm run check -- --near   # only the tests closest to it
npm run check -- --list   # says what is left to run
```

It leaves out what passed on your machine with the same files, imports, packages and settings, in this worktree or
another ([scripts/checks/inputs.mjs](scripts/checks/inputs.mjs) says how it tells), so the first run checks everything.
`npm run lint` leaves files out the same way; `npm test` never does. What they know stands in `.git/checks/`, which can
be deleted at any time.

## Before opening a pull request

```bash
npm run lint -- --all
npm run typecheck
npm run test:scripts
npm run test:contract
npm run test:coverage
npm run test:coverage:server
npm run test:e2e        # first time: npx playwright install chromium
npm run build
npm run test:pwa
```

The browser tests use the fictional demo data at desktop and mobile sizes.

For an Android change, run `./gradlew :core:test :app:verifyRoborazziDebug :app:lintDebug :app:assembleDebug`
in `android/` ([android/README.md](android/README.md)). The screenshots match only on a Mac with Apple silicon;
elsewhere, run `:app:testDebugUnitTest` instead of `:app:verifyRoborazziDebug` and leave the screenshots to CI.

- **Database changes** are new, append-only migrations, with assertions in
  `supabase/tests/assertions.sql`.
- **API changes** start in `contracts/openapi.json`; regenerate the types from it.
- **A tweak a few readers want** (one more detail on a card, say) goes in Settings > Preferences >
  Advanced as a switch, off until switched on: see [docs/ADVANCED.md](docs/ADVANCED.md).
- **Carriers** live in [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper):
  fix an adapter or [add a carrier](https://github.com/plhery/universal-parcel-scraper/blob/main/CONTRIBUTING.md)
  there. The app [adopts its releases](docs/SCRAPER.md) by itself, and the maintainers write
  the migration a new carrier id or input needs, so a carrier needs no pull request here.
  Never edit the generated carrier catalog in the contract by hand.
- **Shops** for Import from shops are rules, data in `shared/shop-import/`, written from the
  real pages of an account signed in to the shop, usually with an AI agent: see
  [docs/SHOPS.md](docs/SHOPS.md) for how, and for the open tasks.
- **Privacy notice**: edit `PRIVACY.md`, then run `npm run privacy`. It writes
  `public/privacy.html`, the page both apps open.
- **Terms of use**: edit `TERMS.md`, then run `npm run terms`. It writes `public/terms.html`.
- **Help page**: edit `SUPPORT.md`, then run `npm run support`. It writes
  `public/support.html`.
- **Accessibility page**: edit `ACCESSIBILITY.md`, then run `npm run accessibility`.
  It writes `public/accessibility.html`.
- Keep commits small enough to review on their own.
- A commit that asks something of a self-hosted server when it upgrades (a setting to add,
  rename or change, a step to take by hand) says what in an `Upgrade:` trailer, one per step.
  The weekly server release lists them first, with the new migrations and the settings
  `.env.example` gained or lost ([scripts/release-notes.mjs](scripts/release-notes.mjs)).

By contributing, you agree that your contribution is licensed under the GNU
Affero General Public License, version 3 only, with the additional term in
[NOTICE](NOTICE), as the rest of the code is. You also give Paul-Louis Hery a
perpetual, worldwide, non-exclusive, royalty-free and irrevocable license to
use, change and distribute your contribution under other terms too, so that
Peek's iPhone and Android apps can still go out on the App Store and Google
Play: those stores' terms clash with GPL-family licenses for code that anyone
but the copyright holder wrote. You keep the copyright of your contribution. If
you can't agree to this, open an issue rather than a pull request.
