---
title: J&T Express Australia tracking: JTAU numbers and statuses
description: Track a J&T Express Australia parcel: what a JTAU number looks like, what each tracking line means, and what to do when your parcel is late, lost or not delivered.
slug: jt-express-australia-tracking
published: 2026-10-21
updated: 2026-11-21
---

J&T Express Australia (J&T Express Australia Pty Ltd, Villawood NSW) is the Australian arm of J&T Express, the parcel group behind J&T in South-East Asia and China. It delivers parcels in Australia for e-commerce platforms, brands and retailers, including orders from overseas once they've cleared customs. If a shop sent your order with J&T, the tracking number starts with `JTAU`: paste it in the box above, or look it up on [J&T's own tracker](https://www.jtexpress.au/tracking). The shop that sent your order has the number, in its shipping email or on your order page.

## J&T Express Australia tracking number: what it looks like

J&T calls it the tracking number or waybill number. An Australian J&T waybill is `JTAU` followed by 12 digits, 16 characters in all, and Peek knows no other shape for it. With invented digits:

| Number (invented) | What it is |
| --- | --- |
| `JTAU482910573649` | `JTAU` and 12 digits: a J&T Express Australia parcel. Peek names J&T Express Australia at once. |
| `JTAU48291057364` | One digit short. Not J&T Express Australia's shape, and Peek recognises no carrier: check for a missing digit. If no carrier answers for it, peektracker.com says "This starts like a J&T Express Australia tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." |
| `JTUK482910573649` | `JTUK` and 12 digits: [J&T Express UK](carrier:j-and-t-uk), not the Australian network. |
| `JTDE482910573649` | `JTDE` and 12 digits: [J&T Express Germany](carrier:j-and-t-de). |
| `JTE482910573649` | `JTE` and 12 digits: [J&T Express Middle East](carrier:j-and-t-middle-east), in Saudi Arabia, the UAE and Kuwait. |
| `JT4829105736491` | `JT` and 13 digits: J&T's networks in South-East Asia and in China ([J&T Express China](carrier:j-and-t-cn)). |

J&T's networks in other countries have their own trackers and their own numbers: only `JTAU` belongs to the Australian network. Spaces, dashes and lower case don't matter in Peek: `jtau 4829 1057 3649` reads the same as the first line. Peek's catalog also knows the carrier as J&T Express (AU), J&T Express AU, J&T Australia and JT Express Australia.

**Where to find it.** In the shop's shipping email, on the order page of the shop or marketplace, or in any message about the delivery. J&T gets your name, address and contact details from the sender or the marketplace you ordered on, so if you can't find the number, ask the shop, or see [how to find a tracking number](guide:find-tracking-number).

**Searching.** J&T's tracker says `No tracking records yet` for a number it doesn't know. If Peek keeps showing "Waiting for J&T Express Australia", check all 16 characters against the shop's email, then ask the shop.

## J&T Express Australia tracking statuses explained

J&T's tracker gives each scan as a time and one sentence, with no depot or town. Peek asks for the sentences in English. These are the ones Peek's code has seen on live J&T Express Australia parcels, in the order a parcel meets them:

| J&T's status | What it means for you | Peek shows |
| --- | --- | --- |
| `The parcel has been picked up from customs clearance.` | A parcel from overseas has cleared customs, and J&T has collected it from the customs broker. J&T's first scan of an imported parcel. | "Received by carrier" |
| `The parcel has been successfully picked up and is being prepared for transportation.` | J&T has the parcel and is getting it ready to move. | "Received by carrier" |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | It has reached a J&T centre, ready for the next leg. | "In transit" |
| `The parcel is dispatched from the transit center to the next destination` | It has left a J&T centre for the next stop. | "In transit" |
| `Your parcel is out for delivery.` | It's on its way to you for delivery. | "Out for delivery" |
| `The building was closed when we arrived. We'll try again.` | The courier found the building closed, and J&T will try again. | "Delivery attempted" |
| `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` | The delivery failed because the address looks wrong, and J&T asks for a corrected one. | "Delivery attempted" |
| `Your parcel has been delivered.` | Delivered. | "Delivered" |

`The parcel has been picked up from customs clearance.` sounds like a customs hold, but it means the opposite: customs is done and J&T has the parcel. More on parcels from abroad in [customs](guide:customs).

A sentence not in this table goes by the rules Peek uses for every carrier; one Peek doesn't recognise shows as J&T wrote it and counts as "In transit", unless the parcel is already out for delivery or past that point: then the status stays as it was.

On J&T's tracker, some sentences end with J&T's customer service number or an invitation to call it. Peek leaves that out. It also drops anything in square brackets, phone numbers, and the names of couriers, drivers and senders. Whoever added the parcel sees who signed for, received or collected it; a shared link shows the delivery as "Delivered", without the name. Because the scans name no place, neither J&T's tracker nor Peek can tell you which state or depot the parcel is in.

## J&T Express Australia delivery and proof of delivery

J&T recruits delivery partners across Australia, companies that do its last-mile delivery and collection. On the live parcels behind Peek's code, J&T's courier takes the parcel out for delivery and then either delivers it or reports why the delivery failed. Peek's code shows no hand-over to another carrier: J&T's tracker follows the parcel to your door.

**Parcels from overseas lines.** Lines that carry parcels from abroad can hand them to J&T in Australia. [Yanwen](carrier:yanwen), a Chinese logistics company, hands its parcels over in batches at the port of arrival, and Yanwen's own tracking then carries J&T's sentences, some with J&T's customer service number after them. If your order came with a Yanwen number, keep following that number: Peek shows J&T's scans in its history, without that number, and shows J&T's pickup as "In transit", since Yanwen had the parcel long before.

**Out for delivery.** `Your parcel is out for delivery.` means your parcel is on a delivery round. J&T's tracker gives no delivery window or expected day, so Peek can't show one either.

**Building closed.** `The building was closed when we arrived. We'll try again.` means J&T will bring the parcel another time. Where Peek's code saw it on a live parcel, it came right after the parcel went out for delivery, and the parcel then left the transit centre again. If the building is often closed during the day, ask the shop whether you can use another delivery address.

**Address problem.** After `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.`, check the address on your order. If anything is missing, such as a unit number or the postcode, tell the shop at once: it booked the delivery with the address you gave it. See [how to change a delivery address](guide:change-delivery-address) and [missed deliveries](guide:missed-delivery).

**Attempts, safe places and pickup points.** J&T doesn't say on its website how many times it tries, whether it leaves parcels in a safe place, or how long it keeps a parcel it couldn't deliver. Among the J&T Express Australia lines Peek's code knows, none sends a parcel to a pickup point or locker. Ask the shop, or look at your delivery messages.

**Proof of delivery.** J&T's privacy notice describes what happens at your door:

- The driver records each delivery or attempted delivery in J&T's app. The record can hold photos of the parcel where it was left, the date and time, the location of the driver's device, a signature where one is needed, and delivery notes.
- J&T tells its drivers to photograph the parcel where they leave it, keeping people, number plates and the inside of homes out of shot where they can.
- You get the proof of delivery as a link by SMS or another electronic notification. Anyone with the link can open it, and it doesn't name the driver.
- If you don't want a photo taken, J&T says to give delivery instructions through its privacy contact, dataprotection@jtexpress.au.

## J&T parcel not moving, missing or delivered but not received

The shop chose J&T, so for an online order the shop is your first contact.

**No new scans.** A parcel showing "Received by carrier" or "In transit" with no new line for four days gets a flag in Peek with the day of its latest line ("No tracking update since Mon 12 Oct") and a "Get help from J&T Express Australia" link. If nothing moves after that, ask the shop or J&T's customer service (below), with your tracking number. More on [tracking that isn't updating](guide:tracking-not-updating).

