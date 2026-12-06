---
title: Lingdong International spårning: SZLD-nummer och statusar
description: Spåra ett Lingdong International (领东国际) SZLD-paket från Shenzhen: nummerformat, statusbetydelser, varför spårningen stannar efter tullen och kontakt.
slug: lingdong-spara-paket
published: 2026-12-01
updated: 2026-12-01
---

Lingdong International (领东国际, Shenzhen Lingdong International Freight Forwarding Co., Ltd.) är en speditör i Shenzhen som fraktar gränsöverskridande e-handelspaket från Kina. Dess fraktsedlar börjar med `SZLD` följt av tio siffror: klistra in ditt nummer i fältet ovan eller skriv in det i rutan 快件查询 (paketsökning) på lingdong56.com. Lingdongs egen spårning slutar oftast när paketet har klarat importtullen och lämnats över till ett lokalt leveransföretag — stannar uppdateringarna där, fråga säljaren efter det lokala transportföretagets namn och spårningsnummer (eller leta efter ett överföringsnummer 渠道转单号 på Lingdongs spårningssida).

## Lingdong-spårningsnummer: så ser det ut

Lingdong publicerar inget nummerformat. De fraktsedlar som dess spårningssida svarar på är SZLD följt av tio siffror. Med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `SZLD4829105736` | SZLD och tio siffror: en fraktsedel från Lingdong International. |
| `SZLD482910573` | Bara nio siffror: inte Lingdongs format. Kontrollera om en siffra saknas. |
| `LX482910576CN` | Två bokstäver, nio siffror och CN: ett China Post-nummer, inte Lingdongs. |

Små bokstäver och mellanslag spelar ingen roll när du klistrar in numret i Peek.

**Var du hittar det.** Lingdongs kunder är säljare i Kina. Webbplatsen erbjuder dem kontoinloggning, priskalkylator och bokningsanvisningar; förutom spårningsrutan riktar sig inget där till mottagare. Säljaren bokar paketet och skickar numret vidare, vanligtvis tillsammans med beställningens leveransuppgifter. Hittar du det inte, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

**Andra nummer.** Lingdongs spårning hittar också ett paket via den referens säljaren har angett, visad som 参考号 (referensnummer). Lingdong säljer även tjänster från China Post, PostNL, UPS, DHL och FedEx, så ett nummer i ett annat företags format tillhör det företaget: se [format på spårningsnummer](guide:tracking-number-formats).

## Lingdongs spårningsstatusar förklarade

Lingdong publicerar ingen lista över sina statusar. Det skriver sina skanningar på engelska, eller på kinesiska med engelska efteråt. De formuleringar som syns i spårningen, i den ordning ett paket möter dem:

| Lingdong skriver | Vad det betyder för dig |
| --- | --- |
| `货物电子信息已经收到` | Kinesiska för att elektronisk försändelseinformation har tagits emot: säljaren har skapat beställningen. Lingdong har inte paketet ännu. |
| `Shipping Label Created` | Etiketten som skapats för beställningen, några timmar före första skanningen i Lingdongs lager. |
| `Shipment arrived at facility` | Paketet har kommit fram till Lingdongs lager i Shenzhen. Det är första skanningen i Lingdongs händer. |
| `Shipment departed from facility` | Det har lämnat det lagret på väg utomlands. |
| `预计…航班/Flight scheduled for …`, `预计…号航班【Expect flight ….】`, `预计…航班/Scheduled flight on …` | Bokat på ett flyg: flygningens dag står där punkterna finns. |
| `送往航司途中【On the way to the airline company】` | På väg till flygbolaget. |
| `航班已起飞【The flight has taken off.】`, `航班已启运/Package in transit to destination country` | Flyget har lyft. |
| `航班抵达【Flight arrival】`, `航班已落地，拆板中/Package arrived at destination country` | Flyget har landat; med den andra formuleringen håller flygningens pallar på att brytas upp. |
| `拆板作业中，等待取货通知【Under destuffing, waiting for pickup instructions.】` | Efter landningen bryts flygningens pallar upp medan godset väntar på att hämtas för tullklarering: du behöver inte hämta något. |
| `货物在清关【Customs clearance in progress】` | I tullen i mottagarlandet, efter landningen. |
| `已完成国内报关手续【Domestic customs clearance procedures have been completed.】`, `货物已清关完成/Import customs clearance complete`, `货物已完成清关【The goods have completed customs clearance】` | Mottagarlandets tull har klarerat paketet, efter landningen och före leveransen. "Domestic" syftar här på mottagarlandet, inte Kina. |
| `货物已交服务商【The shipment has been transferred to the logistics partner.】`, `包裹交接给本地物流商处理/Received by local delivery company` | Efter tullklareringen har Lingdong lämnat över paketet till företaget som levererar det. |

