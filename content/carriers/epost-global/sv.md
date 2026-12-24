---
title: Spåra ePost Global-paket: EPG-nummer och vem som levererar
description: Spåra ett ePost Global-paket (PPX Track / RRD): EPG-format på 10–15 siffror, "Data Received" och "In transit to"-överlämningar, EU-tull och leveranspartner.
slug: epost-global-spara-paket
published: 2026-12-04
updated: 2026-12-25
---

Spåra ett paket från ePost Global (även känt som PPX Track, RR Donnelley eller RRD International Logistics) genom att klistra in dess `EPG`-nummer (`EPG` följt av 10 till 15 siffror) i fältet ovan eller på epgtrack.com. I de spårningshistoriker som Peeks kod känner till skannar ett av företagets amerikanska sorteringscenter in paketet, och därefter lämnar ePost Global över det till en lokal post- eller budpartner som anges på raden `In transit to … tracking #: …` — när Peek känner till partnern följer det överlämningen automatiskt.

## Spårningsnummer för ePost Global: hur det ser ut

Peek känner till ett format för ePost Global: EPG och 10 till 15 siffror. Med påhittade siffror:

| Nummer (påhittat) | Vad det är |
| --- | --- |
| `EPG482910573649182` | EPG och 15 siffror: ett ePost Global-nummer. |
| `EPG4829105736` | EPG och 10 siffror: också ePost Globals, det kortaste Peek tar emot. |
| `EPG482910573` | Bara nio siffror: inte ePost Globals format. Tre bokstäver och nio siffror passar [Purolator](carrier:purolator) och andra transportörer, däribland TNT Australia, så Peek frågar Purolator och TNT Australia vem av dem som känner till numret. Väljer du ePost Global för det säger Peek att den "doesn’t issue numbers like this one". Kontrollera om en siffra saknas. |
| `EPG4829105736491827` | 16 siffror, en för mycket: Peek känner inte igen någon transportör. Kontrollera om det finns en extra siffra. |
| `LZ482910576US` | Två bokstäver, nio siffror och US: ett amerikanskt postförsändelsenummer. Peek anger [USPS](carrier:usps) för de flesta som börjar på C, E, L eller R. För att även se ePost Globals egna rader lägger du till EPG-numret. |

Mellanslag, bindestreck och gemener spelar ingen roll när du klistrar in ett nummer i Peek.

**Var du hittar det.** I butikens leveransmejl eller på din ordersida. Hittar du det inte, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number) och [format för spårningsnummer](guide:tracking-number-formats).

## Spårningsstatusar hos ePost Global förklarade

ePost Globals spårning visar varje rad med tidpunkt, formulering och oftast en plats. Dess egna rader, i den ordning ett paket möter dem:

| ePost Global skriver | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Data Received` | Butiken har skickat paketets uppgifter till ePost Global. ePost Global har inte paketet än. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Läggs till en minut efter uppgifterna varje gång: en del av etiketten, inte ett tecken på att paketet rör sig. | "Label created" |
| `Parcel Received and Processing` | Ett av ePost Globals sorteringscenter har paketet. Raden anger centrets stad och delstat. | "Received by carrier" |
| `Parcel Shipped` | Paketet har lämnat sorteringscentret. | "In transit" |
| `In transit to … tracking #: …` | Överlämnat till partnern som fraktar det vidare, en minut efter avsändning. Raden anger partnerns tjänst och ger partnerns eget nummer för paketet. Det kan också stå `In transit via …` eller `tracking#:`. | "In transit" |
| `In transit` | Samma överlämning, utan tjänsten eller numret. | "In transit" |

**Partnerns rader.** Efter överlämningen skickar ePost Globals spårning vidare partnerns egna rader. De som Peeks kod känner till:

