---
title: Ekart spåra paket: spårnings-ID, statusar och RTO
description: Spåra ett Ekart Logistics-paket i Indien: format på 14-teckens spårnings-ID, vad InscannedAtDH, undelivered_attempted och RTO betyder samt kontakt.
slug: ekart-spara-paket
published: 2026-12-05
updated: 2026-12-26
---

Spåra ett Ekart-paket (eKart Logistics) i Indien genom att klistra in dess 14-teckens spårnings-ID (tre bokstäver, `C`, `P` eller `R` samt tio siffror — till exempel `FMPP…`) i fältet ovan eller på ekartlogistics.in. Hämta spårnings-ID:t (inte butikens ordernummer) från säljarens leveransmeddelande. Visar spårningen `InscannedAtDH` är ditt paket på utdelningsnavet innan utkörningen; `ShipmentRtoConfirmed` eller `Marked RTO` betyder att det går i retur till säljaren — kontakta butiken eller marknadsplatsen först, eftersom Ekart inte listar något telefonnummer för mottagare.

## Ekart spårnings-ID: så ser det ut

Peeks kod känner igen Ekarts spårnings-ID som tre bokstäver, sedan `C`, `P` eller `R`, sedan tio siffror: 14 tecken totalt. Med påhittade siffror:

| Spårnings-ID (påhittat) | Vad det är |
| --- | --- |
| `FMPP4829105736` | En av bokstavsgrupperna Peek kopplar till Ekart (listade nedan), sedan `C`, `P` eller `R` och tio siffror. Peek anger Ekart enbart utifrån formen. |
| `ABCP4829105736` | Andra bokstäver först, samma upplägg. Det kan vara Ekarts, men Peek kan inte avgöra det enbart på formen, så det frågar Ekart (se nedan). |

Bokstavsgrupperna Peek kopplar till Ekart är `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` och `TEL`. Mellanslag och små bokstäver spelar ingen roll när du klistrar in ID:t i Peek. Två undantag: ett ID som börjar med `PB` i detta format läses som [Parcelforce](carrier:parcelforce)s, den brittiska kuriren, och ett som börjar med `HRBC` föreslås inte som Ekarts eftersom det passar en AliExpress-form. Kom ditt paket från en indisk butik, tryck på "Change" och välj Ekart.

Använd spårnings-ID:t, inte butikens ordernummer. Hittar du det inte? Leta efter en Ekart-spårningslänk i butikens meddelande, eller se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

## Spårningsstatusar hos Ekart förklarade

Ekarts spårning anger datum, tid och stad för varje skanning. Vissa rader står på vanlig engelska, som `Shipment Created`. Andra är en kod följd av ett streck och navets namn, som `InscannedAtDH` och sedan navet. De rader Peeks kod känner till från Ekarts spårning, ungefär i den ordning ett paket får dem:

