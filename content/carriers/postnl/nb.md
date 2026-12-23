---
title: PostNL sporing: numre, statuser og levering i utlandet
description: PostNL sporing utenfor Nederland: hva NL- og 3S-numre betyr, hva statusene på postnl.post sier, hvem som leverer i ditt land og hvem du spør.
slug: postnl-sporing
published: 2026-12-03
updated: 2026-12-24
---

PostNL er det nederlandske postvesenet. Det sender pakker og brev fra nederlandske butikker til utlandet, og gjennom Spring GDS, dets internasjonale avdeling, frakter det pakker for nettselgere over hele verden. Begge spores på PostNLs internasjonale nettsted, [postnl.post](https://postnl.post/), eller i feltet over. I landet ditt er det en lokal transportør, ofte det nasjonale postvesenet, som leverer pakken. Nummeret står i butikkens sendings-e-post eller på bestillingssiden din.

## PostNL sporingsnummer: hvordan det ser ut

PostNL bruker to typer strekkoder, ifølge utviklerdokumentasjonen. Med oppdiktede sifre:

| Nummer | Hva det er |
| --- | --- |
| `CW000000005NL` | To bokstaver, 9 sifre, deretter NL: PostNLs internasjonale postsendingsnummer. En start med C er en pakke til et land utenfor EU, som Storbritannia, USA, Canada eller Australia. |
| `LA000000005NL` | L: en småpakke eller et brev med track & trace. `LW` er samme tjeneste. |
| `RI000000005NL` | R: et rekommandert brev. `RF` er samme tjeneste. |
| `UL000000005NL` | U: en pakke uten sporing. Ikke regn med skanninger i ditt land. |
| `3SABCD000000000` | 3S, en kundekode med bokstaver, deretter sifre, 15 tegn totalt: en PostNL-pakkestrekkode. |
| `3SABCD0000000` | Den samme strekkoden i sin 13-tegns form. PostNL bruker den til Parcel EU, pakketjenesten fra Nederland til andre EU-land som Irland. |

Det siste av de ni sifrene i et NL-nummer er et kontrollsiffer, så ett feil siffer gjør vanligvis nummeret ugyldig.

postnl.post tar opptil 150 numre om gangen. Det svarer på NL-numre og 15-tegns 3S-strekkoder, men avviser 13-tegns koder med «The shipment barcode was incorrect.». For dem, for eksempel en Parcel EU-strekkode til Irland, spør butikken om partnerens nummer. Når en butikk bestiller en Parcel EU-etikett, gir PostNL den strekkoden til partneren i utlandet som skal levere pakken, og den strekkoden kan spores hos partneren. Den kan fortsatt endre seg mens pakken er i Nederland.

## PostNL sporingsstatuser forklart

postnl.post viser en fremdriftslinje, `Pre-advised`, `Preparing`, `Departed`, `Transit`, `Arrived`, `Customs`, `Processing`, `Delivered`, med skanningene under den på engelsk. De fleste skanninger navngir landet de skjedde i. Linjene du vil møte, omtrent i rekkefølge:

| postnl.post sier | Hva det betyr for deg |
| --- | --- |
| `Pre-advised`, `Preparing` | Avsenderen har bestilt forsendelsen og sendt dataene til PostNL. PostNL har kanskje ikke pakken ennå. |
| `Consignment received at the PostNL Acceptance Centre`, `The shipment is handed over in bulk final acceptance of the item to be confirmed` | PostNL har tatt imot avsenderens parti; din egen pakkes skanning kan fortsatt gjenstå. |
| `The item is received by PostNL` | PostNL har skannet pakken din. Dette kan komme dager etter linjen om mottakssenteret. |
| `Departed`, `Transit` | På vei mellom land, ofte med fly. |
| `Arrived` | Den har nådd et land på ruten sin, vanligvis ditt. |
| `Customs` | Hos tollen i mottakerlandet. |
| `The item has arrived at the domestic sorting centre`, `The item is at the local sorting centre` | Sorteres i landet som vises ved siden av skanningen. |
| `The item is at the local delivery office` | På kontoret som skal levere den. |
| `The item is out for delivery` | På vei til deg. |
| `Driver is en route to the pickup location` | På vei til et hentested, ikke til døren din. |
| `Pick-up point` | Venter på deg på et hentested. |
| `Unsuccesfull`, `Undelivered` | Et leveringsforsøk mislyktes. Stavemåten er PostNLs egen. |
| `Undeliverable item, has been returned to shipper` | Den er på vei tilbake til avsenderen. |
| `The item has been returned and arrived at PostNL` | Returen har kommet fram til PostNL. |
| `Delivered` | Levert. |

`The shipment barcode was not found.` betyr at postnl.post ikke har noe under det nummeret ennå, eller at et tegn er feil. «Destination: unknown» på resultatsiden betyr at ingen skanning ennå har oppgitt destinasjonen. Hvis du gir Peek leveringspostnummeret for en 3S-strekkode eller et S10-nummer, som et NL-nummer, leser det også PostNLs egen sporing, der linjene er annerledes: for en pakke PostNL leverer i utlandet, `Your parcel has crossed the border`, `Your parcel's at a sorting centre in the destination country`, `Your shipment is on its way to the recipient` (ute til levering) og `We missed you; we’ll try again` (en mislykket levering).

## Hvem leverer PostNL-pakker i ditt land

PostNL eller Spring GDS frakter pakken til ditt land. Spring GDS sier at det «håndterer den internasjonale etappen, mens en lokal partner håndterer den endelige leveringen», og at når pakken kommer inn i landet ditt, «blir den ofte overlevert til din lokale posttjeneste (f.eks. USPS, Royal Mail, Correos)».

- **USA**: [USPS](carrier:usps). En henvendelse om en forsendelse fra utlandet går gjennom avsenderen, som tar det med sitt eget postvesen. For bedriftspakker til det amerikanske fastlandet og Puerto Rico signerer butikken et tillegg som lar PostNL fortolle og forhåndsbetale importavgiftene for den.
- **Storbritannia**: [Royal Mail](carrier:royal-mail), et av de lokale postvesenene Spring GDS navngir.
- **Irland**: [An Post](carrier:an-post) for postforsendelser. En Parcel EU-strekkode går i stedet til PostNLs partner i Irland, som PostNL ikke navngir.
- **Canada**: [Canada Post](carrier:canada-post). Hvis Track-verktøyet ikke viser noe, ber Canada Post deg få avsenderen til å etterlyse gjennom postvesenet i sitt land.
- **Australia**: [Australia Post](carrier:australia-post).

Et NL-nummer følger UPUs S10-standard, nummereringen postvesener deler for sendinger de utveksler, så du kan prøve det på ditt eget postvesens nettsted når pakken har kommet fram. En usporbar `UL`-pakke viser kanskje ingenting der.

Forsøk, hentelapper og hvor lenge en pakke blir liggende følger din lokale transportørs regler; se [mislykket levering](guide:missed-delivery) og [uavhentede pakker](guide:uncollected-parcel). Toll og avgifter står i [pakker holdt tilbake i tollen](guide:customs).

## PostNL-pakke oppdateres ikke, mistet eller returnert

**Ingen skanninger ennå.** `Pre-advised` eller `Preparing` betyr at selgeren har bestilt forsendelsen, men kanskje ikke har levert den inn ennå. Spring GDS sier at du bør regne med 24 til 48 timer etter at du fikk nummeret før den første skanningen kommer.

**Sitter fast i transitt.** Etter `Departed` eller `Transit` får en pakke som sendes med fly eller sjø ingen skanninger før den ankommer, og tollen holder ofte pakker i flere dager. Prøv deretter det samme nummeret hos ditt nasjonale postvesen. Etter fire dager uten ny skanning ved «Label created», «Received by carrier» eller «In transit» viser Peek dagen for siste skanning i listen din («No tracking update since Mon 12 Oct») og på pakkesiden: «Parcels often go quiet on long flights, at customs or over a weekend.», med en «Get help from PostNL»-lenke til PostNLs kundeservice. Etter tre uker uten en skanning sier siden i stedet: «Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.» Mer i [hvorfor sporing slutter å oppdateres](guide:tracking-not-updating). En pakke med bare `Pre-advised` eller `Preparing` får ingen av de to merknadene: fra dagen etter skriver Peek «The sender hasn’t handed it to PostNL yet.»

**Levert, men ikke der.** Spring GDS foreslår å sjekke med naboene, trygge steder som en veranda eller garasje og en eventuell resepsjon. Det sier også at transportører noen ganger merker en sending som levert opptil 24 timer før den faktisk kommer fram. Kontakt deretter selgeren. Se [levert, men ikke mottatt](guide:delivered-not-received).

**Mistet eller skadet.** Si fra til selgeren med én gang og fotografer skadet emballasje: selgeren trenger bildene for å fremme et krav hos Spring GDS. Se [mistet pakke](guide:lost-parcel).

**Returnert.** Be selgeren sende bestillingen på nytt eller refundere deg. Spring GDS nevner «Incorrect Address» og «Unclaimed» etter oppbevaringsperioden som vanlige årsaker og sier at en retur ikke kan stanses når den først har startet. Se [returnert til avsender](guide:returned-to-sender).

## PostNL kontakt og kundeservice

Som lest 22. oktober 2026:

- **postnl.post**: «Questions about your delivery outside The Netherlands? Please contact your webshop.» For leveringer i Nederland viser siden til PostNLs kundeservice.
- **Spring GDS**: kan ikke diskutere forsendelser med forbrukere på grunn av personvern og avtalene med selgere. Selgeren eier kontoen og åpner undersøkelser hos Spring GDS.
- **Din lokale transportør**: ved en mislykket levering eller ny leveringsdato, kontakt den direkte; Spring GDS kan ikke ordne lokale omleveringer.

For alt annet er butikken eller markedsplassen du handlet fra den raskeste veien.

## Spor en PostNL-pakke med Peek

[Peek](/) kjenner igjen NL-numre med gyldig kontrollsiffer og 3S-strekkoder med en firebokstavers kundekode med én gang. En 3S-strekkode med tre bokstaver går til [DHL eCommerce Netherlands](carrier:dhl-ecommerce-nl), selv om PostNLs egne retningslinjer også viser trebokstavskoder. For en kortere kundekode kan Peek ikke avgjøre transportøren ut fra formen (med to bokstaver spør det også DHL eCommerce Netherlands): lim det inn likevel, Peek følger mer enn 5 500 transportører. Det viser «Checking tracking services…» mens det sjekker; hvis feil transportør dukker opp, velg PostNL med «Change». Lenker fra postnl.post (`/track?barcodes=`) og mailingtechnology.com, Spring GDSs sporing (`/tracking?tn=`), leses som PostNL. For en 3S-strekkode eller et S10-nummer tilbyr skjemaet også et valgfritt «Delivery postcode»: «PostNL shows a parcel sent within the Netherlands only with the delivery postcode.» Med det, og landet for et postnummer utenfor Nederland, spør Peek først PostNLs egen sporing; uten det spørres andre kilder.

Peek leser postnl.post, og PostNLs egen sporing når du oppga postnummeret. Det viser statusen, historikken med landet for hver skanning, leveringstidspunktet og mottakerlandet. Skanningstider vises i din enhets tidssone (på peektracker.com og i iPhone- og Android-appene slutter historikken med «Times are in your time zone:» og navnet på den); i land med flere tidssoner, som USA, Canada og Australia, må Peek anta én, så en skanning kan ligge noen timer feil. PostNL gir ingen avsender. Bare PostNLs egen sporing gir, med postnummeret, en forventet leveringsdato eller et tidsvindu. For et NL-nummer spør Peek, så snart PostNL oppgir destinasjonen, det landets nasjonale postvesen, som Royal Mail eller USPS, under samme nummer, og bytter til det når det viser nyere fremgang. postnl.post kaller 13-tegns 3S-strekkoder feil, så for dem, uten postnummeret, leter Peek etter pakken gjennom [universelle sporingstjenester](guide:universal-tracker).

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek PostNL opptil hvert 30. minutt, også ute til levering; ellers, og etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier»), sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». En manuell oppdatering venter de samme 30 minuttene. Når en annen transportør tar over leveringen, følger Peek tempoet til transportøren som leverer pakken. Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Peek kan varsle deg ved hver skanning, ved viktige steg eller bare på leveringsdagen. Det kan ikke kontakte PostNL eller butikken for deg.

