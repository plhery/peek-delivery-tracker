---
title: Spåra WanbExpress: WNB…YQ-nummer, statusar och leverans
description: Spåra ett WanbExpress-paket (Wanb Express / WANB) från Kina: WNB…YQ-nummer, vad skanningar betyder, lokala bud (iMile, InPost, Poste Italiane) och tull.
slug: wanbexpress-spara-paket
published: 2026-10-30
updated: 2026-11-27
---

WanbExpress (Wanb Express, WanBang Express eller WANB) är ett kinesiskt gränsöverskridande fraktbolag vars skanningar följer paket ut ur Kina, genom flyget och tullen, innan det lämnar över dem till lokala transportörer som iMile (Tyskland), InPost (Storbritannien) eller Poste Italiane (Italien). Klistra in ditt 17-teckens `WNB…YQ`-fraktnummer i rutan ovan eller kolla på `tracking.wanbexpress.com` (skyddad med reCAPTCHA) för att se skanningar och det levererande bolagets spårningsnummer.

## WanbExpress-spårningsnummer: så ser det ut

WanbExpress fraktnummer består av WNB, två bokstäver, tio siffror och YQ, totalt 17 tecken. Med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `WNBKG4829105736YQ` | WNB, två bokstäver, tio siffror och YQ: ett WanbExpress-nummer. |
| `WNBKG482910573YQ` | Bara nio siffror: inte WanbExpress format. Kontrollera om en siffra saknas. |
| `JSEKG4829105736YQ` | Slutar också på YQ, men börjar med JSE: ett [JS Express](carrier:js-express)-nummer. |
| `JXCKG4829105736YQ` | JXC först: ett [Juxi Express](carrier:juxi-express)-nummer. |

Flera kinesiska speditörer avslutar sina fraktsedlar med YQ, var och en med egna bokstäver i början: WNB är det som utmärker WanbExpress. Mellanslag, bindestreck och små bokstäver spelar ingen roll när du klistrar in numret i Peek.

**Var du hittar det.** Butiken lämnar numret i sitt leveransmejl eller på din ordersida. Om du inte hittar det, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

**En spårningslänk.** En länk till WanbExpress spårning som slutar med `?trackingNumbers=` och ett nummer öppnar just det paketet. WNB-numret är delen efter likhetstecknet: kopiera det därifrån till Peek.

**Ett andra nummer.** WanbExpress spårning kan också visa numret som det levererande fraktbolaget använder för paketet. Det numret tillhör det andra bolaget: slå upp det i det bolagets spårning eller klistra in det i Peek som ett eget paket.

## Förklaring av WanbExpress spårningsstatusar

WanbExpress skanningar är på engelska, var och en med en tid och ibland en plats. Här är de i den ordning Peeks kod listar dem:

| WanbExpress säger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Shipping Order Created.`, `Parcel Data Received` | Butiken har bokat paketet och skickat uppgifterna. WanbExpress har inte paketet än. | "Label created" |
| `Parcel received at Shenzhen Sorting Centre.` | Sorteringscentralen i Shenzhen i Kina har paketet: den första skanningen av själva paketet. | "Received by carrier" |
| `Parcel processed at Shenzhen Sorting Centre.`, `Parcel departure in Shenzhen Sorting Centre.` | Sorterat och sedan på väg ut från den centralen. | "In transit" |
| `Customs declaration completed` | En tulldeklaration för paketet är klar. Formuleringen säger inte vilket lands tull det gäller, och det är inte förtullningen: den heter `Custom clearance completed`. | "In transit" |
| `Parcel departure in Transit Facility, Parcel Departure` | Det har lämnat en transitcentral. | "In transit" |
| `Parcel is leaving Airport, Parcel Leaving Port` | På väg på flyget mot mottagarlandet. | "In transit" |
| `Parcel arrives at Airport, Parcel Arrival` | Landat i ditt land eller nära det. Tullen kommer härnäst. | "In transit" |
| `Custom clearance completed` | Importtullen har släppt igenom det. | "In transit" |
| `Parcel received by in JFK01.` | WanbExpress bokför det som ett mottagande för sista sträckan. Formuleringen utelämnar vem som tog emot det. | "In transit" |
| `Your package is being prepared by the sender and will be handed over to us soon`, `Your parcel will soon be handed over to us! It is being prepared by the sender.`, `Order information received. We're expecting your parcel to arrive with us.` | En partners meddelande med egna ord, vidarebefordrat utan WanbExpress-kod: paketet har inte lämnats över till partnern än. | "Label created", eller ett senare steg om en skanning redan flyttat paketet |
| `In transit along Poste Italiane’s logistic network` | På väg till dig genom det levererande bolagets nätverk, här [Poste Italiane](carrier:poste-italiane)s. | "In transit" |
| `Parcel is out for delivery.` | På leveransrundan. | "Out for delivery" |
| `Consignee absent, Consignee could not be found.` | Leveranspartnerns runda hittade ingen. | "Delivery attempted" |
| `Placed in Parcelshop/Parcel locker` | Efter det missade försöket lämnade partnern paketet i en paketbutik eller ett paketboxskåp för upphämtning. | "Ready for pickup" |
| `Parcel has been delivered.(Front door)` | Levererat. `(Front door)` talar om var det lämnades. | "Delivered" |

