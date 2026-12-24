---
title: CNE Express spåra paket: 3A5V-nummer, status och kontakt
description: Spåra ett paket från CNE Express (递一物流) från Kina: 3A5V…-format, status Arrived at destination och tull, lokala partners, leveranstid och kontakt.
slug: cne-express-spara-paket
published: 2026-12-05
updated: 2026-12-25
---

Spåra ett paket från CNE Express (递一物流, CNE EXPRESS CO LTD, grundat i Shanghai 2003) från Kina genom att klistra in numret med `3A5V` + 9 siffror i fältet ovan eller på [CNE:s engelska spårningssida](https://www.cne.com/en/track). CNE skickar gränsöverskridande beställningar åt säljare på eBay, Walmart, TikTok, Temu och SHEIN och lämnar över slutleveransen till lokala partners som USPS, Royal Mail, DHL, La Poste, Evri, GLS eller DPD — kontrollera `Last mile number` under `Shipment Information` hos CNE, eller låt Peek följa igenkända överlämningar automatiskt.

## Spårningsnummer hos CNE Express: så ser det ut

CNE publicerar inget nummerformat. Den form som Peek känner igen som CNE:s, med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `3A5V482910573` | 3A5V och 9 siffror: ett nummer från CNE Express. |
| `3A5V48291057` | Bara 8 siffror: inte CNE:s form. Peek anger inte CNE och ingen transportörs form passar, så Peek slår upp numret hos spårningstjänster när du har lagt till det. Kontrollera om en siffra saknas. |

Små bokstäver, mellanslag och bindestreck spelar ingen roll i Peek. CNE:s spårningssida tar emot flera nummer samtidigt, åtskilda av mellanslag eller kommatecken.

**Var du hittar det.** I säljarens leveransmejl eller på din beställningssida. Om du inte hittar det, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number), eller guiderna om [Temu-beställningar](guide:temu-orders) och [SHEIN-beställningar](guide:shein-orders).

**Andra nummer.** Under `Shipment Information` kan CNE:s spårningssida även visa säljarens `Order number` och ett `Last mile number`: den levererande transportörens nummer för ditt paket, tillsammans med dess webbplats och telefonnummer.

**CNE:s postpaket.** CNE säljer även China Posts egna tjänster, som International E-packet och China Post Packet. För ett nummer i China Posts format, se [China Post](carrier:china-post).

## Spårningsstatusar hos CNE Express förklarade

CNE:s spårningssida visar en status ovanför varje pakets rader. På engelska, som CNE märker dem:

