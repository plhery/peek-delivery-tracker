# iPhone app

Peek on the iPhone is a native SwiftUI app (not a web view) for iOS 18+, with a Share
extension and Home Screen widgets. It uses Liquid Glass on iOS 26 and materials on older
versions. It talks to the same `/api` as the web app: signed in, or without an account through the
public parcel links, whose owner keys it keeps in the keychain.

## Run the demo

Open `PeekDeliveryTracker.xcodeproj` in Xcode 27, pick the `PeekDeliveryTracker` scheme
and an iPhone simulator, and press Run. That's it: the checked-in configuration starts in
demo mode, so you need no account, no network and no Apple team. Refresh moves the
made-up parcels along, and Account resets them.

## Connect to a server

Copy `Configuration/Local.xcconfig.example` to `Configuration/Local.xcconfig` (gitignored)
and set the API origin, Supabase URL and publishable key. Never put a service-role key,
APNs key, OAuth secret or SMTP credential in the app.

- Add `peekdeliverytracker://auth-callback` to the Supabase redirect allow list.
- Supabase is used only for sign-in. All parcel changes go through the API.
- Building from a temporary checkout? Copy `Local.xcconfig` into its `ios/Configuration/`
  first. Before installing an account build, check it with
  `node scripts/validate-ios-install.mjs /path/to/PeekDeliveryTracker.app`.
  `scripts/refresh-ios-app.sh` runs this for you and refuses unconfigured builds.
- The carrier catalog refreshes from `/api/carriers` (ETag-cached) at launch and on
  foreground, with the generated catalog bundled as offline fallback. New carriers don't
  need an app release. Its `guidePages` says whether that server serves its guides and
  carrier pages: the app links them only then, so not before its first refresh. Its
  `carrierPages` names the carriers' own pages for a claim, which a parcel shown delivered
  that never came links.

For a server on the reader's local network, iOS and macOS ask by themselves at the first request
there, with `NSLocalNetworkUsageDescription`'s sentence, and may fail that request
(`LocalNetworkPrivacy.swift`). Settings › Server waits for the answer and asks the server again;
after a no it says what to allow, with a button to Settings. Whatever kept a server from answering,
it is asked again when the reader comes back to the app, and by Try again. The simulator has no such
question.

## Links that open in the app

Parcel links (`/p/…`) and invitations (`/i/…`, `/invite`) open in the app when it is
installed. Two things make that work, both set in `Configuration/Shared.xcconfig`:

- **Associated Domains** (`SDT_ASSOCIATED_DOMAIN`, `SDT_ASSOCIATED_DOMAIN_LEGACY`) tell iOS
  which hosts hand their links to the app. Each host must serve
  `/.well-known/apple-app-site-association` naming this app
  ([DEPLOYMENT.md](../docs/DEPLOYMENT.md)).
- **Accepted hosts**: the app opens a link only from the host of `SDT_API_BASE_URL` or from
  `SDT_LINK_HOSTS`, the hosts the site answered on before. It never calls those hosts and
  never shares a link on them.

Elsewhere, `peekdeliverytracker://p/<id>` and `peekdeliverytracker://invite#<key>` open
the same screens.

The app also reads a link to a number from those hosts, `/track#<number>` with the number
percent-encoded after the `#`: Add opens filled with the number and adds nothing until the
person does, or opens empty when the link names none.

A parcel's detail shares the parcel through such a link, built on the host of
`SDT_API_BASE_URL`. The name travels after the link's `#` and never reaches the API. A gift's
note and who it is from are kept by the service and shown once it is delivered, or from the
start when its sender turns on "Show it before it’s delivered"; what is inside always waits for
the delivery. In the demo the link is made up and leads nowhere.

Without an account, a parcel link offers **Follow on this iPhone**. The parcel joins the
iPhone's own parcels, read through its link without a key like any viewer's; the iPhone can
rename it and share the same link, and forgetting it forgets it on the iPhone only. An
account that signs in later keeps it if the link allows. A gift still wrapped can't be
followed.

