---
title: Kazpost (QazPost) tracking: KZ S10 numbers and statuses
description: Track a Kazpost (QazPost) parcel by 13-character S10 number or post.kz link: scan meanings, parcel lockers, redirection rules and 1499 support.
slug: kazpost-tracking
published: 2026-11-29
updated: 2026-12-14
---

Track a **Kazpost** (also branded **QazPost**, JSC "Kazpost" / АО «Казпочта») parcel by pasting its 13-character international S10 tracking number — or a post.kz tracking link — in the box above. Kazpost is the national postal operator of the Republic of Kazakhstan, handling domestic and international mail, EMS express deliveries, parcel supermarkets and automated parcel lockers (postamats). You can track on [qazpost.kz/en](https://qazpost.kz/en) or the QazPost.kz mobile app, or let [Peek](/) check Kazpost's tracker automatically.

## Kazpost tracking number: format and where to find it

Kazpost tracks standard 13-character UPU S10 postal codes: two Latin letters (such as `RR`, `EE`, `CP` or `LM`), nine digits (the ninth is a UPU check digit) and a two-letter origin country code (`KZ` for items posted in Kazakhstan, or the sending post's country code such as `CN` for inbound international mail). All examples below are invented (with valid S10 check digits):

| Example (invented) | What it is |
| --- | --- |
| `RR482917367KZ` | Registered letter or small packet from Kazakhstan (`KZ`). Valid S10 numbers starting A, C, E, G, L, P, R or U and ending `KZ` are named as **Kazpost** at once, except `PS` and `PZ` numbers, which Peek checks with Kazpost and Bulgarian Posts or Chronopost. |
| `EE482917367KZ` | EMS express item from Kazakhstan (`KZ`): named as **Kazpost** at once. |
| `CP482917367KZ` | Standard parcel from Kazakhstan (`KZ`): named as **Kazpost** at once. |
| `BX482917367KZ` | Valid `KZ` S10 number starting with another letter: Peek asks **Kazpost** ahead of [Chronopost](carrier:chronopost). `XR`, `XT`, `XU`, `XW` and `XY` numbers are named as Chronopost. |
| `https://post.kz/services/postal/RR482917367KZ` | Kazpost post.kz tracking link (`/services/postal/...` or `/mail/search/track/...`): Peek selects **Kazpost** straight away. |

Spaces and dashes are ignored when you paste a number.

**Inbound parcels from abroad.** Kazpost's tracker also follows inbound S10 items ending in another country's code (such as `CN` from [China Post](carrier:china-post) or `RU` from [Russian Post](carrier:russian-post)). Paste the S10 code and, if you want Kazpost's destination scans directly, click "Change" and choose **Kazpost** (searching QazPost or Казпочта also finds it). For missing numbers, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What Kazpost tracking statuses mean

Kazpost's tracker returns short status codes together with Russian descriptions from its official mapping dictionary. Peek reads the Russian wording, drops internal paperwork and cancelled correction (`_UNDO`) codes, and maps the main scans as follows:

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

**Clocks and fields.** Kazpost reports each scan in the scanning office's local wall clock without a time-zone offset: Peek dates each scan on its place's time zone and displays times in your device's time zone; on peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and its name. Peek also extracts the parcel weight in kilograms, the destination country and, once an item waits for collection, the pickup branch or locker name and address. Sender/recipient names, street addresses and phone numbers are omitted; Kazpost's tracker does not return an estimated delivery date.

## Delivery options, parcel lockers and redirection

According to QazPost's official [English](https://qazpost.kz/en) and [Russian](https://qazpost.kz/ru) portals:

- **Parcel Supermarkets (Супермаркет посылок):** Self-service postal branches where you collect or send a parcel yourself without spending much time.
- **Parcel Lockers (Postamats / Почтоматы):** Automated locker terminals in shopping centres and business centres, most of them open outside working hours and even around the clock, with compartments in three parcel sizes.
- **Redirecting a parcel:** QazPost's FAQ notes that parcel redirection requires three conditions: the parcel status must be `Прибыло и ожидает` (arrived and awaiting pickup), the recipient's mobile phone number must be listed on the shipment, and the origin and destination postal codes must be valid.
- **Customs clearance:** In Kazpost's tracker, an international parcel can show `Передано на таможенный досмотр` (handed to customs inspection) before `Выпущен с таможни` (released from customs). See [parcels held at customs](guide:customs).
- **Hybrid electronic mail:** Delivered within 1–2 working days of dispatch; tracking numbers are assigned at 15:00 on the same working day (if sent before 15:00) or 15:00 on the next working day.

## When a Kazpost parcel is stuck, missing or waiting

- **No record found yet:** Kazpost's tracker returns no record when an S10 item has not entered its system yet, and an invalid check digit prevents lookup. Double-check the 13 characters against your receipt or merchant email.
- **Quiet during international transit or customs:** Long pauses between `Отправлено в страну назначения` and arrival at the destination exchange office — or during `Передано на таможенный досмотр` — are common. See [tracking that isn't updating](guide:tracking-not-updating).
- **Can't redirect a parcel:** Check that the parcel already shows `Прибыло и ожидает`, your mobile number is on the shipment and both postal codes are valid.
- **Missing, damaged or returned parcel:** Contact the sender or shop, and Kazpost's Contact Center (1499 or 1499@kazpost.kz) or its online appeal form on [post.kz/appeal](https://post.kz/appeal). See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## How to contact Kazpost

As read on qazpost.kz and post.kz on 14 December 2026:

- **Contact Center short number (Kazakhstan):** 1499 — 09:00–21:00 for courier requests and general enquiries; 24.30 KZT/min from mobiles, free from landlines and via Qpost.
- **Contact Center phone:** +7 727 259 06 05 (free for Almaty callers; 7 KZT/min from other regions of Kazakhstan).
- **Support email:** 1499@kazpost.kz.
- **Telegram bot:** @KazPostBot.
- **Online appeal & help:** [post.kz/appeal](https://post.kz/appeal) (requires an electronic digital signature to submit the online form), [post.kz/help/faq-new](https://post.kz/help/faq-new) and [qazpost.kz/en](https://qazpost.kz/en) / QazPost.kz mobile app.
- **Chancellery & Astana office:** +7 7172 580 560 (ext. 1357, 1300), kazpost@kazpost.kz; Republic of Kazakhstan, Z10K9G8, Astana, Beibitshilik Ave., 37.

## Tracking Kazpost parcels with Peek

- **Standard `KZ` S10 number (`RR482917367KZ`):** Paste it into [Peek](/). Valid S10 numbers starting with A, C, E, G, L, P, R or U and ending `KZ` are named as **Kazpost** at once ("Detected carrier"), except `PS` and `PZ` numbers, which Peek also checks with Bulgarian Posts or Chronopost.
- **Other `KZ` S10 number (`BX482917367KZ`):** For valid `KZ` S10 numbers starting with another letter (but not `XR`, `XT`, `XU`, `XW` or `XY`, which are Chronopost's), Peek asks **Kazpost** ahead of [Chronopost](carrier:chronopost) and shows "Kazpost has this parcel." once Kazpost answers.
- **post.kz link:** Pasting a post.kz/services/postal/... or post.kz/mail/search/track/... link selects **Kazpost** immediately.
- **Inbound non-`KZ` S10 number:** Paste the S10 code, click "Change" (or "Change carrier" on the parcel page) and pick **Kazpost** to read Kazpost's domestic scan history directly.

Peek reads Kazpost's tracker directly for both the item summary and its scan history, displaying the current stage ("Received by carrier", "In transit", "At customs", "Out for delivery", "Delivery attempted", "Ready for pickup", "Delivered", "Returned to sender" or "Needs attention"), newest-first scans in your time zone, parcel weight in kg, destination country and pickup branch or postamat address when waiting for collection. The "Open the Kazpost website" link opens the parcel on post.kz, or the post.kz link you added it from; while only a tracking service has answered, the link under the number is that service's.

If Kazpost does not know the number yet, Peek shows "Waiting for Kazpost" and keeps checking; after two days with no match, it displays "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Peek checks Kazpost hourly. While you have the parcel open or on delivery day with notifications enabled, it checks directly up to every 10 minutes, and up to every 2 minutes from 6 a.m. on the newest scan's clock (local time) once it is out for delivery while Kazpost's own tracker answers. That 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the day it is out for delivery while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery.

After four days without a scan while the parcel is on "Label created", "Received by carrier" or "In transit" (not "At customs"), Peek shows "No tracking update since Mon 12 Oct". On "Received by carrier" or "In transit", it also shows "Parcels often go quiet on long flights, at customs or over a weekend." — or, after three weeks without news, "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." — alongside a "Get help from Kazpost" link to post.kz/help/faq-new. A shipment still on "Label created" gets neither note nor link: after 24 hours without a handover scan, Peek says "The sender hasn’t handed it to Kazpost yet."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking only and cannot redirect a parcel or file a post.kz/appeal claim for you.

## Questions about Kazpost tracking

### What does a Kazpost tracking number look like?

Kazpost uses 13-character international UPU S10 codes: two Latin letters, nine digits (including a check digit) and two letters for the sending country — ending in `KZ` for mail sent from Kazakhstan (for example `RR482917367KZ` or `EE482917367KZ`).

### Where can I collect a Kazpost parcel?

Kazpost delivers to post office branches, self-service Parcel Supermarkets (Супермаркет посылок) and automated parcel lockers (postamats) in places such as shopping and business centres; most lockers are open outside working hours, and even around the clock.

### Why can't I redirect my Kazpost parcel?

QazPost's FAQ states that redirection only works when three conditions are met: the parcel already has the status `Прибыло и ожидает`, the recipient's mobile number is attached to the shipment, and both the origin and destination postal codes are valid.

### How long does Kazpost hybrid mail take?

According to QazPost's FAQ, hybrid electronic mail is delivered within 1–2 working days of dispatch, with tracking numbers assigned at 15:00 on the same working day (if sent before 15:00) or 15:00 on the next working day.

### How do I contact Kazpost customer support?

Call 1499 inside Kazakhstan (09:00–21:00 for general enquiries; 24.30 KZT/min from mobiles, free from landlines) or +7 727 259 06 05 (free in Almaty, 7 KZT/min elsewhere), email 1499@kazpost.kz, message Telegram bot @KazPostBot, or submit a form on [post.kz/appeal](https://post.kz/appeal).

:::sources
- [QazPost (Kazpost JSC): Official English Portal](https://qazpost.kz/en) – JSC "Kazpost" national postal operator, Contact Center (1499 at 24.30 KZT/min from mobiles and free from landlines, +7 727 259 06 05, 1499@kazpost.kz, 7 KZT/min outside Almaty), Chancellery (+7 7172 580 560, ext. 1357 and 1300, kazpost@kazpost.kz)
- [QazPost (Kazpost JSC): Official Russian Portal](https://qazpost.kz/ru) – FAQ on postamats, parcel supermarkets, S10 tracking format, redirection rules (`Прибыло и ожидает`), hybrid mail timing (1–2 working days, 15:00 numbering)
- [Post.kz: Appeals and Feedback](https://post.kz/appeal) – 1499 hours (09:00–21:00 for courier requests and general questions), free Qpost calls, Astana Beibitshilik Ave. 37 address (`Z10K9G8`), @KazPostBot, online appeal form requiring electronic digital signature
- [Post.kz: Help and FAQ](https://post.kz/help/faq-new) – post.kz help page and @KazPostBot
- [Universal Parcel Scraper: Kazpost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/kazpost) – S10 `KZ` detection rules, post.kz link rules, Russian status dictionary, `_UNDO` correction handling, pickup-point extraction and local office clocks
:::
