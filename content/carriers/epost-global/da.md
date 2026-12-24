---
title: ePost Global-sporing: EPG-numre og hvem der leverer
description: Spor en ePost Global-pakke (PPX Track / RRD): EPG-format med 10–15 cifre, "Data Received" og "In transit to"-overdragelser, EU-told og leveringspartnere.
slug: epost-global-sporing
published: 2026-12-04
updated: 2026-12-25
---

Spor en pakke fra ePost Global (også kendt som PPX Track, RR Donnelley eller RRD International Logistics) ved at indsætte dens `EPG`-nummer (`EPG` efterfulgt af 10 til 15 cifre) i feltet ovenfor eller på epgtrack.com. I de historikker, som Peeks kode rummer, scanner et af dets amerikanske behandlingscentre pakken ind, hvorefter ePost Global overdrager den til en lokal post- eller kurerpartner nævnt på linjen `In transit to … tracking #: …` — når Peek kender den partner, følger den overdragelsen automatisk.

## ePost Global-sporingsnummer: hvordan det ser ud

Peek kender én form for ePost Global: EPG og 10 til 15 cifre. Med opdigtede cifre:

| Nummer (opdigtet) | Hvad det er |
| --- | --- |
| `EPG482910573649182` | EPG og 15 cifre: et ePost Global-nummer. |
| `EPG4829105736` | EPG og 10 cifre: også ePost Globals, det korteste Peek tager. |
| `EPG482910573` | Kun ni cifre: ikke ePost Globals form. Tre bogstaver og ni cifre passer til [Purolator](carrier:purolator) og andre fragtfirmaer, heriblandt TNT Australia, så Peek spørger Purolator og TNT Australia, hvem der kender nummeret. Hvis du vælger ePost Global til det, siger Peek, at det "doesn’t issue numbers like this one". Tjek om der mangler et ciffer. |
| `EPG4829105736491827` | 16 cifre, ét for meget: Peek genkender intet fragtfirma. Tjek om der er et ekstra ciffer. |
| `LZ482910576US` | To bogstaver, ni cifre og US: et amerikansk postforsendelsesnummer. Peek angiver [USPS](carrier:usps) for de fleste, der starter med C, E, L eller R. For også at se ePost Globals egne linjer skal du tilføje EPG-nummeret. |

Mellemrum, bindestreger og små bogstaver betyder ikke noget, når du indsætter et nummer i Peek.

**Hvor du finder det.** I butikkens forsendelsesmail eller på din ordreside. Hvis du ikke kan finde det, se [hvordan du finder dit sporingsnummer](guide:find-tracking-number) og [formater for sporingsnumre](guide:tracking-number-formats).

## Sporingsstatusser hos ePost Global forklaret

ePost Globals sporing viser hver linje med et tidspunkt, en ordlyd og oftest et sted. Dens egne linjer i den rækkefølge, en pakke møder dem:

| ePost Global siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Data Received` | Butikken har sendt pakkens oplysninger til ePost Global. ePost Global har ikke pakken endnu. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Tilføjes et minut efter oplysningerne hver gang: en del af etiketten, ikke et tegn på at pakken bevæger sig. | "Label created" |
| `Parcel Received and Processing` | Et af ePost Globals behandlingscentre har pakken. Linjen angiver centrets by og delstat. | "Received by carrier" |
| `Parcel Shipped` | Pakken har forladt behandlingscentret. | "In transit" |
| `In transit to … tracking #: …` | Overdraget til partneren, der fragter den videre, et minut efter afsendelse. Linjen nævner partnerens tjeneste og angiver partnerens eget nummer til pakken. Den kan også lyde `In transit via …` eller `tracking#:`. | "In transit" |
| `In transit` | Den samme overdragelse, uden tjenesten eller nummeret. | "In transit" |

**Partnerens linjer.** Efter overdragelsen videregiver ePost Globals sporing partnerens egne linjer. Dem Peeks kode kender:

