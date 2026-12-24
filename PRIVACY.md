# Peek privacy notice

Effective: 25 December 2026

Peek follows parcels, on the web and in its iPhone and Android apps. This
notice says what the official service at peektracker.com processes to do that.
Peek does not sell personal data, serve advertising, or use advertising
analytics. The [terms of use](https://peektracker.com/terms.html) say what
using Peek involves.

## Data the service processes

- Your email address, account ID, session metadata, authentication security
  events, the language your apps use, basic Google profile data when you
  choose Google sign-in, and Apple's identifier for you when you choose Sign in
  with Apple. Apple shares only an email address, which can be a private relay
  address that forwards to yours.
- Parcel labels, tracking numbers, carrier selection, tracking history, status,
  timestamps, the operational location a carrier attaches to each scan — the
  city, region, country, and the postcode or name of the depot, parcel shop or
  locker that performed the scan — plus sender or business names, the
  recipient's name and address, who signed for the parcel, pickup-point
  details, parcel weight and dimensions where the carrier provides them.
- A private note you write on one of your parcels, up to 1,000 characters, and
  the photos and PDFs you add to it, with their names, types, sizes and when you
  added them. A photo is stored written again, without the details it came
  with, such as where it was taken. They are stored with your account, as your
  parcels are, and are not end-to-end encrypted.
- What some carriers need besides the number, when you supply it: a delivery
  postcode, the house number of the delivery address, a private tracking link, a
  reference that itself contains the postcode, or the last four digits of the
  recipient's or sender's phone.
- A link to a shop's tracking or order page, from an email you forward, one
  you paste or one an assistant you connect sends: in an account, the service
  keeps it with what it brought, and with the cookies the shop's site gives when
  the page is first read, so that it can open the page again as the same
  visitor. A link that names no parcel yet is kept as an order when the page
  gives one, or as a wait with the name the parcel will take, and read again
  every few hours, then once a day after 14 days. Once it names parcels, it
  stays with them and is read again twice a day, for 60 days at most, for the
  parcels the shop ships later. Only the parcels' numbers and carriers, the
  order's number and date, and where the shop says the order and each parcel
  stand are taken from it. You can open the shop's page from the parcel or the
  order. The link and its cookies are deleted with the order or a day after the
  last of its parcels, or when a wait's 14 days end.
- Web Push subscription endpoints, encryption keys, browser user agent, native
  iPhone APNs device token or Android Firebase Cloud Messaging registration
  token, or, in the Android app without Google's services, its random
  installation token with the UnifiedPush endpoint and encryption keys of the
  distributor app you chose, optional device name (on Android, the phone's model) and locale, a
  random local installation identifier, delivery acknowledgements, and delivery
  errors when you enable notifications.
  With the token, the build of the app it last came from, whether the device
  is an iPhone, an iPad, a Mac or an Android device, and when; it lets the
  service tell the devices of an app version with a bug, once, and is deleted
  90 days after the device was last seen.
- The delivery postcode you save in Settings, with its country, until you
  forget it there or delete your account.
- Whether you asked for an email when a parcel arrives and when you
  turned it on, the parcels you muted for it, and a record of each of these
  emails: the parcel, whether it told a delivery, a parcel ready for pickup or
  its last day to collect, when it was sent and whether sending worked.
- The parcels Peek reminded you to collect, when, and whether by notification or
  email, so that it reminds you once.
- When you turn on adding parcels by email: your forwarding address, whether
  you want a notification for each parcel an email adds, how many emails
  reached it today, of its last twenty emails when each came, the sender's
  name and what it did. You can see the code and link of a Gmail forwarding
  confirmation for three days. They stay stored until a newer confirmation
  replaces them, another email is recorded after those three days, or you
  renew or delete the forwarding address or delete your account. An email
  whose subject, sender and links are about no parcel, such as a newsletter, is
  ignored: only that it came, its sender's name and that it was ignored are
  recorded. Each email the service reads is kept as it
  came, with your account's id and when it came, for 30 days. It is used to
  learn to read such emails better. Within a day of its coming, once Peek reads
  it better, it may be read again to add the parcels it missed. An ignored email, one a limit held back
  and Gmail's forwarding confirmation are not kept. When an email names one
  package under two numbers, a marketplace's and the delivering carrier's, both
  numbers are kept with the parcel that follows it until that parcel is deleted.
  When an email's parcel has a carrier that finds it only with its delivery
  postcode, the postcode the email gives (its delivery address's, or the one in
  the signature of whoever forwarded it by hand) is kept with that parcel, as
  one you type in; without one, you are asked for it.
  When an email names exactly one of your parcels, the items, order number,
  pickup or return code and days to return that Peek's rules read in it, never
  names, addresses, phone numbers, prices or links, are kept with that parcel
  and shown to you alone, on its page, in your data export and through an
  assistant you allow to see your parcels, until you remove them or the parcel
  is deleted; the switch for it in Settings stops this for
  later emails.
- When you connect an assistant or make a personal token: its name, the site
  or app it answers to, what you allowed it (to see your parcels, to add
  them, to edit, archive or delete them), when you connected it and when it last
  used Peek, and its keys, kept only as fingerprints that cannot be turned back
  into them. Of a text the assistant sends to add parcels, the service keeps
  only the tracking numbers it adds, the private tracking link a carrier needs,
  the name, note, shop and postcode given and a shop's link it keeps, as above,
  never the text itself.
- The links you make to share a parcel or to follow one without an account, and
  what each link shows.
- What you answer when a parcel's page asks whether it is right, and what an
  assistant you connect reports the carrier's own tracking website shows
  otherwise: the answer, the reasons and anything written, with the parcel's
  tracking number and what the service showed for it. No account, link or
  device is stored with an answer.
- When your apps last loaded your parcels, to within five minutes. It decides
  how often the service asks carriers about them.
- A keyed hash of the random counting identifier your apps and browser send
  once a day, with what "Usage analytics" below lists.
- A nickname, sharing choices, invitations and connections when you turn on
  Friends.
- Technical request data processed by the hosting, reverse-proxy, Auth, and mail
  infrastructure, such as IP address, timestamp, and user agent.
- Server diagnostic logs and Sentry error reports include parcel tracking
  numbers, postcodes and phone digits given to carriers, carrier,
  synchronization outcomes, and error details to diagnose tracking failures.
  A Sentry report of a failed request also keeps its address, query, headers
  and body, your IP address and your account's id, but never a file's content. Reports and logs may retain
  carriers' requests and responses, including personal data present in them.
  Passwords, keys, tokens, sessions and cookies are filtered out.
- A review list of tracking numbers Peek could not follow well: a number no
  carrier was found for or several carriers could own, including one you
  checked without saving it, or a carrier Peek reaches only through a tracking
  service. Each entry keeps the number, the carriers it was checked against and
  how each check went, and no account. It is used to add and fix carriers.
- When the web app's own code fails in your browser, a Sentry error report: the
  error's message and stack, the page's address with its query but without its
  fragment or a parcel link's id, your browser's user agent and your IP
  address. It goes through the service's own server, without your cookies, and
  with keys and tokens taken out of the message.
- When the iPhone, iPad or Mac app, or the Android app from Google Play,
  crashes, a Sentry crash report, sent the next time the app opens: where in the
  app's code it stopped and the system's reason for it, on iPhone, iPad and Mac
  which small window (such as the question before a parcel is deleted) opened
  last, the device's model (and maker, on Android), and the versions of its
  system and of the app. It carries no parcel, account or name, and Sentry keeps
  neither your IP address nor a place with it.

## Why and where data is processed

The service uses this data to authenticate you, store your delivery box, fetch
carrier updates, synchronize devices, send requested notifications, prevent
abuse, diagnose failures, and honor export or deletion requests. Following your
parcels, with what you switch on, is the service you ask for. Abuse limits,
diagnostics and usage analytics rest on a legitimate interest in keeping Peek
safe and working. Keeping the emails you forward for 30 days rests on a
legitimate interest in reading them better. The delivery email rests on your
consent.

The app, its database and sign-in (self-hosted Supabase), its logs and its
analytics run on a server rented from netcup GmbH, in Germany. Requests reach
it through Cloudflare, which relays them and sees network metadata such as your
IP address. Google provides Google sign-in and Apple Sign in with Apple.
Resend and Amazon SES deliver the service's emails, as described under "Emails".
Cloudflare Email Routing receives the emails you forward to your Peek address
and passes them to the service. An assistant you connect, such as Claude or
ChatGPT, receives what you allowed it: your parcels' names, senders, carriers,
tracking numbers, statuses, expected days, pickup points and scans, whose places
can name the delivery town and its postcode, never the recipient's name or the
postcode or phone digits you gave. It is told the sender only where the carrier
names companies alone. Of your private note on a parcel it receives
the text and the names of its photos and PDFs, never the files themselves.
When it opens a parcel, it also receives what Peek kept from your emails about
that parcel: the items, order number, pickup or return code and days to return.
Its provider's own privacy terms then apply to what it receives.
Home Assistant, connected through Peek's integration, and a tool you give a personal token receive the same.
On Android 16 and later, an assistant on your phone that you let use Peek, such
as Gemini, can ask the Android app from Google Play for the parcels it lists:
their names, carriers, tracking numbers, statuses, expected days, pickup points
and scans, never your notes or what you gave a carrier. It can also open a
parcel's page, or Add with a tracking number, which adds nothing until you
confirm. The app answers on the phone, and the assistant's provider's own
privacy terms then apply to what it receives.
In a browser with an agent built in that you let use Peek's page, such as
Gemini in Chrome, the page can give that agent the same details of the parcels
it lists, never your notes or what you gave a carrier, and open a parcel's page
or Add the same way, whether you are signed in or use Peek without an account,
whose parcels are those your browser keeps. The page answers in your browser,
and the agent's provider's own privacy terms then apply to what it receives.

To check and improve how it reads the emails you forward, Peek may send some of
the kept emails to Anthropic, PBC, in the United States, whose AI model Claude
reads them. Anthropic keeps them for about 30 days under its own terms. This
rests on the same legitimate interest in reading your emails better.

Cloudflare Turnstile checks the browser or an in-app verification sheet when you start a new parcel lookup to
prevent automated abuse. It processes browser and network signals; Peek sends
only its verification token to Cloudflare, not your parcel inputs. See
[Cloudflare's Turnstile Privacy Addendum](https://www.cloudflare.com/turnstile-privacy-policy/).
A successful check produces a proof kept for fifteen minutes in the current
tab's session storage, so reloading the page keeps it (in memory on the
iPhone). It is tied to the hostname and to a keyed hash of the network it was
made on. It also works on up to two other networks, as when your device moves
between Wi-Fi and mobile data; the service keeps keyed hashes of those networks
in memory only, and forgets them after the proof expires. Existing parcel
pages remain readable without a check. Daily account usage counters prevent
bulk lookups.
New requests clear counters older than seven days; deleting the account
removes its counters.

When enabled for paid Apple builds, App Attest verifies the app without a browser
check. Apple attests a key held on the device; Peek stores its public key,
identifier, assertion counter and last-use time to prevent replay and limit
anonymous lookups. New key registrations remove keys unused for ninety days and
their usage counters. New verified requests clear daily counters older than
seven days and expired challenges. The app signs signed-in requests with the same
key; checking one updates its counter and last-use time and records nothing
about the account. Keys are not linked to accounts or parcel inputs. Turnstile
remains available when App Attest cannot be used.

The Android app verifies itself the same way with key attestation. The phone's
secure hardware makes a key and certifies it with a certificate chain up to
Google's attestation roots, which says whether the bootloader is locked, how
the system booted and which app asked for the key. Nothing is sent to Google
for this: Peek's server checks the chain itself and reads Google's public list
of revoked certificates. The Google Play build also asks Google Play for an
integrity verdict on the phone and the app when it registers the key, which
Peek's server then has Google decode. Google sees one request per
installation's key, and no parcel data goes with it. Peek stores and removes
the same data as for App Attest. Where neither can vouch for the phone, as on
an emulator, or while its key is not used, the app shows the Turnstile check in
a web view each time it needs a new proof, and Cloudflare processes the same
signals there as on the website.

To get a parcel's history, the service sends its tracking number to the
carrier. When needed, it also asks other carriers the number could belong to, a
carrier that takes the parcel over on its way, and universal tracking services
such as Ship24, 17TRACK and the Universal Postal Union. The
carriers and services it can ask are listed in the public
[Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper).
A postcode or private link you supply goes to the carrier it is for; 17TRACK
also receives the postcode and the parcel's carrier. In an
account, when a check finds that an open parcel saved without a postcode is with
a carrier that shows more with one, such as DPD, the service gives it, once, the
delivery postcode you saved in Settings when that carrier takes it, otherwise the
latest postcode you gave another parcel, preferring one for the same carrier.
It then goes where a postcode you typed would, and you can change or clear it
on the parcel. Without an account, the delivery postcode you save in Settings
is given the same way to a parcel you looked up, while no one else's lookup
shares it. Dachser's link shows more than the journey: the service keeps
the recipient's name and address it shows and discards its sender, contact and
document fields.

Some carriers, such as J&T Express China and JD Logistics, show a parcel only
with the last four digits of the recipient's or sender's phone, so their parcels
have an optional field for them. If you fill it in, the service keeps those four
digits with the parcel and sends them to that carrier with each check, and to no
other carrier or tracking service. They never go into a link, a notification or
analytics. Like tracking numbers and postcodes, server logs and error reports
can include them. They are deleted when you clear the field, choose another
carrier for the parcel, delete or forget the parcel, or delete your account.

Browser push services receive encrypted Web Push messages; Apple processes the
iPhone app's notification payloads through APNs, and Google
processes the Android app's notifications through Firebase Cloud Messaging.
Without Google's services, the Android app's notifications go as encrypted Web
Push messages to the UnifiedPush distributor you chose, or, without one, wait
on the service in the app's inbox until the app fetches them, for a day at
most. Those payloads can contain a parcel label, carrier, status, location, the time
of the latest scan, and expected delivery text, but Peek does not put the
tracking number in them.

When Peek's iPhone, iPad or Mac app, or the Android app from Google Play,
uses another server that runs Peek's code, and you turn on notifications
through Peek (Settings › Account & data › Advanced › Server), that server sends
each notification to the service, which passes it on to the app through APNs
or Firebase Cloud Messaging. The server encrypts it for your device alone, so
Peek can't read it. The service learns when one arrives and the device's APNs
or FCM token, which is sealed in the address the app gave that server, and
keeps no list of those devices or notifications.

Error reports go to Sentry (Functional Software, Inc.), which stores them in
the United States for up to 90 days. Sentry is certified under the EU–US and
Swiss–US Data Privacy Frameworks, and its data processing addendum includes
standard contractual clauses.

The Android app from Google Play sends no error reports of its own beyond
those crash reports, and the F-Droid build sends none. Google Play passes on its
crash and app-not-responding reports (Android vitals) to Peek, under Google's
terms. The app may also show Google Play's in-app review prompt, which runs
through Google Play.

Outside Switzerland and the European Union, data therefore goes to the United
States (Cloudflare, Google, Apple, Sentry, Resend, Anthropic and your browser's
push service), to the countries of the carriers and tracking services asked
about a parcel, and to wherever the UnifiedPush distributor you chose runs.

The service places scan locations on its map itself, with
[GeoNames](https://www.geonames.org) place data (CC BY 4.0) and sorting-centre
locations from [OpenStreetMap](https://www.openstreetmap.org/copyright)
contributors (ODbL), kept on its own servers; no mapping service receives them.
The Android app draws its map from data built into the app and fetches nothing
for it. When you tap Directions or Show on map for a pickup point, in an app or
in an email, Apple Maps or Google Maps receives that pickup point's name and
address, and nothing else about the parcel.

To estimate where a parcel is heading once it reaches your country, the service
uses the towns of your past deliveries: when your apps read your parcels, it
finds the town most of your delivered parcels were delivered near and draws the
rest of the way there, marked as an estimate. It is worked out from your own
parcels each time, kept on your account only and never taken from your network
address or your device's clock; shared links, friends, emails and assistants
never get it.

Peek AI, the service's own estimate of when a parcel arrives, comes from a
statistical model. It learns from the parcels the service has followed: their
carrier, service and weight, the countries they travel between, the times,
statuses and places of their scans, the days the carrier named and the day they
arrived, never their tracking numbers, the names and notes you gave them or
your postcode. This rests on a legitimate interest in telling better when a
parcel arrives. A version of the model is published with Peek's source code,
for those who run the software themselves. It holds figures on how long
carriers' parcels took, by carrier, status and place, and it keeps a status's
wording or a place only when at least ten parcels of at least three different
accounts or devices had it, so it says nothing about one person's parcels.

The Android app from Google Play has a barcode scanner, which uses the camera
only while it is open. Google's ML Kit model, built into the app, reads the
frames on the phone; no image or barcode leaves the phone, and ML Kit's usage
logging to Google is switched off. The build without Google's services has no
scanner and no review prompt.

## Emails

Peek sends two kinds of email: the sign-in code you ask for, through Resend
(Resend, Inc., United States), and, only if you turn it on, an email when a
parcel is ready for pickup, one the day before its last day to collect when
notifications don't already tell you, and one when it is delivered, through
Amazon SES (Amazon Web Services EMEA SARL, Luxembourg), in its Frankfurt region,
in Germany.

The delivery email is off until you turn it on under Settings › Notifications,
or accept the offer shown once after a delivery. It goes to the
address you sign in with and contains the name you gave the parcel, the
carrier, the time and a picture of the journey with its towns. For a parcel
ready for pickup, it also names the last day to collect it and the pickup point
the carrier gave, with its address and a link that opens it in Google Maps, as
Directions or Show on map does. It never contains the tracking number. It has no tracking pixel, no redirected links
and no remote images. The link to your parcel says it comes from an email, with nothing
that identifies you, so that the website can count how many are followed each day.
Nothing is counted if your browser asks not to be tracked (Do Not Track or Global
Privacy Control) or Umami's local opt-out is set. Peek sends at most these three per
parcel and nothing else: no newsletter and no promotion.

These emails rest on your consent. Turn them off at any time with the same
switch, for one parcel in that parcel's notification settings, or with the
link in every email, which works without signing in and takes effect at once. That link
carries a token that tells the service which account it belongs to.

Resend receives your email address and the content of each sign-in email, and
keeps messages and delivery logs in the United States for 30 days. The transfer
relies on the EU–US Data Privacy Framework and on standard contractual clauses,
with their Swiss additions, in Resend's data processing agreement. Resend
publishes the companies that work on its behalf, such as Amazon Web Services,
at [resend.com/legal/subprocessors](https://resend.com/legal/subprocessors).

Amazon receives your email address and the content of each delivery email, in
Germany. For 30 days, Peek can look up there whether an email arrived, by its
address and its subject, which holds the parcel's name. Amazon's data
processing addendum, part of its service terms, holds the standard
contractual clauses, with their Swiss addition, for anything that leaves the
European Economic Area or Switzerland. Amazon publishes the companies that
work on its behalf at
[aws.amazon.com/compliance/sub-processors](https://aws.amazon.com/compliance/sub-processors/).

## Usage analytics

The official public web service and connected iPhone and Android apps send
screen views and named feature actions (including success/failure) to our
self-hosted Umami at `u.plhery.com`. This helps us understand which features
work and where actions fail. Events include the platform, which store's build of the app you use
(App Store, Google Play, F-Droid or Microsoft Store), demo/account/anonymous mode, language, and basic
browser/device information. When you come to the website from another
site or app, its first screen view also names the page that sent you, without
the part of its address after a question mark or `#`, and the source, medium
and campaign the link you followed was tagged with, if any. Umami processes IP
address and user agent to derive approximate location and rotating
visitor/session identifiers. We do not send account IDs, email addresses,
parcel labels, tracking numbers, delivery postcodes, phone digits, invitation codes, search
text, any other part of an address, or error messages. Events carry no
identifier of yours and are not linked to your Peek account.

To tell visits that come back from one-time ones, the apps and the website also
keep a random counting identifier on your device (on the website, in your
browser's storage; it is not a cookie). It is made on your device and is
unrelated to your account, your parcels and the device's own identifiers. Once
a day when you open Peek, and again when you sign in, it is sent to the service
on its own, with the platform, whether you are signed in and how many parcels
the device follows; it never travels with another request. The service keeps
only a keyed hash of it, with the platform, the first and last day it was seen,
on how many days, the first day it was seen without an account and signed in,
and that parcel count; never your IP address, an account, a link or a tracking
number. The counts made from it only measure how Peek is used and are never
combined with other data. Your device replaces the identifier after 13 months.
The service deletes a hash not seen for 90 days, and every hash 25 months after
it was first seen.

The identifier stays on your device until it is replaced, or until you delete
the app's or the site's data: removing the app from an iPhone or iPad deletes
it, as does removing the Android app or clearing its storage (Android may
restore it from the phone's backup when you install the app again), and on the
website, clearing this site's data in your browser. On a Mac it stays in the
app's folder in your Library until you delete that folder. The website sends
nothing, and deletes the identifier, when your browser asks not to be tracked
(Do Not Track or Global Privacy Control) or when Umami's local opt-out is set.
App versions from before the counting identifier send none. Historical
analytics remain until operational cleanup and cannot be selected by account
when you export or delete it because we do not send an account identifier.
Local demo builds, simulators, emulators, and unconfigured self-hosted
deployments do not collect.

A carrier's page on the website also counts which of its parts you read for a
few seconds. It sends the page, its language and those parts to the service,
which only adds them to counts per day; nothing in it names you, and it is not
sent when the website sends nothing to Umami.

## Following a parcel without an account

You can follow a parcel without signing in. The service then stores its
tracking number, the carrier, a postcode, house number, tracking link or phone
digits if the carrier needs them, the tracking history, and a link to the
parcel. No account or email address is stored. A name you give the parcel stays
in your browser or in the iPhone or Android app, and in the part of a link after
`#`, which is not sent to the service, unless you share the parcel as a gift, as
described below.

Your device keeps a key that shows it made the lookup; the service stores only
a hash of that key. Anyone who has the link can see the parcel's status and
history, with the tracking number masked to its last characters.
Only the device holding the key sees the full number, can forget the parcel,
and can keep it after signing in. The postcode, tracking link or phone digits
you entered are never shown through a link; the device holding the key alone
sees the postcode the parcel was given, and whether its carrier refused it.

Your browser, or the iPhone or Android app, keeps a list of the parcels you
followed or opened this way: each link, its key if this device made the
lookup, the name you gave it, your note on it and its photos and PDFs, whether
you archived it and the last tracking history it showed, so the parcel is still
there offline. A note and its files reach the service only when you keep the
parcel in your account. For each parcel they looked up, the iPhone and
Android apps also note whether you gave a postcode and phone digits with the
lookup, so they don't ask for them again. The note is a yes or no and never
holds the postcode or the digits.
The list stays on the device until the parcel is forgotten or kept in an
account. In the browser and the iPhone and Android apps, a parcel it looked up
stays in the list after the service forgets the lookup, marked as no longer updated,
with its last tracking history and without its key, until you remove it or
clear the site's or the app's data. To open the list on another phone or computer, the browser makes a link,
or a code to scan, that carries each parcel's link, key and name after its `#`.
Browsers don't send that part to Peek: the other device reads it and removes it
from its address bar. Anyone given the link can follow those parcels and forget
them.

Apart from that list, it keeps the last five postcodes you entered for these
lookups, each with the carrier it was for, so the next parcel's postcode field
can start from yours. They stay on the device after the parcels are forgotten,
until you choose Forget this postcode beside one or clear the site's or the
app's data.

The delivery postcode you save in Settings, with its country, stays on the
device too, and the postcode fields start from it. The device sends it with
each lookup it makes and with each request it makes with a lookup's key. The
service keeps it with each of those lookups' links until the lookup is
forgotten, never shows it through a link, and gives it to the lookup's parcel
as described above. When you forget it in Settings, the next of those requests
removes it from the link.

To limit abuse, the service counts lookups, and numbers it asked carriers
about, per day under a keyed hash of the network address and the date. The
address itself is not stored, and the counters are deleted after seven days.

The same number looked up by several people, with the same carrier and
details, is stored once; each lookup has its own link.

A lookup is forgotten 30 days after the parcel is delivered or returned, or
90 days after its last news (a scan, or the link being opened), or at once
when you ask from the device that made it. The parcel's data goes with its
last link. If you sign in and keep the parcel, it becomes part of your account.
Diagnostic logs, Sentry reports and the review list can retain its tracking
number as described above and under "Retention and control".

## Sharing a parcel and notifications for a link

You can share a parcel through its link, with or without an account. Anyone
who has the link sees the parcel's status and history. They never see a pickup
code, a PIN, who signed for the parcel, a door number, the postcode or phone digits
you gave, or the recipient's name or address: a delivery reads "Delivered" for them,
though a scan's place, as the carrier wrote it, can name the delivery town and its postcode. The page names the sender only where
the carrier names companies alone. They see the name you gave the parcel only if you choose to show it, and
the tracking number stays masked unless you choose to show it. An app that
previews the link, a chat app for instance, gets the parcel's status, carrier
and estimate, never the number, a name or a place.

You can mark the link as a gift. Until the parcel is delivered, its viewers
then see no sender, weight, size or pickup point, the number stays masked, and
the scans made in the country the parcel comes from read "Left the sender"
with that country and no town.

You can stop sharing at any time. The link then only says that the parcel is
not shared anymore. A stopped link from an account is deleted 30 days later;
deleting the parcel or the account deletes its links at once.

A name you choose to show travels in the part of the link after `#`, which is
not sent to the service. A gift's link carries nothing there: the name you
show, a note and who the gift is from go to the service, which keeps them with
the link and shows them to its viewers only once the parcel is delivered. They
are deleted with the link. The browser or app you share from remembers what you
chose to send along, until the parcel is forgotten on that device. You can
choose to show a gift's note and who it is from right away; the name you show
still waits for the delivery. Your private note on a parcel and its files are
never shown through a link.

Anyone who has a link can turn on notifications for that one parcel, without an
account, in their browser or in the iPhone or Android app. The service then
stores that browser's Web Push endpoint and encryption keys, or that phone's
APNs device token, Firebase Cloud Messaging registration token, or installation
token with its UnifiedPush endpoint and encryption keys, with its
language, which updates to announce, and whether the device that made the lookup
turned notifications on. This is deleted when the parcel is delivered or
returned, or up to three days later while that may still change, when the
browser or phone turns notifications off, its push subscription ends or Apple,
Google or the distributor says the token or endpoint is no longer valid, when
the link is forgotten, and, for everyone but the device that made the lookup,
when sharing is stopped. The notifications carry the parcel's status and never
its number or name; a gift's do not say where it is before it arrives.

Your browser is asked for notifications, and creates its push subscription,
only when you choose "Turn on". Once they are on for a parcel, you can have them
for every parcel in that browser: it then turns them on, with the same choice of
updates, for each parcel it holds or adds that is still on its way, and passes
over one whose notifications you turned off. The browser keeps that choice, and
asks for nothing more. The iPhone app asks when a parcel first comes to
it without an account, and keeps the device token beside the parcels it follows
that way so that forgetting one turns its notifications off. The Android app
asks for Android's notification permission only when you choose to turn
notifications on, and keeps its token beside the parcels it follows without an
account in the same way. Both apps pass over a parcel whose notifications you
turned off on its page. Their Notifications page in Settings keeps on the phone
which updates those parcels announce and whether you turned their notifications
off there; turned off, the service deletes what it stored for their
notifications on this phone, and no parcel is signed up again until you turn
them back on. Adding a
delivery to your calendar makes a calendar file in the browser; nothing is sent
for it.

## Answering whether a parcel is right

A parcel's page can ask whether what it shows is right, or which carrier has a
parcel no carrier was found for. Answering is optional. An answer is stored
with the parcel's tracking number, its carrier, the status and latest scans the
service held at that moment, the app and language you answered in, and what you
write: a note, or a carrier's name and its tracking page. It is used to find
and fix what Peek shows wrongly.

An assistant you connect can tell Peek, in the same way, that the carrier's own
tracking website shows a parcel otherwise: what differs and its own words about
it, stored as an answer from the assistant.

An answer is stored without your account, the link you opened or anything
about your device. It therefore cannot be found from an account, is not part of
an export, and is not removed when the parcel or the account is deleted. Please
leave personal details out of a note. Every answer is deleted 90 days after it
was given. A gift's recipient is not asked.

Your browser, or the iPhone or Android app, remembers that you answered, so
coming back from the carrier's site does not ask again about the same update.
That stays on the device.

## A shop's page Peek couldn't read

When the app reads your orders on a shop's site you connected and doesn't
understand a page, it tells the service what the page is made of: the kind of
page, the shape of its address without the parts that change, its language and
width, how many elements it has, a short code computed from the names its
layout uses, how many elements each of Peek's rules for the shop finds, and its
links grouped by the shape of their address. None of the page's words, numbers
or links are in it. It is stored without your account, with the site, the app
and its version, counted per day, and deleted after 90 days.

When the app couldn't read a page, or you find a parcel missing from what it
found, it can offer to send the page. Before anything is sent, the app turns
every word and number on the page into its shape (x for a letter, 0 for a
digit), but for the names of days and months and a few of the shop's own words,
greys its pictures, and shows you the picture it would send. Only if you choose
Send does the service receive that picture and the masked page's layout,
stored without your account, with the site and the app, and deleted after 30
days. A page with a password field is never sent.

## Friends is optional

Friends uses a nickname you choose, separate from your sign-in profile. There
is no public directory or contact upload. Only people you connect with through
a single-use invitation can see your friend card. Invitations expire after
seven days. Current invitation keys are stored in an access-restricted table
and stop working when accepted or revoked. Anyone holding a link can preview
your nickname and choose to accept after signing in; the link is an invitation
credential. Older invitation formats use a separately hashed acceptance token.

You choose whether to share your delivered-parcel count, average journey
rounded up to whole days, and earned Passport stamps. When you share them, a
separate setting, on by default for a new friend profile, also shares the
countries your delivered parcels went through and how many went through each,
without dates or order. Another setting, off by default, can show that a parcel
arrived during the current week. Friends never receive parcel contents, labels,
tracking numbers, carriers, addresses, towns or other places finer than a
country, exact delivery times, or information about active shipments. Your
email, Google name and photo are not part of your friend card.

Preview your card before saving. Changes apply to the next refresh, at most a
minute while Friends is open. Friend cards are not saved for offline use.
Removing a connection revokes access on both sides; turning off Friends deletes
your friend profile, connections and invitations. Anyone who has already seen a
card could still have kept a screenshot or copy.

## Retention and control

Parcel data remains until you delete the parcel or the account. Archiving a
parcel only hides it from the active list and retains its history. When you
delete a parcel for good, a one-way hash of each of its tracking numbers,
combined with your account's id, is kept for 90 days, so that an email
forwarded to your address does not add the parcel again; deleting the account
deletes them at once. A parcel's
note and its files are deleted with the parcel, or when you remove them. A
shop's link goes with its order, or a day after the last parcel it brought. The time
your apps last loaded your parcels is overwritten at each visit and deleted
with the account. Notifications waiting in the Android app's inbox are deleted
when the app fetches them, and after a day at most;
disabled browser endpoints, ordinary native device registrations, and delivery
acknowledgements may remain until account deletion or operational cleanup.
Infrastructure backups and security logs may persist for the limited retention
configured by their operator. The service's own logs are kept for 30 days and
Sentry reports for up to 90 days; both can retain a tracking number after its
parcel or account is deleted. An entry of the review list is kept up to 10
days after no parcel follows its number any more, because the parcel or the
account was deleted or you checked the number without saving it, then deleted.
A new check of the number restarts the 10 days. What a check learnt about a
number's carrier also goes after 90 days without a new check. The record of a
delivery email goes with the account; Amazon's own record of one can be looked up for 30 days.
Turning off adding parcels by email deletes the forwarding address, what it
recorded and the emails kept from it; a new address replaces the old one, which
then takes no more email. A kept email is deleted 30 days after it came, or
sooner once the account has 100 newer ones. The count of emails an account
forwarded each day is kept for seven days.
Disconnecting an assistant or deleting a personal token removes it and its
keys. A connection unused for 60 days, whose keys have all expired, is removed
the next time you open the list or connect an assistant.

Use **Download my data** in Settings › Account & data for a machine-readable
export, including your Friends profile and connections, and each parcel's note
with its files' names, types and sizes. Use **Delete account** to
permanently delete the Auth user and, with it, your parcels, tracking events,
notes and their files, shared links, browser subscriptions, native device registrations, delivery
acknowledgements, delivery email records, forwarding address and kept emails, connected
assistants and personal tokens, and your Friends
profile, connections and invitations. If you use Sign in with Apple, the iPhone app asks you to
sign in with Apple once more, and the service asks Apple to revoke Peek's
access to your Apple ID before deleting your account; the Android app and the
website delete the account without that step. Deletion cannot remove data
already sent to a carrier or data a processor must retain for security or legal
obligations.

The browser stores the Supabase session, application preferences, an offline
application shell, and an account-scoped offline parcel snapshot. A language
chosen in the app is also kept in a first-party cookie, so pages open in that
language; it contains only the language code. A number you track from the box
of a carrier's page or from a guide's number checker waits in that tab's
session storage until the landing opens and takes it, ten minutes at most; it
never goes into an address. A link to a number (`/track#<number>`) carries the
number after the `#`, which your browser never sends: the page takes it out of
the address as it opens and puts it in the field, and nothing is looked up until
you track it. The number checker names a carrier from the number's
shape in your browser, without sending the number anywhere. The
iPhone app stores its session
in Keychain and a protected account-scoped parcel snapshot; with an account, it
requests a current APNs token from Apple instead of persisting that token
locally. It stores a random installation identifier and the Home Screen widget
preferences on the device. The Android app keeps its
session and an account-scoped parcel snapshot in the app's private storage; its
home-screen widgets and its place in Android's share menu read only what is
already on the phone. Each snapshot can include tracking history, a private
tracking link, a supplied delivery postcode, a reference that contains the
delivery postcode, and phone digits you gave. Signing out clears
account-scoped local state. Browser or operating-system controls can clear app
data and notification permissions.

## Security and contact

The service uses HTTPS, short-lived access tokens, rotating refresh tokens,
Postgres row-level security, rate limits, and server-only secret keys. No
internet service can promise absolute security.

Peek is a personal, non-commercial project run by Paul-Louis Hery, in
Switzerland ([plhery](https://github.com/plhery) on GitHub). To get a copy of
your data, have it corrected or deleted, or object to how it is used, write to
[privacy@peektracker.com](mailto:privacy@peektracker.com). You can also complain to
your data protection authority.

For a security concern, use GitHub's
[private vulnerability report](https://github.com/plhery/peek-delivery-tracker/security/advisories/new).
Do not include a real tracking number, delivery postcode, sign-in code, access
token or private tracking link in a public issue.

> This notice covers the official Peek service. A fork is run by someone else,
> who must publish their own notice.
