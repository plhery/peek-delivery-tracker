---
title: Raben tracking: shipment number, statuses and delivery
description: Track a Raben pallet or groupage shipment: where to find the number, myRaben status meanings, unloading rules (HUN/UNLO), 7-day damage claims and contacts.
slug: raben-tracking
published: 2026-11-01
updated: 2026-12-25
---

Raben Group is a family-owned European logistics carrier founded in 1931 in the Netherlands and headquartered near Poznań, Poland, moving pallets and groupage (part loads) across 17 European countries — including bulky online shop orders. Paste your shipment number or myRaben link into the box above, or enter it in the "Shipment tracking" box on raben-group.com, to follow each step and the planned delivery day; the sections below explain unloading and what to do about damage.

## Raben shipment number: what it looks like and where to find it

Raben gives each shipment its own number. The business that booked the transport has it, usually the shop or the manufacturer: look in the shipping email or on your order page. Raben's Polish companies say they get the recipient's details from whoever ordered the transport, so ask the sender if you have no number. More in [how to find your tracking number](guide:find-tracking-number).

| Number (invented) | What it is |
| --- | --- |
| `274829173648291` | 15 digits starting `27`, `94` or `61`: the shipment-number shapes Peek asks Raben about. |
| `27 4829 1736 4829 1` | The same with spaces. Spaces and dashes don't matter in Peek. |
| `oftc.myraben.com/link/ShipmentInformation?ShipmentNumber=274829173648291` | A link to one shipment on Raben's tracker, as raben-group.com's tracking box opens it. Paste the whole link into Peek. |

[BRT](carrier:brt) in Italy and Yunda in China use 15-digit numbers too, so a number like this isn't always Raben's. Raben's search also finds a shipment by a reference or a package label, but Peek only follows the shipment number itself.

## Raben tracking statuses explained

Raben's tracker, myRaben, shows the status, each step with its place and time, the expected delivery date, the weight, the item count and volume, a progress bar, remarks and the contact details of the Raben office handling the shipment. Its steps, in the order a shipment usually gets them:

| Raben says | What it means for you | Peek's status |
| --- | --- | --- |
| `registered in the system` | The sender has booked the transport. Raben has the order, not yet the goods. | "Label created" |
| `arrived to the pick-up place` | The truck has reached the sender to collect it. | "Label created" |
| `collected` | Raben has collected it from the sender. | "Received by carrier" |
| `loaded` | Loaded on a truck: the one to the next depot, or the delivery truck. | "In transit" |
| `unloaded` | Unloaded at the next depot. | "In transit" |
| `Inventory in a warehouse` | Checked in at a depot's warehouse. | "In transit" |
| `shipment in depo` | At a depot. | "In transit" |
| `in progress - advice required` | On its way. The delivery has to be announced to the recipient first. | "In transit" |
| `in progress - fix delivery` | On its way, to be delivered on a fixed day. | "In transit" |
| `in delivery` | On the delivery round. | "Out for delivery" |
| `arrived to the delivery place` | The truck has reached the delivery address. | "Out for delivery" |
| `delivered` | Delivered. | "Delivered" |
| `delivered D&D` | Delivered and unloaded by the driver. | "Delivered" |
| `not delivered - self collection` | Not delivered: marked for collection at the depot, though a delivery round can still follow. Ask the Raben office on the tracker before you go. | "Ready for pickup" |
| `not delivered - consignee not available` | The driver didn't find you in. | "Delivery attempted" |

**Other failed deliveries.** `not delivered - delivery refused`, `not delivered - wrong address`, `not delivered - truck with lift required` (it needs a truck with a tail lift) and `not delivered - wrong/missing docs` give the reason. Peek shows "Delivery attempted".

**Hold-ups.** `not delivered - breakdown lorry` and `not delivered - strike` are delays on the road; `not delivered - at sender disposal` means Raben is holding it for the sender's instructions; `cancelled` means the transport was called off. Peek shows "Needs attention".

**Delivered, with a note.** `delivered - damages`, `delivered - discrepancies`, `delivered - partly returned` and `delivered with delay` all mean it was handed over, and say what went wrong. Peek shows "Delivered".

**Changes of plan.** `new delivery date agreed with consignee` and `shipment parameters updated` change a date or data: the goods haven't moved.

**Customs.** A shipment that goes through customs gets steps such as `customs: clearance in progress` and `customs clearance completed`; `customs: lack of invoices / incomplete invoices` means customs is missing invoices, so ask the shop. See [customs](guide:customs) and [tracking statuses](guide:tracking-statuses).

## How Raben delivers: pallets, unloading and timing

Raben Poland's pallet FAQ explains how a delivery works there. Extras are booked by Raben's client, the business that ordered the transport (usually the shop):

