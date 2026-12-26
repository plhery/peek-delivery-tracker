---
title: UPS tracking: numbers, statuses and missed deliveries
description: Track a UPS parcel: 1Z, 18-digit and Mail Innovations numbers, Exception and other UPS scans, Access Points, customs charges and your rights if it's lost.
slug: ups-tracking
published: 2026-10-13
updated: 2026-12-26
---

UPS (United Parcel Service) tracking numbers usually start with `1Z`. Paste the number, or a `ups.com` tracking link, in the box above to follow the parcel; UPS's own tracking page is on `ups.com`.

## UPS tracking number: where to find it and what it looks like

The shop that sent the parcel gives you the number, usually in its shipping email or on your order page. A `ups.com` tracking link that carries the number works too. Still nothing? See [where else to find a tracking number](guide:find-tracking-number).

| Shape (invented) | What it is |
| --- | --- |
| `1Z9W4E7R8403927153` | Standard UPS parcel number: `1Z` and 16 letters and digits, 18 characters in all. The last digit is a valid check digit worked out from the 15 characters before it. |
| `804927163850492716` | 18 digits starting with `80` (sequence number used by UPS Mail Innovations and WorldShip); Peek asks UPS alone. |
| `92612901001304350827461857` | 26 digits starting with `9261` with a valid check digit (UPS Mail Innovations barcode); Peek asks UPS first, then [USPS](carrier:usps) if UPS and tracking services miss it. |

Peek drops spaces, dots and hyphens from every number before checking it.

## What UPS tracking statuses mean, including Exception

UPS's tracking page has a progress bar ("Label Created", "We Have Your Package", "On the Way", "Out for Delivery", "Delivered") and the scans underneath. These are the scan wordings Peek reads from UPS, in English, roughly in the order a parcel meets them, with the status Peek shows for each.

| UPS's scan | Peek shows | What it means |
| --- | --- | --- |
| `Shipper created a label, UPS has not received the package yet.` | "Label created" | The sender has made a label. UPS doesn't have the parcel yet. |
| `Drop-Off`, `Pickup Scan` | "Received by carrier" | UPS has it: the sender handed it in at an access point, or UPS collected it. UPS's origin scan, also worded `Arrived at Facility`, counts here too. |
| `Arrived at Facility`, `Departed from Facility`, `Processing at UPS Facility` | "In transit" | It's moving through UPS's network. `Export Scan` and `Import Scan` mark a border. |
| `Your package is prepared for clearance.` | "At customs" | It's going through customs. |
| `Your package is pending release from a Government Agency. We'll notify the receiver or sender if information is needed.` | "At customs" | A government agency is holding it, between the export and import scans. UPS contacts you or the sender if information is needed. |
| `Your package has been released by a government agency.` | "In transit" | The agency has let it go. |
| `Duties or taxes are due on this package.` | "At customs" | You have to pay import charges before UPS delivers it (see below). |
| `Loaded on Delivery Vehicle`, `Out For Delivery Today` | "Out for delivery" | A driver has it. |
| `Delivery instructions have been provided by the receiver.` | Unchanged | The receiver has given UPS delivery instructions. It's a notice, not a scan: Peek keeps the status before it, such as "Out for delivery". |
| `The receiver was not available at the time of the final delivery attempt.` | "Delivery attempted" | The last try failed. |
| `Delivered to UPS Access Point™`, `UPS Access Point™ possession` | "Ready for pickup" | It's waiting for you at a UPS Access Point. |
| `DELIVERED` | "Delivered" | Delivered, or collected by you from an access point. |
| `Return to Sender` | "Returned to sender" | It's going back to the sender. |

`Exception` is UPS's generic status, and it can mean a mere delay. Read the scan under it: `We're sorry this package may experience a temporary delay.` is just that, while `The company or receiver name is incorrect. This will delay delivery.` means the delivery waits on your details (Peek shows "Needs attention"). Peek goes by the newest scan, not the generic status.

## Missed UPS delivery and Access Points

When the driver can't deliver, the scan says the receiver wasn't available or the business was closed, and UPS tries again. After the final attempt, a later scan shows what happens next: UPS holds the parcel, takes it to an access point or sends it back to the sender. More in [missed deliveries](guide:missed-delivery).

UPS can also take the parcel to a UPS Access Point. Once it's there, the scans read `Delivered to UPS Access Point™`, then `UPS Access Point™ possession`, and Peek shows the access point's name and address. Don't leave it too long: when an uncollected parcel goes back, the scan reads `The UPS Access Point™ location has prepared the package for return to UPS or pickup by UPS.` If an access point closes, UPS collects its parcels and the scan says delivery to another access point is pending. See [uncollected parcels](guide:uncollected-parcel).

## Customs charges on UPS parcels

A parcel from outside the UK, or from outside the EU for Ireland, may need import charges paid before UPS delivers it; the tracking then shows `Duties or taxes are due on this package.` and `Your package is being held until duties and taxes are paid. Awaiting customer action.` Peek shows "At customs" with the notice "Import duties or taxes to pay".

If customs need your tax number instead, UPS's scan reads `Importer's consumer or business Identification number is required for clearance. Awaiting information from the customer.`: clearance waits for the importer's consumer or business identification number, and you, the receiver, have to give it. Peek shows "At customs" with the notice "Customs needs your tax number".