| Efter overdragelsen | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Partneren OSM Worldwide har pakkens oplysninger. | ingen ændring |
| `Arrived at OSM facility`, `Departed OSM facility` | På et anlæg hos OSM Worldwide og derefter på vej ud derfra. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | OSM Worldwides egen leveringspartner har pakken. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | Partneren [ECMS Express](carrier:ecms-express) har pakken på sit eksportlager. | "In transit" |
| `Customer Information Manifested` | DAI Post, partneren for New Zealand, har pakkens oplysninger. | ingen ændring |
| `Checked in at origin hub` | Ved DAI Posts knudepunkt i USA. | "In transit" |
| `Airline Delay` | Flyet er forsinket: en forsinkelse, ikke et problem med pakken. | "In transit" |
| `Collected from the airline for processing` | Hentet fra flyet i modtagerlandet. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL har via Spring modtaget pakken og registreret den til transport. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | PostNL har via Spring tilføjet den til en luftfragtssending. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | La Postes beskeder for en pakke, som PostNL bringer til Frankrig: den er stadig på vej dertil. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | GLS' europæiske netværk: pakken har forladt sit knudepunkt og derefter nået et pakkecenter i dit land. | "In transit" |
| `The parcel is expected to be delivered during the day.` | GLS' europæiske netværk: pakken er ude med chaufføren i dag. | "Out for delivery" |
| `The parcel has been delivered.` | GLS' europæiske netværk: leveret. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | For en pakke, som [Royal Mail](carrier:royal-mail) leverer, dens partner i Storbritannien: på vej til Storbritannien, på depot før og efter tolden, derefter videre til udleveringskontoret. | "In transit" |
| `Arrived in customs` | Den samme partner: hos britisk told, i samme minut som depotet scanner pakken ind. | "At customs" |
| `Ready for Collection` | Den samme partner: pakken venter på dig på et afhentningssted. | "Ready for pickup" |

En partners modtagelse efter `Parcel Shipped` tæller som undervejs, ikke som en ny start. Peek læser andre partnerlinjer, såsom en levering, ud fra ordlyden med de regler, der bruges for alle fragtfirmaer. En linje, den ikke kender, vises som skrevet og tæller som "In transit", medmindre pakken allerede er ude til levering eller forbi det punkt: så forbliver statussen, som den var.

## Hvem der leverer pakker fra ePost Global

ePost Global oplyser, at dets samarbejder med postvæsener og slutleveringsfirmaer spænder over seks kontinenter. I de historikker, Peeks kode rummer, omfatter partnerne OSM Worldwide, DAI Post for New Zealand, ECMS Express, GLS' europæiske netværk, Royal Mail i Storbritannien og [PostNL](carrier:postnl) via Spring, hvor [La Poste](carrier:la-poste) overtager i Frankrig efter PostNL. Når ePost Global ikke nævner nogen partner, men giver et postforsendelsesnummer (to bogstaver, ni cifre, to bogstaver), spørger Peek postvæsenet i modtagerlandet, såsom [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) eller [Australia Post](carrier:australia-post): se nedenfor.

**Leveringsforsøg og afhentning.** Antal forsøg og hvor en misset pakke venter følger partnerens regler: spørg partneren med dens nummer. Se [mislykket levering](guide:missed-delivery) og [uafhentede pakker](guide:uncollected-parcel).

**Told i EU.** Varer købt online uden for EU bærer en toldafgift på 3 euro pr. varelinje på pakker til en værdi op til 150 euro siden 1. juli 2026 samt et EU-håndteringsgebyr på 2 euro pr. varelinje, uanset værdi, siden 1. november 2026. En varelinje er de varer, der deler toldtarifering, beskrivelse og, hvor det kræves, oprindelse. I EU's momsområde betales også importmoms, medmindre den blev opkrævet ved købet via IOSS. ePost Global oplyser, at både DDP- og DDU-forsendelser skylder told og gebyr: ved DDP betaler afsenderen afgifterne, før pakken ankommer, så du betaler intet ved levering; ved DDU betaler du dem ved levering. Tyskland accepterer ikke længere DDU-forsendelser, og ePost slog DDU-rutevalg dertil fra den 26. oktober. Andre steder afhænger det, du skylder, af dit land. Se [pakker tilbageholdt i tolden](guide:customs).

