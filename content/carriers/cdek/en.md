---
title: CDEK tracking (СДЭК): order numbers and statuses in English
description: Track a CDEK (СДЭК / my.cdek.ru) parcel in English: 11-digit order numbers, Russian status translations, courier vs pickup point steps and carrier matching.
slug: cdek-tracking
published: 2026-11-02
updated: 2026-12-26
---

CDEK (СДЭК, also spelled SDEK) is a courier and logistics network listed in Peek's catalog across Russia, Kazakhstan, Belarus and Serbia, delivering by courier to your door, to pickup points and to parcel lockers. Paste your CDEK order number (or a my.cdek.ru or www.cdek.ru tracking link) in the box above to see your parcel's status in English and CDEK's Russian scan lines, explained in the table below.

## CDEK tracking number: what it looks like

CDEK calls each shipment an order (заказ), so its tracking number is an order number. It is not the shop's order number. CDEK's tracker takes numbers of 5 to 40 letters and digits: its own order numbers, and other numbers it has linked to an order, such as the postal number of a parcel from abroad. Peek links two shared shapes to CDEK. With invented digits:

| Number (invented) | What it is |
| --- | --- |
| `10482917365` | 11 digits starting with `10`: only suggests CDEK, since [GLS Germany](carrier:gls-de), [GLS Switzerland](carrier:gls-ch), [GLS France](carrier:gls-fr), [GLS Austria](carrier:gls-at), GLS Poland, PostLogistics, Coordinadora and Mainfreight have 11-digit numbers too. |
| `AK482917365` | `AK` and 9 digits, also written with a hyphen after `AK`: CDEK's number for an order handled in Kazakhstan. It only suggests CDEK, since [GLS Italy](carrier:gls-it) numbers have this shape too. |
| `48291736548` | 11 digits not starting with `10`. Peek doesn't suggest CDEK for it: check the number, or pick CDEK yourself. |
| `RR482917367CN` | A postal number from abroad, here from [China Post](carrier:china-post). Peek follows it with that post. If CDEK has linked it to an order, pick CDEK to see CDEK's steps. |

Can't find yours? See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## CDEK tracking statuses in English

Each CDEK step has a code, which Peek goes by, and Russian words. CDEK groups its scans under a few big steps, such as `В пути`: Peek shows a big step only when it has no scans. Roughly in order:

| CDEK says | What it means for you | Peek shows |
| --- | --- | --- |
| `Создан` | Created: the order exists in CDEK's system. CDEK may not have the parcel yet. | "Label created" |
| `Назначен курьер` | A courier is on the way to collect the order from the sender. | "Label created" |
| `Курьер забрал заказ у отправителя` | The courier has collected the order from the sender. | "Received by carrier" |
| `Принят на доставку` | Accepted for delivery: CDEK has the parcel. | "Received by carrier" |
| `В пути` | On the way: the big step for the trip between acceptance and the last part. | "In transit" |
| `Принят СДЭК на территории РФ` | A parcel from abroad has entered CDEK's network in Russia. | "In transit" |
| `Отправлен в сортировочный центр` | Sent to a sorting centre. | "In transit" |
| `Прибыл в сортировочный центр` | Arrived at a sorting centre. | "In transit" |
| `Отправлено в г.` and a city | Sent to that city. | "In transit" |
| `Отправлен в пункт доставки` | Sent to the depot that couriers deliver from. | "In transit" |
| `Прибыл в пункт доставки` | Arrived at that depot. | "In transit" |
| `Отправлен в пункт выдачи` | Sent to your pickup point. | "In transit" |
| `Доставляет курьер` | A courier is delivering it: the step that holds the courier's attempts. | "Out for delivery" |
| `Выдан курьеру` | Handed to the courier who brings it. It comes again for each attempt. | "Out for delivery" |
| `Курьер не смог доставить заказ` | The courier couldn't deliver the order. | "Delivery attempted" |
| `Готов к выдаче`, `Поступил. Заберите заказ` | Ready: it has arrived at your pickup point or parcel locker. Go and collect it. | "Ready for pickup" |
| `Вручён` | Handed over to you: delivered. | "Delivered" |
| `Не вручён` | Not handed over: the order ended without reaching you, because nobody collected it or it was refused. | "Needs attention" |

