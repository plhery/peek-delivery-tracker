# Tracking routing

How a parcel refresh picks where to get its history. The code is
[`trackingRouting.ts`](../src/server/trackingRouting.ts) and
[`trackingSync.ts`](../src/server/trackingSync.ts).

The **carrier** (what the user sees) and the **source** (who answered) are separate. A
FedEx parcel can be served by the FedEx adapter or, as a fallback, by a universal
provider.

While Royal Mail's provider incident is active, its browser serves only parcels filed
under Royal Mail. Browser recognition, handoff and follow-up sessions pause, as do
other parcels' candidate checks and Parcelforce's shared Royal Mail browser. Cached
history and universal providers remain available. This admission pause records no
carrier failure and ends when the provider incident closes. If incident state cannot
be read, optional sessions stay paused; filed Royal Mail checks can still run.

## Add preflight

Both detection endpoints ask the shape-matching carriers first. If none confirms the
number, Ship24 has a short lookup budget before browser confirmation.
It is asked only after the request allowance is granted. A call cancelled because nobody
waits for it any more is not a provider failure and is left out of the answer, health,
metrics and Sentry. A successful universal answer
returns immediately; direct confirmation continues after saving. Their outcomes distinguish missing
history, recipient input, cooldowns and service failures. A provider still working when the budget ends could not
answer and takes no rest for it: the saved parcel's first check asks it again with its full budget. A provider refusing the number reports missing
history: asking again cannot change its answer, and so does one answering with a reused number's
earlier parcel (under "A source returns another parcel"). Universal history proves that
tracking is available. A single catalog carrier named with dated movement by every provider
asked identifies an unknown parcel. The name is read with the number, as the scraper reads it
(`universalCarrierHints`): "DPD (FR)" names DPD France for its own labels, "Jumppoint" the one of
its two networks the number belongs to, and a bare brand (DHL) its one network the number fits.
Conflicting names, a cancelled provider, a name that spans several networks for the number
("DPD (BE)", Cirro) and registration-only history stay unresolved, and so does a carrier whose
adapter refuses the number.
Several names from one provider are legs of one journey (Mayi Yinfu and the DHL network that
delivers it): the carrier the provider settled on counts only when the number's own rules
point to it alone. A bare brand the number leaves open (GLS) counts for the network of it that recognition settled
on in the same check by the parcel's country, when that network knows the number and its
lookup requires no input (GLS Austria for an eleven-digit number in Austria).
That check runs the adapter's own number validation with nothing sent. The lookups name no carrier to the providers: none is
filed yet, and a guess sent with them could come back as their answer. Direct confirmation remains necessary to replace a selected carrier. The Add button stays
available while the check runs, and the saved parcel continues the full lookup chain.

Concurrent anonymous checks share work until their last caller cancels. A process-wide
cache lets the first sync consume a fresh, number-bound history before acquiring another
provider lease. This first result can be saved without waiting for speculative carrier
confirmation; later checks retain the usual confirmation policy. An all-digit number whose shape
several carriers share is the exception: the first check asks those carriers first, as carrier
recognition does without the preflight's history, the carrier that history names first. One that
knows the number serves the parcel only when the history names no other carrier and, where both say
where the parcel goes, the same country (`set_aside_elsewhere` otherwise); else the history does. Credentialed lookups bypass it. Browser confirmation keeps the same reuse
policy. A provider that told the sheet it has nothing for the number is not asked again by that first sync either: its
answer, kept five minutes, counts as the sync's own. These caches are transient; persisted routing remains the source of retry times.

