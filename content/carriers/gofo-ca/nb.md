---
title: GOFO Canada sporing: GFCA-numre, statuser og forsinkelser
description: Spor en GOFO-pakke i Canada: hvordan et GFCA-nummer ser ut, hva GOFOs skanninger betyr i Peek og hva du gjør ved forsinkelse, mislykket levering eller tap.
slug: gofo-canada-sporing
published: 2026-12-04
updated: 2026-12-24
---

GOFO Canada er det canadiske nettverket til GOFO, en pakketransportør med nettverk i flere land, og det kjører det samme sporingssystemet som GOFO i USA. GOFO sier at det canadiske nettverket er aktivt i Toronto og Vancouver, med mer dekning på vei. Numrene begynner med `GFCA`: spor ett på GOFOs canadiske sporingsside, på gofo.com, eller lim det inn i feltet over. Ikke noe nummer ennå? Se [hvordan du finner et sporingsnummer](guide:find-tracking-number).

## GOFO Canada-sporingsnummer: hvordan det ser ut

Peek plasserer et nummer under GOFO Canada når det har denne formen, med store eller små bokstaver, med eller uten mellomrom:

| Form (oppdiktet) | Hva det er |
| --- | --- |
| `GFCA48291736405829` | GFCA etterfulgt av 14 sifre, GOFO Canadas fraktbrevnummer. Peek leser en bokstav O tastet rett etter GFCA som et nulltall |

GOFO gir også hver pakke et sporingsnummer, som enten gjentar `GFCA`-fraktbrevet eller er butikkens egen referanse. Peek følger kun `GFCA`-fraktbrevet, så det er nummeret du skal lime inn.

**Numre som ligner.** GOFOs andre nettverk har sine egne former. `GFUS` og 14 sifre, `GF` og 13, `CR` og 12 eller `MGP` og 13 tilhører [GOFO Express](carrier:gofo) i USA; `GFFR`- og `CIFR`-numre tilhører [GOFO France](carrier:gofo-fr); `GFIT`- og `CIIT`-numre tilhører [GOFO Italy](carrier:gofo-it); `GFNL`- og `GFES`-numre tilhører GOFOs nederlandske og spanske nettverk. Ingen av dem er et GOFO Canada-nummer. Mer om å skille formater fra hverandre: [formater på sporingsnumre](guide:tracking-number-formats).

## GOFO Canada-sporingsstatuser forklart

GOFO Canada bruker skannekodene til GOFO US, og Peek leser dem med den samme kartleggingen. En canadisk pakke møter vanligvis disse skanningene, i rekkefølge:

| GOFOs skanning | Peeks steg | Hva det betyr for deg |
| --- | --- | --- |
| `Shipping Label Created` | Label created | Butikken opprettet etiketten. GOFO har ikke pakken ennå. |
| `Arrived at GOFO Regional Hub` | In transit | Den har nådd en av GOFOs regionale huber. |
| `Loaded on Vehicle` | In transit | Lastet for turen mellom GOFO-anlegg, på vei til en leveringsstasjon. |
| `Arrived at GOFO Delivery Station` | In transit | På GOFO-stasjonen som leverer den. GOFO sier levering vanligvis følger innen 1–2 kalenderdager. |
| `Out for Delivery` | Out for delivery | Hos sjåføren. |
| `Delivered` | Delivered | Levert. |

Siden kodene deles, vises en linje som ses på GOFOs amerikanske pakker på samme måte dersom den dukker opp på en canadisk. `Delivery Exception, Business Closed` er et mislykket forsøk, vist som «Delivery attempted»; årsaken etter kommaet varierer. `Label Cancelled` betyr at etiketten ble kansellert etter at den ble opprettet og at ingen pakke kommer under det nummeret; Peek viser det som «Needs attention».

GOFO legger til sitt supporttelefonnummer og sin e-postadresse på enkelte skannelinjer; Peek fjerner den linjen, slik GOFOs egen sporingsside gjør. En levert-skanning vises slik GOFO skriver den: `Delivered` med alt GOFO legger til etter kommaet.

## GOFO Canada-pakke forsinket, uteblitt eller borte

