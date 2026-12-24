---
title: 17FEIA spårning: FEI…YQ-nummer, statusar och leverans
description: Spåra ett 17FEIA-paket (一起飞) från Kina: 17-teckens FEI…YQ-format, "Awaiting carrie scan" och tullstatusar, överlämning till DPD/DHL/FedEx samt support.
slug: 17feia-spara-paket
published: 2026-12-05
updated: 2026-12-25
---

Spåra ett paket från 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) från Kina genom att klistra in dess 17-teckens `FEI…YQ`-nummer (`FEI`, två bokstäver som `SZ`, tio siffror och `YQ`) i rutan ovan eller på www.17feia.com. 17FEIA skickar paket från sina lager i Shenzhen eller Shanghai, klarerar importtullen och lämnar över leveransen till en lokal partner — när dess uppgifter anger DPD Germany, DHL eller FedEx med ett partnernummer följer Peek överlämningen automatiskt.

## 17FEIA-spårningsnummer: hur det ser ut

Peek känner igen 17FEIA:s nummer som FEI, två bokstäver, tio siffror och YQ: 17 tecken totalt. För avgångar från Shenzhen är de två bokstäverna efter FEI alltid SZ. Alla exempel nedan är påhittade:

| Nummer | Vad det är |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, två bokstäver, tio siffror och YQ: ett 17FEIA-nummer. Peek anger 17FEIA utifrån enbart numret. |
| `FEISZ482910573YQ` | Bara nio siffror: inte 17FEIA:s format. Kontrollera om en siffra saknas. |
| `FEISZ4829105736AB` | Två andra bokstäver än YQ i slutet. Peek anger inte 17FEIA utifrån enbart numret, men frågar 17FEIA:s spårning om den har paketet. |
| `HHWKG4829105736YQ` | YQ, men HHW först: ett nummer från [HuaHan Logistics](carrier:huahan). |

I Peek spelar små bokstäver, mellanslag och bindestreck ingen roll.

**Var du hittar det.** I leveransmejlet, på din beställningssida eller på ditt konto hos en vidarebefordrare om du använt en sådan. Annars, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number). Senare kan 17FEIA:s uppgifter också ge Peek det levererande fraktbolagets eget nummer.

## Spårningsstatusar hos 17FEIA förklarade

17FEIA:s uppgifter ger de flesta rader en kort etikett på kinesiska och en textrad, nyast först. Peek visar den engelska texten och läser steget från etiketten. 17FEIA:s egna rader, i den ordning ett paket vanligtvis möter dem:

