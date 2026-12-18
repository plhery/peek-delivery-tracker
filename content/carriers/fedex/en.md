---
title: FedEx tracking: numbers, statuses and missed deliveries
description: Track a FedEx parcel by 12-, 15-, 20- or 22-digit number: Delivery exception, Clearance delay and other statuses, customs fees and lost-parcel rights.
slug: fedex-tracking
published: 2026-10-13
updated: 2026-12-18
---

Track a FedEx parcel by pasting your 12-digit, 15-digit, 20-digit FedEx Ground Economy or 22-digit tracking number (or a `fedex.com` tracking link) in the box above, or look it up directly on `fedex.com`. Below you'll find what scans such as `Delivery exception` and `Clearance delay` mean, how UK and Ireland import charges work, and your 30-day rights if an online order doesn't arrive.

## FedEx tracking number: where to find it and how many digits

Look in the shop's shipping email or on your order page. A `fedex.com` tracking link carries the number too. Still nothing? See [where else to find a tracking number](guide:find-tracking-number).

| Shape (invented) | What it is |
| --- | --- |
| `482917360586` | 12 digits: a FedEx tracking number. The last digit is a check digit worked out from the 11 before it. |
| `482917360584197` | 15 digits: a shape Peek also files under FedEx, unless it starts `8880` or `8881` (J&T Express Brazil) or `30000`, `31000` or `36000` ([Andreani](carrier:andreani)). |
| `61294829173605841926` | 20 digits starting `6129` or `7489`: FedEx Ground Economy (formerly SmartPost) in the US. |
| `9648291736058419273605` | 22 digits starting `96` with a valid check digit: a FedEx Ground label barcode. |

Twelve digits also fit [Japan Post](carrier:japan-post), [BRT](carrier:brt), [Colis Privé](carrier:colis-prive), [Mondial Relay](carrier:mondial-relay), [MRW](carrier:mrw) and several other couriers; fifteen fit [BRT](carrier:brt), Yunda and Ozon Logistics too. If `fedex.com` doesn't know the number, check which carrier the shop's email names.

## What FedEx tracking statuses mean, including delivery exception

These are scan wordings Peek reads from FedEx, in FedEx's English, roughly in the order a parcel meets them, with the status Peek shows for each.

| FedEx's scan | Peek shows | What it means |
| --- | --- | --- |
| `Shipment information sent to FedEx` | Label created | The sender has sent FedEx the shipment's details. |
| `Picked up`, `Tendered at FedEx location` | Received by carrier | FedEx has it: a courier collected it, or the sender handed it in at a FedEx location. |
| `Arrived at FedEx location`, `Departed FedEx location`, `At local FedEx facility`, `On the way` | In transit | It's moving through FedEx's network. |
| `Clearance in progress`, `Clearance delay` | At customs | It's going through customs (see below). |
| `International shipment release - Import` | In transit | Customs has released it into the destination country. |
| `On FedEx vehicle for delivery` | Out for delivery | It's on the van for delivery. |
| `Delivery exception`, `Customer not available or business closed` | Delivery attempted | The delivery didn't go ahead. |
| `Ready for pickup` | Ready for pickup | It's waiting for you at a pickup location. |
| `Delivered` | Delivered | It's been delivered. |
| `Shipment exception` | Needs attention | FedEx reports a problem with the shipment. |
| `Returning to shipper` | Returned to sender | It's going back to the sender. |

Peek files `Delivery exception` with failed delivery attempts. The scans can say why: `Customer not available or business closed` means nobody could take the parcel, and `Local delivery restriction - Delivery not attempted` means a local restriction kept the driver from trying. When FedEx flags a parcel as delayed, Peek shows "Needs attention", except while the latest scan is `Package received after FedEx cutoff`: FedEx got the parcel after the day's cutoff, and it leaves on the next business day.

## Missed FedEx delivery and pickup locations

If you ask FedEx to hold the parcel at a pickup location, a scan can read `Delivery option requested` while it travels there, then `Ready for pickup` once it has arrived. Peek then shows the location under "Pickup point": its name, and its address when FedEx gives one. You arrange such changes with FedEx, not in Peek. More in [missed deliveries](guide:missed-delivery) and [uncollected parcels](guide:uncollected-parcel).

## FedEx parcel held at customs

A parcel from outside the UK, or from outside the EU for Ireland, may owe import charges. The tracking shows `Clearance in progress` or `Clearance delay` while it's at customs, and `International shipment release - Import` once customs lets it go.

