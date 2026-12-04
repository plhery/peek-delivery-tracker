---
title: Ozon tracking: order numbers and statuses in English
description: Track an Ozon (Ozon Rocket) order in English: dashed order numbers, Russian delivery and customs statuses translated, pickup points and tracking.ozon.ru.
slug: ozon-tracking
published: 2026-11-02
updated: 2026-11-27
---

Track an Ozon (Ozon Rocket / Ozon Доставка) order in Russia, Belarus or Kazakhstan by pasting your order number **with its dashes** (three digit groups like 8-4-1 or 10-4-1, or a `PL-` code) in the box above or on tracking.ozon.ru. Peek reads Ozon's tracker directly without an account, shows English status labels alongside Ozon's Russian steps, and the tables below explain Ozon's delivery, pickup-point (`Заказ в пункте выдачи`) and customs steps.

## Ozon tracking number: what it looks like

Peek knows two shapes for Ozon, and both are written with dashes. The dashes matter: without them, the digits look like other carriers' numbers. With invented digits:

| Number (invented) | What it is |
| --- | --- |
| `48291057-0362-1` | 8 digits, 4 digits and 1 digit, joined by dashes. Peek names Ozon from this shape at once. |
| `4829105736-2841-2` | The same with 10 digits at the start. Peek names Ozon too. |
| `4829105703621` | The first number without its dashes, or with spaces instead of dashes. DPD France, Ukrposhta and other carriers have 13-digit numbers, so the digits alone don't tell Peek it's Ozon. Added from Russia, Belarus or Kazakhstan, Peek asks Ozon first whether it knows the number; from elsewhere it asks Ozon last, once the other carriers and the tracking services haven't found it. Type the dashes back in, or pick Ozon yourself (below). The same goes for 15 digits, a length FedEx and others use. |
| `PL-482910-57362` | PL, 6 digits, then more letters or digits, with dashes. Peek names Ozon. |
| `PL-482910-5736` | PL with exactly 10 digits is also the shape of Amazon's numbers. Peek takes it for an [Amazon](carrier:amazon-logistics) number and doesn't let you pick Ozon for it, so it can't follow it with Ozon. |

Lower case doesn't matter: `pl-` works like `PL-`. Can't find your number? See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## Ozon tracking statuses in English

Peek's code lists the steps Ozon's tracker shows, in Russian. Peek reads that tracker and shows these steps in the same Russian words, except `Заказ в работе`, `Заказ на пути к границе страны назначения` and `Заказ прибывает на приграничный пункт`, which it leaves out (see "Track an Ozon order with Peek").

**In your country.** Roughly in the order an order gets them:

| Ozon says | What it means for you |
| --- | --- |
| `Передается в доставку` | The seller has packed your order and is handing it over for delivery. Ozon may not have it yet. |
| `Заказ принят перевозчиком.` | The carrier has accepted the order: it is on its way. |
| `Заказ отправили на сортировочный терминал`, `Заказ отправлен на сортировочный терминал.` | Sent to a sorting centre. |
| `Заказ покинул сортировочный терминал.` | It has left the sorting centre. |
| `Заказ ожидает отправки в город получателя.` | It is waiting to be sent on to your city. |
| `Заказ везут в город получателя` | It is on its way to your city. |
| `Заказ везут` | It is on its way. |
| `Заказ передали в курьерскую доставку` | Handed to courier delivery. The courier then calls you to agree a time. |
| `Заказ в пункте выдачи` | It is at your pickup point. Go and collect it. |
| `Заказ получен в пункте выдачи.` | You collected it at the pickup point or post office: delivered. |
| `Заказ успешно доставлен получателю.` | Delivered. Ozon's tracker says this when the order didn't go to a pickup point or post office, such as when a courier brings it. |
| `Заказ отменён` | The order was cancelled. |
| `Заказ в работе` | The order is in progress. Ozon's tracker shows it as a placeholder, not as a step of the journey. |

**From another country.** An order sent from abroad also gets customs steps, roughly in this order:

