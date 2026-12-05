---
title: GlobalPost pakket volgen: GP-nummers en wie bezorgt
description: Volg een GlobalPost-pakket (GP…US/GB of SDC): waarom Economy stopt na de douane, lokale bezorgpartners, levertijden, verloren pakketten en support.
slug: globalpost-pakket-volgen
published: 2026-12-05
updated: 2026-12-05
---

Volg een GlobalPost-pakket (onderdeel van Auctane, gebruikt door verkopers via ShipStation en Stamps.com) door het `GP`-nummer (`GP`, vier serviceletters, tien cijfers en `US` of `GB` — of een ouder `SDC` + 15-cijferig label) in het vak hierboven of op goglobalpost.com/tracking te plakken. GlobalPost verwerkt pakketten in zijn verzendcentra en draagt de eindbezorging over aan een lokale postdienst of koerier (vermeld onder "Final Mile Tracking By" op de tracker); bij GlobalPost Economy stopt de tracking normaal gesproken na de invoerdouane. Als een pakket binnen 30 dagen na verzending niet is aangekomen, neem dan eerst contact op met de verkoper.

## GlobalPost-track-and-tracenummer: hoe het eruitziet

Peek herkent de huidige nummers van GlobalPost aan hun vorm: GP, vier letters voor de dienst, tien cijfers, gevolgd door US of GB voor het land van verzending. Met verzonnen letters en cijfers:

| Nummer (verzonnen) | Wat het is |
| --- | --- |
| `GPECON4829105736US` | GP, vier letters, tien cijfers en US: een GlobalPost-pakket verzonden vanuit de Verenigde Staten. |
| `GPSTND4829105736GB` | Hetzelfde, eindigend op GB: verzonden vanuit het Verenigd Koninkrijk. |
| `SDC482910573649182` | SDC en 15 cijfers: een ouder GlobalPost-label. Peek noemt geen vervoerder op basis van het nummer alleen: kies GlobalPost via "Change". |
| `GPECON482910573US` | Slechts negen cijfers: Peek herkent geen enkele vervoerder. Controleer of er een cijfer ontbreekt. |
| `LZ482910576US` | Een Amerikaans postverzendnummer, niet de vorm van GlobalPost: Peek noemt [USPS](carrier:usps). Als je GlobalPost ervoor kiest, zegt Peek dat die "doesn’t issue numbers like this one". |

Peek negeert spaties, streepjes en kleine letters.

**Waar je het vindt.** In de verzendmail van de verkoper of op je bestelpagina. Kun je het niet vinden, zie [hoe je je track-and-tracenummer vindt](guide:find-tracking-number) en [formaten van track-and-tracenummers](guide:tracking-number-formats).

**Een tweede nummer.** Onder "Final Mile Tracking By" kan de tracker van GlobalPost het eigen nummer van het bezorgbedrijf voor het pakket vermelden, en het pakket ook via dat nummer openen.

## Uitleg van GlobalPost-trackingstatussen

De tracker van GlobalPost toont de scans nieuwste eerst, elk met een tijd, een formulering en meestal een plaats, en vertelt de scans van zijn partners in zijn eigen woorden. In de volgorde waarin een pakket ze tegenkomt:

| GlobalPost zegt | Wat dit voor jou betekent | Peek toont |
| --- | --- | --- |
| `Label Created` | De verkoper heeft het label aangemaakt. Er is nog niets bewogen. | "Label created" |
| `Data Received` | GlobalPost heeft de gegevens van het pakket van de verkoper, nog niet het pakket zelf. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | Een partner heeft het gescand: USPS op weg naar GlobalPost, of de post in jouw land. | "In transit" |
| `Arrived at GlobalPost Facility` | Een verzendcentrum van GlobalPost heeft het pakket. Scans van USPS onderweg daarheen kunnen eerder komen. | "Received by carrier", of "In transit" na een eerdere scan onderweg |
| `Departed GlobalPost Facility` | Het heeft dat centrum verlaten. | "In transit" |
| `Departed from Origin Country` | Het heeft de Verenigde Staten of het Verenigd Koninkrijk verlaten. | "In transit" |
| `In Transit`, `In-Transit` | Onderweg. | "In transit" |
| `Arrived in Destination Country` | Het heeft jouw land bereikt. | "In transit" |
| `In Customs` | De douane in jouw land heeft het. | "At customs" |
| `Cleared Customs` | De douane heeft het doorgelaten. | "In transit" |
| `Out for Delivery` | Mee op de bezorgronde van vandaag. | "Out for delivery" |
| `Attempted Delivery` | Het bezorgbedrijf heeft een poging gedaan; niemand kon het aannemen. | "Delivery attempted" |
| `Exception, No Action Required` | Een probleem bij de bezorging in jouw land waarvoor je niets hoeft te doen. | "Needs attention" |
| `Delayed, No Action Required` | Loopt vertraging op; niets te doen aan jouw kant. | "Needs attention" |
| `Delivered` | Bezorgd. | "Delivered" |

