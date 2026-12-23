---
title: Amazon Logistics tracking: where to look and what to do
description: Track an Amazon Logistics order in Your Orders: TBA and UK/DE/FR numbers, Amazon Map Tracking, Amazon Lockers (3 days) and Counters, A-to-z Guarantee and contact.
slug: amazon-logistics-tracking
published: 2026-10-11
updated: 2026-12-23
---

Amazon Logistics is Amazon's own last-mile delivery network, using Delivery Service Partners and Amazon Flex drivers to bring Amazon orders to your door. Track your Amazon order in Your Orders (via Returns & Orders on the website or the person icon in the Amazon app) and choose Track Package—where Amazon Map Tracking also activates once the driver is 10 stops away.

## Amazon Logistics tracking number

On Amazon.co.uk, click Returns & Orders at the top right. In the Amazon app, tap the person icon at the bottom: Your Orders lists past and upcoming deliveries. In a phone browser, tap the person icon at the top right, then Track & Manage Your Orders. Pick the order and choose Track Package.

Once your parcel is 10 stops away, Amazon sends a push notification if you've opted into delivery alerts. Tap it, or choose Track Package, to follow the parcel on Amazon Map Tracking in real time and see when the driver is getting close.

These are the shapes Peek recognises as Amazon Logistics:

| Shape (invented) | What it is |
| --- | --- |
| `TBA482917364058` | `TBA` and 12 digits. |
| `TBC482917364058` | `TBC` and 12 digits. |
| `TBM482917364058` | `TBM` and 12 digits. |
| `TBAU482917364` | `TBAU` and 9 digits: a number from Amazon in Australia. |
| `TBR482917364` | `TBR` and 9 digits: a number from Amazon in Brazil. |
| `UK4829173640` | A European country code and 10 digits (`UK`, `IE`, `FR`, `DE` and others). |

Two lookalikes. An order number such as `482-9173640-5829173` is not a tracking number. And two other letters followed by 10 digits, such as `US4829173640`, aren't an Amazon Logistics shape. No number at all? See [how to find your tracking number](guide:find-tracking-number).

## What Amazon Logistics tracking statuses mean

Amazon's status is mostly a day. These are the words on the page behind a link shared from Amazon's app, and what Peek makes of them when you add that link:

| Amazon says | What it means for you | Peek shows |
| --- | --- | --- |
| `Arriving tomorrow`, `Arriving Monday` | The parcel is on its way or about to leave. The day is an estimate and can change. | "In transit", or "Label created" before it leaves |
| `Arriving today` | Expected today. Only when Peek says "Out for delivery" has Amazon reported that the driver has it. | "In transit", then "Out for delivery" |
| `Delivered today` | Amazon counts it as delivered. Nothing there? See [delivered but not received](guide:delivered-not-received). | "Delivered" |
| `Delivered`, for a parcel sent to a Locker or pickup point | It got there and is waiting for you. Collect it before the deadline. | "Ready for pickup" |
| `Likely delivered` and a day | Amazon can no longer follow the parcel and only assumes it arrived. If you don't have it, contact Amazon. | The last stage it knew |
| `Delivery date currently unavailable` | The parcel is late and Amazon has no new day for it. Contact Amazon rather than wait. | "Needs attention" |
| `Cancelled` | The parcel is going back to Amazon, for example because it was refused at the door. | "Needs attention" |

Amazon usually writes these in the language of its site: on amazon.de, `Ankunft heute` is "Arriving today". A shared link shows no scans or places, at most a delivery slot, and stops working some weeks after delivery.

## Amazon Logistics delivery to Lockers and Counters

In the UK, you can have an Amazon order sent to an Amazon Locker or an Amazon Counter instead of your home.

