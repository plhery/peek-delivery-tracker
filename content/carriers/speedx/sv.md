---
title: Spåra SpeedX-paket: statusar, missade leveranser, kontakt
description: Spåra ett SpeedX-paket i USA: hur ett SPX-spårningsnummer ser ut, vad SpeedX statusar betyder, leveransförsök, foton och hur du når kundtjänst.
slug: speedx-spara-paket
published: 2026-12-04
updated: 2026-12-25
---

SpeedX (Speed Xpress Inc., New Hyde Park, New York) är ett last-mile-leveransföretag som levererar onlinebeställningar till dörren i USA. Spåra ett paket på [tracking.speedx.io](https://tracking.speedx.io/) eller klistra in numret i fältet ovan. Numret kommer från butiken du beställde från: SpeedX skapar etiketten åt butiken, så butiken har det innan SpeedX har paketet.

## SpeedX spårningsnummer: format och var du hittar det

SpeedX uppger att alla dess nummer börjar med `SPX`. I praktiken är det SPX, tre bokstäver och sedan 12 eller 18 siffror. Formaten, med påhittade tecken:

| Format (påhittat) | Vad det är |
| --- | --- |
| `SPXLGA482910573649` | SPX, 3 bokstäver och 12 siffror (18 tecken) |
| `SPXLGA482910573649182736` | SPX, 3 bokstäver och 18 siffror (24 tecken) |

Peek bortser från gemener och mellanslag.

**Var det finns.** Leta i butikens leveransmejl eller på din ordersida. Hittar du det inte säger SpeedX att du ska fråga återförsäljaren; [hitta ett spårningsnummer](guide:find-tracking-number) listar andra ställen att leta på. SpeedX kan också skicka SMS-uppdateringar när paketet är ute för leverans, vilket du anmäler dig till på dess webbplats.

**Nummer som ser likadana ut.** `SPX` följt enbart av siffror passar inte något av formaten. Inte heller `SPXPH` och siffror: det är SPX Express i Filippinerna, ett annat företag. Om ett `SPX…`-nummer har en siffra för mycket eller för lite, jämför det med butikens mejl. SpeedX nummer överlappar aldrig med numren hos [UniUni](carrier:uniuni), [GOFO](carrier:gofo) eller [USPS](carrier:usps). Om ett nummer fortfarande inte hittas föreslår SpeedX att du kollar med handlaren: ditt paket kan vara hos ett annat last-mile-företag.

## Vad SpeedX spårningsstatusar betyder

SpeedX spårningssida är endast på engelska. Det här är raderna ett paket vanligtvis möter, i ordning.

| SpeedX status | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Shipping Label Created` | Butiken har skapat en etikett. SpeedX har inte paketet än. | "Label created" |
| `Pickup Requested` | Butiken bokade SpeedX för att hämta paketet. SpeedX har det inte än. | "Label created" |
| `Parcel Picked Up` | SpeedX förare har hämtat paketet från butiken. | "Received by carrier" |
| `Processing at Origin Facility` | SpeedX har det och sorterar det på den första anläggningen. | "In transit" |
| `In transit to destination facility` | På väg mellan SpeedX anläggningar. | "In transit" |
| `Processing at Transit Facility` | Sorterat på en anläggning längs vägen. | "In transit" |
| `Arrival at Destination Facility` | Det har nått anläggningen som betjänar ditt område. | "In transit" |
| `Processing at Designated Facility` | Sorterat där för en förares rutt. | "In transit" |
| `Out for Delivery` | En förare har det och det är på väg till dig i dag. | "Out for delivery" |
| `Attempted Delivery: No access` | Föraren kom inte fram till din dörr: en grind, ett flerbostadshus, byggarbete eller dåligt väder. | "Delivery attempted" |
| `Delivered` | Levererat. Sidan anger var det lämnades, till exempel i postrummet, samt ett foto. | "Delivered" |
| `Waiting for collection from Parcelshop` | Efter rundan lämnades paketet på en parcelshop där det väntar på att du ska hämta det. | "Ready for pickup" |
| `Self picked up from Parcelshop` | Paketet har hämtats från parcelshopen. | "Delivered" |
| `Parcel Void` | SpeedX flaggade ett problem med paketet. Fråga butiken. | "Needs attention" |
| `Exception- Parcel not found at the sort facility` | Paketet kunde inte hittas på sorteringsanläggningen. Fråga butiken. | "Needs attention" |
| `Parcel Disposal` | SpeedX rapporterade ett problem och förklarar det inte. Fråga butiken vad som händer härnäst. | "Needs attention" |

Så länge spårningen endast visar `Shipping Label Created` har SpeedX inte tagit emot paketet: butiken eller dess lager har det fortfarande.

Ett försök kan även ha andra orsaker, som `Attempted Delivery:Building Closed/Weekend/Holiday` för ett företag som var stängt; Peek visar det också som "Delivery attempted". Under ett försök lägger SpeedX till en notering om vad som sker härnäst: `The package is undeliverable and schedule to redelivery` betyder att det går ut igen, `The package is undeliverable and return to facility` att det går tillbaka till anläggningen. Peek visar noteringen efter ordalydelsen.

När den senaste händelsen är ett problem (`Parcel Void`, `Parcel Disposal`, ett paket som inte hittats) placerar SpeedX det i en kategori som `Last Mile Intercept` eller `Last Mile Undelivered`. SpeedX förklarar inte dessa offentligt: fråga butiken.

## SpeedX leverans, leveransförsök och upphämtning

**Paket från utlandet.** SpeedX levererar också beställningar skickade utanför USA. Dess gränsöverskridande tjänst kan ta emot dem vid stora amerikanska flygplatsnav och tullklarera dem genom amerikansk tull med egen tullförmedling innan de sorteras in i leveransnätverket. För tullar och vem som betalar dem, se [paket som hålls i tullen](guide:customs).

**Helger.** SpeedX levererar överallt där det är verksamt på lördagar kl. 08.00–20.00 lokal tid, och på söndagar i vissa områden med samma tider. Det erbjuder inga leveransfönster och inget meddelande när föraren är i närheten.

**Signatur och foto.** De flesta SpeedX-paket kräver ingen signatur; åldersbegränsade varor som alkohol kan kräva en vuxen på 21 år eller äldre. Är ingen hemma lämnar föraren paketet och tar ett foto. För att se det spårar du paketet på speedx.io och anger ditt leveranspostnummer (ZIP-kod).

**Instruktioner och adress.** SpeedX tar emot leveransinstruktioner (portkoder, var paketet ska lämnas, öppettider, ett telefonnummer) via Miles, sin chattbot, med ditt spårningsnummer. Föraren får dem också. Du kan inte prata direkt med föraren. SpeedX kan ändra gatuadress eller lägenhetsnummer om det får besked i tid; för annan stad, delstat eller ZIP-kod vänder du dig till handlaren.

**Missad leverans.** Om ett försök har registrerats och du anser att det inte borde ha skett, kontrollera adressen på butikens webbplats och skicka sedan korrigeringar eller instruktioner via chatten. SpeedX säger att paketet då bör levereras på nytt inom 1 till 2 arbetsdagar. SpeedX publicerar inte hur många försök det gör eller hur länge det behåller ett paket.

**Upphämtning.** SpeedX säger att du inte kan hämta ett paket på dess anläggningar: det måste leverera det. Vissa paket hamnar ändå på en parcelshop efter en runda: då visar historiken `Waiting for collection from Parcelshop`, och du hämtar paketet där.

## SpeedX-paket rör sig inte, inte levererat eller försvunnet

**Rör sig inte.** SpeedX ber dig kontakta återförsäljaren om statusen inte har ändrats på tre arbetsdagar. Mer om [spårning som inte uppdateras](guide:tracking-not-updating).

**Levererat men saknas.** SpeedX uppger självt att ett paket ibland markeras som levererat innan det faktiskt anländer, eller lämnas på ett oväntat ställe runt fastigheten. Kontrollera leveransfotot, sedan främre och bakre farstukvist, postrum eller brevlåda, garage, husets sidor och skyddade platser, och fråga andra i hushållet eller byggnaden. Meddela SpeedX via Miles och kontakta sedan handlaren för nästa steg. Se även [levererat men inte mottaget](guide:delivered-not-received).

**Försvunnet, skadat eller fel adress.** SpeedX tar inte emot reklamationer från mottagare. Kontakta handlaren för reklamation, återbetalning eller ersättning med ordernummer, spårningsnummer och eventuella meddelanden; vid skada kan handlaren be om foton. SpeedX publicerar ingen tidsfrist för detta.

**Returer.** När paketet väl är levererat går en retur tillbaka via butiken du handlade från; SpeedX hämtar inte upp från din adress. Om det ännu inte är levererat kan du be Miles att stoppa leveransen, så kan SpeedX returnera paketet till handlaren.

## SpeedX kundtjänstnummer och chatt

SpeedX kanaler för mottagare i USA, som anges på dess [supportsida](https://speedx.io/customer-service-and-support/):

- **Chatt:** Miles, SpeedX chattbot, kl. 08.00–20.00 ET varje dag. Öppna spårningen, ange ditt nummer så visas chatten i nedre hörnet av skärmen.
- **Telefon:** 1-948-218-8088, kl. 09.00–21.00 EST måndag till fredag och kl. 11.00–20.00 EST på helger. Samma sida uppger också att SpeedX inte har något telefonnummer och hänvisar till Miles, så räkna med att hänvisas till chatten.
- **E-post:** speedxsupport@speedx.io.

## Spåra SpeedX-paket med Peek

[Peek](/) anger SpeedX direkt från ett SPX-nummer i något av formaten, eller från en tracking.speedx.io-länk med numret i.

Det läser SpeedX egen spårningssida och visar status och varje skanning med dess ort på en karta vid den tidpunkt SpeedX registrerade den, plus leveranstiden och, när SpeedX sida anger en, den beräknade leveransdagen. Det utelämnar leveransfotot, så titta på SpeedX sida för fotot. Medan paketet är på väg kan rutten på din egen karta sluta i din ort; delade länkar visar den inte. När SpeedX lägger till en notering om var paketet lämnades behåller leveransraden den ordagrant; på en delad länk visas bara "Delivered". Det finns ingen överlämning till någon annan transportör att följa.

Medan du har paketet öppet, eller på dess leveransdag med aviseringar på, kontrollerar Peek upp till var 10:e minut, eller upp till varannan minut från kl. 06.00 lokal tid den dag SpeedX skannar paketet som ute för leverans, så länge SpeedX egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars varje timme. På leveransdagen kontrollerar Peek mer sällan efter några timmar utan nyheter. Det kan avisera dig när statusen ändras. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter på "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Efter fyra dagar utan ny skanning medan paketet visar "Label created", "Received by carrier" eller "In transit" säger Peek att det har blivit tyst och länkar till SpeedX supportsida ("Get help from SpeedX"). Ett paket som fortfarande står på "Label created" får inget sådant besked: Peek säger "The sender hasn’t handed it to SpeedX yet." Om SpeedX sida inte svarar innehåller andra spårningskällor sällan SpeedX-paket, så inget nytt dyker kanske upp förrän den gör det.

## Frågor om SpeedX-spårning

### Är SpeedX-spårning pålitlig?

Ja. SpeedX är varumärket för Speed Xpress Inc., ett last-mile-leveransföretag grundat 2022 i New York som levererar för nätbutiker i hela USA. Recensenter nämner bland annat paket från Temu.

### Kan jag hämta mitt SpeedX-paket?

Inte från SpeedX: det tillåter inte upphämtning på sina anläggningar utan måste leverera paketet. Om spårningen däremot visar `Waiting for collection from Parcelshop` lämnades paketet på en parcelshop efter en runda, och du hämtar det där.

### Hur lång tid tar SpeedX på sig att leverera?

SpeedX publicerar ingen leveranstid för mottagare. Det säljer nästa-dag- och andradagsleverans till avsändare, och varje beräknat datum kommer från butiken, vilket SpeedX säger kanske inte är det faktiska datumet.

### Varför fungerar inte mitt SpeedX-spårningsnummer?

SpeedX spårningssida säger att avsändaren kanske inte har skickat in paketuppgifterna ännu, eller att numret är fel. SpeedX föreslår att du kontrollerar numret med handlaren, eftersom paketet kan vara hos ett annat leveransföretag.

:::sources
- [SpeedX: Customer Service and Support](https://speedx.io/customer-service-and-support/) – SPX-prefix, ordlista, SMS, helger, signatur, foton, instruktioner, adressändringar, ingen upphämtning, förseningar, paket markerade levererade för tidigt, reklamationer, returer, telefon, e-post, chattbotens tider
- [SpeedX: Tracking](https://tracking.speedx.io/) – statusformuleringar, noteringar, kategorier, okänt-nummer-meddelande, endast engelska
- [SpeedX: Tech-Enabled Last Mile Delivery](https://speedx.io/) – last-mile-leverantör, etiketter skapade av SpeedX, täckning av amerikanska ZIP-koder, nästa-dag- och andradagstjänster, leveransbevisfoton
- [SpeedX: Cross-Border Shipping](https://speedx.io/cross-border-shipping/) – paket från utlandet vid amerikanska flygplatsnav, tullförmedling, sortering in i SpeedX nätverk
- [SpeedX: About Us](https://speedx.io/about-us/) – grundat 2022 i New York, amerikanska städer
- [SpeedX: Privacy Policy](https://speedx.io/privacy-policy/) – Speed Xpress Inc., adress i New Hyde Park
- [Trustpilot: SpeedX Reviews](https://www.trustpilot.com/review/speedx.io) – recensenter som nämner Temu-paket
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vad Peek läser från SpeedX, vad det visar för varje status och vilka nummer det känner igen
:::
