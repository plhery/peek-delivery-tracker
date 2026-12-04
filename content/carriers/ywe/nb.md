---
title: YWE (YanwenExpress) sporing: numre, skanninger og kontakt
description: Spor en YWE (YanwenExpress)-pakke i USA: hvordan et YWE-nummer ser ut, hva hver skanning fra hub til dør betyr, og hvem du skal spørre.
slug: ywe-sporing
published: 2026-12-04
updated: 2026-12-04
---

YWE (YanwenExpress, drevet av Yanwen Express LLC) er et siste-mil-leveringsselskap i USA: det bringer pakker fra sine hubber til døren din for nettbutikker, forhandlere og markedsplasser. Numrene er YWE og 14 sifre: lim inn ditt i feltet over, eller i YWE sin egen sporing på [yanwenexpress.com](https://www.yanwenexpress.com/tracking.html).

## YWE sporingsnummer: hvordan det ser ut

YWE sine numre er YWE og 14 sifre, 17 tegn til sammen. Med oppdiktede sifre:

| Nummer | Hva det er |
| --- | --- |
| `YWE48291057364911` | YWE og 14 sifre: et YWE-nummer. |
| `YWE4829105736491` | Bare 13 sifre: ikke YWE sitt format. Sjekk om et siffer mangler; hvis ingen transportør svarer for det, sier siden på peektracker.com «This starts like a YWE tracking number but is one character short, so it may be mistyped.» |
| `YWLAX482910573649` | YW, tre bokstaver og 12 sifre: et [Yanwen](carrier:yanwen)-nummer, ikke et YWE-nummer. |

Mellomrom og små bokstaver spiller ingen rolle når du limer inn nummeret i Peek.

**Hvor du finner det.** I butikkens forsendelses-e-post eller på ordresiden din. Hvis du ikke finner det, se [hvordan finne sporingsnummeret ditt](guide:find-tracking-number).

**En sporingslenke.** En lenke til YWE sin sporing som slutter på `?label=` og et nummer åpner den pakken. Du kan lime inn hele lenken i Peek. YWE sin sporing tar opptil 30 numre samtidig.

## Forklaring av YWE sporingsstatuser

YWE sin sporing viser hver skanning med dato og klokkeslett, tidsforskjell fra GMT samt by og delstat, nyeste først. Skanningene er på engelsk. I den rekkefølgen en pakke får dem:

| YWE sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Shipping Order Created.` | Avsenderen har bestilt leveringen hos YWE. YWE har ikke pakken ennå. | «Label created» |
| `Container picked up by YWE,LAX01 Awaiting Item.` | YWE har hentet containeren pakken din fløy i. Selve pakken er ikke skannet ennå. | «In transit» |
| `Container received` | Hubben har tatt imot containeren. | «In transit» |
| `Parcel received by in LAX01.` | Pakkens egen første skanning på YWE sin hub. `Parcel received by NJC01.`, uten «in», er den samme skanningen på en annen hub. | «In transit» |
| `Parcel departed from Facility.` | Den har forlatt hubben. | «In transit» |
| `Parcel received by transit facility.`, `In processing at transit facility.`, `Parcel departed from Transit Facility.`, `In transit to next facility.` | På en hub underveis, før stasjonen som leverer til ditt område. | «In transit» |
| `Parcel received by local  Facility.` | På leveringsstasjonen, depotet som leverer til ditt område. | «In transit» |
| `Parcel is out for delivery.` | På leveringsrunden. | «Out for delivery» |
| `Parcel has been delivered.(Front door)` | Levert. Parentesen sier hvor pakken ble satt igjen. | «Delivered» |
| `Parcel delivery abnormal [Restricted Address].Parcel will be returned to the warehouse.` | Leveringen mislyktes av årsaken i hakeparenteser. Pakken går tilbake til YWE sitt lager, ikke til avsenderen. | «Delivery attempted» |
| `Parcel delivery failed [Wrong Address]. Parcel will be returned to the warehouse.` | Det samme, formulert som failed: tilbake til YWE sitt lager, hvorfra pakken kan gå ut til levering igjen. | «Delivery attempted» |
| `Return to sender` | Pakken sendes tilbake. Den har ikke nådd avsenderen ennå. | «Needs attention» |
| `Returned to sender, shipment has been received in sender warehouse.` | Tilbake hos avsenderen. | «Returned to sender» |

**Koder, årsaker og steder.** `LAX01` og `NJC01` er hubkoder: skanninger på andre hubber bærer sin egen kode i stedet. På samme måte er `[Restricted Address]` én årsak til mislykket levering og `(Front door)` ett sted en pakke settes igjen: andre skanninger gir andre årsaker og steder.

**Alert betyr ikke alltid et problem.** YWE sin sporing sorterer pakker i Awaiting, Transit, Delivered, Alert og Returned etter siste skanning. Den plasserer `Parcel received by local  Facility.`, leveringsstasjonens mottak, under Alert, selv om det er et normalt steg. Peek viser det som «In transit».

**Andre formuleringer.** En skanning som ikke står i tabellen vises i Peek slik YWE skrev den, og Peek leser fasen ut fra ordene der det er mulig.

**Tider.** Hver skanning kommer med hubbens tidsforskjell fra GMT. Peek leser tidene på den måten og viser alle i enhetens tidssone; på peektracker.com og i iPhone- og Android-appene slutter historikken med «Times are in your time zone:» og navnet på den.

## Hvem som leverer YWE-pakker

**USA.** YWE driver siste mil selv, gjennom det nettstedet kaller «Delivery Service Partner networks nationwide»: lokale leveringsteam som slutter seg til nettverket over hele USA for å levere eller hente pakker for det. I Peeks kode går en YWE-historikk fra YWE sin hub, eller fra hentingen hos avsenderen, til døren din og nevner ingen annen transportør.

YWE sier det startet i Los Angeles i 2024 og planlegger å dekke det meste av USA innen utgangen av 2026.

**Leveringsforsøk og henting.** YWE publiserer ingen regler om hvor mange ganger de prøver, om hentelapper eller om hentesteder. Etter et mislykket forsøk sier skanningen at pakken går tilbake til YWE sitt lager. For å spørre om ny levering sender du e-post til YWE (under) med sporingsnummeret, full adresse og eventuelle leveringsinstruksjoner. Se [mislykket levering](guide:missed-delivery).

**Storbritannia, Irland, Canada og Australia.** YWE nevner ingen tjeneste utenfor USA. Hvis du fikk et YWE-nummer for en pakke til et annet land, spør selgeren hvilken transportør som leverer den der.

**YWE og Yanwen.** [Yanwen](carrier:yanwen) er en egen transportør i Peek, med egne numre og egen sporing, og YWE sitt nettsted sier ikke om de to er koblet sammen. Når Yanwen sin sporing nevner YanwenExpress som distributør for en pakke og oppgir et YWE-nummer for den, viser Peek «Delivery with YWE» og spør YWE sin sporing også. Mens YWE bare har forhåndsmeldingen om pakken, uten egen skanning, viser den i stedet «Announced to YWE, not received yet». Så snart YWE viser en skanning som er minst like fersk som Yanwen sin siste, følger Peek pakken på YWE sin sporing og beholder Yanwen sine skanninger.

## YWE-pakke kommer ikke fram eller sporingen sitter fast

**`NOT_FOUND`.** YWE sin sporing viser dette for et nummer den ikke har skanninger for, og lister opp mulige årsaker: pakken er ikke mottatt eller skannet ennå, nummeret er feil, eller den ble sendt så lenge siden at sporingen er borte. Peek viser «Waiting for YWE» og fortsetter å sjekke. Sjekk nummeret mot selgerens melding: YWE og 14 sifre. Hvis ingenting kommer etter noen dager, spør selgeren om pakken ble sendt.

**Står fast på `Shipping Order Created.`** YWE har leveringsopplysningene, ikke pakken. YWE skanner en pakke først når YWE henter den hos avsenderen eller tar imot den på sin hub i USA, så spør selgeren hvor pakken er nå og når den ble sendt. Hvis den ble sendt fra Kina, se [sporing av en pakke fra Kina](guide:tracking-from-china).

**Står fast på `Container picked up by YWE,LAX01 Awaiting Item.`** YWE har containeren, men har ikke skannet pakken din ut av den ennå.

**`Parcel delivery abnormal` eller `Parcel delivery failed`.** Leveringen mislyktes av årsaken i hakeparenteser, og pakken er på vei tilbake til YWE sitt lager. Send e-post til YWE med nummeret, full adresse og eventuelle leveringsinstruksjoner, og gi selgeren beskjed.

**`Return to sender`.** Pakken er på vei tilbake. Når `Returned to sender, shipment has been received in sender warehouse.` vises, har avsenderen den. Be selgeren om refusjon eller ny pakke. Se [returnert til avsender](guide:returned-to-sender).

**Levert, men ingenting kom.** Parentesen i leveringsskanningen, som `(Front door)`, sier hvor den ble satt igjen. På en levert pakke har YWE sin sporing lenken «view receipt»: skriv inn ZIP-koden din som «Recipient's postal code» for å se leveringsbildene når det finnes noen. Send deretter e-post til YWE og gi selgeren beskjed. Se [levert men ikke mottatt](guide:delivered-not-received).

**Tapt.** YWE sine kontoer er kun for bedrifter, så bedriften som bestilte leveringen er YWE sin kunde, ikke du. Be selgeren eller markedsplassen om refusjon eller ny pakke. YWE sitt nettsted har ingen reklamasjonsprosess for mottakere. Se [tapte pakker](guide:lost-parcel), og mer i [hvorfor sporing stopper å oppdatere](guide:tracking-not-updating).

## YWE kontaktnummer og kundeservice

Slik det sto på YWE sitt engelske nettsted 10. november 2026:

- **E-post**: en adresse i bunnteksten på hver side. Klikker du på den, vises hva du skal sende: spørsmålet ditt, sporingsnummeret, og i e-postteksten din fulle adresse, eventuelle leveringsinstruksjoner, telefonnummer og e-postadresse, samt hva du ber om.
- **Telefon**: ingen. Siden Customer support sier «Calling us for further enquiries», men viser ikke noe nummer eller åpningstider.
- **Vanlige spørsmål**: på siden Customer support, skrevet for leveringspartnere heller enn for folk som venter på en pakke.

For bestillingen din spør du selgeren. For selve leveringen sender du e-post til YWE.

## Spor en YWE-pakke med Peek

[Peek](/) gjenkjenner et YWE-nummer på formen, YWE og 14 sifre, som ingen annen transportør i katalogen bruker, og spør YWE sin sporing med det. En lenke til YWE sin sporing virker også. Ingen konto, postnummer eller telefonnummer trengs.

Peek viser statusen, hver skanning med by, delstat og land, samt tidspunktet for leveringen. Gjentatte skanninger droppes. Når en leveringsskanning oppgir hvem som tok imot pakken, blir navnet stående i den for deg; en delt lenke viser leveringen uten navnet.

YWE sin sporing kan også vise en forventet leveringsdato mens pakken er underveis, et kart med sjåførens posisjon og leveringsbildene. Peek utelater dem, samt gatelinjene for en skannings sted. Den viser ingen forventet leveringsdato.

YWE sin sporing nevner ingen annen transportør, så på en pakke lagt til med sitt YWE-nummer viser Peek ingen «Delivery with»-linje og blir hos YWE sin sporing fram til leveringen. Hvis YWE sin sporing ikke kan nås, spør Peek sporingstjenester i mellomtiden.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil hvert 2. minutt fra kl. 6:00 lokal tid den dagen pakken går ut til levering, mens YWE sin egen sporing svarer (gjennom sporingstjenester alene hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen); ellers hver time. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan varsle deg om hver skanning, bare viktige steg (levering, henting, toll, mislykkede forsøk og returer) eller «Delivery only». Den kan ikke kontakte YWE eller selgeren for deg.

## Spørsmål om YWE-sporing

### Hva er YWE (YanwenExpress)?

Et siste-mil-leveringsselskap i USA, drevet av Yanwen Express LLC. Det leverer pakker for nettbutikker, forhandlere og markedsplasser gjennom et nettverk av lokale leveringsteam, og sier det startet i Los Angeles i 2024.

### Er YWE det samme som Yanwen?

Peek behandler dem som to transportører: Yanwen har egne numre og sporing, og YWE sitt nettsted sier ikke om de to er koblet sammen. Når Yanwen sin sporing nevner YanwenExpress som distributør for en pakke og oppgir et YWE-nummer for den, følger Peek det nummeret på YWE sin sporing også.

### Hvor kan jeg spore en YWE-pakke?

I feltet over, eller på YWE sin sporing på yanwenexpress.com, som tar opptil 30 numre samtidig. Bruk hele nummeret: YWE og 14 sifre.

### Hva betyr «Container picked up by YWE»?

YWE har hentet containeren pakken din fløy i. Koden etter kommaet, som LAX01, angir hubben. Pakkens egen skanning, `Parcel received by in LAX01.`, kommer senere. Peek viser «In transit» for begge.

### Hvem kontakter jeg om en savnet YWE-pakke?

Selgeren først: den bestilte leveringen hos YWE. YWE tar spørsmål på e-post, på adressen i bunnteksten på nettstedet sitt, med sporingsnummeret. Det viser ikke noe telefonnummer.

:::sources
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – siste-mil-levering i USA gjennom Delivery Service Partner-nettverk, 30 numre samtidig, e-post i bunnteksten og hva som skal sendes
- [YanwenExpress: About us](https://www.yanwenexpress.com/about.html) – Los Angeles i 2024, mesteparten av USA innen utgangen av 2026
- [YanwenExpress: Tracking](https://www.yanwenexpress.com/tracking.html) – skanninger med GMT-forskjell, by og delstat, kategoriene Awaiting, Transit, Delivered, Alert og Returned, NOT_FOUND og mulige årsaker, leveringsvinduet, sjåførens kart, «view receipt» med mottakerens postnummer, 30 numre
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – intet telefonnummer eller åpningstider vist, vanlige spørsmål for leveringspartnere
- [YanwenExpress: Join us](https://www.yanwenexpress.com/joinus.html) – leveringsteam over hele USA som slutter seg til nettverket
- [YanwenExpress: Privacy Policy](https://customer-portal.yanwenexpress.com/agreement/Yanwen_privacy_policy) – Yanwen Express LLC, kontoer kun for bedrifter
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navn, YWE-nummerform, sporingen og lenken, skanningsformuleringer og steg, hubkoder, årsaker og steder, plasseringen under Alert, GMT-forskjeller, steder og navn Peek beholder eller dropper, hva Peek utelater, ingen annen transportør i YWE sin historikk, overleveringen fra Yanwen når den nevner YanwenExpress
:::
