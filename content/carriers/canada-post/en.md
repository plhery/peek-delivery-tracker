---
title: Canada Post tracking: numbers, statuses and notice cards
description: Track a Canada Post parcel: 16-digit and CA number formats, status meanings, 15-day notice card pickups, 5-day lockers, CBSA customs fees and missing parcels.
slug: canada-post-tracking
published: 2026-10-15
updated: 2026-12-15
---

Canada Post is Canada's federal Crown corporation running the national postal service. Track a parcel on Canada Post's [Track page](https://www.canadapost-postescanada.ca/track-reperage/en) or in its free app using your 16-digit tracking number, international postal number ending `CA` or 15-digit Delivery Notice Card number, or paste it in the box above. Canada Post can't look up a parcel by name or address, so check the sender's shipping email if you don't have the number. If it ends in `CA` and you track it from outside Canada, Peek can also ask your country's post with the same number.

## Canada Post tracking number: what it looks like

Peek matches these three shapes to Canada Post, here with made-up digits:

| Number (made up) | What it is |
| --- | --- |
| `4018 2930 5746 1826` | 16 digits; the last one is a check digit. [DHL eCommerce](carrier:dhl-ecommerce), [Correos Express](carrier:correos-express), [TNT](carrier:tnt) and [Evri](carrier:evri) also have 16-digit numbers, so this shape only suggests Canada Post. |
| `RR482910576CA` | An international postal number: 2 letters, 9 digits, `CA`. The last digit before `CA` is a check digit. |
| `104829105736492` | 15 digits starting `10` (the shape of a Delivery Notice Card number): only suggests Canada Post, alongside [BRT](carrier:brt). |

Canada Post can also find a parcel by another 15-digit Delivery Notice Card number, or by a reference made only of digits (at least 11). For those, pick Canada Post yourself, as shown further down.

[Purolator](carrier:purolator), another Canadian carrier, has numbers of its own: 12 digits, or 3 letters and 9 digits. Peek doesn't ask Canada Post about those by itself. If Canada Post doesn't know your number, check which carrier the shop's email names. More in [how to find a tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What Canada Post's tracking statuses mean

Peek reads Canada Post's scans in English. Below are the ones you'll meet most, word for word and roughly in order, with the step Peek shows.

**In Canada**

| Canada Post says | What it means for you | In Peek |
| --- | --- | --- |
| `Electronic information submitted by shipper` | The sender made a label, but Canada Post doesn't have the parcel yet. | "Label created" |
| `Item accepted at the Post Office` | It was posted at a post office. | "Received by carrier" |
| `Item picked up by Canada Post` | Canada Post collected it from the sender. | "Received by carrier" |
| `Item processed` | It's moving through Canada Post's network. The line can come several times. | "In transit" |
| `Item out for delivery` | It's on its way to you today. | "Out for delivery" |
| `Delivered to your community mailbox, parcel locker or apt./condo mailbox` | In your community mailbox, a parcel locker or your building's mailbox. | "Delivered" |
| `Delivered to recipient's safe drop location` | Left at your safe drop spot. | "Delivered" |
| `Notice card left indicating where and when to pick up item` | Delivery was attempted; the parcel goes to a post office, and the card says where and when to collect it. | "Delivery attempted" |
| `Item available for pickup at Post Office` | It's waiting for you at the post office. | "Ready for pickup" |
| `Final Notice; Item will be returned to sender if not collected within 10 days` | Last reminder: collect it within 10 days or it goes back. | "Ready for pickup" |
| `Recipient not located at address provided. Item being returned to sender.` | The recipient wasn't found at the address; the parcel is going back. | "Needs attention" |
| `Item has been returned and is enroute to the Sender` | It's on its way back to the sender. | "In transit" |

`Delivered to your concierge or building manager` and `Delivered to mailroom` also show as "Delivered". `Item re-routed due to processing error; Possible delay` and `Delivery may be delayed due to transportation delay` warn of a delay: "Needs attention". `Expected delivery date updated` gives a new expected day; the parcel hasn't moved.

**From abroad to Canada**

| Canada Post says | What it means for you | In Peek |
| --- | --- | --- |
| `International item mailed in originating country` | Posted abroad; Canada Post follows it under the sending post's number. | "Received by carrier" |
| `International item has left originating country and is en route to Canada` | On its way to Canada. | "In transit" |
| `Item has arrived in Canada and will be presented for review` | In Canada, waiting for customs. | "At customs" |
| `Item was released by Customs and is now with Canada Post for processing` | Customs is done; Canada Post takes over. | "In transit" |

**From Canada to another country**, `International item being forwarded to destination country` and `Item has arrived in foreign country` show as "In transit", and `Item presented to customs` as "At customs".

In the history, delivery scans read "Delivered"; the other scans keep Canada Post's English wording.

## Missed delivery, pickup and customs in Canada

**Missed delivery.** A parcel that needs a signature, or is too big for your mailbox or parcel compartment, is brought to your door. If no one answers, Canada Post leaves a Delivery Notice Card or, when no signature is needed, may leave the parcel in a safe place. After `Delivery Attempt Made / Rescheduled for delivery next business day`, it normally tries again the next business day. In a building with an intercom, a call on the intercom counts as a delivery attempt.

**Notice card.** When a card is left, Track says "Notice left", then names the nearby post office and a "Pick up by" date once it knows them. A Final Notice Card follows after 5 calendar days; after 15 calendar days in all, the parcel goes back to the sender. More in [missed delivery](guide:missed-delivery) and [uncollected parcel](guide:uncollected-parcel).

**Picking it up.** Bring government-issued photo ID (Track asks for one showing the address on the parcel) and the card, the delivery email or the app's pickup barcode. Someone else can go with their own photo ID and your card, signed by you with their name printed on it, or a letter of authorization.

**Parcel lockers.** Canada Post leaves the key to a parcel locker in your mailbox. After 5 days in the locker, the parcel goes to the post office and you get a card.

**Customs on parcels from abroad.** Canada Post hands all international mail to the Canada Border Services Agency (CBSA) on arrival. While customs reviews a parcel, Canada Post says it can't step in or ask about it.

**Duty and taxes.** Goods by mail worth CAN$20 or less owe no duty or tax, and gifts from family or friends abroad owe no GST up to CAN$60. Above that, expect 5% GST, or HST where your province charges it; British Columbia, Manitoba, Quebec and Saskatchewan add provincial sales tax, and duty depends on the goods. The amount is on Form E14, the CBSA Postal Import Form, attached to the parcel. Canada Post collects it, $9.95 handling fee included. Pay with the "Pay" button on Track or in the app (by credit card, or Apple Pay or Google Pay in the app) before the parcel is out for delivery; the window to pay online can be short, so Canada Post suggests signing up for notifications of duty and taxes owing. Otherwise, pay by credit card at the door, or at the post office in cash, by card, cheque or Canada Post money order.

**Disagree with the amount?** Refuse the parcel and ask for a reassessment, or pay and ask for an adjustment on Form B2G, on the back of the E14. More in [parcels held at customs](guide:customs).

## Canada Post parcel sent abroad: who delivers it

**Who delivers.** With an international postal number ending `CA` and a valid check digit, Peek can also ask the post of the country you follow the parcel from, with the same number: for example [USPS](carrier:usps) in the United States, [Royal Mail](carrier:royal-mail) in the UK ([Parcelforce](carrier:parcelforce) for numbers starting `E`), [An Post](carrier:an-post) in Ireland, [Australia Post](carrier:australia-post), [NZ Post](carrier:nz-post), [La Poste](carrier:la-poste) in France and [DHL](carrier:dhl) in Germany.

Canada Post gives Peek no destination country, so your country decides: in the iPhone and Android apps, the region your phone is set to; in a browser, the country you added the parcel from. Once your post shows a scan at least as new as Canada Post's newest, Peek follows the parcel there and keeps Canada Post's history. For one more day it still asks Canada Post too, at most every 55 minutes. Followed from Canada, or with a 16-digit number, the parcel stays with Canada Post. For customs in the destination country, see [parcels held at customs](guide:customs).

## Canada Post parcel late, lost, returned or not there

**No new scans.** After 24 hours at "Label created", Peek notes: "The sender hasn’t handed it to Canada Post yet." After four days without a new scan at "Label created", "Received by carrier" or "In transit" (not "At customs"), Peek shows the day of the latest scan in your list ("No tracking update since Mon 12 Oct"). At "Received by carrier" or "In transit", the parcel's page also says: "Parcels often go quiet on long flights, at customs or over a weekend." After three weeks without a scan, it says instead: "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." At those two steps, Peek adds a "Get help from Canada Post" link to Canada Post's support page — or switches to the delivering post's help page once another post takes over delivery. Mail at customs in Canada can't be tracked precisely, the CBSA says. More in [tracking that isn't updating](guide:tracking-not-updating).

**Late or lost.** Canada Post says most late parcels arrive within 5 business days of the expected date. After that, check the address and around your home, then ask for an investigation with a support ticket on Canada Post's [missing packages page](https://www.canadapost-postescanada.ca/cpc/en/support/kb/claims/missing-packages.page) (sign in first to follow it), within 90 days of shipping, or 6 months for a parcel sent to the US or abroad. The sender can ask too, and only the sender can be paid: if the parcel doesn't turn up within a few days, Canada Post closes your inquiry and you then ask the sender to claim. If you bought online, start with the shop. More in [lost parcel](guide:lost-parcel).

**Delivered but not there.** Peek shows "Delivered", while Canada Post's own tracking often names where the parcel was left, such as `Delivered to mailroom`: look there first. Then check around your property, your individual or community mailbox, any parcel locker (look for a locker key in your mailbox), the security desk or concierge and the people you live with, and check Track for a signature before asking for an investigation. If your country's post delivered it, check its tracking. More in [delivered but not received](guide:delivered-not-received).

**Returned.** Once a returned parcel reaches the sender, Peek shows "Returned to sender". See [returned to sender](guide:returned-to-sender).

## Canada Post customer service and contact

As read on canadapost-postescanada.ca on 15 December 2026:

- **Phone**: 1-866-607-6301 in Canada, +1 416-979-3033 from outside Canada, TTY 1-800-267-2797. Monday to Friday 7 am to 11 pm ET, weekends 9 am to 9 pm ET.
- **Online**: live-agent chat, or report a problem with a support ticket, on Canada Post's [support page](https://www.canadapost-postescanada.ca/cpc/en/support.page).

Once a parcel from Canada is with your country's post, ask that post about delivery and pickup; the pages on [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post) and [Australia Post](carrier:australia-post) say how. Peek can't contact Canada Post or the shop for you.

> Texts saying a parcel is on hold for unpaid fees, with a link to pay, aren't from Canada Post. Its own texts come from 272727 or 55555 if you signed up, or from 613-734-1002 and 613-734-1004, with links to canadapost-postescanada.ca. Check fees on Track; forward spam texts to 7726.

## Tracking Canada Post parcels with Peek

[Peek](/) names Canada Post at once for international postal numbers ending `CA` with a valid check digit, except those starting `PS`, `PZ`, `XR`, `XT`, `XU`, `XW` or `XY`: those only suggest Canada Post, so Peek asks Canada Post alongside [Bulgarian Posts](carrier:bulgarian-posts) (for `PS`) or alongside [Chronopost](carrier:chronopost) (for `PZ` and `XR`–`XY`). A 16-digit number with a valid check digit only suggests Canada Post too: Peek shows "Checking tracking services…", asks Canada Post, DHL eCommerce, TNT, Correos Express and Evri before filing it, and takes the one that knows the number. A 15-digit number starting `10` only suggests Canada Post as well: in Canada, Peek asks Canada Post first alongside BRT (and Yunda as a last resort), while outside Canada it tries Canada Post only as a last resort. For other notice card numbers or numeric references, tap "Change" and pick Canada Post under "All carriers" or through the search. A Canada Post tracking link on canadapost-postescanada.ca or canadapost.ca with `searchFor=` names Canada Post too; links with `#/search` work only with postal numbers ending `CA`, so paste a 16-digit number yourself.

Peek asks Canada Post directly, without a browser. You see the status, the history with the place of each scan (town and province in Canada), the expected delivery day, a time window when Canada Post gives one while the parcel is accepted, in transit or out for delivery in Canada, the delivery time and, when Canada Post shows it in full, the sender's name. Peek leaves out delivery options, addresses, signatures and delivery photos. When the result comes from Canada Post's own tracker, "Open the Canada Post website" opens the parcel on canadapost-postescanada.ca (or on the Canada Post link you added it from); while only a tracking service has answered, the link opens that service's site instead. Times are shown in your device's time zone; on peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and the zone's name.

As long as Canada Post's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open, or on its delivery day with notifications on, and hourly otherwise. On the day Canada Post says the parcel is out for delivery, those checks come up to every 2 minutes from 6 a.m. on the delivering office's clock (or, when Canada Post gives a delivery window, from 30 minutes before that window opens). When no delivery window is given, that 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. Through tracking services alone, Peek checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the day it is out for delivery while you have the parcel open or notifications are on. When another carrier takes over delivery, Peek follows that carrier's pace instead (and "Get help from …" switches to that carrier's help page if it has one). After 12 hours at "Label created" or "Received by carrier", or after two days without news, Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. For notifications, choose "Every scan", "Important steps" or "Delivery only".

**Into Canada.** For a parcel posted abroad with an international postal number, Peek also asks Canada Post with the same number once the sending post names Canada as the destination or, when it names none, if you follow the parcel from Canada. Once Canada Post shows a scan at least as new as the sending post's newest, Peek follows the parcel there and keeps the earlier history. A number starting with `L` and ending `CH` that Peek follows with Swiss Post is never handed to Canada Post.

## Questions about Canada Post tracking

### Why is my Canada Post tracking not updating?

Long flights, CBSA customs reviews and weekends often leave gaps between scans, and the CBSA says mail at customs can't be tracked precisely. Canada Post says most late parcels arrive within 5 business days of the expected delivery date; after that, open a support ticket on its missing packages page. See [tracking that isn't updating](guide:tracking-not-updating).