| Ozon says | What it means for you |
| --- | --- |
| `Заказ везут на таможню в стране отправления` | It is on its way to customs in the country it was sent from. |
| `Заказ привезли на таможню для экспортного таможенного оформления` | It is at export customs in that country. |
| `Заказ покинул зону экспортного таможенного оформления` | It has left export customs. |
| `Заказ на пути к границе страны назначения` | It is on its way to the border of your country. |
| `Заказ прибывает на приграничный пункт` | It is arriving at the border crossing. |
| `Заказ привезли в страну назначения` | It has arrived in your country. |
| `Заказ передан на импортное таможенное оформление.` | Handed to import customs in your country. |
| `Заказ проходит импортное таможенное оформление` | It is going through import customs. |
| `Заказ выпущен импортной таможней.` | Released by import customs: on its way again. |
| `Импортная таможня задержала заказ` | Import customs is holding the order for a further check. |

## How Ozon delivers: courier or pickup point

The steps tell you which way your order comes.

**To your door.** After `Заказ передали в курьерскую доставку`, a courier brings the order and calls you first to agree a time. The last step is `Заказ успешно доставлен получателю.`

**To a pickup point.** Wait for `Заказ в пункте выдачи`, then go and collect it. Once you have it, Ozon's tracker shows `Заказ получен в пункте выдачи.` It uses the same words when you collect an order at a post office.

Peek couldn't read Ozon's website, so this page gives no delivery times, opening hours, holding periods or rules for delivery attempts. Ask Ozon about them. See also [uncollected parcels](guide:uncollected-parcel) and [missed deliveries](guide:missed-delivery).

**From abroad.** The customs steps above show where an order from another country is. This page gives no customs rules or fees: Peek couldn't check them on an official page. See [parcels held at customs](guide:customs).

## Ozon order not arriving or tracking stuck

**Nothing yet, or only `Передается в доставку`.** The seller may not have handed the order over yet, or Ozon's tracker doesn't have the number yet. Peek keeps asking. If you added the number without its dashes, pick Ozon for it with "Change carrier".

**Peek is behind Ozon's tracker.** When Ozon's tracker doesn't answer Peek, a tracking service fills in, and it can lag behind Ozon. Compare with tracking.ozon.ru before you worry.

**No new step for days.** If the newest step is four or more days old while Peek shows "Label created", "Received by carrier" or "In transit", Peek flags it with that step's day: "No tracking update since Mon 12 Oct". More in [why tracking stops updating](guide:tracking-not-updating).

**`Импортная таможня задержала заказ`.** Customs is checking the order. Wait for `Заказ выпущен импортной таможней.` If nothing changes for a long time, ask Ozon about it.

**`Заказ отменён`.** The order was cancelled, so it won't come. Ask Ozon, or the shop you bought from, about a refund.

**Delivered, but nothing came.** Check whether someone collected it for you, then contact Ozon. More in [delivered but not received](guide:delivered-not-received).

**Lost.** Contact Ozon, or the shop you bought from, about your order. See [lost parcels](guide:lost-parcel).

## Ozon customer service and contact

Peek couldn't read Ozon's website, so this page lists no phone number or email: Peek gives only contacts read on a carrier's own pages. Ozon's tracker is tracking.ozon.ru.

For an order you bought on Ozon, contact Ozon about it. For an order from another shop, ask that shop first: it booked the delivery.

## Track an Ozon order with Peek

[Peek](/) follows an Ozon number with the number alone: no account, no phone number and no code.

- **With its dashes.** Peek names Ozon at once ("Detected carrier") and files the parcel under Ozon.
- **Without its dashes.** Peek can't tell the carrier by the digits alone. Paste it all the same: Peek follows more than 4,500 carriers. While it asks the carriers whose numbers have this shape, and tracking services, it shows "Checking tracking services…". Added from Russia, Belarus or Kazakhstan, Ozon is the first of them; from elsewhere, Peek asks Ozon last, once the other carriers and the tracking services haven't found the number. If the tracking services name Ozon, with dated steps, Peek files the parcel under Ozon by itself. Or press "Change" and search for Ozon. On a parcel you've already added, use "Change carrier".
- **A link.** Paste a tracking.ozon.ru link with the number in it (`track=`), or a rocket.ozon.ru tracking link (`SearchId=`), and Peek tracks that number with Ozon.

