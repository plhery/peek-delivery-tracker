---
title: GlobalPost spårning: GP-nummer och vem som levererar
description: Spåra ett GlobalPost-paket (GP…US/GB eller SDC): varför Economy slutar efter tullen, lokala leveranspartners, leveranstider, försvunna paket och support.
slug: globalpost-spara-paket
published: 2026-12-05
updated: 2026-12-05
---

Spåra ett paket från GlobalPost (en del av Auctane, som används av säljare via ShipStation och Stamps.com) genom att klistra in dess `GP`-nummer (`GP`, fyra tjänstebokstäver, tio siffror och `US` eller `GB` — eller en äldre etikett med `SDC` + 15 siffror) i rutan ovan eller på goglobalpost.com/tracking. GlobalPost behandlar paket vid sina fraktcentraler och överlämnar slutleveransen till en lokal posttjänst eller kurir (visas under "Final Mile Tracking By" på spårningen); med GlobalPost Economy slutar spårningen normalt efter importtullen. Om ett paket inte har kommit inom 30 dagar från avsändningen, kontakta säljaren först.

## GlobalPost-spårningsnummer: hur det ser ut

Peek känner igen GlobalPosts nuvarande nummer på formen: GP, fyra bokstäver för tjänsten, tio siffror, sedan US eller GB för landet paketet skickades från. Med påhittade bokstäver och siffror:

| Nummer (påhittat) | Vad det är |
| --- | --- |
| `GPECON4829105736US` | GP, fyra bokstäver, tio siffror och US: ett GlobalPost-paket skickat från USA. |
| `GPSTND4829105736GB` | Samma sak, med slutet GB: skickat från Storbritannien. |
| `SDC482910573649182` | SDC och 15 siffror: en äldre GlobalPost-etikett. Peek anger inget fraktbolag från enbart numret: välj GlobalPost med "Change". |
| `GPECON482910573US` | Bara nio siffror: Peek känner inte igen något fraktbolag. Kontrollera om en siffra saknas. |
| `LZ482910576US` | Ett amerikanskt postförsändelsenummer, inte GlobalPosts format: Peek anger [USPS](carrier:usps). Om du väljer GlobalPost för det säger Peek att det "doesn’t issue numbers like this one". |

Peek bortser från mellanslag, bindestreck och små bokstäver.

**Var du hittar det.** I säljarens leveransmejl eller på din beställningssida. Om du inte hittar det, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number) och [format för spårningsnummer](guide:tracking-number-formats).

**Ett andra nummer.** Under "Final Mile Tracking By" kan GlobalPosts spårning ge leveransföretagets eget nummer för paketet och även öppna paketet med det numret.

## Spårningsstatusar hos GlobalPost förklarade

GlobalPosts spårning listar skanningarna nyast först, var och en med en tid, en formulering och oftast en plats, och återger sina partners skanningar med egna ord. I den ordning ett paket möter dem:

