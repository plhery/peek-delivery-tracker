---
title: Hainan Airlines Cargo tracking: 880 AWB numbers & help
description: Track a Hainan Airlines Cargo (HNA Cargo) air freight shipment: 880 IATA air waybill format, Mod-7 check digit, Cargo-IMP scans, transfer services and phone.
slug: hainan-airlines-cargo-tracking
published: 2026-11-28
updated: 2026-11-28
---

Track a **Hainan Airlines Cargo** (`HNA Cargo` / 海航货运) air freight shipment by pasting its `880` IATA master air waybill (MAWB) number into the box above. Founded in July 2010 and part of the New HNA Aviation Group (joined Liaoning Fangda Group on 8 December 2021), Hainan Airlines Cargo operates the belly-hold cargo business of 11 New HNA airlines across more than 600 aircraft, nearly 2,000 domestic and international routes and over 300 cities worldwide from headquarters in Haikou and Beijing. You can check an air waybill at [hnacargo.com/Portal2/AwbSearch.aspx](https://www.hnacargo.com/Portal2/AwbSearch.aspx) or follow it in Peek with direct automatic updates.

## Hainan Airlines Cargo tracking number: what it looks like

Hainan Airlines air waybills use airline prefix **`880`** plus an **8-digit serial number** whose final digit is the IATA Mod-7 check digit (the remainder of the first seven digits divided by 7). Some freight forwarders also insert the 3-letter IATA origin airport code between `880` and the serial. With invented digits (`4829173 % 7 = 6`):

| Number | What it is |
| --- | --- |
| `880-48291736` | Standard Hainan Airlines AWB with hyphen (`880-` + 8 digits, valid check digit `6`; optional space as `880-4829 1736`). Peek detects Hainan Airlines Cargo straight away. |
| `880PEK48291736` | Forwarder format with 3-letter IATA origin airport code (`PEK`) between `880` and the 8-digit serial. Peek detects Hainan Airlines Cargo straight away and normalises it to `880-48291736`. |
| `88048291736` | 11 bare digits without the hyphen: because plain 11-digit numbers overlap with European parcel carriers, keep the dash (`880-48291736`) or tap "Change" and choose Hainan Airlines Cargo. |
| `880-48291735` / `880PEK4829173` | Wrong Mod-7 check digit (`5` instead of `6`, rejected by the validator) or only 7 serial digits: check your air waybill document for a mistyped digit. |

Note that freighter shipments under other HNA-group airline prefixes — **`871`** (Suparna Airlines / `Y8`), **`898`** (Capital Airlines / `JD`) and **`877`** (Tianjin Air Cargo / `HT`) — are handled separately by those airlines or charter operators rather than `880` Hainan Airlines waybills.

**Where to find it.** The freight forwarder or shipper's air waybill (`主运单号码`) prints the `880-XXXXXXXX` master air waybill number at the top of the shipping document. If you are tracking a retail e-commerce parcel consolidated on an air flight rather than an air cargo consignment, look for the courier's parcel number too — see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## Hainan Airlines Cargo tracking statuses explained

Hainan Airlines Cargo's AWB tracker (`/Portal2/AwbSearch.aspx`) prints each scan with the 3-letter IATA airport station code (such as `PEK`, `HAK`, `PVG`, `CAN`), local station wall clock (`YYYY-MM-DD HH:MM`) and Chinese/IATA Cargo-IMP operation wording. Peek reads the scan table directly and maps operations to standard stages:

| Hainan Airlines Cargo shows | What it means for you | Peek shows |
| --- | --- | --- |
| `已制单` | Master air waybill created at the origin station; cargo has not been physically accepted by the airline yet. | "Label created" |
| `RCS(已接收货物)` | Cargo physically received from the shipper (`RCS` in IATA Cargo-IMP codes — *goods received*) at the origin station before flight departure. | "Received by carrier" |

Further Cargo-IMP flight, transit, arrival, customs and delivery operations returned on the AWB scan table are classified automatically to "In transit", "At customs" and "Delivered" while preserving the station IATA code and exact operation wording.

**Times and omitted details.** Scan clocks are local airport station wall-clock times with no UTC offset. Peek extracts the station IATA code, timestamp and operation wording (up to 100 events, newest first) and omits raw cargo weight, piece count, origin/destination summary and flight/routing table fields; Hainan Airlines Cargo provides no expected delivery date.

## Air cargo network, transfer services and hubs

According to Hainan Airlines Cargo's [homepage](https://www.hnacargo.com/), [About Us](https://www.hnacargo.com/Portal2/AboutUs.aspx) and [Products & Services](https://www.hnacargo.com/Portal2/Products.aspx) pages:

- **Fleet & global coverage:** Operates belly-hold cargo on **600+ aircraft** (including A330, A320, A319, B737 and B787) across **11 New HNA airlines**, nearly **2,000 routes**, **32 domestic stations** and **5 sales regions** (South-Central, North, East, West China and Hainan), reaching **280+ Chinese cities** and **60+ international destinations** across North America (Vancouver, Seattle, Boston), Europe (London, Paris, Rome, Milan, Brussels, Berlin, Belgrade, Prague, Vienna, Budapest, Madrid, Lisbon), the Middle East (Tel Aviv, Cairo, Abu Dhabi, Jeddah, Dubai), Russia (Moscow, St. Petersburg), Japan, Thailand, Australia (Melbourne, Sydney), Almaty and Taipei.
- **Cargo & transfer products:** Standard, perishable/fresh, express (`航空特快件`, shorter acceptance cutoffs and pickup times, cutting the whole process by at least 1 hour), high-value (`贵秘珍`), and six transfer modes — **Warehouse Transfer**, **Apron Transfer** (planeside transfer without warehousing), **SPA Interline** (single-AWB multi-airline transfers), **Air plus Ground** (scheduled road feeder trucks), **Simultaneous Transfer** (staying onboard when flight numbers change) and **Pallet Transfer / Transit Intact** (intact ULD pallet transfer with a published 2-day transit commitment).
- **Customs & pickup:** Air cargo moves airport-to-airport (or airport-to-hub via road feeder) and requires customs clearance and collection by the consignee or customs broker at the destination cargo terminal. See [parcels held at customs](guide:customs) and [tracking a parcel from China](guide:tracking-from-china).

## Hainan Airlines Cargo waybill not found or delayed

- **Not found on `/Portal2/AwbSearch.aspx`.** Confirm the prefix is `880`, check that the 8th digit passes the IATA Mod-7 check (`first 7 digits % 7`), and verify whether your shipment actually uses a sister-airline prefix (`871`, `898` or `877`).
- **Stuck on `已制单` or `RCS(已接收货物)`.** `已制单` means only the AWB has been issued; `RCS(已接收货物)` means the freight is accepted at the origin terminal awaiting flight build-up and departure. For flight status or transfer delays, check with your freight forwarder or HNA Cargo's hotline. See [why tracking stops updating](guide:tracking-not-updating), [damaged parcels](guide:damaged-parcel) and [lost parcels](guide:lost-parcel).

## Hainan Airlines Cargo contact numbers and customer service

As read on 28 November 2026, Hainan Airlines Cargo's [homepage](https://www.hnacargo.com/) and [Contact directory](https://www.hnacargo.com/Portal2/Contact.aspx) list:

- **Cargo business hotline (China):** `0898-66110982` (`+86 898-66110982`, working days 08:30–17:30 China time).
- **Service complaints & suggestions:** `0898-65363782` (`+86 898-65363782`, working days 08:30–17:30 China time).
- **Haikou HQ & counter:** HNA Base Haiji Building, Meilan International Airport, Meilan District, Haikou, Hainan (counter landline `0898-66215239`).
- **Guangzhou airport 24h pickup desks:** Domestic `020-86124469`, International `020-86128778`.
- **Full domestic & overseas pickup station directory:** [hnacargo.com/Portal2/Contact.aspx](https://www.hnacargo.com/Portal2/Contact.aspx).
- **Official AWB tracker:** [hnacargo.com/Portal2/AwbSearch.aspx](https://www.hnacargo.com/Portal2/AwbSearch.aspx).

For freight moved through a forwarder or e-commerce consolidator, contact your freight agent or seller first with the `880` master air waybill and house waybill (HAWB) numbers.

## Track a Hainan Airlines Cargo shipment with Peek

- **An `880-` air waybill or `880<airport>` code:** Paste your AWB with its hyphen (for example `880-48291736`, invented) or origin airport code (`880PEK48291736`, invented) into [Peek](/). Peek shows "Detected carrier" for Hainan Airlines Cargo straight away and queries `hnacargo.com` directly.
- **An 11-digit `880` number without a hyphen:** Keep the dash after `880`, or tap "Change" (or "Change carrier") and select **Hainan Airlines Cargo** (searching `HNA Cargo` or `海航货运` also finds it).

Peek queries Hainan Airlines Cargo's AWB tracker directly and displays the stage ("Label created", "Received by carrier", "In transit", "At customs", "Delivered", etc.), up to 100 scan events newest first, each 3-letter airport IATA station code and local station wall clocks. Peek omits raw weight, piece count, route summary and flight tables, and shows no expected delivery date. Tap "Open the Hainan Airlines Cargo website" to open `hnacargo.com`.

While Hainan Airlines Cargo has no scans for your AWB yet, Peek shows "Waiting for Hainan Airlines Cargo" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (every 2 minutes when out for delivery today from 06:00 on the carrier's clock, while Hainan Airlines Cargo's own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a shipment on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to Hainan Airlines Cargo yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and cannot book air space, clear customs or arrange airport cargo release.

## Questions about Hainan Airlines Cargo tracking

### What is the `880` prefix on a Hainan Airlines Cargo air waybill?

`880` is Hainan Airlines' three-digit IATA airline prefix, followed by an 8-digit serial number whose last digit is the Mod-7 check digit (for example `880-48291736`, invented). Forwarders sometimes insert the 3-letter origin airport code in between (such as `880PEK48291736`).

### Why didn't Peek recognise my 11-digit `880…` number without a dash?

Plain 11-digit numbers overlap with several European parcel carriers, so Peek only auto-locks Hainan Airlines Cargo when you include the hyphen (`880-48291736`) or 3-letter airport code (`880PEK48291736`). Add the hyphen or tap "Change" and choose Hainan Airlines Cargo.

### What do `已制单` and `RCS(已接收货物)` mean?

`已制单` means the air waybill has been created at the origin station before the goods arrive ("Label created"). `RCS(已接收货物)` is the IATA Cargo-IMP code confirming Hainan Airlines Cargo physically received the goods from the shipper at the origin airport ("Received by carrier").

### Can I track `871`, `898` or `877` air waybills under Hainan Airlines Cargo?

No — Hainan Airlines Cargo's Contact page notes that `871` (Suparna Airlines / Y8), `898` (Capital Airlines / JD) and `877` (Tianjin Air Cargo / HT) freighter waybills are handled separately by those airlines or charterers, whereas Peek's Hainan Airlines Cargo tracker handles `880` air waybills.

### How do I contact Hainan Airlines Cargo?

Call the China cargo business hotline on `0898-66110982` (`+86 898-66110982`) or service complaints on `0898-65363782` (working days 08:30–17:30 China time), or find local domestic and overseas cargo pickup stations at [hnacargo.com/Portal2/Contact.aspx](https://www.hnacargo.com/Portal2/Contact.aspx).

:::sources
- [Hainan Airlines Cargo: Home & About Us (ZH / EN)](https://www.hnacargo.com/Portal2/AboutUs.aspx) – founded July 2010, joined Liaoning Fangda Group 8 Dec 2021, 11 New HNA airlines, 600+ aircraft belly-hold capacity, ~2,000 routes, 300+ cities (280+ domestic, 60+ international), 32 stations, 5 sales regions, hotlines `0898-66110982` & `0898-65363782`
- [Hainan Airlines Cargo: Products & Services](https://www.hnacargo.com/Portal2/Products.aspx) – Air Express (`航空特快件`), High-Value (`贵秘珍`), Warehouse/Apron/SPA/Air+Ground/Simultaneous/Pallet Transfer (2-day intact transit)
- [Hainan Airlines Cargo: AWB Search & Contact Directory](https://www.hnacargo.com/Portal2/Contact.aspx) – `/Portal2/AwbSearch.aspx` MAWB query, Haikou HQ & Guangzhou 24h pickup desks, `871`/`898`/`877` separate freighter note
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^880-\d{4} ?\d{4}$` and `^880[A-Z]{3}\d{8}$` high-confidence detection rules, IATA Mod-7 check digit validation, `已制单` & `RCS(已接收货物)` mappings, IATA station extraction, omitted cargo weight/flight fields and local station clocks
:::