Een regel kan eindigen met de opmerking van GlobalPost dat trackingupdates tijd kunnen kosten: de formulering ervoor is de status. Peek leest elke andere regel op basis van de tekst met de regels die het voor elke vervoerder gebruikt; een regel die het niet kent wordt getoond zoals geschreven.

**Retouren.** De tracker van GlobalPost toont een retour als een bezorging: een teruggestuurd pakket eindigt ook met `Delivered`, geplaatst in de stad van de afzender. Wanneer die stad in een ander land ligt dan het jouwe, toont Peek "Returned to sender".

## Wie bezorgt GlobalPost-pakketten in jouw land

GlobalPost draagt Economy- en Standard-pakketten over aan een postvervoerder, zoals USPS, voor de reis naar het buitenland. Zijn pagina's noemen geen bezorgpartner per land, maar zijn tracker kan dat wel, met het nummer van de partner.

**Wat de tracking toont hangt af van de dienst** die de verkoper heeft gekozen:

| Dienst | Tracking | Invoerrechten en belastingen | Tijd die GlobalPost aan de verkoper noemt |
| --- | --- | --- | --- |
| Economy | tot in jouw land, tot het door de douane is | jij betaalt | 10 tot 14 werkdagen |
| Standard | tot aan je deur | jij betaalt | 6 tot 10 werkdagen |
| Plus, Plus – Duties & Taxes Included | tot aan je deur | de verkoper betaalt | 5 tot 8 werkdagen |
| Flat Rate (voorheen Go) | tot aan je deur | inbegrepen in de prijs van de verkoper | 6 tot 10 werkdagen |

Vanuit de Verenigde Staten bereikt Plus meer dan 30 landen, waaronder het VK, Ierland, Canada en Australië; Flat Rate dekt Canada, Australië, Nieuw-Zeeland, Hongkong en Mexico. Niet zeker welke? Vraag het de verkoper.

**Gemiste bezorging en afhalen.** Het bedrijf dat in jouw land bezorgt doet de pogingen en bewaart een gemist pakket: vraag het daar, met het nummer van dat bedrijf. Zie [gemiste bezorging](guide:missed-delivery), [niet-opgehaalde pakketten](guide:uncollected-parcel) en de pagina's van de postdiensten: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Douane.** Bij Economy en Standard zijn de invoerrechten en belastingen voor jouw rekening ("Delivered Duties Unpaid"). In Ierland en de rest van de EU geldt voor goederen die online buiten de EU worden gekocht sinds 1 juli 2026 €3 invoerrecht per soort product op pakketten tot €150 en sinds 1 november 2026 een EU-afhandelingsvergoeding van €2 per soort product, ongeacht de waarde. In het btw-gebied van de EU is ook invoer-btw verschuldigd, tenzij die bij de aankoop via IOSS is geheven. Noord-Ierland telt als EU-grondgebied voor douane en btw op goederen, aldus de Europese Commissie. De dienstenpagina's van GlobalPost zeggen niet hoe de vergoeding van €2 wordt geheven: vraag de verkoper of je prijs die bevatte. Zie voor andere landen [pakketten bij de douane](guide:customs).

## GlobalPost-pakket werkt niet bij, kwijt of retour

**Nog niets.** Totdat de tracker van GlobalPost een regel voor het nummer heeft, toont Peek "Waiting for GlobalPost" en blijft het controleren. Als GlobalPost het nummer na twee dagen nog steeds niet kent en geen enkele trackingdienst het ook vindt, zegt Peek: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Met alleen `Label Created` heeft het pakket GlobalPost mogelijk nog niet bereikt. Als er na een paar dagen niets komt, vraag de verkoper of het is verzonden.

