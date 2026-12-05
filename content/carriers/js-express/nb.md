---
title: JS Express sporing: JSE…YQ-numre, skanninger og levering
description: Spor en JS Express-pakke (急速国际) fra Kina: hvordan et JSE…YQ-nummer ser ut, hva skanningene betyr og hvem som leverer i USA, Canada og Europa.
slug: js-express-sporing
published: 2026-11-29
updated: 2026-11-29
---

JS Express (急速国际, også JS EXP) er et kinesisk logistikkselskap for grenseoverskridende nettbutikker, drevet av 急创速供应链管理（苏州）有限公司 i Suzhou. Hvis en butikk sendte bestillingen din med JS Express, begynner nummeret med JSE og slutter med YQ: lim det inn i feltet ovenfor. JS Express frakter pakken ut av Kina, og et budfirma i landet ditt leverer den: historikken viser USPS, GOFO eller SpeedX i USA, Straightship i Canada, Yodel i Storbritannia, DHL, iMile eller J&T Express i Tyskland, Colissimo i Frankrike og CTT Express i Spania, samt FedEx på enkelte linjer.

## JS Express sporingsnummer: slik ser det ut

JS Express sine fraktbrev består av JSE, to bokstaver, ti sifre og YQ, til sammen 17 tegn. Med oppdiktede sifre:

| Nummer | Hva det er |
| --- | --- |
| `JSEAA0000000000YQ` | JSE, to bokstaver, ti sifre og YQ: et JS Express-fraktbrev. |
| `JSEAA000000000YQ` | Bare ni sifre: ikke JS Express sitt format. Sjekk om et siffer mangler. |
| `JXCAA0000000000YQ` | Slutter også på YQ, men åpner med JXC: et [Juxi Express](carrier:juxi-express)-nummer. |

Andre kinesiske speditører bruker samme oppsett med egne bokstaver foran: FEI for 17FEIA, WNB for WanbExpress, SFC for SFC, CJP for CJ Packet. JSE kjennetegner JS Express. Mellomrom og små bokstaver spiller ingen rolle i Peek. Det leser et null skrevet som den andre av de to bokstavene som en O, og en O blant de ti sifrene som et null. JS Express sin sporing krever hele nummeret: en del av det finner ingenting.

**Hvor du finner det.** Butikken oppgir nummeret i sendingsbekreftelsen eller på ordresiden din. JS Express opplyser at de samarbeider tett med Amazon, Walmart, Shopify, eBay, AliExpress, Wish og Shopee. Finner du det ikke, se [hvordan finne sporingsnummeret ditt](guide:find-tracking-number).

**Ingen lenke å dele.** JS Express sine sporingssider tar imot nummeret i et skjema, så ingen lenke åpner én enkelt pakke: kopier nummeret. Den engelske siden, «Express Query», svarer med én gang; den kinesiske ber om en bildekode (验证码) først.

## JS Express sporingsstatuser forklart

JS Express sin side lister hver skanning med tidspunkt, sted i 【parenteser】 og tekst, nyeste først, med «Latest» øverst. Tekstene er hovedsakelig på engelsk. I rekkefølgen en pakke får dem:

