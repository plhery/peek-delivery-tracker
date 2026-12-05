---
title: SpeedX tracking: statuses, missed deliveries and contact
description: Track a SpeedX package in the US: what an SPX tracking number looks like, what SpeedX's statuses mean, attempted deliveries, photos and how to reach support.
slug: speedx-tracking
published: 2026-10-15
updated: 2026-11-17
---

SpeedX (Speed Xpress Inc., New Hyde Park, New York) is a last-mile delivery company that brings online orders to the door in the United States. Track a parcel on [tracking.speedx.io](https://tracking.speedx.io/) or paste its number in the box above. The number comes from the shop you ordered from: SpeedX makes the label for the shop, so the shop has it before SpeedX has the parcel.

## SpeedX tracking number: format and where to find it

SpeedX says all its numbers start with `SPX`. In practice that's SPX, three letters, then 12 or 18 digits. The shapes, with invented characters:

| Shape (invented) | What it is |
| --- | --- |
| `SPXLGA482910573649` | SPX, 3 letters and 12 digits (18 characters) |
| `SPXLGA482910573649182736` | SPX, 3 letters and 18 digits (24 characters) |

Peek ignores lowercase and spaces.

**Where it is.** Look in the shop's shipping email or on your order page. If you can't find it, SpeedX says to ask the retailer; [finding a tracking number](guide:find-tracking-number) lists other places to look. SpeedX can also send you SMS updates when the parcel is out for delivery, which you sign up for on its website.

**Numbers that look alike.** `SPX` followed only by digits doesn't match either shape. Neither does `SPXPH` and digits: that's SPX Express in the Philippines, a different company. If an `SPX…` number has a digit too many or too few, compare it with the shop's email. SpeedX's numbers never overlap with those of [UniUni](carrier:uniuni), [GOFO](carrier:gofo) or [USPS](carrier:usps). If a number still isn't found, SpeedX suggests checking with the merchant: your parcel may be with another last-mile company.

## What SpeedX tracking statuses mean

SpeedX's tracking page is in English only. These are the lines a parcel usually meets, in order.

| SpeedX's status | What it means for you | Peek shows |
| --- | --- | --- |
| `Shipping Label Created` | The shop made a label. SpeedX doesn't have the parcel yet. | "Label created" |
| `Pickup Requested` | The shop booked SpeedX to collect the parcel. SpeedX doesn't have it yet. | "Label created" |
| `Parcel Picked Up` | SpeedX's driver has collected the parcel from the shop. | "Received by carrier" |
| `Processing at Origin Facility` | SpeedX has it and is sorting it at the first facility. | "In transit" |
| `In transit to destination facility` | On its way between SpeedX facilities. | "In transit" |
| `Processing at Transit Facility` | Sorted at a facility along the way. | "In transit" |
| `Arrival at Destination Facility` | It has reached the facility that serves your area. | "In transit" |
| `Processing at Designated Facility` | Sorted there for a driver's route. | "In transit" |
| `Out for Delivery` | A driver has it and it's on the way to you today. | "Out for delivery" |
| `Attempted Delivery: No access` | The driver couldn't get to your door: a gate, an apartment building, construction or bad weather. | "Delivery attempted" |
| `Delivered` | Delivered. The page adds where it was left, such as the mailroom, and a photo. | "Delivered" |
| `Waiting for collection from Parcelshop` | After the round, the parcel was left at a parcelshop, where it waits for you to collect it. | "Ready for pickup" |
| `Self picked up from Parcelshop` | The parcel has been collected from the parcelshop. | "Delivered" |
| `Parcel Void` | SpeedX flagged a problem with the parcel. Ask the shop. | "Needs attention" |
| `Exception- Parcel not found at the sort facility` | The parcel couldn't be found at the sort facility. Ask the shop. | "Needs attention" |
| `Parcel Disposal` | SpeedX reported a problem and doesn't explain it. Ask the shop what happens next. | "Needs attention" |

As long as tracking shows only `Shipping Label Created`, SpeedX hasn't received the parcel: the shop or its warehouse still has it.

An attempt can carry other reasons too, such as `Attempted Delivery:Building Closed/Weekend/Holiday` for a business that was shut; Peek shows it as "Delivery attempted" too. Under an attempt, SpeedX adds a note saying what happens next: `The package is undeliverable and schedule to redelivery` means it goes out again, `The package is undeliverable and return to facility` that it goes back to the facility. Peek shows the note after the wording.

When the latest event is a problem (`Parcel Void`, `Parcel Disposal`, a parcel not found), SpeedX files it under a category such as `Last Mile Intercept` or `Last Mile Undelivered`. SpeedX doesn't explain these publicly: ask the shop.

## SpeedX delivery, attempted delivery and pickup

**Parcels from abroad.** SpeedX also delivers orders shipped from outside the US. Its cross-border service can take them at major US airport hubs and clear them through US customs with its own brokerage before sorting them into its delivery network. For duties and who pays them, see [parcels held at customs](guide:customs).

**Weekends.** SpeedX delivers everywhere it serves on Saturdays from 8 am to 8 pm local time, and on Sundays in some areas, with the same hours. It offers no delivery time slots and no message when the driver is nearby.

**Signature and photo.** Most SpeedX parcels need no signature; age-restricted items such as alcohol may need an adult aged 21 or over. If nobody is home, the driver leaves the parcel and takes a photo. To see it, track the parcel on speedx.io and enter your delivery ZIP code.

**Instructions and address.** SpeedX takes delivery instructions (gate codes, where to leave the parcel, business hours, a phone number) through Miles, its chatbot, with your tracking number. The driver gets them too. You can't speak to the driver directly. SpeedX can change a street address or apartment number if it hears in time; for a different city, state or ZIP code, go to the merchant.

**Missed delivery.** If an attempt was recorded and you think it shouldn't have been, check the address on the shop's website, then send corrections or instructions through the chat. SpeedX says the parcel should then be redelivered within 1 to 2 business days. SpeedX doesn't publish how many attempts it makes or how long it keeps a parcel.

**Pickup.** SpeedX says you can't collect a parcel from its facilities: it has to deliver it. Some parcels still end up at a parcelshop after a round: then the history shows `Waiting for collection from Parcelshop`, and you collect the parcel there.

## SpeedX package not moving, not delivered or lost

**Not moving.** SpeedX asks you to contact the retailer if the status hasn't changed for three business days. More on [tracking that doesn't update](guide:tracking-not-updating).