**Dagenlang geen update.** GlobalPost zegt dat updates bij internationale zendingen tijd kunnen kosten, en dat weer, feestdagen, stakingen en douane ze kunnen vertragen. Bij Economy stopt de tracking na de douane in jouw land. Wanneer een pakket dat nog onderweg is vier dagen geen nieuwe scan heeft gehad, markeert Peek het met de dag van de laatste scan ("No tracking update since Mon 12 Oct") en een opmerking dat pakketten vaak stil zijn op lange vluchten, bij de douane of in het weekend; na drie weken zonder iets nieuws raadt de opmerking aan in plaats daarvan de verkoper te vragen. De opmerking linkt naar de supportpagina van GlobalPost ("Get help from GlobalPost"), of naar de helppagina van het bezorgbedrijf zodra Peek het pakket daar volgt en die pagina kent. Een pakket dat nog op "Label created" staat, krijgt geen opmerking en geen link: Peek zegt dan "The sender hasn’t handed it to GlobalPost yet." Zie [waarom tracking stopt met bijwerken](guide:tracking-not-updating).

**Na 30 dagen nog niet binnen.** GlobalPost vraagt je contact op te nemen met de verkoper als het pakket niet binnen 30 dagen na de verzenddatum is aangekomen: de verkoper kan het onderzoeken en binnen 90 dagen na verzending een claim indienen bij GlobalPost. Een claim duurt tot drie weken. Zie [verloren pakketten](guide:lost-parcel).