Den kinesiska raden är ingen skanning av paketet. Lingdongs spårningssystem skriver in den själv för en beställning som ännu inte har några skanningar, daterad när beställningen skapades.

I Peek visas den kinesiska raden och `Shipping Label Created` som "Label created", `Shipment arrived at facility` som "Received by carrier", `货物在清关【Customs clearance in progress】` som "At customs" och alla andra rader i tabellen som "In transit".

Ingen av Lingdongs egna rader är en leveransrad: den sista är överlämningen efter tullklarering i mottagarlandet. I Italien kan spårningen därefter skicka vidare Poste Italianes skanningar, `First parcel scan along Poste Italiane’s logistic network`, `In transit along Poste Italiane’s logistic network` och `In transito, la spedizione è in transito`, ända fram till `In consegna` ("Out for delivery") och `Consegnata, la spedizione è stata consegnata` ("Delivered"). I USA kan den skicka vidare GOFO:s `Arrived at GOFO Regional Hub`, när paketet har tagits in på GOFO:s regionala nav ("In transit"). Ett annat företag levererar paketet där, och dess spårning visar resten.

## Vem levererar Lingdong-paket

Lingdongs webbplats listar vad företaget säljer till säljare: linjer för småpaket (专线小包) till USA, Storbritannien, EU, Australien, Mexiko, Kanada och Japan; China Posts ePacket (E邮宝) och tjänster för större paket; PostNL (荷兰邮政); linjer för lätta, skrymmande varor; samt UPS, DHL och FedEx express, där Lingdong är ombud. Det beskriver sig också som en internationell speditör för flygfrakt och erbjuder säljare utskick av enstaka beställningar och lagerhållning.

Det anger inte vilket företag som levererar på respektive linje. För China Posts pakettjänst anger Lingdongs sida att den når fler än 200 länder och territorier, med flyg, yttransport eller en kombination av båda, med spårning hela vägen.

Lingdong publicerar inga leveranstider och inga regler för leveransförsök, avier, ombud eller liggetid. När en lokal transportör har paketet gäller dess regler. Inom EU tas sedan den 1 juli 2026 en tillfällig tullavgift på 3 € per varuslag ut på onlinebeställningar från länder utanför EU värda upp till 150 €; sedan den 1 november 2026 tas dessutom en unionsavgift för hantering på 2 € per varuslag ut på distansförsäljning från länder utanför EU, oavsett värde. Tullavgiften på 3 € ändrar inte hur moms tas ut på paket upp till 150 €: använder butiken EU:s IOSS-system tas momsen ut när du betalar beställningen, och ingen moms tillkommer vid import. För vad du betalar i Storbritannien, Irland, USA, Kanada eller Australien, se [paket som hålls i tullen](guide:customs).

## Lingdong-paket som inte kommer fram eller spårning som fastnat

**Fastnat på `Shipment departed from facility`.** Det innebär att paketet har lämnat Lingdongs lager i Shenzhen. Flyg- och tullrader kan följa, men ingen av Lingdongs egna rader är en leveransrad, så Lingdongs historik kan stå stilla medan paketet fortsätter framåt. Fråga säljaren vilken transportör som levererar det i ditt land och om den transportörens nummer; dess spårning visar resten. Mer i [varför spårningen slutar uppdateras](guide:tracking-not-updating) och [spåra ett paket från Kina](guide:tracking-from-china).

**Fastnat efter överlämningen.** `货物已交服务商【The shipment has been transferred to the logistics partner.】` avslutar Lingdongs del. Fyra dagar efter den senaste raden markerar Peek paketet med den radens dag ("No tracking update since Mon 12 Oct"), även om leveransföretaget flyttar det. Visar Lingdongs spårning ett 渠道转单号 (kanalöverföringsnummer) för ditt paket är det leveransföretagets nummer: lägg till det i Peek som ett eget paket. Om inte, be säljaren om det.

