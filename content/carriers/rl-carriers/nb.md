---
title: R+L Carriers sporing: PRO-numre, statuser og krav
description: Spor en fraktsending med R+L Carriers via PRO-nummer: format og kontrollsiffer, Shipment Delayed og Not Found, 800-543-5589 og fraktkrav.
slug: rl-carriers-sporing
published: 2026-12-04
updated: 2026-12-04
---

Spor en amerikansk fraktsending fra R+L Carriers (R&L Carriers) med PRO-nummeret: ni sifre, eller to bokstaver og sju sifre, som slutter på et kontrollsiffer (av og til skrevet med bindestrek eller en innledende `I`). Lim inn PRO-nummeret i feltet over, eller skriv inn opptil 25 PRO-numre eller henteforespørsels-ID-er på siden for shipment tracing på rlcarriers.com. Hvis godset er forsinket, mangler eller er skadet, start med butikken eller avsenderen som bestilte frakten, eller ring R+L Carriers på 800-543-5589.

## R+L Carriers sporingsnummer: PRO-nummeret

R+Ls sporing slår opp gods på PRO-nummeret. Peek kjenner disse formene for det. Med oppdiktede sifre:

| Nummer (oppdiktet) | Hva det er |
| --- | --- |
| `48291057-3` | Ni sifre, det siste et kontrollsiffer, her skrevet etter en bindestrek. |
| `482910573` | Det samme PRO-nummeret uten bindestreken. |
| `RL482910-5` | To bokstaver og sju sifre, det siste et kontrollsiffer. Det kan også skrives uten bindestrek. |
| `I482910573` | Et PRO-nummer slik R+Ls sporing skriver det, med en `I` foran. `I` er ikke en del av nummeret: Peek tar PRO-nummeret med eller uten den. |

R+Ls sporing kontrollerer det siste sifferet, så et feiltastet siffer kan fanges opp (se nedenfor). Peek fjerner mellomrom og bindestreker før det spør R+L. Katalogen kjenner også R+L Carriers som R&L Carriers, R and L Carriers og RL Carriers.

**Hvor du finner det.** I butikkens forsendelses-e-post eller på ordresiden din; for gods mellom bedrifter, spør bedriften som sendte det. Se [hvordan du finner sporingsnummeret ditt](guide:find-tracking-number).

**Andre transportører med samme form.** Ni sifre alene passer også til [TNT](carrier:tnt), TForce Freight og XPO, og en `I` etterfulgt av ni sifre passer til [Australia Post](carrier:australia-post). Hvis e-posten din nevner en av dem, spor det der. Mer i [formater på sporingsnumre](guide:tracking-number-formats).

## Hva R+L Carriers' sporingsstatuser betyr

R+Ls sporing oppsummerer forsendelsen over historikken, og lister deretter opp hver linje med dato og klokkeslett. Terminaler angis med by og delstat. Linjene har ingen kode: Peek leser ordlyden deres. I rekkefølgen en forsendelse møter dem, der prikkene står for by og delstat eller en terminal:

