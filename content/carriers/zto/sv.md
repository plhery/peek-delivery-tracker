---
title: Spåra ZTO Express: 中通快递-nummer, statusar och kontakt
description: Spåra ett ZTO Express (中通快递)-paket i Kina: 12- och 14-siffriga nummer, vad 已签收 och 已代收 betyder, ZTO International 771, leveranstider och 95311.
slug: zto-express-spara-paket
published: 2026-12-04
updated: 2026-12-04
---

Spåra ett ZTO Express-paket (中通快递, Zhongtong) på det kinesiska fastlandet genom att klistra in dess 12-siffriga eller 14-siffriga (som börjar på `7`) fraktsedelsnummer (`运单号`) i rutan ovan eller på [ZTO:s kinesiska spårning](https://www.zto.com/check). ZTO grundades i Shanghai den 8 maj 2002 (38,52 miljarder paket 2025) och transporterar paket inom Kina, såsom nätbeställningar på väg till en adress i Kina eller till ett speditörslager där `已签收` ("Signed for") betyder att speditören tagit emot det. Internationella sändningar går via [ZTO International](carrier:zto-international) med `771`-nummer på ztoglobal.com, och ZTO:s fastlandstelefon är `95311`.

## Spårningsnummer hos ZTO Express: så ser det ut

ZTO kallar det fraktsedelsnummer (`运单号`). Peek känner till två former. Med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `784920573280` | 12 siffror: en ZTO Express-fraktsedel, men [FedEx](carrier:fedex), [SF Express](carrier:sf-express) och andra använder också 12 siffror. |
| `73184920573649` | 14 siffror som börjar på 7: också ZTO Express, en form som DPD, SEUR, BRT och andra delar. |
| `77100000000000` | 771 och 11 siffror till: ZTO Internationals form. Peek frågar ZTO International först. |

Mellanslag spelar ingen roll i Peek. ZTO:s egen spårning tar upp till 10 nummer åt gången, skilda med kommatecken eller mellanslag.

**Var du hittar det.** Avsändaren, vanligtvis butiken, behåller sitt exemplar av fraktsedeln (`发件联`) och lämnar numret i orderns leveransuppgifter. Hittar du det inte, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

**På ZTO:s sajt.** Skriv in numret på zto.com/check och tryck på `查询` (sök). Spårningen kan be dig lösa ett pussel först. För att få varje uppdatering direkt, skanna QR-koden på sidan med WeChat.

## Spårningsstatusar hos ZTO Express förklarade

Varje skanning har ett kort stegnamn på kinesiska. Peek visar det på engelska:

| ZTO skriver | Peek visar | Peeks status | Vad det betyder för dig |
| --- | --- | --- | --- |
| `已取件` | "Collected" | Received by carrier | En ZTO-kurir hämtade det hos avsändaren. |
| `已收件` | "Received" | Received by carrier | En ZTO-anläggning har tagit emot det. |
| `运输中` | "In transit" | In transit | På väg mellan ZTO:s knutpunkter och kontor. |
| `派件中` | "Out for delivery" | Out for delivery | En kurir har det med sig på rundan. |
| `已代收` | "Held at a collection point for the recipient" | Ready for pickup | Ett utlämningsställe, som en paketstation, tog emot det åt dig. Gå och hämta det. |
| `已签收` | "Signed for" | Delivered | Någon kvitterade det (`签收`): du, någon för din räkning eller lagret det skickades till. |
| `异常通知` | "Exception notice" | Needs attention | ZTO noterade ett problem. Peek visar bara steget: ZTO:s egen spårning har hela raden. |

Övriga steg, såsom retur eller omdirigering, behåller ZTO:s kinesiska ord i Peek.

**Skickat till en speditör?** Då betyder `已签收` att speditörens lager kvitterat paketet och ZTO:s del är avslutad: speditörens eget nummer tar över. ZTO driver även en internationell samlastningstjänst (`中通国际集运`) som packar ihop paket på ett lager och skickar vidare dem som ett; ring 95311 på det kinesiska fastlandet och be om utlandsavdelningen.

## ZTO Express-leverans i Kina: kurirer, stationer och paketboxar

På det kinesiska fastlandet kommer en ZTO-kurir med paketet, eller så väntar det på en paketstation (`驿站`), ett utlämningsställe eller i en smart paketbox (`智能快件箱`) nära adressen: ZTO:s serviceavtal med avsändare tillåter allt detta. Kinas regler för expressmarknaden (Express Market Administration Measures), i kraft sedan 1 mars 2024, anger att en paketbox eller station kräver ditt samtycke och att du kan kontrollera paketet mot fraktsedeln vid leverans, titta inuti eller vägra ta emot det om förpackningen är synligt skadad eller innehållet ömtåligt.

ZTO:s avtal ber dig också filma när du hämtar och öppnar ett paket som lämnats vid dörren, i en paketbox eller på en station, som bevis. En leverans gjord enligt överenskommelse räknas som bekräftad om ingen invänder skriftligen inom tre dagar.

Ur ZTO:s FAQ:

- **Ingen hämtningskod till en paketbox?** Hitta kontoret som betjänar din adress med ZTO:s [kontorssökning](https://www.zto.com/service/station) (`服务网点查询`) och ring dit, eller ge fraktsedelsnumret till 95311 som kan ge dig kurirens eller kontorets nummer.
- **Uppmanad att betala för ett paket som legat för länge i en box?** ZTO säger att du ska trycka på hoppa över (`跳过`) när du hämtar det, så betalar du inget.
- **Avkrävd leveransavgift?** Det utdelande kontoret får inte ta ut någon leveransavgift av dig.
- **Besked att du bor utanför leveransområdet?** Hämta paketet på kontoret, eller be avsändaren vidarebefordra det med en annan kurir.
- **Fel adress?** Den kan inte ändras när paketet är ute för leverans eller levererat. Innan dess kan avsändaren kontakta det ZTO-kontor som skickade det; om ändring fortfarande går beror på var paketet befinner sig.

## ZTO-paket uppdateras inte, försvunnet eller returnerat

**Inget ännu.** Om ZTO:s spårning inte hittar något på numret, kontrollera det med säljaren. Under tiden visar ett paket registrerat under ZTO Express "Waiting for ZTO Express"; ett utan transportör visar "No tracking history yet".

**Ingen uppdatering.** När ett paket som fortfarande är på väg saknat ny skanning i 4 dagar påpekar Peek att paket ofta är tysta och lägger till länken "Get help from ZTO Express" till ZTO:s kontaktsida. Se [varför spårningen slutar uppdateras](guide:tracking-not-updating) och [spåra paket från Kina](guide:tracking-from-china).

**Försvunnet eller skadat (på det kinesiska fastlandet).** Fråga säljaren: enligt ZTO:s avtal reklamerar avsändaren skriftligen inom 30 dagar från kännedom om förlusten eller skadan. Utan försäkring (`保价`) betalar ZTO högst 500 yuan; ett försäkrat paket ersätts upp till deklarerat värde. Saknat eller skadat innehåll i en oskadad ytterförpackning undantas, så kontrollera paketet när du tar emot det. Se [försvunna paket](guide:lost-parcel).

**Returnerat.** På det kinesiska fastlandet kan ZTO skicka tillbaka ett paket när adressen är oklar, du vägrar ta emot det eller två leveransförsök misslyckas utan ZTO:s förskyllan. Se [returnerat till avsändaren](guide:returned-to-sender).

**Levererat men borta.** `已代收` betyder att ett utlämningsställe håller det åt dig, och `已签收` att någon kvitterade det, inte alltid du. Kontrollera paketstationer och paketboxar nära dig, byggnadens reception och speditören om det gick dit. För att klaga på det kinesiska fastlandet, uppge fraktsedelsnumret till ZTO:s kundtjänst på 95311 eller använd klagomålsformuläret (`投诉反馈`), som kräver inloggning. Om ZTO:s svar inte tillfredsställer dig eller dröjer, låter Kinas regler dig vända dig till postmyndigheterna. Se [levererat men inte mottaget](guide:delivered-not-received).

## ZTO Express kontaktnummer och kundtjänst

ZTO anger:

- **95311**: nationell kundtjänstlinje på det kinesiska fastlandet (`全国统一客服热线`), 08:30 till 17:30 enligt FAQ. ZTO:s engelska sajt kallar den "Customer Service Hotline".
- **95720**: numret ZTO:s kurirer ringer dig från (`中通业务员专属外呼号码`).
- **Kundtjänst online** (`在线客服`) på zto.com samt ZTO:s WeChat-miniprogram och app.

För ZTO Internationals telefonlinjer, se dess sida. För själva beställningen, fråga säljaren: säljaren bokade ZTO, inte du.

## Spåra ett ZTO Express-paket med Peek

Klistra in numret i [Peek](/): det följer fler än 4 500 transportörer. Ett ZTO-nummer inklistrat ensamt räcker inte för att Peek ska fråga ZTO Express först. Det frågar några andra transportörer som använder samma form (FedEx, DHL, BRT och Colis Privé för 12 siffror, aldrig ZTO; DPD, SEUR och BRT för 14 siffror; ZTO International först för ett 771-nummer), sedan spårningstjänster, och visar "Checking tracking services…" under tiden. Om de hittar paketet och anger ZTO Express registrerar Peek det där och frågar ZTO vid nästa kontroll. Efter spårningstjänsterna, för 14 siffror som börjar på 73 eller 79, kontrollerar Peek ZTO:s egen spårning i en webbläsare och registrerar paketet under ZTO Express om ZTO har det. Om inget dyker upp visar raden under numret "not found yet · Peek keeps checking". För att få Peek att läsa ZTO:s egen spårning från början, tryck på "Change" och välj ZTO Express under "Fits this number", eller sök efter ZTO eller 中通快递 (enbart 中通 tar även fram ZTO International). På ett redan tillagt paket använder du "Change carrier". Peeks ZTO-uppslagning tar bara de två formerna ovan: för alla andra anger det att ZTO Express "doesn’t issue numbers like this one".

Peek läser ZTO:s egen spårning och öppnar en webbläsare när ZTO begär en kontroll. För varje skanning visar det steget (tabellen ovan), orten för ZTO-kontoret som gjorde den (kontorets kinesiska namn när Peek inte kan placera det) och den exakta tiden i din enhets tidszon (på peektracker.com och i iPhone- och Android-apparna namnger en rad under historiken den zonen). Det utelämnar ZTO:s fullständiga textrad för varje skanning och därmed kurirers kontaktuppgifter, telefonnummer samt mottagarens namn och adress, och visar ingen förväntad leveransdag. ZTO:s publika spårning kan utelämna ett pakets tidigaste skanningar, och det kan Peek också. Peek följer bara ZTO-numret: en speditörs nummer läggs till som ett eget paket.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar det upp till var 10:e minut och upp till varannan minut (var 5:e när ZTO-uppslagningen öppnade en webbläsare) från kl. 06:00 lokal tid den dag ZTO skannar paketet ute för leverans, medan ZTO:s egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars varje timme. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter på "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det kan avisera dig om "Every scan", "Important steps" eller "Delivery only". Det kan inte kontakta ZTO, speditören eller säljaren åt dig.

## Frågor om spårning av ZTO Express

### Är ZTO Express (中通快递) pålitligt?

Ja. ZTO Express grundades i Shanghai den 8 maj 2002, börsnoterades i New York (27 oktober 2016) och Hongkong (29 september 2020), hanterade 38,52 miljarder paket 2025 och uppger att nätverket hade över 31 000 serviceställen 2025, som nådde mer än 99% av Kinas distrikt och härader.

### Vad är skillnaden mellan ZTO Express och ZTO International?

En koncern, två tjänster och två spårare: ZTO Express levererar inom det kinesiska fastlandet (inte Hongkong, Macao eller Taiwan) med 12-siffriga eller 14-siffriga (`7…`) nummer på zto.com/check, medan ZTO International hanterar gränsöverskridande sändningar med 14-siffriga `771`-nummer som spåras på ztoglobal.com.

### Hur lång tid tar ZTO Express att leverera?

Som riktvärde anger ZTO:s FAQ nästa dag inom en provins och mellan Jiangsu, Zhejiang, Shanghai och Anhui, 3 till 5 dagar mellan andra provinser och 5 till 7 dagar till vissa avlägsna områden. Om beställningen går till ett speditörslager först, lägg till speditörens internationella transporttid.

### Vad betyder 已签收 och 已代收 i ZTO Express-spårningen?

`已签收` ("Signed for", Delivered) betyder att du, någon för dig eller ett speditörslager kvitterade paketet — om det gick till en speditör, spåra den fortsatta resan med speditörens nummer. `已代收` ("Held at a collection point for the recipient", Ready for pickup) betyder att ett utlämningsställe, som en paketstation (`驿站`), håller det åt dig för upphämtning.

### Vad är ZTO Express kundtjänstnummer?

På det kinesiska fastlandet, ring `95311` (08:30 till 17:30 kinesisk tid) eller använd kundtjänsten online (`在线客服`) på zto.com och ZTO:s WeChat-miniprogram. Samtal från `95720` kommer från ZTO-kurirer; för återbetalning eller saknade beställningar, kontakta säljaren först.

:::sources
- [ZTO Express: 运单查询 (waybill search)](https://www.zto.com/check) – kinesisk spårning, upp till 10 nummer, WeChat-uppdateringar
- [ZTO Express: 关于中通 (about ZTO)](https://www.zto.com/introduce/about/home) – grundande, börsnoteringar, paket och nätverk 2025, Taobao sedan 2008
- [ZTO Express: 首页 (home)](https://www.zto.com/) – 95311, 95720, app och WeChat
- [ZTO Express: Home (English)](https://en.zto.com/) – "Customer Service Hotline: 95311"
- [ZTO Express: 联系我们 (contact us)](https://www.zto.com/introduce/about/contact) – kundtjänst online
- [ZTO Express: 常见问题 (FAQ)](https://www.zto.com/after/answers) – öppettider, paketboxar, leveransavgifter och område, adressändringar, leveranstider, fraktsedelskopia
- [ZTO Express: 服务网点查询 (branch search)](https://www.zto.com/service/station) – kontoret som betjänar en adress
- [ZTO Express: 投诉反馈 (complaints)](https://www.zto.com/after/complaint/problemTypes) – klagomålsformulär bakom inloggning
- [ZTO Express: 快递服务协议 (express service agreement)](https://mtoc.zto.com/agreement/service-protocol-pc.html) – omfattning, leveranssätt, kontroll och bekräftelse av leverans, returer, rikttider, ersättning och reklamationer
- [ZTO Express: 中通国际 (ZTO International)](https://www.zto.com/introduce/service/international) – koncernens utlandsfönster sedan 2014
- [ZTO Express: 中通集运 (consolidation)](https://www.zto.com/introduce/service/concentrated) – internationell samlastning och dess kontakter
- [Ministry of Transport of China: 快递市场管理办法 (Express Market Administration Measures)](https://xxgk.mot.gov.cn/gz/202401/t20240104_3980684.html) – kontroll vid leverans, samtycke för paketboxar och stationer, överklaganden
- [Universal Parcel Scraper: ZTO Express](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/zto) – nummerformer, stegnamn, vad Peek visar och utelämnar, ZTO:s verifieringspussel och webbläsaruppslagningar, webbläsarigenkänning av 14-siffriga nummer på 73 eller 79
:::