The site hands a parcel it looked up over to the app with its owner key after the `#`
(`#k=<key>`, beside the other words). The app follows it as its own, with the key in the
keychain, as if it had looked the parcel up itself; signed in, it keeps it in the account
with the key. The key goes into no link, share, log or analytics event. When the file of
the iPhone's parcels can't be read, their keys stay in the keychain until the service has
forgotten their links. If Keychain cannot save a pending revocation, the app keeps the
active key and records the link ID in a protected file so it can retry after a restart.

## The deliveries

A long press on a parcel's card, or a secondary click, opens its menu; a pointer lights the
card up. The menu opens and shares the parcel and does what its page's ••• menu does: rename
it, add or edit its note, copy its tracking number, change its carrier, archive it with Undo as
a swipe does or bring it back, and delete it once confirmed. The page's ••• menu also leads to the support of
a carrier with a help page. An account's parcel or order kept with its shop's order page (`shop_page`) offers that
page in its page's ••• menu, opened in the reader's browser: the link, which shows the buyer's name and address, is
asked for as the item is pressed and kept nowhere (`ShopOrderPage`). Until the carrier's first scan, or once the shop
cancelled it, the parcel's page says under its status where the shop's page has it, apart from the carrier's
tracking. The toast that offers Undo leaves after seven
seconds; while VoiceOver or Switch Control is on, it stays until another message takes its place.

A parcel's note is its owner's alone: words, and up to five photos or PDFs, on the parcel's
page and in its sheet. An account's go to the service; a guest's stay in the app's Application
Support and go to the account at sign-in. One the service will never take (404, 413, 415)
leaves the device; one the account has no room for (409) waits a day; any other failure waits
for the next start. The demo's stay on the device. Files go as soon as they are chosen, and a
removed file or a deleted note waits for its Undo before it goes. The list marks a parcel with
a note, with a paperclip once it has files, and its search reads the note and its files' names:
it underlines the matches in a name in yellow, and a match in the note or a file's name shows
its few words on one line under the name. What a shop's email listed about an account's parcel
(`emailNote`) shows read-only at the top of its note card under "From your email", with Keep in
my note (the note and `remove_email_note` in one `PATCH`) and Remove; Settings › Add parcels by
email switches it. Above it, a parcel an email added from a code no carrier has confirmed yet
(`toVerify`) says so in one line until the mark goes. No share, gift, widget, notification,
Siri answer or menu bar item carries the note or what the email said.

Text or a link dropped on the deliveries or on + opens Add with it, as a paste or the Share
extension does. A drop with neither a tracking number nor a shop's order number in it is refused.
Text shared into Peek brings the deliveries forward from Passport or Friends, with Add open over them.

Add reads a text as the front door does, with the same rules and examples (`shared/reading.json`).
A message's one number is read even when its shape proves no carrier, and the carriers are asked.
A pickup code or a shop's order number is held back: Add asks no server about it, can't save it
and says where the tracking number is instead. So is a placeholder such as the demo number,
outside the demo. A postal number whose check digit doesn't add up is
questioned, never refused: Add offers the number a lookalike letter suggests, with the characters it
changes marked, and adding the parcel takes it as typed. A text that names several numbers lists
them in the order written, each with a tick, and one tap adds those ticked, one after the other
(`SeveralNumbers.swift`); where one fails, as at the day's limit, Add says how many were added and keeps the
rest, and a number that was refused is named and tried last the next time. Add open for an order that waits
for its number asks which parcel a number shared then is for (`ArrivingNumberQuestion`); others shared
meanwhile, while Add saves or as it closes, each open Add again in their turn. An ID of 6 to 40
letters alone that no carrier's rule claims is taken as the web's Add takes it (`unrecognized` in
`shared/reading.json`): asked about by nobody, sent as typed under "Detect automatically" or the
carrier picked, with a note once the number settles.