| CNE:s status | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Shipping` | På väg. | den nyaste radens status |
| `Customs inspection` | Kvarhållet i tullen (扣关 på CNE:s kinesiska sida). | "At customs" |
| `Delivered` | Levererat. | "Delivered" |
| `Invalid address`, `Lost`, `Exception`, `Destroyed` | Fel adress, ett försvunnet eller förstört paket eller ett annat problem. | "Needs attention" |
| `Returned` | Skickat tillbaka till säljaren. | "Returned to sender" |
| `Not delivered` | CNE:s kinesiska sida anger 未发送, "inte skickat": paketet har inte åkt ännu. | den nyaste radens status |

`Time out` och `Unknown` kan också förekomma: då går Peek efter raderna. Varje rad anger en tid, CNE:s text och en plats. De rader som mottagare ser, i den ordning ett paket vanligtvis passerar dem:

| CNE anger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Parcel Infomation Received` | Säljaren skickade paketuppgifterna till CNE (stavningen är CNE:s). CNE har inte paketet än. | "Label created" |
| `Picked Up by Courier` | CNE hämtade paketet hos säljaren i Kina. | "Received by carrier" |
| `Arrived at CNE Facility`, `Inbound scan`, `Shipment Processed`, `Shipment Loaded` | På en CNE-anläggning: inskannat, sorterat, lastat. | "In transit" |
| `Departed CNE Facility`, `Departure Scan`, `Depart From Local Facility` | Lämnade en anläggning. | "In transit" |
| `Arrived Export Airport`, `Released From Export Customs` | På flygplatsen i Kina och sedan genom Fastlandskinas exporttull. Inte tullen i ditt land. | "In transit" |
| `Shipment Departed From Original Country` | Flyget har lämnat Kina. | "In transit" |
| `Arrived At Transit Airport`, `Shipment Depart From Transit Airport` | Ett stopp på vägen. | "In transit" |
| `Arrived at Import Airport`, `Arrived at destination` | Det har landat i ditt land. Sortering och tull återstår: det är inte på ditt lokala utdelningskontor. | "In transit" |
| `The shipment is picked up by customs broker` | Ett tullombud har hämtat paketet för importklarering. | "At customs" |
| `Released From Import Customs`, `Pickup from airport` | Genom importtullen och därefter upphämtat från flygplatsen. | "In transit" |
| `Handled by local carrier` | CNE lämnade över det till transportören som levererar i ditt land. Den transportörens egen mottagningsscanning kommer härnäst. | "In transit" |
| `Arrived At The Delivery Company`, `Your shipment has arrived at sorting center`, `Your shipment is in process at sorting center`, `Parcel Unloaded From Container` | Hos transportören som levererar det, eller på en sorteringscentral före den. | "In transit" |
| `Your shipment has been processed at sorting center and ready for shipping`, `Your shipment has departed from the transit origin`, `Your shipment has arrived at the transit destination` | Sorterat i ditt land och skickat vidare till den levererande transportörens lokala terminal inför utkörningen. Denna "transit" är den sista sträckan, inte ett stopp utomlands. | "In transit" |
| `On Board with Courier` | I budbilen: ute för leverans. | "Out for delivery" |
| `Your shipment delivery attempt failed [Recipient not at home]` | Budet hittade ingen hemma. Leveransen försöks igen. | "Delivery attempted", eller "Needs attention" så länge CNE:s status säger `Exception` |
| `Sorting failed []` | Sorteringen misslyckades. De tomma hakparenteserna är CNE:s. | "Needs attention" |
| `It was returned to customer's address by CNE` | CNE skickade tillbaka det till säljaren, som är dess kund. | "Returned to sender" |

Efter överlämningen visas den levererande transportörens egna rader i CNE:s historik, ofta som en kort etikett följd av en förklaring. Peek läser etiketten, och för texter som det inte känner igen den status CNE ger raden. CNE:s spårningssida skriver ut tider utan tidszon, och alla följer inte samma klocka (se frågorna nedan).

## Vem levererar paket från CNE Express

CNE driver egna linjer till Europa, USA, Kanada, Australien, Brasilien och andra länder och väljer lokala partners utomlands för utdelningen. Partnersidan listar USPS, Royal Mail, Austrian Post, Correos, Poste Italiane, GLS, La Poste, DHL, Evri, DPD och POST Luxembourg bland sina globala logistikpartners.

Peek läser tre av de koder CNE ger sina sista-milen-leverantörer: DHL i Tyskland ([DHL Paket](carrier:dhl)), [Royal Mail](carrier:royal-mail) i Storbritannien och [USPS](carrier:usps) i USA. När CNE anger någon av dem och ger den transportörens eget nummer för paketet visar paketkortet i Peek det (till exempel "Delivery with USPS") tillsammans med numret. Så länge den transportören bara har förhandsbeskedet utan egen skanning står det i stället "Announced to …, not received yet". Utan det numret anger Peek ingen levererande transportör: transportören spårar paketet med sitt eget nummer, inte CNE:s. Andra koder, som US SPX, ger ingen transportör i Peek.

CNE publicerar inga regler om leveransförsök, avier eller ombud: de gäller hos den levererande transportören. Se dess sida, till exempel [Evri](carrier:evri), [La Poste / Colissimo](carrier:la-poste), [Correos](carrier:correos-spain), [Poste Italiane](carrier:poste-italiane), [Austrian Post](carrier:austrian-post) eller [POST Luxembourg](carrier:post-luxembourg), samt [missad leverans](guide:missed-delivery).

