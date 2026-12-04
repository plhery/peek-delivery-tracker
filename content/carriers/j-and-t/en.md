---
title: J&T Express tracking: Southeast Asia numbers, statuses, help
description: Track a J&T Express parcel in Indonesia, the Philippines and Southeast Asia: JX/JY/JD numbers, status meanings, claim rules and 021-8066-1888 / (02) 8911-1888.
slug: j-and-t-tracking
published: 2026-11-28
updated: 2026-11-28
---

Track a **J&T Express** parcel in Indonesia, the Philippines, Malaysia, Thailand or Vietnam by pasting its `JX`, `JY`, `JD`, `JO`, `JP`, `JT` or 12-digit waybill number (or `jtexpress.ph` tracking link) into the box above. Founded in Indonesia in 2015 as **PT. Global Jet Express** and expanded across Southeast Asia (including Malaysia and Vietnam in 2018 and the Philippines, Thailand, Singapore and Cambodia in 2019), J&T Express operates **365 days a year** including weekends and public holidays. You can look up a shipment on [jtexpress.ph/track-and-trace](https://www.jtexpress.ph/track-and-trace) or [jet.co.id/track](https://jet.co.id/track), or follow it in Peek with automatic updates. (For shipments handled by J&T's separate national networks, see [J&T Express China](carrier:j-and-t-cn), [J&T Express UK](carrier:j-and-t-uk), [J&T Express Germany](carrier:j-and-t-de), [J&T Express Australia](carrier:j-and-t-au), [J&T Express Brazil](carrier:j-and-t-br), [J&T Express Mexico](carrier:j-and-t-mx) and [J&T Express Middle East](carrier:j-and-t-middle-east).)

## J&T Express tracking number: what it looks like

J&T Express Southeast Asia uses two-letter + 10-digit waybills (`JX`, `JY`, `JD`, `JO`, `JP` and similar `J`-prefixes), 15-character `JT` codes and 12-digit numeric waybills. With invented digits:

| Input | What it is |
| --- | --- |
| `JX4829173605` / `JY4829173605` | `JX` or `JY` followed by 10 digits (12 characters total): Peek detects J&T Express straight away. |
| `JD4829173605` | `JD` (or `JO` / `JP`) followed by 10 digits: Peek recognises J&T Indonesia's waybill prefix and queries J&T Express automatically alongside matching carriers. |
| `JT4829173605142` | `JT` followed by 13 digits (15 characters): shared with J&T China; tap "Change" and choose J&T Express under "Fits this number" if needed. |
| `JX482917360514` | Twelve digits after `JX` instead of ten: too long for a J&T waybill. Check your receipt or marketplace order page for extra digits. |
| `https://www.jtexpress.ph/track-and-trace?flag=1&waybillNo=JX4829173605` | Full `jtexpress.ph` tracking link: Peek selects J&T Express straight away and extracts `waybillNo` automatically. |

Plain 12-digit numeric J&T waybills are also supported — paste the number, tap "Change" and choose J&T Express under "Fits this number". Spaces, dashes and lower case don't matter.

**Where to find it.** The drop-point receipt, marketplace order page (such as Shopee, Lazada or TikTok Shop) or J&T Express mobile app lists your waybill number (*resi*) as soon as the seller books or hands over the parcel. If you don't have a number yet, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## J&T Express tracking statuses explained

Peek queries J&T Express's tracking router directly (`customerapp.jntexpress.id`) in English, mapping each numeric scan code to a standard stage while keeping the scanning town/province (for non-departure scans) and stripping courier names, phone numbers, GPS coordinates and proof-of-delivery links:

| J&T Express shows | What it means for you | Peek shows |
| --- | --- | --- |
| `Pick-Up` (code `10` / `210`) | Collected by a J&T courier or dropped off at a J&T Drop Point (`Package has been processed at …`). | "Received by carrier" |
| `On Shipping` (code `50` / `92`) | Departed a sorting centre or arrived at the next transit centre or drop point (`Package will be departed to …` / `Package has been arrived at …`). | "In transit" |
| `On Delivery` (code `94`) | Out with a local J&T courier for delivery today (`Package will be delivered`). | "Out for delivery" |
| `On Hold` (code `110`) | Delivery delayed or held (`Shipment process is being delayed for the reason: …`), such as recipient unreachable (`Telepon tidak diangkat atau non-aktif`), rescheduled delivery (`Reschedule waktu pengiriman`), mis-sort (`TLC Salah, sehingga paket salah sortir`), awaiting delivery confirmation (`Menunggu konfirmasi Untuk Delivery`) or prohibited contents (`Barang dilarang kirim`). | "Needs attention" |
| `Delivered` (code `100`) | Delivered and signed for (`Package has been delivered to …`). | "Delivered" |

**Times and privacy.** J&T Express returns local wall-clock timestamps without a UTC offset (Indonesia spans three time zones). Peek omits courier names, phone numbers, internal remarks, coordinates, proof-of-delivery images and automatic system-network placeholder towns.

## Services, delivery times, liability and claim deadlines

According to J&T Express Indonesia's [Services](https://jet.co.id/services), [FAQ](https://jet.co.id/information/faq) and [Delivery Terms & Conditions](https://jet.co.id/information/terms) (updated 1 September 2026) and J&T Express Philippines' [homepage](https://www.jtexpress.ph/):

- **365-day operations:** J&T Express drop points and delivery networks operate every day of the year, including weekends and national holidays.
- **Indonesia transit estimates & services (`jet.co.id`):** Services covering all of Indonesia list **2–7 days**, one covering Java, Bali, Kalimantan, Sumatra, Sulawesi and Batam lists **1–3 days**, and one from Java to Sumatra, Kalimantan, Sulawesi and Bali lists **7–17 days** (estimates depend on the destination area).
- **Philippines transit estimates & services (`jtexpress.ph`):** **Standard Shipping (EZ)** delivers nationwide in **1–3 days** via land or sea; **J&T Super** provides faster air transport to Visayas and Mindanao; **Plant Shipping** handles live plants; **International Shipping** runs from the Philippines to places such as Indonesia, Malaysia, Singapore, Hong Kong, Mainland China and Thailand; pouch weight limits under Max Sulit Saya are 3 kg (Small), 5 kg (Medium/A4) and 8 kg (Large/A3).
- **Substitute recipients:** Under J&T Indonesia's Delivery Terms, a parcel may be delivered to a substitute recipient at the delivery address (such as a family member, household staff, security guard, receptionist or colleague).
- **Indonesia claim deadlines & liability cap:** Uninsured J&T ECO, EZ and HBO non-document parcels are capped at the shipment value or **Rp 1,000,000**, whichever is lower (higher coverage requires Additional Protection). Senders must file **damage or partial-loss claims within 3 calendar days of delivery** (with proof of value, ID, waybill and an **unboxing video**), and **total-loss claims within 30 calendar days** of the parcel's last tracking status.

## J&T Express parcel stuck, on hold or missing

- **`On Hold` (`Telepon tidak diangkat atau non-aktif` / `Reschedule waktu pengiriman`).** The courier could not reach you by phone or delivery was rescheduled. Keep your phone line open and contact J&T customer service with your waybill to confirm your address and delivery window.
- **No updates for several days.** Inter-island sea/land transfers or peak marketplace sales (such as 11.11 / 12.12) can pause scans between hubs. See [why tracking stops updating](guide:tracking-not-updating).
- **Delivered to someone else, damaged or lost.** Check with household members, reception or building security first (substitute recipients are permitted), record an unboxing video immediately if packaging looks damaged, and contact the online seller or J&T within the claim window (**3 calendar days** for damage/partial loss in Indonesia). See [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel), [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## J&T Express contact numbers and customer service

As read on 28 November 2026, J&T Express's [Indonesia Contact](https://jet.co.id/about/contact) and [Philippines Contact](https://www.jtexpress.ph/contact-us) pages list:

- **Indonesia (PT. Global Jet Express):** Hotline `021-8066-1888` (`+62 21-8066-1888`), email `jntcallcenter@jet.co.id`, global escalations `escalations@jntexpress.id`, live chat and WhatsApp via [jet.co.id/about/contact](https://jet.co.id/about/contact).
- **Philippines (J&T Express Philippines, 24/7):** Hotline `(02) 8911-1888` (`+63 2 8911-1888`), general inquiries `customerCA@jtexpress.ph`, escalations `escalations@jtexpress.ph`, official Facebook Messenger via [jtexpress.ph/contact-us](https://www.jtexpress.ph/contact-us) (HQ: 20th & 21st Floors, Ecoprime Building, BGC, Taguig City).
- **Official trackers:** [jtexpress.ph/track-and-trace](https://www.jtexpress.ph/track-and-trace) and [jet.co.id/track](https://jet.co.id/track).

For marketplace purchases (Shopee, Lazada, TikTok Shop), open a dispute or support ticket inside the marketplace app as well so buyer protection stays active.

## Track a J&T Express parcel with Peek

- **A `JX` or `JY` waybill or `jtexpress.ph` link:** Paste your number (for example `JX4829173605` or `JY4829173605`, both invented) or `jtexpress.ph/track-and-trace?flag=1&waybillNo=…` link into [Peek](/). Peek shows "Detected carrier" for J&T Express straight away.
- **A `JD`, `JO`, `JP`, `JT` or 12-digit number:** Paste it into Peek. For Indonesian `JD`/`JO`/`JP` codes, Peek shows "Checking tracking services…" and probes J&T Express automatically, confirming "J&T Express has this parcel." once found; for overlapping `JT` or 12-digit numbers, tap "Change" and pick J&T Express under "Fits this number" (or use "Change carrier" on the parcel screen).

Peek queries J&T Express directly and displays the stage ("Received by carrier", "In transit", "Out for delivery", "Needs attention", "Delivered"), up to 100 scan events with town/province and local wall-clock times (omitting courier names, phones, GPS coordinates and proof-of-delivery photos). J&T's router supplies no expected delivery date. Tap "Open the J&T Express website" to open your waybill on `jtexpress.ph`, or "Get help from J&T Express" to open J&T's contact page.

While no scans have been published yet, Peek shows "Waiting for J&T Express" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (every 2 minutes when out for delivery today from 06:00 on the carrier's clock, while J&T Express's own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to J&T Express yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and cannot reschedule couriers, change delivery addresses or submit claims.

## Questions about J&T Express tracking

### Does J&T Express deliver on weekends and public holidays?

Yes — both J&T Express Indonesia and J&T Express Philippines state that their drop points and courier networks operate **365 days a year**, including weekends and national holidays.

### How long does J&T Express delivery take in Indonesia and the Philippines?

J&T Indonesia lists **1–3 days** for a service covering Java, Bali, Kalimantan, Sumatra, Sulawesi and Batam, **2–7 days** across all Indonesia and **7–17 days** for one from Java to Sumatra, Kalimantan, Sulawesi and Bali. J&T Philippines lists **1–3 days** nationwide for Standard Shipping (EZ), with faster air shipping via J&T Super to Visayas and Mindanao.

### What does `On Hold` mean on J&T Express tracking?

Code `110` (`On Hold`) flags a problem shipment — typically because the courier could not reach your phone (`Telepon tidak diangkat atau non-aktif`), delivery was rescheduled (`Reschedule waktu pengiriman`), or the parcel was mis-sorted (`TLC Salah, sehingga paket salah sortir`). Contact J&T support or keep your phone reachable to complete delivery.

### What is the claim deadline and compensation limit for J&T Express Indonesia?

Under J&T Indonesia's Delivery Terms (1 September 2026), senders must report damage or partial loss within **3 calendar days** of delivery (with an unboxing video) and total loss within **30 calendar days** of the last status. Uninsured ECO, EZ and HBO non-document parcels are capped at the item's value or **Rp 1,000,000**, whichever is lower.

### How do I contact J&T Express customer service?

In Indonesia, call `021-8066-1888` or email `jntcallcenter@jet.co.id` (`escalations@jntexpress.id` for global escalations). In the Philippines, call `(02) 8911-1888` (24/7) or email `customerCA@jtexpress.ph` (`escalations@jtexpress.ph` for escalations).

:::sources
- [J&T Express Indonesia: Home, Company Profile, Services & FAQ](https://jet.co.id/services) – PT. Global Jet Express (est. 2015), 365-day operations, Indonesia transit estimates (1–3 / 2–7 / 7–17 days), SE Asia expansion
- [J&T Express Indonesia: Delivery Terms & Conditions](https://jet.co.id/information/terms) – updated 1 Sep 2026, substitute recipients, Rp 1,000,000 uninsured cap (ECO/EZ/HBO), 3-day damage/partial-loss claim with unboxing video, 30-day total-loss claim
- [J&T Express Indonesia: Contact Us](https://jet.co.id/about/contact) – `021-8066-1888`, `jntcallcenter@jet.co.id`, `escalations@jntexpress.id`, WhatsApp & live chat
- [J&T Express Philippines: Home & Contact Us](https://www.jtexpress.ph/contact-us) – launched 2019, 24/7 support, Standard EZ (1–3 days), J&T Super, Plant Shipping, International Shipping, Max Sulit Saya pouch limits (3/5/8 kg), `(02) 8911-1888`, `customerCA@jtexpress.ph`, `escalations@jtexpress.ph`, BGC Taguig HQ
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^JX\d{10}$` / `^JY\d{10}$` high-confidence rules, `^J[DOPXY]\d{10}$` Indonesian router recognition, `^JT\d{13}$` & `^\d{12}$` low-confidence rules, `jtexpress.ph?waybillNo=` link rule, scan codes (`10`/`210`/`50`/`92`/`94`/`100`/`110`), Indonesian hold reasons, stripped PII/POD/GPS and local clocks
:::