Peek AI, the server's `peekAi` on a parcel ([ARCHITECTURE.md](../docs/ARCHITECTURE.md)), is worded
as the web words it (`PeekAi.swift`): a line on the card, beside the status on Next up, and on the
parcel's page a short card whose (i) opens the days or hours shaded by their chance, why, how sure and its switch
(`PeekAiViews.swift`). A call that the carrier's date may slip (`later`) is no line on a card: the date keeps its
place, followed by Peek AI's sparkle and a "?" (`PeekAiDoubt`), on the card, Next up and the page. It shows only while the parcel is on its way and its call still holds: until
the moment the server gives (`endsAt`), whatever the device's zone. The sheet closes when it ends.
One the app cannot read, in a newer server's words, is left out and the parcel kept.
Settings has the same switch: the device keeps the choice, and an account's follows it
(`showPeekAi`); the widget gallery's sample follows it too. The demo works out its two samples'
calls for the moment they show, as the web's does.

A parcel the server checks with its carrier as the app opens ([ROUTING.md](../docs/ROUTING.md)) shows it
as the web does (`ParcelChecks.swift`, `CheckSweep.swift`): its status and expected day shimmer on the
card and the page, the history holds a row for the news, the page says from 10 seconds that it is still
checking, and a carrier that didn't answer leaves the card saying how long ago the parcel was checked. A check
still waiting its turn on the server blames no carrier.
Pip's question waits until the check ends. The saved list never keeps a check. With Reduce Motion the
words hold still, dimmed.

With a keyboard, ⌘N adds a parcel, ⌘F searches, ⌘R refreshes where its button shows, ⌘1 to ⌘3
choose the tabs and ⌘, opens Settings. On the parcel shown, beside the list or over it, ⇧⌘C
copies its tracking number, ⌃⌘A archives it or brings it back and ⌘⌫ deletes it once confirmed;
while a keyboard is connected, its menus show these keys. ⌘Z undoes an archive while its toast
shows. Beside a parcel, ↑ and ↓ open the one before or after it in the list, as a tap would, and
Return opens the one shown by itself; Esc goes back from a parcel over the list. A key acts only
on the screen in front, with no sheet, alert or popover over it, and the search field keeps the
keys it edits with.

## Siri and Shortcuts

The app gives Siri, Spotlight and Shortcuts two App Intents, each with its phrases, on the iPhone, iPad and Mac
(`ShortcutIntents.swift`):

- **Next delivery** answers from the widget's snapshot in the App Group, in the app's language. It names the first
  parcel on its way in the widget's order, its carrier, when it is expected or else its status, and how many more
  are on the way. It opens nothing and asks no server. Without a snapshot it asks to open Peek.
- **Add a parcel** takes a tracking number and an optional name and leaves them for Add as the Share extension
  does. Peek comes forward with Add filled in, and nothing is added until it is confirmed there.

Intent titles, parameters and phrases follow the device's language rather than the app's. They come from the
`appIntents.` and `appShortcuts.` keys in `shared/locales`, which `npm run ios:resources` writes into each language's
`Localizable.strings` and `AppShortcuts.strings`. Those tables are keyed by the English text in Swift, so change an
English text in both places at once; the generator fails when they differ.

## Signing for a device

1. Select your team for the app, `ShareExtension`, `DeliveryWidget` and `NotificationService` targets.
2. Register the four bundle ids (`com.plhery.PeekDeliveryTracker` and its extensions),
   or change them to your own.
3. Create the App Group, set `SDT_APP_GROUP_IDENTIFIER` in `Shared.xcconfig`, and enable
   it on the app, `ShareExtension`, `DeliveryWidget` and `NotificationService`.
4. Enable Push Notifications, Associated Domains and App Attest on the app id.
5. Create an APNs key and set `APNS_TEAM_ID`, `APNS_KEY_ID`, `APNS_PRIVATE_KEY` and
   `APNS_BUNDLE_ID` on the server. The bundle id must match the installed app.