**Tull i EU.** Varor som köps online utanför EU beläggs sedan 1 juli 2026 med 3 € i tull per artikel för paket värda upp till 150 €, och sedan 1 november 2026 med en EU-hanteringsavgift på 2 € per artikel oavsett värde. En artikel är varor med samma tulltaxenummer, beskrivning och, där det krävs, ursprung. Inom EU:s momsområde tillkommer även importmoms om den inte togs ut vid köpet via IOSS. CNE meddelade sina säljare den 22 oktober 2026 att bolaget på sina EU-rutter tar ut 2 €-avgiften i förskott från dem från den 26 oktober för varje tulltaxenummer i varje paket, utöver 3 €-tullen som tagits ut på samma sätt sedan juli, och klarerar tullen utifrån de uppgifter säljaren anger. Meddelandet säger inget om moms eller om sådant som den levererande transportören kan kräva av dig. Utanför EU beror avgifterna på ditt land: se [paket i tullen](guide:customs).

**Förseningar.** CNE publicerar ruttstörningar, som strejker eller dåligt väder utomlands, på sin kinesiska nyhetssida (新闻公告).

## CNE Express-paket uppdateras inte, försvunnet eller returnerat

CNE:s kunder är säljarna som bokar frakten: kontakta säljaren eller marknadsplatsen först om ett paket är försenat, försvunnet, skadat eller returnerat.

**Inget ännu.** Hittar CNE:s spårningssida ingenting har CNE ingen registrering av numret än: Peek visar "Waiting for CNE Express" och fortsätter kontrollera. Känner CNE fortfarande inte igen numret efter två dagar och ingen spårningstjänst hittar det heller, meddelar Peek detta och tillägger att det kan dröja flera dagar innan ett paket från utlandet dyker upp. `Not delivered` betyder att paketet inte har skickats än (未发送 på CNE:s kinesiska sida); Peek visar då den nyaste radens status, som "Label created" för `Parcel Infomation Received`. Om inget händer efter några dagar, kontrollera numret med säljaren.

**Ingen uppdatering på flera dagar.** När ett paket som fortfarande är på väg inte har fått någon ny rad på fyra dagar markerar Peek det med dagen för senaste raden ("No tracking update since Mon 12 Oct") och påminner om att paket ofta blir tysta under långa flygningar, i tullen eller över helger; efter tre veckor utan något nytt råder Peek dig att fråga säljaren i stället. Så länge Peek följer paketet på CNE:s spårningssida innehåller notisen länken "Get help from CNE Express" till CNE:s kontaktsida. Ett paket som fortfarande står på "Label created" får varken notisen eller länken: Peek säger "The sender hasn’t handed it to CNE Express yet." Se [varför spårning slutar uppdateras](guide:tracking-not-updating) och [spåra paket från Kina](guide:tracking-from-china).

**I tullen.** `Customs inspection` (扣关, kvarhållet av tullen) eller `The shipment is picked up by customs broker` betyder att tullen har paketet. CNE klarerar det på uppgifterna som säljaren deklarerar, så fråga säljaren först om det stannar där.

**Försvunnet, förstört, fel adress eller returnerat.** Vid `Lost`, `Destroyed` eller `Invalid address`, kontakta säljaren direkt och begär återbetalning eller ett nytt paket: det är säljaren som bokade CNE och som CNE har avtal med. `Returned` eller `It was returned to customer's address by CNE` betyder att paketet gick tillbaka till säljaren: be butiken skicka om det eller återbetala dig. Se [försvunna paket](guide:lost-parcel) och [returnerat till avsändaren](guide:returned-to-sender).

**Levererat men saknas.** På CNE:s spårningssida innehåller en rad med `View POD` leveransbeviset, som ett foto: CNE ber om mottagarens namn eller postnummer för att visa det. Kontrollera var det lämnats, fråga grannar och meddela sedan säljaren. Se [levererat men inte mottaget](guide:delivered-not-received).

