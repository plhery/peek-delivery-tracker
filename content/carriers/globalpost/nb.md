---
title: GlobalPost-sporing: GP-numre og hvem som leverer
description: Spor en GlobalPost-pakke (GP…US/GB eller SDC): hvorfor Economy stopper etter toll, lokale leveringspartnere, leveringstider, tapte pakker og kundestøtte.
slug: globalpost-sporing
published: 2026-12-05
updated: 2026-12-05
---

Spor en pakke fra GlobalPost (en del av Auctane, brukt av selgere via ShipStation og Stamps.com) ved å lime inn `GP`-nummeret (`GP`, fire tjenestebokstaver, ti sifre og `US` eller `GB` — eller en eldre etikett med `SDC` + 15 sifre) i feltet over eller på goglobalpost.com/tracking. GlobalPost behandler pakker på sine forsendelsessentre og overleverer sluttleveringen til et lokalt postvesen eller budfirma (vist under "Final Mile Tracking By" på sporingen); med GlobalPost Economy slutter sporingen normalt etter importtollen. Hvis en pakke ikke har kommet frem innen 30 dager fra avsendelse, kontakt selgeren først.

## GlobalPost-sporingsnummer: hvordan det ser ut

Peek gjenkjenner GlobalPosts nåværende numre på formen: GP, fire bokstaver for tjenesten, ti sifre, deretter US eller GB for landet pakken ble sendt fra. Med oppdiktede bokstaver og sifre:

| Nummer (oppdiktet) | Hva det er |
| --- | --- |
| `GPECON4829105736US` | GP, fire bokstaver, ti sifre og US: en GlobalPost-pakke sendt fra USA. |
| `GPSTND4829105736GB` | Det samme, som slutter på GB: sendt fra Storbritannia. |
| `SDC482910573649182` | SDC og 15 sifre: en eldre GlobalPost-etikett. Peek angir ingen transportør ut fra nummeret alene: velg GlobalPost med "Change". |
| `GPECON482910573US` | Bare ni sifre: Peek gjenkjenner ingen transportør. Sjekk om et siffer mangler. |
| `LZ482910576US` | Et amerikansk postsporingsnummer, ikke GlobalPosts form: Peek angir [USPS](carrier:usps). Hvis du velger GlobalPost for det, sier Peek at den "doesn’t issue numbers like this one". |

Peek ignorerer mellomrom, bindestreker og små bokstaver.

**Hvor du finner det.** I selgerens forsendelses-e-post eller på bestillingssiden din. Hvis du ikke finner det, se [hvordan finne sporingsnummeret ditt](guide:find-tracking-number) og [formater for sporingsnumre](guide:tracking-number-formats).

**Et annet nummer.** Under "Final Mile Tracking By" kan GlobalPosts sporing oppgi leveringsselskapets eget nummer for pakken, og kan også åpne pakken med det nummeret.

## Sporingsstatuser hos GlobalPost forklart

GlobalPosts sporing lister opp skanningene nyeste først, hver med klokkeslett, ordlyd og oftest et sted, og gjengir partnernes skanninger med egne ord. I rekkefølgen en pakke møter dem:

