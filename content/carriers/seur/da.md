---
title: SEUR sporing: numre, statusser og Pickup-steder
description: Spor en SEUR-pakke i Spanien: hvordan nummeret ser ud, hvad SEUR's spanske statusser betyder, Pickup-steder, mislykkede leveringer og kontakt til SEUR.
slug: seur-spor-pakke
published: 2026-11-29
updated: 2026-12-25
---

SEUR er en spansk pakke- og eksprestransportør, der er en del af Geopost-koncernen, som også driver DPD. Spor uden konto på SEUR's miSEUR-sporingsside på seur.com, med et SEUR-sporingslink eller ved at indsætte nummeret i feltet ovenfor.

## SEUR-sporingsnummer: hvordan det ser ud og hvor du finder det

SEUR's numre er normalt på 14 eller 21 cifre, og en 7-cifret kode virker også:

| Format (opdigtet) | Hvad det er |
| --- | --- |
| `19999999999980` | 14 cifre |
| `739204815620374815264` | 21 cifre |
| `7392048` | 7 cifre |

Kig i butikkens forsendelsesmail eller på din ordreside. Slet intet nummer? Se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

Fjorten cifre passer også til DPD, BRT og andre, så tjek hvilken transportør butikkens e-mail nævner.

## Hvad SEUR's sporingsstatusser betyder

SEUR's sporingsside findes på spansk og engelsk. Statusserne nedenfor er de spanske, med store bogstaver, sådan som SEUR skriver dem.