## Kundtjänst och kontakt för CNE Express

På [CNE:s kontaktsida](https://www.cne.com/en/about/contact):

- **Servicetelefon**: 400-021-5600, ett kinesiskt servicenummer som CNE kallar National Service Hotline.
- **Huvudkontor i Shanghai**: +86 21-5109 6677, 15/F, Block G, Lane 1777, Hualong Road, Qingpu District, Shanghai.
- **Öppettider**: 08:30 till 18:00, måndag till söndag. CNE anger ingen tidszon; sorteringscentralerna arbetar dygnet runt.
- **Webbformulär**: rådgivningsformuläret på samma sida. Välj `Complaint` som typ och ange telefon, e-post, namn, spårningsnummer och meddelande.

CNE anger ingen e-postadress för kundtjänst; de övriga kontoren runt om i Kina betjänar säljare. Fråga säljaren först när det gäller din beställning: det var säljaren som bokade CNE, inte du.

## Spåra ett CNE Express-paket med Peek

[Peek](/) känner igen CNE Express direkt på ett 3A5V-nummer ("Detected carrier"). En spårningslänk på cne.com med `?no=` lägger in paketet under CNE Express oavsett vilket nummer den innehåller; rymmer länken flera tar Peek det första. Klistra gärna in även andra CNE-nummer: Peek följer mer än 5 500 transportörer. När numrets form passar flera transportörer visar Peek "Checking tracking services…" medan det frågar runt; när det inte passar någon slår Peek upp numret så snart du lagt till det. Anger Peek inte CNE, tryck på "Change" och välj CNE Express under "All carriers" (sökning på CNE eller 递一物流 hittar den också), eller använd "Change carrier" på ett redan tillagt paket.

Peek läser CNE:s egen spårning: status, varje rad med plats, destinationsland och den levererande transportören när CNE anger någon av de tre ovan tillsammans med dess nummer. Det tolkar `Arrived at destination` och CNE:s rad om överlämning till lokal transportör i Pekingtid, räknar ut övriga raders tidszon från platsen eller transportsträckan och visar alla tider i din enhets tidszon. Säljarens ordernummer, den levererande transportörens webbplats och telefonnummer samt CNE:s leveransbevis utelämnas. CNE anger varken beräknat leveransdatum eller vikt.

När CNE namnger den levererande transportören och ger dess nummer frågar Peek även den transportören: någon av de tre ovan, ditt lands post för ett postförsändelsenummer (två bokstäver, nio siffror, två bokstäver) eller den enda transportör som det numrets form pekar på. När den transportören visar en skanning som är minst lika ny som CNE:s senaste följer Peek paketet där och behåller CNE:s historik.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 10:e minut och upp till varannan minut från kl. 06.00 enligt den senaste skanningens klocka (UTC när skanningen inte anger någon tidszon) den dag CNE skannar paketet som ute för leverans, så länge CNE:s egen spårning svarar (via enbart spårningstjänster varje timme, var tredje timme efter en tyst dag och upp till var 15:e minut den dagen); annars varje timme. På leveransdagen kontrollerar Peek mer sällan efter några timmar utan nyheter. När en annan transportör tar över leveransen följer Peek den transportörens takt. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var sjätte timme efter sju dagar utan nyheter vid "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det kan avisera dig om "Every scan", "Important steps" eller "Delivery only". Det kan inte kontakta CNE eller säljaren åt dig.

## Frågor om spårning hos CNE Express

### Är CNE Express (递一物流) pålitligt?

Ja. CNE EXPRESS CO LTD (递一国际物流有限公司), grundat 2003 med huvudkontor i Shanghai, driver sorteringscentraler i Jiaxing och Dongguan som enligt företaget har kunnat hantera mer än 2 miljoner försändelser per dag sedan 2020, och skickar åt säljare på Amazon, eBay, Walmart, TikTok, Temu och SHEIN.

### Vem levererar CNE Express-paket och var finns sista-milen-numret?

CNE lämnar slutleveransen till en lokal post- eller kurirpartner — partnersidan listar USPS, Royal Mail, DHL, La Poste, Correos, Poste Italiane, Austrian Post, GLS, DPD, Evri och POST Luxembourg. Titta under `Shipment Information` på CNE:s spårningssida efter `Last mile number` (Peek följer överlämningar till DHL Tyskland, Royal Mail, USPS och giltig destinationspost automatiskt).

### Vad betyder "Arrived at destination" i CNE Express spårning?

Ditt paket har landat i ditt land, inte på ditt lokala utdelningskontor — sortering och importtull återstår före överlämning till den lokala transportören. CNE loggar denna skanning i Pekingtid medan den lokala transportören kan använda lokal tid, så tidsstämplar kan se ut att vara i fel ordning.

### Hur lång tid tar leverans med CNE Express?

CNE:s tjänstesidor anger rikttider på 3 till 8 arbetsdagar för CNE Priority Express (till USA, Storbritannien, Frankrike och Tyskland) och 5 till 20 arbetsdagar för CNE Standard Express; utgå från leveransuppskattningen som butiken visar.

### Hur kontaktar jag CNE Express om ett paket fastnat eller saknas?

Fråga säljaren först, eftersom säljaren har avtalet med CNE. För att nå CNE direkt, ring den kinesiska servicetelefonen `400-021-5600` eller Shanghaikontoret `+86 21-5109 6677` (08:30 till 18:00, måndag till söndag, ingen tidszon angiven), eller skicka rådgivningsformuläret på [cne.com/en/about/contact](https://www.cne.com/en/about/contact) under `Complaint`.

:::sources
- [CNE: Track your parcel](https://www.cne.com/en/track) – spårning, statusetiketter, rader, Shipment Information, View POD
- [CNE: 运单追踪 (spårning, kinesiska)](https://www.cne.com/track) – 未发送 och 扣关 bakom de engelska etiketterna
- [CNE: Home](https://www.cne.com/en) – 2003, Shanghai, lokala partners utomlands, destinationer, plattformar, servicetelefon
- [CNE: 首页 (startsida, kinesiska)](https://www.cne.com/) – 递一物流, 递一国际物流有限公司
- [CNE: About us](https://www.cne.com/en/about/intro) – sorteringscentraler, kapacitet på över 2 miljoner försändelser per dag sedan 2020, plattformar
- [CNE: Partner](https://www.cne.com/en/about/partner) – globala logistikpartners
- [CNE: Contact us](https://www.cne.com/en/about/contact) – servicetelefon, Shanghaikontoret, öppettider, rådgivningsformulär
- [CNE: Postal Parcel](https://www.cne.com/en/solutions/economyParcel) – China Posts tjänster som säljs via CNE
- [CNE: CNE Priority Express](https://www.cne.com/en/solutions/product/36024) – 3 till 8 arbetsdagar, rutter
- [CNE: CNE Standard Express](https://www.cne.com/en/solutions/product/36025) – 5 till 20 arbetsdagar
- [CNE: 新闻公告 (nyheter och meddelanden)](https://www.cne.com/news/notice) – förseningsmeddelanden per destination
- [CNE: 关于欧盟国家2026年11月税改通知 (meddelande om EU:s skatteändring)](https://www.cne.com/news/article/rDe4ANa6KYOW) – 2 € tas ut i förskott från säljare från 26 oktober utöver 3 €, per paket och tulltaxenummer; tullklarering på säljarens deklaration
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € tull sedan 1 juli 2026, 2 € EU-hanteringsavgift sedan 1 november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € per artikel oavsett värde, vad en artikel är
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerform och länkar, formuleringar och koder (sortering, lokal terminal och misslyckad leverans), sista-milen-leverantörer, klockor, överlämning, vad Peek läser
:::
