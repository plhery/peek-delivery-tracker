---
title: LM Parcel tracking: LM numbers, statuses and delivery
description: Track an LM Parcel shipment from China by 12-character LM number or lmparcel.com link: scan meanings, US/UK/Germany delivery times and last-mile handoffs.
slug: lm-parcel-tracking
published: 2026-11-28
updated: 2026-12-13
---

Track an **LM Parcel (六脉速运 / 六脉小包)** cross-border parcel from China by pasting its 12-character `LM` tracking number — or an lmparcel.com/search link — in the box above. Founded in 2019 as the B2C direct-line brand of Jiufang Tongxun (九方通逊), LM Parcel flies e-commerce parcels from China to the United States, the United Kingdom, Germany and other destinations before handing them over to local carriers such as [USPS](carrier:usps) and [DHL](carrier:dhl). You can track directly on [lmparcel.com/search](https://www.lmparcel.com/search) or let [Peek](/) monitor LM Parcel and detect last-mile tracking numbers automatically.

## LM Parcel tracking number: format and where to find it

LM Parcel's public tracking system uses 12-character waybill numbers starting with `LM` followed by 10 digits. Because two letters plus 10 digits is also shared by [Colis Privé](carrier:colis-prive), [Aramex Australia](carrier:aramex-au) and [Aramex New Zealand](carrier:aramex-nz), Peek checks **LM Parcel** automatically during lookup — or selects it immediately from an lmparcel.com link. All examples below are invented:

| Example (invented) | What it is |
| --- | --- |
| `LM4829173605` | `LM` plus 10 digits (12 characters): LM Parcel waybill format. Peek checks LM Parcel automatically during lookup, or you can pick **LM Parcel** with "Change". |
| `https://www.lmparcel.com/search?nums=LM4829173605` | LM Parcel tracking link (`lmparcel.com/search?nums=…`): Peek recognises **LM Parcel** straight away. |
| `LM482917360514` | 12 digits after `LM` instead of 10: not a valid LM Parcel waybill format — check your shipping confirmation email. |

Spaces, dashes and letter case are ignored when pasting. Note that LM Parcel's public guest lookup only accepts `LM` waybills, not the destination country's local postal barcode on its own.

**Where to find the number.** Look in the online store's dispatch email or order tracking page. Once the parcel clears export handling, scan code `430` often supplies a separate last-mile tracking number for the local carrier in the destination country. Still looking? See [how to find your tracking number](guide:find-tracking-number), [tracking number formats](guide:tracking-number-formats) and [tracking parcels from China](guide:tracking-from-china).

## What LM Parcel tracking statuses mean

LM Parcel's API returns English scan descriptions paired with numeric event codes. Peek queries LM Parcel directly and maps each code and wording to a clear stage:

| Code | LM Parcel wording | What it means | Peek shows |
| --- | --- | --- | --- |
| `100` | `Item information received.` | Electronic parcel details have been created before physical processing. | "Label created" |
| `300` / `400` / `420` | `Arrived at Sort Facility` / `Departed Facility In processing center` / `Departed from Facility` | Moving through LM Parcel's sorting centers in China. | "In transit" |
| `430` | `Last mile, tracking number <number>` | A destination-country last-mile tracking number has been assigned (Peek shows the scan as "Last mile tracking number assigned", reads the number for handoff and keeps the previous physical stage). | Keeps prior stage |
| `500` / `700` / `800` | `Arrived at AIRPORT of Origin` / `Flight Depart` / `Flight Arrived` | Export airport handling and international air transit. | "In transit" |
| `850` | `Customs clearance agent received the shipment in destnation country` | Handed to the destination-country customs clearance broker (shown with LM Parcel's exact spelling). | "At customs" |
| `1000` / `1150` | `Customs clearance completed` / `Delivery to local courier` | Customs cleared and handed over to the local carrier. | "In transit" |
| `1215` | `Processing at Designated Facility` | Being sorted at the destination courier's facility. | "In transit" |
| `1215` | `Out for Delivery` | Out with the local carrier for final delivery. | "Out for delivery" |
| `1300` | `Delivered.` | Delivery has been completed. | "Delivered" |

**Clocks and privacy filtering.** When LM Parcel includes a numeric time-zone offset on a scan, Peek converts the facility wall clock to your device's time zone; otherwise it keeps local wall-clock time. To protect privacy, Peek strips URLs, phone numbers, US 5- and 9-digit ZIP codes, street addresses and recipient/signer names (`recipient`, `consignee`, `signed by`, `phone`, `收件人`, `签收人`) from scan text and locations. LM Parcel's public API does not return an expected delivery date, weight or service name.

## LM Parcel dedicated lines, delivery times and customs

According to LM Parcel's official [Homepage](https://www.lmparcel.com/), [Products](https://www.lmparcel.com/product) and [About](https://www.lmparcel.com/about) pages:

- **Company background and scale:** Launched in 2019 as Jiufang Tongxun's direct-line B2C shipping brand (九方通逊), LM Parcel opened its Germany line in 2020, US line in 2022, and UK and Netherlands lines (plus Xiamen and Shanghai branches) in 2023. Its homepage reports 50,000 parcels handled per day, 22 global sites and over 1,200 business clients, alongside overseas warehouses across the US, Canada, Japan, the UK, Germany, France, Italy and Spain.
- **United States lines:** The homepage lists **7–13 working days** end to end for its US line with pre-clearance and [USPS](carrier:usps) final delivery. On its product page, **美国超级专线小包 (US Super Line)** lists **5–8 working days**, and **美国特惠专线小包 (US Economy Line)** lists **8–15 working days** with multi-carrier last-mile delivery.
- **United Kingdom line:** Lists **4–7 working days** end to end via multi-port direct flights, express clearance and local UK last-mile carriers.
- **Germany line:** Lists **5–7 working days** end to end with fixed air capacity, express clearance and [DHL](carrier:dhl) final delivery.
- **Special handling:** Supports battery-included items (可带电运输) and return redispatch (退件重派服务) for seller accounts.
- **Import customs in the UK and EU:** For orders arriving in the **UK**, GOV.UK says the delivering courier sends a bill if VAT, duty or delivery charges apply and normally holds unpaid parcels for about 3 weeks before returning them. For orders entering the **EU** (such as Germany), the European Commission notes that since 1 July 2026 consignments worth €150 or less from outside the EU owe a temporary €3 customs duty per kind of product (until 1 July 2028), and since 1 November 2026 a €2 Union handling fee also applies. See [parcels held at customs](guide:customs).

## Stuck scans, missing parcels and contacting support

- **Portal categories on lmparcel.com/search:** LM Parcel's search page sorts parcels into All (全部), Not found (查询不到), In transit (运输途中), Delivery failed (投递失败), Delivered (签收成功) and Possible exception (可能异常).
- **Quiet during flight or customs:** Gaps of several days between `Flight Depart`, `Flight Arrived` and `Customs clearance completed` are normal on cross-border air lines. See [tracking that isn't updating](guide:tracking-not-updating).
- **Delivered but missing, or exception:** Check the assigned last-mile carrier (such as USPS or DHL) once code `430` posts a local tracking number, and contact the online store or seller first. As read on LM Parcel's [About page](https://www.lmparcel.com/about) on 13 December 2026, it lists 24-hour customer service for problem parcels (lost items and return redispatch) among its services to the sellers who ship with it; its contacts include a business enquiries number, an email for complaints and suggestions and an official WeChat account. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## Tracking LM Parcel shipments with Peek

Paste your 12-character `LM` waybill (such as the invented `LM4829173605`) or an `lmparcel.com/search?nums=…` URL into [Peek](/). Pasting the link selects **LM Parcel** immediately; for a bare `LM` number, Peek checks LM Parcel automatically among matching candidates, or you can pick **LM Parcel** straight away via "Change" (or "Change carrier" on the parcel page; searching "六脉" also finds it).

Peek queries LM Parcel's tracking service directly, showing the current stage ("Label created", "In transit", "At customs", "Out for delivery", "Delivered"), the destination country, and up to 100 privacy-filtered scans newest first. When code `430` assigns a last-mile tracking number, Peek captures it automatically so it can follow the delivering local carrier once that number identifies a supported carrier (showing the LM Parcel leg under "Earlier journey"). Use "Open the LM Parcel website" to open lmparcel.com/search with your number pre-filled.

If LM Parcel has not yet returned scans for your number, Peek shows "Waiting for LM Parcel" and keeps checking; after two days without a record, it shows "Check the tracking number". While you view the parcel or on delivery day with notifications enabled, Peek checks LM Parcel directly up to every 10 minutes — and every 2 minutes from 6 a.m. on the newest scan's clock (the offset it gives, else its place's time zone; Beijing time only when Peek can't place it) once it is out for delivery. That 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. Otherwise it checks hourly. Once Peek follows the local carrier's number, that carrier's own limits apply instead: USPS, for one, is checked at most every 30 minutes, out for delivery too. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. After four days without news in "Label created", "Received by carrier" or "In transit", Peek shows "No tracking update since Mon 12 Oct" (parcels in "At customs" don't get that flag). On "Received by carrier" or "In transit", the parcel's page also says "Parcels often go quiet on long flights, at customs or over a weekend.", and after three weeks without news it says "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." On "Label created", neither quiet note appears: after 24 hours with no handover scan, Peek says "The sender hasn’t handed it to LM Parcel yet."

Notifications support "Every scan", "Important steps" or "Delivery only". Peek monitors tracking only and cannot redirect deliveries, pay customs charges or initiate seller claims.

## Questions about LM Parcel tracking

### What carrier uses `LM` plus 10 digits?

A 12-character number starting with `LM` followed by 10 digits (like the invented `LM4829173605`) fits **LM Parcel (六脉速运)**, a Chinese cross-border B2C shipping brand owned by Jiufang Tongxun, though the two-letter plus 10-digit format is also shared by Colis Privé and Aramex Australia/New Zealand.

### How long does LM Parcel take to reach the US, UK or Germany?

LM Parcel's site lists 7–13 working days on its standard US line (5–8 working days on US Super Line, 8–15 working days on US Economy Line), 4–7 working days to the UK, and 5–7 working days to Germany.

### Who delivers LM Parcel packages in my country?

LM Parcel lists [USPS](carrier:usps) (plus multi-carrier options on its economy line) for the United States, [DHL](carrier:dhl) for Germany, and local UK last-mile partners for the United Kingdom. When code `430` publishes the last-mile tracking number, Peek extracts it automatically.

### Why does my LM Parcel scan say `destnation country`?

`Customs clearance agent received the shipment in destnation country` (code `850`) is LM Parcel's literal system wording when the parcel reaches the destination-country customs broker. Peek maps it to "At customs".

### Who should I contact if an LM Parcel delivery is lost or stuck?

Contact the online store or seller who shipped your order with your `LM` number (and local tracking number if assigned). On [lmparcel.com/about](https://www.lmparcel.com/about), LM Parcel lists its 24-hour support for lost and returned parcels among its services to the sellers who ship with it.

:::sources
- [LM Parcel: Homepage](https://www.lmparcel.com/) – Jiufang Tongxun B2C direct-line brand, 50,000 parcels/day, 22 global sites, 1,200+ clients, US (7–13 working days, USPS), UK (4–7 working days), Germany (5–7 working days, DHL), battery-included shipping, return redispatch
- [LM Parcel: Products](https://www.lmparcel.com/product) – US Super Line (5–8 working days), US Economy Line (8–15 working days), UK line (4–7 working days), Germany line (5–7 working days)
- [LM Parcel: About](https://www.lmparcel.com/about) – founded 2019, Germany (2020), US (2022), UK/Netherlands lines and Xiamen/Shanghai branches (2023), overseas warehouses, 24-hour exception customer service
- [LM Parcel: Tracking Search](https://www.lmparcel.com/search) – tracking portal and status filter categories
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – UK courier VAT/duty bill and ~3-week hold
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – temporary €3 duty up to €150 from 1 July 2026 until 1 July 2028 and €2 Union handling fee from 1 November 2026
- [Universal Parcel Scraper: LM Parcel](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/lm-parcel) – `^LM\d{10}$` rule, `lmparcel.com/search?nums=` link rule, direct tracking lookup, status codes (`100`–`1300`), code `430` last-mile number extraction and privacy filtering
:::