**Delivered but not there.** SpeedX itself says a parcel is sometimes marked delivered before it actually arrives, or left somewhere unexpected around the property. Check the delivery photo, then the front and back porch, the mailroom or mailbox, the garage, the side of the house and sheltered spots, and ask others in your household or building. Tell SpeedX through Miles, then contact the merchant for next steps. See also [delivered but not received](guide:delivered-not-received).

**Lost, damaged or wrong address.** SpeedX doesn't accept claims from recipients. Contact the merchant for a claim, refund or replacement, with your order number, tracking number and any messages; for damage, the merchant may ask for photos. SpeedX publishes no deadline for this.

**Returns.** Once delivered, a return goes back through the shop you bought from; SpeedX doesn't collect from your address. If it isn't delivered yet, you can ask Miles to stop the delivery and SpeedX can return the parcel to the merchant.

## SpeedX customer service number and chat

SpeedX's channels for recipients in the US, as listed on its [support page](https://speedx.io/customer-service-and-support/):

- **Chat:** Miles, SpeedX's chatbot, 8 am to 8 pm ET every day. Open tracking, enter your number and the chat appears in the bottom corner of the screen.
- **Phone:** 1-949-667-6769, 9 am to 9 pm EST Monday to Friday and 11 am to 8 pm EST on weekends. The same page also says SpeedX has no phone number and points to Miles, so expect to be sent to the chat.
- **Email:** speedxops@speedx.io.

## Tracking SpeedX packages with Peek

[Peek](/) names SpeedX at once from an SPX number of either shape, or from a tracking.speedx.io link with the number in it.

It reads SpeedX's own tracking page and shows the status and each scan with its town on a map, at the time SpeedX recorded it, plus the delivery time and, when SpeedX's page gives one, the estimated delivery day. It leaves out the delivery photo, so look at SpeedX's page for it. While the parcel is on its way, your own map's route can end at your town; shared links don't show it. When SpeedX adds a note on where the parcel was left, the delivery line keeps it as written; on a shared link it shows only "Delivered". Other lines show as SpeedX writes them, `Out for Delivery` included. There's no handoff to another carrier to follow.

While you have the parcel open, or on its delivery day with notifications on, Peek checks up to every 10 minutes, or up to every 2 minutes from 6 a.m. local time on the day SpeedX scans the parcel out for delivery, while SpeedX's own tracker answers (through tracking services alone, hourly, every 3 hours after a quiet day and up to every 15 minutes on that day); otherwise hourly. It can notify you when the status changes. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. After four days with no new scan while the parcel shows "Label created", "Received by carrier" or "In transit", Peek says it has gone quiet and links to SpeedX's support page ("Get help from SpeedX"). A parcel still on "Label created" gets no such note: Peek says "The sender hasn’t handed it to SpeedX yet." If SpeedX's page doesn't answer, other tracking sources rarely hold SpeedX parcels, so there may be nothing new until it does.

## Questions about SpeedX tracking

### Is SpeedX tracking legit?

Yes. SpeedX is the brand of Speed Xpress Inc., a last-mile delivery company founded in 2022 in New York that delivers for online shops across the US. Reviewers mention parcels from Temu, among others.

### Can I pick up my SpeedX package?

Not from SpeedX: it doesn't allow pickups from its facilities, so it has to deliver the parcel. If the tracking shows `Waiting for collection from Parcelshop`, though, the parcel was left at a parcelshop after a round, and you collect it there.

### How long does SpeedX take to deliver?

SpeedX publishes no delivery time for recipients. It sells next-day and second-day delivery to shippers, and any estimated date comes from the shop, which SpeedX says may not be the actual date.

### Why is my SpeedX tracking number not working?

SpeedX's tracking page says the sender may not have sent it the parcel data yet, or the number is wrong. SpeedX suggests checking the number with the merchant, as the parcel may be with another delivery company.

:::sources
- [SpeedX: Customer Service and Support](https://speedx.io/customer-service-and-support/) – SPX prefix, glossary, SMS, weekends, signature, photos, instructions, address changes, no pickup, delays, parcels marked delivered early, claims, returns, phone, email, chatbot hours
- [SpeedX: Tracking](https://tracking.speedx.io/) – status wordings, notes, categories, unknown-number message, English only
- [SpeedX: Tech-Enabled Last Mile Delivery](https://speedx.io/) – last-mile provider, labels made by SpeedX, US ZIP code coverage, next-day and 2nd-day services, proof of delivery photos
- [SpeedX: Cross-Border Shipping](https://speedx.io/cross-border-shipping/) – parcels from abroad at US airport hubs, customs brokerage, sorting into SpeedX's network
- [SpeedX: About Us](https://speedx.io/about-us/) – founded 2022 in New York, US cities
- [SpeedX: Privacy Policy](https://speedx.io/privacy-policy/) – Speed Xpress Inc., New Hyde Park address
- [Trustpilot: SpeedX Reviews](https://www.trustpilot.com/review/speedx.io) – reviewers mentioning Temu parcels
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – what Peek reads from SpeedX, what it shows for each status and which numbers it recognises
:::