| JS Express sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Electronic notification of order creation received.` | Butikken har sendt ordredetaljene til JS Express. JS Express har ikke pakken ennå. | «Label created» |
| `PRE-ADVICE` | En partner har pakkens detaljer før JS Express sitt lager har pakken. | Stadiet pakken allerede hadde |
| `Item has been collected` | JS Express sitt lager i Kina har pakken: første virkelige skanning. | «Received by carrier» |
| `Item inbound in sorting center.`, `Item outbound in sorting center.` | Sortert hos JS Express i Kina. | «In transit» |
| `Domestic allocation has begun`, `Under domestic allocation` | Fortsatt på JS Express sitt lager i Kina, etter sortering og før avgang. | «In transit» |
| `Waybill Generated for` | Budfirmaet i landet ditt har opprettet sitt fraktbrev mens JS Express sitt lager i Kina fortsatt har pakken. | «Label created», eller stadiet pakken allerede hadde, vanligvis «In transit» |
| `Arrive at transit center` | Ved JS Express sitt transittsenter i Kina, mellom sortering og avreise. | «In transit» |
| `Item departed from origin.`, `Arrive at international airport to abroad` | På vei ut, deretter på flyplassen i Kina. | «In transit» |
| `Arrived at export center`, `Exports Center Sorting and Packing`, `Arrived at Origin Port` | På noen linjer mellom de to over: et eksportsenter i Kina sorterer og pakker pakken, deretter når den utreisehavnen i Kina. | «In transit» |
| `Shipment arrived at facility and measured.`, `Depart from facility to service provider.` | Et anlegg i Kina veier og måler pakken, og sender den videre til linjen som flyr den. | «In transit» |
| `Start on-site transportation and shipment` | På flyplassen i Kina etter ankomst dit: håndteringen på stedet har startet før Kinas eksporttoll slipper pakken. | «In transit» |
| `Released From Export Customs` | Kinas eksporttoll er ferdig. Ikke landet ditt sin toll. | «In transit» |
| `DEPART ORIGIN AIRPORT`, `Departure from the original airport`, `Item Flight departure`, `Initial landing`, `Connecting flights flight takeoff` | Flyet har lettet, noen ganger med mellomlanding og videre fly. | «In transit» |
| `ARRIVED AT DESTINATION AIRPORT`, `Arrival to the destination airport`, `Item Flight landing`, `NOA-Notification of arrival from GHA` | Landet i landet ditt. NOA er flyplassens bakkehåndterer som melder ankomsten. | «In transit» |
| `The customs clearance agent is queuing up to pick up the goods` | Fortollingsagenten i landet ditt står i kø ved flyplassens godsterminal for å hente sendingen: verken agenten eller tollen har den ennå. | «In transit» |
| `The customs clearance agent has picked up the goods` | Agenten har hentet sendingen fra godsterminalen til importfortolling. | «At customs» |
| `The goods have been picked up abroad` | Agenten i landet ditt har hentet sendingen fra flyplassen. Ikke en ny henting fra selgeren. | «In transit» |
| `Customs clearance agent received the shipment in destnation country.` | Tollagenten i landet ditt har mottatt sendingen til importfortolling etter flyreisen. «destnation» er JS Express sin egen stavemåte. | «At customs» |
| `Inbound to customs temporary warehouse` | På et tollager i påvente av importfortolling. | «At customs» |
| `Released From Import Customs`, `Released from customs: customs cleared.` | Tollen i landet ditt har sluppet den gjennom. | «In transit» |
| `Depart from the destination distribution center.` | Et distribusjonssenter i landet ditt sender pakken videre etter tollen. | «In transit» |
| `In transit, it's progressing through post network` | Posten i landet ditt frakter pakken videre gjennom sitt nettverk før noen leveringsrute. | «In transit» |
| `collection by overseas warehouse` | JS Express sitt lager i landet ditt har tatt imot pakken etter tollen. | «In transit» |
| `Load cargo overseas`, `Vehicles depart from` | Det lageret laster pakken for budfirmaet, deretter kjører bilen fra stedet som vises ved skanningen. | «In transit» |
| `Delivery to local courier`, `Last Mile Delivery` | Overlevert til budfirmaet som leverer i landet ditt, før dets første skanning. Ikke levert til deg ennå. | «In transit» |
| `Delivery in progress` | På enkelte ruter: transportøren i landet ditt har pakken etter at den nådde stasjonen, og før selve utkjøringen. Til tross for ordlyden ikke ute til levering ennå. | «In transit» |
| `到达待取` | JS Express sin egen status på kinesisk: ankommet, klar til henting. Stedet angis bare som landet. | «Ready for pickup» |
| `The delivery address is incorrect. Please ask the recipient to contact their local area?` | JS Express sin egen melding etter mislykket levering: adressen er uklar eller feil. Den ber deg kontakte lokalkontoret, hvis telefonnummer JS Express-siden viser; Peek utelater telefonnumre. | «Needs attention» |