**Det levererande bolagets skanningar.** Efter flyget vidarebefordrar WanbExpress spårning det levererande bolagets egna skanningar med det bolagets ord, oftast utan WanbExpress-kod. På ett paket till Tyskland visar WanbExpress historik att [iMile](carrier:imile) levererar, med varje iMile-rad efter namnet på dess central eller station inom 【klamrar】:

| iMile säger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Received.` | iMiles central i mottagarlandet har paketet. | "In transit" |
| `Arrived.` | Vid leveransstationen, depån som levererar i ditt område. | "In transit" |
| `Dispatch task assigned to DA.` | En förare (DA, delivery associate) har tilldelats rundan, vilket kan ske flera timmar innan den startar. | "In transit" |
| `Shipment out for delivery.` | På leveransrundan. | "Out for delivery" |
| `<Route not completed>` | Rundan tog slut innan föraren kom fram till paketet: ingen dörr prövades, så det är en försening, inte ett försök. Paketet går tillbaka till leveransstationen (DS). | "In transit" |
| `Back To DS.` | Tillbaka på leveransstationen (DS). | "Delivery attempted" direkt efter rundan (`Shipment out for delivery.`); efter ett redan rapporterat försök ett meddelande som inte ändrar något; efter `<Route not completed>` "In transit" |
| `Scheduled to <2026-11-02> .` | Dagen som bokats för nästa runda efter att paketet kommit tillbaka till stationen. | Behåller den status det hade |

Andra partners förflyttningar kommer in på samma sätt. På paket till USA är `Parcel received by Transit Facility.` sista-milen-partnerns mottagande vid en transitcentral, `In Processing at Transit Facility.` sorteringen när partnern har paketet, `In Transit to Next Facility.` förflyttningen mot anläggningen som levererar och `Parcel received by local Facility.` när den anläggningen tar emot paketet före leveransrundan. `It is currently in transit to the next facility` och `The package is being transferred to the next facility` är en partners förflyttningar mellan anläggningar efter flyget, och `Shipment arrived to sorting centre / Shipment in the sorting centre` är när en partners sorteringscentral tar emot paketet före sin runda. Peek visar alla sju som "In transit". På ett paket till Storbritannien kan [InPost](carrier:inpost)s rader komma in innan WanbExpress sorteringscentral har skannat paketet: `Your parcel is on its way to InPost. Please check back for updates`, som Peek visar som "Label created", sedan `We have your parcel. Please check back for updates`, "Received by carrier". `We'll apply your My Account preferences to this parcel delivery` är InPosts notis om att mottagarens kontoinställningar gäller, inte en skanning: Peek behåller den i historiken men den ändrar inte steget. Inte heller `Consignee Contacted`, att en partners bud ringer dig, registrerat samma minut som en runda utan mottagare.

**Tider.** Varje skannings tid kommer med sin tidsförskjutning mot UTC. Peek läser dem så och visar alla i din enhets tidszon, nyast först. För luckorna och överlämningarna som paket från Kina går igenom, se [spåra ett paket från Kina](guide:tracking-from-china).

## Vem levererar WanbExpress-paket

