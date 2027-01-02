# Usage analytics

Optional, self-hosted [Umami](https://umami.is). Web and PWA share one property (tagged
`platform=web` or `platform=pwa`); the iOS app uses a second one (`platform=iphone`,
`ipad`, or `mac` for the iPad app on a Mac). The Android app uses a third property
(`platform=android`, `android-tablet`, or `chromebook`). `mode` separates anonymous, demo and
account screens. `store` says where the app came from: `play` or `fdroid`, the Android build's
`store` flavor (F-Droid's build, which F-Droid's catalog, Peek's own F-Droid repository and GitHub's
releases carry), `appstore` on the iPhone, iPad and Mac, and `microsoft` from the web app the Microsoft
Store installed (Edge opens it from the Store with `app-info://platform/microsoft-store` as its
referrer, and the app keeps that in `localStorage`); the rest of the web sends none. `version` names the
build: the app's version and build on the iPhone, iPad, Mac and Android ("1.42 (310)"), the day the page was
built on the web ("2026-12-19"). No event carries a
persistent identifier or account identity, so Umami's visitor counts are its own estimates.
Installs are counted apart, by a counting id ([Counting installs](#counting-installs)).

## Configuration

Runtime environment variables, the first four required:

| Variable | Value |
| --- | --- |
| `UMAMI_URL` | HTTPS origin of the collector, no path |
| `UMAMI_APP_ORIGIN` | HTTPS origin of this instance |
| `UMAMI_WEBSITE_ID` | Umami id of the web/PWA property |
| `UMAMI_IOS_WEBSITE_ID` | Umami id of the iPhone property |
| `UMAMI_ANDROID_WEBSITE_ID` | Umami id of the Android property; optional, Android sends nothing without it |

Collection only runs with `NODE_ENV=production`. Leave these unset for local builds,
forks, staging and previews. Simulators and demo builds never send events.

The values are public ids, not keys. Clients read them from the uncached
`/api/analytics/config` and check the hostname. The CSP allows only that origin in
`connect-src`, and no remote script is loaded.

When the site has moved ([DEPLOYMENT.md](DEPLOYMENT.md)), `UMAMI_APP_ORIGIN` is the
canonical origin. A legacy host is then answered with its own hostname, so installed apps
that still call it keep reporting to the same properties.

The clients post to Umami's `/api/send`. The queue holds at most 30 events, and requests
time out after 5 s. Failures are dropped and never delay the user; nothing is stored for
offline replay. The iPhone app uses a Safari-like user agent with a `DeliveryTracker`
suffix, because Umami drops bare app user agents as bots. The Android app uses a Chrome-like
user agent with the same suffix.

## Events

[`shared/analytics.json`](../shared/analytics.json) is the allowlist of screens, actions
and API mappings. `npm run ios:resources` copies it into the iPhone bundle. Screen paths
are virtual names, never real URLs.

- **Navigation**: welcome, front-door, sign-in, deliveries, passport, friends, parcel,
  parcel-link, invitation, account, add-parcel, notifications.
- **Guides** (web): a guides page counts as a screen named by its language and the guide's
  id, never its address (`guides/fr`, `guides/fr/<id>`), and not as an app open. Its mode is
  `account` when the browser holds a saved sign-in. Opening the list of guides from the
  landing's foot is an action. A carrier's page counts the same way
  (`carriers/fr`, `carriers/fr/<id>`), under the language it is written in, including one
  with pages alone (`carriers/nl/<id>`), and so does the page on connecting an assistant
  (`assistants/fr`). The pages on the tracking API for shops are in English alone, and count as
  `developers`, `developers/docs` and `developers/carriers`.
- **A shop's pages on the tracking API** (web): each tab counts as a screen once it shows
  (`developers/account`, `developers/account/parcels`, `/callbacks`, `/packs`), as do the set-up
  (`/set-up`), one parcel (`/parcel`, never its id) and the screen of an account that isn't let in
  yet (`/closed`). The row that leads there in the web's Settings, for an account with a shop,
  counts `shop-api-shown` once each time Settings show it and `shop-api-open` as it is followed;
  the usage dashboard's "The pages on the tracking API" panel draws them all, per week.
- **Auth**: sign-in attempts and results, sign-out, demo entry/exit. In both apps a sign-in with
  Apple, Google or OIDC that the reader closes or declines on the provider's page ends with outcome `cancelled`,
  not `error`. In the iPhone, iPad and Mac app a failed
  one says why in one word (`reason`): Apple's sheet's error code (`apple-1000`), the sign-in tab's
  (`web-2`), the sign-in server's refusal by its status (`server-400`), the server down
  (`server-down`), no network (`network`), an answer the app could not read (`unreadable`), a
  sign-in the app let go of because the account on the device changed meanwhile (`dropped`), the
  keychain not keeping it (`keychain`), else `other`.
  On the web, `sign-in-code-first-shown` counts the sign-in that offers the emailed code before Google and Apple
  ([AUTHENTICATION.md](AUTHENTICATION.md)), and `sign-in-code-back` the field for a code already sent, on a page that
  loaded again; the usage dashboard's "Sign-ins from iPhones" panel shows them per week beside how many tapped each
  way in and signed in, from ChatGPT and from elsewhere.
  The offer of an account under the parcels someone follows without one, in both apps, counts
  `account-offer-shown` each visit it is drawn and `account-offer-open` as it is tapped; the usage
  dashboard's "Account offer under a guest's parcels" panel shows them per week and platform, with
  the sessions that went on to sign in.
  The gear beside Sign in on the apps' first screen counts `welcome-settings-shown` each time that
  screen comes and `welcome-settings-open` as it is pressed; the usage dashboard's "Settings from
  the apps' first screen" panel shows them per week and platform, with the sessions that went on to
  connect a shop.
- **Parcels**: add, rename, change carrier, archive, restore, delete, mute, refresh, copy,
  open carrier link, paste, scan, share-in, and the note on a number no carrier answered for that
  it is a shop's order number (`parcel-order-hint-<shop>`, the shop as `shared/reading.json` names
  it) or a Shein package number (`parcel-shein-package-hint`), once as it shows for a parcel, on
  the web and in both apps, and a shop's order number that names no shop, as one of 20 digits from 92
  (`parcel-order-reference-hint`, `orderReference` and `unansweredOrders` in `shared/reading.json`),
  the same way. The
  usage dashboard's "Order-number notes" table counts them by shop, with what the session did
  next. Add's note that it doesn't recognize an ID of letters alone counts `add-unrecognized-shown`
  once per ID as it shows, and `parcel-add-unrecognized` as such an ID is added, on the web and in
  both apps. Add's note that a parcel in Peek holds a number only Amazon's account follows already
  (in place of Amazon's account note) counts `add-existing-shown` once per number as it shows, and
  `add-existing-open` as it opens that parcel, on the web and in both apps.
  A guest's list and a link's page count the same events as an account's: the list refreshed by its button or a
  pull (`parcels-refresh`, outcome `error` when it fails), a parcel's Check now (`parcel-refresh`), a card swiped
  away (`parcel-archive`) and brought back by its Undo (`parcel-restore`), a rename, the carrier's support opened
  from the page's ••• menu (`parcel-carrier-help`), searches and the archived parcels opened. The usage
  dashboard's "Guests' lists and pages" table splits them by guest or account, beside another carrier chosen for a
  refused number (`parcel-link-choose-carrier`).
  "Do you know who delivers it?", on the page of a parcel no carrier was found for, counts
  `parcel-carrier-ask-shown` each time a page shows it, and `parcel-carrier-ask-pick` as one of its buttons is
  tapped, with `spot` its place (`first`, `second`, `third`, or `other` for "Another carrier" and "Choose the
  carrier"). Once a carrier's scans are on the page, `parcel-carrier-ask-answered` counts once per parcel whether they
  come from the carrier tapped (outcome `success`) or another (`error`); the device remembers the tap for a month. All
  three carry what the number told as their `reason`: one carrier (`guess`), several (`several`) or none (`none`),
  never a carrier or the number. Asked while the parcel's first check still runs, the reason starts with `early-`.
  The usage dashboard's "Do you know who delivers it?" table counts them per platform, page (a link's or the
  account's), moment, reason and week.
  A parcel out for delivery on a round that is over ("Out for delivery yesterday", "No delivery
  recorded yet") counts `parcel-round-over-shown` once per parcel and day as a card or its page
  shows it, on the web and in both apps. The usage dashboard's "Out for delivery on a past day" table counts, per
  platform, what the session did next: the carrier's link or help page, "never came", archive.
  One whose carrier says that its round goes to a pickup point ("On its way to the pickup point") counts
  `parcel-to-point-shown` the same way. The dashboard's table of that name counts, per platform, the sessions that then
  opened the carrier's link or help page, or said "never came".
  A parcel at a pickup point whose card or page names its last day to collect ("Collect by Mon 28 Dec") counts
  `parcel-collect-by-shown` the same way. The dashboard's "Last day to collect" row counts, per platform, the
  sessions that then opened the way there or copied the address.
  The page of a parcel that waits there for three weeks without a word ("Waiting since Fri 30 Oct. It may have gone back to the
  sender.") counts `parcel-long-wait-shown` the same way. The dashboard's "Waiting at the pickup point for three weeks" table counts,
  per platform, the sessions that then opened the carrier's link or help page, or marked the parcel as delivered.
  The pickup point's card with its opening hours ("Open today until 19:00", "Closed now, opens tomorrow at 09:00") counts
  `parcel-pickup-hours-shown` the same way. The dashboard's "Opening hours of the pickup point" table counts, per platform, the
  sessions that then opened the way there, copied the address or told Peek that something is wrong.
  A history that names a scan's step above words in another language ("In transit" above a line in Chinese) counts
  `parcel-step-name-shown` the same way. The dashboard's "Step's name above a scan in another language" table counts, per
  platform, the sessions that then opened the carrier's page or told Peek that something is wrong.
  A page that gives the parcel's carrier under the name it has in the reader's language ("中通快递" for ZTO Express in Chinese)
  counts `parcel-local-name-shown` the same way. The dashboard's "Carrier's name in the reader's language" table counts, per
  platform, the sessions that then opened the carrier's page or told Peek that something is wrong.
  A parcel on its way back to its sender ("Return in progress") counts `parcel-returning-shown` the same way, and one its
  carrier sent back without ever saying when it gets there ("Sent back") `parcel-sent-back-shown`. A page that says why it
  goes or went back, with the scan of the problem before the return ("Fri 12 Dec · Delivery attempted, recipient
  absent"), counts `parcel-return-reason-shown`. The dashboard's "Return in progress, Sent back and why" table counts, for
  each, the sessions and parcels it showed for, and the sessions that then opened the carrier's link or help page.
  A parcel whose carrier refuses every check, or that parcel's ("Can't check Speedy right now"), counts
  `carrier-refusal-shown` the same way, and the link to the carrier's page counts `parcel-carrier-link` with `refusal` as
  `reason`. The dashboard's "Can't check the carrier right now" table counts the sessions and parcels it showed for, and
  the sessions that followed it.
  A parcel whose carrier writes its timeline in advance counts the same way when a card or its page says "Yusuda posts a
  schedule, not real scans", on the web and in both apps: `parcel-written-ahead-step-shown` when a planned step past the
  scans has come due, `parcel-written-ahead-shown` when none has and nothing is confirmed past the order's registration;
  the "Written in advance" table splits them by line and adds the "is this right?" answers to what the session did next.
  A parcel no carrier has scanned counts `parcel-not-scanned-shown` the same way as its page says what is known of it, on
  the web, with which line as `reason`: a first scan is due within a day or two (`new`), it was announced to a carrier that
  gets it after a flight (`flight`), the sender still has it (`sender`), the carrier hasn't found it (`not-found`), or not
  after a week (`week`); and `seller` as the page of one announced three weeks ago says to ask the seller.
  A delivered parcel's page counts `parcel-received-by-shown` as it names who took the parcel ("Received by") and
  `parcel-delivery-address-shown` as it says where it was addressed to ("Delivery address"), each once per parcel and
  day, on the web and in both apps, for an account's parcel and a guest's own. The usage dashboard's "Received by and
  Delivery address" table counts them per platform, accounts apart from guests, beside the sessions that then said the
  parcel never came.
  A parcel checked with its carrier as the app opens (its status words shimmer) counts `parcel-checking-shown`
  once per check as it shows, and once as it ends: `parcel-checking-news`, `parcel-checking-no-news`, or
  `parcel-checking-no-answer` when the carrier didn't answer in time; a link's page counts the same events for the
  check its opening queued. A refresh's checks count them too. Each carries why the parcel was checked as its
  `reason`: `opened` or `refresh`. The "Checking with the carrier on opening or refresh" table counts them per
  platform, page (a link's or the account's), reason and week.
  A card or a parcel's page that adds the day Peek AI finds likeliest to its estimate ("By the end of next week,
  most likely Thursday") counts `peek-ai-likely-shown` once per parcel and day, on the web and in both apps. The
  "Peek AI's likeliest day" table counts, per platform, the sessions that went on to open what Peek AI expects
  (`peek-ai-open`).
  A card, a parcel's page or a link's page that puts Peek AI's "?" after the carrier's date (Peek AI doubts it:
  "maybe after that day") counts `peek-ai-doubt-shown` once per parcel and day, on the web and in both apps. The "Peek AI's
  doubt on the carrier's date" table counts, per platform, the sessions that went on to open what Peek AI expects
  and those that answered "is this right?".
- **Orders**: an order kept without a tracking number, renamed, archived, restored or deleted, and its number added
  (`order-add`, `order-edit`, `order-archive`, `order-restore`, `order-remove`, `order-number`), in an account or on
  a guest's device. An
  order a guest's device brings into the account on signing in is no new `order-add`.
  An order's page is a screen (`order`), so a number added on it is told from one added through Add.
  The ••• menu of an account's parcel or order kept from a shop's order page counts, each time it opens offering
  "See the order at …", `shop-page-shown`, and that item pressed `shop-page-open` (outcome `success` when the page
  opened, `error` when Peek could not read it), each with `spot` `parcel` or `order` and by shop (`reason`: a shop
  Peek knows, else `other`). A parcel's page that says where the shop's page has the parcel ("H&M says: being
  prepared") counts `shop-stage-shown` once per parcel and page load or launch, by shop.
  "Mark as delivered" in a parcel page's ••• menu counts the same way as `parcel-mark-delivered-menu-shown`. The iPhone
  app hears its menu open by the touch: one opened with VoiceOver, and the Mac app's, aren't counted.
  An order that names its shop counts its card shown (`shop-order-shown`, once per order and page load or launch)
  and opened (`shop-order-open`), and a parcel card's shop badge counts the same (`shop-badge-shown`,
  `shop-badge-open`), as does the badge on a parcel's page (`shop-badge-page-shown`), a shared link's included. The
  share sheet of a parcel with a shop counts its "Show the shop" switch shown (`parcel-link-shop-shown`) and turned on
  (`parcel-link-shop-on`). Each is by shop (`reason`: a shop Peek knows, else `other`), a guest's parcels as an
  account's. `shop-line-shown` and `shop-line-open` come from apps older than the badge.
  A parcel added from a shop that only the phone's reads of the shop follow, while reading that site is paused,
  counts its card's "Updates stopped" and its page's notice shown (`shop-stopped-shown`, `spot` `card` or `page`,
  once per parcel and place per page load or launch), the parcel list's banner for its site (`spot` `banner`, once
  per site and pause) and, in the apps, the notice's or the banner's button pressed (`shop-stopped-open`, `spot`
  `page` or `banner`), each by pause (`reason`: `signed_out`, `check` or `disconnected`). The web shows the notice
  and the banner without a button.
- **Add's other ways**: the chips under Add's button count once each time Add opens with them, or the front door
  shows them (`add-ways-shown`), and as one is pressed (`add-ways-open`), by chip (`reason`: `shops`, `emails` or
  `chatgpt`) and what it did (`spot`: `page`, `sign-in` where a guest signs in first, or `app` where the web shows
  the apps). An app's link under the web's Shops counts `add-ways-app-open` (`reason`: `iphone`, `android` or `mac`).
  The landing's first screen counts its chips as one of its parts instead (`ways`, under Landing below).
  The web's Settings, a guest's and an account's, show Import from shops, marked App, where the web shows Shops: it
  counts `shop-import-web-shown` once each time Settings show it, `shop-import-web-open` as it opens the apps' links,
  and `shop-import-web-app` as one is followed, with the same `reason`.
  The same chips on the apps' first screen count `welcome-ways-shown` once each time that screen comes with them and
  `welcome-ways-open` as one is pressed, with the same `reason` and `spot`; the usage dashboard's "Add's other ways
  on the apps' first screen" panel shows them per week and platform, with the sessions that then signed in or
  connected a shop.
- **Several numbers in Add**: a text pasted in Add that names several parcels offers them all, each to leave out, on
  the web and in both apps, and counts `add-several-shown`, once per text on the web and once per opening in the apps.
  Adding them counts `add-several-add` (`success` or `error`), with `all`, `some` or `one` of them as `reason`, or `more`
  where the text names more than Add offers at once and the others stay in the field. A number printed in two halves is
  offered whole beside its halves: the whole one counts `one`, the two halves `some`.
- **A number shared while Add is open for an order**: the apps ask which parcel it is for, which counts
  `add-order-ask-shown`, and the answer `add-order-ask-answer`, with `order` or `parcel` (another one) as `reason`.
- **Links to a number** (`/track#<number>`, `/track/<number>`): the number put in the front door's field (`spot`
  `door`) or in the deliveries' Add on the web and in the apps (`spot` `add`) counts `track-link-shown`, and the
  parcel it then adds, by the door's lookup or Add's button, `track-link-add`, with the same `spot`. Each press of the
  door's Track counts `track-link-tap`. Where the number stood in the address (`/track/<number>`) they carry `reason`
  `address`, and the door's browser check, which starts with the field, counts `track-link-check` as it ends
  (`success`, or `error` with its reason): robots and assistants open these addresses too. The usage dashboard's
  "Links to a number" panel shows them per week, beside every visit the server counted (`track_address_total`). On a
  phone the door's row that opens the number in the app counts once a page load as it shows (`track-link-app-shown`)
  and as it is followed (`track-link-app-open`), by phone (`reason`: `iphone` or `android`).
- **Phone numbers on carrier pages**: on a phone, a tap on a phone number in a carrier page's text calls it
  ([`src/carriers/phoneNumbers.ts`](../src/carriers/phoneNumbers.ts) says which numbers count as one). The first of a
  page to come into view counts `carrier-phone-shown` once a visit, and each tap `carrier-phone-call`, with the page as
  their screen. The usage dashboard's "Phone numbers on carrier pages" panel shows them per week.
- **Import from shops offered in Add**: a number that is a shop's own, an Amazon tracking number only Amazon's
  account tracks (`spot` `account`) or a shop's order number (`spot` `order`), offers the import where the apps
  import from that shop: the apps' row opens Import from shops on the shop's page, the web's field and Add sheet
  link the apps. It counts `shop-import-offer-shown` once per number and note, and `shop-import-offer-open` as the
  row or an app's link is followed, by shop (`reason`).
- **Swipe left on a card**: the Settings row that chooses what a swipe does, Archive or Delete, counts once as
  it shows (`swipe-action-shown`) and as it changes (`swipe-action-archive`, `swipe-action-delete`); a swipe on a
  parcel's or an order's card counts what it did (`card-swipe-archive`, `card-swipe-delete` as it asks to delete).
- **Shop waits**: the page of a parcel a shop has yet to ship is a screen (`shop-wait`), and stopping
  its wait an action (`shop-wait-stop`). The requests that hold a shop's link are never counted.
- **Notes**: a parcel's private note saved or deleted, and a photo or PDF added or removed, in
  an account or on a guest's device. A file that did not join the note says why in one word
  (`reason`): too big (`too-big`), not a photo or PDF (`type`), the parcel's five files
  (`parcel-full`), the account's 200 MB (`account-full`) or the device's room (`device-full`)
  taken, a photo Peek can't read (`unreadable`), offline (`offline`), or any other failure
  (`failed`). A change of the note alone is not counted as a rename. What a forwarded email
  said on the note, kept in it or removed. Never the words, the file names or the files. The note's
  line on a parcel marked to verify counts `parcel-to-verify-shown` once as it shows for a parcel,
  and `parcel-to-verify-acted` as its reader archives, restores or deletes that parcel from its page,
  on the web and in both apps.
- **Front door**: each notice or question that stops a lookup, once as it appears: no
  number found, an order number, a pickup code, a placeholder or phone number, a check digit, several numbers or
  carriers to choose from, a carrier asking for a postcode or link, an Amazon account, a
  refused input, a lookup limit, offline, a server error or a failed verification. A failed
  verification says why in one word (`reason`): no check settings from Peek (`setup`), Cloudflare's
  script not loaded (`script`), a widget error by its six-digit code (`widget-600010`; `widget` for
  a code outside Cloudflare's known families), a challenge not passed in time
  (`timeout`), the token refused by Peek (`refused`) or left unanswered (`unanswered`), the proof
  just given refused (`proof`), or `other`. After the widget fails or times out, the page's next check is
  shown, and how it ends is counted once (`door-verification-shown`, outcome `success`, or `error` with
  the reason). That next check starts by itself, once, when a number waits for one that nobody saw and that was cut
  off (`setup`, `script`, `timeout`, `unanswered` or `widget-300…`) or still runs after 25 seconds (`timeout`), counted
  as `door-verification-again` with that `reason`. The unseen one stays beside it, and the first of the two that passes
  counts: `door-verification-first` when it is the unseen one. Each check gives up after a minute. A number that waits
  is told that its browser is being checked after five seconds, or at once under a check that is shown
  (`door-verification-wait`, once per wait). A check that passes after its notice looks up the number still in the field
  (`door-verification-late`). The notice asks the reader to allow the check's script after `script`, to turn off a VPN
  or privacy extension after a `widget-600…` code, and to try again otherwise. Grafana's "The browser check on the
  website's front door" table says how many of them looked a parcel up after. A paste that fails, here, in Add
  or on an order's page, is a paste with outcome `error` and why as `reason`: `blocked` (the browser kept the
  clipboard) or `empty`.
  Never the text.
- **Landing** (web): each part of the landing as it is shown (`landing-view`), once per page
  load, after half of it has stayed on screen for a second, and each of its links as it is
  followed (`landing-open`). `spot` names the part: above the title, the iPhone app's rating
  (`pill-rating`); under the field, Add's other ways (`ways`), each chip pressed naming it as
  `reason` (`shops`, `emails`, `chatgpt`) and each app's link under Shops the app (`iphone`,
  `android`, `mac`); the sections, each by its title, on a parcel's
  moves, Peek AI, the reviews, the list an account keeps and who is behind Peek (`moves`,
  `estimate`, `reviews`, `more`, `who`); the cards on forwarding an email, on assistants and
  on importing from shops (`auto-email`, `auto-assistant`, `auto-shops`), the last one's links
  naming the app they lead to as `reason` (`iphone`, `android`, `mac`); and the rating under
  the apps' buttons (`more-rating`).
  `moves`, `more` and `who` count as shown only: their links are counted elsewhere or not at all.
- **Parcel links**: lookup without an account, share or copy the link, change what the
  link shows, stop sharing, open "Notify me", turn a browser's alerts on or off, get the
  iPhone app or open the parcel in it, add the delivery to a calendar, sign in (and apart from it, sign in for the email), keep in the
  account, open the parcel already followed, forget, and the lookup's owner giving the
  postcode another carrier asks for or choosing the carrier at the front door. The owner's postcode ask counts, on the
  web and in the apps, as it shows (`parcel-link-postcode-shown`, once per page and ask) and as the postcode is given (`parcel-link-postcode`),
  both by why (`reason`): another carrier holds the parcel (`other`), its own needs one (`own`), one the number points
  to may have it (`suggested`), its own refused the postcode given (`refused`) or could not check it (`unverified`),
  a tracking service asks (`provider`), its own shows more with one (`more`; the web alone, the apps ask without counting), or names with it where the parcel
  waits (`pickup`: DHL). An account's page that asks for that one counts `pickup-postcode-shown`, once per page, and
  `pickup-postcode-given` by outcome. A carrier's ask for the delivery address's house number (trans-o-flex) counts, on
  the web and in the apps, as it shows (`house-number-shown`) and as one is given (`house-number-given`), both by where
  (`spot`): Add in the deliveries (`add`), the web's front door (`door`), the parcel's page (`page`, shown only) or the
  carrier change it opens (`change`). An account's parcel page counts, on the web, that its carrier found no parcel with the
  postcode given (`postcode-refused-shown`, once per page). Phone digits a parcel's own carrier refused (J&T China and Mexico, JD) count as
  its page says so (`phone-digits-refused-shown`, once per page) and as others are given
  (`phone-digits-refused-given`, by outcome); on the web, so do the digits a carrier shows more with, on the page of a
  parcel that has none (`phone-digits-more-shown`, `phone-digits-more-given`). Sharing a parcel from an account counts under the
  same names. On the web, a browser's alerts that fail to turn on, for a parcel link
  (`parcel-link-alerts`) or an account (`notifications-enable`), say why in one word
  (`reason`): the permission refused (`blocked`) or left unanswered (`dismissed`), Edge's question
  kept behind its bell (`silent`), no push in this browser (`unsupported`), a service worker not
  ready in time (`worker`), a subscription the push service refused (`subscription`), a sign-in that
  ended meanwhile (`signed-out`), no answer from Peek (`offline`), Peek refusing (`refused`) or
  failing (`server`), or `other`.
- **Safari from an app's browser**: where notifications need the Home Screen but an app's
  own browser has no way to it, a tap on "Open in Safari" (`started`, then `error` if the
  page is still in sight a moment later) and copying the link for Safari.
- **A wrong address**: a parcel's page that says who can correct it counts `parcel-delivery-request-shown`, once a day
  for each parcel and line, with `reason` the line: the reader (`recipient`), only the sender (`sender`), or the carrier
  or the shop (`contact`). The carrier's page opened from it counts `parcel-delivery-request-open`, with the same
  reason. The link to pay import charges counts `parcel-import-charges-shown`, as often, and
  `parcel-import-charges-open`. The usage dashboard shows them per week and platform.
- **Parcel feedback**: an answer that a parcel's page is right or wrong, or naming the
  carrier of a parcel none was found for. Never the reasons, the words or the parcel. A page
  that opens with the question held back by an earlier answer counts `parcel-feedback-held`,
  once for each update it shows, and the reader opening it again by choice (the menu, or the
  link in its place) counts `parcel-feedback-reopen`; the carrier dashboard's "Question held
  back after an answer" panel, beside the answers, shows both by day. Its
  link to the carrier's claim page, under a delivered parcel that never came, counts
  `parcel-carrier-claim-shown` as it shows, once for each link on a visit (a note added beside it
  leaves it standing), and `parcel-carrier-claim` as it is followed. The carrier's support page,
  linked where the carrier has one, counts `parcel-feedback-contact-reply-shown` as Pip's reply to
  a wrong status or estimate shows it and `parcel-feedback-contact-reply` as it is followed, and
  `parcel-feedback-contact-line-shown` and `parcel-feedback-contact-line` for the quiet line in
  the question's place on a later visit, after either answer or "I haven't received it". Under
  Pip's thanks for "Something else", who to ask about the parcel itself counts
  `parcel-feedback-other-reply-shown` with that page linked and `parcel-feedback-other-reply-plain-shown`
  for a carrier without one, and `parcel-feedback-other-reply` as the link is followed. The usage
  dashboard's "Carrier contact after an answer" panel shows them all per week and platform.
- **Assistants**: the link to Peek Parcel Tracker in ChatGPT's plugin directory (`"event"` on
  a link in `shared/assistant-setups.json`) counts `chatgpt-listing-shown` as it shows (as
  ChatGPT's steps open in Settings, or as it comes into view on the page on connecting an
  assistant or in a guide) and `chatgpt-listing-open` as it is followed.
- **App functions** (Android and the web): an assistant on the phone, such as Gemini, calls the Google Play build's
  functions (`PeekAppFunctions.kt`), and an agent built into the browser, such as Gemini in Chrome, the same ones in the
  web's pages through WebMCP (`pageTools.ts`), for an account or a guest. Each call counts `app-function`, `spot` the
  function (`list-parcels`, `get-parcel`, `open-parcel`, `add-parcel`), `outcome` `success`, or `error` with `reason`
  `invalid`, `not-found`, `demo` or `failed`; a call the agent gave up on counts nothing. On Android the page
  `open-parcel` or `add-parcel` gives counts `app-function-open`, `spot` the function, as the window opens on it, beside
  its `deep-link-open`, and a call that starts the app's process counts its `app-open`, as a background check does. The
  web sends no `app-function-open`: the call itself opens the page in the tab the agent works in. The usage dashboard's
  "Assistant functions on Android and the web" panel shows them per week and platform.
- **Rating** (iPhone and Android): each time the app asks for a rating with the system's
  prompt (StoreKit's, Play In-App Review), on the screen it asks from: `parcel` after a "Yes"
  there, `deliveries` after a parcel seen arriving. Neither store says whether the prompt
  showed, so these are asks. A tap on Settings' "Rate Peek", which opens the store's page for a
  review, is `review-link-open`; Android shows that row once Peek is listed on Google Play.
- **Discovery**: search used (never the query), filters, sorting.
- **Friends**: profile save, invitation create/revoke/accept/share/copy, a friend's
  card opened, remove, disable.
- **Passport** (web): a stamp opened for its explanation.
- **Android test** (web): the invitation to test the Android app shown (once per page load
  and place), opened (also from the thanks' "Didn't work?"), hidden for a week with ×, or never again; on its steps page
  (`android-test`), each step's link followed: the testers' group, Google Play's opt-in and the
  install, and below them F-Droid's listing opened (`store-app-open`, below), the F-Droid repository's address
  copied (`android-test-fdroid`) or GitHub's releases opened (`android-test-github`). Its events say where they come from: `spot` is `parcel` for the parcel page's row,
  `alerts` for its "Notify me", `home` for the home page's banner, `landing` and `footer` for
  the landing's "Android app" button and footer link, and `get-app` for the button of
  `/app`'s page (opened only). Google Play counts the testers ([Google Play](google-play/README.md)).
- **Getting the app** (web): the landing's code to scan leads to `/app?utm_source=landing-qr`,
  Settings' app row to `/app?utm_source=settings`, Settings' code to
  `/app?utm_source=settings-qr` and the app row under a failed browser check on a phone or a tablet
  (`door-verification-app`) to `/app?utm_source=door-check`. The server answers by the user agent: an iPhone or an iPad that
  says so goes to the App Store (campaign `web-qr`, `web-settings`, `web-settings-qr` or `web-check`, or
  `web-app` for any other source) and an Android phone to the Android test's steps, whose view
  carries the source. A computer, or an iPad whose Safari says
  it is a Mac, gets a page with the code and both apps (`get-app`); the iPad goes on to the App
  Store from there, uncounted.
- **Apps on the web** (web): the landing's apps card and the page's foot list the apps, `spot`
  `landing` or `footer`, and `/android` links F-Droid's listing, `spot` `android`. Every device
  sees every app the site has, in the same order: iPhone, Android, Mac, Windows, then F-Droid, which is
  a link in the foot and no button in the card. Each
  app counts `store-app-view` once per page load, after a second with the list on screen, and
  `store-app-open` as it is followed, `reason` the app (`iphone`, `android`, `fdroid`, `mac` or
  `windows`). The App Store links carry `ct=web-more` or `web-footer`, the Microsoft Store's
  `cid=web-landing` or `web-footer`.
- **Donate** (web, Android): the link in the foot of the landing and of the deliveries, `spot` `landing`
  or `deliveries`, counts `donate-view` once per page load or app launch, after a second on screen, and
  `donate-open` as it is followed. What PayPal receives is not counted. The iPhone, iPad and Mac app has
  none, nor has the landing at `/home`, which that app opens inside itself.
- **Computer app** (web): on Windows, Linux and ChromeOS, which have no app of their own, the
  landing's apps card and Settings offer the web app, `spot` `landing` or `settings`. Each counts
  `computer-app-view` as it shows (the landing's once per page load, after a second on screen).
  On Windows, where the site has a listing (`MICROSOFT_STORE_ID`), it opens the app's Microsoft
  Store page (`computer-app-store`), with `cid=web-landing` or `web-settings`, which Partner
  Center reports. Elsewhere, where Chrome or Edge holds its install prompt, the offer shows it:
  `computer-app-install` `started`, then `accepted` once installed. The offer is gone in the
  installed app and once it was installed in that browser.
- **App icon menu** (web): the installed app's "Add parcel" and "Paste tracking number" (a right
  click on its icon in Windows' taskbar or Start menu, a long press on Android) count
  `shortcut-add` and `shortcut-paste` as they open the app. The menu itself counts nothing, so
  the installed app's readers (`platform=pwa`) stand for those who see it.
- **App's first screen** (web): the installed app opens a visitor with no parcels on the device
  on the sample parcel's journey under the question, as the iPad and Mac apps do. It counts
  `app-door-view` as it shows, once per page load, and `app-door-open` as its map opens the
  sample parcel. What the field looks up counts as `parcel-lookup`, as on the landing.
- **Widget** (web, Windows 11's widgets board): the service worker notes the widget placed
  (`widget-place`) and removed (`widget-remove`), and each day the board showed it
  (`widget-show`, once a day); the app sends those at its next open. A tap opens the app and
  counts `widget-open`, `spot` `parcel` for a parcel's card, pass or row or `home` for the rest
  of the widget; a tap on the empty widget opens the add sheet and counts `widget-add`.
- **Home screen widget** (iPhone, iPad, Mac and Android): the same names. A tap opens a link the
  widget marks (`from=widget`), counted as `widget-open`, `spot` `parcel` or `home`, in place of
  `deep-link-open`. Each time the app opens it counts the widgets placed and removed since the last
  count (`widget-place`, `widget-remove`, none at the first) and sends a `widget-show` for each day a
  placed widget drew its parcels, once the day is over.
- **Settings**: language, appearance, notifications and the app row beside them (`notifications-app-get`),
  widgets, export, account deletion, app opens.
- **Delivery email**: switched on or off in Settings, the one-time offer accepted or
  declined, the example opened, and the email's opt-out page used. That page counts
  nothing until its button is pressed.
- **Notifications opened** (`notification-open`): `spot` names what the notification was
  about: `delivery` for a parcel's news to its account, `link` for a parcel link's alert,
  `email-added` and `assistant-added` for a parcel added from an email or by an assistant,
  `pickup-reminder` for the last day to collect a parcel, to its account or a link's alert,
  `friend` for a friend's. The server puts the kind in each notification (`data.kind` for a
  browser, `push_kind` for a phone; [src/lib/pushKinds.ts](../src/lib/pushKinds.ts)). On the
  web the service worker marks the address it opens with it (`opened=push-<kind>`), and the
  page counts the tap and drops the mark, whether it loads the address or opens it itself. The iPhone (`AppDelegate`) and Android (the window's
  inbox) count it where every tap arrives, the one that starts the app included. The test notification has no kind
  and counts nothing. The usage dashboard's "Notifications opened" row sets the taps beside the
  notifications sent ([OBSERVABILITY.md](OBSERVABILITY.md)).
- **Reloads for new code** (web): a page whose own script was gone, as when a deploy replaced its
  build or the connection dropped, reloads by itself at most once a minute, once the server answers. The
  page the reload brings counts it once (`code-reload`), with what made it reload as `reason`: a file the
  page starts with (`start`), the error screen (`error-screen`), a language's texts (`language`), a
  screen's code that comes later (`screens`), or the error screen's button (`error-button`). The error screen that comes all the same for such a script counts
  `code-error-shown`. The usage dashboard's "Pages after a deploy" row counts both by day.

API actions report one final `outcome`: `success`, `error`, or `accepted` for a queued
(HTTP 202) request. `accepted` means the work was queued, not that carriers answered.
Background polling, detection, token renewal and invitation previews aren't tracked.
Demo actions never count as account API successes.

## Funnel

The way from arriving to following a parcel. Each step is a page view at a screen's virtual
path, such as `/front-door`, or an action:

1. **Arrival**: `front-door`, or `parcel-link` at a parcel's address. On the web a guide or
   carrier page can come first. `welcome` is no step: the web never shows it, and on the
   iPhone it stands for the launch.
2. **Lookup**: on the web `parcel-lookup`, and a `door-*` action for each notice that stops
   it, which the usage dashboard's "Front door notices" table shows with the lookups that
   followed; in the apps the view `add-parcel`. A number this browser already follows opens its parcel
   without a lookup and counts `parcel-lookup-existing` instead. Add without an account in the apps counts `parcel-lookup`
   too, and someone signed in who adds a parcel `parcel-add`, on every platform. A failure is an `error` with why as
   `reason`: `duplicate` (a parcel here has the number), `limit` (too many requests, the day's lookups used up or the
   account full), `refused` (the number, link or postcode), `check` (the device's or the browser's), `signed-out`,
   `offline` (no answer came), `server` or `other`; so does an order's number (`order-number`). The usage dashboard's
   "Adds that failed, by reason" and "How an opened Add ends" show them.
   A carrier page's own field counts `carrier-page-lookup`, and a guide's number checker
   `guide-lookup`, as it hands the number to the landing, which then counts one of the two.
   A number tracked before the landing can read it counts `door-wait` once, with where Track was pressed as `spot`: in
   a carrier's page or a guide (`page`) or on the landing (`door`). The usage dashboard's "Numbers tracked before the
   landing was ready" shows how many then looked a parcel up.
3. **Parcel**: `parcel-link` for a parcel's page, `parcel` for one opened from the deliveries.
4. **Account**: `parcel-link-sign-in` (and `parcel-link-email`), the sign-in actions and
   `sign-in-complete`, then `parcel-link-keep` as the parcel joins the account.
5. **Alerts**: `notifications-enable` and `email-offer-accept`; on the web also a parcel
   page's `parcel-link-alerts-open` and `parcel-link-alerts`. Where the alerts offer the Peek
   app on an iPhone, `parcel-link-app-shown` counts the offer, `parcel-link-app-get` follows its
   App Store link (campaign `web-notify`) and `parcel-link-app-open`, offered once that link was
   followed, opens the parcel in the app; the usage dashboard's "Peek app offered in Notify me"
   panel shows them per week.
   Settings and the deliveries' invitation offer the app to an account in Safari outside the
   Home Screen: `notifications-app-get` (campaigns `web-settings` and `web-invite`, screens
   `notifications` and `deliveries`). Where Edge put its question behind the bell in its address
   bar, `notifications-silent-shown` counts the sentence that says so, and
   `notifications-silent-allowed` the notifications turned on (or failing) after a yes there, both
   with the place as `spot`: the invitation (`card`), the settings (`settings`) or a parcel's page (`page`).

Umami's funnel report chains these steps within one property, by its own estimate of a
visitor: no client sends an identifier, so steps join per visit, never per person.
`platform` separates `web`, `pwa`, `iphone`, `ipad`, `mac`, `android`, `android-tablet` and
`chromebook`, and `mode` the visitor (`anonymous`), the sample parcel (`demo`) and the
account; signing in turns `anonymous`
into `account` midway.

Gaps:

- Web and iPhone are separate properties, so nothing joins one person across them, or
  across browsers and devices.
- A parcel page opened from a share and one reached by a lookup are the same `parcel-link`;
  only a `parcel-lookup` just before tells them apart.
- `parcel-link-keep` counts requests, not parcels: one keeps the parcel on its page, one
  brings a device's parcels along after sign-in, which the iPhone does on its own.
- Installing the web app is counted only from Peek's own offer (`computer-app-install`
  `accepted`); an install from the browser's menu or address bar isn't, and later events just
  carry `platform=pwa`. Installs from the Microsoft Store are Partner Center's to count.

Downloads of the iPhone app are App Store Connect's to count, not Umami's. Each link to the
App Store carries a campaign token (`ct`) naming its place on the site, listed in
[`src/lib/appStore.ts`](../src/lib/appStore.ts); Safari's banner is `web-banner`, the
README's link `github-readme`.

## Privacy

Never sent: emails, account or parcel ids, parcel link ids or owner keys, the token of an
email's opt-out link, labels and names, gift notes, push addresses, tracking numbers,
postcodes, house numbers, phone digits, invitation codes, error messages, search
terms, or any query string but the campaign below. A parcel page is the `parcel-link` screen, whatever its address; the sample parcel's is in `demo` mode. Umami still
sees the IP, user agent, basic device data and language.

On the web, every event carries the app's language (`locale`) when the page declares one, events in
the app the Microsoft Store installed their `store`, the
Android test's and the house number's events the place they come from and the landing's the part they are about (`spot`), a failed `parcel-link-alerts`, `notifications-enable` or
`door-verification`, `door-verification-again` or `door-verification-shown` its `reason`, a `parcel-link-postcode` or `parcel-link-postcode-shown`
why the postcode was asked for, and a `code-reload` what made the page reload.
A page load's first page view also says where the visitor came from, since Umami counts
sources from page views only: the `referrer`, as origin and path without query or fragment,
when it is another site (or an Android app), and the landing address's `utm_source`,
`utm_medium` and `utm_campaign` as the view's query. When the browser gave no referrer and
`utm_source` names an AI assistant (ChatGPT, Perplexity, Copilot, Gemini, Claude), the
referrer is that assistant's site, so Umami lists it under referrers and its AI channel.

The web sends nothing under DNT, GPC or `umami.disabled=1`, nor from a browser driven by
automation (`navigator.webdriver`), such as a headless crawler, nor from one whose screen is
1280 × 1200, which no monitor has and a crawl through full browsers gives; both still get the same
page. A stored `sdt.analytics.enabled` of `false` (web `localStorage`, the apps' preferences)
also turns collection off, and on the web deletes the counting id. Neither the website nor the
apps set it. Retention is described in the public privacy notice.

## Counting installs

Umami can't tell a visitor who comes back from a one-time one, so each install keeps a
random counting id: the web 16 bytes in base64url in `localStorage` `sdt.counting.v1`
([`src/lib/counting.ts`](../src/lib/counting.ts)), the apps a UUID. It is sent alone to
`POST /api/public/seen` with the platform, whether the reader is signed in and how many
parcels the device follows, at most once a UTC day and again once the reader signs in,
never as part of another request. It goes where Umami events go and under the same opt-outs:
only once the analytics configuration answered, never in demo mode, and on the web only from
the app's pages, from a screen view that knows whether the reader is signed in (a guide's
page counts nothing). A client replaces its id after 13 months.

The server keeps an HMAC of the id, keyed with `COUNTING_KEY` ([DEPLOYMENT.md](DEPLOYMENT.md)),
in `private.installs`, which only the server reads; Grafana reads counts from
`metrics.installs_daily` (`new`, `returning`, `account`, `converted`), `metrics.active_installs`
and `metrics.guest_cohorts`. A row goes 90 days after it was last seen, and every row 25 months
after its first day, so the web stays within CNIL's conditions for audience measurement
without consent. A reinstall or cleared storage counts as a new install (a restored backup
keeps the id), and the same person on two devices counts twice.

## Carrier page reads

A carrier's page counts which of its parts are read
([`src/carriers/SectionReads.tsx`](../src/carriers/SectionReads.tsx)): 0 the page opened, 1 its
lead and tracker, then 2 for its first `## ` section, 3 for the next and so on. A part counts once
it has held the top 40% of the window for three seconds while the page shows. The page sends its
id, its language and the parts read to `POST /api/public/page-reads` as the reader hides or leaves
it, under the same opt-outs as Umami and never from a browser a program drives. The request names
no reader, and the server keeps only `metrics.carrier_page_reads`: readings each UTC day by page,
language and part, which Grafana reads.

## How long pages take to open

While `OPENING_WINDOW` ([`src/lib/openingTimesConfig.ts`](../src/lib/openingTimesConfig.ts)) is set and lasts, one
opening in ten of a parcel's link, the front door and a carrier's page is measured, drawn by chance
each time, and every opening of a signed-in reader's deliveries, which open less often. The page
sends one line to `POST /api/public/opening-times`: its kind, phone or computer, whether the browser
fetched all of its code or had some of it already, and three moments, each as one of ten ranges.

- **Answered**: the server's first byte.
- **Shown**: the parcel's status or the deliveries stand. For the front door, a carrier's page and a
  card the server sent with the page, it is the first paint.
- **Works**: the parcel's whole page is there, the door's or the carrier page's field takes a number,
  or a card of the list opens at once.

A reader who leaves or hides the page earlier sends "left before" in place of the moments that had
not come. The page's first script draws and sends, so this holds for a page whose code never came;
the code says when the two later moments come ([`openingTimes.ts`](../src/lib/openingTimes.ts)). Only a page's
own load counts, not a screen opened inside the app, and neither does a page opened in the
background. The opt-outs are Umami's, and nothing is kept on the device. The request names no
reader, and the server keeps only `metrics.opening_times`: openings each UTC day by page, device,
visit, moment and range.

The window and what the privacy notice says of the measure come and go in one commit: a test fails
when one is there without the other. The apps are not measured.

## Delivery email links followed

A delivery email's link to its parcel ends with `from=email`, or `from=email-last-day` in the
reminder of the last day to collect it
([`src/server/email/deliveryEmails.ts`](../src/server/email/deliveryEmails.ts)), and nothing of
the reader's. When the web app opens `/` with it, it sends `POST /api/public/email-follows`
(`?last_day=1` for the reminder), with no body, under the same opt-outs as Umami and never from a
browser a program drives, then drops the mark from the address, so a reload or a shared address counts nothing
([`src/lib/emailFollow.ts`](../src/lib/emailFollow.ts)). The phone apps don't open `/`, so every
follow goes through the website. The server keeps only `metrics.email_follows`: follows each
UTC day, and how many of them came from a reminder. Emails sent before the mark carry none and count nothing.

To check a deployment, open the app, change a harmless setting, and confirm the page view
and event in Umami. iPhone changes need a new app build.