**No tracking yet.** A number J&T's tracker doesn't know yet shows as "Waiting for J&T Express Australia". Shops often create the number before they hand the parcel over. If J&T still doesn't know the number two days later and nothing else has answered for it, Peek shows "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." and Peek from then on checks it daily, and weekly once a week has passed since you added it. Check the number with the shop and ask whether the parcel has really been sent.

**Delivered but not there.** Open the proof-of-delivery link in J&T's text and check the spot the photo shows, then around your door, with your household and with neighbours. Still missing? Tell the shop and J&T, with your tracking number: J&T's privacy notice says it uses these records to look into missing, damaged and misdelivered parcels. Ask the shop for a refund or a new parcel. See also [delivered but not received](guide:delivered-not-received).

**Lost or damaged.** J&T's site sets out no claims process for recipients. The shop or marketplace gets the proof of delivery too, so ask it for a refund or replacement, with your tracking number. See [lost parcels](guide:lost-parcel) and [damaged parcels](guide:damaged-parcel).

## J&T Express Australia customer service and contact

As listed on [J&T's contact page](https://www.jtexpress.au/contact):

- **Phone:** 13 18 18, working hours 08:00 to 20:00. The page names no days.
- **Email:** service@jtexpress.au.

The page's other addresses are for businesses (business@jtexpress.au) and would-be delivery partners (partner@jtexpress.au). J&T's privacy notice says its call centre and customer support providers are in Malaysia and the Philippines.

For an online order, tell the shop too: it booked the delivery with J&T. For a marketplace order, use the help on the order's page. On a parcel that has stopped moving, Peek's "Get help from J&T Express Australia" link opens J&T's contact page.

J&T can text you a proof-of-delivery link after a delivery, so a text about a J&T parcel isn't necessarily fake. If one asks you to pay or for your details, check it against [delivery scam texts](guide:delivery-scam-texts) before tapping anything.

## Tracking J&T Express Australia parcels with Peek

[Peek](/) names J&T Express Australia at once from a `JTAU` number ("Detected carrier"), typed with or without spaces, in capitals or not, and asks J&T's own tracker with the number alone: no postcode or account. A www.jtexpress.au/tracking link with `?q=` and the number works too; with another kind of number in it, Peek reads that number as if you had pasted it alone. If what you have isn't a `JTAU` number, paste it all the same: Peek follows more than 4,500 carriers. A `JT` number with 13 digits fits J&T's networks in South-East Asia and in China: Peek asks J&T Express, and tracking services if J&T Express doesn't know it ("Checking tracking services…"). Picking J&T Express Australia with "Change" for another shape doesn't help: Peek says it "doesn’t issue numbers like this one".

Peek shows the status, each scan at its exact time and the delivery time. J&T gives every scan as an exact moment, so Peek shows it in your device's time zone; on peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and its name. Scans come in J&T's English. J&T gives no place, expected delivery day or weight, so Peek shows no map. Peek doesn't show J&T's proof of delivery either: open the link in J&T's text for the photo. J&T's tracker can also show office contact details; Peek leaves them out. On a very long history it keeps the newest 100 scans. "Open the J&T Express Australia website", on the parcel's page, opens your number on J&T's tracker.

Until J&T scans the parcel, Peek keeps asking and shows "Waiting for J&T Express Australia" (or, if J&T still doesn't know the number two days later, a request to check it). When J&T's tracker can't be reached or doesn't know the number, Peek asks tracking services and shows their history, in their own words.

While the parcel is open, or on delivery day with notifications on, Peek checks up to every 10 minutes, and every 2 from 6 a.m. local time on the day J&T scans it out for delivery, while J&T answers (through tracking services alone: hourly, every 3 hours after a quiet day, up to every 15 minutes that day); otherwise hourly. After two quiet days (12 hours at "Received by carrier"), hourly, and every 6 hours after seven days at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. Alerts: "Every scan", "Important steps" or "Delivery only". Peek can't contact J&T or the shop, change the address or rebook delivery.

## Questions about J&T Express Australia tracking

### Is J&T Express Australia legit?

Yes. The Australian Business Register lists J&T EXPRESS AUSTRALIA PTY LTD as an Australian private company with an ABN (18 698 743 609) active since 4 June 2026 and its main business location in New South Wales; its privacy notice gives a registered office in Villawood NSW. It's part of J&T Express, a parcel group listed in Hong Kong (01519.HK) that started in Indonesia in 2015. Its tracking numbers start with `JTAU`, and every sentence in the status table above was read on live J&T Express Australia parcels.

### What does "picked up from customs clearance" mean on J&T tracking?

Customs is done. The parcel came from overseas, cleared customs, and J&T collected it from the customs broker to deliver it. It's J&T's first scan of an imported parcel, and Peek shows it as "Received by carrier", not as a customs hold.

### Why is my J&T tracking number not found?

Check that it starts with `JTAU` and has 12 digits after it: numbers from J&T's other networks, such as `JTUK` in the UK, aren't Australian. If the number is right, J&T may not have the parcel yet: its tracker says `No tracking records yet`, and Peek shows "Waiting for J&T Express Australia". If J&T still doesn't know the number two days later and nothing else has answered for it, Peek asks you to check it, choose another carrier or delete the parcel. If J&T still has no record after several days, ask the shop.

### How do I contact J&T Express Australia?

Call 13 18 18 (working hours 08:00 to 20:00) or email service@jtexpress.au, as listed on its contact page. For an online order, tell the shop too: it booked the delivery.

### Does J&T Express Australia take a photo on delivery?

Yes. Its privacy notice says drivers photograph the parcel and where they left it, and you get the proof of delivery as a link by SMS or another electronic notification.

:::sources
- [J&T Express Australia: Track & Trace](https://www.jtexpress.au/tracking) – tracker, tracking or waybill number, `No tracking records yet`
- [J&T Express Australia: Contact Us](https://www.jtexpress.au/contact) – phone 13 18 18, working hours, service, business and partner emails; e-commerce platforms, brands and retailers
- [J&T Express Australia: Delivery Partners](https://www.jtexpress.au/career) – delivery partners across Australia for last-mile delivery and collection
- [J&T Express Australia: About Us](https://www.jtexpress.au/about) – J&T Express group, 01519.HK, founded in Indonesia in 2015, South-East Asia and China
- [J&T Express Australia: Privacy Notice](https://www.jtexpress.au/privacy-policy) – company name and registered office; recipient details from senders and marketplaces; proof of delivery, photos and SMS link; no-photo instructions and privacy contact; investigations; proof of delivery to senders; support providers in Malaysia and the Philippines
- [Universal Parcel Scraper: J&T Express Australia](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – names, the JTAU shape, tracking links, the tracker's sentences read on live parcels and their stages, customs pickup, failed deliveries, English sentences, exact scan times, no place, expected day, weight or proof of delivery, customer service lines, square-bracketed text, names after a role and phone numbers left out, who signed kept, office contact details, newest 100 scans, help page
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – other J&T networks' shapes, no hand-over to another carrier, tracking services as a fallback, Yanwen's batch hand-over to J&T and the J&T scans its tracking relays
- [ABN Lookup: J&T Express Australia Pty Ltd](https://abr.business.gov.au/ABN/View?abn=18698743609) – active ABN since 4 June 2026, Australian private company, main business location in NSW
:::