An explicit universal postcode requirement is retained separately from carrier inputs.
The owner supplies it through the carrier editor, in the carrier's own postcode field when it
has one (PostNL's for a 3S number), which every provider receives, and otherwise in a field
of its own. A provider sent the parcel's own postcode that asks for one all the same asks the
owner to check it: the request names that postcode, which the carrier's field offers to
correct, and stands until the owner changes it or a source finds the parcel. Until then the
parcel list says the parcel wasn't found with that postcode, not that one is needed. A refusal of a
separate postcode given beside the parcel's own asks nothing. The separate one is bound to the number providers are
asked about (the delivery leg's after a handoff), kept across checks, kept private, and
ignored for a different tracking number, and replaced by a new postcode the owner gives the
parcel in a carrier's own field. Updating it invalidates an older
sync and clears universal providers' missing-input backoffs, as does the first check after a
postcode in the carrier's own field answers a request. Other failure backoffs stay in place. Missing recipient input does not
open the shared provider circuit. Another source with progress clears the prompt.
While the parcel has no postcode to send, scheduled checks skip a provider that asked for
one, since it would only ask again; a refresh by hand still asks once its backoff is over.
One that asked with the parcel's own postcode is asked again after its backoff, as it may
find the parcel once the carrier lists it; asking again for the same postcode keeps the one
request.
A postcode request for a number whose shape fits no carrier, on a parcel that names no
carrier taking a postcode, is the provider misreading the number: it counts as
`no_history` and asks the owner nothing.
A provider can name the carrier that wants the postcode, from the number's shape alone. For a
parcel no carrier is known for, the owner is asked only when that carrier serves the country
the number was looked up from (`servedInputRequest`: its catalog countries, Italy too for
Mondial Relay, whose parcels InPost delivers there, and every country for Spring GDS); so is
a reader who adds the number. Without a carrier's name, or a country for either, they are
asked. The provider waits for a postcode all the same, so nothing asks it more often.
A request ends once its provider is no longer asked about the parcel, as none is about a carrier
no provider tracks.
Clients show the earliest next-check eligibility; polling windows can delay the actual run.

An ID of 6 to 40 letters alone that no carrier's rule claims, typed alone, is added as it is
(`unrecognizedTrackingNumber`): no preflight asks anyone, Add says Peek doesn't recognize it, and the
parcel is filed under no carrier or under the one the reader picks. The universal providers take such a
number only for a parcel filed under no carrier; filed under a carrier, its checks reach only that carrier's
adapter, when it takes it. Most such IDs are an order's id that no provider knows: a provider that finds nothing
for one on the parcel's first day, nothing having answered with history, is asked again once that day is over,
and as usual from then on.

## Source order

The server can route each tracking hostname through its country's egress using
`TRACKING_PROXY_ROUTES`, a private JSON object mapping exact hostnames to proxy URLs.
`TRACKING_DATACENTER_PROXY_URLS` is a pool of datacenter proxies two carriers' pages read through.
Correios' browser reads take the pool's first address as a second window: when the browser service's own
window for Correios has no turn free, the read goes through that address (`CORREIOS_BROWSER_PROXY_URL` names
another; `CORREIOS_DATACENTER_EXIT=off` leaves Correios one window). Temu's shared parcel pages take its last
address (`TEMU_ORDER_BROWSER_PROXY_URL` names another) once Temu asks the server's own for its puzzle, and the
lookups of the next 6 hours start there.
`TRACKING_US_PROXY_URL` with `TRACKING_US_PROXY_HOSTS` remains supported; the two settings must
name separate hosts. Configured destinations require HTTPS, except La Poste Tunisienne's tracker,
whose certificate chain is incomplete and which its adapter reads over plain HTTP. Credentials stay in runtime
settings; requests to other carriers and the browser service stay direct. A proxy that
answers the tunnel with a gateway error (502, 503, 504) has sent nothing to the host: the
request goes through it once more. A lookup the proxy refused fails as a transport error whose
health sample keeps the proxy's status (`proxy_status`) and a reason of its own:
`proxy_payment_required` for a 402, the proxy account out of credit or traffic, which no retry
helps, `proxy_auth_refused` for a 407, its credentials no longer accepted, and `proxy_refused`
for any other. Each route tunnel's traffic, both ways, is counted by
routed host in `tracking_proxy_bytes_total` ([OBSERVABILITY.md](OBSERVABILITY.md)); a tunnel
through the same proxy host with another login, as the datacenter pool's, is not a route's.

1. **The carrier's own adapter**, when it has one. Cainiao (`aliexpress`) is an aggregator
   too, but it is only queried for AliExpress-style numbers (also beside another carrier's
   partial answer or label alone, below) and the Swiss Post handoff.
2. **Carriers that recognize the number**, when the filed carrier cannot track it (see
   Carrier recognition below).
3. **Universal providers**: Ship24 and 17TRACK, shared as below, then UPU.
   - They are a fallback meant to shrink, since one may refuse a client that asks it too much:
     they serve a carrier without an adapter, a number no carrier is known for, and a
     carrier's failed, partial or label-only answer. `TRACKING_UNIVERSAL_PROVIDERS` names the
     ones checks and the Add preflight may ask, separated by commas (`Ship24,17TRACK`);
     `none` stops them all, and unset allows every one
     ([providerPolicy.ts](../src/server/providerPolicy.ts)). A name of no provider allows none:
     a misspelt one turns that provider off, and every one when it names no other. The server
     logs such names at start (`provider_setting_unknown`) and reports them to Sentry. A parcel only a stopped provider
     answered waits for a carrier's adapter. What is sent to each provider, and why, is in
     [OBSERVABILITY.md](OBSERVABILITY.md).
   - The scraper's plan orders them
     ([providers/README.md](https://github.com/plhery/universal-parcel-scraper/blob/main/providers/README.md)).
     First by the tier of each provider's history for the carrier: full, partial, nothing
     conclusive, answered without history. A full history outranks a cheaper partial one
     because a parcel keeps the provider that answers first, so a tier is never traded for
     speed or load.
   - Providers of one tier share the carrier's numbers, each number keeping its order from
     one check to the next. Ship24 leads the largest part, since losing it would cost least;
     the browser-service providers fewer. A check someone waits for asks Ship24 before
     Ordertracker and the browser-service providers of the same tier, which answer seconds
     later; a check nobody waits for shares the numbers among them all.
   - A carrier's tiers come from its results in [coverage.json](https://github.com/plhery/universal-parcel-scraper/blob/main/providers/coverage.json),
     listed in [COVERAGE.md](https://github.com/plhery/universal-parcel-scraper/blob/main/providers/COVERAGE.md),
     and, from ten parcels on, from what each provider had for the carrier's parcels here
     over two weeks (`provider_coverage`, read hourly by
     [providerCoverage.ts](../src/server/providerCoverage.ts)): the parcels it returned
     history for, against those it had nothing for in a check another provider answered. An
     answer the router rejected as another parcel's counts as nothing, and UPU's postal feed,
     asked last, makes no provider miss a parcel. A
     provider that had most of them is full, some of them partial, and none of them no longer
     asked about that carrier. So when a carrier's own site is down, its parcels go to the
     providers that track that carrier, shared among them.
   - A provider that never had history and answered with another carrier's
     parcel or refused the number format is not asked, unless no other would remain. Nor is
     one that keeps the carrier for its subscribers, whatever it once returned: Ship24 answers
     no anonymous lookup for those couriers.
   - The order is the one of the carrier the lookup is for (the delivery leg's carrier for
     its number), else of the carrier confirmed or discovered for the number, else the
     default.
   - Each provider is also told the carrier a direct lookup confirmed for the number, else
     the one the lookup is for, none for `unknown`: a hint for one that can be asked about a
     given carrier when its own detection misses (17TRACK), never proof of the carrier. A
     carrier a provider named is never sent back. When the parcel gets another carrier, what
     Ship24 and 17TRACK did not find before no longer holds them back.
   - UPU is only for checksum-valid postal S10 numbers, always last, never remembered as
     the preferred source and never used for shadow checks.
   - Postal Ninja is off by default. `TRACKING_ENABLE_POSTAL_NINJA=true` adds it after the
     other aggregators, whatever its tier, before UPU, when the list above allows it. For a
     parcel filed under no carrier, it is asked only once 17TRACK and Ship24 have both
     found nothing for the number in the same check, unless it already tracks the parcel. One
     of the two the check can't ask while its service pauses (a cooldown or rate limit, or its
     hourly lookups spent) doesn't hold it back.
   - Someone waits for the first check of a parcel just added: there, Postal Ninja is asked beside
     17TRACK once Ship24 has found nothing, within its usual rests and limits and leaving the hour's last
     lookups to the checks that need them. 17TRACK's answer still goes first, and is shown without waiting for
     Postal Ninja's. With none from 17TRACK, the check takes Postal Ninja's at its turn. After one from 17TRACK,
     while the parcel is filed under no carrier Peek asks itself, Postal Ninja's adds only the scans that can't be
     a stored one on another clock or in other words, and gives the stage only when the apps then read one of
     them as the current one and it is no step back (`addLateAnswer` and `lateScans` in
     [`trackingSync.ts`](../src/server/trackingSync.ts)). Later checks are 17TRACK's, and Postal
     Ninja's too while 17TRACK has no more than the label.
   - From 3 days after a parcel filed under no carrier was added, while nothing has answered for its number, a
     check nobody asked for asks one provider about it every third day from the last check
     that asked one, picked as for an account's recheck (below), and none in between. A check
     someone asked for (adding, opening, refreshing or changing the parcel) asks them as before.
   - Track123 is asked through a courier's own page, so only about the carrier a lookup is
     filed under, when the scraper lists a page that answered that carrier's public numbers
     (FedEx, UPS and DHL among them). It then takes its place in the carrier's order like any
     browser-service provider. The Add preflight and discovery for a number with no carrier
     don't ask it. When it fails, refuses or answers behind the parcel's stored progress, the
     other providers are asked in the same check.
   - Ordertracker is asked only about the carrier a lookup is filed under, when the scraper
     compared the feeds Ordertracker relays that carrier through with the carrier's own
     tracking (UPS, FedEx and La Poste among them). It answers over HTTP, but reads the
     carrier while the check waits unless it already holds the parcel, and goes on reading
     after the call ends. A check someone waits for, with other providers left to ask,
     leaves it after 15 s and asks them; the next check has what it read. The Add preflight and
     discovery for a number with no carrier don't ask it.
   - Exception: checksum-valid China Post `C…CN` and `L…CN` numbers try 17TRACK first,
     because it returns much richer history for them (see
     [COMPARISON.md](https://github.com/plhery/universal-parcel-scraper/blob/main/providers/COMPARISON.md)), and ten-digit
     numbers try Ship24 first, for its fuller Express histories. Dedicated adapters such as EMS
     still go first, and a provider the carrier's order leaves out stays out.

For new lookups, the country the client sends takes precedence over a trusted Cloudflare `CF-IPCountry` header as a
country hint: the device region on the iPhone and Android apps, and on the web the country of the browser's time zone
(`zoneCountry`, which knows every name of the tz database, the replaced ones too). The detection answer names the country it ranked
carriers for (`lookupCountry`), and the Add sheet shows it while carriers are asked or none knows the number. The
reader can pick another country there for that number alone: recognition runs again with it, and the parcel added
from that sheet keeps it as its hint. It is never saved as a setting. A parcel added from a forwarded email or by an
assistant comes with no request of the reader's, so it takes the hint of the account's newest parcel that has one
(`accountLookupCountry`).
A destination reported by a carrier takes precedence. The hint puts that country's carriers
first when recognition asks carriers whether they know the number. It does not establish
the carrier, set the delivery destination or change scan clocks, though it can name the post a
postal item is handed to, as under Handoffs below. Universal providers receive neither the hint nor the visitor's IP address. Reopening a shared parcel does not change its hint.

**Affinity.** A provider that returns history is saved with its lookup number in
`carrier_data.routing`. The next check starts there, whatever its place in the order, as
long as it isn't cooling down. Providers in a better tier for the carrier are asked before
it, each within its own backoff, so a parcel moves up to a fuller history and never back
down.

For a parcel that already has movement, a provider answering with only pending or
registered history does not gain affinity. The router asks the remaining eligible
providers in the same check. If none has progress, the first usable answer follows the
normal preservation path while the previous affinity and event watermark stay. A parcel
still waiting for its first progress keeps the first usable answer as before.

**Royal Mail** starts with its own adapter using the configured private browser service. A failed
direct lookup follows the normal provider fallback route (see its
[README](https://github.com/plhery/universal-parcel-scraper/blob/main/carriers/royal-mail/README.md)).

## When a source fails

In one check, every eligible universal provider is tried once, stopping at the first
usable answer with movement if the parcel already has some. Ordertracker left while it
reads the carriers (Source order) keeps no failure and no
rest, and with no other answer the parcel is checked again 15 minutes later. Budgets per provider: 50 s
for Ordertracker (up to 45 s
before it says it has nothing), 30 s for the others, plus 5 s transport allowance each.
That's 70 s in total by default, 35 s more with Postal Ninja and 55 s more for a carrier
Ordertracker is asked about, less when a carrier's order leaves a provider out. Postal S10 lookups get 13 s more for UPU. A slow direct
attempt doesn't eat into this budget. If the budget runs out first, the discovery cursor
moves on so the next check starts with another of the providers whose history for the
carrier is equally full. Postal Ninja, Track718 (Juxi's last provider) and UPU stay after them. A carrier's own lookup has its
adapter's budget. Australia Post's has the minute an adapter takes at most: the adapter keeps 15 s for
the transport, and its two browser reads, the second through a residential proxy after a bot check,
share the other 45 s ([`trackingSync.ts`](../src/server/trackingSync.ts)).

A failed source waits before it is retried for that parcel:

| Failure | First wait | Backs off to |
| --- | --- | --- |
| Transport, a bot check met by a carrier's own adapter (`challenge`), a missing input its owner can give, and `no_history` (a provider answered but has nothing, or the carrier lists the parcel without scans or does not know it yet; either answered with a reused number's earlier parcel); a passing not found (below) | 15 min | 6 h |
| Other verification, schema, or a number or input the source refuses (`invalid_input`), as one it does not issue or one it finds several parcels under; not found by a carrier's own adapter | 1 h | 6 h |
| A number a universal provider refuses (`invalid_input`), sent no postcode | 1 h, then 2 h, then 4 h | 24 h |
| A carrier's own adapter asking for an input no field gives for the number, or holding the number but withholding its scans (`tracking_withheld`, as ORLEN Paczka's error 1004) | 6 h, then 12 h | 24 h |
| Not found by a universal provider, or by a carrier a provider named that the parcel is neither filed under nor confirmed for | 24 h | 24 h |
| `no_history` from a universal provider for a number nothing has answered for yet | 45 min, then 4 h, then 12 h | 24 h |

A carrier's bot check comes and goes, so the next read often passes; a provider's
refusal does not. A check that refuses right answers (`verification_refused`, ZTO's) refuses the
more, the more it is asked: that carrier waits at least the catalog's `refresh.afterFailureMinutes`,
and a refresh by hand only the wait in the table. A longer `Retry-After` is honoured, up to 7 days.
A source that answers ends its wait. So does a carrier answering as the delivery leg of a handoff in the same lookup, for a
transport, rate-limit, verification or schema failure; a failure of the number stands, since the
leg may answer under its own number. The owner changing the postcode or link
of the parcel's own carrier ends that carrier's wait, whatever the failure, since it answered
for the old one, so the check that follows asks it again. A carrier often doesn't know a label
before its first scan, hence its shorter not-found wait. A refresh by hand, or an email about the
parcel, asks the parcel's own carrier again before a not-found or `no_history` wait is over, as
whoever refreshes often knows the parcel is on its way; one that withholds the scans of a parcel it
knows keeps its wait. Finding nothing again, or a failure that says nothing of the number (a bot
check, a rate limit, a lost connection), leaves the wait and the streak of missed checks as they
were, but for a longer wait the carrier asks for. After a lost connection the next refresh asks it
again; one that refused, or asked for a wait, is not asked again before the wait is over. A carrier's not found within the hour
after it answered for the number itself (not a provider for it), the carrier confirmed for it with no failure since, is a passing
miss, as a lost connection is (a load balancer's empty reply between full ones): it waits 15
minutes, and the parcel keeps its stage, its confirmation, what the carrier planned and its
postcode. A second in a row is a not found as usual. One a provider named lists the parcel
only once the parcel reaches it, and the provider's next progress asks it again (below), so its
not-found holds a day, and the filed carrier's turn is not put off with it. A carrier asking for
what no reader can give answers the same until it scans the parcel. While a number nobody has seen is
checked hourly (Refresh cadence, below), a `no_history` or carrier not-found wait that would outlast
those checks ends an hour before they do, half an hour after the ask at the soonest, so the
last of them asks again. When a universal provider shows
progress the parcel hasn't had yet and names a carrier that said not found, that carrier is
asked again in the same check. A pending parcel, or one that only showed its label, whose failures
are all not-found or `no_history` shows as waiting, not as an outage, unless its own carrier asks
for an input: the missed checks then show that request. The status line names the carrier it waits
for ("Waiting for DHL"), as it does for a parcel without scans whose carrier could not be reached,
which shows no error chip either, and the detail it needs from the owner before it shows anything ("Delivery postcode
needed", "Phone digits needed": `needs_detail`). Two days after its own carrier first said it has not found the
number or has no history for it (`routing.unknown_since`, which any answer clears, its listing of the
shipment without a scan yet or of steps it wrote ahead of their time included, and a change of carrier starts again), the check stores `carrier:number_unknown`: the parcel tells its owner
the carrier doesn't know the number yet, and that a parcel from abroad can take days to show up, with the change of
carrier and the delete at hand. A carrier whose last answer holds the number but withholds its
scans (`tracking_withheld`) stores `carrier:tracking_withheld` instead, which says the carrier shows no tracking for
the number and asks its owner to check it, choose another carrier or delete it. A check that cannot reach the carrier keeps that,
and it is scheduled as a number nobody has seen (Refresh cadence, below). The first such check of a parcel that
showed its label carries the `scans_withdrawn` signal ([OBSERVABILITY.md](OBSERVABILITY.md)), once a source whose
row showed the label answered without history in that check: one the check did not ask withdrew nothing. A provider resting on a rate limit was
not asked, and a universal provider that failed (transport, verification, an unreadable
answer) did not answer, so neither changes that; a carrier's own adapter failing does. When a failed direct adapter recovers, it
takes over from the universal provider again.

A carrier whose own site is down for every parcel says so on the parcels it tracks, in place of the failed update, with
its page for the number. `carrier_outages` lists it while its lookups or its parcels' checks have an open health
incident and every lookup that reached its site since it last answered found the site down (no connection, a
maintenance page, a server error), for two numbers, or for one over three lookups and an hour. A bot check, a page
Peek could not read or a not-found is no outage. Each server reads the list once a minute and serves it as
`carrier_outage` on a parcel not yet delivered or returned that the carrier tracks now and no other source answered
for since; a parcel's own link serves the carrier's public page, never the link the parcel was given, with the postcode
or key it carries, a viewer not shown the number gets no page, a wrapped gift nothing. The carrier's first answer ends it.

A carrier whose site is up for its reader but refuses every check of Peek's (a bot check, a refusal or a limit) says so in
the same places, "Can't check Speedy right now", with its page for the number, where the reader can follow the parcel:
the parcel's page links it there alone, and not under the number too.
`carrier_refusals` lists it three hours after the first refusal since it last answered, for two numbers or three checks,
while nothing but refusals came back. `carrier_refusal` is served as `carrier_outage` is, which comes first, and only on a
parcel checked since the refusals began that nobody else answered for; one whose number its carrier doesn't know keeps
saying that. A parcel says so too when the carrier answers for others but refuses its own checks (`refused_since` on the
router's failure, which a lost connection keeps and any answer ends): from the second check in a row nobody answered,
three hours after the refusals began and after the parcel's last answer, while it is still checked. Nobody is notified,
and the carrier's first answer ends it.

The carrier that answers for a parcel failing in passing (transport, a bot check) leaves a
scheduled check without a provider: the check comes back at the carrier's retry time, an hour
at most, so a longer wait (a maintenance page's `Retry-After`) leaves the next check to the
providers. The providers are asked once the parcel would show the failure, its last answer an hour old and a
second check in a row failing. They are asked at once on a refresh by hand, for a parcel out for
delivery, for one a provider answers for, and when the carrier's answer cannot be read (`schema`).

When every source fails, the parcel keeps its last progress. The error chip appears only
after two consecutive checks fail and the last successful check
is at least 1 h old. A first failed check more than 3 h after the last answer brings the next check forward, whatever
the parcel's cadence, so the parcel does not show "updated" over the missed check for hours: it is due when a source is
free (the next check time, or the earliest turn when every source waits, below), once per streak
(`routing.early_recheck`), its carrier's interval still counting and its hour keeping its minute. If that check fails
too, the chip appears. When no source is free within the hour, the chip appears at the first failed check. An answer with progress, or one for a parcel
awaiting its first movement, resets the streak. Thin answers for a universal-only parcel
count as missed checks and keep the time of the last successful check. The apps' sync line ("Last checked",
"Updated") and Peek AI read that time, or that of a later answer in which a carrier lists the parcel without a scan yet
(`routing.listed_at`), served as `checked_at` (`last_synced_at` when the routing state records no
answer), not `last_synced_at`, which every check moves, a failed one included. Checks that only
wait for cooldowns leave it unchanged. Provider failures remain in the audit and health
evidence while the chip is hidden. When every source answered without a scan (not found, listed
without history, or, for a source other than the parcel's own carrier, refusing the number as none it
issues) for a parcel that has scans, nothing failed: a provider that was busy, refused the request, spent its
quota or could not reach the carrier did not answer. Then the chip says no new scans came and the
found ones are kept (`carrier:no_new_scans`), and it does not appear at all once the carrier the parcel
was handed to lists it (`delivery_probe.listed`), since the card names that carrier. A parcel without scans whose own carrier refuses the
number, such as one chosen by hand that issues no number of that shape, shows the refusal
at the first check. The refusal is stored as `carrier:refused_number` when the carrier's
adapter refuses the number alone ([`numberRefusal.ts`](../src/server/numberRefusal.ts)) or the
carrier's answer says the number is wrong (`reason: 'wrong_number'`, such as R+L's failed check
digit), so the reader is told to check the number or the carrier. Any other refusal, of a
postcode, a link or a number another carrier tracks, asks for the parcel's details. When the number's shape and check digit
fit one other carrier alone, the warning names it with a one-tap switch to it, which opens the
carrier sheet on it when it needs the postcode. Until a provider answers for it the
number is scheduled as one nobody has seen (Refresh cadence, below): asking that carrier again
changes nothing. A refused input such as a postcode
keeps `carrier:invalid_input`, which asks for the parcel's details.

A placeholder number, such as 123456789, is one under which providers merge other people's
shipments, and the scraper looks it up nowhere (`placeholder_number`). A check refused so
fails at once, at any stage, as `carrier:placeholder_number`, which asks the owner to check
the number and add the parcel again. Adding one is refused (400), and every Add holds it
back as it holds a pickup code, except in a demo build, whose samples are placeholders.
Detecting one in Amazon's shape is refused too, so no Add asks about one: Amazon's
public-tracking check asks its tracker directly, without the scraper's refusal. Whatever was stored from such a number is served
without its carrier scans, status line, estimate and carrier data, with that error, whether
or not a check ran since ([`eventPlaces.ts`](../src/server/eventPlaces.ts)); the rows stay
stored. A mobile number as dialled in the reader's country (`isPhoneNumber`) is no carrier's
either: detecting or adding one is refused with the placeholder's error, so no provider is
asked about it, and the web and front-door Add hold it back too. The server takes the country from the request
(`lookupCountry`), or the account's for a parcel added from a text (`accountLookupCountry`); the browser takes it from
its clock or languages.

A Brazilian CPF, a person's tax id, typed as the number of a parcel in Brazil (`brazilianCpf`: the scraper's
`isCpfNumber`, with Brazil from the lookup country or a carrier that delivers there alone) goes to no universal
provider: Add's preflight skips them, and a check lists none, so only the carrier that tracks by it, Braspress, is
asked. A number a Brazilian carrier's own check digit claims stays that carrier's, and the same digits typed from
elsewhere go to the providers as before. `braspress_cpf_lookup_total` counts Braspress's answers.

A Spanish DNI or NIE, a person's identity number (`spanishPersonalId`: eight digits, or X, Y or Z and seven, with the
letter their digits give), goes to no universal provider either, wherever the parcel is: no carrier tracks by one. One a
carrier's own rule claims, as 2GO's takes an NIE's shape, stays that carrier's number.

A scan an adapter dates by its day alone, with no clock (NACEX's history), is stored as a
row of that day anyway, in the carrier's order: a second after the scan before it when that
one is of the same day, else at the start of the day on the carrier's home clock, the one
the scraper's `carrierHomeZone` gives. A catalog zone of UTC would put a USPS day on the
evening before in the United States. A universal provider's copy of such a scan starts the
day on the clock of the carrier the provider names, not in the zone its answer declares
(17TRACK's UTC). Such a scan also follows the newest scan of its day, from the answer, from
the other carrier's answer in the check of a handoff, or stored from any source, whose
stage is no further on than its own, by a second (FedEx gives its pickup by its day after
17TRACK timed the label; BRT gives its copy of the partner's delivery round by its day; Colis Privé
gives its delivery by its day after JS Express timed the morning at the depot). A scan Peek has already
stored follows none of its own stage dated later than its first read: Česká pošta's step of the
morning is not the step after the one DHL timed that evening. A delivery follows the delivery
another source timed that day, whatever was scanned after it, and it or a return also follows the stored scans of its day
that another source gave by the day alone, whose day may start later. The answer's order stands: the scans of a day
keep their dates when the move would take one past the next scan the answer lists, a scan
of that day in a later stage, or a stage change seen that day without a time in its stage
or a later one, unless the scan the answer lists before it already stands past that row. The scans of its
other days still move, as does a delivery or a return of that day where its own move fits. All keep their dates when the move would change a stage the scans read. A scan dated after the check leads
none. The day stays the scan's identity, so a row moves in place. A row of the same source and day stored under another
identity, in the scan's stage, words and place, is taken over too, the first stored of several, and a row with a clock
of its own keeps it: the DPD group's answer gives to the second the delivery round BRT's page dates by its day. The scan
replaces the stage change an earlier check stored without a time. So is a scan on a wall clock in no zone (YunExpress's) listed after a dated
scan, in an answer of the carrier's own lookup that is no fallback. Its identity keeps the clock, so two scans of a day stay two, and once a release
dates the scan, the scan takes the row over: the same stage, wording, provider code and place,
at an instant showing that wall clock. A universal provider's copy dated by its day alone
(one of a shipping partner's step under UPS) is the carrier's own timed scan of that
step, one to one: the same stage and provider code, the scan's place or that place without
its postcode, the scan's words or those words followed by the place, and the scan's time on
that day, on the clock the scan states or on the carrier's home clock. The carrier's new scan
takes the copy's row over; a copy of a scan the carrier holds already is deleted, or not stored. So is
a copy that two of the carrier's scans tell, or that another copy of the provider's tells too. A copy
in other words, often stored while the parcel had no carrier (a "picked up by the driver"
for DPD's pick-up scan), goes once the carrier's timed scans of its day hold its step: a scan further
on the way (registered, accepted, in transit, customs counting as in transit) at the copy's place
when it names one, or, for a copy that names no place, a scan of its stage. A copy that names
another carrier as the one that reported it stays, as does one at the scan's place in other words,
which may be another step there. The day dates no answer for routing.

The scraper dates a scan on a wall clock in no zone on a zone it deduces: the scan's place,
a neighbouring scan's, the destination the carrier delivers in, or the carrier's home
(`time_zone_basis`), keeping the wall clock in `local_time`. Such an answer counts as dated.
A universal provider keeps a scan it can't place on its wall clock alone, as Ship24
does most of a history for a number filed under no carrier. The check dates the answer it takes the
same way, with no carrier's home, as the stored-scan replay dates the provider's rows: else it
stored only the scans the provider dated and saw the newest stage without a time. UPU's local
clocks are its milestones.
A provider's copy that states the carrier's own offset for that wall clock, to the minute and in
the same wording (17TRACK's `carrier_reported` times for USPS), replaces the deduced zone: the
copy takes the carrier's row over, and the carrier's scan keeps that offset from then on
(`time_zone_basis` `stated`, [`eventIdentity.ts`](../src/server/eventIdentity.ts)). The offset counts
only when the copy is dated by it: 17TRACK also marks offsets the copy's reading sets aside
(HYWL's "+00:00", Swiss Post's on the destination post's scans it relays).
So does a day alone from a carrier the catalog says gives such scans no clock by design
(`tracking.dateOnlyScans`, as BRT does a delivery round and NACEX its history): no copy has
that clock, so the carrier's answer serves the parcel and no provider is asked for it. So
does a wall clock still more than a day after the check on the earliest clock there is
(UTC+14), which the scraper leaves undated: the carrier got the date wrong (a delivery dated
weeks ahead), and a copy carries the same date. So does the answer of a partner the check's probe
hands the parcel to (Handoffs, below): providers are asked for the parcel under its filed carrier,
whose scans they hold, and no copy of the partner's. The stage it gives is seen at the check that
first meets it (`observed_without_timestamp`, flagged that once), as any stage change without
a time ([`directLocalHistory.ts`](../src/server/directLocalHistory.ts)). What
follows serves the scans it cannot date: a day alone from any other carrier, even one whose
scans only sometimes lack a clock, an impossible clock, a date without its year.

An adapter whose answer has only local clocks or an undated status summary keeps its
evidence while a universal provider dates the timeline (`direct_local_history`, up to 100
scans). A scan kept there on its wall clock alone goes once an answer dates it: the same
wording, place, provider code and leg, at an instant showing that wall clock, one to one
([`directLocalHistory.ts`](../src/server/directLocalHistory.ts)). A code keeps the group the
carrier files it under (SEUR's `provider_group`), so a code seen only there can be mapped; the
next answer's copy of a scan kept without one takes its place. The adapter's answer
confirms the filed carrier, so a provider naming that carrier doesn't ask it before its
own retry time. A
provider whose history holds just the carrier's number of scans and stage only dates them:
the carrier stays first on every check. While the carrier's answer keeps that number and
stage and the parcel shows that provider's history, scheduled checks keep the history
without asking the providers, for up to 6 h after the provider last matched it. A pending
parcel is left out, since a local-clock answer would replace its summary. A provider whose
history is the carrier's scans with nothing more than a guess at the clock of those the
carrier dates by their day alone (midnight on the carrier's clock or in UTC, or the day
alone too) adds nothing, and its midnight can put the day's scan before the one the carrier
lists ahead of it: the carrier's answer serves the parcel, its scans in the carrier's order
(`kept` in `provider_copy`). While that answer keeps its number of scans and stage, scheduled
checks take it alone, at the carrier's cadence, for up to 6 h. A provider that
adds scans or a different stage stays the source, as does one whose copy the parcel didn't
keep, and the carrier is asked again 6 h later, not on every check. A carrier whose lookup
opens a browser and gave its status alone, without scans, is still asked first on every check,
as for a partial answer (below): that is its answer when the browser step fails (DHL Poland's
history page). While no provider has
progress for the parcel, the carrier's answer serves it if it moved, and the carrier is asked
first on the next check; so it is while its answer hasn't moved either, so that its first scan
serves a new parcel without waiting 6 h behind a provider's pending summary. When detection names that carrier for an unknown parcel's number and
its answer shows movement, a provider's progress in the same check files the parcel under
it, as one added with that carrier would be, even when the provider also names the platform
the parcel went through (MailAmericas with Cainiao) or a carrier the catalog cannot place.
A carrier detection does not name does the same when that provider names it as the parcel's
carrier, as under "Unknown carrier" below.
That carrier is then the one routing settled on (`discovered_carrier`), as the database
requires of a parcel filed from a provider's history. While no provider has progress, the
carrier's moving answer files the parcel under it and serves it, confirmed as a probe's dated
answer would be, when detection names that carrier or a provider named it; a registration
alone files nothing. A carrier only recognition found files the parcel, confirmed the same way
while the provider stays its source, when recognition settles on it alone and a provider's
progress in the same check dates every scan of its moving answer: each scan's local time, read
in the carrier's catalog zone, falls in the minute of a provider scan of the same stage, or an
hour off it (SEUR's Canary Islands run an hour behind Madrid). Only provider times with an
offset count, and a carrier the catalog lists in UTC has no zone to read its scans in.
Otherwise the parcel stays unknown: a local-clock answer can't be ordered against its newest
scan, and number shapes overlap between carriers. A parcel the sync leaves unknown keeps no
carrier confirmed for it, so a filing the sync turned down, such as a local-clock answer over a
saved summary, doesn't keep a later check from filing it. A deferred check drops the confirmation
too when the confirmed carrier answered not found or without history and no other source
answered, so the next check routes the parcel afresh. A passing failure of that carrier (a
transport error, a challenge, a rate limit, a timeout) keeps it, and so does a parcel filed under
the carrier, so that a brief not-found doesn't send it to other carriers. The carrier and number
it had confirmed stay apart (`routing.cleared_confirmation`) and file nothing: a later check
confirming them again reports no `…_confirmed` decision and adds nothing to
`carrier_checksum_rejection_total` ([OBSERVABILITY.md](OBSERVABILITY.md)).

The filed carrier's partial answer, its status without scans or only its newest scans
(`summary_only`, `history_truncated`), stands unless a provider holds a fuller history that is
not behind it, as the scraper's `fillPartialAnswer` decides. That history then takes the
carrier's facts it lacks, such as the estimate or who took the parcel, and the places of the
carrier's own scans. A status without scans dated at or before a stored
scan that shows its stage or a further one says nothing new: the sync writes no row for it and the
saved stage stays (Swiss Post's summary of a delivery round reads in transit, and dated at the round's
own scan it would take the parcel back). The carrier is still asked first on every check. The providers are asked again an hour after a round that brought nothing new and 6 h after a second (`routing.label_rounds`): a round in which no provider held more, or the one whose history the parcel shows held the same. A scan the carrier or a provider adds, or a change in the carrier's answer (its stage or its update time), brings their 15 min back. Until their turn, a scheduled check keeps the provider's history beside the carrier's same answer, and writes only the places that answer gives the carrier's own scans stored without one; a manual refresh asks them at once.

The same holds for the filed carrier's own answer with the parcel's label alone, nothing past
registration, once its earliest scan, else the day the parcel was added, is two days old: a
carrier that takes the parcel over after a border may scan it only on its own leg, while
providers follow the legs before. Only a provider's progress replaces that answer. While none
has any, the providers are asked again 6 h after a round in which the carrier or a provider
added a scan, 12 h after a round that added none and a day after a second such round
(`routing.label_rounds`), each within its own backoff (a day for a number it does not know).
Once a provider's progress serves the parcel, they are asked as beside a partial answer: 15 min
after a round with news, an hour after one with nothing new, 6 h after a second.
A round makes two lookups, not one to each provider: the provider the number's shape puts first
and the one serving the parcel come first, then 17TRACK and Ship24. Another stands in only for one of these the check can't ask (its
wait for the number, its service's pause, a postcode it waits for, a setting or the carrier's
plan that leaves it out), and a provider's progress ends the round at once.
Beside the label of the carriers in `LABEL_SETTLED` ([`trackingRouting.ts`](../src/server/trackingRouting.ts)) no provider is
asked: none ever showed a move there that the carrier did not. What one told the Add sheet is still read. Their round leaves its turn to Cainiao and the origins below, and
a parcel that has moved, or that a provider's history serves, keeps its providers.
A round the provider serving the parcel sat out, in a cooldown or failing on the way, is not
counted: the providers are asked again once it is free. A round whose history the parcel does not keep, set aside as older beside another provider's history it shows, counts for the provider the parcel shows ([`trackingSync.ts`](../src/server/trackingSync.ts)), so the next check waits its turn rather than asking at once. The carrier is still asked on every check. A carrier that writes its timeline ahead (below) leaves the providers only its script to relay, so they are not asked beside its label. A younger label stands alone, and progress the
parcel has shown stays (Older or regressing result, under Scenarios).

When detection lists Cainiao for the number, or names it as an origin that follows the number
beside the carrier it names (GoFo's `GFUS` numbers), Cainiao is asked before the providers for
either answer. Its own movement, not behind the parcel's, serves the
check. When Cainiao names the filed carrier as its delivery partner, as for GoFo, its answer is
the leg before that carrier, which stays filed and asked first; otherwise the parcel is filed
under Cainiao. Its label alone or a miss leaves the rest to the providers.

Cainiao is asked the same way, as that origin only, while the filed carrier, the one detection
names for the number, knows nothing of the parcel yet and no provider's history serves it: its
answer without history, its "not found" (one in passing apart) or a request for an input the
parcel lacks. A history the parcel still shows from a provider the check doesn't ask, or whose last
ask failed, serves it no more. J&T Mexico has no history of a `JMX` parcel still on Cainiao's leg and shows
nothing without the phone digits, and UniUni does not find a `UUSC` parcel it has not received.
Cainiao's movement then serves as the leg before that carrier, which stays filed and asked first
on every check, so its own scans serve once it has them, whatever Cainiao says of the destination,
unless Cainiao names another carrier for the last leg. After an answer the check set aside (its
label alone, an older one) Cainiao waits an hour, then 6 h after another; after its "not found",
its failure's backoff. Every other origin detection names is asked after Cainiao in the same way.
360Lion is one: its parcels to Colombia and Mexico carry J&T Express's `JTC` and `JMX` waybills, and its
tracker follows some of them from the legs J&T does not show. So is SXW Express for Aramex New
Zealand's `MX` labels: Aramex does not know the parcels SXW brings from China before their customs
clearance. 4PX is one for the `LF` and `LT` items it sends through Singapore Post and for its parcels DHL,
Royal Mail and Poczta Polska deliver, ePost Global for some of USPS's items, MailAmericas for some of
Emirates Post's, CACESA for Ecoscooting's references and Lingdong International for some of Australia
Post's articles. The scraper's `core/catalog/origins.ts` lists them. These origins are asked beside the filed
carrier's label alone too, and that carrier stays filed: Australia Post can show its label for weeks
while Lingdong follows the parcel to it. A postal item's destination post, proposed for its country alone,
is no carrier such an origin names beside that label: DHL stays filed for an item 4PX follows to Italy.

**Rate limits (429).** If the last successful retrieval is recent (under 1 h), the parcel keeps its progress and skips fallback until that window or the
retry time runs out, unless its own carrier has just answered in part or on local clocks: that answer is
served or completed as usual. Otherwise the router tries another provider. It never retries the
throttled one early. A carrier's own 429 is the carrier's state, not the parcel's: the parcel waits
15 minutes, or the longer wait the carrier names, however many failures it met before, and the 429
adds none to its count, so a busy afternoon's 429s don't leave it unasked for hours once they stop.
A check that leaves a carrier unasked for that wait logs `rate_limit_awaited` and counts it in
`carrier_rate_limit_waits_total` ([OBSERVABILITY.md](OBSERVABILITY.md)). When the 429 met the parcel's first ask of
its own carrier and nothing has answered for the parcel yet, a scheduled check asks that carrier again as that wait
ends, whatever the parcel's cadence and the carrier's interval, so a new parcel doesn't stay empty for hours
(`routing.first_refused`). It does so once per parcel, for a wait of an hour at most: refused again, the parcel keeps
its usual cadence. A carrier whose site didn't answer that first ask, or met it with a bot check, is asked again in the
same way 10 minutes later, then after 20, 30 and 60 minutes more while it keeps failing so (`FIRST_RETRIES_MS`), or after
the wait it names, since such an outage lasts minutes or an hour or two; the providers, which had nothing, still wait their
own turns. So is a carrier recognition asked that failed so, for a parcel nobody else had, without the other candidates.
Carriers that refuse Peek as a rule, or for as long as they do (`REFUSING_CARRIERS`), and a carrier that is resting are left
out, as they mostly refuse again, and so is a refusal that waits an hour or more. A universal provider that was resting when a new parcel's first
check would have asked it (17TRACK rests a minute or a few after another parcel's failed read) is asked once in the same
way as that rest ends, a minute after the check at least, when nobody else had the parcel. Found resting again, or held
by other checks, it is asked at the next end; after four such checks, or for a rest over an hour, it waits for the
parcel's usual cadence. Postal Ninja is left out: its turn comes after the others'. `first_check_refusals_total` counts
these parcels and what the last of these asks gave. Royal Mail's API turns away a share of every caller's reads in its
busy hours, naming no wait, and refuses the next lookup as often two minutes later as at once: such a 429 holds back
only the parcel that met it. One of its 429s that names a wait also rests it: scheduled checks leave it for that wait, 2
minutes at least and 15 at most, as they leave USPS during a
rest (below), and an answer meanwhile does not end that rest.

A lookup our own pacing refuses before any request (`reason: 'self_paced'`: Poste Italiane's
searches an hour or its pause after a CAPTCHA, Correios's few reads in ten minutes through its
browser, a DHL Express key's turn, USPS's pause while
both its routes meet its outage page) is no failure and no 429 of the carrier's. For the
parcel's own carrier, the check is deferred, with no provider asked meanwhile, and ends `skipped`.
It comes back at a turn of its own ([`pacedTurns.ts`](../src/server/pacedTurns.ts)): from the
refusal's `retryAfterMs`, when the next search frees up, a scheduled run apart from the minutes of
the other checks that carrier deferred in the last hour (copies of one number share one turn). The
deferral asked nobody, so the carrier's interval doesn't count from it: the parcel is due at its turn
(`routing.paced_turn`), and its later hours open at that minute (`routing.slot_minute`). The parcels
a busy minute deferred don't all come back when one search frees up, nor meet again each hour.
Pauses can follow one another for hours,
as through USPS's outage spells and Cainiao's CAPTCHA page: an
account's parcel that nothing has answered for an hour, as for a 429, asks the providers
meanwhile, and a check they leave unanswered comes back when the carrier's search frees up. A parcel
followed without an account does so an hour after the first check these pauses deferred
(`routing.paced_since`), so a short pause costs the providers no call for it. A check someone waits
for (added, opened, refreshed), of a parcel nothing has answered for yet, asks them at once either way: its page has
nothing else to show. A
provider's answer then leaves the carrier to be asked again once its search frees up too, not 6 h
later as after another answer. Either way the carrier counts no failure and takes no health sample. A carrier asked as a
candidate stays unanswered. A carrier's own 429 has no reason.
Spring GDS's lookups go through PostNL's API, whose 20 calls a minute every caller shares: its
429 is waited out like any other, but its health sample is counted apart (`shared_quota`), since
it says how busy the API is rather than whether Spring GDS works.

USPS turns every route away in spells, TRAWL's sessions and the browser alike. Each server counts
the USPS lookups in a row that end without its answer: a challenge, a page it could not read, or a
rate limit, our own `self_paced` included. An answer ends the count, `not_found` and no history
included; a transport error or a timeout neither counts nor ends it. After 5 in a row, scheduled
checks rest USPS for 3 minutes (`carrier_rested`). A scheduled check of a USPS parcel then asks
nobody: it is deferred to the rest's end, at a turn of its own as a check our own pacing deferred,
and asks no provider meanwhile, so the parcel's news waits for USPS's own reads. It counts no failure
and takes no health sample (`rest_deferred_checks_total`). USPS asked as a candidate, as a probe or
after a provider's answer named it stays unanswered, and the provider's answer serves the check:
the parcel's own carrier is asked again at the first scheduled check after the rest, not 6 h
later; one the providers leave unanswered counts apart in the refresh rate, as a wait for rate
limits (`rate_limit_wait`). A check someone asked for (opened, added, refreshed), a release's
re-check and a handoff to USPS read it all the same, and count. The first lookup after the rest
reads it again: a refusal rests it again, and an answer ends the spell. A server starts with no
count (`src/server/carrierRests.ts`). Royal Mail's rest after a 429 that names a wait (above) defers its parcels'
scheduled checks the same way.

Correios reads only a few lookups in ten minutes through its browser
([README](https://github.com/plhery/universal-parcel-scraper/blob/main/carriers/correios-br/README.md)), and our
pacing refuses the ones past them. A scheduled run that took every Correios parcel due would see all but the first
few refused and each come back at its turn, asking the carrier twice as often as it reads. So once
a Correios lookup is refused, whoever asked for the check, scheduled runs leave its parcels for a rest:

- refused by our pacing, until the wait it gave is over, when its reads free up (a minute when it
  gives none). Correios was asked nothing, so the runs after it take its parcels as before;
- refused by Correios itself (its 429 or a challenge), until the wait is over (a minute at least),
  then one a run until an hour passes without another such refusal. The one is the Correios parcel
  the run would check first, an account's or a lookup's: the longest due, an account's as if it had
  come due 30 minutes earlier, and a recheck of an unanswered number only when no other is due.
  Out for delivery or expected today goes first, but only among the parcels the run takes: a parcel
  past its account's places or the run's share of lookups passes the one on, or the run would check
  no Correios parcel.

The parcels left stay due and keep their place; no provider is asked for them, and they take no
place in the run's share of lookups or among their account's five. How long they wait is measured apart from the runs'
delay (`scheduled_sync_held_overdue_seconds`), but for lookups nobody follows. A parcel Correios itself failed
for, whose wait isn't over, is not left: its check asks the providers alone. A check someone asked
for and a release's re-check read the carrier all the same. A server starts with no rest (`src/server/carrierLimits.ts`).

Cainiao, which AliExpress's parcels are read from, takes six reads in 70 seconds by our own pacing, whoever asks. A
scheduled run starts an AliExpress check only while fewer than five lookups asked it in the last 70 seconds: the sixth
read is for a check someone asks for. Nor does it start one while a wait our own pacing gave lasts, such as in the two
minutes after a server's start. Meanwhile the run goes on with its other parcels. The AliExpress parcels it ends
without stay due, and the next run takes the longest due first. Their wait is measured as held back too.

## The first answer, early

A first check often has the parcel's own carrier's answer long before it ends: it goes on to the carrier that delivers
the parcel, or to a provider for the history the answer leaves out. The page of a lookup without an account shows that
answer meanwhile, marked "Live" as long as the check runs ([`earlyAnswer.ts`](../src/server/earlyAnswer.ts)).

It is shown and never stored with the parcel. `earlyAnswer` in `trackingSync.ts` reads the stage, the status and the scans
as the check's end would, and `package_early_answers` keeps them until that end has saved the parcel, as if there had been
no early answer: the same scans, messages and counts. The link's read (`GET /api/public/parcels/{linkId}`) puts them in the
parcel for its owner alone, still without a time of last check, so no device takes the first check's end for news, and the
page asks "Is this right?" and offers alerts only then.

None is shown for an account's parcel, one with an earlier check or a scan, an answer of a provider or of another carrier
than the one filed, or one that reads delivered or returned, which only the whole check tells. The check's end can still
change the status shown: `early_answers_total` counts what it made of each ([OBSERVABILITY.md](OBSERVABILITY.md)).
`SHOWS_EARLY_ANSWER` in `earlyAnswer.ts` switches the whole of it off.

## Refresh cadence

This is the readers' parcels'. Those of shops have a cadence and a lane of their own, after these ([SHOP_API.md](SHOP_API.md)).

The cadence is the same around the clock, but for a round sorted overnight and a parcel expected
today (below): carriers and providers scan parcels across every time zone.

| Parcels | Cadence |
| --- | --- |
| Out for delivery today (direct adapter), on screen or with an alert on, from 06:00 on the carrier's clock | every 2 min; every 5 min while its lookups open a browser; 15 min after a failed check |
| The same, until 30 min before its delivery window opens | every 10 min |
| On screen, or with an alert on and out for delivery, or expected today from 06:00 on the delivery clock (direct adapter) | every 10 min |
| Out for delivery on an earlier day (the carrier's newest scan, on its clock), not expected today | hourly, whoever waits for it, until the carrier scans it again; opening a link checks it as one on screen |
| Someone waiting for it otherwise: an alert on, or a read in the last hour (direct adapter) | hourly around the clock; manual refresh still allowed |
| A universal provider alone answers for it (its carrier's own adapter did not answer beside it) | hourly, whoever waits for it; every 3 h once its newest scan is a day old; out for delivery today, every 15 min |
| A universal provider answers beside the carrier's own partial answer, label or local clocks | the carrier's cadence; the providers every 15 min at most, an hour after a round that brought nothing new and 6 h after a second, every 3 h once its newest scan is a day old and the carrier's answer stays the same (below) |
| PostNL | every 30 min, also after a failure and out for delivery |
| A carrier whose catalog entry sets a refresh limit (`tracking.refresh`): after a handoff, the one it went to; else the stricter of the carrier filed and an earlier leg that answered last, as a check may ask both | no more often than its interval, counted from the run of its last check, out for delivery too (a refresh by hand does not wait for it, below); when it sets a shorter interval out for delivery (`outForDeliveryMinutes`: Poste Italiane's 10 minutes beside its 30), that one holds for a parcel out for delivery today; when it also sets a wait after a failure, that wait follows a check the carrier failed, counted the same way, shorter than the interval or longer |
| Registered or accepted, no new event for 12 h (from when it was added) | hourly around the clock; manual refresh still allowed |
| No new event for 48 h (from when it was added) | hourly around the clock; manual refresh still allowed |
| Pending or registered, no new event for 7 days (from when it was added), or after 12 failed checks in a row (`consecutive_failures`), whether a source answered for it before or not, not expected today | every 6 h, whoever waits for it; opening a link checks it hourly; manual refresh still allowed |
| Accepted, in transit, in customs or out for delivery, no new event for 14 days (from when it was added; a day without a time counts too), not expected today | every 6 h, whoever waits for it; opening a link checks it at its own cadence; manual refresh still allowed |
| Returned lately (`return_followed_until`, below), or held on its way back (`return_held`) | every 6 h, whoever waits for it; opening a link checks it hourly, a held one at its own cadence; manual refresh still allowed |
| Nobody waiting for it (below) | every 6 h around the clock, out for delivery too; opening the apps or a link checks it at its own cadence again; manual refresh still allowed |
| Followed without an account, no link opened for an hour and no alert on | every 6 h; opening a link queues a check at once |
| Without an account, filed under no carrier or one with no adapter of its own, added in the last 30 days, no link opened for a day and no alert on, once a carrier or provider answered for its number | every 6 h |
| Without an account, filed under no carrier or one with no adapter of its own, newest scan over 14 days old, no link opened for an hour and no alert on | daily; opening a link queues a check at once |
| A carrier waits for the delivery postcode (`routing.input_needed`): one that knows the number, whether the parcel is filed under it yet or not, or its own; or its own refuses the one stored (`routing.postcode_refused`), unless it only finds no parcel yet with one Peek gave it; or a provider asks for it (`routing.provider_input_needed`); and nothing has answered for the parcel for a day since it was added | daily; adding or changing the postcode checks it at once |
| Its own carrier, which answered for its number, says at its last check that it holds no such parcel, nothing else answering either, 7 days or more after its newest scan: carriers drop a parcel some days after it stops moving, as SEUR does for one left at its pickup point (`droppedByCarrier`) | daily around the clock; opening a link checks it at its own cadence; manual refresh still allowed. Such a check's refresh sample is healthy, `not_found`, as the carrier's own not-found is: it got its answer. Within the week, the carrier fails the refresh |
| Number no carrier or provider has seen (no carrier identified, no history, no input asked), or whose own carrier has not known or shown it for two days (`carrier:number_unknown`, `carrier:tracking_withheld`) | hourly for 6 h after it was added, then every 6 h, daily after 48 h, weekly after 7 days, around the clock; manual refresh still allowed. An account's parcel, with its rechecks on, as in production: 1, 3 and 7 days after it was added, then no more after 14 days (below). An account's parcel whose number points to a carrier (`routing.likely_carrier`, Carrier recognition, below): hourly, as a parcel waiting for its carrier's first scan, for 30 days after it was added |
| Archived, with a new event in the last 30 days (from when it was added), and no alert on a link shared with someone | daily around the clock; manual refresh still allowed |
| Delivered on a provider's word alone, which the parcel's carrier did not show (below) | daily around the clock for 3 days |
| Delivered on its carrier's own word (below) | daily around the clock until 7 days after the delivery's scan |
| Its carrier wrote its delivery in advance (`written_ahead_by`) for a day over 30 days ago, and no real scan came since: none dated after that step, none stored once checks stopped, nor the carrier's newest (`routing.last_event_at`) | not on schedule (`checks_stopped_at`, `writtenDeliveryChecksStop`); a manual refresh or a link opened still checks it, and a real scan puts it back on its cadence |

A carrier the parcel is not filed under keeps that interval (`tracking.refresh.minMinutes`, or
`outForDeliveryMinutes` while the parcel is out for delivery) for the number it is asked about. A handoff probe, a recognition read, a lookup of a carrier that detection,
recognition or a provider points to, and the earlier carrier asked after a handoff wait that long
after the last ask, whatever would ask sooner (the origin's news, an announcement, a refresh by hand, which waits for no
interval over an hour).
The wait is no failure and no miss, and the carrier is asked once it has passed. It holds per
number, not across the carrier: the carrier's own pacing keeps the total (Poste Italiane's searches
a minute), and its interval is sized for the parcels that fit it, so a number asked this way costs
what a parcel filed under the carrier does. Copies of a number share the router's asks
(`routing.paced_asks`); a handoff probe and the earlier carrier keep their own (`delivery_probe`,
`earlier_checked_at`). The router's asks and a handoff probe's count for each other: the wait runs
from whichever asked the carrier about the number last, in this check or an earlier one. A read our
own pacing refuses sends nothing and starts no wait.

A parcel checked hourly or less often has an hour of its own, opening at a minute its
number gives, or the minute of the turn its carrier's pacing gave a check it deferred
(above), so those checks spread over the hour rather than all falling in its
first runs. A carrier's own interval opens at the parcel's minute too, so a run does not
ask it for all of its parcels at once. Copies of one number open together and share their lookups. A carrier tracked only through its own browser, such
as Royal Mail, fails every parcel alike while that browser is down or times out: once it
fails that way in a run, the run's other checks take the same failure without asking it.

Cooldowns use the persisted `last_synced_at` and `sync_status`, so restarts don't bypass them.
A refresh by hand waits for none of them: it checks every parcel whose last check is 2 minutes
old, whatever its carrier's interval, the wait after a failed check or routing's next check
(`refreshDueAt`), and leaves one checked more recently as it is. Once refreshes checked a parcel 30
times in 24 hours (its `sync_jobs` with reason `refresh` that `checked` it), they wait for its last
check to be an hour old instead, so an assistant or a script asking every few minutes does not
ask the carrier as often; the schedule keeps checking it as before. A refresh's answer lists the
parcels it left (`held`, with when a refresh checks each again and why: `recent` or `daily`), and
an assistant's `check_parcel` answers `held` with the same. An account asks at most 12
refreshes in 5 minutes, and each carrier's own pacing keeps its total. New or reconfigured parcels are checked at once. So, at the
next run, is a parcel a provider just filed under a carrier with an adapter of its own that
the check did not ask (an Add preflight's history skips confirming it), or one filed under no
carrier whose provider relays only a label naming such a carrier, when that carrier needs no
input the parcel lacks: that carrier is asked
without waiting the provider's 15 minutes or the carrier's own interval between checks, which it has not
used yet, archived or delivered too (`carrier_named_at` in its
routing, which that check clears and which lapses after 15 minutes). A scheduled run handles at most five due parcels
per account, each account's longest due, every 2 minutes. It lists every open parcel and lookup in pages by id,
as the database's API ends each answer at its row limit, and checks the parcels it takes the longest due
first, accounts' and lookups' alike, an account's parcel as if it had come due 30 minutes earlier: when the worker
falls behind by less than that, accounts' parcels wait for no lookup, and behind by more, every kind waits about as
long past its cadence, accounts' parcels 30 minutes less. It checks three
parcels at once, never two of one account, one number, one carrier (carriers on one adapter count as one; a parcel
handed over, or whose earlier leg answered last, holds that carrier too) or one universal provider tracking them (for a parcel whose carrier has no adapter of its own and no provider named yet, the
provider its plan asks first), so each keeps the pace of one check at a time: the run starts the first parcel in
its order that shares none of these with the checks under way, the readers' lane's included (below). At most two checks
whose lookups are expected to open a browser (the parcel's last lookup did, or its carrier has nothing else) run at once
across the run and the readers' lane. A merge with a parcel's other leg and its news go out one check at a time, as the checks end; news waits
while another check, the run's or a reader's, has stored its parcel and not merged it yet. A carrier the catalog spaces out (`tracking.refresh`) gives its places in the run first to
its parcels out for delivery today or expected today, as its own pacing may refuse the run's later
lookups (Poste Italiane's searches an hour); every other parcel keeps its place. Lookups nobody follows are listed without their stored scans, which their cadence doesn't
read: the run reads those of the ones it takes. A run starts no check after 4 minutes and ends once those under way
end; it is queued again at once for the parcels it left, which are still due.
So is a run that checked every parcel it took and left more lookups due than its share (below), rather
than in the next window. A run queued again at once does its upkeep at most once in 2 minutes. A fix written by hand on production waits for a
gap between runs: `private.hold_scheduled_runs('<the fix's name>')`, called every few seconds on its own, keeps the next
scheduled run from being claimed until 60 seconds after its last call, 5 minutes after its first at most, and answers true
once no run is under way; `private.release_scheduled_runs('<the fix's name>')` lets the runs go on at once. Other jobs
are claimed meanwhile.
Readers' checks, a new parcel's or lookup's first check, a link or the account's apps opened and a refresh, have a lane of their own beside
the run, which takes them as they are queued, two at once (`claim_reader_sync_job`); `SYNC_READER_LANE=off` switches it
off ([DEPLOYMENT.md](DEPLOYMENT.md)). Such a check holds what the run's checks hold and waits for any check under way that
holds the same, and the run starts no check that needs what a waiting one needs. A check of a number another check is
asking about waits for it and takes its answers rather than asking again; one of the same parcel takes that check as its
own. The run checks a parcel a reader's check took meanwhile only if the parcel was not checked since the run listed it.
The other worker still takes any job, a reader's too, between runs. A job of an account waits in the queue while another
of the account's is under way (`private.accounts_under_way`), and a reader's job while another check of its carrier or
provider is (`private.sync_jobs_passed_over`): a worker takes the next job, or starts the run, rather than stand waiting.
A reader's job that has waited 2 minutes keeps its place in line: no later one that shares its carrier, provider or account
is claimed before it. A parcel's first check goes ahead of openings and refreshes, whose pages already show something: an
account's ahead of accounts' checks, a lookup's ahead of lookups' (`FIRST_CHECK_LEAD`). The checks of an account's
refreshed list go behind its other checks (`LIST_REFRESH_PRIORITY`): a refresh of the one parcel on screen moves that
parcel's check ahead of the list's.

A check queued meanwhile that the readers' lane does not take, such as a carrier change, or with the lane off an
account's or a lookup's check of any kind, goes ahead of the run: once the run has checked a parcel, it starts only the checks it took of parcels out for
delivery due every 2 or 5 minutes (below), then no other, ends once the checks under way end, and is queued again
behind that check. It leaves its upkeep (archiving, forgetting, usage counts, a release's re-checks) to the runs behind
it until the last upkeep is 10 minutes old. An account's check goes ahead of a lookup's. When the same server runs the
run queued again, it takes over the stopped run's answers and the carriers that run found down until the stopped run's
4 minutes are up. The parcels the stopped run left keep their place by how long
they have been due, so a run that keeps stopping still reaches the end of its list.

A check that nothing answered stores its next check time within the hour. When every source a
scheduled check may ask is still waiting its turn past that time (the carrier asked first, the
carriers its number's shape, a provider or recognition point to, and every provider but one
waiting for a postcode the parcel lacks), scheduled checks wait for the earliest turn, a day at
most (`quiet_until` in its routing), rather than ask nobody until then. A turn up to 15 minutes
before the carrier asked first waits for that carrier, so the check asks it too rather than a
provider alone and the carrier a turn later. Opening one of the
parcel's links and a refresh by hand check it as before. Whatever ends a wait sooner ends this
one too: the owner's postcode, link or phone digits, a postcode given to a provider, a new
carrier, and a scraper release that ends a carrier's wait: that of a carrier opening no browser
that refused the number or gave an unreadable answer, or the wait such a carrier keeps while a
provider serves the parcel, down to its failure's own. A release leaves every other wait as it was.

**Someone is waiting** for a parcel while a notification can reach them: its account has
browser or phone notifications or the delivery email on and the parcel is not muted for
them, or one of the parcel's links has an alert on.
So is someone who looked lately: for an hour after the account's apps read its parcels
(recorded at most every five minutes) or one of the parcel's links was opened. Any other
open parcel is checked every 6 hours until it is delivered, out for delivery too, but for a number
nobody has seen and a postcode awaited, which keep their own cadence (table above):
nobody would hear of a new scan before they look, and a look checks it. Opening the
apps or a link puts it back on its cadence at the next run, and so does turning its
notifications on; turned off, it waits 6 hours from its last check. A run reads the parcels someone
waits for as one value, which the API's row limit cannot cut
([`waiting_packages`](../supabase/migrations/20261228050100_scheduled_lists_from_their_page.sql)), and
nobody waits for any other open, unarchived one.

A parcel is **on screen** for 15 minutes after the account's apps or one of its links read it:
an open page reads at least every 10 minutes. From 22:00 to 06:00 on a parcel's delivery clock, an account's list read
for 3 hours without a 20-minute break or a refresh by hand (`account_activity.watched_since`) was left open: it counts
as an alert on, not as on screen. A page or app out of sight says so (`hidden=true`
on the read): a web page in a background tab keeps reading, so its title can count new scans,
and the Mac menu bar reloads its deliveries with the window closed, but those reads record no
opening and queue no check. A parcel is checked up to every 10 minutes,
and on the last mile every 2 or 5, only while it is on screen, or while an alert is on and it is
out for delivery, or expected today from 06:00 on its delivery clock: carriers sort all night, but next to
none delivers. Any other parcel someone waits for is checked hourly.
An archived parcel on the schedule for a shared link's alert, or every parcel when the list
cannot be read, keeps the cadence of one on screen. Opening a link counts as on screen.
Opened after more than 15 minutes out of sight, the account's apps get the checks the schedule then owes their parcels
out for delivery today or expected today brought forward, at most five, those out for delivery first: the read that
records the opening queues them, and the readers' lane takes them at once rather than leave them to the next run, behind
the parcels due before them ([openingChecks.ts](../src/server/openingChecks.ts)). Each asks as the scheduled check
would, is dropped when the schedule would not check the parcel now, and counts for the run as made 2 minutes later, at
the run's own next check, so no carrier is asked more often. Until each ends, for up to 10 minutes, every read of the
list names it in `checking` for the apps to follow and marks its parcel's `checking_since`; a read out of sight
(`hidden=true`) reports these and starts none. One still waiting its turn, whose carrier nobody has asked yet, is marked
`checking_queued` too. The web, Android and the iPhone app follow them on `/api/sync/jobs` every 2 seconds and reload the
list as one starts and as one ends; meanwhile the parcel's status words shimmer. A carrier has 45 seconds from when it is
asked: if the parcel's last check didn't move by then, the card says how long ago it was checked and the page that the
carrier didn't answer. A check still waiting its turn after 3 minutes is no longer followed, and the parcel shows its
ordinary line again
([parcelCheck.ts](../src/lib/parcelCheck.ts), [ParcelChecks.kt](../android/core/src/main/kotlin/com/plhery/peekdeliverytracker/core/ParcelChecks.kt), [ParcelChecks.swift](../ios/PeekDeliveryTracker/ParcelChecks.swift)). A parcel at any other stage changes over hours, and the next run takes it.
A refresh of the list queues its parcels in the order its checks take turns, as checks of one account do: out for
delivery first, then the others on their way, delivered or returned ones last, and within each those whose last check
was the shortest first, so that one slow carrier does not hold up the rest ([route.ts](../app/api/sync/route.ts)). While one of a refresh's checks runs, every read of the list names it in
`checking` and marks its parcel's `checking_since`, from when it started, so the parcel shows it being checked as
above; one waiting its turn shows nothing yet. `checking_reason` says which marked it (`opened` or `refresh`).
The web and the apps follow a refresh's checks the same way for up to 2 minutes, and reload the list as each starts
and as each ends. The refresh itself (the pull, the spinner) waits for them 10 seconds at most: if they are not all
done by then it says "Still checking. Updates will appear here.", and each parcel settles as its own check ends.
A lookup's link page queues a check of its parcel as it opens when one is due. Until it ends, for up to 10 minutes,
each read of the link marks the parcel's `checking_since`, reads out of sight included, unless the parcel was never
checked before; the web page and the apps' link sheets read again from 2 seconds on and show the check as a
parcel page does. So do the apps' lists and pages of the parcels followed without an account, which read such a parcel
again from 2 seconds on while it is checked ([DeviceParcels.swift](../ios/PeekDeliveryTracker/DeviceParcels.swift),
[DeviceParcels.kt](../android/core/src/main/kotlin/com/plhery/peekdeliverytracker/core/DeviceParcels.kt), [ParcelLinks.swift](../ios/PeekDeliveryTracker/ParcelLinks.swift), [ParcelLinks.kt](../android/core/src/main/kotlin/com/plhery/peekdeliverytracker/core/ParcelLinks.kt)).
A lookup's owner refreshing its page (`refresh=true` with the owner key) checks it before it is
due, once its last check is 2 minutes old (an hour after 30 refreshes in a day), as an account's refresh does, and the link's reads mark that check
while it runs.

**Out for delivery**, the news is the delivery. A carrier's own adapter is cheap and as
fresh as the carrier, so a parcel it answers for is checked every 2 minutes while it is on
screen or has an alert on (above), unless its refresh limit (above) sets a longer
interval. While its lookups open a browser, as FedEx's and UPS's do, each takes seconds of
the browser service, so it is checked every 5 minutes: the last check that ran a lookup
says which (`browser_check` in its routing). A lookup that only sends a plain HTTP request
through the browser service, as TopYou's and Spee-Dee's do, opens no browser and keeps the 2 minutes. A universal provider has quotas, costs more and lags behind the carrier: its
parcels keep the regular cadence, and the 15 minutes routing waits after each of its
answers, even while someone is looking. A parcel counts as served by a universal provider
while the summary it shows came from one (`tracking_provider` in `carrier_data`).

**A quiet round** slows down: once Peek stored the parcel's newest scan 4 hours ago (its
row's `created_at`, whatever time the scan bears, as some carriers publish theirs hours late),
the last mile asks every 5 minutes, and from 8 hours at the regular cadence. Deliveries come
mostly in a round's first hours, and one the carrier has not scanned for most of a day often
comes the next. A round with a delivery window (below) keeps the 2 minutes
through it, and a parcel loaded without its rows keeps them too.

**A round from an earlier day** is over: when the carrier's newest scan, timed or dated
alone (`last_update_local`), is from an earlier day on its clock, the parcel is checked
hourly, on screen too, until the carrier scans it again, unless the carrier expects it today. Its clock is the offset the newest scan
states, "+00:00" included (a Canary Islands office in winter), else the zone the delivery
window below is read in (a "Z" is a UTC instant, not a stated clock); a parcel without a
dated scan counts as today's. A carrier whose page states every scan on a clock of its own
(the catalog's `pageClock`, Landmark Global's US Central time) has the clock of the place its
newest scan names instead, when the place gazetteer finds it.

**A round sorted overnight** has not left yet: before 06:00 on the carrier's clock, the same
clock, a parcel out for delivery keeps the regular cadence. Planzer, Quickpac and Swiss Post
scan the day's rounds out for delivery hours before they leave.

**A failed check** out for delivery, whose carrier lookup met a bot check, failed or
answered without the parcel's progress, holds the next one back for 15 minutes: the carrier
rarely answers sooner, and asking every 2 minutes draws more bot checks. When the router falls
back from the carrier, its own wait does this (`next_check_at`), and the carrier rests until
its failure's retry time (When a source fails, above). Otherwise the error the check saved
(`sync_status`) holds back the schedule and link reads, as for Amazon Shipping, whose lookups
run outside routing; a refresh by hand still checks the parcel. The carrier's next answer
brings the 2-minute checks back.

**A delivery window** the carrier announces, such as `2026-10-08 13:00–15:00`, holds the
2-minute checks back: until 30 minutes before it opens, the regular cadence still catches a
changed slot. Inside the window and after it ends, they resume. The times are read in the
zone the carrier's answer declares (`timezone` in `carrier_data`, the recipient's for Paack),
else in the carrier's catalog zone. A catalog zone of UTC stands for none (USPS and UPS span
several): the slot is then read on the offset the newest scan states, the delivering office's.
A window given as two timestamps with their offsets (Royal Mail's and Parcelforce's, from
`expected_delivery_from` to `expected_delivery`) opens at the first. A single time, or a slot
with no known clock, is not waited for. FedEx's page gives a window once it has planned the
delivery day.

**Archived parcels** stay on the schedule until they have gone 30 days without a new
carrier event, so one put away while it waits at a pickup point still shows its collection.
They go through the same scheduled run, routing and cooldowns as the others, and their
checks tell their owner nothing ([ARCHITECTURE.md](ARCHITECTURE.md)). One shared with
someone who turned its link's alerts on keeps its regular cadence, as does one brought back
to the list. Archived or not, a delivered or returned parcel is not checked, but for a
delivery only a provider reported that the parcel's carrier did not show, checked daily for
3 days in case the carrier disputes it (Scenarios, below), and a return, checked every 6 hours
(daily once archived) for 3 days after the check, or the replay of stored scans, that first
read it (`return_followed_until`): a return read in error, or one its carrier calls off, would
otherwise end the checks of a parcel someone waits for. A guest can turn a link's alert on
until then. A delivery its carrier reported, or confirmed once a provider had told it, is
checked daily too, until 7 days after the delivery's scan (`delivery_followed_until`): a
carrier can scan the parcel again after it, as USPS does a mailbox delivery whose forwarding
order expired, then the parcel's return to its sender, which replaces the delivery (Older or
regressing result, below). One it reported without
a time, as GOFO's summary does up to an hour before its scan, is first checked hourly until the scan is
saved, for 3 hours at most (`delivery_untimed_at`): the scan's time replaces the check's. A lookup without an account
gets these hourly checks, not the daily ones. A delivery over 7 days
old when a check first reads it is not followed, and a link's alerts still end at the delivery.

**A parcel its owner marked as delivered** ([ARCHITECTURE.md](ARCHITECTURE.md)) leaves the
schedule and opening it queues no check: its owner has it. A scan stored after the mark, or
one that says delivered or returned, drops the mark, and the parcel is back on the schedule.
A guest's device reads a link it marked as a page out of sight does (`hidden=true`), so the
link counts as not opened.

**Parcels followed without an account** are checked only while one of their links was
opened in the last 24 hours or has an alert on. Otherwise a parcel waits until a link is
opened again; that read queues a check at once when the schedule would run one, and never
more often than the schedule, however often the link is polled. A scheduled check made while
that one waits stands in for it. One filed under no carrier, or under a carrier only universal
providers track, stays on the schedule for 30 days after it was added, every 6 hours,
after the followed ones, once a carrier or provider has answered for its number: a check can
find its carrier, or the carrier that delivers it (Handoffs, below). Once its newest scan is
more than 14 days old, followed or not, it is checked daily instead while no link was
opened in the last hour and it has no alert on. One whose number nobody
has seen 6 h after it was added, or whose carrier's last answer is still that it has not found
the number or has no history for it (the carrier's outage is no answer), leaves the schedule,
followed or not, unless it has an alert on:
then it is checked daily until 30 days after it was added. While it is followed, one a carrier
recognition asked gave no answer for is also checked at that carrier's next turn, until 30 days
after it was added (Carrier recognition, below). Opening a link still queues a
check at its cadence, daily rather than weekly after 7 days, since someone is looking. With
`TRACKING_ENABLE_SPARSE_LOOKUP_RECHECKS=true` (off by default), a release's re-check of one
past its hourly checks unseen, alert on or not, or the daily check of one with an alert on,
contacts one universal provider at most, picked as for an account's recheck (below). One whose links nobody opened in the last hour and that has no alert
on is checked every 6 hours, as an account's parcel nobody waits for is (above): nobody reads it, and a number no
carrier is known for asks every provider in turn. A scheduled run takes at most `MAX_ONE_OFF_PACKAGES_PER_SYNC` lookups (`src/server/trackingSync.ts`), the longest due, whether someone waits
for them or not, and checks them in its order (above). When each parcel it has left waits for a
carrier, a provider or a browser in use, an idle lane checks the longest due of the next `MAX_SPARE_LOOKUPS_PER_SYNC`
lookups past that share instead; while an account's parcel is among those left, only a lookup that holds none of them up:
they can't use every lane at once, as they share carriers or the browsers, nor need what the lookup uses. Never one of a carrier the catalog spaces out
(`tracking.refresh`), nor while a check waits ahead of the run. Their own checks queue behind every account's
own check and go ahead of the scheduled run (above). A delivered or returned one is not checked, but for a
delivery only a provider reported and a return read lately (above); opening a link of one its carrier delivered
lately (`delivery_followed_until`) checks it daily.

**An account's parcel whose number nobody has seen for a day**, with
`TRACKING_ENABLE_UNSEEN_RECHECKS=true` (off by default, on in production), leaves that
cadence for three rechecks: once 1, 3 and 7 days after it was added, archived or not, and
none from 14 days. Any check since the latest of these stands in for it. A scheduled run rechecks
after every other parcel and lookup, within the account's five, three at most, and skips a
parcel checked since the run listed it ([`unseenLookup.ts`](../src/server/unseenLookup.ts)).
A recheck, like a release's re-check of such a parcel, asks the carriers as any check does
and contacts one universal provider at most: the first free one with history for the
likeliest carrier the number's detection points to, fuller first, else Ship24. Opening one
of its links does not check it; a refresh asks every provider, and a first answer puts
it on the regular cadence. One whose number points to a carrier (`routing.likely_carrier`)
keeps the regular cadence for 30 days after it was added, as that carrier's parcel waiting
for its first scan would.

HTTP 429 without `Retry-After` is not retried immediately. Adapters that allow one
transient retry honour a `Retry-After` of up to one minute; longer windows fail the attempt.

**Shadow checks.** Once a day, a scheduled successful universal check may compare one other
provider, rotating through those in the same or a better tier for the carrier. Its result is adopted only if it has strictly newer
timestamped history and doesn't overturn a terminal state. Direct successes and the China
Post 17TRACK route skip shadow checks.

## Scenarios

| Situation | Behaviour |
| --- | --- |
| Wrong carrier selected, right one supported | On failure, try the detected carrier, then a saved confirmed route, then the carriers that recognize the number, then universals. When a universal names a supported carrier, the router asks that carrier's adapter directly, unless it is the carrier already confirmed for the number and its retry time is still ahead. If the adapter refuses the number as one it does not issue (a failed check digit, or its own number validation, which sends nothing), the router forgets the name and does not ask it. A bare brand ("DPD Group") counts only when the number leaves one of the brand's catalog networks, by shape or a preferred rule such as a DPD depot range. It swaps only after that adapter returns real progress on the same number, at least as recent as what we have, and the same stage when the provider's is delivered or returned: the stage the answer declares, or the one its status and wording read as when it declares none (DPD France's). A carrier only a provider named, which the number's shape does not fit, takes no parcel whose filed carrier has an adapter of its own when every coded scan it answers with carries a code the filed carrier's status map stages from the code alone (Correos lists Correos Express's scans): its answer serves the check and the parcel stays filed. Nor does EMS, whose Cooperative tracker shows the posts' own items, take a parcel from the post detection names for its number: that post is asked first at every check. A swap drops the failure of the carrier the parcel leaves, which is no source of it any more. The UI shows "Swapped automatically from X" for 12 h. |
| Carrier needs a postcode or capability URL | Report `carrier_input_required` and continue with universals. Inputs are never borrowed from another carrier. An optional input (DPD's postcode) does not block a lookup; the lookup runs without it. |
| Only one or two universals know the carrier | The carrier's order asks them first, and the one that answers is pinned. No fan-out on normal successful checks. |
| Unknown carrier | Try one strong direct candidate if there is one, then the carriers that recognize the number, otherwise discover a universal. In a check, a number's shape stays a suggestion; a release files a parcel nobody has answered for by it ("After a scraper release" above). One carrier explicitly named by universal dated movement (the name read with the number), or among several the one the provider settled on when the number's own rules point to it alone, can identify an unknown parcel while the universal remains its source, unless its adapter refuses the number. Its label alone identifies nothing once the parcel or the provider's answer shows progress (the next carrier of a handoff lists its pre-advice after the first one's scans): it is set aside as no movement, and the provider's history stays the source. While nothing shows progress, the label of the one carrier recognition found knowing the number files the parcel under it, confirmed, at the end of a check no provider answered with more than a label naming no other carrier; labels of several carriers, or any other answer set aside, file it under none. So can the one carrier recognition settles on, from its own answer on local clocks, when the universal dates every scan of it (under "When a source fails"). A refusal an older release recorded lapses once the carrier answers for the number, on local clocks too. A provider that could not date the scans it read (`undated_history`) still names their carrier: that carrier is asked before the next provider, and its name is kept only when it answers for the number. History prefetched on Add skips direct confirmation; the next run asks the carrier it names. A provider copy older than the parcel's saved summary still files it, and the newer summary stays. A provider whose only movement is a copy of a stored scan it misdates (Ship24 reading it hours off) files nothing: the database files a parcel on a provider's word only with movement the check brings or a stored scan at its watermark, so the parcel stays unfiled and the check saves. Replacing a selected carrier still needs direct confirmation. Once found, the carrier replaces it without the "Swapped automatically" notice, as it does an unknown postal carrier: no carrier was chosen. |
| A source returns another parcel | Numbers are reused and carriers' number spaces overlap. A history whose newest scan is more than 90 days older than the parcel, with no delivery or return, counts as no history, whichever carrier it names and whether a universal or the carrier's own adapter gives it: a seller's label can wait a month for the parcel, a label that old is the number's earlier parcel, and an old delivery may be a parcel looked up again. A scan dated on a local clock alone is read as UTC for this; an answer without a date is kept. For a parcel filed under a specific carrier, a universal history also counts as no history when every carrier it names is a different catalog carrier and its newest scan is more than 30 days older than the parcel. A name is read with the number first, as the scraper reads it: "Jumppoint" names Jumppoint International for that network's numbers. For a parcel filed under no carrier whose number has 8 characters or fewer, a universal history that reached a delivery or return and whose newest scan is more than 7 days older than the parcel counts as no history too: numbers that short recur across carriers and years, and a universal matches them to a stranger's parcel. So does one, for a parcel filed under no carrier whatever its number's length, that reached a delivery or return more than 30 days before the parcel was added and names only carriers whose check digit fails for the number: Ship24 names DHL Express, with a delivery months old, for ten digits that fail DHL Express's waybill check. For a parcel filed under a specific carrier, a universal history that names no carrier counts as no history when one of the carrier's own stored scans on the way to a delivery is dated more than a day after the history's newest delivery: the provider matched the number to another parcel. A stage a check saw without the carrier's time doesn't count, and the day covers a provider that reads the carrier's wall clock as UTC. Whatever carriers it names, a universal history that reached a delivery or return and whose newest scan is more than 30 days older than the carrier's own first stored scan counts as no history too: a parcel is not delivered before its carrier first scans it. A history that only starts early, such as a label waiting for the parcel, stands. So does a history count as none, a provider's or a candidate carrier's own, that reached a delivery or return and ended a day or more before the parcel's label was made: the label is the filed carrier's, or for a parcel filed under none the only one a carrier answered with, detection expects its carrier for the number, and the history names other carriers alone, none expected for the number or in the country of the reader's lookup (Mondial Relay's delivery in France, under a FedEx number looked up in the US). The label then files the parcel. For a parcel filed under no carrier, a universal history under digits alone, which several carriers give one parcel each, counts as none when it reached a delivery or return, ended more than 90 days before the parcel was added (14 days for ten digits or fewer, which carriers give out again within months) and shows countries that the reader's lookup is not among (FedEx's delivery in Tennessee, for twelve digits typed in Finland; a territory counts with the country whose post serves it), unless it tells neither where it ended nor where it was going: the Add preflight tells that reader of no history either, and names no carrier. For ten digits or fewer, so does the own answer of a carrier detection, recognition or a provider names: DPD Ireland knows most nine digits, and a delivery in Ireland a month before a reader in Canada typed them shows only that it knows these too. The reader is asked who delivers the parcel instead, and a carrier they choose shows its delivery. An old delivery that touches the reader's country, or under a number with letters, stays. The next provider is asked. The carrier's own answer neither confirms the carrier nor serves or files the parcel, on local clocks either. A parcel whose stored rows, all but Peek's own, read as such a history with its stage loses them at its next check, which then routes it as a number nobody has seen: no stage, summary, watermark, carrier found, confirmation or provider learned from them, so the postcode it may suggest, recognition and discovery all apply, and the number's cooldowns stay. Scans a carrier stops listing are no such history (`scans_withdrawn`): they are not that much older than the parcel. Stored rows that reached a delivery or return and ended more than 30 days before the parcel was added go too, once the parcel's own carrier lists only scans more than 30 days newer: it has given the number again (UPS then lists the new label alone), and the check saves the answer as the parcel's first. A parcel its owner followed to its end keeps it. |
| Everything fails | Keep progress, store the next check time, keep affinity until a replacement works. |
| User switches to a worse carrier | Check the new choice first. If the previously confirmed route still works, restore it with the same notice, using the postcode or link saved with it. Choosing the confirmed carrier again replaces those with what the user entered, so a cleared postcode is not reused. If the earlier route doesn't track the number on that check, a new choice with its own adapter is asked first from then on. Generation fencing cancels in-flight work. |
| A carrier's summary still pending | While the summary is pending, the newest of the carrier's scans in a stage gives the parcel its stage, and when that is not the summary's stage, its status text too: Royal Mail's summary reads "Pending" beside its customs scans. The carrier's own summary stays in `carrier_data` and on the check's audit ([`trackingSync.ts`](../src/server/trackingSync.ts)). The newest scan also sets the stage over a summary short of delivered or returned that names it when the scan is placed by its words as a delivery that did not happen or a problem: the summary's stage is then the adapter's fallback (DHL eCommerce Spain's shipment state, still out for delivery beside a later scan saying delivery was not possible), and no row is dated at the check in the summary's stage. A scan the adapter staged by those words itself reads the same after the scraper's `resolveResult`, so its delivered or out-for-delivery summary over a scan in other words stands. |
| A summary behind the newest scan | A parcel on its way takes the stage of its newest scan, as the apps read its rows, whichever leg or source the scan is from, but a provider's copy its page leaves out: a carrier's progress bar still in transit beside the scan that holds the parcel, or a delivery partner's summary at customs beside the origin's later scans. The summary's words give way when they name an earlier scan. The summary's stage stands in words no scan has while it is no older than that scan, at out for delivery over the very scan it names, over a newest scan in no stage, and over the earlier carrier's late scan once the delivery partner has the parcel out for delivery, ready for pickup or at a problem. A delivery or a return keeps its own rules. A summary that repeats the last answer's is no change, so no row is dated at the check for it ([`trackingSync.ts`](../src/server/trackingSync.ts)). |
| Older or regressing result | Keep the newer or terminal state. An answer of the parcel's own carrier is not older for a provider's later notices that only announce or accept the parcel at a stage the answer shows, such as an origin printing its label again: it serves the parcel, and the watermark stays at the notice. This does not apply to an answer that shows an exception, a delivery or a return. Nor is an answer older that still lists every stored row past its newest scan: rows it reads later than the scan it puts first set the watermark (JCEX's copies of a partner's scans, read hours late, past its delivery). A reused number's earlier history lists none of the newer rows, and stays older. A successful response never downgrades status, but for a delivery the parcel's own carrier disputes (next row), a delivery or return whose every stored row the answer's own source wrote (a provider's row the carrier's scan took over counts as the carrier's) and lists again in another stage, with no scan in it (a scraper release reading an undelivered attempt an earlier one read as delivered, or a return the carrier only announced that one read as the return: the parcel takes the answer's stage; a later scan of another stage is no re-read of a delivery or return its scan still shows, and another source's copy of the scan, such as one provider's unread words for another's delivery, is no re-read), and a return after the delivery: an answer that reads as returned and whose newest scan is later than every delivery the parcel shows (a parcel left at a pickup point, never collected and sent back) replaces the delivery. A return at a delivery's instant or before it does not. A delivery after the return is the one back to the sender, and the parcel stays returned, unless the parcel's own carrier answers with it, scanned it after every return in another country than the parcel's first scan past the label, and placed every return in that first scan's country (DHL Express's return at the origin, then its delivery at the destination): a delivery back to the sender is in the sender's country, so the parcel takes the delivery. The parcel's own carrier taking it on its way again reopens a delivery it scanned too: when its answer reads a moving stage (in transit, customs, out for delivery, a failed attempt, ready for pickup) and its newest scan is over an hour later than every delivery the parcel shows (a transit scan the evening after the delivery), the parcel takes the answer's stage and the checks of a parcel on its way. A scan within the hour is the round's own bookkeeping, and a provider's answer, or one from a carrier that scanned no delivery of the parcel, leaves the delivery. So when one check brings the carrier's delivery and such a scan together, the parcel is delivered, unless the scan makes it ready for pickup (a summary that still tells the pickup, older than the delivery, the newest scan, does not); and the scan is no news: the notification tells the delivery, or nothing once that was told. The apps read the scans the same way: a scan on the way within the hour after a delivery leaves the delivery as the parcel's current scan (`currentScan` in `src/lib/stages.ts`, which the web, the iPhone and Android check against `shared/current-scan-cases.json`). While the server keeps a parcel delivered or returned over scans dated later still, because its carrier's own answer still says so, those are late paperwork (`keptEnd`): a hub's scan published after the door's, a label's notice, a copy on another clock. They are served without a stage and announce nothing, so the page keeps the delivery or the return. A problem or a return told after the delivery, a round or a missed one over 12 h after it, a pickup point the parcel had not waited at before, more than two such scans, one over 30 days after the delivery (another parcel under the number), and a delivery round after a return still lead the page. For a carrier with its own adapter, a fallback provider that answers without progress for a parcel that has some is kept out the same way: the saved summary, timeline and freshness watermark stay, and the parcel shows no error. Without an adapter of its own to ask again, the same answer is an error (`progress_disappeared`). The parcel's own carrier listing fewer of its own stored scans, each stored one in its stored stage and none newer than its stored progress (a carrier that drops a parcel's later scans), takes nothing back either: the saved state stays and the check answered, with a `scans_withdrawn` signal on the parcel's first such answer. Nor does its answer behind progress that only other sources' rows show (a provider's copies of an origin leg the carrier never lists), even with a label newer than that progress (a destination post's pre-advice of a parcel the seller's platform shows in transit), or with labels stored only as a provider's copies read further on (a relay of Spring's pre-advice, read in transit): the saved state stays and the check answered, with no signal. Nor does its answer that lists every stored scan of its own and nothing newer than the stored progress, but reads some in an earlier stage (a scraper release reading Shouwu's received scan as the label): the saved state stays and the check answered, with a `stages_reread` signal at each such check, until the release's replay of the stored scans steps the rows and the parcel back ([SCRAPER.md](SCRAPER.md)). Nor does its answer the sync reads past the label: a scan no rule reads yet is stored in transit, and the same answer shows that progress at every later check. That includes an answer whose stage stays at the label because a label update comes after that scan: the parcel took the moving stage its rows show. That holds only while it reads its stored scans in their stored stages, lists every one of them or brings a scan newer than the stored progress: DPD's web page, asked while its app failed, listing the scan in transit as the pickup and leaving the pickup out, is `progress_disappeared`. Otherwise a newer scan in an earlier stage, or a stored scan read in one, is still `progress_disappeared`. Progress counts only while a stored scan shows it as the scraper reads it now: once a scraper fix re-reads as the label every row past it that only a universal provider wrote (a relay of ePost Global's "in transit to the processing center"), an answer without it is no error and routing stops looking for it. A fallback provider answering over a summary that carrier gave keeps the saved stage and summary unless it shows a scan newer than the latest any of the parcel's carriers showed, an earlier carrier's scans stored from its follow-ups after the handover included (they leave the watermark at the delivery partner's own newest), or a delivery or return dated no earlier than the start of the day the carrier's newer scans give alone (17TRACK's DHL delivery at the midnight of DHL's scans of that day, which are stored in their order from it): providers often read the carrier's last scan as another stage (17TRACK's exception for UPS's out for delivery), and the parcel would flip at every outage of the adapter. Its scans are still stored, and an announced or accepted parcel takes the moving stage they show, as the apps read them, as it does past an answer set aside as older: the carrier's notices after them (Spring GDS's pre-advice to its delivery partner after a provider's departure scans) are no step back. A newer scan that only announces or accepts the parcel, such as a delivery notice, never replaces a later stage (in transit, customs, out for delivery, missed attempt, ready for pickup): the summary and timeline still update (`early_stage_regression`). Nor does it when the saved stage was still early: a notice in one answer with the scans that moved the parcel, or a partner's acceptance after the earlier carrier's scans, leaves the parcel at the moving stage its rows show, as the apps read them, with no signal. Whenever the parcel keeps a stage other than its answer's, held or shown by its rows, the status line takes the words of the scan the apps read as current while the answer's summary names only scans before it (a delivery partner's copy of the posting scan beside the earlier carrier's later transit scan); a summary naming a later notice, or no stored scan, keeps its words. A carrier the router swapped to takes its own stage, unless its answer shows a scan in the saved one or as far (any moving stage, for a parcel at customs or out for delivery): then it answers for the parcel the stage was read from (a provider's copies of its scans, for a parcel filed under none). Either way the stored scans still show what they show, as at every later check: its acceptance after the earlier carrier's scans in transit is a notice, and the parcel keeps the moving stage they show (Post Haste's pick-up once 4PX handed the parcel over). A delivery partner answering after the handover that announces or accepts the parcel the earlier carrier moved starts its own leg, which is no step back: it is not flagged unless the partner's own scans had passed that stage before its newest announcement or acceptance: scans after it, as when its first answer brings its acceptance and the next receipt, are its leg going on. Nor is the parcel's own carrier posting it after another carrier's scans moved it (Swiss Post's posting scan once AliExpress's leg reached in transit). A partner that falls behind rows of its own and no longer lists them (a scan in transit, or the stage its summary showed) takes nothing back either: the parcel keeps its stage, and the partner's first such answer carries a `scans_withdrawn` signal. The later stage is held only while a saved or returned scan still shows it; once a scraper fix re-reads that scan as an earlier stage, or its row is deleted, the parcel takes the furthest stage its scans show, even when an answer set aside as older (a partner's copy of its scan seconds later) leaves the rest of the summary. The apps show the scan before such a notice too. A new label after a problem, a return or a delivery starts over. A return holds while the scans after it only carry the parcel back (in transit, at customs), over a summary in transit, at customs or of a problem: the parcel stays returned, in the apps and as stored, keeps no delivery date, and its page on the web and in the apps says the carrier is still scanning it on its way back. A summary of a problem then adds no row of its own dated at the check. One an earlier check dated before the return scan was listed can sit after the return: the apps read the server's hold (`return_held`), so they show the return over that row and the trip after it too. A delivery round, a problem or a new label after the return ends the hold, so a held return stays on the schedule (`return_held`), unlike a return the carrier's summary states, even with a problem status (DPD's return to sender); a notification for those scans tells the return. |
| A provider's delivery the parcel's own carrier disputes | A provider can read a delivery the carrier never made: the day an import reached the delivering carrier, or the carrier's own "delivered by airline". When the filed carrier answered in the same check on local clocks, shows no delivery or return, and moved the parcel at the time of the provider's newest delivery or later (its newest scan in a stage of its own, the one it declared or its wording reads as, read in its zone; a notice in none, which a check stores pending after a delivery, moves nothing), the provider's delivery scans are left out and a summary of delivery gives way to the carrier's own (`delivery_disputed`). A delivery only a provider reported that an earlier check saved gives way the same way, its rows deleted, even when the provider dated a later scan than the carrier's newest: the carrier's answer is then not an older one ([`disputedDelivery.ts`](../src/server/disputedDelivery.ts)). A delivery only a provider reported on a parcel whose carrier has an adapter of its own, which that carrier did not show, is checked again daily for 3 days (`unconfirmed_delivery_until` in `carrier_data`); the carrier showing it ends that. The carrier is the one the check files the parcel under: one a provider named for a parcel added already delivered, which the Add preflight's history left unasked, is asked at the next run. |
| A delivery another source has followed past | A parcel one network hands to another under the same number (GLS delivering it to a locker network's hub, which sorts it on) reads delivered at the provider that follows the first network, while another provider already shows the next network's scans. When an answer reads delivered and another source (a provider or carrier the answer does not speak for, not the earlier carrier of a handover) stored a scan still on the way after every delivery or return the parcel shows, on a stated instant (not a provider's UTC label, not a stage seen without a time, not a day alone) and not ahead of its check, the newest such scan gives the stage and status text. FedEx's "Delivery option requested" (code RR), which FedEx also writes after a delivery, is a request, not such a scan; nor is another source's copy of a scan the answer lists itself, in the same minute and stage or whole hours off. The delivery stays stored, as the hand-over it was, and a delivery an earlier check saved gives way the same way ([`trackingSync.ts`](../src/server/trackingSync.ts)). |
| A carrier's timeline written ahead | Some trackers write a parcel's whole route ahead of time and show each row once its time comes (a platform several Chinese forwarders share). When the parcel's carrier holds back rows as written ahead, with or without scans beside them, a provider's copies of them, at the same instant or on the same wall clock, are no scans: they are left out of the provider's answer, and a provider that relays nothing else has no history for the parcel. The parcel keeps the clocks its carrier named, so a later answer of that carrier without history or without those rows leaves them out too, until the carrier's own answer shows a row at one of them. The rows the carrier names are kept as its plan, those whose time has passed too, and shown greyed beside the scans, never as scans ([ARCHITECTURE.md](ARCHITECTURE.md)). A row stored as a scan at one of those clocks, by a release that did not yet hold that script back, is no progress either: while every source answers without history, the parcel waits as a labelled one does. |
| A scan entered ahead of its time | USPS, UPS and FedEx enter some scans at their planned time, and their own lookups hold back a scan dated more than five minutes after the read until it is due. A provider's copy of one waits too when the parcel is filed under, tracked by or handed to such a carrier. |
| Same number followed more than once (several accounts, or also without one) | A scheduled run asks each carrier, provider or recognition once for what it sends (carrier or provider, number, link, postcode and its country, timezone, the carrier a provider is told, the owner's language to a carrier) and every copy saves the answer for itself. Copies that send the same, with the same country hint, also follow the routing of the copy checked last before the run: which provider answers, cooldowns, the carrier recognised or confirmed for the number and delivery-partner checks. Each keeps its own carrier choice, check streak, freshness watermark and next check. Nothing else of one copy (name, notes, other inputs) reaches another, and a copy whose saved route used inputs it no longer has shares only answers ([`sharedLookups.ts`](../src/server/sharedLookups.ts)). |
| Same scan from several sources | Stored once. A universal copy of a stored scan is not stored: the same instant with the same wording or stages that agree (the same, or one left unclassified; by stage only when the copy, dated to a whole minute or second, has no other row later in it to stand for: HayPost relays a Russian Post dispatch to the minute beside Russian Post's two scans of that minute), a source that keeps only seconds or minutes, or a zone the provider misread. Against a carrier's own scan at the same time, the copy's stage does not matter: a provider often reads a carrier's scan as another stage (17TRACK's exception for UPS's out for delivery, an acceptance for Austrian Post's handover), and shown beside the carrier's row it reads as a second, alarming scan. The same wording may carry a further sentence before or after it, a detail after an arrow (17TRACK's "Arrived at USPS Facility -> Your item arrived…"), or its place after a comma ("Shipping Label Created, Town, ST" for 17TRACK's bare label). With no row at the scan's own instant, a row at an instant no other scan of the reply shows matches when one of the two is dated to the second or minute the other falls in, with the same wording, or with other wording, in any stage, when a provider's copy and a carrier's scan meet, one to the minute and the other to the second (17TRACK adds seconds of its own to Shiprocket's minutes) or both in one second, one of them to the whole second (a copy that drops CTT Express's milliseconds), the places do not conflict and the match is one to one. There a universal row that names no provider is a carrier's for a provider's copy (FedEx's scans a universal lookup gave in FedEx's codes). Two places conflict when they share no word, countries and the codes of US, Canadian, Australian and Brazilian states and provinces aside ("Sierra Blanca, TX" and "Hankamer, TX" are two towns), unless the place gazetteer finds both in one town (Poczta Polska's Polish place names, given in English). The carrier a parcel was handed over from retells the next one's scans to the minute, as India Post does La Poste's, or in the same second, so neither its scan to the minute nor one in the copy's second meets a copy to the second. A scan or row dated by its day alone has no clock and meets no other this way: a copy of it matches at its own instant (FedEx's pickup of the day, dated a second after 17TRACK's label of that minute, is no copy of the label). Two scans both dated by their day alone match by that day instead, wherever Peek placed them in it, from no conflicting place, in the same words or as the only scan either source tells of a step a day sees once (announcement, acceptance, round, failed attempt, pickup point, delivery, return): a service's "Delivered" is no copy of Colis Privé's round of that day. Of several such rows in other wording, the one whose wording opens with every word of the other's is the match (a provider dates two Chronopost scans to one minute, and adds the reason after "Colis retardé durant l'acheminement"). When none does, as many new scans of one source (and provider) as such rows pair with them from the oldest, if each pair's stages agree (two Austrian Post scans of one minute given in English, dated to that minute). Failing that, a provider's copy matches another provider's row in the same wording, in a stage that agrees and from no conflicting place, one of them a whole minute and the other less than a minute before it (17TRACK dated a delivery to the minute after the second Ship24 gave), one to one. Failing that, it matches with the same wording a whole number of quarter hours up to 14 h away, compared to the second when only one of the times keeps milliseconds, and at the copy's minute against a carrier's scan in whole minutes (17TRACK adds seconds of its own to USPS's minutes); against a carrier's scan it may be worded otherwise when it is at least an hour away, its time has seconds other than zero and the stages agree or one is pending. Times to the minute fall whole quarter hours apart too often by chance, and carriers stamp some scans 15 or 30 minutes after another to the second. Across an offset, two places that conflict are two scans. Failing all that, a provider's copy matches a carrier's scan whose wall clock it shows, to the minute, under another offset, in any wording, with stages and codes that agree and places that do not conflict, when its wording opens alike or its provider reads two of the parcel's carrier scans that way (one gave Maersk eCommerce's US scans their wall clock as UTC). A provider's copy that matches nothing else repeats another provider's row at the shift most of its scans show from that provider's rows, in whole quarter hours up to 14 h, in any wording, with stages that agree and places that do not conflict, when two instants or more show it, more than show any other shift or meet a row at their own instant (17TRACK read a Dutch post's summer time as London's, another provider China Post's as UTC). Two shifts exactly an hour apart count as one, each on its own side, when every instant showing one comes before every instant showing the other, three instants or more show them, and some zone changes its offset by an hour between the two sides: the zone a provider misreads, or the parcel's own, entered or left summer time. Scans dated by their day alone or at a whole hour do not count. The copy is not stored, and the stored row stays, whichever of the two is right. A carrier's scan takes over, on its own clock, the universal copy stored while its lookup was down. A carrier's scan that names no town leaves as it is a provider's copy, in its minute or second or at its instant, that names one in the scan's stage, and is not stored: the copy tells more of the scan (17TRACK names the office of a step China Post's preview words bare). When the timeline would leave that copy out beside another of the carrier's scans, the scan takes the copy's row over instead. Every other universal copy at the instant of a carrier's classified scans, in any stage and from no other place, goes with that check (one provider reading a scan twice, or two providers copying it): a scan that matched no row takes one over, in its own stage when one is, and the rest are deleted. The carrier's own scans at one instant stay apart. A provider's later copy of a scan a carrier holds is not stored, so the deleted copies do not come back. So is a copy to the whole second of the one row a carrier holds in that second, neither of them dated by its day alone, unless the row is an earlier carrier's relay (Ship24 copies a CTT Express scan in CTT Express's words and in CTT Portugal's, without the milliseconds, and the two would otherwise match the row one to one and neither stay out). So is a provider's copy to the whole minute of the one scan a carrier holds or answers in that minute, with no row at the copy's own instant, in a stage that agrees and from no conflicting place, when no other copy of the provider's meets that scan (a copy of a Royal Mail scan, answered in the same check as the scan). A provider that copies the one scan a carrier holds or answers at an instant, with none of the carrier's later in the whole minute or second the instant may be, by any of these rules, tells it again in its other scans and rows of that instant in a stage that agrees, from any place and in any words: they are not stored, or are deleted with the copy the carrier's scan takes over (Ship24 gives a Poste Italiane scan in Poste Italiane's words and again in capitals at the province's main town). A row only a universal provider has written names that provider (`universal_provider` in its raw data) and follows the provider's clock: when a scraper fix moves the provider's scans, its next answer moves each such row in place, unless another row already holds the scan by the rules above: then the row on the old clock is deleted. A scan dated past when the row was first stored, give or take five minutes, is the provider's next scan and gets a row of its own (one lists only FedEx's latest "On the way", 13 h after the one it replaced), and the row it replaced in the answer stays. So does a carrier's scan past when a provider's copy was stored, unless one shows the other's wall clock under another offset, in its time or in the wall clock the provider states apart from it (17TRACK's): no provider copies a scan before it happens. So is such a row the fix gave another identity, when the provider's answer no longer shows its instant, shows an older scan, and shows the scan a zone shift away where another row holds it. A row only the provider wrote also takes the stage a scraper fix now reads in a scan it holds unclassified: the provider's next answer of the scan, at the row's instant and from no other place, rewrites the row in place rather than being left out as a copy (a Russian Post delivery, stored pending). A carrier's scan writes the row without the name, so a row a carrier took over keeps the carrier's clock, and so does a row stored before rows named their provider. A match or a move across an offset, not just within a minute, records the `provider_clock_offset` anomaly with the first check that meets it for the stored scan, unless one of the two is dated by its day alone, a day having no clock to be off, or the copy states the offset of a carrier's scan whose zone was deduced, or the scan is USPS's "Shipping Label Created", a mailer's label the scraper reads on UTC by design, or a provider's "Shipping Label Created, USPS Awaiting Item" copy of it. The scraper's identity policy can also allow a scan to update its one stored row at the same instant, checking the provider code, wording, stage or location as required by that source. Whatever the source's policy, a scan takes over the one stored row of its source, instant and place whose wording it fills in: a row an adapter stored with a placeholder of the carrier's template left unfilled (`{{…}}`), which a scraper fix would otherwise leave beside the scan, matched one to one. In the same way it takes over the one stored row of its source (and universal provider) and instant whose place it names with a part more or less ("São Paulo, SP" for "São Paulo", or the country in one answer and no place in the next), with the same wording and codes that agree when both carry one, in the stage the scan now reads (a release that reads the place in the words may read their stage anew too); and the row of its source, instant and place whose words it gives without the HTML an adapter left in them, in any stage. A universal provider's scan to the second takes over, in the same way, the one row of that provider at the whole minute the scan falls in, neither dated by its day alone, with the same wording and stage, the same place or none, and codes that agree when both carry one (one listed some scans twice in a minute, and an earlier release kept the copy to the minute). Failing every other match, a scan its source rewords takes over the one stored row of that source at its instant and in its stage, or in any stage when the row had no stage of its own (a scraper release gives a carrier's Chinese words in English and maps them) or both carry the same code (InPost's logistics-centre receipt, stored in English as a transit scan, then given in Polish as the acceptance a newer release reads that code as), with codes that agree when both carry one, once no scan of the answer gives the row's words (DPD UK rewords a failed attempt when it delivers the parcel); two scans or two rows of one instant and stage stay scans of their own, unless each of those scans then takes the one row left there in its own words, whatever the place (a scraper release renamed the pickup point of DPD France's SMS and email notices of one minute), or the one whose words it opens with ("Delivered", then "Delivered (Front porch)" once a scraper release reads the courier's note). A scan dated by its day alone takes a row over only that last way, and universal rows and sightings are left to the rules above. Required provider codes distinguish scans sharing an instant when each incoming and stored scan has exactly one matching counterpart. Swiss Post and universal scans can also gain a location there with unchanged wording and stage and unique matches. A policy's `relabelledFrom` names the zone a source once put on every wall clock (India Post's scans abroad, read on India's clock until October 2026): a scan whose wall clock carries another offset takes over the one stored row with its provider code and location whose wall clock in that zone is the same, and back again, whatever the wording. A policy's `matchWallClock` serves a source whose feeds put different offsets on one scan's wall clock (DHL Express's mobile API reads it on the facility's zone, its global portal gives the offset of the system that wrote the record): a scan takes over the one stored row showing its date and time, to the second, under another offset, with the same location and wording and, when both carry one, the same provider code. Whatever the policy, a carrier's scan a scraper release reads on another clock takes over the one stored row of that carrier its answer no longer lists that shows the scan's date and time, to the second, under another offset, with the same wording, place and stage and, when both carry one, the same provider code, matched one to one (Huaya Express's US scans, read on Beijing time, then on the town's): the row keeps its identity, so the scan is not announced again. So does a scan a release read under another offset with the same wording and codes that agree, at the same wall clock where one release gave the place and the other none (China Post's, read on the place's zone, then on the carrier's without the place) or a part of it (JCEX's flight to "US", read on New York's clock, then to "Chicago, US" on Chicago's), or at the same place a whole number of quarter hours apart, up to three hours (JRT's partner departure, read on Beijing time an hour early, then on the town's zone). A scan with a provider code that a carrier tells with its place in one answer and without it in another, in the same stage, code and minute of the wall clock, is stored once, whatever the wording and the seconds: the row with the place stays (FedEx's delivery, Correos Express's second feed), before every other rule at a carrier whose policy says it places its newest scan alone (Correos), as each answer lists the older ones bare. No take-over moves a row later than it was first stored, give or take five minutes, nor later than it shows, but a scan the carrier re-dated (below): nothing is scanned after Peek stored it, so the scan takes the row over at the row's time, with the wall clock and zone the row was dated in (USPS reads a label's wall clock in UTC or on Pacific time depending on when it is read, and on the facility's clock where a provider gave the label's UTC instant). A scan its source restates with or without its milliseconds (Royal Mail dated a locker drop-off to the millisecond, then to the second) takes over the one stored row of its source in that second whose time is the whole second or the scan's is, with the same location and wording, and the provider code the source's policy requires or, without one, codes that agree. Whatever the source's policy, a scan the parcel's own carrier moves a little takes over the row its answer no longer lists (USPS moved a departure an hour on and then listed only the new time, and a facility arrival a minute back): the one stored row of that carrier with the same wording, place and stage (any stage when the row had no stage of its own: Chronopost moved a notice seconds back), and codes that agree when both carry one, up to three hours before the scan or an hour after it, while the answer still lists a scan of the carrier older than both and neither the answer nor the stored rows hold a scan of the carrier between the two, matched one to one. The row keeps the time it was first stored with (`retimed_from` in its raw data), so a moved scan does not read as one stored ahead of its time. A carrier that lists only the latest of a run of the same scan moves it to the next day (TNT scans a parcel held at its depot each working day), or past when Peek first stored the row, give or take five minutes (DHL Express lists only a facility's latest "Processed at"): those rows stay, each a scan of its own. A re-dated departure is the exception: USPS re-dates one hours on, after Peek stored it, and withdraws the old time, so its "Departed" scan takes the row over up to a day later, whenever the row was stored; BRT re-dates a parcel's departure from its first depot a day on to the minute, so its "DEPARTED" ("PARTITA") takes the row over exactly a day later, past the DPD network's coded milestones of a parcel BRT sent abroad, which its answer carries between the two. A carrier's status dated by its own time (`summary_snapshot`: Delhivery's, beside or instead of its scans) restated later in the same words, place, stage and leg, with no scan of that carrier between, takes its earlier row over the same way, however much later: the status is one row at its latest time. In a handoff's sync the earlier carrier's scans follow that carrier's policy, and its relay of a delivery scan in the same second and place takes over no universal copy: the delivery scan does, and the relay stays the earlier carrier's row, which the timeline pairs with the scan. The relay may be in another stage (JS Express calls La Poste's return notice an exception), except on a minute's first second, where the stages agree, the places share a word or one of the two names no place. So is the earlier carrier's scan in the delivery scan's minute, in any stage, when one of the two keeps minutes only and the other seconds and the places' names, codes left out, do not conflict, as the timeline pairs them (Hrvatska pošta's minute of Royal Mail's customs scan): taking a provider's copy at its own instant, it would leave the delivery scan a row nothing pairs. The row keeps its identity, creation time and notification receipts, so richer details do not announce an old scan again, unless they make it a delivery or pickup readiness the parcel had not shown ([ARCHITECTURE.md](ARCHITECTURE.md#where-things-live)). A universal copy that names its provider goes with the parcel's next check when it sits on a clock the provider or an earlier release misread, against a carrier's row no later than the copy was stored or on its wall clock: a whole number of hours from a carrier's own row of the scan, up to 14 h, with the same wording and place, stages that agree and, when both carry one, the same provider code, compared to the minute when the copy keeps only the minute; or, in any wording or stage, from a carrier's row at the same place by the shift in whole quarter hours that most of the provider's copies of the parcel show from such rows, two at least (or two shifts an hour or half an hour apart, three copies at least, when a zone the provider can have read the carrier's clocks in changed its offset between them: one whose offset is the carrier row's, as its time states or its carrier's home zone gives it, less the shift; a copy after such a change, at that zone's new offset, goes too), compared to the minute when either keeps only the minute; failing both, on a carrier row's wall clock under another offset, by the rule above. Of several carrier rows that fit, the copy stands for the one whose wall clock it shows in the zone guessed for it, when its zone was guessed rather than stated (Ship24 dates TopYou's relayed scans on Shanghai time, which TopYou labels UTC). A row at the copy's minute and place, the provider's reading at the carrier's minute, a second copy of the row from that provider, or another scan of the reply holding the copy keeps it. A stage change a check stored at the time it saw it, with no scan time, goes once one scan of a reply dates it (a delivery or return a parcel's carrier states this way in its first answer, right after the delivery round or the end's own scan from before the parcel was added, is dated at that scan instead): the same stage and wording, the same provider code when both carry one, the same place unless one names none, no later than the sighting and, when the sighting kept the scan's wall clock, showing it in the scan's zone or whole quarter hours from it. A sighting that kept the time of day is also matched with the stored rows, and a new one a stored row holds is not stored. A scan new to the parcel with a time of day takes over the sighting's row when it comes from the sighting's source or the sighting from a provider; otherwise the sighting is deleted. At a handoff, the earlier carrier's relay of a delivery scan dates a sighting no scan of the reply dates (Ship24 gives WANB's words for GOFO's failed delivery without a time): the sighting is deleted, and the relay keeps its own row. A stored sighting in words its source's reply no longer gives, as when a scraper fix rewords the status or a carrier's summary words a delivery otherwise than its scan, is dated the same way by the reply's newest scan before it, from the sighting's universal provider when it names one, once that scan is of its stage, with codes that agree: the scan takes its row over, so the change is not announced again, and otherwise the sighting is deleted. Other undated observations and ambiguous matches are stored separately ([`eventIdentity.ts`](../src/server/eventIdentity.ts)). The timeline leaves out a sighting in another stage than a scan of its source, no later than it and in the same words, once a later scan shows the parcel moved on: the sync saw the stage the carrier's summary gave while the scan kept one of its own (Swiss Post's summary read a poste restante scan whose code had no stage as a missed delivery). Until then, a sighting of the newest scan stored by the check that brought the scan is one step with it: the scan, at its own time, in the sighting's stage, unless the scan tells a delivery or a return in another. The timeline also leaves out a sighting of an announcement or acceptance once a scan of its source, no later than it, shows the parcel further along (accepted, in transit or at customs), and a later scan that it moved on: the summary had not caught up with scans listed since (AliExpress still awaiting the seller's dispatch at the add, beside its acceptance of the day before). A new label after a problem, a return or a delivery stays ([`eventPlaces.ts`](../src/server/eventPlaces.ts)). Once a direct carrier is confirmed, the timeline leaves out the copies these rules keep: a row only a universal provider wrote, at the minute of one of the carrier's scans, in that scan's stage within 15 minutes, within an hour in the scan's words alone or followed by the row's place or, for the parcel's announcement (`registered`), in any words (a provider tells it in its own language), so worded up to three hours before the scan at its place, as the scan names it or without what follows, such as its postcode (one dates a USPS departure at the time USPS first gave it, before USPS moved the departure on), or up to a day before a USPS departure, which USPS re-dates that far, or at the minute the carrier first gave a scan it has re-dated since, in its stage or none (17TRACK keeps a USPS departure at its first time; such a copy shows no zone), or a whole number of hours up to 14 h away, or, in any stage and words, a whole number of hours up to 14 h away to the second when that second is not a minute's first (one reads ECMS's Japanese scans an hour off, as another stage). Of a scan dated by its day on a wall clock in no zone, it leaves out a copy whose time shows that wall clock whole quarter hours away up to 14 h, in its words and stage or with no stage of its own, or in any stage and words at the wall clock's second when that is not a minute's first, and a copy at the wall clock itself read as UTC, to the second, in the scan's stage (reworded copies of MailAmericas' scans). Of a scan dated by its day alone, with no time of day, it leaves out only a copy in its words and stage, or with no stage of its own, by that day alone or at its start on the copy's own wall clock (Track123's copy of FedEx's pickup, another provider's of USPS's label): the time the sync gives such a scan to keep the day's order proves no copy (17TRACK's label a second before FedEx's pickup stays). The other way round, it leaves out a provider's rows dated by their day alone in a stage the carrier scanned that day with a time of day, on its local clock or in the offset its time carries (not a time in UTC alone), when the carrier's scans of that stage that day are as many or more (one gives Japan Post's posting and export steps their day alone); a row in a stage the carrier did not scan that day stays. A provider's step at a minute's first second hours from a carrier's scan stays: times to the minute fall whole hours apart too often by chance. A provider tells some scans on two clocks: its twin of a copy, in the copy's words, place and stage a whole number of hours up to 14 h from it, is left out too (one tells a posting on the right clock and again on the office's wall clock read as UTC), and so is its row, in any stage and at any place, a whole number of hours from one of the carrier's scans by the shift that another of its copies, only whole hours from the carrier's scans, shows (17TRACK files an export-unit scan as information received, on the clock it reads the departure on; another provider reads a delivery company's airport scans on the clock of its depot). A row of another step seldom falls at that shift from a carrier's scan to the minute. The provider's other rows of the minute of any of its copies only whole hours from the carrier's scans, which it read a zone away, are copies too. A provider's step the carrier never shows, such as another leg's scans, stays, and push announces none of these copies. A universal row without the provider's name counts as the provider's only inside the time the carrier's answers have covered, when none of them held it (`direct_history`). The rows stay stored and in the account's export ([`providerCopies.ts`](../src/server/providerCopies.ts)). |
| A carrier repeating its own scan | Each repeat is stored with its own seconds (J&T Express Australia answers one failed delivery ten times in three minutes). The timeline serves a scan right after another (rows of one instant come between none), from the same source (a provider's row the carrier's answer took over, in `direct_history.held`, is the carrier's), in the same stage, words and place, within an hour of the first of them (a day for a USPS or BRT departure, which its carrier re-dates up to a day on after Peek stored it), with `relay_of` the newest of the run, so the apps show the run as one step; rows of a relay pair join no run. While the parcel sits, a scan any time later in the very stage, words and place of the run's first (the place's exact text, so a parcel moved between named places in the same words never looks stuck) joins the run too, unless it is out for delivery or a failed attempt, each a new round: the newest of a run that lasted longer than its hour names the first with `first_of_run`, and the apps say "Same update since" its day, or its time when that was the newest's day (nothing when it has that day and no time). A round told several times at one instant, in words that open alike up to their first punctuation, at one place or with none named, is one step under its fullest words (USPS words a round anew as its delivery window moves, and the carriers that relay it keep each wording). Two rows of one source, minute and place that read alike are one step whatever lies between them, the newest: in one stage, in the same words or as the same template (YWE tells an arrival under two codes, five seconds apart), also when each heads its own copies; in two, in the same words up to transit. Only the run's first scan announces a push or a link alert, and a copy stored later announces nothing, even stamped before it ([`scanRepeats.ts`](../src/server/scanRepeats.ts)). |
| A step whose words only promise a day | The page behind a shared Amazon link has no scans, only one line that says when the parcel should come ("Arriving tomorrow"), so each new stage is stored with the line of that check. Days later it reads as an old promise. Such a step (`registered`, `in_transit` or `out_for_delivery`) is served without words, and the website, the apps, shared links and assistants name its stage in the reader's language; the parcel's estimate follows what Amazon says now. Any other line, as one of a delivery Amazon supposes or has tried, is served as Amazon wrote it. The stored row keeps its words ([`orderPromise.ts`](../src/server/orderPromise.ts)). |
| One step told again as the parcel moves on | The line its sender booked with and the carrier that delivers it each say they received its data, days apart at times, and a carrier can say it in two wordings. Up to the parcel's first scan in another stage than `registered`, the rows of one template, `shipment_info_received` or `label_created`, are one step of the timeline whatever their source, place and time: the newest at its own time, the others served with `relay_of` its id. A label and the data stay two steps, and so does an announcement told once the parcel moved. So is a scan its source tells again as the same template a stage on, up to transit, within a minute and at the same place (iMile's receipt and its arrival, half a minute later). So are scans in a row, up to 15 minutes after the first, that tell one step under way as the same template, from one source, in one stage and at one place (USPS's "Arrived at USPS Facility" and "Arrived at Post Office"; a round also with no place named), for the templates a carrier tells so (`TOLD_TWICE`): no departure, customs step, hand-over, failed attempt, problem or delivery. An announcement told again over longer than an hour says since when (`first_of_run`). Each announces as it comes, and a later one moves `news_at` ([`scanRepeats.ts`](../src/server/scanRepeats.ts)). |

## Carrier recognition

Add preflight browser confirmation has a 20-second caller deadline. Saved-parcel recognition allows
40 seconds when Onlog Express, ZTO or Speedy is due, whose verification takes longer; other carriers keep
20 seconds. Identical lookups share one browser job, with a 40-second ceiling for those three so a
shorter preflight caller can join or leave without cancelling a saved-parcel caller. Each caller keeps its own deadline, and the last
caller leaving aborts the work. The process still allows two browser recognitions at once.

A number whose shape fits several carriers or only the generic postal carrier is checked
with eligible direct carriers ([`carrierDetection.ts`](../src/server/carrierDetection.ts)).
HTTP recognition uses the catalog's `tracking.recognition` and the adapter's `recognize()`.
If no recent carrier is confirmed, the server checks candidates declaring
`tracking.browserRecognition` through `recognizeWithBrowser()`. Definite HTTP misses do
not get a browser retry. The process runs two browser confirmations at a time; one turned away for a slot, or
while the browser is paused, asked nothing and counts as no try. Browser confirmation requires dated shipment activity; shells,
undated defaults and old reused numbers cannot identify a carrier. Candidate selection
comes from the scraper's catalog, and the Add sheets show the possible candidates.
The sheets send the number as typed (`typedNumber`) beside the normalized one: a rule's
`rawPattern` reads its dashes and spaces (an R+L PRO number's dash), while the carriers,
the parcel and the answer keep the normalized number, except a reference whose tracker needs its hyphens, saved under its
carrier: a Tiui folio, a JRS Express airbill and branch code, an IQ Fulfillment, ZMC Express or Pošta bez hranic reference
and a NextSLS forwarder's client reference (the scraper's `carrierTrackingNumber`, which the database's
`private.carrier_tracking_number` and the apps' `CarrierCatalog.carrierTrackingNumber` repeat). A DPD Germany shipment
id typed or pasted in Add, `MPS`, `EXP` or `B2C`, the parcel number and its shipping day, is saved as the fourteen-digit
parcel number it holds, as email intake reads it: the server and the apps read it with the same function, and the
database receives the parcel number. When Add names a
carrier whose tracker reads an id's letter case, which the normalized number loses (7 Hours Express, Trusk), and gives
no link, the link its page opens is built from the id as typed (the scraper's `capabilityUrlFromTyped`); a carrier
changed on a saved parcel gets none, as only the normalized number is kept. While checking, they show a general progress indicator; only the server's answer names
the carriers checked. A failed request does not manufacture a queried-carrier list.

- **Which and in what order.** Matching low-confidence rules that qualify, including
  those hidden by the generic postal detection: the
  carrier a universal named first, then those a `preferred` rule backs (a DPD depot
  range), then networks based in or serving the device or visitor country, then
  optional aggregate priorities for the number's shape and the catalog's
  `recognition.rank`. Country and aggregate hints change query order only; the
  answer's `asked` list identifies the carriers actually checked. At most five are asked
  at once. Aggregate priorities contain no tracking numbers and fall back to catalog order
  when the production evidence is too sparse.
  `CARRIER_RECOGNITION_PRIORITIES_PATH` optionally points to a server-owned aggregate file
  from the scraper's analyzer; it reloads periodically and contains no raw inputs. See the
  scraper's [architecture](https://github.com/plhery/universal-parcel-scraper/blob/main/ARCHITECTURE.md).
- **Last resorts.** A carrier whose numbers are runs other carriers print abroad (Coordinadora's
  eleven digits are GLS's) comes last for a lookup from outside its countries, or from no known
  country, and so does one that only a rule too weak to ask it beside the others offers the
  number (TNT France's sixteen digits from 17 or 18 sit among Vinted Go's): the scraper flags it
  `lastResort` (and the first `outsideCountry`, which a release
  without `lastResort` sets alone). It is asked only once every other candidate has missed the
  number, never beside them, five at most, over HTTP and then in a browser. The Add sheet asks them after the first ten, FedEx, the providers and
  the browser confirmations, when no other candidate was left out of those ten and while the
  detection's 25 seconds last. Routing asks them in a check where every other candidate has had
  its turn, in that check or one before, after the HTTP batches and the browser confirmations and
  before the universals, with what is left of the HTTP budget; not while another candidate knew
  the number without the progress that files the parcel there, or asks the owner for an input.
  The carrier whose page the number was typed on is still asked first.
- **Settling.** Only an answer for a recent parcel counts; an old parcel can share a reused
  number. Only valid scan instants with explicit offsets establish activity age;
  unresolved local clocks cannot rank a match. One answer wins. With several, AliExpress
  wins when it is among them: it follows some parcels under their delivery carrier's
  number, so the other answers are the delivery leg of the same parcel (see
  [Handoffs](#handoffs-two-carriers)). Else the one number evidence backs, else the most
  common network of a single brand (GLS Switzerland and GLS Germany answer from one
  overview). Other unrelated carriers that all know the number are a choice for the user.
- **In the Add sheet.** The detect route asks once the number is settled (the field loses
  focus, which includes opening the carrier picker, a paste, a shared number), within
  three seconds for the first five HTTP candidates and, when none of them knows the number,
  three more for the next five, then up to twenty seconds for browser confirmation. A number that
  passes FedEx's check goes to FedEx, which confirms only in a browser, before the next five. When the
  scraper ranks FedEx above every HTTP candidate too (none backed by number evidence or the carrier
  whose page the number was typed on), FedEx's read starts with the first five, if a browser is left
  free for other checks; otherwise once they miss. Their answer still wins, as when FedEx was asked
  after them, and stops FedEx's read (`FEDEX_EARLY_RECOGNITION=off` asks FedEx after the next five).
  When that read does not answer, as when both browsers are busy, FedEx is asked again with the browser
  confirmations unless the detection's 25 seconds are over. At most two
  browser recognitions run per process, and identical requests share work. Complete answers
  are cached per number and country hint for ten minutes; browser answers and their history for five minutes,
  failures for thirty seconds. Changing the number or leaving the form cancels its request;
  the final cancelled caller also stops shared browser work. The answer lists
  the carriers asked (`asked`) and those that failed or ran out of time (`unanswered`), so
  the sheet can tell "not found yet" from "could not check". With automatic detection a
  single answer selects the carrier, and the inputs its form asks for (the GLS postcode)
  appear before saving; for a carrier picked by hand it only points out the one that has the
  parcel. Several answers ask the user to choose. Automatic detection stays a valid
  choice throughout, and the check never holds the Add button.
  When dedicated carriers cannot confirm the number, preflight also asks the fast universal
  providers. Once they answer, their outcomes tell "not found yet" from "could not check",
  and the sheet names tracking services instead of the carriers asked. Saving continues the full provider chain. The detect route and a newly created
  parcel's first saved check (added on the Add sheet, from a forwarded email or by an assistant) ask a second batch
  of unqueried HTTP candidates when the first found none. Detection gives it three seconds of its own; the first check's batches share
  its HTTP budget, and later refreshes ask one batch. A tracker that needs longer than that budget to answer at all
  (`SLOW_RECOGNITION_MS` in [`trackingRouting.ts`](../src/server/trackingRouting.ts): La Poste Tunisienne) is left out of
  every check a reader waits for, the first and a refresh, and gets its time in the next scheduled one. A carrier that
  answered the detect route over HTTP in the five minutes before is not asked again: the check takes that answer once
  ([`preflightRecognition.ts`](../src/server/preflightRecognition.ts)). One that failed or ran out of time there is asked. Reused universal history still takes precedence over speculative confirmation, except for an all-digit number several carriers' shapes fit (under Add preflight).
  A pasted number continues into that lookup when recognition
  finds no carrier or cannot answer, so the universals can retrieve its history. A typed
  number waits for Track. Multiple carrier matches and missing inputs still require a choice.
- **A carrier picked by hand.** When the reader picks a carrier whose adapter refuses the
  number as one it does not issue, the Add sheet (web and iPhone) and the front door say so
  on the carrier line before tracking starts (`/api/public/refusal`), and the change-carrier
  sheet under the carrier it shows. The adapter's own check runs on the server and sends
  nothing, so no verification or allowance applies. The reader can still file the parcel
  under that carrier, but Peek never asks it for the number. A carrier that tracked the
  number before (`routing.confirmed_carrier`) is still asked, at every check its interval
  allows and past a provider's wait, and its scans are stored. The parcel stays filed under
  the reader's carrier, never swapped back; the web and the iPhone and Android apps show it under that carrier and
  say that only the other carrier has news of it (`routing.served_elsewhere`; assistants get the
  sentence as `carrierWarning`). Without such a carrier tracking services are asked, and until one
  answers the parcel shows "Check the tracking number". The change-carrier
  sheet (web and iPhone) also goes back to automatic detection, which files the parcel as adding it would: under the carrier its number's shape
  names, else under no carrier, so routing looks for it. A parcel filed under no carrier opens
  on it; an Amazon number is not offered it.
- **In routing.** When the filed carrier cannot track the number (no adapter of its own,
  its adapter answered not-found, or an unconfirmed carrier failed and is absent from
  the low-confidence format's candidate list), the router asks
  before the universals, never another network of the filed carrier's brand, for open
  parcels in their first 30 days outside linked journeys. A carrier that knows the number
  and needs no input gets a full correction lookup, adopted only on real progress on the
  same number, at least as recent as what we have (a pre-advice is not enough, unless it is the
  only answer, as under Scenarios, "Unknown carrier"). Browser
  confirmation follows unresolved HTTP checks and uses the same candidate cooldowns. Fresh
  browser history is consumed once by the correction lookup or the first saved sync, after the
  same activity-age check for offset timestamps and local scan clocks, with the "Swapped
  automatically" notice. A carrier whose lookup hands the parcel to its delivery
  carrier in the same check is adopted the same way, with the delivery carrier as the parcel's
  current leg. So is the carrier the filed one's failure says holds the record: DHL Express
  finding only DHL Paket's record of a piece in its range (`parcel_de_division`) has DHL Paket
  asked under the same number, in that check and while DHL Express waits out the failure. So is a
  network of the filed carrier's own brand that its answer without history hands the same number to:
  Evri UK's tracking sends an Evri International parcel to Evri International, which files it, as it
  does a parcel filed under Evri UK because a provider named Evri. A partner of another brand is a
  later leg, not the parcel's carrier. A carrier that needs the user's input is saved as
  `routing.input_needed`, and the parcel asks the user for it. So is one whose lookup finds
  the parcel behind an input it lists as optional (DHL's postcode, when several shipments
  share a twelve-digit number, and GLS Austria's); a lookup that fails on the way leaves the request.
  The owner adding the postcode files the parcel under that carrier. Until then the providers
  serve the parcel at its usual pace. The parcel's own carrier asks the same way when
  its adapter needs a postcode it lists for the number and the parcel has none (PostNL's for a
  3S barcode sent within the Netherlands): the providers keep serving the parcel, a check the
  carrier answers drops the request, and with no source serving the parcel the sync error asks
  instead. Either way the parcel is checked daily once nothing has answered for it for a day.
  A postcode stored for it that it refuses, asking for it again or finding it invalid, or
  finding no parcel with it while the parcel is past its label, or answering with only the status it
  shows anyone (GLS), is flagged to the owner as DPD's own refusal is, until the carrier answers or
  the owner changes the postcode (`routing.postcode_refused`). Up to its label, a parcel the carrier finds
  nothing for may only not be known yet: a postcode the owner typed is not flagged then, and one Peek gave it
  (`routing.given_postcode`, below) is once a miss comes 6 h or more after the first (`missed_at`), without its
  checks slowing down. One the carrier lists without scans, or answered for once, is no miss. Phone digits stored for it that it says are not the
  parcel's are flagged in the same way (`routing.phone_digits_refused`).
  Its first refusal in a row of the postcode it answered with for the number is a passing one: it is
  asked again in 15 minutes and nothing is flagged. A second in a row is flagged.
  A miss of the carrier the parcel was handed to, or its wish for a postcode, flags nothing.
  Before the parcel's first scan the list then says it wasn't found with that postcode, not that it waits for the carrier.
  Mondial Relay, GLS Spain and Paack answer a wrong postcode as an unknown number. When they still find nothing two days
  after the parcel was added, its owner is told the same, worked out as the parcel is served
  ([`neededDetail.ts`](../src/server/neededDetail.ts), `postcodeFindsNothing`) and never stored: the postcode may be right,
  so the parcel's checks and the postcode's use for the next parcel stay as they are.
  A carrier that finds the parcel by its number alone and only shows more with the postcode
  (DPD) finding no parcel has lost the number, which is no refusal. A lookup without an account shows the request
  to whoever holds the link's owner key, and to no viewer
  ([`postcode/route.ts`](../app/api/public/parcels/[linkId]/postcode/route.ts)). The server
  asks that carrier's own tracking with the postcode, and its country when the owner names
  another than the carrier's own ([SCRAPER.md](SCRAPER.md)), first. A
  postcode it accepts moves the link to the one-off parcel with that number, carrier,
  postcode and postcode country (a new one, stored with the country, or one another link already
  follows: a lookup without an account shares a parcel only with lookups that gave the same
  postcode from the same country), queues its check at once and
  forgets the previous parcel once no link points to it. One it refuses, or finds no parcel
  with, shows nothing of the parcel and counts against the link: five a day, in `parcel_link_postcode_attempts`.
  One the carrier could not be asked about (its site is down) is kept: a parcel only this link follows is filed in place
  under that carrier with it, its scans staying, and any other as an accepted one is. The try stays counted, the
  parcel's checks ask with it, and the answer's `postcodeKept` has the website and the apps say that the carrier
  couldn't be reached and Peek keeps trying. A carrier that blocks after wrong postcodes answers with its wait. The Android and iPhone apps ask for it on the parcel's page and send it from
  their carrier editor.
  The owner gives the parcel's own carrier, the same way, the postcode it lacks, and another for one it refused or
  could not check (DPD's): the link's answer tells the owner key alone the postcode the parcel holds, and whether its
  carrier refused it (`postcode.refused`) or could not check it (`postcode.verified` false). A postcode a tracking
  service asks for (`routing.provider_input_needed`) reaches the owner key as `providerInputNeeded` and goes to the same
  route, which asks no carrier first and counts it against the link: under a carrier that takes a postcode it is filed
  as the parcel's, otherwise the services are given it for the number they look up (`universal_input`), as an
  account's answer is, on a parcel of the link's own (the one it follows, or a new one when another link shares it),
  which no other lookup joins.
  The owner of a lookup changes its carrier, or the inputs that carrier takes, on the same link
  ([`carrier/route.ts`](../app/api/public/parcels/[linkId]/carrier/route.ts)): the link keeps its
  sharing, gift, alerts and shown number and moves to the one-off parcel of its number with those
  details, found or created as a new lookup would, whose check is queued at once. The parcel it
  leaves goes once no link points to it. A change asks a carrier as a lookup does, so it takes
  the same browser or app proof and a lookup from the day's allowance; details the parcel
  already has change nothing. The website and the Android and iPhone apps change a lookup's carrier this
  way; where the link no longer answers to the device's key, they look the number up afresh.
  A parcel filed under no carrier that no carrier or provider has answered for yet is offered
  the first carrier detection lists for its number that serves the country it was looked up
  from (Italy for Mondial Relay too) and takes only the delivery postcode for numbers of its shape, which recognition
  cannot ask without it (Mondial Relay's 8-digit shipments, and Paack's SHEIN numbers, whose
  postcode is optional because other sources are asked without it): `routing.input_suggested`, set
  at each check. The prompt says the carrier may have the parcel; the owner adding the postcode
  files it there. A lookup without an account shows it to the owner as `inputSuggested`, while
  no carrier asks for an input, and its postcode goes to the link as a requested one does: the
  carrier is asked first and a refusal counts against the link. The front door offers the same carrier when detection names it
  (`inputSuggested`, for an unknown answer without tracking history): the postcode field is
  optional, a paste stops once to show it, and the lookup names that carrier only with the
  postcode, sent in the request body like any other. The add sheets on the website and in the
  apps do the same while the carrier is left automatic: the field is optional, a postcode given
  before is offered, not filled in, and the parcel is added under that carrier only with a
  postcode, otherwise automatic. A carrier picked by hand that refuses the number gets the same
  carrier offered instead, with a button that picks it and so asks for its postcode (an 8-digit
  Mondial Relay number filed under InPost). The front door and the add sheets likewise offer, for
  a number nobody knew, the phone-digits field of the one candidate that shows it only with the
  last 4 digits of a phone (J&T China's JT numbers): optional, and the number goes to that
  carrier only with the digits. The server names that carrier too (`inputSuggested` with
  `phoneDigits`, [`suggestedInputs.ts`](../src/server/suggestedInputs.ts)): in detection's answer,
  and, when the parcel is served, in the routing of an account's parcel filed under no carrier and
  in a lookup's link for its owner, once a check has run and nobody answered, and while no postcode
  is asked or suggested. Nothing stores it. Only a client whose requests name the input in
  `X-Peek-Inputs` gets it, since app versions from before it reject an input they don't know; the
  website and the apps name `phoneDigits`. The parcel page's prompt, or the tap on that carrier
  under "Do you know who delivers it?", opens the carrier change on
  that carrier with its digits field, and a lookup's page hands the number to the front door with
  the carrier chosen, which moves the link with the digits.
  An account's open parcel filed under a carrier that shows more with the delivery postcode
  (the catalog's `showsMore`: DPD's verified scans, the pages that show a shipment only with
  it), saved without one, is given its owner's postcode once a check has filed it there: the
  delivery postcode saved in Settings when the carrier serves its country and takes its shape,
  otherwise the one given their latest parcel at the same carrier, otherwise the latest that
  carrier takes, leaving out those a carrier refused ([`accountPostcode.ts`](../src/server/accountPostcode.ts)).
  It is given once (`account_postcode`), so a postcode the owner clears or changes stays as they
  left it; one the owner typed and cleared marks the parcel too (`account_postcode` false, set by
  the database when the postcode is emptied under the same carrier and number). The next check
  asks the carrier with it as with one the owner typed. With none to
  give, the parcel page says the carrier shows more with the postcode and offers to add it.
  A parcel whose carrier asks for the postcode (`routing.input_needed`) is filed under it in the same way, with the
  one saved in Settings or the last one given that same carrier. One that finds a parcel only with its postcode
  (no `showsMore`) may answer a wrong one as an unknown number, as Mondial Relay does: it is given none once its owner
  gave it several, only the one saved in Settings. A postcode an earlier parcel was given is left out when it cannot be from the country stored with it (four
  digits from Germany), and when that parcel goes to another country than this one.
  DHL shows more with it only while a parcel waits: the name and address of its branch or Packstation (the catalog's
  `pickupInput`). Such a parcel, waiting without a pickup point, is given one the same way, of those from Germany, and
  its page asks for one when there is none ([`pickupPostcode.ts`](../src/lib/pickupPostcode.ts)). One that DHL handed
  over (to PostNord, La Poste) or that goes to another country waits at a partner's counter, which DHL's page does not
  name: it is given none and asked for none. DHL is asked in a browser of the server's (`DHL_DEVTOOLS_WS_ENDPOINT`),
  once for each parcel's wait. A postcode an account's parcel was given that DHL refuses is taken back, and its page asks for the right one. The page asks only while a postcode would
  bring something: on a server with that browser, and not while DHL's page refuses it (`pickup_postcode_asked`,
  [`carrierOutages.ts`](../src/server/carrierOutages.ts)). One given in the meantime is kept and used once DHL is asked again.
  A parcel a carrier knows but shows only with the postcode, which its check asks the owner for
  (`routing.input_needed`: PostNL's for a 3S barcode), filed under no carrier or under that one and saved
  without a postcode, link or phone digits, is filed under that carrier with the delivery postcode
  saved in Settings when it fits, otherwise the postcode the account last gave that same carrier,
  as the owner's answer would file it, once and marked the same way. Never another carrier's,
  which may be another address, and never another account's.
  A guest keeps a delivery postcode on the device, in the website's or the app's Settings, and the requests it makes
  with a link's owner key send it (`X-Peek-Postcode`, `none` once cleared,
  [`devicePostcode.ts`](../src/server/devicePostcode.ts)); the link keeps it (`parcel_links.delivery_postcode`) and no
  answer shows it. While that link is its parcel's only one, the lookup is given it in both cases above as an account's
  parcel is given the Settings one (`give_link_delivery_postcode`), never an account's, and a parcel handed to PostNL is
  asked there with it, kept to that link before it is asked (`hold_link_delivery_postcode`): no other lookup of the number
  joins it from then on, as it would read what the postcode opened. Its owner sees it on the page as
  one they typed, with whether the carrier refused it, and may type another. With none to give, their page offers to add
  one as an account's does, once a scan is known: the link tells its owner (`postcodeShowsMore`), and the answer is
  checked with the carrier first, as any postcode given to a link, which refuses any for a number it doesn't know yet.
  J&T Express Mexico and China show their scans only with the last four digits of the
  recipient's or sender's phone (`phone_digits`, the catalog's optional `phoneDigits`). The
  owner gives them on Add, on a carrier change or from the parcel page, which offers them once
  a check has run without them. A guest's page is told by the link (`phoneDigitsShowMore`, its owner alone, and never
  beside `postcodeShowsMore`: a page asks for one of the two); the apps
  note whether digits went with a lookup, never the digits. They go to that carrier's own lookup alone: never to a
  candidate, another leg's carrier or a universal provider, and never in `routing.input_needed`,
  where the apps read a postcode or link. A new carrier or number forgets them
  (`packages_forget_phone_digits`). A lookup without an account shares its one-off parcel only
  with lookups that gave the same digits, and only the key holder keeps them when the parcel
  goes to an account.
  A lookup without an account that its check files under another carrier loses the postcode, digits and link its first
  carrier was asked with, and keeps the scans they opened. It is marked (`kept_apart`, `packages_keep_apart`): no other
  lookup of the number joins it from then on.
  JD Logistics and J&T Thailand say nothing about a number without those digits, whether or not it exists
  (`phone_required`, `phone_asked` in the routing's failures). Until the digits are given, a parcel without scans
  waits for them instead of showing a failure, and nothing says the carrier has it. A number of JD's shape alone,
  filed under no carrier, gets the prompt for the digits rather than "Do you know who delivers it?".
  J&T Thailand's digits have no field: Peek has no way to ask its tracker with them.
  trans-o-flex shows a parcel only with the postcode and the house number of its delivery address.
  The website's Add, front door and carrier change, and the apps' Add and carrier change, ask for
  both, or for the house number alone when a barcode carries its postcode (`addressForm` in
  [`carriers.ts`](../src/lib/carriers.ts), `CarrierAddressForm` in the apps), also for
  a number nobody knew that only that carrier's shape explains this way. Both are optional until one
  is filled, and a pasted link that has them asks for nothing. The form sends the two values
  (`deliveryAddress`), and the server checks them and writes them into the carrier's own tracking link
  (`newPackageValues` in [`validation.ts`](../src/server/validation.ts)), which the parcel keeps as any
  pasted link (`tracking_url`): they reach that carrier's lookup alone, never a universal provider, a
  shared link, a log line or an error report, and go with the parcel. Assistants, and
  versions of the apps from before the house number, ask for the link instead. Without either, the
  carrier's check ends as `carrier:input_required`, and the parcel's page offers a guest to add the
  house number, on the same link: at the front door on the web, in the carrier change in the apps. An account's page offers it in the carrier change
  for as long as the parcel's link lacks it. Where a tracking service asks for the postcode too, it is
  sent that one alone, never the house number.
  When the number points to one carrier, `routing.likely_carrier` names it once that carrier
  was asked without saying it knows the number (recognition's answer, or a not-found or
  no-history answer to the check), with `since` from the first such check. Knowing only an
  older parcel with the number, one whose last movement is from before the parcel was added and
  past recognition's 60 days (30 for a delivered or returned one), is not knowing it. A number points to
  a carrier when it has that carrier's own format (detection lists that carrier alone, through
  a rule naming at least two characters outright, so no bare run of digits), or when detection
  prefers that carrier alone through a preferred rule naming at least two characters outright,
  such as DPD Switzerland's range within Geopost's shared 14 digits. A preference by check digit
  alone, or a shared shape no carrier leads, names none. Each check works it out again, so a
  carrier or provider that answers, a scan, a filed carrier or the carrier saying it knows the
  number ends it. Links show it as `likely_carrier`. Peek keeps asking that carrier, and names it
  to nobody as probable: the website and the apps ask the reader who delivers the parcel instead.
  App versions that don't ask that question say "Probably <carrier>" and "Waiting for <carrier>'s
  first scan".
  "Do you know who delivers it?" is asked of the owner of a parcel filed under no carrier, once a
  check has run and nobody answered, or ten seconds into the first check while Peek still looks
  (`mayAskReader` in [`carrierQuestion.ts`](../src/server/carrierQuestion.ts)):
  up to three names to tap, likeliest first (a carrier that said it knows the number, without a scan
  or a label that would file the parcel under it, the one the number points to, one that needs a
  postcode or phone digits for it, those detection prefers, those recognition asks, then the
  others the number fits), and "Another carrier", whose picker also takes the address of a tracking
  page. Companies that share a name (DHL, DPD, GLS…) are offered as one, with the one at home in the
  parcel's country alone, else with their list behind the name. A number no carrier's rules take
  gets one button, "Choose the carrier". The carrier tapped is asked at once: an account's parcel
  is filed under it, a link moves to it, and one that needs a postcode, phone digits or a link opens
  its field first. The server works the question out as it serves the parcel (`carrier_question` in
  the routing of an account's parcel, `carrierQuestion` in a link for its owner) and stores nothing;
  a client gets it by naming `carrierQuestion` in `X-Peek-Inputs`. A week after the parcel was added,
  its page asks to check the number with the sender.
  The link's page offers that choice at once for a refused number, `carrier:number_unknown` and
  `carrier:tracking_withheld`, and its ••• menu's "Change carrier" at any time, as an account's parcel page does.
  A number no carrier answered for that has a shop's order number shape (`shops` and
  `storedOrders` in `shared/reading.json`, and `unansweredOrders`, which some carriers' numbers
  fit too: this note alone reads them, once the first check found no carrier, and such a number
  in an email or a pasted text is looked up all the same), Shein's package number shape (`sheinPackage`,
  which Paack answers for some parcels in Spain; the carrier's number is on the order in
  Shein's app), is a shop's order reference (`orderReference`: 20 digits from 92 whose last
  is not the GS1 check digit of the others, as USPS's numbers' is), is a shipping container's
  (three letters, U and seven digits whose ISO 6346 check digit adds up) or has fewer than
  eight characters: the parcel page and the detail (web, iPhone and Android) say where the
  tracking number is, rather than that Peek keeps looking, and offer to choose the carrier. So they
  do for a shop's order number filed under the shop itself, as readers file AliExpress's
  (`unansweredParcelShape`). A
  likely carrier comes first. One that starts like one carrier's numbers and is one character short of
  their length or one over it is said to be maybe mistyped, naming that carrier. That takes
  a high-confidence rule of one length spelling out at least two characters at its start,
  one a letter (`^1Z[A-Z0-9]{16}$`, or `^JTDE(?!\d{2}00)\d{12}$`, whose lookahead only leaves
  out some numbers of that length), and no high-confidence rule taking the number as it is
  (`mistypedNumber` in `src/peek/lookup/reading.ts`). One over that reads as a digit typed
  twice also names the number without it, with a button to track that: the one reading with
  one of two identical neighbouring digits left out that a high-confidence rule of that
  carrier takes with its check digit, other than the S10 one or an S10 serial's. The web's
  parcel page hands it to the front door, asking that carrier first; the parcel detail on the
  web, iPhone, iPad, Mac and Android opens the Add sheet with it under the parcel's name. One
  a digit off the international
  postal shape (two letters, 8 or 10 digits, two letters) names the post that every reading
  with the digit put back or taken out whose S10 check digit adds up belongs to, when that is
  one post and no carrier's rule was one character off.
  A transient failure of a matching carrier and failures of an already confirmed carrier
  do not trigger recognition.
- **Retries.** Answers are kept in `routing.candidate_probes`, not with the carrier
  failures, so they decide neither the parcel's status, nor the filed carrier's retry, nor
  the health evidence of the check. A carrier that answers it does not know the number is
  asked again for that parcel a day later, or sooner once the number, the parcel's carrier,
  the carrier a provider named or the lookup country changes (`asked_as`). From its third
  such answer in a row asked with the same, each doubles the wait (`misses`): 2, 4, 8, then
  16 days, so a carrier that never knows the number is asked about six times in the
  parcel's first month, not daily. Its first such
  answer on a parcel added less than a day ago waits two hours instead: a parcel is often
  added before its carrier has the data. This holds unless
  the number points to that carrier (above), or it is the only carrier recognition asks.
  For those carriers, and for one that knew the number or gave no answer, the next check
  waits 1, 2, 4, then 6 hours, since a parcel appears once it is handed over. After six
  misses the wait is a day, but the carrier the number points to is still asked every 6
  hours; the only carrier asked about a number that points to another one (DHLink about a
  Juxi Express number) waits from then on as any other that does not know it. One whose lookup found the scans withheld (`tracking_withheld`) waits 6 h, then
  12 h, then a day, as its own failure would. For a number nobody
  has seen, a wait that would outlast its hourly checks ends an hour before they do, half
  an hour after the ask at the soonest: the last of them asks the carriers again, those
  ranked first among them, before the checks slow down or a lookup leaves the schedule.
  A carrier with a minimum interval of its own is not asked sooner than it allows
  (Refresh cadence); the lookup that follows its read in the same check is the same ask.
  A read our own pacing refuses asked nothing and counts no miss. A carrier that gave no
  answer (an outage, a block or a timeout) is marked `unanswered` until it answers; when its
  turn comes and a check does not ask it (its interval, its failure or the check's limit), it
  keeps a turn an hour on. A lookup nobody has answered for is checked at that turn while
  someone follows it (Refresh cadence), so the carrier is asked again within a day of its
  outage's end.
- **One letter off.** No carrier's rule takes the number, but one letter slip parts it from a
  forwarder's waybill (the scraper's `repairs`: YD for SYD or YDH): a check asks those
  forwarders, three at most, together about the waybill with its letters right. One files the
  parcel only when it alone knows its own, and the parcel then shows that waybill as "<carrier>
  tracks this as". What each said is kept in `routing.letter_asks` and not asked again. One
  that gave no answer, or whose lookup of the parcel it alone knows failed, is asked again at
  the parcel's usual checks, an hour apart at least and three times in all; the others'
  answers wait for it. An answer without history counts as none, unless it says that it holds
  the waybill. A parcel booked with it but not scanned yet is looked up again a day apart at
  least, inside the same three asks. Whatever else the lookup answers ends the asks, even when
  it files nothing. These are guesses: they bring no check forward, a release's included, a
  provider naming one gives no lead to follow, and no page or carrier choice names them.
- **After a scraper release.** A parcel keeps a digest of the catalog that last routed it
  (`routing.rules`: the scraper release, each carrier's detection rules, names, whether it
  has an adapter of its own and whether that adapter's clocks are local), so every release
  changes it: one can change what an adapter answers with its catalog entry unchanged. The
  first check under another release asks the parcel's own carrier again, whatever wait its
  answer on local clocks set, and a carrier with an adapter of its own that refused the
  number or gave an unreadable answer (`invalid_input`, `schema`) has no wait left, unless
  its lookup can open a browser. After each deploy, once the first scheduled run is over, the open parcels added
  in the last 30 days that were routed with another catalog are read again, with nothing
  sent ([`redetection.ts`](../src/server/redetection.ts)). A check is queued for each one the new catalog points to a carrier it has not asked yet: the carrier its
  number is now detected as, the one a provider's saved carrier names now read as, or the
  filed carrier's new adapter. A filed carrier only recognition asked, before the parcel was
  filed under it, counts as not asked: a probe drops an answer on local clocks. So does a
  filed carrier that answered on local clocks a provider then dated, once the catalog dates
  its scans: its own answer can now serve the parcel. A carrier the catalog still gives as
  answering on local clocks is asked again once the parcel has gone 12 hours without a
  check: the release may date its scans. A parcel
  filed under no carrier is also queued for a carrier that recognizes its number under the
  new catalog and did not under the one that last routed it: each of its checks notes the
  carriers recognition can ask about the number, looked up from the parcel's country, as a rule
  can keep its carrier to lookups from there (`routing.recognizers`). So is one for the
  carrier the new catalog's detection names with high confidence when the one that last routed it
  named none or another (`routing.detected`), asked before or not. A carrier only universal
  providers track counts as asked once the detection its last check noted named it: that check
  asked the providers about it. A provider's names that read as they did at the last check
  (`routing.named`) queue nothing for the carrier they read as: a check asks the carrier the
  provider's answer settled on, which its scans can make another one. Asking again a
  carrier it already asked is otherwise left to its schedule, and for a lookup that left the schedule,
  to opening its link: after a release it rarely finds more. A delivered or returned parcel
  filed under no carrier has no next check, so it is read again too, and queued only for a
  carrier with an adapter of its own that a provider's saved carrier names now read as and
  that it never asked, such as one the release added: that carrier's answer files the
  parcel under it. A carrier whose adapter
  refuses the number by its own check, which sends nothing, is passed over until a release
  whose adapter takes it. One that refused the number under an older release counts as not
  asked, the filed carrier and a provider's name the parcel already holds included. So does one
  whose service failed (a maintenance page, a lost connection, a bot check, a rate limit, an
  answer its adapter could not read), once that failure's wait is over; for a delivered or
  returned parcel, only within 7 days of its newest scan. One that says nothing about the number without the
  recipient's phone digits (J&T, JD Logistics) was asked: every release would hear the same. A carrier that shows the number only
  with an input the parcel does not hold for it, such as a postcode, is passed over: the check
  would not ask it. One whose
  answer was set aside counts as asked. A carrier the parcel already asked whose lookup can open
  a browser (the catalog's `tracking.browser`) is asked again only once the parcel has gone 12
  hours without a check: its answer would most likely be the same. Another is asked again at
  once. A set-aside answer that the parcel's newest scan has since
  come back to, or one on local clocks the catalog now dates, doesn't wait. The checks most
  likely to change the answer go first (a carrier's answer the catalog now dates, a number it
  refused under an older release, or a set-aside answer that would now be taken, then a
  carrier never asked or newly recognizing the number, then one asked again), and at most 50 wait in the queue at once: the
  next batch goes once a scheduled run can make none of those that wait. Those of a carrier the catalog spaces out hold no
  other back, but keep their places of the 50, whichever release queued them. One still in its cooldown is queued by the first scheduled run after
  the cooldown ends. These checks wait behind every other job, a lookup's own check too, and
  keep the scheduled cadence; they are recorded with the `release` trigger. So that they don't wait for a
  gap between runs, a scheduled run makes up to `MAX_RELEASE_CHECKS_PER_SYNC` of them itself: parcels
  without a scan first, then the newest added. They count in its share of lookups and take the first places of its lookups, but
  for those out for delivery, so no account's parcel starts later for them. One of a carrier the
  catalog spaces out (`tracking.refresh`), the partner it was handed to included, stays with the queue, and a run closes the job of a parcel
  checked since it was queued. Asking for the
  parcel's check moves a queued one up. Only parcels filed under no carrier, or showing a
  provider's history, are looked at. A lookup nobody follows any more gets this one check,
  unless the schedule keeps it as one filed under no carrier. Any other open parcel of those 30 days whose
  last answer the new catalog hands over to a delivery partner it never asked (a destination post the
  scraper now proposes) is queued too, once per parcel and partner (`handoff_rechecks`), however long ago
  anyone waited for it: its own check asks that partner. The run logs how many it queued (`handoffs`).
  An open parcel filed under no carrier for more than those 30 days, whose checks ask no carrier for
  recognition any more, is queued for the carriers it never asked that can now answer: the one its
  number is detected as with high confidence, or that a provider named, once it has an adapter of its
  own, and those whose recognition takes the number and did not at the last check that could ask one
  (`routing.recognizers`, which later checks leave as it was; without that note, those the parcel never
  asked), but for a carrier recognition would only ask as a last resort for the parcel's lookup country.
  That check asks these carriers alone, each once (`routing.late_asks`), and no provider. It comes
  after the release's other checks, for at most 50 parcels a carrier and release, and a carrier in
  `TRACKING_METERED_CARRIERS` is never asked. A history whose first scan came more than 30 days after the
  parcel was added is another parcel's under a reused number and is set aside, and so is an answer without a
  dated scan, which does not say whose parcel it is; any other files the parcel as a probe's answer would.
  Not a delivery or return over 30 days old of a lookup without an account, which Peek would forget before its
  reader saw it: the parcel stays unfiled and notes the carrier (`routing.awaits_reader`). The reader's next visit
  is due a check at once, which asks that carrier alone, once its minimum interval has passed, and files the parcel.
  A visit it does not answer leaves it to one a day later. Once an account claims the lookup, any check asks it.
  A parcel of no carrier that nobody has said anything about (no scan, status or answer set aside, no other carrier
  named) and that the release leaves no carrier to ask about is filed, without a check, under the carrier the
  catalog's detection names for its number with high confidence, as Add files such a number (`carrierOfNumber`):
  the rule came after the parcel was added. Only under a carrier its checks then send nothing: one without an
  adapter of its own, or one whose adapter wants an input the parcel does not hold or refuses the number, a
  waybill a digit short: its next check says so. A carrier that was asked and knows nothing is not asked again
  because of a release, which also keeps the number from a tracker behind a picture code or a robot check.
  At most 100 are filed at each look. One imported from a shop, or with an Amazon number, stays as it is.

## Handoffs (two carriers)

A parcel often changes carrier at the border. The origin history is always kept.

- Adapters can report `delivery_carrier`, `delivery_tracking_number` or an official
  partner link. Names and links are resolved through the carrier catalog. An answer without
  history can name them too, from a carrier that set its own scans aside once it handed the
  parcel over (JRT to DHL).
- With no named partner, a checksum-valid S10 number and a reported destination country can
  propose **one** national-post lookup ([catalog hints](https://github.com/plhery/universal-parcel-scraper/blob/main/core/catalog/hints.ts)).
  When the origin reports no destination, as An Post's doesn't, or cannot answer, the country
  hint stands in unless it is the country that issued the number. It does so too when the
  origin is asked for a parcel filed under another carrier or none. The issuer suffix and
  transit scans never pick the operator.
- AliExpress follows some parcels under the delivery carrier's own number, such as an SDA
  waybill in Italy, and names no partner for it. The proposal is then the one carrier at
  home in the destination country whose number rule fits beside AliExpress's, asked with
  the same number.
- The partner is only adopted once its own adapter (no required inputs) returns dated,
  fresh progress: a scan no older than the origin's newest. A partner's time on a whole
  minute is compared to the minute, since a partner relaying the origin's scans may keep
  only their minute (CTT's copies of Royal Mail's). A partner that dates a scan by its day alone
  (Česká pošta, Israel Post, Colis Privé) is compared by day, on its own clock, for adoption and
  for the `listed` and `held` markers below; no time of day is made up for it. One that gives
  its status alone and dates only the delivery (GLS without the recipient's postcode) is
  compared by that time; a status it does not date never closes the parcel. Without a summary stage, its newest dated
  scan that states a stage or whose wording reads as one tells whether it has the parcel: newer
  scans no rule reads yet do not hide the progress before them, and do not turn a pre-advice
  into a scan. A partner whose only input is optional
  (DPD's postcode) is asked without it, and only with a reference of its own number shape,
  never the origin's postal number. A partner of the origin's own brand is the exception: it
  receives the parcel's postcode, when the parcel holds one, at the confirmation and at every
  later check (DPD Belgium and the Netherlands hand Swiss deliveries to DPD Switzerland).
  So does the carrier the parcel is filed under once it was handed to it, as any filed carrier.
  PostNL is the other: under a number its domestic tracker holds (a 3S barcode, or a postal
  item from abroad), an account's parcel is asked there with the postcode its owner typed for
  that leg (`universal_input`) or for the parcel, else with the account's (the Settings one
  first), as the Add sheet offers it, unless the owner cleared the parcel's ([`accountPostcode.ts`](../src/server/accountPostcode.ts)). The domestic tracker
  shows the delivery slot; it answers a wrong postcode, and a barcode it does not know yet, as
  an unknown barcode, and the international tracker then answers. Its lookup's steps tell which
  happened, and the parcel keeps it (`handoff_postcode`): one that found the parcel is asked
  with again; the account's one that missed is sent once more 6 h after the miss, and not again
  for that number after a second miss; one the owner typed is sent whatever it missed. Nobody
  is asked to fix a miss. A guest's lookup is asked with the postcode they typed, else with the one their device keeps
  while theirs is the parcel's only link, never with an account's. A parcel asked with the device's is marked
  (`handoff_postcode.device`), and no other lookup joins it.
  Failed confirmations wait 55 min, doubling with each miss up to 6 h, unless the origin
  history or the partner changes; the wait stays 55 min while the origin is down, from an
  ask the failed check saves too, and a check a provider answers in the meantime keeps the
  misses and the last ask. A partner read only through its own browser (Royal Mail,
  Parcelforce) waits up to a day, and doubles its wait up to 6 h while the origin is down. It is
  5 min on a refresh by hand, and once the partner has announced the parcel: a dated
  record no older than the origin's newest scan, without a scan of its own. An origin
  asked without the parcel's data, as for a parcel filed under no carrier, keeps the same
  wait. A partner with a minimum interval of its own (Refresh cadence) is not asked sooner,
  the origin's news included: the news it waited through asks once the interval has passed.
  A probe our own pacing refuses counts no miss, and the next check asks again. A partner
  asking for an input the probe cannot give it (anything but those postcodes, as SwiftX's
  recipient phone digits, which a parcel keeps for its own carrier alone) is asked again after
  6 h, then 12 h, then daily, whatever the origin's news, and 5 min after a refresh by hand.
  So is one that withholds its scans (`tracking_withheld`).
  A partner that does not know the item yet, or answers inconclusively, is not
  reported as `provider_failed`; its network failures and server errors still are, and so is a
  tracker that has moved. The scraper's kind of the error tells them apart, not its status: both can be a 404.
- A parcel filed under a carrier only universal providers track has no origin adapter to name
  a partner, but the provider can (the next number it gives, DPD Poland's for a Z-Leading
  parcel). That partner is asked the same way, at the same gaps, and once adopted answers for
  the parcel through the filed carrier on every check. The provider's rows stay as stored, and
  no earlier carrier is asked alongside it. A postal item filed under no post (`intl-post`) or
  under a post with no adapter of its own (Georgian Post) is asked at the post of the destination
  the provider names, the same way. So is the partner a provider names for a parcel filed under
  a carrier whose adapter does not know the number (a Super Parcel number that Spee-Dee's shape
  takes), while that carrier waits out its "not found", rather than only when it is asked again.
  A post with its own adapter names the destination itself, as Russian Post's tracker does.
  Parcels filed under no carrier keep their routing.
- Until then the parcel is followed on the origin. The cards, parcel links and the delivered email
  already name the partner the origin names (`delivery_carrier`) as who delivers, and the cards and
  links show its number (`delivery_tracking_number`) after the followed one. When the origin names
  none, they name the partner the last confirmation found with the parcel, scanned or on record,
  dated no earlier than the origin's first dated scan, which an origin without one lacks (the
  probe's `held` marker, served as `delivery_carrier`): DHL for an India Post EMS item whose later German scan India Post relays,
  which keeps India Post followed. A record without a scan or a date counts too when it tells
  something of the parcel, such as its service or addressee (Poste Italiane before its first
  movement): a reused number's earlier parcel would show scans. While that partner's
  last answer is a record without a scan of its own, however old, the line reads "Announced
  to DHL, not received yet" instead of "Delivery with DHL" (`delivery_announced`, served from the
  probe's `listed` marker in [`eventPlaces.ts`](../src/server/eventPlaces.ts)), until the parcel
  is delivered or returned, by its stage or, on the account's rows, by its scans. A carrier that
  writes the delivered step on a schedule (GZYL) keeps `delivery_announced` after delivery: the
  partner never scanned the parcel, so the clients tell the reader the delivery is a scheduled
  step and to ask the seller (`scheduledDelivery`), and, by the stage, no longer say "Announced".
  Import charges that record still asks for are shown with it (`import_charges`).
  While that partner's last answer is that it does not know the number, as Colis Privé's until it
  scans a parcel Amazon gives it, the link to its page says "Not ready yet" (`delivery_unlisted`,
  from the probe's `unlisted` marker): the page shows nothing yet, or leads to the partner's home
  page. A partner that failed to answer, or withholds its scans, is not said to be unready.
- Once handed over, the parcel's cards say its new carrier delivers it, or the third one that
  carrier names in turn (DHL eCommerce Spain names CTT Express), with that one's number and page
  after the others. A carrier whose only home country in the catalog is China is never said to
  deliver a parcel that goes elsewhere (`deliveringCarrierId`).
- The reverse holds too. A carrier that confirms the number and would hand the parcel to the
  carrier it is filed under, with the same number, is an earlier leg, such as a customs agent
  before the local courier. Its history is shown while the filed carrier has none, but it
  neither replaces the filed carrier nor raises `carrier_mismatch_confirmed`. The filed
  carrier is asked first on every check.
- A carrier asked about a parcel filed as unknown or under another carrier, that confirms the
  number and hands the parcel on in the same lookup, files it as it would without the
  handoff, and the parcel keeps the handoff. The database takes such a correction only when
  the handoff starts from the new carrier under the parcel's own number.
- A parcel filed under its partner keeps the origin whose scans it shows. While AliExpress waits
  out its interval, the post that issued the number is asked in its place: one that tells no scan
  and names the same partner does not become the origin (`keepsEarlierCarrier`), or AliExpress's
  copies of the partner's scans would show beside them.
- Once adopted (`handed_over_at`), the partner answers for the parcel. The origin publishes
  some scans late, so for a day it is still asked alongside the partner, at most every 55 min,
  or its own minimum interval when longer (`earlier_checked_at`). After that day, while the partner has scanned nothing past the label
  since the handoff (a scan with only its wall clock, on every clock; a scan it places in a country the origin delivers in
  and it does not is the origin's, as USPS tells China Post's export scans) and shows no delivery round, problem, delivery or return (JRT hands a parcel
  to DHL at the shipper's pre-advice and flies it days later), the origin is asked after the
  partner's answer every 3 h, for up to 14 days after the handoff. Within those 14 days it is also
  asked once more when the partner's answer first reads the parcel delivered or returned, at most every
  55 min or its own minimum interval: an origin that tells the partner's scans in its own words publishes
  some late, some that only it tells too (JS Express's arrival at J&T Germany's delivery depot). A day or more after
  the handoff, once the partner has shown no scan for 5 days, the origin is asked after its answer once a day for as
  long as the parcel is checked, until it is delivered or returned: a partner that sent the parcel on abroad tells
  nothing more, and the origin may tell its delivery. This ask waits while the origin rests after refusals, refuses
  every check, or has its site down ([`carrierOutages.ts`](../src/server/carrierOutages.ts)), and none is made for a
  partner whose newest scan has only its wall clock; `silent_partner_asks_total` counts what it brings. Whenever the
  origin is asked beside its partner, its scans and the hour of the ask are kept also when a provider answers in the
  partner's place. When the partner's identity
  policy reads the origin's rows as its own (Royal Mail's tracker answers for Parcelforce), the
  origin's scans that the partner lists at the same instant, matching by the policy, are left out
  of the check, so each scan is stored once (`sharedNetworkCopies`). Whatever the policies, an origin's
  scan the partner gives to the letter (the same instant, stage, wording and place, the place with or without
  its country after it, as DPD Group and DPD Germany or DHLink and GOFO give one parcel's scans), in its answer or in a row it stored, is one scan: it is left out of the
  check, also when a provider answers in the partner's place, and the partner's scan takes
  over such a row the origin stored (`handedOverTwins`). A partner whose lookup fails
  stops none of this: the origin is asked as it would have been, the partner's stored rows and
  the parcel's stage judging whether the partner still only announces the parcel. Its scans new
  to the parcel are stored with the failure, which keeps the stage, summary and watermark, except for
  a delivery or return that would lead (below): the stage and status line take it at once, as the apps
  headline it from the rows. A scan that would take a stored row over waits for an answered check. A
  provider answering in the partner's place takes the origin's scans as the partner would. Its scans join the history; its failures and its clock do not touch
  the parcel's summary or freshness watermark, and a stage it reports without a time adds no
  row stamped at observation time. One exception: when its newest dated scan in a stage is more
  than 26 h newer than everything the partner's answer shows, further than any zone can put it, or
  more than an hour newer when both scans' clocks are known (read in the zone of the place they name,
  or stated), the partner is not where the parcel is (Chunghwa Post, asked from Taiwan while Ukrposhta was
  down, retold Ukrposhta's export, while Ukrposhta's later scans followed the parcel to Dutch
  customs). That scan then sets the stage, the status line and the watermark, so the partner's
  next answer without it is older and leaves them. Its delivery or return does so as soon as it is
  newer, once the partner has moved the parcel past its acceptance: it relays an end the partner's
  lookup does not show yet (JS Express and DHL eCommerce relay USPS's delivery hours before USPS's
  lookup). A partner's delivery or return stands. Another such
  scan stored with a failure, past the watermark, sets them at the next answered check, though
  the origin is not asked then (its scan in transit, a day past the partner's, while the partner was
  down), and a provider answering for the partner with a delivery or return the failure stored keeps it. A scan of the origin's that reaches the parcel
  after a later one announces no push or link alert
  ([`relayCopies.ts`](../src/server/relayCopies.ts)); one newer than everything stored does.
- When the origin, asked again, reads the parcel delivered or returned and the partner does not, a partner
  that holds no row of the parcel, stored or in its answer, never had it: the handoff is undone, the origin
  answers for the parcel again, and its delivery probe may hand the parcel over again once the partner reads
  the same stage. A partner holding rows keeps the parcel; `handover_origin_final_total` counts both.
- After the handoff the origin often goes on telling the partner's scans in its own
  words, within a minute of them. Both rows are stored, since the same rule now and then
  pairs two scans of their own. A row of the earlier carrier at the same stage as another
  source's, within 60 s either way, in that row's own words (case and punctuation aside) within
  60 s in any stage, from places that do not conflict (4PX's "Picked up" in transit beside Post
  Haste's acceptance), or in any stage at the same second, is served with
  `relay_of`, that row's id (closest pairs first, then the new carrier's row before a third
  carrier's at the same distance, then those in the same words, then in the
  same stage, one pair per row; a row on a minute's first second is closest to a row with
  seconds within that minute, so La Poste's 12:05 pairs with DHL's 12:05:38, not its
  12:04:38): both carriers tell a
  hand-over at one second, each in its own stage (4PX's "Parcel handed to dpd" and DPD's
  acceptance). At that second the places must not conflict, and on a minute's first second,
  which a carrier keeping minutes gives every scan, they must share a word or tell the same
  words, case and punctuation aside (La Poste's posting and Chronopost's, which alone names
  the place), or one of the two names no place and neither is a universal provider's
  (AliExpress's hand-over beside Spring GDS's acceptance); a few seconds
  apart in other stages the rows stay two. A carrier keeping minutes stamps the other's scan
  on its minute's first second, so such a row and the other carrier's row with seconds within
  that minute pair in any stage too (Poczta Polska's posting and DHL's or bpost's first row),
  when the places' names, codes left out, do not conflict. That pairing comes after the
  others, so two steps of one minute that both carriers tell pair stage by stage. When only
  the earlier carrier's row says where the scan was (unless the other row has passed transit and it
  has not: Royal Mail's row in transit beside An Post's out for delivery), or only it tells a problem beside the other's
  routine, customs or delivery-round step (Chronopost's parcel held as damaged beside DPD's "on its way", a
  failed delivery beside the round; a notice that keeps the stage of the problem before it tells none), or, in the other's
  stage and words, names more of the place (a postcode or number aside), or has come further than
  a row that only tells again, in its stage and words, a step its carrier told before (La Poste
  repeats Posti's deposit whenever Posti's data reaches it, at the minute of Posti's sort), or, in the
  other's stage, names in Latin letters a town in the country the other row names alone, that row not
  the tracking carrier's own (Royal Mail's sorting office beside a universal provider's United
  Kingdom), or, saying where it was, has come further than a row that only registers the parcel,
  neither row's words holding the other's (Poczta Polska's posting beside bpost's notice that it has
  the parcel's data; a consolidator's copy of the next carrier's notice stays under it), or is a
  posting that says where it was, the parcel's first step past registered, beside a row in transit,
  neither row's words holding the other's (DHL tells Poczta Polska's posting as an arrival at its
  origin centre), or is in transit beside the new carrier's registration or acceptance, placed or
  not, the places not apart and neither row's words holding the other's (the stage wins: the
  acceptance on top would read as a step back, and the apps' headline would fall back to an older
  scan), the other row is served with `relay_of` instead. The new carrier may also tell
  the steps the earlier one sent it over the posts' data exchange, placed only in the earlier carrier's
  country and stamped when the message arrived (Slovenská pošta tells Poczta Polska's posting
  and departure an hour or two late). A row of the new carrier placed in nothing but a country
  the earlier carrier delivers in, and the new carrier does not, is served with `relay_of` the
  earlier carrier's latest row of its stage when it follows every such row by up to three
  hours. A gap of whole hours, to the second when both keep seconds, is one record read on two
  clocks, a scraper's to fix, and pairs nothing. One exception the scraper cannot set right: a row of
  the earlier carrier that names no place, dated to the second (off a minute's first second, or
  with milliseconds), one to three whole hours to the second from a row of the new carrier, in
  any stage, is that row on another clock (CTT Express tells CTT's scans an hour early), and is
  served with `relay_of` its id after every other pairing. So is such a row, placed or not, up to
  14 whole hours away, when it tells that row's words in its stage from a place that does not
  conflict (WanB Express tells J&T Australia's scans two hours early, placed in the state; DHLink
  reads GOFO's US scans on Beijing's clock). Once such a pair in the same words shows that clock,
  the earlier carrier's other rows on it, to the second, are served under the new carrier's row
  there in any stage and words, from a place that does not conflict (DHLink's "Shipment has
  delivered" 14 hours before GOFO's "Delivered, Door/Yard."). Another country's carrier may also place a
  United States scan in the country alone (China Post's, DHL's and La Poste's copies of USPS's), or nowhere
  (Yanwen's and JS Express's): on New York's clock, it comes hours before a scan further west, and it cannot
  tell the town. Whichever carrier came
  first, and without a recorded handoff too, it is served with `relay_of` the row a carrier delivering in the
  United States gives at a town in that stage, with the same wall clock (minute, and second when both keep
  seconds) under the offset of a US clock further west that day, the one in its words first. One copy goes under
  one scan; a second copy of it stays a step. A universal provider's row in a carrier's
  row's instant, stage, words and place (the one China Post's earlier answer took over, beside China
  Post's own) goes under that row before any pairing, and that row pairs for both. The earlier carrier may tell the new
  carrier's one scan of a minute as several rows at one instant (DHL tells La Poste's platform scan as its arrival in the
  country, at the parcel centre and its departure): when its copy is on a minute's first second or at the scan's own
  second, the new carrier has no other row in that minute but rows at the scan's instant that each have a copy under them
  (Royal Mail's customs check and receipt at the hub, which Spring GDS tells as three rows), and no two of the rows name
  places that conflict (a place naming a postcode alone conflicts with none) or two countries, its other rows at that
  instant, in transit or in the scan's stage, go under that scan too, a row in transit under the new carrier's row in transit. The apps show the words of the row with
  `relay_of` as a line under the other row instead of a step of its own, unless they are the other
  row's words: a row in those words spelt otherwise, case, spacing and punctuation aside (4PX's
  "designated facility" for SpeedX's "Designated Facility"), is served in the other row's spelling.
  A row served in another row's words takes that row's scan template too, so a reader of another
  language reads both rows in the same words ([LOCALIZATION.md](LOCALIZATION.md)).
  A scan several rows tell is one step: the first of its copies that would go on top does, else the
  scan, and every other row of it is served with `relay_of` that one, never a row with `relay_of` itself.
  A copy with an hour goes on top of a scan in its stage dated by its day alone, unless the scan alone says where it was.
  A copy an hour or more from the scan it tells, on another clock, never goes on top: the step keeps the
  scan's time. The row on top that says nothing of where it was is served with the place of the row under it.
  An earlier carrier's copy whose words read as a stage neither row is in, or that tells the scan's
  second (not a minute's first) and stage in words sharing none of three letters or more, or adding
  none to the scan's words and place, or that tells the scan's stage within a minute of it, a minute's
  first second included, plainly in another language (another script, or words only another language
  uses: [`scanLanguage.ts`](../src/server/scanLanguage.ts)) whatever words both use (a carrier's name,
  "Depot" in German and English), from a place not apart from the scan's when both name one (a country
  alone is the country of the other's town), is served in the words of the scan it tells, on top or
  under it, so the apps show the carrier's own words alone
  (TopYou tells GOFO's arrival at a transfer centre as "Shipment is out for delivery", in a code it
  means as in transit, and GOFO France's French scans in English; 4PX tells iMile's scans cut short to
  the centre's name and "arrived"; DHL tells La Poste's scans in English to the minute; YunExpress
  tells J&T Germany's English scans in German at their second), unless the
  copy alone tells a problem: those words keep it on top. By the common scans the two tell
  ([LOCALIZATION.md](LOCALIZATION.md)), a copy that says only that the parcel is on its way, in the
  scan's stage and within a minute of it, is served in the scan's words whatever their language, and one that alone says the
  parcel reached the recipient's country, region or depot keeps its own (YDH tells DHL's "Die Sendung
  wurde im Briefzentrum bearbeitet" as an arrival in the recipient's region; `stepTold`). A copy in the scan's language that shares a
  word and adds one keeps its line: it may say more. So does one a second or more away whose words do
  not plainly show another language: it may be a scan of its own. One from a place apart is. An
  earlier carrier's copy in transit of the new carrier's
  acceptance at its second (not a minute's first) and place, both rows naming a place, is served in
  the acceptance's words (YunExpress tells GOFO France's acceptance at its sorting centre as an
  arrival there); other such copies keep their own words.
  A row under another that tells its scan within a minute, plainly in another language, from a place
  not apart, in a routine stage before customs and before the upper row's, which tells no problem, is
  served in the same words as the row above, those of the one with a scan template when only one has
  it, so the step shows once (YunExpress tells DHL's out-for-delivery scan in English as in transit).
  A row under it in customs or a problem, or under a problem, keeps its words.
  A carrier's acceptance on a step of its own, its first scan past an announcement, after another
  named carrier's or a universal provider's scan in transit is served in transit: the hand-over on
  the way, as the scraper reads a provider's later acceptance, so the apps headline it rather than
  the older scan until the new carrier scans again (PostNord's acceptance after JS Express's scans
  on the way, La Poste's after a provider's). A provider's copies of the carrier's own scans are
  left out before it, as above. Not after customs ([`eventPlaces.ts`](../src/server/eventPlaces.ts)).
  A step the forwarder writes by its timetable, not from a scan (the scraper's `timetabled`: TopYou's customs
  release a fixed number of hours after the row before), is left out, and announced to nobody, when it is dated after
  another carrier had the parcel: that carrier's first scan past an announcement when it is on the last mile or placed in the
  destination country, or else its second, as the first may only say the parcel is on its way to it (DHL's). Its customs
  scans don't count. The steps before that stay ([`forwarderTimetable.ts`](../src/server/forwarderTimetable.ts)).
  The rows stay as stored.
  A parcel's card
  reads the other row as its status, whichever is newer. Of a pair, the row
  stored second announces no push or link alert, nor the copy of a pair stored together, unless
  the copy alone tells a problem: then the other row is the one left out. The row on top that is
  stored second announces all the same when it is a step further on than the other told (SpeedX's
  delivery round after JS Express told that second as in transit). A scan with several rows
  under it announces once, by the row stored first, or, of rows stored together, by one that is no
  provider's copy left out as above, unless an earlier check stored the carrier's scan that copy
  repeats, and so announced it. The delivered email quotes the row
  without `relay_of` ([`relayCopies.ts`](../src/server/relayCopies.ts),
  [`eventPlaces.ts`](../src/server/eventPlaces.ts)).
- A parcel that records no handoff may hold another carrier's rows too: the carrier it was
  filed under before a correction, or one asked beside it, told the same scans. Such a row at
  the same second as a row of the carrier tracking the parcel now, in the same stage or, off a
  minute's first second, in any, from places that do not conflict once their words are read
  (case, accents, countries and state codes left out; a postcode alone conflicts with none), is served with `relay_of` that row's id.
  So is such a row in the same stage and minute when one of the two carriers keeps minutes and the other seconds.
  So is a third carrier's row in a handed-over parcel that no relay pair holds (Australia Post's
  rows of a Parcelforce parcel EMS carries on), even beside the earlier carrier's copy of the scan.
  A scan takes one such row from each other carrier (Royal Mail's and AliExpress's rows of Spring GDS's
  delivery round), a carrier's only row at that second first; a carrier with several rows there,
  which tell several scans, adds none to a scan that holds another carrier's row already. Of a scan
  and the rows under it, the one stored first announces, the scan when a check stored it with a copy,
  unless a copy alone tells a problem.
- Compatibility: AliExpress `L…CH` numbers keep a Swiss Post confirmation probe, and
  selected Swiss postal routes keep their Cainiao fallback. On such a route Swiss Post is
  asked first; once it has missed the item, Cainiao answers first. Cainiao's news asks Swiss
  Post again at once; without news the gap doubles with each miss, from 55 min up to 6 h
  (5 min on a refresh by hand). When Cainiao fails after Swiss Post was asked, the check
  saves that ask without a miss.
- When an account also follows a later leg as a parcel of its own, under another carrier,
  the two merge into the later leg's parcel once it has a scan and a carrier confirms the
  match: the later carrier names the earlier leg's number as the item's international
  number; the earlier leg was handed over to it and they share a number it gave the item
  (international or domestic); or the earlier carrier names it as its delivery partner,
  under one of its numbers, or names one of its numbers alone (AliExpress names the last
  mile's number without its carrier). An email that named both numbers for one package
  (`package_twin_numbers`, [ARCHITECTURE.md](ARCHITECTURE.md)) confirms it too, unless the
  earlier carrier names another number for the next leg. A parcel matching more than one
  other, or two naming each other, stay apart (`is_later_leg`). The merge follows the check that stores the news,
  before that news goes out, and a scan both parcels held keeps the receipts of either
  copy, so it is announced once. The merged parcel keeps both names and histories, the shop
  of either with its order link and stage, "Mark as delivered" unless a scan came after the
  mark, the numbers an email named with either and a same-parcel
  merge the earlier leg held, with its Undo (when the delivery leg holds one of its own, the
  earlier leg's is undone first), and the earlier parcel's id still finds it: a change sent
  under that id applies to the merged parcel. The stage and summary are the later leg's, unless
  the earlier leg was delivered or returned by a scan newer than all of the later leg's, once the
  later leg is past its acceptance (`link_package_tracking`), as an answered check does (`earlierLead`).
  Adding the earlier leg's number again opens the
  merged parcel, as adding any number the account follows does (`create_account_package`).
- Two parcels of one account under one carrier are the same parcel when the carrier's
  answer lists exactly one box for the shipment and both name that box, or its answer for
  one parcel's shipment number lists one box and the other parcel's number is that box (an
  answer for a box number lists only that box, so it never vouches for the shipment). Two
  carriers read through one adapter count as one here (a Quickpac box and its Planzer
  shipment: the catalog reads Quickpac through Planzer's adapter; the server passes these
  families). The same check merges them into the parcel added first, or the one already
  merged with another leg (`merge_same_parcels`). A shipment of several boxes never merges. Emails
  naming the merged number find the kept parcel. A check asks the carrier with the merged parcel's private link when
  the kept one has none and the carrier takes it for its number (`parcelLink`). The kept parcel's page says "Merged with …" with Undo for a week, until closed; it takes the other's shop, order link and mark as the merge of two legs does.
  Undo brings the other parcel back with its history, notes, alerts, shop and mark, and keeps the two apart; a leg linked
  since keeps its own email note. When every scan of one open parcel is also another's (same wording, same minute,
  at least three), both pages ask whether to merge or keep both; merging keeps the parcel
  with more scans. The merged number is listed as the other number, and its parcel's id
  and adding its number again find the kept one.

## UPU history

UPU times have no reliable zone. Its scans are archived separately (up to 1,000 per
number). Only newly observed milestones enter the visible timeline, stamped at observation
time and flagged as lacking a provider time. The API serves that flag (`observed`), and the
apps list such a row, like any stage change seen without a carrier time, under the check's
day with no time, a dot in its place. A status without scans that names its day (`summary_only`
with `last_update_local`: Amazon's "Delivered 5 December") is served under that day instead
(`day`) and stands after the steps stored for it: at its last second, or at the check when the
day isn't over. UPU can update its own summary but never
proves freshness against another source, and forecasts are ignored. See the
[UPU README](https://github.com/plhery/universal-parcel-scraper/blob/main/providers/upu/README.md).

Universal providers also get the catalog timezone of the parcel's carrier, used only for
scans with no trustworthy zone of their own (Ship24's offset-less legs).
When that carrier's zone is UTC (Asendia, `unknown`), they get the zone of the carrier a
direct lookup confirmed for the same number instead, if any. The freshness watermark (`last_event_at`) reads
offset-less times in the result's zone, exactly as the stored events are read, and so does
the sync when it checks whether a returned summary is older than the watermark. A universal
copy of a stored scan counts at the stored scan's instant, and a row a scan takes over or
moves at that scan's instant. So does a provider's copy the sync could not tell from a
carrier's scan: one later in the scan's minute, or a whole number of hours up to 14 h later,
in any wording, with stages that agree and from no other place (a word may shorten another,
as Swiss Post's LON does a provider's LONDON). A copy with a carrier's scan in its own minute,
in a stage that agrees and from no other place, is dated right, even when its clock is whole
hours from another scan. So is a copy whole hours after a carrier's scan its provider also
copied to the minute, in a stage that agrees and from no other place: the provider reads the
carrier's clock, and the later copy is a later scan there (Ship24's copy of FedEx's release at a hub an hour after its
arrival). A scan dated by its day alone has no clock: it neither dates a copy
nor counts as a misdated one. A provider's scan dated more than 5 minutes past the check
that first returned it counts at no instant: only a misread zone dates a scan in the future. A
provider that misread the zone therefore cannot set the watermark hours ahead and make the
carrier's own reply look older, and the watermark comes back once the provider's corrected
answer moves its rows. Nor does a scan dated over an hour after its check set the parcel's
status line or stage, then or once its time has passed: the sync stores and flags it
(`future_event_timestamp`) and takes both from the answer's newest other scan
([futureScans.ts](../src/server/futureScans.ts)). With no other scan, the answer gives neither: a new parcel
waits for its first scan, and one on its way keeps its own. Such a row, whatever its stage (a
step written ahead, a clock read in the wrong zone), is served in its words but in no stage, so no
app takes it for the parcel's current step or its delivery ([eventPlaces.ts](../src/server/eventPlaces.ts)). A stored row the carrier re-dated later
(`retimed_from`) is not such a scan, nor one its provider dated by the check that stored it (17TRACK's `provider_time_iso`)
before the scraper read its wall clock again in the zone of the scan's place: the scan had happened, and it counts once its time has passed. Nor is a scan told by its day alone once that day had begun at the check:
its place among the day's scans can date it hours later. Nor does it hold the watermark: one it set,
capped at the check, or at its own time once that has passed, comes back to the newest other scan.
An answer set aside as older (a delivery partner's own newest scan before the earlier carrier's) keeps
the saved summary, but not that scan's words: the status line becomes the newest other stored scan's.
A watermark a provider's summary set is that provider's newest scan,
which the sync stored, so one past every stored scan comes back to the newest, its copies
having moved since. The router holds a carrier
detection or a provider names to the same rule before taking it: its newest scan counts
against the watermark less the copies of its own scans, stored or in the answer of the
provider that names it. A newest scan dated to the minute (Sameday's) is as new as a watermark
within that minute. An answer without any date is neither older nor newer, so it does
not displace the parcel's dated progress either, unless it is the status alone (`summary_only`) of the network
recognition settled on, for a brand a provider named alone, at a stage further on than the parcel's: GLS's overview of
a Track ID, which lists no scans without the postcode, can show the parcel at a ParcelShop while the provider still
shows the round. That files the parcel under the network and sets its stage; the provider's rows stay its history. Nor does it
stay aside while no provider has progress for the parcel, when the days it gives alone (Israel Post's) go past the parcel's
rows (`daysPast`): its newest day is later than theirs, or is theirs and it ends the journey, at no earlier stage than the
parcel's and with no day still to come. A parcel already at its end, or with another delivery carrier, takes none; a carrier
confirmed for the number before goes on serving on the rows' newest day at the parcel's stage. An answer it sets aside stays in
`routing.set_aside` until the carrier is asked again, so the review tells it from a carrier
not asked: why (older, no movement, local clocks only unless the check then takes that
answer, undated, or behind a provider's delivered or returned stage), when, how many checks
in a row,
for an older one its newest scan and the watermark it lost to, and how many of its scans the
parcel's rows lack, matched as the sync matches copies, those dated by their day alone included
(`new_scans`): none means the carrier only knows what the parcel shows. The app's "Tracking added"
row is no scan, so a parcel added after its newest scan keeps that scan's time. Nor is a row stamped when it was
observed, such as a UPU milestone: its observation time never holds the watermark ahead.
When the scan row that holds the watermark is deleted or moved (a release's migration, the replay
tool, a hand fix), the watermark comes back to the newest scan row before it, or goes with the
parcel's last one; a row moved later, to a time already past, takes it along (database triggers on
`tracking_events`).
Over a parcel still pending, an answer that moved is not older for rows its provider wrote
and no longer shows, such as a notice it dated at the lookup, when every row past its newest
scan is one of those. A row from another source past it, a reused number's new label for
instance, keeps a reused number's older history out.

When a scraper fix changes a stored scan's instant, a row only a universal provider wrote
moves on that provider's next answer. Other rows need a data migration that repairs the
row, summary and watermark together, preserving its creation time and notification
receipts. A source the fix still reads can instead name the old zone in its identity
policy, and its next sync moves each row in place. Any repair that moves, rewrites or
deletes rows ends, in the same transaction, with
`select * from private.settle_repaired_parcels(array[...]::uuid[])`
([migration](../supabase/migrations/20261018112000_settle_repaired_parcels.sql)): each
parcel's watermark becomes its newest scan left, and a summary whose stage no row left shows
takes the newest row's stage and words. It returns each parcel's stage and watermark before
and after, so a dry run rolled back shows what the repair changes.

The watermark follows the scan that set it. Whatever deletes that row or moves it to another
instant (a check, a release's migration, the replay of stored scans, a repair) brings the
watermark back, in the same transaction, to the newest scan row left before it, or removes it
with the parcel's last scan. It never moves on, and the stage stays for the next check. A
watermark no row held, as a provider's summary sets, stays
([migration](../supabase/migrations/20261106080000_dropped_row_watermarks.sql)).

## Direct histories without complete timestamps

Some direct feeds omit scan clocks, offsets or the event year. An adapter may guess a clock
it knows the feed uses, such as PostNL's own records on Amsterdam time. The guess stands
only if it fits between the feed's dated scans and isn't after the lookup
([`settleGuessedClocks`](https://github.com/plhery/universal-parcel-scraper/blob/main/core/time/index.ts)). The router keeps
histories that are still incomplete separately, including return-leg and summary markers.
When the current status has no complete timestamp, it tries providers for dated progress. If
providers cannot help, the direct current status remains available without advancing the
freshness watermark. An unresolved direct lookup cannot displace a carrier already confirmed
by dated progress. A status summary without scans also preserves previously saved direct
history. The sync preserves richer saved progress and records status changes as
observations, keeping observation time distinct from a carrier scan time. Where the parcel
is going outlives the summary that named it: a reply that names no destination keeps the
saved one, and an older reply names it for a newer summary that lacks it, unless the router
swapped carriers. The map draws the rest of the way to it.

After a provider fills China Post's partial history, scheduled checks that fetch the exact
same direct preview keep the saved summary, scans and source, whether the parcel shows that
provider's summary or China Post's own newer one, but not another provider's. Providers
backfill the rest every 3 hours; a changed preview, lookup input or carrier, or a manual
refresh, asks for it immediately. A scraper release ends the wait only when it changes the preview. The preview is still partial, and keeping history
does not claim a fresh provider lookup or change any scan's clock. Parcel checks keep their
existing cadence.

China Post's preview lists its newest scans alone. Once the parcel's stored rows hold the
part it leaves out (the preview's oldest scan, and a scan of China Post or a provider from more
than 26 hours before it, further back than a copy read in the wrong zone), a scheduled check
stores the preview itself, its new scans included, and asks the providers beside it once a day
rather than on each new scan, for the legs only they relay. A manual refresh still asks them
at once.

Beside any carrier's own answer (its label, part of its history, or local clocks), providers
follow the cadence of a parcel they alone answer for. Once the parcel's newest scan is a day old,
for 3 hours after a provider served it, scheduled checks that get the exact same answer from the
carrier keep that provider's summary, scans and source without asking the providers, unless the
parcel shows another provider's summary. The carrier is still asked first at every check (a
carrier on local clocks after its 6-hour wait), so its news shows at once: a changed answer
or lookup input, a parcel out for delivery, or a manual refresh asks the providers immediately.
A scraper release asks them only when it changes the carrier's answer.

## Tracking links

The link shown in the app follows `tracking_provider` of the result on screen: a 17TRACK
or Ship24 result links to that provider with the lookup number. Direct recovery
restores the carrier link. When the carrier's own lookup answered the same check and only its
missing clock, partial answer or label alone sent the result elsewhere, the result is marked
`carrier_answered`, and `carrier_label_alone` too for its label alone, and the link stays with the carrier. Postal Ninja and UPU link to their public forms. No deep links are
guessed. A provider's result in the carrier's place keeps the recipient the carrier named, who took the parcel once
it is delivered, and the partner named for the delivery with its number, which is asked by them while the carrier fails
(`recipientTold.ts`). A carrier that answered the same check says itself who the partner is, and one chosen for the
parcel since inherits none. A carrier whose page fills in the delivery postcode from its link
(`postcodeTrackingUrlTemplate`, Mondial Relay's) gets the parcel's own postcode under the parcel's own
number, on the web, iPhone and Android, unless the carrier refused it. A page that takes a number only
in another form, with its hyphens or in lower case, or another page of the carrier's that knows it, is in
the catalog too (`trackingUrlForms`), so the apps need no release for a new one.

A carrier can answer for a number with one of its own (`canonical_tracking_number`): a
reference its search resolved to a parcel (Hermes Germany's), or a number typed with more or
less than the carrier's. When it is none of the numbers shown, the app, the iPhone app and
parcel links show it last, as "<carrier> tracks this as", so whoever typed the number can tell
which parcel the carrier answered for. A link shows it only where it shows the parcel's number.

## Shared provider protection

`tracking_provider_health` (service role only) coordinates workers:

- one 90 s lease per universal provider, token-fenced, expiring if a worker crashes;
- 5 s spacing after a healthy call or one without history;
- a refused lease says whether another check holds the provider (its lease, or the spacing
  after its call) or the provider rests. A check waits for one another check holds, asking
  again every 2 s, as long as the call still keeps its full lookup budget (a provider asked
  alone gets its budget once more for this wait); then it moves on
  to the next provider and records no cooldown, and with no other answer checks again
  15 minutes later. A cooldown is waited for only when it ends within 6 s (twice at most);
  otherwise the check records it and moves on;
- an hourly limit per provider, stated with each lease
  ([providerPolicy.ts](../src/server/providerPolicy.ts)): Ship24's and 17TRACK's the highest,
  Ordertracker's and the other browser-service providers' by what their reads cost, none for UPU. The allowance fills at that rate and holds half an hour of
  it, so a quiet provider takes a burst, such as a carrier's outage sending its parcels
  over, up to one and a half times its limit in a clock hour, and a busy one settles at its
  limit. 17TRACK may ask for a verification or answer 429: from the server's first
  such refusal its limit, and so its allowance, is halved until it has refused
  none for six hours. A check nobody waits for leaves a third of the
  allowance to the Adds and refreshes someone does wait for. A lookup the allowance refuses
  goes to the next provider and records no cooldown; with no other answer the parcel is
  checked again once the first of them has a lookup, 15 minutes later at the earliest, unless it waits for a provider
  that rested through its first check (above);
- cooldowns: 429 → at least 15 min, or the wait the provider's answer names, verification → 1 h, other failures → 1 min to 1 h
  (exponential). A parcel's own wait for the provider, which doubles with its failures, sets
  no cooldown. A provider still fetching the carrier's history when its call ends
  (`lookup_pending`: 17TRACK's code 100, Track718's unfinished read) is spaced as after an
  answer and keeps its run of failures as it is: its parcel waits as after a failure, but a
  carrier whose own tracking is down no longer rests the provider for every other parcel;
- not-found, `no_history` and a refused number (`invalid_input`) are per-parcel and never
  open a global cooldown, except from a provider refusing this server
  ([providerRefusals.ts](../src/server/providerRefusals.ts)). When the provider a number was
  last answered by finds no history for it, and for another number it answered within
  30 minutes, it is refusing whatever it is asked. Only a bare "no history" counts: a "not found", or a no-history answer with a
  reason (a timeline written ahead, a shipment listed without a scan), reads what the provider
  holds for that number. That second answer counts as a rate limit, not as the parcel's lack of history:
  the provider rests 30 minutes, and one such answer within 30 minutes of the pause ending
  rests it again. The numbers behind a block count toward no other for a day: one may be a
  number the provider lost, whose own retry would otherwise rest it at the end of every pause.
  Their own answers without history meanwhile are no lack of history either, while the block may
  last: their parcel waits as on a rate limit, and the provider does not rest.

If coordination fails, universal calls fail closed. A failed completion write never throws
away data already retrieved.

## Routing decisions

Each routing decision is a `tracking_routing` log line with its `decision`, `carrier`,
`provider`, `category` and the check's `attempt_id`, and a breadcrumb on any later Sentry
report. Only `health_store_unavailable` and a lasting `provider_blocked` open a
Sentry issue (`component:tracking-routing`, grouped by decision, provider and category). The signals
are what the catalog, detection or the adapters could act on: each check saves them for the
hourly review in [OBSERVABILITY.md](OBSERVABILITY.md).

| `decision` | Meaning |
| --- | --- |
| `transport_fallback` | A direct path needed browser/TRAWL recovery, even if it then succeeded; not after a step that answered |
| `provider_failed` | A provider failed for a parcel: `category` `rate_limited` needs less traffic, `schema` parser work, `invalid_input` a number the source refuses |
| `provider_blocked` | A provider refuses this server whatever it is asked, and rests 30 minutes (Shared provider protection). A Sentry event when the block is found still in place after its pause: a first block only finds numbers the provider tracked, whose parcels keep that answer |
| `provider_limited` | A provider had been sent its lookups for the hour (Shared provider protection), and the check asked the next one |
| `provider_reading` | Ordertracker was left while it read the carriers for the number: the check asked the next providers, and the next check asks it again |
| `paced_deferred` | Our own pacing refused the parcel's carrier (`self_paced`) and the check waits for its next search |
| `paced_fallback` | Our own pacing refused the carrier of a parcel nothing has answered for an hour, or, without an account, whose checks it has deferred for an hour, and the check asks the providers meanwhile |
| `carrier_rested` | A scheduled check left USPS resting after a spell of refusals, or Royal Mail after a 429 that names a wait: the parcel's own check waits for the rest's end, asking no provider (Rate limits, under When a source fails) |
| `rate_limit_awaited` | A check left the carrier unasked for the parcel's own wait after that carrier's 429 (Rate limits, under When a source fails); once a check |
| `carrier_retry_awaited` | The carrier that answers for the parcel failed in passing and the scheduled check waits for its retry, asking no provider |
| `all_providers_unavailable` | Uncovered parcel or broad outage |
| `naming_spaced` | A check nobody asked for left the providers to the next third day of a number nothing has answered for since 3 days after it was added |
| `health_store_unavailable` | Migration or database coordination problem (Sentry issue) |
| `carrier_auto_swapped` | A carrier correction was committed. A signal, unless detection already names the new carrier for the number or lists it first among the carriers recognition asks for the parcel's lookup country: then the line has `category` `detected` |
| `carrier_mismatch_confirmed` | Signal: a carrier that detection neither names nor lists first for the number tracks the parcel, so detection rules could be improved |
| `detected_carrier_confirmed` | The carrier detection names or lists first for the number and lookup country tracks a parcel filed as unknown or under another carrier, such as one added before a detection rule existed |
| `candidate_probe_confirmed` | Carrier recognition found the carrier and it tracks the parcel |
| `foreign_history_rejected` | A source returned an older parcel for the number (`provider` is the universal, or the carrier whose own adapter answered): one never delivered or returned, or, from a universal, another carrier's or a stranger's delivery for a short number or under only carriers that refuse the number by its check digit, a delivery the carrier's own stored scans moved on from, or a finished journey a month before the carrier's own first scan. With `category` `refused_number`, a universal's finished journey with a carrier whose adapter refuses the number, which names neither the filed carrier nor a country that carrier or the reader's lookup is in: a stranger's parcel. A journey still under way stands, as the leg before the filed carrier's |
| `carrier_input_needed` | A recognized carrier needs the user's input (DHL's postcode for a parcel it holds behind one, or the filed PostNL's for a 3S barcode sent within the Netherlands); the parcel asks for it |
| `direct_support_opportunity` | Signal: a carrier without an adapter of its own is tracked through a provider, a candidate for an adapter. Reported once per number |
| `unread_delivery_estimate` | Signal: the carrier's adapter answered with a reply field it names in `unread_estimates`, one that holds a delivery estimate or slot it does not read yet. `subject` is the carrier and the field (`australia-post: timeWindow`); the number stays with the row for the adapters' review to capture the reply. When the scraper gives the field's value (`unread_estimate_values`) and it is a number, a boolean or a string of up to 64 characters, `samples` keeps it with the time a check first met it, each change, the newest 64 (Australia Post's minutes and stops away on the run, filled only in the last minutes before delivery) |
| `carrier_coverage_discovered` | Signal: a provider named a carrier the catalog doesn't know |
| `fresher_provider_found` | A shadow check found newer history at another provider and the parcel moved to it. Evidence to revisit the default order |
| `delivery_disputed` | The parcel's own carrier disputed a provider's delivery in the same check, which was left out. Evidence for the provider's status map |
| `coverage_contradicted` | A provider disagreed with the carrier's coverage results: `category` `history` when one that answered without history has the parcel, `no_history` when one with history does not while another has it. Evidence to rerun the coverage probe |
| `provider_recovered` | A provider answers again after failing |

`carrier_coverage_discovered` fires once per parcel, only for names that are neither a
catalog name/alias nor a known network of DHL, DPD, GLS or Hermes. The postal union's feed,
which an aggregator lists as "UPU" beside a parcel's carriers, is not reported either, nor is a
shipping platform a shop books carriers through (Sendcloud, Packlink, Easyship, Shiprocket, Wish Post, ShipBob, CoolRunner).
Timings and metrics are in [OBSERVABILITY.md](OBSERVABILITY.md).