- **UK**: GOV.UK says the courier contacts you with a bill for any VAT, duty or delivery charges, and normally holds the parcel for about 3 weeks. Unpaid, it goes back to the sender.
- **Ireland**: since 1 July 2026, most parcels worth €150 or less from outside the EU owe €3 customs duty per kind of product. The €3 duty applies until 1 July 2028. If the shop didn't collect it at checkout, Revenue says the courier will ask you for it before delivering, and couriers charge their own administration fee on top. Since 1 November 2026, goods bought online from outside the EU also owe the EU's €2 Union handling fee per kind of product, whatever their value.

**A text asking you to pay to get your parcel** is usually a scam, says Citizens Advice: delivery companies don't ask for payment through a link in a text or email. Check the number on `ups.com` instead of tapping the link. See [delivery scam texts](guide:delivery-scam-texts).

More in [customs charges](guide:customs).

## UPS parcel late, lost or marked delivered

If the tracking has stopped moving, see [tracking that isn't updating](guide:tracking-not-updating).

If you live in Great Britain or Ireland and bought from a shop, the shop is responsible for getting the parcel to you, even when UPS carries it:

- **England, Scotland and Wales**: Citizens Advice says the seller should chase the courier, not you. If the item hasn't arrived within 30 days of buying it, you can cancel and ask for your money back. If it was left somewhere you didn't agree to and went missing, the seller has to sort it out.
- **Ireland**: the CCPC says that without an agreed date, the order must arrive within 30 days of purchase. If it doesn't, arrange a new delivery date with the business; if that passes too, you're entitled to a full refund. A parcel damaged or lost in transit should be replaced, and the business stays responsible until you, or someone you nominate, have the parcel in hand, even if the courier says it was delivered.

Marked delivered but not there? UPS's page can show where the parcel was left (`Left at: Front Door`, for example) and a proof of delivery. Check `ups.com`, then contact the shop. More in [delivered but not received](guide:delivered-not-received) and [lost parcels](guide:lost-parcel).

## Tracking UPS parcels with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick UPS.

:::sources
- [Citizens Advice: If something you ordered hasn't arrived](https://www.citizensadvice.org.uk/consumer/somethings-gone-wrong-with-a-purchase/if-something-you-ordered-hasnt-been-delivered/) – seller's responsibility, 30 days, agreed place, scam messages (same advice for England, Scotland and Wales)
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – the courier's bill, about 3 weeks, return to sender
- [GOV.UK: Report internet scams and phishing](https://www.gov.uk/report-suspicious-emails-websites-phishing) – forward suspicious texts to 7726 and emails to `report@phishing.gov.uk`
- [FTC: Fake shipping notification emails and text messages](https://consumer.ftc.gov/consumer-alerts/2023/12/fake-shipping-notification-emails-text-messages-what-you-need-know-holiday-season) – contact the shipping company through a website or number you know
- [CCPC: Your consumer rights if your order is not delivered](https://www.ccpc.ie/consumer-advice/consumer-rights/buying-goods/non-delivery-of-goods) – 30 days, new date, refund, responsible until you have it (Ireland)
- [Revenue: Buying goods from outside the EU](https://www.revenue.ie/en/customs/individuals/buying-online-personal/outside-eu.aspx) – €3 per kind of product since 1 July 2026, paid to the courier before delivery
- [Revenue: Buying goods online for personal use](https://www.revenue.ie/en/customs/individuals/buying-online-personal/index.aspx) – couriers' administration fee
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 duty until 1 July 2028 and €2 Union handling fee since 1 November 2026
- [European Commission: The temporary EUR 3 customs duty and the Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per kind of product on distance sales, whatever the items' value
- [Universal Parcel Scraper: UPS](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ups) – `1Z`, 18-digit (`80…`) and `9261` Mail Innovations rules, check digit, UPS's scan wordings (a government agency's hold and release, the receiver's delivery instructions, the request for the importer's identification number), Ground Saver handoff to USPS, and what Peek reads and omits
:::
