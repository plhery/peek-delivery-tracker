---
title: SEUR sporing: numre, statuser og Pickup-steder
description: Spor en SEUR-pakke i Spania: hvordan nummeret ser ut, hva SEURs spanske statuser betyr, Pickup-steder, mislykkede leveringer og kontakt med SEUR.
slug: seur-sporing
published: 2026-11-29
updated: 2026-12-25
---

SEUR er en spansk pakke- og ekspresstransportør som er en del av Geopost-gruppen, som også driver DPD. Spor uten konto på SEURs sporingsside miSEUR på seur.com, med en SEUR-sporingslenke eller ved å lime inn nummeret i feltet ovenfor.

## SEUR-sporingsnummer: hvordan det ser ut og hvor du finner det

SEURs numre består vanligvis av 14 eller 21 sifre, og en 7-sifret kode fungerer også:

| Format (oppdiktet) | Hva det er |
| --- | --- |
| `19999999999980` | 14 sifre |
| `739204815620374815264` | 21 sifre |
| `7392048` | 7 sifre |

Se i butikkens leverings-e-post eller på ordresiden din. Har du ikke noe nummer i det hele tatt? Se [hvordan du finner sporingsnummeret ditt](guide:find-tracking-number).

Fjorten sifre passer også til DPD, BRT og andre, så sjekk hvilken transportør som står i e-posten fra butikken.

## Hva SEURs sporingsstatuser betyr

SEURs sporingsside er på spansk og engelsk. Statusene nedenfor er de spanske, med store bokstaver, slik SEUR skriver dem.

| SEURs status | Hva det betyr for deg |
| --- | --- |
| `EL ENVÍO HA SIDO REGISTRADO.` | Avsenderen har opprettet sendingen. SEUR har ikke pakken ennå. |
| `LA RECOGIDA HA SIDO REGISTRADA.` | En henting er bestilt: SEUR har ikke pakken ennå. |
| `LA RECOGIDA HA SIDO MODIFICADA.` | Den bestilte hentingen er endret. |
| `LA RECOGIDA HA SIDO CONFIRMADA POR EL REPATIDOR.` | Budet har hentingen på dagens rute (*REPATIDOR* er SEURs stavemåte). |
| `RECOGIDA NO REALIZADA: CLIENTE CERRADO O AUSENTE. SE PUEDE REPROGRAMAR UNA NUEVA FECHA DE RECOGIDA.` | Budet fikk ikke hentet den: avsenderen var stengt eller ikke til stede. Det er ikke en mislykket levering til deg: Peek viser fortsatt «Label created». |
| `LA RECOGIDA HA SIDO REALIZADA.` | Budet har hentet pakken: SEUR har den. |
| `EL ENVÍO HA SIDO DEPOSITADO EN UN PUNTO SEUR PICKUP.` | Avsenderen har levert den på et SEUR Pickup-sted, der SEUR henter den. |
| `EL ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE ORIGEN DE SEUR. COMIENZA EL TRÁNSITO A DESTINO` | SEUR har mottatt den på avgangsdepotet sitt, og den er på vei. |
| `EL ENVÍO ESTÁ EN TRÁNSITO. PRÓXIMAMENTE LLEGARÁ A LAS INSTALACIONES DE DESTINO.` | Under transport til depotet som leverer i ditt område. |
| `EN ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE DESTINO. PRONTO SALDRÁ A REPARTO.` | På depotet som leverer i ditt område, før utleveringsruten har startet: ikke ute til levering ennå, så Peek viser «In transit» (*EN ENVÍO* er SEURs stavemåte). |
| `EL ENVÍO SERÁ ENTREGADO EN LA FECHA CONCERTADA. ACTUALIZAREMOS LA SITUACIÓN.` | En leveringsdag er avtalt. |
| `EL ENVÍO HA SUFRIDO UN RETRASO Y ES POSIBLE QUE SE DEMORE LA ENTREGA. DISCULPA LAS MOLESTIAS.` | Forsinket: leveringen kan komme senere enn planlagt. |
| `EL ENVÍO ESTÁ EN REPARTO.` | Ute til levering i dag. |
| `EL ENVÍO ESTÁ EN REPARTO INTERNACIONAL.` | Ute til levering, for en pakke fra eller til et annet land. |
| `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` | Mislykket levering: ingen var der eller stedet var stengt. Du kan bestille ny levering. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE LA DIRECCIÓN DE ENTREGA ES INCORRECTA.` | Ikke levert: leveringsadressen er feil. Peek viser «Delivery attempted». |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE NO ES LA DIRECCIÓN ACTUAL DEL DESTINATARIO.` | Ikke levert: adressen er feil eller utdatert. |
| `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO` | Ikke levert: det valgte SEUR Pickup-stedet kunne ikke ta imot pakken. |
| `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.` | Klar til henting på et SEUR Pickup-sted. |
| `EL ENVÍO ESTÁ ENTREGADO.` | Levert. |
| `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.` | Levert til en nabo. |

Forsinkelsesmeldingen oppgir verken årsak eller varighet. Pakker som går gjennom tollen viser også tolltrinn, som ankomst til toll og fortolling, før levering.

## SEUR-levering, Pickup-steder og mislykkede leveringer

**Mislykket levering.** Sporingen viser `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.`, og du kan bestille ny levering. Hvis leveringen flyttes til et SEUR Pickup-sted, ser du `LOS DATOS DEL ENVÍO HAN SIDO MODIFICADOS Y SE ENTREGARÁ EN UN PUNTO SEUR PICKUP.`

