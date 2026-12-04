---
title: OMGO Express tracking: OMGO numbers, statuses and help
description: Track an OMGO Express cross-border shipment from China: OMGO 17-character number format, English status meanings, customs handover and support@omgoexpress.com.
slug: omgo-tracking
published: 2026-11-28
updated: 2026-11-28
---

Track an **OMGO Express** (`OMGO`) cross-border shipment from China by pasting its 17-character `OMGO` tracking number into the box above. OMGO Express (`omgoexpress.cn`) operates an international parcel tracking and cross-border shipping network from China working with global logistics and last-mile partners (including YunExpress, SunYou, Yanwen, SFC, CNE, 4PX, China Post, FedEx, Wanb Express, HuaHan Logistics, USPS and Cainiao). You can check a shipment on [omgoexpress.cn/track-package/](https://omgoexpress.cn/track-package/) or track it in Peek with direct automatic updates.

## OMGO Express tracking number: what it looks like

OMGO Express tracking numbers start with `OMGO` followed by 13 digits (17 characters total). With invented digits:

| Number | What it is |
| --- | --- |
| `OMGO4829173605142` | `OMGO` followed by 13 digits (17 characters total): OMGO Express's standard format. Peek detects OMGO straight away. |
| `OMGO482917360514` | Only 12 digits after `OMGO`: one digit short of OMGO's 17-character format. Check your order email for a missing digit. |

Spaces, dashes and lower case don't matter when you paste the number into Peek.

**Where to find it.** The online merchant or cross-border fulfilment warehouse sends the `OMGO…` number in your dispatch email or order details page once the label is created. If you don't have a number yet, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## OMGO Express tracking statuses explained

OMGO Express publishes English scan descriptions covering label creation, pickup in China, export customs release, port departure and arrival, destination customs clearance and local carrier handover. Peek queries OMGO directly and maps each scan to a standard stage:

| OMGO Express shows | What it means for you | Peek shows |
| --- | --- | --- |
| `Shipment information received` / `shipping label created` | Electronic shipping details received and label created; OMGO has not scanned the physical parcel yet. | "Label created" |
| `Pickup Scan` | Physical parcel picked up from the shipper or warehouse. | "Received by carrier" |
| `Processing information input` / `Tendered for Delivery` | Processed after pickup and handed over for export dispatch (note: `Tendered for Delivery` on OMGO occurs before international export, not final doorstep delivery). | "In transit" |
| `Port of departure - Received by carrier` / `International shipment release - Export` / `Arrived at domestic terminal station` / `Port of departure - Departure` | Export customs cleared and departed from the origin port in China. | "In transit" |
| `Cleared Customs` / `Port of destination - Arrival` | Arrived at the destination port and cleared import customs. | "In transit" |
| `Scanned arrived at FB Canada` / `Batch delivery to carrier` / `Received from Prior Carrier` / `Arrived at Terminal Location` / `Loaded on Truck` | Handed over in bulk to the destination partner network and moving through local terminals. | "In transit" |
| `Completed Unloading at Delivery Location` | Unloaded at a local delivery facility or hub (this does not yet confirm handover to you). | "In transit" |

Other final-mile delivery or delivery-attempt wordings returned by destination partners are classified automatically to "Out for delivery", "Delivery attempted" or "Delivered".

**Times and order.** OMGO Express returns scans in newest-first order with destination country where available. Because cross-border scans span multiple countries without always carrying UTC offsets, Peek preserves OMGO's feed order and keeps explicit offsets where given and local wall-clock times otherwise.

## Cross-border tracking, partner networks and delivery notes

According to OMGO Express's [homepage](https://omgoexpress.cn/), [Terms of Service](https://omgoexpress.cn/terms-of-service/) and [Privacy Policy](https://omgoexpress.cn/privacy-policy/):

- **Multi-partner cross-border network:** OMGO Express connects cross-border shipments from China with international logistics and postal partners — its homepage lists tracking links for [YunExpress](carrier:yunexpress), [SunYou](carrier:sunyou), [Yanwen](carrier:yanwen), [SFC](carrier:sfc), [CNE](carrier:cne), [4PX](carrier:4px), [China Post](carrier:china-post), [FedEx](carrier:fedex), [Wanb Express](carrier:wanbexpress), [HuaHan Logistics](carrier:huahan), [USPS](carrier:usps) and [Cainiao](carrier:cainiao).
- **Reference estimates & external factors:** OMGO's Terms of Service note that transit estimates are for reference only and actual delivery times vary with customs inspections, weather, public holidays, carrier delays and incorrect or incomplete shipping information. See [parcels held at customs](guide:customs) and [tracking a parcel from China](guide:tracking-from-china).

## OMGO Express parcel not found, stuck or missing

- **Not found (`Tracking Code not Found.`).** OMGO has no record for that tracking code yet. Verify all 13 digits after `OMGO` with the seller, or check again later.
- **Stuck on `Tendered for Delivery` or `Port of departure - Departure`.** `Tendered for Delivery` is an export-side handover scan before international transit, not a missed doorstep delivery. Allow several days for air/sea transit and destination customs clearance before `Port of destination - Arrival` or `Cleared Customs` posts. See [why tracking stops updating](guide:tracking-not-updating).
- **Unloaded at delivery location, delayed, damaged or missing.** `Completed Unloading at Delivery Location` means the batch was unloaded at a hub, not delivered to your door. For retail purchases that go quiet, arrive damaged or go missing, contact the seller first and see [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel), [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## OMGO Express contact and customer service

As read on 28 November 2026, OMGO Express's [Terms of Service](https://omgoexpress.cn/terms-of-service/), [Privacy Policy](https://omgoexpress.cn/privacy-policy/) and [homepage](https://omgoexpress.cn/) list:

- **Support email:** `support@omgoexpress.com` (listed in OMGO Express's Terms of Service and Privacy Policy; the website footer on `omgoexpress.cn` links `support@omgoexpress.cn`).
- **Official tracker:** [omgoexpress.cn/track-package/](https://omgoexpress.cn/track-package/) (supports entering multiple tracking numbers separated by Enter).

For online orders, contact the store you purchased from first — OMGO's Terms direct shipment disputes, losses and delays to the relevant carrier or OMGO's support team.

## Track an OMGO Express parcel with Peek

Paste your 17-character `OMGO` tracking number (for example `OMGO4829173605142`, invented) into [Peek](/). Peek shows "Detected carrier" for OMGO straight away and queries `omgoexpress.cn` directly.

Peek displays the current stage ("Label created", "Received by carrier", "In transit", "At customs", "Out for delivery", "Delivered", etc.), up to 100 scan events in OMGO's newest-first order and the destination country where returned — omitting internal invoice references. OMGO provides no expected delivery date. Tap "Open the OMGO website" to open `omgoexpress.cn/track-package/`.

While OMGO has no scans for your number yet, Peek shows "Waiting for OMGO" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (every 2 minutes when out for delivery today from 06:00 on the carrier's clock, while OMGO's own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A parcel still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to OMGO yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and cannot redirect parcels or resolve seller disputes.

## Questions about OMGO Express tracking

### What is OMGO Express?

OMGO Express (`omgoexpress.cn`) is a cross-border parcel shipping and tracking service from China working with international logistics and postal partners for worldwide e-commerce deliveries.

### What does `Tendered for Delivery` mean on OMGO Express tracking?

On OMGO Express timelines, `Tendered for Delivery` appears after pickup in China and before export departure — it means the parcel was tendered to the export carrier, not that a local driver is delivering to your door today. Peek maps it to "In transit".

### What does `Completed Unloading at Delivery Location` mean?

It means the consolidated shipment was unloaded at a destination facility or delivery hub, not yet handed over to the recipient — Peek keeps it in "In transit" until final delivery is confirmed.

### Why does OMGO Express say `Tracking Code not Found.`?

OMGO Express has no shipment record under that code yet, or one of the 13 digits following `OMGO` was mistyped. Double-check all 17 characters with the seller, or check again later.

### How do I contact OMGO Express?

Email `support@omgoexpress.com` (listed in OMGO Express's Terms of Service and Privacy Policy) or check your parcel at [omgoexpress.cn/track-package/](https://omgoexpress.cn/track-package/). For online retail purchases, contact the merchant first.

:::sources
- [OMGO Express: Home & Tracker (EN / ZH)](https://omgoexpress.cn/) – OMGO Express cross-border tracking portal, batch multi-number tracking, partner links (YunExpress, SunYou, Yanwen, SFC, CNE, 4PX, China Post, FedEx, Wanb Express, HuaHan Logistics, USPS, Cainiao)
- [OMGO Express: Terms of Service & Privacy Policy](https://omgoexpress.cn/terms-of-service/) – shipment visibility service, reference-only transit estimates, external delay factors, `support@omgoexpress.com`
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^OMGO\d{13}$` high-confidence detection rule, direct AJAX tracking adapter on `omgoexpress.cn`, English status map (`Tendered for Delivery` and `Completed Unloading at Delivery Location` kept in `in_transit`), destination country & shipping method extraction, newest-first preservation
:::