**Beveger seg ikke.** Hvis bare `Shipping Label Created` vises, har ikke GOFO pakken ennå: butikken må fortsatt levere den inn, og fra neste dag sier Peek «The sender hasn’t handed it to GOFO Canada yet.» Peek fortsetter å spørre GOFO, og hvis det går fire dager uten ny skanning når GOFO først har pakken, før den er ute til levering, sier pakkesiden i Peek fra om det. Mer om [sporing som ikke oppdateres](guide:tracking-not-updating).

**Mislykket levering.** Et mislykket forsøk vises som «Delivery attempted», med GOFOs årsak i skannelinjen. GOFO sier at en pakke som var ute til levering vanligvis får et nytt forsøk innen 24 timer; ved et adresseproblem, som et manglende leilighetsnummer, kan den gå tilbake til det lokale lageret mens adressen sjekkes. Hva som skjer videre, er opp til GOFO og butikken: se [mislykkede leveringer](guide:missed-delivery) for hva du bør sjekke. Hvis en SMS ber deg betale for å få en GOFO-pakke levert på nytt, les [svindel-SMS-er om levering](guide:delivery-scam-texts) før du klikker på noe.

**Levert men ikke mottatt.** Peek viser når GOFO skannet pakken som levert, med detaljene GOFO legger til på leveringslinjen sin, men ikke GOFOs leveringsbilde. GOFOs egen sporingsside på gofo.com/ca/track viser leveringsbeviset, i de fleste tilfeller et bilde av hvor pakken ble lagt; den ber om mottakernavnet som ble brukt på bestillingen. Se rundt boligen din først: rundt postkassen eller et felles postkasseområde, og sjekk med en nabo, noen du bor med, eller byggets resepsjon eller sikkerhetspersonell. Hvis den fortsatt mangler, meld fra til GOFO (se kontaktene nedenfor), helst med et bilde av utsiden av hjemmet eller bygningen din, og kontakt butikken med ordrenummeret og `GFCA`-nummeret. Se [levert men ikke mottatt](guide:delivered-not-received).

**Forsinket eller tapt.** Spør butikken som sendte den: den har ordren din og fraktopplysningene, og GOFO sier at avsenderen kan sende inn en henvendelse til GOFO for deg. Se [tapte pakker](guide:lost-parcel) for hva du bør spørre om. Hvis pakken er på vei tilbake til butikken, se [returnert til avsender](guide:returned-to-sender): GOFO sier at en returnert pakke ikke kan stanses underveis, så be butikken om en erstatning eller ny forsendelse.

Bestilt fra Temu eller Shein? Se [Temu-bestillinger](guide:temu-orders) og [Shein-bestillinger](guide:shein-orders). For importavgifter, se [toll](guide:customs).

## GOFO Canada kundeservice

Ved en forsinket, savnet eller skadet bestilling, start med butikken som sendte den, og ha `GFCA`-nummeret og ordrenummeret klart. GOFOs egne canadiske sider ligger på gofo.com.

