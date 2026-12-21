---
title: Passport tracking: PG numbers, statuses, customs and help
description: Track a Passport Shipping (Passport Global) international parcel: PG tracking IDs, status meanings, local carrier handoffs, DDP vs DDU duties and support.
slug: passport-tracking
published: 2026-12-08
updated: 2026-12-08
---

Passport (`Passport Global Inc.`, also known as Passport Shipping or Passport Global) is a U.S.-based international e-commerce carrier shipping for brands since 2017 to more than 200 countries and territories. Passport manages international linehaul, customs clearance and duties, then hands each parcel to an in-country delivery partner. Paste your `PG` tracking ID above to follow both legs in one timeline, or track it on [passportglobal.com/track](https://passportglobal.com/track/). Most merchants email the ID within 1 to 3 business days of shipping; nothing yet? See [how to find a tracking number](guide:find-tracking-number).

## Passport tracking numbers: what they look like

Passport tracking IDs begin with `PG`, followed by ten or eleven digits and two uppercase letters:

| Shape | Invented example | What it is |
| --- | --- | --- |
| `PG` + 10 digits + 2 letters | `PG4829173605US` | 14-character Passport tracking ID, recognised as Passport straight away |
| `PG` + 11 digits + 2 letters | `PG48291736051CA` | 15-character Passport tracking ID, recognised as Passport straight away |

Once Passport hands the parcel over abroad, the local carrier's own number is listed under **"Your Local Delivery"** on Passport's tracking page (and picked up automatically by Peek). If Passport cannot find an ID, its FAQ cites a typo, a duplicate label, or a voided label from a cancelled order. More on formats: [tracking number formats](guide:tracking-number-formats).

## Passport tracking statuses explained

Passport's scans are in English, combining Passport's origin/export scans with updates relayed from destination partners:

| Passport's status | What it means for you | Peek shows |
| --- | --- | --- |
| `Thank you, order information received!` / `Shipment details sent to passport` / `The shipping label has been created` | Order and label details reached Passport; the merchant has not handed over the parcel yet. | "Label created" |
| `Passport does not have the package yet. your estimated delivery date will be updated once we receive it.` | Moving from the merchant toward a Passport origin processing center. | "Label created" |
| `On the way to processing center` | Travelling to Passport's origin center; can repeat over days without a place name. | "In transit" |
| `Received at origin processing center` / `Origin warehouse. received at origin warehouse` | First physical scan at Passport's origin facility. | "Received by carrier" |
| `Processed and preparing for export` / `Shipped from origin processing center` | Sorted and dispatched internationally. | "In transit" |
| `Origin warehouse. processed` / `Wi – intermediate warehouse. package reception at intermediate warehouse` / `In transit to destination country. in transit to the airport` | Origin or intermediate hub scans heading to export air transit. | "In transit" |
| `Destination customs. received by destination customs` / `Customs – pending clearance` | Undergoing import customs clearance in the destination country. | "At customs" |
| `Customs cleared` / `Destination customs. released` / `Destination customs. hand over to last mile provider` | Cleared customs and moving to the domestic carrier. | "In transit" |
| `Received from prior carrier` / `Received in destination office. received by last mile provider` / `Delivery office. received at branch` | Handed to the local carrier (such as [Intelcom / Dragonfly](carrier:intelcom) or a destination post) on its way to the delivery branch. | "In transit" |
| `Parcel received by UniUni` / `Your parcel has been assigned to a delivery driver` / `Parcel scanned at FleetOptics terminal` | Relayed destination-carrier transit scans ([UniUni](carrier:uniuni) or FleetOptics). | "In transit" |
| `Your parcel is in the air and is heading your way.` / `Touchdown! your parcel has landed.` / `Your parcel’s left the transfer country and is back on the move.` | Flight and transfer scans relayed from Parcel Right. | "In transit" |
| `Driver started route` / `Your parcel’s on its way to you, almost there!` | Out on the local courier's delivery round (FleetOptics or Parcel Right). | "Out for delivery" |
| `Delivery delay` | Local round ended without delivery; waits for a later round. | "In transit" |
| `Delivered` | Delivered by the local carrier. | "Delivered" |

Passport's Help Center also explains tracking-page updates such as `Arrived in destination country`, `Released by import customs`, `En route to delivery location`, `Arrived at terminal location` and `Loaded on truck`. Estimated future rows on Passport's page (such as an estimated `Scanned at origin processing center`) are not physical scans; Peek ignores them.

## Local delivery, DDP vs DDU customs and transit times

**Transit time and scan cadence.** On [passportglobal.com/track](https://passportglobal.com/track/), Passport says most international parcels arrive **6 to 12 business days** after reaching a Passport facility, with scans roughly every **2 to 3 business days** (gaps can be longer on long-haul flights, over weekends and holidays, or at the handoff to your local carrier).

**In-country carriers.** Passport hands off locally to partners such as [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [Evri](carrier:evri), [UniUni](carrier:uniuni), [Intelcom / Dragonfly](carrier:intelcom), FleetOptics and Parcel Right. Use **"Your Local Delivery"** on Passport's page (or Peek's handoff card) to reach the local carrier for redelivery, pickup deadlines or delivery instructions.

**Duties and taxes (DDP vs DDU):**

- **Delivered Duty Paid (DDP):** Duties and taxes were paid at checkout — nothing is due on delivery. If customs pauses a DDP parcel, Passport can contact its customs broker, though you may still need to supply a tax ID or invoice.
- **Delivered Duty Unpaid (DDU):** Destination customs bills duties, VAT/GST and fees on arrival; pay the local post or customs authority directly before the holding deadline or the parcel may be returned or abandoned. Passport cannot process customs payments on customs' behalf.

Orders entering the EU from outside the EU carry import VAT, the temporary €3 EU customs duty per line item (orders up to €150, since 1 July 2026) and the €2 EU handling fee per line item (since 1 November 2026); with DDP they were included in what you paid at checkout. The €3 duty applies until 1 July 2028. See [parcels held at customs](guide:customs).

**Address changes.** Passport cannot edit addresses once a parcel enters its network (customs filings and routing are locked). Before any scan, ask the merchant; once with the local carrier, only the recipient can request a redirect directly with that carrier (fees may apply).

## Passport package delayed, missed, returned or marked delivered

- **Quiet 5+ business days or likely lost:** Check your email and [Passport's service alerts](https://passportglobal.com/service-alerts/). Passport's [lost-package guide](https://help.passportglobal.com/hc/en-us/articles/54795209149459-What-happens-if-my-package-is-lost) says to contact Passport if your estimate has passed or **5+ business days** pass without a scan. After **2 weeks or more** with no activity, Passport may deem it likely lost and direct you to the merchant for a refund or replacement. See [why tracking stops updating](guide:tracking-not-updating) and [lost parcels](guide:lost-parcel).
- **Attempted delivery or pickup:** Open the local carrier link in **"Your Local Delivery"** for pickup location, hours, deadlines or redelivery; bring your tracking number and valid photo ID. See [missed deliveries](guide:missed-delivery).
- **Marked `Delivered` but missing:** Check around entrances, mailrooms and neighbors, check any proof-of-delivery link on Passport's page, and contact the local carrier. Passport's [missing-delivery guide](https://help.passportglobal.com/hc/en-us/articles/46484769676307-Why-does-my-tracking-page-say-delivered-but-I-haven-t-received-my-package) advises asking the merchant for a reshipment, refund or credit once **2+ business days** have passed (Passport cannot issue refunds). See [delivered but not received](guide:delivered-not-received).
- **Returned to Sender (RTS):** Per Passport's [RTS guide](https://help.passportglobal.com/hc/en-us/articles/18283074045075-What-do-I-do-if-my-package-has-been-marked-Returned-to-Sender), **DDP** parcels marked RTS are rarely returned physically to the merchant and may go to a carrier partner or an abandonment facility instead; **DDU** postal returns travel outside Passport's tracking and can take **3 to 6 months**. Contact the merchant about order resolution. See [returned to sender](guide:returned-to-sender) and [damaged parcels](guide:damaged-parcel).

## Passport customer service

Passport helps with tracking and DDP customs inquiries; the **merchant** handles refunds, reshipments and cancellations; the **local carrier** handles final delivery and DDU payments. On 8 December 2026, Passport's [support guide](https://help.passportglobal.com/hc/en-us/articles/46514085710355-How-do-I-contact-Passport-for-international-shipping-support) listed:

- **Live chat:** Bottom-right button on your tracking page or [help.passportglobal.com](https://help.passportglobal.com/hc/en-us) (24/7 AI assistant handing off to live agents)
- **Email:** `help@passportglobal.com` (typical reply within **8 business hours**)
- **Phone:** None (Passport explicitly offers no phone support)
- **Hours (EST, UTC-5):** Mon–Fri `1:00 AM–8:00 PM`; Sat–Sun `1:00 AM–12:01 PM`

Keep your `PG` tracking ID and order number ready.

## Tracking a Passport parcel with Peek

[Peek](/) recognises `PG` + 10/11 digits + 2 letters (`PG4829173605US`, `PG48291736051CA`, invented) and `track.passportglobal.com` / `track.passportshipping.com` / `passportglobal.com/PG…` links straight away (or pick Passport via "Change" / "Change carrier", searching `Passport Shipping` or `Passport Global`).

Peek keeps the status, history, scan locations, delivery window, delivery time, destination country, and the **delivering local carrier and its number**. It skips estimated milestone rows and leaves out contact details and proof-of-delivery links. Passport's page also gives your address: Peek keeps it for you alone, to show on your map how far the parcel still has to go to your town, and never shows it on a shared link. When Passport names a local carrier Peek knows, the parcel card says "Delivery with <Carrier>", lists that carrier's number after the `PG` ID, and Peek asks that carrier too. While that carrier has only the parcel's announcement, with no scan of its own, the card says "Announced to <Carrier>, not received yet" instead. Once the local carrier has a scan at least as recent as Passport's newest, Peek follows the parcel there and keeps Passport's history. If your account also follows the local number as a parcel of its own, Peek merges the two once that carrier has scanned it.

While you have the parcel open, or on its delivery day with notifications on, Peek checks up to every 10 minutes, and up to every 2 minutes from 6 a.m. local time on the day the parcel goes out for delivery. Otherwise, and after two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), it checks hourly, and every 6 hours after seven days without news at "Label created". Once Peek follows the parcel with the local carrier, it keeps that carrier's pace. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. Pre-shipment labels show "The sender hasn’t handed it to Passport yet." a day after the label; until Passport lists the number, "Waiting for Passport"; after two days with the number still unknown, it says so and adds that a parcel from abroad can take days to show up. In a Peek account, the number is then checked again 3 and 7 days after it was added; checks stop after 14 days unless you refresh the parcel or open its link. Four days without a new scan at "Received by carrier" or "In transit" show "Parcels often go quiet on long flights, at customs or over a weekend." and "Get help from Passport" (or from the local carrier once Peek follows the parcel there); three quiet weeks show "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." Times convert to your time zone ("Times are in your time zone: …"), with "Every scan", "Important steps" or "Delivery only" alerts. Peek monitors tracking only and cannot contact Passport, customs or the merchant for you.

## Questions about Passport tracking

### Is Passport Shipping legit?

Yes. Passport Global Inc. has shipped for brands since 2017 and lists more than 1,200 brands and 220 markets on its About page. Its [home page](https://passportglobal.com/) notes it was acquired by Global-e in July 2026 while continuing to operate independently with its own platform, carrier network and support team.

### How long does Passport Shipping take?

Most international parcels arrive **6 to 12 business days** after reaching a Passport origin facility, depending on the destination and shipping service.

### Why does Passport say `Passport does not have the package yet`?

The merchant created the label, but the parcel has not been scanned at Passport's origin processing center yet. Allow a few business days, then check with the merchant.

### Who delivers Passport packages in Canada, the UK or Australia?

Depending on route, Passport hands off locally to carriers such as [Canada Post](carrier:canada-post), [Intelcom / Dragonfly](carrier:intelcom), [UniUni](carrier:uniuni) or FleetOptics in Canada, [Evri](carrier:evri) in the UK, or [Australia Post](carrier:australia-post) in Australia. Check "Delivery with <Carrier>" in Peek or **"Your Local Delivery"** on Passport's tracking page for your exact carrier and domestic number.

:::sources
- [Passport: Home](https://passportglobal.com/) – Passport Global Inc., 200+ countries, July 2026 Global-e acquisition, EU €3 duty and €2 handling fee notes
- [Passport: About](https://passportglobal.com/company/) – since 2017, 1,200+ brands, 220 markets
- [Passport: Shipment Tracking](https://passportglobal.com/track/) – 1–3 business days for ID, not-found causes, 6–12 business day transit, 2–3 day scan cadence, DDP vs DDU, `help@passportglobal.com`
- [Passport: Service Alerts](https://passportglobal.com/service-alerts/) – regional shipping advisories
- [Passport Help Center: Understanding your Passport tracking statuses](https://help.passportglobal.com/hc/en-us/articles/57142166005779-Understanding-your-Passport-tracking-statuses) – tracking stages, customs updates, proof-of-delivery links
- [Passport Help Center: A delivery was attempted or my order is ready for pickup](https://help.passportglobal.com/hc/en-us/articles/54831383393939-A-delivery-was-attempted-or-my-order-is-ready-for-pickup-what-should-I-do) – Your Local Delivery, contacting local carrier, pickup ID
- [Passport Help Center: Why does my tracking page say delivered but I haven't received my package?](https://help.passportglobal.com/hc/en-us/articles/46484769676307-Why-does-my-tracking-page-say-delivered-but-I-haven-t-received-my-package) – Australia Post/Canada Post/EVRi examples, 2-business-day merchant contact rule
- [Passport Help Center: What happens if my package is lost?](https://help.passportglobal.com/hc/en-us/articles/54795209149459-What-happens-if-my-package-is-lost) – 5+ business days check, 2-week likely-lost rule
- [Passport Help Center: What do I do if my package has been marked "Returned to Sender"?](https://help.passportglobal.com/hc/en-us/articles/18283074045075-What-do-I-do-if-my-package-has-been-marked-Returned-to-Sender) – DDP abandonment vs DDU 3–6 month postal return
- [Passport Help Center: What do I do if my package is stuck in customs?](https://help.passportglobal.com/hc/en-us/articles/18282350759315-What-do-I-do-if-my-package-is-stuck-in-customs) – DDP vs DDU clearance rules, documents, holding deadlines
- [Passport Help Center: Can I update or change my delivery address?](https://help.passportglobal.com/hc/en-us/articles/46522671505939-Can-I-update-or-change-my-delivery-address) – no in-transit edits by Passport, local carrier redirect
- [Passport Help Center: How do I contact Passport for international shipping support?](https://help.passportglobal.com/hc/en-us/articles/46514085710355-How-do-I-contact-Passport-for-international-shipping-support) – live chat, `help@passportglobal.com` (8-business-hour reply), no phone support, EST hours
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 customs duty per item (≤ €150, since 1 July 2026) and €2 EU handling fee (since 1 November 2026)
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `PG` + 10/11 digits + 2 letters detection, aliases, link rules, America/New_York clock, 34 live English status wordings (Parcel Right, UniUni, Intelcom, FleetOptics relays), handoff and kept/omitted fields
:::
