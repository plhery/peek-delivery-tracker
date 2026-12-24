---
title: GOFO Canada sporing: GFCA-numre, statusser og forsinkelser
description: Spor en GOFO-pakke i Canada: hvordan et GFCA-nummer ser ud, hvad GOFO's scanninger betyder i Peek, og hvad du gør ved forsinkelse, mislykket levering eller tab.
slug: gofo-canada-sporing
published: 2026-12-04
updated: 2026-12-24
---

GOFO Canada er GOFO's canadiske netværk – en pakketransportør med netværk i flere lande – og det bruger det samme sporingssystem som GOFO i USA. GOFO siger, at dets canadiske netværk er live i Toronto og Vancouver, med mere dækning på vej. Dets numre begynder med `GFCA`: spor et på GOFO's canadiske sporingsside, på gofo.com, eller indsæt det i feltet ovenfor. Intet nummer endnu? Se [hvordan du finder et sporingsnummer](guide:find-tracking-number).

## GOFO Canada-sporingsnummer: hvordan det ser ud

Peek placerer et nummer under GOFO Canada, når det har denne form, med store eller små bogstaver, med eller uden mellemrum:

| Form (opfundet) | Hvad det er |
| --- | --- |
| `GFCA48291736405829` | GFCA efterfulgt af 14 cifre, GOFO Canadas fragtbrevsnummer. Peek læser et bogstav O tastet lige efter GFCA som et nul |

GOFO giver også hver pakke et sporingsnummer, som enten gentager `GFCA`-fragtbrevet eller er butikkens egen reference. Peek følger kun `GFCA`-fragtbrevet, så det er det nummer, du skal indsætte.

**Numre, der ligner hinanden.** GOFO's andre netværk har deres egne former. `GFUS` og 14 cifre, `GF` og 13, `CR` og 12 eller `MGP` og 13 tilhører [GOFO Express](carrier:gofo) i USA; `GFFR`- og `CIFR`-numre tilhører [GOFO France](carrier:gofo-fr); `GFIT`- og `CIIT`-numre tilhører [GOFO Italy](carrier:gofo-it); `GFNL`- og `GFES`-numre tilhører GOFO's hollandske og spanske netværk. Ingen af dem er et GOFO Canada-nummer. Mere om at skelne former fra hinanden: [formater for sporingsnumre](guide:tracking-number-formats).

## GOFO Canada-sporingsstatusser forklaret

GOFO Canada bruger GOFO US's scanningskoder, og Peek læser dem med samme kortlægning. En canadisk pakke møder normalt disse scanninger, i rækkefølge:

| GOFO's scanning | Peeks trin | Hvad det betyder for dig |
| --- | --- | --- |
| `Shipping Label Created` | Label created | Butikken har oprettet etiketten. GOFO har ikke pakken endnu. |
| `Arrived at GOFO Regional Hub` | In transit | Den er nået frem til en af GOFO's regionale hubs. |
| `Loaded on Vehicle` | In transit | Læsset til turen mellem GOFO-faciliteter, på vej til en leveringsstation. |
| `Arrived at GOFO Delivery Station` | In transit | På den GOFO-station, der leverer den. GOFO siger, at levering typisk følger inden for 1–2 kalenderdage. |
| `Out for Delivery` | Out for delivery | Hos chaufføren. |
| `Delivered` | Delivered | Leveret. |

Da koderne deles, vises en linje, der ses på GOFO's amerikanske pakker, på samme måde, hvis den dukker op på en canadisk. `Delivery Exception, Business Closed` er et mislykket forsøg, vist som "Delivery attempted"; årsagen efter kommaet varierer. `Label Cancelled` betyder, at etiketten blev annulleret efter oprettelsen, og at der ikke kommer nogen pakke under det nummer; Peek viser det som "Needs attention".

GOFO tilføjer sit supporttelefonnummer og sin e-mail til nogle scanningslinjer; Peek fjerner den linje, ligesom GOFO's egen sporingsside gør. En leveret-scanning vises, som GOFO skriver den: `Delivered` med alt, hvad GOFO tilføjer efter kommaet.

## GOFO Canada-pakke forsinket, misset eller væk

