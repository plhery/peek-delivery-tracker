# App Store

What App Store Connect asks for Peek's iPhone app. Building and uploading is in
[ios/README.md](../../ios/README.md).

## Listing

[`listing/`](listing) has the name, subtitle, promotional text, description and keywords for
each language. `en-US.md` is English (U.S.), the primary language, with U.S. spelling and
“package”; `en-GB.md` is English (U.K.) with “parcel”. `es.md` is Spanish (Spain), `pt.md`
Portuguese (Portugal), `pt-br.md` Portuguese (Brazil) and `zh.md` Chinese (Simplified).

Keywords are counted in bytes (an accented letter counts two) and can't name other
companies. The App Store searches a language's name, subtitle and keywords together, so a
word appears in only one of them. App Store Connect doesn't take What's New for the first
version.

Once the app record exists, `ASC_KEY_ID=… ASC_ISSUER_ID=… node scripts/app-store-listing.mjs`
prints what it would set from `listing/` and this page; `--apply` sets it. When no version is
editable, it creates one, the project's `MARKETING_VERSION` unless `--version` says otherwise,
and then edits the app information that comes with it.

## App information

- Bundle ID `com.plhery.PeekDeliveryTracker`; SKU `peek-ios`.
- Category: Utilities; secondary category Shopping, for following online orders.
- Content rights: the app shows third-party content (what carriers publish about a parcel,
  GeoNames and OpenStreetMap places), which it may show.
- Age rating: answer No or None to every question. That gives 4+. Friends see each other's
  delivery counts and stamps, never parcels or messages, so there's no user-generated
  content, social media or chat.
- Price: free, in every country. No in-app purchases.
- Support URL `https://peektracker.com/support.html`, marketing URL
  `https://peektracker.com`, privacy policy URL `https://peektracker.com/privacy.html`.
- Copyright: the year and the account holder's name.
- Export compliance: `ITSAppUsesNonExemptEncryption` is `NO` in the app's `Info.plist`, so
  builds need no answer.

## App Privacy

Follow the app's [`PrivacyInfo.xcprivacy`](../../ios/PeekDeliveryTracker/PrivacyInfo.xcprivacy)
and [PRIVACY.md](../../PRIVACY.md). Nothing is used for tracking.

- Linked to the user, for app functionality: Email Address, Name (from Google sign-in, and the
  names carriers show), Phone Number (the last four digits a carrier asks for, and the numbers
  carriers show), Physical Address (the postcode and house number a carrier asks for, and the
  addresses carriers show), User ID, Photos or Videos (the photos of a parcel's note), Other
  User Content (tracking numbers, parcel names, notes and their PDFs, and feedback, which is
  kept without the account), Purchase History (orders) and Other Data Types.
- For analytics too, not linked: Other User Content (feedback alone, never a note).
- Device ID, for app functionality, linked to the user (the push token), and for analytics, not
  linked (the counting identifier).
- The manifest takes one answer for each of these two types: linked, for both purposes.
- Linked to the user, for app functionality and analytics: Coarse Location (each parcel's
  country hint and postcode) and Product Interaction (when the apps last loaded the
  parcels). What Umami collects of both is not linked.
- Not linked to the user, for app functionality: Crash Data (the app's crash reports,
  [OBSERVABILITY.md](../OBSERVABILITY.md)) and Other Diagnostic Data (what a shop's page the app
  couldn't read is made of, and the masked page a reader chose to send).

## App Review

Review notes, in English:

```text
Peek follows parcels from more than 5,500 carriers. It is free and sells nothing.

ADVERTISING: Peek contains no advertising: no ads, no ad SDK and no advertising identifier. Import from shops opens the shops' own sign-in and order pages at the user's request; what a shop shows there is its own content.

WITHOUT AN ACCOUNT
Paste or type a tracking number on the first screen, for example 00340435061352161527 (DHL, delivered). Peek finds the carrier and shows the parcel's journey. Other real tracking numbers work too; some carriers also ask for a postcode. The server keeps these parcels without an account, and only that iPhone lists them. Notifications, and the choice of how many to get, work without an account.

DEMO MODE
On the first screen, tap Sign in, then Explore the demo at the bottom. It shows the list, the parcel pages with their maps, the Passport and Friends with made-up parcels and friends, without an account. The bar at the top leaves it. Import from shops isn't in the demo, because it opens the real shops' pages.

WITH AN ACCOUNT
An account adds sync with the web app, adding parcels by forwarding a shipping email or through an assistant, and Friends. Sign in with Apple creates one in a step. Google and a one-time email code are also offered. To delete it: Settings > Account & data > Delete account, type the account's email, then tap Permanently delete. An account that uses Sign in with Apple is asked to sign in with Apple once more, and the server revokes its Apple tokens before deleting it.

IMPORT FROM SHOPS (optional)
Settings > Import from shops, or Shops on the first screen. It adds the parcels of the user's own orders at shops such as Amazon, AliExpress, Temu and eBay. No Peek account is needed.
- Tap Connect, then Continue. The shop's own sign-in page opens in a web view, with its address above it. The user types their password there. Peek reads nothing on a page with a password field.
- Once signed in, the iPhone opens the user's own order pages. It reads each order's date, items, number and stage, and each parcel's tracking number, carrier and updates. It may ask the shop for the parcel's share link. It reads only while Peek is open.
- The shop session stays on this iPhone, apart from everything else and out of its backups. Peek's server never signs in to a shop, and receives no password and no cookie of that session.
- To follow a parcel, Peek's server receives details such as its number, carrier, link, status and updates, and the shop's site. It is also told whether a read worked and, if not, how the page is built, without its words. Without a Peek account, item names stay on the iPhone, and so does an order that has no tracking number or share link yet. With one, they are saved in the account, with the shop, order number and date.
- Disconnect, on the shop's page in Peek, deletes the shop's web data from the iPhone.
To try it without a shop account: Settings > Import from shops > eBay > Continue to eBay shows eBay's sign-in page, and Cancel comes back. The next step needs a shop account with an order. The parcels it adds look like those added by hand.

OTHER
Anonymous lookups are checked with App Attest, or with a short Cloudflare Turnstile check when App Attest isn't available. Links to peektracker.com/p/ and /i/ open in the app.
```

The DHL number is from [a public review](https://de.trustpilot.com/review/www.dhl.de). A parcel of your own
can take its place when submitting. Keep that one out of the repository.

## Screenshots

Take them in the demo, whose parcels are made up: a Debug build launched with
`-sdt.native.experience.v1 demo -sdt.debug.storeScreenshots YES`, which leaves out the demo's
top bar. PNG without alpha, 1320 × 2868 from an iPhone 18 Pro Max simulator for the 6.9"
display, and 2064 × 2752 from an iPad Pro 13-inch simulator for the 13" display, which the app
needs since it runs on iPad. App Store Connect scales them for smaller devices. The store
frames put a headline in each language above them; the English (U.S.) frames say “package”
where the English (U.K.) ones say “parcel”.

## First submission

Once per app, in App Store Connect or the developer portal:

1. The Account Holder accepts the latest Apple Developer Program License Agreement.
2. Register the App Group `group.com.plhery.PeekDeliveryTracker` and assign it to the app
   and its two extensions.
3. Create the app record with the bundle ID above.
4. Create a key with Apple Push Notifications and Sign in with Apple, and set `APNS_*` and
   `APPLE_SIGN_IN_*` on the server ([DEPLOYMENT.md](../DEPLOYMENT.md)).
5. Declare the Digital Services Act trader status, fill in App Privacy and publish it.
6. Choose whether the app is offered on Apple silicon Macs and Apple Vision Pro.
