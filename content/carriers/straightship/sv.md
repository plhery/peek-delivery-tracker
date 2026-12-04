---
title: Spåra Straightship: STRTD-nummer, statusar och leverans
description: Spåra ett Straightship-paket i Kanada (STRTD, STRCA, STSH): vad ReadyForShipping och "delivered before 9:00pm" betyder, tull och kundtjänst.
slug: straightship-spara-paket
published: 2026-10-23
updated: 2026-11-27
---

Spåra ett Straightship-paket i Kanada genom att klistra in ditt spårningsnummer med `STRTD`, `STRCA` eller `STSH` i rutan ovan eller på [straightship.com](https://www.straightship.com/new/). Straightship har säte i Burnaby i British Columbia, samarbetar med bland andra SHEIN och levererar med egna förare (företaget uppger att dess över 85 distributionshubbar täcker 95% av Kanadas befolkning); bortse från en eftersläpande sammanfattning som visar `ReadyForShipping` och följ den senaste raden i historiken (alla tidsstämplar är i UTC), eller kontakta +1 (800) 452-3304 / SS@straightship.com efter ett misslyckat leveransförsök.

## Straightship-spårningsnummer: så ser det ut

Straightship publicerar inget nummerformat. De nummer Peek känner igen ser ut så här, med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `STRTD482910573` | STRTD och 9 siffror. |
| `STRTD4829105736491827` | STRTD och 16 siffror (17 förekommer också). |
| `STRCA4829105736498` | STRCA och 13 siffror. |
| `STSHYW48291057364` | STSH, två bokstäver och 11 siffror. |

Små bokstäver och mellanslag spelar ingen roll i Peek. Straightships spårning svarar `No results found!` på ett nummer den inte har: jämför numret med mejlet från butiken. Hittar du inte numret alls? Se [hur du hittar ditt spårningsnummer](guide:find-tracking-number) och för en SHEIN-beställning [spåra SHEIN-beställningar](guide:shein-orders).

## Förklaring av Straightships spårningsstatusar

Straightships spårning är på engelska. Den visar en sammanfattning med "Package Status" ovanför en historik med tid, status och ort för varje skanning. De rader mottagare brukar se, ungefär i den ordning ett paket möter dem:

| Straightship säger | Vad det betyder för dig |
| --- | --- |
| `Package information is created in the system` | Butiken skapade etiketten. Straightship har inte paketet än: det är kvar hos säljaren eller på väg från Asien. |
| `Package Received with Origin Scan warehouse` | Straightships första skanning i Kanada, med stad och provins. |
| `Package is received at a Straightship station` | Paketet har kommit till en av Straightships depåer. Äldre sidor säger `Arrived at Facility`. |
| `Package arrived at transit station` | Vid en transitdepå, på väg till din lokala depå. |
| `Package is in transit to a Straightship station` | På väg mellan depåer, före den som levererar paketet. |
| `Loading` | Lastas på depån före leveransrundan. Kan visas två gånger med några sekunders mellanrum. |
| `Package will be delivered before 9:00pm` | Ute för leverans idag. En leverans eller ett leveransförsök följer samma dag. |
| `Attempted Delivery` | Föraren försökte men kunde inte leverera. |
| `Shipment delayed` | Försenat. Straightship anger ingen orsak i spårningen. |
| `Delivered` | Levererat, med stad och provins. |
| `Package is being returned to shipper` | På väg tillbaka till säljaren. |

Två rader om misslyckade försök talar om vad du ska göra. `An attempt was made to deliver your package-consignee closed (please e-mail SS@straightship.com to make arrangement)` betyder att adressen var stängd; samma rad med `unable to leave package at safe location` i stället för `consignee closed` betyder att föraren inte hittade någon säker plats att lämna paketet på. Båda ber dig mejla Straightship för att boka nästa leverans.

Tre saker brukar förvirra:

- **Sammanfattningen släpar efter.** "Package Status" kan stå kvar på `ReadyForShipping` (eller `Ready For Shipping`) medan paketet rör sig mellan depåer. Läs historiken: den senaste raden är det som gäller. Senare värden är `Shipped`, `Delivered` och `ReturnedToSender`.
- **"In progress" betyder inte ute för leverans.** `Delivery is in progress` och `Your order is in Progress` dyker upp efter en leverans som inte blev av, ibland flera dagar senare och före en retur. Mejla Straightship om du ser dem.
- **Tiderna är i UTC.** Under historiken står det att alla tider anges i Coordinated Universal Time. En kvällsskanning i Kanada visar därför nästa dags datum.

Ett paket som håller på att returneras kan fortfarande skannas på en depå och skickas ut igen: `Package is being returned to shipper` är inte alltid den sista raden.

## Straightship-leverans i Kanada: vem som kör ut

Straightships spårning är avsedd för Kanada: rubriken lyder "Canada B2C Shipment Tracking". Straightship uppger att dess eget leveransnätverk täcker 95% av Kanadas befolkning med över 85 hubbar, och raden för utkörning utlovar leverans före kl. 21.00. Det levererar även åt [JS Express](carrier:js-express), ett kinesiskt logistikföretag: JS Express spårning visar Straightships skanningar i Kanada, och när JS Express-posten innehåller ett `STRTD`- eller `STRCA`-nummer frågar Peek även Straightship.

För paket som förs in i Kanada från USA erbjuder Straightship olika alternativ för sista milen: sitt eget nätverk, [Canada Post](carrier:canada-post) eller [UPS](carrier:ups), plus [Purolator](carrier:purolator) på den engelska sidan men FedEx på den kinesiska. Vilket det blir beror på försändelsen. Straightship uppger att den här tjänsten levererar inom 6 till 10 dagar och klarerar tullen inom 24 timmar. Spårningen visar bara Straightships egna depåer och nämner inget annat fraktbolag eller något andra nummer.

Straightship publicerar inga regler om hur många leveransförsök som görs, om föraren lämnar en avi eller hur länge ett olevererat paket ligger kvar på depån. Vad företaget däremot anger:

- **Efter ett misslyckat försök**: mejla SS@straightship.com med ditt spårningsnummer, som spårningsraden ber om.
- **För att ändra adress eller telefonnummer**: använd kontaktformuläret och välj "Address and/or contact details update".
- **Leveransbevis**: spårningen visar den senaste statusen och leveransfoto där det finns ("and POD image (Where available)").

## Tull på ett Straightship-paket från Asien

Straightship tullklarerar åt de företag de skickar för, och den kinesiska tjänstesidan uppger att företaget kan ta in skatterna i Kanada (`DDU`). Om du blir ombedd att betala för ett Straightship-paket, kontrollera först med säljaren. SHEIN uppger att alla dess beställningar till Kanada levereras förtullade utan tullavgifter för dig. Andra spårningstjänster kan visa `Customs Released` före den första skanningen i Kanada; Straightships egen spårning gör det inte. Före den första skanningen kan historiken också visa `Customs Held For Examination` medan tullen undersöker paketet, eller `Customs Rejected`, vilket inte alltid är slutet: för ett paket som Peek följde undersökte tullen det och släppte det två dagar senare. Peek visar båda raderna som "At customs"; om en av dem ligger kvar i flera dagar, fråga säljaren.

Vad som ska betalas beror på värdet och var varorna kommer ifrån. Med kurir betalas inget upp till 20 CAD från Kina eller något annat land än USA och Mexiko, och tull samt skatter däröver. Från USA eller Mexiko betalas inget upp till 40 CAD, endast skatter upp till 150 CAD samt tull och skatter däröver.

För paket som kommer med kurir låter Canada Border Services Agency (CBSA) kuriren redovisa tull och skatter för din räkning. CBSA uppger att kuriren kontaktar dig för att ordna betalning av tull och skatter före leverans och håller kvar paketet tills du betalar, samt att kurirens klareringsavgifter är separata från tull och skatter och utanför CBSA:s kontroll. CBSA kontaktar dig aldrig via telefon, sms eller mejl för att be om ditt Social Insurance Number eller kortnummer: ett sådant meddelande är bedrägeri. Vad du kan vara skyldig, undantag och återbetalningar finns i [paket som hålls i tullen](guide:customs).

## Straightship-paket kommer inte fram, försvunnet eller returnerat

**Vem som agerar.** Straightships kunder är säljarna och plattformarna som skickar med dem, och företaget publicerar ingen reklamationsväg för mottagare. För återbetalning eller ett nytt paket, vänd dig till butiken; för SHEIN, se [spåra SHEIN-beställningar](guide:shein-orders).

**Fast före Kanada.** `Package information is created in the system` utan något efteråt betyder att paketet inte har nått Straightship i Kanada än. Det kan fortfarande vara på väg från Asien. Fråga säljaren när det skickades; se [spåra ett paket från Kina](guide:tracking-from-china).

**Ingen uppdatering i Kanada.** Om inget rör sig på flera dagar efter en depåskanning, eller om `Shipment delayed` visas, använd Straightships kontaktformulär med "Delivery Status Enquiry". Mer i [varför spårningen slutar uppdateras](guide:tracking-not-updating).

**Levererat men inte där.** Leta efter ett leveransfoto i Straightships spårning (det finns inte alltid något), och kontrollera sedan hos grannar, i husets postrum och på säkra platser runt dörren. SHEIN tillägger att ett paket i sällsynta fall kan visas som levererat upp till 48 timmar innan det anländer. Använd sedan formulärets "Delivered Order Not Received" och meddela säljaren; på en SHEIN-beställning letar du efter knappen "Parcel Delivered, Not Received" under Mina beställningar, som startar en återbetalningsbegäran. Se [levererat men inte mottaget](guide:delivered-not-received).

**Returnerat.** `Package is being returned to shipper` betyder att det går tillbaka till säljaren. Be säljaren återbetala dig eller skicka igen; se [returnerat till avsändaren](guide:returned-to-sender).

## Straightships telefonnummer och kundtjänst

Avläst den 14 november 2026 anger Straightship:

- **Telefon**: +1 (800) 452-3304, måndag till fredag 08:00 till 21:00 och lördag 08:00 till 16:00, Eastern time.
- **E-post**: SS@straightship.com, adressen som anges i raderna om misslyckade leveransförsök.
- **Kontaktformulär**: på [kontaktsidan](https://www.straightship.com/new/contact.html), där spårningsnummer krävs. Straightship ber dig vänta 2 arbetsdagar på svar.

För själva beställningen, återbetalning eller retur, kontakta säljaren.

## Spåra ett Straightship-paket med Peek

[Peek](/) känner direkt igen Straightship från ett `STRTD`- eller `STRCA`-nummer i formaten ovan, som inget annat fraktbolag i katalogen delar. Från ett `STSH`-nummer går det inte direkt, eftersom vissa också matchar Colis Privés nummer: Peek frågar Straightship om bolaget har paketet och väljer det när så är fallet. Om Straightship inte dyker upp, tryck på "Change" och välj det under "Fits this number". En spårningslänk från straightship.com (`/track-your-shipment/tracking-id/` och numret) kan också klistras in. Peek spårar bara dessa format hos Straightship: om du väljer Straightship med "Change" för ett annat nummer säger Peek att bolaget "doesn’t issue numbers like this one". För ett Straightship-nummer i ett annat format, använd Straightships egen spårning.

Peek läser Straightships egen spårning och visar status, historiken med stad och provins för varje skanning samt leveranstid. Den läser spårningens tider som UTC, precis som spårningen anger, och visar dem i din enhets tidszon; på peektracker.com och i iPhone- och Android-apparna avslutas historiken med "Times are in your time zone:" och zonens namn. `Package will be delivered before 9:00pm` räknas som ute för leverans, försöksraderna som misslyckade försök och `Delivery is in progress` som under transport. Peek visar inget förväntat leveransdatum och utelämnar kundreferens och leveransfoto: se dem i Straightships spårning. Eftersom Straightship inte anger något annat fraktbolag följer Peek Straightship-numret hela vägen.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 10:e minut, eller var 2:a minut från kl. 06.00 Pacific time den dag Straightship skannar paketet som ute för leverans, inklusive kvällsleveranser, så länge Straightships egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars varje timme. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Den kan avisera dig med "Every scan", "Important steps" eller "Delivery only". Den kan inte kontakta Straightship eller säljaren åt dig.

## Frågor om Straightship-spårning

### Varför står det fortfarande ReadyForShipping hos Straightship?

Sammanfattningen "Package Status" hos Straightship kan ligga kvar på `ReadyForShipping` (eller `Ready For Shipping`) även när paketet flyttas mellan depåer i Kanada. Läs alltid den nyaste tidsstämplade skanningen i historiken nedanför (tiderna är i UTC).

### Vad betyder "Package will be delivered before 9:00pm"?

Ditt paket är ute för leverans med en Straightship-förare idag, och en leverans eller ett försök sker samma dag. Efter ett misslyckat försök (`consignee closed` eller `unable to leave package at safe location`), mejla SS@straightship.com med ditt spårningsnummer för att ordna en ny leverans.

### Är Straightship pålitligt?

Ja. Straightship Solutions Limited har säte i Burnaby i British Columbia, anger över 85 leveranshubbar som täcker 95% av Kanadas befolkning, samarbetar med SHEIN, Canada Post, FedEx, COSCO och YTO och erbjuder kundtjänst på +1 (800) 452-3304 (mån–fre 08:00–21:00, lör 08:00–16:00 ET).

### Hur lång tid tar leverans med Straightship?

Straightship anger 6 till 10 dagar (med tullklarering inom 24 timmar) för sin tjänst från USA till Kanada och publicerar ingen fast transittid från Asien — följ butikens leveransuppskattning tills `Package will be delivered before 9:00pm` visas.

### Vem levererar Straightship-paket?

Straightships egna förare i hela Kanada enligt spårningen; för försändelser från USA till Kanada anger Straightship även Canada Post, UPS och Purolator (eller FedEx på sin kinesiska tjänstesida) som alternativ för sista milen.

:::sources
- [Straightship: Home](https://www.straightship.com/new/) – Asien till Nordamerika, egen flotta, spårningsruta, POD-foto, partner, telefon, e-post, öppettider (läst 14 november 2026)
- [Straightship: About](https://www.straightship.com/new/about.html) – dörr-till-dörr från Asien till Nordamerika
- [Straightship: Services](https://www.straightship.com/new/services.html) – eget nätverk som täcker 95% av Kanadas befolkning; USA-till-Kanada på 6 till 10 dagar, tull inom 24 timmar, sista-milen-alternativ eget nätverk, Canada Post, Purolator eller UPS; tullklarering
- [Straightship: 服务 (services, Chinese)](https://www.straightship.com/new/cn/services.html) – samma USA-till-Kanada-tjänst med eget nätverk, Canada Post, FedEx eller UPS för sista milen
- [Straightship: Resources](https://www.straightship.com/new/resources.html) – över 85 leveranshubbar, över 500 000 Amazon-paket om dagen, Walmart och Costco (läst 14 november 2026)
- [Straightship: Contact](https://www.straightship.com/new/contact.html) – kontaktorsaker, spårningsnummer krävs, 2 arbetsdagar (läst 14 november 2026)
- [Straightship: Privacy Policy](https://www.straightship.com/new/privacy.html) – Straightship Solutions Limited, Burnaby
- [CBSA: Importing casual goods by courier](https://www.cbsa-asfc.gc.ca/import/courier/lvs-efv/prsn-eng.html) – kurirer redovisar tull och skatter, klareringsavgifter utanför CBSA:s kontroll
- [CBSA: Protect yourself against fraud](https://www.cbsa-asfc.gc.ca/security-securite/pyaf-pvcf-eng.html) – kuriren ordnar betalning före leverans och håller paketet, inga förfrågningar om SIN eller kort
- [CBSA: Low-value shipment thresholds](https://www.cbsa-asfc.gc.ca/services/cusma-aceum/lvs-efv-eng.html) – med kurir: 20 CAD från andra länder, 40 CAD och 150 CAD från USA och Mexiko
- [SHEIN Canada: Are there any additional fees for customs?](https://ca.shein.com/faq/detail?id=2307) – beställningar till Kanada levereras förtullade
- [SHEIN Canada: My order is marked as delivered, but I haven't received it](https://ca.shein.com/faq/detail?id=2362) – visas som levererat upp till 48 timmar i förväg, Parcel Delivered, Not Received
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vad Peek visar, nummerformat, skanningsformuleringar, UTC-notis, sammanfattningsvärden, `Customs Released` i andra spårare, tullstopp släppta två dagar senare, överlämningen från JS Express
:::
