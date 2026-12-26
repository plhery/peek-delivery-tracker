---
title: Amazon Shipping tracking: numbers, problems and help
description: Track an Amazon Shipping parcel from another shop: UK or TBA tracking numbers, how it differs from Amazon Logistics, missing or damaged parcels and scam tips.
slug: amazon-shipping-tracking
published: 2026-10-12
updated: 2026-12-23
---

Amazon Shipping is Amazon's parcel delivery network carrying orders for other businesses, whether you bought on Amazon.co.uk or another website. Track your shipment on Amazon Shipping's public tracker (track.amazon.co.uk for UK parcels) or paste the tracking number in the box above. Amazon's own retail orders use Amazon Logistics and are tracked in Your Orders instead.

## Amazon Shipping tracking number and tracking ID

Peek recognises these shapes as Amazon tracking numbers:

| Shape (invented) | What it is |
| --- | --- |
| `UK4829105736` | A European country code and 10 digits, here `UK` (not `GB`) for the UK. |
| `FR4829105736` | The other EU countries' codes work the same way (`FR`, `DE`, `IT`, `ES` and so on, but not `BG`), and so do `CH`, `NO`, `IS`, `LI` and `TR`. |
| `TBA482910573649` | `TBA`, `TBC` or `TBM` and 12 digits. |
| `TBAU482910573` | `TBAU` or `TBR` and 9 digits. |

The catch: Amazon Logistics, which delivers Amazon's own orders, uses exactly the same shapes. Only Amazon's tracker tells them apart: it answers "not found" for Amazon's own orders. If it finds nothing and you ordered on Amazon itself, see [Amazon Logistics tracking](carrier:amazon-logistics). An order number such as `000-0000000-0000000` isn't a tracking number at all. No tracking number? The shop has it: [how to find your tracking number](guide:find-tracking-number).

## What Amazon Shipping tracking statuses mean

These are the scans Peek shows for an Amazon Shipping parcel, in the order they usually come:

| Scan | What it means for you |
| --- | --- |
| `Shipment information received` | The shop has made the label. Amazon doesn't have the parcel yet. |
| `Shipment picked up` | Amazon has collected it from the shop. |
| `Arrived at sorting center`, `Departed facility` | It's moving through Amazon's network. |
| `Arrived at delivery center` | It has reached the station that delivers in your area. |
| `Out for delivery` | It's on its way to you. A `Departed facility` just after it is the van leaving the station. |
| `Delivered` | It has arrived, sometimes with the place: `Delivered to the letterbox`, for example. |

When something goes wrong:

| Scan | What it means for you |
| --- | --- |
| `Delivery delayed` | It's running late. |
| `Delivery issue` | Amazon tried to deliver and couldn't. It says it will try again. |
| `Shipment exception` | A problem with the address, or the parcel was damaged, refused, cancelled or lost. Ask the shop what happens next. |
| `Undeliverable` | Amazon has given up on this delivery. Ask the shop for a new parcel or a refund. |
| `Returning to sender` | It's going back to the shop or is already there, usually after `Undeliverable`. |

## Amazon Shipping parcel not delivered, missing or lost

In England, Citizens Advice says that if you bought something online, you should try to contact the seller before you complain to the delivery company or ask it for compensation: you'll usually get a better result.

**Missing, or marked delivered but not there.** Ask the seller for a refund or redelivery. More in [delivered but not received](guide:delivered-not-received).

**Damaged.** Contact the seller and check your options for returning damaged goods.

## Amazon Shipping customer service and contact

If your parcel hasn't arrived or arrived damaged, your contact is the shop that sent it, as above.

> If a message mentions a purchase, Amazon says not to reply or click any link. It won't ask for payment by phone or email, never asks you to buy a gift card, and tells you not to call numbers sent by text or email or found in search results. Report anything suspicious with Amazon's self-service tool. More in [delivery scam texts](guide:delivery-scam-texts).

## Tracking Amazon Shipping parcels with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes.

:::sources
- [Amazon Shipping: Track a Package](https://track.amazon.co.uk/) – order placed on Amazon.co.uk or any other website, the seller creates the shipment, delivery services for businesses
- [About Amazon UK: Amazon CEO Andy Jassy's 2023 Letter to Shareholders](https://www.aboutamazon.co.uk/news/company-news/ceo-andy-jassys-2023-letter-to-shareholders) – what Amazon Shipping is: Amazon's last-mile delivery network carrying other businesses' parcels to their customers
- [Citizens Advice: Damaged, lost or delayed post or parcel](https://www.citizensadvice.org.uk/consumer/post-and-parcels/damaged-lost-delayed-post-or-parcel/) – contact the seller first, refund or redelivery, returning damaged goods
- [About Amazon UK: 7 tips to avoid scams impersonating Amazon](https://www.aboutamazon.co.uk/news/retail/how-to-avoid-scams-impersonating-amazon-this-holiday-season) – messages about a purchase, payment, gift cards, numbers not to call, reporting
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – what Peek recognises and reads, which tracker answers which numbers, Amazon's own orders not found on the public tracker
:::
