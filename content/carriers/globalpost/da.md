---
title: GlobalPost-sporing: GP-numre og hvem der leverer
description: Spor en GlobalPost-pakke (GP…US/GB eller SDC): hvorfor Economy stopper efter told, lokale leveringspartnere, leveringstider, bortkomne pakker og support.
slug: globalpost-sporing
published: 2026-12-05
updated: 2026-12-05
---

Spor en pakke fra GlobalPost (en del af Auctane, brugt af sælgere på ShipStation og Stamps.com) ved at indsætte dens `GP`-nummer (`GP`, fire tjenestebogstaver, ti cifre og `US` eller `GB` — eller en ældre etiket med `SDC` + 15 cifre) i feltet ovenfor eller på goglobalpost.com/tracking. GlobalPost behandler pakker på sine forsendelsescentre og overdrager slutleveringen til et lokalt postvæsen eller en kurer (vist under "Final Mile Tracking By" på sporingen); med GlobalPost Economy slutter sporingen normalt efter importtolden. Hvis en pakke ikke er ankommet inden for 30 dage fra afsendelse, kontakt sælgeren først.

## GlobalPost-sporingsnummer: hvordan det ser ud

Peek genkender GlobalPosts nuværende numre på deres form: GP, fire bogstaver for tjenesten, ti cifre og derefter US eller GB for landet, pakken blev sendt fra. Med opdigtede bogstaver og cifre:

| Nummer (opdigtet) | Hvad det er |
| --- | --- |
| `GPECON4829105736US` | GP, fire bogstaver, ti cifre og US: en GlobalPost-pakke sendt fra USA. |
| `GPSTND4829105736GB` | Det samme, som slutter på GB: sendt fra Storbritannien. |
| `SDC482910573649182` | SDC og 15 cifre: en ældre GlobalPost-etiket. Peek angiver intet fragtfirma ud fra nummeret alene: vælg GlobalPost med "Change". |
| `GPECON482910573US` | Kun ni cifre: Peek genkender intet fragtfirma. Tjek om der mangler et ciffer. |
| `LZ482910576US` | Et amerikansk postforsendelsesnummer, ikke GlobalPosts form: Peek angiver [USPS](carrier:usps). Hvis du vælger GlobalPost til det, siger Peek, at det "doesn’t issue numbers like this one". |

Peek ser bort fra mellemrum, bindestreger og små bogstaver.

**Hvor du finder det.** I sælgerens forsendelsesmail eller på din ordreside. Hvis du ikke kan finde det, se [hvordan du finder dit sporingsnummer](guide:find-tracking-number) og [formater for sporingsnumre](guide:tracking-number-formats).

**Et andet nummer.** Under "Final Mile Tracking By" kan GlobalPosts sporing give leveringsfirmaets eget nummer til pakken, og kan også åbne pakken med det nummer.

## Sporingsstatusser hos GlobalPost forklaret

GlobalPosts sporing lister scanningerne nyeste først, hver med et tidspunkt, en ordlyd og oftest et sted, og gengiver partnernes scanninger med sine egne ord. I den rækkefølge en pakke møder dem:

| GlobalPost siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Label Created` | Sælgeren har oprettet etiketten. Intet har bevæget sig endnu. | "Label created" |
| `Data Received` | GlobalPost har pakkens oplysninger fra sælgeren, ikke selve pakken. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | En partner har scannet den: USPS på vej til GlobalPost, eller postvæsenet i dit land. | "In transit" |
| `Arrived at GlobalPost Facility` | Et forsendelsescenter hos GlobalPost har pakken. Scanninger fra USPS på vej dertil kan komme først. | "Received by carrier" eller "In transit" efter en tidligere scanning undervejs |
| `Departed GlobalPost Facility` | Den har forladt centret. | "In transit" |
| `Departed from Origin Country` | Den har forladt USA eller Storbritannien. | "In transit" |
| `In Transit`, `In-Transit` | Undervejs. | "In transit" |
| `Arrived in Destination Country` | Den har nået dit land. | "In transit" |
| `In Customs` | Tolden i dit land har den. | "At customs" |
| `Cleared Customs` | Tolden har ladet den gå videre. | "In transit" |
| `Out for Delivery` | Med på dagens leveringsrute. | "Out for delivery" |
| `Attempted Delivery` | Leveringsfirmaet forsøgte; ingen kunne tage imod den. | "Delivery attempted" |
| `Exception, No Action Required` | Et problem ved leveringen i dit land, som du ikke behøver at handle på. | "Needs attention" |
| `Delayed, No Action Required` | Forsinket; intet at gøre fra din side. | "Needs attention" |
| `Delivered` | Leveret. | "Delivered" |

En linje kan slutte med GlobalPosts note om, at sporingsopdateringer kan tage tid: ordlyden før den er statussen. Peek læser enhver anden linje ud fra ordlyden med de regler, den bruger til alle fragtfirmaer; en linje, den ikke kender, vises som skrevet.

**Returneringer.** GlobalPosts sporing viser en returnering som en levering: en pakke, der sendes tilbage, ender også med `Delivered`, angivet i afsenderens by. Når den by ligger i et andet land end dit, viser Peek "Returned to sender".

## Hvem der leverer GlobalPost-pakker i dit land

GlobalPost overdrager Economy- og Standard-pakker til et postvæsen, såsom USPS, for rejsen til udlandet. Dets sider nævner ingen leveringspartner pr. land, men sporingen kan gøre det, med partnerens nummer.

**Hvad sporingen viser afhænger af den tjeneste**, sælgeren valgte:

| Tjeneste | Sporing | Told og afgifter | Tid GlobalPost oplyser sælgeren |
| --- | --- | --- | --- |
| Economy | ind i dit land, indtil den går gennem tolden | du betaler | 10 til 14 hverdage |
| Standard | til din dør | du betaler | 6 til 10 hverdage |
| Plus, Plus – Duties & Taxes Included | til din dør | sælgeren betaler | 5 til 8 hverdage |
| Flat Rate (tidligere Go) | til din dør | i sælgerens pris | 6 til 10 hverdage |

Fra USA når Plus mere end 30 lande, blandt dem Storbritannien, Irland, Canada og Australien; Flat Rate dækker Canada, Australien, New Zealand, Hongkong og Mexico. Ikke sikker på hvilken? Spørg sælgeren.

**Mislykket levering og afhentning.** Firmaet, der leverer i dit land, foretager forsøgene og opbevarer en misset pakke: spørg det, med dets nummer. Se [mislykket levering](guide:missed-delivery), [uafhentede pakker](guide:uncollected-parcel) og postvæsenernes sider: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Told.** På Economy og Standard skal du selv betale told og afgifter ("Delivered Duties Unpaid"). I Irland og resten af EU bærer varer købt online uden for EU en toldafgift på €3 pr. produkttype på pakker til en værdi op til €150 siden 1. juli 2026 samt et EU-håndteringsgebyr på €2 pr. produkttype, uanset værdi, siden 1. november 2026. I EU's momsområde betales også importmoms, medmindre den blev opkrævet ved købet via IOSS. Nordirland tæller som EU-område for told og moms på varer, siger Europa-Kommissionen. GlobalPosts tjenestesider siger ikke, hvordan gebyret på €2 opkræves: spørg sælgeren, om din pris omfattede det. Se ellers [pakker tilbageholdt i tolden](guide:customs).

## GlobalPost-pakke opdaterer ikke, er bortkommet eller returneret

**Intet endnu.** Indtil GlobalPosts sporing har en linje til nummeret, viser Peek "Waiting for GlobalPost" og bliver ved med at tjekke. Hvis GlobalPost stadig ikke kender nummeret efter to dage, og ingen sporingstjeneste finder det heller, siger Peek: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Med `Label Created` alene har pakken måske endnu ikke nået GlobalPost. Hvis der ikke kommer noget efter nogle dage, spørg sælgeren, om den blev sendt.

**Ingen opdatering i dagevis.** GlobalPost siger, at opdateringer kan tage tid på internationale forsendelser, og at vejr, helligdage, strejker og told kan forsinke dem. På Economy stopper sporingen efter tolden i dit land. Når en pakke, der stadig er undervejs, ikke har haft en ny scanning i fire dage, markerer Peek den med dagen for den seneste scanning ("No tracking update since Mon 12 Oct") og en note om, at pakker ofte er stille på lange flyvninger, i tolden eller over en weekend; efter tre uger uden noget nyt råder noten til i stedet at spørge sælgeren. Noten linker til GlobalPosts supportside ("Get help from GlobalPost") eller til leveringsfirmaets hjælpeside, når Peek følger pakken der og kender den. En pakke, der stadig står på "Label created", får hverken noten eller linket: Peek siger "The sender hasn’t handed it to GlobalPost yet." Se [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating).

**Ikke fremme efter 30 dage.** GlobalPost beder dig kontakte sælgeren, hvis pakken ikke er ankommet inden for 30 dage fra afsendelsesdatoen: sælgeren kan undersøge det og indgive krav til GlobalPost inden for 90 dage fra afsendelse. Et krav tager op til tre uger. Se [bortkomne pakker](guide:lost-parcel).

**Leveret, men intet kom.** Spørg leveringsfirmaet nævnt i sporingen, derefter sælgeren. Se [leveret men ikke modtaget](guide:delivered-not-received).

**Uleverbar eller returneret.** GlobalPost nævner de sædvanlige årsager: en forkert eller ufuldstændig adresse, ubetalt told eller afgifter, missede toldmeddelelser, forbudte varer eller en pakke, der ikke kan fortoldes ind i landet. Modtagerlandets postvæsen håndterer den derefter: i de fleste tilfælde sendes den tilbage til sælgeren eller venter på det lokale postkontor. GlobalPost kan ikke oplyse en dato for en returnering og får intet nyt sporingsnummer til den fra postvæsenet. Dets vilkår udelukker uleverbare pakker fra erstatningskrav, så spørg sælgeren om refundering eller en ny pakke. Se [returneret til afsender](guide:returned-to-sender).

## Kundeservice og kontakt hos GlobalPost

GlobalPosts kundeservice svarer på info@goglobalpost.com og på (888) 899-1255, mandag til fredag fra kl. 6 til 18 Pacific time. Dets [kontaktformular](https://www.goglobalpost.com/contact-support/) tager også imod modtagere: vælg "Recipient" og oplys sporingsnummeret. GlobalPost siger, at dets supportteam ser de samme oplysninger som på sporingssiden.

Ved en pakke, der ikke er kommet frem, henviser GlobalPost dig først til sælgeren: sælgeren bestilte leveringen og indgiver eventuelle krav. En pakke fra Kina sendt med China Post er ikke en GlobalPost-forsendelse, siger GlobalPost: spørg afsenderen.

## Spor en GlobalPost-pakke med Peek

[Peek](/) angiver GlobalPost med det samme ud fra et GP-nummer ("Detected carrier") og spørger GlobalPosts sporing med det nummer alene: intet postnummer eller konto. Et link fra GlobalPosts sporing virker også. Ved et ældre SDC-nummer skal du vælge GlobalPost med "Change". Hvis alt du har er leveringsfirmaets nummer, indsæt det alligevel: Peek følger mere end 4.500 fragtfirmaer.

Peek viser statussen, hver scanning med dens sted, modtagerlandet og leveringsfirmaet med dets nummer, når GlobalPost nævner dem. Den udelader statuslinjen, afsenderens og din by samt postnumre. GlobalPost giver ingen forventet leveringsdato, vægt eller leveringsbevis, så Peek viser intet af dette. "Open the GlobalPost website" åbner nummeret på GlobalPosts sporing.

GlobalPosts tider har ingen tidszone: Peek læser hver scanning efter uret på dens sted, eller for den strækning pakken var på, og viser den i din enheds tidszone; på peektracker.com og i iPhone- og Android-appsene slutter historikken med "Times are in your time zone:" og dens navn.

Når GlobalPost nævner et leveringsfirma, som Peek kender under det navn, viser pakkekortet "Delivery with" med det firma og angiver dets nummer efter GP-nummeret, og Peek spørger også det firma. Mens det firma kun har forhåndsmeldingen om pakken uden egen scanning, viser kortet i stedet "Announced to …, not received yet". Med et nummer men intet firma, Peek kender, spørger Peek dit lands postvæsen for et postforsendelsesnummer, eller det ene fragtfirma som nummerets form peger på. Så snart det firma har en scanning, der er mindst lige så ny som GlobalPosts nyeste, følger Peek pakken der og bevarer GlobalPosts historik.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, og op til hvert 2. minut (hvert 5. når den må åbne GlobalPosts sporing i en browser) fra kl. 06.00 lokal tid den dag pakken går ud til levering, så længe GlobalPosts egen sporing svarer (kun via sporingstjenester hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag); ellers, og efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier"), tjekker den hver time, og hver 6. time efter syv dage uden nyt ved "Label created". Når Peek følger pakken hos leveringsfirmaet, følger den det firmas takt. Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan give dig besked ved "Every scan", "Important steps" eller "Delivery only". Peek kan ikke kontakte GlobalPost eller sælgeren for dig.

## Spørgsmål om GlobalPost-sporing

### Er GlobalPost troværdigt, og hvordan ser et GP-sporingsnummer ud?

Ja: GlobalPost er en del af Auctane, sender til over 220 lande gennem platforme som ShipStation og Stamps.com og oplyser, at de har leveret mere end 60 millioner forsendelser. Nuværende numre har 18 tegn — `GP`, fire bogstaver for tjenesten, ti cifre og `US` eller `GB` — mens ældre etiketter starter med `SDC` plus 15 cifre.

### Hvorfor stoppede min GlobalPost Economy-sporing efter tolden?

Med GlobalPost Economy slutter sporingen, når pakken ankommer til dit land og går gennem tolden, så pakken kan stadig ankomme uden flere opdateringer. Standard, Plus og Flat Rate omfatter dør-til-dør-sporing; tjek "Final Mile Tracking By" på GlobalPosts sporing for et eventuelt lokalt sporingsnummer.

### Hvem leverer GlobalPost-pakker i mit land?

Et lokalt postvæsen eller kommercielt fragtfirma i dit modtagerland. GlobalPosts sporing kan vise fragtfirmaet og dets eget sporingsnummer under "Final Mile Tracking By", og Peek spørger også det fragtfirma, når den kender det, eller dit lands postvæsen for et postforsendelsesnummer.

### Hvor lang tid tager GlobalPost om at levere?

GlobalPost oplyser 5 til 6 dage til nærliggende lande og op til 20 dage længere væk; over for sælgere angiver de 10 til 14 hverdage for Economy, 6 til 10 for Standard og Flat Rate og 5 til 8 for Plus (told og afgifter inkluderet) fra det tidspunkt, hvor forsendelsescentret behandler pakken.

### Hvordan kontakter jeg GlobalPost eller anmelder en bortkommet pakke?

Skriv til `info@goglobalpost.com`, ring til `(888) 899-1255` (mandag til fredag, kl. 6 til 18 Pacific time) eller brug valget "Recipient" på [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/). Hvis pakken ikke er ankommet inden for 30 dage fra afsendelse, beder GlobalPost modtagere om at kontakte sælgeren først, da sælgeren indgiver et eventuelt krav inden for 90 dage.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, hvordan det virker, sporing, forsinkelser, leveringstider, returneringer, krav, ingen krav for uleverbare pakker
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – sammenligning af tjenester: sporing, told, transittider
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – e-mail, telefon, åbningstider, formular, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – lande, leverede forsendelser
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – sporingen
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – forsendelsescentre, transittid som skøn
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 told pr. produkttype op til €150, €2 EU-håndteringsgebyr, datoer
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 pr. produkttype uanset værdi
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – nummerformer, ordlyd, leveringspartner, returneringer, ure
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – USPS-nummerform, overdragelse til leveringsfirmaet
:::