| Efter överlämningen | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Partnern OSM Worldwide har uppgifterna om paketet. | ingen ändring |
| `Arrived at OSM facility`, `Departed OSM facility` | Vid en anläggning hos OSM Worldwide och sedan på väg därifrån. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | OSM Worldwides egen leveranspartner har paketet. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | Partnern [ECMS Express](carrier:ecms-express) har paketet i sitt exportlager. | "In transit" |
| `Customer Information Manifested` | DAI Post, partnern för Nya Zeeland, har paketets uppgifter. | ingen ändring |
| `Checked in at origin hub` | Vid DAI Posts nav i USA. | "In transit" |
| `Airline Delay` | Flyget är försenat: en försening, inget fel på paketet. | "In transit" |
| `Collected from the airline for processing` | Avlastat från flyget i mottagarlandet. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL, via Spring, har paketet och har registrerat det för transport. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | PostNL, via Spring, har lagt till det i en flygförsändelse. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | La Postes meddelanden för ett paket som PostNL fraktar till Frankrike: det är fortfarande på väg dit. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | GLS europeiska nätverk: paketet har lämnat sitt nav och sedan nått ett paketcenter i ditt land. | "In transit" |
| `The parcel is expected to be delivered during the day.` | GLS europeiska nätverk: paketet är ute med föraren i dag. | "Out for delivery" |
| `The parcel has been delivered.` | GLS europeiska nätverk: levererat. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | För ett paket som [Royal Mail](carrier:royal-mail) levererar, dess partner i Storbritannien: på väg till Storbritannien, på depå före och efter tullen, sedan vidare till utdelningskontoret. | "In transit" |
| `Arrived in customs` | Samma partner: hos brittisk tull, i samma minut som depån skannar in paketet. | "At customs" |
| `Ready for Collection` | Samma partner: paketet väntar på dig hos ett ombud. | "Ready for pickup" |

En partners mottagning efter `Parcel Shipped` räknas som under transport, inte som en ny start. Andra partnerrader, såsom en leverans, läser Peek utifrån ordalydelsen med samma regler som för alla transportörer. En rad som Peek inte känner igen visas ordagrant och räknas som "In transit", om paketet inte redan är ute för leverans eller längre fram: då förblir statusen oförändrad.

## Vem som levererar paket från ePost Global

ePost Global uppger att dess samarbeten med post- och slutleveranstransportörer sträcker sig över sex kontinenter. I de historiker Peeks kod känner till finns bland partnerna OSM Worldwide, DAI Post för Nya Zeeland, ECMS Express, GLS europeiska nätverk, Royal Mail i Storbritannien och [PostNL](carrier:postnl) via Spring, där [La Poste](carrier:la-poste) tar över i Frankrike efter PostNL. När ePost Global inte anger någon partner men ger ett postförsändelsenummer (två bokstäver, nio siffror, två bokstäver) frågar Peek posten i mottagarlandet, som [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) eller [Australia Post](carrier:australia-post): se nedan.

**Leveransförsök och upphämtning.** Antalet försök och var ett missat paket väntar följer partnerns regler: fråga partnern med dess nummer. Se [missad leverans](guide:missed-delivery) och [ej uthämtade paket](guide:uncollected-parcel).

**Tull i EU.** Varor köpta online från utanför EU har en tullavgift på 3 euro per varupost på paket värda upp till 150 euro sedan 1 juli 2026, och en unionshanteringsavgift på 2 euro per varupost, oavsett värde, sedan 1 november 2026. En varupost är de varor som delar tullklassificering, beskrivning och, där det krävs, ursprung. Inom EU:s momsområde tillkommer även importmoms om den inte togs ut vid köpet via IOSS. ePost Global uppger att både DDP- och DDU-försändelser omfattas av tull och avgift: vid DDP betalar avsändaren avgifterna innan paketet anländer, så du betalar inget vid leverans; vid DDU betalar du dem vid leverans. Tyskland tar inte längre emot DDU-försändelser, och ePost stängde av DDU-ruttning dit den 26 oktober. I övriga länder beror vad du ska betala på ditt land. Se [paket som hålls i tullen](guide:customs).

