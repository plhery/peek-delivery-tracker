# Project instructions

- This is an open-source project: files, code comments, commit messages and pull requests are public. What a public source shows may go in them with the source's URL; public tracking numbers belong in the scraper's corpus. Everything from production stays out: users' tracking numbers, postcodes, links, names and email addresses, database rows, logs and secrets. Sentry, Loki and the other debugging tools may receive production data. Fixtures are public or synthetic, and private live-test inputs stay outside the repository.
- When a requested change is done and its checks pass, commit it and push to `main` without asking, large content changes included, and report what went out. Hold back only when the user asks to see it first. No feature branch or pull request unless the user asks for one.
- Before pushing, run the checks that fit the changed areas and confirm that no secrets or unrelated generated files are included.
- A commit that fixes a GitHub issue ends its subject with the issue's number, as in "(#78)", so the issue links to it. One that asks something of a self-hosted server when it upgrades carries an `Upgrade:` trailer ([CONTRIBUTING.md](CONTRIBUTING.md)).
- **Migrations:** apply the one your change needs to production yourself, without asking, and push the code that depends on it only then. Dry-run it in a transaction that is rolled back, then apply it in one transaction, both starting with `set local lock_timeout = '4s';` after `begin`; on a lock failure, run it again a little later. One that must follow its server starts with `-- After its server.`: push first, and apply it once the commit is live ([docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)).
- **A scraper release stopped by the adoption's database gate** needs a migration too, with the gate lines the run's summary gives (one written ahead of the release declares them as well). Apply it, and the next adoption takes the release, or start it with `database_ready=true` ([docs/SCRAPER.md](docs/SCRAPER.md)). Never leave an adoption blocked.
- **Carrier behaviour** (catalog, detection, adapters, status wording, provider order, places) lives in [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper), an exact npm dependency. Change it there and release; import only its published entry points. The app adopts the newest release by itself every 2 hours, 06:07 to 22:07 UTC. For an urgent one, `gh workflow run adopt-scraper.yml` (`-f version=<version>` for an exact one).
- **What a number alone gives is no secret:** what a carrier shows for a tracking number alone, such as the recipient's name, the address and who signed, Peek shows to anyone who looks the number up, with an account or without. What took a postcode, phone digits or a private link stays with the reader who gave it, and never reaches another lookup of the number. A shared link shows its viewers none of these details, and neither do its preview, its picture or a search engine.
- **Use counters:** a change that adds something readers see or use counts, in the same change, how often it is shown and how often it is used, on each platform, with a Grafana panel ([docs/OBSERVABILITY.md](docs/OBSERVABILITY.md)); its report links the panel. Bug, translation and speed fixes need none.
- **iOS tests** run on the one shared simulator, "Lanes shared iPhone 17 Pro Max" on the maintainer's Mac: never create or clone simulators. Add `-parallel-testing-enabled NO` to `xcodebuild test` (`-parallel-testing-worker-count 2` at most), as each parallel worker boots a clone the Mac has no memory for.

## Documentation

- Short, plain and current: how things work now. No dates, verification logs, changelogs, one-off measurements or hedging; Git holds the history.
- Don't copy what a machine-readable source holds: `contracts/openapi.json` (API, carrier catalog), `shared/analytics.json` (events), `shared/locales` (copy), the scraper's catalog and coverage data. No status or field tables in READMEs.
- One topic in one place: routing in `docs/ROUTING.md`, logs, audit, Sentry and metrics in `docs/OBSERVABILITY.md`, carrier adapters and [provider results](https://github.com/plhery/universal-parcel-scraper/blob/main/providers/COVERAGE.md) in the scraper. Link to files rather than section anchors.
- Update the docs in the same commit as the behaviour they describe. A migration's rollout order goes in the commit message, not the docs.

## Guides

The guides and carrier pages (`content/guides/`, `content/carriers/`) are proofread when the user asks, every few weeks; don't raise these points in between. Besides the text, a proofread checks in every language the facts that change with time:

- Christmas posting dates (`christmas-posting-dates`): this year's dates as each carrier publishes them, said so in the opening paragraph.
- Any "not announced yet", "from <date>" or "until <date>" whose date has passed.

A line that holds only until a known day goes in `content/dated.json` with that day and what to do then: `npm run guides` and the script tests fail once the day has passed while the page still says it.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