**Bevæger sig ikke.** Hvis kun `Shipping Label Created` vises, har GOFO ikke pakken endnu: butikken skal stadig aflevere den, og fra næste dag siger Peek "The sender hasn’t handed it to GOFO Canada yet." Peek bliver ved med at spørge GOFO, og hvis der går fire dage uden en ny scanning, når GOFO først har pakken, før den er ude til levering, siger pakkens side i Peek det. Mere om [sporing, der ikke opdateres](guide:tracking-not-updating).

**Misset levering.** Et mislykket forsøg vises som "Delivery attempted", med GOFO's årsag i scanningslinjen. GOFO siger, at en pakke, der var ude til levering, typisk får et nyt forsøg inden for 24 timer; ved et adresseproblem, som et manglende lejlighedsnummer, kan den vende tilbage til det lokale lager, mens adressen kontrolleres. Hvad der sker derefter, afhænger af GOFO og butikken: se [missede leveringer](guide:missed-delivery) for, hvad du bør tjekke. Hvis en sms beder dig betale for at få en GOFO-pakke genleveret, så læs [fup-sms'er om levering](guide:delivery-scam-texts), før du klikker på noget.

**Leveret men ikke modtaget.** Peek viser, hvornår GOFO scannede pakken som leveret, med de detaljer, GOFO tilføjer til sin leveringslinje, men ikke GOFO's leveringsfoto. GOFO's egen sporingsside på gofo.com/ca/track viser leveringsbeviset, i de fleste tilfælde et foto af, hvor pakken blev efterladt; den beder om det modtagernavn, der blev brugt til ordren. Kig omkring din bolig først: ved din postkasse eller et fælles postkasseområde, og tjek med en nabo, en du bor sammen med, eller bygningens portner eller sikkerhedspersonale. Mangler den stadig, så anmeld det til GOFO (se kontakterne nedenfor), gerne med et foto af ydersiden af dit hjem eller din bygning, og kontakt butikken med dit ordrenummer og `GFCA`-nummeret. Se [leveret men ikke modtaget](guide:delivered-not-received).

**Forsinket eller mistet.** Spørg butikken, der sendte den: den har din ordre og dens forsendelsesoplysninger, og GOFO siger, at afsenderen kan indsende en forespørgsel til GOFO for dig. Se [mistede pakker](guide:lost-parcel) for, hvad du skal spørge om. Hvis pakken er på vej tilbage til butikken, så se [returneret til afsender](guide:returned-to-sender): GOFO siger, at en returneret pakke ikke kan opsnappes, så bed butikken om en erstatning eller en ny forsendelse.

Bestilt fra Temu eller Shein? Se [Temu-ordrer](guide:temu-orders) og [Shein-ordrer](guide:shein-orders). For importafgifter, se [told](guide:customs).

## GOFO Canada kundeservice

Ved en forsinket, manglende eller beskadiget ordre skal du starte med butikken, der sendte den, og have dit `GFCA`-nummer og ordrenummer klar. GOFO's egne canadiske sider ligger på gofo.com.

