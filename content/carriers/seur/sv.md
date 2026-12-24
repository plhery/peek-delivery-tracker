---
title: SEUR spårning: nummer, statusar och Pickup-ombud
description: Spåra ett SEUR-paket i Spanien: hur numret ser ut, vad SEUR:s spanska statusar betyder, Pickup-ombud, missade leveranser och kontakt med SEUR.
slug: seur-spara-paket
published: 2026-11-29
updated: 2026-12-25
---

SEUR är en spansk paket- och expresstransportör som ingår i Geopost-koncernen, som också driver DPD. Spåra utan konto på SEUR:s spårningssida miSEUR på seur.com, med en SEUR-spårningslänk eller genom att klistra in numret i rutan ovan.

## SEUR spårningsnummer: hur det ser ut och var du hittar det

SEUR:s nummer är vanligtvis 14 eller 21 siffror, och en 7-siffrig kod fungerar också:

| Format (påhittat) | Vad det är |
| --- | --- |
| `19999999999980` | 14 siffror |
| `739204815620374815264` | 21 siffror |
| `7392048` | 7 siffror |

Titta i butikens leveransmejl eller på din ordersida. Inget nummer alls? Se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

Fjorton siffror passar även DPD, BRT och andra, så kontrollera vilken transportör som anges i butikens mejl.

## Vad SEUR:s spårningsstatusar betyder

SEUR:s spårningssida finns på spanska och engelska. Statusarna nedan är de spanska, med versaler, så som SEUR skriver dem.

| SEUR:s status | Vad det betyder för dig |
| --- | --- |
| `EL ENVÍO HA SIDO REGISTRADO.` | Avsändaren har skapat försändelsen. SEUR har inte paketet ännu. |
| `LA RECOGIDA HA SIDO REGISTRADA.` | En upphämtning är bokad: SEUR har inte paketet ännu. |
| `LA RECOGIDA HA SIDO MODIFICADA.` | Den bokade upphämtningen har ändrats. |
| `LA RECOGIDA HA SIDO CONFIRMADA POR EL REPATIDOR.` | Budet har med upphämtningen på dagens runda (*REPATIDOR* är SEUR:s stavning). |
| `RECOGIDA NO REALIZADA: CLIENTE CERRADO O AUSENTE. SE PUEDE REPROGRAMAR UNA NUEVA FECHA DE RECOGIDA.` | Budet kunde inte hämta det: avsändaren hade stängt eller var inte där. Det är inte en misslyckad leverans till dig: Peek visar fortfarande "Label created". |
| `LA RECOGIDA HA SIDO REALIZADA.` | Budet har hämtat paketet: SEUR har det. |
| `EL ENVÍO HA SIDO DEPOSITADO EN UN PUNTO SEUR PICKUP.` | Avsändaren har lämnat in det hos ett SEUR Pickup-ombud, där SEUR hämtar det. |
| `EL ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE ORIGEN DE SEUR. COMIENZA EL TRÁNSITO A DESTINO` | SEUR har tagit emot det på sin avsändningsterminal och det är på väg. |
| `EL ENVÍO ESTÁ EN TRÁNSITO. PRÓXIMAMENTE LLEGARÁ A LAS INSTALACIONES DE DESTINO.` | På väg till terminalen som levererar i ditt område. |
| `EN ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE DESTINO. PRONTO SALDRÁ A REPARTO.` | På terminalen som levererar i ditt område, innan utkörningsrundan har börjat: inte ute för leverans ännu, så Peek visar "In transit" (*EN ENVÍO* är SEUR:s stavning). |
| `EL ENVÍO SERÁ ENTREGADO EN LA FECHA CONCERTADA. ACTUALIZAREMOS LA SITUACIÓN.` | En leveransdag har avtalats. |
| `EL ENVÍO HA SUFRIDO UN RETRASO Y ES POSIBLE QUE SE DEMORE LA ENTREGA. DISCULPA LAS MOLESTIAS.` | Försenat: leveransen kan komma senare än planerat. |
| `EL ENVÍO ESTÁ EN REPARTO.` | Ute för leverans idag. |
| `EL ENVÍO ESTÁ EN REPARTO INTERNACIONAL.` | Ute för leverans, för ett paket från eller till ett annat land. |
| `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` | Missad leverans: ingen var där eller platsen var stängd. Du kan boka om. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE LA DIRECCIÓN DE ENTREGA ES INCORRECTA.` | Ej levererat: leveransadressen är felaktig. Peek visar "Delivery attempted". |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE NO ES LA DIRECCIÓN ACTUAL DEL DESTINATARIO.` | Ej levererat: adressen är felaktig eller inaktuell. |
| `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO` | Ej levererat: det valda SEUR Pickup-ombudet kunde inte ta emot paketet. |
| `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.` | Klart att hämta hos ett SEUR Pickup-ombud. |
| `EL ENVÍO ESTÁ ENTREGADO.` | Levererat. |
| `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.` | Levererat till en granne. |

Förseningsmeddelandet anger ingen orsak eller längd. Paket som går genom tullen visar även tullsteg, som ankomst till tullen och förtullning, före leverans.

## SEUR-leverans, Pickup-ombud och missade leveranser

**Missad leverans.** Spårningen visar `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.`, och du kan boka om. Om leveransen flyttas till ett SEUR Pickup-ombud visas `LOS DATOS DEL ENVÍO HAN SIDO MODIFICADOS Y SE ENTREGARÁ EN UN PUNTO SEUR PICKUP.`

