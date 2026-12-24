---
title: CNE Express pakket volgen: 3A5V-nummers, statussen, hulp
description: Volg een CNE Express-pakket (递一物流) uit China: 3A5V…-formaat, statussen Arrived at destination en douane, lokale partners, levertijd en contact.
slug: cne-express-pakket-volgen
published: 2026-12-05
updated: 2026-12-25
---

Volg een CNE Express-pakket (递一物流, CNE EXPRESS CO LTD, opgericht in Shanghai in 2003) uit China door het nummer van `3A5V` + 9 cijfers in het vak hierboven te plakken of op de [Engelstalige tracker van CNE](https://www.cne.com/en/track). CNE verzendt grensoverschrijdende bestellingen voor verkopers op eBay, Walmart, TikTok, Temu en SHEIN en draagt de eindbezorging over aan lokale partners zoals USPS, Royal Mail, DHL, La Poste, Evri, GLS of DPD — kijk op de tracker van CNE bij `Last mile number` onder `Shipment Information`, of laat Peek herkende overdrachten automatisch volgen.

## CNE Express-trackingnummer: hoe het eruitziet

CNE publiceert geen vast nummerformaat. De vorm die Peek herkent als CNE, met verzonnen cijfers:

| Nummer | Wat het is |
| --- | --- |
| `3A5V482910573` | 3A5V en 9 cijfers: een nummer van CNE Express. |
| `3A5V48291057` | Slechts 8 cijfers: niet de vorm van CNE. Peek noemt CNE niet en geen enkele vervoerder past bij deze vorm, dus Peek zoekt het nummer via trackingdiensten op zodra je het toevoegt. Controleer of er een cijfer ontbreekt. |

Kleine letters, spaties en streepjes maken in Peek niet uit. De tracker van CNE accepteert meerdere nummers tegelijk, gescheiden door spaties of komma's.

**Waar je het vindt.** In de verzendmail van de verkoper of op je bestelpagina. Kun je het niet vinden, bekijk dan [hoe je je trackingnummer vindt](guide:find-tracking-number), of de gidsen voor [Temu-bestellingen](guide:temu-orders) en [SHEIN-bestellingen](guide:shein-orders).

**Andere nummers.** Onder `Shipment Information` kan de tracker van CNE ook het `Order number` van de verkoper en een `Last mile number` tonen: het nummer van de bezorgende vervoerder voor jouw pakket, met de website en het telefoonnummer van die vervoerder.

**Postpakketten van CNE.** CNE verkoopt ook eigen diensten van China Post, zoals International E-packet en China Post Packet. Voor een nummer in de vorm van China Post, zie [China Post](carrier:china-post).

## CNE Express-trackingstatussen uitgelegd

De tracker van CNE zet boven de regels van elk pakket een status. In het Engels, zoals CNE ze benoemt:

| Status van CNE | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Shipping` | Onderweg. | de status van de nieuwste regel |
| `Customs inspection` | Vastgehouden door de douane (扣关 op de Chinese pagina van CNE). | "At customs" |
| `Delivered` | Bezorgd. | "Delivered" |
| `Invalid address`, `Lost`, `Exception`, `Destroyed` | Een verkeerd adres, een zoekgeraakt of vernietigd pakket, of een ander probleem. | "Needs attention" |
| `Returned` | Teruggestuurd naar de verkoper. | "Returned to sender" |
| `Not delivered` | De Chinese pagina van CNE zegt 未发送, "niet verzonden": het pakket is nog niet vertrokken. | de status van de nieuwste regel |

`Time out` en `Unknown` kunnen ook verschijnen: daarbij gaat Peek uit van de regels. Elke regel geeft een tijdstip, de formulering van CNE en een plaats. De regels die mensen zien, in de volgorde waarin een pakket ze meestal doorloopt:

| CNE meldt | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Parcel Infomation Received` | De verkoper heeft de pakketgegevens naar CNE gestuurd (de spelling is van CNE). CNE heeft het pakket nog niet. | "Label created" |
| `Picked Up by Courier` | CNE heeft het pakket bij de verkoper in China opgehaald. | "Received by carrier" |
| `Arrived at CNE Facility`, `Inbound scan`, `Shipment Processed`, `Shipment Loaded` | Op een vestiging van CNE: ingescand, gesorteerd, geladen. | "In transit" |
| `Departed CNE Facility`, `Departure Scan`, `Depart From Local Facility` | Het pakket heeft een vestiging verlaten. | "In transit" |
| `Arrived Export Airport`, `Released From Export Customs` | Op de luchthaven in China en daarna door de exportdouane van het Chinese vasteland. Niet de douane van jouw land. | "In transit" |
| `Shipment Departed From Original Country` | De vlucht is uit China vertrokken. | "In transit" |
| `Arrived At Transit Airport`, `Shipment Depart From Transit Airport` | Een tussenstop onderweg. | "In transit" |
| `Arrived at Import Airport`, `Arrived at destination` | Het pakket is in jouw land geland. Sortering en douane volgen nog: het is niet bij je lokale bezorgdepot. | "In transit" |
| `The shipment is picked up by customs broker` | Een douane-expediteur heeft het pakket meegenomen voor inklaring. | "At customs" |
| `Released From Import Customs`, `Pickup from airport` | Door de invoerdouane en vervolgens opgehaald van de luchthaven. | "In transit" |
| `Handled by local carrier` | CNE heeft het pakket overgedragen aan de vervoerder die in jouw land bezorgt. De eigen aanname van die vervoerder volgt daarna. | "In transit" |
| `Arrived At The Delivery Company`, `Your shipment has arrived at sorting center`, `Your shipment is in process at sorting center`, `Parcel Unloaded From Container` | Bij de bezorgende vervoerder, of in een sorteercentrum daarvoor. | "In transit" |
| `Your shipment has been processed at sorting center and ready for shipping`, `Your shipment has departed from the transit origin`, `Your shipment has arrived at the transit destination` | Gesorteerd in jouw land en doorgestuurd naar het lokale depot van de bezorgende vervoerder, waar het aankomt vóór de bezorgronde. Deze "transit" is dat laatste traject, geen tussenstop in het buitenland. | "In transit" |
| `On Board with Courier` | In de bestelbus van de koerier: onderweg voor bezorging. | "Out for delivery" |
| `Your shipment delivery attempt failed [Recipient not at home]` | De koerier trof niemand thuis. De bezorging wordt opnieuw geprobeerd. | "Delivery attempted", of "Needs attention" zolang de status van CNE `Exception` is |
| `Sorting failed []` | Er ging iets mis bij het sorteren. De lege haken zijn van CNE. | "Needs attention" |
| `It was returned to customer's address by CNE` | CNE heeft het pakket teruggestuurd naar de verkoper, zijn klant. | "Returned to sender" |

Na de overdracht verschijnen de eigen regels van de bezorgende vervoerder in de geschiedenis van CNE, vaak als een kort label gevolgd door een uitleg. Peek leest het label, en bij formuleringen die het niet kent de status die CNE aan die regel geeft. De tracker van CNE toont tijden zonder tijdzone, en ze staan niet allemaal op dezelfde klok (zie de vragen hieronder).

## Wie bezorgt pakketten van CNE Express

CNE onderhoudt eigen lijnen naar Europa, de VS, Canada, Australië, Brazilië en andere landen en kiest ter plaatse lokale partners voor de bezorging. Op de partnerpagina staan USPS, Royal Mail, Austrian Post, Correos, Poste Italiane, GLS, La Poste, DHL, Evri, DPD en POST Luxembourg vermeld als wereldwijde logistieke partners.

Peek leest drie van de codes die CNE aan zijn last-mile-partners geeft: DHL in Duitsland ([DHL Paket](carrier:dhl)), [Royal Mail](carrier:royal-mail) in het VK en [USPS](carrier:usps) in de VS. Wanneer CNE een van hen noemt en het eigen nummer van die vervoerder voor het pakket geeft, vermeldt de pakketkaart in Peek dat (bijvoorbeeld "Delivery with USPS") en toont het nummer. Zolang die vervoerder alleen de vooraanmelding heeft zonder eigen scan, staat er "Announced to …, not received yet". Zonder dat nummer noemt Peek geen bezorgende vervoerder: die vervoerder volgt het pakket op zijn eigen nummer, niet op dat van CNE. Andere codes, zoals US SPX, koppelen in Peek geen vervoerder.

CNE publiceert geen regels over bezorgpogingen, niet-thuisberichten of afhaalpunten: die zijn van de bezorgende vervoerder. Zie de pagina daarvan, zoals [Evri](carrier:evri), [La Poste / Colissimo](carrier:la-poste), [Correos](carrier:correos-spain), [Poste Italiane](carrier:poste-italiane), [Austrian Post](carrier:austrian-post) of [POST Luxembourg](carrier:post-luxembourg), en [bezorging gemist](guide:missed-delivery).

**Douane in de EU.** Goederen die online buiten de EU worden gekocht, zijn sinds 1 juli 2026 belast met €3 douanerecht per artikel bij pakketten met een waarde tot €150, en sinds 1 november 2026 met €2 EU-afhandelingsvergoeding per artikel, ongeacht de waarde. Een artikel bestaat uit goederen met dezelfde tariefindeling, omschrijving en, indien vereist, oorsprong. In het btw-gebied van de EU is ook invoer-btw verschuldigd, tenzij die bij aankoop via IOSS is geheven. CNE liet zijn verkopers op 22 oktober 2026 weten dat het op zijn EU-routes vanaf 26 oktober de vergoeding van €2 vooraf bij hen int, voor elke tariefcode in elk pakket, boven op het recht van €3 dat het sinds juli op dezelfde manier int, en dat het inklaart op basis van de gegevens die de verkoper opgeeft. In dat bericht staat niets over btw of over bedragen die de bezorgende vervoerder jou mogelijk nog vraagt. Elders hangt wat je betaalt af van jouw land: zie [pakketten bij de douane](guide:customs).

**Vertragingen.** CNE plaatst routevertragingen, zoals stakingen of slecht weer in het buitenland, op zijn nieuwspagina in het Chinees (新闻公告).

## CNE Express-pakket blijft hangen, is zoek of teruggestuurd

De klanten van CNE zijn de verkopers die de zending boeken: neem bij een vertraagd, zoekgeraakt, beschadigd of teruggestuurd pakket eerst contact op met de verkoper of de marktplaats.

**Nog niets bekend.** Vindt de tracker van CNE niets, dan heeft CNE nog geen gegevens voor dit nummer: Peek toont "Waiting for CNE Express" en blijft controleren. Kent CNE het nummer na twee dagen nog steeds niet en vindt ook geen enkele trackingdienst het, dan meldt Peek dat, met de toevoeging dat een pakket uit het buitenland er dagen over kan doen om te verschijnen. `Not delivered` betekent dat het pakket nog niet is verzonden (未发送 op de Chinese pagina van CNE); Peek toont dan de status van de nieuwste regel, zoals "Label created" bij `Parcel Infomation Received`. Verandert er na een paar dagen niets, controleer het nummer dan bij de verkoper.

**Dagenlang geen update.** Als een pakket dat nog onderweg is vier dagen geen nieuwe regel heeft gekregen, markeert Peek het met de dag van de laatste regel ("No tracking update since Mon 12 Oct") en merkt op dat pakketten vaak stil blijven tijdens lange vluchten, bij de douane of in het weekend; na drie weken zonder nieuws raadt het aan de verkoper te vragen. Zolang Peek het pakket op de tracker van CNE volgt, bevat de melding een link "Get help from CNE Express" naar de contactpagina van CNE. Een pakket dat nog op "Label created" staat, krijgt geen melding en geen link: Peek zegt dan "The sender hasn’t handed it to CNE Express yet." Zie [waarom tracking niet meer bijwerkt](guide:tracking-not-updating) en [pakketten uit China volgen](guide:tracking-from-china).

**Bij de douane.** `Customs inspection` (扣关, vastgehouden door de douane) of `The shipment is picked up by customs broker` betekent dat de douane het pakket heeft. CNE klaart in op basis van de aangifte van de verkoper, dus vraag eerst de verkoper als het daar blijft staan.

**Zoekgeraakt, vernietigd, fout adres of teruggestuurd.** Meld `Lost`, `Destroyed` of `Invalid address` direct aan de verkoper en vraag om terugbetaling of een nieuw pakket: de verkoper heeft CNE geboekt en is de partij met wie CNE zaken doet. `Returned` of `It was returned to customer's address by CNE` betekent dat het pakket terug is gegaan naar de verkoper: vraag de winkel om het opnieuw te verzenden of je terug te betalen. Zie [zoekgeraakte pakketten](guide:lost-parcel) en [teruggestuurd naar afzender](guide:returned-to-sender).

**Bezorgd maar niets ontvangen.** Op de tracker van CNE bevat een regel met `View POD` het afleverbewijs, zoals een foto: CNE vraagt om de naam of postcode van de ontvanger om dit te tonen. Kijk waar het kan zijn neergezet, vraag de buren en meld het daarna bij de verkoper. Zie [bezorgd maar niet ontvangen](guide:delivered-not-received).

## Klantenservice en contact van CNE Express

Op de [contactpagina van CNE](https://www.cne.com/en/about/contact):

- **Hotline**: 400-021-5600, een Chinees servicenummer dat CNE zijn National Service Hotline noemt.
- **Hoofdkantoor Shanghai**: +86 21-5109 6677, 15/F, Block G, Lane 1777, Hualong Road, Qingpu District, Shanghai.
- **Openingstijden**: 08:30 tot 18:00, maandag tot en met zondag. CNE vermeldt geen tijdzone; de sorteercentra werken dag en nacht.
- **Online formulier**: het adviesformulier op dezelfde pagina. Kies `Complaint` als type en vul je telefoonnummer, e-mailadres, naam, trackingnummer en bericht in.

CNE vermeldt geen e-mailadres voor klantenservice; de andere vestigingen in China bedienen verkopers. Vraag voor je bestelling eerst de verkoper: die heeft CNE geboekt, niet jij.

## Een CNE Express-pakket volgen met Peek

[Peek](/) herkent CNE Express direct aan een 3A5V-nummer ("Detected carrier"). Een cne.com-trackinglink met `?no=` plaatst het pakket onder CNE Express ongeacht het nummerformaat; bevat de link meerdere nummers, dan neemt Peek het eerste. Plak ook elk ander CNE-nummer gerust: Peek volgt meer dan 5.500 vervoerders. Past de vorm bij meerdere vervoerders, dan toont Peek "Checking tracking services…" terwijl het rondvraagt; past het bij geen enkele, dan zoekt Peek het nummer op zodra je het toevoegt. Noemt Peek CNE niet, tik dan op "Change" en kies CNE Express onder "All carriers" (zoeken op CNE of 递一物流 vindt het ook), of gebruik "Change carrier" bij een al toegevoegd pakket.

Peek leest de eigen tracking van CNE: de status, elke regel met plaats, het land van bestemming en de bezorgende vervoerder wanneer CNE een van de drie hierboven met diens nummer noemt. Het leest `Arrived at destination` en de CNE-regel voor overdracht aan de lokale vervoerder in Peking-tijd, bepaalt de klok van de overige regels aan de hand van de plaats of het traject en toont elk tijdstip in de tijdzone van jouw apparaat. Het bestelnummer van de verkoper, de website en het telefoonnummer van de bezorgende vervoerder en het afleverbewijs van CNE blijven buiten beeld. CNE geeft geen verwachte bezorgdatum of gewicht.

Wanneer CNE de bezorgende vervoerder noemt en het nummer geeft, vraagt Peek ook die vervoerder op: een van de drie hierboven, het postbedrijf van jouw land bij een postaal verzendnummer (twee letters, negen cijfers, twee letters), of de enige vervoerder waar dat nummerformaat naar wijst. Zodra die vervoerder een scan toont die minstens zo recent is als de nieuwste van CNE, volgt Peek het pakket daar en bewaart het de geschiedenis van CNE.

Zolang je het pakket open hebt, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten, en tot elke 2 minuten vanaf 6:00 op de klok van de nieuwste scan (UTC als die scan geen tijdzone geeft) op de dag waarop CNE het pakket uitscant voor bezorging, zolang de eigen tracker van CNE antwoordt (alleen via trackingdiensten elk uur, elke 3 uur na een stille dag en tot elke 15 minuten op die dag); anders elk uur. Op de bezorgdag controleert Peek na een paar uur zonder nieuws minder vaak. Neemt een andere vervoerder de bezorging over, dan volgt Peek het ritme van die vervoerder. Na twee dagen zonder nieuws (12 uur zolang het pakket nog op "Label created" of "Received by carrier" staat) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Het kan meldingen sturen bij "Every scan", "Important steps" of "Delivery only". Het kan geen contact opnemen met CNE of de verkoper namens jou.

## Vragen over CNE Express-tracking

### Is CNE Express (递一物流) betrouwbaar?

Ja. CNE EXPRESS CO LTD (递一国际物流有限公司), opgericht in 2003 met hoofdkantoor in Shanghai, beheert sorteercentra in Jiaxing en Dongguan die volgens eigen opgave sinds 2020 meer dan 2 miljoen zendingen per dag kunnen verwerken, en verzendt voor verkopers op Amazon, eBay, Walmart, TikTok, Temu en SHEIN.

### Wie bezorgt CNE Express-pakketten en waar vind ik het last-mile-nummer?

CNE draagt de eindbezorging over aan een lokale post- of koerierspartner — de partnerpagina noemt USPS, Royal Mail, DHL, La Poste, Correos, Poste Italiane, Austrian Post, GLS, DPD, Evri en POST Luxembourg. Kijk onder `Shipment Information` op de tracker van CNE voor `Last mile number` (Peek volgt overdrachten naar DHL Duitsland, Royal Mail, USPS en geldige bestemmingspost automatisch).

### Wat betekent "Arrived at destination" bij CNE Express-tracking?

Je pakket is in jouw land geland, nog niet bij je lokale bezorgdepot — sortering en invoerdouane volgen nog vóór overdracht aan de lokale vervoerder. CNE registreert deze scan in Peking-tijd terwijl scans van de lokale vervoerder lokale tijd kunnen gebruiken, waardoor tijdstippen door elkaar kunnen lijken te staan.

### Hoe lang duurt levering met CNE Express?

De dienstenpagina's van CNE geven richttijden van 3 tot 8 werkdagen voor CNE Priority Express (naar de VS, het VK, Frankrijk en Duitsland) en 5 tot 20 werkdagen voor CNE Standard Express; houd de verwachte levertijd van de winkel aan.

### Hoe neem ik contact op met CNE Express over een vastgelopen of vermist pakket?

Vraag eerst de verkoper, want die heeft het contract met CNE. Om CNE rechtstreeks te bereiken bel je de Chinese hotline `400-021-5600` of het kantoor in Shanghai `+86 21-5109 6677` (08:30 tot 18:00, maandag tot en met zondag, geen tijdzone vermeld), of vul je het adviesformulier op [cne.com/en/about/contact](https://www.cne.com/en/about/contact) in onder `Complaint`.

:::sources
- [CNE: Track your parcel](https://www.cne.com/en/track) – tracker, statuslabels, regels, Shipment Information, View POD
- [CNE: 运单追踪 (tracking, Chinees)](https://www.cne.com/track) – 未发送 en 扣关 achter de Engelse labels
- [CNE: Home](https://www.cne.com/en) – 2003, Shanghai, lokale partners in het buitenland, bestemmingen, platforms, hotline
- [CNE: 首页 (startpagina, Chinees)](https://www.cne.com/) – 递一物流, 递一国际物流有限公司
- [CNE: About us](https://www.cne.com/en/about/intro) – sorteercentra, capaciteit van meer dan 2 miljoen zendingen per dag sinds 2020, platforms
- [CNE: Partner](https://www.cne.com/en/about/partner) – wereldwijde logistieke partners
- [CNE: Contact us](https://www.cne.com/en/about/contact) – hotline, kantoor Shanghai, openingstijden, adviesformulier
- [CNE: Postal Parcel](https://www.cne.com/en/solutions/economyParcel) – diensten van China Post verkocht door CNE
- [CNE: CNE Priority Express](https://www.cne.com/en/solutions/product/36024) – 3 tot 8 werkdagen, routes
- [CNE: CNE Standard Express](https://www.cne.com/en/solutions/product/36025) – 5 tot 20 werkdagen
- [CNE: 新闻公告 (nieuws en berichten)](https://www.cne.com/news/notice) – vertragingsmeldingen per bestemming
- [CNE: 关于欧盟国家2026年11月税改通知 (bericht over EU-belastingwijziging)](https://www.cne.com/news/article/rDe4ANa6KYOW) – €2 vanaf 26 oktober vooraf geïnd bij verkopers boven op de €3, per pakket en tariefcode; inklaring op aangifte van de verkoper
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 douanerecht sinds 1 juli 2026, €2 EU-afhandelingsvergoeding sinds 1 november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per artikel ongeacht de waarde, wat een artikel is
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummervorm en links, formuleringen en codes (sortering, lokaal depot en mislukte bezorging), last-mile-partners, klokken, overdracht, wat Peek leest
:::