`scripts/refresh-ios-app.sh` can also install with a free Personal Team. Apple doesn't
allow App Groups, push or Associated Domains there, so the widget can't read parcels, the build leaves out the
share and notification extensions, and links open in the browser first: the invitation page then offers "Open in the iOS app". Sign in with Apple also needs a paid
team ([AUTHENTICATION.md](../docs/AUTHENTICATION.md)). App Attest also needs a
paid team. The Personal Team project disables it and uses Turnstile for anonymous
lookups instead. No paid Cloudflare account is needed.

New anonymous lookups verify silently with App Attest when the server enables it.
Otherwise a small Turnstile sheet appears when needed; its proof lasts fifteen
minutes in memory. Cancelling keeps the form intact. Detection while typing uses an existing proof
or silent App Attest and never opens the sheet. Saved parcels and local
carrier detection do not need a check. Signed in, parcel additions, detection
that asks carriers and refreshes are signed with the registered key when the
signature is ready within two seconds, and go unsigned otherwise; they never open
the sheet or register a key. A refused one is signed again once, and a refusal
never signs the user out. Debug uses development App Attest keys,
Release uses production keys; only a separate development server accepts the
former. Server settings are in [DEPLOYMENT.md](../docs/DEPLOYMENT.md).

## App Store builds

- Each of the three targets carries a `PrivacyInfo.xcprivacy`. The app's lists the data
  [PRIVACY.md](../PRIVACY.md) describes; change the two together.
- The App Store doesn't take Google sign-in without Sign in with Apple: set
  `SDT_APPLE_AUTH_ENABLED = YES` in `Local.xcconfig` along with Google.
- The app and its extensions share one version, `MARKETING_VERSION` in the project.
- `scripts/upload-ios-app.sh` archives Release and uploads it to App Store Connect with an
  API key: `ASC_KEY_ID`, `ASC_ISSUER_ID`, and the `.p8` in
  `~/.appstoreconnect/private_keys/`. `--export` only writes the signed `.ipa`. The build
  number is the commit count. It needs a production `Local.xcconfig`, a clean `ios/`, the
  App Group on the three identifiers and the app record in App Store Connect.
- Crash reports go to Sentry when `Local.xcconfig` sets `SDT_CRASH_REPORTS_DSN`; the
  upload script then sends each archive's dSYMs too, with the token in
  `~/.config/sentry/peek-app-symbols.env` ([OBSERVABILITY.md](../docs/OBSERVABILITY.md)).
- The listing, review notes and privacy answers are in
  [docs/app-store](../docs/app-store/README.md).

## Notifications and widgets

- With an account, the app asks for notification permission only after the user taps Enable
  (from a small prompt above the tab bar, or from Account). Debug builds use the APNs
  sandbox and Release builds use production. Signing out, an expired session or a deleted
  account takes the device's token off the server but keeps the person's own on or off: the
  same account signing in again gets its notifications back by itself, and another account
  sees the prompt first.
- Without an account, it asks when a parcel first comes to the iPhone: looked up, followed
  from a link or handed over by the site. Each parcel still on its way is then signed up on
  the device token through `/api/public/parcels/{linkId}/app-alerts`, with the owner key
  only for the iPhone's own: every scan while nothing has moved, the important steps after
  that, as the site's alerts do. It signs them up again at each launch and when the token or
  the language changes, a few at a time, and stops quietly when the server sends no
  notifications or asks for a pause. Signed in, the parcels the account couldn't take over
  stay signed up this way, unless notifications are switched off on this iPhone. Tapping
  one opens the parcel.
- The device token goes to the API. The app keeps it only beside the parcels it follows
  without an account, so that forgetting one, or an account taking it over, stops its
  notifications here. Someone else's parcel forgotten while the service can't be told leaves
  the list at once, and each refresh tells the service again until it has, as it does a link of this iPhone's own
  forgotten offline; signed in, each load of the account's list tells them. A parcel forgotten, or
  followed through another link, while a round signs it up is turned off again.