**Endast den kinesiska raden.** `货物电子信息已经收到` på egen hand betyder att säljaren har bokat paketet men att det inte har kommit fram till Lingdongs lager ännu. Följer inget på flera dagar, fråga säljaren om det har skickats.

**Inget hittades.** För ett nummer som Lingdongs spårning inte känner igen visar den numret med alla andra fält tomma. Peek tolkar svaret som att numret inte hittades: den visar "Waiting for Lingdong International" och två dagar senare "Check the tracking number". Jämför numret med säljarens meddelande.

**Förlorat, skadat eller returnerat.** Lingdong publicerar ingen reklamationsprocess för mottagare: sidan med transportvillkor är tom. Webbplatsen har en chattknapp för problempaket, ersättningskrav och klagomål, men det är säljaren som har avtalet med Lingdong, så be säljaren eller marknadsplatsen om återbetalning eller ett nytt paket.

## Lingdongs kontaktnummer och kundservice

Enligt lingdong56.com, endast på kinesiska:

- **Telefon**: två kinesiska mobilnummer, i sidhuvudet och på kontaktsidan (联系我们). Inga öppettider eller språk anges.
- **QQ**: webbplatsens chattknappar för offerter, större uppdrag samt problempaket, ersättningskrav och klagomål öppnar alla en chatt i QQ, en kinesisk meddelandeapp.
- **Adress**: 深圳市宝安区福海街道展城社区福园二路10号濠和智创B栋625, i distriktet Bao'an i Shenzhen.

Lingdong anger ingen e-postadress och inget kontor utanför Kina. För allt som rör din beställning är det säljaren du ska fråga.

## Spåra ett Lingdong-paket med Peek

[Peek](/) känner genast igen ett SZLD-nummer som Lingdong International — en form som ingen annan transportör i katalogen använder. En länk till Lingdongs spårning med `documentCode=` och numret i kan också klistras in.

Peek läser Lingdongs egen spårning och visar status, varje skanning med plats samt mottagarlandet när Lingdongs uppgifter anger det. För en rad på kinesiska följd av engelska visar Peek den engelska halvan; den rent kinesiska raden `货物电子信息已经收到` och Poste Italianes italienska skanningar visas som de är skrivna. Skanningstider läses enligt Kinas klocka eftersom spårningen inte anger tidszon, men `Shipping Label Created` och GOFO:s skanningar enligt amerikansk tid; en rad som är daterad senare än ögonblicket då Peek läser den väntar till dess. Peek håller även tillbaka rader som skrivits mer än 12 timmar före tiden de anger, eller mer än 6 timmar före den i samma sekund som en sådan rad, eller från spårningssystemets funktion för anpassade spårningsrader (轨迹定制), som kan placera ett paket utomlands innan det når flygplatsen: dessa är prognoser, inte skanningar. Historiken inleds då med "Lingdong International’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." tills paketet är levererat eller returnerat, och "Show them" listar dessa rader utgråade, var och en med "Predicted for" och sin dag så länge dagen inte har kommit, "Written in advance for" när den har passerat. En sådan rad räknas aldrig som en skanning: den ändrar ingen status och skickar ingen avisering. Är en av dem en leverans vars tid har kommit, och ingen skanning säger att paketet levererats eller returnerats, lägger Peek till under statusen: "Lingdong International shows estimates rather than real scans. If you have any questions, contact the seller or Lingdong International." Peek utelämnar mottagarens namn som spårningen visar och visar inget förväntat leveransdatum, eftersom Lingdong inte ger något.

Om inte Lingdongs post anger en leveranstransportör som Peek kan lämna över paketet till, slutar paketets historik i Peek där Lingdongs slutar. Den enda sådan transportör som Peek känner igen i den är [Swiss Post](carrier:swiss-post), när posten anger Swiss Post som sin linje, innehåller ett Swiss Post-nummer och inte anger någon destination utanför Schweiz och Liechtenstein: paketet visar då "Delivery with Swiss Post" (eller "Announced to Swiss Post, not received yet" medan Swiss Post bara har förhandsanmälan utan egen skanning), och Peek följer det där så snart Swiss Post har en skanning som är minst lika färsk som Lingdongs nyaste, med Lingdongs skanningar kvar. Lingdong anger inte att de skickar med Swiss Post. Om säljaren ger dig den lokala transportörens nummer, lägg till det som ett eget paket.

