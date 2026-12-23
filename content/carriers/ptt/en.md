---
title: PTT tracking: Turkish Post KP & TR numbers, statuses, help
description: Track a PTT (PTT Kargo / Turkish Post) domestic or international parcel: KP and TR S10 codes, Turkish status meanings, Kargomat lockers, customs and 444 1 788.
slug: ptt-tracking
published: 2026-11-28
updated: 2026-11-28
---

Track a PTT (PTT Kargo / Turkish Post — T.C. Posta ve Telgraf Teşkilatı) parcel inside Turkey or internationally by pasting its `KP` barcode, 13-digit domestic barcode or `TR` UPU S10 code into the box above. Founded in 1840 and headquartered in Ulus, Ankara, PTT operates Turkey's national postal, domestic parcel (`Posta Kargosu` / `Kargo`), `APS Kurye` courier, `Kargomat` 24/7 parcel lockers, and international `Posta Kolisi`, `APG` (EMS) and `Turpex` express networks. You can look up an item on [ptt.gov.tr](https://www.ptt.gov.tr/) or track it in Peek with automatic updates.

## PTT tracking number: what it looks like

PTT tracks registered letters, domestic parcels and international shipments with 13-character barcodes across three formats. With invented digits:

| Number | What it is |
| --- | --- |
| `KP48291736051` | `KP` followed by 11 digits (13 characters total): PTT Kargo domestic parcel barcode. Peek detects PTT straight away. |
| `RR482917367TR` / `CP482917367TR` | 13-character UPU S10 international code ending in `TR` (two service letters, nine digits including valid check digit `7`, plus `TR`). Peek recognises the international postal format and queries PTT first. |
| `KP482917360512` / `RR482917360TR` | Invalid length (12 digits after `KP`) or invalid S10 check digit (`0` instead of `7`): check your PTT receipt or seller email for a mistyped digit. |
| 13-digit domestic barcode | PTT also issues plain 13-digit numeric barcodes (no `KP` prefix). Because 13-digit codes overlap with other carriers, paste it into Peek, tap "Change" and select PTT. |
| Inbound foreign S10 code | International mail sent **to** Turkey keeps its origin post's two-letter suffix (such as `DE`, `CN` or `US`); PTT's tracker scans it once it reaches Turkey. |

Spaces, dashes and lower case don't matter when you paste the code into Peek.

**Where to find it.** The PTT post office prints the 13-character barcode on your posting receipt, or a Turkish online store (such as PttAVM) includes it in your order history and dispatch SMS or email. If you don't have a number yet, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## PTT tracking statuses explained

PTT's tracking service returns movement rows in Turkish with the PTT branch/province (or foreign country for international legs) and local wall-clock time. Peek keeps PTT's original Turkish wording and maps each scan to a standard stage:

| PTT shows | What it means for you | Peek shows |
| --- | --- | --- |
| `KABUL EDİLDİ` / `Yurtdışı Kabul Edildi` | Accepted at the named PTT post office (or accepted from abroad). | "Received by carrier" |
| `TRANSFER SÜRECİNDE` / `İL İÇİ AKTARMADA` / `Araca Yüklendi` | Moving between PTT sorting centres, within a province, or loaded onto a vehicle (`Yurtdışına Sevk Edildi` marks dispatch abroad). | "In transit" |
| `PTT İşyerine Geldi` | Arrived at the local PTT delivery office before going out on a delivery round (not yet held for pickup). | "In transit" |
| `Gonderi gumruk bilgileri kayit edildi (Gelen) TRANSFER SÜRECİNDE` / `Gonderi gumruge sevk edildi (Gelen) TRANSFER SÜRECİNDE` | Customs data logged or item sent to customs clearance. | "At customs" |
| `Gonderi gumrukten çıktı (Gelen) TRANSFER SÜRECİNDE` / `Gönderi Yurt Içi Merkezine Sevk Edildi TRANSFER SÜRECİNDE` | Cleared customs and forwarded into the domestic delivery network. | "In transit" |
| `DAĞITIMDA` / `Dağıtıcıya Verildi` | Handed to the PTT postman and out for delivery today. | "Out for delivery" |
| `TESLİM EDİLEMEDİ` / `Dağıtım Adreste Yok/Kapalı-Haber Kağıdı Bırakıldı` | Delivery attempted; nobody was available or the address was closed, and a notice slip (*haber kağıdı*) was left. | "Delivery attempted" |
| `PTT İŞYERİNDE` | Held at the named PTT office for collection (Peek surfaces that office as your pickup point). | "Ready for pickup" |
| `KARGOMATA BIRAKILDI` | Placed in a PTT Kargomat 24/7 parcel locker for PIN pickup. | "Ready for pickup" |
| `PTT İŞYERİNDE (MEVKUF) Elde Kalmış Gönderi` | Uncollected item held in office storage (*mevkuf*), often on return to the accepting branch. | "Needs attention" |
| `İADE` | Being returned to the sender (typically followed by the reason, such as `Tanınmıyor`). | On its way back to the sender |
| `TESLİM EDİLDİ` / `Gonderi teslim edildi (Gelen)` | Delivered and signed for. | "Delivered" |