## ePost Global-pakke opdaterer ikke, er bortkommet eller returneret

**Intet endnu.** Når ePost Globals sporing ikke har nogen opdatering på nummeret, viser Peek "Waiting for ePost Global" og bliver ved med at tjekke. Tjek nummeret: EPG og 10 til 15 cifre. Hvis ePost Global stadig ikke kender nummeret efter to dage, og ingen sporingstjeneste finder det heller, gør Peek opmærksom på det og tilføjer, at en pakke fra udlandet kan være flere dage om at dukke op. Hvis der ikke kommer noget efter nogle dage, spørg butikken om pakken virkelig er afsendt.

**Intet nyt efter overdragelsen.** Partneren har pakken, og dens egen sporing kan være foran ePost Globals. Peek følger pakken der, når den kan (se nedenfor). Ellers finder du partnerens navn og nummer i overdragelseslinjen.

**Ingen opdatering i dagevis.** Efter fire dage uden en ny linje markerer Peek pakken med dagen for den seneste linje ("No tracking update since Mon 12 Oct"), bemærker at pakker ofte er stille på lange flyvninger, i tolden eller over en weekend (efter tre uger uden nyt råder den i stedet til at spørge sælgeren) og tilføjer et "Get help from ePost Global"-link, eller partnerens eget, når Peek følger pakken hos en partner, hvis hjælpeside den kender. En forsendelse, der stadig står på "Label created", får hverken bemærkningen eller linket: Peek skriver "The sender hasn’t handed it to ePost Global yet." Se [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating).

**Leveret, men intet kom.** Spørg partneren, derefter butikken. Se [leveret men ikke modtaget](guide:delivered-not-received).

**Bortkommet eller returneret.** Spørg butikken eller markedspladsen om refundering eller en ny pakke. Se [bortkomne pakker](guide:lost-parcel) og [returneret til afsender](guide:returned-to-sender).

## Kundeservice og kontakt hos ePost Global

På epostglobalshipping.com opgiver ePost Global et gratisnummer, +1 866-784-8444, og et lokalnummer, +1 310-784-8485, uden åbningstider og uden supportmail. Dens onlineassistent, ePost Assist, ligger på epostassist.epgtrack.com, og kontaktsiden for support har en supportformular. For en pakke, der er holdt op med at bevæge sig, linker Peek til ePost Globals kontaktside som "Get help from ePost Global".

Ved en ordre fra en butik skal du spørge butikken først: den bestilte leveringen. Når en partner har pakken, spørger du partneren om selve leveringen.

## Spor en ePost Global-pakke med Peek

[Peek](/) angiver ePost Global med det samme ud fra EPG og 10 til 15 cifre ("Detected carrier") og spørger ePost Globals sporing med det nummer alene: intet postnummer eller konto er nødvendigt. Et sporingslink fra ePost Globals sporing eller fra PPX Track virker også: Peek henter nummeret fra det, det første hvis linket indeholder flere. Hvis du kun har partnerens nummer, indsæt det alligevel: Peek følger mere end 5.500 fragtfirmaer.

Peek viser statussen, hver linje med dens sted, modtagerlandet samt partneren med dens nummer, når ePost Global angiver dem. Den udelader sporingens statuslinje, postnumre og luftfragtbrevsnumre. ePost Globals sporing giver ingen forventet leveringsdato, vægt eller leveringsbevis, så Peek viser heller intet. Linket på pakkens side, "Open the ePost Global website", åbner nummeret i ePost Globals sporing.

Sporingen udskriver tider uden tidszone. Peek læser `Parcel Received and Processing` og `Parcel Shipped` efter behandlingscentrets delstatsur, når hele delstaten har samme tid, GLS' linjer i centraleuropæisk tid og Royal Mails i britisk tid, samt andre linjer efter uret for deres sted eller den strækning, pakken var på. Hvert tidspunkt vises i din enheds tidszone; på peektracker.com og i iPhone- og Android-appsene slutter historikken med "Times are in your time zone:" og dens navn.