## ePost Global-paket uppdateras inte, är försvunnet eller returnerat

**Inget ännu.** När ePost Globals spårning inte har någon uppdatering för numret visar Peek "Waiting for ePost Global" och fortsätter kontrollera. Kontrollera numret: EPG och 10 till 15 siffror. Om ePost Global fortfarande inte känner igen numret efter två dagar och ingen spårningstjänst hittar det heller, meddelar Peek detta och tillägger att det kan dröja flera dagar innan ett paket från utlandet dyker upp. Om inget dyker upp efter några dagar, fråga butiken om paketet verkligen skickades.

**Inget nytt efter överlämningen.** Partnern har paketet och dess egen spårning kan ligga före ePost Globals. Peek följer paketet där när det kan (se nedan). Annars hittar du partnerns namn och nummer på överlämningsraden.

**Ingen uppdatering på flera dagar.** Efter fyra dagar utan ny rad markerar Peek paketet med dagen för den senaste raden ("No tracking update since Mon 12 Oct"), noterar att paket ofta är tysta under långa flygningar, i tullen eller över en helg (efter tre veckor utan nytt råder det att fråga säljaren i stället) och lägger till en "Get help from ePost Global"-länk, eller partnerns egen när Peek väl följer paketet hos en partner vars hjälpsida det känner till. En försändelse som fortfarande står på "Label created" får varken anteckningen eller länken: Peek skriver "The sender hasn’t handed it to ePost Global yet." Se [varför spårningen slutar uppdateras](guide:tracking-not-updating).

**Levererat, men inget kom.** Fråga partnern, sedan butiken. Se [levererat men inte mottaget](guide:delivered-not-received).

**Försvunnet eller returnerat.** Fråga butiken eller marknadsplatsen om återbetalning eller ett nytt paket. Se [försvunna paket](guide:lost-parcel) och [returnerat till avsändaren](guide:returned-to-sender).

## Kundtjänst och kontakt för ePost Global

På epostglobalshipping.com uppger ePost Global ett avgiftsfritt nummer, +1 866-784-8444, och ett lokalt nummer, +1 310-784-8485, utan öppettider och utan supportmejl. Dess onlineassistent, ePost Assist, finns på epostassist.epgtrack.com, och sidan för supportkontakt har ett formulär. För ett paket som har slutat röra sig länkar Peek till ePost Globals kontaktsida som "Get help from ePost Global".

För en beställning från en butik, fråga butiken först: den bokade leveransen. När en partner väl har paketet frågar du partnern om själva leveransen.

## Spåra ett ePost Global-paket med Peek

[Peek](/) anger ePost Global direkt från EPG och 10 till 15 siffror ("Detected carrier") och frågar ePost Globals spårning enbart med det numret: varken postnummer eller konto behövs. En spårningslänk från ePost Globals spårning eller från PPX Track fungerar också: Peek hämtar numret från den, det första om länken innehåller flera. Har du bara partnerns nummer, klistra in det ändå: Peek följer mer än 5 500 transportörer.

Peek visar statusen, varje rad med sin plats, mottagarlandet samt partnern och dess nummer när ePost Global anger dem. Det utelämnar spårningens förloppsindikator, postnummer och flygfraktsedelsnummer. ePost Globals spårning anger inget förväntat leveransdatum, ingen vikt och inget leveransbevis, så Peek visar inget heller. Länken på paketets sida, "Open the ePost Global website", öppnar numret i ePost Globals spårning.

Spårningen visar tider utan tidszon. Peek tolkar `Parcel Received and Processing` och `Parcel Shipped` enligt delstatens lokala tid för sorteringscentret, när hela delstaten håller samma tid, GLS rader enligt centraleuropeisk tid och Royal Mails enligt brittisk tid, samt övriga rader enligt klockan för deras plats eller för den sträcka paketet befann sig på. Varje tid visas i din enhets tidszon; på peektracker.com och i iPhone- och Android-apparna avslutas historiken med "Times are in your time zone:" och zonens namn.