**Bezorgd, maar niets ontvangen.** Vraag het bezorgbedrijf dat in de tracking wordt genoemd, daarna de verkoper. Zie [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Onbezorgbaar of retour.** GlobalPost noemt de gebruikelijke oorzaken: een fout of onvolledig adres, onbetaalde invoerrechten of belastingen, gemiste douanemeldingen, verboden artikelen of een pakket dat niet kan worden ingeklaard. De postdienst van het land van bestemming handelt het dan af: meestal gaat het terug naar de verkoper of wacht het bij het lokale postkantoor. GlobalPost kan geen datum voor een retour geven en krijgt er van de post geen nieuw track-and-tracenummer voor. Zijn voorwaarden sluiten onbezorgbare pakketten uit van claims, dus vraag de verkoper om terugbetaling of een nieuw pakket. Zie [retour afzender](guide:returned-to-sender).

## Klantenservice en contact van GlobalPost

De klantenservice van GlobalPost antwoordt via info@goglobalpost.com en op (888) 899-1255, maandag tot en met vrijdag van 6.00 tot 18.00 uur Pacific time. Zijn [contactformulier](https://www.goglobalpost.com/contact-support/) is er ook voor ontvangers: kies "Recipient" en geef het track-and-tracenummer op. GlobalPost zegt dat zijn supportteam dezelfde informatie ziet als zijn trackingpagina.

Voor een pakket dat niet is aangekomen stuurt GlobalPost je eerst naar de verkoper: de verkoper heeft de bezorging besteld en dient elke claim in. Een pakket uit China dat met China Post is verzonden is geen GlobalPost-zending, zegt GlobalPost: vraag het de afzender.

## Volg een GlobalPost-pakket met Peek

[Peek](/) noemt GlobalPost meteen aan de hand van een GP-nummer ("Detected carrier") en vraagt de tracker van GlobalPost op basis van dat nummer alleen: geen postcode of account. Een link van de tracker van GlobalPost werkt ook. Kies voor een ouder SDC-nummer GlobalPost met "Change". Heb je alleen het nummer van het bezorgbedrijf, plak het toch: Peek volgt meer dan 4.500 vervoerders.

Peek toont de status, elke scan met zijn plaats, het land van bestemming en het bezorgbedrijf met zijn nummer wanneer GlobalPost die noemt. Het laat de voortgangsbalk, de plaatsen van afzender en ontvanger en postcodes weg. GlobalPost geeft geen verwachte bezorgdatum, gewicht of bezorgbewijs, dus toont Peek geen van die dingen. "Open the GlobalPost website" opent het nummer op de tracker van GlobalPost.

De tijden van GlobalPost dragen geen tijdzone: Peek leest elke scan op de klok van zijn plaats, of van het traject waarop het pakket zich bevond, en toont die in de tijdzone van je apparaat; op peektracker.com en in de iPhone- en Android-apps eindigt de geschiedenis met "Times are in your time zone:" en de naam ervan.

Wanneer GlobalPost een bezorgbedrijf noemt dat Peek onder die naam kent, toont de pakketkaart "Delivery with" met dat bedrijf en vermeldt het nummer ervan na het GP-nummer, en vraagt Peek ook dat bedrijf. Zolang dat bedrijf alleen de vooraanmelding van het pakket heeft, zonder eigen scan, toont de kaart in plaats daarvan "Announced to …, not received yet". Met een nummer maar zonder bedrijf dat Peek kent, vraagt Peek de postdienst van jouw land voor een postverzendnummer, of de ene vervoerder waar de vorm van het nummer op wijst. Zodra dat bedrijf een scan heeft die minstens zo recent is als de nieuwste van GlobalPost, volgt Peek het pakket daar en bewaart de geschiedenis van GlobalPost.

Terwijl je het pakket open hebt, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten, en tot elke 2 minuten (elke 5 wanneer het de tracker van GlobalPost in een browser moet openen) vanaf 6.00 uur lokale tijd op de dag dat het pakket uit voor bezorging gaat, zolang de eigen tracker van GlobalPost antwoordt (alleen via trackingdiensten elk uur, elke 3 uur na een rustige dag en tot elke 15 minuten op die dag); anders, en na twee dagen zonder nieuws (12 uur zolang het pakket nog "Label created" of "Received by carrier" toont), controleert het elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Wanneer Peek het pakket bij het bezorgbedrijf volgt, volgt het het tempo van dat bedrijf. Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Het kan je melden bij "Every scan", "Important steps" of "Delivery only". Peek kan geen contact opnemen met GlobalPost of de verkoper namens jou.

## Vragen over GlobalPost-tracking

### Is GlobalPost betrouwbaar en hoe ziet een GP-track-and-tracenummer eruit?

Ja: GlobalPost is onderdeel van Auctane, verzendt naar meer dan 220 landen via platforms zoals ShipStation en Stamps.com en zegt meer dan 60 miljoen zendingen te hebben bezorgd. Huidige nummers tellen 18 tekens — `GP`, vier letters voor de dienst, tien cijfers en `US` of `GB` — terwijl oudere labels beginnen met `SDC` plus 15 cijfers.

### Waarom stopte mijn GlobalPost Economy-tracking na de douane?

Bij GlobalPost Economy eindigt de tracking zodra het pakket in jouw land aankomt en door de douane is, dus het pakket kan nog steeds aankomen zonder verdere updates. Standard, Plus en Flat Rate bieden tracking van deur tot deur; controleer "Final Mile Tracking By" op de tracker van GlobalPost voor een eventueel lokaal vervoerdersnummer.

### Wie bezorgt GlobalPost-pakketten in mijn land?

Een lokale post- of commerciële vervoerder in jouw land van bestemming. De tracker van GlobalPost kan de vervoerder en zijn eigen track-and-tracenummer tonen onder "Final Mile Tracking By", en Peek vraagt die vervoerder ook wanneer het hem kent, of de postdienst van jouw land voor een postverzendnummer.

### Hoe lang duurt de bezorging bij GlobalPost?

GlobalPost noemt 5 tot 6 dagen naar nabijgelegen landen en tot 20 dagen verder weg; aan verkopers noemt het 10 tot 14 werkdagen voor Economy, 6 tot 10 voor Standard en Flat Rate, en 5 tot 8 voor Plus (invoerrechten en belastingen inbegrepen) vanaf het moment dat zijn verzendcentrum het pakket verwerkt.

### Hoe neem ik contact op met GlobalPost of meld ik een vermist pakket?

Mail naar `info@goglobalpost.com`, bel `(888) 899-1255` (maandag tot en met vrijdag, 6.00 tot 18.00 uur Pacific time) of gebruik de optie "Recipient" op [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/). Als je pakket binnen 30 dagen na verzending niet is aangekomen, verwijst GlobalPost ontvangers eerst naar de verkoper, omdat de verkoper binnen 90 dagen een claim indient.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, hoe het werkt, tracking, vertragingen, levertijden, retouren, claims, geen claims voor onbezorgbare pakketten
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – diensten vergeleken: tracking, invoerrechten, transittijden
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – e-mail, telefoon, openingstijden, formulier, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – landen, bezorgde zendingen
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – de tracker
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – verzendcentra, transittijd als schatting
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 invoerrecht per soort product tot €150, €2 EU-afhandelingsvergoeding, data
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per soort product ongeacht de waarde
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – nummervormen, formuleringen, bezorgpartner, retouren, klokken
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – USPS-nummervorm, overdracht aan het bezorgbedrijf
:::
