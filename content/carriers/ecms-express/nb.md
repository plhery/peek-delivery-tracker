---
title: ECMS Express sporing: numre, skanninger og levering
description: Spor en pakke med ECMS Express (易客满): hvordan 16-tegns numrene ser ut, hva hver skanning betyr, hvem som leverer og hvordan du når ECMS.
slug: ecms-express-sporing
published: 2026-12-01
updated: 2026-12-25
---

ECMS Express (易客满, også ECMS Global) er et internasjonalt ekspresselskap som sender pakker for nettbutikker. Hvis en butikk sendte bestillingen din med ECMS, har nummeret 16 tegn og starter med EC, ES, AP eller AX: lim det inn i feltet over. ECMS frakter pakken over landegrensen og gjennom tollen, og deretter leverer en lokal transportør den.

## ECMS Express sporingsnummer: hvordan det ser ut

Numrene til ECMS består av 16 tegn: EC, ES, AP eller AX, deretter tre til fem bokstaver og sifre for resten. Med oppdiktede tegn:

| Nummer | Hva det er |
| --- | --- |
| `ECLAX48291057364` | EC, tre bokstaver og elleve sifre: et ECMS-nummer. |
| `ECSZXA4829105736` | EC, fire bokstaver og ti sifre: også ECMS. |
| `ECSZXAB482910573` | EC, fem bokstaver og ni sifre: også ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | De samme formatene som begynner med ES, AP eller AX. |
| `ECLAX4829105736` | Bare 15 tegn: ikke ECMS sitt format. Sjekk om et siffer mangler. |

Ingen annen transportør i katalogen til Peek bruker disse formatene. Mellomrom og små bokstaver spiller ingen rolle i Peek.

**Hvor du finner det.** ECMS trykker nummeret på fraktbrevet på pakkeetiketten, og butikken videreformidler det i forsendelses-e-posten eller på ordresiden din. Finner du det ikke, se [hvordan du finner sporingsnummeret](guide:find-tracking-number).

**En sporingslenke.** En lenke til ECMS sin sporing som slutter på `?number=` og et nummer, fyller inn nummeret og åpner bildekontrollen. Andre ECMS-lenker har nummeret etter `orderNumber=` eller `trackingno=`. Du kan lime inn hvilken som helst av dem i Peek: den finner ECMS-nummeret i lenken.

## Forklaring av ECMS Express sporingsstatuser

ECMS sin sporing ber deg først om å løse en bildekontroll («Security verification»). Deretter oppsummerer den pakken med én av åtte betegnelser, fra Shipment Information Received til Delivered eller Exception, og lister opp skanningene, nyeste først, med dato, klokkeslett og sted. Peek viser hver skanning med ordlyden fra ECMS sin oppføring. I den rekkefølgen en pakke får dem:

| ECMS skriver | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | Butikken har sendt pakkeopplysningene til ECMS. ECMS har ikke pakken ennå. | «Label created» |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS har fått dokumentene tollen trenger, eller har kontrollert mottakerens legitimasjon. Fortsatt ingen skanning av selve pakken. | «Label created» |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | Lageret til ECMS i starten av reisen har pakken: den første virkelige skanningen. | «Received by carrier» |
| `Parcel has arrived at export distribution warehouse` | På ECMS sitt eksportlager samme dag som den første skanningen. | «In transit» |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | Pakken har forlatt det lageret. | «In transit» |
| `Flight departure`, `Flight arrival` | Flyet har lettet og deretter landet. | «In transit» |
| `Arriving notification received from terminal` | Flyplassens fraktterminal melder at flylasten har ankommet. | «In transit» |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | Lageret til ECMS ved ankomstflyplassen: pakken kommer inn før importtollen og sendes videre når den er ferdig. | «In transit» |
| `Shipment started customs clearance process.` | Tollen i mottakerlandet fortoller pakken. | «At customs» |
| `Shipment completed customs clearance process.` | Importtollen har sluppet den gjennom. | «In transit» |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | På anlegget i mottakerlandet, der den veies og venter på den lokale transportøren. | «In transit» |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS overlater pakken til den lokale transportøren som leverer den. Nummeret dens kan dukke opp fra nå av. | «In transit» |
| `Return to origin` | Et problem på mottakeranlegget, ikke alltid en retur: i historikken i koden til Peek tok den lokale transportøren imot pakken neste dag og leveringen fortsatte. | «Needs attention» |
| `Local carrier has accepted package for final delivery` | Den lokale transportøren har tatt imot pakken. | «In transit» |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | Underveis i nettverket til den lokale transportøren, slik ECMS videresender det. Den andre linjen kan komme igjen senere dager. | «In transit» |
| `Shipment is out for delivery.` | Ute på leveringsrunden. | «Out for delivery» |
| `Available for pickup` | Den lokale transportøren har pakken klar for henting. | «Ready for pickup» |
| `Shipment delivered to customer` | Levert. | «Delivered» |