- **UK**: GOV.UK says the courier contacts you with a bill for any VAT, duty or delivery charges, and normally holds the parcel for about 3 weeks. Unpaid, it goes back to the sender.
- **Ireland**: since 1 July 2026, most parcels worth €150 or less from outside the EU owe €3 customs duty per kind of product, and since 1 November 2026 online orders from outside the EU also owe a €2 Union handling fee per kind of product, whatever their value. The €3 duty applies until 1 July 2028. If the shop didn't collect them at checkout, Revenue says the courier will ask you for both before delivering, and couriers charge their own administration fee on top.

More in [parcels held at customs](guide:customs).

## FedEx parcel late, lost or marked delivered

If the tracking has stopped moving, see [tracking that isn't updating](guide:tracking-not-updating).

As read on UK and Irish consumer advice pages on 18 December 2026, when you buy from a shop, the shop is responsible for getting the parcel to you even when FedEx carries it:

- **England, Scotland and Wales**: Citizens Advice says the seller should chase the courier, not you. If the item hasn't arrived within 30 days of buying it, you can cancel and ask for your money back. If it was left somewhere you didn't agree to and went missing, the seller has to sort it out.
- **Ireland**: the CCPC says that without an agreed date, the order must arrive within 30 days of purchase. If it doesn't, arrange a new delivery date with the business; if that passes too, you're entitled to a full refund. A parcel damaged or lost in transit should be replaced, and the business stays responsible until you, or someone you nominate, have the parcel in hand.

Marked `Delivered` but not there? Check who signed on `fedex.com`, ask your household and neighbours, then contact the shop. More in [delivered but not received](guide:delivered-not-received) and [lost parcels](guide:lost-parcel).

## Tracking FedEx parcels with Peek

[Peek](/) recognises FedEx's 12- and 15-digit numbers when their check digit is right, though other carriers share those shapes. For 12 digits, Peek asks [Japan Post](carrier:japan-post) first (and [Colis Privé](carrier:colis-prive) alongside it from France, or both plus [BRT](carrier:brt) when your country isn't set), then FedEx before tracking services; for 15 digits it asks [BRT](carrier:brt), then FedEx before tracking services (other country-bound carriers are last resorts outside their own countries). A number that fails the check, or a 15-digit one starting `8880`, `8881`, `30000`, `31000` or `36000`, isn't offered to FedEx: pick the carrier with "Change".

Ground Economy's 20-digit numbers (`6129` or `7489`) and non-`420` 34-digit FedEx label barcodes are named FedEx straight away. For 22-digit `96…` barcodes (asked alongside [Austrian Post](carrier:austrian-post) before tracking services) and `420…` 34-digit label barcodes, FedEx is preferred: once FedEx has been asked without finding them yet, the parcel shows "Probably FedEx" and "Waiting for FedEx’s first scan", keeping up its regular checks for up to 30 days and changing after a week without a scan to "FedEx still doesn’t list it after a week. Check the number with the sender, or choose another carrier."

Pasting a `fedex.com` tracking link names FedEx straight away. Peek can track 12-, 15- or 20-digit numbers, or a checksum-valid 22- or 34-digit FedEx label barcode, at FedEx; for any other number it says "FedEx doesn’t issue numbers like this one". FedEx's 13-digit domestic numbers from Poland are followed as [FedEx Poland](carrier:fedex-pl). Once a parcel is filed under FedEx, tap "Open the FedEx website" to view the shipment on `fedex.com`.

Peek reads FedEx through FedEx's tracking API when available, else reads `fedex.com`'s tracking page directly; when FedEx refuses or asks for recipient verification, tracking services fill in. Filed under FedEx, a parcel not yet listed shows "Waiting for FedEx" while Peek keeps checking daily, and then weekly once a week has passed since you added it; if FedEx still doesn't know the number two days later, Peek shows "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel."

After 24 hours at "Label created" with nothing past it, Peek says "The sender hasn’t handed it to FedEx yet." When a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags that date ("No tracking update since Mon 12 Oct"), and past "Label created" it also shows "Parcels often go quiet on long flights, at customs or over a weekend." with a "Get help from FedEx" link, changing after three weeks without news to "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller."