**SEUR Pickup-steder og pakkebokser.** SEUR har tusenvis av Pickup-butikker og pakkebokser; finn en på seur.com. Når pakken din er der, viser sporingen `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.`, og når du har hentet den i en butikk, `EL DESTINATARIO HA RETIRADO EL ENVÍO DE LA TIENDA SEUR PICKUP SELECCIONADA.` Når det valgte Pickup-stedet ikke kunne ta imot pakken, viser sporingen `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO`. Hvis en pakkeboks ikke kunne ta imot den, betyr `EL ENVÍO NO HA SIDO DEPOSITADO EN EL LOCKER SELECCIONADO. SE DEBE ELEGIR OTRO PUNTO SEUR PICKUP.` at du må velge et annet sted.

## SEUR-pakke forsinket, tapt eller skadet

SEUR gir det samme svaret «ikke funnet» for en sending som er for ny til å vises som for et nummer den ikke kjenner, så gi en ny sending litt tid. Hvis nummeret fortsatt ikke finnes, spør avsenderen om pakken er levert inn. Har den forventede dagen passert? Se [sporing som ikke oppdateres](guide:tracking-not-updating).

Hvem som tar saken: hvis du har handlet på nett, begynn hos butikken. Etter EU-reglene er selgeren ansvarlig for skade på varene dine til du mottar dem.

Merket som levert, men ikke hos deg? Hvis sporingen sier `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.`, spør naboene dine først; se [levert men ikke mottatt](guide:delivered-not-received).

## SEUR kundeservice

For SEURs kundeservice går du til støtteområdet i miSEUR på seur.com.

> I februar 2021 advarte INCIBE, Spanias nasjonale institutt for cybersikkerhet, om falske SMS-er som brukte SEURs navn: en lenke førte til en kopi av SEURs nettsted som ba om en liten betaling for å stjele kortopplysninger. Rådet var: ikke følg lenken, skriv selv inn SEURs adresse i nettleseren for å sjekke pakken, og kontakt banken din så raskt som mulig hvis du har oppgitt kortopplysningene dine. 11. desember 2026 bekreftet SEUR at noen uten tillatelse hadde fått tilgang til personopplysninger: navn, postadresser, telefonnumre og e-postadresser kan være berørt ([SEURs melding, på spansk](https://www.seur.com/es/informacion-servicios/)). En falsk melding som ber om penger eller opplysninger, kan derfor virke mer troverdig enn vanlig.

## Spore SEUR-pakker med Peek

[Peek](/) spør SEUR direkte om 21-sifrede numre. For 14 sifre spør den de sannsynlige transportørene samtidig, også SEUR for lesere i Spania og Portugal. Du ser «Checking tracking services…» og deretter «SEUR has this parcel.» når bare SEUR kjenner den; ellers trykker du «Change» og velger SEUR. Gjør det samme for et 7-sifret nummer: SEUR gjenbruker dem, så Peek spør ikke SEUR om et slikt på egen hånd. En miSEUR- eller live-sporingslenke med `tracking=` fungerer også, og det trengs ikke postnummer. Et 21-sifret nummer med `000` som 13. til 15. siffer og et siste siffer som også fungerer som Australia Posts kontrollsiffer, tas for [Australia Post](carrier:australia-post) sitt: velg SEUR med «Change».

Peek viser status, historikk og vekt. SEUR oppgir ikke sted for skanningene sine, så ingenting vises på kartet. SEURs skanningstidspunkter har ingen pålitelig tidssone, så Peek leser dem på Madrid-tid og lister opp SEURs egen historikk. Sendinger med flere pakker følges bare gjennom andre sporingstjenester. Du kan få varsel når statusen endrer seg.

## Spørsmål om SEUR-sporing

### Hvorfor fungerer ikke SEUR-sporingen?

Sendingen kan være for ny: SEUR gir det samme svaret «ikke funnet» for en nylig sending som for et ukjent nummer. Hvis det vedvarer, spør avsenderen om pakken er overlevert.

### Hva betyr SEURs forsinkelsesmelding?

SEUR har flagget en forsinkelse, og leveringen kan komme senere enn planlagt; den oppgir verken årsak eller varighet. Peek beholder pakken på trinnet den hadde før meldingen. Vent på neste skanning og kontakt SEUR eller butikken hvis den forventede dagen passerer.

### Er SEUR det samme som DPD?

Ikke helt: SEUR er et av Geopost-gruppens leveringsmerker, ved siden av DPD.

:::sources
- [Geopost: Who we are](https://www.geopost.com/en/about-us/who-we-are/) – SEUR blant gruppens leveringsmerker, sammen med DPD
- [Geopost: SEUR](https://www.geopost.com/en/about-us/our-companies-and-partners/seur/) – ekspresstransport i Spania, Pickup-butikker og pakkebokser
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – selgeren svarer for skade til du mottar varene
- [INCIBE: Circulan SMS fraudulentos que suplantan a SEUR (på spansk)](https://www.incibe.es/ciudadania/avisos/circulan-sms-fraudulentos-que-suplantan-seur-que-no-te-enganen) – advarsel fra februar 2021: falsk SMS, liten betaling, kortopplysninger, skriv adressen, kontakt banken
- [Universal Parcel Scraper: SEUR](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/seur) – oppslag uten konto, sporing på spansk og engelsk, nummerformater, statuser og trinn, svaret «ikke funnet», støtteside, hva Peek leser
:::
