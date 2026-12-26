---
title: Swiss Post tracking: statuses, collection notes and contact
description: Track a Swiss Post parcel: what its numbers look like, what each English status means, what to do after a collection note, and how to reach Swiss Post.
slug: swiss-post-tracking
published: 2026-10-11
updated: 2026-12-23
---

Swiss Post (Die Post, La Poste, La Posta) is Switzerland's national postal service and delivers parcels across Switzerland and Liechtenstein. Track one free on [post.ch](https://www.post.ch/en/receiving-mail/track-consignments) with the consignment number, or paste it in the box above. The number comes from the sender, so look in the shop's shipping email first.

## Swiss Post tracking number format

The sender creates the number, usually before handing the parcel over. Swiss Post publishes no format list; these are the shapes Peek knows as its own:

| Number (invented) | What it is |
| --- | --- |
| `RR000000005CH` | Two letters, nine digits and `CH`: an international postal number issued in Switzerland. The last digit before `CH` is a check digit. |
| `99.00.000000.00000000` | 18 digits starting `98` or `99`, with or without dots or spaces: Swiss Post's domestic barcode number. |

Copy the number rather than typing it: one wrong, missing or extra digit makes it look like another carrier's. 18 digits starting `44` belong to [Quickpac](carrier:quickpac). Pallets and other freight come with [Swiss Post Cargo](carrier:swiss-post-cargo), Swiss Post's freight brand, which has its own tracker. A parcel from abroad keeps its foreign number (ending `DE`, `FR` and so on) in Switzerland too: a [Delivengo](carrier:delivengo) parcel from a French shop, for one, keeps its La Poste number ending `FR`. No number at all? See [how to find your tracking number](guide:find-tracking-number).

## Swiss Post tracking statuses explained

post.ch prints each scan in the language you view it in (English, German, French or Italian). These are the English texts, in the order a parcel usually meets them:

| Swiss Post says | What it means for you |
| --- | --- |
| `Your shipment will shortly be handed over to the Swiss Post` | The sender has announced the parcel. Swiss Post doesn't have it yet. |
| `Time at which your consignment was mailed` | Handed in, with the post office it was mailed from. |
| `Customs clearance process underway` | A parcel from abroad is at Swiss postal customs. |
| `Completion of customs clearance process` | Cleared and handed over for delivery in Switzerland. |
| `Sorting - forwarding` | Sorted at one centre and sent on to the next. |
| `Arrival at the delivery point` | At the office that delivers to you. |
| `Loading into delivery vehicle` | Out for delivery. |
| `Delivered` | Delivered. |
| `Delivered to the mailbox/letter box` | Left in your letter box or its parcel compartment. |
| `Delivery failed: Recipient absent` | Nobody was in to receive it. |
| `Registered for collection` | A collection note was left: the parcel waits at a branch for you. |
| `Deposited in the MyPost24 machine` | Waiting in a My Post 24 terminal for you to pick up. |

`Registered for collection` sounds like paperwork, but it means a missed delivery and a collection note. `Consignment recorded by the foreign sender (data delivered)` only means a sender abroad sent the data: nothing was delivered. `Returned item`, with a reason such as `Reason: Not collected`, means it is going back to the sender.

## Swiss Post delivery failed: collection notes and pickup

The day before delivery, Swiss Post sends a notice by SMS, email or Post-App push. With "My consignments" you generally get a 40 to 120 minute time slot.

**Missed it?** You get a collection note. Swiss Post says:

- You can pick the parcel up from the next day, at the place printed on the note, with the note or the QR code in the Post-App.
- Parcels usually wait seven days, or 15 for international consignments. Extending the deadline is free and needs no account.
- With a "My consignments" login, a free one-off authorisation lets someone else pick it up, and you can book a second delivery: left in a safe place or with a neighbour free, Saturday CHF 7. Forwarding to a My Post 24 terminal, a branch or another address in Switzerland or Liechtenstein costs CHF 8 on weekdays.