**Budfirmaets skanninger.** Etter `Delivery to local courier` fortsetter historikken med budfirmaets ord. I USA, USPS: `Accepted at USPS Origin Facility` eller `Accepted at USPS Facility` (første skanning, ikke en ny forsendelse), `Out for Delivery`, `Delivered, Front Door/Porch`. SpeedX sine kommer uten navnet: `Processing at Transit Facility`, `In transit to destination facility`, `Arrival at Destination Facility` og `Processing at Designated Facility`, alle «In transit». En annen amerikansk partners skanninger kommer også uten navn: `Arrived at Origin Hub` (første knutepunkt ved ankomstflyplassen), `Departed Destination Hub` og `Arrived At Warehouse` (siste-mil-lageret før utkjøringen), alle «In transit». I Canada, Straightships `Package is received at a Straightship station`, deretter `Package will be delivered before 9:00pm`, sjåførens rute den dagen («Out for delivery»: levering eller forsøk følger), og `Delivered` med byen i parentes. I Tyskland, DHLs, på engelsk og iblant med punktum til slutt: `The instruction data for this shipment have been provided by the sender to DHL electronically`, dens registrering av pakkedataene («Label created», eller «In transit» hvis en skanning kom før), deretter `The shipment is in transit to DHL` («In transit»); en liten pakke kan også få `Die Sendung wurde im Briefzentrum bearbeitet.` på tysk fra et DHL-brevsenter («In transit»). iMiles sjåfør kan avslutte en rute med `Route not completed` («Delivery attempted»). J&T Express Germanys kommer på tysk med stedene inne i 【】-parenteser: `【】【】Ihr Sendung wurde abgeholt.` er første skanning når det tar over pakken etter fly og toll; `【】Die Sendung hat【】verlassen. Weiterversand nach【】` (forlot ett sted for neste) og `【】Die Sendung ist bei【】 angekommen.` (ved et knutepunkt eller leveringsdepotet før utkjøringen) følger, alle «In transit». Der FedEx leverer, er `Shipment information sent to FedEx` etiketten, skrevet før JS Express sitt lager har pakken («Label created»); `Arrived at FedEx location`, `Left FedEx origin facility` og `On the way` følger («In transit»). I Ungarn følger budfirmaets `Arrived to HU HUB`, `Linehaul Transit` (transporten fra knutepunktet til et sorteringssenter) og `Shipment arrived to sorting centre / Shipment in the sorting centre`, alle «In transit». I Spania betyr CTT Express sin `Enviado` på spansk at pakken er sendt videre etter mottak og før utkjøringen («In transit»).

**Et budfirma uten navn.** På enkelte linjer videreformidler JS Express skanninger med store bokstaver fra et leverende budfirma uten å oppgi selskapet eller landet. `SHIPMENT RECEIVED`, `PROCESSED AT HUB` og `SHIPMENT PROCESSED` er budfirmaets knutepunkt som tar imot pakken, og `DEPARTED FROM DEPOT` at den forlater det mot leveringsdepotet, alle «In transit». `RECEIVED AT LOCAL DEPOT` er det depotet før hver rute og igjen etter en mislykket rute: budfirmaets eget depot, ikke et hentested, så Peek beholder statusen fra linjen før. `DELIVERY ATTEMPTED: 1ST DELIVERY ATTEMPT`, `DELIVERY ATTEMPTED: 2ND DELIVERY ATTEMPT` og `DELIVERY ATTEMPTED: 3RD DELIVERY ATTEMPT` er mislykkede leveringer («Delivery attempted»). Ved den tredje ber budfirmaet deg avtale levering; `SHIPMENT REDIRECTED: ON CONSIGNEE'S REQUEST` betyr da at pakken er på vei til leveringen du avtalte («In transit»). `DELIVERY EXCEPTION` er et problem ved budfirmaets knutepunkt før utkjøring, og `DELIVERY EXCEPTION, WAIT FOR INFORMATION CONFIRMATION`, etter `ARRIVE AT THE WAREHOUSE` («In transit»), betyr at budfirmaet holder pakken til opplysningene er bekreftet: Peek viser begge som «Needs attention». Hvis Peek ikke viser noe budnummer, spør selgeren hvem som leverer og hva budfirmaet trenger.