- **A delivery's time** is written on the device's clock as its notification arrives, wherever the iPhone or Mac
  is: the `NotificationService` extension fills the time into the server's sentence (`DeviceClock`), on the 12- or
  24-hour clock chosen in Settings, which the app keeps in the App Group for it, or else on the device's own. An
  estimate's notification shows the sentence the server wrote for that clock. Every other notification shows as the
  server wrote it.
- **The widget**, Parcels, lists the parcels on their way and those delivered in the last day, its design chosen by
  how many there are (`DeliveryWidgetList.design`): up to one, two or three for a small, medium or large widget as
  their cards from the app's list, the list's Next up first (a large one with a single parcel adds as many of
  its last four steps as fit); up to twice that as passes in the carriers' colours; more as rows under the list's
  sections, each marked with its carrier's truck, a parcel needing the reader in the warning colour. The rows are
  as many as fit, in smaller type before one is left out (`DeliveryWidgetList.layouts`); a last line, after the last row shown, counts
  the others. Passes show only where every one fits; where two cannot stand one above the other, at larger text or
  in a shorter widget, the parcels are rows, in a medium widget down one column without headings before one is left
  out (`DeliveryWidgetList.fits`). The small widget, unless it shows a single parcel, and that line open the list
  (`peekdeliverytracker://parcels`); in the medium and large ones, a card, pass or row opens its parcel. A card, pass or
  row carries the list's dot for new updates, which VoiceOver reads first, while "Dot on updated parcels" is on; opening
  the parcel clears it. Where it fits, each also says what Peek AI expects, until that stops holding, unless Peek AI is
  switched off. Its kind is `NextDeliveryWidget`, the name of the widget it replaced, which the widgets readers placed
  carry. On the iPhone and iPad it also answers to `ParcelListWidget`, the kind it had while it stood beside Next
  delivery, so the widgets placed then keep updating; that one is disfavored everywhere a widget is chosen, which keeps
  it out of the gallery (`EarlierParcelListWidget`). The app reloads both kinds.
- **The widget's pictures**: a card has the carrier's colours and mark over the parcel's route, or Pip alone for a
  parcel without places. A widget hasn't the memory to draw the map, so the app draws the cards and each listed
  carrier's truck into the App Group (`DeliveryWidgetPictures`); until it has drawn every listed parcel's card, the
  widget shows rows. Tinted and clear widgets keep the cards without their colours or route. The app publishes every
  parcel with its section, whether it is Next up, whether the list marks it, and its carrier, the first few with
  their last steps. Until the app has drawn the reader's cards, the widget gallery shows the demo's next
  deliveries, which the widget bundles in `DeliveryWidgetExtension/WidgetSample`. A test checks them against the
  demo; it redraws them when run with `TEST_RUNNER_PEEK_WIDGET_SAMPLE` set to that folder's full path.
- **The widgets' days** follow the clock while the app stays closed. The app also words each parcel's day, section
  and Next up for the coming week, the days around each delivery estimate and the end of each delivery round, and the
  widget and Siri's Next delivery read the words for the moment they show: "tomorrow" reads "today" on the day, last
  night's delivery "yesterday", and a passed estimate gives way to the status. An estimate says it is expected
  ("expected tomorrow"), as a bare day reads as the day a parcel came; while Peek AI doubts the carrier's day, the day
  is asked ("expected tomorrow?"). A card or a row too narrow for the stage and the day never cuts the day: a card
  puts it on lines of its own, in smaller type if it must; a row, and a card without that room, keeps the day only
  for a parcel the carrier has that needs nothing of the reader (`dayAlone`): "At customs" stays. A row's day goes
  without its hours before it takes two lines or three, and a stage takes its shorter words (`widget.stage.*`). A card's
  words start under Pip, who never stands lower than `DeliveryWidgetPicture.pipFloor`; on a wide card with no steps
  under it they stand beside him. A parcel out for delivery leads the widgets and Siri's answer until its round ends, at
  midnight on the carrier's clock, then waits among the others, its row saying "In transit" until a scan comes. The widget's timeline has an entry at those midnights, at the end of each round, and at
  the midnight after each step, whose time then names its weekday. When the time zone changes, the app words the
  days again for the new zone's midnights and reloads the widgets.
