---
title: Ukrposhta tracking: Ukraine Post numbers and statuses
description: Track a Ukrposhta (Ukraine Post) parcel in English: 13-digit and UA number formats, status meanings, customs and branch pickup, UK/international hand-offs.
slug: ukrposhta-tracking
published: 2026-10-13
updated: 2026-12-24
---

Ukrposhta (Укрпошта) is Ukraine's national post. Track a parcel in English by pasting the number in the box above, on track.ukrposhta.ua, or in the Ukrposhta app: 13 digits within Ukraine, or two letters, nine digits and two letters to or from abroad (`UA` when posted in Ukraine). For parcels moving to or from abroad, Peek can also follow the hand-off with the partner post under the same international number.

## Ukrposhta tracking number

Ukrposhta's numbers come in two shapes, and a 13-digit one ends in a check digit.

| Shape (invented) | What it is |
| --- | --- |
| `0548291736543` | A domestic item, within Ukraine: 13 digits. |
| `RR482917367UA` | An international item posted in Ukraine: two letters, nine digits, `UA`. |
| `RR482917367US` | An item coming into Ukraine keeps the sending post's number, ending in that country's code. |

No number? Ask the sender, or see [how to find a tracking number](guide:find-tracking-number).

[Not to be confused](guide:tracking-number-formats): [Nova Poshta](carrier:nova-poshta) waybills within Ukraine have 14 digits, and many [Meest](carrier:meest) numbers end in `G`.

## What Ukrposhta tracking statuses mean

Peek asks Ukrposhta for its English lines. The usual ones, roughly in order:

| Ukrposhta's status | What it means for you |
| --- | --- |
| `Created online. Waiting acceptance` | The sender [made the label online](guide:tracking-statuses). Ukrposhta doesn't have the item yet. |
| `Registered` | Accepted by Ukrposhta. |
| `Departed from the Branch` | Left the branch where it was posted. |
| `Arrived to the Logistics Center` | Being sorted on its way across Ukraine. |
| `Arrival at inward office of exchange` | An item from abroad has reached Ukraine. |
| `Held at inward office of exchange` | Held on arrival for customs. |
| `Item presented to customs` | Handed to customs for checking. |
| `Released from customs for further delivery` | Customs has released it. |
| `Departure from inward office of exchange` | Through customs and on its way to your region. |
| `Item out for physical delivery` | Out for delivery. |
| `Arrived to the Branch` | At your branch, ready to pick up. |
| `Final delivery` | Delivered: handed over to you. |
| `Returned to Sender (Due to Recipient's Refusal)` | Refused by the recipient and going back. |
| `Return: Delivered to Sender` | Back with the sender: returned, not delivered to you. |

Steps on the way back start with `Return:`. Once a line shows the item is going back, Peek shows a later delivery as "Returned to sender", not "Delivered".

## Ukrposhta branch pickup and delivery

The lines tell you whether the item comes to you (`Item out for physical delivery`) or waits at your branch (`Arrived to the Branch`, which Peek shows as "Ready for pickup"). The Ukrposhta app finds branches on a map, with their postcodes, addresses and opening hours. Ask your branch how long it keeps an item and which ID to bring.

## Ukrposhta parcel delayed, lost or damaged