WanbExpress skanningar följer paketet ut ur Kina, genom tullen och vidare till en lokal transportör som levererar det. WanbExpress spårning kan ange den transportören, ge dess nummer för paketet och visa ett leveransfoto. Peek utelämnar leveransfotot. När Peek kan avgöra vems det levererande bolagets nummer är visar det "Delivery with …" och följer det bolaget; annars kolla på WanbExpress spårning eller fråga säljaren.

**Vad Peeks kod visar.** På ett paket till Tyskland visar WanbExpress historik att iMile levererar, och en WanbExpress-skanning nämner Poste Italianes nätverk. På ett paket till Storbritannien kommer InPosts rader igenom.

**Leveransförsök och upphämtning.** Oavsett vem som levererar gäller det bolagets egna regler: hur många försök det gör, om det lämnar en avi, var ett missat paket väntar och hur länge. Peek hittade inga WanbExpress-regler för något av detta. När du väl känner till transportören och dess nummer, kolla dess egen spårning och fråga den hur du bokar om en leverans. Se [missad leverans](guide:missed-delivery).

## WanbExpress-paket kommer inte fram eller spårningen har fastnat

**Numret hittas inte.** Om WanbExpress spårning inte känner till numret visar Peek "Waiting for WanbExpress" och fortsätter kontrollera. Om WanbExpress fortfarande inte känner till numret två dagar senare och inget annat har svarat för det, visar Peek "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Kontrollera numret mot säljarens meddelande tecken för tecken: WNB, två bokstäver, tio siffror, YQ. Om inget dyker upp efter några dagar, fråga säljaren om paketet verkligen har skickats.

**Fast på `Shipping Order Created.` eller `Parcel Data Received`.** Butiken har bokat försändelsen, men WanbExpress har inte skannat paketet än. Fråga butiken när den lämnade över paketet.

**Fast efter `Parcel arrives at Airport, Parcel Arrival`.** Paketet väntar troligen på importtullen. In i EU (till exempel Tyskland eller Italien) beläggs varor köpta online med 3 € i tull per varuslag på paket värda upp till 150 € och, sedan den 1 november 2026, en unionshanteringsavgift på 2 € per varuslag oavsett värde. Om du blir ombedd att betala importavgifter, se [paket som hålls i tullen](guide:customs); om det ligger kvar länge, meddela säljaren. Mer i [varför spårningen slutar uppdateras](guide:tracking-not-updating).

**Inget efter `Custom clearance completed`.** Det levererande fraktbolaget har paketet eller får det snart, och dess egen spårning kan ligga före WanbExpress. Hitta dess namn och nummer i WanbExpress spårning, eller fråga säljaren vilket bolag som levererar och under vilket nummer.

**Leveransförsök.** Efter en rad som `Back To DS.` direkt efter rundan avgör det levererande bolaget när det försöker igen och var paketet väntar. Fråga det bolaget, inte WanbExpress.

**Levererat men inget har kommit.** Leta efter ett leveransfoto på WanbExpress spårning och fråga sedan det levererande bolaget och säljaren. Mer i [levererat men inte mottaget](guide:delivered-not-received).

**Försvunnet eller returnerat.** Säljaren bokade paketet med WanbExpress, så säljaren eller marknadsplatsen är den du ska be om återbetalning eller ett nytt paket. Se [försvunna paket](guide:lost-parcel) och [returnerat till avsändaren](guide:returned-to-sender).

## WanbExpress telefonnummer och kundtjänst

Peek kunde inte kontrollera WanbExpress webbplats, så den här sidan listar inga kontaktuppgifter för WanbExpress. Säljaren bokade paketet med WanbExpress och är den du ska fråga om din beställning, och marknadsplatsen om säljaren inte svarar. För själva leveransen, fråga det levererande fraktbolaget.

## Spåra ett WanbExpress-paket med Peek

[Peek](/) känner igen ett WanbExpress-nummer på formen: WNB, två bokstäver, tio siffror och YQ, som inget annat fraktbolag i katalogen använder, och frågar WanbExpress spårning med bara det numret. Inget konto, postnummer eller telefonnummer behövs.