### Why can't Canada Post or Peek find my tracking number?

Canada Post gives the same answer whether a number is unknown, not scanned yet, still abroad, over a year old or untracked, so Peek shows "Waiting for Canada Post" while waiting for the first scan. If Canada Post still gives that answer two days later and nothing else has answered, Peek shows "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Check every digit: in a 16-digit number the last one is a check digit, and in a postal number the last digit before `CA` is.

### How long does Canada Post hold a parcel after a Delivery Notice Card or in a locker?

Canada Post holds a parcel at the post office for 15 calendar days in total—sending a Final Notice Card after 5 calendar days—before returning it to the sender. Parcels left in a parcel locker stay 5 days before moving to the post office.

### Can I track a Canada Post parcel with the Delivery Notice Card number?

Yes. Paste the 15-digit number from the Delivery Notice Card into Peek (if it starts `10` and you are in Canada, Peek checks Canada Post automatically; otherwise tap "Change" and pick Canada Post under "All carriers"), or enter it on Canada Post's Track page.

### How do Canada Post customs duties and the $9.95 handling fee work?

Goods mailed from abroad worth CAN$20 or less owe no duty or tax, and gifts from family or friends abroad owe no GST up to CAN$60. Above that, CBSA assesses duty and GST/HST/PST on Form E14, and Canada Post collects the amount plus a $9.95 handling fee online before delivery, at the door or at the post office.