**SEUR Pickup-ombud och paketskåp.** SEUR har tusentals Pickup-butiker och paketskåp; hitta ett på seur.com. När paketet är där visar spårningen `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.`, och när du hämtat det i en butik visas `EL DESTINATARIO HA RETIRADO EL ENVÍO DE LA TIENDA SEUR PICKUP SELECCIONADA.` När det begärda Pickup-ombudet inte kunde ta emot paketet säger spårningen `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO`. Om ett paketskåp inte kunde ta emot det innebär `EL ENVÍO NO HA SIDO DEPOSITADO EN EL LOCKER SELECCIONADO. SE DEBE ELEGIR OTRO PUNTO SEUR PICKUP.` att du måste välja ett annat ombud.

## SEUR-paket försenat, borttappat eller skadat

SEUR ger samma svar "hittades inte" för en försändelse som är för ny för att visas som för ett okänt nummer, så ge en ny försändelse lite tid. Om numret fortfarande inte hittas, fråga avsändaren om paketet har lämnats in. Har den förväntade dagen passerat? Se [spårning som inte uppdateras](guide:tracking-not-updating).

Vem som agerar: om du handlat på nätet, börja med butiken. Enligt EU-regler ansvarar säljaren för skador på dina varor tills du tar emot dem.

Markerat som levererat men inte hos dig? Om spårningen säger `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.`, fråga dina grannar först; se [levererat men inte mottaget](guide:delivered-not-received).

## SEUR kundtjänst

För SEUR:s kundtjänst, gå till supportavdelningen i miSEUR på seur.com.

> I februari 2021 varnade INCIBE, Spaniens nationella cybersäkerhetsinstitut, för falska sms i SEUR:s namn: en länk ledde till en kopia av SEUR:s webbplats som bad om en liten betalning för att stjäla kortuppgifter. Rådet var: klicka inte på länken, skriv in SEUR:s adress själv i webbläsaren för att kontrollera paketet och kontakta din bank så snart som möjligt om du har angett dina kortuppgifter. Den 11 december 2026 bekräftade SEUR att någon utan tillåtelse hade kommit åt personuppgifter: namn, postadresser, telefonnummer och e-postadresser kan vara berörda ([SEUR:s meddelande, på spanska](https://www.seur.com/es/informacion-servicios/)). Ett falskt meddelande som ber om pengar eller uppgifter kan därför verka mer övertygande än vanligt.

## Spåra SEUR-paket med Peek

[Peek](/) frågar SEUR direkt om 21-siffriga nummer. För 14 siffror frågar den de troliga transportörerna samtidigt, även SEUR för läsare i Spanien och Portugal. Du ser "Checking tracking services…" och sedan "SEUR has this parcel." när bara SEUR känner till det; tryck annars på "Change" och välj SEUR. Gör likadant för ett 7-siffrigt nummer: SEUR återanvänder dem, så Peek frågar inte SEUR om ett sådant på egen hand. En miSEUR- eller live-spårningslänk med `tracking=` fungerar också, och inget postnummer behövs. Ett 21-siffrigt nummer med `000` som 13:e till 15:e siffra och en sista siffra som också fungerar som Australia Posts kontrollsiffra tas för ett nummer från [Australia Post](carrier:australia-post): välj SEUR med "Change".

Peek visar status, historik och vikt. SEUR anger ingen plats för sina skanningar, så ingenting visas på kartan. SEUR:s skanningstider har ingen tillförlitlig tidszon, så Peek läser dem i Madridtid och visar SEUR:s egen historik. Flerkolli-försändelser följs bara via andra spårningstjänster. Du kan få en avisering när statusen ändras.

## Frågor om SEUR-spårning

### Varför fungerar inte SEUR-spårningen?

Försändelsen kan vara för ny: SEUR ger samma svar "hittades inte" för en nyligen skapad försändelse som för ett okänt nummer. Om det kvarstår, fråga avsändaren om paketet har lämnats över.

### Vad betyder SEUR:s förseningsmeddelande?

SEUR har markerat en försening och leveransen kan komma senare än planerat; någon orsak eller längd anges inte. Peek behåller paketet i det skede det hade före meddelandet. Vänta på nästa skanning och kontakta SEUR eller butiken om den förväntade dagen passerar.

### Är SEUR samma sak som DPD?

Inte riktigt: SEUR är ett av Geopost-koncernens leveransvarumärken, vid sidan av DPD.

:::sources
- [Geopost: Who we are](https://www.geopost.com/en/about-us/who-we-are/) – SEUR bland koncernens leveransvarumärken, vid sidan av DPD
- [Geopost: SEUR](https://www.geopost.com/en/about-us/our-companies-and-partners/seur/) – expresstransporter i Spanien, Pickup-butiker och paketskåp
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – säljaren ansvarar för skador tills du tar emot varorna
- [INCIBE: Circulan SMS fraudulentos que suplantan a SEUR (på spanska)](https://www.incibe.es/ciudadania/avisos/circulan-sms-fraudulentos-que-suplantan-seur-que-no-te-enganen) – varning från februari 2021: falska sms, liten betalning, kortuppgifter, skriv adressen själv, kontakta banken
- [Universal Parcel Scraper: SEUR](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/seur) – sökning utan konto, spårning på spanska och engelska, nummerformat, statusar och skeden, svaret "hittades inte", supportsida, vad Peek läser in
:::
