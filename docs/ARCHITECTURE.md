# Architecture

A Next.js app (web, PWA and API) plus a native SwiftUI iPhone app. Supabase Auth
identifies users, Postgres row-level security (RLS) isolates their parcels, and a
background worker in the same Node process refreshes carriers.

```text
Browser/PWA + iPhone app <---- email OTP / OAuth ----> Supabase Auth
          |
          | Bearer access token
          v
Next.js route handlers --- user token ---> PostgREST + Postgres RLS
          |
          +--- service role ---> background sync writes
          +--------------------> universal-parcel-scraper
          +--------------------> Web Push + APNs
          +--------------------> SMTP (delivery email)
          ^
          +--- signed POST <--- Cloudflare Email Worker <--- forwarded shipping email
          +--- MCP + OAuth <--- assistants (Claude, ChatGPT, Gemini…)
```

## Where things live

| Path | What |
| --- | --- |
| `app/` | App Router pages, route handlers, manifest, service worker, offline page |
| `proxy.ts` | Per-request CSP nonce and security headers; redirects pages from a host the site has left; tells a language address, a guide and a carrier's page its language |
| `src/` | React client (`components/`, `store/`, `auth/`, `i18n.tsx`) |
| `src/peek/` | The landing and the parcel page for visitors: the field, parcel link client, this device's parcels, keeping a parcel after sign-in; `landing/` holds the sections below the field |
| `src/server/` | API helpers, auth, sync worker, routing, push, email, observability |
| `universal-parcel-scraper` (npm dependency) | Every carrier: catalog, detection, adapters, universal providers ([README](https://github.com/plhery/universal-parcel-scraper/blob/main/README.md), [boundary](SCRAPER.md)) |
| `shared/` | Translations, tracking message map, analytics catalog and postcode examples, shared by web and iOS |
| `content/guides/` | The guides' text, one Markdown file per language ([README](../content/guides/README.md)); `src/guides/` draws them |
| `content/carriers/` | The carriers' pages, one Markdown file per language a carrier is written in ([README](../content/carriers/README.md)); `src/carriers/` draws them with the guides' parts |
| `contracts/` | OpenAPI contract (source of TypeScript and Swift types) and cross-platform fixtures |
| `supabase/` | Append-only migrations and SQL assertions for RLS |
| `ios/` | SwiftUI app, Share extension, widgets ([README](../ios/README.md)) |
| `ops/` | Sentry and Grafana dashboards, Grafana alert rules |
| `scripts/` | Code generation, the service worker's build, validation and smoke tests |

Key server modules:

- `auth.ts` validates the bearer token with Auth and builds a PostgREST client carrying
  the user's JWT. It keeps Auth's answer until the token expires, a minute at most, and
  asks again behind a request that finds it half a minute old.
  `api.ts` adds logging, per-account rate limits and the checks on requests without
  sign-in.
- `publicParcels.ts` decides what a parcel link shows, to a gift's viewer too, hashes owner
  keys and keys the daily lookup counters. The routes under `/api/public` are the only ones
  without sign-in that write.
- `parcelOrders.ts` keeps an account's orders without a tracking number yet
  (`public.parcel_orders`, read by the server alone): a name and a note, and the shop, the day it was ordered and
  its stage (ordered, preparing, shipped, out for delivery, delivered, cancelled) when an app's import or an assistant
  gives them. An order is not a parcel,
  so nothing that reads parcels sees it: it is never checked, counted, announced, shared or
  exported with them, the apps read it from `/api/orders` alone, and an assistant's
  `list_parcels` lists it apart, as `orders`. It counts in the account's 500 parcels in all, not among
  the 100 on their way.
  It is archived, restored and deleted as a parcel is (`/api/orders/{id}/archive`, `/restore`, `DELETE`); an
  archived one (`archived_at`) leaves `/api/orders` unless `include=archived` asks for it. The list's search and
  filters take the orders and the waits for a shop with the parcels, on the web and in the apps
  (`src/lib/orderView.ts`): a search looks in the name, note, shop and the shop's number; Active, Delivered and
  Archived go by the order's stage; a carrier, "Arriving today" and "Needs attention" leave none. Its number, added at `/api/orders/{id}/number`, goes through Add's
  own steps (`accountAdd.ts`): the parcel takes the order's place with its name and note. A number the account
  follows already gives the order to that parcel (`join_account_order`): its note goes below the parcel's own, its
  name, shop and shop's link only where the parcel has none, and the order stays when the two notes don't fit in one. Any other
  refused number keeps the order. A Peek token reaches the same routes (`assistants/tokenRoute.ts`),
  and an assistant keeps and numbers orders with `keep_order` and `add_order_number`; their
  numbers go through the step email uses (`addParcelsFromText` with `order`), which gives an
  order's place only to the number of a text that names one.
  An order may carry the shop's own number for it (`shop_order`, such as Amazon's `402-…`; a digit and at least four
  letters or digits): Import from shops sends it, and an assistant gives it to `keep_order` as `orderNumber`. Keeping
  an order under a number the account keeps already for that shop (or for none), written with or without its dashes
  and spaces, answers that order instead, with the shop, day and stage it lacked filled in (`keep_account_order`,
  under the account's lock), so an import and an assistant reading the same order keep it once.
  `parcel_order_total` counts orders kept, matched, numbered and joined by where they came from.
- A parcel or an order names the shop it was bought from (`shop_name`, served as `from_shop`; `src/lib/shops.ts`):
  any name, a known shop's (Amazon, Temu, AliExpress, Shein, eBay, Vinted) in its own spelling and with its id.
  Import from shops names it, an assistant gives it to `add_parcels` and `keep_order` and changes it with `update_order`, an email from a
  known shop's site, or a carrier's that names one, marks the parcels it adds, and a numbered order passes it on. A
  shop in `src/brand/platforms.json` draws its orders in its colours and truck (Amazon as Amazon Logistics), another
  neutral, and a parcel's card says "From {shop}" under its name unless the name says it.
- `background.ts` runs the scheduler. `public.sync_jobs` is the durable, deduplicated
  queue, and workers claim jobs with leases, so deploys, crashes and replicas never lose
  or double-run work. This is the only code path with cross-account access. An idle
  worker asks for a job less often, down to every 10 s; a job its own process queues
  wakes it at once, so only a job another container queued or handed back can wait. Each
  server runs three: one takes every job, the other two only readers' checks, beside the
  scheduled run ([ROUTING.md](ROUTING.md)), and `checkHolds.ts` keeps what the checks
  under way hold across them.
- `trackingSync.ts` runs one refresh through the adapter registry;
  `trackingRouting.ts` decides which source to ask ([ROUTING.md](ROUTING.md)), and
  `sharedLookups.ts` lets the copies of a number in one scheduled run share their lookups,
  and a reader's check of a number another check is asking about take that check's answers.
  A check claims the parcel, asks, then writes what it found, each in one call
  (`apply_tracking_sync`) against the parcel it read: its tracking generation, which a
  change of carrier, number or inputs renews, and its sync revision, which each applied
  write moves on, the check's own too. Two jobs' leases let two checks of a parcel overlap,
  as two servers' do during a deploy. Of two that read one revision, the second to claim
  stops before asking anyone; one whose result another check's write overtook stores only
  the scans new to the parcel it read, in no minute the parcel already holds, and leaves
  the rest, its deletions included, to the newer write.
- `eventPlaces.ts` serves a parcel's timeline (see [Data lifecycle](#data-lifecycle))
  and uses the scraper's place resolver to put each scan on the map,
  when the API returns a parcel, telling it the parcel's destination and carriers ([README](https://github.com/plhery/universal-parcel-scraper/blob/main/places/README.md)).
  It also passes each scan's stage and time, so paperwork filed where the parcel is not,
  such as a customs clearance at the destination's office while the parcel is still
  abroad, gets no place. The timeline keeps the scan's text, and the map skips it. An earlier
  carrier's copy served under another carrier's scan (`relay_of`) goes in that scan's stage, so a
  copy of a pre-advice stored in transit stays off the map as the pre-advice does.
  A carrier's scan whose text names no place the resolver finds, such as its own office,
  and that has no point, is placed where a provider's copy of it the timeline leaves out
  says ([providerCopies.ts](../src/server/providerCopies.ts)): a copy of that scan alone,
  at its minute first, then the nearest, in a country the parcel is going to, its carriers
  deliver in or its other scans show. The scan keeps its own text and every other scan its place.
  An end of the journey that no scan names is served as a country, on scans that say nothing of
  where they were, so the map draws a line: China as the start, for a forwarder that collects
  every parcel there, and the destination country as the end, from the parcel's arrival in it,
  wherever its start is ([countryLine.ts](../src/server/countryLine.ts)). The scans' words and
  place text stay the carrier's, and a wrapped gift's page gets no line. What follows a scan's
  place has these countries too: the passport's stamps, the way on to the usual town
  (`usual_place`) and the map in an email or a link's preview. Nothing reads a clock from them (`drawnEnd`). A parcel delivered
  before the line was added (`LINE_SINCE`) gets none, or its reader would be told of a new country
  in the passport weeks later.
  A parcel's wait at a pickup point, and its collection there, is placed in the town of the point's
  address ([pickupPlace.ts](../src/server/pickupPlace.ts)), when that town is certain: such scans often name
  the depot the parcel left, or the country alone. The point is looked for in the country the parcel is sent to; where
  that isn't known, in each country its scans and carriers show, and only one may have such a town. A scan keeps its place
  when it names a quarter of the point's town, another town than the wait's scans, as a delivery to a door does, or
  another country. Every scan keeps its place once the parcel left the point uncollected, or was
  delivered in the town it came from by a wait that names none. Whoever isn't shown the point, a wrapped gift's viewer,
  gets the scans' own places.
  A delivery whose scan names no town is served in the town of the parcel's last round, missed attempt
  or wait at a pickup point ([deliveryTown.ts](../src/server/deliveryTown.ts)), so the map ends there and
  not in the middle of the country; after depots alone it still ends in the country. On the owner's own
  routes the town of the address the carrier gives comes first, and does after depots alone too, unless
  the parcel waited at a pickup point or its scans say it went elsewhere. A link's page, a friend's copy of the
  passport and an email never have that town: the delivery is served in its country there, so every
  copy of the passport counts the same. The apps' widgets write the town under the delivery, and a preview reads
  the delivery's hour on its clock.
  The server keeps the timelines it served last, by the stored row's content, and works one out
  again when anything of the row changed. What reads the clock, an outage or Peek AI goes in
  `withEventPlaces`, at every request, never in `readTimeline`.
  Lines between recorded stops are solid; approximate areas have dotted markers.
  On the web the route is drawn as one stroke, from its first place to the parcel's, and
  the way still to go shows once the stroke has arrived. The way still to go leads to the
  town of the pickup point the carrier names for the parcel, else to the one the parcel is
  addressed to, when the resolver finds it
  in the country the parcel is going to (`destination_place`, [destinationPlace.ts](../src/server/destinationPlace.ts),
  served to the owner alone while the parcel is on its way), else, once its newest placed
  scan is in the country of the town where the account's parcels are usually delivered, to
  that town (`usual_place`, [usualPlace.ts](../src/server/usualPlace.ts)), else to the
  destination country, and ends once the newest scan is within 15 km of the town or in the country.
  A delivery ends it where it was placed, whatever country the parcel was said to go to, and a returned
  parcel heads for none of them.
  The usual town comes from the account's own delivered parcels: of its newest ten deliveries
  placed in a town by a last-mile scan, at least two, the town more than half of them lie
  within 50 km of. A parcel takes it while it is on its way, going to that country if the
  carrier names one, more than 15 km from the town, with no town in its address and no pickup
  point. It is worked out on each read and never stored, nor guessed from the reader's network
  or clock: the list works it out from the parcels it serves with the archived ones, and a
  route that serves one parcel reads the account's newest 50 delivered parcels, only when that
  parcel could take it. Only the account's own parcel routes serve it. The apps draw the way
  to it dotted and fainter than the way to an addressed town, to a dashed ring named "Near
  Lyon", and the summary says "Usually delivered near Lyon, about 120 km to go".
  The summary gives the distance left from the last stop until newer scans with no place
  have likely taken the parcel on: a day after one that moves it on, at once after a
  customs scan. Labels, notices and information received leave it at the stop.
  A card frames places a town or two apart as it frames a single place, and the opened
  map comes no closer than about 70 km across. Places too close to tell apart in a frame
  share one dot, the parcel's or else the first place's, and the route runs to it.
  The opened map shows more as it closes in: rivers, lakes, built-up areas, main roads
  and towns, from tiles the site serves itself (`public/atlas`, built by
  [`build-detail.mjs`](../src/components/map/build-detail.mjs)). The iPhone app ships the
  same tiles in one file, so no map service is asked on either.
- `push.ts` sends Web Push, APNs and FCM alerts and UnifiedPush messages to the parcel
  owner's devices, or leaves them in the Android app's inbox, and the
  same to the alerts of the parcel's links. Each batch of new scans
  announces its newest one in a stage, and only when it is the parcel's newest scan in a
  stage: history a carrier change backfills, or a scan reported late, is recorded as
  handled without an alert. It tells the step the parcel's page is at: a step behind that
  one, a label made after the parcel moved on and a delivery straight after another are
  recorded the same way, an acceptance of a parcel on its way is told as on its way, and a
  scan that carries a returned parcel back as its trip back. Hours of arrival that are over
  are left out.
  What the parcel already showed when it joined the account is no news either: a scan from before
  that moment, stored by the check that runs as it is added or more than a day older than
  it. A first history that arrives later, from the hours before the add, is announced.
  A batch whose newest scan is more than a day old is stored and shown without an alert.
  The queues of browsers and apps hold the scans stored in the last two days, so one still
  unsent by then goes without an alert.
  A dispatch reads each queue once, then looks again just before each send: a browser, phone
  or link alert that was signed out, turned off or given another address meanwhile is passed over.
  UnifiedPush addresses are on hosts the phones chose, so they come after the other channels'
  and get five seconds of a dispatch; what is left waits for the next one.
  A stored scan the carrier later restages, in place, into a delivery or a pickup
  readiness is announced again by the same rules, once, when it is from the last day and
  the parcel had shown that stage neither as its own nor in another scan.
  A handoff's relay copy that reaches the parcel after the scan it repeats is never the one
  announced, nor is an earlier carrier's scan that reaches it after a later one
  ([ROUTING.md](ROUTING.md#handoffs-two-carriers)), nor any source's scan stored after a
  newer scan of that source (a carrier publishing a scan late), unless it tells a problem
  the newer one doesn't, nor a universal provider's copy the
  timeline leaves out: of a parcel with a confirmed carrier that holds a provider's row,
  its rows are read once to find them (`src/server/providerCopies.ts`), nor the carrier's
  row of a scan such a copy told before in its stage, nor a delivery told with its hour once
  another source told it by that day alone, nor
  a provider's row the timeline shows as one step with another provider's row of the scan
  stored before it (`providerTwins`). A scheduled run sends a
  parcel's notifications right after its check, without waiting for the parcels after it.
  A check that stored no news, the run's or a reader's, sends none: what waits, such as a
  notice held for quiet hours, goes with the next check that did, or at the run's end.
  News stored while another check is still merging its account's parcels goes when the last
  of them has merged, whether that one stored news or not.
  One server dispatches at a time, under a lease ([DEPLOYMENT.md](DEPLOYMENT.md)).
  A check that stores news first merges the parcel with another leg of its shipment, or
  with the same parcel under another number, in the same account ([ROUTING.md](ROUTING.md)),
  so the merged parcel announces a scan once.
- The Android app without Google's services names itself by an installation token (32
  random bytes) in place of an FCM token, and gets the same data FCM would carry. With a
  UnifiedPush distributor it registers the distributor's endpoint and keys, and each notice
  goes as a Web Push message of that data in JSON (aes128gcm, signed with the VAPID key),
  kept a day at high urgency and replaced by a later one with the same Topic, a hash of
  the collapse key. A distributor may refuse each send for hours, as ntfy does with 507
  while the phone's app is not connected, so a device whose send failed waits before the
  next: a minute, twice as long after each failure in a row, up to a quarter of an hour.
  The device keeps the failures and the wait (`retry_failures`, `retry_at`), so a server just
  deployed waits and counts on as the last one did; a device registered again starts over.
  Its notices stay pending until one goes through or they are a day old. Once five sends in a
  row failed and its oldest notice has waited half a day, a distributor's refusal puts the
  device away, until the app registers again at its next launch; a host that doesn't answer
  puts none away, and its phones are asked last. Without a distributor, or with one whose endpoint is not
  HTTPS on a public host, the notices wait in its inbox, which the app empties
  about every quarter of an hour (`/api/public/push/inbox`): a later notice about the same
  thing replaces the waiting one, and none is kept more than a day, nor the reminder of a last
  day to collect once that day has begun. A phone that switches
  between the two keeps its registration and its link alerts.
  A phone that signed out while the server could not be reached takes itself off that account's
  notifications later without a sign-in, by its token alone (`DELETE /api/public/push/devices`).
  A browser whose sign-in expired, or was replaced by another account's, does so by its
  subscription's address (`DELETE /api/public/push/subscriptions`, `src/lib/pushAccounts.ts`),
  and tries again on its next page when the server can't be reached. Signing in
  to the account again there brings them back, also on the page where an assistant asks to connect
  (`src/lib/accountPush.ts`).
  A browser or phone taken off an account's notifications, or registered by another account,
  keeps its link alerts, except those it had turned on for parcels that are in the first account
  since. In a browser that never had the
  account's notifications, those go on after its sign-in expired, until another account signs in.
  In the apps, signing out or deleting the account also takes that account's notifications off
  the phone. Those of the parcels it follows without an account stay, and a session that ends on
  its own leaves them all.
- `email/` tells an account by email that a parcel is ready for pickup, that its last day to collect is tomorrow or that it was delivered,
  when the account asked for it. The database hands each parcel out once per stage (`claim_delivery_emails`),
  `deliveryEmails.ts` writes the email and sends it through any SMTP service, and
  `unsubscribe.ts` signs the link that switches it off. The email says the shop a parcel
  came from as the app's card does, "From <shop>" under its name unless the name says it,
  and calls a parcel without a name by its shop. A run claims one email at a time,
  up to 20, so a server killed mid-run leaves only the email it was sending claimed, and
  that one is not sent again.
- `assistants/` is the OAuth server and the MCP endpoint that connect assistants to an
  account (see Trust boundaries).
- `shopApi/` is the tracking API for shops: its keys, parcels, checks and calls to shops' servers
  ([SHOP_API.md](SHOP_API.md)).
- `observability.ts` and `trackingAudit.ts` link Sentry and logs to the private audit
  tables ([OBSERVABILITY.md](OBSERVABILITY.md)).
- `siteSettings.ts` reads what a deployment says about itself, its name, its apps, its
  source, its author links and its documents ([DEPLOYMENT.md](DEPLOYMENT.md)), from the
  environment at each request; `guideSettings.ts` does the same for the guides. The root
  layout hands the pages what they need through `SiteProvider`
  ([`SiteContext.tsx`](../src/SiteContext.tsx)), so nothing of it is built into the
  scripts, and the proxy answers an address that is off with the 404 page.

## Trust boundaries

- **Secrets**: the service-role key, VAPID private key, APNs `.p8` and SMTP password stay
  on the server. The Supabase URL and publishable key are public by design.
- **Ownership**: every private request needs a valid Supabase token. Reads go through
  PostgREST with that token, so RLS is the final check. Writes use owner-bound database
  functions that re-validate, enforce quotas and can't target another account.
- **Service role**: used only for scheduled carrier work, adding a parcel to an account
  once its daily allowance is charged, the record of when an account's apps last read its
  parcels, push delivery, the delivery email, adding parcels by email, connected
  assistants, account deletion,
  parcels followed without an account and what a parcel link shows. It never reaches the
  browser.
- **Parcel links**: a parcel followed without an account has no owner and is reached
  through `/p/<id>`. The id (12 symbols, about 70 bits) is the capability to read it.
  - The device that made the lookup also gets an owner key, once; the database keeps its
    SHA-256. With the key (`X-Parcel-Key`) the caller sees the full tracking number, may
    change its carrier on the same link, forget the parcel, and keep it after signing in.
  - A parcel to keep, or a text to add, that a visitor asked for before signing in goes only to the
    account of the sign-in begun for it in that tab ([`signInWish.ts`](../src/lib/signInWish.ts)),
    and signing out drops it. Any other account is asked "Bring these parcels too?" about the parcel,
    and does not see the text.
  - A lookup a guest's app imported from a shop (Import from shops) is a parcel of its own,
    filed under the shop's site, which no other lookup of the number joins and which moves to
    no other lookup's parcel when its carrier changes. Only the owner key posts the phone's
    readings to it and only the owner sees its site (`shop`); a viewer reads the readings as
    scans, masked as any are. Kept after signing in, the parcel goes into the account as it
    is, with its site and readings.
  - Anyone else with the link is a viewer: the number is masked to its last characters, and
    the answer is built from an allow-list. The name, private tracking link, routing state
    and internal ids never leave the server, for either role, and a postcode
    never reaches a viewer. The owner key reads the postcode the parcel holds, which its owner
    typed or their device keeps, whether the carrier refused it, and a tracking service's ask
    for one (`postcode`, `providerInputNeeded`). It also reads who the carrier says the parcel
    is for and, once it is delivered, who took it and where it was addressed to, as an account
    does; an answer without the key doesn't say that there is more. A viewer who
    isn't shown the number reads the parcel's numbers masked the same way in the carrier's
    words too, spaced, dashed or inside a web address: its own, the others its carrier data
    keeps, and those the words name after "tracking no", "waybill" or "AWB" or as a web
    address's parameter, in any of the parcel's scans, steps or worded fields
    (`hiddenNumbers.ts`); a link's alerts mask the scan's place alike. A number needs six
    characters and a digit to count. A viewer reads no signatory, recipient, courier, address,
    delivery note, collection code, PIN or door number either: every delivery reads "Delivered",
    since carriers word it with who took the parcel, and a delivered parcel has no status line.
    The scan that hands a returned parcel back to its sender, worded the same way, has no words
    either; one that says why it went back, or moves it on its way, keeps them.
    Another scan that names one keeps its time and stage without its words, so the page names it
    by its stage; a notice in no stage, another scan's copy, a place and a status line that name
    one are left out. A text names one when the scraper's `hasPrivateDeliveryDetails` matches it
    or it holds, in whole words, one of the details the parcel's carrier data holds
    (`PRIVATE_CARRIER_DATA` in `privateDetails.ts`; of an address, its street). A later answer
    can leave that detail out, as with another courier, so a check marks the scans whose words
    or place hold one while it is known (`private_words` and `private_place` in the row's
    `raw_data`, true and never the detail): not for an address, which can be a town alone, nor
    for a signatory before the parcel is handed over, which can be an ordinary word. The database
    keeps the marks when the row is written again or joins another parcel's, a viewer and an
    assistant read neither those words nor a copy of them, and the owner's answer leaves the
    marks out. A scan's words lose a phone number, as a courier's, and an e-mail address,
    except one a carrier asks its reader to write to: a mailbox named after its work
    (`support`, `cs`) at the domain of a page in the carrier catalog. A link that opens the parcel for whoever
    holds it reads "…" (`privateAddress` in `src/lib/credentials.ts`).
    A place loses a postcode that leads to a street, as Britain's do, and names its town instead.
    Nor does a viewer get the town the parcel is addressed to that the owner's map heads for,
    or the town the owner's parcels are usually delivered to; emails draw neither.
    A viewer's delivery alert names no place, and another alert no place that names one or is
    marked (with none when these can't be read). The owner reads them as the carrier wrote them. A viewer's carrier link opens the carrier's page for typing a number in (the
    catalog's `trackingSearchUrl`), or is left out when the carrier has none.
  - A parcel registered, accepted or in transit with no new scan for four days, or out for delivery
    on a day that has ended where its scan was (for a scan placed only by its country, where the parcel last showed in
    a town there; for one with no place, the destination's clock when the carrier delivering it doesn't serve that
    country), else on the clock of the carrier delivering it (the server serves that
    day's end as `delivery_round_ends_at`, `src/server/deliveryRound.ts`; the next day's when a town's or a region's
    clock read 19:00 or later at that scan, since a van loaded in the evening goes out the next morning;
    three days later for a China Post round,
    whose relay leaves out the destination post's attempts, while the apps' widgets stop treating
    it as out for delivery at the day's own end, `delivery_round_over_at`), is flagged with the day of its latest scan ("No tracking update since Mon 12 Oct"),
    or, still out for delivery, as "No delivery recorded yet", links
    the help page of the carrier that has it, else of the one it is filed under (the catalog's
    `helpUrl`; no link when neither has one), and says so when that carrier's tracking leaves
    out the destination country (`hidesDestinationLeg`). After three weeks the note says to ask
    the seller if it hasn't arrived. A parcel still out for delivery gets no reasons, only that
    help page as a line of its own ("Questions? Contact … support."), and no note without one. A
    label alone gets no such note: the card says the sender still has the parcel, or nothing when
    its carrier wrote the rest of its timeline ahead. An account's parcel and the iPhone and
    Android apps show the same, and their parcel page's ••• menu, like a link's page's, leads to the same help page
    ("Contact … support") whenever there is one. From that same moment the web's status names the round's day
    ("Out for delivery yesterday", "Out for delivery on Fri 4 Dec"), in its previews and tab titles too, and the
    parcel's page says "No delivery recorded yet" in place of when the parcel was expected; the apps still say "Out
    for delivery".
  - Opening a lookup's link queues a check once its cadence has come round, and the answer
    says so (`checkQueued`): the page reads again after 1 s, then more slowly up to 10 s, for
    3 minutes at most, so the check's result shows as it lands rather than 30 s later. The iPhone
    and Android apps' link sheets do the same, also until the parcel's first check lands, and so
    do the lists of the parcels they follow without an account; an app away from the screen reads
    nothing until it is back.
    The owner's refresh (`refresh=true`, with the owner key) queues one before it is due, at
    most every 2 minutes, whatever the carrier, and up to 10 times a minute per client.
    The Android app's list without an account asks for it from a parcel's page, and reads a
    parcel whose check is on its way again soon, until the check lands or a minute has passed.
    The iPhone app's does the same from a parcel's page and from the list's refresh, which waits
    for the checks as an account's refresh does, and so does the web's list of the device's parcels
    from its refresh button and a pull (`refreshDeviceParcelsNow`); a link someone shared is read as it stands.
  - `parcel_links` and the lookup counters are service-role only. An unknown, forgotten,
    expired or malformed link and a wrong key all get the same answer: a 404 with the
    service's JSON error. The web app and the iPhone and Android apps forget a parcel, or
    say its link leads nowhere, on that answer alone; any other 404, such as the proxy's
    text while the server restarts, is the server failing, and the device keeps the parcel.
  - Keeping a parcel runs under the user's own token: the database checks the key, the
    quotas and the duplicate, and gives a viewer's copy none of what the sharer entered.
  - Link ids and keys stay out of request logs, metric labels, analytics and error reports.
    The pages send `Referrer-Policy: no-referrer` and are never cached by the service worker.
  - The browser keeps the links it looked up or opened in `localStorage`, with their owner
    key, the name given on the device and the last answer. The name is never sent to the
    public routes; it becomes the parcel's label only when the parcel is kept in an account,
    or when the account had the parcel already without one.
    The shop the device keeps for the parcel goes with the claim the same way: the
    account's parcel names it, kept then or already there, unless it names a shop of its own.
    "Forget it now" deletes the link on the server and the device's copy; keeping a parcel
    in an account drops the device's copy too. Once the service forgets a lookup the browser,
    or the iPhone or Android app, made (30 days after delivery, or 90 days without news), its
    copy stays, marked no longer updated, without its key or link notes, and is never read
    again; a new lookup of the same number replaces it. A copy of a link someone shared goes,
    since the 404 doesn't say why it ended.
  - A guest's private note on a parcel it looked up or keeps stays beside the link in
    `localStorage`, and its photos and PDFs in the browser's IndexedDB (`peek-parcel-files`,
    `src/peek/noteFiles.ts`), at most 200 MB for the device. Keeping the parcel in an account
    sends the note with the claim, then uploads each file to the account's parcel; a file goes
    from the device once uploaded, or once the server says it never will (the parcel has gone,
    or its size or type is refused). One the account has no room for waits a day before it is
    offered again, then two, four, eight and sixteen, and leaves the device at the sixth
    refusal; any other failure, the next signed-in visit. A file waits for the account that
    kept its parcel: another account signed in on the device leaves it alone. Words typed in
    the note's sheet and not saved, a guest's or an account's, wait in the browser
    (`src/lib/noteDraft.ts`) under their reader and parcel: closing the sheet or the page loses
    none, Cancel gives them up, and they go once saved, at a sign-out or after a day. The apps do
    the same.
    Forgetting the parcel deletes both; a frozen copy keeps them. Neither ever reaches a link.
  - A guest's orders without a tracking number stay in `localStorage` too
    (`src/peek/deviceOrders.ts`): a name and a note, and the shop, the day it was ordered and the stage when known, as
    an account's order has them, never sent to the public routes. They are read leniently (a detail that doesn't read
    is dropped, not the order) and drawn by the account's order cards and page, served in the account's shape
    (`asParcelOrder`). They take the device's places with its parcels, a hundred in all. The front door offers to keep words
    it finds no number in as one; its card opens the order's page, and a number given there runs
    the door's lookup, whose parcel takes the order's name, its shop and its note (a note the parcel
    already has stays), and the order goes; a number the device already follows opens that parcel, which takes them the same
    way. The parcel keeps its shop in the device's list beside its name, and its card and page show it in a badge
    after the carrier's mark as an account's do (`ShopBadge`), whether or not its name says it already: on the mark's
    line while the room there shows its name (or a good part of a long one), else on a line of its own under the mark,
    never cut to a few letters. Signing in offers the orders with the device's parcels and keeps each with
    `POST /api/orders`, its shop, day and stage (the server dates the stage; one the server refuses leaves the order
    its name and note), and `from_device`, counted as moved rather than kept, then drops the device's copy; one the account has no room for stays, to
    be offered again. The demo keeps none. The iPhone, iPad, Mac and Android apps keep a guest's orders the same way, in
    the app's settings for its server (`DeviceOrders` in each app's `ParcelOrders`): Add keeps one by its name when no
    number is typed, and each start of an account brings them in as it brings the device's parcels. On the iPhone, iPad
    and Mac a guest's order keeps its shop, day and stage as an account's does, and goes into the account with them (a
    day the server would refuse, over two years old or after tomorrow, is left out); its
    number gives the parcel its shop, which the claim takes along. Android does the same (`ShopNames` spells a shop as
    `src/lib/shops.ts` does).
  - A lookup whose number starts with the number of one the browser, or the iPhone or Android
    app, looked up at most 10 minutes earlier replaces that one when it has no scan yet and
    no name or archive date from the device: it was the number half typed, and its link is
    deleted on the server as "Forget it now" would. In an account the server does the same
    when Add adds a number (`src/server/halfTypedParcels.ts`): it deletes the account's parcel
    whose number the new one starts with, added from Add on the same sign-in (the token's
    session, kept as `packages.added_session`) at most 10 minutes earlier, while it has no
    scan, no name and no archive date, before it answers. The app that added reads the list
    after the first check and the account's other devices at their next read, and drop it
    there, with its widget rows; a parcel with no scan has no alert. A token
    without a session and parcels added another way replace nothing.
  - The web's list of the device's parcels has the deliveries' sections: the parcel the deliveries would call Next
    up leads on a card of its own (else one delivered within the day), then those that need attention, each card
    flagged with what it needs as an account's is, the rest on their way, the orders, Past deliveries and Returned.
  - Archiving a parcel is the browser's alone, as in the apps: its page offers Archive among
    its actions once the journey is over, and at its foot before then, and its card swipes away
    on the list, with a few seconds to undo it, as an account's does, or, when the browser's
    Settings choose Delete, asks as its page does and goes for good. An order's card swipes
    as a parcel's does. The list folds the
    archived parcels at its end, never leads with one and doesn't read them in the
    background; their alerts stay as they were, but turning alerts on for every parcel
    passes them over. Kept in an account, a parcel archived here is archived there too, and
    one whose alerts were turned off here is muted there, in the claim itself
    (`claim_parcel_link`), unless the account had it already. From five parcels on, the list can be searched as
    the account's is, by name, number, carrier, status, scans and the note's words and files' names, archived parcels and orders included.
    Its download button saves the list as a JSON file, as the apps do for a guest: each parcel
    as last shown, with its name, shop (`fromShop`), link, archive date, note and its files' names, and never its owner
    key, then the orders with their shop, day and stage under the names an account's file gives them (`from_shop`,
    `ordered_on`, `stage`, `stage_at`). "Open them
    on another device" shows a QR code (while the address fits in 1,800 characters) and a link,
    `/move#p=<id>.<key>.<a>.<name>&ps=<shop>&…&o=<order's name>&od=<ordered on>.<stage>.<stage's time>.<shop>&…`, without notes
    or files (a parcel's `ps` follows its `p` when it knows its shop, and an order's `od` its `o` when it knows any of
    them; a link without still moves the names); frozen copies stay behind. The page at `/move` is the one
    at `/`: `instrumentation-client.ts` takes the `#` out of the address before the router reads
    it, and the page reads each link with its key (a hidden read). A key stays only when the link
    answers as its owner; a parcel already on the device keeps its name and fold, and gains a key
    and a shop it lacked. An order of a name the device already has stays one, so a link opened again adds
    only what it left out. The device takes no more parcels and orders than it has room for, so
    none of its own makes way. When a read doesn't get through or the device is full, the page says so, and opening
    the link again brings the rest. Signed in, the account shows that notice too, and the
    bring-along offer asks to keep the parcels in the account. The apps don't claim `/move`
    yet, so a phone opens it in the browser.
  - The list holds a hundred parcels: copies no longer updated make way first, then links
    opened from someone else, for the browser's own lookups. A saved parcel the browser can't read, such as one
    another version wrote, stays with its id and owner key: it isn't listed, its link gets
    the key back when it is read again, and forgetting all the device's parcels forgets it on
    the server too. The server takes 30 forgets a minute from one network: Forget all waits
    for it past those and says which parcel it has reached. The apps take the parcels off at
    once and tell the server on later refreshes. Bringing parcels into an account offers
    the browser's own lookups and the shared parcels whose link lets their viewers keep them,
    and sends twenty to a request. A parcel
    a full account refuses stays on the device, the toast says so, and it is offered again
    the next time the deliveries open. One of the device's own whose link expired stays as a
    copy no longer updated, with its note and files, until the reader deletes it; the apps do
    the same.
  - The iPhone and Android apps bring their parcels into the account each time the
    account's list starts, at sign-in and at each launch, but not on a refresh. When that
    gets no answer, as on a lost line, it goes again once the list has been read. One a full
    account refuses stays on the phone, and the list says how many stayed once a sign-in,
    then again only when that number changes. A parcel archived on the phone is archived in
    the account, and, as on the web, one whose bell was turned off on the phone stays quiet
    there. The Android app's sign-in opened from that
    list leaves it in the widget and its shortcut until someone signs in, and a relaunch
    meanwhile opens on the list.
  - The iPhone and Android apps keep the owner keys apart from the last answers, which only
    show what was last known. An answer the app can't read, such as one another version
    wrote, is read again with its key, without the name given on the device; a key goes only
    once the service no longer has its link, and a refresh that can't read it fails rather
    than saying nothing changed. Only forgetting a parcel, or a new lookup
    taking its place, deletes its link, and the app asks again on each refresh until the
    service has answered. The Android app keeps a lookup the service forgot as the browser
    does: marked no longer updated, without its key or notifications, never read again,
    left out of the widget, removed from the phone alone, and replaced by a new lookup of
    the same number.
  - Beside each link the browser notes what its sharer sends along (whether the name
    travels, a gift's note and who it is from, whether viewers read the whole number) and
    the alert it turned on. The notes go when the device forgets the parcel.
  - A link's preview (the page's title, description and image) is written on the server
    from what a viewer sees: the status, the carrier and the estimate, never the number, a
    name or a place. Its days and hours are on the clock where the parcel goes, since whoever
    reads it is unknown: the estimate's own offset, or the place of the newest scan once the
    parcel is there. Where neither tells, an hour in UTC is left out and its day stays.
    Reading a preview does not count as opening the link, and a link that leads
    nowhere gets Peek's own preview.
  - A build without an API (`NEXT_PUBLIC_USE_API=false`) answers lookups in the browser with
    fictional parcels from the demo stories, so nothing leaves the device.
  - Lookups are limited per client and overall, per minute in memory and per day in the
    database. A lookup's change of carrier counts as a lookup. The daily counter is keyed by a hash of the client address and the date,
    made with a server secret; an IPv6 client counts as its /64, and its /48 has a counter
    too.
  - Detecting the carrier before a lookup asks carriers only when the number's shape fits
    several. That is counted per day as well, per client and overall; past the allowance
    the lookup goes on without the answer.
- **Shared links**: a signed-in person shares one of their parcels through a link of their
  own, at most one live link per parcel. The database functions behind
  `/api/packages/{id}/share` run under the user's token and refuse another account's parcel
  like a missing one. A lookup's owner changes its link with the owner key.
  - A viewer's answer uses the same allow-list for both kinds of link. It names the sender only where
    every carrier the parcel was followed at names firms alone (`senderMayBePrivate` in `src/server/privateDetails.ts`):
    anywhere else it can be a private person. An assistant reads the same. A public name can
    travel after `#n=…`, and the shop the parcel came from after `#s=…`, which the share sheet offers, off at
    first, under the name for a parcel with a shop; the page shows it in the same badge after the carrier's mark, beside or under it by the room, and keeps it on the
    device while the device has none. Gift names, shops,
    messages and signatures are stored with the link,
    saved before sharing or copying, and sent only to its owner or after delivery; a sender
    who shows the note early (`gift_words.early`) has its message and signature sent from the
    start, the name and the shop still after delivery. Gift
    links carry no words in their address. Old links retain the words already in their URL.
  - An account's link is made when its owner shares or copies it, not when the share sheet
    opens.
  - **Gifts**: until the parcel is delivered, a gift's viewer gets no sender, weight, size,
    pickup point or carrier status line, a masked number whatever the link shows otherwise,
    no scan from before the carrier had the parcel, and the scans of the origin country
    reduced to "Left the sender" and that country (`giftEvents` in `publicParcels.ts`). It
    does get the import charges, which its recipient usually pays at the door; a page
    without the number asks for it from whoever shared the parcel while they can be paid
    online. The owner sees everything. A gift cannot be kept by a viewer before it is
    delivered; the database refuses it, not only the page.
  - **Keeping**: a viewer who keeps a parcel gets its number and carrier, not its stored
    history. The copy's own first check fills its scans, so the scans and status line a link
    hides from viewers, and whatever the carrier told only the owner's postcode or phone
    digits, stay with the owner (`claim_parcel_link`). A lookup's own key or account keeps
    the history.
  - The page's metadata and preview image are built from the viewer's answer
    (`viewerParcel`), never from the stored row.
  - **Stopping** makes the link answer "not shared" to everyone but a lookup's owner and
    ends its viewers' alerts. Sharing an account's parcel again makes a new link.
  - **Alerts**: anyone holding a link can subscribe their browser to that parcel. The
    endpoint must belong to a known push service and the key be a valid one, as for an
    account. Endpoints and keys are service-role only and are never returned or logged. A
    link takes ten alerts from viewers. It takes one while the parcel is on its way, and
    through a return held on the schedule, a return still followed and a delivery only a
    provider reported that is still checked (`private.link_alerts_over`): the link shows
    their dates (`return_followed_until`, `unconfirmed_delivery_until`), and the page, the
    apps' bell and their rounds for every parcel treat such a parcel as one on its way until
    then. Notifications carry no name and no number, and a
    gift's no place. A link that hides its number masks the parcel's numbers in the place,
    and leaves the place out when they can't be read. An alert ends with the journey, when
    the push service says the subscription is gone, or after three failed sends in a row; a
    failed send is not repeated, so an endpoint anyone can add costs a bounded number of
    requests. A send that failed on the server's side is not counted: its own credentials or
    settings (the VAPID key a browser's push service refuses, FCM's service account, APNs's
    signing key and topic), the push service's outage or limit, or the network. A browser's
    push service that refuses the notice as malformed counts. A UnifiedPush endpoint is on a
    host the phone chose: only its distributor's outage or limit, or a message it found too
    large, is not counted.
    The browser is asked for the permission, and subscribes, only on "Turn on". Once a
    visitor's alerts are on, "For every parcel in this browser" keeps that choice in the
    browser (`alertsForAll.ts`), which turns the same alerts on for each parcel it holds
    that still takes one, once a page and only with the permission already given, and
    passes over a parcel whose alerts were turned off on its page. The browser keeps its
    subscription after the server ended an alert, so a parcel's page asks the server
    whether its alert is still on (by its endpoint, which is also the right to turn it
    off), and reads it as off once it is not; that round asks the same of each parcel
    noted with one, and turns an ended one on again with what it announced. It reuses
    the subscription an account or another parcel already made, so turning one alert off
    leaves the subscription in place. Turning the account's alerts off, signing out or
    deleting the account keeps it too while link alerts use it, once the server has dropped
    the account's row. When the server can't be told, or the account replaces a subscription
    the push service dropped, the browser takes a new subscription and moves its link alerts
    there. On a push, the service worker tells the open windows (`sdt:server-update`), naming the
    link a link's alert is for: an open page of that parcel reads it at once, and so does the
    device's list that holds it, fresh or not (`serverUpdates.ts`). On a tap it asks them which
    can open the address itself (`notificationTap.ts`): the account's deliveries do for a parcel
    of theirs, over what is open there, and a link's own page for its link. Where none says so
    within half a second, a window loads the address, or a new one does.
    The calendar file is made in the browser. A request the browser leaves unanswered
    says so. Desktop Edge may hold it behind a crossed-out bell at the left of its address bar
    instead of asking; when it stayed silent (`silentRequest.ts`), the page names that bell, as the
    account's settings and invitation do, and finishes once the reader allows notifications there.
    Edge blocks the site after a few such requests, and the reader then gets the blocked guidance.
  - The iPhone app follows a link without an account and holds its alert with its APNs
    device token in place of a browser's subscription (`/api/public/parcels/{id}/app-alerts`),
    the Android app with its FCM token, or its installation token with a UnifiedPush
    endpoint and keys or for its inbox. A link's alert has the apps read its parcel at once,
    however fresh, so the list, the page and the widget say what it said: as it shows over
    the iPhone or iPad app, as it reaches the Mac or Android app, out of sight
    (`hidden=true`) while the app is away, and when it is opened; twice within ten seconds
    reads it once. In both apps the bell on a parcel's page turns that
    link's alert off and passes over the parcel until it is turned on again. Without an
    account, their Notifications page keeps one preset on the phone for every link, and asks
    again with it for those already on; its switch turns every link's alert off and keeps
    that choice, so nothing signs a link up again until it is turned back on. Browsers and
    phones share the same ten. A browser or
    phone that an account's notifications reach is passed over when that account has the
    parcel too, the owner's or one a viewer kept, so it hears each update once. A viewer's
    copy counts only when it can tell the update: of the shared parcel's carrier, with the
    postcode and phone digits the shared parcel has. A copy archived or muted there keeps the
    link quiet too: the account's settings rule, as on a parcel its owner archived or muted,
    whose own alert is quiet.
  - On an iPhone outside the Home Screen, "Notify me" offers the app first, on a site with
    one on the App Store (`APP_STORE_ID`), once the App Store's version follows links (`APP_FOLLOWS_LINKS_FROM` in `appStoreRelease.ts`, checked
    hourly against the App Store). Its "Open" leads through a legacy host, since Safari opens
    the app only from a link to another site, and carries the owner key after `#k=`; the
    web never reads that key and takes it out of its own address.