| GlobalPost säger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Label Created` | Säljaren har skapat etiketten. Inget har rört sig ännu. | "Label created" |
| `Data Received` | GlobalPost har paketets uppgifter från säljaren, inte själva paketet. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | En partner har skannat det: USPS på väg till GlobalPost, eller posten i ditt land. | "In transit" |
| `Arrived at GlobalPost Facility` | En fraktcentral hos GlobalPost har paketet. Skanningar från USPS på väg dit kan komma först. | "Received by carrier", eller "In transit" efter en tidigare skanning på vägen |
| `Departed GlobalPost Facility` | Det har lämnat den centralen. | "In transit" |
| `Departed from Origin Country` | Det har lämnat USA eller Storbritannien. | "In transit" |
| `In Transit`, `In-Transit` | På väg. | "In transit" |
| `Arrived in Destination Country` | Det har nått ditt land. | "In transit" |
| `In Customs` | Tullen i ditt land har det. | "At customs" |
| `Cleared Customs` | Tullen har släppt det vidare. | "In transit" |
| `Out for Delivery` | Ute på dagens leveransrunda. | "Out for delivery" |
| `Attempted Delivery` | Leveransföretaget försökte; ingen kunde ta emot det. | "Delivery attempted" |
| `Exception, No Action Required` | Ett problem med leveransen i ditt land som du inte behöver agera på. | "Needs attention" |
| `Delayed, No Action Required` | Försenat; inget att göra från din sida. | "Needs attention" |
| `Delivered` | Levererat. | "Delivered" |

En rad kan sluta med GlobalPosts notis om att spårningsuppdateringar kan ta tid: formuleringen före den är statusen. Peek läser alla andra rader utifrån formuleringen med de regler som används för varje fraktbolag; en rad som den inte känner igen visas som den är skriven.

**Returer.** GlobalPosts spårning visar en retur som en leverans: ett paket som skickas tillbaka slutar också med `Delivered`, angivet i avsändarens ort. När den orten ligger i ett annat land än ditt visar Peek "Returned to sender".

## Vem levererar GlobalPost-paket i ditt land

GlobalPost lämnar över Economy- och Standard-paket till en postoperatör, såsom USPS, för resan utomlands. Dess sidor nämner ingen leveranspartner per land, men dess spårning kan göra det, med partnerns nummer.

**Vad spårningen visar beror på den tjänst** som säljaren valde:

| Tjänst | Spårning | Tullar och skatter | Tid GlobalPost anger för säljaren |
| --- | --- | --- | --- |
| Economy | in i ditt land, tills det går igenom tullen | du betalar | 10 till 14 arbetsdagar |
| Standard | till din dörr | du betalar | 6 till 10 arbetsdagar |
| Plus, Plus – Duties & Taxes Included | till din dörr | säljaren betalar | 5 till 8 arbetsdagar |
| Flat Rate (tidigare Go) | till din dörr | i säljarens pris | 6 till 10 arbetsdagar |

Från USA når Plus mer än 30 länder, bland dem Storbritannien, Irland, Kanada och Australien; Flat Rate täcker Kanada, Australien, Nya Zeeland, Hongkong och Mexiko. Osäker på vilken? Fråga säljaren.

**Missad leverans och upphämtning.** Företaget som levererar i ditt land gör försöken och förvarar ett missat paket: fråga det, med dess nummer. Se [misslyckad leverans](guide:missed-delivery), [outhämtade paket](guide:uncollected-parcel) och posternas sidor: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Tull.** På Economy och Standard är det du som betalar tullar och skatter ("Delivered Duties Unpaid"). I Irland och resten av EU beläggs varor köpta på nätet utanför EU med en tullavgift på €3 per slags produkt på paket värda upp till €150 sedan 1 juli 2026 samt en EU-hanteringsavgift på €2 per slags produkt, oavsett värde, sedan 1 november 2026. Inom EU:s momsområde tillkommer även importmoms om den inte togs ut vid köpet via IOSS. Nordirland räknas som EU-territorium för tull och moms på varor, enligt Europeiska kommissionen. GlobalPosts tjänstesidor säger inte hur avgiften på €2 tas ut: fråga säljaren om ditt pris inkluderade den. Se annars [paket i tullen](guide:customs).

## GlobalPost-paket uppdateras inte, försvunnet eller returnerat

**Inget ännu.** Tills GlobalPosts spårning har en rad för numret visar Peek "Waiting for GlobalPost" och fortsätter kontrollera. Om GlobalPost fortfarande inte känner till numret efter två dagar och ingen spårningstjänst hittar det heller säger Peek: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Med enbart `Label Created` kanske paketet inte har nått GlobalPost än. Om inget kommer efter några dagar, fråga säljaren om det har skickats.

**Ingen uppdatering på flera dagar.** GlobalPost säger att uppdateringar kan ta tid på internationella sändningar och att väder, helgdagar, strejker och tull kan försena dem. På Economy slutar spårningen efter tullen i ditt land. När ett paket som fortfarande är på väg inte har haft någon ny skanning på fyra dagar markerar Peek det med dagen för den senaste skanningen ("No tracking update since Mon 12 Oct") och en notis om att paket ofta är tysta på långa flygningar, i tullen eller över en helg; efter tre veckor utan något nytt säger notisen att du i stället ska fråga säljaren. Notisen länkar till GlobalPosts supportsida ("Get help from GlobalPost"), eller till leveransföretagets hjälpsida när Peek följer paketet där och känner till den. Ett paket som fortfarande står på "Label created" får varken notisen eller länken: Peek säger "The sender hasn’t handed it to GlobalPost yet." Se [varför spårning slutar uppdateras](guide:tracking-not-updating).

**Inte framme efter 30 dagar.** GlobalPost ber dig kontakta säljaren om paketet inte har kommit inom 30 dagar från avsändningsdatumet: säljaren kan undersöka det och göra en reklamation hos GlobalPost inom 90 dagar från avsändningen. En reklamation tar upp till tre veckor. Se [förlorade paket](guide:lost-parcel).

**Levererat, men inget kom.** Fråga leveransföretaget som anges i spårningen, sedan säljaren. Se [levererat men inte mottaget](guide:delivered-not-received).

**Olevererbart eller returnerat.** GlobalPost anger de vanliga orsakerna: felaktig eller ofullständig adress, obetalda tullar eller skatter, missade tullaviseringar, otillåtna varor eller ett paket som inte kan tullklareras in i landet. Mottagarlandets post hanterar det sedan: i de flesta fall går det tillbaka till säljaren eller väntar på det lokala postkontoret. GlobalPost kan inte ge något datum för en retur och får inget nytt spårningsnummer för den från posten. Dess villkor undantar olevererbara paket från reklamationer, så fråga säljaren om återbetalning eller ett nytt paket. Se [returnerat till avsändaren](guide:returned-to-sender).

## Kundtjänst och kontakt hos GlobalPost

GlobalPosts kundtjänst svarar på info@goglobalpost.com och på (888) 899-1255, måndag till fredag kl. 6.00 till 18.00 Pacific time. Dess [kontaktformulär](https://www.goglobalpost.com/contact-support/) tar emot mottagare också: välj "Recipient" och ange spårningsnumret. GlobalPost säger att dess supportteam ser samma information som på spårningssidan.

För ett paket som inte har kommit hänvisar GlobalPost dig till säljaren först: säljaren beställde leveransen och lämnar in eventuella reklamationer. Ett paket från Kina skickat med China Post är inte en GlobalPost-sändning, säger GlobalPost: fråga avsändaren.

## Spåra ett GlobalPost-paket med Peek

[Peek](/) anger GlobalPost direkt utifrån ett GP-nummer ("Detected carrier") och frågar GlobalPosts spårning med enbart det numret: inget postnummer eller konto behövs. En länk från GlobalPosts spårning fungerar också. För ett äldre SDC-nummer, välj GlobalPost med "Change". Om allt du har är leveransföretagets nummer, klistra in det ändå: Peek följer mer än 5 500 fraktbolag.

Peek visar statusen, varje skanning med dess plats, mottagarlandet samt leveransföretaget med dess nummer när GlobalPost anger dem. Den utelämnar förloppsindikatorn, avsändarens och din ort samt postnummer. GlobalPost ger ingen förväntad leveransdag, vikt eller leveransbevis, så Peek visar inget sådant. "Open the GlobalPost website" öppnar numret på GlobalPosts spårning.

GlobalPosts tider saknar tidszon: Peek läser varje skanning efter klockan på dess plats, eller för den sträcka paketet befann sig på, och visar den i din enhets tidszon; på peektracker.com och i iPhone- och Android-apparna avslutas historiken med "Times are in your time zone:" och dess namn.

När GlobalPost anger ett leveransföretag som Peek känner igen under det namnet visar paketkortet "Delivery with" med det företaget och listar dess nummer efter GP-numret, och Peek frågar även det företaget. Medan det företaget bara har förhandsanmälan om paketet, utan någon egen skanning, säger kortet i stället "Announced to …, not received yet". Med ett nummer men inget företag som Peek känner igen frågar Peek ditt lands post för ett postförsändelsenummer, eller det enda fraktbolag som numrets form pekar på. Så snart det företaget har en skanning som är minst lika färsk som GlobalPosts nyaste följer Peek paketet där och behåller GlobalPosts historik.

Medan du har paketet öppet, eller på dess leveransdag med aviseringar på, kontrollerar Peek upp till var 10:e minut och upp till var 2:a minut (var 5:e när den måste öppna GlobalPosts spårning i en webbläsare) från kl. 06.00 lokal tid den dag paketet går ut för leverans, så länge GlobalPosts egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars, och efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier"), kontrollerar den varje timme, och var 6:e timme efter sju dagar utan nyheter på "Label created". När Peek följer paketet hos leveransföretaget följer den det företagets takt. När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Den kan avisera dig vid "Every scan", "Important steps" eller "Delivery only". Peek kan inte kontakta GlobalPost eller säljaren åt dig.

## Frågor om GlobalPost-spårning

### Är GlobalPost seriöst och hur ser ett GP-spårningsnummer ut?

Ja: GlobalPost är en del av Auctane, skickar till över 220 länder via plattformar som ShipStation och Stamps.com och uppger att de har levererat mer än 60 miljoner sändningar. Nuvarande nummer har 18 tecken — `GP`, fyra bokstäver för tjänsten, tio siffror och `US` eller `GB` — medan äldre etiketter börjar med `SDC` plus 15 siffror.

### Varför slutade min GlobalPost Economy-spårning efter tullen?

Med GlobalPost Economy slutar spårningen när paketet kommer till ditt land och klarerar tullen, så paketet kan fortfarande komma fram utan fler uppdateringar. Standard, Plus och Flat Rate har spårning från dörr till dörr; kolla "Final Mile Tracking By" på GlobalPosts spårning för ett eventuellt lokalt spårningsnummer.

### Vem levererar GlobalPost-paket i mitt land?

En lokal postoperatör eller kommersiell transportör i ditt mottagarland. GlobalPosts spårning kan visa transportören och dess eget spårningsnummer under "Final Mile Tracking By", och Peek frågar även den transportören när den känner igen den, eller ditt lands post för ett postförsändelsenummer.

### Hur lång tid tar leveransen med GlobalPost?

GlobalPost anger 5 till 6 dagar till närliggande länder och upp till 20 dagar längre bort; till säljare anger de 10 till 14 arbetsdagar för Economy, 6 till 10 för Standard och Flat Rate, samt 5 till 8 för Plus (tullar och skatter inkluderade) från det att fraktcentralen behandlar paketet.

### Hur kontaktar jag GlobalPost eller anmäler ett försvunnet paket?

Mejla `info@goglobalpost.com`, ring `(888) 899-1255` (måndag till fredag kl. 6.00 till 18.00 Pacific time) eller använd alternativet "Recipient" på [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/). Om paketet inte har kommit inom 30 dagar från avsändningen hänvisar GlobalPost mottagare till säljaren först, eftersom det är säljaren som gör en reklamation inom 90 dagar.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, hur det fungerar, spårning, förseningar, leveranstider, returer, reklamationer, inga reklamationer för olevererbara paket
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – jämförelse av tjänster: spårning, tullar, leveranstider
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – e-post, telefon, öppettider, formulär, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – länder, levererade sändningar
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – spårningen
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – fraktcentraler, leveranstid som uppskattning
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tullavgift per slags produkt upp till €150, €2 EU-hanteringsavgift, datum
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per slags produkt oavsett värde
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – nummerformat, formuleringar, leveranspartner, returer, klockor
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – USPS-nummerformat, överlämning till leveransföretaget
:::
