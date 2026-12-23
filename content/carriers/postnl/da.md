---
title: PostNL sporing: numre, statusser og levering i udlandet
description: PostNL sporing uden for Holland: hvad NL- og 3S-numre betyder, hvad statusserne på postnl.post siger, hvem der leverer i dit land og hvem du spørger.
slug: postnl-sporing
published: 2026-12-03
updated: 2026-12-24
---

PostNL er det hollandske postvæsen. Det sender pakker og breve fra hollandske butikker til udlandet, og gennem Spring GDS, dets internationale afdeling, transporterer det pakker for netforhandlere over hele verden. Begge spores på PostNL's internationale side, [postnl.post](https://postnl.post/), eller i feltet ovenfor. I dit land leverer en lokal transportør, ofte det nationale postvæsen, pakken. Nummeret står i butikkens forsendelsesmail eller på din ordreside.

## PostNL sporingsnummer: hvordan det ser ud

PostNL bruger to slags stregkoder ifølge sin udviklerdokumentation. Med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `CW000000005NL` | To bogstaver, 9 cifre og derefter NL: PostNL's internationale postforsendelsesnummer. En start med C er en pakke til et land uden for EU, såsom Storbritannien, USA, Canada eller Australien. |
| `LA000000005NL` | L: en småpakke eller et brev med track & trace. `LW` er den samme tjeneste. |
| `RI000000005NL` | R: et rekommanderet brev. `RF` er den samme tjeneste. |
| `UL000000005NL` | U: en pakke uden sporing. Regn ikke med scanninger i dit land. |
| `3SABCD000000000` | 3S, en kundekode med bogstaver og derefter cifre, 15 tegn i alt: en PostNL-pakkestregkode. |
| `3SABCD0000000` | Den samme stregkode i sin 13-tegns form. PostNL bruger den til Parcel EU, dets pakketjeneste fra Holland til andre EU-lande såsom Irland. |

Det sidste af de ni cifre i et NL-nummer er et kontrolciffer, så ét forkert ciffer gør som regel nummeret ugyldigt.

postnl.post tager op til 150 numre ad gangen. Det besvarer NL-numre og 15-tegns 3S-stregkoder, men afviser 13-tegns koder med "The shipment barcode was incorrect.". For dem, for eksempel en Parcel EU-stregkode til Irland, spørg butikken om partnerens nummer. Når en butik booker en Parcel EU-etiket, giver PostNL den stregkoden for partneren i udlandet, som skal levere pakken, og den stregkode kan spores hos partneren. Den kan stadig ændre sig, mens pakken er i Holland.

## PostNL sporingsstatusser forklaret

postnl.post viser en statuslinje, `Pre-advised`, `Preparing`, `Departed`, `Transit`, `Arrived`, `Customs`, `Processing`, `Delivered`, med scanningerne under den på engelsk. De fleste scanninger nævner det land, de fandt sted i. De linjer, du vil møde, nogenlunde i rækkefølge:

| postnl.post siger | Hvad det betyder for dig |
| --- | --- |
| `Pre-advised`, `Preparing` | Afsenderen har booket forsendelsen og sendt data til PostNL. PostNL har måske ikke pakken endnu. |
| `Consignment received at the PostNL Acceptance Centre`, `The shipment is handed over in bulk final acceptance of the item to be confirmed` | PostNL har modtaget afsenderens parti; din egen pakkes scanning kan stadig mangle. |
| `The item is received by PostNL` | PostNL har scannet din pakke. Det kan komme flere dage efter linjen om modtagelsescentret. |
| `Departed`, `Transit` | På vej mellem lande, ofte med fly. |
| `Arrived` | Den har nået et land på sin rute, som regel dit. |
| `Customs` | Hos tolden i modtagerlandet. |
| `The item has arrived at the domestic sorting centre`, `The item is at the local sorting centre` | Sorteres i det land, der vises ved siden af scanningen. |
| `The item is at the local delivery office` | På det kontor, der skal levere den. |
| `The item is out for delivery` | På vej til dig. |
| `Driver is en route to the pickup location` | På vej til et afhentningssted, ikke til din dør. |
| `Pick-up point` | Venter på dig på et afhentningssted. |
| `Unsuccesfull`, `Undelivered` | Et leveringsforsøg mislykkedes. Stavemåden er PostNL's egen. |
| `Undeliverable item, has been returned to shipper` | Den er på vej tilbage til afsenderen. |
| `The item has been returned and arrived at PostNL` | Returen er nået frem til PostNL. |
| `Delivered` | Leveret. |