**Before delivery**, "My consignments" lets you redirect a parcel free, choose another weekday free (Saturday CHF 3.80) or name a safe place. You have until midnight to change the time and place; Swiss Post can't guarantee later changes.

**Pickup points.** Over 2,700 PickPost points and over 320 My Post 24 terminals, open around the clock, both free.

## Swiss Post parcel late, lost or damaged

**No update.** At customs, Swiss Post says processing may take several days. Otherwise see [why tracking stops updating](guide:tracking-not-updating).

**Lost.** The sender or the recipient can lodge an enquiry once the delivered event is missing and the published delivery time is more than two days past, or the recipient confirms it never arrived. Swiss Post's deadlines: up to a year after mailing in Switzerland, six months for international items. For international parcels its help pages put the sender, usually the shop, in charge of the enquiry.

**Damaged.** Report it within eight days of delivery, online, in the Post-App under "Receive" > "Report damage", or at a branch with the parcel and its packaging.

**Import charges.** For parcels from abroad you pay VAT and duty plus Swiss Post's clearance fee, payable online in the Post-App. The fees change: check [Swiss Post's import page](https://www.post.ch/en/receiving-mail/import-customs-clearance) and Peek's [customs guide](guide:customs).

## Swiss Post contact number, chat and WhatsApp

As listed on post.ch on 11 October 2026:

- **Phone:** +41 848 888 888, CHF 0.08 per minute from a Swiss landline, Monday to Friday 7.30 am to 6 pm, Saturday 8 am to noon.
- **Chat:** a chatbot with specialists behind it, linked from the German, French and Italian contact pages.
- **WhatsApp:** listed for changing delivery orders, along with phone and chat.
- **Enquiry forms:** "Start a domestic enquiry" and "Start an international enquiry" on the [help page](https://www.post.ch/en/help-and-contact/receiving-mail).
- **In person:** for delivery orders, at a branch with valid ID.

> Swiss Post warns of fake parcel messages, such as a parcel "withheld" or a small customs or postage fee to pay through a link. It never asks for passwords, security codes or full card details by SMS or email. Check parcels only on swisspost.ch or in the official Post-App.

## Tracking Swiss Post parcels with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick Swiss Post.

:::sources
- [Swiss Post: Track consignments](https://www.post.ch/en/receiving-mail/track-consignments) – search field, notifications, time slot, abroad not guaranteed
- [Swiss Post: Track consignments events](https://www.post.ch/en/receiving-mail/track-consignments/track-consignments-events) – status meanings, delivery date unknown
- [Swiss Post: My consignments](https://mys.post.ch/my-consignments/) – each scan in English, German, French or Italian
- [Universal Parcel Scraper: Swiss Post](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/swiss-post) – the scan texts Peek reads
- [Swiss Post: Collection note](https://www.post.ch/en/receiving-mail/collection-note) – deadlines, authorisation, second delivery prices
- [Swiss Post: Manage and receive parcels](https://www.post.ch/en/receiving-mail/manage-consignment/manage-one-off) – redirection, safe place, Saturday, midnight cut-off
- [Swiss Post: Questions and answers on receiving](https://www.post.ch/en/help-and-contact/receiving-mail) – day-before notice, next-day pickup, WhatsApp, enquiry forms
- [Swiss Post: Damage or loss](https://www.post.ch/en/sending-parcels/damage-or-loss) – enquiries, deadlines, damage reports
- [Swiss Post: Consignments from abroad](https://www.post.ch/en/receiving-mail/import-customs-clearance) – import charges
- [Swiss Post: Help and contact](https://www.post.ch/en/help-and-contact) – phone, hours, address
- [Swiss Post: Hilfe und Kontakt](https://www.post.ch/de/hilfe-und-kontakt) – chat
- [Swiss Post: Recognize phishing and fraud](https://site.post.ch/en/about-us/security/phishing-and-fraud) – fake messages
- [Swiss Post: Receipt locations](https://www.post.ch/en/receiving-mail/receipt-locations) – PickPost, My Post 24
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – what Peek reads
:::