| Ekart anger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | Säljaren har bokat Ekart. Ekart har inte paketet än. | "Label created" |
| `OutForPickupEvent` | En upphämtningsrunda från Ekart är på väg till säljaren. Paketet är kvar hos säljaren. | "Label created" |
| `NotPickedEvent` | Upphämtningen misslyckades: paketet är kvar hos säljaren. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart har hämtat paketet hos säljaren. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` och nästa nav | Rör sig genom Ekarts nätverk, mellan nav. | "In transit" |
| `Expected` | Navet det är på väg till har fått besked om att det kommer. | "In transit" |
| `Received`, `Received at` och navet | Anlänt till ett Ekart-nav. | "In transit" |
| `InscannedAtFacility` | Inskannat på en Ekart-anläggning. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | På utdelningsnavet (DH) som betjänar ditt område: utdelning kommer härnäst. | "In transit" |
| `Out For Delivery` | Ute på utkörningsrunda idag. | "Out for delivery" |
| `Delivered` | Levererat till dig. Efter en RTO-rad: återlämnat till säljaren (nedan). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | Ett leveransförsök gjordes men lyckades inte. `undelivered_update` kan komma samtidigt bredvid navet. | "Delivery attempted" |
| `undelivered_unattempted` | Utkörningsrundan avslutades utan något försök. | "Delivery attempted" |
| `Unsuccessful` och en orsak, som `Unsuccessful Unable to attempt delivery due to operational issues` eller `Unsuccessful Undelivered. (Rescheduled to: …)` | Dagens utkörningsrunda slutade utan leverans, i klartext. Ett datum efter `Rescheduled to:` är dagen för nästa försök. En `Unsuccessful`-rad om upphämtning läses inte på detta sätt. | "Delivery attempted" |
| `PickupCancel` | Upphämtningen avbokades innan paketet kom in i Ekarts nätverk. | "Needs attention" |
| `ShipmentRtoConfirmed` | Returen till säljaren (RTO) är bekräftad: paketet går tillbaka. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | I klartext, efter utkörningsrundor som inte levererade: paketet är markerat för retur till säljaren, med orsaken efter kolonet. Senare rader gäller återresan. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | På väg tillbaka till säljaren. | "Return in progress" |

**RTO.** Peek läser `ShipmentRtoConfirmed`, en rad med `Marked RTO` eller valfri rad vars kod börjar med `Rto` eller `Return` som starten på returen till säljaren: den raden och alla senare gäller vägen tillbaka. `InscannedAtDH` betyder då säljarens nav, inte ditt, och en senare `Delivered` betyder att paketet nådde säljaren: Peek visar det som "Returned to sender", inte "Delivered". Mer i [vad spårningsstatusar betyder](guide:tracking-statuses).

## Hur Ekart levererar i Indien

Peeks kod känner bara till Ekart i Indien. Raderna ovan visar rutten: upphämtning hos säljaren, Ekarts nav, utdelningsnavet nära dig och därefter utkörningen. Peek lämnar inte över Ekart-paket till någon annan transportör.

Enligt Ekarts FAQ för säljare beror leveranstiden på postnumret (pincode) där paketet hämtas hos säljaren, och efter en misslyckad leverans gör Ekart tre försök till. Säljaren kan boka om leveransen om kunden ber om det, så länge paketet inte är märkt RTO. Vill du ha en annan dag, fråga butiken som bokade Ekart. Se [missad leverans](guide:missed-delivery).

## Ekart spårning uppdateras inte, RTO eller inte levererat

**Fast på `Shipment Created` eller `Pickup Requested`.** Säljaren har bokat Ekart men inte lämnat över paketet än. `NotPickedEvent` betyder att en upphämtning misslyckades. Fråga säljaren när det skickas.

**Ingen ny skanning på flera dagar.** När ett paket som är bokat, upphämtat eller på väg inte har fått någon ny skanning på fyra dagar markerar Peek det med dagen för den skanningen: "No tracking update since Mon 12 Oct". Fråga butiken vad som dröjer. Se [varför spårning slutar uppdateras](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` eller `Unsuccessful`.** Leveransen blev inte av; `Rescheduled to:` anger dagen Ekart planerar att försöka igen. Spårningens nästa rader visar om paketet går ut igen eller vänder tillbaka. Kontrollera att butiken har rätt adress och telefonnummer till dig.

**`ShipmentRtoConfirmed` eller `Marked RTO: ORDER_REJECT`.** Paketet är på väg tillbaka till säljaren. När Ekarts spårning visar det som `Delivered` där visar Peek "Returned to sender". Be butiken om återbetalning eller ny sändning: se [returnerat till avsändaren](guide:returned-to-sender).

**`PickupCancel`.** Upphämtningen hos säljaren avbokades, så paketet kom aldrig in i Ekarts nätverk. Fråga säljaren om din beställning fortfarande är på väg.

**Levererat, men inget kom fram.** Kolla med hushållet, grannar samt husets säkerhetspersonal eller reception, och kontakta sedan butiken. Se [levererat men inte mottaget](guide:delivered-not-received).

**Försvunnet eller skadat.** Fråga säljaren eller marknadsplatsen du köpte från: den bokade Ekart. Se [försvunna paket](guide:lost-parcel) och [skadade paket](guide:damaged-parcel).

## Kundtjänst och kontakt för Ekart

Ekarts webbplats listar varken telefonnummer eller e-post för mottagare; dess FAQ hänvisar säljare till ett ärende i portalen som besvaras inom 24 timmar. För en beställning, kontakta butiken eller marknadsplatsen du köpte från först: den bokade Ekart, och återbetalning eller ett nytt paket kommer därifrån.

Innan du betalar något som ett paket-sms ber om, läs [bluff-sms om leveranser](guide:delivery-scam-texts).

## Spåra ett Ekart-paket med Peek

Klistra in spårnings-ID:t i [Peek](/). Med en av bokstavsgrupperna ovan följd av `C`, `P` eller `R` anger Peek Ekart direkt ("Detected carrier"); "Change" väljer en annan transportör. Med andra bokstäver först visar Peek "Checking tracking services…" och frågar Ekarts spårning om den har ID:t: så snart den visar en skanning säger Peek "Ekart has this parcel." och följer det där. Har Ekarts spårning inget ännu frågar Peek spårningstjänster i stället; för att ändå få Ekarts egna rader trycker du på "Change", där Ekart ligger under "Fits this number", och väljer det.