Ved et leveringsproblem eller et sporingsspørgsmål angiver GOFO disse kanaler på sin [canadiske kundeserviceside](https://www.gofo.com/ca/customer-service):

- **E-mail:** tracking@mail.gofo.com til sporing og complaints@mail.gofo.com til klager; i sine FAQ-svar nævner GOFO også cs@mail.gofo.com
- **Telefon (hotline for modtagere):** +1 (949) 688-6032, mandag til fredag kl. 9.00 til 21.00, lørdag og søndag kl. 11.00 til 19.00 (GOFO angiver ingen tidszone).
- **WhatsApp:** +1 (787) 469-5811, mandag til fredag kl. 9.00 til 21.00, lørdag og søndag kl. 11.00 til 20.00, Eastern Time.
- **Online:** en forespørgselsformular, der beder om fragtbrevsnummeret, og en chat, begge på samme side.

## Spor en GOFO Canada-pakke med Peek

[Peek](/) genkender et GOFO Canada-nummer på formen: `GFCA` og 14 cifre, med store eller små bogstaver, med eller uden mellemrum. Et GOFO Canada-sporingslink fra gofo.com med `searchID=` og nummeret i fungerer også. Peek følger kun `GFCA`-fragtbrevet, ikke butikkens reference.

Peek læser GOFO Canadas egen sporing: statussen, hver scanning med tidspunkt og den by og provins, GOFO angiver for den, disse steder på et kort, leveringstidspunktet og destinationslandet. Scanninger vises, som GOFO skriver dem, uden supportlinjen. Peek viser GOFO's forventede leveringsdato, indtil pakken er ude til levering, leveret, returneret eller på et afhentningssted, og udelader leveringsfotos, koordinater og vægt.

Mens du har pakken åben i Peek, eller på leveringsdagen med notifikationer slået til, tjekker Peek op til hvert 30. minut, også når den er ude til levering (kun via sporingstjenester hver time, og hver 3. time efter en stille dag, indtil den er ude til levering). Ellers tjekker det hver time. Det venter en time efter et mislykket tjek, og en manuel opdatering venter lige så længe. Efter 12 timer med kun "Label created" eller "Received by carrier", eller to dage uden nyt, tjekker det hver time, og hver 6. time efter syv dage ved "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering.

Når den nyeste scanning er fire dage gammel, og pakken stadig står på "Label created", "Received by carrier" eller "In transit", markerer Peek den med den scannings dag, såsom "No tracking update since Mon 12 Oct". Pakkens side siger derefter "Parcels often go quiet on long flights, at customs or over a weekend.", med et link "Get help from GOFO Canada" til GOFO's canadiske kundeserviceside. Efter tre uger uden ny scanning står der "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." En pakke, der kun viser `Shipping Label Created`, får ingen af delene: Peek siger "The sender hasn’t handed it to GOFO Canada yet."

Peek kan give dig besked ved "Every scan", "Important steps" eller "Delivery only". Det kan ikke bestille en ny levering eller kontakte GOFO eller butikken for dig.

## Spørgsmål om GOFO Canada-sporing

### Er GOFO Canada legitimt?

Corporations Canada opfører GOFO EXPRESS CANADA INC. som et aktivt føderalt selskab, nummer 1807362-7, med registreret kontor i Mississauga, Ontario. Det kom ind under Canada Business Corporations Act i juli 2026, videreført fra Ontario. GOFO har også netværk i USA, Frankrig, Italien, Holland og Spanien, som Peek sporer hver for sig.

### Hvad betyder "Loaded on Vehicle"?

GOFO har læsset pakken til turen mellem to af sine faciliteter, før den når den leveringsstation, der bringer den ud til dig. Den næste scanning er typisk `Arrived at GOFO Delivery Station`, derefter `Out for Delivery`.

### Hvorfor virker mit GOFO-sporingsnummer ikke?

Tjek formen først: et GOFO Canada-nummer er `GFCA` og 14 cifre. Et `GFUS`-, `GFFR`- eller `GFIT`-nummer tilhører GOFO's amerikanske, franske eller italienske netværk, som Peek sporer under eget navn. Hvis et `GFCA`-nummer stadig ikke finder noget, så tjek det mod butikkens forsendelsesmail, og spørg derefter butikken.

:::sources
- [Corporations Canada: GOFO EXPRESS CANADA INC.](https://ised-isde.canada.ca/cc/lgcy/fdrlCrpDtls.html?corpId=18073627) – aktivt føderalt selskab 1807362-7, videreført fra Ontario under CBCA den 2026-07-08, registreret kontor i Mississauga
- [Universal Parcel Scraper: GOFO Canada](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gofo-ca) – nummerform, links, scanningsformuleringer og trin delt med GOFO US, supportlinjen, hvad Peek beholder og udelader, GOFO US's MGP-numre, GOFO Canadas hjælpelink
- [GOFO Canada: Customer Service](https://www.gofo.com/ca/customer-service) – e-mail, modtager-hotline og åbningstider, WhatsApp, forespørgselsformular og chat; leveringsbevis, hvor man skal kigge, nyt forsøg inden for 24 timer, 1–2 dage fra en leveringsstation, forsinkelser og tab via afsenderen, returneringer kan ikke opsnappes
- [GOFO Canada](https://www.gofo.com/ca) – live i Toronto og Vancouver, mere dækning på vej
:::
