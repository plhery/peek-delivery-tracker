---
title: ShipEntegra tracking: 1SE numbers, statuses and contact
description: Track a ShipEntegra parcel from Turkey with a 1SE number: status meanings, customs clearance, last-mile handoff to DHL, FedEx, UPS or USPS, and contact info.
slug: shipentegra-tracking
published: 2026-11-28
updated: 2026-12-15
---

Track a ShipEntegra parcel from Turkey by pasting its `1SE` tracking number into the box above. ShipEntegra is a Turkish e-export software and logistics provider operating 12 operation and transfer centres in Turkey and the United States and shipping e-commerce orders to more than 220 countries for sellers on Amazon, Etsy, eBay, Shopify, Walmart, Temu and other marketplaces. You can check a shipment on [track.shipentegra.com](https://track.shipentegra.com/) or track it in Peek to follow Turkish export handling and, when ShipEntegra hands the parcel to a partner Peek recognises, follow the destination courier too.

## ShipEntegra tracking number: what it looks like

ShipEntegra tracking numbers start with `1SE` followed by nine digits (12 characters in total), or as the same nine digits without `1SE`. With invented digits:

| Number | What it is |
| --- | --- |
| `1SE482917360` | `1SE` followed by nine digits: ShipEntegra's standard tracking format. Peek recognises it by shape alone and asks ShipEntegra directly. |
| `584291736` | Bare nine digits starting with `58` or `59`: TNT, Jadlog, DPD Ireland, Nationex and others use nine-digit numbers too. This shape only suggests ShipEntegra: from Turkey Peek asks ShipEntegra straight away, beside the other carriers the number fits; elsewhere only once those carriers and the tracking services have missed it. |
| `482917360` | Bare nine digits not starting with `58` or `59`: ShipEntegra's own tracker accepts any nine digits, but Peek does not suggest ShipEntegra for them automatically — add the `1SE` prefix or pick ShipEntegra manually. |
| `1SE4829173605` | `1SE` followed by ten digits: one digit too long for a ShipEntegra number. Check the seller's email for an extra digit. |

Spaces, dashes and lower case don't matter when you paste the number into Peek.

**Where to find it.** The Turkish merchant or marketplace dispatch email sends the `1SE` code once the label is created in ShipEntegra's platform. Once the parcel is handed over to a last-mile partner, you may also see a partner tracking number from [DHL Express](carrier:dhl-express), [DHL eCommerce](carrier:dhl-ecommerce), [FedEx](carrier:fedex), [TNT](carrier:tnt), [UPS](carrier:ups) or [USPS](carrier:usps). If you don't have a number yet, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## ShipEntegra tracking statuses explained

ShipEntegra's tracker returns English scan descriptions covering acceptance in Turkey, export clearance, international flight transit, import clearance and final delivery. Peek maps each line to a standard stage:

| ShipEntegra shows | What it means for you | Peek shows |
| --- | --- | --- |
| `ShipEntegra Currently Awaiting Shipment and Tracking Will Be Updated When Received` | Electronic label created; ShipEntegra has not physically scanned the parcel yet. | "Label created" |
| `Package Received at ShipEntegra Distribution Center` | Physical parcel received at a ShipEntegra operation centre. | "Received by carrier" |
| `PROCESSING` | ShipEntegra made the onward carrier's label at its distribution centre. | "In transit" |
| `Shipment is accepted. TR custom not cleared.` | Accepted for export; Turkish export customs clearance has not finished yet. | "In transit" |
| `Shipment customs clearance is started.` | Export customs processing has started in Turkey. | "At customs" |
| `Shipment manifested` | Listed on an outbound export manifest. | "In transit" |
| `Shipment customs clearance is completed. Waiting for flight.` | Export customs cleared; parcel is waiting for air departure. | "In transit" |
| `Flight departed` | Air shipment has left Turkey. | "In transit" |
| `Shipment arrived to destination facility.` | Reached the destination gateway or partner hub. | "In transit" |
| `Handover to Customs Broker` / `Import custom is started.` / `Waiting for customs clearence.` | Undergoing destination import customs processing (ShipEntegra writes `clearence` with an `e`). | "At customs" |
| `Import custom is completed.` | Cleared import customs in the destination country. | "In transit" |
| `Package is sorted, waiting for delivery.` / `Package is arrived post office/facility.` / `Package is in transit.` / `Received into final destination country` / `Customs cleared and lodged with local Post` / `Arrival at delivery office` | Moving through the destination partner or local postal network toward your address. | "In transit" |
| `Package is out for delivery.` / `Order out for delivery` | With the local delivery driver for final drop-off. | "Out for delivery" |
| `Delivery was attempted, but was unsuccessful.` / `Delivery attempt` | A delivery attempt failed; wait for a reattempt or local pickup instructions. | "Delivery attempted" |
| `Package has been delivered.` | Delivered to the recipient or designated address. | "Delivered" |

Some partner legs also post Spanish scans (such as `Recolección planeada`, `Recolección realizada a …` and `Recibida en sucursal de …`), which Peek maps to "Label created", "Received by carrier" and "In transit". When ShipEntegra's record carries a top-level summary status of `DELIVERED`, `SHIPMENT EXCEPTION` or `RETURNED`, Peek uses it to set "Delivered", "Needs attention" or "Returned to sender" even if an individual scan wording varies; its other summary statuses (`PENDING`, `PICKED UP`, `IN TRANSIT`, `UNDELIVERED`) fill in only when Peek can place no scan in a stage.

**Times.** ShipEntegra gives scan times without a time zone. From `Received into final destination country` onward, when the destination country keeps a single time zone, Peek dates those scans in that country's time zone and converts them to your device's clock; earlier rows (and every row for a destination with several time zones) are read on Turkey time. On peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and the zone's name.

## Network, last-mile handoff and customs

According to ShipEntegra's [English homepage](https://www.shipentegra.com/en), [About Us](https://www.shipentegra.com/en/about-us), [e-commerce logistics](https://www.shipentegra.com/en/ecommerce-logistics) and [IOSS](https://www.shipentegra.com/en/ioss-service) pages:

- **12 transfer and operation centres:** ShipEntegra operates centres in Turkey (Istanbul Europe HQ in Esenler, Istanbul Anatolia, Ankara, Izmir, Bursa, Antalya, two locations in Kayseri, Konya, Denizli and Eskişehir) plus a US warehouse in Northvale, New Jersey, alongside global offices in Florida, California, Texas, London, Warsaw and Sofia.
- **Last-mile delivery partners:** Depending on the destination and service chosen by the seller, ShipEntegra hands parcels over to international and local carriers. Peek reads ShipEntegra's handoff details and follows the destination leg when ShipEntegra names [DHL Express](carrier:dhl-express), [DHL eCommerce](carrier:dhl-ecommerce), [FedEx](carrier:fedex), [TNT](carrier:tnt), [UPS](carrier:ups) or [USPS](carrier:usps) under a tracking number that matches that carrier's rules (stripping USPS's leading routing-barcode ZIP prefix automatically).
- **Customs and EU IOSS:** ShipEntegra offers an Import One-Stop Shop (IOSS) intermediary service so Turkish sellers shipping EU orders valued up to €150 can collect VAT at checkout. Whether duties, VAT or handling fees are prepaid or collected on delivery depends on the seller's shipping terms — see [parcels held at customs](guide:customs) for current import rules, including EU handling charges.
- **Volumetric weight:** ShipEntegra calculates dimensional weight as `Length × Width × Height / 5000` (cm).

## ShipEntegra parcel stuck, delayed or missing

- **Not found (`No Post Found`).** ShipEntegra has no order data for this `1SE` number yet: check that there are exactly nine digits after `1SE` and ask the seller to confirm the number.
- **Stuck on `ShipEntegra Currently Awaiting Shipment and Tracking Will Be Updated When Received`.** Only the label has been created; ask the seller when the parcel will reach ShipEntegra's distribution centre.
- **No updates after `Flight departed` or during customs.** International air transit and import customs clearance often produce several quiet days before the destination partner scans the parcel. See [why tracking stops updating](guide:tracking-not-updating).
- **Marked delivered, damaged or returned.** Check whether a last-mile partner (such as UPS, FedEx, DHL or USPS) took over delivery and verify any safe place or signer details. For online marketplace orders (Etsy, Amazon, eBay, Shopify), contact the seller to open a claim or refund. See [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel), [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## ShipEntegra contact number and customer service

As read on shipentegra.com and track.shipentegra.com on 15 December 2026, ShipEntegra's [English contact](https://www.shipentegra.com/en/contact), [Turkish contact](https://www.shipentegra.com/iletisim) and [tracking](https://track.shipentegra.com/) pages list:

- **Phone (Turkey):** 0 850 550 5859 (also written 0 (850) 550 58 59 on the contact page).
- **Email:** takip@shipentegra.com (tracking enquiries, also shown on track.shipentegra.com), info@shipentegra.com and marketing@shipentegra.com.
- **Working hours:** Monday to Friday 09:00–18:00; Saturday 09:00–14:00 (package acceptance and transfer only); Sunday closed.
- **Online contact forms:** [shipentegra.com/en/contact](https://www.shipentegra.com/en/contact) (English) and [shipentegra.com/iletisim](https://www.shipentegra.com/iletisim) (Turkish).
- **Official tracker:** [track.shipentegra.com](https://track.shipentegra.com/).
- **Headquarters:** Oruçreis Mah. Tekstilkent A18 Blk DK:14, 34235 Esenler, Istanbul, Turkey (US warehouse: 206 Pegasus Ave, Northvale, NJ 07647).

If you bought from a Turkish store or Etsy/Amazon seller, contact the seller first — ShipEntegra's shipping account belongs to the merchant.

## Track a ShipEntegra parcel with Peek

- **A `1SE` tracking number:** Paste your 12-character number (for example `1SE482917360`, invented) into [Peek](/). Peek recognises ShipEntegra at once by shape alone — without checking tracking services — and queries ShipEntegra directly.
- **A ShipEntegra tracking link:** Pasting a track.shipentegra.com/?trackno=… link (including language paths such as /en/track?trackno=…) selects ShipEntegra straight away.
- **A bare 9-digit number:** Nine digits starting with `58` or `59` (such as `584291736`, invented) only suggest ShipEntegra, as other carriers such as TNT and Jadlog use nine digits too (from Turkey Peek asks ShipEntegra straight away; elsewhere only once the other carriers and the tracking services have missed it); for any other 9-digit ShipEntegra number, add the `1SE` prefix or tap "Change" (or "Change carrier") and choose ShipEntegra manually.

Peek queries ShipEntegra's tracker directly and shows the stage ("Label created", "Received by carrier", "In transit", "At customs", "Out for delivery", "Delivery attempted", "Delivered", "Needs attention", "Returned to sender"), scan history (in English, apart from some partners' Spanish scans), the destination country and last-mile handoff ("Delivery with …" or "Announced to …, not received yet") when ShipEntegra passes the parcel to DHL Express, DHL eCommerce, FedEx, TNT, UPS or USPS under a tracking number that matches that carrier's rules. Peek strips any embedded phone numbers from scan text and shows no expected delivery date because ShipEntegra's tracker provides none. Once ShipEntegra's own tracker answers, "Open the ShipEntegra website" under the number opens the track.shipentegra.com link you added the parcel from when there is one, or track.shipentegra.com/?trackno=… otherwise; while only a tracking service has answered, the link opens that service's site (such as "Open the 17TRACK website").

While ShipEntegra has no scans for your number yet, Peek shows "Waiting for ShipEntegra" and keeps checking; after two days not found, Peek shows "Check the tracking number" ("After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel."). As long as ShipEntegra's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open, or on its delivery day with notifications on, and hourly otherwise. On the day ShipEntegra says the parcel is out for delivery, those checks come up to every 2 minutes from 6 a.m. on the destination's clock (when dated there, or Turkey time otherwise). That 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. After 12 hours at "Label created" or "Received by carrier", or after two days without news, Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". Through tracking services alone, Peek checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the day it is out for delivery while you have it open or notifications are on. When notifications are off and nobody has opened Peek or its link for an hour, Peek checks every 6 hours, even out for delivery. Once another carrier takes over delivery (such as USPS, which caps checks at every 30 minutes), Peek follows that carrier's pace and limits instead, and "Get help from …" switches to that carrier's help page if it has one.

After four days without a new scan on "Label created", "Received by carrier" or "In transit" (not "At customs"), Peek flags the date — such as "No tracking update since Mon 12 Oct". On "Received by carrier" or "In transit", Peek also shows "Parcels often go quiet on long flights, at customs or over a weekend." (after three weeks, "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.") and "Get help from ShipEntegra" linking to ShipEntegra's Turkish contact page. On "Label created", neither quiet note nor help link appears: after 24 hours, Peek says "The sender hasn’t handed it to ShipEntegra yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek tracks status only and cannot change delivery details or contact ShipEntegra on your behalf.

## Questions about ShipEntegra tracking

### What is ShipEntegra?

ShipEntegra is a Turkish e-export logistics and software company operating 12 transfer and operation centres across Turkey and the US and shipping orders from online marketplaces (such as Etsy, Amazon, eBay and Shopify) to over 220 countries.

### Why does my tracking number start with `1SE`?

`1SE` followed by nine digits is ShipEntegra's own shipment identifier. Even after ShipEntegra hands the parcel to an international or local courier, the `1SE` number continues to show updates and reveals the last-mile partner tracking number once assigned.

### Who delivers a ShipEntegra parcel in my country?

ShipEntegra exports parcels from Turkey and hands them off to international and postal partners — including DHL Express, DHL eCommerce, FedEx, TNT, UPS and USPS. Peek follows the linked partner number automatically when ShipEntegra names one of those six carriers with a tracking number that fits its rules.

### Why is my ShipEntegra parcel showing `TR custom not cleared`?

`Shipment is accepted. TR custom not cleared.` is an export-side status in Turkey before outbound customs clearance finishes. It is normally followed by `Shipment customs clearance is started.`, `Shipment customs clearance is completed. Waiting for flight.` and `Flight departed`.

### How do I contact ShipEntegra?

Call 0 850 550 5859 in Turkey (Mon–Fri 09:00–18:00; Sat 09:00–14:00 for parcel acceptance and transfer), email takip@shipentegra.com or info@shipentegra.com, or submit the contact form at [shipentegra.com/en/contact](https://www.shipentegra.com/en/contact). For marketplace purchases, contact the seller first.

:::sources
- [ShipEntegra: Home (EN)](https://www.shipentegra.com/en) – Turkish e-export platform, marketplace integrations (Amazon, Etsy, eBay, Shopify, Walmart, Temu), shipping to 220+ countries, 12 centres
- [ShipEntegra: About Us](https://www.shipentegra.com/en/about-us) – marketplace integrations, global express partners (UPS, FedEx, TNT, DHL), global office locations
- [ShipEntegra: E-Commerce Logistics](https://www.shipentegra.com/en/ecommerce-logistics) – volumetric weight formula (`L × W × H / 5000`), export services
- [ShipEntegra: IOSS](https://www.shipentegra.com/en/ioss-service) – EU IOSS VAT intermediary service for orders up to €150
- [ShipEntegra: Contact (EN)](https://www.shipentegra.com/en/contact) – phone 0 850 550 5859 (0 (850) 550 58 59), emails (info@shipentegra.com, takip@shipentegra.com, marketing@shipentegra.com), working hours, 12 centres (11 in Turkey + Northvale NJ warehouse), online contact form
- [ShipEntegra: İletişim (TR)](https://www.shipentegra.com/iletisim) – Turkish contact page, phone, emails, hours and form
- [ShipEntegra: Track Your Package](https://track.shipentegra.com/) – public tracking page and tracking email takip@shipentegra.com
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^1SE\d{9}$` high-confidence and `^5[89]\d{7}$` low-confidence detection rules, `track.shipentegra.com` link rule, English and Spanish partner scan wordings, summary statuses (`DELIVERED`, `SHIPMENT EXCEPTION`, `RETURNED`, `NOTFOUND`, plus fallback summaries), 6-carrier handoff (`dhl-express`, `dhl-ecommerce`, `fedex`, `tnt`, `ups`, `usps`), USPS barcode prefix stripping, phone redaction and destination-clock dating
:::