:::sources
- [Canada Post: Track a package by tracking number](https://www.canadapost-postescanada.ca/track-reperage/en) – free app, "Notice left", pickup date and ID, why a number isn't found
- [Canada Post: Tracking - How to use Track](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/how-to-use-track.page) – only the sender has the number, no search by name or address, card numbers
- [Canada Post: Tracking - Tracking statuses](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-statuses.page) – "Notice left", pickup ID, proxies, next-day retry, customs
- [Canada Post: Parcel Services shipping in Canada - Delivery options](https://www.canadapost-postescanada.ca/cpc/en/support/articles/parcel-services-shipping-in-canada/delivery-options.page) – door attempts, intercom counts as an attempt, safe drops, final notice after 5 days, 15-day hold
- [Canada Post Support: Why wasn't my parcel delivered to my parcel locker?](https://www.canadapost-postescanada.ca/cpc/en/support/kb/receiving/parcel-lockers/why-wasnt-my-parcel-delivered.page) – 5 days in the locker
- [Canada Post Support: How to pay duty and taxes](https://www.canadapost-postescanada.ca/cpc/en/support/kb/receiving/delivery-faq/how-to-pay-duty-and-taxes-online-canada-post.page) – $9.95 fee, how and when to pay, Apple Pay and Google Pay in the app, notifications of duty owing, call centre hours
- [Canada Post: Claims - Missing packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/claims/missing-packages.page) – 5 business days, where to look, locker key, investigations, deadlines
- [Canada Post Support: Find answers, contact us or report a problem](https://www.canadapost-postescanada.ca/cpc/en/support.page) – support topics, chat, phone contact menu, tickets
- [Canada Post: Accessibility feedback process](https://www.canadapost-postescanada.ca/cpc/en/our-company/accessibility/accessibility-feedback-process.page) – customer service phone numbers (1-866-607-6301, +1 416-979-3033, TTY 1-800-267-2797) and live-agent chat
- [Canada Post Support: Recognizing spam, fraudulent emails and text messages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/company-policies/privacy-security/what-do-to-if-you-get-suspicious-email.page) – fake fee texts, real senders, 7726, call centre hours
- [Canada Post: Responsible business practices](https://www.canadapost-postescanada.ca/cpc/en/our-company/corporate-sustainability/responsible-business-practices.page) – federal Crown corporation
- [CBSA: Importing by mail](https://www.cbsa-asfc.gc.ca/import/personal-personnel/postal-postale-eng.html) – customs on mail, $20 exemption, Form E14, handling fee, no precise tracking
- [CBSA: Importing by mail or courier - Paying duty and/or taxes on imported goods](https://www.cbsa-asfc.gc.ca/import/postal-postale/dtytx-drttx-eng.html) – GST, HST and PST, CAN$20 and CAN$60 limits, duty
- [CBSA: Importing by mail or courier - Disputing duty and taxes](https://www.cbsa-asfc.gc.ca/import/postal-postale/dispute-contestation-eng.html) – reassessment, Form B2G
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – number shapes (16-digit, `10` + 13 digits, `CA` postal codes), wordings and their steps, what Peek shows, delivery windows, hand-offs
:::
