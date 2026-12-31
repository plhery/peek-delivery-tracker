# Shops

Import from shops reads a reader's orders on a shop's own pages, in the iPhone and Android
apps, signed in on the phone. This page is for adding a shop or fixing one. How a read works
is in [ARCHITECTURE.md](ARCHITECTURE.md), under Import from shops.

Only someone signed in to the shop can see the pages a rule is written for, so most of this
work is done by a contributor with an account and an AI agent (Claude Code, Codex, ChatGPT,
or any agent that can read files and run commands) that looks at the real pages and writes the
rules. Give the agent this page and the task, for example: "Follow docs/SHOPS.md to finish
Shein (issue #96) on fr.shein.com; I'm signed in with a shipped order."

## What a shop is made of

- `shared/shop-import/<shop>.json`, its **rules**: data, never code. `paths` say which page
  is the sign-in, a check, the orders, a Track page and the page a parcel is shared from
  (`share`; the Track page's path where the shop has none), each of which the apps need to
  list the shop; `sites` list each country's site and its hosts, with every one its sign-in
  goes through (eBay asks for a code or offers a passkey on `accounts.ebay.fr` after the
  password), as the apps open no page off them but a window for Google's, Facebook's and
  Apple's sign-ins, which need no host here (it may pass through the shop's other domains in
  `trust.json`); `read` says where an order's number, day,
  items, stage and packages are, and on a Track page the tracking number, carrier and
  updates. A page built from JSON one of its
  scripts assigns is read from that JSON (`read.orders.state`, `read.track.state`), by JSON
  paths where `*` is each item of a list and `-1` its last. Where the orders page's JSON
  gives a package's number, carrier and stage, take them from there: the apps then open no
  Track page for it. `read.orders.next` (a link) or `read.orders.more` (a token in the page's
  state) gives the next orders page; `read.track.share` says how the Track page's Share
  button asks the shop for a share link, for a shop whose share links Peek's server follows;
  `read.orders.share` says it for the packages the orders page lists with their numbers, and
  goes with `shareCarrier`, the carrier that follows them by the link.
  `"computer": true` opens the shop as a computer's browser at a phone's width, for a shop
  whose phone pages can't be read (AliExpress sends a phone to an orders page that names no
  order; Shein's phone pages have no `gbRawData`). Compare with the other shops' files:
  [reader.js](../shared/shop-import/reader.js) says what each field does.
- [reader.js](../shared/shop-import/reader.js), the only **code**, ships inside the apps.
  Change it only when no rule can say what a page needs, and keep every other shop's tests
  passing.
- [trust.json](../shared/shop-import/trust.json): each shop's domains and the keys its rules
  are signed with. The apps drop any host outside these domains, so a new domain reaches
  readers only with the next app release.
- `shared/shop-import/fixtures/<shop>/`: pages **written by hand** with made-up orders, which
  [shopImportReader.test.ts](../src/lib/shopImportReader.test.ts) reads.
- [rules.ts](../src/server/shopImport/rules.ts) lists the shops the server serves
  (`SHOP_RULES`) and checks each file's shape.

A site can be served on before anyone checked it on a real account: readers' reads and the
pages they send show what is left to fix. One that would mislead readers is served off with
the reason `unchecked`, which the apps don't offer, until a pull request checks it and turns it
on (`"enabled": true` on the site and on the shop).

## What to work on

The open tasks are the issues labelled
[shop import](https://github.com/plhery/peek-delivery-tracker/issues?q=is%3Aopen+label%3A%22shop+import%22):
finishing a shop, reading a page it doesn't read yet, a site that changed.
For another shop, open one first with the shop and its countries, so two people don't write
the same rules.

## Working on a shop with an agent

1. **Sign in to the shop in your own browser.** The apps open the site a phone gets, so make
   the window phone-sized with a phone's user agent (the browser's device toolbar does both);
   for a shop with `"computer": true`, phone-sized with the computer's own user agent.
   The iPad app gets the computer's site.
2. **Get the page to the agent.** An agent with a browser tool reads the page in your
   browser. Otherwise, save it yourself: in the developer tools, right-click `<html>` in
   Elements, Copy outer HTML, and paste it into a file **outside the repository**. Save the
   page once it has finished loading: the apps read it then, or as it stands after 8 seconds,
   not the HTML first served.
3. **Run the reader on it** with the shop's rules, or a draft of them:

   ```bash
   node scripts/shop-page.mjs ~/shop-pages/orders.html --url 'https://m.shein.com/fr/user/orders/list' --shop shein
   node scripts/shop-page.mjs ~/shop-pages/orders.html --url '…' --rules ~/shop-pages/draft.json
   ```

   It prints what the apps would read: the page's kind, whether the reader understood it,
   and the orders, packages or parcel it found. An answer that didn't understand its page
   carries a census of how the page is built.
4. **Change the rules until the answer is right**, for each kind of order the shop shows
   (not shipped yet, on its way, delivered, cancelled) and in another display language, and
   for an account with no order: the apps' sign-in connects a site once the reader
   understands its orders page, and waits 30 seconds for one it doesn't.
5. **Write a fixture.** `--sample ~/shop-pages/sample.html` writes the page masked: every
   letter turned into x and every digit into 0, pictures and plain scripts left out, the
   state the rules read from a script kept with its values masked. Keep only what the rules
   read, put back made-up values (an order number that fits `orderPattern`, days, item names),
   start it with a comment saying it was written by hand, and save it in
   `shared/shop-import/fixtures/<shop>/`. Then add a test to
   [shopImportReader.test.ts](../src/lib/shopImportReader.test.ts).
6. **Run the checks**:

   ```bash
   npx vitest run src/lib/shopImportReader.test.ts
   npx vitest run --config vitest.server.config.ts src/server/shopImport src/server/shopImportRoutes.test.ts
   npm run typecheck
   npm run lint
   ```

   One test fails until the rules are signed: "isn't signed with a key in trust.json". That
   one is for the maintainers.
7. **Open a pull request** that says which sites and display languages you checked, with
   which kinds of order, and what is left unchecked. The maintainers sign the rules
   (`npm run shop-rules:sign`, with a key that is never in the repository) and release the
   apps when a domain was added.

The agent only reads and navigates: it doesn't place, cancel or return an order, change the
account or answer the shop's checks for you.

## What stays out of the repository

Your pages, before they are masked; screenshots of your orders; and any order number,
tracking number, name, address, email or link from your account, in code, fixtures, tests,
commit messages, pull requests and issues. A masked sample still holds the page's layout and
the names its markup uses, nothing of yours: read it before you commit it.

## Without writing code

When a page doesn't read in the app, the app offers to send it, masked ("Something
missing? Send the page to Peek"). Send it, then open a
[shop import issue](https://github.com/plhery/peek-delivery-tracker/issues/new?template=shop_import.yml)
that says which shop, site and page, and what was missing.
