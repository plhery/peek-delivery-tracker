---
title: Deppon Express tracking: DPK numbers, statuses and help
description: Track a Deppon Express (德邦快递) parcel or heavy freight in China and Taiwan: DPK 15-character numbers, Chinese status meanings, services and 95353 hotline.
slug: deppon-tracking
published: 2026-11-28
updated: 2026-11-28
---

Track a **Deppon Express** (`德邦快递` / `德邦物流`) parcel or heavy-freight consignment across Mainland China and Taiwan by pasting its 15-character `DPK` waybill number into the box above. Founded in 1996 and headquartered in Qingpu District, Shanghai (`德邦物流股份有限公司`), Deppon specialises in heavy parcels (`3 kg+` express and `15 kg+` LTL fast freight) alongside standard small-parcel express, full-truckload, air freight, warehousing and cross-border shipping. You can look up a waybill at [deppon.com/orderTrack](https://www.deppon.com/orderTrack) or track it in Peek with direct automatic updates.

## Deppon tracking number: what it looks like

Deppon Express's standard e-commerce and heavy-parcel waybill numbers start with `DPK` followed by 12 digits (15 characters total), while Deppon's tracking portal also accepts 8- to 20-character alphanumeric waybills. With invented digits:

| Number | What it is |
| --- | --- |
| `DPK482917360514` | `DPK` followed by 12 digits (15 characters total): Deppon Express's standard waybill format. Peek detects Deppon straight away. |
| `DPK48291736051` | Only 11 digits after `DPK`: one digit short of Deppon's 15-character format. Check your order confirmation or shipping label for a missing digit. |
| 8–20 character Deppon waybill | Numeric or freight waybills without the `DPK` prefix: paste the number into Peek, tap "Change" and choose Deppon (searching `德邦` or `Deppon Express` also finds it). |

Spaces, dashes and lower case don't matter when you paste the number into Peek.

**Where to find it.** The Chinese online store (such as Taobao, JD or Tmall), freight shipper or Deppon mini-program sends the `DPK…` waybill number once the order is dispatched. If you don't have a number yet, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## Deppon tracking statuses explained

Deppon's tracking API returns Chinese scan descriptions alongside operation codes (such as `SENT_SCAN`). Peek reads Deppon directly, keeps the Chinese scan text (stripping recipient/signer names and phone numbers for privacy) and maps each scan to a standard stage:

| Deppon shows | What it means for you | Peek shows |
| --- | --- | --- |
| `您的订单已被收件员揽收` | Courier collected your parcel at the named Deppon branch. | "Received by carrier" |
| `库存中` | Held in branch inventory between legs or awaiting dispatch/delivery. | "In transit" |
| `清关中` | Undergoing customs clearance (for example on shipments to Taiwan). | "At customs" |
| `快件交给…，今日将为您派送` (`SENT_SCAN`) | Handed to the local Deppon courier for delivery today. | "Out for delivery" |
| `已签收` / `代收点签收` | Signed for by the recipient or a collection point. | "Delivered" |

**Times and omitted details.** Deppon returns timestamps with China time or local wall-clock times. For privacy, Peek strips everything after `签收人:`, `收件人:` and `联系电话:` as well as 11-digit mobile numbers; Deppon's tracker provides no expected delivery date, weight, dimensions, service name or pickup-point card.

## Heavy-parcel express, freight services and restrictions

According to Deppon's [homepage](https://www.deppon.com/), [Company Profile](https://www.deppon.com/aboutdp/detail?menu=COMPANY_PROFILE), [Products & Services](https://www.deppon.com/productsInfo?source=footer&menu=PRODUCTS&pos=KD), [Heavy Express (`大件特快`)](https://www.deppon.com/product125/detail/DJTK?source=home) and [Shipping Standards](https://www.deppon.com/forbidden?source=footer&menu=FORBIDDEN) pages:

- **Heavy-parcel & LTL freight focus:** Founded in 1996, Deppon is known across China for heavy shipments — **`大件快递`** (heavy parcels over **3 kg**), **`大件标快`** and **`大件特快`** for **15 kg+** freight (`大件特快` with air-and-rail transport, inter-provincial delivery as fast as the next day, priority transfers, upstairs delivery, airport pickup and warehouse drop-off), plus **`精准卡航`** (air-like speed at road-freight pricing), **`精准大票`** and dedicated charter trucks (**`德邦专车`**).
- **Small-parcel express tiers:** Includes **`小件标快`** (standard small parcel), **`小件特快`** (high-value time-sensitive), **`特快当日`** (**6–12 hour** same-day even on long-distance lanes), **`特快次日`** (next-day inter-provincial) and **`特快专递`** (nationwide **48-hour** air express).
- **Value-added options & prohibited items:** Value-added options include cash on delivery (`代收货款`), signed receipt return (`签单返回`), insured transport (`保价运输`) and protective packaging (`安全包装`). Deppon's [Shipping Standards](https://www.deppon.com/forbidden?source=footer&menu=FORBIDDEN) prohibit weapons, explosives, compressed/flammable gases and liquids, oxidisers, toxins, radioactive/corrosive materials, counterfeits and contraband under Chinese law.
- **Cross-border / Taiwan customs:** Shipments crossing into Taiwan or overseas clear customs (`清关中`) — see [parcels held at customs](guide:customs) and [tracking a parcel from China](guide:tracking-from-china).

## Deppon parcel not found, delayed or missing

- **Not found (`运单轨迹不存在，请检查运单号是否正确`).** Deppon has no movement records for that waybill yet. Confirm all 12 digits after `DPK` with the sender or check again later.
- **Held on `库存中` or `清关中`.** Heavy freight and LTL shipments often wait at a hub for scheduled line-haul trucks or upstairs delivery appointments, while Taiwan/cross-border shipments pause during customs clearance. See [why tracking stops updating](guide:tracking-not-updating).
- **Signed by a collection point (`代收点签收`), damaged or lost.** Check building parcel lockers, community collection points (*代收点*) or reception first; for online store orders, contact the seller alongside Deppon's `95353` hotline. See [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel), [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## Deppon contact number and customer service

As read on 28 November 2026, Deppon's [homepage](https://www.deppon.com/) and [Order Track](https://www.deppon.com/orderTrack) pages list:

- **National customer hotline (China):** `95353`.
- **Official tracker & mini-programs:** [deppon.com/orderTrack](https://www.deppon.com/orderTrack) (domestic & international waybill tracking), plus Deppon's WeChat Official Account, WeChat Mini Program and Alipay Mini Program.
- **Headquarters:** Building 1, 316 Xuxiang Road, Xujing Town, Qingpu District, Shanghai, China (`德邦物流股份有限公司`).

## Track a Deppon parcel with Peek

- **A `DPK` waybill:** Paste your 15-character code (for example `DPK482917360514`, invented) into [Peek](/). Peek shows "Detected carrier" for Deppon straight away and queries Deppon directly.
- **Another 8–20 character Deppon waybill:** Paste it into Peek, tap "Change" (or "Change carrier") and choose **Deppon** (searching `德邦` or `Deppon Express` also finds it).

Peek queries Deppon's tracking service directly and displays the stage ("Received by carrier", "In transit", "At customs", "Out for delivery", "Delivered"), up to 100 newest-first Chinese scan events and operation codes while stripping personal names and mobile numbers for privacy. Deppon supplies no expected delivery date; you can also look up your waybill directly on [deppon.com/orderTrack](https://www.deppon.com/orderTrack).

While Deppon has no scans for your waybill yet, Peek shows "Waiting for Deppon" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (every 2 minutes when out for delivery today from 06:00 on the carrier's clock, while Deppon's own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to Deppon yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and cannot arrange upstairs delivery, change addresses or file damage claims.

## Questions about Deppon tracking

### What does a `DPK` tracking number mean?

`DPK` followed by 12 digits (15 characters total) is **Deppon Express (`德邦快递`)**'s standard parcel and heavy-freight waybill format. Peek detects `DPK` numbers automatically.

### What services does Deppon Express offer for heavy vs small parcels?

Deppon specialises in heavy parcels (`大件快递` over 3 kg and `大件标快` / `大件特快` for 15 kg+ freight, the latter with options like upstairs delivery and airport pickup) alongside standard small-parcel express including `特快当日` (6–12 hours), `特快次日` (next-day inter-provincial) and `特快专递` (48-hour air express).

### What does `库存中` or `代收点签收` mean on Deppon tracking?

`库存中` means your parcel is being held in stock at a Deppon branch between legs or before delivery ("In transit"). `代收点签收` means a local pickup point or parcel station signed for the parcel on your behalf ("Delivered").

### Why are phone numbers and signer names missing from Deppon scans in Peek?

Peek automatically removes personal recipient names, signer names and 11-digit mobile numbers (`签收人`, `收件人`, `联系电话`) from Deppon's scan descriptions to protect privacy.

### How do I contact Deppon Express customer service?

Call Deppon's national China hotline on `95353`, check your parcel at [deppon.com/orderTrack](https://www.deppon.com/orderTrack), or contact Deppon through its WeChat or Alipay mini-program.

:::sources
- [Deppon Express: Home & Order Track](https://www.deppon.com/) – `德邦物流股份有限公司`, `95353` hotline, Shanghai Qingpu HQ (`上海市青浦区徐泾镇徐祥路316号1幢`), 15 kg+ heavy-parcel focus, WeChat & Alipay mini-programs
- [Deppon Express: Company Profile](https://www.deppon.com/aboutdp/detail?menu=COMPANY_PROFILE) – founded 1996, express/LTL/FTL/air/warehousing/cross-border services, COD, receipt return, insured shipping, protective packaging
- [Deppon Express: Products & Heavy Express (`大件特快`)](https://www.deppon.com/productsInfo?source=footer&menu=PRODUCTS&pos=KD) – `大件快递` (3 kg+), `大件标快`, `大件特快` (air+rail next-day, upstairs delivery/airport pickup/warehouse entry), `精准卡航`, `特快当日` (6–12h), `特快次日`, `特快专递` (48h)
- [Deppon Express: Shipping Standards (`收寄标准`)](https://www.deppon.com/forbidden?source=footer&menu=FORBIDDEN) – prohibited and restricted goods guide
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^DPK\d{12}$` high-confidence detection rule, 8–20 alphanumeric manual input, direct `deppon` adapter, Chinese status mappings (`SENT_SCAN`, `库存中`, `清关中`, `代收点签收`), PII/phone scrubbing and local clocks
:::
