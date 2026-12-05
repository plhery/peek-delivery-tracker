---
title: JD Logistics spårning: JD-nummer, statusar och kontakt
description: Spåra ett paket från JD Logistics (京东物流): hur JD- och VG-nummer ser ut, vad JD:s spårningssteg betyder, vem som levererar i USA och hur du når JD.
slug: jd-logistics-spara-paket
published: 2026-12-01
updated: 2026-12-01
---

JD Logistics (京东物流, Jingdong Logistics) är JD.com:s logistikverksamhet, som själv är börsnoterad i Hongkong. Utomlands arbetar företaget under varumärkena JoyLogistics och JoyExpress: det skickar säljares lager från sina lagerhus i USA, Storbritannien, Australien och andra länder, och transporterar paket från Kina åt e-handlare. Spåra ett paket på [JD:s internationella spårningssida](https://www.jingdonglogistics.com/Tracking) på engelska, eller klistra in numret i rutan ovan. Numret kommer från butiken som skickade din beställning.

## JD Logistics spårningsnummer: hur det ser ut

De format som Peek känner igen som JD Logistics, samt ett som inte tillhör dem, med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `JD4829105736491` | JD och 13 siffror: en fraktsedel hos JD Logistics. |
| `JDA482910573649` | JD, en bokstav och 12 siffror: också JD Logistics. |
| `JDAP48291057364` | JD, två bokstäver och 11 siffror: också JD Logistics. |
| `VG48291057364` | VG och 11 siffror: också JD Logistics, men La Postes nummer kan ha den här formen, så Peek namnger inte JD direkt (nedan). |
| `JD482910573649182736` | JD och 18 siffror: inte JD Logistics. [DHL Paket](carrier:dhl) använder detta format. |

Små bokstäver, mellanslag och bindestreck spelar ingen roll i Peek. JD:s internationella spårningssida tar upp till 100 nummer samtidigt, åtskilda med mellanslag: tryck på Enter eller "Track".

**Var du hittar det.** Butiken som bokade JD ger det i sitt leveransmejl eller på din ordersida. Hittar du det inte? Se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

**Ett paket inom Kina.** Ett paket på väg inom Kina, till exempel till en speditörs lager, spåras på JD:s kinesiska webbplats [jdl.com](https://www.jdl.com/orderSearch). Skriv in fraktsedels- eller paketnumret under `运单查询` (sök fraktsedel) och tryck på `立即查询` (sök nu). Den tar flera nummer åtskilda med kommatecken, mellanslag eller radbrytningar.

## JD Logistics spårningsstatusar förklarade

JD:s internationella spårning ger varje steg på engelska, med platsen där det inträffade. Det här är stegen Peek har sett med JD:s egna ord, i den ordning ett paket från ett av JD:s lager utomlands passerar dem:

| JD säger | Peeks status | Vad det betyder för dig |
| --- | --- | --- |
| `Picking Completed.` | "Received by carrier" | Din beställning har plockats i ett JD-lager som redan hade säljarens varor. |
| `Weighed at Warehouse.` | "Received by carrier" | Vägt i samma lager innan det skickas iväg. |
| `Departed from Warehouse.` | "In transit" | Det har lämnat JD:s lager. |
| `Handed over to Carrier` | "In transit" | JD har lämnat över det till transportören som levererar nära dig. |
| `Shipping Label Created` | ingen ändring | Den transportörens fraktsedel, vidarebefordrad av JD. Paketets status förblir oförändrad. |
| `Arrived at GOFO Regional Hub` | "In transit" | I USA: GOFO Express, transportören som JD:s historik visar levererar där, har skannat det på sin hubb. |

**Ett paket från Kina** passerar andra steg, i den här ordningen. Först `Shipment Picked up` (hämtat hos butiken), sedan `Arrived at Warehouse`, `Weighed at Warehouse` och `Consolidation Completed` på JD:s lager i Kina, där det ligger tills det avgår: alla visas som "Received by carrier". Konsoliderat innebär sampackat med andra paket inför flyget, inte levererat. Därefter, alla som "In transit": `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (exporttull klar), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (JD:s stavning: tullombudet hämtade det tullklarerade paketet, inte du) och `Handover to local carrier`. I USA följer GOFO:s steg under JD:s koder: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (lastat på en GOFO-hubb) och `Arrived at GOFO Delivery Station` ("In transit"), sedan `Out for Delivery` ("Out for delivery").

**Den lokala transportörens nummer.** På JD:s spårningssida slutar `Departed from Warehouse.` för ett paket från Kina med "Tracking no" och det nummer som transportören nära dig gav paketet (i USA ett GOFO-nummer som börjar på GFUS). Peek utelämnar det numret ur raden, men frågar den transportörens spårning med det när numrets form namnger transportören, såsom GFUS och 14 siffror pekar ut GOFO. Så snart GOFO visar en skanning som är minst lika ny som JD:s senaste följer Peek paketet där, behåller JD:s steg i historiken och paketet visar "Delivery with GOFO Express". För ett nummer som Peek inte kan knyta till en transportör, slå upp det på den lokala transportörens webbplats.

Peek läser JD:s övriga steg efter den kod JD ger varje händelse: beställning skapad ("Label created"); tullklarering påbörjad ("At customs"); tullklarering avslutad, lossning eller lastning på sorteringscentral, lossning på ankomststation samt ett paket som skickats vidare till eller ankommit till en sorteringscentral utomlands ("In transit"); JD:s bud på väg till dig ("Out for delivery"); utkvitterat ("Delivered"). Varje rad behåller JD:s egna ord. JD:s utkörningsrad nämner budet och ger dess telefonnummer: Peek utelämnar båda.

**Rader från JD:s kinesiska spårning.** För ett paket inom Kina står raderna på kinesiska. Bland dem finns `京东快件已取件` (hämtat hos avsändaren), `已到达【…】` (ankommit till platsen inom hakparenteserna: en sorteringscentral eller utlämningsstationen före budets runda), `正在派送中` (ute för leverans) och `已送达` (levererat).

## JD Logistics leverans i USA, Storbritannien, Kanada och Australien

**Paket från Kina.** JD:s tjänst Cross-Border Parcels, för e-handlare som skickar från Kina, listar USA, Storbritannien, Australien, Kanada, Mexiko och Ryssland. Säljare väljer standard-, express- eller ekonomifrakt. JD flyger ut paketen och lämnar sedan över dem till lokala partner för slutleveransen, vilket enligt JD tar 3 till 6 arbetsdagar i genomsnitt. Företaget namnger inte dessa partner. I USA visar JD:s historik att [GOFO Express](carrier:gofo) levererar, och GOFO:s steg kommer med i JD:s egen spårning.

**Paket från ett JD-lager nära dig.** JD driver också lager utomlands: i USA (New Jersey, Los Angeles och Atlanta), i England och i Sydney, bland andra. En säljare som håller lager där kan skicka din beställning inifrån ditt land: då visar historiken `Picking Completed.` och `Weighed at Warehouse.` först. Ett paket från Kina börjar i stället med `Shipment Picked up`.

JD:s sidor uppger inte hur många leveransförsök den lokala transportören gör, eller var ett missat paket väntar: det är upp till transportören i ditt land. Se [missad leverans](guide:missed-delivery).

**Tull.** Ett paket från Kina går igenom tullen i ditt land. JD:s regler för sin internationella expresstjänst från Kina anger att tullar och skatter kan tillkomma vid förtullning, att avsändaren eller mottagaren betalar dem och att fraktavgiften inte omfattar dem. Fråga butiken om ditt pris gjorde det. Mer i [paket som hålls i tullen](guide:customs).

## JD Logistics-paket som inte uppdateras, försvunnit eller returnerats

**Inget ännu.** Om JD:s spårning inte hittar något under numret, kontrollera det med säljaren. Peek visar "Waiting for JD Logistics" och fortsätter kontrollera.

**Inga uppdateringar på flera dagar.** När ett paket på "Label created", "Received by carrier" eller "In transit" inte har fått någon ny skanning på 4 dagar noterar Peek att paket ofta blir tysta under långa flygningar, i tullen eller över en helg (efter tre veckor utan skanning ber den dig i stället fråga säljaren), och lägger till länken "Get help from JD Logistics" till JD:s kontaktsida (så snart GOFO tagit över, "Get help from GOFO Express" och GOFO:s kundtjänstsida). En försändelse som fortfarande står på "Label created" får ingen av de två anteckningarna: Peek skriver "The sender hasn’t handed it to JD Logistics yet." Mer i [varför spårningen slutar uppdateras](guide:tracking-not-updating) och [spåra paket från Kina](guide:tracking-from-china).

**Försenat eller borttappat.** Säljaren bokade JD, så fråga säljaren först. För sin internationella expresstjänst från Kina kallar JD:s regler den beräknade leveranstiden på fraktsedeln enbart vägledande: JD återbetalar ingen frakt och betalar ingen ersättning vid försening. Se [borttappade paket](guide:lost-parcel).

**Returnerat.** JD:s regler för internationell express från Kina erbjuder ingen returtjänst när ett paket väl lämnat det kinesiska fastlandet. För att returnera en beställning, fråga butiken hur du gör. Se [returnerat till avsändaren](guide:returned-to-sender).

**Levererat men inte där.** Fråga butiken, kolla med grannar och husets reception och se [levererat men inte mottaget](guide:delivered-not-received).

## JD Logistics kundtjänst och kontakt

JD:s internationella [Contact Us-sida](https://www.jingdonglogistics.com/contact) anger kundtjänst per land med öppettider:

- **USA**: org.cs.us1@jd.com, måndag till fredag, 8:00 till 17:00.
- **Storbritannien**: org.cs.eu1@jd.com, måndag till fredag, 9:00 till 18:00, samma kundtjänst som för Tyskland, Nederländerna och Frankrike.
- **Australien**: +61 (02) 87239755 och org.cs.intl1@jd.com, måndag till fredag, 9:00 till 18:00.

JD anger ingen tidszon för dessa tider, har stängt på helgdagar och listar ingen kontakt för Kanada eller Irland. I Kina är JD:s kundlinje 950616, skriven 0086 950616 på JD:s engelska sida för International Express; på [Contact Us-sidan på jdl.com](https://www.jdl.com/en/contactUs) finns också knappen "Online Consultation". För själva beställningen, fråga butiken: det var säljaren som bokade JD, inte du.

## Spåra ett JD Logistics-paket med Peek

[Peek](/) känner igen JD Logistics direkt utifrån JD…-formaten i tabellen ovan. Ett VG-nummer passar även La Postes format: Peek kontrollerar det hos La Poste och andra spårningstjänster, och om de inte hittar det trycker du på "Change" och väljer JD Logistics. En spårningslänk på jingdonglogistics.com med `waybillCodes=` registrerar paketet under JD Logistics oavsett vilket nummer den innehåller; från en jdl.com-länk tar Peek bara numret när det har något av JD…-formaten. Om ditt JD-nummer ser annorlunda ut, klistra in det ändå: Peek följer mer än 5 500 transportörer. Tryck sedan på "Change" och välj JD Logistics under "All carriers" (sökning på Jingdong eller 京东物流 hittar den också), eller använd "Change carrier" på ett paket du redan lagt till.

Peek läser JD:s internationella spårning: status, varje steg med JD:s ord tillsammans med ort och land (på engelska, även när JD skriver landet på kinesiska) samt leveranstid. Tiderna läses efter klockan på platsen som gjorde skanningen och visas i din enhets tidszon; på peektracker.com och i iPhone- och Android-apparna anger en rad under historiken den tidszonen. Peek visar inget beräknat leveransdatum för JD-paket. Den utelämnar mottagaruppgifter och leveransfoton som JD:s spårning kan innehålla, budets namn och telefonnummer samt den lokala transportörens nummer i slutet av en avgångsrad.

För JD-nummer till paket inom Kina (JD och 13 siffror som börjar med 0; JDJ, JDK, JDV eller JDX och 12 siffror; JDVA, JDVB, JDVC eller JDAZ och 11) öppnar Peek JD:s kinesiska spårning på jdl.com i stället för den internationella. För JDW och 12 siffror, eller JDAP och 11, läser den bara den internationella spårningen; för övriga JD-nummer först den internationella och sedan den kinesiska när den första saknar svar. Peek visar de kinesiska raderna på kinesiska, utan budets namn, telefonnummer eller namnet på den som kvitterade. JD:s kinesiska spårning begär ofta en kontroll som Peek inte kan passera: Peek låter den då vara för det numret i 6 timmar eller mer, upp till ett dygn, så om ett paket inom Kina inte visar något i Peek kan du söka upp det på jdl.com. Ett tomt svar från JD bevisar inte att numret är fel: Peek fortsätter kontrollera.

Medan du har paketet öppet, eller på dess leveransdag med aviseringar på, kontrollerar Peek upp till var 10:e minut och upp till var 2:a minut (var 5:e när den måste öppna JD:s kinesiska spårning) från kl. 6.00 lokal tid den dag JD skannar paketet som ute för leverans, så länge JD:s egen spårning svarar; annars varje timme. Enbart via spårningstjänster är det varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut på utkörningsdagen medan du har det öppet eller har aviseringar på. När en annan transportör tar över leveransen följer Peek takten hos den transportör som levererar paketet. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Den kan avisera vid "Every scan", "Important steps" eller "Delivery only". Den kan inte kontakta JD eller butiken åt dig.

## Frågor om JD Logistics-spårning

### Är JD Logistics seriöst?

Ja. JD.com började bygga sitt rikstäckande logistiknätverk 2007, bildade JD Logistics som affärsgrupp 2017 och börsnoterade det på Hongkongbörsen i maj 2021 (aktiekod 2618). Den 30 juni 2026 hade företaget enligt egen uppgift mer än 1 600 egna lager samt 2 000 drivna av tredje part, på 26 marknader.

### Hur spårar jag ett JD Logistics-paket?

På jingdonglogistics.com/Tracking, eller på jdl.com för ett paket inom Kina. Eller klistra in numret i rutan ovan.

### Vem levererar JD Logistics-paket i USA?

JD namnger inte sina lokala partner. I USA visar JD:s historik att GOFO Express levererar: efter `Handed over to Carrier` eller `Handover to local carrier` kommer steg som `Arrived at GOFO Regional Hub` och `Arrived at GOFO Delivery Station` i JD:s egen spårning. När JD:s avgångsrad anger GOFO:s GFUS-nummer följer Peek även paketet på GOFO:s spårning så snart GOFO har skannat det.

### Varför uppdateras inte min spårning hos JD Logistics?

JD har inget under numret ännu, paketet är på ett flyg eller i tullen, eller så har den lokala transportören inte rapporterat. Efter 4 dagar utan skanning, fråga säljaren eller JD:s kundtjänst för ditt land. För ett paket inom Kina, kontrollera jdl.com.

### Hur kontaktar jag JD Logistics?

Via Contact Us-sidan på jingdonglogistics.com, som anger kundtjänst och öppettider för USA, Storbritannien, Australien och andra länder, dock inte Kanada eller Irland. I Kina via jdl.com:s Contact Us-sida. För frågor om din beställning, fråga butiken först.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – engelsk spårning, upp till 100 nummer åtskilda med mellanslag, Enter eller "Track"
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – JD.com:s logistikverksamhet, HKEX 2618, JoyLogistics och JoyExpress, lager och marknader den 30 juni 2026
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – kundtjänstmejl, Australiens nummer, öppettider och stängda dagar per land, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – länder som betjänas, fraktalternativ, flyg, partner för slutleverans, 3 till 6 arbetsdagar
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – lager i USA
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – lager i England
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – lager i Sydney
- [JDL: 运单查询 (sök fraktsedel)](https://www.jdl.com/orderSearch) – kinesisk spårning, fraktsedels- eller paketnummer, flera nummer
- [JDL: 服务细则 (tjänsteregler)](https://www.jdl.com/serviceDetails) – internationell express: tullar och skatter, beräknad tid endast vägledande, inga returer när paketet lämnat landet
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – express från Kina till mottagare utomlands, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – kundlinje 950616, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007, 2017, börsnotering i Hongkong i maj 2021
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformat och länkar, JD:s stegformuleringar och koder, GOFO i JD:s historik, vad Peek läser och utelämnar, JD:s kinesiska spårning och vilka nummer som öppnar den, överlämning till GOFO
:::
