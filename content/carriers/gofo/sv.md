---
title: GOFO Express spårning: statusar, foton och kundservice
description: Spåra ett paket med GOFO Express i USA: hur spårningsnumret ser ut, vad statusarna betyder, missade leveranser, leveransfoton och kundservice.
slug: gofo-express-spara-paket
published: 2026-11-29
updated: 2026-11-29
---

GOFO Express är ett amerikanskt paketföretag: det hämtar upp paket från avsändarens lager och flyttar dem via sina hubbar till den utkörningsstation som betjänar ditt område. Klistra in numret i rutan ovan för att spåra ditt paket; GOFO:s egen webbplats har också en spårningssida. Numret kommer från butiken som skickade din beställning, oftast i dess leveransmejl eller på din ordersida. Finns det inte där? Se [hur du hittar ett spårningsnummer](guide:find-tracking-number).

## GOFO-spårningsnummer: hur det ser ut

GOFO:s amerikanska nummer finns i fyra format. De som Peek kopplar till GOFO, med påhittade siffror:

| Format (påhittat) | Vad det är |
| --- | --- |
| `GFUS12345678901234` | GFUS följt av 14 siffror: GOFO:s amerikanska fraktsedelsnummer. Peek läser en bokstav O skriven direkt efter GFUS som en nolla |
| `GF1234567890123` | GF följt av 13 siffror: en äldre serie som GOFO fortfarande spårar |
| `CR123456789012` | CR följt av 12 siffror: ytterligare en äldre serie |
| `MGP1234567890123` | MGP följt av 13 siffror: ett spårningsnummer som vissa paket har vid sidan av sin GFUS-fraktsedel |

Vissa paket har både ett GFUS-fraktsedelsnummer och ett CR-spårningsnummer, eller ett MGP-spårningsnummer (MGP och 13 siffror), och vilket som helst av dem hittar samma paket. På DHgate-paket som GOFO levererar åt [DHLink](carrier:dhlink) är spårningsnumret DHLinks eget, `FC` och 13 siffror, och GOFO:s spårning hittar paketet även med det.

**Nummer som liknar varandra.** GOFO driver nätverk i andra länder, vart och ett med egna nummer: ett `GFCA`-nummer med 14 siffror hör till [GOFO Canada](carrier:gofo-ca), `GFFR`- och `CIFR`-nummer till [GOFO France](carrier:gofo-fr), `GFIT`- och `CIIT`-nummer till [GOFO Italy](carrier:gofo-it), `GFES`- och `CIES`-nummer till GOFO Spain, `GFNL`- och `CINL`-nummer till GOFO Netherlands. Peek känner igen dem direkt och spårar dem med det landets nätverk. Ett `YT`-nummer hör till [YunExpress](carrier:yunexpress), även när GOFO står för slutleveransen: GOFO:s amerikanska spårning tar emot samma nummer, och YunExpress spårning visar även GOFO:s skanningar.

## GOFO:s spårningsstatusar förklarade

GOFO:s skanningar är på engelska. Dessa är de statusar ett paket kan möta, ungefär i ordning; inte varje paket passerar alla:

| GOFO:s status | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Shipping Label Created` | Avsändaren har skapat etiketten. GOFO har inte paketet ännu. | "Label created" |
| `Pick Up Start` | GOFO har gett sig iväg för att hämta paketet hos avsändaren; det har inte paketet än. | "Label created" |
| `Pickup Exception, GOFO has not Received the Package from the Warehouse yet.` | GOFO har inte tagit emot paketet från avsändarens lager ännu. | "Label created" |
| `Pick Up Success` | GOFO hämtade paketet hos avsändaren. | "Received by carrier" |
| `Arrived at GOFO Regional Origin Hub` | Paketet nådde GOFO:s första hubb. | "Received by carrier" |
| `Arrived at Sorting Center` | Det nådde ett sorteringscenter före den regionala hubben. | "In transit" |
| `Arrived at GOFO Regional Hub` | Det nådde en hubb på väg mot dig. | "In transit" |
| `Processing at GOFO Facility` | Sorteras på en GOFO-anläggning. | "In transit" |
| `Departed GOFO Regional Hub` | Det lämnade den hubben. | "In transit" |
| `Loaded on Vehicle` | Lastat på ett fordon för nästa sträcka. | "In transit" |
| `In Transit to Next Facility` | På väg mellan GOFO-anläggningar. | "In transit" |
| `Arrived at GOFO Delivery Station` | På den lokala stationen som levererar i ditt område. GOFO uppger att leverans oftast följer inom 1–2 kalenderdagar. | "In transit" |
| `Departed GOFO Delivery Station` | Det lämnade stationen. | "In transit" |
| `Out for Delivery` | Ute med chauffören i dag. | "Out for delivery" |
| `Delivered` | Chauffören levererade paketet. | "Delivered" |
| `Delivery Exception, Business Closed` | Chauffören kunde inte leverera eftersom företaget var stängt. | "Delivery attempted" |
| `Incorrect/Insufficient Address, Additional Details Required for Delivery.` | Adressen är fel eller ofullständig, ibland noterat dagen efter en missad leverans: paketet väntar tills någon lägger till saknade uppgifter. | "Needs attention" |
| `Label Cancelled` | Etiketten makulerades: inget paket kommer under detta nummer. | "Needs attention" |

GOFO:s leveransskanning kan lägga till en detalj efter kommatecknet, och dess spårningssida visar även ett beräknat leveransdatum.

## GOFO-leverans: foton och missade leveranser

**Leveransfoton.** När du anger mottagarnamnet som användes på beställningen visar GOFO:s spårningssida leveransbeviset, i de flesta fall med ett foto av platsen där paketet lämnades. Peek utelämnar fotona.

**Missad leverans.** `Delivery Exception` betyder att chauffören försökte men inte kunde leverera. Orsaken står efter kommatecknet och varierar; `Business Closed` är en av dem. Peek visar då paketet som "Delivery attempted" och citerar GOFO:s rad under "What GOFO Express says". GOFO uppger att det oftast försöker igen inom 24 timmar. Ett adressproblem, som ett saknat lägenhetsnummer — vilket GOFO:s spårning kan visa som `Incorrect/Insufficient Address…` (se tabellen ovan) — kan skicka tillbaka paketet till det lokala lagret: meddela butiken som skickade det. Du kan inte hämta ett paket hos GOFO själv.

## GOFO-paket försenat, ej mottaget eller ej beställt

**Står stilla.** Om bara `Shipping Label Created`, `Pick Up Start` eller `Pickup Exception…` visas har GOFO inte paketet ännu: fråga butiken om det har skickats. Efter en dag med detta meddelar Peek att avsändaren ännu inte har lämnat över paketet. Om fyra dagar går utan ny skanning innan paketet är ute för leverans visar Peek en notis med länken "Get help from GOFO Express" till GOFO:s kundservicesida. Mer om [spårning som inte uppdateras](guide:tracking-not-updating).

**Dina rättigheter när en beställning är sen.** Enligt FTC:s regel Mail, Internet, or Telephone Order Merchandise Rule måste en säljare skicka inom den tid den anger, eller inom 30 dagar från din beställning om ingen tid anges. Om leveransen försenas måste säljaren meddela dig och låta dig välja mellan att godkänna förseningen och att avbryta för full återbetalning. Om den inte skickar är den skyldig dig full återbetalning, inte bara ett presentkort eller tillgodokvitto. FTC:s första steg: kontakta säljaren.

**Levererat men inte mottaget.** Kontrollera leveransfotot på GOFO:s spårningssida, titta runt brevlådan och fråga grannar eller fastighetens reception. Rapportera det sedan till GOFO, meddela butiken och se [levererat men inte mottaget](guide:delivered-not-received). Om du aldrig fick beställningen och företaget inte återför debiteringen säger FTC att du ska reklamera beloppet hos din kortutgivare. För ett kreditkort måste reklamationen göras skriftligen inom 60 dagar efter att det första kontoutdraget med debiteringen skickades till dig.

**Ett paket skickat till dig som du inte beställt.** Enligt amerikansk lag behöver du inte betala för varor du inte beställt, eller skicka tillbaka dem: FTC säger att du kan behålla dem som en kostnadsfri gåva.

**Försvunnet.** Kontakta butiken: GOFO säger att avsändaren kan öppna en utredning hos GOFO åt dig. Be även butiken om återbetalning eller ny försändelse; mer i [försvunnet paket](guide:lost-parcel).

**Returnerat.** GOFO returnerar ett paket som skadats under transport, eller ett med felaktig eller ofullständig adress eller en adress det inte kan betjäna, såsom en militäradress. När det väl är på väg tillbaka kan det inte stoppas: be butiken om en ny försändelse. Mer i [returnerat till avsändaren](guide:returned-to-sender).

## GOFO Express kundservice

För allt som rör själva beställningen, börja hos butiken som skickade den. För leveransen listade GOFO:s kundservicesida — den som Peeks länk "Get help from GOFO Express" öppnar — följande den 4 november 2026 (tider i Eastern Time):

- **Telefon, mottagarlinje:** +1 (949) 688-6032, 9–21 måndag till fredag, 11–19 lördag och söndag.
- **WhatsApp:** +1 (787) 469-5811, 9–21 måndag till fredag, 11–20 lördag och söndag.
- **E-post:** cs@mail.gofo.com, eller kontaktformuläret och chatten på samma sida. Formuläret frågar efter fraktsedelsnumret, så ha ditt GOFO-nummer redo.

## Spåra GOFO Express-paket med Peek

[Peek](/) namnger GOFO Express direkt för ett `GFUS`-nummer ("Detected carrier"). För ett `GF`-, `CR`- eller `MGP`-nummer frågar det GOFO om det har paketet och namnger GOFO Express när så är fallet. Mellanslag i numret spelar ingen roll. Tills GOFO känner till numret fortsätter Peek att kontrollera; ett paket registrerat under GOFO Express (ett `GFUS`-nummer, eller ett du valt GOFO för) visar under tiden "Waiting for GOFO Express". Om GOFO fortfarande inte känner till numret för ett sådant paket två dagar senare och inget annat har svarat på det, meddelar Peek detta och tillägger att det kan dröja flera dagar innan ett paket från utlandet dyker upp. På ett Peek-konto kontrolleras numret därefter på nytt bara 3 och 7 dagar efter att det lades till, och efter 14 dagar kontrolleras det inte längre, såvida inte paketet uppdateras manuellt eller dess länk öppnas. AliExpress / Cainiao spårar vissa AliExpress-paket under GOFO:s `GFUS`-nummer: när GOFO bara visat etiketten i två dagar frågar Peek även Cainiao om resan före GOFO. Du kan också välja GOFO Express med "Change", eller klistra in en amerikansk GOFO-spårningslänk med `searchID=` och numret i.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, läser Peek GOFO:s amerikanska spårning upp till var 30:e minut, även när paketet är ute för leverans; annars varje timme. Det väntar en timme efter en misslyckad kontroll, och en manuell uppdatering väntar lika länge. Efter två dagar utan nytt (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nytt i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det visar status, varje skanning med ort och delstat som GOFO anger, dessa platser på en karta, exakt tid för varje skanning, leveranstid och destination. Peek tar bort GOFO:s supportrad från varje skanning och visar varje skanning som GOFO skriver den, vid en leverans med detaljen efter kommatecknet. Peek visar GOFO:s förväntade leveransdag tills paketet är ute för leverans, levererat eller returnerat, och utelämnar leveransfoton, koordinater och vikt — öppna alltså GOFO:s sida för fotona. Peek kan avisera dig om varje skanning, endast viktiga steg eller bara leveransdagen. Det kan inte kontakta GOFO eller butiken åt dig.

## Frågor om GOFO-spårning

### Är GOFO Express seriöst?

Ja. GOFO Express är ett amerikanskt paketföretag med egen spårning som följer paket från avsändarens lager via GOFO:s hubbar till dess utkörningsstationer. GOFO uppger att dess amerikanska nätverk täcker över 12 000 postnummer (ZIP codes) och når 75% av befolkningen. GOFO driver även nätverk i Kanada, Frankrike, Italien, Spanien och Nederländerna, vart och ett med egna nummer.

### Vad betyder Shipping Label Created hos GOFO?

Avsändaren har skapat fraktetiketten och GOFO har inte paketet ännu. Därefter följer `Pick Up Start`, när GOFO ger sig iväg för att hämta det, och `Pick Up Success`, så snart det har fått det.

### Varför fungerar inte mitt GOFO-spårningsnummer?

Kontrollera att det är ett amerikanskt GOFO-nummer: GFUS, GF, CR eller MGP. `GFCA`-, `GFFR`-, `GFIT`-, `GFES`- och `GFNL`-nummer hör till GOFO:s nätverk i andra länder, och `YT`-nummer till YunExpress. Ett DHgate-paket som GOFO levererar kan också slås upp i GOFO:s spårning med DHLinks `FC`-nummer. Om butiken nyss gett dig numret känner GOFO kanske inte till det än: Peek fortsätter kontrollera. Om GOFO fortfarande inte känner till det två dagar senare och paketet ligger under GOFO Express ber Peek dig kontrollera det, välja en annan transportör eller ta bort paketet. Om det visar `Label Cancelled` kommer inget under det numret, så be butiken om rätt nummer.

### Varför har min AliExpress-beställning ett GOFO-nummer?

Cainiao, som spårar AliExpress-beställningar, följer vissa av dem under GOFO:s GFUS-nummer när GOFO levererar dem i USA. För ett GFUS-nummer frågar Peek GOFO, och även Cainiao så länge GOFO bara visar etiketten. Mer i [AliExpress-beställningar](guide:aliexpress-orders).

:::sources
- [GOFO: Customer Service](https://www.gofo.com/us/customer-service) – telefon, WhatsApp, e-post och öppettider, formulär och chatt, ingen egen avhämtning; FAQ: leveransbevis, ny leverans, adressproblem, 1–2 dagar från stationen, avsändarens utredning, returer
- [GOFO: Home](https://www.gofo.com/us/) – över 12 000 postnummer (ZIP codes), 75% av befolkningen
- [FTC: What To Do if You're Billed for Things You Never Got, or You Get Unordered Products](https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products) – avsändningsfrister, förseningar och återbetalningar, kortreklamationer, obeställda varor
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – GOFO:s nummerformat och nätverk i andra länder, GFUS-, CR- och MGP-nummer, DHLinks FC-nummer, YunExpress-nummer, GOFO:s spårning och hjälpsida, skanningsformuleringar, deras innebörd och vad Peek visar för varje, vad GOFO:s sida visar och vad Peek läser, Cainiao
:::