- **The delivery email** belongs to the account, not the device. Settings › Notifications
  has its switch, which saves the moment it is flipped. While it is on, the bell of a parcel
  still on its way opens that parcel's alerts, where notifications and the email are switched
  for it alone. A delivered parcel offers the email once to an account that has never chosen.
  None of this shows unless the server says it can email the account, and never in the demo.

## Resources and tests

After changing the API contract, carriers or copy:

```bash
npm run contract:generate   # Swift models and catalog from contracts/openapi.json
npm run ios:resources       # translations, message map, analytics catalog, map data
```

After changing only `src/brand`, `npm run brand:generate` writes `brand.ts` and `Brand.json`
alone ([brand](../src/brand/README.md)).

A new file the generator writes goes in a target's Copy Bundle Resources too: `npm run ios:resources -- --check` fails
while no target copies it. The app, the widget and the share extension end their build with "Compact JSON"
(`scripts/compact-bundle-json.py`), which strips the whitespace from the JSON they copied, Shop files aside: the
sources stay readable and the bundle smaller.

`Brand.json`'s truck liveries, most of the file, are read apart from the carriers' colours, which every card needs and
which shouldn't wait for them.

`Localization.json` holds every language, which the app switches between. The widget and the share extension decode
only English, the fallback, and the language they show: a widget has little memory.

`Reading.json`'s region names come from Node's ICU, as the scraper reads them on the server. A Node built on the
system's ICU, such as Homebrew's, names some regions otherwise, so it keeps those that Node's own build last wrote.

Build from `ios/`:

```bash
xcodebuild -project PeekDeliveryTracker.xcodeproj -scheme PeekDeliveryTracker \
  -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' \
  CODE_SIGNING_ALLOWED=NO build
```

The same scheme builds the Mac app, with its widget and Share extension:

```bash
xcodebuild -project PeekDeliveryTracker.xcodeproj -scheme PeekDeliveryTracker \
  -destination 'generic/platform=macOS' CODE_SIGNING_ALLOWED=NO build
```

The Mac targets ask for exactly the entitlements in `mac-entitlements.json`. CI checks the Release
settings with `node scripts/check-mac-entitlements.mjs`; before uploading a Mac build, check the
signed app too with `node scripts/check-mac-entitlements.mjs --app PATH`. Change the list in the
same commit as an entitlement.

Android draws each SF Symbol the app names with a Material Symbols outline from
`android/tools/material-symbols.tsv`. Before pushing a new `systemName:` or `systemImage:`, run
`sh android/tools/check-symbol-table.sh`; the iPhone workflow runs it too, and it says how to add a missing symbol.

To run the unit tests, swap `build` for `test`, name a real simulator, for example
`-destination 'platform=iOS Simulator,name=iPhone 18 Pro'`, and add
`-parallel-testing-enabled NO`: parallel testing boots a clone of the simulator for each
worker. Push itself can only be tried with a signed build on a real phone.

Some tests turn the app's accessibility on, as VoiceOver does, and hold what it finds in order. The
first open reads its masthead, the question and its buttons, then the picture, which starts at the
window's top, and the carriers last; `accessibilitySortPriority` keeps that order wherever each part
stands. The carriers' lane moves at every frame, so VoiceOver reads the fleet from its caption and
never finds the lane.

Analytics (optional) follows [ANALYTICS.md](../docs/ANALYTICS.md). Simulator and demo
builds never send events.
