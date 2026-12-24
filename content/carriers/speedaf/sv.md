---
title: Spåra Speedaf Express: nummer, statusar och kontakter
description: Spåra paket med Speedaf Express (速达非) från Kina till Nigeria, Kenya, Ghana, Pakistan eller UAE: NG/KE/PK-nummer, pending Tax, 3 försök och kundtjänst.
slug: speedaf-spara-paket
published: 2026-12-04
updated: 2026-12-25
---

Speedaf Express (速达非, grundat 2019 med ZTO bland ursprungsägarna) flyger e-handelspaket från Kina till Afrika, Mellanöstern, Pakistan och delar av Europa samt levererar via egna kurirer (5–10 arbetsdagar rikttid på eParcel). Spåra din fraktsedel med landskod (`NG…`, `KE…`, `PK…`, `AE…`) med versaler på [speedaf.com](https://www.speedaf.com/cn-en/send-parcel), i Speedafs app eller i rutan ovan.

## Spårningsnummer hos Speedaf: så ser det ut

Ett Speedaf-nummer börjar med mottagarlandets landskod: NG för Nigeria, KE för Kenya och så vidare. Två utformningar, med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `NG482910573R` | Landskod, 9 siffror och en bokstav, vanligtvis R, ibland E. |
| `KE482910573649` | Landskod och 12 siffror. |
| `PK482910573649T` | Samma sak med ett T på slutet. |
| `LP48291057364918` | Inte Speedaf: en [Cainiao](carrier:cainiao)-referens från AliExpress. |

Speedafs spårning tar upp till 20 nummer åt gången, ett per rad. Skriv dem med versaler: gemener tolkas som okända. Inget nummer alls? Se [hur du hittar ett spårningsnummer](guide:find-tracking-number) eller [AliExpress-beställningar](guide:aliexpress-orders).

## Vad Speedafs spårningsstatusar betyder

Speedaf skriver sina skanningar på engelska, annars på kinesiska och ibland på ditt lands språk. Anläggningar visas inom parentes, som 【this】, inne i raden. I den ordning ett paket från Kina möter dem:

| Speedaf skriver | Peek visar | Vad det betyder för dig |
| --- | --- | --- |
| `processing, order has been inbounded` | Received by carrier | Speedafs lager i Kina, som nämns före texten, har tagit emot paketet. |
| `processing assembling operation`, `processing, order has been outbounded` | In transit | Samlastat och därefter skickat ut från lagret. |
| `clearance in progress` | In transit | Exportdeklaration i Kina. |
| `Delivery to the airport`, `Cargo flight departured`, `Cargo flight arrived` | In transit | Till flygplatsen, med flyget och sedan landat i ditt land. |
| `Clearance handover`, `Customs clearance in progress` | At customs | Överlämnat från flygplatsen till tullen i ditt land. |
| `pending Tax` | At customs | Tullavgift måste betalas innan tullen släpper paketet (se nedan). |
| `Customs clearance tax paid` | At customs | Avgiften är betald; förtullningen fortsätter. |
| `Customs Clearance Completed` | In transit | Tullen har släppt paketet. |
| `Arrived at DC Warehouse`, `Arrival at Speedaf DC` | In transit | På Speedafs lager eller distributionscentral i ditt land. |
| `Received in` | In transit | Den första Speedaf-anläggningen i ditt land har det. Det är ingen ny upphämtning. |
| `Loaded at`, `Departed for`, `Arrive at Distribution`, `Arrived at Site` | In transit | Rör sig mellan Speedafs centraler och kontoret som levererar till dig. |
| `scanned for delivery` | Out for delivery | En kurir har det ute för leverans. |
| `Issue Parcel Reason【Rescheduled delivery】` | Delivery attempted | Leveransen har flyttats till en annan dag, angiven inom klamrar efteråt. |
| `Issue Parcel Reason【Receiver Rejected Parcel】` | Needs attention | Paketet nekades. |
| `Issue Parcel Reason【Delayed payment of tax by customer】` | At customs | Kuriren återvände eftersom avgiften inte betalats. |
| `Please come to collect with the Pick-Up Code` | Ready for pickup | Det ligger på Speedaf-kontoret som nämns före texten. Hämta med din kod. |
| `Parcel delivered 【Collected】`, `【Parcel delivered】` | Delivered | Levererat eller uthämtat. Raden kan ange utlämningsstället. |
| `Transported to the warehouse，【Return Overdue】` | Needs attention | Det går tillbaka till Speedafs lager. |
| `Warehouse received` | Returned to sender | Det returnerade paketet är tillbaka på Speedafs lager. |

Ett naket `In Transit` kan dölja en spärr: Speedafs bakomliggande kod avser ett paket som hålls kvar för inventering. `Products not for personal use` och `Clearance Exception` betyder att tullen har en fråga eller ett problem; `Long Time Tax No Paid,Email To Sender` att avgiften väntat länge och Speedaf skriver till avsändaren. På kinesiska, leta efter `进行处理，订单已操作入库` ("Received by carrier"), `清关中` ("At customs"), `已做派件扫描` ("Out for delivery") och `包裹【已签收】` ("Delivered").

## Leverans med Speedaf: dörr, serviceställe och försök

Speedaf använder egna sista-milen-kurirer med leverans till dörren och postförskott (COD). Sidan "Look for Service Site" visar serviceställena på karta.

Leveransreglerna kommer från respektive lands villkor för avsändaren och skiljer sig åt. Nigerias och Förenade Arabemiratens villkor täcker Speedafs inrikesleveranser där:

- **Förenade Arabemiraten:** "Every shipment will have 3 free delivery attempts"; ett paket som inte kan levereras går tillbaka till avsändaren.
- **Kenya, Uganda och Pakistan:** paketet går tillbaka till avsändaren om det "cannot be delivered successfully upon a third attempt", eller om du vägrar ta emot det eller vägrar betala avgifterna. Alla tre tillägger att Speedaf levererar till adressen, "but not necessarily to the named receiver in person".
- **Nigeria och Förenade Arabemiraten:** ett paket räknas som oleverbart om du nekar det eller COD-beloppet, om adressen är fel eller ligger utanför Speedafs område, eller om leveransdagen du begär "exceeds Speedaf holding time". Ingen av dem anger den lagringstiden.

Speedaf publicerar ingen hämtningsfrist för sina serviceställen. Missat kuriren? Se [missade leveranser](guide:missed-delivery).

## Tullavgift hos Speedaf: pending Tax

Om tull ska betalas stannar spårningen vid `pending Tax`. För ett paket till Sydafrika visar Speedafs spårningssida då länken "I want to pay taxes" bredvid fraktsedelsnumret, och "Taxes paid" när betalningen är klar.

Om ett SMS eller mejl ber dig betala, jämför först med spårningen på speedaf.com: se [bluff-SMS om leverans](guide:delivery-scam-texts) och [paket fast i tullen](guide:customs).

## Speedaf-paket sent, borta eller levererat men inte mottaget

**Fastnat.** Om spårningen inte rört sig på flera dagar, se [spåra ett paket från Kina](guide:tracking-from-china) och [spårning som inte uppdateras](guide:tracking-not-updating).

**Vem kan reklamera.** Speedafs villkor i Kenya, Uganda och Pakistan säger "The claim is only between the shipper and SPEEDAF"; Nigerias och UAE:s säger "Claims will only be settled with the Shipper." Vid en nätbeställning är butiken avsändare, så be butiken eller marknadsplatsen om återbetalning eller ett nytt paket.

**Meddela butiken snabbt.** Speedafs villkor anger korta tidsfrister:

- **Skada:** skriftligen inom 7 kalenderdagar från leverans i Kenya och Uganda, inom 72 timmar i Nigeria och UAE, inom 48 timmar i Saudiarabien.
- **Levererat men inte mottaget:** bestridet leveransbevis inom 5 kalenderdagar i Nigeria och UAE, 5 arbetsdagar i Pakistan.
- **Förlorat:** i Nigeria och UAE en spårningsanmälan inom 14 kalenderdagar från upphämtning. Utan skanning i över 24 timmar söker Speedaf i 7 arbetsdagar och förklarar sedan paketet förlorat om det inte hittas.

Speedafs spårningssida anger vem som kvitterat paketet: kontrollera det först. Mer i [levererat men inte mottaget](guide:delivered-not-received) och [försvunna paket](guide:lost-parcel).

## Kontaktnummer och kundtjänst hos Speedaf

Läst den 28 oktober 2026 (Egypten och Marocko 8 november, Nigeria och Kina 14 november 2026) listar varje Speedaf-landssida sina kontakter längst ned på sidan (Irlands och Zambias öppnas från landsväljaren: välj landet, sedan English):

| Land | Telefon | E-post | Öppettider |
| --- | --- | --- | --- |
| Nigeria | +234 800 070 7070, +234 708 063 6400, +234 9073064940 (även WhatsApp) | ng.info@speedaf.com, nigeria.info@speedaf.com | Mån–fre 8:00–17:00, lör 8:00–14:00 |
| Ghana | +233 30 824 9100 | gh.info@speedaf.com | Mån–lör 8:30–17:30 |
| Kenya | +254 741 000 666, +254 741 000 888; WhatsApp +254 741000666 | kenya.info@speedaf.com | Mån–fre 8:00–18:00, lör 8:00–14:00 |
| Uganda | +256 709 198 795 | ug.info@speedaf.com | Mån–fre 9:00–17:00, lör 9:00–14:00 |
| Zambia | +260 971269390 | zm.info@speedaf.com | Mån–fre 7:45–17:15, lör 8:00–13:00 |
| Sydafrika | +27 108247184, +27 726393849; WhatsApp +27 664562613 | cs.southafrica@speedaf.com | ej angivet |
| Pakistan | +92 311 118 7654; WhatsApp +92 3450010817 | pk.info@speedaf.com | Mån–sön 9:00–18:00 |
| Förenade Arabemiraten | +971 800 178 | ae.info@speedaf.com | Mån–lör 9:00–18:00 |
| Saudiarabien | ej angivet | sa.info@speedaf.com | ej angivet |
| Irland | +35312633068; WhatsApp +353 834281088 | info_customerserviceie@speedaf.com | Mån–fre 8:30–17:30 |
| Egypten | +20 15818, +20 1050383370 | eg.info@speedaf.com | Lör–tor 9:00–18:00 |
| Marocko | +212 522 100 888 | ma.info@speedaf.com | Mån–fre 9:00–18:00 |
| Kina | +86 400 888 0975 | info@speedaf.com | Mån–fre 9:30–18:30 |

Speedafs Help Center lägger till en telefonlinje för övriga länder på listan: Kazakstan +7 778 371 9358, Mauritius 4687316, Maldiverna +960 7678788, Schweiz +41 798559737 (WhatsApp +41 786030610, ch.info@speedaf.com, mån–fre 8:00–18:30), Serbien +41 798559737, Montenegro +382 60021040, Albanien +355 45620111. Varje sajt har också formuläret "Customer Support".

## Spåra ett Speedaf-paket med Peek

[Peek](/) känner igen ett Speedaf-nummer på formen när det börjar med NG, GH, KE, UG, RW, ZM, ZA, EG, MA, SA, AE, PK, KZ, MU, RE, MV eller TR, följt av 9 siffror och R eller E, eller med en av dessa koder, CV eller IE, följt av 12 siffror och ett T. Med 12 siffror utan T räcker formen inte ensam: Peek frågar Speedaf, och du ser "Checking tracking services…", sedan "Speedaf has this parcel." om Speedaf känner till numret. Peek känner ingen nummerform för Schweiz, Albanien, Montenegro eller Serbien: för dem, och för nummer som inte passar någon av formerna, välj "Speedaf" via "Change". En speedaf.com-spårningslänk med `tradeNo=` läses som Speedaf oavsett vilket nummer den innehåller. Peek skickar numret med versaler, så gemener går bra.

Peek läser Speedafs egen spårning: status, historik, mottagarland och leveranstid. Varje skanning bär sin anläggnings klocka, Kinas på lagren och sedan ditt lands, och Peek visar den i din enhets tidszon; på peektracker.com och i iPhone- och Android-apparna slutar historiken med "Times are in your time zone:" och zonens namn. Speedaf nämner sina anläggningar bara inne i textraderna, så det finns ingen karta; Peek visar oftast ingen beräknad leveransdag: när Speedaf flyttar leveransen till en annan dag står den nya dagen på den skanningens rad. Om Speedaf känner till numret men inte visar skanningar, som hos vissa äldre paket, visar Peek "Waiting for Speedaf" och fortsätter kontrollera; för ett 12-siffrigt nummer som inte lagts under Speedaf frågar paketets sida "Do you know who delivers it?" tills en transportör känner till det. Om Speedaf två dagar senare fortfarande inte känner till numret på ett paket under Speedaf och inget annat har svarat, meddelar Peek detta och tillägger att det kan dröja flera dagar innan ett paket från utlandet dyker upp. På ett Peek-konto kontrolleras numret därefter på nytt bara 3 och 7 dagar efter att det lades till, och efter 14 dagar kontrolleras det inte längre, såvida inte paketet uppdateras manuellt eller dess länk öppnas.

Namnet på den som kvitterade paketet finns kvar för dig i leveransskanningen; en delad länk döljer det och visar den skanningen som `Delivered`. Peek utelämnar också leveransbeviset, länken för tullbetalning och antalet kollin, och följer bara numret du lade till, inte övriga kollin på en fraktsedel. Speedaf levererar självt, så det finns ingen andra transportör.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 10:e minut och upp till varannan minut från kl. 06:00 lokal tid den dag Speedaf skannar paketet som ute för leverans, medan Speedafs egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars varje timme. På leveransdagen kontrollerar Peek mer sällan efter några timmar utan nyheter. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter på "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det kan avisera dig vid varje skanning, bara viktiga steg eller "Delivery only". Det kan inte betala tull, boka om en leverans eller kontakta Speedaf eller butiken åt dig.

## Frågor om spårning av Speedaf

### Är Speedaf Express pålitligt?

Ja. Speedaf är ett logistikföretag grundat 2019, med ZTO bland ursprungsägarna, som driver egen spårning på speedaf.com och sista-milen-kurirer i Afrika, Mellanöstern, Pakistan och utvalda europeiska marknader.

### Vilka länder levererar Speedaf till, och hur lång tid tar det?

Speedaf anger Egypten, Sydafrika, Marocko, Förenade Arabemiraten, Ghana, Nigeria, Kenya, Uganda, Saudiarabien, Pakistan, Kazakstan, Mauritius, Maldiverna, Schweiz, Montenegro, Albanien, Irland, Serbien och Zambia utöver Kina. Dess tjänst eParcel uppger 5–10 arbetsdagars rikttid från Kina (ej garanterat).

### Vad betyder "pending Tax" i Speedafs spårning?

Tull eller skatt ska betalas innan tullen i ditt land släpper paketet (för Sydafrika lägger speedaf.com till länken "I want to pay taxes"). Efter betalning följer `Customs clearance tax paid` och `Customs Clearance Completed`.

### Hur många leveransförsök gör Speedaf?

I Förenade Arabemiraten anger Speedafs villkor 3 kostnadsfria leveransförsök, och i Kenya, Uganda och Pakistan returneras paketet till avsändaren om ett tredje försök misslyckas eller om du vägrar leverans eller avgifter.

### Hur kontaktar jag Speedafs kundtjänst i Nigeria, Kenya, Ghana, Pakistan eller UAE?

Använd ditt lands lokala telefonlinje eller e-post ur tabellen ovan — t.ex. Nigeria `+234 800 070 7070`, Kenya `+254 741 000 666`, Ghana `+233 30 824 9100`, Pakistan `+92 311 118 7654` eller UAE `+971 800 178`. Reklamationer regleras bara med avsändaren, så kontakta även butiken snabbt.

:::sources
- [Speedaf: Enterprise Introduction](https://www.speedaf.com/ng-en/business/about-us) – grundat 2019, ZTO
- [Speedaf: Select your location and language](https://www.speedaf.com/cn-en/user-opt/locale-select) – länder; Irlands och Zambias kontakter (välj landet, sedan English); Kinas kontakter (läst 14 november 2026)
- [Speedaf: Speedaf eParcel](https://www.speedaf.com/ke-en/product/intl-straight-small) – paket från Kina för nätbutiker, 5-10 arbetsdagar
- [Speedaf: Warehouse & Fulfillment](https://www.speedaf.com/ke-en/product/warehouse-promise) – egna sista-milen-kurirer, COD
- [Speedaf: Last-mile delivery](https://www.speedaf.com/ke-en/product/warehouse-delivery) – COD, dörr-till-dörr
- [Speedaf: Help Center](https://www.speedaf.com/ng-en/help) – leveranstid; spårning på webbplatsen eller i kundappen, telefonlinjer per land (läst 14 november 2026)
- [Speedaf: Track](https://www.speedaf.com/ng-en/send-parcel) – upp till 20 nummer; tullänk för Sydafrika
- [Speedaf: Look for Service Site](https://www.speedaf.com/ke-en/location-map) – karta över serviceställen
- [Speedaf: Customer Support](https://www.speedaf.com/ng-en/service/support) – kontaktformulär
- [Speedaf Nigeria: Home](https://www.speedaf.com/ng-en) – telefoner, e-post, öppettider, WhatsApp (läst 14 november 2026)
- [Speedaf Ghana: Home](https://www.speedaf.com/gh-en) – telefon, e-post, öppettider
- [Speedaf Kenya: Home](https://www.speedaf.com/ke-en) – telefoner, e-post, öppettider, WhatsApp
- [Speedaf Uganda: Home](https://www.speedaf.com/ug-en) – telefon, e-post, öppettider
- [Speedaf South Africa: Home](https://www.speedaf.com/za-en) – telefoner, e-post, WhatsApp
- [Speedaf Pakistan: Home](https://www.speedaf.com/pk-en) – telefon, e-post, öppettider, WhatsApp
- [Speedaf UAE: Home](https://www.speedaf.com/ae-en) – telefon, e-post, öppettider
- [Speedaf Saudi Arabia: Home](https://www.speedaf.com/sa-en) – e-post
- [Speedaf Egypt: Home](https://www.speedaf.com/eg-en) – telefoner, e-post, öppettider (läst 8 november 2026)
- [Speedaf Morocco: Home](https://www.speedaf.com/ma-en) – telefon, e-post, öppettider (läst 8 november 2026)
- [Speedaf Kenya: Terms and Conditions](https://www.speedaf.com/ke-en/service-rule) – försök, vägran, mottagare, reklamationer, leveranstider
- [Speedaf Uganda: Terms and Conditions](https://www.speedaf.com/ug-en/service-rule) – samma för Uganda
- [Speedaf Pakistan: Terms and Conditions](https://www.speedaf.com/pk-en/service-rule) – försök, mottagare, reklamationer, bestridd leverans
- [Speedaf UAE: Terms & Conditions](https://www.speedaf.com/ae-en/service-rule) – inrikesleverans: försök, olevererbara paket, reklamationsfrister, reklamationer via avsändaren
- [Speedaf Nigeria: Service Agreement](https://www.speedaf.com/ng-en/service-rule) – inrikesleverans: olevererbara paket, reklamationsfrister, reklamationer via avsändaren
- [Speedaf Saudi Arabia: Express Shipping Terms](https://www.speedaf.com/sa-en/service-rule) – skada inom 48 timmar
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nätverk, nummerformer (RE, RW och TR kontrollerade 8 november 2026), skanningsformuleringar och betydelser, vad Speedafs sida och Peek visar
:::