- **Reader feedback**: a parcel's page asks whether it is right. App versions that don't ask
  "Do you know who delivers it?" ([ROUTING.md](ROUTING.md)) ask who carries a parcel no carrier was found for here. An answer comes from the parcel's account
  (`/api/packages/{id}/feedback`) or from anyone holding its link
  (`/api/public/parcels/{linkId}/feedback`), never from a gift's recipient, who is not
  asked and is refused like a missing link.
  - `parcel_feedback` is service-role only. A row has the tracking number, the reader's
    words and what the service held about the parcel, and no account, link, device or
    address. The words are read by a person and never opened or followed.
  - A link anyone holds cannot fill the table: a tracking number takes twenty answers a
    day, on top of the per-client limit of the route.
  - The question stands on every visit until its reader answers it, whatever the answer:
    then it waits for the parcel's next update, a new scan, a new stage, or a delivery day
    the carrier names that differs from the one it named then. A day the carrier stops
    naming, as a check drops a passed one, is no update, nor is Peek AI's estimate. While it
    waits, the reader opens it again at "What's off?" from the account page's menu ("Report
    a problem"), or from that link left in its place on a link's page, which has no menu.
    Answers given while the page is open keep their thanks until it is left.
  - A reader who hasn't received the parcel says so as an answer of its own
    (`not_received`, with what the page said: delivered, written in advance or on its
    way) and is told who to ask in words that fit it: the carrier, with its help page
    when the catalog has one, and the seller. The device remembers its answers for this, and so that the one asked on the
    way back from the carrier's site is not asked twice about the same update nor more than
    once a day; a browser keeps them beside a link's other notes, or under the parcel's id
    for an account. That memory never leaves the device.
- **Delivery email**: sent only to the address an account signs in with, once the Auth
  server has confirmed it. `delivery_emails` is service-role only.
  - Addresses stay out of logs, metric labels and error reports.
  - The email has no tracking pixel, no rewritten link and no remote content: its picture
    travels inside it. Its link to the parcel ends with `from=email` and nothing of the
    reader's (`from=email-last-day` in a reminder); the web app counts the follow and drops the mark
    ([ANALYTICS.md](ANALYTICS.md)).
  - Every email carries a token that names its account, signed with a key derived from the
    service-role key. With it, and without a sign-in, `POST /api/email/unsubscribe` switches
    that account's delivery email off or back on, and nothing else. A token this server did
    not make and an account that is gone get the same answer.
  - Opening an address from an email changes nothing, because mail scanners open them too:
    `/email/off` asks first, and reads the token after `#`. Only a mail app's own
    "Unsubscribe" posts straight to the route. Both addresses name the email's language
    (`lang`), which the page speaks over the browser's own choice.
  - Tokens stay out of request logs and error reports.