Ved et leveringsproblem eller sporingsspørsmål oppgir GOFO disse kanalene på sin [canadiske kundeserviceside](https://www.gofo.com/ca/customer-service):

- **E-post:** tracking@mail.gofo.com for sporing og complaints@mail.gofo.com for klager; i svarene på vanlige spørsmål oppgir GOFO også cs@mail.gofo.com
- **Telefon (hjelpelinje for mottakere):** +1 (949) 688-6032, mandag til fredag kl. 9.00 til 21.00, lørdag og søndag kl. 11.00 til 19.00 (GOFO oppgir ingen tidssone).
- **WhatsApp:** +1 (787) 469-5811, mandag til fredag kl. 9.00 til 21.00, lørdag og søndag kl. 11.00 til 20.00, Eastern Time.
- **På nett:** et henvendelsesskjema som ber om fraktbrevnummeret, og en chat, begge på samme side.

## Spor en GOFO Canada-pakke med Peek

[Peek](/) gjenkjenner et GOFO Canada-nummer på formen: `GFCA` og 14 sifre, med store eller små bokstaver, med eller uten mellomrom. En GOFO Canada-sporingslenke fra gofo.com med `searchID=` og nummeret fungerer også. Peek følger bare `GFCA`-fraktbrevet, ikke butikkens referanse.

Peek leser GOFO Canadas egen sporing: statusen, hver skanning med klokkeslett og byen og provinsen GOFO oppgir for den, disse stedene på et kart, leveringstidspunktet og destinasjonslandet. Skanninger vises slik GOFO skriver dem, uten supportlinjen. Peek viser GOFOs forventede leveringsdato frem til pakken er ute til levering, levert, returnert eller på et hentested, og utelater leveringsbilder, koordinater og vekt.

Mens du har pakken åpen i Peek, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 30. minutt, også når den er ute til levering (kun gjennom sporingstjenester hver time, og hver 3. time etter en stille dag, til den er ute til levering). Ellers sjekker det hver time. Det venter en time etter en mislykket sjekk, og en manuell oppdatering venter like lenge. Etter 12 timer med bare «Label created» eller «Received by carrier», eller to dager uten nytt, sjekker det hver time, og hver 6. time etter sju dager på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering.

Når den nyeste skanningen er fire dager gammel og pakken fortsatt står på «Label created», «Received by carrier» eller «In transit», merker Peek den med dagen for den skanningen, som «No tracking update since Mon 12 Oct». Pakkesiden sier da «Parcels often go quiet on long flights, at customs or over a weekend.», med en «Get help from GOFO Canada»-lenke til GOFOs canadiske kundeserviceside. Etter tre uker uten ny skanning står det «Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.» En pakke som bare viser `Shipping Label Created` får ingen av meldingene: Peek sier «The sender hasn’t handed it to GOFO Canada yet.»

Peek kan varsle deg ved «Every scan», «Important steps» eller «Delivery only». Det kan ikke bestille ny levering eller kontakte GOFO eller butikken for deg.

## Spørsmål om GOFO Canada-sporing

### Er GOFO Canada seriøst?

Corporations Canada oppfører GOFO EXPRESS CANADA INC. som et aktivt føderalt selskap, nummer 1807362-7, med forretningskontor i Mississauga, Ontario. Det kom inn under Canada Business Corporations Act i juli 2026, videreført fra Ontario. GOFO har også nettverk i USA, Frankrike, Italia, Nederland og Spania, som Peek sporer hver for seg.

### Hva betyr «Loaded on Vehicle»?

GOFO har lastet pakken for turen mellom to av sine anlegg, før den når leveringsstasjonen som bringer den ut til deg. Neste skanning er vanligvis `Arrived at GOFO Delivery Station`, deretter `Out for Delivery`.

### Hvorfor fungerer ikke GOFO-sporingsnummeret mitt?

Sjekk formen først: et GOFO Canada-nummer er `GFCA` og 14 sifre. Et `GFUS`-, `GFFR`- eller `GFIT`-nummer tilhører GOFOs amerikanske, franske eller italienske nettverk, som Peek sporer under eget navn. Hvis et `GFCA`-nummer fortsatt ikke finner noe, sjekk det mot butikkens forsendelses-e-post, og spør deretter butikken.

:::sources
- [Corporations Canada: GOFO EXPRESS CANADA INC.](https://ised-isde.canada.ca/cc/lgcy/fdrlCrpDtls.html?corpId=18073627) – aktivt føderalt selskap 1807362-7, videreført fra Ontario under CBCA 2026-07-08, forretningskontor i Mississauga
- [Universal Parcel Scraper: GOFO Canada](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gofo-ca) – nummerform, lenker, skanneformuleringer og steg delt med GOFO US, supportlinjen, hva Peek beholder og utelater, GOFO US sine MGP-numre, GOFO Canadas hjelpelenke
- [GOFO Canada: Customer Service](https://www.gofo.com/ca/customer-service) – e-post, mottakerlinje og åpningstider, WhatsApp, henvendelsesskjema og chat; leveringsbevis, hvor man skal lete, nytt forsøk innen 24 timer, 1–2 dager fra en leveringsstasjon, forsinkelser og tap via avsenderen, returer kan ikke stanses
- [GOFO Canada](https://www.gofo.com/ca) – aktivt i Toronto og Vancouver, mer dekning på vei
:::