**Linjer som ikke er skanninger.** `SHIPPING INFORMATION RECEIVED`, `SHIPMENT CREATED`, `Data Received`, USPS sin `Shipping Label Created, USPS Awaiting Item`, `Package information is created in the system` og, ved et europeisk knutepunkt, `Shipment Data Uploaded` deretter `Processed` er en partners registrering av pakkedataene, noen ganger dager før det har pakken. `Consignee Contacted`, skrevet i det øyeblikket budfirmaet registrerer en mislykket levering, er dets anrop eller melding til deg: det endrer heller ikke statusen.

**Tidspunkter ute av rekkefølge.** Klokkeslettene mangler tidssone og blander klokker: Beijing-tid i Kina, lokal tid på flyplasser og hos de fleste budfirmaer, og UTC for Straightship, timer foran Canadas klokker. Følg rekkefølgen på radene, ikke tidene. I Peek viser J&T Express Germanys tyske rader klokkeslettene som J&T Express Germanys egen sporing gir.

## Hvem leverer JS Express-pakker

**USA.** JS Express sin historikk viser [USPS](carrier:usps) som leverandør med USPS-skanninger helt til levering, eller [GOFO](carrier:gofo) med GOFO-skanninger fra sorteringssenteret til utkjøringen, eller [SpeedX](carrier:speedx), hvis skanninger ikke nevner navnet. Når USPS først har pakken, tar USPS imot en Missing Mail-etterlysning fra avsender eller mottaker, fra 7 dager etter innlevering.

**Canada.** [Straightship](carrier:straightship), et kanadisk budfirma, leverer enkelte JS Express-pakker; dets skanninger vises i JS Express sin historikk.

**Tyskland, Frankrike og Spania.** JS Express sin Europalinje dekker land som Storbritannia, Frankrike, Tyskland, Italia, Spania, Sveits og Danmark, men ikke enkelte avsidesliggende postnumre. For Tyskland nevner JS Express DPD og andre budfirmaer for sluttleveringen og sier at over 98 % av pakkene leveres innen 8 virkedager; historikken der har vist skanninger fra [DHL Paket](carrier:dhl), [iMile](carrier:imile) fra et tysk senter og [J&T Express Germany](carrier:j-and-t-de) på tysk. I Frankrike har den vist [Colissimos](carrier:la-poste) på fransk, og i Spania [CTT Express](carrier:ctt-express) sine.

**Storbritannia, Irland, Australia og andre land.** På enkelte linjer viser historikken skanninger fra [FedEx](carrier:fedex). I Storbritannia viser JS Express sin historikk Yodels skanninger; to av dem, `DESPATCHED AND ON ROUTE TO YODEL` og `PARCEL PICKED UP`, kommer mens pakken fortsatt ligger på JS Express sitt lager i Kina. For Australia nevner JS Express Australia Post og Fastway, nå [Aramex Australia](carrier:aramex-au), under 4 kg, og DPEX over. JS Express sin post kan inneholde det lokale budfirmaets nummer men ikke navnet, og JS Express-siden viser ingen av delene. Peek oppgir budfirmaet når nummeret passer til én transportør i landet ditt, og spør landets post om et [postsendingsnummer](guide:tracking-number-formats) (to bokstaver, ni sifre, to bokstaver); mer nedenfor. Hvis Peek ikke nevner noe budfirma, spør selgeren hvem som leverer.