| R+L sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Picked Up in …` | R+L har hentet godset hos avsenderen, i avsenderens by. Peek viser hele ordlyden, men bruker ikke byen som linjens sted. | «Received by carrier» |
| `Arrived at origin terminal` | Det har nådd R+L-terminalen på avsenderens side. | «In transit» |
| `Departed … in route to …` | Det har forlatt én terminal på vei til den neste, eller til destinasjonsterminalen. | «In transit» |
| `Arrived at …` | Det har nådd en terminal underveis, nevnt med byen sin. | «In transit» |
| `Arrived at destination terminal` | Det er på terminalen på din side, siste stopp før levering. | «In transit» |
| `Shipment Delayed` | Noe har holdt det tilbake. R+Ls oppsummering kaller da forsendelsen forsinket og beholder en forventet leveringsdag. | «In transit» |
| `Delivered` | Levert. | «Delivered» |

**Oppsummeringen.** Over linjene kaller R+Ls sporing forsendelsen underveis, forsinket eller levert. Når den oppsummeringen ligger lenger fremme enn linjene, går Peek etter oppsummeringen: en forsendelse oppsummert som levert viser «Delivered» selv om nyeste linje ikke sier det. Når sporingen har en oppsummering, men ingen linjer ennå, viser Peek statusen alene.

Peeks kode kjenner ingen R+L-ordlyd for ute til levering, mislykket levering, problem eller retur. Andre linjer følger reglene Peek bruker for hver transportør. En linje som ingen av dem leser vises likevel som skrevet og teller som nyhet om at godset beveger seg («In transit»); etter en levering endrer den ingenting. Mer i [sporingsstatuser forklart](guide:tracking-statuses).

## Slik leverer R+L Carriers

Mens godset beveger seg, gir R+Ls sporing en forventet leveringsdag, og Peek viser den frem til forsendelsen er levert. R+Ls sporing nevner ingen annen transportør for leveringen, og Peeks kode overfører ikke forsendelsen til noen.

Denne siden gir ingen leveringstider, leveringsavtaler, forsøk eller regler for henting av gods på en terminal. Spør butikken eller bedriften som bestilte frakten hvordan og når den kommer til døren din: de har bookingen hos R+L.

## R+L Carriers-forsendelse ikke funnet, forsinket, skadet eller tapt

**Ikke funnet.** For et PRO-nummer den ikke kjenner, svarer R+Ls sporing `No records found for Number:` etterfulgt av PRO-nummeret med en `I` foran. Peek viser da «Waiting for R+L Carriers» for et PRO-nummer under R+L Carriers og spør igjen senere. Sjekk hvert siffer mot butikkens e-post. Hvis nummeret er riktig, spør avsenderen om R+L har hentet godset.

**Et siffer er feil.** For et PRO-nummer der kontrollsifferet ikke stemmer, svarer R+Ls sporing med PRO-nummeret etterfulgt av `Pro number failed check digit validation.` Peek viser da «Check the tracking number». Sammenlign nummeret, siffer for siffer, med butikkens e-post eller fraktpapirene.

**Forsinket eller oppdateres ikke.** Etter `Shipment Delayed` holder Peek forsendelsen på «In transit» med R+Ls forventede dag. Etter fire dager uten ny linje får en forsendelse som viser «Received by carrier» eller «In transit» en merking med dagen for nyeste linje («No tracking update since Mon 12 Oct»). Spør butikken eller avsenderen. Se [sporing som ikke oppdateres](guide:tracking-not-updating).

**Skadet, mangelfull eller tapt.** Gi beskjed til butikken eller avsenderen først: de bestilte frakten. For gods som et transportselskap frakter mellom amerikanske delstater, fastsetter føderal lov disse reglene:

- Transportøren er ansvarlig for det faktiske tapet eller skaden på godset overfor den som kvitteringen eller fraktbrevet (bill of lading) gir rett til erstatning. Ansvaret kan begrenses til en verdi avsenderen oppga eller avtalte skriftlig med transportøren.
- En transportør kan ikke gi mindre enn 9 måneder til å sende inn et krav, eller mindre enn 2 år til å gå til sak, regnet fra dagen den skriftlig avslår noen del av kravet. Fraktbrevet eller kontrakten setter den faktiske fristen.
- Et krav er en skriftlig henvendelse, sendt til transportøren innen disse fristene, som identifiserer forsendelsen, holder transportøren ansvarlig og krever et bestemt eller fastsettbart pengebeløp. En merknad om skade eller manko på leveringskvitteringen teller ikke som et krav alene.
- Når transportøren trenger dem, følger fraktbrevet, bevis på fraktkostnadene og fakturaen med kravet. For et helt kolli eller en forsendelse som aldri kom frem, får transportøren, hvis den ikke kan bekrefte tapet på annet vis, en bekreftet skriftlig erklæring fra mottakeren (consignee) om at godset ikke har ankommet fra noen annen kilde.
- Transportøren bekrefter et krav skriftlig innen 30 dager. Den betaler, avslår eller gir et fast skriftlig tilbud innen 120 dager; hvis den ikke kan, skriver den om kravets status da og hver 60. dag etterpå.

Hvis sporingen sier `Delivered` og ingenting har kommet, se [levert men ikke mottatt](guide:delivered-not-received). Mer i [skadede pakker](guide:damaged-parcel) og [tapte pakker](guide:lost-parcel).

## R+L Carriers kundeservice og kontakt

Slik det sto på R+L Carriers' nettsted den 17. november 2026:

- **Telefon:** 800-543-5589, nummeret R+L oppgir øverst på sidene sine.
- **R+L Cares:** et skjema på R+Ls nettsted for et uavklart problem, et spørsmål eller tilbakemelding; R+L sier det går rett til toppledelsen.
- **Krav:** R+Ls nettsted lenker til Cargo Claims, dets veiledning for innsending av fraktkrav.

R+L frakter godset for den som bestilte det, så spør dem først: butikken ved en nettbestilling, avsenderbedriften ved frakt mellom bedrifter. De har bookingen og kan ta saken opp med R+L.

## Spor en R+L Carriers-forsendelse med Peek

Formen på et nisifret PRO-nummer forteller ikke Peek at det er R+Ls: ni sifre passer til andre transportører også. Lim det inn likevel: Peek følger mer enn 4 500 transportører. For to bokstaver og sju sifre spør Peek R+L med en gang og viser «R+L Carriers has this parcel.» når R+L kjenner PRO-nummeret. For ni sifre skrevet med bindestrek før kontrollsifferet lister Peek R+L blant transportørene som passer og spør det sammen med TNT, TForce Freight og XPO. Peek fjerner bindestreken når du legger til nummeret, og for ni sifre uten bindestrek spør det TNT, TForce Freight og XPO når nummeret består deres kontroll, men ikke R+L: trykk på «Change» og søk etter R+L Carriers på navn. På en forsendelse du allerede har lagt til, bruk «Change carrier». Hvis en sporingstjeneste deretter viser at godset beveger seg og nevner R+L Carriers, plasserer Peek forsendelsen under R+L og spør R+Ls sporing ved senere sjekker.

Med `I` foran passer nummeret til R+L Carriers og Australia Post: Peek spør R+L, ikke Australia Post, og plasserer forsendelsen under R+L når R+L kjenner PRO-nummeret. En lenke til R+Ls side for shipment tracing med PRO-nummeret i (`pro=`) fungerer også: Peek angir R+L med en gang («Detected carrier»).

Peek spør R+Ls sporing kun med PRO-nummeret: ingen konto eller postnummer. Det viser statusen, hver linje (med terminalens by og delstat når linjen nevner dem), forventet leveringsdag og vekten i dine egne enheter (R+L oppgir pund). Det viser deg mottakerens navn og, mens forsendelsen er underveis, mottakerens by på kartet (en delt lenke utelater begge). Det utelater antall kolli, referanser, avsenderen, resten av mottakerens adresse, fraktbrevnummeret og dokumenter. R+Ls sporing gir Peek ikke noe leveringsbevis. «Open the R+L Carriers website», på forsendelsens side, åpner PRO-nummeret i R+Ls sporing.

Når R+Ls sporing ikke kan nås eller ikke kan lese forsendelsen, spør Peek [sporingstjenester](guide:universal-tracker) og viser deres historikk, med deres egne ord.

R+Ls linjer har en dato og et klokkeslett, men ingen tidssone. Peek leser hver enkelt etter klokken i terminalens by, ellers i terminalens delstat (den viktigste der en delstat har mer enn én), ellers etter linjen før eller etter, ellers i Eastern Time, og viser hvert tidspunkt i enhetens tidssone.

Peek sjekker opptil hvert 10. minutt mens du har forsendelsen åpen, eller på leveringsdagen med varsler på, mens R+Ls egen sporing svarer (kun gjennom sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt på leveringsdagen); ellers, og når en forsendelse ikke har hatt noen ny linje på to dager (12 timer mens den fortsatt viser «Label created» eller «Received by carrier»), sjekker det hver time, og hver 6. time etter sju dager uten nytt ved «Label created». Når varslene for forsendelsen er av og ingen har åpnet Peek eller forsendelsens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Det kan varsle deg ved «Every scan», «Important steps» eller «Delivery only». Peek kan ikke kontakte R+L, butikken eller avsenderen for deg, bestille en levering eller sende inn et krav.

## Spørsmål om R+L Carriers-sporing

### Hva er et R+L Carriers PRO-nummer, og hvor finner jeg det?

Et PRO-nummer er R+L Carriers' fraktsporingsnummer: ni sifre, eller to bokstaver og sju sifre, der det siste sifferet er et kontrollsiffer (av og til vist etter en bindestrek, eller med en innledende `I` i R+Ls sporing). Du får det fra butikkens forsendelses-e-post eller bedriften som bestilte frakten.

### Hvorfor sier R+L Carriers «No records found for Number» eller at kontrollsifferet feilet?

`Pro number failed check digit validation.` betyr at minst ett siffer ble skrevet feil: sammenlign hvert siffer med forsendelses-e-posten. `No records found for Number:` betyr at R+Ls sporing ikke har noen registrering ennå — bekreft at e-posten nevner R+L Carriers, og spør avsenderen om R+L har hentet godset.

### Hva betyr «Shipment Delayed» i R+L Carriers-sporing?

Noe har holdt godset tilbake underveis, og linjen oppgir ingen grunn. R+Ls oppsummering merker forsendelsen som forsinket mens den beholder en forventet leveringsdag, og Peek holder den på «In transit» — spør butikken eller avsenderen om en oppdatering.

### Hva er telefonnummeret til R+L Carriers kundeservice?

Ring 800-543-5589 (oppført øverst på R+L Carriers' nettsted), eller send inn skjemaet R+L Cares på rlcarriers.com ved uløste problemer. For en nettbestilling, kontakt butikken eller avsenderen først siden de har fraktbookingen.

### Hvor lang tid har jeg på å sende inn et fraktkrav til R+L Carriers?

For mellomstatlig frakt i USA lar føderal lov (49 U.S.C. 14706 og 49 CFR Part 370) ikke en transportør gi mindre enn 9 måneder til å sende inn et skriftlig krav, eller mindre enn 2 år til å saksøke etter at den skriftlig avslår noen del av det, og fraktbrevet eller kontrakten setter den faktiske grensen; transportører må bekrefte et krav innen 30 dager og avgjøre eller oppdatere det innen 120 dager. Start med den som bestilte frakten og sjekk R+Ls side Cargo Claims.

:::sources
- [Universal Parcel Scraper: R+L Carriers](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/rl-carriers) – navn, PRO-former og `I` foran, sporingslenker, sporingens ordlyd og steg, oppsummeringen, svar ved ikke funnet og kontrollsiffer, forventet leveringsdag, vekt, tidssoner, hva Peek utelater
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – transportører som deler formene, ingen overføring, sporingstjenester som reserve
- [R+L Carriers: Shipment Tracing](https://www.rlcarriers.com/freight/shipping/shipment-tracing) – PRO-nummer eller henteforespørsels-ID, opptil 25 numre, andre referanser med MyRLC (lest 17. november 2026)
- [R+L Carriers: R+L Cares](https://www.rlcarriers.com/contact/rl-cares) – skjemaet for problemer, spørsmål og tilbakemelding, sendt til R+Ls toppledelse; 800-543-5589 øverst på siden; lenken Cargo Claims til veiledning i å sende inn et fraktkrav (lest 17. november 2026)
- [GovInfo: 49 U.S.C. 14706, Liability of carriers under receipts and bills of lading](https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleIV-partB-chap147-sec14706.htm) – ansvar overfor den berettigede etter fraktbrevet, begrenset verdi, 9 måneder for krav og 2 år for søksmål
- [GovInfo: 49 CFR Part 370, Investigation and voluntary disposition of loss and damage claims and processing salvage](https://www.govinfo.gov/content/pkg/CFR-2025-title49-vol5/xml/CFR-2025-title49-vol5-part370.xml) – hva et krav inneholder, merknader på leveringskvitteringer, støttedokumenter, 30, 120 og 60 dager
:::
