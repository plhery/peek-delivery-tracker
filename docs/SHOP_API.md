# The tracking API for shops

A shop sends Peek the numbers of the parcels it ships and learns where each one is: it asks, or Peek calls an address on its
server. The same checks that serve the apps read the carriers. It is paid by the parcel, from packs without a subscription.

What a shop needs to know is on the pages themselves: `/developers`, `/developers/docs` and `/developers/carriers`. This page
is for whoever runs or changes it. The requests and answers are in [`contracts/shop-api.json`](../contracts/shop-api.json)
(OpenAPI), which the server gives at `/v1/openapi.json`.

## Turning it on

It is a service of Peek's own site, and its pages name Peek's operator and prices. A server of your own leaves it off, as it is
by default: the database gets its tables, empty, and nothing else changes. `PEEK_SHOP_API` says who can use it:

- unset or `off`: its pages and addresses are 404s, and nothing of it runs.
- `invited`: the pages open to whoever has their address. No page, sitemap or `llms.txt` names them and search engines are
  told to leave them out. Only an invited account gets a key. Invite one as `postgres`, with the address it signs in with:
  `select private.invite_api_customer('shop@example.com');`
- `open`: every account can set itself up.

`PEEK_SHOP_API_URL` is where shops call it once it has a host of its own; otherwise `<origin>/v1`. Shops' servers are no
browsers: nothing in front of the site may challenge `/v1/*`.

Nothing takes a payment yet. `grant_api_pack` adds a pack, and the same payment told twice adds one: it is where a payment
service will arrive, with `ON_SALE` in [`account.ts`](../src/server/shopApi/account.ts) and what a Buy button does in
[`buy.ts`](../src/developers/account/buy.ts). By hand:
`select public.grant_api_pack('<customer id>', 500);`

## A parcel's life

- **Sent** (`POST /v1/parcels`, one or a list): refused on the spot when Peek can't read it itself, such as an Amazon order or a
  carrier known through a tracking service alone. One whose carrier wants a postcode is taken without it and answers
  `needs`. The same number sent again by the same shop is the same parcel, and what it brings replaces what was there.
- **Paid**: a credit is held when a parcel is sent, spent at the carrier's first answer and given back when none comes within
  30 days or the parcel is deleted before. Packs last twelve months and the one that ends first is used first.
  Each shop starts with 50 parcels. Without credits new parcels are refused (402) and those on their way go on.
- **Checked** by a lane of its own ([`lane.ts`](../src/server/shopApi/lane.ts)), see below.
- **Ended** two days after its delivery or return, after 30 days without a first answer (`not_found`) or 60 days without a new
  scan (`silent`).
- **Deleted** 30 days after its end, or at once when the shop asks. A call is kept seven days.

A parcel of a shop is a row of `packages` with `api_customer_id` and no account, so no list, link, notification, email or count
of the readers' takes it, and a row of `api_parcels` with what the shop gave and the answer it reads. Two shops, or a shop
and a reader, with the same number have a row each: what one gave to see it never shows to the other.

An answer never holds the recipient's name or address, who signed, or a photo of the delivery
([`redactedParcel.ts`](../src/server/redactedParcel.ts), which assistants read through too).

## Checks

The API asks carriers directly and no one else: no tracking service, and not the keys UPS and DHL gave Peek for its readers. Its
checks share the readers' holds on a number, a carrier and a browser, go after theirs, and wait while a reader's has waited 20
seconds to start.

A parcel is checked every 3 hours, every 30 minutes on the day it should arrive, every 6 hours before its first scan,
every 12 hours once it has been silent for two weeks or waits for something from the shop, and an hour after a failure. A
carrier has one check at a time. Those that bear few lookups are asked only so often, all shops together, some with a daily
allowance (`CARRIER_PACE` in [`settings.ts`](../src/server/shopApi/settings.ts), with the other limits), and none while it rests
from refusing the readers' lookups ([`pace.ts`](../src/server/shopApi/pace.ts)). Their parcels stay due, the oldest first.

## Calls to a shop's server

`parcel.updated`, `parcel.needs_input` and `parcel.ended`, each with the whole parcel and its `version`, signed as
[Standard Webhooks](https://www.standardwebhooks.com) says. Any 2xx within ten seconds is an answer. Without one Peek tries
again for three days, each time later, and writes to the shop after one. A parcel's calls go out in order, three at a time to
one shop and one while its server answers none. Only public HTTPS addresses are called, checked again at each connection, and redirects aren't followed.

## Keys

Two live keys and a test one work at a time, so that a shop changes its key without stopping. The database has a live key's hash
alone, and it is shown once, to someone who signed in within the last ten minutes. A test key takes only the numbers that begin with `PEEK-TEST-`,
whose journeys Peek makes up ([`testParcels.ts`](../src/server/shopApi/testParcels.ts)), and costs nothing. `/v1` sends no CORS
header: a key belongs on a server.

## Watching it

The usage dashboard's "Tracking API for shops" row reads `metrics.shop_api_days` and `metrics.shop_api_now`, which name no shop.
Logs: `shop_parcel_checked` at each check and `shop_api_loop_failed` when its work breaks; a request to `/v1` is an `http_request` like any
other, with the `error_code` it answered.
