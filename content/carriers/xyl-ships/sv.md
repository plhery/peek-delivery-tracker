---
title: XYL-Ships spårning: NUDE- och XLWL-nummer och statusar
description: Spåra ett XYL-Ships-paket (FXYL) från Kina: NUDE- och XLWL-nummerformat, vad varje transit- och leveransstatus betyder, tysta perioder och kontakt.
slug: xyl-ships-spara-paket
published: 2026-12-01
updated: 2026-12-01
---

XYL-Ships (XYL-ships International Logistics, även kallat FXYL) är en kinesisk gränsöverskridande logistikleverantör med kvalifikationer som försäljningsagent för flygfrakt erkända av Civil Aviation Administration of China (CAAC) och IATA. Vid sidan av kommersiell flyg-, sjö-, järnvägs- och vägfrakt transporterar företaget gränsöverskridande småpaket för enstaka e-handelsförsändelser från Kina till internationella destinationer och lämnar över dem till lokala post- eller budpartner för slutleverans. Du kan söka upp ett paket via alternativet "Track Order" på [xylships.com](https://xylships.com/), eller klistra in ditt spårningsnummer i rutan ovan.

## XYL-Ships spårningsnummer: NUDE- och XLWL-format

Kontrollera webbutikens leveransmejl eller din orderhistorik för att hitta spårningsnumret. Småpaket med XYL-Ships har vanligtvis en 16 eller 17 tecken lång alfanumerisk kod som börjar med `NUDE`, `XLWL` eller `FXLP` och slutar på `EX`, `EXP` eller `DH`:

| Format (påhittat) | Vad det är |
| --- | --- |
| `NUDE4829173640EX` | `NUDE`, 10 siffror och `EX`. |
| `XLWL4829173640EX` | `XLWL`, 10 siffror och `EX`. |
| `XLWL4829173640EXP` | `XLWL`, 10 siffror och `EXP`. |
| `FXLP4829173640DH` | `FXLP`, 10 siffror och `DH`. |

Eftersom dessa koder är säregna för XYL-Ships krockar de inte med nationella poststreckkoder. Om butiken i stället gav dig en internationell S10-kod från posten (två bokstäver, nio siffror och två landskodsbokstäver som `CN`) eller en budspecifik kod, se [format på spårningsnummer](guide:tracking-number-formats) för att se vilken transportör som äger den.

## Vad XYL-Ships spårningsstatusar betyder

XYL-Ships publicerar sina spårningshändelser på engelska och följer paketet från ursprungssorteringen i Kina genom huvudtransporten och vidare till destinationslandets lokala distributionspartner:

| XYL-Ships säger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Shipment inbound in sorting center` | XYL-Ships har tagit emot och skannat paketet på sin ursprungliga sorteringscentral. | "In transit" |
| `Departed from sorting center`, `Arrived at sorting warehouse`, `Leaving warehouse` | På väg genom sorteringsterminaler i ursprungslandet inför överlämning till huvudtransport. | "In transit" |
| `Hand over to transportation company`, `Departed from origin transportation center`, `Arrived at destination transportation center` | Överlämnat till det internationella huvudtransportbolaget, avsänt från Kina och ankommet till destinationslandets mottagningscentral. | "In transit" |
| `Package in transit. Flight containing package has departed.`, `Package in transit. Flight containing package has arrived.` | Flyget med paketet har lyft och sedan landat, före tullen. | "In transit" |
| `Arrival at the entry customs checkpoint`, `Initiated customs clearance at destination country.` | Vid gränstullen i destinationslandet; importförtullningen pågår. | "At customs" |
| `Detained by customs officials`, `The package is currently under inspection at locally ,awaiting release` | Tullen håller kvar eller inspekterar paketet och har ännu inte släppt det (den första raden upprepas varje dag paketet hålls kvar). | "At customs" |
| `Customs clearance delayed: … in duties pending payment` | Tullen håller kvar paketet tills tullavgifterna som raden anger (ett belopp och dess valuta) är betalda. | "At customs" |
| `Arriving at the local sorting warehouse` | På sorteringslagret i destinationslandet, efter importförtullningen. | "In transit" |
| `Released and the package is being transferred`, `Package is being transferred locally` | Frigivet i destinationslandet och på väg in i lokal inrikes transport. | "In transit" |
| `Transfer again, send to the transportation partner department`, `Arrival at transportation partner department, waiting for processing`, `Leaving transportation partner department, sent to the transit hub` | Överfört till den lokala leveranspartnerns hanteringsavdelning och skickat vidare mot dess transithubb. | "In transit" |
| `Arriving at the transit hub, waiting for distribution`, `Leave the transit hub, transport to the destination city`, `Arriving at the destination city, about to distribute to the post office` | Sorterat på den regionala transithubben och transporterat till din destinationsstad för lokal överlämning. | "In transit" |
| `The courier has received this parcel for delivery and will set a delivery time shortly` | Det lokala leveransbudet har paketet, men utkörningsrundan har ännu inte börjat. | "In transit" |
| `Parcel currently being delivered` | Ute på det lokala budets leveransrunda idag. | "Out for delivery" |
| `Delivered` | Registrerat som levererat på din destination. | "Delivered" |

Lägg märke till två rader nära slutet av resan som är lätta att missförstå. `Arriving at the destination city, about to distribute to the post office` betyder att paketet lämnas över till det lokala post- eller partnernätverket, inte att det ligger och väntar på att du ska hämta det över disk på ett postkontor. På samma sätt ligger `The courier has received this parcel for delivery and will set a delivery time shortly` kvar som "In transit" eftersom ingen utkörningsrunda har påbörjats ännu — vänta på `Parcel currently being delivered` för att förvänta leverans den dagen.

## Så fungerar gränsöverskridande leverans med XYL-Ships

På [xylships.com](https://xylships.com/) presenterar XYL-Ships kommersiell flygfrakt (inklusive inhemsk 6-timmars och 12-timmars premiumflygfrakt och FBA dörr-till-dörr-samlastning), sjöcontainersamlastning, järnvägs- och vägtransporter samt gränsöverskridande hantering av enstaka småpaket för e-handel — och nämner ett kundfall för enstaka småpaket med 99% slutförande inom 20 dagar.

**Lokal slutleverans.** Som XYL-Ships egna spårningsrader visar överförs ett paket, så snart det når destinationslandet, till en lokal transportpartner eller ett postkontor för slutleverans.

**Leveransregler och saknade uppgifter.** `xylships.com` publicerar inte antal leveransförsök till mottagare, regler för paketskåp, liggetider, transportgarantier eller reklamationsfrister. När paketet väl kommer in i ditt land beror de faktiska leveransrutinerna vid dörren (lämning hos granne, säker plats eller antal dagar med hämtningsavi) på vilken lokal post- eller budpartner som slutför leveransen.

**Importtullar och tullhantering.** Eftersom XYL-Ships-försändelser skickas från Kina omfattas paket som kommer in i EU, Storbritannien, USA eller andra regioner av ditt lands regler för importmoms och tull. För försändelser som kommer in i EU gäller en tullavgift på €3 per varuslag på paket upp till €150 samt en EU-hanteringsavgift på €2 per varuslag oavsett värde. Se [paket som hålls i tullen](guide:customs) för hur tullkontroller i destinationslandet påverkar leveransen.

## XYL-Ships-paket som fastnat, inte uppdateras eller inte kommit fram

När du har köpt en vara i en webbutik som skickats med XYL-Ships är säljaren din avtalspart och främsta kontakt vid förseningar, återbetalningar eller ersättningsbeställningar.

**Lång tystnad under transporten.** Uppehåll på flera dagar är vanliga mellan `Departed from origin transportation center` och `Arrived at destination transportation center` medan paket väntar på flyg, tullklarering och ankomstskanningar i destinationslandet. Se [varför spårningen slutar uppdateras](guide:tracking-not-updating).

**Inget lokalt spårningsnummer i Peek.** Peek följer paketet genom den lokala partnern under ditt `NUDE`- eller `XLWL`-nummer och visar ingen separat lokal referens. Om en leverans misslyckas och du behöver namnet på eller numret hos den lokala partnern, fråga säljaren.

**Markerat `Delivered` men ingenstans att hitta.** Kontrollera först brevlåda, ytterdörr, portreception och grannar. Om paketet ändå inte dyker upp, anmäl det omedelbart till säljaren och begär leveransbevis. Se [levererat men inte mottaget](guide:delivered-not-received).

**Skadat, borttappat eller returnerat.** Spara bilder på skadat emballage och kontakta butiken direkt, eller öppna en köparskyddstvist via din betalningstjänst eller marknadsplats innan orderns tidsfrist löper ut. Se [skadat paket](guide:damaged-parcel), [borttappat paket](guide:lost-parcel) och [returnerat till avsändaren](guide:returned-to-sender).

## Kontakta XYL-Ships (och varför du ska fråga säljaren först)

`xylships.com` är en speditionssajt riktad till företag med ytterst begränsade kontaktuppgifter för privatpersoner:

- **E-post:** `fzxyl9527@163.com` (den enda kontaktuppgiften i sidfoten på [xylships.com](https://xylships.com/)).
- **Telefon, gatuadress och reklamationsportal:** inga publicerade på `xylships.com`.

Eftersom XYL-Ships arbetar med företagsavsändare snarare än enskilda privatmottagare bör du först kontakta webbutiken eller marknadsplatsen vid saknade paket, adressfel eller återbetalningar — handlaren har direkt tillgång till sitt fraktkonto och sina köparskyddsprocesser.

> Var vaksam mot oväntade sms eller mejl som ber dig klicka på en betalningslänk för att "låsa upp" eller "boka om" ett XYL-Ships-paket. Bekräfta alltid äkta tullbetalningar direkt hos ditt lands posttjänst eller tullmyndighet, aldrig via ett overifierat textmeddelande. Se [bluff-sms om leveranser](guide:delivery-scam-texts).

## Spåra ett XYL-Ships-paket med Peek

[Peek](/) känner automatiskt igen spårningsnummer för `NUDE` (`NUDE` + 10 siffror + `EX`), `XLWL` (`XLWL` + 10 siffror + `EX` eller `EXP`) och `FXLP` (`FXLP` + 10 siffror + `DH`) som XYL-Ships med hög säkerhet. Eftersom XYL-Ships inte använder transportörsspecifika spårnings-URL:er i Peek ska du klistra in själva spårningsnumret i stället för en länk; om du någon gång behöver välja transportör manuellt trycker du på "Change" när du lägger till paketet eller "Change carrier" på paketskärmen och väljer XYL-Ships (sökning på "FXYL" hittar den också).

Peek läser XYL-Ships JSON-spårningsflöde direkt och visar steget ("In transit", "At customs", "Out for delivery" eller "Delivered"), XYL-Ships engelska skanningsbeskrivningar, skanningsplatsen när flödet innehåller en sådan och tidsstämplar med uttryckliga tidszonsförskjutningar (visade i din enhets tidszon). Peek utelämnar avsändarens adressfält samt interna kundreferenser. Den visar inget beräknat datum, ingen vikt, inget lokalt transportörsnummer och inget leveransfoto. Medan paketet är på väg kan rutten på din egen karta sluta i mottagarorten; delade länkar visar inte orten.

Medan du har paketet öppet i Peek, eller på dess leveransdag med aviseringar påslagna, kontrollerar Peek upp till var 10:e minut; den dag XYL-Ships visar `Parcel currently being delivered` sker kontroll var 2:a minut från kl. 6.00 enligt klockan i XYL-Ships senaste skanning, så länge XYL-Ships egen spårningstjänst svarar. Annars kontrollerar Peek varje timme. Efter 12 timmar med enbart "Label created" eller "Received by carrier", eller två dagar utan nyheter, kontrollerar den varje timme, och var 6:e timme efter sju dagar i "Label created". När XYL-Ships spårningstjänst inte svarar och Peek följer paketet enbart via spårningstjänster kontrollerar den varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut på utkörningsdagen medan du har det öppet eller har aviseringar på. När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans.

När den senaste skanningen är fyra dagar gammal och paketet fortfarande står på "Label created", "Received by carrier" eller "In transit" markerar Peek det med den skanningens dag, exempelvis "No tracking update since Mon 12 Oct". På paketsidan står då "Parcels often go quiet on long flights, at customs or over a weekend.". Efter tre veckor utan ny skanning står det "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.". En försändelse som fortfarande står på "Label created" får ingen av de två anteckningarna: Peek skriver "The sender hasn’t handed it to XYL-Ships yet."

Du kan välja aviseringslägen för "Every scan", "Important steps" eller "Delivery only". Peek bevakar endast spårningen och kan inte uppge den lokala transportören eller kontakta XYL-Ships åt dig.

## Frågor om XYL-Ships-spårning

### Vad är XYL-Ships (FXYL)?

XYL-Ships International Logistics är en kinesisk speditör och gränsöverskridande e-handelstransportör med flygagentkvalifikationer från CAAC och IATA. Handlare använder företaget för att skicka småpaket ut ur Kina innan de lämnas över till lokala transportörer i ditt land.

### Vad betyder spårningsnumren `NUDE...EX` och `XLWL...EX`?

Båda prefixen är spårningsformat för XYL-Ships: `NUDE` eller `XLWL` följt av 10 siffror och `EX` (eller `EXP` på vissa `XLWL`-paket). Klistra in hela koden i Peek eller i rutan Track Order på [xylships.com](https://xylships.com/).

### Varför står det `about to distribute to the post office` i min XYL-Ships-spårning?

Det betyder att paketet har anlänt till din destinationsstad och håller på att lämnas över till den lokala post- eller leveranspartnern för slutleverans. Vänta på `Parcel currently being delivered` innan du förväntar leverans den dagen.

### Vem levererar XYL-Ships-paket i mitt land?

XYL-Ships lämnar över paket till en lokal transportpartner eller posttjänst efter ankomst till destinationslandet, och dess spårningsrader namnger inte den lokala transportören; Peek visar inget andra spårningsnummer. Om leveransen misslyckas, fråga säljaren efter den lokala transportörens uppgifter.

:::sources
- [XYL-Ships International Logistics](https://xylships.com/) – CAAC- och IATA-kvalifikationer som försäljningsagent för flygfrakt, flyg-, sjö-, järnvägs-, väg- och gränsöverskridande småpakettjänster för enstaka kollin, sökning via Track Order och kontaktmejl `fzxyl9527@163.com`
- [Universal Parcel Scraper: xyl-ships](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xyl-ships) – igenkänning av formaten `NUDE`, `XLWL` och `FXLP`, aliaset FXYL, JSON-spårningsintegration, mappning av engelska statusar, utelämnade fält och uppdateringsintervall
:::