| SEUR's status | Hvad det betyder for dig |
| --- | --- |
| `EL ENVÍO HA SIDO REGISTRADO.` | Afsenderen har oprettet forsendelsen. SEUR har ikke pakken endnu. |
| `LA RECOGIDA HA SIDO REGISTRADA.` | En afhentning er bestilt: SEUR har ikke pakken endnu. |
| `LA RECOGIDA HA SIDO MODIFICADA.` | Den bestilte afhentning er ændret. |
| `LA RECOGIDA HA SIDO CONFIRMADA POR EL REPATIDOR.` | Kureren har afhentningen med på dagens rute (*REPATIDOR* er SEUR's stavemåde). |
| `RECOGIDA NO REALIZADA: CLIENTE CERRADO O AUSENTE. SE PUEDE REPROGRAMAR UNA NUEVA FECHA DE RECOGIDA.` | Kureren kunne ikke hente den: afsenderen havde lukket eller var ikke til stede. Det er ikke en mislykket levering til dig: Peek viser stadig "Label created". |
| `LA RECOGIDA HA SIDO REALIZADA.` | Kureren har hentet pakken: SEUR har den. |
| `EL ENVÍO HA SIDO DEPOSITADO EN UN PUNTO SEUR PICKUP.` | Afsenderen har indleveret den i et SEUR Pickup-sted, hvor SEUR henter den. |
| `EL ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE ORIGEN DE SEUR. COMIENZA EL TRÁNSITO A DESTINO` | SEUR har modtaget den på sit afgangsdepot, og den er på vej. |
| `EL ENVÍO ESTÁ EN TRÁNSITO. PRÓXIMAMENTE LLEGARÁ A LAS INSTALACIONES DE DESTINO.` | På vej til det depot, der leverer i dit område. |
| `EN ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE DESTINO. PRONTO SALDRÁ A REPARTO.` | På det depot, der leverer i dit område, med leveringsruten endnu til gode: ikke ude til levering endnu, så Peek viser "In transit" (*EN ENVÍO* er SEUR's stavemåde). |
| `EL ENVÍO SERÁ ENTREGADO EN LA FECHA CONCERTADA. ACTUALIZAREMOS LA SITUACIÓN.` | En leveringsdag er aftalt. |
| `EL ENVÍO HA SUFRIDO UN RETRASO Y ES POSIBLE QUE SE DEMORE LA ENTREGA. DISCULPA LAS MOLESTIAS.` | Forsinket: leveringen kan komme senere end planlagt. |
| `EL ENVÍO ESTÁ EN REPARTO.` | Ude til levering i dag. |
| `EL ENVÍO ESTÁ EN REPARTO INTERNACIONAL.` | Ude til levering, for en pakke fra eller til et andet land. |
| `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` | Mislykket levering: ingen var hjemme eller stedet var lukket. Du kan ombooke. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE LA DIRECCIÓN DE ENTREGA ES INCORRECTA.` | Ikke leveret: leveringsadressen er forkert. Peek viser "Delivery attempted". |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE NO ES LA DIRECCIÓN ACTUAL DEL DESTINATARIO.` | Ikke leveret: adressen er forkert eller forældet. |
| `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO` | Ikke leveret: det valgte SEUR Pickup-sted kunne ikke tage imod pakken. |
| `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.` | Klar til afhentning på et SEUR Pickup-sted. |
| `EL ENVÍO ESTÁ ENTREGADO.` | Leveret. |
| `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.` | Leveret til en nabo. |

Forsinkelsesbeskeden oplyser ingen årsag eller varighed. Pakker, der går gennem tolden, viser også toldtrin som ankomst til told og fortoldning før levering.

## SEUR-levering, Pickup-steder og mislykkede leveringer

**Mislykket levering.** Sporingen viser `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.`, og du kan ombooke. Hvis leveringen flyttes til et SEUR Pickup-sted, ser du `LOS DATOS DEL ENVÍO HAN SIDO MODIFICADOS Y SE ENTREGARÁ EN UN PUNTO SEUR PICKUP.`

**SEUR Pickup-steder og pakkebokse.** SEUR har tusindvis af Pickup-butikker og pakkebokse; find en på seur.com. Når din pakke er der, viser sporingen `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.`, og når du har hentet den i en butik, `EL DESTINATARIO HA RETIRADO EL ENVÍO DE LA TIENDA SEUR PICKUP SELECCIONADA.` Når det valgte Pickup-sted ikke kunne tage imod pakken, siger sporingen `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO`. Hvis en pakkeboks ikke kunne tage imod den, betyder `EL ENVÍO NO HA SIDO DEPOSITADO EN EL LOCKER SELECCIONADO. SE DEBE ELEGIR OTRO PUNTO SEUR PICKUP.`, at du skal vælge et andet sted.

## SEUR-pakke forsinket, bortkommet eller beskadiget

SEUR giver det samme svar "ikke fundet" for en forsendelse, der er for ny til at blive vist, som for et ukendt nummer, så giv en ny forsendelse lidt tid. Hvis nummeret stadig ikke findes, så spørg afsenderen, om pakken er blevet indleveret. Er den forventede dag passeret? Se [sporing der ikke opdaterer](guide:tracking-not-updating).

Hvem handler: har du købt på nettet, så start hos butikken. Efter EU-reglerne er sælgeren ansvarlig for skader på dine varer, indtil du modtager dem.

Markeret som leveret men ikke hos dig? Hvis sporingen siger `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.`, så spørg dine naboer først; se [leveret men ikke modtaget](guide:delivered-not-received).

## SEUR kundeservice

For SEUR's kundeservice skal du gå til supportområdet i miSEUR på seur.com.

> I februar 2021 advarede INCIBE, Spaniens nationale cybersikkerhedsinstitut, om falske sms'er med SEUR's navn: et link førte til en kopi af SEUR's side, som bad om en lille betaling for at stjæle kortoplysninger. Instituttets råd: klik ikke på linket, indtast selv SEUR's adresse i din browser for at tjekke pakken, og kontakt din bank hurtigst muligt, hvis du har indtastet dine kortoplysninger. Den 11. december 2026 bekræftede SEUR, at nogen uden tilladelse havde fået adgang til personoplysninger: navne, postadresser, telefonnumre og e-mailadresser kan være berørt ([SEUR's meddelelse, på spansk](https://www.seur.com/es/informacion-servicios/)). En falsk besked, der beder om penge eller oplysninger, kan derfor virke mere overbevisende end normalt.

## Sporing af SEUR-pakker med Peek

[Peek](/) spørger SEUR direkte om 21-cifrede numre. For 14 cifre spørger den de sandsynlige transportører på én gang, også SEUR for læsere i Spanien og Portugal. Du ser "Checking tracking services…" og derefter "SEUR has this parcel.", når kun SEUR kender den; ellers trykker du på "Change" og vælger SEUR. Gør det samme for et 7-cifret nummer: SEUR genbruger dem, så Peek spørger ikke SEUR om et sådant af sig selv. Et miSEUR- eller live-sporingslink med `tracking=` virker også, og intet postnummer er nødvendigt. Et 21-cifret nummer med `000` som 13. til 15. ciffer, hvis sidste ciffer også fungerer som Australia Posts kontrolciffer, opfattes som [Australia Post](carrier:australia-post)'s: vælg SEUR med "Change".

Peek viser status, historik og vægt. SEUR oplyser intet sted for sine scanninger, så der vises intet på kortet. SEUR's scanningstider har ingen pålidelig tidszone, så Peek læser dem i Madrid-tid og viser SEUR's egen historik. Forsendelser med flere pakker følges kun via andre sporingstjenester. Du kan få besked, når status ændrer sig.

## Spørgsmål om SEUR-sporing

### Hvorfor virker SEUR-sporing ikke?

Forsendelsen kan være for ny: SEUR giver det samme svar "ikke fundet" for en ny forsendelse som for et ukendt nummer. Hvis det fortsætter, så spørg afsenderen, om pakken er blevet overdraget.

### Hvad betyder SEUR's forsinkelsesbesked?

SEUR har markeret en forsinkelse, og leveringen kan komme senere end planlagt; der gives ingen årsag eller varighed. Peek beholder pakken på det trin, den havde før beskeden. Vent på næste scanning, og kontakt SEUR eller butikken, hvis den forventede dag passerer.

### Er SEUR det samme som DPD?

Ikke helt: SEUR er et af Geopost-koncernens leveringsbrands sammen med DPD.

:::sources
- [Geopost: Who we are](https://www.geopost.com/en/about-us/who-we-are/) – SEUR blandt koncernens leveringsbrands sammen med DPD
- [Geopost: SEUR](https://www.geopost.com/en/about-us/our-companies-and-partners/seur/) – eksprestransport i Spanien, Pickup-butikker og pakkebokse
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – sælgeren hæfter for skader, indtil du modtager varerne
- [INCIBE: Circulan SMS fraudulentos que suplantan a SEUR (på spansk)](https://www.incibe.es/ciudadania/avisos/circulan-sms-fraudulentos-que-suplantan-seur-que-no-te-enganen) – advarsel fra februar 2021: falsk sms, lille betaling, kortoplysninger, indtast adressen, kontakt banken
- [Universal Parcel Scraper: SEUR](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/seur) – opslag uden konto, sporing på spansk og engelsk, nummerformater, statusser og trin, svaret "ikke fundet", supportside, hvad Peek læser
:::
