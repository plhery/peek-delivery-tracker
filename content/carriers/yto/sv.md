---
title: YTO Express spårning: YT-nummer, status och kontakt
description: Spåra ett paket från YTO Express (圆通): hur YT- och YTG-nummer ser ut, vad kinesiska skanningar betyder, var paket väntar i Kina och kontakt.
slug: yto-express-spara-paket
published: 2026-11-29
updated: 2026-11-29
---

YTO Express (圆通速递, Yuantong) är ett kinesiskt expressföretag grundat i Shanghai år 2000, med mer än 5 000 kontor runt om i Kina. Ett YTO-nummer hör ofta till ett paket inom Kina: en beställning från Taobao, Pinduoduo eller Douyin — plattformar som YTO betjänar — på väg till en speditörs lager eller till en väns adress. Spåra det på [YTO:s spårningssida](https://www.yto.net.cn/ytoExpress/waybill/search), som bara finns på kinesiska, eller i rutan ovanför. YTO:s utlandstjänst sköts av YTO International, som har en egen spårning på [ytoglobal.com](https://www.ytoglobal.com/service).

## YTO Express spårningsnummer: så ser det ut

YTO kallar det fraktsedelsnummer (`运单号`). Med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `YT2468135790246` | YT och 13 siffror: en fraktsedel hos YTO Express. |
| `YTG246813579024` | YTG och 12 siffror: en fraktsedel hos YTO Global. |
| `D24681357902` | D och 11 siffror: en YTO-form, men nummer från [Colis Privé](carrier:colis-prive) kan se likadana ut. |
| `G24681357902` | G och 11 siffror: en annan YTO-form som nummer från Colis Privé också kan dela. |
| `YT2612468135790246` | YT och 16 siffror: inte YTO utan [YunExpress](carrier:yunexpress). |

Små bokstäver och mellanslag spelar ingen roll i Peek. YTO:s egen spårning tar upp till 10 nummer samtidigt, åtskilda av kommatecken, snedstreck eller mellanslag.

**Var du hittar det.** Säljaren ger numret i beställningens fraktuppgifter, och det står tryckt på fraktsedelsetiketten på paketet. Om du inte hittar det, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

**Spårning på YTO:s webbplats.** Spårningen förblir på kinesiska även på YTO:s engelska webbplats: skriv numret i rutan och tryck på `查询` (sök). YTO:s integritetspolicy anger att en fraktsedel förblir sökbar i tre till sex månader, beroende på var den bokades; därefter raderar YTO den ur det sökbara systemet.

## YTO Express spårningsstatusar förklarade

Varje skanning i YTO:s spårningsdata har ett kort kinesiskt namn, en tid enligt Kinas klocka (UTC+8) och det kontor eller den station som gjorde den. Peek visar dessa namn på engelska:

| YTO:s skanning | I Peek | Vad som hände |
| --- | --- | --- |
| `揽收扫描` | Picked up | Hämtat hos avsändaren. |
| `业务员收件` | Picked up | Hämtat personligen hos avsändaren av ett YTO-bud. |
| `装件入车扫描` | Loaded for transport | Lastat på ett fordon för nästa stopp. |
| `下车扫描` | Unloaded at a sorting centre | Urlastat på en hubb eller ett kontor. |
| `快件城市信息` | In transit | En stadsuppdatering längs vägen. |
| `冬运会安检` | Security check | En säkerhetskontroll av paketet i YTO:s nätverk inför ett vintersportevenemang; sedan fortsätter det. |
| `派件扫描` | Out for delivery | Överlämnat till budet för utdelning. |
| `入柜\|入库` | In a parcel locker or pickup station | Lagt i ett paketboxskåp eller inbokat på ett utlämningsställe. |
| `小件员取出` | Taken out of the locker by the courier | Budet tog ut det ur skåpet eller stationen igen. |
| `PDA正常签收扫描` | Delivered | Kvitterat (`签收`), registrerat på budets handdator. |
| `退回件扫描` | Return to the sender started | Det är på väg tillbaka till avsändaren. |

Om adressen är en speditörs lager betyder `PDA正常签收扫描` att lagret kvitterade ditt paket. Därifrån tar speditörens eget nummer över.

## YTO-leverans i Kina: bud, stationer och uthämtning

Ett YTO-bud kommer med paketet (`派件扫描`), eller så hamnar det i ett skåp eller på en station (`入柜|入库`) där du hämtar det. YTO anger 95161 som sin "Courier Outbound Hotline": numret som buden ringer dig från.

Kinas regler för expressföretag, som gäller sedan den 1 mars 2024, säger:

- YTO måste tala om för dig att du kan kontrollera paketet personligen mot fraktsedeln. Om förpackningen är synligt skadad eller innehållet ömtåligt får du titta inuti eller vägra ta emot det.
- Ett företag får inte bekräfta mottagande å dina vägnar, eller lägga paketet i ett smart skåp eller på en expressservicestation, utan ditt samtycke.

För att få ett paket skickat tillbaka eller till en ny adress före leverans (`退回/更址`) anger YTO bland annat sin app och miniprogram. Integritetspolicyn anger att du kontaktar kundtjänst för att ändra leveransadress eller telefonnummer.

## YTO International: paket skickade utomlands

YTO International (圆通国际) går tillbaka till 2006 och säger sig ha över 50 kontor i 18 länder och regioner. Dess spårning på [ytoglobal.com/service](https://www.ytoglobal.com/service) finns på engelska som "Express Freight Tracking" och på kinesiska som 国际快递查询, och tar upp till 10 nummer åtskilda av kommatecken eller semikolon.

YTO:s sidor namnger inte vilket transportföretag som delar ut i ditt land, bara samarbeten med "top-notch global logistics service providers". För International Standard Express, tjänsten för privatpersoner, anger YTO 7 till 12 arbetsdagar från sitt internationella lager till Storbritannien, Kanada och de flesta EU-länder — bland dem Irland, Frankrike, Tyskland, Spanien och Polen (12 till 17 till Bulgarien och Rumänien) — 9 till 12 till USA och 8 till 13 till Australien, "for reference only".

Om du inte är hemma säger företagets FAQ att du ska följa "Redelivery Notification" för att boka en kostnadsfri ny utkörning; om även den misslyckas frågar YTO avsändaren vad som ska göras. För att boka en leveranstid i förväg säger FAQ att du ska ringa 400 60 95554. Tullen kan öppna paketet, och avgifter beror på ditt land: se [paket som fastnat i tullen](guide:customs). Sedan den 1 november 2026 gäller för varor köpta online utanför EU även en EU-hanteringsavgift på 2 € per varuslag, oavsett värde, utöver tullen på 3 € per varuslag i paket upp till 150 €.

## YTO-paket som inte kommer fram, försvunnit eller returnerats

**Inga rader ännu.** En ny fraktsedel visar ingenting förrän YTO skannar paketet. Om den förblir tom, kontrollera numret med säljaren. En gammal fraktsedel kan vara tom eftersom YTO har raderat den (tre till sex månader, ovan).

**Ingen uppdatering.** YTO:s tjänsteavtal med avsändare räknar ett paket som förlorat om det efter sin första rad inte får någon uppdatering på 4 dagar, eller inte kvitterats 7 dagar efter beräknad leverans. Fråga säljaren, som bokade paketet och kan fråga YTO. Mer i [varför spårningen slutar uppdateras](guide:tracking-not-updating) och [spåra paket från Kina](guide:tracking-from-china).

**Förlorat eller skadat.** Vid ett butiksköp betalade säljaren för frakten: fråga säljaren först. Enligt samma avtal ersätts ett förlorat paket utan deklarerat värde (`保价`) med upp till 300 yuan, eller 100 yuan för dokument; försäkrade paket ersätts för den faktiska förlusten upp till det deklarerade värdet. Klagomål lämnas per telefon till det YTO-kontor som tog emot paketet eller till YTO:s kundtjänst, och YTO:s webbplats har sidor för klagomål (`投诉反馈`) och försäkringsanspråk (`保价理赔`) bakom inloggning. Om YTO:s svar på ett klagomål inte gör dig nöjd, eller inte kommer i tid, ger Kinas regler dig rätt att överklaga till postmyndigheten, State Post Bureau (`消费者申诉` på dess webbplats). Se även [försvunna paket](guide:lost-parcel).

**Returnerat.** Efter `退回件扫描` är paketet på väg tillbaka, och senare utdelningsskanningar avser resan tillbaka till avsändaren. Fråga säljaren; se [returnerat till avsändaren](guide:returned-to-sender).

**Levererat men inte där.** YTO:s tjänsteavtal tillåter att någon som bor med dig eller en person du utsett kvitterar paketet, eller att budet lägger det i ett smart skåp eller på en expressstation nära adressen. Kontrollera dessa och din byggnads reception. Se [levererat men inte mottaget](guide:delivered-not-received).

## YTO Express telefonnummer och kundtjänst

Per den 24 oktober 2026 anger YTO dessa nummer:

- **95554**: "Service Hotline" (`服务热线`), för YTO Express i Kina.
- **400 60 95554**: YTO Internationals "Service Hotline", för försändelser utomlands.
- **95161**: "Courier Outbound Hotline", numret som YTO:s bud ringer från.
- **021-69777888**: anges bredvid dem, utan etikett.

YTO anger inga öppettider eller språk för dem. Webbplatsen har också en knapp för onlinekundtjänst (`在线客服`), och YTO International har ett kontaktformulär. För själva beställningen, fråga säljaren.

## Spåra ett YTO Express-paket med Peek

[Peek](/) känner genast igen YTO Express på `YT` och 13 siffror, eller `YTG` och 12 siffror. Ett `D`- eller `G`-nummer med 11 siffror passar Colis Privé också, så Peek kan inte avgöra vilket det är. Klistra in det ändå: Peek följer mer än 5 500 transportföretag. Om YTO Express inte dyker upp, tryck på "Change" och välj det under "Fits this number", eller använd "Change carrier" på paketet. Peeks YTO-sökning tar YTO-fraktsedlar i andra former också: välj då YTO Express under "All carriers". En länk till yto.net.cn med `mailNo=` eller `waybillNo=` och numret pekar också ut YTO.

Peek läser YTO:s egen spårning i Kina, inte YTO Internationals. Den visar statusen, skanningarna som YTO returnerar med orten för det kontor eller den station som gjorde varje skanning (dess kinesiska namn där Peek inte kan placera den) samt leveranstiden, med tider lästa enligt Kinas klocka och visade i din enhets tidszon; på peektracker.com och i iPhone- och Android-apparna avslutas historiken med "Times are in your time zone:" och dess namn. Skanningar i tabellen ovan visas på Peeks engelska, andra på YTO:s kinesiska, och upprepade skanningar en gång. Efter `退回件扫描` visar Peek återresan som "Out for delivery back to the sender" och "In a parcel locker or station on its way back", och avsändarens kvittens som "Returned to the sender".

YTO ger inget förväntat leveransdatum. Peek utelämnar budens namn och telefonnummer, mottagarens uppgifter och hämtningsadresser: dem har YTO:s egen spårning. YTO svarar på alla nummer i giltig form, så att det ännu saknas skanningar betyder inte att numret är fel: Peek fortsätter kontrollera. Om ett paket registrerat under YTO fortfarande inte har någon post hos YTO två dagar senare och inget annat har svarat för det, meddelar Peek detta och tillägger att det kan dröja flera dagar innan ett paket från utlandet dyker upp. På ett Peek-konto kontrolleras numret därefter på nytt bara 3 och 7 dagar efter att det lades till, och efter 14 dagar kontrolleras det inte längre, såvida inte paketet uppdateras manuellt eller dess länk öppnas.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 10:e minut, eller varannan minut från kl. 06.00 kinesisk tid den dag YTO skannar paketet som ute för leverans, medan YTO:s egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars varje timme. Efter två dagar utan ny skanning (12 timmar medan det visar "Received by carrier") kontrollerar den varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Den kan avisera dig med "Every scan", "Important steps" eller "Delivery only". Den kan inte kontakta YTO eller säljaren åt dig.

## Frågor om spårning med YTO Express

### Är YTO Express pålitligt?

Ja. YTO Express grundades i Shanghai den 28 maj 2000. Det har två börsnoterade bolag, YTO Express (aktiekod 600233) och YTO International (06123.HK), och uppger att det hade 550 000 anställda i slutet av 2024.

### Vad betyder 签收 i YTO-spårning?

Kvitterat: budet överlämnade paketet och registrerade det (`PDA正常签收扫描`). Det kan ha gått till dig, till någon som kvitterade åt dig eller till en speditörs lager. Om ingen fick det, se [levererat men inte mottaget](guide:delivered-not-received).

### Varför visar mitt YTO-nummer ingen spårning?

YTO har inte skannat paketet ännu, numret är fel, eller så är fraktsedeln äldre än YTO håller den sökbar: tre till sex månader, säger integritetspolicyn. Kontrollera numret med säljaren, eller klistra in det i Peek, som fortsätter kontrollera och — om YTO fortfarande inte har någon post om det två dagar senare — ber dig kontrollera det, välja en annan transportör eller ta bort paketet.

### Levererar YTO Express utanför Kina?

YTO International gör det, med en egen spårning på ytoglobal.com. Sidorna säger inte vilket företag som delar ut i ditt land, och anger leveranstiderna "for reference only": 7 till 13 arbetsdagar till Storbritannien, de flesta EU-länder, USA, Kanada och Australien.

### Vad är YTO Express telefonnummer?

95554 i Kina och 400 60 95554 för YTO International. YTO publicerar inga öppettider för dem. Samtal från 95161 kommer från YTO:s bud.

:::sources
- [YTO Express: Om YTO (engelska)](https://www.yto.net.cn/en/aboutYto/about) – grundat 28 maj 2000 i Shanghai, börsnoterade bolag, kontor, anställda
- [YTO Express: 我要查件 (spårning av fraktsedlar)](https://www.yto.net.cn/ytoExpress/waybill/search) – kinesisk spårning, upp till 10 nummer, sidor för klagomål och ersättningsanspråk
- [YTO Express: Inrikes expresstjänster](https://www.yto.net.cn/en/domesticService) – betjänade plattformar, retur eller ny adress före leverans, 95554 och 95161
- [YTO Express: 国内快递 (inrikestjänster, kinesiska)](https://www.yto.net.cn/domesticService) – 退回/更址, 服务热线, 快递员外呼热线
- [YTO Express: 国内快递服务协议 (avtal för inrikes expresstjänst)](https://mec.yto.net.cn/h5/#/subPages/agreement/index?code=DESA) – när ett paket räknas som förlorat, ersättning med och utan deklarerat värde, klagomål, vem som får kvittera
- [YTO Express: 圆通速递隐私政策 (integritetspolicy)](https://mec.yto.net.cn/h5/#/subPages/agreement/index?code=PCPrivacyAgreement) – fraktsedlar sökbara i tre till sex månader, adressändringar via kundtjänst
- [YTO Express: 寄快递 (skicka paket)](https://www.yto.net.cn/ytoExpress/subCreatePages/create) – försändelser utan deklarerat värde ersätts upp till 300 yuan
- [YTO Express: Internationella företagstjänster](https://www.yto.net.cn/en/global/globalProduct) – YTO Internationals telefonnummer 4006095554, 021-69777888
- [YTO International: Företagspresentation](https://www.ytoglobal.com/about-us) – historia från 2006, kontor, samarbetspartners
- [YTO International: Express Freight Tracking](https://www.ytoglobal.com/service) – spårning på engelska och kinesiska, upp till 10 nummer
- [YTO International: International Standard Express](https://www.ytoglobal.com/product/express-intl) – tjänst för privatpersoner, rikttider för leverans, EU-länder
- [YTO International: FAQ](https://www.ytoglobal.com/rich/question) – telefonnummer 400 60 95554, ny utkörning, tidsbokning för leverans, paket öppnade för kontroll
- [YTO International: Kontakta oss](https://www.ytoglobal.com/about-us/contact) – kontaktformulär
- [Europeiska kommissionen: EU:s tullreform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € tull per varuslag upp till 150 € sedan 1 juli 2026, 2 € EU-hanteringsavgift sedan 1 november 2026
- [Europeiska kommissionen: Vägledning om 3 € tull och unionens hanteringsavgift (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € per varuslag oavsett värde
- [Kinas transportministerium: 快递市场管理办法 (regler för expressmarknaden)](https://xxgk.mot.gov.cn/gz/202401/t20240104_3980684.html) – i kraft 1 mars 2024, kontroll vid leverans, inget skåp eller station utan samtycke, överklagande till postmyndigheten
- [State Post Bureau of China: 国家邮政局主要职责 (huvuduppgifter)](https://www.spb.gov.cn/gjyzj/c100001/c100006/201306/2722edab189242549b320d06e0dbd382.shtml) – postmyndighet, expressmarknaden inkluderad
- [State Post Bureau of China: 中华人民共和国国家邮政局 (startsida)](https://www.spb.gov.cn/) – avdelning för konsumentklagomål (消费者申诉)
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vad Peek visar, nummerformer, YTO:s skanningsnamn, kinesisk klocka, returresa
:::
