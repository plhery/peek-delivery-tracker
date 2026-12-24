---
title: DPD UK sporing: statuser, Pickup-steder og kontakt
description: Spor en DPD UK-pakke med pakkenummer eller hentelapp: hva hver status betyr, 1-times Predict-vinduer, 6 000+ Pickup-steder og 0121 275 0500.
slug: dpd-uk-sporing
published: 2026-12-03
updated: 2026-12-25
---

DPD UK (en del av Geopost og La Poste-gruppen) leverer pakker over hele Storbritannia for nettbutikker. Spor pakken din på [DPDs sporingsside](https://track.dpd.co.uk/) med pakkenummeret (de som er observert har 14 sifre, mange begynner med `1550` eller `1597`) eller nummeret og postnummeret fra et «sorry we missed you»-kort, eller lim inn pakkenummeret i feltet over. På leveringsdagen sender DPD Predict et én-times leveringsvindu på SMS og e-post, og lar deg omdirigere til en nabo, et trygt sted eller ett av mer enn 6 000 DPD Pickup-steder.

## Hvor er DPD-sporingsnummeret mitt?

Butikken som sendte pakken har nummeret. Du kan også trykke på lenken i e-posten eller SMS-en fra DPD. Hvis sjåføren la igjen et «sorry we missed you»-kort, står nummeret ved siden av strekkoden, og DPDs sporingsside godtar også det kortnummeret. Mistet det? Se [hvordan du finner sporingsnummeret ditt](guide:find-tracking-number).

DPDs egne sider beskriver ikke nummerformatet. Pakkenumrene som ses i DPD UKs sporing har 14 sifre, og mange begynner med `1550` eller `1597`; DPDs side kan skrive et kontrolltegn etter dem.

| Nummer (oppdiktet) | Hva det er |
| --- | --- |
| `15501234567890` | Et DPD UK-pakkenummer: 14 sifre som begynner med `1550` (eller `1597`). |
| `15501234567890Q` | Det samme nummeret med DPDs kontrolltegn på slutten. |
| `19999999999980` | Hvilke som helst andre 14 sifre: kan være DPD UK, et annet DPD-land eller en annen transportør. |

Andre DPD-land bruker også 14 sifre, og det samme gjør [DHL eCommerce UK](carrier:dhl-ecommerce-uk), SEUR og BRT, så sifrene alene beviser ikke hvem som har pakken din. DPDs meldinger gjør det: SMS-ene deres kommer nå fra «DPD UK» (eller «DPD Local» eller «DPDgroup UK»), med butikkens navn i teksten. DPD Local er DPDs søstermerke. I Irland sendes pakker med [DPD Ireland](carrier:dpd-ie), som har sine egne numre.

## DPDs sporingsstatuser forklart

DPD UKs sporing er kun på engelsk. Her er linjene de fleste pakker viser, i rekkefølge:

| DPD sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `We've received your order details, but have not yet received your parcel` | Butikken har bestilt leveringen. DPD har ikke pakken ennå. | «Label created» |
| `We've received your order details, and we're expecting your parcel shortly` | Etiketten er bestilt, og DPD forventer at avsenderen leverer inn pakken hos en DPD Pickup Shop. | «Label created» |
| `Your parcel has been dropped off at a DPD Pickup Shop` | Pakken ble levert inn hos en DPD Pickup Shop. | «Received by carrier» |
| `We have your parcel and it's on its way to our depot`, `We have your parcel and it's on its way to you` | DPD har hentet den og kjører den til et depot, eller videre mot deg. | «In transit»; depotlinjen viser «Received by carrier» når ingen innlevering i Pickup Shop kom før den |
| `Your parcel has arrived at our depot`, `Your parcel is at our depot` | På et DPD-depot til sortering. | «In transit» |
| `Your parcel is at our depot ready for delivery` | På depotet, klar for sin leveringsrute. Senere lyder den samme linjen `Your parcel is at our depot`. | «In transit» |
| `A notification has been sent to advise you when the delivery will take place` | DPD har sendt sin SMS eller e-post med leveringsdagen eller én-timesvinduet. | Den forrige statusen blir stående |
| `As requested, your parcel will now be delivered on Thu 05 November 2026 at 11:00` | Du valgte en annen leveringsdag, noen ganger med et klokkeslett. Dag og tidspunkt varierer. | Den forrige statusen blir stående |
| `Your parcel will be with you today`, `Your parcel will be with you today between 14:18 and 15:18` | Ute til levering i dag, med tidspunktet DPD forventer å komme når de oppgir et. Tidspunktene varierer. | «Out for delivery» |
| `As requested, your parcel will now be left in your selected safe place` | Du (eller innstillingene i DPD-appen din) valgte et trygt sted, og sjåføren legger den der. | Den forrige statusen blir stående |
| `We missed you. Your driver won't be back today but we'll be back Wed 28 October with your parcel` | Sjåføren fikk ikke levert og kommer tilbake på dagen DPD oppgir; dagen varierer. DPDs linje oppgir også sjåførens navn, som Peek utelater. | «Delivery attempted» |
| `Your parcel has been delivered` | Levert. Overskriften legger til tidspunkt og dag. | «Delivered» |
| `Your parcel is waiting for you at home (left in safe place)` | Levert og lagt på ditt trygge sted. | «Delivered» |
| `Your delivery has been cancelled` | Avsenderen kansellerte leveringen. DPD ber deg kontakte butikken de nevner. | «Needs attention» |

`We have X-rayed your parcel as part of our normal security procedures` er en rutineskanning: ingenting å gjøre («In transit» i Peek). På en pakke DPD UK sender til utlandet betyr `Your parcel has left our sortation facility and is on it's onwards journey` (DPDs stavemåte) at den har forlatt Storbritannia, og historikken viser deretter leveringspartnerens linjer: `The parcel is in transit to its final destination`, `The parcel is undergoing customs clearance` og `Duties and Taxes paid` («At customs» i Peek), `The parcel has now cleared customs`, `The parcel has arrived at the delivery depot`, `The parcel is on the vehicle for delivery` («Out for delivery») og `The parcel has been delivered` («Delivered»). Linjene uten et steg i parentes vises som «In transit».

## DPDs leveringsalternativer, Pickup-steder og mislykkede leveringer

**Predict.** DPD sender et én-times leveringsvindu på SMS og e-post. Det kommer på leveringsdagen så snart sjåføren har lastet varebilen, vanligvis innen kl. 12:00. Et livekart snevrer det deretter inn til et 15-minutters vindu. Du kan ikke endre selve tidsvinduet.

**Endre leveringen.** Kvelden før og på selve dagen lar SMS-en, e-posten eller DPD-appen deg velge en annen dag, en nabo, et trygt sted eller en DPD Pickup Shop, eller oppgradere til levering før 10:30 eller før 12:00, på ettermiddagen, eller på lørdag eller søndag. Hvis avsenderen ba om signatur, tilbys ikke alle disse valgene. For å sende den til [en annen adresse](guide:change-delivery-address), kontakt butikken.

**Ikke hjemme.** DPD prøver automatisk en nabo. Vilkårene deres definerer en nabo som noen som bor eller jobber innen 50 meters gange. Du kan oppgi en foretrukket nabo eller et trygt sted på forhånd. Ellers legger sjåføren igjen et kort, og du kan velge en ny dato, et trygt sted, en nabo eller en Pickup Shop med referansenummeret og postnummeret ditt. DPDs sider sier ikke hvor mange forsøk de gjør. Hvis du var hjemme og sjåføren ikke kom, viser DPDs sporingsside hvor sjåføren la «sorry we missed you»-kortet og lar deg velge ny levering eller henting; sjåføren kan ikke komme tilbake samme dag. Sier sporingen levert, men du finner ikke pakken? Sjekk det trygge stedet ditt og naboene først, siden DPD prøver en nabo automatisk, og se deretter [levert men ikke mottatt](guide:delivered-not-received).

**Pickup-steder.** DPD har over 6 000 Pickup-steder, inkludert butikker hos Sainsbury's, Post Office, Co-op, Morrisons, Argos og Matalan. En pakke du omdirigerer dit er vanligvis klar neste dag. Ta med to former for legitimasjon: legitimasjon med bilde og noe med adressen din, for eksempel en strømregning. DPDs sporingsside viser datoen du må hente den innen; DPD publiserer ikke et fast antall dager. DPD-appen tilbyr også levering til pakkeboks.

## DPD-pakke ikke levert, forsinket eller skadet

**Forsinkelser.** DPDs leveringstider er estimater. Når det er forsinkelse i området ditt, kan sporingssiden vise det med en ny estimert dato, og DPDs [Service Disruption-side](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) sjekker postnummeret ditt. Hvis ingenting beveger seg på flere dager, les [hvorfor sporing slutter å oppdateres](guide:tracking-not-updating) og spør butikken.

**Mistet eller skadet.** Butikken har avtalen med DPD, så det er den som sender kravet. Etter DPDs vilkår må avsenderen melde tap eller skade innen 14 dager etter utsendelse og fremme krav innen ett år. Ta vare på emballasjen og ta bilder. Ved en mistet pakke kan DPD be deg signere et brev som bekrefter at den aldri kom frem.

**Ikke levert.** DPD kan returnere en pakke de ikke får levert etter minst 5 kalenderdager.

**Importavgifter.** Pakker fra utenfor Storbritannia kan ha mva. eller toll, som faktureres av leveringsselskapet. GOV.UK sier at selskapet normalt holder pakken i rundt 3 uker og deretter sender den tilbake til avsenderen hvis den ikke betales.

> DPD ber deg aldri betale en «redelivery fee» gjennom en lenke i en e-post, SMS eller iMessage. En melding fra en e-postadresse eller et tilfeldig nummer i stedet for «DPD» er svindel. Videresend mistenkelige SMS-er til 7726. DPD sier at de nå sender oppdateringene sine på WhatsApp, eller på SMS hvis du ikke bruker WhatsApp, aldri som iMessage, og at lenkene deres bare bruker deres egne nettsteder dpd.co.uk, dpdlocal.co.uk og dpdgroup.co.uk: lignende stavemåter er svindel. Rapporter mistenkelige e-poster til report@phishing.gov.uk.

## DPD UK kontaktnummer og kundeservice

Som oppført på dpd.co.uk 14. november 2026:

- **Telefon:** 0121 275 0500, mandag til fredag 8:00 til 18:30, lørdag 8:00 til 16:00, søndag 9:00 til 15:00, unntatt helligdager. DPD forventer 5 til 10 minutters ventetid. Ha pakkenummer og postnummer klart.
- **Chat:** på [kontaktsiden](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp), som sier at den er åpen 24/7; skriv inn referansenummeret og leveringspostnummeret for å starte den.
- **DPD-appen:** chat eller ring fra knappene under sporingskartet; DPD sier at et anrop fra appen går først i køen.
- **Post:** Customer Services, DPD UK, Roebuck Lane, Smethwick, B66 1BY.

## Spor DPD UK-pakker med Peek

[Peek](/) kjenner igjen et 14-sifret DPD-nummer, men formen deles av flere, så Peek spør transportørene som bruker den om de kjenner nummeret: DPD UK først når nummeret begynner med `1550` eller `1597`, ellers først transportørene som betjener landet ditt. Når DPD UK kjenner det, sier transportørlinjen DPD UK «has this parcel» og Peek følger den der. Hvis linjen sier «not found yet · Peek keeps checking» eller nevner en annen transportør, trykk «Change» og velg «DPD UK». En lenke til track.dpd.co.uk eller tracking.dpd.co.uk med `reference=` eller `parcelNumber=` navngir DPD UK med én gang. Ordre- og hentingsreferanser som krever postnummer spores ikke.

DPD UKs skanninger har ingen tidssone: Peek leser dem i britisk tid, viser dem i din tidssone og lister DPDs egen historikk. På peektracker.com og i iPhone- og Android-appene slutter historikken med «Times are in your time zone:» og navnet på den. Statusene beholder DPDs engelske ordlyd, og en kansellert levering vises som «Needs attention». Peek kan varsle deg når statusen endrer seg.

DPD oppgir ikke noe sted for skanningene sine, og Peek leser ikke DPDs forventede dag eller Predict-vindu. Det utelater dine opplysninger, referanser og leveringsbilder. Peek viser butikken som bestilte leveringen som «From …», slik DPDs side navngir den, bortsett fra på en pakke avsenderen leverte inn på en Pickup Shop: kontoen som bestilte den etiketten sendte den ikke (på en returetikett er det butikken pakken går tilbake til). DPD gjenbruker numre etter noen måneder, så et gammelt nummer kan vise en nyere pakke.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, eller opptil hvert 2. minutt (hvert 5. når en sjekk åpner DPD UKs sporing i en nettleser) fra kl. 6:00 britisk tid den dagen DPD sier pakken er ute til levering, så lenge DPD UKs egen sporing svarer; ellers hver time. Via sporingstjenester er det hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen pakken er ute til levering, på samme vilkår. På leveringsdagen sjekker Peek sjeldnere etter noen timer uten nytt. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Varslene kan dekke hver skanning, bare viktige steg (levering, henting, toll, mislykkede forsøk og returer) eller bare leveringsdagen. Det kan ikke endre leveringen for deg: bruk DPDs sporingsside eller app.

## Spørsmål om DPD UK sporing

### Hvor lang tid bruker DPD UK på å levere?

Det avhenger av tjenesten butikken valgte. DPD Next Day tar sikte på neste virkedag; Kanaløyene, Isle of Man og Scilly-øyene tar to dager som standard.

### Hvordan sporer jeg DPD UK-sjåføren min live?

På leveringsdagen sender DPDs Predict-SMS eller -e-post ditt én-times vindu, sjåførens navn, din plass i køen og et livekart som snevrer estimatet inn til et 15-minutters vindu.

### Hvor lenge oppbevarer DPD en pakke på et Pickup-sted eller depot?

DPD UK publiserer ikke en fast oppbevaringstid for Pickup-steder: sporingssiden viser datoen du senest må hente pakken på. Hvis DPD ikke klarer å levere en pakke, kan de returnere den til avsenderen etter minst 5 kalenderdager.

### Hva er telefonnummeret til DPD UKs kundeservice?

Ring 0121 275 0500 (mandag til fredag 8:00 til 18:30, lørdag 8:00 til 16:00, søndag 9:00 til 15:00, unntatt helligdager), bruk 24/7-chatten på DPDs kontaktside med referansenummeret og postnummeret ditt, eller ring fra DPD-appen for å komme først i køen.

### Er DPD en del av Royal Mail?

Nei. DPD UK drives av DPDgroup UK Ltd og tilhører Geopost, som er en del av den franske [La Poste](carrier:la-poste)-gruppen.

:::sources
- [DPD UK: Help](https://www.dpd.co.uk/content/how-can-we-help/index.jsp) – pakkenummer, hentekort, én-timesvindu, nabo, trygt sted, Pickup-steder, legitimasjon, mislykket levering, hvor sjåføren la kortet, adresseendring, selskap (lest 8. november 2026)
- [DPD UK: Contact Us](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp) – telefon, åpningstider og forventet ventetid, chat, app-chat og anrop fra appen først i køen (lest 14. november 2026)
- [DPD UK: Predict & Follow My Parcel](https://www.dpd.co.uk/content/products_services/predict_fmp.jsp) – én-timesvindu, 15-minutters vindu, sjåførnavn, leveringsalternativer, oppgraderinger før 10:30 eller 12:00, ettermiddag, lørdag eller søndag (lest 14. november 2026)
- [DPD UK: Follow My Parcel](https://track.dpd.co.uk/) – sporingsfelter, siste hentedato, forsinkelser, importavgifter, statusformuleringer
- [DPD UK: Cyber Security, phishing and smishing](https://www.dpd.co.uk/content/about_dpd/phishing.jsp) – SMS-avsendernavn, svindeladvarsel, 7726, oppdateringer på WhatsApp eller SMS, nettsteder i lenkene, report@phishing.gov.uk (lest 3. desember 2026)
- [DPD UK: DPD Pickup](https://www.dpd.co.uk/content/products_services/dpd_pickup.jsp) – omdirigering underveis til Pickup-sted
- [DPD UK: The DPD app](https://www.dpd.co.uk/dpdapp/) – leveringsalternativer i appen, pakkeboks
- [DPD UK: App FAQs](https://www.dpd.co.uk/lp/app/index.html) – pakker fra DPD UK og DPD Local, anrop og chat i appen
- [DPD UK: Standard Terms & Conditions of Carriage](https://www.dpd.co.uk/pdf/dpd-stcc.pdf) – kunde og mottaker, nabo, estimater, reklamasjonsfrister (lest 8. november 2026)
- [DPD UK: Complaints Charter](https://www.dpd.co.uk/pdf/dpd-complaints-charter.pdf) – klagetider, chattider, postadresse
- [DPD UK: Return, Disposal and Destruction of Goods Policy](https://www.dpd.co.uk/return-disposal-of-goods-policy.jsp) – retur etter 5 kalenderdager (lest 8. november 2026)
- [DPD UK: UK Delivery Services](https://www.dpd.co.uk/content/products_services/uk_delivery_services.jsp) – Next Day, 10:30 og 12:00, leveringstider til øyer
- [DPD UK: Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) – postnummersjekk for berørte områder
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – regning fra leveringsselskapet, holdes ca. 3 uker (lest 8. november 2026)
- [Geopost: About us](https://www.geopost.com/en/about-us/) – del av La Poste Groupe
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hva Peek leser: numre som begynner med 1550 eller 1597, gjenkjenning, statusformuleringer og stegene deres, varsler, butikkens navn (lest 8. november 2026)
:::