Leveringsforsøk, hentelapper og hentesteder følger det lokale budfirmaets regler: JS Express publiserer ingen. En `到达待取`-rad oppgir bare landet, så sjekk budfirmaets sporing eller spør selgeren hvor pakken venter.

## JS Express-pakke kommer ikke frem eller sporingen står stille

**«未获取到任何数据,请提供有效单号!»** JS Express sin engelske side svarer dette på kinesisk for et nummer den ikke kjenner: «ingen data funnet, oppgi et gyldig fraktbrevnummer». `No track data for now!` betyr ingen skanninger ennå. Peek viser «Waiting for JS Express» for begge og fortsetter å sjekke. Hvis JS Express fortsatt ikke kjenner nummeret to dager senere og ingenting annet har svart på det, viser Peek «After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.» Sjekk nummeret tegn for tegn; hvis ingenting kommer etter noen dager, spør selgeren om pakken er sendt.

**Står fast på `Electronic notification of order creation received.`** JS Express har ikke hentet pakken ennå. Spør butikken når den ble levert inn.

**Står fast på `Inbound to customs temporary warehouse`.** Den venter på tollen i landet ditt. På noen ruter står det `Start Custom clearance Process` og så `customs clearance completed`; et tidligere `Under customs clearance, please wait patiently.` er Kinas eksporttoll på avgangsflyplassen, så Peek viser «In transit» for den. JS Express selger sin Europalinje og sin standardlinje til USA med betalt toll (DDP): det krever inn importavgiftene fra butikken på forhånd, så på disse linjene skal du ikke bli bedt om å betale dem. Hvis et budfirma ber om betaling, sjekk med selgeren før du betaler. I EU gjelder siden 1. november 2026 et håndteringsgebyr på €2 per varetype; selgeren eller leveringsselskapet betaler det og kan velte det over på deg. Se [pakker holdt i tollen](guide:customs); hvis pakken ligger der i dagevis, si fra til selgeren. Mer i [hvorfor sporing slutter å oppdatere](guide:tracking-not-updating) og [sporing av pakke fra Kina](guide:tracking-from-china).

**Ingenting etter `Delivery to local courier`.** Det lokale budfirmaet har pakken. Hvis Peek viser budfirmaets nummer, slå det opp hos dets egen sporing; ellers spør selgeren hvem som leverer.

**Levert, men ingenting kom.** Spør det lokale budfirmaet først (USPS i USA), deretter selgeren. På sin USA-linje hjelper JS Express med å sjekke en levering som budfirmaet viser men du ikke fikk, og utbetaler ingen erstatning for den, så selgerens egne vilkår avgjør. Se [levert men ikke mottatt](guide:delivered-not-received).

**Mistet, skadet eller returnert.** Selgeren er JS Express sin kunde. Etter JS Express sine vilkår må kunden reklamere skriftlig innen 30 dager etter at JS Express mottok pakken, og kreve erstatning for forsikrede pakker gjennom egen konto. Be derfor butikken eller markedsplassen om refusjon eller ny pakke uten å vente. En pakke som ikke kan leveres (ingen hjemme, nektet, feil adresse, toll) sendes tilbake mot gebyr hvis avsender ber om det, eller destrueres; på USA-linjen sender JS Express verken returnerte pakker tilbake til Kina eller ut på nytt. På enkelte ruter betyr `Refused` og deretter `Returned` at pakken ble nektet ved levering og er tilbake på budfirmaets sorteringssenter, ikke hos selgeren ennå: Peek viser «Needs attention». Se [mistede pakker](guide:lost-parcel) og [returnert til avsender](guide:returned-to-sender).

## JS Express kontaktnummer og kundeservice

Slik det ble lest 30. oktober 2026, viser JS Express sin kinesiske kontaktside følgende. Den engelske kontaktsiden er eldre og oppgir fortsatt andre numre og adresser.

