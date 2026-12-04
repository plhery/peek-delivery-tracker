---
title: SXW Express spåra paket: SXW-nummer, skanningar och leverans
description: Spåra ett SXW Express (Shengxingwang)-paket från Shenzhen: hur ett SXW-nummer ser ut, var SXW:s egen spårning finns, vad stegen betyder och kontakt.
slug: sxw-express-spara-paket
published: 2026-11-29
updated: 2026-11-29
---

SXW Express är namnet som Peek använder för Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司), ett logistikföretag i Shenzhen i Kina som skickar varor utomlands åt företag och nätbutiker. Om en kinesisk butik skickade din beställning med SXW, leta efter ett nummer med SXW och tolv siffror — formen som Peek känner som SXW:s — och klistra in det i rutan ovanför. Du kan också kolla det själv på SXW:s egen spårning, som öppnas från rutan "Express Tracking" på sxwexpress.cn. Peek läser samma spårning åt dig.

## SXW Express spårningsnummer: så ser det ut

SXW:s webbplats anger inget nummerformat. Formen som Peek känner som SXW Express är SXW och tolv siffror, 15 tecken totalt. Med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `SXW000000000017` | SXW och tolv siffror: SXW Express format. Peek namnger SXW Express direkt. |
| `SXW00000000017` | Bara elva siffror: inte SXW:s format. Kontrollera om en siffra saknas. |
| `GFUS00000000000017` | GFUS och fjorton siffror: ett nummer från [GOFO Express](carrier:gofo). SXW:s post kan ge ett sådant för ett paket till USA (se nedan). |

Mellanslag, bindestreck och små bokstäver spelar ingen roll när du klistrar in numret i Peek.

**Var du hittar det.** Säljaren bokar paketet hos SXW och lämnar vidare numret. Om du inte hittar det, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

**Kontrollera det på SXW:s webbplats.** På startsidan på sxwexpress.cn har fliken "Express Tracking" en ruta där det står "Enter your tracking number here!" och knappen "Track". Resultatet öppnas i en ny flik, på SXW:s spårning, på kinesiska. Den spårningen har även en engelsk sida. Bredvid rutan länkar en 17TRACK-logotyp till 17TRACK, en separat spårningstjänst: det är inte SXW:s spårning.

## SXW Express spårningsstatusar förklarade

De flesta steg i SXW:s spårning är på engelska; tre är på kinesiska, och Peek visar dem på engelska. Här är de viktigaste:

| SXW:s spårning säger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Parcel Data Received` | Säljaren har skickat paketets uppgifter. Ingen har paketet ännu. | "Label created" |
| `货物电子信息已经收到` → `The electronic cargo information has been received` | Betyder att den elektroniska godsinformationen har tagits emot: samma sak, skrivet av SXW:s spårningssystem. | "Label created" |
| `到达收货点` → `Arrived at the receiving point` | Betyder att paketet har anlänt till mottagningspunkten: SXW har det. Detta är den första skanningen i deras händer. | "Received by carrier" |
| `Parcel picked up` | Paketet har hämtats: den första skanningen på den fraktlinje som transporterar det. | "Received by carrier" |
| `货物离开操作中心` → `Goods leave the operation center` | Betyder att godset har lämnat driftcentret: SXW:s eget center. | "In transit" |
| `Parcel received at Shenzhen Sorting Centre.` | En sorteringscentral i Shenzhen har paketet. | "In transit" |
| `Parcel processed at Shenzhen Sorting Centre.` | Sorterat där. | "In transit" |
| `Parcel departure in Shenzhen Sorting Centre.` | På väg ut från den sorteringscentralen. | "In transit" |
| `Parcel departure in Transit Facility, Parcel Departure` | Paketet har lämnat en transitanläggning och är på väg. | "In transit" |
| `Customs declaration completed` | Exportdeklarationen i Kina är klar, före flyget. Detta är tullen i Kina, inte i ditt land, och paketet är inte kvarhållet. | "In transit" |
| `Parcel is leaving Airport, Parcel Leaving Port` | Flyget lämnar flygplatsen i Kina, efter exportdeklarationen. | "In transit" |

**Kinesiska och engelska rader.** De kinesiska raderna kommer från SXW:s eget system och de flesta engelska från fraktlinjen som transporterar paketet. Därför kan två rader säga nästan samma sak: `货物电子信息已经收到` och `Parcel Data Received` betyder båda att uppgifterna kommit in, och `到达收货点` och `Parcel picked up` betyder båda att någon nu har paketet.

**Andra rader.** SXW:s spårning kan visa rader som inte finns i denna tabell. Peek tolkar en sådan rad efter orden där det går, och visar den som SXW:s spårning skrev den.

**Tider.** Peek läser tider i Kina som Pekingtid och visar dem i din enhets tidszon; från den första rad vars plats slutar på ett annat lands kod behåller den det landets lokala tid. På vintern är ett steg kl. 20:00 i Peking kl. 13:00 i Paris eller Berlin, 12:00 i London och 07:00 i New York. Ett steg daterat efter det ögonblick Peek kontrollerar, i Pekingtid, väntar tills dess tid är inne.

## Vem som levererar SXW Express-paket

SXW:s webbplats säger att företaget erbjuder "DDU/DDP door-to-door delivery" och "local last-mile delivery", och att dess nätverk täcker Europa, Amerika, Sydostasien, Mellanöstern och Afrika. Dess produktlista nämner UPS-linjer från Hongkong, en "ARAMEX Special Line", ett "Middle East and Europe small package" och ett "US Express Mail Small Packet". Den säger inte vilket företag som levererar paketet i ditt land.

**Vad Peeks kod visar.** För ett paket till USA kan SXW:s post ange ett nummer från [GOFO Express](carrier:gofo) (GFUS och fjorton siffror) bredvid SXW:s eget. När den gör det anger Peek GOFO Express som företaget som levererar ("Delivery with GOFO Express") och visar dess nummer och en länk till GOFO:s spårning. Det enda undantaget är en post vars fraktkanal namnger ett annat företag, till exempel UPS: då namnger Peek inget levererande företag. Medan GOFO listar paketet men inte har skannat det ännu lyder raden "Announced to GOFO Express, not received yet". När GOFO:s egen spårning visar en skanning som är minst lika ny som SXW:s senaste, eller nyare, följer Peek paketet där. När postens fraktkanal namnger [Swiss Post](carrier:swiss-post), med ett giltigt Swiss Post-nummer, för ett paket till Schweiz eller Liechtenstein, lämnar Peek över till Swiss Post på samma sätt.

**Leveransförsök och uthämtning.** Dessa följer det levererande företagets regler, och SXW:s webbplats anger inga. Fråga säljaren vilket företag som levererar och om dess spårningsnummer, och se [missad leverans](guide:missed-delivery).

**Tullavgifter i EU.** Sedan den 1 juli 2026 betalar varor köpta online utanför EU, i paket värda upp till 150 €, en tull på 3 € per varuslag. Sedan den 1 november 2026 tillkommer även en EU-hanteringsavgift på 2 € per varuslag, oavsett värde. Med en artikel avses här de varor i ett paket som delar samma tullklassificering och beskrivning, samt ursprung där det måste deklareras, oavsett antal. För vad du betalar och hur i Storbritannien, Irland, USA, Kanada och Australien, se [paket som fastnat i tullen](guide:customs).

## SXW Express-paket kommer inte fram eller spårningen har fastnat

**Endast `Parcel Data Received` eller `货物电子信息已经收到`.** Säljaren har skapat försändelsen, men ingen har skannat paketet. Om inget följer efter några dagar, fråga säljaren om det verkligen har skickats.

**"Waiting for SXW Express".** Peek har ännu inget steg för ditt nummer: SXW:s spårning känner inte till det, har inga steg för det eller har bara steg skrivna i förväg, och spårningstjänsterna som Peek frågar har inte heller något. Peek fortsätter kontrollera. När SXW listar försändelsen utan skanning ännu, eller bara har steg skrivna i förväg, fortsätter Peek visa "Waiting for SXW Express". När varken SXW:s spårning eller spårningstjänsterna känner till numret visar Peek först "Waiting for SXW Express" och, efter två dagar, "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Jämför numret med säljarens meddelande: SXW och tolv siffror.

**`Customs declaration completed`.** Det är exportdeklarationen i Kina, före flyget, inte tullen i ditt land. Paketet är inte kvarhållet, så Peek visar "In transit". Om du senare ombeds betala importavgifter, se [paket som fastnat i tullen](guide:customs).

**Inget nytt steg på flera dagar.** Om Peek visar ett GOFO Express-nummer, kontrollera GOFO:s spårning. Gå annars efter butikens leveransuppskattning och fråga säljaren när den har passerat. Mer i [varför spårningen slutar uppdateras](guide:tracking-not-updating) och [spåra ett paket från Kina](guide:tracking-from-china).

**Levererat, men inget kom.** Fråga det levererande företaget och säljaren. Mer i [levererat men inte mottaget](guide:delivered-not-received).

**Förlorat eller returnerat.** Säljaren bokade paketet hos SXW, så be säljaren eller marknadsplatsen om återbetalning eller ett nytt paket. Se [försvunna paket](guide:lost-parcel) och [returnerat till avsändaren](guide:returned-to-sender).

## SXW Express telefonnummer och kundtjänst

SXW:s webbplats, sxwexpress.cn, anger inget telefonnummer, ingen e-post och ingen gatuadress. Dess sida "Contact US" har en rubrik och inget mer, och dess panel "Online Support" är tom. Webbplatsens medlemsinloggning är till för konton hos SXW: du behöver inget konto för att spåra ett paket.

SXW:s kund är säljaren, så fråga säljaren om din beställning först, och marknadsplatsen om säljaren inte svarar. För ett paket som GOFO Express levererar i USA, fråga GOFO om själva leveransen.

## Spåra ett SXW Express-paket med Peek

[Peek](/) namnger SXW Express direkt för ett nummer med SXW och tolv siffror, med "Detected carrier". Ingen annan transportör i Peeks katalog använder den formen. Om säljaren gav dig ett nummer av en annan form, klistra in det ändå: Peek följer mer än 4 500 transportföretag. För att lägga ett nummer under SXW manuellt, tryck på "Change" och sök efter SXW Express (att skriva Shengxingwang eller 胜兴旺 hittar det också), eller använd "Change carrier" på ett paket du redan lagt till.

Peek frågar SXW:s egen spårning — den som rutan på sxwexpress.cn öppnar — utan konto, postnummer eller telefonnummer. Den visar statusen, varje steg med dess plats när spårningen anger en sådan, och destinationslandet. Den utelämnar namn, adress, postnummer, vikt, antal kollin, kundreferens, betalningsuppgifter, signatur och leveransbevis som posten kan innehålla. SXW:s spårning ger inget leveransdatum, så Peek visar inget.

Peek håller tillbaka varje steg daterat efter det ögonblick det kontrollerar, och varje steg skrivet mer än 12 timmar före tiden det visar, eller mer än 6 timmar före den i samma sekund som ett sådant steg: steg skrivna i förväg är planer, inte skanningar. Historiken inleds då med "SXW Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." tills paketet är levererat eller returnerat, och "Show them" listar dessa steg, nedtonade, vart och ett med "Predicted for" och sin dag så länge dagen inte har kommit, "Written in advance for" när den har passerat. Ett sådant steg räknas aldrig som en skanning: det ändrar ingen status och skickar ingen avisering. Är ett av dessa steg en leverans vars tid har kommit, och ingen skanning säger att paketet levererats eller returnerats, lägger Peek till under statusen: "SXW Express’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller." När SXW:s spårning inte känner till ditt nummer eller inte kan nås frågar Peek spårningstjänster i stället och visar deras kopia av stegen, med deras egna ord.

Bortsett från överlämningarna till GOFO Express och Swiss Post ovan stannar Peek hos SXW:s spårning. Om säljaren ger dig det levererande företagets nummer, lägg till det i Peek som ett eget paket.

Medan du har paketet öppet, eller på dess leveransdag med aviseringar påslagna, kontrollerar Peek upp till var 10:e minut, och upp till varannan minut från 06:00 lokal tid på utkörningsdagen så länge SXW Express egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars, och efter två dagar utan nytt (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier"), varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det kan avisera dig om varje skanning, endast viktiga steg eller endast leveransen. "Important steps" täcker tull, problem, leveransrundan, missade leveranser, uthämtning, leveransen och returer, så inget av stegen i tabellen ovan utlöser en sådan avisering, `Customs declaration completed` inkluderat. "Delivery only" täcker leveransrundan och leveransen. Peek kan inte kontakta SXW Express eller säljaren åt dig.

## Frågor om spårning med SXW Express

### Vad är SXW Express?

Namnet som Peek använder för Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司), på sxwexpress.cn. Webbplatsen beskriver företaget som en helhetsleverantör av gränsöverskridande logistik i Shenzhen: sjö- och flygfrakt, järnväg till Europa, internationell express och leverans från dörr till dörr för exportörer och nätbutiker.

### Var kan jag spåra ett SXW Express-paket själv?

I rutan "Express Tracking" på startsidan på sxwexpress.cn: skriv numret och tryck på "Track". SXW:s spårning öppnas på kinesiska, med en engelsk sida också. 17TRACK-logotypen bredvid rutan leder till en separat spårningstjänst.

### Vad betyder "Customs declaration completed" i SXW-spårning?

Att exportdeklarationen i Kina är klar, före flyget. Peek visar det som "In transit": det är tullen i Kina, inte i ditt land, och paketet är inte kvarhållet.

### Vem levererar SXW Express-paket i mitt land?

SXW:s webbplats säger inte det. För ett paket till USA kan SXW:s post ange ett GOFO Express-nummer: Peek namnger då GOFO och följer paketet dit när GOFO har skannat det. Fråga annars säljaren vilket företag som levererar och om dess spårningsnummer.

### Vem kontaktar jag om ett försvunnet SXW Express-paket?

Säljaren du beställde av: den bokade paketet hos SXW. SXW:s webbplats anger inget telefonnummer och ingen e-post. Om säljaren inte svarar, öppna en tvist på marknadsplatsen.

:::sources
- [SXW Express: Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (startsida)](http://www.sxwexpress.cn/) – företagsnamn, rutan "Express Tracking" som öppnar SXW:s spårning i ny flik, 17TRACK-logolänk bredvid, medlemsinloggning, produkter, kort företagsbeskrivning med "DDU/DDP door-to-door delivery"
- [SXW Express: About US](http://www.sxwexpress.cn/about.html) – baserat i Shenzhen, gränsöverskridande logistik, sjö, flyg, järnväg och express, DDP/DDU-leverans och "local last-mile delivery", nätverk i Europa, Amerika, Sydostasien, Mellanöstern och Afrika
- [SXW Express: Products](http://www.sxwexpress.cn/products/default.html) – produktlista: UPS-linjer från Hongkong, ARAMEX Special Line, Middle East and Europe small package, US Express Mail Small Packet
- [SXW Express: Contact US](http://www.sxwexpress.cn/contact.html) – kontaktsida utan telefonnummer, e-post eller adress, tom "Online Support"-panel
- [SXW Express: 会员登录 (medlemsinloggning)](http://www.sxwexpress.cn:8082/) – företagsnamn på kinesiska i SXW:s spårningssystem
- [SXW Express: trace (spårning, engelsk sida)](http://www.sxwexpress.cn:8082/en/trackIndex.htm) – SXW:s spårning på engelska; den kinesiska sidan öppnas från startsidans ruta
- [Europeiska kommissionen: EU:s tullreform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € tull per varuslag på paket upp till 150 € sedan 1 juli 2026, 2 € EU-hanteringsavgift sedan 1 november 2026
- [Europeiska kommissionen: Vägledning om 3 € tull och unionens hanteringsavgift (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – hanteringsavgift per artikel oavsett värde, vad en artikel är
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – namn, SXW-nummerform, Peek läser SXW:s egen spårning, stegformuleringar och stadier, Pekingtid, steg daterade eller skrivna i förväg hålls tillbaka, spårningstjänster som reserv, GOFO Express-nummer och överlämning om inte kanalens post anger annan transportör, vad Peek visar och utelämnar
:::