CDEK can also end an order as cancelled, or as partly delivered when you took part of the order and refused the rest. Peek shows "Needs attention" for a cancelled order and "Delivered" for a partly delivered one.

## How CDEK delivers: courier or pickup point

The steps tell you which way your parcel comes.

**To your door.** A parcel at the courier depot (`Прибыл в пункт доставки`) goes out with a courier (`Выдан курьеру`). After a failed attempt, `Выдан курьеру` comes again for the next one.

**To a pickup point or parcel locker.** After `Отправлен в пункт выдачи`, wait for `Поступил. Заберите заказ`: then go and collect it.

CDEK's order page on my.cdek.ru shows the pickup point, its address, contact details and opening hours, and the last day to collect. Peek shows the address and the last day too; look there for the phone and opening hours. CDEK's rules on its main website, cdek.ru, couldn't be read for this page, so it gives no delivery times, holding periods or rules for delivery attempts. See [uncollected parcels](guide:uncollected-parcel), [missed deliveries](guide:missed-delivery) and [parcel lockers](guide:parcel-lockers).

**From abroad.** `Принят СДЭК на территории РФ` means CDEK has taken over a parcel from abroad in Russia. This page gives no customs rules or fees: Peek couldn't check them on an official page. See [parcels held at customs](guide:customs).

## CDEK parcel not arriving or tracking stuck

**Only `Создан`, or no steps.** The sender may not have handed the parcel over yet, or the number has a typo. Peek keeps asking. Check the number against the shop's message, digit by digit, and if nothing changes after a few days, ask the shop when it sent the parcel.

**No new step for days.** After four days without a new step while the parcel is on "Label created", "Received by carrier" or "In transit" (not "At customs"), Peek flags it with that step's day: "No tracking update since Mon 12 Oct". On "Received by carrier" or "In transit", it also shows "Parcels often go quiet on long flights, at customs or over a weekend." — or, after three weeks, "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." — alongside a "Get help from CDEK" link to CDEK's delay FAQ. A parcel still on "Label created" gets neither note nor link: after 24 hours without a handover scan, Peek says "The sender hasn’t handed it to CDEK yet." More in [why tracking stops updating](guide:tracking-not-updating).

**`Курьер не смог доставить заказ`.** The courier couldn't deliver. Another attempt shows as `Выдан курьеру` again. If none comes, ask the shop: it booked the delivery with CDEK.

**`Не вручён`.** The order ended without reaching you. Ask the shop what happens next: a refund, or sending it again. See [returned to sender](guide:returned-to-sender).

**Delivered, but nothing came.** Check whether someone collected it for you, then ask the shop. More in [delivered but not received](guide:delivered-not-received).

**Lost.** The shop booked the delivery with CDEK, so ask the shop first. See [lost parcels](guide:lost-parcel).

## CDEK customer service and contact

CDEK's main website, cdek.ru, couldn't be read for this page, so it lists no phone number or email: Peek gives only contacts read on a carrier's own pages. CDEK's tracker and order pages are on my.cdek.ru.

For an order from a shop, ask the shop first: it booked the delivery.

## Track a CDEK parcel with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick CDEK.

:::sources
- [Universal Parcel Scraper: CDEK](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/cdek) – names, countries, 11-digit `10…` and `AK…` shapes, the numbers CDEK's tracker takes, my.cdek.ru and www.cdek.ru tracking links, codes, Russian wordings and their stages, what the order page shows and what Peek keeps, exact times, the site tracker's days, browser fallback, the bot check, the order's own number
- [Universal Parcel Scraper: Qwintry](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/qwintry) – Qwintry's tracker naming CDEK and its number
- [Universal Parcel Scraper: DobroPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/dobropost) – CDEK's steps for the last part of the trip on DobroPost's tracker
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – the carriers sharing the 11-digit and `AK` shapes, the order of tracking services, hand-offs, Belpost for postal numbers in Belarus
:::