- **Telefonlinje**: 400-0353-518, et kinesisk servicenummer som også oppgis for internasjonale henvendelser. JS Express publiserer ingen åpningstider og opplyser ikke om det virker fra utlandet.
- **QQ og WeChat**: bedrifts-QQ 4000353518 og offisiell WeChat-konto js-express.
- **Klager**: et skjema på den engelske klagesiden samt den samme telefonlinjen.
- **Kontorer**: hovedkontor og lager i Suzhou, flere lagre rundt i Kina, samt nettverkskontorer i Hongkong og i Walnut, California. USA-kontorets eneste telefonnummer er den kinesiske linjen.

JS Express sine reklamasjoner går gjennom selgeren som bestilte pakken. For ordren din, spør selgeren; for selve leveringen, spør det lokale budfirmaet.

## Spor en JS Express-pakke med Peek

[Peek](/) kjenner igjen et JS Express-nummer på formen — JSE, to bokstaver, ti sifre og YQ, som ingen annen transportør i katalogen bruker — og spør JS Express sin sporing med det. Har du bare det lokale budfirmaets nummer, lim inn det i stedet: Peek følger over 5 500 transportører.

Peek viser historikken fra JS Express sin engelske side, hver skanning med sted, og mottakerlandet som den siden utelater. `到达待取` vises som «Arrived, awaiting collection». Telefonnumre fjernes; navnet på den som signerte beholdes. Peek utelater leveringsbilder og butikkens ordrenummer som JS Express sin post kan inneholde. Som forventet levering viser det dagen i JS Express sitt anslag; når pakken er ute til levering, inkludert Straightships `Package will be delivered before 9:00pm`, vises ingen dag siden «Out for delivery» allerede betyr i dag. Linjer som ikke er skanninger endrer ikke statusen.

Peek leser rader i Kina på Beijing-tid, Straightships på UTC og J&T Express Germanys tyske rader med tidsforskyvningen hver rad oppgir, regner ut de øvriges klokke ut fra sted eller destinasjon og viser alle i enhetens tidssone, nyeste først.

Når budfirmaets nummer passer til én transportør som virker i landet ditt, som en USPS-strekkode i USA eller et Straightship-nummer i Canada, viser Peek «Delivery with» den transportøren med nummeret og spør den også; et internasjonalt postsendingsnummer går til posten i landet ditt. Mens den transportøren bare har forhåndsmeldingen uten egen skanning, vises i stedet «Announced to …, not received yet». Når transportøren viser en skanning som er minst like ny som JS Express sin nyeste, følger Peek pakken der, viser begge numrene og beholder JS Express sine skanninger. Inntil da blir det hos JS Express, hvis historikk ofte også inneholder budfirmaets skanninger.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil hvert 2. minutt (hvert 5. når det må åpne JS Express sin sporing i nettleser) fra kl. 6 lokal tid den dagen pakken går ut til levering, mens JS Express sin egen sporing svarer; ellers hver time. Gjennom sporingstjenester er det hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt på leveringsdagen under samme betingelse. Når en annen transportør overtar leveringen, følger Peek tempoet til transportøren som leverer. Med SpeedX sitt nummer for en pakke til USA kan Peek følge den hos [SpeedX](carrier:speedx). Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Det kan varsle deg om hver skanning, bare viktige trinn (toll, problemer, «Ready for pickup», ute til levering, levering og retur) eller «Delivery only». Peek kan ikke kontakte JS Express eller selgeren for deg.

## Spørsmål om JS Express sporing

### Hva er JS Express (急速国际)?

Et kinesisk logistikkselskap for grenseoverskridende nettselgere, drevet av 急创速供应链管理（苏州）有限公司. Det opplyser at det startet i Hongkong i 2010 og åpnet basen i Suzhou i 2011.

### Hvor kan jeg spore en JS Express-pakke?

I feltet ovenfor, eller på JS Express sin engelske «Express Query»-side på js-exp.com. Den kinesiske siden ber om en bildekode først.

