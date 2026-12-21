---
title: JCEX spåra paket: JCZ-nummer, status och vem som levererar
description: Spåra ett JCEX-paket från Kina: hur ett JCZ-fraktsedelsnummer ser ut, vad varje status betyder, vem som levererar i ditt land och kontakt.
slug: jcex-spara-paket
published: 2026-11-29
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) är ett logistikföretag i Hangzhou i Kina som skickar paket utomlands åt nätbutiker och lämnar över dem till en transportör i ditt land för den sista sträckan, till exempel [USPS](carrier:usps) i USA eller Colissimo i Frankrike. Spåra numret på JCEX:s spårningssida, [track.jcex.com](https://track.jcex.com/), eller i rutan ovanför. Butiken ger dig det i beställningens fraktuppgifter.

## JCEX spårningsnummer: så ser det ut

JCEX publicerar inget nummerformat. Dess fraktsedelsnummer börjar med JCZ och slutar med DH eller IN. Med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 siffror och DH (eller IN, som i `JCZ1234567890IN`): en fraktsedel från JCEX. |
| `JCZ123456789DH` | Bara 9 siffror: ett felskrivet nummer, inte ett JCEX-format. |

Små bokstäver och mellanslag spelar ingen roll i Peek. JCEX:s spårning tar upp till 100 nummer åt gången, åtskilda av kommatecken.

**Var du hittar det.** Ingen JCEX-sida anger hur numret når dig. Säljaren bokar paketet och ger numret i leveransmejlet eller på ordersidan. Om du inte hittar det, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

**Ett andra nummer.** JCEX:s spårning kan visa ett andra nummer, `跟踪单号` (spårningsnummer), bredvid fraktsedeln när JCEX fyller i det. Peek läser inte det: när USPS eller Colissimo sköter leveransen visas deras skanningar i JCEX:s historik i stället.

## JCEX spårningsstatusar förklarade

JCEX:s spårning finns bara på kinesiska, men varje rads text kan vara på engelska, kinesiska eller båda, efter en UTC-förskjutning, en tid och en plats. De rader folk ser, i den ordning ett paket vanligtvis möter dem, med vad Peek visar medan varje rad är den senaste:

| JCEX anger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Shipment order info received` | Säljaren skickade beställningen till JCEX. JCEX har inte paketet ännu. | "Label created" |
| `Arrive at the delivery point` | JCEX:s lager i Kina har tagit emot paketet. Inte ditt lokala utlämningsställe. | "In transit" |
| `Item outbound in sorting center` | Det lämnade JCEX:s sorteringscentral. | "In transit" |
| `Departed from origin facility to airport` | På väg till flygplatsen. | "In transit" |
| `Flight dispatched（航班已飞）` | Flyget har avgått. | "In transit" |
| `Flight arrived（航班已落地）` | Det landade i destinationslandet. | "In transit" |
| `Customs held（清关中）` | Importtull. Den kinesiska delen betyder "klarerar tull": inte nödvändigtvis ett problem. | "At customs" |
| `Clearance processing complete（清关完成）` | Genom tullen. | "In transit" |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Väntar på lastbil till den utdelande transportören. | "In transit" |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Överlämnat till den utdelande transportörens depå, inte till dig. | "In transit" |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | Den utdelande transportören har paketet. | "In transit" |
| `out for delivery` | Ute för leverans. | "Out for delivery" |
| `Delivered` | Levererat till dig. | "Delivered" |

`The order information has been sent` och `货物电子信息已经收到` betyder samma sak som första raden, `到达收货点(包裹已入库)` att ett av JCEX:s uppsamlingsställen bokade in paketet. `under clearance` är importtull och `CUSTOMS CLEARANCE COMPLETE` dess slut. `InTransit_Arrival` och `InTransit_Departure` markerar en hubb i Hongkong, och `turck transferring（卡车运输中）` (JCEX:s stavning) ett paket på lastbil. Efter överlämningen kommer den utdelande transportörens egna rader: USPS:s på engelska, såsom `Departed USPS Regional Facility`, `In Transit to Next Facility` och `ARRIVAL AT POST OFFICE` (alla "In transit"), Colissimos på franska. Colissimos `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (på det lokala utdelningskontoret, förbereds för rundan) visas som "Out for delivery", och `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` som "Delivery attempted". `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` är bara den utdelande transportörens etikett, innan den har paketet: "Label created".

Ovanför raderna kategoriserar JCEX:s spårning varje paket under en sammanfattningsetikett, förklarad i en not: `收到信息` (väntar på upphämtning), `运输中` (under transport), `到达待取` (väntar på utlämningsställe), `派送途中` (ute för leverans), `投递失败` (misslyckat leveransförsök), `可能异常` (möjligt problem), `运输过久` (under transport länge utan leverans) eller `查询不到` (ingen spårning hittades).

Två saker förvirrar folk. JCEX bokför överlämningen till den utdelande transportörens depå som levererad, så dess sida kan märka ett paket `已签收` (kvitterat) medan den transportören fortfarande har det: läs de nyaste raderna. Och `Arrive at the delivery point` kommer i början, i Kina, inte nära dig.

## Vem som levererar JCEX-paket

JCEX delar inte själv ut i ditt land. Dess sidor säger att småpaket (upp till 2 kg, med flyg) levereras av posten, och tyngre expresspaket av posten eller ett kommersiellt budföretag. I historiker lästa på JCEX:s spårning levererade USPS i USA och Colissimo, [La Postes](carrier:la-poste) pakettjänst, i Frankrike.

JCEX publicerar inga regler för leveransförsök, avier, utlämningsställen eller hur länge ett paket sparas: de tillhör den utdelande transportören, och dess rader i JCEX:s historik berättar vad den gjorde. I en fransk historik skrev Colissimo att det inte kunde leverera paketet och skulle köra ut det igen nästa dag (utom söndagar och helgdagar). Peek visar inte den transportörens eget nummer, så be säljaren om det om du behöver boka om leveransen.

## JCEX-paket kommer inte fram eller spårningen har fastnat

**Vem agerar.** JCEX:s kunder är säljarna som skickar med dem. JCEX publicerar ingen reklamationsväg för mottagare, så vid ett försenat, försvunnet, skadat eller returnerat paket kontaktar du säljaren eller marknadsplatsen du handlade på.

**Ingen spårning ännu.** JCEX:s spårning visar `查询不到` utan rader både för en ny fraktsedel som ännu inte skannats och för ett nummer den inte känner till; Peek visar "Waiting for JCEX" under tiden. Om JCEX:s svar listar fraktsedeln kvarstår detta tills första skanningen, utan begäran om att kontrollera numret. Om JCEX fortfarande inte känner till numret två dagar senare och inget annat har svarat för det, meddelar Peek detta och tillägger att det kan dröja flera dagar innan ett paket från utlandet dyker upp. På ett Peek-konto kontrolleras numret därefter på nytt bara 3 och 7 dagar efter att det lades till, och efter 14 dagar kontrolleras det inte längre, såvida inte paketet uppdateras manuellt eller dess länk öppnas. Oavsett vilket, om inget ändras, kontrollera numret med säljaren. Om `Shipment order info received` fortfarande är den enda raden ett dygn senare påpekar Peek att säljaren ännu inte lämnat paketet till JCEX: fråga säljaren när det sker.

**Ingen uppdatering.** JCEX anger inte efter hur lång tid ett paket räknas som `运输过久`. Om inget rör sig, fråga säljaren, som bokade paketet och kan fråga JCEX. Mer i [varför spårningen slutar uppdateras](guide:tracking-not-updating) och [spåra paket från Kina](guide:tracking-from-china); för tullstopp eller importavgifter, som i EU nu inkluderar en hanteringsavgift på 2 € per varuslag (gäller sedan den 1 november 2026), se [paket som fastnat i tullen](guide:customs).

**Levererat men inte där.** Kontrollera att raden om leverans kommer från den utdelande transportören, inte JCEX:s överlämning. Om den gör det, se [levererat men inte mottaget](guide:delivered-not-received).

## JCEX telefonnummer och kundtjänst

Per den 21 oktober 2026 anger JCEX en uppsättning kanaler, alla i Kina:

- **Telefonlinje**: 400-887-1083, ett kinesiskt servicenummer, 09:00 till 18:00 kinesisk tid, måndag till fredag. Stängt på helger och helgdagar.
- **E-post**: cs@jcex.com.cn, som webbplatsens sidfot kallar sin klagomålsadress.
- **WeChat**: ett kundtjänstkonto, listat i webbplatsens sidfot med samma tider.
- **Huvudkontor**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, Kina.

Kontaktsidan listar även kontor runt om i Kina som betjänar säljare, och ingen kontakt för mottagare utomlands. För beställningen, fråga säljaren; för slutleveransen, den utdelande transportören.

## Spåra ett JCEX-paket med Peek

[Peek](/) känner genast igen JCEX på ett `JCZ…DH`- eller `JCZ…IN`-nummer, som ingen annan transportör i dess katalog delar. En track.jcex.com-länk med `?nums=` och numret kan också klistras in. Peek spårar enbart JCEX:s JCZ-fraktsedelsnummer: har du ett ordernummer, be säljaren om fraktsedelsnumret.

Peek läser JCEX:s egen spårning och visar statusen, historiken med varje skannings plats på en karta, leveranstiden och destinationslandet. Det visar en rads engelska text där JCEX har en sådan, och den utdelande transportörens rader som den skrev dem, utom exakta träffar som `Delivered`, vilka visas med Peeks egna ord. `Arrive at the delivery point` och överlämningen till depån räknas som under transport, inte som klara att hämta eller levererade. Varje skannings tid läses enligt den klocka JCEX ger den, Kinas eller ditt lands, och visas i din egen tidszon. Rader daterade efter uppslagningen, och den tidslinje JCEX ibland skriver i förväg fram till överlämningen, är inte skanningar: Peek utelämnar dem från skanningarna och visar en rad som JCEX upprepar endast en gång. En rad som JCEX skrivit i förväg räknas aldrig som en skanning: den ändrar varken status eller förväntat datum och skickar ingen avisering. Historiken inleds då med "JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." tills paketet är levererat eller returnerat, och "Show them" listar dessa rader, nedtonade, var och en med "Predicted for" och sin dag så länge dagen inte har kommit, "Written in advance for" när den har passerat. Är en av raderna en leverans vars tid har kommit, och ingen skanning säger att paketet levererats eller returnerats, lägger Peek till under statusen: "JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX."

Eftersom JCEX inte namnger någon utdelande transportör och Peek inte läser det andra numret följer Peek JCEX-numret ända till slutet i stället för att växla till USPS eller Colissimo, vars skanningar kommer via JCEX:s historik. Det visar inget förväntat leveransdatum, ingen tjänst och inget leveransbevis för JCEX.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 10:e minut, eller varannan minut från kl. 06.00 lokal tid den dag paketet går ut för leverans, medan JCEX:s egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars varje timme. Det kan avisera dig om varje skanning, endast viktiga steg eller "Delivery only". Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det kan inte kontakta JCEX eller säljaren åt dig.

## Frågor om spårning med JCEX

### Är JCEX pålitligt?

Ja. JCEX är varumärket för Jiacheng International Logistics, grundat år 2000 i Hangzhou i Kina, där Huamao Logistics, ett bolag börsnoterat i Shanghai, har haft en ägarandel sedan 2021. Det säger sig vara utsedd logistikleverantör för plattformar som Alibaba.com, Cainiao och DHgate.

### Vad betyder "Arrive at the delivery point" hos JCEX?

Det betyder att JCEX:s lager i Kina har tagit emot paketet. Det kommer nära början av historiken, före flyget, och har ingenting med ett utlämningsställe nära dig att göra.

### Varför säger JCEX levererat när jag inte har mitt paket?

JCEX bokför överlämningen till den utdelande transportörens depå som levererad: raden `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` betyder att den lokala transportören nu har det. Vänta på den transportörens egna rader som avslutas med `Delivered`.

### Vem levererar JCEX-paket i USA?

I de amerikanska historiker som lästs på JCEX:s spårning levererade USPS. Dess rader, såsom `ARRIVAL AT POST OFFICE` och `out for delivery`, visas i JCEX:s historik.

### Hur lång tid tar JCEX för leverans?

På sin småpaketslinje uppger JCEX för säljare 13 till 16 arbetsdagar till USA, 8 till 11 till Storbritannien och 9 till 13 till Europa. Butikens uppskattning för din beställning är den du bör gå efter.

:::sources
- [JCEX: 全球轨迹查询平台 (spårning)](https://track.jcex.com/) – kinesisk spårning, upp till 100 nummer, sammanfattningsetiketter och noter, skanningsformuleringar, sedda utdelande transportörer, tomt andra nummer, överlämning bokförd som levererad
- [JCEX: 联系我们 (kontakt)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – telefonlinje, e-post, öppettider, huvudkontor, kontor
- [JCEX: 佳成国际物流 (startsida)](https://www.jcex.com/) – klagomålsmejl, WeChat-kundtjänst, öppettider, Huamaos ägarandel
- [JCEX: 佳成介绍 (om oss)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – grundat 2000, gränsöverskridande e-handelssäljare, Huamao 2021
- [JCEX: Engelsk webbplats](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, plattformar som betjänas, klagomålsmejl
- [JCEX: 国际小包 (småpaket)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – upp till 2 kg, med flyg, levererat av posten, leveranstider
- [JCEX: 国际快递与快运 (express och frakt)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – levererat av posten eller kommersiella budföretag
- [Europeiska kommissionen: EU:s tullreform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 2 € EU-hanteringsavgift sedan 1 november 2026
- [Europeiska kommissionen: Vägledning om 3 EUR tull och unionens hanteringsavgift](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € per varuslag vid distansförsäljning, oavsett värde
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vad Peek visar, nummerformat, lager- och överlämningsrader, skanningsformuleringar, USPS:s och Colissimos vidarebefordrade rader, rader skrivna i förväg
:::