Medan du har paketet öppet, eller på dess leveransdag med aviseringar på, kontrollerar Peek upp till var 10:e minut, och upp till varannan minut den dag paketet visar "Out for delivery" (från kl. 06.00 lokal tid eller, när transportören anger ett tidsfönster, en halvtimme innan det öppnar), medan Lingdongs eller Swiss Posts egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen): av raderna i Lingdongs spårning ger Poste Italianes `In consegna` och det utdelande företagets `OUT FOR DELIVERY` den statusen, och Swiss Posts skanningar kan göra det efter en överlämning. Annars, och efter 12 timmar utan ny skanning medan paketet visar "Label created" eller "Received by carrier", eller två dagar annars, kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det kan avisera dig om "Every scan", "Important steps" eller "Delivery only". Det kan inte kontakta Lingdong eller säljaren åt dig.

## Frågor om Lingdong-spårning

### Vad är Lingdong International (领东国际)?

Det är Shenzhen Lingdong International Freight Forwarding Co., Ltd. (深圳市领东国际货运代理有限公司), en speditör i Shenzhen som skickar paket utomlands för nätförsäljare i Kina. Webbplatsen är lingdong56.com och dess fraktsedlar börjar med `SZLD` följt av tio siffror.

### Var kan jag spåra ett SZLD-spårningsnummer?

Klistra in ditt `SZLD`-nummer i rutan ovan i Peek, som känner igen Lingdong International direkt, eller skriv in det i fältet 快件查询 (paketsökning) på lingdong56.com. Lingdongs spårning tar även emot säljarens referensnummer (参考号).

### Varför har min Lingdong-spårning fastnat på "Shipment departed from facility" eller efter tullen?

`Shipment departed from facility` betyder att paketet lämnade Lingdongs lager i Shenzhen, och `货物已交服务商【The shipment has been transferred to the logistics partner.】` är där Lingdongs egen historik tar slut. Ingen av Lingdongs egna skanningar är en leveransskanning vid dörren: leta efter ett 渠道转单号 (kanalöverföringsnummer) på Lingdongs spårning eller be säljaren om den lokala transportören och dess spårningsnummer.

### Hur lång tid tar Lingdong International på sig att leverera?

Lingdong publicerar inga leveranstider på lingdong56.com. Följ den uppskattade leveranstid som visas av butiken eller marknadsplatsen där du lade beställningen.

### Vem kontaktar jag om ett försvunnet eller försenat Lingdong-paket?

Kontakta säljaren eller marknadsplatsen du köpte från: säljaren bokade försändelsen och har avtalet med Lingdong. Lingdongs webbplats listar bara två kinesiska mobilnummer och QQ-chattknappar på kinesiska, utan mottagarsupport eller publicerad reklamationsprocess.

:::sources
- [Lingdong: 深圳市领东国际货运代理有限公司 (startsida)](http://www.lingdong56.com/) – spårningsruta och spårningen den öppnar, tjänster för säljare, telefoner, QQ-chattknappar
- [Lingdong: 公司介绍 (om företaget)](http://www.lingdong56.com/gsjs.html) – spedition, småpaket, express, flygfrakt
- [Lingdong: 主营业务 (huvudtjänster)](http://www.lingdong56.com/zyyw.html) – linjer per land, ePacket, PostNL, stora paket med China Post, China Posts 200 länder och transportsätt
- [Lingdong: 快递业务 (express)](http://www.lingdong56.com/kdyw.html) – ombud för UPS, DHL och FedEx
- [Lingdong: 联系我们 (kontakt)](http://www.lingdong56.com/lxwm.html) – adress, telefoner
- [Lingdong: 运输条款 (transportvillkor)](http://www.lingdong56.com/ystk.html) – sidan innehåller inga villkor
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – SZLD-nummerformat, skanningsformuleringar och deras steg, spårningens svar och överföringsnummer, vad Peek visar och utelämnar, överlämning till Swiss Post
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – tillfällig tullavgift på 3 € per varuslag på försändelser upp till 150 € sedan 1 juli 2026, unionsavgift för hantering på 2 € sedan 1 november 2026
- [European Commission: The temporary EUR 3 customs duty and the Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – avgift på 2 € per varuslag vid distansförsäljning oavsett värde; momsregler för försändelser upp till 150 € oförändrade, IOSS-moms tas ut när beställningen betalas
:::