**På kinesisk.** Enkelte historikker viser disse trinnene på kinesisk, og Peek gir dem samme status som deres engelske motparter: `发货预报已收到，正在等待货物到达我们的始发站仓库` (opplysninger mottatt, venter på pakken), `干线航班起飞` og `干线航班已到达` (flyet tok av, landet), `货物已进入清关流程` (i tollen), `货物已清关放行` (fortollet), `货物已到达目的站仓库` (på mottakerlageret) og `货物出库前往配送中心安排最终派送` (på vei til den lokale transportøren).

**Tidspunkter.** ECMS gir sine egne skanninger klokkeslettet og UTC-forskyvningen til stasjonen som registrerte dem, og Peek leser dem slik. Skanningene fra den lokale transportøren, slik ECMS videresender dem, har forskyvning null: Peek leser dem som UTC, med mindre en skanning fra den strømmen da ville havnet mer enn ti minutter etter at ECMS registrerte den; i så fall leser Peek tidene fra strømmen som lokal tid, datert etter stedet. En flylinje (`Flight departure`, `Flight arrival`) stemplet nøyaktig ved midnatt angir bare flydagen, og vises i Peek som den dagen uten klokkeslett. Se også [sporing av en pakke fra Kina](guide:tracking-from-china).

## Hvem leverer pakker fra ECMS Express

For siste etappe sier ECMS at de samarbeider «med pålitelige lokale transportører». Sporingen kan nevne denne transportøren i en boks kalt «Last Mile Delivery» som «LM Provider», med transportørens eget nummer under «LM Tracking No.» og en lenke «Track with …». I historikkene som ligger i koden til Peek er den lokale transportøren i USA [SpeedX](carrier:speedx), hvis skanninger ECMS videresender som `Parcel in transit during last mile delivery`.

**Hvor lang tid det tar.** ECMS sier at det avhenger av opprinnelse, destinasjon og tjeneste. Fra USA oppgir tjenestesiden 3 til 6 virkedager til Storbritannia, 3 til 11 til Canada, 3 til 8 til Australia og 4 til 8 til EU.

**Leveringsforsøk og henting** følger reglene til den lokale transportøren, så spør den transportøren: ECMS publiserer ingen slike regler for mottakere. Se [mislykket levering](guide:missed-delivery).

## ECMS Express-pakke kommer ikke frem eller sporingen står stille

**«We could not find a shipment for this tracking number.»** Sporingen til ECMS kjenner ikke nummeret: en skrivefeil, eller butikken har ikke sendt opplysningene til ECMS ennå. Peek viser «Waiting for ECMS Express» og fortsetter å sjekke. Kontroller nummeret; kommer det ingenting etter noen dager, spør selgeren om pakken faktisk ble sendt. Hvis ECMS fortsatt ikke kjenner nummeret etter to dager og ingen sporingstjeneste finner det heller, sier Peek fra og legger til at en pakke fra utlandet kan bruke flere dager på å dukke opp.