**Where the steps come from.** Peek reads Ozon's tracker and shows each step in Ozon's Russian words, as in the tables above, with its time, and Ozon's expected delivery dates. Peek keeps the time zone Ozon gives with a time, reads a time without one as Moscow time, and shows them in your device's time zone; on peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and its name. Ozon gives no place for a step, so there's no map. Until Ozon's tracker knows the number, Peek shows "Waiting for Ozon", or "No tracking history yet" for a number added without a carrier. When Ozon's tracker doesn't answer Peek, Peek asks tracking services instead, ParcelsApp, Ship24 and 17TRACK in turn, and shows the history of the first one that has the parcel, in that service's words, which can be behind tracking.ozon.ru. Peek's Ozon lookup doesn't take a `PL-` number: Peek shows "Check the tracking number" for it until a tracking service has the parcel.

**The link on the parcel's page.** "Open the Ozon website" opens the number on Ozon's tracker. If a tracking service filled in, the link opens that service instead, such as "Open the ParcelsApp website".

**Another carrier's parcel.** Peek keeps Ozon's number without its dashes. Until Ozon's tracker has shown the parcel, a check that gets nothing from it also asks, in the parcel's first 30 days and before the tracking services, some carriers whose numbers have as many digits, such as Ukrposhta and Delhivery for 13, or Hermes Germany and BRT for 15. If one of them shows the parcel moving, Peek moves the parcel there and shows "Swapped automatically from Ozon".

**Another carrier delivering.** If a tracking service names another carrier for your parcel, with that carrier's number, and Peek reads that carrier's own tracking, Peek asks it too. Once it shows a scan at least as recent as the service's latest, Peek follows the parcel there.

**Checks and alerts.** While you have the parcel open, or on its delivery day with notifications on, and Ozon's tracker answers, Peek checks up to every 10 minutes; otherwise, and after two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), hourly. While a tracking service has the parcel, Peek checks it hourly, and up to every 15 minutes on the day it is out for delivery while you have it open or notifications are on. Once a day passes without a new step, it checks every 3 hours. In either case, it checks every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. It can notify you of "Every scan", "Important steps" or "Delivery only". For a pickup point, choose "Important steps": "Delivery only" doesn't tell you when the order is ready to collect. Peek can't contact Ozon or the seller for you.

## Questions about Ozon tracking

### What does an Ozon tracking number look like?

Peek links two shapes to Ozon, both with dashes: digits in three groups, 8 or 10 digits, then 4, then 1, such as `48291057-0362-1`, and numbers starting with `PL-`, such as `PL-482910-57362`. Type the dashes: without them, Peek can't tell the number is Ozon's.

### Why doesn't Peek recognise my Ozon number?

You probably typed it without its dashes, or with spaces. Type it again as `48291057-0362-1`, with your own digits, or press "Change" and pick Ozon.

### What does "Заказ в пункте выдачи" mean on Ozon tracking?

Your order has arrived at your pickup point and is ready to collect (choose "Important steps" notifications in Peek so you hear as soon as it arrives). Once you collect it, Ozon shows `Заказ получен в пункте выдачи.`

### Can I track an Ozon order in English?

Yes. Paste the dashed order number into Peek to see English stage labels ("In transit", "At customs", "Ready for pickup", "Delivered") and expected delivery dates alongside Ozon's Russian scan history, all converted to your device's time zone.

### What do "Импортная таможня задержала заказ" and "Заказ отменён" mean?

`Импортная таможня задержала заказ` means import customs is holding a cross-border order for further inspection — wait for `Заказ выпущен импортной таможней.` or contact Ozon if it stays stuck. `Заказ отменён` means the order was cancelled, so ask Ozon or the shop for a refund.

:::sources
- [Universal Parcel Scraper: Ozon](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ozon-logistics) – names, countries, the two number shapes and their dashes, tracking.ozon.ru and rocket.ozon.ru links, what Peek reads from tracking.ozon.ru and leaves out, the Russian steps of Ozon's tracker and their meaning, the courier's call, collection at a pickup point or post office
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – the carriers sharing 13 and 15 digits, Amazon's numbers, the order of tracking services, carriers asked in a parcel's first 30 days, hand-overs a tracking service names
:::