`The shipment barcode was not found.` betyder, at postnl.post ikke har noget under det nummer endnu, eller at et tegn er forkert. "Destination: unknown" på resultatsiden betyder, at ingen scanning endnu har nævnt destinationen. Hvis du giver Peek leveringspostnummeret for en 3S-stregkode eller et S10-nummer, såsom et NL-nummer, læser det også PostNL's egen sporing, hvis linjer er anderledes: for en pakke, PostNL leverer i udlandet, `Your parcel has crossed the border`, `Your parcel's at a sorting centre in the destination country`, `Your shipment is on its way to the recipient` (ude til levering) og `We missed you; we’ll try again` (en mislykket levering).

## Hvem leverer PostNL-pakker i dit land

PostNL eller Spring GDS transporterer pakken til dit land. Spring GDS siger, at det "håndterer den internationale strækning, mens en lokal partner håndterer den endelige levering", og at når pakken kommer ind i dit land, "bliver den ofte overdraget til din lokale posttjeneste (f.eks. USPS, Royal Mail, Correos)".

- **USA**: [USPS](carrier:usps). En forespørgsel om en forsendelse fra udlandet går gennem afsenderen, som arbejder sammen med sit eget postvæsen. For erhvervspakker til det amerikanske fastland og Puerto Rico underskriver butikken et tillæg, som lader PostNL toldbehandle og forudbetale importafgifterne for den.
- **Storbritannien**: [Royal Mail](carrier:royal-mail), et af de lokale postvæsener Spring GDS nævner.
- **Irland**: [An Post](carrier:an-post) for postforsendelser. En Parcel EU-stregkode går i stedet til PostNL's partner i Irland, som PostNL ikke navngiver.
- **Canada**: [Canada Post](carrier:canada-post). Hvis dets Track-værktøj ikke viser noget, beder Canada Post dig få afsenderen til at undersøge sagen gennem sit eget lands postvæsen.
- **Australien**: [Australia Post](carrier:australia-post).

Et NL-nummer følger UPU's S10-standard, nummereringen som postvæsener deler for forsendelser, de udveksler, så du kan prøve det på dit eget postvæsens side, når pakken er ankommet. En usporbar `UL`-pakke viser måske intet der.

Forsøg, beskedkort og hvor længe en pakke ligger følger din lokale transportørs regler; se [mislykket levering](guide:missed-delivery) og [uafhentede pakker](guide:uncollected-parcel). Told og afgifter findes i [pakker tilbageholdt i tolden](guide:customs).

## PostNL-pakke opdaterer ikke, bortkommet eller returneret

**Ingen scanninger endnu.** `Pre-advised` eller `Preparing` betyder, at sælgeren har booket forsendelsen, men måske ikke har indleveret den endnu. Spring GDS siger, at man skal regne med 24 til 48 timer efter modtagelsen af nummeret, før den første scanning kommer.

**Sidder fast i transit.** Efter `Departed` eller `Transit` får en pakke, der sendes med fly eller skib, ingen scanninger, før den ankommer, og tolden holder ofte pakker i flere dage. Prøv derefter det samme nummer hos dit nationale postvæsen. Efter fire dage uden en ny scanning ved "Label created", "Received by carrier" eller "In transit" viser Peek dagen for den seneste scanning i din liste ("No tracking update since Mon 12 Oct") og på pakkesiden: "Parcels often go quiet on long flights, at customs or over a weekend.", med et "Get help from PostNL"-link til PostNL's kundeservice. Efter tre uger uden en scanning siger siden i stedet: "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." Mere i [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating). En pakke med kun `Pre-advised` eller `Preparing` får ingen af de to bemærkninger: fra dagen efter skriver Peek "The sender hasn’t handed it to PostNL yet."

**Leveret, men ikke der.** Spring GDS foreslår, at du tjekker hos dine naboer, sikre steder som en veranda eller garage samt en eventuel reception. Det siger også, at transportører nogle gange markerer en forsendelse som leveret op til 24 timer, før den faktisk ankommer. Kontakt derefter sælgeren. Se [leveret, men ikke modtaget](guide:delivered-not-received).

**Bortkommet eller beskadiget.** Giv sælgeren besked med det samme og fotografer beskadiget emballage: sælgeren har brug for billederne til at indgive et krav hos Spring GDS. Se [bortkommet pakke](guide:lost-parcel).

**Returneret.** Bed sælgeren sende ordren igen eller refundere dig. Spring GDS nævner "Incorrect Address" og "Unclaimed" efter opbevaringsperioden som almindelige årsager og siger, at en returnering ikke kan stoppes, når den først er begyndt. Se [returneret til afsender](guide:returned-to-sender).

## PostNL kontakt og kundeservice

Som læst den 22. oktober 2026:

- **postnl.post**: "Questions about your delivery outside The Netherlands? Please contact your webshop." For leveringer inden for Holland henviser siden til PostNL's kundeservice.
- **Spring GDS**: kan ikke drøfte forsendelser med forbrugere på grund af databeskyttelse og sine kontrakter med sælgere. Sælgeren ejer kontoen og åbner undersøgelser hos Spring GDS.
- **Din lokale transportør**: ved en mislykket levering eller en ny leveringsdato, kontakt den direkte; Spring GDS kan ikke arrangere lokale genleveringer.

Til alt andet er butikken eller markedspladsen, du købte fra, den hurtigste vej.

## Spor en PostNL-pakke med Peek

[Peek](/) genkender NL-numre med et gyldigt kontrolciffer og 3S-stregkoder med en firebogstavs kundekode med det samme. En 3S-stregkode med tre bogstaver går til [DHL eCommerce Netherlands](carrier:dhl-ecommerce-nl), selvom PostNL's egne retningslinjer også viser trebogstavskoder. Ved en kortere kundekode kan Peek ikke afgøre transportøren ud fra formen (med to bogstaver spørger det også DHL eCommerce Netherlands): indsæt det alligevel, Peek følger mere end 5.500 transportører. Det viser "Checking tracking services…", mens det tjekker; hvis den forkerte transportør dukker op, vælg PostNL med "Change". Links fra postnl.post (`/track?barcodes=`) og mailingtechnology.com, Spring GDS' sporing (`/tracking?tn=`), læses som PostNL. For en 3S-stregkode eller et S10-nummer tilbyder formularen også et valgfrit "Delivery postcode": "PostNL shows a parcel sent within the Netherlands only with the delivery postcode." Med det, og landet for et postnummer uden for Holland, spørger Peek først PostNL's egen sporing; uden det spørges andre kilder.

Peek læser postnl.post og PostNL's egen sporing, når du har opgivet postnummeret. Det viser status, historikken med landet for hver scanning, leveringstidspunktet og destinationslandet. Scanningstider vises i din enheds tidszone (på peektracker.com og i iPhone- og Android-appene slutter historikken med "Times are in your time zone:" og dens navn); i lande med flere tidszoner, såsom USA, Canada og Australien, må Peek antage én, så en scanning kan ligge nogle timer ved siden af. PostNL giver ingen afsender. Kun PostNL's egen sporing giver, med postnummeret, en forventet leveringsdato eller et tidsvindue. For et NL-nummer spørger Peek, så snart PostNL nævner destinationen, det lands nationale postvæsen, såsom Royal Mail eller USPS, under samme nummer, og skifter til det, når det viser nyere fremskridt. postnl.post kalder 13-tegns 3S-stregkoder forkerte, så for dem, uden postnummeret, leder Peek efter pakken via [universelle sporingstjenester](guide:universal-tracker).

Mens du har pakken åben, eller på dens leveringsdag med notifikationer på, tjekker Peek PostNL op til hvert 30. minut, også under udbringning; ellers, samt efter to dage uden nyt (12 timer, mens pakken stadig viser "Label created" eller "Received by carrier"), tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". En manuel opdatering venter de samme 30 minutter. Når en anden transportør overtager leveringen, følger Peek tempoet for den transportør, der leverer pakken. Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Peek kan give dig besked ved hver scanning, ved vigtige trin eller kun på leveringsdagen. Det kan ikke kontakte PostNL eller butikken for dig.

## Spørgsmål om PostNL sporing

### Hvor er min PostNL-pakke?

Den seneste scanning viser dens trin og det land, den er i. Når en scanning viser dit land, prøv det samme nummer på dit nationale postvæsens side: der findes som regel de mere detaljerede lokale scanninger.

### Hvad betyder "The shipment barcode was incorrect"?

postnl.post tager ikke imod den stregkode. Det er som regel en 13-tegns 3S-stregkode, PostNL's Parcel EU-format. Spørg butikken om leveringspartnerens nummer, og spor det hos partneren.

### Hvem leverer PostNL-pakker i USA eller Storbritannien?

Som regel det nationale postvæsen. Spring GDS, PostNL's internationale afdeling, siger, at en pakke, der ankommer til dit land, ofte overdrages til den lokale posttjeneste, såsom USPS eller Royal Mail. Når en scanning viser dit land, prøv det samme NL-nummer på det postvæsens side.

:::sources
- [PostNL: International Tracking](https://postnl.post/) – 150 numre, statuslinje, scanningsformuleringer, svarene "not found" og "incorrect", destination, kontakt din webshop
- [PostNL Developer: Barcode guidelines](https://developer.postnl.nl/docs/#/http/api-v2/api-s-v2/send-track/barcode/guidelines) – 3S-stregkoder på 13 eller 15 tegn, bogstavkundekode, S10-område NL
- [PostNL Developer: Product codes International](https://developer.postnl.nl/docs/#/http/api-v2/reference-data/product-codes-international) – Parcel EU 13-tegns 3S og destinationer, partnerstregkode, Parcel Non-EU C og CW, LA/LW, RI/RF, UL, USA-tillæg for toldbehandling og forudbetalt told
- [Spring GDS: We are Spring GDS](https://www.spring-gds.com/about-us/) – del af PostNL-gruppen, grænseoverskridende e-handel
- [Spring GDS: Track and Trace](https://www.spring-gds.com/track/) – lokal posttjeneste, lokal partner, nummerformat, første scanning, transit- og toldpauser, leveret ikke modtaget, krav, returneringer, genleveringer, ingen forbrugerkontakt
- [Spring GDS: Contact us](https://www.spring-gds.com/contact-us/) – sporingsspørgsmål går til webshoppen
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – afsender undersøger med sit postvæsen
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – en afsender uden for USA går gennem sit eget postvæsen
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – nummerering delt mellem postvæsener, kontrolciffer
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hvad Peek læser og viser
:::