Peek shows the status, each scan with its place and the time FedEx gives it (in your device's time zone, with the history ending in "Times are in your time zone:" and its name), the route through those places on a map, the expected delivery day or delivery window, the delivered time and, while the parcel waits, the FedEx location's name and address when FedEx gives them.

When FedEx returns the recipient's name, it shows under "Recipient" on your own parcel page when you are signed in (never without an account or on a shared link); when FedEx gives a delivery address alongside a destination country or a placed scan, your own map can end at the destination town (hidden on shared links). Peek shows no signer's name, shipper details, weight, dimensions or service options. Scans show in FedEx's English; the delivered scan shows as "Delivered" (leaving signatory details off the scan line), alongside "Ready for pickup" and "Shipment exception".

While FedEx's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open or on its delivery day with notifications on, and hourly otherwise. On the day FedEx scans the parcel out for delivery, from 6 a.m. local time (or from 30 minutes before a delivery window FedEx gives), Peek checks up to every 2 minutes while FedEx answers without Peek opening `fedex.com` in a browser, and to every 5 minutes after a check that had to open it; without a delivery window, those faster checks slow to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. Through tracking services alone, it checks hourly, every 3 hours once the newest scan is a day old, and up to every 15 minutes on the day the parcel is out for delivery.

After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When another carrier takes over the delivery, Peek follows the pace of the carrier delivering the parcel. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. You can choose alerts for "Every scan", "Important steps" or "Delivery only".

Most Ground Economy parcels are delivered by FedEx itself. When FedEx says the [US Postal Service](carrier:usps) has one, Peek follows it there ("Delivery with USPS").

## Questions about FedEx tracking

### How many digits is a FedEx tracking number, and does it start with 1Z?

FedEx tracking numbers are digits only: 12 or 15 digits (ending in a check digit), 20 digits starting `6129` or `7489` for US FedEx Ground Economy, or a checksum-valid 22-digit (`96…`) or 34-digit label barcode. A number starting `1Z` is [UPS](carrier:ups), not FedEx.

### Why does my FedEx tracking only say Shipment information sent to FedEx?

That first scan only means the sender has sent FedEx the shipment's details. The tracking moves on once FedEx has the parcel: `Picked up` or `Tendered at FedEx location`. If it was handed in after the day's cutoff, the scan reads `Package received after FedEx cutoff` and the parcel leaves on the next business day.

### What does Delivery exception mean on FedEx tracking?

It means the delivery could not be completed. Follow-up lines often say why, such as `Customer not available or business closed` or `Local delivery restriction - Delivery not attempted`; Peek groups `Delivery exception` under "Delivery attempted".

### How long does FedEx hold a parcel at customs, and what if my order is late?

In the UK, GOV.UK says the delivery company normally holds a parcel with unpaid VAT or duty for about 3 weeks before returning it. For online orders in England, Scotland, Wales (Citizens Advice) and Ireland (CCPC) with no agreed delivery date, the seller must deliver within 30 days of purchase.

### Is a FedEx delivery text asking for payment a scam?

It can be. Citizens Advice says a message asking you to pay to get a parcel or to reschedule its delivery is usually a scam, and delivery companies won't ask you to pay through a link in a text or email. Don't tap the link: check the tracking number on `fedex.com` or in Peek instead. In the UK, GOV.UK advises forwarding suspicious texts to 7726 for free. In the US, the FTC says to contact the shipping company through a website or phone number you know is real. More in [delivery scam texts](guide:delivery-scam-texts).

:::sources
- [Citizens Advice: If something you ordered hasn't arrived](https://www.citizensadvice.org.uk/consumer/somethings-gone-wrong-with-a-purchase/if-something-you-ordered-hasnt-been-delivered/) – seller's responsibility, 30 days, agreed place, scam messages (same advice for England, Scotland and Wales)
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – the courier's bill, about 3 weeks, return to sender
- [GOV.UK: Report internet scams and phishing](https://www.gov.uk/report-suspicious-emails-websites-phishing) – forward scam texts to 7726
- [FTC: Fake shipping notification emails and text messages](https://consumer.ftc.gov/consumer-alerts/2023/12/fake-shipping-notification-emails-text-messages-what-you-need-know-holiday-season) – contact the shipping company through a website or number you know
- [CCPC: Your consumer rights if your order is not delivered](https://www.ccpc.ie/consumer-advice/consumer-rights/buying-goods/non-delivery-of-goods) – 30 days, new date, refund, responsible until you have it (Ireland)
- [Revenue: Buying goods from outside the EU](https://www.revenue.ie/en/customs/individuals/buying-online-personal/outside-eu.aspx) – €3 per kind of product since 1 July 2026, paid to the courier before delivery
- [Revenue: Buying goods online for personal use](https://www.revenue.ie/en/customs/individuals/buying-online-personal/index.aspx) – couriers' administration fee
- [Revenue: Union Handling Fee, what does this mean for consumers?](https://www.revenue.ie/en/customs/individuals/union-handling-fee/what-does-this-mean.aspx) – duty and the €2 fee per kind of product paid at checkout, or to the courier before delivery
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 duty per kind of product up to €150 since 1 July 2026, €2 Union handling fee since 1 November 2026
- [European Commission: Guidance on the €3 customs duty and the Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per kind of product, whatever its value
- [Universal Parcel Scraper: FedEx](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/fedex) – 12-, 15-, 20-, 22- and 34-digit rules, check digits, tracking steps, delivery window, recipient name/town on own page, scan wordings and omitted fields
:::
