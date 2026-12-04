---
title: Kazpost (QazPost) tracking: KZ S10 numbers and statuses
description: Track a Kazpost (QazPost) parcel by 13-character S10 number or post.kz link: scan meanings, parcel lockers, customs declarations and 1499 support.
slug: kazpost-tracking
published: 2026-11-29
updated: 2026-11-29
---

Track a **Kazpost** (also branded **QazPost**, JSC "Kazpost" / АО «Казпочта») parcel by pasting its 13-character international S10 tracking number — or a `post.kz` tracking link — in the box above. Kazpost is the national postal operator of the Republic of Kazakhstan, handling domestic and international mail, EMS express deliveries, parcel supermarkets, automated parcel lockers (postamats) and smartphone customs clearance (`Keden`). You can track on [qazpost.kz/en](https://qazpost.kz/en) or the QazPost.kz mobile app, or let [Peek](/) check Kazpost's tracking API automatically.

## Kazpost tracking number: format and where to find it

Kazpost tracks standard 13-character UPU S10 postal codes: two Latin letters (such as `RR`, `EE`, `CP` or `LM`), nine digits (the ninth is a UPU check digit) and a two-letter origin country code (`KZ` for items posted in Kazakhstan, or the sending post's country code such as `CN` for inbound international mail). All examples below are invented (with valid S10 check digits):

| Example (invented) | What it is |
| --- | --- |
| `RR482917367KZ` | Registered letter or small packet from Kazakhstan (`KZ`). Peek identifies international post and checks **Kazpost** first. |
| `EE482917367KZ` | EMS express item from Kazakhstan (`KZ`). Peek checks **Kazpost** first. |
| `CP482917367KZ` | Standard parcel from Kazakhstan (`KZ`). Peek checks **Kazpost** first. |
| `https://post.kz/services/postal/RR482917367KZ` | Kazpost `post.kz` tracking link (`/services/postal/...` or `/mail/search/track/...`): Peek selects **Kazpost** straight away. |

Spaces and dashes are ignored when you paste a number.

**Inbound parcels from abroad.** Kazpost's tracker also follows inbound S10 items ending in another country's code (such as `CN` from [China Post](carrier:china-post) or `RU` from [Russian Post](carrier:russian-post)). Paste the S10 code and, if you want Kazpost's destination scans directly, click "Change" and choose **Kazpost** (searching `QazPost` or `Казпочта` also finds it).

**Tracking by phone number.** According to QazPost's FAQ, Kazakhstan's Law on Personal Data and Its Protection does not allow looking up another person's parcels by phone number — to search by phone number on `post.kz` / `qazpost.kz`, that mobile number must first be saved and SMS-verified in your QazPost profile. For missing numbers, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What Kazpost tracking statuses mean

Kazpost's tracking API returns short status codes together with Russian descriptions from its official mapping dictionary (`post.kz/static/new_mappings.json`). Peek requests the Russian dictionary wording, drops internal paperwork and cancelled correction (`_UNDO`) codes, and maps the main scans as follows:

| Kazpost wording (Russian) | What it means | Peek shows |
| --- | --- | --- |
| `Принято почтовое отправление` / `Зарегистрирован` | Accepted at a Kazpost branch or registered for dispatch. | "Received by carrier" |
| `Прибыло в центр сортировки` / `Отправлено из центра сортировки` | Arrived at or departed from a Kazpost sorting centre. | "In transit" |
| `Отправлено в страну назначения` / `Прибыло в учреждение обмена страны назначения` | Exported from the sending post or arrived at the destination international exchange office. | "In transit" |
| `Передано на таможенный досмотр` / `Предъявлено импортной таможне в стране назначения` | Handed to customs inspection or presented to import customs. | "At customs" |
| `Выпущен с таможни` / `Прошло таможенное оформление` | Released from customs / customs clearance complete. | "In transit" |
| `Передано почтальону/курьеру на доставку` | Out with a postal worker or courier for delivery. | "Out for delivery" |
| `Доставка почтальоном/курьером не состоялась` | Delivery by postman or courier could not be completed. | "Delivery attempted" |
| `Ожидает получателя в пункте выдачи` / `Прибытие в постамат` | Waiting for collection at a Kazpost branch, pickup point or parcel locker (postamat). | "Ready for pickup" |
| `Вручено` / `Доставлено курьером` / `Успешно вручено адресату` | Handed over at the branch/pickup point or delivered by courier. | "Delivered" |
| `Почтовое отправление возвращено` / `Возврат из пункта выдачи заказов` | Returned to the sender or returned from the pickup point. | "Returned to sender" |

**Clocks and fields.** Kazpost reports each scan in the scanning office's local wall clock (`DD.MM.YYYY HH:MM:SS`) without a time-zone offset, so Peek keeps those local times rather than converting them. Peek also extracts the parcel weight in kilograms, the destination country and, once an item waits for collection, the pickup branch or locker name and address. Sender/recipient names, street addresses and phone numbers are omitted; Kazpost's API does not return an estimated delivery date.

## Delivery options, parcel lockers and customs (`Keden`)

According to QazPost's official [English](https://qazpost.kz/en) and [Russian](https://qazpost.kz/ru) pages:

- **Parcel Supermarkets (Супермаркет посылок):** Self-service postal branches where you collect or send a parcel yourself without spending much time.
- **Parcel Lockers (Postamats / Почтоматы):** Automated locker terminals in shopping centres and business centres, most of them open outside working hours and even around the clock, with compartments in three parcel sizes.
- **Redirecting a parcel:** QazPost's FAQ notes that parcel redirection requires three conditions: the parcel status must be `"Прибыло и ожидает"` (arrived and awaiting pickup), the recipient's mobile phone number must be listed on the shipment, and the origin/destination postal codes must be valid.
- **Customs declaration (`Keden`) and e-commerce operator:** Kazpost offers **Keden**, a smartphone service for declaring international online purchases by individuals, and participates in the EAEU e-commerce operator pilot (handling delivery, declaration and pre-payment of customs charges for participating foreign online stores). Customs duties in Kazakhstan are paid in tenge (KZT) at the National Bank of Kazakhstan exchange rate on the date the customs declaration is registered. See [parcels held at customs](guide:customs).
- **Hybrid electronic mail:** Delivered within 1–2 working days of dispatch; tracking numbers are assigned at 15:00 on the same working day (if sent before 15:00) or 15:00 on the next working day.

## When a Kazpost parcel is stuck, missing or waiting

- **No record found yet:** Kazpost's tracking API returns no record when an S10 item has not entered its system yet, and an invalid check digit prevents lookup. Double-check the 13 characters against your receipt or merchant email.
- **Quiet during international transit or customs:** Long pauses between `Отправлено в страну назначения` and arrival at the destination exchange office — or during `Передано на таможенный досмотр` — are common. Check if `Keden` requires a customs declaration for inbound orders, and see [tracking that isn't updating](guide:tracking-not-updating).
- **Can't redirect or track by phone:** Make sure your mobile number is verified in your QazPost profile and that the parcel already shows `"Прибыло и ожидает"`.
- **Missing, damaged or returned parcel:** Contact both the sender/shop and Kazpost's Contact Center (`1499` or `1499@kazpost.kz`) or submit an online appeal via `post.kz/appeal`. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## How to contact Kazpost

As read on [qazpost.kz/en](https://qazpost.kz/en) and [qazpost.kz/ru](https://qazpost.kz/ru) on 29 November 2026:

- **Contact Center short number (Kazakhstan):** `1499` (`24.30 KZT/min` from mobile; free from landlines — the English site lists 24/7 while the Russian site notes 09:00–21:00 daily for Qpost free web/app calls).
- **Contact Center phone:** `+7 727 259 06 05` (free for Almaty callers; `7 KZT/min` from other regions of Kazakhstan).
- **Support email:** `1499@kazpost.kz`.
- **Telegram bot:** `@KazPostBot`.
- **Online appeal & web portal:** `post.kz/appeal` (and [qazpost.kz/en](https://qazpost.kz/en) / QazPost.kz mobile app).
- **Central Office:** JSC "Kazpost", `010000, Astana, Beibitshilik St., 37` (chancellery phone `+7 7172 580 560`, ext. `1135`).

## Tracking Kazpost parcels with Peek

- **`KZ` S10 number (`RR482917367KZ`):** Paste it into [Peek](/). Peek recognises the S10 format and asks **Kazpost** first (ahead of [Chronopost](carrier:chronopost)), showing "Kazpost has this parcel." once Kazpost responds.
- **`post.kz` link:** Pasting a `post.kz/services/postal/...` or `post.kz/mail/search/track/...` link selects **Kazpost** immediately.
- **Inbound non-`KZ` S10 number:** Paste the S10 code, click "Change" (or "Change carrier" on the parcel page) and pick **Kazpost** to query Kazpost's domestic scan history directly.

Peek queries Kazpost's tracking API (`post.kz/external-api/tracking/api/v2/`) directly for both the item summary and its scan history, displaying the current stage ("Received by carrier", "In transit", "At customs", "Out for delivery", "Delivery attempted", "Ready for pickup", "Delivered", "Returned to sender" or "Needs attention"), newest-first scans with local office clocks, parcel weight in kg, destination country and pickup branch/postamat address when waiting for collection. Use "Open the Kazpost website" on the parcel page, or "Contact Kazpost support" in its ••• menu, to visit `post.kz`.

If Kazpost does not know the number yet, Peek shows "Waiting for Kazpost" and keeps checking; after two days with no match, it displays "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." While you have the parcel open or on delivery day with notifications enabled, Peek checks Kazpost directly up to every 10 minutes (every 2 minutes from 6 a.m. Almaty time once it is out for delivery). Otherwise it checks hourly. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. After four days without a scan in "Label created", "Received by carrier" or "In transit", Peek shows "No tracking update since Mon 12 Oct" and "Parcels often go quiet on long flights, at customs or over a weekend.", and after three weeks without news it shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to Kazpost yet."

Notifications support "Every scan", "Important steps" or "Delivery only". Peek monitors tracking only and cannot redirect a parcel, submit a `Keden` customs declaration or file a `post.kz/appeal` claim for you.

## Questions about Kazpost tracking

### What does a Kazpost tracking number look like?

Kazpost uses 13-character international UPU S10 codes: two Latin letters, nine digits (including a check digit) and two letters for the sending country — ending in `KZ` for mail sent from Kazakhstan (for example `RR482917367KZ` or `EE482917367KZ`).

### Can I track a Kazpost parcel by phone number?

Yes, but only on Kazpost's own site or QazPost.kz app after adding and SMS-verifying your mobile phone number in your user profile. Under Kazakhstan's personal-data law, Kazpost does not allow searching another person's parcels by phone number.

### Why can't I redirect my Kazpost parcel?

QazPost's FAQ states that redirection only works when three conditions are met: the parcel already has the status `"Прибыло и ожидает"`, the recipient's mobile number is attached to the shipment, and both the origin and destination postal codes are valid.

### How do I clear customs on an international Kazpost parcel?

Kazpost offers **Keden**, a smartphone customs-declaration service for individuals' online purchases, and participates in the EAEU e-commerce operator pilot. Any customs duties are payable in tenge (KZT) at the National Bank of Kazakhstan exchange rate on the declaration registration date.

### How do I contact Kazpost customer support?

Call `1499` inside Kazakhstan (`24.30 KZT/min` from mobile, free from landlines) or `+7 727 259 06 05` (free in Almaty, `7 KZT/min` elsewhere), email `1499@kazpost.kz`, message Telegram bot `@KazPostBot`, or submit a form at `post.kz/appeal`.

:::sources
- [QazPost (Kazpost JSC): Official English Portal](https://qazpost.kz/en) – JSC "Kazpost" national postal operator, Keden smartphone customs declaration, Parcel Supermarkets, postamats, Astana headquarters (`010000, Astana, Beibitshilik St., 37`), Contact Center (`1499`, `+7 727 259 06 05`, `1499@kazpost.kz`, `@KazPostBot`, `post.kz/appeal`)
- [QazPost (Kazpost JSC): Official Russian Portal](https://qazpost.kz/ru) – FAQ on postamats, parcel supermarkets, phone-number lookup restriction under Kazakhstan's personal-data law, redirection rules (`Прибыло и ожидает`), hybrid mail timing (1–2 working days, 15:00 numbering), EAEU e-commerce operator pilot and KZT customs duty payment at NB RK rate
- [Universal Parcel Scraper: Kazpost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/kazpost) – S10 `^[A-Z]{2}\d{9}KZ$` detection (`preferred: true` under `intl-post`), `post.kz` link rules, direct v2 summary+events JSON API adapter, Russian status dictionary, `_UNDO` correction handling, pickup-point extraction and local office clocks
:::
