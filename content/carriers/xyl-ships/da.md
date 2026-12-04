---
title: XYL-Ships sporing: NUDE- og XLWL-numre og statusser
description: Spor en XYL-Ships-pakke (FXYL) fra Kina: NUDE- og XLWL-nummerformater, hvad transit- og leveringsstatusser betyder, stille pauser og hvem du spørger.
slug: xyl-ships-spor-pakke
published: 2026-12-01
updated: 2026-12-01
---

XYL-Ships (XYL-ships International Logistics, også set som FXYL) er en kinesisk grænseoverskridende logistikudbyder med kvalifikationer som luftfragtsalgsagent anerkendt af Civil Aviation Administration of China (CAAC) og IATA. Ud over kommerciel luft-, sø-, jernbane- og vejfragt flytter selskabet grænseoverskridende enkeltstående e-handelssmåpakker fra Kina til internationale destinationer og overdrager dem til lokale post- eller kurerpartnere til endelig levering. Du kan slå en pakke op via punktet "Track Order" på [xylships.com](https://xylships.com/), eller indsætte dit sporingsnummer i feltet ovenfor.

## XYL-Ships-sporingsnumre: NUDE- og XLWL-formater

Tjek din netbutiks forsendelsesmail eller ordrehistoriksiden for at finde sporingsnummeret. Småpakker fra XYL-Ships har typisk en alfanumerisk kode på 16 eller 17 tegn, der begynder med `NUDE`, `XLWL` eller `FXLP` og slutter med `EX`, `EXP` eller `DH`:

| Format (opdigtet) | Hvad det er |
| --- | --- |
| `NUDE4829173640EX` | `NUDE`, 10 cifre og `EX`. |
| `XLWL4829173640EX` | `XLWL`, 10 cifre og `EX`. |
| `XLWL4829173640EXP` | `XLWL`, 10 cifre og `EXP`. |
| `FXLP4829173640DH` | `FXLP`, 10 cifre og `DH`. |

Fordi disse koder er særegne for XYL-Ships, støder de ikke sammen med nationale poststregkoder. Hvis butikken i stedet gav dig en international S10-kode fra posten (to bogstaver, ni cifre og to landebogstaver som `CN`) eller en kurerspecifik kode, så se [sporingsnummerformater](guide:tracking-number-formats) for at se, hvilken transportør den tilhører.

## Hvad XYL-Ships-sporingsstatusser betyder

XYL-Ships offentliggør sine sporingsmilepæle på engelsk og følger pakken fra afgangssorteringen i Kina gennem hovedtransporten og ind til destinationslandets lokale distributionspartner:

| XYL-Ships siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Shipment inbound in sorting center` | XYL-Ships har modtaget og scannet pakken på sit afgangssorteringscenter. | "In transit" |
| `Departed from sorting center`, `Arrived at sorting warehouse`, `Leaving warehouse` | Bevæger sig gennem afgangssorteringslagre før overdragelse til hovedtransport. | "In transit" |
| `Hand over to transportation company`, `Departed from origin transportation center`, `Arrived at destination transportation center` | Overdraget til den internationale hovedtransportør, afsendt fra Kina og ankommet til destinationslandets modtagecenter. | "In transit" |
| `Package in transit. Flight containing package has departed.`, `Package in transit. Flight containing package has arrived.` | Flyet med pakken er lettet og derefter landet, før toldbehandlingen. | "In transit" |
| `Arrival at the entry customs checkpoint`, `Initiated customs clearance at destination country.` | Ved grænsetolden i destinationslandet; importfortoldningen er i gang. | "At customs" |
| `Detained by customs officials`, `The package is currently under inspection at locally ,awaiting release` | Tolden tilbageholder eller undersøger pakken og har endnu ikke frigivet den (den første linje gentages hver dag, pakken forbliver tilbageholdt). | "At customs" |
| `Customs clearance delayed: … in duties pending payment` | Tolden tilbageholder pakken, indtil den told, linjen angiver (et beløb og dets valuta), er betalt. | "At customs" |
| `Arriving at the local sorting warehouse` | På sorteringslageret i destinationslandet, efter importfortoldningen. | "In transit" |
| `Released and the package is being transferred`, `Package is being transferred locally` | Frigivet i destinationslandet og på vej ind i lokal indenrigstransport. | "In transit" |
| `Transfer again, send to the transportation partner department`, `Arrival at transportation partner department, waiting for processing`, `Leaving transportation partner department, sent to the transit hub` | Overført til den lokale leveringspartners behandlingsafdeling og sendt videre mod dens transithub. | "In transit" |
| `Arriving at the transit hub, waiting for distribution`, `Leave the transit hub, transport to the destination city`, `Arriving at the destination city, about to distribute to the post office` | Sorteret på den regionale transithub og transporteret til din destinationsby til lokal overdragelse. | "In transit" |
| `The courier has received this parcel for delivery and will set a delivery time shortly` | Den lokale leveringskurer har pakken, men leveringsruten er endnu ikke startet. | "In transit" |
| `Parcel currently being delivered` | Ude på den lokale kurers leveringsrute i dag. | "Out for delivery" |
| `Delivered` | Registreret som leveret på din destination. | "Delivered" |

Læg mærke til to let misforståelige linjer tæt på slutningen af forløbet. `Arriving at the destination city, about to distribute to the post office` betyder, at pakken overdrages til det lokale post- eller partnernetværk, ikke at den ligger klar til, at du kan hente den ved skranken på et posthus. På samme måde bliver `The courier has received this parcel for delivery and will set a delivery time shortly` stående som "In transit", fordi ingen leveringsrute er startet endnu — vent på `Parcel currently being delivered` for at forvente levering den dag.

## Sådan fungerer grænseoverskridende levering med XYL-Ships

På [xylships.com](https://xylships.com/) præsenterer XYL-Ships kommerciel luftfragt (herunder indenrigs 6-timers og 12-timers premiumluftfragt samt FBA dør-til-dør-konsolidering), søcontainerkonsolidering, jernbane- og vejtransport samt grænseoverskridende håndtering af enkeltstående e-handelssmåpakker — med henvisning til en kundecase for enkeltstående småpakker med 99% fuldførelse inden for 20 dage.

**Lokal slutlevering.** Som XYL-Ships' egne sporingslinjer viser, overføres en pakke, så snart den når destinationslandet, til en lokal transportpartner eller et postvæsen til endelig levering.

**Leveringsregler og manglende detaljer.** `xylships.com` offentliggør ikke antal leveringsforsøg til modtagere, pakkeboksregler, opbevaringsfrister, transportgarantier eller reklamationsfrister. Når pakken er kommet ind i dit land, afhænger de faktiske dørleveringsprocedurer (aflevering hos nabo, sikkert sted eller opbevaringsdage ved afhentningsseddel) af den lokale post- eller kurerpartner, som gennemfører leveringen.

**Importtold og toldbehandling.** Fordi forsendelser fra XYL-Ships stammer fra Kina, er pakker, der kommer ind i EU, Storbritannien, USA eller andre regioner, underlagt dit lands regler for importmoms og told. For forsendelser, der kommer ind i EU, skal du huske, at der gælder en toldafgift på €3 pr. varetype på pakker op til €150 samt et EU-håndteringsgebyr på €2 pr. varetype uanset værdi. Se [pakker tilbageholdt i tolden](guide:customs) for, hvordan toldkontrol i destinationslandet påvirker leveringen.

## XYL-Ships-pakke sidder fast, står stille eller er ikke modtaget

Når du har købt en vare i en netbutik sendt med XYL-Ships, er sælgeren din aftalepart og primære kontakt ved forsinkelser, refusioner eller erstatningsordrer.

**Lang stilhed under transit.** Pauser på flere dage er almindelige mellem `Departed from origin transportation center` og `Arrived at destination transportation center`, mens pakker venter på fly, toldbehandling og modtagescanninger i destinationslandet. Se [hvorfor sporing holder op med at opdatere](guide:tracking-not-updating).

**Intet lokalt sporingsnummer i Peek.** Peek følger pakken gennem den lokale partner under dit `NUDE`- eller `XLWL`-nummer og viser ingen særskilt lokal reference. Hvis en levering mislykkes, og du har brug for den lokale partners navn eller nummer, så spørg sælgeren.

**Markeret `Delivered`, men ingen steder at finde.** Tjek først postkasse, indgangsparti, bygningens reception og naboer. Hvis den stadig ikke dukker op, skal du straks give sælgeren besked og bede om leveringsbevis. Se [leveret men ikke modtaget](guide:delivered-not-received).

**Beskadiget, bortkommet eller returneret.** Gem billeder af beskadiget emballage, og kontakt butikken med det samme, eller åbn en køberbeskyttelsessag hos betalingsudbyderen eller markedspladsen, før din ordrefrist udløber. Se [beskadiget pakke](guide:damaged-parcel), [bortkommet pakke](guide:lost-parcel) og [returneret til afsender](guide:returned-to-sender).

## Kontakt til XYL-Ships (og hvorfor du bør spørge sælgeren først)

`xylships.com` er en erhvervsside for spedition med minimale oplysninger om forbrugerhjælp:

- **E-mail:** `fzxyl9527@163.com` (den eneste kontakt oplyst i sidefoden på [xylships.com](https://xylships.com/)).
- **Telefon, gadeadresse og reklamationsportal:** intet offentliggjort på `xylships.com`.

Da XYL-Ships samarbejder med erhvervsafsendere frem for private detailmodtagere, bør du først kontakte netbutikken eller markedspladsen ved manglende pakker, adressefejl eller refusioner — forhandleren har direkte adgang til sin fragtkonto og sine køberbeskyttelsesprocedurer.

> Behandl uventede sms'er eller e-mails, der beder dig klikke på et betalingslink for at "låse op" eller "ombooke" en XYL-Ships-pakke, med mistænksomhed. Bekræft enhver ægte toldbetaling direkte hos dit lands postvæsen eller toldmyndighed, aldrig via en ubekræftet tekstbesked. Se [svindel-sms'er om levering](guide:delivery-scam-texts).

## Spor en XYL-Ships-pakke med Peek

[Peek](/) genkender automatisk sporingsnumre i formaterne `NUDE` (`NUDE` + 10 cifre + `EX`), `XLWL` (`XLWL` + 10 cifre + `EX` eller `EXP`) og `FXLP` (`FXLP` + 10 cifre + `DH`) som XYL-Ships med høj sikkerhed. Fordi XYL-Ships ikke bruger transportørspecifikke sporings-URL'er i Peek, skal du indsætte selve sporingsnummeret i stedet for et link; hvis du nogensinde får brug for at vælge transportøren manuelt, trykker du på "Change" ved tilføjelse eller "Change carrier" på pakkeskærmen og vælger XYL-Ships (søgning på "FXYL" finder den også).

Peek læser XYL-Ships' JSON-sporingsfeed direkte og viser stadiet ("In transit", "At customs", "Out for delivery" eller "Delivered"), XYL-Ships' engelske scanningsbeskrivelser, scanningsstedet når feedet indeholder et, og tidsstempler med udtrykkelige tidszoneforskydninger (vist i din enheds tidszone). Peek udelader afsenderens adressefelter samt interne kundereferencer. Den viser ingen forventet dato, vægt, lokalt transportørnummer eller leveringsfoto. Mens pakken er undervejs, kan modtagerens by afslutte ruten på dit eget kort; delte links viser ikke byen.

Mens du har pakken åben i Peek, eller på leveringsdagen med notifikationer slået til, tjekker Peek op til hvert 10. minut; den dag XYL-Ships viser `Parcel currently being delivered`, hvert 2. minut fra kl. 6.00 efter uret i XYL-Ships' nyeste scanning, så længe XYL-Ships' egen sporingstjeneste svarer. Ellers tjekker Peek hver time. Efter 12 timer med kun "Label created" eller "Received by carrier", eller to dage uden nyt, tjekker den hver time, og hver 6. time efter syv dage på "Label created". Når XYL-Ships' sporingstjeneste ikke svarer, og Peek følger pakken via sporingstjenester alene, tjekker den hver time, hver 3. time efter en stille dag og op til hvert 15. minut på udbringningsdagen, mens du har den åben eller har notifikationer slået til. Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering.

Når den nyeste scanning er fire dage gammel, og pakken stadig står på "Label created", "Received by carrier" eller "In transit", markerer Peek den med den scannings dag, såsom "No tracking update since Mon 12 Oct". Pakkens side siger da "Parcels often go quiet on long flights, at customs or over a weekend.". Efter tre uger uden ny scanning siger den "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.". En forsendelse, der stadig står på "Label created", får ingen af de to beskeder: Peek skriver "The sender hasn’t handed it to XYL-Ships yet."

Du kan vælge notifikationsindstillinger for "Every scan", "Important steps" eller "Delivery only". Peek overvåger kun sporingen og kan ikke oplyse den lokale transportør eller kontakte XYL-Ships på dine vegne.

## Spørgsmål om XYL-Ships-sporing

### Hvad er XYL-Ships (FXYL)?

XYL-Ships International Logistics er en kinesisk speditør og grænseoverskridende e-handelstransportør med CAAC- og IATA-luftagentkvalifikationer. Forhandlere bruger den til at sende småpakker ud af Kina, før de overdrages til lokale transportører i dit land.

### Hvad betyder sporingsnumrene `NUDE...EX` og `XLWL...EX`?

Begge præfikser er sporingsformater fra XYL-Ships: `NUDE` eller `XLWL` efterfulgt af 10 cifre og `EX` (eller `EXP` på visse `XLWL`-pakker). Indsæt hele koden i Peek eller i feltet Track Order på [xylships.com](https://xylships.com/).

### Hvorfor står der `about to distribute to the post office` i min XYL-Ships-sporing?

Det betyder, at pakken er ankommet til din destinationsby og er ved at blive overdraget til den lokale post- eller leveringspartner til levering det sidste stykke. Vent på `Parcel currently being delivered`, før du forventer levering den dag.

### Hvem leverer XYL-Ships-pakker i mit land?

XYL-Ships overdrager pakker til en lokal transportpartner eller posttjeneste efter modtagelse i destinationslandet, og sporingslinjerne navngiver ikke den lokale transportør; Peek viser intet andet sporingsnummer. Hvis leveringen mislykkes, så spørg sælgeren om den lokale transportørs oplysninger.

:::sources
- [XYL-Ships International Logistics](https://xylships.com/) – CAAC- og IATA-kvalifikationer som luftfragtsalgsagent, luft-, sø-, jernbane-, vej- og grænseoverskridende enkeltpakketjenester, Track Order-opslag og kontakt-e-mail `fzxyl9527@163.com`
- [Universal Parcel Scraper: xyl-ships](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xyl-ships) – registrering af formaterne `NUDE`, `XLWL` og `FXLP`, FXYL-alias, JSON-sporing, kortlægning af engelske statusser, udeladte felter og opdateringsfrekvens
:::