**Amazon Locker.** Pick a Locker at checkout: search by postcode, address or landmark, or add one in Your Addresses. Amazon then emails a delivery confirmation with instructions. You may need the six-digit code, a barcode or the Amazon Shopping app to open the Locker, so take your phone. To let someone else collect, forward them the email. Not every item can go to a Locker: among other rules, it must weigh less than 4.5 kg and measure less than 42 × 35 × 32 cm, and age-restricted items can't be sent there. You have three calendar days to collect. After that, Amazon returns the parcel and refunds you automatically.

**Amazon Counter.** Counters are staffed pickup points in partner shops. At checkout, choose "Find a collect location nearby" to see Counters and Lockers with their pickup times. Amazon emails you when the parcel arrives. Depending on the shop, you may need a pickup code, ID and/or a signature; the code is also in your order's tracking information. If you don't collect it in time, Amazon refunds you and returns the parcel automatically.

## Amazon Logistics parcel not received or late

**Late or missing.** Once an order has shipped, you can't cancel it, but you can refuse the parcel when it's delivered or return it once it arrives. What to do next: [tracking that isn't updating](guide:tracking-not-updating), [missed deliveries](guide:missed-delivery), [delivered but not received](guide:delivered-not-received) and [returned to sender](guide:returned-to-sender).

**Marketplace sellers.** A seller who ships the order itself handles its customer service; if the listing was eligible for Prime, Amazon says to contact Amazon Customer Service instead. To reach a seller, select View Your Item next to the order in Your Orders, then Contact Seller. Sellers should reply within two business days, and their messages appear in your Message Centre. If you want a refund and the seller hasn't answered within 48 hours, most Marketplace orders are covered by the A-to-z Guarantee, which covers on-time delivery and the item's condition: you claim directly from Amazon. Who ships each kind of order: [tracking an Amazon order](guide:amazon-orders).

## Amazon Logistics contact number and customer service

As read on aboutamazon.co.uk on 17 December 2026, Amazon Customer Service handles questions about your orders. On Amazon.co.uk:

- **Help pages.** The Customer Service page answers common questions, from tracking an order to replacing a damaged item.
- **Live chat.** On the Customer Service page, choose Something else, then Contact Us (in the app: I need more help). Type "Chat with an associate now".
- **Phone.** In the same chat, type "Request a phone call", enter your number and choose "Call me now": Amazon calls you. Associates take calls every day from 6am to midnight.
- **Social media.** @AmazonHelp answers on Facebook, X and Instagram, 24/7.
- **At a Locker.** The direct customer service number is printed on every Amazon Locker.

> If a message mentions a purchase you didn't make, Amazon says not to reply or click any link: check your orders in your account or the app instead. Amazon won't ask for payment by phone or email, and never asks you to buy a gift card. Don't call numbers sent by text or email, or found in search results. Your Message Centre keeps a record of every contact Amazon has had with you, and Amazon's self-service tool lets you report anything suspicious. More in [delivery scam texts](guide:delivery-scam-texts).

## Amazon Logistics tracking in Peek

[Peek](/) can't track an Amazon Logistics parcel by its number: Amazon shows its history and photo only in your account, and a link you share from Amazon's app gives just the status and the expected day. Paste one of these numbers, or a track.amazon link, and Peek first checks Amazon's public Amazon Shipping tracker. If Amazon answers, it's an [Amazon Shipping](carrier:amazon-shipping) parcel, or a sale made away from Amazon that Amazon ships for the seller, and Peek tracks it: "Public tracking is available with Amazon Shipping. Peek will keep this delivery up to date." If Amazon no longer gives its history, it can stay as a reference.

Otherwise Peek says "Peek can’t follow this number: Amazon shows its tracking only in your Amazon account." and "In Amazon’s app, open the parcel’s tracking, tap Share tracking and pick Peek, or paste the link into Peek.", and offers "Open my Amazon orders", which opens the order history on the site the number points to: amazon.co.uk for `UK`, amazon.ie for `IE`, amazon.com for `TBA`, amazon.ca for `TBC`, amazon.com.mx for `TBM`, amazon.com.au for `TBAU` and amazon.com.br for `TBR`. If the check can't run, tap "Check again". An order number gets "That looks like an Amazon order number".

## Questions about Amazon Logistics

### How do I track an Amazon Logistics order with a TBA or UK number?

Open Your Orders on the Amazon site or app where you ordered and select Track Package. Amazon Logistics tracks a number only in your account (or through a link shared from Amazon's app, which Peek can follow); if a `TBA` or country-code number answers on Amazon's public tracker, it's an Amazon Shipping parcel from another shop and Peek tracks it directly.

### What is Amazon Logistics, and is it the same as Amazon?

Amazon Logistics is Amazon's own last-mile delivery network, run through Delivery Service Partners and Amazon Flex drivers. For orders shipped by Amazon you deal directly with Amazon Customer Service, while third-party sellers who ship items themselves handle their own support.

### How long do Amazon Lockers and Counters hold a parcel?

Amazon Lockers hold a parcel for three calendar days before Amazon returns it and refunds you automatically. Amazon Counters also return and refund uncollected parcels automatically after the pickup window.

### How long does Amazon Logistics take, and can I see live map tracking?

Your Orders shows the delivery day, and once the driver is 10 stops away Amazon sends a push alert (if enabled) so you can follow the parcel live on Amazon Map Tracking.

### How do I contact Amazon Logistics customer service or report a scam text?

Use Amazon's Customer Service page for live chat ("Chat with an associate now") or a phone callback ("Request a phone call", 6am to midnight daily), or message @AmazonHelp 24/7. Never click links in unexpected purchase texts—Amazon never asks for payment by phone or email, or for gift cards.

:::sources
- [About Amazon UK: Who delivers my Amazon package in the UK?](https://www.aboutamazon.co.uk/news/operations/how-your-package-gets-from-amazons-warehouse-to-your-front-door) – Delivery Service Partners, Amazon Flex, other couriers
- [About Amazon EU: Delivery and Logistics](https://www.aboutamazon.eu/what-we-do/delivery-and-logistics) – last mile from delivery stations
- [About Amazon UK: How to track an Amazon package](https://www.aboutamazon.co.uk/news/retail/how-to-track-an-amazon-package) – Your Orders, Track Package, map tracking
- [About Amazon UK: How to use Amazon Locker](https://www.aboutamazon.co.uk/news/operations/how-to-use-amazon-locker) – choosing a Locker, code, eligibility, three days, refund, phone number on Lockers
- [About Amazon UK: What is an Amazon Counter and how does it work?](https://www.aboutamazon.co.uk/news/retail/how-to-use-amazon-counter) – Counters, pickup code, ID, age-restricted items
- [About Amazon UK: How to cancel an order on Amazon](https://www.aboutamazon.co.uk/news/retail/how-to-cancel-an-amazon-order) – shipped orders, refusing delivery
- [About Amazon UK: How to contact a third-party seller on Amazon](https://www.aboutamazon.co.uk/news/small-businesses/how-to-contact-amazon-seller) – Prime listings, two business days, 48 hours, A-to-z Guarantee
- [About Amazon UK: How to contact Amazon UK Customer Service](https://www.aboutamazon.co.uk/news/retail/how-to-contact-amazon-uk-customer-service) – help pages, chat, call-back, phone hours, @AmazonHelp
- [About Amazon UK: 7 tips to avoid scams impersonating Amazon](https://www.aboutamazon.co.uk/news/retail/how-to-avoid-scams-impersonating-amazon-this-holiday-season) – fake messages, Message Centre, reporting
- [About Amazon EU: Amazon's €25 billion commitment to Ireland](https://www.aboutamazon.eu/news/job-creation-and-investment/amazons-25-billion-commitment-to-ireland-creating-jobs-driving-growth-and-building-infrastructure) – Irish delivery stations, seven days a week
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – what Peek recognises and checks
:::