När ePost Global anger en partner som Peek känner till säger paketkortet det ("Delivery with PostNL", till exempel, eller "Announced to PostNL, not received yet" medan den partnern bara har föraviseringen om paketet utan egen skanning) och visar partnerns nummer efter EPG-numret om ePost Global ger ett. Peek frågar då även den partnern: under dess nummer, eller under EPG-numret om ePost Global inte anger något. Utan angiven partner frågar Peek mottagarlandets post för ett postförsändelsenummer, som ovan, och för ett annat nummer den enda transportör dess format pekar på. Peek frågar bara transportörer vars egen spårning det läser. Så snart den transportören visar en skanning som är minst lika ny som ePost Globals senaste följer Peek paketet där och behåller ePost Globals historik. Annars stannar Peek hos ePost Globals spårning och dess kopior av partnerns rader. Det gäller även paket som levereras av GLS europeiska nätverk: ePost Global anger inte vilket nationellt GLS-bolag som levererar det.

Medan du har paketet öppet, eller på dess leveransdag med aviseringar på, kontrollerar Peek upp till var 10:e minut och upp till varannan minut från kl. 06.00 lokal tid den dag paketet går ut för leverans, så länge ePost Globals egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars varje timme. På leveransdagen kontrollerar Peek mer sällan efter några timmar utan nyheter. När en annan transportör tar över leveransen följer Peek den transportörens takt. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter på "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det kan avisera dig om "Every scan", "Important steps" eller "Delivery only". Peek kan inte kontakta ePost Global eller butiken åt dig.

## Frågor om ePost Global-spårning

### Vad är PPX Track (RRD) och hur ser ett EPG-nummer ut?

PPX Track (och RR Donnelley / RRD International Logistics) är andra namn som Peeks katalog kopplar till ePost Global. Dess spårningsnummer är `EPG` följt av 10 till 15 siffror, och Peek tar även emot spårningslänkar från epgtrack.com eller PPX Track.

### Vad betyder "In transit to" i ePost Global-spårning?

`In transit to … tracking #: …` (eller `In transit via …`) visas direkt efter `Parcel Shipped` och markerar överlämningen från ePost Globals amerikanska sorteringscenter till partnern som fraktar ditt paket vidare, tillsammans med partnerns eget spårningsnummer.

### Varför sitter min ePost Global-spårning fast på "Data Received"?

`Data Received` (och `Shipment in Transit to the ePost Global Processing Center` en minut senare) betyder bara att butiken har skickat över orderuppgifterna. ePost Global har inte paketet fysiskt förrän `Parcel Received and Processing` — fråga butiken när den skickade försändelsen.

### Vem levererar ePost Global-paket i mitt land?

Den lokala partnern som anges på ePost Globals överlämningsrad: i de historiker Peeks kod känner till finns OSM Worldwide, DAI Post (Nya Zeeland), ECMS Express, GLS europeiska nätverk, Royal Mail (Storbritannien), PostNL via Spring och La Poste (Frankrike), plus mottagarländernas nationella posttjänster för internationella postförsändelsenummer.

### Hur kontaktar jag ePost Global?

Fråga butiken först: den bokade leveransen. ePost Global anger två telefonnummer, +1 866-784-8444 och +1 310-784-8485, men ingen supportmejl, och för ett paket som har slutat röra sig öppnar Peeks länk "Get help from ePost Global" ePost Globals kontaktsida för support.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – tullavgift 3 euro per varupost upp till 150 euro sedan 1 juli 2026, unionshanteringsavgift 2 euro sedan 1 november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 euro per varupost oavsett värde, vad en varupost är
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – namn, EPG-formatet, spårningslänkar, spårningen, formuleringar och steg, partners rader, klockor, partnern och dess nummer, mottagarland, vad som utelämnas, hjälpsida
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformat för Purolator och USPS, överlämning till partnern eller posten i ditt land
:::