**Står fast på `Virtual Manifest has been received`.** ECMS har opplysningene, men ikke pakken. Spør butikken når den leverte fra seg pakken.

**Står fast i tollen.** Etter `Shipment started customs clearance process.` venter pakken på tollen i landet ditt. Ofte stilte spørsmål hos ECMS sier at mottakeren på DDU- eller DAP-sendinger kan måtte betale toll og avgifter før levering; på DDP-sendinger betaler avsenderen dem vanligvis på forhånd. ECMS’ britiske støtteside legger til at ECMS ikke leverer før toll og avgifter er betalt, og begynner å returnere pakken hvis betalingen ikke er mottatt innen 30 dager. Blir du bedt om å betale, se [pakker som holdes i tollen](guide:customs).

**Ingenting etter `Shipment is tendering to third party carrier for final delivery.`** Den lokale transportøren har pakken, eller får den snart, og dens egen sporing kan ligge foran ECMS sin. Finn navnet og nummeret i boksen «Last Mile Delivery» hos ECMS, og legg også det nummeret inn i Peek med mindre Peek allerede følger pakken der. Mer i [hvorfor sporingen slutter å oppdatere seg](guide:tracking-not-updating).

**Levert, men ingenting kom.** Spør den lokale transportøren hvor den la pakken, og gi deretter beskjed til selgeren. Se [levert, men ikke mottatt](guide:delivered-not-received).

**Tapt, skadet eller feil varer.** ECMS sine vanlige spørsmål sender deg til butikken eller selgeren for erstatningsvare eller refusjon. Bare avsenderen kan kreve erstatning fra ECMS, skriftlig innen 30 dager etter at ECMS tok imot pakken, så gi butikken beskjed raskt. Se [tapte pakker](guide:lost-parcel).

**Returnert.** Årsaker ECMS oppgir omfatter forbudte eller begrensede varer, feil eller ufullstendige fraktopplysninger, tollproblemer, ubetalt toll og avgifter samt en mottaker som ikke kan fullføre tolltrinnene. En `Return to origin`-linje alene er ikke bevis på retur: følger det ingen skanninger fra den lokale transportøren i løpet av noen dager, spør selgeren. Se [returnert til avsender](guide:returned-to-sender).

**Avbestille eller endre bestillingen.** Det kan ikke ECMS gjøre: de er bare transportøren. Spør selgeren.

## ECMS Express kontaktnummer og kundeservice

Siden Contact Us hos ECMS oppgir disse numrene for engelskspråklige land, uten tidssone for åpningstidene. Canada og Irland har ingen egen oppføring.

- **USA**: +1 626 956 5388, customerserviceus@ecmsglobal.com, mandag til fredag, 09:00 til 18:00.
- **Storbritannia**: 01753 528888, cs.uk@ecmsglobal.com, mandag til fredag, 08:30 til 17:00.
- **Australia**: +61 2 8317 6262, cs.au@ecmsglobal.com, mandag til fredag 11:00 til 20:00, lørdag 11:00 til 15:00.
- **Meldingsskjema**: «Shipment Support» som henvendelsestype, med et felt for sporingsnummeret. Hver region har også en e-postadresse.

## Spor en ECMS Express-pakke med Peek

[Peek](/) gjenkjenner et ECMS-nummer på formen og spør sporingen til ECMS med det. Verken konto, postnummer eller telefonnummer trengs.

Bildekontrollen til ECMS er et pluss- eller minusstykke med ensifrede tall. Peek leser det selv, og hvis det mislykkes, prøver den én gang til med et nytt bilde. Når ECMS fortsatt ikke svarer, spør Peek sporingstjenester i mellomtiden og viser historikken de har, med deres egne ord.

Peek viser statusen, hver skanning med by, region og land samt mottakerlandet, nyeste først, med alle tider i tidssonen på enheten din; på peektracker.com og i iPhone- og Android-appene avsluttes historikken med «Times are in your time zone:» og navnet på den. Den utelater butikkens referanse og eventuelle betalingslenker i ECMS sin oppføring, og viser verken vekt eller forventet leveringsdato.