| GlobalPost sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Label Created` | Selgeren har opprettet etiketten. Ingenting har beveget seg ennå. | "Label created" |
| `Data Received` | GlobalPost har pakkens opplysninger fra selgeren, ikke selve pakken. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | En partner har skannet den: USPS på vei til GlobalPost, eller posten i landet ditt. | "In transit" |
| `Arrived at GlobalPost Facility` | Et forsendelsessenter hos GlobalPost har pakken. Skanninger fra USPS på vei dit kan komme først. | "Received by carrier", eller "In transit" etter en tidligere skanning underveis |
| `Departed GlobalPost Facility` | Den har forlatt senteret. | "In transit" |
| `Departed from Origin Country` | Den har forlatt USA eller Storbritannia. | "In transit" |
| `In Transit`, `In-Transit` | Underveis. | "In transit" |
| `Arrived in Destination Country` | Den har nådd landet ditt. | "In transit" |
| `In Customs` | Tollen i landet ditt har den. | "At customs" |
| `Cleared Customs` | Tollen har sluppet den videre. | "In transit" |
| `Out for Delivery` | Ute på dagens leveringsrute. | "Out for delivery" |
| `Attempted Delivery` | Leveringsselskapet prøvde; ingen kunne ta imot den. | "Delivery attempted" |
| `Exception, No Action Required` | Et problem med leveringen i landet ditt som du ikke trenger å gjøre noe med. | "Needs attention" |
| `Delayed, No Action Required` | Forsinket; ingenting å gjøre fra din side. | "Needs attention" |
| `Delivered` | Levert. | "Delivered" |

En linje kan avsluttes med GlobalPosts merknad om at sporingsoppdateringer kan ta tid: ordlyden før den er statusen. Peek leser enhver annen linje ut fra ordlyden med reglene som gjelder for alle transportører; en linje den ikke kjenner vises slik den er skrevet.

**Returer.** GlobalPosts sporing viser en retur som en levering: en pakke sendt tilbake avsluttes også med `Delivered`, med avsenderens sted. Når det stedet ligger i et annet land enn ditt, viser Peek "Returned to sender".

## Hvem som leverer GlobalPost-pakker i landet ditt

GlobalPost overleverer Economy- og Standard-pakker til en posttransportør, som USPS, for reisen utenlands. Sidene nevner ingen leveringspartner per land, men sporingen kan gjøre det, med partnerens nummer.

**Hva sporingen viser avhenger av tjenesten** selgeren valgte:

| Tjeneste | Sporing | Toll og avgifter | Tid GlobalPost oppgir til selgeren |
| --- | --- | --- | --- |
| Economy | inn i landet ditt, til den har gått gjennom tollen | du betaler | 10 til 14 virkedager |
| Standard | til døren din | du betaler | 6 til 10 virkedager |
| Plus, Plus – Duties & Taxes Included | til døren din | selgeren betaler | 5 til 8 virkedager |
| Flat Rate (tidligere Go) | til døren din | i selgerens pris | 6 til 10 virkedager |

Fra USA når Plus mer enn 30 land, blant dem Storbritannia, Irland, Canada og Australia; Flat Rate dekker Canada, Australia, New Zealand, Hongkong og Mexico. Usikker på hvilken? Spør selgeren.

**Mislykket levering og henting.** Selskapet som leverer i landet ditt gjør forsøkene og oppbevarer en ulevert pakke: spør det, med nummeret dets. Se [mislykket levering](guide:missed-delivery), [uavhentede pakker](guide:uncollected-parcel) og postenes sider: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Toll.** På Economy og Standard er det du som betaler toll og avgifter ("Delivered Duties Unpaid"). I Irland og resten av EU bærer varer kjøpt på nett utenfor EU en tollavgift på €3 per produkttype på pakker med verdi opptil €150 siden 1. juli 2026 og et EU-håndteringsgebyr på €2 per produkttype, uansett verdi, siden 1. november 2026. I EUs MVA-område påløper også importmoms, med mindre den ble belastet ved kjøpet via IOSS. Nord-Irland regnes som EU-område for toll og moms på varer, opplyser Europakommisjonen. GlobalPosts tjenestesider sier ikke hvordan gebyret på €2 kreves inn: spør selgeren om prisen din inkluderte det. Se ellers [pakker holdt i tollen](guide:customs).

## GlobalPost-pakke oppdateres ikke, tapt eller returnert

**Ingenting ennå.** Frem til GlobalPosts sporing har en linje for nummeret, viser Peek "Waiting for GlobalPost" og fortsetter å sjekke. Hvis GlobalPost fortsatt ikke kjenner nummeret etter to dager og ingen sporingstjeneste finner det heller, sier Peek: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Med `Label Created` alene har pakken kanskje ikke nådd GlobalPost ennå. Hvis ingenting kommer etter noen dager, spør selgeren om den ble sendt.

**Ingen oppdatering på flere dager.** GlobalPost sier at oppdateringer kan ta tid på internasjonale forsendelser, og at vær, helligdager, streiker og toll kan forsinke dem. På Economy stopper sporingen etter tollen i landet ditt. Når en pakke som fortsatt er underveis ikke har hatt en ny skanning på fire dager, merker Peek den med dagen for siste skanning ("No tracking update since Mon 12 Oct") og en merknad om at pakker ofte blir stille på lange flyvninger, i tollen eller i en helg; etter tre uker uten noe nytt ber merknaden deg i stedet spørre selgeren. Merknaden lenker til GlobalPosts kundestøtteside ("Get help from GlobalPost"), eller til leveringsselskapets hjelpeside når Peek følger pakken der og kjenner den. En pakke som fortsatt står på "Label created", får verken merknaden eller lenken: Peek sier "The sender hasn’t handed it to GlobalPost yet." Se [hvorfor sporingen slutter å oppdateres](guide:tracking-not-updating).

**Ikke fremme etter 30 dager.** GlobalPost ber deg kontakte selgeren hvis pakken ikke har kommet innen 30 dager fra avsendelsesdatoen: selgeren kan undersøke saken og sende krav til GlobalPost innen 90 dager fra avsendelse. Et krav tar opptil tre uker. Se [tapte pakker](guide:lost-parcel).

**Levert, men ingenting kom.** Spør leveringsselskapet som er nevnt i sporingen, deretter selgeren. Se [levert men ikke mottatt](guide:delivered-not-received).

**Uleverbar eller returnert.** GlobalPost nevner de vanlige årsakene: feil eller ufullstendig adresse, ubetalt toll eller avgifter, tapte tollvarsler, forbudte varer eller en pakke som ikke kan fortolles inn i landet. Mottakerlandets post håndterer den deretter: i de fleste tilfeller går den tilbake til selgeren eller venter på det lokale postkontoret. GlobalPost kan ikke gi noen dato for en retur og får intet nytt sporingsnummer for den fra posten. Vilkårene utelukker uleverbare pakker fra krav, så spør selgeren om refusjon eller en ny pakke. Se [returnert til avsender](guide:returned-to-sender).

## Kundeservice og kontakt hos GlobalPost

GlobalPosts kundeservice svarer på info@goglobalpost.com og på (888) 899-1255, mandag til fredag fra kl. 6 til 18 Pacific time. Deres [kontaktskjema](https://www.goglobalpost.com/contact-support/) tar imot mottakere også: velg "Recipient" og oppgi sporingsnummeret. GlobalPost sier at supportteamet ser den samme informasjonen som på sporingssiden.

For en pakke som ikke har kommet, viser GlobalPost deg først til selgeren: selgeren bestilte leveringen og sender inn eventuelle krav. En pakke fra Kina sendt med China Post er ikke en GlobalPost-forsendelse, sier GlobalPost: spør avsenderen.

## Spor en GlobalPost-pakke med Peek

[Peek](/) angir GlobalPost med én gang fra et GP-nummer ("Detected carrier") og spør GlobalPosts sporing med det nummeret alene: verken postnummer eller konto trengs. En lenke fra GlobalPosts sporing fungerer også. For et eldre SDC-nummer, velg GlobalPost med "Change". Hvis alt du har er leveringsselskapets nummer, lim det inn likevel: Peek følger mer enn 4 500 transportører.

Peek viser statusen, hver skanning med stedet sitt, mottakerlandet og leveringsselskapet med nummeret sitt når GlobalPost oppgir dem. Den utelater fremdriftslinjen, avsenderens og ditt sted samt postnumre. GlobalPost gir ingen forventet leveringsdato, vekt eller leveringsbevis, så Peek viser ingen av delene. "Open the GlobalPost website" åpner nummeret på GlobalPosts sporing.

GlobalPosts klokkeslett har ingen tidssone: Peek leser hver skanning etter klokken på stedet sitt, eller etappen pakken var på, og viser den i enhetens tidssone; på peektracker.com og i iPhone- og Android-appene avsluttes historikken med "Times are in your time zone:" og navnet på den.

Når GlobalPost oppgir et leveringsselskap som Peek kjenner under det navnet, sier pakkekortet "Delivery with" med det selskapet og viser nummeret dets etter GP-nummeret, og Peek spør det selskapet også. Mens det selskapet bare har forhåndsmeldingen om pakken, uten egen skanning, sier kortet i stedet "Announced to …, not received yet". Med et nummer men uten et selskap Peek kjenner, spør Peek posten i landet ditt for et postsporingsnummer, eller den ene transportøren nummerets form peker på. Så snart det selskapet har en skanning som er minst like fersk som GlobalPosts nyeste, følger Peek pakken der og beholder GlobalPosts historikk.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil hvert 2. minutt (hvert 5. når den må åpne GlobalPosts sporing i en nettleser) fra kl. 06.00 lokal tid den dagen pakken går ut til levering, så lenge GlobalPosts egen sporing svarer (bare via sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen); ellers, og etter to dager uten nytt (12 timer mens pakken fortsatt viser "Label created" eller "Received by carrier"), sjekker den hver time, og hver 6. time etter sju dager uten nytt på "Label created". Når Peek følger pakken hos leveringsselskapet, følger den det selskapets takt. Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan varsle deg ved "Every scan", "Important steps" eller "Delivery only". Peek kan ikke kontakte GlobalPost eller selgeren for deg.

## Spørsmål om GlobalPost-sporing

### Er GlobalPost seriøst, og hvordan ser et GP-sporingsnummer ut?

Ja: GlobalPost er en del av Auctane, sender til over 220 land gjennom plattformer som ShipStation og Stamps.com og oppgir å ha levert mer enn 60 millioner forsendelser. Nåværende numre har 18 tegn — `GP`, fire bokstaver for tjenesten, ti sifre og `US` eller `GB` — mens eldre etiketter begynner med `SDC` pluss 15 sifre.

### Hvorfor stoppet sporingen min for GlobalPost Economy etter tollen?

Med GlobalPost Economy slutter sporingen når pakken ankommer landet ditt og går gjennom tollen, så pakken kan fortsatt komme frem uten flere oppdateringer. Standard, Plus og Flat Rate har sporing fra dør til dør; sjekk "Final Mile Tracking By" på GlobalPosts sporing for et eventuelt lokalt transportørnummer.

### Hvem leverer GlobalPost-pakker i landet mitt?

En lokal postoperatør eller kommersiell transportør i mottakerlandet ditt. GlobalPosts sporing kan vise transportøren og dens eget sporingsnummer under "Final Mile Tracking By", og Peek spør den transportøren også når den kjenner den, eller posten i landet ditt for et postsporingsnummer.

### Hvor lang tid bruker GlobalPost på å levere?

GlobalPost oppgir 5 til 6 dager til nærliggende land og opptil 20 dager lenger unna; til selgere oppgir de 10 til 14 virkedager for Economy, 6 til 10 for Standard og Flat Rate og 5 til 8 for Plus (toll og avgifter inkludert) fra forsendelsessenteret behandler pakken.

### Hvordan kontakter jeg GlobalPost eller melder en savnet pakke?

Send e-post til `info@goglobalpost.com`, ring `(888) 899-1255` (mandag til fredag kl. 6 til 18 Pacific time) eller bruk valget "Recipient" på [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/). Hvis pakken ikke har kommet innen 30 dager fra avsendelse, ber GlobalPost mottakere om å kontakte selgeren først, siden selgeren sender inn eventuelle krav innen 90 dager.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, hvordan det fungerer, sporing, forsinkelser, leveringstider, returer, krav, ingen krav for uleverbare pakker
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – sammenligning av tjenester: sporing, toll, transittider
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – e-post, telefon, åpningstider, skjema, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – land, leverte forsendelser
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – sporingen
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – forsendelsessentre, transittid som anslag
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 toll per produkttype opptil €150, €2 EU-håndteringsgebyr, datoer
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per produkttype uansett verdi
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – nummerformer, ordlyder, leveringspartner, returer, klokker
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – USPS-nummerform, overlevering til leveringsselskapet
:::