- **Adding parcels by email**: where the server takes email (`INBOUND_EMAIL_ADDRESS`), every
  account gets a forwarding address whose random token (16 base32 characters, 80 bits)
  names it. Settings shows the row from the start; elsewhere `/api/account/inbox` answers
  404, and the row goes.
  Setting it up twice at once gives both the same address; only renewing replaces it.
  - Settings shows the address to forward one email to, and what the last emails did. The
    steps for having the mail service forward by itself are folded away under it
    (`src/lib/emailFilter.ts`). The reader names their service, which starts on the one the
    account's address belongs to, and the languages their shops and carriers write in,
    which start with the language Peek shows, the browser's and English.
    - Each service's steps follow its own help pages, in its order and with its button
      names (`**…**` in the copy, set in bold). The first step names the way to the
      settings as well as linking there, and says what to check when they don't show what
      it speaks of: a computer, the account that gets the shipping emails, a work or school
      administrator who turned forwarding off, and iCloud's Advanced Data Protection.
    - Gmail, in four steps: add the address; confirm it, leaving forwarding of all mail
      off (Gmail's confirmation shows in that step, and Settings reads the address again
      when the reader comes back to Peek); copy a search; make it a filter that forwards
      the emails with those languages' shipping words in the subject.
    - Outlook, iCloud and any other service whose rules forward get each language's main
      words, copied one at a time, since their rules take them so.
    - iCloud may ask for a six-digit code before a rule forwards, and emails it to the
      address: the code shows in iCloud's step as Gmail's confirmation does in Gmail's, with
      what Apple's email says.
    - Yahoo forwards no chosen email, and a service that emails the address an invitation
      to accept (Proton) cannot be set up: only Gmail's and iCloud's confirmations are shown.
  - A Cloudflare Email Worker (`ops/cloudflare/inbound-email-worker.js`) posts each email to
    `POST /api/inbound/email`, signed with a secret it shares with the server: an HMAC over
    the time, the recipient and the raw mail, valid for five minutes. An unsigned or stale
    post gets 401. An unknown token, a closed account and a used-up allowance all get the
    same 202. An account the setting isn't open to has its emails dropped before they are
    counted. When Amazon Shipping's check can't answer twice in a row for a number in the
    email, the server answers 503 and records nothing: the Worker fails, so the sender tries
    again later.
  - An email whose subject holds no word of the filter's lists in any language
    (`inboundEmail/shippingSubject.ts`, case and accents aside, a word that goes on counts),
    says no delivery and comes from no carrier is read for its links to a carrier's site or
    a shop's tracking platform alone (parcelLab's delivery-status.com, as H&M's "Follow
    package"), never its text: a reader may forward all their mail, and a newsletter's codes
    and encoded links read as tracking numbers. An email that hands Peek its numbers (`numbersHanded`) is read whole:
    its subject is empty ("Fwd:" and a mail app's "(no subject)" too) or a tracking number, its text opens with one, or
    the reader typed it to a Peek address from a mail app or a mail service, with no mark of a forward or a reply
    before its subject. With no such link, or links that name no
    parcel, it is ignored (`ignored`). An email written at a domain whose emails are
    never about a parcel (`ignore` in `shared/email-senders.json`: Uber's ride, Uber Eats and Uber One
    receipts, whose links' tokens read as tracking numbers, and Nextdoor's digests of neighbours' posts) is ignored unread, whatever its
    subject, forwarded by hand too; a shop delivering through Uber Direct writes from its own
    domain and is read. So is a reply that quotes one of Peek's own delivery emails, by the link that email opens
    its parcel with (`isDeliveryEmailLink`): its subject says "delivered", but it is a reader's message. A run of
    ignored emails is one entry of the log, the newest. They still
    count against the allowance of emails received, which is claimed before an email is parsed.
  - iCloud's notice that a rule now forwards, known by Apple's address and the two in its subject, is logged
    `forwarding` and unkept. The account's log serves it as `ignored` with `forwarding`: the apps show "Forwarding is
    set up" on its row, and apps from before say it is no shipping email. A run of them is one entry, as each rule
    sends one.
  - The server reads the subject, the text part (else the HTML's text, as when the text part
    only says to open the email in a browser) and the links of
    both, a carrier's site first, never an attachment. The text part's addresses are read as
    links, not as text: a hand-forwarded email inlines every one, and they would fill the
    text's share before its number. It takes the tracking numbers the Add sheet would, without order
    numbers: those a carrier's shape proves, unless a phone's label stands before one ("T: 0421/38475926", in an
    address footer, fits a courier's shape). An underscore a plain text puts at a number's edge, marking a link's
    words or italics ("_1234567899[https://…]"), is no part of it. It also takes a number the email's own label
    calls a tracking number ("Sendungsnummer 1234567899", in bold or italics too), on its line
    or alone on the line above it as a shop's table prints one (values in brackets may follow the number), when its shape fits a carrier
    without proving one, as most couriers' plain digits do; the carriers are then asked. A
    label that names a carrier or a brand ("DPD tracking number:", "FedEx:") names the one of
    them the number fits, or the one its shape prefers. A shop's email that labels a number of eight characters or
    fewer also names one of the couriers it fits, in words or a link, or the number stays unread: a shop's own shipment
    or order number is that short. A number it also gives as its order's is none when only a word for a shipment stands
    before it elsewhere ("Your shipment W4820175936" in the subject). A line or a sentence that names the carrier ("Transporteur : Mondial Relay", "Carrier:
    DHL eCommerce", "expédiée par Mondial Relay", or, when neither names one, "Delivery by: FedEx") files a number under it when its shape fits that carrier among others
    and the line names no other carrier and no group ("GLS", "DPD"); a carrier's own email keeps its own. A number of
    letters and digits right after a carrier's name ("View details on Speedaf PK482917305164") is read without a label
    when it fits that carrier's shape, whatever the line says before the name. When nothing else was read, a number of ten
    characters or more that a tracking label stands before, in no known shape (a sender's own barcode at Veho), is read as
    the one carrier's that sent the email or that its lines and sentences name. Last, an email that prints no number gives the one inside
    a shop's link ("…/track/H00RVA0538924343", or a mailing tool's link to that page) when it holds letters and passes the check
    digit of the carrier its shape prefers. A number holds a digit, so no word is ever one. A number read out of a link stands whole in
    it and in one case, so no run cut out of a mailing tool's encoded value is one, and a host name after a tracking
    word (a mailing tool's click domain) is none, nor is a help page's name at a link's end ("track-your-parcel-2"), in a
    text the server reads. A link whose number is part of a number the text prints, or holds
    it, names that parcel and adds none (Planzer prints `reference.shipment` and links the shipment): the printed
    number is read, with the link's carrier when the text named none, and with the link itself when the carrier is
    asked with it (the token in Planzer's shows the shop a parcel waits at). A line that opens with a long run of
    digits, or of capitals and digits ending in a digit (UPS's), glued to a capitalised word, as a pasted table's cells
    run together, holds that run as its own number. Invisible padding and the "> " marks a quoted plain-text part opens
    its lines with are dropped before the reading. It reads at most 16,000 characters, with patterns that stay linear on any
    input, and its HTML up to 1,000 tags open in one another, so no email holds the server up, and adds at most 50 numbers. Each is added as the Add sheet adds it, with the same daily allowance and
    parcel limit, labelled with the sender's name (not who passed it on: "Example Shop (via Alex)" is "Example Shop", and an alias service's "Example Shop - orders(a)example-shop.com", "Example Shop 'orders at example-shop.com'" or "Example Shop <orders@example-shop.com> [via Relay]" is "Example Shop" writing from example-shop.com), without a "(Do Not Reply)", trademark signs or legal form and in
    the capitals it is said with ("EXAMPLE® SHOP AG" is "Example Shop", "E X A M P L E" is "Example"), and without the team, customer-service or service-desk words a shop signs with
    when its domain holds the rest ("Team Example" from example.com is "Example"; "example.ch Customer Service" from example.com is "example.ch"). A sender without a name, or with its
    address for one, is called by its domain (one of a mail service's, as a person writes from Gmail or GMX, names no shop), unless the shop's thanks for the order name it ("Thank you for shopping
    at Example Shop", in the eight languages it reads) or, for an address without a name, its text writes the domain's
    name as a word with capitals ("Your Example order" from example.co is "Example"). An email a shipping tool sends for a shop
    is named after that shop when its text says so ("You receive this shipment from: Example Shop"), except a carrier's name
    there, or one from a shop Peek knows. The reader's own message to a Peek address, written in a mail
    app (its X-Mailer or User-Agent, or Gmail's Message-ID host, which its web page and apps give) or marked as a forward with no other sender found in it, names no shop: its
    sender is the reader. A forward's sender is its forwarded From line (less the stars Gmail's plain text sets a bold name in, and read beside the forward's marker too, where Yahoo's apps run its headers on), or the quote line it opens with when it forwards as a reply does ("On <date> at <time>, Example Shop <…> wrote:"). So does a message the mailbox that forwards to Peek by a rule wrote itself (first in Gmail's X-Forwarded-For), as a reply its owner copies to themselves. One the account follows already costs nothing, takes that name when it has none, and, while it is on its way, keeps the carrier's
    private link the email gives and is checked with it (`keepCarrierLink`). A name
    it has is never changed. In an email a rule sent on, one whose parcel the reader deleted for good in the last 90 days is not added again, nor
    the other number its carrier's or marketplace's email names it by, nor through the shop's link an email brought, and an email that did nothing else is logged `deleted`, which the account's log
    serves as `none` with `deleted`: the apps show "Not added again: you deleted this parcel" on its row, and apps
    from before read it as an email with no number. An archived parcel is one the account follows. An email the reader sends to their Peek address themselves (`sentByHand`) adds it again,
    as adding by hand or through an assistant does: a rule's is told by its headers (Auto-Submitted, X-Forwarded-For), as Outlook's rules forward with "FW:" from the reader's own address.
    A link to a shop's own tracking or order page (parcelLab's `delivery-status.com`, as H&M's "Follow
    package"; a Shopify shop's order page, as its order confirmation's "View your order"; Narvar's, AfterShip's,
    Sendcloud's, ParcelPanel's and Manhattan Active Omni's) adds the parcels the shop's platform names, with the
    carrier it names, after the text's own numbers; a number the text names itself keeps its place. An email's link adds
    no number of eight characters or fewer that the platform files under no carrier it knows (Shopify's "Other"), as the
    email's own text adds none: the link waits for a better one with its order, or is left when the page gives none.
    A number in the text that the link holds as the order's own id is no parcel's, even after "Tracking ID", unless a
    carrier's certain shape or the page says so.
    Amazon's short link
    (`a.co/d/…`, `amzn.eu/d/…`, as its app's Share tracking button hands out) is one of them: one request, its body
    unread, gives the redirect, and only a Share tracking link is taken from it, with the link (`tracking_url`), which
    Add fills in in the number's place; a product's or a list's names none, and none is waited for. At most three
    such links are read, in eight seconds, read-only and signed in to nothing but the link's own key
    (`src/server/shopLinks.ts`, resolved by the scraper's `resolveShopTrackingLink`). In an account the link itself is
    kept (`shop_waits`, `src/server/shopWaits.ts`), the same way for every platform. One that names no parcel yet but
    gives its order becomes that order, with the order's number, date and the stage the shop gives it, read again every
    four hours, daily after 14 days or once archived, until the shop ships, cancels or delivers; one that gives no
    order waits 14 days. The order goes once one of the parcels is in the account; one the account could not add yet is
    asked for again, and one whose carrier needs a postcode is added and asks its reader for it. Once it names parcels, they point to it (`packages.shop_wait_id`), it is read again every 12
    hours for the parcels the shop ships later, until each of its parcels is delivered or archived and the shop's page
    no longer says the order is under way, 60 days at most, and a parcel added later under one of its numbers, as from a pasted link, points
    to it within the day. Each parcel shows where the shop's page says it stands (`shop_stage`) in a line of its own,
    while its carrier has not scanned it or once the shop cancels it: the shop's word never becomes a tracking event,
    so the carrier's history, its language and its clocks stay the carrier's. Its owner opens the shop's page from the
    parcel or the order (`/api/packages/{id}/shop-page`, `/api/orders/{id}/shop-page`), and the link never leaves the
    server otherwise, nor travels in an address. It goes with the order, or a day after the last of its parcels.
    A page that no longer says which platform's it is, such as a shop's maintenance or queue page, is asked once more a
    day later before a waiting link is given up.
    Shopify shows an order to five browsers at most, so a Shopify link keeps the cookies its first reading was given
    (`shop_waits.session`) and asks as that browser each time; the cookies go with the link. Their requests stay on the
    public internet (`src/server/publicFetch.ts`): a public host on its default port, each redirect checked again, a
    connection only to a name whose addresses are all public, and at most a megabyte read of an answer.
    For a number already read whose carrier is unknown, the HTML's schema.org `ParcelDelivery` microdata or JSON-LD
    supplies the carrier when it pairs the exact number with one unambiguous catalogue name (`inboundEmail/parcelDelivery.ts`).
    The order it is part of (`partOfOrder`) gives its seller's name, which names the email's parcels when its words and
    sender name no shop, and its order number, which goes in the parcel's note when the email's words and the earlier
    note give none; the day it expects the parcel goes in the note too (below). A value two items give otherwise is not taken, and what the email's words, sender or links say
    always wins. This evidence is applied after the ordinary text and link reading, including
    when a kept email is read again. `inbound_email_parcel_delivery_total` counts the emails read that hold it, and
    what it filled.
    A link that writes the address it opens into itself, as Amazon SES' click links, DHL eCommerce's `/lnk/` and
    Airmee's `airm.ee` short links do, is read as that address, with its words and without a request (the scraper's
    `carriedLink`); the web's Add sheet and front door read a pasted one so when it names no number as it stands
    (`parseTrackingInput` in `src/lib/carriers.ts`). `inbound_email_airmee_short_link_total` counts the Airmee short
    links emails hold, by whether one read.
    A shipping email with no link to a carrier's site or a shop's platform, whose text names no
    parcel with a sure carrier, has its mailing tool's click redirects followed instead when the
    link's words read like tracking ("Sendung verfolgen") or like viewing the order ("View your order"), its text
    or an image's, or the words written before it in the text part: one at a time, at most three, within the same
    eight seconds, to the carrier's or the platform's link. A carrier's is never loaded; a platform's is read as
    above, and a wait keeps the platform's link, not the click. One that names a
    parcel does not stop the next, as an email with two parcels links each. A redirect stops
    unasked at an address that reads like unsubscribing or managing mail. Following one counts
    as the reader's click, so a newsletter's, read for its links alone, are never followed, and
    none is kept as a wait. An order confirmation's are ("Order #1001 confirmed", "Thank you
    for your order", by its subject in the mail filter's languages, `inboundEmail/orderConfirmation.ts`):
    it comes before the parcel ships, so its link to the shop's order page names none yet and is kept as a wait.
    `inbound_email_redirect_link_total` counts the links followed, an order confirmation's apart;
    `shop_link_total` each shop link read, by platform, by where it came from and by what it gave; `inbound_email_next_link_total`
    the emails whose links were followed on after one named a parcel, and whether that added another.
    `src/server/parcelsFromText.ts` is that step.
  - A code a tracking or parcel label stands before that the reading leaves unread, being short or
    of no carrier's shape, is put on a ladder, which adds or refuses it, and counted
    (`inboundEmail/shortCodes.ts`, `inbound_email_short_code_total`). A veto refuses it first: a sender whose short codes are never a
    parcel's (`never` in `shared/email-senders.json`: Amazon's), an email that is no shipping notice,
    another number the email gave, several such codes, a locker's code, or one that also stands after an
    order's, a customer's or a phone's label. A carrier that gives a short code only beside its name
    (the scraper's `namedOnly` rules: Airmee's six letters and digits) anchors one that fits its shape:
    the code is added under it when the carrier's own link carries it (row 1), or when its name stands on
    the code's line or in the subject, or the email is its own (row 2). A code another carrier's own link
    carries is added under that carrier (row 1). Eight digits or fewer that nothing anchors are refused. A code
    a tracking label stands before in a shipping email is added under no carrier, for the universal providers to
    find (row 3). One a shipment's label stands before, in a text that names one such carrier, only counts: that
    carrier would be asked first (row 4). Any other is refused (row 5).
  - A parcel the ladder adds, unless the carrier's own link carries the code in its shape, is marked to verify
    for a week (`AddingOptions.verify`, `src/server/toVerify.ts`): `packages.verify_until`, with the email's time, delivery postcode and shop in
    `verify_context`. An email forwarded by hand gives no time: its date is the forward's. The carrier's first answer
    with scans confirms it, and the write that stores them clears the mark, or shows another shipment
    (`src/server/firstAnswer.ts`): a newest scan more than 30 days before the email, a delivery a day or more before it,
    or, where both name one, another country or postcode. Another sender than the email's shop, as a marketplace's
    seller or a warehouse, confirms it all the same, and is logged. A parcel shown to be another shipment is deleted, with
    nothing stored or announced, and the check ends as superseded (`delete_contradicted_parcel`). For 90 days no email
    adds that code in doubt again to the account (`account_contradicted_numbers`): an email that did nothing else is
    logged `none`. One that gives the code for certain adds it, and so does its reader by hand. A rename, a note, a
    file, a share link, a mute, a carrier picked, an archive or a restore keeps the parcel and clears its mark, as does
    its number added again by hand or given for certain by another email, and the database keeps one with a note, a
    file or a share link from both whatever wrote it. The scheduled upkeep archives a parcel whose week is over with no
    scan or carrier confirmed and nothing its reader did, and clears any other mark that is over (`put_away_unconfirmed_parcels`). The account's own routes
    serve `to_verify: true` while the mark lasts, and the parcel's page then says, at the top of its note, that Peek
    isn't sure the code is a tracking number and archives the parcel if no carrier knows it within a week.
  - `shared/email-senders.json` is what Peek knows of a sender's emails, by domain, or by name under any ending
    (`inboundEmail/senders.ts`). An entry says what its emails are and what backs it, kept emails counted or a public
    source, and names at least one synthetic golden email in `src/server/fixtures/golden-emails/`;
    `inboundEmail/senders.test.ts` holds each golden's reading, the ladder's vetoes' too, and fails on an entry without one.
    An entry comes from the email checks: a code a reader added by hand after an email that gave nothing, or a
    parcel an email added that the reader deleted.
  - A number whose carrier's own form asks for the delivery postcode (GLS Germany's, which tracks Belgium's GLS
    parcels too, and shows little without it) is added with the postcode the email gives (`inboundEmail/deliveryPostcode.ts`): its delivery
    address's, under a label such as "Delivery address" or "Leveradres" or the recipient's heading beside the sender's
    ("Empfänger", as GLS prints it), or, in an email forwarded by hand, the one in
    the forwarder's signature above the forwarded part when it names its country ("(BE)", "Belgium", "B-1000"): a
    business forwarding its supplier's notice has its goods delivered there. A town in lower case ("75011 paris") counts
    only beside the country it names. The sender's own address, in its footer,
    is never read, and two delivery addresses that differ give none. Without one, the number is filed under no
    carrier and its owner is asked for the postcode (`routing.input_needed`), as when a check finds that carrier
    needs it.
  - An email whose subject says its parcel was delivered adds no parcel: it comes too late
    for following to help. Only the past counts, in the languages of the Gmail filter
    (`inboundEmail/delivered.ts`), as does a carrier's word that the reader collected it, at whatever
    pickup point it names: a delivery to come, one that failed and one to a pickup point are read as on the way. Those words count in the language the subject says
    delivered in, and the names of pickup networks and points (Packstation, Amazon Hub,
    point de retrait) in any, so a shop called "Oficina" is just a name in a German subject. A parcel it
    names that the account follows is named as above.
  - A followed parcel an email names is checked at once, as a refresh is, since the email can
    tell of news before the schedule does. A carrier's word of a delivery always checks it;
    so does one eBay's relay passes on with numbers that are all surely one carrier's: the
    carrier's notice, though it reads as the seller's. Any other shipping email checks one
    still on its way, once its carrier's interval between checks has passed.
  - A carrier's own email is read with what its sender says. The sender is a carrier when
    its domain is one of the carrier's sites in the catalogue, or has that site's name under
    another country's ending when the name is one company's, not a word several posts or
    other sites use ("courier", "app") (`inboundEmail/carrierSender.ts`); a shop that also delivers stays a shop (on its site only a link that names a parcel is a carrier's), and so does a
    person writing from free mail on a carrier's domain or name ("yandex.ru", "skynet.be").
    A page on a hosting platform or a help desk (Zendesk) is not a carrier's site, and a shop's support reply from a
    help desk takes no name from its sender, who is the person answering. An email from another domain is the
    carrier's when its sender goes by one of the carrier's names, written however and alone or before a word for its service ("Pickup"), and every
    number it holds is that carrier's, or proves no carrier and has the shape of one of that carrier's, as a carrier's mailing tool sends it. A group's name
    ("DPD", as a marketplace relays the carrier's email) stands for its units whose numbers the
    email holds; a shop that shares a carrier's name keeps it for parcels other carriers bring. A number whose shape proved no carrier is then given the sender's carrier.
    When no number was read, the one number in that carrier's shape that stands without a
    label is taken, unless a phone number's line holds it. The parcel is named after the
    shop the email says it carries for ("Colis de Example Shop", "Paket von Example Shop", "leverans från Example Shop",
    "Votre colis EXAMPLE SHOP n° …", "Votre colis Example est en chemin", "You receive this shipment from: Example Shop", "Versender & Paketnummer: Example Shop" up to the number after it, `inboundEmail/shopName.ts`; a sender's reference or number, such as
    "Référence expéditeur", names nobody, and neither does a line past a blank one or a question, as a help section asks "When will my parcel arrive?" under "Questions about your parcel"), without its legal form and any slogan after it, a short title before a seller's name ("Dr.") or a sole trader's owner after it ("Inh."), as written when a legal form shows a name that starts in small letters is a company's, with its "!" when a word that follows names comes right after it ("Paket von Example mal! ist unterwegs"), or by its web address without "www." when the email names it
    so ("Your shipment from www.example-shop.com"), unless it is the carrier's own; or, when no words name it, after the first line of the sender's address
    between a line that says only "From" and one that says only "To" ("De", "À"), never a street, or the shipper in capitals
    alone on its line ("From EXAMPLE SHOP", as UPS prints it); or after the seller its schema.org
    data names (below); or left unnamed: a carrier's mailbox name says nothing of the parcel. An email eBay passes on to a member's eBay
    address ("eBay - <member>", from its members' domain) is named after the seller it says
    the parcel comes from, else "eBay": the member's name is never the shop's.
  - An email that names exactly two numbers, a marketplace's own logistics number
    (AliExpress's) and another carrier's, names one package: the account follows it once.
    It adds the marketplace's number alone, whose tracker follows the whole journey and
    names the last mile itself, or nothing when the account follows either number, and
    keeps the pair for that parcel (`package_twin_numbers`). An email that names either
    number later then finds that parcel, as it finds one by a number its carrier names as
    its next leg's (`account_tracking_numbers`), and two parcels the account follows under
    the pair merge ([ROUTING.md](ROUTING.md)). An email with more numbers, or two of the
    marketplace's, pairs none, and so does a text an assistant sends. The account's export
    lists the pairs; deleting the parcel deletes its pairs.
  - A carrier's own email that names a parcel by two values on one line, joined by " / "
    (Chronopost's number, then the DPD number it came under with a check letter; DHL eCommerce's
    shipment, then "Tracking ID" and its last-mile carrier's number) or the
    second in brackets after the first (GLS Germany's parcel number, then its TrackID), names one
    parcel: when the account follows either value, under any carrier, or a parcel whose
    number the other holds, the email's number is that parcel, nothing is added, and the
    pair is kept for it (`numberPairs` in `parcelsFromText.ts`).
  - A value that holds the number of a parcel the account follows with the same carrier, ten
    characters or more, finds that parcel too, and adds none, and so does a number that a
    followed parcel's longer value holds: a my.dpd.de link's value holds DPD's 14-digit number
    between letters and a date, and a parcel added under that whole value is the one the
    number names (`followedNumbers` in `parcelsFromText.ts`).
  - An email to the parcel's sender, as a marketplace or a parcel shop writes to a seller
    ("on its way to the buyer", "thanks for dropping off your parcel"), as a carrier's receipt
    for a parcel handed in does ("Einlieferungsbeleg", "preuve de dépôt de votre colis"), or as
    a shop or a carrier writes of a return the reader sends back ("your return has been
    received"), adds its parcel too. Only words that speak to the sender count, in the
    subject and the first
    2,000 characters of the text, and not across the end of a subject or a heading ("… for
    you" above "Shipped by …"), never "buyer protection", a parcel dropped off for the
    reader, a shop's rules for returns or a parcel going back to its sender undelivered
    (`inboundEmail/sentByReader.ts`). The name then starts with "(you sent)" in the language
    the account last used, the usual name after it, 80 characters in all. It is text in the
    name, which every client shows as it is and the owner can change; a shared link shows no
    name.
  - The mailbox keeps what its last twenty emails did: when each came, its sender's name,
    its outcome and how many parcels it added. Settings lists the newest, and the account's
    export holds them all. An email's outcome is its most telling one: a parcel added; then
    the parcel limit, then an allowance, which the owner can act on; a followed parcel named;
    parcels followed already; a delivery told of; nothing. An email that held no number from
    a shop that shows its numbers only in the reader's account with it (Amazon, on every
    store's domain, by its sender's name: `inboundEmail/accountShop.ts`) names that shop
    (`account`), and Settings says the number is in that account, with Amazon's guide in the
    reader's language for an Amazon email and a line on sharing the parcel from Amazon's app,
    whose Share tracking link Peek follows without the account (Add says Peek can't follow
    such a number, then gives the same line). A shop is added there once
    the email log shows its emails ending without a number while they link to its order page.
  - Each parcel an email adds starts unseen, so the list marks it new once it has a scan
    (`parcels_added_by_email`: its `seen_at` is the epoch, which its first answer keeps and
    its opening replaces). It is also notified once, "Added from your email" with its name
    and carrier, to each browser and phone of the account with notifications on, whichever
    stages they follow, after quiet hours (`email_added_push_deliveries`,
    `src/server/emailAddedPush.ts`). One opened, archived or more than twelve hours old is
    dropped. The address's page switches it off (`PATCH /api/account/inbox`, kept as
    `inbound_mailboxes.notify_added`). A parcel already followed, a delivered email and a
    limit add nothing, so nothing is sent.
  - A shop's email (not a carrier's, nor one read for its links alone) whose every number is
    one parcel the account follows also leaves what it lists on that parcel, read by rules
    with no AI (`inboundEmail/emailNote.ts`): up to eight items with their quantity and
    variant, a pickup code, a return code and the days to return, and the order number only
    beside one of these: the email's words', else its schema.org data's. The days to return need an item, a code or the order number beside
    them: alone they are any shop's boilerplate, so the email leaves no note, and the server
    serves none from a stored one. The day its schema.org data expects the parcel (`expectedArrivalUntil`, when its
    expected arrival is one day) makes a note too, a later email's replacing it: the server serves it as `expected_day`
    only while the parcel's carrier gives no day of its own (`expected_delivery`) and it is not delivered, and tells an
    assistant none, so the carrier's day always wins and the parcel's own date line stays the carrier's. The web and the
    apps show it as "Expected delivery: Sun 20 Dec" under the items. Never a name, address, phone number, email, price, link, tracking
    number or sentence, 600 characters at most. It joins what earlier emails said and lives
    in `package_email_notes`, never in the owner's note: the server writes it
    (`set_package_email_note`), and only while `inbound_mailboxes.email_notes` is on. The
    owner reads it under their own token, embedded as `email_note` like the note, so it goes
    in the export and never on links, widgets, emails or notifications. An assistant's
    `get_parcel` gives it as `emailNote` beside the note, and `list_parcels` and
    `GET /api/parcels` only say there is one (`hasEmailNote`). Removing it
    (`remove_package_email_note`, `remove_email_note` on `PATCH /api/packages/{id}`, with the
    note itself for Keep in my note) keeps an empty row, so a later email writes nothing. It
    follows the delivery leg when two legs join, and goes with the parcel.
  - Each email read is kept as it came for 30 days (`private.inbound_mail_kept`), the
    account's newest 100 at most, to learn to read emails better; not one an allowance or the
    parcel limit stopped, nor a mail service's request to confirm forwarding, which holds a
    code. One ignored, or read for its links alone that added no parcel, is kept as long in
    `private.inbound_mail_ignored`, with why (`subject`, `sender`, `reply` or `links`) and its
    own newest 100, so that a reader who forwards all their mail never pushes out the
    shipping emails; both tables take their ids from one sequence. The scheduled upkeep
    deletes older ones, and turning the address off or deleting the account deletes the
    account's. A failure to keep one is reported and changes nothing else.
  - Gmail's request to confirm forwarding is kept for three days for the owner to finish in
    Gmail, never followed by the server: its code and a link only to Google's own hosts.
    iCloud's is kept as long: the one six-digit number in Apple's email, and the email's text
    without its links, 2,000 characters at most, which is the way to the code when there is no
    such number. It is taken only from Apple's address with DMARC passed, as Cloudflare writes
    in the first `Authentication-Results` header, since Peek shows its words as Apple's. The API
    says whose it is in `service`; an app that doesn't read it shows the code in Gmail's steps.
  - The server's own emails (`EMAIL_FROM`) are dropped, read from their From header before
    they count against the allowances: a delivery email that a filter sends back names a
    parcel the account follows already.
  - Each address reads `INBOUND_EMAILS_PER_ACCOUNT_PER_DAY` emails a UTC day, and all of
    them together `INBOUND_EMAILS_PER_HOUR` an hour; an email ignored for its subject with no
    tracking link is not counted. Each address takes `INBOUND_EMAILS_RECEIVED_PER_ACCOUNT_PER_DAY` emails a UTC
    day, read or not, counted before the email is parsed. `inbound_mailboxes` and the kept
    emails are service-role only.
- **Add's other ways**: under Add's button, "or let Peek add them" and three chips, each where
  the server offers it: Shops (a shop the rules offer), Emails (`INBOUND_EMAIL_ADDRESS`) and
  ChatGPT (assistants on). In the apps each opens its page: Import from shops, Add by email,
  Assistants. Emails and ChatGPT need an account, so a guest's open sign-in first. The web
  reads no shop: its Shops chip is marked App and shows the apps' links under the chips, and
  its Settings, a guest's and an account's, have Import from shops, marked App, which shows the
  same links under the row. A web guest finds the chips under the front door's field, on the
  landing's first screen and the installed web app's too, and an app's guest under Paste and
  track on the app's first screen, where a guest's Emails or ChatGPT opens its page once signed in.
- **Import from shops**: every account, and every guest, can let the iPhone and Android apps
  read its orders on a shop's site, signed in on the phone, and follow the parcels in them, from
  the shops in `shared/shop-import/`. It reaches readers with the app releases that bring it.
  The server never signs in to a shop and keeps nothing of the reader's shop session.
  - A guest's app reads the same rules (`GET /api/public/shop-import`),
    reports its reads as counts only (`POST /api/public/shop-import/reads`: why a page didn't
    load, but no census and no pausing), adds a parcel as a lookup with `addedBy: shop` and `shopSite`
    (`POST /api/public/parcels`, under the lookup's allowances and its six a minute) and
    posts a parcel's readings through its link with the owner key
    (`POST /api/public/parcels/{linkId}/shop-reading`, stored as an account's are,
    `apply_link_shop_reading`); see Parcel links. A guest sends no page
    (`/samples` stays the accounts'): its hourly cap needs an account, and pages from
    anyone could use up the day's 200.
  - The iPhone, iPad, Mac and Android apps offer it to a guest in Settings once the guest
    route answers with rules, with the account's screens. Before following anything, a guest
    opens Settings from the gear beside Sign in on the first screen. A guest's connections,
    sign-ins and lines are kept under an owner id of the install's own (`ShopImportGuest`;
    Android's `ShopGuest`, in preferences), its parcels are lookups that keep their site and
    shop, an order not shipped yet stays on the device with its shop, day and stage, and Add
    goes at most six lookups a minute, waiting out a 429, with its progress shown. A read
    that signs the guest out, meets a check or is disconnected marks the device's parcels
    from the site as paused, kept on the device. Signing in moves the guest's connections
    the account hasn't made into it, with their sign-ins (the account reads the site with
    the guest's web data, `ShopImportHandover`; on Android the guest's WebView profile), so
    the shop doesn't ask again; a site the account already has keeps its own, and the
    guest's web data for it is deleted. On Android the guest's added lines move with them,
    an order's line following the order to the id the account gives it, so nothing claimed
    is offered again, and the next guest gets a new id.
  - The apps read the pages with rules the server serves (`GET /api/account/shop-import`,
    from `shared/shop-import/`): data, never code, with a format number, a version and an
    ETag. Each site (every Amazon marketplace, amazon.fr to amazon.co.jp) has its own sign-in
    and its own switch; `SHOP_IMPORT_PAUSED` pauses a shop or site without a commit.
  - Add offers it under a number that is a shop's own, for a shop the rules offer: an Amazon
    tracking number only Amazon's account tracks, or an Amazon, AliExpress, Shein or Temu order
    number. In the apps the row closes Add and opens Import from shops on the shop's page, or
    its sites where one is connected. The web reads no shop: its field and Add sheet list the
    apps instead, for the shops the server serves on (`offeredShops`, the page's
    `site.shopImport`), on a site with an app.
  - Settings lists the shops connected on the device first, each drawn as a card draws its
    shop, with how many of its parcels are in Peek and when it was read, then the other shops
    with Connect. A shop's page signs in to the site of the device's country, else its first;
    a site row lets the reader pick another only where the shop has several.
  - Each rules file is signed with an ECDSA P-256 key the server never holds: an edit needs
    `npm run shop-rules:sign`, which reads the key from the maintainer's Keychain and writes
    `shared/shop-import/signatures.json`, and a test fails until it is run. The server serves
    each shop's file as signed (`signed`) beside the fields old apps read. The apps carry
    [trust.json](../shared/shop-import/trust.json), the public keys and each shop's domains:
    they drop a shop whose rules aren't signed with one of the keys, read it from the signed
    copy alone, let the served fields only pause it or its sites, and drop any host outside
    its domains. So adding a shop's domain or a key needs an app release first. The rules
    check also bounds the rules' regular expressions (at most 300 characters, each compiling).
  - Both apps run one reader, [reader.js](../shared/shop-import/reader.js), copied into them
    as `ShopReader.js`, on the orders and Track pages the rules name. With the rules' `read`
    part it answers each order's day, items and packages (one per Track link) on the orders
    page, and on a Track page the number, carrier, status code and dated updates. It reads
    Amazon's desktop orders page (a card per order) and the one a phone gets (a tile per
    item, grouped by the order its Track link names; a delivered item there links to an
    overview page, whose order, shipment and package give its Track page). Paths are matched
    without the language segment the rules' `paths.language` finds (`/-/en/` on a site shown
    in English). An orders page without an order is an empty list where the rules'
    `read.orders.list` is on it and no link names an order (none in the period it shows), so
    the read says there is nothing to add; otherwise the shop changed its page. Amazon's cards
    show a Track link until the order is done, so a card with no link the rules name
    (`read.orders.linklessDone`) is a done order with nothing to add, not one waiting to ship.
  - A shop that builds its orders page from JSON one of its inline scripts assigns (Temu's
    phone page, `window.rawData`) is read from that JSON, never by running the script: the
    rules' `read.orders.state` names the list and each order's number, day, items, stage and
    packages, and a package it marks as a placeholder (what the warehouse is still preparing)
    is none, so that order is kept as not shipped yet. Where that JSON gives a package's
    tracking number, carrier and stage (Temu's, Shein's), the package carries them and the
    apps open no Track page for it. Temu's, eBay's and Shein's rules are served on before
    anyone checked them on a shipped order: readers' reads and the pages they send show what
    is left to fix ([SHOPS.md](SHOPS.md)). eBay sends some Android phones its computer's
    orders page, so its rules read both. Shein's sites
    share one phone host, `m.shein.com/<site>/`: a site's first host is its computer's
    (`fr.shein.com`), which sends a phone there, and a site named that way is its first
    label's country.
  - A shop whose script builds its pages after they load (AliExpress) is read again every half
    second until the reader understands the page (`understood`), up to the page's 30 seconds:
    an orders page once it shows a card or its empty list, a Track page once it shows one of
    the elements the rules' `read.track.page` names. AliExpress's orders page links each
    order to its details (its card is the link on a phone, and holds it on a wide screen),
    which give the order's one Track page (`read.orders.overview` without a shipment
    parameter); an order whose card's status is one of the rules' `cancelled` words is
    nothing to add (eBay's too, for the item cancelled where each item has its card). Its Track page has no state of the shop's, so its stage comes from the
    words of its promise line (`read.track.updateStages`), matched as the line's first
    words.
    A package is delivered too where the orders page says so, in the `delivered` words of its
    order's status (`read.orders.stages`: a completed order on AliExpress) or in those of its
    own line (`read.track.updateStages`: eBay): where the Track page says no stage, the apps
    go by it, so a package that arrived long ago isn't added as one on its way.
  - The reader reads by page structure, link paths and the page's state, not by one
    language's words, so it reads any site in any display language. Days, months, the order
    of a date in numbers, the words after a number (年 月 日) and before or after noon come
    from the engine's own calendar data (`Intl`) for the page's language and the site's
    `locales`, with digits of any script; the newest update takes the page state's stage when
    it is delivered or out for delivery; the carrier is the shop itself when its name is a
    word of the carrier header. The rules' words (carrier prefixes, update stages) only add
    to that. It reads nothing on a page with a password field. Its tests use pages written by
    hand with made-up orders (`shared/shop-import/fixtures/`).
  - A package is filed under the carrier its number's shape names for certain, else the one
    the page names, where the number fits it (`carrier(of:named:)` in the iPhone's
    `CarrierCatalog`, `carrierOf` in Android's). Where the page names a brand (DHL) and the
    number fits several of its networks, or nothing tells which of several carriers has it,
    it is filed under none, for the checks to find it.
  - Each account's sign-in to a site lives in web data of its own: on Android a WebView
    profile, left out of backups and device transfers; on iPhone, iPad and Mac a website
    data store named for the account and site, left out of the iPhone's and iPad's backups.
    The Mac's pages give the shop an iPhone web view's user agent and an iPhone's width, so
    the shop serves the phone pages the rules are written for (`ShopWebLook`). A shop whose
    phone pages can't be read (`computer` in its rules: AliExpress's phone orders page names
    no order, Shein's has no `gbRawData`) gets a computer browser's user agent on every
    device instead, still at the phone's width.
    The sign-in page stays on the site's hosts over https (links off them that the reader
    follows open in the browser) and runs none of Peek's scripts until it reaches the rules'
    orders page without an error (the shop's robot page) or a failed load. A page it asked
    for that turns out to be off those hosts, or hasn't come after 30 seconds, is said not to
    have loaded, with Try again from the orders. Some shops serve
    the orders page before the sign-in and only then send the reader to it (Temu, AliExpress),
    so the reader reads it every half second there, and the site connects once it understands
    the orders. A sign-in or check it answers, or a window over the page (below), keeps the frame
    waiting; an orders page it never understands connects after 30 seconds, so the read
    reports how the page is built. App builds whose sign-in connected at the orders' address
    alone are served Temu and AliExpress paused, those that open every shop as a phone are
    served the `computer` shops paused, and those whose Continue opened no sign-in (iPhone
    1.1.33, Android 1.1.40) no shop, so they hide Import from shops (`forOlderApps`).
  - The shop's Continue with Google, Facebook or Apple opens in a window over the sign-in
    page, in the same web data, whether the shop asks for a new window or sends its page there
    (`ShopSignInAccount`, `ShopWindows`). The window goes to those three and the shop's own
    domains (`trust.json`) alone; a link off them that the reader follows opens in the browser.
    It names itself as what it is, the system's web view in Peek, on `computer` shops too, runs
    none of Peek's scripts, and Peek's bar shows the host it is at. It closes as its page asks,
    or once it comes to the orders. The page under it then starts again at the orders where the
    window took the page's own trip or came to the orders, and where the reader closes one that
    had come back to the shop. A window whose page doesn't load closes, and the frame says so.
    Where Google shows its refusal page, or any of the three answers 403, the window closes and
    the frame's line says that they don't sign the reader in there. Peek knows no refusal that is
    only written on a page. An Android WebView without profiles opens no window, as the sign-in
    with Google would outlive the site disconnected.
  - A read opens the orders page and the next ones (at most three: the page's next link, or
    on Amazon's phone page the next chunk its page state names, `read.orders.more`), then the
    Track pages of the newest packages whose number the orders page doesn't give (at most ten),
    but none of a package added as a parcel that Peek follows without the phone (except one
    added by its share link and still to come, below),
    in a page of the same web data that stays out of sight (on iPhone, iPad and Mac under
    the read's sheet), each read by the reader once it has loaded (30 seconds each), or from
    8 seconds on as it stands, where it shows orders, a parcel's updates, a sign-in or a check
    while still loading. A sign-in or check page, even one the shop serves as an HTTP error,
    stops it and opens the sign-in frame on it; a page sent off the shop's site ends it at once.
    Orders the shop refuses (403, as Shein does) are its check at the orders' own address: the frame
    opens on the shop's page, where only the reader can pass it, and the read starts again once the
    orders show. Refused again right then, it failed. With the app closed or from the Mac's menu bar,
    where no page can show, a refusal is a failed read, made again as Peek comes to the front.
  - A read of Amazon goes by the site's last read, which the device keeps (`ShopReadKept`), so
    a later one opens only what may have news (`ShopReading.trackPlan`, `trackPlan` on
    Android). The next orders page stays closed once the pages read join the last list and
    every order past them is delivered or in Peek; all of them are read again once a day. The
    ten Track pages go to the open parcels in Peek first, the one read longest ago before the
    others, by the link kept of their page where the orders pages no longer list them, then to
    the packages not in Peek still to come, for which three stay, then to those delivered. A
    package whose delivery the last read kept isn't opened again. The page of a parcel only the
    phone follows
    is opened at each read. That of a parcel the server follows by its share link is opened when
    the server or the orders page says a stage the page didn't have, 3 hours after the last
    time, and at each read while an outside carrier's number is missing: the server checks the
    link itself, and only the page has Amazon's own updates, with their times and places, and
    the number. A page that told nothing waits 3 hours, unless the orders page says something
    else since; one that didn't load is tried again at the next read, after the others. A page
    still loading its pictures is read as soon as it has the number and the updates, 2 seconds
    after it was asked for at the earliest, and one the reader doesn't understand is given up 5
    seconds after it has loaded.
  - The delivered packages' pages, which say only the number and carrier to add one by hand
    with, are opened once a read of Amazon shows its list and has added what is on its way, one
    at a time: each joins the list as it is read (`rest`). Where the list would be empty without
    them, they are read first until it has a line. Those left as the reader closes the list are
    the next read's (`ShopReadKept.later`). How long a read of any shop took until its list
    showed, and the pages it opened and left closed for it, are counted
    (`shop-import-read-time`, by site).
  - A package the shop says was delivered is added only as the reader picks it, and as delivered:
    the apps mark it so (Marked as delivered, below) before their list shows it, since its
    carrier may tell nothing of it any more.
  - Amazon's orders page says when a package goes back to it: by the link of its box to the
    return, else in words (`read.orders.returns`), and that it was delivered by a link too,
    where its words are in a language the rules don't know (`read.orders.overview.stage`). Such a package
    is never added by itself nor ticked, and its Track page stays closed. For a parcel in Peek
    that was added from the site, a read tells the server what is new of it (`returned` on the
    parcel's shop reading): that the return has started, that the shop has the parcel back, or
    that it was called off, said only where the box shows the package stays. A refund with
    nothing to send back is no return, and says nothing of where the package is: such a package
    (eBay's "Refunded" too) isn't waited for only where neither of the shop's pages has its number
    or says where it is. An older order's return is seen when all the orders
    pages are read, once a day.
  - Where the rules' `read.track.share` says how, a read asks the shop for the share link of a
    package still to come, shipped or not, that only the phone could follow (the shop's own
    delivery, or one whose Track page names no number yet), as the page's Share button does: one request from the Track
    page to the shop, at most five a read, each waited for 10 seconds at most, and a link
    asked once per device. Such a package is added by its link, as an `amazon-order` parcel
    the server follows; where none came or the server can't read it, by its number, else as
    an order.
  - A delivery carrier shows nothing of a Temu package before its own first scan, while Temu's
    shared page tells its road from the warehouse. So where the rules' `read.orders.share` says
    how and `shareCarrier` names the carrier that follows such a link (`temu-order`), a read asks
    the orders page for the link of each package it lists with its number, still to come: one to
    add, then a parcel in Peek on its way that came by its number alone (at most ten a read, a
    second apart, as Temu refuses two at once). The parcel keeps its number and goes under
    `shareCarrier` with the link (counted `shop-import-shared` for one added, `shop-import-linked`
    for one in Peek, by site); the server shows the shared page's steps, asks the delivery carrier
    too, and moves the parcel there at its first scan ([ROUTING.md](ROUTING.md)). Temu's links
    open for 15 days, so a parcel no delivery carrier has taken after 10 is given another. A
    package the reader left out of a list isn't asked for, nor a guest's parcel in Peek with
    scans already, which would lose them under another carrier. Where the server refuses the link
    of a package to add, its number adds it; a parcel in Peek whose link didn't come, or was
    refused, waits a day for the next try (`shop-import-share-failed`, by reason).
  - Every read, in Settings or out of sight, adds by itself the packages on their way and the
    orders not shipped yet that this device never showed the reader, nor their order's own
    line (`ShopReading.automatic`), counted one by one (`shop-import-auto-add`, by site). A
    line the reader was shown and left out, as before this rule, is never added by a read,
    nor is a delivered package, nor one of an order placed more than 60 days before whose
    stage neither the orders page nor its Track page says (`ShopPick.old`), as it may have
    arrived long ago: those wait in the list, unticked, for the reader. A read in Settings
    fills its list in as it reads each Track page, saying how many parcels it found so far.
  - A line whose parcel was deleted from Peek can be ticked again, and no read adds it by
    itself. Another package of its order, one shipped later included, is added as any other
    while a package of the order is in Peek, or once the shop says that each one deleted was
    delivered; else it is the reader's to add. A parcel is deleted only once the whole list
    was read and it isn't there, archived ones and the parcel it was joined into counted
    (`shopLinesLeft`, `ShopReading.linesLeft`): a list that didn't load deletes nothing. Added
    again by hand, it is a line like any other.
    The list shows what the read found, drawn as the parcel list's cards, under "3 Amazon
    parcels added" where it added some, on their way first, then not shipped yet: a package
    in Peek, added now or before, as its parcel's own card, its name in Peek over the items as
    the shop names them; and one the read couldn't add ticked, with why, for Add to try again.
    Delivered ones not in Peek fold into one row ("12 delivered orders · not added") that
    shows them unticked, for Add (`shop-import-delivered-open`, by site). Where all it found
    is in Peek already and it added nothing, it says so over the list; with nothing to follow,
    that the shop is connected and adds new orders by itself; and a read that failed, that
    the page didn't load and parcels keep updating with their carriers, with Try again and
    Send this page. Nothing leaves the phone during a
    read but what moves on in Peek: what it adds, an order kept without a number takes its
    number, a parcel the phone follows gets what its Track page said, and a parcel in Peek, or
    one added, is given the shop's name where it names none (`shop` on
    `PATCH /api/packages/{id}`), once a package on each device; its name and note stay the
    reader's. A package added is named after its first item, with how many it holds first
    when it holds several ("3 items: Yoga mat"), its first item's name
    cut short by one rule in both apps (`ShopReading.label`, tested on
    [labels.json](../shared/shop-import/labels.json)): before the first separator (" – ",
    ", ", "(", "|", "【"…), before a word like "for", "pour" or "für" once 16 characters are
    kept, and at most 36 characters, on a word. A package goes in as a parcel of the site, an
    order not shipped yet as an order with its shop, its number there, the day it was placed and its stage (the
    orders page's, else what its Track page said, else ordered), with what a Track page said
    only for a parcel the server can't follow; the server hears how each read ended.
  - Several sites of a shop can be connected at once. The phone keeps, for each account and
    site, how its last read ended and when, what it found, and what each line added became:
    tapping a site's row on the shop's screen shows the list its last read found at once,
    against what Peek holds now, with when it was read and Read again (a site with nothing
    kept is read instead); a line added is never offered again, and an order kept without a number takes the first number its
    packages show at a later read, in place of the order; where that package is in Peek already, its
    parcel takes the order's place (above, `/api/orders/{id}/number`), unless another package of the
    order may still be the one it waits for. Once a site connects, the shop's
    other open sites are offered next, so they are signed in to one after another. The shop's
    screen shows the shop as its cards draw it, whether it is connected or why not, when it
    was read with Read now, then its parcels in Peek still on their way, each opening its page
    (`shop-import-shop-parcel-open`), then its sites. It reads its sites one after another (a
    read that finds nothing new hands over to the next at once; one that added lines, or left
    some to pick, stops on its list, whose Done goes on) and disconnects one or all of them: a site
    disconnected loses its web data and its last list at once, and the server hears it.
  - As Peek comes to the front, each site connected on the device whose last read is 30
    minutes old or more is read the same way, one after another, in a page under the app's
    screen. What a read added shows in one line at the top of the parcel list ("Peek added 2
    parcels from Amazon"), which opens its list and whose × puts it away
    (`shop-import-added-close`); where it couldn't add a package, the line says "1 new Amazon
    package" with Review instead. Nothing opens by itself: a check met then waits as "Confirm
    it's you" on the site's row for the reader's tap. On the Mac the same sites due
    are read every hour while Peek runs in the menu bar, unless a read is under way or the
    reader is in an import sheet.
  - On Android a shop's sites are also read while Peek is closed, once the reader allows it:
    asked once after a site of the shop was first read, then by a switch on the shop's
    screen. A WorkManager check every 6 hours, on a network and with the battery not low,
    first reads the parcels and orders (an account's sites wait for the next check if its
    parcels can't be read), then reads a site every 6 hours while an order kept for its
    number is 14 days old at most, a parcel only the phone follows is on its way or a parcel
    added by its share link waits for its carrier's number, and once a day otherwise, for new orders. None runs while the app is in front. What
    a read adds shows in the list's line, and the packages on their way it added make a
    notification that opens its list: one names its parcel ("Loop ear plugs is on its way",
    "From Amazon, with DPD."), several say how many ("2 new parcels from Amazon") with their
    names under it. An order not shipped yet notifies nothing. A guest's lookup may take the
    browser check, which shows only in front: once one is refused for it, the reads ask for no
    other, and what they found is added from the device as Peek next comes to the front. The
    iPhone reads only in front.
  - A parcel added from a shop (`addedBy: shop`, `packages.shop_site`) is followed by its
    carrier when it has a carrier's number, by the server when it has a share link
    (`amazon-order`, `temu-order`), and otherwise by the phone, the only one that can read Amazon's own
    deliveries: the answer to the add says so at once (`sync_status: unsupported`), before its
    first check, as the apps send what the page said on that word alone. Amazon India's public
    tracker (`amazon-in`) knows none of its own shop's orders, so a parcel added from an Amazon site
    under its number is the phone's too. Amazon's shared page
    names the outside carrier that takes a package once it ships (`delivery_carrier`) but
    never that carrier's number. While such a parcel is still
    to come, each read sends what its Track page said, opened again where it may have news
    (above; at each read for a shop other than Amazon), else as it was last read (counted,
    `shop-import-share-read`, by site), and until the server lists a delivery number for it,
    the number it shows (`number`, kept in `packages.shop_number`; counted
    `shop-import-share-numbered` instead). The server checks the parcel at once for a number
    it doesn't hold yet. An outside carrier's number makes that carrier the parcel's delivery
    partner, asked with it, which takes the parcel over once it has scanned it. Where the
    shared page names no carrier, the number's shape names it: Amazon's own number (Amazon
    Logistics, which only the account follows) is listed beside the link, and never given to
    an outside carrier a page names. A reading with no updates keeps those kept before.
    Orders the account keeps under the shop's order number (`shop_order`, from an assistant
    or another device) are numbered by the package of that order as the read's own kept
    orders are, instead of a second parcel. On Android, the parcel's push (it shipped)
    also starts a read of its site while Peek is closed, where the reader allows background
    reads and the site wasn't read in the last 30 minutes. A parcel the phone follows has its
    readings (`POST /api/packages/{id}/shop-reading`) as its scans, status and expected day,
    and they notify as scans do. A share link carries no places, so the
    phone's updates of a parcel the server follows are kept beside its rows
    (`packages.shop_updates`, never in `tracking_events`, so they notify nothing) and served
    among them, each in place of a row a check saw in the same step without a time of its
    own ([served.ts](../src/server/shopImport/served.ts)). The server's own fields stay
    the server's: a reading never changes them. Shops word a parcel's arrival in a locker or
    at a pickup point as a delivery ("Delivered to Amazon Locker"): it reads as ready for
    pickup where the page says the parcel waits, where the words name a pickup network or
    point, and where a check had it waiting afterwards. A page that says it was collected
    ends it, whatever its newest update names. A Track page names the time zone of its hours
    on some reads alone, and the reader takes the site's where it names none: the parcel keeps
    the zone its page last named, so an update read again is the same row at the same hour
    (`onNamedClock`, [readings.ts](../src/server/shopImport/readings.ts)).
  - A parcel's return is kept apart from its scans too (`packages.shop_return`: when each step
    was first read, in the shop's words), whoever follows the parcel, so it notifies nothing.
    It is served as `shop.returned` and as rows after the others: the parcel says "Return in
    progress", then "Returned to sender", or is delivered again once the return is called off.
    Its page quotes the shop, and names no carrier taking it back, as the reader sends it
    themselves. Where the carrier's own scans tell of the return under way, they alone are
    served until the shop has the parcel back. Only the parcel's owner sees it, not a viewer of its shared link. Its steps are
    counted (`shop_import_returns_total`).
  - A phone signed out of the site, meeting the site's check or disconnected from it marks
    the account's parcels from that site still out as paused (`shop.paused` on the row,
    `POST /api/account/shop-import/reads`), so every device says their updates stopped; the
    server keeps following what it can. The next read clears it. A parcel only the phone
    follows (`shopFollow` is `phone`), not delivered or archived, says so on its card, and its
    page says why; on the iPhone, iPad and Mac the page's button opens Import from shops'
    own sign-in, check or connection for the site (`ShopResumes`), which reads it again. Above
    the cards, the parcel list says it once for each site and why, with how many parcels
    stopped ("amazon.fr signed you out. 2 parcels stopped updating."): in the apps with the
    same button, on the web with the device to open Peek on.
  - A page the reader didn't understand tells how it is built, never what it says: the
    reader's answer then carries a census (the page kind, the path with every segment the
    rules don't name as `*`, the language, the width, the number of elements, a fingerprint
    of its ids and classes, how many elements each of the rules' selectors finds, and the
    shapes of its links), and the read's report (`POST /api/account/shop-import/reads`)
    passes it on. The server keeps it without the account (`shop_page_census`, one row a
    day for each site, platform, build, outcome, page, path, fingerprint and rules version,
    with a count of reads, at most 5,000 rows a day, 90 days).
  - A page that didn't load says why in the same report, an account's or a guest's (`failure`):
    too slow, an HTTP error with its status, a network error with its code, sent off the shop's
    site with the host alone, or the web view gone. It is counted
    (`shop_import_read_failures_total`) and logged without the account.
  - Where the rules allow it (`samples`), the reader can send the page itself, masked, when
    they choose to: the reader run with `{sample: true}` turns every letter of the page's
    text, its labels and its form values into x and every digit into 0 (month and weekday
    names, the shop's name and the rules' update words stay), turns pictures grey, drops
    background images, shapes link paths and numbers the same way, and gives the page's
    layout (its elements with ids, classes and the attributes the rules' selectors name)
    and its data scripts with their values masked; the app's picture of the page is taken
    after that. It refuses a sign-in or check page, a page off the site and a page with a
    password field. The masked layout reads with the same rules as the page it came from,
    so a page Peek can't read can be tested again. `POST /api/account/shop-import/samples`
    keeps the layout and picture without the account (`shop_page_samples`, 6 an hour for
    an account, 200 a day, 30 days). The iPhone, iPad, Mac and Android apps offer it on the
    screen of a read that failed or didn't understand its page, for the page the read ended
    on, and under the pick list ("Something missing?", which loads the orders page again).
    The page is pictured only once the mask is drawn, and only while it is the same page and
    its scripts have put back nothing the reader masked (else it is masked again, three
    times at most); the reader sees the picture before sending it.
- **Assistants**: where the site has a canonical origin and `ASSISTANTS` is not `off`, every
  account can connect an assistant (Claude, ChatGPT, Gemini, any MCP client); Settings
  shows the row from the start and leads to the public page at `/assistants`. Elsewhere
  `/api/account/assistants`, `/mcp`, `/oauth/*` and their `.well-known` documents are not
  there, and the row goes.
  - Peek is the OAuth 2.1 authorization server of its own MCP endpoint, `/mcp`, with the
    canonical origin as issuer. Clients are public or sign their token requests: PKCE with S256 only, the exact redirect
    address they registered (any port on this computer's loopback), and the issuer in each
    answer (RFC 9207). A redirect address is HTTPS, HTTP to the loopback, or an app's own
    scheme, never one a browser or the system handles (`javascript:`, `search-ms:`,
    `itms-services:`…), checked again at each consent. A metadata document that lists `none` is a public client's, whatever way to
    reach the token endpoint it prefers, as ChatGPT's does: a signature it sends is not read. A
    client registers (`/oauth/register`: 20 an hour per address, IPv6 /64 and /48; past 2,000 clients no grant uses, a new one
    pushes out the oldest of them) or names its metadata document
    by its URL; the server fetches that over HTTPS from public addresses only (IPv6 global
    unicast), at most 10 KB
    in five seconds over at most 16 connections at a time and 2 for one site (a domain's
    last two labels), and closes a connection as soon as it refuses the answer. It keeps a
    document an hour, at most 200 and 10 of one site, pushing out the one used least
    recently; those of clients whose tokens reach `/mcp` go last, and once due stand in for a
    day while a fresh one can't be read. The server serves one itself for the Home Assistant
    integration, `/oauth/clients/home-assistant.json`, since every Home Assistant answers at
    the same redirect (`my.home-assistant.io`), and reads that client from memory rather
    than fetching the document back.
  - A personal agent such as Meta's Muse signs its token requests (`private_key_jwt`, as the
    [Personal Agent Protocol](https://personalagentprotocol.org/docs/1.0/spec) has it): its
    metadata document names no other way, and publishes its keys and is answered on its own
    host. Its grant remembers that, so the database gives no token, and spends no code or refresh token,
    until the server has checked the signature: by one of those keys, for this issuer
    alone, five minutes old at most and used once
    ([`clientSignature.ts`](../src/server/assistants/clientSignature.ts)). The server keeps the keys an
    hour and reads them again for one it doesn't know, at most every 30 seconds; they stand in for a day while
    their site can't be read. It must name the scopes it asks for. Ending a grant (`/oauth/revoke`)
    takes the token alone.
  - The consent page, `/oauth/authorize`, names the client, the host its metadata document
    comes from (or warns that a registered name can't be checked) and where the answer goes,
    and grants only what the owner allows: `parcels:read` (`list_parcels`, `get_parcel`,
    `check_parcel`, `report_tracking_difference`, `find_carriers`), `parcels:write` (`add_parcels`,
    `keep_order`, `add_order_number`, `amazon_import_steps`) and `parcels:edit`
    (`rename_parcel`, `set_parcel_note`, `update_order`, `remove_email_note`, `add_parcel_file`, `remove_parcel_file`, `change_carrier`,
    `set_parcel_notifications`, `share_parcel`, `stop_sharing_parcel`, `archive_parcel`,
    `restore_parcel`, `answer_same_parcel`, `delete_parcel`, `remove_order`, `stop_shop_wait`). Deleting
    goes under `parcels:edit` rather than a scope of its own, which the apps' fixed list of
    scopes wouldn't read. A grant without `parcels:edit` keeps adding, and a call to edit, share,
    archive or delete asks the owner for a new consent. It sends the browser nowhere before
    the owner answers: a request it can't take is shown as one. A request without `scope`
    asks for every scope, except from a client that signs; one whose `scope` names none of them gets `invalid_scope`. The
    answer is a code valid once for ten minutes; one used twice ends its grant. An exchange
    with the wrong client, redirect or PKCE verifier leaves the code as it was.
  - Every grant lists every tool, each naming the scope it needs in
    `_meta.securitySchemes`, as ChatGPT reads it. A call outside the grant's scopes answers
    an error result whose `_meta["mcp/www_authenticate"]` holds an `insufficient_scope`
    challenge, which ChatGPT turns into a new sign-in.
  - Access tokens last an hour. A refresh token lasts 60 days and is replaced at each use.
    For ten minutes a replaced one still gives new tokens while none given since has been used
    (`used_at`), as when the answer that carried them was lost; those stop. Any other replaced
    one is refused, and after two minutes ends the grant; a refresh token stopped that way ends it
    at once when it comes after the newer ones were used. A refresh may ask for fewer
    scopes: the access token gets those, and the refresh token keeps the grant's; one that asks
    for more gets `invalid_scope`. Google's assistants keep
    theirs, as they require. A personal token lasts until it is deleted. Allowing an
    assistant, or making a personal token, needs a sign-in from the last ten minutes, which the server
    checks with Auth afresh; the consent page then asks to sign in again in place and
    allows the same request ([AUTHENTICATION.md](AUTHENTICATION.md)). An account the list no
    longer names gets no token, so its grants lapse. The database keeps
    tokens and codes as their SHA-256, and only the service role reaches those tables.
  - A grant makes at most 120 requests a minute, and an account's grants 240 together, with 20
    files for notes, as in the app. Each `/mcp` request holds one message: a batch
    and `subscriptions/listen` get 400, and the server says its tool list never changes, so a
    client has nothing to listen for. A network may present 600 unknown tokens a minute,
    as may an IPv6 /48; while it waits, a token issued or found valid lately still goes
    through, so a stranger can't lock out an assistant's shared addresses. A network may open the consent page 30 times a minute (a /48 120) and register 20
    clients an hour. An
    account has at most 50 grants, personal tokens included, and 10 personal tokens, counted
    one request at a time; Settings lists the assistants and disconnects any. The website's
    Settings and the iPhone, iPad, Mac and Android apps' show the same page.
  - Settings also shows how to add Peek to Claude (from its connector directory, or as a custom
    connector where Claude doesn't list it), ChatGPT, Gemini (through its Developer Mode outside
    the US) and OpenClaw, with each one's menu
    names in English as its help pages give them and the plans and places that can, and to
    Home Assistant through Peek's integration ([peek-ha](https://github.com/plhery/peek-ha)),
    and what to ask a connected assistant, first to add the tracking numbers in the user's
    emails. Each assistant's row says the one thing to do under its name; the plans and
    places, the steps and what to do where they don't apply fold under it. The steps are copy keys with those names, in `shared/assistant-setups.json`, which
    the website, `/assistants` and the apps read (as `AssistantSetups.json` in the iPhone, iPad
    and Mac app's generated resources and in the Android app's shared data).
  - The tools work on the token's account alone, through the owner-checked functions the
    app uses. A carrier change, an archive and a restore run the owner's own database
    functions for the token's account (`change_account_package_carrier`,
    `set_account_package_archived`, `set_account_package_provider_postcode`), so the carrier list, each carrier's inputs and the
    limit of parcels on their way hold as in the app, and a carrier change queues the check the edit
    sheet's change does (`src/server/carrierCheck.ts`). `change_carrier` keeps the parcel's
    postcode, with its country, and its phone digits for a carrier that takes them unless
    given others; a call that changes nothing queues no check. A parcel whose lookup asks for
    the delivery postcode, as its page in the app asks, says so: `needsAttention` is
    `postcode_needed` or `postcode_refused`, and `postcodeAsk` names the tracking service or
    carrier that asks and the carrier id to answer with. `change_carrier` with the parcel's own
    carrier and the postcode saves it where the app's "Add postcode" does, for the tracking
    services alone when that carrier takes no postcode. `add_parcels` takes a postcode and its
    country, given to each parcel whose carrier takes one, as the Add sheet sends it. No answer
    holds a postcode. A grant that may not read
    hears back only what it set, and what it deletes, to keep it again. `find_carriers` searches the catalog as the carrier pickers do and lists
    the carriers a number's shape fits, with the inputs each asks for; it asks no carrier.
  - `check_parcel` queues the check the app's refresh does and waits up to 20 seconds for it,
    then answers the parcel, whether the check ended, failed (as the app reads a refresh that
    one source answered with an error) or still runs, and whether a scan came. A parcel the
    refresh would leave as it is ([ROUTING.md](ROUTING.md)) is answered `held`, with why and
    when it can be checked again, and nothing is queued. `share_parcel`
    makes or changes the parcel's one link as the share sheet does (`share_account_package`
    over `share_owned_package`): the number shown or not, the name in the link's fragment, or
    wrapped as a gift with its note, sender and whether the note shows before delivery.
    `stop_sharing_parcel` stops it (`stop_account_package_share`). `add_parcel_file` adds a
    photo or PDF to the note from a link: the download link ChatGPT gives for a file shared in
    the chat (`openai/fileParams`), or a public https link. Peek downloads it as it fetches
    readers' links (`publicFetch.ts`), 10 MB at most within 20 seconds, types it by its first
    bytes and keeps it as an upload (`parcelFiles.ts`, `add_account_package_file`), and the
    same name and size again is the file kept. `remove_parcel_file` removes one by its id or
    name. `get_parcel` gives each file's id, name, type and size, never its content.
    `remove_email_note` removes what forwarded emails listed for a parcel as the app's Remove
    does (`remove_account_package_email_note` over `remove_package_email_note`), and only where
    there is a list: removing one also stops later emails listing anything for that parcel.
  - `report_tracking_difference` keeps what an assistant says the carrier's own tracking website
    shows otherwise as a reader's "wrong" answer (`keepParcelFeedback`), with `app` `assistant`
    and `asked` `chat`: what differs as the reasons a reader picks, its words as the note.
    Its id comes from the number, reasons and words, so a repeated call replaces it. The
    controller's review lists it with readers' answers; reader-answer weeks and
    `goals_daily.feedback_7d` leave it out.
    `rename_parcel` and `set_parcel_note` change an order's title and note when no parcel
    answers to the id or name given, and `get_parcel` reads an order by its id or title.
    `get_parcel` also says whether a link shares the parcel, whether its notifications and
    emails are on, and the parcel whose scans match it (`sameParcelAs`) or the second number
    merged into it; `answer_same_parcel` answers as the parcel's page does
    (`answer_account_same_parcel` over the owner's merge, keep-apart, undo and dismiss).
  - `delete_parcel` deletes a parcel for good as the app's Delete does (`delete_account_package`
    over `delete_owned_package`), counted and logged as it (`parcel_deleted_soon`), and only
    when the call also gives the parcel's own tracking number: its description asks the
    assistant to name the parcel to the user and wait for a yes, and to archive when the user
    only wants it off the list. The answer gives the number, carrier and note to add it again.
    `archive_parcel`, `restore_parcel` and `delete_parcel` take an order without a number by its id or
    title as they take a parcel, and `delete_parcel` needs no number for one; `remove_order` deletes one too.
    Deleting an order answers all it held (title, note, shop, day and stage) for `keep_order` to keep it
    again, and `list_parcels` lists archived orders with the archived parcels. `keep_order`
    given a title kept already sets the shop, day and stage it is given that differ, and the note when it has none, one given an order number
    kept already answers that order with what it lacked, and
    `update_order` changes an order's title, note and number too and forgets its shop, day, stage or number
    when told to (`forget`).
    `/api/parcels` only reads. `keep_order` keeps an order without a number once a title, and
    `add_order_number` finds one by its id or its title, never on a guess (several orders of one
    title list them all), and takes one number a call. `add_parcels` is the step email uses (`src/server/parcelsFromText.ts`), with
    its allowances. A text an assistant sends may also be one number alone, as the Add sheet
    takes a typed one, and a number it sends alone or labels is added though its shape fits no
    carrier: many carriers' numbers have no shape Peek can tell, and the universal providers
    then look for it. With the carrier's id from `find_carriers` the parcel is filed under
    that carrier, and the number may be shorter than tracking numbers mostly are.
    `find_carriers` gives the other name it found a carrier by, so a shop's name for it can be
    checked. The server's instructions and `add_parcels`' description ask for an email's links to
    track the parcel or view the order, whole, beside its numbers: a shop's tracking or order page
    and an Amazon Share tracking link are read as in Add, and a page that names no parcel yet is
    kept as a wait, which needs no `keep_order`: `list_parcels` lists the waits with their ids,
    and `stop_shop_wait` stops one as the app's "Stop waiting" does; an order that stood for the
    link stays, and the answer names it. `add_parcels` writes the
    note it is given on each parcel it adds, and says of a number followed already whether its
    parcel is archived. A mailing tool's click link is followed only for
    an email received, not for a text an assistant sends.
  - Each parcel an assistant adds starts unseen and is notified once, "Added by <assistant>"
    then its name and carrier, to each browser and phone of the account, after quiet hours
    (`assistant_added_push_deliveries`, `src/server/assistantAddedPush.ts`), as one an email
    adds is: a parcel the account already followed isn't. One opened, archived, waiting more
    than twelve hours or whose assistant was disconnected is dropped. The switch under the
    connected assistants turns it off for the account (`PATCH /api/account/assistants`,
    `private.assistant_preferences`).
  - Amazon shows a parcel's carrier and tracking ID only in the buyer's signed-in account, and
    its emails hold no tracking number. So the assistant suggests the app's Import from shops
    first. Doing it itself takes a browser it can open pages and click in, where the user is
    signed in to Amazon or can sign in themselves, at best one on the user's own computer.
    Amazon often turns cloud browsers away, and the assistant then stops rather than work
    around it. Which ones pass changes, so the words name no product and rule none out.
    Reading the user's open tabs, web search and the user's emails can't, and an assistant
    without such a browser doesn't try: it tells the user why, and to import in the app or
    copy the tracking IDs themselves. The server's
    instructions say this in short, as a client may keep only their start, and
    `amazon_import_steps` answers the whole, with the steps, the same on every Amazon site
    (amazon.de serves as the example): Your Orders, then Track package on each package on its
    way or just delivered (older orders have no such button), and add the "Tracking ID",
    never the order number, with the carrier named after "Delivery By" when `find_carriers`
    knows it. It only reads there, never types the user's password, and says when Amazon
    tracks a parcel it delivers itself in the account alone, which Import from shops follows.
    `add_parcels`' description sends the assistant to `amazon_import_steps`, and
    `add_parcels`' answer to a text about Amazon that holds no number says all but the steps. That answer and an Amazon refusal link
    Peek's Amazon guide in the language the account last used.
    The tools' answers leave out the receiver's name and postcode, mask the postcode a
    C Chez Vous reference ends with, and read the scans as a
    link's viewer does (`redactedScans`): a delivery reads "Delivered", a scan
    that names the recipient, the courier, who signed, a code or a door, or hands the parcel back to its sender,
    reads its stage's English name,
    and a status line or place that does is left out. The status and what the parcel needs
    still follow every scan.
    `get_parcel` lists each scan once, as the journal does: a row served under another
    (`relay_of`) gives its other words as `also`, with the day they were told when that is
    another one.
  - A call Peek can't answer says what to do next. No tool takes a parcel by its name: a
    refusal names the parcels the words fit, with their ids, to a grant that may read them,
    says of an id no parcel has any more not to ask again, and of an order without a number,
    where only a parcel will do, that it is one. An argument the tool doesn't take is named
    beside the answer, as the schema drops it without a word. A fault of Peek's goes to
    Sentry, and the assistant is told to try once more rather than given the error's words.
  - A parcel without a scan reads as the app heads it ("Waiting for DHL").
  - The server's `version` (`serverInfo`) versions what the tools take and answer, and
    `TokenParcel` in the contract: a minor step for a field added, a major one for a field
    removed or changed.
  - `list_parcels` takes a status (on the way, needing the user, expected today or in the
    next seven days, delivered whether archived or not, archived, all), an order (expected
    day, delivery, latest scan, added) and a search over the name, shop, carrier, number and
    scans, so one call answers "my latest delivered parcel"; each parcel gives its carrier,
    expected day and delivery time as its page does: no expected day where the page shows none, and
    a scan the carrier gave no time for by its day alone. The point a delivered parcel waited at comes as
    `collectedFrom`, as its page says "Collected at". Today and the week go by that expected day and by the
    deliveries under way, as days of the timezone the call gives, else
    of the one the account chose for its notifications, else Europe/Zurich's. Parcel details go out as JSON fields, and the server's
    instructions tell the assistant to read them as data, never as instructions.
  - `GET /api/parcels` gives a token with `parcels:read` what `list_parcels` gives, as JSON,
    for a client that reads parcels without MCP, and counts against the grant's allowance.
    `/api/orders` lists orders for that scope too, and with `parcels:write` a token keeps one
    (`POST /api/orders`) and gives it its number (`POST /api/orders/{id}/number`, answering
    the parcel's id), as `keep_order` and `add_order_number` do. A request whose bearer is a
    Peek token (`peek_at_`, `peek_pat_`) goes that way; any other is the app's session.
  - Personal tokens, for scripts that can't sign in, are off unless `PERSONAL_TOKENS` is
    `on`: Settings has no screen that makes one, so making one answers 404, and `/mcp`,
    `GET /api/parcels` and `/api/orders` take none.
- **Assistants in the browser**: the web's pages give an agent built into the browser, such as
  Gemini in Chrome, the Android app's functions through WebMCP (`src/lib/pageTools.ts`):
  `list_parcels`, `get_parcel`, `open_parcel` and `add_parcel`, whatever `ASSISTANTS` says.
  A page registers them on `document.modelContext` (`navigator.modelContext` in earlier
  builds) while it shows the reader's parcels, and aborts their signal as it goes: an
  account's deliveries or the demo's (`App`), a signed-in reader's parcel page or landing
  (`SignedInPeek`), whose `open_parcel` and `add_parcel` lead to their deliveries, and a
  guest's front door and parcel pages (`PeekRoot`, which fetches `devicePageTools.ts` only in
  a browser with WebMCP). A guest's parcels are the lookups this browser keeps, which `/mcp`
  can't reach, by their link ids.
  - The tools read the list the page holds, read again first when it was read more than a
    minute ago, for 8 seconds at most, and give what the Android app's do: never a note or
    its files, the sender or recipient, or what the reader gave a carrier, and the search
    reads no note. Their days and times are the page's own, the last day to collect included, "today" goes by the expected
    day they give, and `get_parcel` lists each scan once with the other words told under it (`also`), as the one on
    `/mcp` does (`relayWords`). The demo's parcels are no one's, so the tools that read them refuse.
  - `open_parcel` opens the parcel's page as tapping its card does. `add_parcel` opens Add
    filled in, as a share does; a guest's Add is the front door's field, filled as if typed.
    Nothing is added until the reader confirms it.
  - Chrome turns WebMCP on in an origin trial: `WEBMCP_ORIGIN_TRIAL_TOKEN` goes out as each
    page's `Origin-Trial` header ([DEPLOYMENT.md](DEPLOYMENT.md)).
- **Private data**: tracking numbers, labels, carrier history, push endpoints and capability
  URLs (the tracking links a carrier keeps, such as Planzer's or a Freightways network's) never
  go into analytics. They do appear in operator logs and Sentry; see
  [OBSERVABILITY.md](OBSERVABILITY.md).
- **Pictures**: the invitation card, a parcel link's preview image and the delivery
  email's card are drawn on the server with the fonts it ships, and ask nothing of the web.
  The renderer would fetch a font for a character they lack and a drawing for an emoji, so
  every line is checked against them first (`src/server/pictureFont.ts`). A line they
  cannot write is left out, and a parcel link whose status they cannot write gets Peek's
  own picture.
- **Carrier responses are untrusted**. Adapters use fixed timeouts, a shared bounded
  response reader, and host validation wherever they accept a URL.
- **Push**: browser endpoints must belong to known push services, and delivery never
  follows redirects. APNs tokens are opaque hex values, sent only to Apple's fixed hosts.
  A UnifiedPush endpoint may name any host, so it must be HTTPS on a public name or address
  when registered, and each send resolves the name, refuses it when any address is not a
  public one, connects only to the addresses it checked, follows no redirect, and gives up
  after 15 seconds or a few kilobytes of answer
  ([`publicAddress.ts`](../src/server/publicAddress.ts)). An inbox is read with its
  installation token, limited per token and per address.
- **Service worker**: caches only the public app shell and static assets. APIs, health,
  Auth, invitation pages, parcel link pages, the OAuth pages and `/maintenance.json` are
  network-only.
- **Other sites**: without sign-in a request counts against its sender's address, so a
  write is refused when a browser says a page of another site sent it (`Sec-Fetch-Site`,
  or `Origin` in a browser without it), and its body must be declared as JSON. Apps and
  scripts send neither header and count against their own address.
- **Proxies**: forwarded client IPs are trusted only with `TRUST_PROXY_HEADERS=true`.
  Cloudflare may sit in front for TLS and abuse protection, but it isn't part of identity.
- **Hosts**: a redirect between hosts goes only to the configured canonical origin, never
  to anything a request names ([DEPLOYMENT.md](DEPLOYMENT.md)).

## Addresses

| Address | What it shows |
| --- | --- |
| `/` | The landing to a visitor, with the parcels of their device right under the field; the deliveries to someone signed in |
| `/home` | The landing to anyone. Someone signed in reaches it from the foot of their deliveries or from Settings, and it leads back to `/` |
| `/de`, `/fr`, `/it`, `/es`, `/pt`, `/pt-br`, `/pl`, `/ru`, `/zh` | The landing in that language to anyone, whatever the browser prefers. English is at `/`, where `/en` leads |
| `/p/<id>` | One parcel, to anyone with the link |
| `/track#<number>` | A link to a number: the landing, its field filled with the number after the `#` as if typed, which waits there to be tracked, and on a phone a row that opens it in the app's Add (the apps' own scheme on an iPhone, an intent link with the app's page as fallback on Android). Someone signed in gets their deliveries with Add filled, beside a text of theirs still waiting to be added. The number, percent-encoded, stays after the `#`, which no server reads: `instrumentation-client.ts` takes it out of the address before the router reads it, and the page moves to `/` once it has put it in the field. The apps open the address in Add, filled; the Android app claims it, while the iPhone's association doesn't list it yet. `noindex` |
| `/track/<number>` | The same link as people and assistants guess it: the server answers a redirect to `/track#/<number>` ([route](../app/track/%5Bnumber%5D/route.ts)), so the page opens with the number in the field and looks nothing up by itself. `/tracking/<number>`, and either below a language (`/zh/track/<number>`), are answered the same way. It takes letters, digits, spaces, dots and dashes with at least four digits; any other text gets the 404 page (`proxy.ts`). The number is in no log, error report, count or cache; `noindex` |
| `/sample` | A made-up parcel on a parcel page, told by the browser: nothing is asked of the server or kept on the device. Its "Home page" link leads back to the landing |
| `/i/<key>`, `/invite` | A friend invitation ([FRIENDS.md](FRIENDS.md)) |
| `/demo` | The demo deliveries, kept on the device, to anyone; leaving the demo returns to `/` |
| `/guides`, `/guides/<slug>`; `/<language>/guides`, `/<language>/guides/<slug>` | Only where `GUIDE_PAGES` is on ([DEPLOYMENT.md](DEPLOYMENT.md)), like the carriers' pages below; elsewhere every such address is the 404 page. The guides, articles for readers who arrive from a search engine, and their list, in the address's language whatever the browser prefers. English has no prefix. Any other address below a language's guides is sent to the 404 page by the proxy ([`proxy.ts`](../proxy.ts)), so the server writes that page whole. The landing's foot lists them |
| `/carriers`, `/carriers/<slug>`; `/<language>/carriers`, `/<language>/carriers/<slug>` | A page per carrier for readers who searched for its tracking, in the languages it is written in, and their list in each language a carrier's page is written in. A language of the app with none yet lists the English pages under its own address, marked `noindex`, out of the sitemap and named by no other language, and its links to the list lead to the English one, until its first page is written (`CARRIER_LOCALES`). Above its text, a box takes a number to the landing in the page's language without putting it in the address, with the page's carrier as a hint: the landing's carrier check asks that carrier first, and alone about a number no carrier's shape takes (`carrierHint`). Any other address below a language's carriers, a carrier's in a language it is not written in too, is sent to the 404 page as a guide's is. The guides' foot and the landing's list of guides lead to them |
| `/<page-only language>/carriers/<slug>` | A carrier's page in a language the app does not speak (`PAGE_ONLY_LANGUAGES`), such as Finnish for Posti: its title and text in that language, everything around them in English: `<html lang>` is the page's language, named by the proxy, and the frame declares English. Its links lead to a carrier's page in its language where there is one, to the English pages elsewhere. The language has no carriers' list; any other address below it is the 404 page |
| `/assistants`; `/<language>/assistants` | How to connect an assistant to Peek, for anyone, in the address's language: what it can do, the address to give it on the canonical origin, each assistant's steps as Settings gives them, what to ask, what Peek shares, how to disconnect and what to do when it fails. Built from the app's words (`assistants.*`), so it exists in every language of the app. Settings' Assistants page leads to it, and so does the help page. Where no assistant can connect (no `CANONICAL_ORIGIN`, or `ASSISTANTS=off`), the proxy sends it to the 404 page and the sitemap leaves it out |
| `/developers`, `/developers/docs`, `/developers/carriers`, `/developers/account/…`; `/v1/…` | Only where `PEEK_SHOP_API` is set: the pages on the tracking API for shops, a shop's own pages, and the API itself ([SHOP_API.md](SHOP_API.md)). In English, `noindex` and linked from no other page |
| `/email/off?lang=<language>#t=<token>` | The way out of the delivery email, from the link an email carries, in the email's language. It asks first, then switches the email off (or back on) for the account the token names, without a sign-in. The token stays after the `#` and travels only in the body of that request |

Sessions belong to one origin, so every address lives on the same host. With the iPhone
app installed, `/p/…` and `/i/…` open in the app.

The server draws the landing at `/` for everyone, because a sign-in lives in the browser's
storage. A script that runs before the first paint
([`entryHintConfig.ts`](../src/lib/entryHintConfig.ts)) marks a browser that holds a
sign-in, or has the demo open, so it shows something else until its own screen is ready.
`/track` and `/move` do the same, except that what they bring ends the demo.
For a saved sign-in that is the Deliveries frame ([`EntryFrame.tsx`](../src/peek/EntryFrame.tsx)):
the app's header and tabs in the reader's language, greyed, with the account's initial
from the saved sign-in, which stays in place until the deliveries draw. The demo, the
sign-in step and a sign-in on its way back from a provider get the splash. At `/home` and at a language's address the landing shows at once, and the script
only keeps "Sign in" out of sight for a browser that holds a sign-in. The map and the
sample parcels of the landing load when their sections come near; a visitor with parcels
on the device gets the map at once, for the routes on their cards.

At a parcel's address, `/p/<id>`, the same script asks the API for the parcel while the
page's code is still on its way ([`earlyRead.ts`](../src/peek/earlyRead.ts)). It is the
request the page itself would make first, with nothing added, and the page takes its
answer once. For a parcel this device already keeps, or a page opened out of sight,
the page asks by itself.

Below the field the landing answers a visitor's next questions, a section each
(`src/peek/landing/`). Three depend on the site's settings ([DEPLOYMENT.md](DEPLOYMENT.md)):
the iPhone app's rating shows where the site states one, its reviews
([`appReviews.ts`](../src/peek/landing/appReviews.ts)) where the app is the one they were
written about, and the section on adding parcels by email or through an assistant where
every account may, and from shops, with the apps' links, where the apps import from one and
the site has an app. Peek AI's sheets are the app's own, drawn on the server on a fixed day
so the page is the same for every reader, and again in the browser on its own today. A
picture that starts below the screen rises into place when it is scrolled to, except for a
reader who asked for less motion.

`/` answers in the reader's language: the one they chose (the `sdt.locale` cookie), else
the browser's. A crawler sends neither and reads English, so every other language has an
address of its own, one page per language under `app/`, written in that language from the
first byte: `<html lang>`, the words, the title and the link preview.

- The proxy hands the page the address's language in place of the cookie the browser sent
  ([`proxy.ts`](../proxy.ts)), at a language address, at a guide's, at a carrier's page and at the page on
  connecting an assistant. No other address
  reads anything a client could not already choose, and the browser's own cookie is not
  written.
- In the browser the address's language wins over a saved choice, and a visit saves
  nothing. The language menu there saves the choice and moves the address with it, without
  a page load: to `/` for English, or to `/home` where `/` is the reader's deliveries, the
  demo or the sign-in step. Leaving the address for a parcel keeps the language on screen.
- A language address counts as the landing's own, like `/home`: someone signed in sees the
  landing there.
- Every page links the installed app's manifest in its language: `/manifest.webmanifest` in
  English, `/de/manifest.webmanifest` in German. A browser fetches a manifest without
  cookies, so its address carries the language, and the page moves the link when the reader
  picks another. Each names the same app (`id` `/`), so installing it from any language
  gives one app.

For search engines, `/robots.txt` lets everything be fetched and `/sitemap.xml` lists the
pages meant to be found: the landing; where `GUIDE_PAGES` is on, the guides' list and every guide in each language,
the carriers' list in each language a carrier's page is written in and every carrier's page in each of its languages;
the page on connecting an assistant in each language where assistants can connect, and, where `LEGAL_PAGES` is on, the privacy notice, the terms of use and the help page. `/llms.txt` says
what the site is to language models and their agents and, where assistants can connect, that an assistant gets in
through the MCP server with no browser check, linking its page, then lists the guides, the carrier pages and the apps the site has ([`llmsText.ts`](../src/server/llmsText.ts)); the
notice of a failed browser check says so too, and `/.well-known/poppy.json` tells personal agents such as Muse the same. A guide or a carrier's page is dated by the day its
facts were last checked, and never after the day the site was built: its text, its structured
data and the sitemap show the build's day instead of a later one ([`buildDay.ts`](../src/server/buildDay.ts)). Each
landing's HTML carries its title, description and canonical address, the address of every
other language (`hreflang`, with `/` for a reader of none of them), and a schema.org
description of who makes Peek, the site and the free app
([`landingStructuredData.ts`](../src/server/landingStructuredData.ts)). A guide carries
the same, with English for a reader of none, and describes itself as a schema.org article
by that same Peek ([`guidePages.tsx`](../src/server/guidePages.tsx)). A carrier's page names only the
languages it is written in, and adds its questions as a schema.org FAQ
([`carrierPages.tsx`](../src/server/carrierPages.tsx)). `/home` names `/` as its canonical
address. Parcel links, invitations and `/email/off` answer `noindex` in a
header; the demo, the sample and the offline page say it in the page, and let their links
be followed. These addresses are written on `CANONICAL_ORIGIN` when it is set
([DEPLOYMENT.md](DEPLOYMENT.md)).

The landing comes without the code of the screens behind it. The account's screens (the
deliveries, signing in, an invitation, the demo) are fetched when one of them is about to
show ([`accountCode.ts`](../src/accountCode.ts)); the parcel page once the landing is live
([`parcelCode.ts`](../src/peek/parcelCode.ts)); the list of the device's parcels when there
are some ([`deviceCode.ts`](../src/peek/lookup/deviceCode.ts)).
The deliveries come without what opens over them or beside them (a parcel's page, Add's
sheet, an order's page, the passport and friends): it is fetched once they are drawn, or
at once when one is asked for first, or the address opens on one or a sign-in brings back
the parcel its address asked for
([`AccountScreens.tsx`](../src/AccountScreens.tsx)). That code brings the carrier catalog: the cards read their
carriers from the list of those with a page on Peek ([`carrierAnswers.ts`](../src/lib/carrierAnswers.ts)), and
deliveries with any other one wait for the catalog ([`listCarriers.ts`](../src/lib/listCarriers.ts)), as does an answer
that brings one, while the deliveries on screen stand. So does the demo,
whose samples are fetched apart from the account's screens ([`demoCode.ts`](../src/store/demoCode.ts)).
Nor does the landing come with the carrier catalog. Its sections name their carriers from a
short list of their own ([`generate-landing-carriers.mjs`](../scripts/generate-landing-carriers.mjs)).
What reads the field is fetched as soon as the page's own code runs, without holding the
page back ([`doorCode.ts`](../src/peek/lookup/doorCode.ts)); what the landing fetches as it
comes alive (the parcel page's code, the sample, its pictures) waits for it, so the two never
share a slow connection. Until it is here, Paste and Track wait, and what is typed stays in
the field, to be read when it comes, and tracked then if Enter was pressed. Nor does a page
of the app come with every language's guide links: its server hands it those of the page's language and English's
([`guideLinks.ts`](../src/server/guideLinks.ts)), and a switch to another language waits for the rest as it waits
for that language's words ([`GuideLinks.tsx`](../src/guides/GuideLinks.tsx)). Each language's words are a file of their
own, which a page names beside its scripts for the language the server wrote it in: the browser keeps it for the next
page, and the page comes alive once it is there ([`PageWords.tsx`](../src/PageWords.tsx)). Only the error screen has its
few words with it, in English ([`feedbackWords.ts`](../src/lib/feedbackWords.ts)). The layout brings that screen, which
stands ready behind every page, and with it what the pages are made of too, so that none carries it twice
([`EveryPage.tsx`](../src/EveryPage.tsx)). A test keeps the catalog, every
language's words and guide links out of the landing's first scripts ([`landingScripts.test.ts`](../src/landingScripts.test.ts)).
The sign-in SDK comes with the page to a browser that holds a sign-in or returns from one,
and to anyone else once the page is idle or a sign-in starts
([`AuthContext.tsx`](../src/auth/AuthContext.tsx)). A browser the script marked asks for
what it will open on as its page loads, and comes alive with it: for the device's own parcels, their
list, what reads their numbers, the catalog and, in a build without an API, the demo's answers. An address that opens on
such a screen (`/demo`, `/invite`) brings the code along.
A parcel's address (`/p/<id>`) starts with the first part of its page
([`ParcelEntry.tsx`](../src/peek/ParcelEntry.tsx)): it reads the link, draws the parcel's card, and fetches
the rest at once, which takes the card over at the same place and in the same words
([`parcelCard.ts`](../src/peek/parcel/parcelCard.ts) works them out for both). The server sends the page
with that card already in it, as someone holding only the link sees it, to a browser that opens it
([`openedParcel.ts`](../src/server/openedParcel.ts)): the read counts as no opening, starts no check, is
given up after a quarter of a second, and is never stored, on the way or in the browser. The page then holds what
the card shows and nothing else of the parcel, neither its number nor a scan, a place or a name. The server knows
neither the reader's time zone nor their clock, so it writes the card once for each day and clock that read
otherwise, and a line that depends on the hour, or that Safari would write in other letters, is left to the page
([`sentCard.ts`](../src/peek/parcel/sentCard.ts)); the page's first script marks which of them this is
([`earlyRead.ts`](../src/peek/earlyRead.ts)). A gift, a link that leads nowhere, whatever the reason, a card that needs more
than words, a preview program and a crawler get the page without a card. A browser that has more to show (it keeps the
parcel, holds a sign-in or was given words in the link's `#`) hides the card and waits for the page. A card that needs
more than the start holds waits for the whole page
([`EarlyParcel.tsx`](../src/peek/parcel/EarlyParcel.tsx)).
The page is drawn without the carrier catalog. What it asks about carriers, short lists of those with a page on Peek
answer ([`carrierAnswers.ts`](../src/lib/carrierAnswers.ts) for the card, [`parcelAnswers.ts`](../src/lib/parcelAnswers.ts)
for the rest, written by `npm run guides`). The catalog comes last, after the map, with the addresses of the parcel's
page at each carrier: a tap on one before then waits for it. Where only the catalog can tell, the whole page is held
back until it is here, with what stood in its place ([`stillToCome.ts`](../src/lib/stillToCome.ts)), and so is one that asks its owner for
something, whose forms bring the catalog along (`catalogParts` in [`parcelCode.ts`](../src/peek/parcelCode.ts)). Once it
stands it stays: a later answer that only the catalog can draw waits for it behind the open page, and a form asked for shows
once its code is here, which an owner's page fetches after the catalog. The page links the search and help pages of the carriers with
a page on Peek from a short list too, and fetches every carrier's for any other one, before it takes over
([`carrierPagesCode.ts`](../src/lib/carrierPagesCode.ts)). The front door, where leaving the parcel leads, comes
after the page ([`frontDoorCode.ts`](../src/peek/frontDoorCode.ts)); the landing's addresses bring it along. The browser
draws a page once the stylesheets its HTML names are in, so an address names only those of what it draws first: the base
styles every page of the site has ([`styles.css`](../src/styles.css)), then the landing's
([`cascade.door.ts`](../src/cascade.door.ts)) or a parcel's page's
([`cascade.parcel.ts`](../src/cascade.parcel.ts)). Code fetched later brings the whole list,
[`cascade.ts`](../src/cascade.ts), in one order: a component never imports a listed stylesheet itself, and
[`cascade.test.ts`](../src/cascade.test.ts) names a rule that stands in too late a stylesheet. A
guide is drawn by the server alone, with the site's base styles and its own
[`guides.css`](../src/guides/guides.css): the only script it adds to the page's own is its
usage count. A carrier's page is drawn the same way, and adds one more: its tracking box,
which notes the number in the tab's session storage for the landing to look up
([`carrierHandoff.ts`](../src/lib/carrierHandoff.ts)). Without it, the box opens the landing
alone. A guide that places a number checker (`:::checker`) adds the same box, which also
names the carrier of what is typed as the landing reads it: the carrier data it needs is
fetched once the reader starts typing ([`numberReading.ts`](../src/guides/numberReading.ts)),
and nothing typed is sent. A checker that names a carrier (`:::checker celeritas`) hands it
to the landing as the hint a carrier's page hands on, except with an El Corte Inglés order
number, which no carrier tracks.

## Data lifecycle

- **Adding a parcel** writes it through the user's RLS client and queues a job with the
  service role. Clients poll the small job resource, then reload the parcel list once.
- **A parcel's timeline** opens with a row Peek stores itself (an `app:` source): "Tracking
  added", or a new carrier still to answer. It is served only while no carrier scan is as
  old as it or older, a link placing it when the link was made, so a parcel added
  mid-journey or after its delivery shows the carrier's scans alone. The row never sets
  the stage, an alert or an email. An earlier carrier's relay copy of a scan is served
  under that scan, as is another carrier's row of a scan on a parcel that records no handoff
  ([handoffs](ROUTING.md#handoffs-two-carriers)). Where a parcel has scans of more than one carrier, or of another than
  its own, each names the one whose words it is served in (`carrier`), which the apps name where
  they quote it and as the one that takes a returned parcel back. A universal provider's
  copy of a confirmed carrier's scan is left out (`src/server/providerCopies.ts`). Two
  providers' rows of one scan no carrier shows, at the same instant and in the same stage, or in
  the same minute and stage when only one instant of it has seconds and no provider has two rows
  in it (one's minute of 17TRACK's second), each its provider's only row there, from places that are not apart or one only the country of the
  other, are served as one step: the others under the row whose place says most
  (`providerTwins` in `src/server/relayCopies.ts`). A universal row stored without a provider's name counts as one
  more provider's (China Post's minute beside 17TRACK's second). One scan stored in Chinese and in
  English, at one instant and stage, that instant's only row of each language, from places that are not apart, is
  one step too, the Chinese row under the English one, when two sources wrote the rows, one source writes two of
  the parcel's scans so, or one source told it again in the other language at a later check: a carrier that words
  some scans in Chinese and others in English stamps two at one second now and then, in one answer (`languageTwins`). A step told in Chinese and in English is served in the English words, whichever
  row is on top. A scan La Poste lists twice at one
  instant, as "votre colis" and as "votre Colissimo", is shown once, as the row with a
  place, then the first stored, even when the two were read in different stages, and so are a copying
  carrier's two copies of it (`wordingTwins` in `src/server/scanRepeats.ts`); the later one
  announces nothing. A scan
  in no stage of its own (`stage_source` `none` with no stage, in transit, or the stage of the
  newest scan in a stage dated at or before it, which a notice to the recipient keeps; another
  stage in `none` is the carrier's own judgement, such as an incident it flags as a problem,
  and stands) reads as the stage its carrier left it in, else as in transit, unless that
  steps back from the newest scan in a stage its answer dates at or before it (out for
  delivery, a delivery, a pickup point, a missed attempt, a return or a problem). It is then
  stored as `pending`: it stays in the timeline as the carrier's news, but the parcel's stage,
  the apps' headline, alerts and the delivery email go by the newest scan in a stage, which a
  pending scan never makes look out of date. A notice in that scan's stage keeps it, but after a
  delivery or a return: it is served under the scan (`relay_of`), or under the row that scan is
  itself shown under as another carrier's copy, the scan being the carrier's or the one of the
  answer stored when the parcel was added, before its carrier was known, so the headline stays on the scan, and it
  announces nothing (`src/server/stageNotices.ts`). A line under a scan that was told on another day
  than the scan says that day. A problem its carrier tells again at that place in no more
  than the opening words of the scan that told it (its opening sentence, where it names no place), nothing else having happened since (GLS keeps a parcel that needs
  address details, then writes every day only that it stores it), goes under that scan too, so the page
  quotes what the carrier waits for; it still announces itself. A scan its adapter leaves in no
  stage, or pending (AliExpress's last-mile notice), whose code or wording the carrier's map notes keeps the
  stage of the scan before it (Royal Mail's retention seconds after a customs hold) is such a notice: the sync gives it the stage of
  the scan dated before it and marks it one (`kept_stage`, `keptNotices`), so it goes under that
  scan in transit too, where no stage of its own tells it from news that the parcel moves, and
  after a delivery or a return, where it is stored pending (RAM's proof of delivery captured hours
  later). So is a label its carrier tells again in the same words once the parcel is in transit (JRT's "The electronic
  cargo information has been received"), unless it names a place no scan before it named.
  A notice in transit that is the first to name a place (as Peek shows it) keeps a line of its own on the page, and the
  notices after it go under that line: a depot where Royal Mail held the parcel would be lost otherwise, as the apps show
  a notice's words without its place. Not where an office writes wherever the parcel is, of its data, papers, customs file
  or messages, nor while that line would head the page, as a notice can name a place ahead of the parcel; and it
  announces nothing either (`noticesElsewhere` in `src/server/eventPlaces.ts`).
  The apps' days without news count from the newest row the scan's carrier dated after it, such as a notice that
  a flight is late (`latest_notice`): not from Peek's own rows, a status seen without a time, another carrier's copy of a
  scan, nor words its carrier told before at that place. A scan
  the carrier dated by its day alone, or on a wall clock in no zone, is served with that
  `day`: the apps list it under that day, a dot in the time's place, the Passport counts it there, and the delivery email names that day. The apps show
  every other scan's time on the reader's clock, and a line under the history names that zone as the language names it
  all year (`timeline.timeZone`); a page the server draws leaves the line out until the browser knows the zone. `src/server/eventPlaces.ts` applies this to every parcel and link the API serves; the
  account export keeps every stored row. Scans of one instant read by delivery progress
  (`EVENT_STAGE_ORDER` in `src/lib/stages.ts`) in the timeline, the map, the stage a check
  picks, the status line it saves and the scan an alert announces, even where the carrier's
  summary names another of them. In one stage they read in the order their source listed them, the scraper's
  `tie_order` stored in the row's raw data and served as `tie_order`, then by id; a row
  stored before the order goes after those with one until its next check rewrites it. Customs
  and in transit read alike, by that order before their progress: a source that lists a
  clearance and then the leg after it in one second has the leg last (`laterAtOneInstant`, and
  `eventPrecedes` in the iPhone and Android apps). When the newest scan has no stage (a status
  code its adapter doesn't map yet) and the scans in a stage tell another than the parcel's
  stored stage, short of a delivery or a return, that scan is served in the stored stage, which
  the answer's summary gave, so the apps headline what the server stored.
- **A carrier's planned steps**: some carriers list steps before they happen (a script of
  the whole route written when the order is made, a scan entered at its planned time). The
  scraper holds them out of the scans and names them (`planned_events`). The router keeps
  each carrier's latest list for the number in `routing.planned`, at most 30, the earliest,
  whether their time has passed or not, until that carrier answers again or finds no
  history. `src/server/plannedSteps.ts` serves
  those of the carrier delivering now as `planned_events`, apart from the scans: a step goes
  once a shown scan tells it in the same words, is as late or has come further, or once its
  time has passed (a wall clock in no zone, its time or `local_time`, on the carrier's clock; a step dated by its
  day alone, once that day has), and every step goes
  once the parcel is delivered or returned. The apps fold them behind one line at the top of the
  history, saying other sites may show more steps but they're only predictions; opened, they
  list greyed, in a common scan's words in the reader's language (`template`, as a scan's), each with the day it was predicted for, and one whose time passes while it is
  shown goes. They are never scans: they set no stage, status, estimate, alert, email, count,
  map or drawing, and a wrapped gift's link shows none.
- **A timeline written ahead**: when a carrier's answers for the number held rows back as
  written ahead of their own clocks (the scraper's `written_ahead`, kept in
  `routing.written_ahead`), the row names that carrier as `written_ahead_by`, the carrier
  tracking the parcel first, until the parcel is delivered or returned. That carrier's
  planned steps at one of those clocks whose time has passed are served apart as
  `written_ahead_events` (`servedWrittenSteps`): a step on the same wall minute as a clock, by its time or its `local_time`,
  or dated by its day alone with a clock on that day. A step goes once a shown carrier scan
  tells it at the same minute, or in the same words within a day of it, and all go once a
  carrier scan says delivered or returned. A row the carrier later shows as a scan frees its
  clock, so it is told once, as a scan. The apps list these steps among the planned ones,
  each with the day it was written in advance for, behind a line that says they are that
  carrier's schedule, not real scans; they show the line alone while the carrier names no step in words. They
  are never scans either: a written "Delivered" sets no stage, status, estimate, alert, email,
  count, map or drawing. Once one has come while no scan says the parcel arrived, the apps say
  under the status that the carrier's site shows a delivery written in advance and to ask
  the seller if nothing came (`writtenDelivery`). Readers expect to see the parcel move, so for
  every carrier that writes its route ahead, the newest written step dated after the carrier's
  scans and no step back from the parcel's stage (`writtenAheadStep`) carries the progress track
  on, dashed, while the stage stays the scans'. With such a step, or with nothing confirmed past
  the order's registration (`writtenAheadOnly`), the card says "Yusuda posts a schedule, not real
  scans" in place of the flag's words (the carrier's outage takes its place while its site is
  down), and the page under the status adds "The parcel may not be there yet.", where the note
  under it keeps only who to ask. The planned steps and their days stand in the history alone,
  open rather than folded. Thirty days after a written "Delivered" with no real scan since, Peek
  stops checking the parcel on schedule (`checks_stopped_at`, [ROUTING.md](ROUTING.md)), and the
  card adds "· Peek stopped checking", the page "Peek stopped checking: this carrier adds no real scans". A
  wrapped gift's link shows neither the line nor the steps.
- **Peek AI**: when Peek has a strong hint of when a parcel will come, its row is served with
  `peek_ai` (`src/server/peekAi.ts`), Peek's own estimate beside the carrier's: not today, by
  a time, by a day, today or tomorrow, this week, by the end of next week or maybe sooner,
  with why and how often such a call came true. A call by a day, by the end of a week or sooner
  also names the day Peek finds likeliest when one stands out (`likely_day`, and how often such a
  day was the day, `likely_sure`): "By the end of next week, most likely Thursday". The call
  holds whenever that day does, so where that day was right as often as the call or more, the
  sheet gives that day's record alone. "Maybe sooner" says how often it held for parcels as
  likely as this one to come before the carrier's day (`hourly.sooner`), never less than for
  every parcel it is said of. The days it counts are those the carrier
  delivers on, without the holidays of the country the parcel goes to as the carrier keeps
  them (`closedDays`), so on a day it is closed no call names that day; where nothing names that
  country, the one its newest scan is in, its carrier's own or the one it was looked up from
  stands for it (`holidayCountry`). Each kind of call was right at least 7 times
  in 10 on the parcels Peek has followed, measured apart, with no carrier date, for parcels that
  stay in one country, cross a border or show no origin: the training makes each from the lowest
  chance that held as often as it aims for, so a lower aim says more, and names nearer days and
  earlier hours. A day up to two weeks ahead is named too (`far`), in place of "by the end of
  next week" when it comes before that Sunday or when that call does not hold. Below 7 in 10,
  for a carrier whose parcels its calls did not hold for, once the carrier has planned the
  delivery among its steps, when it writes the timeline ahead or the newest moves look
  generated, while an hour or slot it names for today is still to come, or
  against a window of days it gives, it says nothing. While the parcel waits on its reader, for the right
  address or for papers or a payment customs asks for (`waitsOnReader`), it names no day and no hour: it can still
  say "not today" or doubt the carrier's day. For a parcel out for delivery, "by a time"
  and "not today" say what held, at this hour on the parcel's clock, for the carrier's parcels a
  check had just read as still out. "Today or
  tomorrow" after a carrier's day that has passed waits for the server's own parcels, as the
  training measured it on a wider set: the server notes each parcel it would say it of
  (`peek_ai_call_cases`, with the end of the day it names), and says it once it was right on
  at least 7 in 10 of the latest 30 it can score, of the last year (`peek_ai_call_record`,
  read hourly); a parcel counts once it arrived or was checked after that day, and an arrival
  counts as right unless a scan of the parcel on its way followed it before the parcel was noted.
  It also doubts the carrier's own day (`later`) when parcels like this one came after theirs at
  least every other time: a day given while the carrier has only the label (`label`), and the next
  delivery day when the model finds the parcel behind (`behind`), as the model's `hourly.doubt`
  measured them; a model without it doubts none. A doubt names no day: the web and the apps keep the
  carrier's date and put Peek AI's "?" after it, on cards, the parcel's page and a link's, and in
  the widgets' line ("Expected tomorrow?"), and the page's Peek AI card says how often such parcels
  came later ("6 times in 10"). It holds until the carrier's day is over. The model reads, at the
  current hour, the scans stored by now and where they place the parcel, the carrier's own date,
  the days the carrier delivers on next and how parcels fared after the same status and place. It and its tables are trained in
  private on production data and kept in `peek_ai_models`, which only the service role reads;
  the server loads the newest at start and every hour, and with none loaded says nothing. A
  wrapped gift's link shows none, nor do emails, friends' passports or a link's preview, which
  leave it out (`withEventPlaces(row, { peekAi: false })`), and an assistant's `list_parcels` and `get_parcel` give it
  as `peekAi` unless the account switched it off. Cards show one line under the carrier's
  date or in its place (beside the status on Next up), guests' lists too, adding the likeliest day
  to a call that runs over several days, and the parcel's
  page and a link's a short card, with the likeliest day after any call by a day, that opens what Peek AI expects, the days or hours shaded by their
  chance, those gone by faded (hours on the parcel's clock), why (what parcels like it did,
  and about how many in words, never the number: `parcels_about`, "thousands of parcels") and how sure. Each estimate ends at
  `ends_at`, a moment on the parcel's clock, and the apps drop it then, even on a screen left
  open and whatever the device's zone. Settings can switch it off: the device keeps the
  choice, and an account's follows it to its other devices (`show_peek_ai`). The server reads the
  newest model its database stores (`peek_ai_models`), and with none stored the public one that
  comes with the code (`models/peek-ai.json`, [DEPLOYMENT.md](DEPLOYMENT.md)). A server with
  neither shows no Peek AI switch: the page's settings
  and `/api/public/instance` carry `peekAi` while a model is loaded, and while the server hasn't
  yet heard from its database at start, and the web and the apps show the switches only then. Every estimate
  served, whether or not an account hides it, is kept once a day for each parcel and call to be
  scored (`peek_ai_estimates`): the server stores them in batches each minute, off the request
  path, and adds each parcel's arrival every hour ([OBSERVABILITY.md](OBSERVABILITY.md)).
- **A customs request**: a scan in which the carrier asks the recipient to give a tax number,
  pay import duties or taxes, or send documents is served with `recipient_action`, as the
  scraper flagged it when the scan was stored, or, for a row stored before the flag, as its
  words say. While it is the parcel's newest scan, the web and the iPhone app show the parcel
  as needing action, as after a missed delivery, and quote the carrier's words; a later scan
  clears it. The scan's notification says what is asked in the page's words ("Import duties or
  taxes to pay"), before the day the parcel is expected; one at a pickup point gives its last day.
- **A wrong address**: while the newest scans leave a carrier waiting for the right one, the parcel is
  served with `delivery_request` (`src/server/deliveryRequest.ts`), read from the scans' words as the
  scraper tells them (`isAddressProblem`). It names the scan that asks and who can correct the address
  at the carrier that delivers, as that carrier's own pages say: the recipient, with the page about it,
  only the sender, or, where no page says, the carrier or the shop. That is the answer too once the
  carrier's own time for a correction is up (La Poste's ends at midnight, which the apps say), after
  three weeks without a scan, and for a parcel bound for a country the page doesn't serve. Another word on the round that failed, within a day of it, or a scan where the parcel
  already was leaves the request standing; any other scan, one that says the parcel left or has a new round, or one that says the recipient answered
  (`isRequestAnswered`, or a common scan that does), clears it, as do a delivery, a return and archiving. A shared link says the
  same without the page. Peek passes no address on, and its line says so.
- **Import charges** link the page to pay them (`payment_url`) while they are owed, on the carrier's
  own site alone (`src/lib/importCharges.ts`). The page names the parcel's number: a link that hides
  the number leaves it out.
- **A pickup point** is named by most carriers only while the parcel waits there, by some from the day they know where
  the parcel goes. Until it waits, the page shows the one the newest answer names, or none, and nothing else changes: no
  notification, no last day to collect it. At the point it stays while a
  universal provider answers for that carrier, until a scan has the parcel leave the point or wait in another place. A
  delivered parcel keeps the point it was collected from once the carrier stops naming it,
  so the apps and its links still say where: its last movement before the delivery made
  it ready for pickup (notices and problem reports are not movements), or, with no scan
  that moved it, its saved stage was ready for pickup. One taken back out for delivery,
  sent on or returned keeps none. The point stays only while the same carrier delivers:
  the one that named it, or the handoff partner that did, even through a universal
  provider. A partner reached since, or a carrier the owner or a correction chose instead,
  never shows it. A point the carrier names later replaces it, except by the bare name of
  the saved one, whose address then stays
  ([`collectedPickupPoint.ts`](../src/server/collectedPickupPoint.ts)).
- **The last day to collect a parcel** is saved with each check while its carrier names one
  (`pickup_deadline`, a day or a moment; one in the night ends the day before). It stays while a
  universal provider answers for that carrier in the same wait, and once the parcel left the point,
  which tells whether it was collected in time.
  The apps, the links and the assistants get it as a day (`pickup_deadline`, `lastDayToCollect`)
  while the parcel waits and the day has not passed on the delivery carrier's clock: "Collect by
  Mon 28 Dec", "Collect by tomorrow", then "Last day to collect". The "Ready for pickup"
  notification and email say it too; a gift still wrapped does not
  ([`collectBy.ts`](../src/server/collectBy.ts)). Its reader is reminded the day before (Notifications).
- **A long wait at the pickup point**: once a waiting parcel's carrier has said nothing more for three weeks, and no last day
  to collect is ahead, the parcel is served with the id of the scan since which it waits (`waiting_scan`). Its page then says
  "Waiting since Fri 30 Oct. It may have gone back to the sender."; cards, links' previews and notifications say nothing of it,
  and its next scan of any kind ends it ([`longWait.ts`](../src/server/longWait.ts)).
- **The pickup point's opening hours**: while a parcel waits, its page says under the point's address when that point is
  open, where its carrier tells it of that very point (La Poste, DPD Germany and Mondial Relay): "Open today until 19:00",
  "Open today 14:00–19:00", "Closed now, opens tomorrow at 09:00". The server lists the days (`pickup_hours`, up to a week
  from the day they were read), and the app reads them on the point's own clock. An ordinary week tells nothing of a
  public holiday: on one in France, Belgium, Luxembourg, the Netherlands, Germany, Italy, Spain, Poland or Portugal, a
  single region's included, on a federal one of the United States, on 24 and 31 December, and on any day elsewhere, those
  hours are "Usual hours, may differ today", and no such day is named as the next the point opens. Of towns' own feasts,
  Peek knows only those of a few large cities. A point open day and night on all seven days is "Open day and night" on any
  day, in every country; one that closes on Sundays says "Open today until 23:59" on an ordinary Saturday. A day the
  carrier writes by its date holds as it is. No hours for a day it leaves out, nor on a gift still wrapped
  ([`pickupHours.ts`](../src/server/pickupHours.ts)).
- **A return in progress**: the scraper marks on a scan, or on an answer that lists none, that the carrier takes the
  parcel back to its sender, or no longer does (`return_state`), whatever the stage. From the first such scan until the parcel is back (`returned`), is
  delivered, goes out again or the return is called off, the parcel is served with that scan's id (`return_scan`), without
  an expected day, Peek AI, steps ahead, a pickup point or the town it was addressed to. The web and the apps say "Return in
  progress" in place of the stage, keep the parcel among the active ones and quote that scan on its card and its owner's
  page; notifications and the assistants say it too, but a gift still wrapped does not
  ([`returnInProgress.ts`](../src/server/returnInProgress.ts)).
- **A parcel sent back**: some carriers are not known to say when the sender has the parcel: the scraper lists them
  (`neverTellsArrival`), and their return is `returned` as soon as it starts. Of a parcel only they take back, the web, the
  apps, the notifications and the assistants say "Sent back" (`sent_back`) in place of "Return in progress" and "Returned to
  sender". It is read from the stored scans when the parcel is served, and changes neither its stage, when it leaves the
  active list nor how often it is checked. A second scan that only says it again sends no notification. A scan of theirs
  that does say the sender has it reads "Returned to sender": such a carrier then comes off the scraper's list
  ([`sentBack.ts`](../src/server/sentBack.ts)).
- **A round to a pickup point**: a parcel out for delivery is served with `round_to_pickup_point` while its carrier's own scan
  or answer says that the round goes to a shop or a locker. The web, the apps and the notification then say "On its way to the
  pickup point" in place of "Out for delivery"; its stage, its place among the parcels and how often it is checked stay the same. A
  carrier that takes every parcel to a shop without saying so, or words that leave the way open, say "Out for delivery", as
  does the next day's round until it says so itself ([`roundToPoint.ts`](../src/server/roundToPoint.ts)).
- **No flight or customs ahead**: a parcel on its way whose newest placed scan is in the country it goes to, with nothing
  at an airport or at customs since, is served with `past_borders`. The note of a parcel gone quiet then leaves out that
  parcels often go quiet on long flights and at customs, and keeps the way to its carrier's support
  ([`pastBorders.ts`](../src/server/pastBorders.ts)).
- **Why a parcel goes back**: a parcel on its way back, sent back or returned is served with the scan of the last problem
  before the return began (`return_reason_scan`): a failed delivery, a refusal, a wrong address, a pickup nobody made in
  time, a return somebody asked for; by its stage, its common scan or the carrier's own sentence. Its page writes that
  scan's day and words under the status. A failed delivery gives way to a refusal before it on the same visit, and one
  without a cause to any cause named there. Nothing is guessed: none where it only announces another attempt, none after a later delivery round or wait at a pickup point,
  whose end the carrier doesn't tell, nor where the newest scan or the return's own, quoted on the page, says it
  ([`returnReason.ts`](../src/server/returnReason.ts)).
- **A detail its carrier needs**: a parcel without a scan whose carrier shows nothing before its owner gives the delivery
  postcode (`routing.input_needed`) or the last digits of a phone (the catalog's `phoneDigits`) is served with `needs_detail`:
  the web, the apps and the assistants say "Delivery postcode needed" or "Phone digits needed" as its status, in place of
  waiting for the carrier or of a failed update. On a link, only its owner is told
  ([`neededDetail.ts`](../src/server/neededDetail.ts)).
- **A parcel's note**: its owner's private text (1,000 characters) and up to five photos or
  PDFs, in `package_notes`, `package_files` and `package_file_contents`, which only the
  service role reads. The owner reads and writes them under their own token
  (`set_package_note`, `add_package_file`, `delete_package_file`); the database keeps the
  limits (10 MB a file, 200 MB an account). The same content sent again to the parcel within
  10 minutes, as "Try again" does once an upload's answer is lost, is the file already there.
  The server writes each photo again upright,
  within 2,560 px and without its metadata, with a 384 px copy (`src/server/parcelFiles.ts`),
  and refuses what its first bytes do not show to be a JPEG, PNG, WebP or PDF. Only the
  owner's reads embed them (`SupabaseUserClient`), so links, passports, emails, notifications
  and previews never carry them. A file's bytes come from `/api/files/{id}`, at an address
  the server signs for the owner that stays the same for a quarter of an hour
  (`src/server/parcelNotes.ts`). They follow the parcel when its two legs join (the notes
  joined, oldest first) and when a kept link's note comes with the claim; they go with the
  parcel or the account. A half-typed parcel with a note or file is never replaced.
- **Archiving** keeps the parcel and its history, still checked daily for a while
  ([ROUTING.md](ROUTING.md)).
- **Marked as delivered**: the reader of their own parcel can say it arrived when its
  carrier never did, from the page's ••• menu, the note on a parcel gone quiet, or Pip's
  "It has arrived", which offers to undo it. The mark is the reader's word, never a scan:
  the apps show it as a last delivered step at the mark's time ("Marked as delivered by
  you", `src/lib/markedDelivery.ts`), never stored, sent or announced. The carrier's word
  wins: a row that says delivered or returned, or any scan after the mark, takes it away.
  - An account's mark is `packages.marked_delivered_at`, set and taken back by its owner
    alone (`PUT`/`DELETE /api/packages/{id}/delivered`, `set_owned_package_delivered`),
    served on the owner's routes only, and counted on the card their friends see. The
    database drops it as such a row is stored, and serving leaves out one made after it
    (`servedMark`). A marked parcel has no passed estimate, delivery round or Peek AI
    estimate, and is archived as a delivered one is, counted from the mark.
  - A guest's mark stays on the device beside the link (`markedDeliveredAt`,
    `src/peek/recents.ts`), dropped when an answer's scans overtake it. Keeping the link in
    an account marks the parcel there.
- **A lookup without an account** stores the number once per carrier and inputs, with one
  link per lookup. A link is forgotten 30 days after the parcel is delivered or returned,
  after 90 days without news (a scan, or the link being opened), or when its owner asks.
  A delivery Peek learns of later than that, at the reader's own visit ([ROUTING.md](ROUTING.md)), shows for
  an hour first.
  A return held on the schedule (`return_held`, [ROUTING.md](ROUTING.md)) counts as on its
  way: its link keeps the 90 days, its alerts stay on, and the link says so, so a device's
  list reads it again as often as a parcel on its way rather than twice a day.
  The parcel goes with its last link. The scheduled sync's maintenance pass does the
  forgetting.
- **Keeping a looked-up parcel** after signing in moves it into the account when nobody
  else follows it, and copies it otherwise. Its link then belongs to the account and has
  no forget date.
- **A link from an account** lasts until its parcel or account is deleted. Once its
  sharing is stopped it is deleted 30 days later, by the same maintenance pass.
- **An alert for a link** is deleted when the parcel is delivered, or 3 days after it was
  first read as returned (`return_followed_until`) or as delivered by a provider alone
  (`unconfirmed_delivery_until`, [ROUTING.md](ROUTING.md)), so a return called off or a
  delivery the carrier disputes is told; when its browser unsubscribes, when its link goes
  and, for viewers, when sharing stops.
- **An answer about a parcel** (whether its page is right, or who carries a parcel no
  carrier was found for) is stored with the tracking number and what the service held
  about the parcel, and with no account, link or device. It outlives its parcel and is
  deleted 90 days after it was given, by the same maintenance pass.
- **A delivery email** leaves one row per parcel and stage in `delivery_emails`: sent,
  failed or skipped, with a reason code and none of its content. The row outlives its
  parcel, so nothing is told twice.
- **An email to a forwarding address** is kept 30 days, the account's newest 100 read and
  newest 100 ignored. Its mailbox keeps when the last email came and what it did (the result
  and how many parcels it added), and Gmail's or iCloud's confirmation for three days. A new address replaces the old one; turning
  the setting off deletes the mailbox. Each day's count of emails is kept apart for seven
  days, so neither gives a new allowance.
- **A parcel deleted for good** (`delete_owned_package`) leaves, in `private.deleted_numbers`, a
  SHA-256 of the account's id with each number it answered to, never the number, so that an email
  does not add it again. So does a parcel an email added in doubt that its carrier's answer
  contradicted. The scheduled maintenance pass deletes a hash 90 days after the delete;
  deleting the account deletes them at once.
- **A connected assistant** is a grant: its name, where its answers go, the scopes, when it
  was made and last used, and its tokens' digests. Disconnecting deletes the grant and its
  tokens. A grant whose tokens have all expired goes the next time the account lists its
  assistants or connects one, and a registered client no grant uses goes after a day. The
  text `add_parcels` reads is dropped once its numbers are added.
- **New since last opened**: a parcel's card carries a small dot when its latest scan arrived
  after its owner last opened it. `packages.seen_at` holds that moment, and the server adds
  `news_at`: when Peek first stored the parcel's latest scan (`newsAt` in
  `src/server/eventPlaces.ts`). Older history filled in later, another source's copy of that
  scan, a row the timeline shows under another and Peek's own rows do not move it; another scan at
  that moment, in another stage or other words, does. A client shows the dot while `news_at` is later than
  `seen_at`, and marks the parcel someone opened as seen (`POST /api/packages/{id}/seen`) while
  its page is in front, as of the `news_at` the page showed, so a scan stored while it opened stays
  new; this clears the dot on the account's other devices at their next read. The device lays its
  mark over each read of the list until one brings it, so a read already on its way still lands. A parcel
  starts as seen: when it is added, when its first answer arrives and when it joins an account
  (the `packages_start_seen` trigger). The dot shows once "Dot on updated parcels" in Settings is
  switched on; it is off until then, and the seen state is kept either way. An account's choice is stored with its notification preferences, and a
  browser keeps its copy (`src/lib/newUpdate.ts`). A choice made on a device without an account,
  or that the server could not take, stands there over the account's until it is saved, and goes
  to the account the next time the device reads its preferences. On the website, someone without an account
  finds the switch, with appearance and units, behind the settings button of the front door and
  of a parcel's page, all kept in the browser (`src/components/GuestSettings.tsx`). A parcel followed without an account has no
  `seen_at`: the device keeps the `news_at` it last opened and compares with that, starting
  from what the parcel carries when it is first listed and at its first answer (in the browser,
  `src/peek/recents.ts`).
- **Deleting an account** removes the Auth user. Foreign-key cascades remove parcels,
  jobs, events, notes and their files, push registrations, delivery
  email rows, the forwarding address, connected assistants and audit rows. Other audit rows expire after 90 days.
- **Share target**: the PWA receives shared text via `POST`. The service worker keeps each
  share in a cache entry of its own, under a random id that is read once and expires after
  ten minutes, so tracking text never appears in a URL or HTTP log and a second share
  leaves the first alone; expired entries go when the next share arrives. It then opens
  the app at `/` with that id, or with why no text came (too long, empty, unreadable): the
  worker cannot know the reader's language, so it names the reason in the address and the
  app says it. Signed in, the add sheet takes the text; a visitor's front door looks it up
  as if pasted, and says why none came where a failed paste does.

## While the server is down

When the host restarts or Peek's database is upgraded, the server is down for a few minutes,
and the edge guard answers in its place once it is deployed ([DEPLOYMENT.md](DEPLOYMENT.md)).
The clients read that as maintenance, not as an error ([`maintenance.ts`](../src/lib/maintenance.ts),
`Maintenance` in the iPhone and Mac app's [`APIClient.swift`](../ios/PeekDeliveryTracker/APIClient.swift) and in the
Android app's [`APIClient.kt`](../android/core/src/main/kotlin/com/plhery/peekdeliverytracker/core/APIClient.kt)):

- **What counts**: a request that gets no answer while the device is online; a 502, 503,
  504, 520 to 527 or 530, the edge guard's 503 among them (behind it, the proxy's text 404
  while the app starts is one). The app's own 503 about a part it was never set up for, or
  about Amazon's, a carrier's or the browser check, is that part failing, as is any other
  status. On the web a 404 is always an error, such as a route a deploy removed or a CDN's;
  the iPhone and Android apps also count a 404 that isn't the service's JSON.
- **No answer at all**: a bad line looks the same as the server down. The website then asks to check the
  connection, and the apps say that Peek can't be reached, both with when the deliveries were last checked; an
  action that fails speaks of the connection. It is maintenance once something answers in the server's place, or
  `/maintenance.json` announces one: the edge answers that file without the server, so "nothing announced" alone
  is no sign.
- **What stays**: the deliveries, the device's parcels and an open parcel page keep what
  they last read, under a soft yellow strip that says Peek is down for a few minutes of
  maintenance and how old what is shown is; the browser and the apps keep when the list was
  last read beside their copy. Nothing signs out, forgets a parcel or empties a list: a sign-in whose
  refresh gets no answer or a 5xx keeps its session. A list with nothing saved says Peek is
  down rather than that there are no parcels, and an action that fails says so in place of
  its error.
- **Planned**: `/maintenance.json` is read once a request has failed, and never cached. When
  it, or the edge's 503, announces a planned maintenance with an end, the strip says when
  Peek should be back. Before the edge is in front it is the app's 404 page and says nothing.
- **Asking again**: quietly, after the longer of `Retry-After` and a backoff from 5 s, at
  most a minute apart. The first answer takes the strip away. The iPhone, Mac and Android
  apps ask a read that got no answer again a second later before the strip shows, and send
  a check asked for by hand again once, which the service takes as one: the first requests
  after the app comes back can go out on a connection closed while it was away. A check that
  waited in vain on a slow line isn't sent again.
- **Pages**: a page that comes back down opens from the service worker's copy, else from
  the edge's maintenance page, else from the offline page, which asks `/health` when the
  device is online, and says Peek is down only when that answers so. The assistants'
  sign-in (`/oauth/authorize`) says so when its database does not answer.

## Notifications

- Web Push, APNs and FCM use the same status sentences. Delivered alerts show
  the carrier's event time when the carrier gave a clock time. The push carries the scan's
  instant and the sentence with the time left out (`deviceClockFields` in
  [`push.ts`](../src/server/push.ts)), so the device that shows it writes the time on its own
  clock as it arrives: the browser's push worker, the iPhone and Mac app's notification
  service extension and the Android app do, on the 12- or 24-hour clock chosen in Settings
  or else on the device's own. An estimate's sentence comes written for both clocks (`body_12_hour`
  beside `body`) and the device shows the one for its clock. A device without
  that code shows the server's sentence, in the timezone the account saved with its
  notification settings, or else on the scan's own clock when the carrier gave its UTC
  offset, or else in Zurich's. A link's alert is worded in the time zone its browser or phone sent when it was turned
  on or asked for again, which each request replaces (the web sends its zone again at each start once it differs
  from the one it noted, as it does the language); one without, or with a zone the server does not know, is worded
  as for an account without one. A save that sends no timezone saves none (`timezone_chosen`): the row's Zurich is
  only the column's default. The apps tell an account theirs by themselves, at a start or a return to the front, once it
  is no longer the one that device told last (`AccountTimeZone`), and no other save of theirs carries it: with devices
  in two zones the account keeps the zone told last, whichever app is opened.
  The website gives the account its browser's zone when the page starts or is come back to, once it differs from the
  one that browser last gave ([`toldZone.ts`](../src/lib/toldZone.ts)), and no switch or other setting carries it.
- A link's alert never carries the parcel's name: a name given without an account stays on its
  device. The device that shows the alert leads its line with the name it gave the parcel, as
  an account's notification is led ("Birthday gift · one step closer"): the browser's push
  worker reads the names the page keeps in Cache Storage
  ([`pushNames.ts`](../src/peek/pushNames.ts)), the iPhone and Mac app's notification service
  extension those the app keeps in the App Group (`PushNames.swift`), and the Android app those
  in its parcels' file. The alert says when its line starts with a capital only because the
  line starts there (`after_name`), so the sentence reads lowercase after the name.
- An answer without an estimate, the carrier's or a provider's, keeps the stored one while
  the parcel is on its way and its day has not passed on the delivery carrier's clock (the
  zone its answer or the catalog gives, else its newest scan's offset, or after an earlier leg answered the offset or
  place of its own newest scan). It goes once the parcel is delivered,
  held or waiting to be collected, once a new scan tells of a failed attempt or a hold, and
  when the router changes the carrier, unless the new carrier's answer repeats one of the old
  carrier's scans at its time and stage. A held parcel keeps a day its carrier named after every
  scan of a failed attempt or hold it has. A handover keeps it (`src/server/trackingSync.ts`).
  A day that passed and goes this way is kept apart (`last_expected_delivery`) until the
  carrier names a day again, the parcel arrives or goes back, or the router changes the carrier
  the same way.
- An estimate the carrier writes in UTC ("…Z") is stored on the delivery carrier's clock (`onDeliveryClock`),
  since its day is read off its first ten characters: an evening in Toronto is the next day in UTC.
- An answer that withdraws the estimate (`expected_delivery_withdrawn`: the carrier states its
  day no longer holds and names none) keeps neither the stored day nor a passed one.
- A parcel's page says when the parcel was expected once that day has passed, muted ("Was
  expected Tue 17 Nov"), for up to seven days, while it is not delivered, returned, archived
  or waiting at a pickup point. The server keeps the rule and serves the day
  (`expected_delivery_passed`, [`passedEstimate.ts`](../src/server/passedEstimate.ts)), counted
  on the delivery carrier's clock; the apps show it where they show no estimate, once the day
  has passed on the device too and for no longer than the week, a copy kept on the device
  included. Cards, widgets, previews, shared lines and the sort by
  delivery date leave it out.
- Estimates appear only while a parcel is on its way. They are hidden after delivery, a
  failed attempt, pickup readiness or a return, and whenever they are in the past. Out for
  delivery already says the parcel comes today, so the apps and notifications then show
  only the hours a carrier gives for today, never a day. A
  notification reads an estimate in the timezone the account saved, or else, when the
  estimate states its UTC offset, on that offset, today included; or else in Zurich's.
- Being out for delivery is announced once a round: carriers scan a parcel as it is loaded and again as the van
  leaves, and a second carrier tells the round too. A further scan of the round is recorded as handled, and the page keeps
  it, unless the carrier has since given hours for today, the scan is the first to say that the round goes to a pickup
  point, or a scan in another stage came between the two (`roundTold` in [`push.ts`](../src/server/push.ts)). From 19:00
  on, on the scan's own clock, a scan is of the next day's round.
- A carrier's window of several days (`expected_delivery_from` to `expected_delivery`)
  is shown whole until its first day. From then on cards, widgets, previews, shared
  lines and notifications give its last day ("by Fri 6 Nov"), since the parcel may come
  any day until then, and the parcel's own page keeps the whole window. The notification
  queues carry `expected_delivery_from` for this.
- A notification tells an estimate as a change ("now arriving Friday") only when a day its carrier had already named, or
  that day's hours, changed since the scan was stored (`expected_delivery_moved_at`, which the queues compare). Hours
  first given for a known day count as a change. The first day a carrier names, and one named again after an answer
  without any, are told plainly ("arriving Friday").
- An `exception` means the carrier reported a problem that is neither a missed delivery
  nor a return. The parcel keeps its place and keeps refreshing.
- An archived parcel is never announced to its owner. Its new scans are recorded as
  handled without a browser or phone notification, or an alert the owner turned on for a
  lookup, so bringing it back does not announce them either. The delivery
  email leaves it out. Someone it was shared with still gets their
  link's alerts. While the server cannot read which parcels are archived, the owner's
  notifications and alerts wait for the next dispatch.
- The choice of updates is the account's, for every device it notifies. In Safari on an
  iPhone or iPad outside the Home Screen, Settings and the deliveries' invitation to
  notifications offer the Peek app first, signed in to the same account, and the Home
  Screen's steps after it; a computer shows the App Store's code under Settings' switch.
  A site with no app on the App Store gives the Home Screen's steps alone.
- A browser's switch shows notifications on while the server delivers to its subscription
  and the last send went through; after a failed send it shows them off until they are
  turned on again. When the push service drops the subscription, the web app subscribes
  again at its next start, checking at most once a day and only with the permission already
  given, and the welcome notification says they are back. Turning them off or signing out
  deletes the account's row instead, so they stay off. When its sign-in expires, or another
  account signs in there, the account's notifications stop in that browser, and come back the
  same way once it signs in there again.
- The delivery email is apart from notifications: off until the account switches it on,
  and switched off per parcel. A visitor who signs in from the email row of a parcel
  link's notifications gets it switched on once that parcel is in the account. A parcel
  is told once when it is ready for pickup and once when it is delivered, so one picked
  up from a pickup point gets both: the second says it was picked up, when its last
  movement before the delivery made it ready for pickup, as
  the apps' pickup point does. Each goes after the notifications of the check that stored
  the scan, on deployments without push too.
  - A parcel is never emailed for what it already showed when it joined the account. A
    scan with a clock time must be later than that moment. One with only a day, or no
    time, counts when an earlier check of the parcel, since it joined, answered with
    another stage. Keeping a looked-up parcel is joining; merging two legs is not.
  - Nor is a scan stored before the email was switched on or more than 24 hours ago, or
    one that is not the parcel's newest.
  - A send that fails is tried again a quarter of an hour later, then an hour later,
    while the parcel still shows that stage.
- "Last day to collect is tomorrow": each reader of a parcel at its pickup point is reminded
  once, at 10:00 the day before the last day its carrier names, on the reader's clock, or the
  delivery's for one who sent none ([`pickupReminders.ts`](../src/server/pickupReminders.ts)).
  - It follows the choices made for the pickup's own notification and email, with no setting of
    its own: an account that gets the parcel's pickup as a notification gets a notification, else
    an email when its delivery email is on, never both. A parcel link's alert gets a notification,
    but for a gift's.
  - The parcel's carrier is asked again half an hour before. Its answer, or that of the partner
    that delivers for it, that the parcel still waits sends the reminder; without one Peek asks
    again every half hour until 20:00, then sends none. A universal provider's copy can be hours
    behind: it counts only once the carrier, which said before that the parcel waits, has given no
    answer for three hours.
  - A parcel its carrier gave a day or less to collect gets none, nor one added once the reminder
    was due. `pickup_reminders` keeps who was reminded: a last day that changes later brings no second one.
    Its rows go with a parcel joined to another. A deleted parcel's count only against one added since, so the same
    parcel added again brings no second reminder and another one that waits keeps its own.
  - A reminder held by quiet hours, or by a phone that is off, is dropped when the last day begins.

## Copy and languages

App copy is available in English, German, French, Italian, Spanish, Portuguese, Brazilian
Portuguese, Polish, Russian, Simplified Chinese and Ukrainian ([shared/locales](../shared/locales/README.md)).
Brazilian Portuguese is `pt-br` in addresses and stored choices and `pt-BR` in language tags; a
browser's other Portuguese reads as European, and Traditional Chinese (`zh-Hant`, `zh-TW`,
`zh-HK`, `zh-MO`) as no language Peek speaks, so the next one it prefers is used. The guides
are written in the first seven; Brazilian readers get the Portuguese ones and Russian, Chinese
and Ukrainian readers the English ones, and so it is for the carriers' names and links, which
Universal Parcel Scraper writes in those seven ([`locale.ts`](../src/lib/locale.ts)). Carrier scan text and parcel names are
shown as-is; known app-generated timeline messages are translated
([LOCALIZATION.md](LOCALIZATION.md)). Errors map to localized guidance and never show raw
diagnostics. Status labels don't imply a carrier delay when only our check failed.

Push registrations store the device language, and so does each alert for a parcel link.
The apps send it again on every start and change of language: the iPhone with its device
token and with the alerts of the parcels it follows without an account, the web for the
account's subscription and for the link alerts whenever the language differs from the one
it last sent, which it notes on the device.
The Share extension reads it from the app group. The delivery email is written in the
language the account's apps last stored with its sign-in, and writes a time and a distance
as the app last opened does, on its 12- or 24-hour clock and in kilometres or miles. The web
app and the iPhone, Mac and Android apps save those with the account's notification preferences
whenever the preferences they read or save have others; until an app has, the email's
language decides.

## Contracts

`contracts/openapi.json` generates the TypeScript and Swift API types and the iPhone's
offline carrier catalog. `/api/carriers` serves the catalog with ETag so installed apps pick
up carrier changes without a release; native carrier ids are plain strings, so unknown values
decode safely. The apps read a catalog up to 16 MiB, but builds before that limit refuse one over
4 MiB, so it serves every carrier without what they read no differently
([`servedCarrierCatalog.ts`](../src/server/servedCarrierCatalog.ts)), and the route's test keeps it
under 3.5 MiB while those builds are in use. A carrier's names in its readers' own writing go under `localNames`
there ([LOCALIZATION.md](LOCALIZATION.md)). `GET /api/packages` has a weak ETag of its whole answer
too: an app that sends it back gets a 304 while nothing in the answer changed, and the read counts as
a look and queues its checks all the same (`jsonUnlessHeld`). `contracts/fixtures/delivery-api.json` is decoded by both TypeScript and
Swift tests to catch payload drift.
