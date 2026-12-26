---
title: Australia Post tracking: numbers, statuses and lockers
description: Track an Australia Post parcel: where the tracking number is, what each status means, Post Office and Parcel Locker pickup, late parcels and contacts.
slug: australia-post-tracking
published: 2026-10-15
updated: 2026-12-25
---

Australia Post is Australia's national postal service. Track a parcel on [auspost.com.au/mypost/track](https://auspost.com.au/mypost/track), in the AusPost app or by pasting the number in the box above, no account needed. The number comes from the sender: the shop's order confirmation, an email from Australia Post or your Post Office receipt.

## Australia Post tracking number: where to find it and what it looks like

Australia Post calls it the "tracking number, or article ID". It's in one of these places:

- **Bought online:** the shop's order confirmation or invoice. If the sender gave Australia Post your email, it emails you the number and progress itself.
- **Posted at a Post Office:** often on your receipt.
- **Prepaid satchel:** on the barcode and the removable sticker.

Australia Post can't find a parcel by name or address, so if you have no number, ask the sender. International Post Registered and International Economy (Air and Sea) have no tracking as standard. Parcels matched to your MyPost email or mobile appear in your account and the app on their own.

These are the number shapes Peek knows, with invented examples:

| Shape (example) | What it is |
| --- | --- |
| `ABC482910573000123458` | Article ID, 21 characters: 3 letters or digits, 9 digits, `000` (or `001` to `009` when the first 3 include a letter), 6 digits. |
| `12ABC482910573000123451` | The same with 2 digits in front (23 characters). |
| `94004829105736000482916` | 23 digits starting `9400`, with `000` before the last 6 and a valid check digit: still Australia Post. |
| `99ABC482910573001234560` | 23-character `99` article ID: `99`, 3 letters or digits, 9 digits, `00`, 7 digits. |
| `12ABC4829105` | Consignment number, 12 characters: 2 digits, 3 letters or digits (at least one letter), then 7 digits. |
| `ABC4829105` | Consignment number, 10 characters. |
| `ABCZ48291057` | StarTrack consignment number: 3 letters or digits (at least one letter), `Z`, 8 digits. |
| `ABCZ48291057ABC48291` | StarTrack article ID, 20 characters: StarTrack consignment followed by 3 letters and 5 digits. |
| `0148291057364829105735` | Prepaid barcode: 22 digits starting `00` to `03` with a valid check digit. |
| `R482910573648291057364829` | 25-character `R` number: `R` and 24 digits. |
| `EE482910576AU` | EMS, parcel or tracked-letter number: `C`, `E` or `L`, a letter, 9 digits, `AU`. |
| `RR482910576AU` | Other international postal number ending `AU`, such as registered mail. |

Lookalikes: 2 letters and 10 digits (`AB4829105736`) belong to [Aramex Australia](carrier:aramex-au) or [Aramex New Zealand](carrier:aramex-nz); a 22-digit `9400` number is USPS's. Number not found? It may be wrong or not scanned yet: Australia Post suggests trying again in 24 hours. More in [tracking number formats](guide:tracking-number-formats).

## What Australia Post tracking statuses mean

The tracking page shows a short milestone above the scans.

| Australia Post's status | What it means for you |
| --- | --- |
| `Label created by sender` | The sender has made a label; Australia Post doesn't have the parcel yet. |
| `Pending` | Not scanned into Australia Post's system yet. It should update in 24 to 48 hours. |
| `We've got it` | Australia Post has the parcel. |
| `It's on its way` | Posted, processed and moving through the sorting facilities. |
| `International arrival - awaiting clearance` | From abroad: waiting for Australian customs. |
| `Possible delay` | Weather, an emergency, a sender mistake or customs is slowing it down. It still comes. |
| `It's coming today` | On the delivery vehicle today. |
| `Attempted delivery` | No one was available, or the driver couldn't get in. |
| `Awaiting collection` | Waiting at a Post Office or Parcel Locker; the scan names which. |
| `Delivered` | Delivered to the address. |
| `Delivered - Left in a safe place` | Left in a safe place at the address. |
| `Returning to sender` | Not collected, not known at the address, declined or damaged: going back. |

If `Pending` or `Ready for processing` lasts more than a week, ask the sender whether the parcel was really sent. Interstate parcels go through the big centres at Redbank QLD, Chullora NSW or Sunshine West VIC, so a scan far from both of you is normal. On a parcel from abroad, `It's on its way` doesn't say on its own whether the parcel is still abroad or already in Australia; a `Cleared by Customs` scan means it has cleared Australian customs. The status holds until the parcel is on the delivery vehicle.