- **Unloading.** Unloading is the recipient's job: Raben isn't responsible for it, or for bringing a forklift or ramp. The client can book manual unloading by the driver (HUN) or unloading at the delivery place (UNLO). For a heavy item, ask the shop what it booked.
- **Timing.** Within Poland a pallet takes one working day as standard, or two, depending on the service bought; abroad it depends on the destination country. The client can also book a fixed day (FIX), delivery by 8:00, 10:00, 12:00 or 16:00 (ND 08 to ND 16), or an agreed day and hour (WXACT).
- **If you're out.** When a delivery fails because of the recipient, Raben may charge the client.
- **Delivery photos.** With Picture Confirming Delivery (PCD), a free service the client picks, you needn't be there. The driver leaves the goods where you asked and photographs the label, the shipment and both together; the photos become the delivery note.

## Raben shipment late, damaged or not delivered

**Not moving.** If the steps stop for days, ask the shop or the Raben office the tracker names. See [tracking that isn't updating](guide:tracking-not-updating).

**Late.** In the EU, the shop has to deliver within 30 days unless you agreed another time, says the EU's Your Europe site. After that you can give it extra time, then cancel and get your money back.

**Damaged or lost.** The trader is responsible for damage from dispatch until you receive the goods, and Your Europe says to contact the trader first. See [damaged parcel](guide:damaged-parcel) and [lost parcel](guide:lost-parcel). Raben's own rules:

- **Poland.** Raben Logistics Polska takes claims from the sender or the consignee, in writing: through myClaim, an online form for those without a myRaben account, or a form sent by post, fax or email. Object to visible damage at delivery and report hidden damage within 7 days of delivery (for international transport, Sundays and public holidays don't count). Raben answers within 30 days of getting all the documents. A domestic shipment counts as lost from the 31st day after its planned delivery day.
- **Germany.** Raben Germany asks you to check the packaging and that nothing is missing at delivery, and to have visible damage written in detail on the delivery note and countersigned by the driver. Report damage in writing to the Raben branch in charge; hidden damage as soon as you find it, at the latest 7 days after delivery.

## Raben contact and customer service

As read on 18 December 2026 on Raben's sites:

- **Your shipment's contact.** Raben asks you to contact the dedicated person shown on the shipment's status page, which Peek doesn't show.
- **Hours.** Raben Poland's customer service works Monday to Friday, 8:00 to 16:00 Polish time, aims to answer within 3 hours and serves customers in Polish as standard.
- **Branches.** Raben's [contact page](https://www.raben-group.com/contact) finds a depot by postcode and lists branches by country; each country's site, such as polska.raben-group.com, has its own contacts.

## Track a Raben shipment with Peek

Raben's 15-digit shapes (`27`, `94` or `61` followed by 13 digits) are shared with [BRT](carrier:brt), Yunda and Ozon (and, for `61`, Danniao), so Peek can't tell Raben by the number alone. Paste it all the same: Peek follows more than 5,500 carriers. While you add it, Peek shows "Checking tracking services…" and asks Raben and BRT together (Yunda too from China, and Ozon from Russia for some numbers; otherwise Ozon comes last, after tracking services), showing "Raben has this parcel." when Raben's tracker knows the number; if several know it, you choose.

Typing another 4- to 40-character number with at least one digit in the box on this page also asks Raben first when it doesn't belong to another carrier by its shape. If none lists it yet, the parcel reads "No tracking history yet" while Peek keeps checking. To set the carrier yourself, tap "Change" and pick Raben (under "Fits this number" for a 15-digit shape) or search for it (`Raben Group`, `Raben Logistics` or `Raben Sittam` find it too); on a parcel already added, use "Change carrier".

Tracking links from myraben.com or oftc.myraben.com that carry the shipment number file the parcel under Raben straight away ("Detected carrier"). Peek can track 4 to 40 letters and digits containing at least one digit at Raben; for any other number it says "Raben doesn’t issue numbers like this one". Filed under Raben before its first scan, a shipment shows "Waiting for Raben"; if Raben still doesn't know the number two days later and nothing else answers for it, Peek says so and adds that a parcel from abroad can take days to show up. In a Peek account, the number is then checked again 3 and 7 days after it was added; checks stop after 14 days unless you refresh the parcel or open its link. After 24 hours at "Label created" with nothing past it, Peek says "The sender hasn’t handed it to Raben yet."

Peek reads Raben's tracker in English: the status, each step in Raben's wording with its town and country, the planned delivery day (a date, without a time) or, once the driver's place on the round sets one, the delivery slot with its times, the weight and the delivery time. While Raben's own tracker answers, "Open the Raben website" opens the shipment on myRaben. Times show in your device's time zone, and the history ends with "Times are in your time zone:" and its name. Steps that only change a date or data leave the status as it was. Peek leaves out the item count, volume, progress bar, remarks and the office's contact, and shows no sender or recipient name, address, pickup point, dimensions or proof of delivery.

While Raben's own tracker answers, Peek checks up to every 10 minutes while you have the shipment open in Peek or on its delivery day with notifications on, and hourly otherwise. On the day Raben scans the shipment out for delivery, from 6 a.m. on the clock of the country of its latest scan (with a delivery window, from 30 minutes before it opens), those 10-minute checks speed up to every 2 minutes; without a delivery window, they slow to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours.

After two days without news (12 hours while the shipment still shows "Label created" or "Received by carrier"), those 10-minute checks slow to hourly; after seven days without news at "Label created", every 6 hours. Through tracking services alone, Peek checks hourly, every 3 hours after a quiet day, and up to every 15 minutes on the day the shipment is out for delivery while you have it open or its notifications on. When the shipment's notifications are off and nobody has opened Peek or its link for an hour, Peek checks every 6 hours, even out for delivery.

After four days without a scan on a shipment at "Label created", "Received by carrier" or "In transit", Peek flags it with its latest scan's day ("No tracking update since …"). Past "Label created", it also shows "Parcels often go quiet on long flights, at customs or over a weekend.", and after three weeks without a new scan "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." It can notify you of "Every scan", "Important steps" or "Delivery only". It can't contact Raben or the shop for you, book unloading or file a claim.

## Questions about Raben tracking

### How do I track a Raben shipment?

Paste your shipment number or a `myraben.com` / `oftc.myraben.com` link in the box above, or enter the number in the "Shipment tracking" box on raben-group.com and click "Search". If you do not have the number, ask the shop or business that booked the transport.

### What is Raben Group?

Raben Group is a family-owned European logistics group founded in 1931 in Winterswijk, the Netherlands, and headquartered in Robakowo near Poznań, Poland. It operates a road network for pallets and part loads across 17 European countries, normally booked by the seller or shipper.

### Will the Raben driver unload my pallet or bulky order?

Under Raben Poland's pallet FAQ, unloading is the recipient's responsibility unless the business that ordered transport booked manual unloading (`HUN`) or unloading at the delivery place (`UNLO`). On tracking, `delivered D&D` means the driver delivered and unloaded the shipment.

### How long does Raben take to deliver?

Within Poland, standard pallet delivery takes one or two working days depending on the service booked; international transit depends on the destination country. Raben's tracker displays the expected delivery date (and a time slot once the driver's route sets one).

### Who do I contact about a damaged or missing Raben delivery?

Contact the shop first — under EU rules (Your Europe), the seller is responsible for the goods until you receive them. Note visible damage on the delivery note at handover and report hidden damage in writing within 7 days of delivery (in Poland, via Raben Logistics Polska's myClaim form, post, fax or email; in Germany, to the handling Raben branch).

:::sources
- [Raben Group: home page](https://www.raben-group.com/) – tracking box, "Search", new tab, 17 countries
- [Raben Group: Customer Zone](https://www.raben-group.com/customer-zone) – a number per shipment, expected date, the status page's contact
- [Raben Group: Contact](https://www.raben-group.com/contact) – depot search, branches by country
- [Raben Group: Road transport and international transport](https://www.raben-group.com/services/road-network) – groupage
- [Raben Group: E-commerce](https://www.raben-group.com/e-commerce) – delivery for online shops
- [Raben Group: Picture Confirming Delivery](https://www.raben-group.com/it-solutions/pcd) – free service, photos, delivery note
- [Raben Group: Raben Group in Europe](https://www.raben-group.com/about-us/raben-group-in-europe) – 1931, Winterswijk, family-owned, 17 countries
- [Raben Group: Imprint](https://www.raben-group.com/imprint) – Robakowo near Poznań
- [Raben Poland: Pytania i odpowiedzi - Transport paletowy](https://polska.raben-group.com/strefa-klienta/pytania-i-odpowiedzi-transport-paletowy) – unloading, HUN, UNLO, timing, FIX, ND, WXACT, failed delivery fee, PCD, customer service hours, Polish
- [Raben Poland: Strefa uczestnika przewozu](https://polska.raben-group.com/strefa-uczestnika-przewozu) – recipient's details from whoever ordered the transport
- [Raben Logistics Polska: Claims](https://polska.raben-group.com/en/customer-zone/raben-logistics-polska/claims-raben-logistics-polska) – who claims, how, visible and hidden damage, loss, 30-day answer
- [Raben Germany: Transportschäden – Wir helfen Ihnen](https://deutschland.raben-group.com/kundenbereich/reklamationen) – checks at delivery, written report, 7 days
- [Your Europe: Your rights when shopping in the EU](https://europa.eu/youreurope/citizens/consumers/shopping/shopping-consumer-rights/index_en.htm) – 30 days, trader responsible, contact the trader first
- [Universal Parcel Scraper: Raben](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/raben) – number shape, links, references, what the tracker shows, steps and stages, what Peek reads
:::