### Hva betyr 未获取到任何数据 på JS Express sporing?

«Ingen data funnet»: JS Express sin sporing kjenner ikke nummeret, på grunn av en skrivefeil eller fordi JS Express ikke har mottatt det ennå. Sjekk det med selgeren.

### Hvem leverer JS Express-pakker i mitt land?

Et budfirma i landet ditt. JS Express sin historikk viser USPS, GOFO eller SpeedX i USA, Straightship i Canada, Yodel i Storbritannia, DHL, iMile eller J&T Express i Tyskland, Colissimo i Frankrike og CTT Express i Spania, samt FedEx på enkelte linjer. Andre steder spør du selgeren hvilket selskap som leverer.

### Hvem kontakter jeg om en savnet JS Express-pakke?

Selgeren du bestilte fra: den bestilte pakken hos JS Express og fremmer reklamasjonen. JS Express sin linje, 400-0353-518, er et kinesisk nummer.

:::sources
- [JS Express: 急速国际 (home page)](https://www.js-exp.com/) – driftsselskap
- [JS Express: Introduction](https://www.js-exp.com/EN/index.php?page=6) – Hongkong 2010, Suzhou 2011, grenseoverskridende netthandel
- [JS Express: 企业介绍 (introduction)](https://www.js-exp.com/index.php?page=6) – Suzhou 2011, avdelinger, plattformer
- [JS Express: Express Query](https://www.js-exp.com/EN/index.php?page=19) – engelsk sporing, hva den viser, svarene
- [JS Express: 快件查询 (tracking)](https://www.js-exp.com/index.php?page=19) – bildekode
- [JS Express: Insurance Claims](https://www.js-exp.com/EN/index.php?page=29) – kundekrav, 30 dager, uleverbare pakker
- [JS Express: 投保理赔 (insurance claims)](https://www.js-exp.com/index.php?page=29) – 30 dager fra JS Express mottar pakken, krav fra kundens konto
- [JS Express: Complaint](https://www.js-exp.com/EN/index.php?page=32) – skjema, telefonlinje
- [JS Express: Contact Us](https://www.js-exp.com/EN/index.php?page=35) – telefonlinje, QQ, WeChat, eldre numre og adresser
- [JS Express: 联系我们 (contact us)](https://www.js-exp.com/index.php?page=35) – telefonlinje for internasjonale spørsmål, QQ, WeChat, kontorer
- [JS Express: 国际专线 (international lines)](https://www.js-exp.com/index.php?catid=13) – Tysklandslinje: DPD m.fl., over 98 % innen 8 virkedager; Australialinje: Australia Post, Fastway, DPEX
- [JS Express: 急速美国专线 (US line)](https://www.js-exp.com/index.php?aid=27) – betalt toll (DDP), returer sendes verken tilbake til Kina eller ut igjen, levert men ikke mottatt
- [JS Express: 急速欧洲专线 (Europe line)](https://www.js-exp.com/index.php?aid=35) – land, betalt toll (DDP), avsidesliggende postnumre
- [Aramex Australia: About Aramex Australia](https://www.aramex.com.au/why-aramex/about-us/) – Fastway ble Aramex Australia
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 per varetype fra 1. november 2026, betales av selgeren eller leveringsfirmaet, kan veltes over
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – avsendere eller mottakere, fra 7 dager
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformater, skanningsordlyder og stadier, klokker (J&T Express Germanys rader ved oppgitt tidsforskyvning siden 9. november), USPS, GOFO, SpeedX, Straightship, Yodel, DHL, iMile, J&T Express Germany, FedEx, Colissimo og CTT Express skanninger, navnløst budfirmas knutepunkt-, depot-, mislykket-levering-, omdirigerings- og avviksskanninger, navnløs USA-partners knutepunktskanninger, iMiles tyske sentre, nettleserreserve, toll, avvisninger og returer, budfirmaets nummer, hva Peek viser og hvordan det overleverer en pakke
:::