If nothing moves for days, see [tracking that isn't updating](guide:tracking-not-updating); for a hold at customs, see [parcels held at customs](guide:customs).

**Lost or late, to or from abroad.** Under the Universal Postal Union's rules, a national post must accept an inquiry about a parcel or a registered or insured item, from the sender or from you, within six months of the day after it was posted. Inquiries are free under these rules, but Ukraine reserves the right to charge for them. Compensation for a lost or damaged item goes to the sender, or to you if the sender waives it in writing. For goods bought online that never came, contact the seller first.

**Damaged on arrival.** Point out the damage before you take the item. Under the same rules, the posts stay liable for damage to such an item found before or at delivery, and the one delivering it draws up a report for you to countersign, with a copy for you.

## Ukrposhta customer service

As read on track.ukrposhta.ua on 15 December 2026, Ukrposhta gives the email ukrposhta@ukrposhta.ua and the address 22 Khreshchatyk Street, Kyiv, 01001, Ukraine, and links its contact centre and an online claim for a domestic or international item that hasn't been delivered or can't be found. For a parcel that has stopped moving, Peek links Ukrposhta's contact centre page as "Get help from Ukrposhta". For a parcel to or from abroad that's lost or late, make an inquiry as described above: under the UPU's rules, Ukrposhta must accept it from you as well as from the sender. Ukrposhta's own [list of requests](https://www.ukrposhta.ua/content/doc/contact-center/Perelik_zaiav_zvernen_kliientiv_ta_varianty_ikh_podannia_20012026.pdf) (in Ukrainian) says it's free, online, by email or by letter.

## Tracking Ukrposhta with Peek

For 13 digits with Ukrposhta's check digit, [Peek](/) asks Ukrposhta alongside other carriers whose 13-digit shapes fit, and shows Ukrposhta, marked "has this parcel", when only Ukrposhta knows it; if another carrier knows it too, you choose between them. A 13-digit number with a wrong check digit isn't offered to Ukrposhta: pick Ukrposhta with "Change". A number starting C, E, L or R and ending `UA` is named as Ukrposhta's straight away ("Detected carrier") when its check digit is valid; for a valid one starting with another letter, Peek asks Ukrposhta and [Chronopost](carrier:chronopost), and if neither knows it yet, keeps checking after you add it. A track.ukrposhta.ua link with the number in it always names Ukrposhta.

A number from another country's post isn't offered to Ukrposhta. When the item is heading to Ukraine, Peek can follow it to Ukrposhta, or you can pick "Ukrposhta" with "Change".

It reads the service behind Ukrposhta's app; when that service fails or doesn't know an item to or from abroad, Peek opens Ukrposhta's tracking page in a browser on its server. It shows each step on a map with its place and country, the customs steps and the time it was delivered. Ukrposhta gives its times without a time zone: Peek reads a step in Ukraine on Kyiv time and works out the zone of a step abroad from its place or the steps around it, so that time can be off; it shows each in your device's time zone, and on peektracker.com and in the iPhone and Android apps the history ends with "Times are in your time zone:" and its name. The "Open the Ukrposhta website" link opens the number on track.ukrposhta.ua; while only a tracking service has answered for the parcel, the link opens that service's site instead. Peek shows no expected arrival day and leaves out Ukrposhta's planned date; on `Arrived to the Branch`, it shows the branch's town and postcode as the pickup point.

After four days without a new step while the parcel is on "Label created", "Received by carrier" or "In transit" (not "At customs"), Peek flags it with that step's day ("No tracking update since Mon 12 Oct"). On "Received by carrier" or "In transit", it also shows "Parcels often go quiet on long flights, at customs or over a weekend." — or, after three weeks, "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." — alongside "Get help from Ukrposhta" (switching to the destination post's help page if it takes over and Peek has one). An item still on "Label created" gets neither note nor link: after 24 hours without a handover scan, Peek says "The sender hasn’t handed it to Ukrposhta yet."

While you have the parcel open, or on its delivery day with notifications on, Peek checks up to every 10 minutes. Once the item is out for delivery, it checks up to every 2 minutes — or every 5 minutes after a check that had to open Ukrposhta's tracker in a browser — from 6 a.m. on the clock of its latest scan (Kyiv time in Ukraine), while Ukrposhta's own service or page answers. That 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the day it is out for delivery while you have it open or notifications are on. When another post takes over delivery abroad, Peek follows that post's pace and limits instead (for example, Royal Mail hourly, out for delivery too). At other times, and after two days without a new step (12 hours while it shows "Label created" or "Received by carrier") even while the parcel is open, Peek checks hourly, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. You can choose alerts for "Every scan", "Important steps" or "Delivery only".

## Questions about Ukrposhta tracking

### How do I track a Ukrposhta parcel in the UK or abroad?

When you add a Ukrposhta `UA` item in the UK, Peek also asks [Royal Mail](carrier:royal-mail) under the same number, or [Parcelforce](carrier:parcelforce) for an EMS number starting with `E`. Once that post has a scan as recent as Ukrposhta's last, Peek follows the parcel there, keeping Ukrposhta's earlier steps.

### Why is my Ukrposhta tracking number not working?

Check it against the one the sender gave you, character by character. A 13-digit number ends in a check digit, and Peek doesn't offer Ukrposhta one whose check digit is wrong. If the number is right, Ukrposhta may not know it yet: a parcel filed under Ukrposhta then shows "Waiting for Ukrposhta" while Peek keeps checking. If Ukrposhta still doesn't know the number two days later and nothing else has answered for it, Peek says so and adds that a parcel from abroad can take days to show up. In a Peek account, the number is then checked again 3 and 7 days after it was added; checks stop after 14 days unless you refresh the parcel or open its link. If nothing changes for several days, ask the sender.

### How do I track a parcel sent to Ukraine from abroad?

Paste the number the sender gave you. Peek follows the parcel at the sending post. When that post says the parcel is going to Ukraine, or you add it in Ukraine, Peek also asks Ukrposhta and, once Ukrposhta has a scan as recent as that post's last, carries on there, keeping the earlier steps. To follow it at Ukrposhta from the start, pick "Ukrposhta" with "Change". A DHL parcel from Germany whose number starts with C is followed at [Meest](carrier:meest) instead.

### How do I open an inquiry for a lost or damaged international Ukrposhta parcel?

Under Universal Postal Union rules, a national post must accept an inquiry from either the sender or recipient within six months of the day after posting (Ukraine reserves the right to charge a fee). Point out visible damage before accepting delivery so a report is drawn up; for online orders that never arrived, contact the seller first.

:::sources
- [Universal Parcel Scraper: Ukrposhta](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ukrposhta) – number shapes and check digits, track.ukrposhta.ua links, the app's service and the tracker Peek reads, the English lines and their statuses, return lines, Kyiv time and steps abroad, what Peek leaves out
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – carriers Peek asks by number, Ukraine's national post, hand-offs to Ukrposhta (to Meest for DHL's C numbers) and from it to Royal Mail or Parcelforce, Nova Poshta and Meest numbers
- [Universal Postal Union: Convention Manual](https://www.upu.int/UPU/media/upu/files/aboutUpu/acts/06-manualsInThreeVolumes/actInThreeVolumesConventionManual202609En.pdf) – inquiries within six months, Ukraine's right to charge for them, compensation to the sender or, by written waiver, to you, damage found at delivery and its report
- [Google Play: Ukrposhta](https://play.google.com/store/apps/details?id=ua.ukrposhta.android.app) – the app tracks parcels and finds branches with their postcodes, addresses and opening hours
- [Ukrposhta: tracking](https://track.ukrposhta.ua/en/) – email, address, contact centre and online claims for missing items
:::