## Spørsmål om PostNL sporing

### Hvor er PostNL-pakken min?

Den siste skanningen viser stadiet den er på og landet den er i. Når en skanning viser landet ditt, prøv det samme nummeret på ditt nasjonale postvesens nettsted: det har vanligvis de mer detaljerte lokale skanningene.

### Hva betyr «The shipment barcode was incorrect»?

postnl.post tar ikke imot den strekkoden. Det er vanligvis en 13-tegns 3S-strekkode, PostNLs Parcel EU-format. Spør butikken om leveringspartnerens nummer og spor det hos partneren.

### Hvem leverer PostNL-pakker i USA eller Storbritannia?

Vanligvis det nasjonale postvesenet. Spring GDS, PostNLs internasjonale avdeling, sier at en pakke som kommer inn i landet ditt ofte overleveres til den lokale posttjenesten, som USPS eller Royal Mail. Når en skanning viser landet ditt, prøv det samme NL-nummeret på det postvesenets nettsted.

:::sources
- [PostNL: International Tracking](https://postnl.post/) – 150 numre, fremdriftslinje, skanningsformuleringer, svarene «not found» og «incorrect», destinasjon, kontakt nettbutikken din
- [PostNL Developer: Barcode guidelines](https://developer.postnl.nl/docs/#/http/api-v2/api-s-v2/send-track/barcode/guidelines) – 3S-strekkoder på 13 eller 15 tegn, bokstavkundekode, S10-område NL
- [PostNL Developer: Product codes International](https://developer.postnl.nl/docs/#/http/api-v2/reference-data/product-codes-international) – Parcel EU 13-tegns 3S og destinasjoner, partnerstrekkode, Parcel Non-EU C og CW, LA/LW, RI/RF, UL, USA-tillegg for fortolling og forhåndsbetalt toll
- [Spring GDS: We are Spring GDS](https://www.spring-gds.com/about-us/) – del av PostNL-gruppen, grenseoverskridende e-handel
- [Spring GDS: Track and Trace](https://www.spring-gds.com/track/) – lokal posttjeneste, lokal partner, nummerformat, første skanning, transitt- og tollpauser, levert ikke mottatt, krav, returer, omleveringer, ingen forbrukerkontakt
- [Spring GDS: Contact us](https://www.spring-gds.com/contact-us/) – sporingsspørsmål går til nettbutikken
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – avsender etterlyser gjennom sitt postvesen
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – en avsender utenfor USA går gjennom sitt eget postvesen
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – nummerering delt mellom postvesener, kontrollsiffer
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hva Peek leser og viser
:::
