---
title: Jifan-spårning: JFGJ-nummer, händelser och Pekingtid
description: Spåra ett Jifan-paket (吉凡国际物流) från Kina till USA: formatet JFGJ…CN, statusar, slutleverans med UPS, Pekingtid och när du kontaktar säljaren.
slug: jifan-spara-paket
published: 2026-12-05
updated: 2026-12-05
---

Jifan — Shenzhen Jifan International Logistics (深圳市吉凡国际物流有限公司, eller 吉凡国际物流) — är ett logistikföretag i Shenzhen som grundades 2017 och skickar paket från Kina till USA med flyg och sjöfrakt, där UPS enligt företaget levererar dess paket upp till 68 kg i USA. Dess spårningsnummer följer formatet `JFGJ` + nio siffror + `CN`. Klistra in ditt i rutan ovan eller slå upp det med versaler på [Jifans spårning](https://www.szjf56.cn/index/tracknumber/track).

## Jifans spårningsnummer: så ser det ut

Jifans webbplats beskriver inte numren, men de har en fast form. JFGJ är företagets initialer: 吉凡国际, Jifan Guoji, "Jifan International". Alla exempel nedan är påhittade:

| Nummer | Vad det är |
| --- | --- |
| `JFGJ482910573CN` | JFGJ, nio siffror och CN: ett Jifan-nummer. |
| `JFGJ48291057CN` | Bara åtta siffror: inte Jifans form, och Peek anger inte Jifan. Kontrollera om en siffra saknas. |
| `RR482910576CN` | Två bokstäver, nio siffror och CN: ett [China Post](carrier:china-post)-nummer, inte Jifans, trots samma CN-slut. |

På peektracker.com får ett JFGJ…CN-nummer som är en siffra för kort en notis: "This starts like a Jifan tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." I Peek spelar gemener, mellanslag och bindestreck ingen roll. På Jifans spårning skriver du numret med stora bokstäver utan mellanslag.

**Var du hittar det.** I säljarens leveransmejl eller på din beställningssida. Hittar du det inte, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

**På Jifans webbplats.** Spårningen, 快件跟踪 (paketspårning), har knappen 跟踪(Track). Den tar upp till 20 nummer åt gången och hittar bara paket från de senaste två månaderna.

## Jifans spårningsstatusar förklarade

Jifans spårning är på kinesiska, men spårningsraderna (轨迹) är på engelska, nyast först, var och en med sin tid (时间). Ovanför dem visar en sammanfattningsrad destinationen (目的地), en status (状态) och den senaste raden. Två statusar du kan se där:

| Spårningen säger | Vad det betyder för dig |
| --- | --- |
| `运输途中` | Kinesiska för "under transport". Läs raderna under för att se var paketet faktiskt befinner sig. |
| `查询不到` | Kinesiska för "kan inte hittas". Spårningen har inget paket under detta nummer och visar inga rader. |

Sedan kommer Jifans egna steg i Kina, från orderuppgifterna till flyget ut. Inget av dem anger någon plats. I den ordning ett paket vanligtvis möter dem:

| Jifan säger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Order information received` | Säljaren skickade paketets uppgifter till Jifan. Jifan har inte paketet ännu. | "Label created" |
| `Arrive at the cross border receiving point` | Jifan har nu paketet på platsen i Kina där man tar emot paket som ska utomlands. | "Received by carrier" |
| `Goods leave the operation center` | Paketet lämnade Jifans driftcenter i Kina. | "In transit" |
| `Arrival at domestic internationality airport` | På flygplatsen i Kina före flyget. `internationality` är spårningens egen stavning. | "In transit" |

Efter flyget kommer raderna från Jifans agent i USA och från det företag som levererar: landningen, importtullen och sedan sorteringscentraler. I USA börjar vissa av dessa rader med ort, delstat och ZIP-kod. Jifans spårning körs på samma system som [CTTYEX](carrier:cttyex) och skriver sina rader på samma sätt, så CTTYEX sida listar de formuleringar du kan möta.

Peek tolkar en rad om importtullklarering som "At customs". Leveransföretagets första rad i din region förblir "In transit", inte en ny start: Jifan har haft paketet sedan Kina. En rad som säger att paketet har levererats visas som "Delivered".

**Varje tid är Pekingtid.** Jifans spårning skriver ut sina tider utan tidszon. Varje tid är Pekingtid (UTC+8), även för raderna från USA. Datumet i Peking växlar kl. 16:00 UTC. En skanning som görs i New York efter 11:00 på vintern (12:00 på sommaren), eller i Los Angeles efter 08:00 på vintern (09:00 på sommaren), visar därför nästa dags datum.

## Vem som levererar Jifan-paket

Jifans webbplats listar fyra linjer, alla till USA:

- **US economy small parcel** (美国经济小包-轻小件) för lätta, platta föremål: under 360 g och under 1,8 cm tjocka, på direktfraktflyg, levererade av UPS, överallt i USA inklusive öar utanför fastlandet och militäradresser. Jifan säger att det går att spåra hela vägen. Cirka 10 till 12 kalenderdagar.
- **US air small parcel** (美国空运小包标快): 0 till 4,5 kg, på direktfraktflyg, levererade av UPS ("UPS MI", skriver Jifan), överallt i USA inklusive öar utanför fastlandet och militäradresser. Cirka 8 till 10 kalenderdagar, uppger företaget.
- **Matson sea parcels** (美森正班（限时达）海运大/小包): små paket upp till 4,5 kg levereras på samma sätt som flyglinjen. Stora, från 4,5 till 68 kg, går med UPS Ground, endast till USA:s fastland. Cirka 20 till 25 kalenderdagar.
- **Oversize by sea** (美国海运超大件专线): 100 till 2 000 kg per kolli, på fartyg från Matson och COSCO, sedan med lastbil till dörren, endast USA:s fastland. Cirka 25 till 40 kalenderdagar.

För sina ekonomipaket och små paket upp till 4,5 kg med flyg eller sjöfrakt säger Jifan att en enda fraktsedel täcker hela resan (一单到底). Spårningen namnger inte leveransföretaget och ger inget andra nummer. Om säljaren även gav dig ett UPS-nummer kan du spåra det med [UPS](carrier:ups).

Jifan publicerar inga regler för mottagare om leveransförsök, avier eller utlämningsställen: de hör till leveransföretaget. Se [missade leveranser](guide:missed-delivery).

**Tull.** Jifans webbplats säger inget till mottagare om tull eller skatter. Vad du kan bli skyldig att betala beror på ditt land: se [paket fast i tullen](guide:customs).

## Jifan-paket som inte uppdateras, försvunnit eller returnerats

Jifans kunder är företagen som skickar paket med dem, inte du. Vid ett försenat, försvunnet, skadat eller returnerat paket kontaktar du säljaren eller marknadsplatsen först.

**`查询不到` (kan inte hittas).** Kontrollera numret för skrivfel, skriv det med stora bokstäver och fråga säljaren om det fortfarande misslyckas. Paketet visar "Waiting for Jifan" och Peek fortsätter att kontrollera. Om Jifan fortfarande inte känner till numret två dagar senare och ingen annan har svarat för det, visar Peek: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel."

**Endast `Order information received`.** Jifan har orderns uppgifter, inte paketet. Om inget nytt kommer på flera dagar, fråga säljaren om paketet har lämnats in.

**Tyst efter flygplatsen.** Efter `Arrival at domestic internationality airport` kan det vara tyst tills paketet landar eller når tullen i USA. Sjöpaket tar veckor, så långa uppehåll är normala för dem. När ett paket på väg saknar ny rad i fyra dagar markerar Peek det med dagen för den senaste raden ("No tracking update since Mon 12 Oct") och påpekar att paket ofta är tysta på långa flygningar, i tullen eller över en helg; efter tre veckor utan nytt säger Peek att du ska fråga säljaren i stället. Se [varför spårning slutar uppdateras](guide:tracking-not-updating) och [spåra paket från Kina](guide:tracking-from-china).

**I tullen.** Jifans spårning visar ingen tull eller avgift att betala. Den kan alltså inte bekräfta ett sms eller mejl som ber dig betala för ett Jifan-paket. Läs [bluff-sms om leverans](guide:delivery-scam-texts) innan du betalar något.

**Försvunnet, skadat eller returnerat.** Jifans webbplats har inget för mottagare om reklamationer eller returer. Företaget säger till sina kunder, avsändarna, att det betalar ersättning vid försening och vid försvunnet paket återbetalar fraktavgiften plus lika mycket till. Det sker mellan Jifan och säljaren: be säljaren om återbetalning eller ett nytt paket. Se [förlorade paket](guide:lost-parcel), [skadade paket](guide:damaged-parcel) och [returnerat till avsändaren](guide:returned-to-sender).

**Levererat men inte där.** Titta runt ditt hem och fråga grannar, och meddela sedan säljaren: se [levererat men inte mottaget](guide:delivered-not-received).

## Kontakt med Jifan

På Jifans [startsida](https://www.szjf56.cn/), i avsnittet 联系我们 (kontakta oss):

- **Telefonlinje**: 400-186-0001, för förfrågningar (咨询电话), ett kinesiskt servicenummer. Jifan anger inga öppettider och säger inte om linjen besvaras från utlandet eller på engelska.
- **E-post**: 925930140@qq.com, en QQ Mail-adress. Jifan säger inte vem som läser den eller på vilket språk.
- **Kontor**: Nanwan, Longgang District, Shenzhen.

Sidan finns bara på kinesiska, utan kontaktformulär, chatt eller hjälp för mottagare. Kontakta säljaren först om din beställning.

## Spåra ett Jifan-paket med Peek

[Peek](/) känner direkt igen Jifan från ett JFGJ…CN-nummer ("Detected carrier"): ingen annan transportör som Peek följer använder den här formen. En länk till Jifans spårning med ett JFGJ-nummer efter `nos=` fungerar också; om länken innehåller flera nummer tar Peek det första.

Om säljaren gav dig något annat nummer klistrar du ändå in det: Peek följer mer än 5 500 transportörer. Om numrets form inte pekar ut någon frågar Peek spårningstjänster medan du lägger till det eller strax efteråt. Om de inte anger transportören trycker du på "Change" och väljer den som säljaren nämner, eller använder "Change carrier" på ett paket du redan lagt till. Peek läser Jifans spårning endast för JFGJ-nummer: om du väljer Jifan för ett annat nummer säger transportörsraden att Jifan "doesn’t issue numbers like this one".

Peek läser paketet från Jifans spårning: dess status, varje rad på spårningens engelska och landet det ska till. När en rad i USA börjar med ort och delstat gör Peek dem till skanningens plats och tar bort ZIP-koden. Varje tid läses som Pekingtid och visas i din enhets tidszon; på peektracker.com och i iPhone- och Android-apparna avslutas historiken med "Times are in your time zone:" och dess namn.

Peeks status följer den nyaste raden det förstår, och sammanfattningsstatusen (`运输途中`) bara när det inte förstår någon rad. En rad som Peek inte känner igen läses utifrån sina ord.

Jifans spårning visar inget leveransdatum, ingen vikt, inget tjänstenamn, inget leveransföretag och inget andra nummer, så Peek har inte heller det. Det fortsätter följa JFGJ-numret på Jifans spårning ända till slutet.

Medan Jifans spårning svarar kontrollerar Peek upp till var 10:e minut med paketet på skärmen, eller med aviseringar på om leverans väntas i dag. Utanför skärmen med aviseringar av sker kontrollerna normalt varje timme. När bara en spårningstjänst svarar kontrollerar Peek varje timme, var 3:e timme när den senaste skanningen är ett dygn gammal, och upp till var 15:e minut den dag paketet går ut för leverans, men bara medan du har det öppet eller aviseringar är på. Vid kontroller direkt hos transportören själv kontrollerar Peek efter två dagar utan nytt (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") varje timme; lika väl genom transportören som genom en spårningstjänst kontrollerar det var 6:e timme efter sju dagar utan nytt vid "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det kan avisera dig om "Every scan", "Important steps" eller "Delivery only". Det kan inte kontakta Jifan eller säljaren åt dig.

## Frågor om Jifan-spårning

### Vad är Jifan International Logistics (吉凡国际物流)?

Shenzhen Jifan International Logistics (深圳市吉凡国际物流有限公司), ett företag i Shenzhen som enligt egen uppgift grundades 2017. Det skickar paket åt företag från Kina till köpare i USA med flyg och sjöfrakt. Dess nummer börjar med `JFGJ` och slutar med `CN`.

### Hur spårar jag ett JFGJ…CN-nummer?

Klistra in det i rutan ovan eller skriv det med stora bokstäver utan mellanslag på Jifans spårning, [快件跟踪 på szjf56.cn](https://www.szjf56.cn/index/tracknumber/track) (som tar upp till 20 nummer åt gången och bara hittar paket från de senaste två månaderna).

### Vem levererar Jifan-paket i USA och hur lång tid tar det?

Jifans webbplats säger att UPS levererar deras små flyg-, ekonomi- och Matson-sjöpaket till USA (UPS Ground för sjöpaket på 4,5 till 68 kg; lastbil till dörren för överdimensionerat gods på 100 till 2 000 kg). De angivna tiderna är cirka 8 till 10 kalenderdagar för flyg till USA, 10 till 12 för små ekonomipaket, 20 till 25 för Matson-sjöpaket och 25 till 40 för överdimensionerat gods — utgå från säljarens uppskattning för din beställning.

### Varför ser Jifans spårningstider ut att ligga en dag före?

De är inte fel: Jifans spårning skriver ut varje skanning i Pekingtid (UTC+8), även för skanningar inne i USA. Peking ligger 13 timmar före New York och 16 timmar före Los Angeles på vintern, så en skanning efter 11:00 i New York eller 08:00 i Los Angeles visar nästa dags datum. Peek visar varje tid i din enhets tidszon.

### Vad betyder 查询不到 på Jifans spårning?

Det är kinesiska för "kan inte hittas": inget paket på Jifans spårning stämmer med vad du skrev. Kontrollera för skrivfel, skriv numret med stora bokstäver och fråga säljaren om det fortfarande misslyckas. Paket som är äldre än två månader finns inte längre kvar i spårningen.

:::sources
- [Jifan: 深圳市吉凡国际物流有限公司 (startsida)](https://www.szjf56.cn/) – företagsnamn, grundat 2017, endast linjer till USA, vikter och mått, leverans med UPS och UPS Ground, Matson och COSCO, täckningsområden, kalenderdagar, en fraktsedel, ersättningslöfte till kunder, telefonlinje, e-post, kontorsdistrikt
- [Jifan: 快件跟踪 (spårning)](https://www.szjf56.cn/index/tracknumber/track) – kinesisk spårning driven av 吉凡物流, Track-knapp, resultatkolumner, paket från de senaste två månaderna, 20 nummer åt gången
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – JFGJ-nummerform och initialer, spårningslänk, CTTYEX-systemet, sammanfattningsstatusar och engelska rader, Jifans steg i Kina, agent och leveransföretag utomlands, Pekingtid, orter, delstater och ZIP-koder, vad Peek visar och utelämnar
:::