WanbExpress spårning svarar inte förrän Googles reCAPTCHA har kontrollerat att en person frågar, så Peek frågar den från en webbläsare. När spårningen ändå inte svarar vänder sig Peek till spårningstjänster och visar historiken de har, med deras ord. Den historiken kan ligga efter WanbExpress egen.

Från WanbExpress spårning visar Peek statusen, varje skanning med sin plats samt avsändar- och mottagarland i WanbExpress post. När den posten markerar paketet som under transport, ute för leverans eller levererat går Peek på det, även om orden i den senaste skanningen säger mindre. Peek visar inget förväntat leveransdatum.

Peek utelämnar leveransfotona och mottagarens adress som WanbExpress spårning kan visa. När WanbExpress spårning anger det levererande bolagets nummer och Peek kan avgöra vems det är, kan Peek visa "Delivery with …" och följa paketet i det bolagets spårning; annars lägger du även till dess nummer i Peek för det bolagets egna skanningar. Peek följer mer än 4 500 transportörer.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, och WanbExpress spårning svarar, kontrollerar Peek upp till var 10:e minut och upp till var 2:a minut från kl. 06.00 enligt WanbExpress klocka den dag paketet går ut för leverans (var 5:e minut när kontrollen öppnar en webbläsare); annars varje timme. När spårningstjänster svarar i stället kontrollerar den varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen medan du har det öppet eller aviseringar är på. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Den kan avisera dig om varje skanning, bara viktiga steg eller "Delivery only". "Important steps" (leverans, upphämtning, tull, missade försök och returer) täcker leveransrundan, ett missat försök och leveransen, men inte WanbExpress tullrader som Peek räknar som "In transit". Peek kan inte kontakta WanbExpress eller säljaren åt dig.

## Frågor om WanbExpress-spårning

### Vad är WanbExpress (Wanb Express / WANB)?

Ett kinesiskt gränsöverskridande fraktbolag, även kallat Wanb Express, WanBang Express eller WANB. I Peeks kod börjar dess skanningar vid en sorteringscentral i Shenzhen, täcker flyget och tullen och fortsätter med den lokala transportörens skanningar i ditt land.

### Var kan jag spåra ett WanbExpress WNB…YQ-paket?

Klistra in hela 17-teckensnumret `WNB…YQ` (`WNB`, två bokstäver, tio siffror, `YQ`) i rutan ovan eller på tracking.wanbexpress.com, som använder Google reCAPTCHA och även kan visa det levererande bolagets namn och nummer.

### Vad betyder "Customs declaration completed" hos WanbExpress?

Att en tulldeklaration för ditt paket är klar — det är inte importförtullning än, som visas som `Custom clearance completed`. Peek visar båda raderna som "In transit".

### Vem levererar WanbExpress-paket i Tyskland, Storbritannien, Italien eller USA?

En lokal transportör som WanbExpress spårning kan ange tillsammans med ett andra spårningsnummer. Peeks kod visar iMile i Tyskland, InPost-rader i Storbritannien, Poste Italianes nätverk i Italien och lokala amerikanska transit- och leveransanläggningar; kolla WanbExpress spårning eller fråga säljaren.

### Vem kontaktar jag om ett WanbExpress-paket fastnat eller försvunnit?

Kontakta säljaren eller marknadsplatsen först, eftersom butiken bokade försändelsen hos WanbExpress; för leveransproblem på sista milen kontaktar du den lokala transportören när du väl har dess spårningsnummer.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – namn, WNB-nummerformat, spårningen, dess reCAPTCHA-kontroll och länken som öppnar ett paket, skanningsformuleringar och deras steg, iMiles vidarebefordrade skanningar på ett paket till Tyskland och dess rad för nästa runda, USA-partnerns och andra partners vidarebefordrade förflyttningar, InPosts vidarebefordrade rader på ett paket till Storbritannien och dess kontoinställningsnotis som inte flyttar något, skanningen som nämner Poste Italianes nätverk, tider med UTC-förskjutningar, vad spårningen visar (levererande bolag, dess nummer, leveransfoton, mottagarens adress), vad Peek behåller och utelämnar samt spårningstjänsterna det vänder sig till
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € tull per varuslag upp till 150 € sedan 1 juli 2026, 2 € unionshanteringsavgift sedan 1 november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € per varuslag precis som 3 €-tullen, oavsett värde
:::