| 17FEIA säger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Item information received.` | 17FEIA har paketets uppgifter, inte själva paketet. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | På väg till 17FEIA:s lager, som inte har det ännu. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | 17FEIA:s lager i Shenzhen eller Shanghai har paketet. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | Lagret väntar på att 17FEIA:s kund, som beställde sändningen, ska bekräfta beställningen. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | Beställningen är bekräftad. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | Paketet har lämnat lagret. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | Paketet exportdeklareras i Kina, ett rutinsteg före flyget. Tullen håller det inte, och det är inte ditt lands tull. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | Flyget har lämnat Kina. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Ett stopp på vägen, sedan nästa flyg. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Landat där paketet klareras i importtullen. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | Ett tullombud tog sändningen till sitt lager för tullklarering. Inte en leverans till dig. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Importtullen kontrollerar paketet. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | Efter att flyget landat i klareringshamnen inspekterar importtullen sändningen och har ännu inte släppt den. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Importtullen har släppt igenom paketet. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Inlämnat på det levererande fraktbolagets depå. Det bolagets första skanning kommer härnäst ("carrie" är spårningens stavning). | "In transit" |

**Två rader som inte ändrar något.** `Estimated departure date:` följt av ett datum är en plan skriven före flyget, ingen skanning: Peek utelämnar den. `Flight delayed.` (`航班延误`) betyder att flyget är försenat: Peek behåller statusen från raden innan.

**Förloppsindikatorn.** 17FEIA:s spårningssida visar också en indikator från 仓库收货 (lagermottagning) via 飞机起飞 (planet lyfte) och 飞机落地 (planet landade) till 成功签收 (kvitterat). Peek kopierar inte indikatorn, men visar en rad med etiketten 成功签收 som "Delivered".

**Det levererande fraktbolagets rader.** Efter överlämningen kan 17FEIA:s spårning skicka vidare det levererande fraktbolagets skanningar, märkta 运输途中 (under transport), med det bolagets ord och plats, till exempel DHL:s `The international shipment has been processed in the export parcel center`. Peek läser dem utifrån orden: en mottagning förblir "In transit", medan ute för leverans eller levererad flyttar statusen vidare.

**Varför tiderna ser ut att komma i oordning.** Lagerstegen i Kina går efter Pekingtid (UTC+8), 8 timmar före London och 13 före New York på vintern. Det levererande fraktbolagets skanningar går efter lokal tid. Flyg- och tullraderna anger ingen plats, och den tidszon 17FEIA ger dem är inte alltid deras riktiga. Gå efter radernas ordning.

## Vem levererar paket från 17FEIA

Efter importtullen lämnar 17FEIA paketet till ett fraktbolag som tar det vidare till dig. På [17feia.com](https://www.17feia.com/) utlovar 17FEIA leverans på som snabbast 7 dagar i Europa, 6 dagar i Storbritannien och 12 dagar i USA.

**Vad Peeks kod visar.** Peek känner till tre namn som 17FEIA ger sina partners: DPD-DE för [DPD Germany](carrier:dpd-de), DE-DHL för [DHL](carrier:dhl) i Tyskland och FEDEX-GROUND för [FedEx](carrier:fedex). Den läser fem destinationer i 17FEIA:s uppgifter: Tyskland, Frankrike, Nederländerna, Polen och USA. En historik i Peeks kod visar hur DHL i Tyskland tar emot ett paket på väg till Frankrike för att lämna över det till företaget som levererar där.

**Missad leverans.** Leveransförsök och upphämtning följer det levererande fraktbolagets regler: fråga det bolaget med dess eget nummer. Se [misslyckad leverans](guide:missed-delivery).

**Tull i EU.** Varor köpta på nätet utanför EU beläggs med en tullavgift på 3 € per varupost på paket värda upp till 150 € sedan 1 juli 2026 samt en EU-hanteringsavgift på 2 € per varupost oavsett värde sedan 1 november 2026. En varupost är de varor som delar tullklassificering, beskrivning och, där det krävs, ursprung. Peek kunde inte kontrollera hur dessa tas ut på ett 17FEIA-paket: fråga säljaren eller din vidarebefordrare om ditt pris inkluderade dem. På andra håll beror det du ska betala på ditt land. Medan importtullen inspekterar sändningen och inte har släppt den ännu står det `Customs inspection in Progress, Release Pending.` i 17FEIA:s uppgifter. Se [paket i tullen](guide:customs), och innan du betalar efter ett sms eller mejl, [bluff-sms om paketleverans](guide:delivery-scam-texts).

## 17FEIA-paket uppdateras inte, försvunnet eller returnerat

17FEIA arbetar för den som beställde sändningen: säljaren, eller den vidarebefordrare du använde. Vid försenat, försvunnet, skadat eller returnerat paket, kontakta dem först.

**Numret hittas inte.** För ett nummer den inte känner till visar 17FEIA:s spårning inga framsteg. Paketet visar "Waiting for 17FEIA" och Peek fortsätter kontrollera. Om 17FEIA fortfarande inte känner till numret efter två dagar och inget annat har svarat på det heller, meddelar Peek detta och tillägger att det kan dröja flera dagar innan ett paket från utlandet dyker upp. Kontrollera numret mot leveransmeddelandet: FEI, två bokstäver, tio siffror, YQ.

**Fast på `The order has information pending customer confirmation.`** Om du använde en vidarebefordrare, kontrollera ditt konto eller dina meddelanden där. Fråga annars säljaren.

**Tyst efter flyget.** Efter `Flight has departed.` kan det dröja dagar utan något nytt. Efter fyra dagar utan en ny rad markerar Peek paketet med dagen för den raden ("No tracking update since Mon 12 Oct"). Se [varför spårning slutar uppdateras](guide:tracking-not-updating) och [spåra paket från Kina](guide:tracking-from-china).

**Levererat, men inget kom.** Titta runt ditt hem och fråga grannar, sedan det levererande fraktbolaget och säljaren. Se [levererat men inte mottaget](guide:delivered-not-received).

**Försvunnet eller returnerat.** Be säljaren eller vidarebefordraren om återbetalning eller ett nytt paket. Se [förlorade paket](guide:lost-parcel) och [returnerat till avsändaren](guide:returned-to-sender).

## Kontakt och kundtjänst hos 17FEIA

På [17feia.com](https://www.17feia.com/) anger 17FEIA (per den 23 december 2026) telefon `400-880-9976`, ett kinesiskt servicenummer, e-post `info@17feia.com` och kontorsadressen i Shanghai: `上海市闵行区中春路7001号明谷科技园G栋7层`. För din beställning, fråga säljaren eller vidarebefordraren som beställde sändningen: de är 17FEIA:s kunder. För själva leveransen, fråga det levererande fraktbolaget.

## Spåra ett 17FEIA-paket med Peek

[Peek](/) anger 17FEIA direkt från ett FEI…YQ-nummer ("Detected carrier"): inget annat fraktbolag Peek följer använder det formatet. En länk till 17FEIA:s spårningssida med numret efter `orderNumber=` fungerar också. Inget postnummer eller konto behövs.

För alla andra nummer, såsom det levererande fraktbolagets, klistra in det ändå: Peek följer mer än 5 500 fraktbolag. När formatet passar flera fraktbolag, men inget med säkerhet, visar Peek "Checking tracking services…" medan den frågar runt; när det inte passar något slår Peek upp det när du lägger till paketet. För att välja fraktbolag själv, tryck på "Change" och sök efter 17FEIA, Feia eller 一起飞, eller använd "Change carrier" på ett paket du redan har lagt till. Peek frågar bara 17FEIA om nummer som består av FEI, två bokstäver, tio siffror och två bokstäver: för ett annat nummer säger raden att 17FEIA "doesn’t issue numbers like this one".

Peek visar statusen, varje rad på 17FEIA:s engelska med dess plats där den anges, samt mottagarlandet. Den läser lagerstegen i Pekingtid och det levererande fraktbolagets skanningar i lokal tid för deras plats, och visar tider i din enhets tidszon. Flyg- och tullraderna anger ingen plats, så Peek tar klockan från raderna runt dem: Pekingtid tills en rad säger att flyget har anlänt, sedan det levererande fraktbolagets klocka om 17FEIA skickar vidare dess skanningar, annars ditt lands klocka. De tiderna kan slå fel på några timmar. Peek utelämnar förloppsindikatorn, ursprunget, postnummer och vikten. 17FEIA ger ingen förväntad leveransdag, tjänstenamn, avsändar- eller mottagaruppgifter eller leveransbevis.

När 17FEIA anger DPD Germany, DHL eller FedEx med ett nummer i det bolagets format säger paketkortet det ("Delivery with DPD Germany", till exempel) och visar det numret efter 17FEIA:s. Medan det fraktbolaget bara har förhandsanmälan om paketet, utan någon egen skanning, säger kortet i stället "Announced to …, not received yet". Så snart det fraktbolaget visar en skanning som är minst lika färsk som 17FEIA:s nyaste följer Peek paketet där och behåller 17FEIA:s historik. När 17FEIA:s spårning inte kan nås frågar Peek spårningstjänster i stället och visar deras historik, med deras ord.

Medan du har paketet öppet, eller på dess leveransdag med aviseringar på, kontrollerar Peek upp till var 10:e minut och upp till var 2:a minut från kl. 06.00 lokal tid den dag paketet går ut för leverans, så länge 17FEIA:s egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars varje timme. På leveransdagen kontrollerar Peek mer sällan efter några timmar utan nyheter. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter på "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Den kan avisera dig vid "Every scan", "Important steps" eller "Delivery only"; "Important steps" inkluderar tullen i klareringshamnen, inte exportdeklarationen i Kina. Peek kan inte kontakta 17FEIA, säljaren eller din vidarebefordrare åt dig.

## Frågor om 17FEIA-spårning

### Vad är 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) är ett kinesiskt gränsöverskridande logistikföretag som tar emot paket på sina lager i Shenzhen eller Shanghai, skickar dem utomlands med flyg eller lastbil och lämnar över dem till ett lokalt fraktbolag efter importtullen. Dess fraktsedlar har 17 tecken: `FEI`, två bokstäver, tio siffror och `YQ`.

### Var kan jag spåra ett FEI…YQ-nummer?

Klistra in hela det 17-teckens `FEI…YQ`-numret (eller en `17feia.com`-länk som innehåller `orderNumber=`) i rutan ovan i Peek, som känner igen 17FEIA direkt, eller slå upp det direkt på www.17feia.com.

### Vad betyder "Arrived at delivery hub，Awaiting carrie scan." i 17FEIA-spårning?

Importtullen är klar och 17FEIA har lämnat paketet på det lokala leveransbolagets depå ("carrie" är 17FEIA:s stavning), i väntan på det bolagets första skanning. När det lokala fraktbolaget har skannat det kan dess spårning uppdateras före 17FEIA:s.

### Vem levererar 17FEIA-paket efter tullen?

Det lokala fraktbolag som 17FEIA lämnar över paketet till efter importklareringen. Peeks kod känner igen överlämningar till DPD Germany (`DPD-DE`), DHL i Tyskland (`DE-DHL`) och FedEx (`FEDEX-GROUND`) när 17FEIA:s uppgifter innehåller det fraktbolaget och numret; fråga annars säljaren eller vidarebefordraren.

### Vem kontaktar jag om mitt 17FEIA-paket sitter fast eller saknas?

Kontakta säljaren eller vidarebefordraren som beställde sändningen: de är 17FEIA:s kund (på webbplatsen anges telefon `400-880-9976` och e-post `info@17feia.com`). När ett lokalt fraktbolag har skannat paketet kontaktar du det bolaget angående leveransen.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – tullavgift på 3 € per varupost upp till 150 € sedan 1 juli 2026, EU-hanteringsavgift på 2 € sedan 1 november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € per varupost oavsett värde, vad en varupost är
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – namn, nummerformat och avgångar från Shenzhen, spårning och länk, etiketter, rader och steg (inklusive tullinspektionen), förloppsindikator, lager, klockor, partners, destinationer, vad Peek läser, överlämningen
:::