Når ePost Global nævner en partner, som Peek kender, angiver pakkekortet det ("Delivery with PostNL", for eksempel, eller "Announced to PostNL, not received yet", mens den partner kun har forhåndsmeldingen om pakken uden egen scanning) og viser partnerens nummer efter EPG-nummeret, hvis ePost Global angiver et. Peek spørger derefter også den partner: under dens nummer, eller under EPG-nummeret, hvis ePost Global intet angiver. Uden angivet partner spørger Peek modtagerlandets postvæsen for et postforsendelsesnummer, som ovenfor, og for et andet nummer det ene fragtfirma, som dets form peger på. Peek spørger kun fragtfirmaer, hvis egen sporing den læser. Så snart det fragtfirma viser en scanning, der er mindst lige så ny som ePost Globals nyeste, følger Peek pakken der og bevarer ePost Globals historik. Ellers bliver Peek ved ePost Globals sporing og dens kopier af partnerens linjer. Det gælder også for en pakke, som GLS' europæiske netværk leverer: ePost Global siger ikke, hvilket nationalt GLS-selskab der leverer den.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut og op til hvert 2. minut fra kl. 06.00 lokal tid den dag pakken går ud til levering, så længe ePost Globals egen sporing svarer (kun via sporingstjenester hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag); ellers hver time. På leveringsdagen tjekker Peek sjældnere efter nogle timer uden nyt. Når et andet fragtfirma overtager leveringen, følger Peek det firmas takt. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt ved "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan give dig besked ved "Every scan", "Important steps" eller "Delivery only". Peek kan ikke kontakte ePost Global eller butikken for dig.

## Spørgsmål om ePost Global-sporing

### Hvad er PPX Track (RRD), og hvordan ser et EPG-nummer ud?

PPX Track (og RR Donnelley / RRD International Logistics) er andre navne, som Peeks katalog knytter til ePost Global. Dens sporingsnumre er `EPG` efterfulgt af 10 til 15 cifre, og Peek accepterer også sporingslinks fra epgtrack.com eller PPX Track.

### Hvad betyder "In transit to" ved ePost Global-sporing?

`In transit to … tracking #: …` (eller `In transit via …`) vises lige efter `Parcel Shipped` og markerer overdragelsen fra ePost Globals amerikanske behandlingscenter til partneren, der fragter din pakke videre, sammen med den partners eget sporingsnummer.

### Hvorfor sidder min ePost Global-sporing fast på "Data Received"?

`Data Received` (og `Shipment in Transit to the ePost Global Processing Center` et minut senere) betyder kun, at butikken har overført ordreoplysningerne. ePost Global har ikke pakken fysisk før `Parcel Received and Processing` — spørg butikken, hvornår den afsendte forsendelsen.

### Hvem leverer ePost Global-pakker i mit land?

Den lokale partner nævnt på ePost Globals overdragelseslinje: i de historikker, Peeks kode rummer, omfatter partnerne OSM Worldwide, DAI Post (New Zealand), ECMS Express, GLS' europæiske netværk, Royal Mail (Storbritannien), PostNL via Spring og La Poste (Frankrig) samt nationale postvæsener i modtagerlandet for internationale postforsendelsesnumre.

### Hvordan kontakter jeg ePost Global?

Spørg butikken først: den bestilte leveringen. ePost Global giver to telefonnumre, +1 866-784-8444 og +1 310-784-8485, men ingen supportmail, og for en pakke, der er holdt op med at bevæge sig, åbner Peeks "Get help from ePost Global"-link ePost Globals kontaktside for support.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 euro i toldafgift pr. varelinje op til 150 euro siden 1. juli 2026, 2 euro i EU-håndteringsgebyr siden 1. november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 euro pr. varelinje uanset værdi, hvad en varelinje er
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – navne, EPG-formen, sporingslinks, sporingen, ordlyd og trin, partneres linjer, tidszoner, partneren og dens nummer, modtagerland, hvad der udelades, hjælpeside
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformer for Purolator og USPS, overdragelse til partneren eller posten i dit land
:::
