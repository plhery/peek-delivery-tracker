---
title: Spåra Yanwen: UL…YP-nummer och vem som levererar
description: Spåra ett Yanwen-paket (UL…YP, UK…YP, BYS eller YW): vad varje status betyder, vilken lokal transportör som levererar, leveranstider och kontaktuppgifter.
slug: yanwen-spara-paket
published: 2026-10-11
updated: 2026-11-27
---

Ett spårningsnummer med två bokstäver (ofta `UL` eller `UK`), 9 siffror och `YP` i slutet — eller `BYS` plus 9 siffror — tillhör Yanwen, ett kinesiskt logistikföretag grundat i Peking 1998 som skickar webbutiksbeställningar utomlands och lämnar över dem till en lokal transportör för sista sträckan. Spåra paketet på Yanwens webbplats, [track.yw56.com.cn](https://track.yw56.com.cn/en/index), eller i rutan ovan; numret kommer från butiken eller marknadsplatsen i din beställnings leveransuppgifter.

## Yanwen-spårningsnummer: så ser det ut

Yanwen publicerar inget exempelnummer och ingen hjälpsida för mottagare. Formerna som Yanwens paket bär, med påhittade siffror:

| Nummer | Vems det är |
| --- | --- |
| `BYS123456789` | BYS och 9 siffror: Yanwen. |
| `UL000000005YP` | Två bokstäver, 9 siffror och sedan YP: Yanwen. UL och UK är vanliga början. |
| `YWABC123456789012` | YW, tre bokstäver och 12 siffror: slutsträckans nummer för ett paket som levereras i USA. |
| `RR000000005CN` | Samma postliknande format som slutar på CN: [China Post](carrier:china-post), inte Yanwen. |
| `YT1234567890123456` | Inte Yanwen utan [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Inte Yanwen utan [Cainiao](carrier:cainiao), AliExpress logistikreferens. |

Ett Yanwen-nummer i postliknande stil slutar alltid på YP; varje annat slut tillhör ett annat postverk. Yanwens resultatsida visar två nummer: "Tracking Number", som är Yanwens, och "Last Mile Tracking", som tillhör transportören som levererar i ditt land. Om butiken gav dig det lokala numret svarar Yanwens sida på det också. Hittar du inget nummer alls, be butiken om det.

Yanwens sida tar upp till 100 nummer åt gången, men självbetjäningsspårningen täcker bara fraktsedlar från det senaste året. Den spårar inte China Post-produkter.

## Yanwen-spårningsstatusar förklarade

Yanwens spårningssida finns bara på engelska och kinesiska, och Yanwens egna skanningsrader är på engelska i båda. Raderna som visas, i den ordning ett paket möter dem:

| Yanwen skriver | Vad det betyder för dig |
| --- | --- |
| `Order processed by shipper` | Säljaren har bokat försändelsen. Yanwen har inte paketet ännu. |
| `Yanwen Pickup Scan` | Yanwen har paketet i Kina. |
| `Yanwen facility - Outbound` | Det har lämnat Yanwens sorteringscentral. |
| `Tendered for Delivery` | Överlämnat för resan utomlands, minuter efter att det lämnade Yanwens sorteringscentral och före exporttullen. Trots orden är det ingen utkörningsrunda. |
| `International shipment release - Export` | Exporttullen i Kina är klar. |
| `Port of departure - Departure` | Överlämnat till flygbolaget och utfluget. |
| `Port of destination - Arrival` | Anlänt till eller nära ditt land. |
| `International shipment release - Import` | Importtullen har släppt det. |
| `Batch delivery to carrier` | Överlämnat till den lokala transportören. Dess skanningar följer. |
| `Parcel is out for delivery.` | På väg till dig (Yanwens egen USA-tjänst). |
| `<User not at home>` | Ett leveransförsök misslyckades, vidarebefordrat från den lokala transportören. |
| `Delivered.` | Levererat, med en lokal transportörs ordalag. |

`Order Submited.` och `Waybill Generated` betyder samma sak som första raden: bara etiketten finns och paketet har kanske inte lämnat säljaren. `Shipping Order Created.` är en partners orderavisering: Peek behåller det steg paketet redan hade. `Pick up by local carrier at destination port` betyder samma sak som `Batch delivery to carrier`. Därefter är raderna den lokala transportörens egna, ibland med landsprefix eller ett depånamn inom klamrar: till exempel USPS `Out for Delivery` eller `Delivered, In/At Mailbox`. En lokal transportörs rader kommer med versaler utan namn: `ARRIVE TRANSITHUB` (dess transithubb), `TASK ASSIGNED` (dess utkörningsuppdrag) och `ORDER SORTED` (dess sortering), alla "In transit" i Peek. I Italien är `First parcel scan along Poste Italiane’s logistic network` Poste Italianes första skanning efter Yanwens överlämning, inte en ny upphämtning ("In transit"). USPS `Shipping Label Created, USPS Awaiting Item` kan dyka upp medan paketet fortfarande är i Kina: det är bara USPS registrering av etiketten, så Peek behåller det steg paketet redan hade och visar ingen plats för det. DHL:s `The recipient has selected a Packstation as the new delivery address.` kan också komma medan paketet fortfarande är i Kina: den registrerar bara att du valde en DHL Packstation för leverans, och Peek behandlar den på samma sätt.

Vissa paket lämnas över till China Post efter `Yanwen facility - Outbound`. Yanwen återger då China Posts skanningar på kinesiska, som förklaras på sidan för [China Post](carrier:china-post); `中国邮政已收取邮件` är den överlämningen. `【…】退回，备注:安检退回` betyder att en sorteringscentral skickade tillbaka paketet vid säkerhetskontrollen och åtgärdar det innan det skickas vidare: det är ingen retur till säljaren. Peek visar det som "Needs attention".

Ovanför skanningarna placerar Yanwen varje paket i en kategori. `Info_Received` är etikettstadiet. `In_Transportation` täcker allt från flyget till tullen och den lokala sträckan. `End_of_Tracking` betyder att Yanwen slutade följa paketet: det säger inget om var paketet befinner sig och är varken en leverans eller en förlust. `Not_Found`, med raden `No information was found`, betyder att Yanwen inte har något under det numret. Ett levererat pakets rad visar hur många dagar det tog, som "Delivered（7d）".

## Yanwen-leverans, hämtning och misslyckad leverans

Yanwen levererar inte själv i Europa: företaget säger att det arbetar "med lokala transportörer för att genomföra leveransen av sista sträckan". När det namnger den transportören visar resultatsidan en anteckningsruta med "Distributor", "Distributor Website" och "Contact Number". För vissa paket är rutan tom.

Vem som levererar beror på landet och butikens val av tjänst. Yanwens produktlista nämner till exempel brittiska linjer via [Royal Mail](carrier:royal-mail), Yodel, Hermes och [Evri](carrier:evri). I USA har paket som spårats på Yanwens sida levererats av [USPS](carrier:usps), [UniUni](carrier:uniuni) eller YanwenExpress, ett amerikanskt slutsträckeföretag vars webbplats inte anger om det har koppling till Yanwen (se [YWE](carrier:ywe)), och i Kanada av Emile eller UniUni. I Australien lämnar Yanwen över sina paket i partier till [J&T Express Australia](carrier:j-and-t-au) vid ankomsthamnen; J&T:s skanningar syns sedan i Yanwens historik och Peek visar J&T:s upphämtning som "In transit".

Leveransförsök, avier, ombokning och hur länge ett paket ligger kvar följer den lokala transportörens regler: Yanwen publicerar inga. `Available_For_Pick_Up` betyder att paketet väntar hos ett utlämningsställe; `Undelivered` betyder att leveransen misslyckades. Använd numret under "Last Mile Tracking" och kontakten i anteckningsrutan för att be den transportören om ny leverans.

På resultatsidan visar varje skanning sin GMT-förskjutning.

## Yanwen-paket uppdateras inte, försvunnet eller returnerat

**Ingen spårning ännu.** Medan paketet står på `Info_Received` har säljaren gjort en etikett men kanske inte lämnat in det. Fråga butiken när det skickades.

**Fast i flera dagar.** När paketet väl är hos den lokala transportören, kolla dess egen spårning med numret under "Last Mile Tracking". Mer i [varför spårningen slutar uppdateras](guide:tracking-not-updating).

**Levererat men borta.** Den lokala transportören utförde leveransen, så börja där och gå sedan till butiken. Se [levererat men inte mottaget](guide:delivered-not-received).

**Försvunnet, skadat eller returnerat.** Yanwen publicerar varken reklamationsprocess, tidsfrist eller ersättning för mottagare. Dess webbplatser riktar sig till säljare och butiken eller marknadsplatsen har avtalet med Yanwen, så be dem om återbetalning eller ett nytt paket. `Exception` och `Returned` är Yanwens kategorier för sådana fall.

**Äldre paket.** Fraktsedlar försvinner ur självbetjäningsspårningen efter ett år; Yanwens tillkännagivande säger att en handläggare på dess telefonlinje fortfarande kan slå upp dem.

## Yanwen kontaktnummer och kundtjänst

Yanwen listar följande kanaler:

- **Telefonlinje**: 400-108-5656, måndag till lördag kl. 9.00–18.00, enligt den kinesiska kontaktsidan. Ett 400-nummer är ett kinesiskt servicenummer; Yanwen säger inte om det fungerar från utlandet eller vilka språk som talas.
- **E-post**: marketing@yw56.com.cn, den enda adressen på den engelska webbplatsen. Yanwen kallar den inte supportadress.
- **Andra kanaler**: en onlinechatt längst ned till höger på yw56.com.cn, en kundportal och ett WeChat-konto, allt på kinesiska och riktat till säljare.
- **Sista sträckan i USA**: YanwenExpress kundsupportsida visar inget telefonnummer och ingen e-postadress.

Yanwen publicerar inga kontaktuppgifter för något europeiskt land. För beställningen går butiken eller marknadsplatsen snabbare; för själva leveransen använder du transportören och numret i anteckningsrutan.

## Spåra ett Yanwen-paket med Peek

[Peek](/) känner igen BYS-nummer, YP-nummer och amerikanska YW-nummer direkt. Ett YP-nummer med fel kontrollsiffra känns inte igen som Yanwens: välj Yanwen med "Change". En länk från track.yw56.com.cn med `nums=` läses som Yanwen oavsett vilket nummer den innehåller, så den fungerar även för det lokala numret.

Den visar status, historiken med ort eller region för varje skanning på en karta, leveranstiden, mottagarlandet och den lokala transportören med dess nummer ("Delivery with" den transportören, eller "Announced to …, not received yet" medan den transportören bara har föraviseringen utan någon egen skanning). När Yanwen namnger en lokal transportör i Peeks lista och numret passar den, frågar Peek den transportören och växlar över till den så snart den visar nyare framsteg. Yanwen ger inget beräknat leveransdatum; Peek visar inget utlämningsställe och utelämnar orderreferenser, kontakter och postnummer.

Skanningstider läses med Yanwens GMT-förskjutningar och visas i din enhets tidszon, och upprepade skanningar tas bort. Ett vidarebefordrat USPS-steg `In Transit to Next Facility` daterat vid midnatt visar bara dagen, eftersom USPS bara daterar de stegen per dag. `Delivered` och `Out for delivery` visas med Peeks egna ord; andra rader som de är skrivna, inklusive `Delivered.`. Medan du har paketet öppet, eller på dess leveransdag med aviseringar på, kontrollerar Peek upp till var 10:e minut och upp till varannan minut från kl. 6.00 lokal tid den dag paketet går ut för leverans, medan Yanwens egen spårning svarar; annars varje timme. Via spårningstjänster är det varje timme, var tredje timme efter en stilla dag och upp till var 15:e minut på leveransdagen under samma villkor. När en annan transportör tar över leveransen följer Peek den transportörens egen takt. Den kan avisera dig vid varje skanning, bara vid viktiga steg eller "Delivery only". Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Den kan inte kontakta Yanwen eller butiken åt dig.

## Frågor om Yanwen-spårning

### Vad betyder ett spårningsnummer som slutar på YP (som UL…YP)?

Två bokstäver (ofta `UL` eller `UK`), 9 siffror och `YP` är Yanwens postliknande spårningsformat — `YP` står för Yanwen snarare än ett lands postverk. Yanwen sköter transporten ut ur Kina och lämnar paketet till en lokal transportör i ditt land, som kan tilldela ett andra spårningsnummer för sista sträckan.

### Var är mitt Yanwen-paket?

Den senaste skanningen visar dess steg och, när det registrerats, en ort eller region. När `Batch delivery to carrier` syns har en lokal transportör i ditt land paketet: kolla Yanwens resultatsida eller Peek för den transportörens namn och spårningsnummer för sista sträckan.

### Vad betyder Yanwen facility - Outbound?

Paketet har lämnat Yanwens sorteringscentral i Kina. Härnäst kommer `Arrived at domestic terminal station`, exporttull (`International shipment release - Export`) och den internationella flygningen.

### Är Yanwen seriöst?

Ja. Yanwen är ett logistikföretag grundat i Peking 1998 som blev rekommenderad logistikleverantör för AliExpress och eBay 2015 och fraktar gränsöverskridande paket där lokala transportörer sköter sista sträckan.

### Hur lång tid tar Yanwen på sig att leverera?

Yanwen publicerar inga leveranstider för mottagare, så gå efter leveransberäkningen som butiken eller marknadsplatsen visar på din beställning. Självbetjäningsspårningen täcker fraktsedlar från det senaste året; för paket från Kina i allmänhet, se [spåra ett paket från Kina](guide:tracking-from-china).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – spårningssida, språk, resultatkolumner, kategorier, anteckningsruta, telefonlinje
- [Yanwen: 燕文追踪 (spårning, kinesiska)](https://track.yw56.com.cn/) – skanningar på engelska, China Post-notis
- [Yanwen: YANWEN EXPRESS home page](https://www.yw56.com.cn/en/) – företag, 1998 Peking, sista sträckan via lokala transportörer, telefonlinje, e-post
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress och eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – telefonlinje, e-post
- [Yanwen: 联系我们 (kontakta oss)](https://www.yw56.com.cn/webfile/联系我们/) – telefontider, produktlinjer via Royal Mail, Yodel, Hermes, Evri
- [Yanwen: 关于官方快件查询入口及服务的通告 (officiella spårningskanaler)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 nummer, ettårsgräns, telefonuppslagning, chatt, portal, WeChat
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – leverans av sista sträckan i USA
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – inget telefonnummer eller e-postadress
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vad Peek visar, J&T Express Australias skanningar efter partiöverlämning, DHL:s Packstation-meddelande, en lokal transportörs skanningar i versaler, Poste Italianes första skanning
:::
