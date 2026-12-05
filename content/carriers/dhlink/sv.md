---
title: Spåra DHLink: nummer, statusar och vem som levererar
description: Spåra ett DHLink-paket från en DHgate-beställning: vilka nummer DHLinks spårning tar, vad dess engelska skanningar betyder, vem som levererar och kontakt.
slug: dhlink-spara-paket
published: 2026-10-22
updated: 2026-11-28
---

DHLink (驼飞侠) är den gränsöverskridande logistikplattformen för DHgate (敦煌网). Grundad 2014 skickar den beställningar åt DHgate-säljare och andra kunder, från Kina eller från sina utländska lager, och lämnar över dem till en transportör i ditt land för den sista sträckan. Spåra numret på DHLinks [spårningssida](https://www.dhlink.com/trackQuery?lang=en) eller i rutan ovan. Hämta numret från din DHgate-beställning eller be säljaren om det.

## DHLink-spårningsnummer: så ser det ut

DHLink publicerar inget nummerformat. Dess spårning tar upp till 40 nummer åt gången och accepterar vad den kallar Global Tracking No., Logistics Delivery No. och DHLinks upphämtningsnummer. Format som syns på DHLink-paket, med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `FC0000000000000` | FC och 13 siffror: DHLinks eget nummer, "DHLink No.". På vissa linjer är det också spårningsnumret. |
| `XZG000000000WL` | XZG, 9 siffror, WL: en linjepartners nummer som DHLink hittar som spårningsnummer. |
| `YLUS0000000000` | YLUS och 10 siffror: en USA-linje som GOFO levererar. |
| `QH000000000000FS` | QH, 12 siffror, FS: ännu en USA-linje som GOFO levererar. |
| `EYT0000000000HZ` | EYT, 10 siffror, HZ: en USA-linje som SwiftX levererar. |
| `CYS00000000000` | CYS och 11 siffror: en USA-linje som [UniUni](carrier:uniuni) levererar. |
| `JXCYI0000000000YQ` | JXC, sedan YI, ZO, US eller ZI, 10 siffror och YQ: en form av [Juxi Express](carrier:juxi-express) fraktsedlar som DHLinks spårning också svarar på för vissa paket på en USA-linje. Peek känner igen varje JXC-nummer som Juxi Express och frågar även DHLink om det. |
| `RR000000005CN` | Två bokstäver, 9 siffror och CN: ett [China Post](carrier:china-post)-nummer. Vissa DHLink-paket reser med China Post under ett sådant nummer. |
| `GFUS00000000000000` | Inte DHLinks: ett [GOFO Express](carrier:gofo)-nummer, sista sträckan på vissa USA-linjer. |

På ett resultat listar DHLink "DHLink No." och "Tracking No." samt, när en annan transportör levererar, ett "Last Leg No." för den transportören. Om spårningsnumret skiljer sig från DHLink-numret ska du använda spårningsnumret: sökt på enbart DHLink-numret kanske ett sådant paket inte dyker upp. Utan `lang=en` i adressen öppnas sidan på kinesiska.

## Förklaring av DHLinks spårningsstatusar

Ett resultat visar statusen (`In transit`, `Delivered`), landskoder för avsändar- och mottagarland, linjens kod, en förloppsindikator med `Original Leaving`, `Destination Arrived`, `Pending delivery` och `Delivered` samt varje skanning med tidpunkt. Ett levererat paket visar även "Signed for - Signed for time". Raderna kommer från flera flöden, så samma skanning dyker ofta upp mer än en gång. DHLinks engelska rader i den ordning ett paket möter dem:

| DHLink säger | Vad det betyder för dig |
| --- | --- |
| `Data Received; Data transferred and received by carrier` | På en linje till sydöstra Europa: Pactic, plattformen i Ungern som linjen går via, har paketets uppgifter. Före DHLinks lagerskanning visar Peek "Label created"; när raden återkommer efter flyget stannar paketet i "In transit". |
| `Arrive at the collection warehouse` | DHLinks uppsamlingslager i Kina har paketet. |
| `The collection warehouse has completed sorting` | Sorterat där. |
| `Package received & scanned at warehouse` | Inbokat på DHLinks lager. |
| `Parcel handed over to carrier,waiting for transportation` | Uppsamlingspunkten har det och det väntar på transport. |
| `Package departed from the warehouse`, `The package has sent from the warehouse` | Det har lämnat lagret. |
| `Warehouse scanning bagging`, `Master airway bill number received`, `Leave the warehouse` | På vissa linjer: linjens lager i Kina har packat paketet i säck för flyget, flygets huvudfraktsedel har kommit in och paketet har lämnat lagret. Peek visar "In transit". |
| `Customs export clearance completed`, `Package handed over to airline` | Kinesisk exporttull har släppt det, sedan tog ett flygbolag över. |
| `Flight departure`, `The flight has taken off` | Flögs ut ur Kina. |
| `Shipment Departed From Original Country at …` | Samma sak: det har lämnat Kina. |
| `Departed from airport of origin` | Flyget har lämnat Kina ("In transit" i Peek). |
| `The flight has arrived and the board is being dismantled` | Landat; pallarna bryts upp. |
| `Dismantling the board` | Samma sak: pallen bryts upp på ankomstflygplatsen ("In transit" i Peek). |
| `Shipment has arriveved at destination Country at …` | I ditt land. Stavningen är DHLinks egen. |
| `Arrived to … hub`, `Linehaul transit; Parcel has entered the linehaul network.` | Efter flyget, en partners nav i Europa, namngivet av en kod där punkterna står, sedan dess linjetransport vidare. På linjen till sydöstra Europa är det Pactics rader från dess nav i Ungern (kod HU). Peek visar "In transit". |
| `Customs clearance completed`, `Customs import clearance completed, awaiting pickup by local carrier` | Importtullen har släppt det; transportören i ditt land hämtar det härnäst. |
| `UPS/USPS/Fedex` | En överlämning till den amerikanska transportören är på väg. |
| `货物已交UPS/USPS/Fedex,The goods have been delivered to UPS/USPS/Fedex` | Överlämnat till den amerikanska transportören. Inte levererat till dig ännu. |
| `Package picked up by last-mile carrier` | Transportören i ditt land har tagit över det. |
| `Scheduled for Delivery` | Ute för leverans. |
| `Shipment has delivered at …` | Levererat. |

USA-linjer lägger till navskanningar som `Arrived at Origin Hub` och `Departed Destination Hub`; på en av dem är `Shipping Order Created.` linjens order, en timme innan dess lager har paketet ("Label created" i Peek). En sista-milen-transportörs anläggning kan skriva `Parcel received by ABC01.`, med en egen kod i stället för ABC01, efter att ha hämtat paketet från DHLinks lager, sedan `Parcel departed from Facility.` minuter senare, båda "In transit". Efter överlämningen kommer det levererande bolagets rader, som GOFOs `Arrived at GOFO Delivery Station` eller USPS `No Access to Delivery Location` (ett misslyckat försök). UniUnis är `Parcel received at UniUni sorting hub.`, `Parcel processed.` (vid det navet, minuter före leveransrundan) och `Parcel scanned and in transit.`, ibland efter navets stad och delstat, alla "In transit" i Peek. På China Post-linjer visas även China Posts rader, vissa bara på kinesiska: `中国邮政 已收取邮件` (China Post tog emot försändelsen), `送交出口海关` (inlämnad till exporttull), `已妥投` efter en landskod (levererad). För ett okänt nummer säger sidan `There is no track for this waybill number`.

## Vem levererar DHLink-paket

DHLinks webbplats är skriven för säljare och nämner ingen sista-milen-partner per land. Spårningen visar vem som levererar. På USA-linjer säger en skanning att paketet gick till "UPS/USPS/Fedex" utan att säga vilken; raderna som följer är den transportörens, exempelvis [USPS](carrier:usps). Vissa USA-linjer slutar hos [GOFO Express](carrier:gofo) eller SwiftX, vars nummer visas som "Last Leg No." (GOFOs egen spårning hittar även DHgate-paketen den levererar på deras DHLink-nummer, FC och 13 siffror); i Schweiz kan det numret tillhöra [DPD Switzerland](carrier:dpd-ch). Paket som fraktas av China Post behåller sitt CN-nummer till slutet: se [China Post](carrier:china-post) för vem som levererar dem i ditt land.

När du väl känner till transportören och dess nummer har dess egen spårning de lokala detaljerna, och dess regler gäller för leveransförsök, avier och upphämtning: se [missad leverans](guide:missed-delivery). Sedan den 1 november 2026 tar EU ut en hanteringsavgift på 2 € per varuslag på nätbeställningar utifrån; säljaren eller det levererande bolaget betalar den och kan föra den vidare till dig i kassan eller före leverans. För tullar och andra avgifter på varor från Kina, se [paket som hålls i tullen](guide:customs).

## DHLink-paket uppdateras inte, försvunnet eller markerat levererat utan att finnas

**Hittas inte.** Kontrollera numret på din DHgate-beställning och prova spårningsnumret hellre än DHLink-numret. Ett sista-milen-nummer ger ingen träff på DHLinks sida: kontrollera det hos den transportören. Om du har valt DHLink med "Change" för ett nummer som DHLink inte känner till visar Peek "Waiting for DHLink" och fortsätter kontrollera. Om DHLink fortfarande inte känner till numret två dagar senare och inget annat har svarat för det visar Peek "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel."

**Fast efter flyget eller tullen.** Leta efter ett "Last Leg No." och kolla det hos den transportören, vars skanningar kan vara nyare än DHLinks. Mer i [varför spårningen slutar uppdateras](guide:tracking-not-updating) och [spåra ett paket från Kina](guide:tracking-from-china).

**Levererat men inte där, försvunnet eller försenat.** DHLinks regler för återbetalning och ersättning för problempaket är skrivna för säljare: säljaren reklamerar hos DHLink, och du har kontakt med säljaren eller DHgate. Reglerna utesluter det som köparen orsakar: en försenad leverans eftersom paketet inte hämtades eller kvitterades, eller misslyckad förtullning eftersom köparen inte hjälpte till i tid. Hämta därför ut det och svara snabbt på tullförfrågningar, och hör av dig tidigt till säljaren: den kan bara reklamera inom 90 dagar från att försändelsen bokades. Se [levererat men inte mottaget](guide:delivered-not-received) och [försvunna paket](guide:lost-parcel).

## DHLink kontakt och kundtjänst

Avläst den 4 november 2026 anger DHLinks kontaktsida en kundtjänstadress, dhlinkservice@dhlink.com, och ett förfrågningsformulär på plattformen. Webbplatsen har även en chattassistent, "AI 小飞". Kontaktsidan är på kinesiska och anger inget telefonnummer. För din beställning kontaktar du säljaren via DHgate först; vid leveransproblem i ditt land det levererande fraktbolaget.

## Spåra ett DHLink-paket med Peek

[Peek](/) känner direkt igen ett `YLUS`-nummer med 10 siffror som DHLink. Dess FC-, XZG-, QH-, EYT- och CYS-nummer är bara svaga träffar utifrån formen enbart: klistra in dem ändå — Peek följer mer än 5 500 transportörer. Den visar "Checking tracking services…" och sedan "DHLink has this parcel." när DHLink känner till numret; välj annars DHLink med "Change". Peek känner direkt igen ett `JXC`-nummer (JXC, två bokstäver, 10 siffror och `YQ`) som [Juxi Express](carrier:juxi-express), och eftersom DHLinks spårning svarar för vissa `JXCYI`-, `JXCZO`-, `JXCUS`- och `JXCZI`-paket frågar Peek även DHLink om varje `JXC`-nummer när det har lagts till: när DHLink känner till numret följer Peek det under DHLink; annars följer den det som Juxi Express. Ett China Post-nummer (två bokstäver, 9 siffror, CN) går till China Post.

Peek läser DHLinks spårning. Den visar statusen, historiken med varje skannings plats och mottagarlandet, och listar varje skanning en gång. Skanningar i Kina läses i Pekingtid, USPS-skanningar i sin amerikanska delstats tid och Pactics rader på en linje via Ungern i Budapesttid; övriga behåller den tid DHLink ger. DHLink anger ingen leveranstid, vikt eller tjänstenamn, och Peek utelämnar postnummer och orderreferenser. Dess enda leveransuppskattning är en vidarebefordrad USPS-skanning "Out for Delivery, Expected Delivery …" läst i sin delstats tid: medan den skanningen är den senaste visar Peek den dagens tidsfönster när skanningen anger ett; en skanning med bara en senaste tidpunkt lägger inte till någon uppskattning eftersom "Out for delivery" redan betyder idag. När "Last Leg No." är ett GOFO-nummer (GFUS och 14 siffror), ett SwiftX-nummer (SWX och 18 siffror) eller ett DPD Switzerland-nummer (14 siffror som börjar med 060 eller 061) visar Peek den transportören och dess nummer, frågar den och byter till den när den visar nyare framsteg. Övriga sista-sträckan-nummer stannar i DHLinks historik.

Medan DHLinks spårning svarar kontrollerar Peek upp till var 10:e minut med paketet öppet på skärmen, eller med aviseringar på om leverans förväntas idag. Från kl. 06.00 enligt transportörens klocka den dag paketet går ut för leverans kan kontroller ske var 2:a minut med paketet på skärmen eller aviseringar på. Om transportören ger ett leveransfönster startar de snabbare kontrollerna tidigast en halvtimme innan det öppnar. Annars är kontrollerna varje timme. När bara en spårningstjänst svarar kontrollerar Peek varje timme, var 3:e timme när den senaste skanningen är en dag gammal och upp till var 15:e minut den dag det går ut för leverans medan du har paketet öppet eller aviseringar på. När den väl följer paketet hos den levererande transportören kontrollerar Peek i den transportörens egen takt. Den kan avisera dig vid varje skanning, vid viktiga steg eller bara på leveransdagen. För kontroller direkt hos transportören kontrollerar Peek varje timme efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier"), och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Den kan inte kontakta DHLink, DHgate eller säljaren åt dig.

## Frågor om DHLink-spårning

### Vad är DHLink?

DHgates gränsöverskridande logistikplattform, driven av 驼飞侠科技（北京）有限公司 i Peking. Den grundades 2014 och skickar beställningar från Kina och utländska lager via egna linjer och partnertransportörer.

### Vem levererar mitt DHLink-paket?

En transportör i ditt land. På USA-linjer lämnar DHLink över paket till UPS, USPS eller FedEx, eller till GOFO, SwiftX eller UniUni; i Schweiz ibland till DPD. Leta efter "Last Leg No." i DHLinks resultat.

### Vad betyder "The goods have been delivered to UPS/USPS/Fedex"?

DHLink har lämnat över paketet till den amerikanska transportören. Det är inte levererat till dig ännu: den transportörens skanningar följer.

:::sources
- [DHLink: About us (关于我们)](https://www.dhlink.com/about/introduce) – grundat 2014, DHgates gränsöverskridande logistikplattform, för DHgate och andra kunder
- [DHLink: Home page (首页)](https://www.dhlink.com/) – direktfrakt från Kina, utländska lager, länk till DHgates orderspårning
- [DHLink: Tracking (轨迹查询)](https://www.dhlink.com/trackQuery?lang=en) – 40 nummer, godkända nummer, resultatfält, DHLink No., Tracking No., Last Leg No., förloppsindikator, "There is no track for this waybill number"
- [DHLink: Contact us (联系我们)](https://www.dhlink.com/about/connect) – e-post till kundtjänst, förfrågningsformulär, chatt
- [DHLink: Service agreement (服务协议)](https://www.dhlink.com/agreementPage/service) – operatör 驼飞侠科技（北京）有限公司
- [DHgate Seller Help: DHLink物流异常件赔付规则 (DHLink compensation rules)](https://seller.dhgate.com/help/c7502/516002.html) – ersättning till säljare, logistiktyper, undantag för försenad leverans och misslyckad tullklarering orsakad av köparen, reklamation inom 90 dagar från logistikordern
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € per varuslag från 1 november 2026 för varor köpta utanför EU, betalas av säljaren eller leveransföretaget som kan föra avgiften vidare i kassan eller före leverans
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformat (YLUS känns igen direkt; CYS på en UniUni-USA-linje; JXC känns igen som Juxi Express och DHLink frågas också), skanningsformuleringar (Pactics data-, nav- och linjerader; en linjes säckning, flygfraktsedel och flygrader; UniUnis nav- och transitskanningar; en USA-linjes order; en sista-milen-anläggnings mottagande och avgång), sista-sträckan-partner, GOFOs spårning som tar DHLinks FC-nummer, vad Peek läser och visar
:::