Posties usually deliver between 7 a.m. and 5 p.m., Monday to Friday; a parcel that hasn't come by 5 p.m. is likely to be prioritised the next day. With `It's coming today`, some areas also get an SMS with a 2-hour delivery window.

`Contact sender` means the parcel went back because the details were wrong or incomplete, or a collection notice went unanswered for 10 business days. `Returned` means it's back with the sender: they arrange redelivery.

## Missed delivery, Post Office pickup and Parcel Lockers

If no one is home and there's no safe place, the parcel goes to a nearby Post Office, or may go to a Parcel Locker if your mobile number is on it (you get an access code). MyPost users get an email, app or SMS notice; others may still get a "Sorry We Missed You" card.

A Post Office holds the parcel for 10 business days, then returns it. There's no redelivery from a Post Office; moving it to another one costs $7.55, and if you're not sure why it went to that Post Office, you can report a delivery issue instead and ask Australia Post to waive the fee. Bring one photo ID, or two non-photo IDs with one showing your address. Someone else can collect with an authorisation from the app, a form or the card, plus their own ID.

Parcel Lockers are free and, at most locations, open 24/7. Collect within 2 business days (48 hours, not counting weekends and public holidays) with the access code or the app's QR code; after that the parcel moves to a nearby Post Office for 10 business days, with a reminder email 24 hours before.

With a free MyPost account you can redirect a matched parcel to another address until it's on board for delivery (allow an extra business day), and choose Safe Drop up to an hour before.

## Australia Post tracking not updating, late or delivered but not received

No scans for a while doesn't mean it stopped: Australia Post says the parcel is still moving. Most late parcels arrive within 5 business days of the expected date. See [tracking that isn't updating](guide:tracking-not-updating).

Australia Post sends receivers to the sender first: confirm the number and address, and the sender raises an enquiry for you. If that fails, use the late or missing item form (it needs a free MyPost account) once 10 business days have passed since the expected date. Parcels from overseas can spend up to 15 days in Australian customs, longer if duties are payable; `Possible delay` can mean customs is holding one, and if customs or quarantine hold it for long, they write to you. A long delay on a parcel from abroad is raised with the post it was sent with, so ask the sender.

Marked delivered but not there? Check safe places, your household and the mailroom, look for a delivery photo in the app or the form, then submit the form; if the photo shows it delivered to you and it's gone, report it to the police. Damaged: take the parcel and packaging to a Post Office that does damage assessments. Most services include up to $100 for loss or damage; Australia Post usually pays the sender for lost domestic parcels and the receiver for damaged ones, with claims due within 6 months of posting. Bought online? Contact the seller first. More in [delivered but not received](guide:delivered-not-received).

## Australia Post contact number and help

As read on auspost.com.au on 15 December 2026:

- Phone: 13 76 78 (13POST) in Australia, +61 3 8340 7239 from overseas, Monday to Friday 8am to 6pm except national public holidays; 13 11 18 for business.
- Online: enquiry forms (including late or missing item and delivery issue) and Help and Support Chat (chatbot or live agent) on [auspost.com.au/help](https://auspost.com.au/help/).
- In person or by letter: any Post Office can help lodge a complaint, or write to Australia Post, Customer Sales and Service, GPO Box 9911, Melbourne VIC 3001.

StarTrack, Australia Post's courier and freight arm, has its own phone line (13 23 45; StarTrack Courier 13 13 20) and enquiry forms; its parcels are tracked through the same network and show in the AusPost app too.

> Australia Post never calls, texts or emails asking for unauthorised personal or financial details, or for a payment you aren't expecting. Fake texts mention a "redelivery fee", verifying your postcode or a driver who found no safe place, and some arrive under the "AusPost" sender name. Forward them to scams@auspost.com.au. On 4 December 2026, Australia Post found that someone had accessed some customers' names, addresses and email addresses without permission; no bank or card details were involved ([its notice](https://auspost.com.au/disruptions-and-updates/domestic-service-updates/cyber-security-incident)). A fake message asking for money or details may therefore look more convincing than usual.

## Tracking Australia Post parcels with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick Australia Post.

:::sources
- [Australia Post: Track your parcels](https://auspost.com.au/mypost/track) – online tracking tool
- [Australia Post: Lost tracking number](https://auspost.com.au/help/parcel-tracking/tracking-support/lost-tracking-number) – where the number is, no name lookup, not-found messages
- [Australia Post: Help with tracking](https://auspost.com.au/help/parcel-tracking/tracking-support/help-with-tracking) – article ID, processing centres, recent events only
- [Australia Post: What your status means](https://auspost.com.au/help/parcel-tracking/tracking-support/what-your-status-means) – Pending, attempted delivery, Sorry We Missed You card, It's on its way for items from abroad, 2-hour window SMS
- [Australia Post: Tracking service](https://auspost.com.au/personal/receiving/tracking-service) – tracking without an account, It's on its way, Redbank, Chullora and Sunshine West
- [Australia Post: Taking longer than expected](https://auspost.com.au/help/parcel-tracking/taking-longer-than-expected) – Pending and Ready for processing, 5 business days, processing centres
- [Australia Post: Delays and disruptions](https://auspost.com.au/help/parcel-tracking/delays-and-disruptions) – Possible delay
- [Australia Post: Return to sender](https://auspost.com.au/help/delivered-parcel/return-to-sender) – Returned, Returning to sender, Contact sender
- [Australia Post: Missed parcel deliveries](https://auspost.com.au/personal/receiving/parcel-deliveries/missed-parcel-deliveries) – Post Office or locker after a miss, ID, authority to collect, $7.55 transfer
- [Australia Post: Requested delivery but parcel at Post Office](https://auspost.com.au/help/delivered-parcel/parcel-at-post-office) – 10-business-day hold, no redelivery, transfer to another Post Office, delivery issue feedback
- [Australia Post: 24/7 Parcel Lockers](https://auspost.com.au/help/collection-delivery/parcel-lockers) – 24/7 at most locations, 48 hours without weekends and public holidays, access code, reminder
- [Australia Post: Redirect parcel or change address](https://auspost.com.au/help/parcel-tracking/redirect-parcel-change-address) – redirect rules, extra business day
- [Australia Post: Leave in a safe place (Safe Drop)](https://auspost.com.au/help/collection-delivery/safe-drop) – Safe Drop, Day of Delivery SMS, delivery hours 7 a.m. to 5 p.m.
- [Australia Post: AusPost app](https://auspost.com.au/personal/receiving/australia-post-app) – digital notices, cards when unmatched, 2-hour delivery window
- [Australia Post: No recent update](https://auspost.com.au/help/parcel-tracking/no-recent-update) – no scans, 5 days, 10 business days, phone hours, chatbot or live agent
- [Australia Post: Lost or late items](https://auspost.com.au/personal/receiving/parcel-deliveries/lost-late-items) – enquiry form, MyPost account
- [Australia Post: Customs](https://auspost.com.au/help/parcel-tracking/international-parcel/customs) – up to 15 days, longer with duties, letters from customs, Possible delay, enquiry with the sending post
- [Australia Post: International tracking](https://auspost.com.au/help/parcel-tracking/international-parcel/tracking) – services without tracking, inbound tracking
- [Australia Post: Delivered status but parcel not received](https://auspost.com.au/help/delivered-parcel/parcel-not-received) – checks, delivery photo, police
- [Australia Post: Damaged parcel](https://auspost.com.au/help/delivered-parcel/damaged-parcel) – damage assessment
- [Australia Post: Compensation](https://auspost.com.au/personal/receiving/parcel-deliveries/compensation) – $100, who is paid, 6 months, contact the seller first
- [Australia Post: Complaints and feedback](https://auspost.com.au/about-us/corporate-information/complaints-and-feedback) – phone numbers, postal address, StarTrack, Post Office help, online forms and chat
- [Australia Post: Help & support](https://auspost.com.au/help/) – forms, StarTrack support
- [Australia Post: Expected delivery date](https://auspost.com.au/help/parcel-tracking/tracking-support/expected-delivery-date) – date or range, when there is none, estimate from your postcode
- [Australia Post: StarTrack tracking](https://auspost.com.au/help/startrack/tracking) – StarTrack in the same tracking and the AusPost app
- [Australia Post: Scam alerts](https://auspost.com.au/about-us/about-our-site/online-security-scams-fraud/scam-alerts) – fake texts, scams@auspost.com.au
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – what Peek reads, expected date and time slot, links
:::
