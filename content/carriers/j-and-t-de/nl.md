---
title: J&T Express Germany volgen: JTDE-nummers en statussen
description: Volg een J&T Express-pakket in Duitsland: hoe een JTDE-nummer eruitziet, wat elke status betekent en wat je doet bij vertraging of vermissing.
slug: jt-express-germany-pakket-volgen
published: 2026-11-29
updated: 2026-11-29
---

J&T Express Germany (J&T Express Germany GmbH, Frankfurt am Main) is het Duitse netwerk van de pakketgroep J&T Express: het bezorgt pakketten in Duitsland. Als een winkel je bestelling met J&T heeft verzonden, begint het trackingnummer met `JTDE`: plak het in het vak hierboven of zoek het op in [de eigen tracker van J&T op jtexpress.de](https://www.jtexpress.de/tracking). De winkel die je bestelling verstuurde, heeft het nummer in de verzendmail of op je bestelpagina.

## J&T Express Germany trackingnummer: hoe het eruitziet

De FAQ van J&T zegt dat de trackingnummers met JTDE beginnen. Peek kent er maar één vorm voor: `JTDE` gevolgd door 12 cijfers, 16 tekens in totaal. Met verzonnen cijfers:

| Nummer (verzonnen) | Wat het is |
| --- | --- |
| `JTDE000000000005` | `JTDE` en 12 cijfers: een J&T Express Germany-pakket. Peek noemt J&T Express Germany direct. |
| `JTDE00000000000` | Eén cijfer te kort: niet de vorm van J&T Express Germany, en Peek herkent geen vervoerder. Controleer of er een cijfer ontbreekt. |

Als een nummer één cijfer te weinig of te veel na `JTDE` heeft en geen enkele vervoerder erop antwoordt, zegt de pakketpagina op peektracker.com dat ("This starts like a J&T Express Germany tracking number but is one character short, so it may be mistyped." of "… but has one character too many, so it may be mistyped.") en vraagt je het te vergelijken met je verzendbericht.

**Waar je het vindt.** J&T zegt dat de afzender het je geeft en dat het op de bestelpagina van de winkel staat, in de orderbevestiging, in een verzendmail of sms, in e-mails die de bezorging aankondigen of bevestigen en op het pakketlabel. Kun je het niet vinden, dan verwijst J&T je naar de afzender of de klantenservice van het winkelplatform. Zie ook [hoe vind je een trackingnummer](guide:find-tracking-number).

De tracker van J&T accepteert tot 10 nummers per zoekopdracht, gescheiden door spaties of komma's.

**Nummers die erop lijken.** De netwerken van J&T in andere landen hebben hun eigen trackers en nummers: `JTUK` met 12 cijfers is [J&T Express UK](carrier:j-and-t-uk), `JTAU` met 12 cijfers [J&T Express Australia](carrier:j-and-t-au), `JTE` met 12 cijfers [J&T Express Middle East](carrier:j-and-t-middle-east), en `JT` met 13 cijfers wordt door J&T gebruikt in Zuidoost-Azië en China ([J&T Express China](carrier:j-and-t-cn)). Alleen `JTDE` hoort bij het Duitse netwerk. Als de tracker van J&T antwoordt met `Keine Abfrageergebnisse` (`No tracking records yet` in het Engels), of Peek blijft "Waiting for J&T Express Germany" tonen, vergelijk het nummer dan met de mail van de winkel of vraag het de winkel.

## J&T Express Germany trackingstatussen uitgelegd

De tracker van J&T toont elke scan als een tijdstip en één zin, zonder plaats. Hij opent in het Duits; schakel de site in het taalmenu om naar het Engels of Chinees en de scans worden in die taal herladen. Peek vraagt om de Engelse zinnen, dus dit zijn de zinnen die Peek toont in de volgorde waarin een pakket ze krijgt:

| Status van J&T | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `The shipment has been successfully picked up and is being prepared for transportation` | J&T heeft het pakket bij de afzender opgehaald. | "Received by carrier" |
| `The shipment arrives at the distribution center and is prepared for transport to the next destination.` | Aangekomen bij een sorteercentrum van J&T. | "In transit" |
| `The shipment is dispatched from the transit center to the next destination` | Vertrokken uit dat centrum naar de volgende stop. | "In transit" |
| `Your package has been loaded and is on its way to you` | Het ligt in de bestelbus: onderweg voor bezorging. | "Out for delivery" |
| `Delivery failed because the address could not be found` | De chauffeur kon je adres niet vinden. | "Delivery attempted" |
| `Delivery failed, customer refused to accept` | De ontvanger weigerde het pakket aan te nemen. | "Delivery attempted" |
| `Your parcel has been delivered to the pickup point. Please check your email for details` | De chauffeur heeft het pakket bij een afhaalpunt achtergelaten: J&T mailt je de gegevens om het op te halen. | "Ready for pickup" |
| `Your package has been successfully delivered.` | Bezorgd. J&T voegt toe hoe (zie hieronder). | "Delivered" |
| `Returns have begun` | Na een mislukte bezorging gaat het pakket terug naar de afzender. | "Returned to sender" |
| `The shipment has been returned` | De retourzending is afgerond. | "Returned to sender" |

Een zin die niet in deze tabel staat volgt de algemene regels van Peek voor elke vervoerder; een zin die Peek niet herkent verschijnt zoals J&T hem schreef en telt als "In transit", tenzij het pakket al onderweg voor bezorging is of verder: dan blijft de status zoals hij was.

De laadregel kan meerdere keren voorkomen: J&T schrijft die eenmaal per bezorgronde. De bezorgregel gaat verder met het bezorgtype binnen 【】-haakjes en eindigt met een klantenserviceregel. Peek laat die regel weg en behoudt het type zonder haakjes alleen wanneer het een van deze zes is:

- `Left with neighbor`: bij een buur;
- `Front Door Porch`: bij de voordeur;
- `Front Desk Reception`: bij een receptie;
- `Garden Yard`: in de tuin of op het erf;
- `Mailbox`: in de brievenbus;
- `Garage`: in de garage.

Een pakket dat bij een buur is afgegeven leest in Peek dus als `Your package has been successfully delivered. The delivery type is Left with neighbor.`.

**Welke buur?** Op de tracker van J&T staat bij die scan `Zustelldetails anzeigen` (`Click to view delivery details` op de Engelse site). Klik erop en vul de postcode van het bezorgadres in om de naam en het huisnummer van de buur te zien; na vijf foute postcodes moet je wachten voordat je het opnieuw kunt proberen. Peek vraagt alleen met het nummer en toont alleen dat het pakket bij een buur is afgegeven: geen naam en geen adres. Het laat elke naam of elk telefoonnummer in een J&T-regel weg.

## J&T Express Germany bezorging: buren, veilige plekken en foto's

In de geschiedenissen die de code van Peek bevat, laadt de koerier van J&T het pakket voor een bezorgronde en bezorgt het, laat het achter bij een afhaalpunt of meldt waarom de bezorging mislukte. De code van Peek toont geen overdracht aan een andere vervoerder: de tracker van J&T volgt het pakket tot het is bezorgd. De chauffeur aan je deur werkt mogelijk voor een van J&T's franchisepartners: op de website van J&T staat dat het in heel Duitsland partners zoekt wier teams pakketten bezorgen.

**Onderweg voor bezorging.** `Your package has been loaded and is on its way to you` betekent dat je pakket op een bezorgronde is. In die geschiedenissen verschijnt dit uren vóór de bezorging, dezelfde ochtend. De tracker van J&T geeft geen bezorgvenster of verwachte dag, dus Peek kan er ook geen tonen.

**Bezorgvoorkeuren.** De bezorgmelding per e-mail voor je pakket bevat een link naar [de pagina met bezorgvoorkeuren van J&T](https://www.jtexpress.de/delivery-preference). Bevestig je postcode en kies daarna een van de methoden die J&T biedt: getekend door jou, door een buur (je geeft de naam op en of die naast je of op jouw verdieping woont) of bij een receptie, of zonder handtekening achtergelaten bij de voordeur, in de tuin, in de brievenbus of in de garage. J&T zegt dat de chauffeur je keuze volgt, wat tweede bezorgingen en foutbezorgingen voorkomt, en dat wat je invult alleen voor die bezorging wordt gebruikt. Kies je een plek zonder handtekening, dan waarschuwt de pagina dat het risico van verlies voor jou is zodra het pakket daar is neergelegd. Als de status van het pakket geen keuze meer toelaat, meldt de pagina dat.

**Bezorgfoto.** De privacyverklaring voor afleverbewijs van J&T zegt dat de chauffeur het pakket fotografeert wanneer het aan jou wordt overhandigd of op een afgesproken plek wordt achtergelaten, met alleen het pakket en het benodigde deel van de plek in beeld; iedereen die per ongeluk in beeld komt wordt automatisch onherkenbaar gemaakt. J&T verwijdert de foto in de regel zes maanden na bezorging, mag die bewaren tot een binnen die termijn ingediende klacht is afgehandeld en mag die aan de afzender tonen om een klacht op te lossen.

**Geweigerd of niet gevonden.** Na `Delivery failed, customer refused to accept` laadde de koerier het pakket in de geschiedenissen in Peek's code de volgende ochtend opnieuw voor een ronde. Controleer na `Delivery failed because the address could not be found` het adres op je bestelling. Ontbreekt er iets, zoals een appartementnummer of de naam op je bel, meld dit dan direct aan de winkel: die heeft de bezorging met jouw opgegeven adres geboekt. De FAQ van J&T zegt ook direct contact op te nemen met de afzender of het winkelplatform: zodra een pakket is verzonden hangt het van de locatie en de regels van de afzender af of het adres nog te wijzigen is. Na een mislukte bezorging kan `Returns have begun` volgen. Zie [hoe wijzig je een bezorgadres](guide:change-delivery-address) en [gemiste bezorgingen](guide:missed-delivery).

**Pogingen en afhalen.** De website van J&T vermeldt geen aantal bezorgpogingen, geen bewaartermijn en geen bezorgtijden, en noemt geen pakketshops, kluisjes of depots waar je een pakket kunt ophalen. Eén regel van J&T Express Germany die de code van Peek kent zegt wel dat het pakket bij een afhaalpunt is afgegeven, met de gegevens in een e-mail van J&T. Vraag het de winkel of kijk in je bezorgberichten.

## J&T Express-pakket te laat, vermist of geretourneerd

De winkel koos J&T, dus voor een online bestelling is de winkel je eerste aanspreekpunt. Volgens Duits recht draagt bij een consumentenkoop bij een bedrijf de verkoper het risico van verlies of schade onderweg, tenzij je de vervoerder zelf hebt ingeschakeld zonder dat de verkoper die vervoerder vooraf had genoemd.

**Geen beweging.** J&T publiceert geen levertijden voor ontvangers. Een pakket met "Received by carrier" of "In transit" zonder nieuwe regel gedurende vier dagen krijgt in Peek een melding met de dag van de laatste regel ("No tracking update since Mon 12 Oct") en een link "Get help from J&T Express Germany". Beweegt er daarna niets, vraag het de winkel of bel de hotline van J&T met je nummer. Meer over [tracking die niet bijwerkt](guide:tracking-not-updating).

**Nog geen tracking.** Een nummer dat de tracker van J&T nog niet kent verschijnt als "Waiting for J&T Express Germany". Winkels maken het nummer vaak aan voordat ze het pakket overdragen. Als J&T het nummer twee dagen later nog steeds niet kent en niets anders erop heeft geantwoord, meldt Peek dat, met de toevoeging dat een pakket uit het buitenland er dagen over kan doen om te verschijnen. In een Peek-account wordt het nummer daarna alleen nog 3 en 7 dagen na het toevoegen opnieuw gecontroleerd, en na 14 dagen niet meer, tenzij het pakket wordt ververst of de link ervan wordt geopend. Controleer het nummer bij de winkel en vraag of het pakket echt is verzonden.

**Bezorgd maar niet ontvangen.** Lees de bezorgregel in Peek: staat er een plek zoals `Mailbox` of `Garage`, kijk daar; staat er `Left with neighbor`, vraag je buren of zoek de buur op in de tracker van J&T (zie hierboven). De FAQ van J&T vraagt ook te controleren of familie, buren of gebouwpersoneel het pakket hebben aangenomen. Nog steeds spoorloos? Meld het bij de hotline van J&T en vraag de winkel om terugbetaling of een nieuw pakket met je trackingnummer. Zie ook [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Vermist, beschadigd of geretourneerd.** Vraag de winkel met je trackingnummer om terugbetaling of vervanging. De FAQ van J&T geeft geen schadeformulier, termijn of vergoeding voor ontvangers; het Duitse recht stelt de termijnen vast. Volgens § 438 van het Handelsgesetzbuch (HGB) meld je zichtbare schade uiterlijk bij bezorging (het tegen de chauffeur zeggen volstaat) en verborgen schade binnen zeven dagen na bezorging in tekstvorm, zoals een e-mail aan J&T; tijdig verzenden volstaat om de termijn te halen. Kom je er met J&T niet uit over een vermist of beschadigd pakket, dan kun je terecht bij de postale geschillencommissie van de Bundesnetzagentur (Schlichtungsstelle Post), die kosteloos werkt, zowel ontvangers als afzenders hoort en vraagt om aanmelding via het online formulier. Pakketten van grote webwinkels reizen echter vaak onder bijzondere voorwaarden die arbitrage uitsluiten; dan kun je nog altijd bij de consumentendienst voor postzaken van de Bundesnetzagentur (Verbraucherservice Post) terecht. Zie [vermiste pakketten](guide:lost-parcel), [beschadigde pakketten](guide:damaged-parcel) en [retour naar afzender](guide:returned-to-sender).

## J&T Express Germany klantenservice en contact

De kanalen van J&T Express Germany zoals gelezen op [de contactpagina](https://www.jtexpress.de/get-help) op 14 november 2026:

- **Telefoon:** +49 6931090650 (069 31090650 binnen Duitsland), maandag tot en met vrijdag 8:00 tot 20:00, gesloten op feestdagen.
- **E-mail:** de-jtservice@jtexpress.de.
- **Livechat:** "Start Chat" op de Engelse contact- en FAQ-pagina's zoals gelezen op 3 november 2026 (op 14 november zeggen de Duitse pagina's "Chat starten").
- **Bezorgfoto's en persoonsgegevens:** de-dpo@jtexpress.de (uit de privacyverklaring voor afleverbewijs).
- **Kantoor:** J&T Express Germany GmbH, Am Giener 2, 55268 Nieder-Olm. Het colofon vermeldt het statutaire adres Wiesenhüttenstraße 11, 60329 Frankfurt am Main.

Begin voor een online bestelling toch bij de winkel: die heeft de bezorging bij J&T geboekt. Gebruik bij een marktplaatsbestelling de hulp op de bestelpagina. Bij een pakket dat stilstaat opent de link "Get help from J&T Express Germany" in Peek de contactpagina van J&T.

## J&T Express Germany-pakketten volgen met Peek

[Peek](/) noemt direct J&T Express Germany bij een `JTDE`-nummer ("Detected carrier"), met of zonder spaties en in hoofd- of kleine letters, en vraagt de eigen tracker van J&T alleen met het nummer: geen postcode of account. Een link van www.jtexpress.de/tracking met `?q=` en het nummer werkt ook; staat er een ander soort nummer in, dan leest Peek dat nummer alsof je het los had geplakt. Heb je geen `JTDE`-nummer, plak het dan toch: Peek volgt meer dan 5.500 vervoerders. J&T Express Germany kiezen met "Change" voor een andere vorm helpt niet: Peek zegt dan dat het "doesn’t issue numbers like this one".

Peek toont de status, elke scan op zijn exacte tijdstip en het tijdstip van bezorging. J&T geeft elke scan als een exact moment, dus Peek toont het in de tijdzone van je apparaat; op peektracker.com en in de iPhone- en Android-apps noemt de laatste regel onder de geschiedenis die tijdzone ("Times are in your time zone: …"). Scans komen in het Engels van J&T, ook als je ze op jtexpress.de in het Duits leest. J&T geeft geen plaats, verwachte bezorgdag of gewicht, dus Peek toont geen kaart. Bij een heel lange geschiedenis bewaart het de 100 nieuwste scans. "Open the J&T Express Germany website" op de pakketpagina opent je nummer op de tracker van J&T.

Tot J&T het pakket scant blijft Peek vragen en toont het "Waiting for J&T Express Germany" (of, als J&T het nummer twee dagen later nog niet kent, een verzoek om het te controleren). Peek vraagt geen trackingdiensten voor J&T Express Germany: elke scan komt van de eigen tracker van J&T. Als de tracker van J&T later zonder scan antwoordt voor een pakket dat er al enkele heeft, bewaart Peek de gevonden scans en zegt het bij aanhouden: "The carrier has no new scans for now. The ones already found are kept, and Peek keeps checking."

Zolang je het pakket open hebt, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten en tot elke 2 minuten vanaf 6:00 lokale tijd op de dag waarop J&T het pakket als onderweg voor bezorging scant, zolang de eigen tracker van J&T antwoordt; anders elk uur. Na twee dagen zonder nieuwe scan (12 uur zolang het "Received by carrier" toont) controleert het elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Het kan je melden bij "Every scan", "Important steps" of "Delivery only". Peek kan geen contact opnemen met J&T of de winkel voor je, geen adres wijzigen en geen nieuwe bezorging boeken.

## Vragen over J&T Express Germany volgen

### Is J&T Express Germany betrouwbaar?

Ja. J&T Express Germany GmbH, geregistreerd in Frankfurt am Main, is het Duitse bedrijf van J&T Express, een pakketgroep opgericht in Indonesië in 2015 en beursgenoteerd in Hongkong. De Duitse posttoezichthouder Bundesnetzagentur vermeldt de GmbH sinds 1 september 2026 in het register van postaanbieders. J&T zoekt in heel Duitsland franchisepartners voor bezorging en ophaling. Elke zin in de statustabel hierboven is gelezen op echte J&T Express Germany-pakketten.

### Welke buur heeft mijn J&T-pakket?

De tracker van J&T vertelt het je: klik onder de bezorgscan op `Zustelldetails anzeigen` (`Click to view delivery details` in het Engels) en vul de postcode van het bezorgadres in om de naam en het huisnummer van de buur te zien. Peek toont alleen `Left with neighbor`, zonder naam of adres.

### Heeft J&T Express pakketshops in Duitsland?

De Duitse website van J&T vermeldt er geen, maar één regel van J&T Express Germany die Peek kent zegt dat het pakket bij een afhaalpunt is afgeleverd, met de gegevens in een e-mail van J&T. Op de pagina voor bezorgvoorkeuren kun je vragen om bezorging bij jou, bij een buur, bij een receptie of op een veilige plek op je adres.

### Waarom wordt mijn J&T trackingnummer niet gevonden?

Controleer of het begint met `JTDE` en gevolgd wordt door 12 cijfers: nummers van andere J&T-netwerken, zoals `JTUK` in het VK, zijn niet Duits. Klopt het nummer, dan heeft J&T het pakket mogelijk nog niet: de tracker antwoordt `Keine Abfrageergebnisse` (`No tracking records yet`) en Peek toont "Waiting for J&T Express Germany". Kent J&T het nummer twee dagen later nog steeds niet en heeft niets anders erop geantwoord, dan vraagt Peek je het te controleren, een andere vervoerder te kiezen of het pakket te verwijderen. Heeft J&T na enkele dagen nog niets, vraag het dan de winkel.

### Hoe neem ik contact op met J&T Express in Duitsland?

Bel +49 6931090650 (maandag tot en met vrijdag 8:00 tot 20:00), gebruik de livechat op jtexpress.de of mail de-jtservice@jtexpress.de. Vraag bij een online bestelling toch eerst de winkel: die heeft de bezorging geboekt.

:::sources
- [J&T Express Germany: Track & Trace](https://www.jtexpress.de/tracking) – tracker, tot 10 nummers, talen, herladen scans, geen-resultatenmelding, burengegevens achter de postcode, vijf pogingen
- [J&T Express Germany: Frequently Asked Questions](https://www.jtexpress.de/faq) – JTDE-nummers en waar je ze vindt, bezorgd niet ontvangen, fout adres, livechat; geen levertijden, pogingen of claimregels
- [J&T Express Germany: Delivery Preferences](https://www.jtexpress.de/delivery-preference) – link in de meldingsmail, postcodecontrole, methoden met en zonder handtekening, risico op gekozen plek, minder tweede bezorgingen en foutbezorgingen, gegevens alleen voor die bezorging gebruikt
- [J&T Express Germany: Contact Us](https://www.jtexpress.de/get-help) – telefoon, openingstijden, chat, e-mail, kantooradres
- [J&T Express Germany: Legal notice](https://www.jtexpress.de/legal-statement) – J&T Express Germany GmbH, Frankfurt am Main
- [J&T Express Germany: POD Privacy Policy](https://www.jtexpress.de/pod-policy) – bezorgfoto's, zes maanden, klachten, contact gegevensbescherming
- [J&T Express Germany: Become Our Partner](https://www.jtexpress.de/career) – franchisepartners in heel Duitsland voor bezorging en ophaling
- [J&T Express Germany: About Us](https://www.jtexpress.de/about) – opgericht in 2015 in Indonesië, beursnotering Hongkong
- [Universal Parcel Scraper: J&T Express Germany](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-de) – namen, de JTDE-vorm, trackinglinks, zinnen van de tracker op echte pakketten en hun stadia, bezorgrondes, bezorgtypes, wat wordt weggelaten, hulppagina
- [Universal Parcel Scraper: J&T's shared tracker lookup](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – Engelse zinnen, exacte scantijden, geen plaats, verwachte dag of gewicht, namen en telefoonnummers weggelaten, nieuwste 100 scans
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vormen van andere J&T-netwerken, geen overdracht aan andere vervoerder, geen trackingdiensten gevraagd
- [Gesetze im Internet: § 475 BGB](https://www.gesetze-im-internet.de/bgb/__475.html) – transportrisico van de verkoper
- [Gesetze im Internet: § 438 HGB](https://www.gesetze-im-internet.de/hgb/__438.html) – zichtbare schade melden bij bezorging, verborgen schade binnen zeven dagen, tekstvorm, tijdig verzenden volstaat
- [Bundesnetzagentur: Anbieterverzeichnis Post](https://www.bundesnetzagentur.de/DE/Fachthemen/Post/Anbieterverzeichnis/PostAnbieterverzeichnis.html) – register van postaanbieders: J&T Express Germany GmbH, ingeschreven op 1 september 2026
- [Bundesnetzagentur: Häufig gestellte Fragen zur Schlichtung Post](https://www.bundesnetzagentur.de/DE/Vportal/Schlichtung/Schlichtung_Post/_FAQ_Schlichtung/faqSchlichtung.html) – ontvangers mogen aanvragen, online formulier, kosteloos, bijzondere voorwaarden bij webwinkelpakketten, Verbraucherservice Post
:::
