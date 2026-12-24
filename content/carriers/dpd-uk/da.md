---
title: DPD UK sporing: statusser, Pickup-shops og kontakt
description: Spor en DPD UK-pakke med pakkenummer eller beskedkort: hvad hver status betyder, 1-times Predict-tidsrum, 6.000+ Pickup-shops og 0121 275 0500.
slug: dpd-uk-sporing
published: 2026-12-03
updated: 2026-12-25
---

DPD UK (en del af Geopost og La Poste-gruppen) leverer pakker i hele Storbritannien for netbutikker. Spor din pakke på [DPD's sporingsside](https://track.dpd.co.uk/) med pakkenummeret (de sete har 14 cifre, mange starter med `1550` eller `1597`) eller nummeret og postnummeret fra et "sorry we missed you"-kort, eller indsæt pakkenummeret i feltet ovenfor. På leveringsdagen sender DPD Predict et entimes leveringstidsrum på sms og mail og lader dig omdirigere til en nabo, et sikkert sted eller en af mere end 6.000 DPD Pickup-shops.

## Hvor er mit DPD-sporingsnummer?

Butikken, der sendte pakken, har nummeret. Du kan også trykke på linket i DPD's mail eller sms. Hvis chaufføren lagde et "sorry we missed you"-kort, står nummeret ved siden af stregkoden, og DPD's sporingsside accepterer også kortnummeret. Mistet det? Se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

DPD's egne sider beskriver ikke nummerformatet. De pakkenumre, der ses i DPD UK's sporing, har 14 cifre, og mange starter med `1550` eller `1597`; DPD's side kan skrive et kontroltegn efter dem.

| Nummer (opdigtet) | Hvad det er |
| --- | --- |
| `15501234567890` | Et DPD UK-pakkenummer: 14 cifre, der starter med `1550` (eller `1597`). |
| `15501234567890Q` | Det samme nummer med DPD's kontroltegn i slutningen. |
| `19999999999980` | Hvilke som helst andre 14 cifre: kan være DPD UK, et andet DPD-land eller en anden transportør. |

Andre DPD-lande bruger også 14 cifre, og det samme gør [DHL eCommerce UK](carrier:dhl-ecommerce-uk), SEUR og BRT, så cifrene alene beviser ikke, hvem der har din pakke. DPD's beskeder gør: deres sms'er kommer nu fra "DPD UK" (eller "DPD Local" eller "DPDgroup UK") med butikkens navn i teksten. DPD Local er DPD's søstermærke. I Irland sendes pakker med [DPD Ireland](carrier:dpd-ie), som har sine egne numre.

## DPD's sporingsstatusser forklaret

DPD UK's sporing findes kun på engelsk. Her er de linjer, de fleste pakker viser, i rækkefølge:

| DPD siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `We've received your order details, but have not yet received your parcel` | Butikken har booket leveringen. DPD har ikke pakken endnu. | "Label created" |
| `We've received your order details, and we're expecting your parcel shortly` | Etiketten er booket, og DPD forventer, at afsenderen indleverer pakken i en DPD Pickup Shop. | "Label created" |
| `Your parcel has been dropped off at a DPD Pickup Shop` | Pakken blev indleveret i en DPD Pickup Shop. | "Received by carrier" |
| `We have your parcel and it's on its way to our depot`, `We have your parcel and it's on its way to you` | DPD har hentet den og kører den til et depot, eller videre mod dig. | "In transit"; depotlinjen viser "Received by carrier", når der ikke gik en Pickup Shop-indlevering forud |
| `Your parcel has arrived at our depot`, `Your parcel is at our depot` | På et DPD-depot til sortering. | "In transit" |
| `Your parcel is at our depot ready for delivery` | På depotet, klar til sin leveringsrute. Senere lyder den samme linje `Your parcel is at our depot`. | "In transit" |
| `A notification has been sent to advise you when the delivery will take place` | DPD har sendt sin sms eller mail med leveringsdagen eller entimes-tidsrummet. | Den tidligere status bliver stående |
| `As requested, your parcel will now be delivered on Thu 05 November 2026 at 11:00` | Du valgte en anden leveringsdag, nogle gange med et klokkeslæt. Dag og tidspunkt varierer. | Den tidligere status bliver stående |
| `Your parcel will be with you today`, `Your parcel will be with you today between 14:18 and 15:18` | Ude til levering i dag, med det tidspunkt DPD forventer at komme, når de giver et. Tidspunkterne varierer. | "Out for delivery" |
| `As requested, your parcel will now be left in your selected safe place` | Du (eller indstillingerne i din DPD-app) valgte et sikkert sted, og chaufføren lægger den der. | Den tidligere status bliver stående |
| `We missed you. Your driver won't be back today but we'll be back Wed 28 October with your parcel` | Chaufføren kunne ikke levere og kommer tilbage på den dag, DPD nævner; dagen varierer. DPD's linje giver også chaufførens navn, som Peek udelader. | "Delivery attempted" |
| `Your parcel has been delivered` | Leveret. Overskriften tilføjer tidspunkt og dag. | "Delivered" |
| `Your parcel is waiting for you at home (left in safe place)` | Leveret og efterladt på dit sikre sted. | "Delivered" |
| `Your delivery has been cancelled` | Afsenderen annullerede leveringen. DPD beder dig kontakte den butik, de nævner. | "Needs attention" |

`We have X-rayed your parcel as part of our normal security procedures` er en rutinescanning: intet at gøre ("In transit" i Peek). På en pakke, som DPD UK sender til udlandet, betyder `Your parcel has left our sortation facility and is on it's onwards journey` (DPD's stavning), at den har forladt Storbritannien, og historikken viser derefter leveringspartnerens linjer: `The parcel is in transit to its final destination`, `The parcel is undergoing customs clearance` og `Duties and Taxes paid` ("At customs" i Peek), `The parcel has now cleared customs`, `The parcel has arrived at the delivery depot`, `The parcel is on the vehicle for delivery` ("Out for delivery") og `The parcel has been delivered` ("Delivered"). Linjerne uden et trin i parentes vises som "In transit".

## DPD leveringsmuligheder, Pickup-shops og mislykkede leveringer

**Predict.** DPD sender et entimes leveringstidsrum på sms og mail. Det ankommer på selve dagen, når chaufføren har læsset varevognen, som regel inden kl. 12:00. Et livekort indsnævrer det derefter til et 15-minutters tidsrum. Du kan ikke ændre selve tidsrummet.

**Ændring af leveringen.** Aftenen før og på selve dagen giver sms'en, mailen eller DPD-appen dig mulighed for at vælge en anden dag, en nabo, et sikkert sted eller en DPD Pickup Shop, eller opgradere til levering før 10:30 eller før 12:00, om eftermiddagen, eller lørdag eller søndag. Hvis afsenderen krævede underskrift, tilbydes nogle af disse muligheder ikke. For at sende den til [en anden adresse](guide:change-delivery-address), kontakt butikken.

**Ikke hjemme.** DPD prøver automatisk en nabo. Deres vilkår definerer en nabo som en person, der bor eller arbejder inden for 50 meters gang. Du kan på forhånd angive en foretrukken nabo eller et sikkert sted. Ellers efterlader chaufføren et kort, og du kan vælge en ny dato, et sikkert sted, en nabo eller en Pickup Shop med dit referencenummer og postnummer. DPD's sider siger ikke, hvor mange forsøg de gør. Hvis du var hjemme, og chaufføren ikke kom, viser DPD's sporingsside, hvor chaufføren efterlod "sorry we missed you"-kortet, og lader dig vælge genlevering eller afhentning; chaufføren kan ikke komme tilbage samme dag. Siger sporingen leveret, men du kan ikke finde den? Tjek dit sikre sted og dine naboer først, da DPD automatisk prøver en nabo, og se derefter [leveret men ikke modtaget](guide:delivered-not-received).

**Pickup-shops.** DPD har over 6.000 Pickup-shops, herunder filialer hos Sainsbury's, Post Office, Co-op, Morrisons, Argos og Matalan. En pakke, du omdirigerer dertil, er som regel klar næste dag. Medbring to former for id: billed-id og noget med din adresse, for eksempel en forsyningsregning. DPD's sporingsside viser den dato, du senest skal hente den på; DPD offentliggør ikke et fast antal dage. DPD-appen tilbyder også levering til pakkeboks.

## DPD-pakke ikke leveret, forsinket eller beskadiget

**Forsinkelser.** DPD's leveringstider er estimater. Når der er forsinkelse i dit område, kan sporingssiden vise det med en ny forventet dato, og DPD's [Service Disruption-side](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) tjekker dit postnummer. Hvis intet bevæger sig i flere dage, læs [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating) og spørg butikken.

**Bortkommet eller beskadiget.** Butikken har kontrakten med DPD, så det er den, der anmelder sagen. Ifølge DPD's vilkår skal afsenderen anmelde tab eller skade inden for 14 dage fra afsendelse og rejse krav inden for et år. Gem emballagen og tag billeder. Ved en bortkommet pakke kan DPD bede dig underskrive et brev, der bekræfter, at den aldrig ankom.

**Ikke leveret.** DPD kan returnere en pakke, de ikke kan levere, efter mindst 5 kalenderdage.

**Importafgifter.** Pakker fra lande uden for Storbritannien kan blive pålagt moms eller told, som opkræves af leveringsfirmaet. GOV.UK siger, at firmaet normalt opbevarer pakken i omkring 3 uger og derefter sender den tilbage til afsenderen, hvis den ikke betales.

> DPD beder dig aldrig betale en "redelivery fee" gennem et link i en mail, sms eller iMessage. En besked fra en mailadresse eller et tilfældigt nummer i stedet for "DPD" er svindel. Videresend mistænkelige sms'er til 7726. DPD oplyser, at de nu sender deres opdateringer via WhatsApp, eller via sms hvis du ikke bruger WhatsApp, aldrig via iMessage, og at deres links kun bruger deres egne sider dpd.co.uk, dpdlocal.co.uk og dpdgroup.co.uk: lignende stavemåder er svindel. Indberet mistænkelige mails til report@phishing.gov.uk.

## DPD UK kontaktnummer og kundeservice

Som oplyst på dpd.co.uk den 14. november 2026:

- **Telefon:** 0121 275 0500, mandag til fredag 8:00 til 18:30, lørdag 8:00 til 16:00, søndag 9:00 til 15:00, undtagen helligdage. DPD forventer 5 til 10 minutters ventetid. Hav pakkenummer og postnummer klar.
- **Chat:** på [kontaktsiden](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp), som siger, at den er åben 24/7; indtast referencenummeret og leveringspostnummeret for at starte den.
- **DPD-app:** chat eller ring fra knapperne under sporingskortet; DPD oplyser, at et opkald fra appen kommer forrest i køen.
- **Post:** Customer Services, DPD UK, Roebuck Lane, Smethwick, B66 1BY.

## Spor DPD UK-pakker med Peek

[Peek](/) genkender et 14-cifret DPD-nummer, men formen deles, så Peek spørger de transportører, der bruger den, om de kender nummeret: DPD UK først, når nummeret starter med `1550` eller `1597`, ellers først de transportører, der betjener dit land. Når DPD UK kender det, siger transportørlinjen DPD UK "has this parcel", og Peek følger den der. Hvis linjen siger "not found yet · Peek keeps checking" eller nævner en anden transportør, tryk på "Change" og vælg "DPD UK". Et link til track.dpd.co.uk eller tracking.dpd.co.uk med `reference=` eller `parcelNumber=` udpeger DPD UK med det samme. Ordre- og afhentningsreferencer, som kræver et postnummer, spores ikke.

DPD UK's scanninger har ingen tidszone: Peek læser dem i britisk tid, viser dem i din tidszone og oplister DPD's egen historik. På peektracker.com og i iPhone- og Android-appene slutter historikken med "Times are in your time zone:" og dens navn. Statusser beholder DPD's engelske ordlyd, og en annulleret levering vises som "Needs attention". Peek kan give dig besked, når status ændrer sig.

DPD giver intet sted for sine scanninger, og Peek aflæser ikke DPD's forventede dag eller Predict-tidsrum. Det udelader dine oplysninger, referencer og leveringsfotos. Peek viser butikken, der bookede leveringen, som "From …", som DPD's side kalder den, undtagen på en pakke, afsenderen indleverede i en Pickup Shop: kontoen, der bookede den etiket, sendte den ikke (på en returetiket er det butikken, pakken går tilbage til). DPD genbruger numre efter nogle måneder, så et gammelt nummer kan vise en nyere pakke.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, eller op til hvert 2. minut (hvert 5., når et tjek åbner DPD UK's sporing i en browser) fra kl. 6:00 britisk tid på den dag, DPD siger, at pakken er ude til levering, så længe DPD UK's egen sporing svarer; ellers en gang i timen. Via sporingstjenester er det en gang i timen, hver 3. time efter en stille dag og op til hvert 15. minut den dag, pakken er ude til levering, på samme betingelse. På leveringsdagen tjekker Peek sjældnere efter nogle timer uden nyt. Efter to dage uden nyt (12 timer, mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek en gang i timen, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Dets notifikationer kan dække hver scanning, kun vigtige trin (levering, afhentning, told, mislykkede forsøg og returneringer) eller kun leveringsdagen. Det kan ikke ændre leveringen for dig: brug DPD's sporingsside eller app.

## Spørgsmål om DPD UK sporing

### Hvor lang tid tager DPD UK om at levere?

Det afhænger af den tjeneste, butikken valgte. DPD Next Day sigter mod næste hverdag; Kanaløerne, Isle of Man og Scilly-øerne tager to dage som standard.

### Hvordan sporer jeg min DPD UK-chauffør live?

På leveringsdagen sender DPD's Predict-sms eller -mail dit entimes tidsrum, chaufførens navn, din plads i køen og et livekort, der indsnævrer estimatet til et 15-minutters tidsrum.

### Hvor længe opbevarer DPD en pakke i en Pickup-shop eller på et depot?

DPD UK offentliggør ikke en fast opbevaringsperiode for Pickup-shops: sporingssiden viser den dato, du senest skal hente pakken på. Hvis DPD ikke kan levere en pakke, kan de sende den tilbage til afsenderen efter mindst 5 kalenderdage.

### Hvad er DPD UK's kundeservicenummer?

Ring på 0121 275 0500 (mandag til fredag 8:00 til 18:30, lørdag 8:00 til 16:00, søndag 9:00 til 15:00, undtagen helligdage), brug 24/7-chatten på DPD's kontaktside med dit referencenummer og postnummer, eller ring fra DPD-appen for at komme forrest i køen.

### Er DPD en del af Royal Mail?

Nej. DPD UK drives af DPDgroup UK Ltd og tilhører Geopost, som er en del af den franske [La Poste](carrier:la-poste)-gruppe.

:::sources
- [DPD UK: Help](https://www.dpd.co.uk/content/how-can-we-help/index.jsp) – pakkenummer, beskedkort, entimes tidsrum, nabo, sikkert sted, Pickup-shops, id, mislykket levering, hvor chaufføren efterlod kortet, adresseændring, virksomhed (læst 8. november 2026)
- [DPD UK: Contact Us](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp) – telefon, åbningstider og forventet ventetid, chat, app-chat og opkald fra appen forrest i køen (læst 14. november 2026)
- [DPD UK: Predict & Follow My Parcel](https://www.dpd.co.uk/content/products_services/predict_fmp.jsp) – entimes tidsrum, 15-minutters tidsrum, chaufførnavn, leveringsmuligheder, opgraderinger før 10:30 eller 12:00, eftermiddag, lørdag eller søndag (læst 14. november 2026)
- [DPD UK: Follow My Parcel](https://track.dpd.co.uk/) – sporingsfelter, sidste afhentningsdato, forsinkelser, importafgifter, statusformuleringer
- [DPD UK: Cyber Security, phishing and smishing](https://www.dpd.co.uk/content/about_dpd/phishing.jsp) – sms-afsendernavne, svindeladvarsel, 7726, opdateringer via WhatsApp eller sms, sider i links, report@phishing.gov.uk (læst 3. december 2026)
- [DPD UK: DPD Pickup](https://www.dpd.co.uk/content/products_services/dpd_pickup.jsp) – omdirigering undervejs til Pickup-sted
- [DPD UK: The DPD app](https://www.dpd.co.uk/dpdapp/) – leveringsmuligheder i appen, pakkeboks
- [DPD UK: App FAQs](https://www.dpd.co.uk/lp/app/index.html) – DPD UK- og DPD Local-pakker, opkald og chat i appen
- [DPD UK: Standard Terms & Conditions of Carriage](https://www.dpd.co.uk/pdf/dpd-stcc.pdf) – kunde og modtager, nabo, estimater, reklamationsfrister (læst 8. november 2026)
- [DPD UK: Complaints Charter](https://www.dpd.co.uk/pdf/dpd-complaints-charter.pdf) – klagefrister, chattider, postadresse
- [DPD UK: Return, Disposal and Destruction of Goods Policy](https://www.dpd.co.uk/return-disposal-of-goods-policy.jsp) – returnering efter 5 kalenderdage (læst 8. november 2026)
- [DPD UK: UK Delivery Services](https://www.dpd.co.uk/content/products_services/uk_delivery_services.jsp) – Next Day, 10:30 og 12:00, leveringstider til øer
- [DPD UK: Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) – postnummertjek for berørte områder
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – opkrævning fra leveringsfirmaet, opbevares ca. 3 uger (læst 8. november 2026)
- [Geopost: About us](https://www.geopost.com/en/about-us/) – del af La Poste Groupe
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hvad Peek aflæser: numre der starter med 1550 eller 1597, genkendelse, statusformuleringer og deres trin, beskeder, butikkens navn (læst 8. november 2026)
:::