Att klistra in Ekarts spårningslänk (ekartlogistics.com, följt av shipmenttrack och ID:t) fungerar också: Peek hämtar ID:t ur länken och anger Ekart oavsett bokstäver. Skickade säljaren i stället en shiprocket.co-länk kan du klistra in den: Peek följer då paketet på [Shiprocket](carrier:shiprocket)s spårningssida, inte Ekarts. Väljer du Ekart manuellt för något annat än fyra bokstäver och tio siffror visas "doesn’t issue numbers like this one".

Registrerat under Ekart visar ett paket "Waiting for Ekart" fram till Ekarts första skanning. Två dagar efter att Ekart först sagt att det inte känner igen numret meddelar Peek detta och tillägger att det kan dröja flera dagar innan ett paket från utlandet dyker upp. Ett paket som lagts till utan transportör visar "No tracking history yet". Peek läser Ekarts egen spårning utan konto eller telefonnummer: varje rad med Ekarts ord, inklusive koder, exakt tid och den stad Ekart anger, nyast först och utan dubbletter. Tider visas i din enhets tidszon; på peektracker.com och i apparna för iPhone och Android slutar historiken med "Times are in your time zone:" och dess namn. Det visar Ekarts förväntade leveransdatum medan paketet är på väg till dig, och tar bort det när paketet levererats eller vänt tillbaka.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 10:e minut, eller varannan minut från kl. 06.00 indisk tid den dag Ekart skannar paketet som ute för leverans, medan Ekarts egen spårning svarar (via enbart spårningstjänster varje timme, var tredje timme efter en tyst dag och upp till var 15:e minut den dagen medan du har det öppet eller aviseringar är på); annars varje timme. På leveransdagen kontrollerar Peek mer sällan efter några timmar utan nyheter. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar det varje timme, och var sjätte timme efter sju dagar utan nyheter vid "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Aviseringar: "Every scan", "Important steps" eller "Delivery only". Peek kan inte kontakta Ekart eller butiken åt dig.

## Frågor om Ekart-spårning

### Hur spårar jag mitt Ekart Logistics-paket?

Klistra in det 14-teckens spårnings-ID:t från butikens leveransmejl eller sms i fältet ovan i Peek, eller ange det på ekartlogistics.in (eller klistra in en `ekartlogistics.com/shipmenttrack/…`-länk direkt i Peek). Använd spårnings-ID:t, inte butikens ordernummer.

### Hur ser ett Ekart spårnings-ID ut?

Ett Ekart spårnings-ID består av 14 tecken: tre bokstäver, sedan `C`, `P` eller `R`, sedan tio siffror — till exempel `FMPP4829105736` (påhittat). Peek känner igen 17 vanliga prefix (däribland `FMP`, `DEL`, `MYN`, `MYS`, `SHO` och `SRT`) automatiskt och kontrollerar Ekarts spårning för andra fyrabokstavsprefix.

### Vad betyder InscannedAtDH i Ekart-spårning?

`InscannedAtDH` (och `PrimaryDHInscan`) betyder att paketet skannades in på ett av Ekarts utdelningsnav (DH). På väg till dig är det det lokala navet före `Out For Delivery`; efter en RTO-skanning är det säljarens nav.

### Vad betyder undelivered_attempted och RTO i Ekart-spårning?

`undelivered_attempted` eller `Unsuccessful` betyder att utkörningsrundan avslutades utan leverans (ett `Rescheduled to:`-datum visar nästa försök). `ShipmentRtoConfirmed` eller `Marked RTO: ORDER_REJECT` startar Return to Origin (RTO): paketet returneras till säljaren, och en senare `Delivered`-skanning betyder att säljaren tog emot det igen.

### Vad är Ekarts kundtjänstnummer för ett saknat eller försenat paket?

Ekarts webbplats publicerar inget kundtjänstnummer eller någon e-postadress för mottagare (dess FAQ täcker ärenden i säljarportalen, som besvaras inom 24 timmar). Kontakta butiken eller marknadsplatsen du beställde från vid förseningar, RTO-återbetalningar eller ersättningsvaror.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – tre nya leveransförsök, ombokning före RTO, säljarsupport via ärende i portalen, besvarat inom 24 timmar
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – namn, spårnings-ID-former och hur Peek känner igen dem, spårningslänkar, Ekarts spårning, skanningsformuleringar och koder med steg, RTO, förväntat leveransdatum
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – Shiprockets spårningslänkar
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Parcelforces PB- och AliExpress HRBC-former, transportörer som frågas vid igenkänning, överlämningar
:::
