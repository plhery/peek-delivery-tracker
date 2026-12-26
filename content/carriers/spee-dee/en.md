---
title: Spee-Dee Delivery tracking — SP numbers, states & help
description: Track Spee-Dee Delivery Service packages across the US Midwest. Check 18- and 20-char SP barcodes, reused barcode handling, service area, and 800-862-5578.
slug: spee-dee-tracking
published: 2026-11-23
updated: 2026-12-26
---

Spee-Dee Delivery (*Spee-Dee Delivery Service, Inc.*) is a second-generation family-owned delivery company that Don Weeres founded in 1978 as an on-call delivery service. It calls itself the undisputed leader in final mile delivery across the Midwest, with a next-day network, and also offers LTL freight, warehousing, walk-in shipping locations and EZR Returns ([speedeedelivery.com](https://speedeedelivery.com/)).

You can track a shipment on [Spee-Dee's Track a Shipment page](https://speedeedelivery.com/track-a-shipment/) or paste your `SP` barcode into the box above.

## Spee-Dee tracking number formats

Peek knows Spee-Dee's barcodes as `SP` followed by 16 or 18 digits:

| Format (invented) | What it is |
| --- | --- |
| `SP4829173605148291` | `SP` + 16 digits (18 characters total) — standard Spee-Dee barcode; note that Spee-Dee recycles 16-digit serials over time. |
| `SP482917360514829173` | `SP` + 18 digits (20 characters total) — longer Spee-Dee barcode format. |

Both `SP` formats identify Spee-Dee with high confidence and do not collide with national US carriers such as [UPS](carrier:ups), [FedEx](carrier:fedex), or [USPS](carrier:usps). If you have a link from `speedeedelivery.com/...?tracking=...`, Peek extracts the `SP` number directly. For other US regional and national formats, see the [tracking number formats guide](guide:tracking-number-formats).

## Spee-Dee service area across the Midwest

According to [Spee-Dee's Service Area Maps](https://speedeedelivery.com/services/service-area-maps/), Spee-Dee provides regular ground delivery to **all** of six Midwest states and select cities and ZIP Codes in four neighbouring states:

- **Full-state coverage:** Illinois, Iowa, Minnesota, North Dakota, South Dakota, and Wisconsin.
- **Select cities and ZIP Codes:** Kansas (including expanded ZIPs `660` and `666`), Michigan, Missouri (including expanded ZIPs `634–635`, `644–646`, and `650–653`), and Nebraska.

For transit times, the Service Area Maps page shows a Days in Transit map for each shipping ZIP Code, and its Zip Transit File gives the transit times for every ZIP Code Spee-Dee serves.

## What Spee-Dee tracking statuses mean

Spee-Dee's package progress table lists three columns — `Date / Time`, `Location`, and `Activity` — newest first, alongside a top summary block showing `Status:`, `Delivered on:`, `Signed by:`, and `Delivered to:` once completed.

| Spee-Dee activity | What it means |
| --- | --- |
| `ARRIVAL SCAN` | Scanned into a Spee-Dee terminal or sorting hub along the Midwest ground network. |
| `OUT FOR DELIVERY` *(often followed by a route number in parentheses)* | Loaded onto a local Spee-Dee delivery truck for doorstep or business delivery today. |
| `Delivered` | Completed delivery; the summary on Spee-Dee's own page also records the delivery time, delivery address, and recipient signature when collected. |
| `No packages were found matching the barcode supplied.` | The barcode has not been scanned into Spee-Dee's system yet or contains a typo. |

### Reused 16-digit barcodes

Spee-Dee reuses older 16-digit `SP` barcodes on new shipments. On Spee-Dee's raw progress page, rows from a previously delivered parcel can still appear underneath your current package's scans. When you check a reused barcode on Spee-Dee's site, look at the dates at the top of the table and stop reading once you hit an earlier `Delivered` scan from a previous shipment.

## Delays, missing scans, and claims

A few points help when the tracking looks wrong:

- **No scans yet:** if Spee-Dee's page returns `No packages were found matching the barcode supplied.`, Spee-Dee hasn't scanned the parcel yet or the barcode has a typo. Check the barcode, then ask the seller whether the parcel has been handed to Spee-Dee, or see [when tracking stops updating](guide:tracking-not-updating).
- **Rate limits on frequent refreshes:** Spee-Dee's tracking host limits searches per minute and returns HTTP 503 temporarily if queried repeatedly in quick succession. Waiting a minute or letting Peek check automatically avoids hitting that limit.
- **Non-delivery or damage claims:** Spee-Dee's [Customer Service form](https://speedeedelivery.com/customer-service/) includes dedicated **Claims – Non-Delivery** and **Claims – Damage** request types, and asks you to include the **full delivery address** when submitting a tracking inquiry. See the [delivered not received guide](guide:delivered-not-received) if a package shows delivered without arriving.

## Tracking Spee-Dee with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick Spee-Dee.

## Contacting Spee-Dee Delivery

Spee-Dee notes on its [Customer Service page](https://speedeedelivery.com/customer-service/) that phone callers speak directly to a person rather than an automated phone tree:

- **Toll-free customer service:** `800-862-5578`
- **Local phone:** `320-251-6697`
- **Fax:** `320-251-1846` (LTL fax: `320-240-7995`)
- **Online contact & claims form:** [Spee-Dee Customer Service](https://speedeedelivery.com/customer-service/) (include your `SP` barcode and full delivery address for tracking questions)
- **Physical address:** Spee-Dee Delivery Service Inc., 4101 Clearwater Road, St. Cloud, MN 56301
- **Mailing address:** P.O. Box 1417, St. Cloud, MN 56302
- **Company overview & tracking:** [About Spee-Dee](https://speedeedelivery.com/about-us/) and [Track a Shipment](https://speedeedelivery.com/track-a-shipment/)

:::sources
- [Spee-Dee Delivery](https://speedeedelivery.com/)
- [Spee-Dee — About Us](https://speedeedelivery.com/about-us/)
- [Spee-Dee — Track a Shipment](https://speedeedelivery.com/track-a-shipment/)
- [Spee-Dee — Service Area Maps](https://speedeedelivery.com/services/service-area-maps/)
- [Spee-Dee — Customer Service](https://speedeedelivery.com/customer-service/)
- [universal-parcel-scraper Spee-Dee adapter](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/spee-dee)
:::