Når oppføringen fra ECMS nevner en lokal transportør som Peek kjenner, viser Peek «Delivery with» den transportøren, med dens nummer når skanningene fra ECMS oppgir ett. Så lenge den transportøren bare har forhåndsmeldingen av pakken uten egen skanning, vises i stedet «Announced to …, not received yet». Hvis Peek leser den transportørens egen sporing, spør den også der, og så snart transportøren viser en skanning som er minst like fersk som ECMS sin siste, følger Peek pakken der og beholder ECMS sine skanninger. Ellers legger du til «LM Tracking No.» som en egen pakke: Peek følger mer enn 5 500 transportører.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil hvert 2. minutt fra kl. 06.00 lokal tid den dagen pakken går ut til levering, så lenge ECMS sin egen sporing svarer; ellers hver time. På leveringsdagen sjekker Peek sjeldnere etter noen timer uten nytt. Via sporingstjenester alene er det hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt på dagen pakken er ute til levering mens du har den åpen eller varsler er på. Når Peek først følger pakken hos den lokale transportøren, følger den takten til den transportøren. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan varsle deg om «Every scan», «Important steps» eller «Delivery only». «Important steps» dekker tolltrinnet hos ECMS, `Return to origin`, leveringsrunden, `Available for pickup` og leveringen, men ikke flyvningene eller lagerskanningene. Peek kan ikke kontakte ECMS eller selgeren for deg.

## Spørsmål om ECMS Express-sporing

### Hva er ECMS Express (易客满)?

Et internasjonalt ekspress- og logistikkselskap, grunnlagt i 2013, med egne avdelinger på det kinesiske fastlandet, i Hongkong, Singapore, USA, Storbritannia, Europa, Sør-Korea og Japan. Den kinesiske nettsiden oppgir selskapsnavnet som 天津易客满国际物流有限公司.

### Hvor kan jeg spore en ECMS Express-pakke?

I feltet over, eller på ECMS sin side «Track Your Shipment» på ecmsglobal.com, så snart du har bestått bildekontrollen.

### Hvem leverer ECMS Express-pakker i mitt land?

En lokal transportør som ECMS samarbeider med, som ECMS sin sporing kan navngi under «LM Provider». I historikkene som ligger i koden til Peek er det SpeedX i USA; for andre land, sjekk den boksen eller spør selgeren.

### Hva betyr «Shipment is tendering to third party carrier for final delivery»?

ECMS overlater pakken din til den lokale transportøren som leverer den, og nummeret dens kan deretter dukke opp under «LM Tracking No.» på sporingen til ECMS. Peek viser «In transit».

### Hvem kontakter jeg om en savnet ECMS Express-pakke?

Selgeren først: ECMS sine vanlige spørsmål sender mottakere til butikken for refusjon og erstatning, og bare avsenderen kan kreve erstatning fra ECMS. For selve leveringen spør du den lokale transportøren; ECMS oppgir telefonnumre i USA, Storbritannia og Australia.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – ekspress for nettbutikker
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – grunnlagt i 2013
- [易客满: 关于我们 (om oss)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, egne avdelinger, selskapsnavn
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – lokale transportører for siste etappe, leveringstider fra USA
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – bildekontroll, oppsummeringsord, skanninger, boksen «Last Mile Delivery», melding om ikke funnet, lenke
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – fraktbrev, toll og avgifter, returer, avbestilling, tapte pakker, krav fra avsenderen innen 30 dager
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – regionale telefonnumre og åpningstider, meldingsskjema
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – ingen levering før toll og avgifter er betalt, retur etter 30 dager uten betaling
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navn, nummerformater, lenker, bildekontroll og nytt forsøk, skanningstekster på engelsk og kinesisk og deres stadier, klokker, steder, den lokale transportøren og dens nummer, hva Peek utelater, sporingstjenester
:::
