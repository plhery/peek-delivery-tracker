# Google Play

What Play Console asks for Peek's Android app, where it differs from the
[App Store](../app-store/README.md).

## Listing

[`listing/`](listing) has the title, short description and full description for each language of
the App Store listing. `en-US.md` is English (United States), the default language, with
“package”; `en-GB.md` has “parcel”. The titles are the App Store names. The descriptions are the
App Store's, for what the Android app does: it signs in with Google or a code sent by email, and its
notifications come through Firebase Cloud Messaging. Play has no keywords and searches the title and
both descriptions, so the English ones also say “track”, “order” and “shipment”.

Play takes 30 characters for a title, 80 for a short description and 4,000 for a full description,
which it shows as plain text with its line breaks. A short description has no emoji, capitals for
emphasis, rankings, prices or other companies' names. Play has no keywords.

## App details

- Package name `com.plhery.peekdeliverytracker`. It is permanent.
- App, category Tools.
- Free, with no in-app purchases. It contains no ads.
- Website `https://peektracker.com`, privacy policy `https://peektracker.com/privacy.html`.

## Data safety

The App Store's privacy answers ([docs/app-store](../app-store/README.md)) in Play's terms. Name, Address, Phone number,
Photos, Files and docs (the PDFs of a parcel's note) and Purchase history (orders) are collected, not shared, kept
rather than processed ephemerally, optional, for app functionality; Name is for account management too. Device or other
IDs are for app functionality, analytics, and fraud prevention, security and compliance (the key that proves the app).
Approximate location (each parcel's country hint, and what Umami collects) and App interactions (when the apps last
loaded the parcels, and the use counters) are for app functionality and analytics, as is Other user-generated content
(notes and feedback; only feedback is counted).

The app's crash reports ([OBSERVABILITY.md](../OBSERVABILITY.md)) are Crash logs, under App info and performance:
collected, not shared, kept rather than processed ephemerally, required, for app functionality and analytics, which
Play's definition says covers diagnosing crashes. F-Droid's build sends none. What a shop's page the app couldn't read
is made of, and the masked page a reader chose to send, are Diagnostics, also under App info and performance: collected,
not shared, kept rather than processed ephemerally, optional (only from shops the reader connected), for app
functionality and analytics.

## Graphics

- Icon: 512 × 512, the web's `public/icons/icon-maskable-512.png`, full bleed; Play rounds the
  corners.
- Feature graphic: 1024 × 500 for each language, from the site's link previews (`public/og.png` in
  English, `public/og-<language>.png` in the others), scaled to 500 high and centred on `#F4F5F1`.
  The en-US one says “package” where `og.png` says “parcel”.

## Screenshots

Take them in the demo, whose parcels are made up, in a debug build with the store-screenshot launch
value `sdt.debug.storeScreenshots` set, which leaves out the demo's bar: phone, 7" tablet and 10"
tablet. On Android that value is the boolean `sdt.debug.storeScreenshots` in the app's
`shared_prefs/user_defaults.xml`, written through `adb shell run-as`; SystemUI's demo mode tidies
the status bar.

The phone's are store frames, as on the App Store: eight for each language, 1080 × 1920, each a
headline in that language above the app's screen. The English (United States) frames say “package”
where the English (United Kingdom) ones say “parcel”. The lock screen with its notifications is
drawn, since the demo sends none. The 7" and 10" tablets show the same eight frames around their own
screens.

Play takes only 9:16 and 16:9 screenshots, and eight for a device at most, so size the emulator's
screen to them with `adb shell wm size` and `wm density`: the phone at 1080 × 1920, the 7" tablet at
1440 × 2560 (density 384) and the 10" tablet at 2560 × 1440 (density 320). The translations show the
default language's screenshots unless they have their own.

## Closed test

Peek is on Play's production track, open to everyone; the account is an organization's, so Play
asked for no closed test before it. The closed track stays for betas. It takes its testers from the
Google Group `peek-android-testers`, which anyone can join: a tester joins it, becomes a tester on
Play's opt-in page with the same Google account, and installs the app from Play.

The site invites Android visitors to a beta only while the switch in
[`src/lib/androidTest.ts`](../../src/lib/androidTest.ts) is on (it is off now), with the group's and Play's links
beside it. It invites a browser on Android 12 or later (the version Chrome's client hints give;
without them, any Android but a version below 12 the user agent states), not an app's WebView, where
Google allows no sign-in. It stands on the parcel page under its actions, in its "Notify me" and as
a banner on the home page, and leads to the steps at `/android`, which shows Google Play's link while the
switch is off. The landing's "Android app" button and footer link lead there too, and so do `/app`, its code to
scan and Settings' app row and code on an Android phone. Play lets in only the group's members, so the steps page keeps its last two steps
locked until the group's link was followed. Under the steps, the same release without Play: the F-Droid repository's
address to copy and GitHub's releases ([android/README.md](../../android/README.md)); neither counts as a tester. × hides it for a week and offers "Never show"; the
steps page has "Don't ask me again". Once the install link was followed after the group's, the
parcel page and the home page thank the visitor until the thanks is closed, for two weeks at most.
The site can't see whether the join or the opt-in went through, so the thanks has a "Didn't work?"
link back to the steps, which start over. A browser that opened a page from the app is not invited.
What the browser did stays in its storage; the events are in [ANALYTICS.md](../ANALYTICS.md).