**Times and details.** PTT returns local wall-clock timestamps (`dd/MM/yyyy HH:mm:ss`) with no UTC offset. Peek also reads the parcel weight (converted from grams to kg), the holding PTT branch when awaiting pickup, and the masked recipient name for the signed-in owner where PTT provides it (omitting sender name, postage and the accepting and delivering offices).

## Delivery rules, Kargomat lockers, customs and inquiry deadlines

According to PTT's [Domestic Cargo](https://www.ptt.gov.tr/kargo-ptt-yurt-ici-kargo-hizmetleri), [International Parcel (`Posta Kolisi`)](https://www.ptt.gov.tr/ptt-yurt-disi-kargo-hizmetleri-posta-kolisi), [APG](https://www.ptt.gov.tr/ptt-yurt-disi-kargo-hizmetleri-apg), [Turpex](https://www.ptt.gov.tr/ptt-yurt-disi-kargo-hizmetleri-turpex), [Kargomat FAQ](https://www.ptt.gov.tr/ptt-kargomat-sikca-sorulan-sorular) and [General FAQ](https://www.ptt.gov.tr/bilgi-bankasi-sikca-sorulan-sorular) pages:

- **Domestic parcel & door-delivery limits:** `Posta Kargosu` covers domestic parcels up to **30 kg** or **300 dm³** (heavier items ship as `Kargo`), while `APS Kurye` covers fast domestic documents and small items up to **2 kg / 2 desi** (max length **50 cm**). Doorstep delivery applies up to **50 kg / 200 desi** inside provincial centres and **30 kg / 150 desi** in districts, towns and villages (heavier shipments are collected at the PTT branch).
- **ID, signature and controlled delivery:** Registered items are delivered against ID and signature to the recipient, an authorised proxy, or an adult household member aged 18+. For online or phone orders, senders can add **`Kontrollü Teslim`** (controlled delivery) so you can inspect the contents before signing; without it, PTT only opens a parcel in front of a witness *after* signing (and paying COD if applicable).
- **Missed delivery & Kargomat 3-day limit:** If nobody is home, PTT leaves a notice slip (*haber kağıdı*) and holds the parcel at the local PTT branch or places it in a **Kargomat** locker (sending an SMS pickup PIN; a mobile phone number is mandatory, and COD or controlled-delivery parcels cannot go into Kargomat). **Kargomat parcels must be collected within 3 days**, or they are returned to the sender. If you lose your Kargomat PIN, tap `"Şifremi Unuttum"` on the locker screen to receive a new SMS.
- **International services & inquiry deadlines:** Standard **`Posta Kolisi`** and priority **`APG`** (EMS) accept parcels up to **30 kg** (max length **100 cm**, length + girth **300 cm**); **`Turpex`** (PTT's fastest international express brand) accepts up to **60 kg** (no PO Box or poste restante addresses). Inquiry/claim deadlines from the day after posting: **6 months** for international `Posta Kolisi`, **4 months** for `APG`, and **30 days** for `Turpex` loss or damage claims.
- **Turkish customs:** All inbound shipments containing goods are presented for customs inspection regardless of value; taxes and fees are collected on delivery if cleared, and if customs requires documents PTT notifies recipients via e-Telgraf (personal books/printed publications up to **€150** per shipment are customs-exempt per PTT's FAQ). See [parcels held at customs](guide:customs).

## PTT parcel stuck, delayed or missing

- **Not found (`Girilen barkoda ait hareket bulunmamaktadır`).** PTT has no movement records for that barcode yet (for inbound foreign parcels, PTT only records scans after the shipment reaches Turkey). Verify the 13 characters with the sender or check again later.
- **`Haber kağıdı bırakıldı` / `PTT İŞYERİNDE` / `KARGOMATA BIRAKILDI`.** Check your door/mailbox for the notice slip or SMS PIN and collect with valid ID before the holding window expires (**3 days** for Kargomat).
- **Lost, delayed or damaged parcel.** For international inbound/outbound items with no scan progression, request an inquiry form (*haber isteme formu*) via `444 1 788`, `info@ptt.gov.tr` or any PTT branch (within 6 months for Posta Kolisi, 4 months for APG, 30 days for Turpex). For online store purchases, contact the seller too. See [why tracking stops updating](guide:tracking-not-updating), [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel), [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## PTT contact number and customer service

As read on 28 November 2026, PTT's [Contact](https://www.ptt.gov.tr/iletisim-bilgileri) and [FAQ](https://www.ptt.gov.tr/bilgi-bankasi-sikca-sorulan-sorular) pages list:

- **24/7 PTT Call Centre (Turkey):** `444 1 788` (calling triggers an SMS link for **WhatsApp Support** as well).
- **Email & social support:** `info@ptt.gov.tr` (inquiries), X (Twitter) `@PTT_DestekEkibi`, Live Chat (*Canlı Destek*) on `ptt.gov.tr`, and online request/complaint form via [ptt.gov.tr/iletisim-bilgileri](https://www.ptt.gov.tr/iletisim-bilgileri).
- **Accessibility SMS line (hearing/speech impaired):** `0312 309 59 13` (plus a video call form on the Contact page).
- **Headquarters:** Posta ve Telgraf Teşkilatı A.Ş. Genel Müdürlüğü, Şehit Teğmen Kalmaz Cad. No: 2, 06050 Ulus / Ankara, Turkey (Fax `+90 312 309 51 44`, KEP `ptt@hs01.kep.tr`).
- **Official tracker & branch locator:** [ptt.gov.tr](https://www.ptt.gov.tr/) and [enyakinptt.ptt.gov.tr](https://enyakinptt.ptt.gov.tr/).

## Track a PTT parcel with Peek

- **A `KP` barcode:** Paste your 13-character code (for example `KP48291736051`, invented) into [Peek](/). Peek shows "Detected carrier" for PTT straight away and queries PTT directly.
- **A `TR` S10 code:** Paste your code (for example `RR482917367TR` or `CP482917367TR`, both invented). Peek recognises the international postal format and queries PTT first, confirming "PTT has this parcel." once PTT lists scans.
- **A 13-digit numeric PTT barcode or foreign inbound S10 code:** Paste it into Peek; for a 13-digit numeric barcode, tap "Change" (or "Change carrier") and choose **PTT** (searching `PTT Kargo` or `Turkish Post` also finds it).

Peek queries PTT's tracking service directly and displays the stage ("Received by carrier", "In transit", "At customs", "Out for delivery", "Delivery attempted", "Ready for pickup", "Needs attention", "Returned to sender", "Delivered"), full Turkish scan history with PTT office/country and local wall clocks, parcel weight (kg) and the holding PTT office when awaiting pickup. PTT provides no expected delivery date. Tap "Open the PTT website" to open `ptt.gov.tr`, or "Contact PTT support" in the ••• menu to open PTT's contact page.

While PTT has no scans for your barcode yet, Peek shows "Waiting for PTT" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (every 2 minutes when out for delivery today from 06:00 on the carrier's clock, while PTT's own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A parcel still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to PTT yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and cannot resend Kargomat PINs, pay customs charges or file postal inquiries for you.

## Questions about PTT tracking

### What do `KP` and `TR` PTT tracking numbers mean?

`KP` followed by 11 digits is PTT Kargo's domestic parcel barcode (detected immediately by Peek), while 13-character codes ending in `TR` (such as `RR…TR` or `CP…TR`) are international UPU S10 codes for items posted in Turkey. PTT also uses plain 13-digit domestic numeric barcodes.

### What does `PTT İŞYERİNDE` or `KARGOMATA BIRAKILDI` mean?

`PTT İŞYERİNDE` means your parcel is waiting for pickup with valid ID at the named PTT branch after a missed delivery. `KARGOMATA BIRAKILDI` means it was placed in a 24/7 Kargomat parcel locker — collect it within **3 days** using your SMS PIN (or tap `"Şifremi Unuttum"` on the locker screen if you lost the PIN), otherwise it is returned to the sender.

### How does Turkish customs work for international PTT parcels?

According to PTT's FAQ, every inbound shipment containing goods is submitted to customs inspection regardless of value (except personal books/printed publications up to €150). Taxes and fees are collected upon delivery if cleared, and if customs requires documents PTT notifies you by e-Telgraf.

### What are the claim deadlines for international PTT shipments?

Inquiry and claim deadlines counted from the day after posting are **6 months** for international `Posta Kolisi`, **4 months** for `APG` (EMS), and **30 days** for `Turpex` loss or damage claims.

### How do I contact PTT customer service?

Call PTT's 24/7 Call Centre on `444 1 788` (which also sends an SMS link for WhatsApp support), email `info@ptt.gov.tr`, message `@PTT_DestekEkibi` on X, or use Live Chat and the online request form at [ptt.gov.tr/iletisim-bilgileri](https://www.ptt.gov.tr/iletisim-bilgileri).

:::sources
- [PTT: Home & About Us (TR / EN)](https://www.ptt.gov.tr/) – T.C. Posta ve Telgraf Teşkilatı (founded 1840), Ulus/Ankara HQ, `444 1 788`, online tracking and fee/time calculators
- [PTT: Domestic Cargo Services](https://www.ptt.gov.tr/kargo-ptt-yurt-ici-kargo-hizmetleri) – `Posta Kargosu` (≤30 kg / 300 dm³), `Kargo`, COD, branch pickup, insured value, `Kontrollü Teslim`
- [PTT: International Posta Kolisi, APG & Turpex](https://www.ptt.gov.tr/ptt-yurt-disi-kargo-hizmetleri-posta-kolisi) – 30 kg / 100 cm / 300 cm limits, Turpex 60 kg, 6-month (`Posta Kolisi`), 4-month (`APG`) and 30-day (`Turpex`) deadlines
- [PTT: Kargomat FAQ](https://www.ptt.gov.tr/ptt-kargomat-sikca-sorulan-sorular) – 3-day locker pickup window before return, SMS PIN requirement, `"Şifremi Unuttum"` PIN reset, COD/controlled-delivery exclusion
- [PTT: General FAQ (`Sıkça Sorulan Sorular`)](https://www.ptt.gov.tr/bilgi-bankasi-sikca-sorulan-sorular) – 50 kg / 200 desi city & 30 kg / 150 desi district doorstep limits, APS Kurye 2 kg / 50 cm, ID & 18+ signature, customs presentation & €150 book exemption, `info@ptt.gov.tr`
- [PTT: Contact (`İletişim Bilgileri`)](https://www.ptt.gov.tr/iletisim-bilgileri) – 24/7 `444 1 788`, WhatsApp via Call Centre SMS, Live Chat, `@PTT_DestekEkibi`, accessibility SMS `0312 309 59 13`, fax `+90 312 309 51 44`, KEP `ptt@hs01.kep.tr`
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^KP\d{11}$` high-confidence rule, `^[A-Z]{2}\d{9}TR$` S10 preferred rule, 13-digit numeric support, Turkish status wording map, weight/pickup-office extraction and local wall clocks
:::
