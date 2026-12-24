---
title: ePost Global pakket volgen: EPG-nummers en wie bezorgt
description: Volg een ePost Global-pakket (PPX Track / RRD): EPG-formaat met 10–15 cijfers, "Data Received" en overdrachten "In transit to", EU-douane en bezorgpartners.
slug: epost-global-pakket-volgen
published: 2026-12-04
updated: 2026-12-25
---

Volg een pakket van ePost Global (ook bekend als PPX Track, RR Donnelley of RRD International Logistics) door het `EPG`-nummer (`EPG` gevolgd door 10 tot 15 cijfers) in het vak hierboven of op epgtrack.com te plakken. In de geschiedenissen die de code van Peek bevat, scant een van de Amerikaanse verwerkingscentra het pakket in, waarna ePost Global het overdraagt aan een lokale post- of koerierspartner die wordt genoemd op de regel `In transit to … tracking #: …` — wanneer Peek die partner kent, volgt het de overdracht automatisch.

## ePost Global-trackingnummer: hoe het eruitziet

Peek kent één vorm voor ePost Global: EPG en 10 tot 15 cijfers. Met verzonnen cijfers:

| Nummer (verzonnen) | Wat het is |
| --- | --- |
| `EPG482910573649182` | EPG en 15 cijfers: een nummer van ePost Global. |
| `EPG4829105736` | EPG en 10 cijfers: ook van ePost Global, de kortste vorm die Peek aanneemt. |
| `EPG482910573` | Slechts negen cijfers: niet de vorm van ePost Global. Drie letters en negen cijfers passen bij [Purolator](carrier:purolator) en andere vervoerders, waaronder TNT Australia, dus vraagt Peek aan Purolator en TNT Australia wie het nummer kent. Kies je er ePost Global voor, dan zegt Peek dat die "doesn’t issue numbers like this one". Controleer of er een cijfer ontbreekt. |
| `EPG4829105736491827` | 16 cijfers, één te veel: Peek herkent geen vervoerder. Controleer op een extra cijfer. |
| `LZ482910576US` | Twee letters, negen cijfers en US: een Amerikaans postnummer. Peek noemt [USPS](carrier:usps) voor de meeste nummers die beginnen met C, E, L of R. Om ook de eigen regels van ePost Global te zien, voeg het EPG-nummer toe. |

Spaties, streepjes en kleine letters maken niet uit wanneer je een nummer in Peek plakt.

**Waar je het vindt.** In de verzendmail van de winkel of op je bestelpagina. Kun je het niet vinden, bekijk dan [hoe je je trackingnummer vindt](guide:find-tracking-number) en [formaten van trackingnummers](guide:tracking-number-formats).

## Trackingstatussen van ePost Global uitgelegd

De tracker van ePost Global vermeldt elke regel met een tijdstip, een formulering en meestal een plaats. De eigen regels, in de volgorde waarin een pakket ze tegenkomt:

| ePost Global meldt | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Data Received` | De winkel heeft de pakketgegevens naar ePost Global gestuurd. ePost Global heeft het pakket nog niet. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Wordt telkens een minuut na de gegevens toegevoegd: hoort bij het label, geen teken dat het pakket al beweegt. | "Label created" |
| `Parcel Received and Processing` | Een van de verwerkingscentra van ePost Global heeft het pakket. De regel geeft de plaats en staat van het centrum. | "Received by carrier" |
| `Parcel Shipped` | Het pakket heeft het verwerkingscentrum verlaten. | "In transit" |
| `In transit to … tracking #: …` | Een minuut na verzending overgedragen aan de partner die het verder vervoert. De regel noemt de dienst van de partner en geeft het eigen nummer van de partner voor het pakket. Kan ook luiden `In transit via …` of `tracking#:`. | "In transit" |
| `In transit` | Dezelfde overdracht, zonder de dienst of het nummer. | "In transit" |

**De regels van de partner.** Na de overdracht geeft de tracker van ePost Global de eigen regels van de partner door. De regels die de code van Peek kent:

| Na de overdracht | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Partner OSM Worldwide heeft de gegevens van het pakket. | geen wijziging |
| `Arrived at OSM facility`, `Departed OSM facility` | Bij een faciliteit van OSM Worldwide en daarna weer op weg naar buiten. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | De eigen bezorgpartner van OSM Worldwide heeft het pakket. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | Partner [ECMS Express](carrier:ecms-express) heeft het pakket in zijn exportmagazijn. | "In transit" |
| `Customer Information Manifested` | DAI Post, de partner voor Nieuw-Zeeland, heeft de gegevens van het pakket. | geen wijziging |
| `Checked in at origin hub` | Bij de hub van DAI Post in de Verenigde Staten. | "In transit" |
| `Airline Delay` | De vlucht heeft vertraging: een vertraging, geen probleem met het pakket. | "In transit" |
| `Collected from the airline for processing` | Van de vlucht gehaald in het land van bestemming. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL, via Spring, heeft het pakket en heeft het aangemeld voor vervoer. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | PostNL, via Spring, heeft het toegevoegd aan een luchtvrachtzending. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | Meldingen van La Poste voor een pakket dat PostNL naar Frankrijk brengt: het is daar nog naartoe onderweg. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | Het Europese netwerk van GLS: het pakket heeft zijn hub verlaten en daarna een pakketcentrum in jouw land bereikt. | "In transit" |
| `The parcel is expected to be delivered during the day.` | Het Europese netwerk van GLS: het pakket is vandaag onderweg met de chauffeur. | "Out for delivery" |
| `The parcel has been delivered.` | Het Europese netwerk van GLS: bezorgd. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | Voor een pakket dat [Royal Mail](carrier:royal-mail) bezorgt, diens partner in het VK: onderweg naar het VK, in een depot vóór en na de douane, en dan door naar het bezorgkantoor. | "In transit" |
| `Arrived in customs` | Dezelfde partner: bij de Britse douane, in dezelfde minuut waarin het depot het pakket inscant. | "At customs" |
| `Ready for Collection` | Dezelfde partner: het pakket wacht op je bij een afhaalpunt. | "Ready for pickup" |

Een ontvangst door een partner na `Parcel Shipped` telt als onderweg, niet als een nieuwe start. Andere regels van partners, zoals een bezorging, leest Peek op basis van hun tekst, met de regels die het voor elke vervoerder gebruikt. Een regel die het niet kent wordt getoond zoals geschreven en telt als "In transit", tenzij het pakket al uit voor bezorging of verder is: dan blijft de status zoals die was.

## Wie pakketten van ePost Global bezorgt

ePost Global zegt dat zijn relaties met postbedrijven en last-mile vervoerders zes continenten bestrijken. In de geschiedenissen die de code van Peek bevat, behoren tot de partners OSM Worldwide, DAI Post voor Nieuw-Zeeland, ECMS Express, het Europese netwerk van GLS, Royal Mail in het VK en [PostNL](carrier:postnl) via Spring, waarbij [La Poste](carrier:la-poste) in Frankrijk overneemt na PostNL. Wanneer ePost Global geen partner noemt maar wel een postnummer geeft (twee letters, negen cijfers, twee letters), vraagt Peek de post van het land van bestemming, zoals [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) of [Australia Post](carrier:australia-post): zie hieronder.

**Bezorgpogingen en afhalen.** Het aantal pogingen en waar een gemist pakket wacht, volgen de regels van de partner: vraag het aan de partner met diens nummer. Zie [gemiste bezorging](guide:missed-delivery) en [niet-opgehaalde pakketten](guide:uncollected-parcel).

**Douane in de EU.** Goederen die online van buiten de EU zijn gekocht, dragen sinds 1 juli 2026 een invoerrecht van €3 per artikel op pakketten met een waarde tot €150, en sinds 1 november 2026 een Europese afhandelingsvergoeding van €2 per artikel, ongeacht de waarde. Een artikel zijn de goederen met dezelfde tariefindeling, omschrijving en, waar vereist, oorsprong. Binnen het btw-gebied van de EU is ook invoer-btw verschuldigd, tenzij die bij aankoop via IOSS is geheven. ePost Global zegt dat zowel DDP- als DDU-zendingen het recht en de vergoeding verschuldigd zijn: bij DDP betaalt de verzender de kosten vóór aankomst, zodat je bij bezorging niets betaalt; bij DDU betaal je ze bij bezorging. Duitsland accepteert geen DDU-zendingen meer en ePost heeft op 26 oktober de DDU-routering daarheen uitgeschakeld. Elders hangt wat je betaalt af van je land. Zie [pakketten vastgehouden bij de douane](guide:customs).

## Pakket van ePost Global werkt niet bij, is kwijt of teruggestuurd

**Nog niets.** Wanneer de tracker van ePost Global geen update voor het nummer heeft, toont Peek "Waiting for ePost Global" en blijft het controleren. Controleer het nummer: EPG en 10 tot 15 cijfers. Als ePost Global het nummer na twee dagen nog steeds niet kent en geen enkele trackingdienst het vindt, meldt Peek dat, met de toevoeging dat een pakket uit het buitenland er dagen over kan doen om te verschijnen. Komt er na een paar dagen nog niets, vraag de winkel dan of het pakket echt is verzonden.

**Niets nieuws na de overdracht.** De partner heeft het pakket en zijn eigen tracking kan voorlopen op die van ePost Global. Peek volgt het pakket daar zodra het kan (zie hieronder). Zo niet, zoek dan de naam en het nummer van de partner in de overdrachtsregel.

**Dagenlang geen update.** Na vier dagen zonder nieuwe regel markeert Peek het pakket met de dag van de laatste regel ("No tracking update since Mon 12 Oct"), merkt het op dat pakketten vaak stil zijn tijdens lange vluchten, bij de douane of in een weekend (na drie weken zonder nieuws raadt het in plaats daarvan aan de verkoper te vragen), en voegt het een link "Get help from ePost Global" toe, of die van de partner zodra Peek het pakket volgt bij een partner waarvan het de hulppagina kent. Een zending die nog op "Label created" staat, krijgt die melding en die link niet: Peek zegt dan "The sender hasn’t handed it to ePost Global yet." Zie [waarom tracking stopt met bijwerken](guide:tracking-not-updating).

**Bezorgd, maar niets aangekomen.** Vraag het aan de partner, daarna aan de winkel. Zie [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Verloren of teruggestuurd.** Vraag de winkel of het platform om terugbetaling of een nieuw pakket. Zie [verloren pakketten](guide:lost-parcel) en [retour naar afzender](guide:returned-to-sender).

## Klantenservice en contact van ePost Global

Op epostglobalshipping.com geeft ePost Global een gratis nummer, +1 866-784-8444, en een lokaal nummer, +1 310-784-8485, zonder openingstijden en zonder ondersteuningsmailadres. De online assistent ePost Assist staat op epostassist.epgtrack.com en de pagina voor ondersteuningscontact heeft een formulier. Voor een pakket dat niet meer beweegt, linkt Peek naar die pagina als "Get help from ePost Global".

Voor een bestelling bij een winkel vraag je eerst de winkel: die heeft de bezorging geboekt. Zodra een partner het pakket heeft, vraag je die partner over de bezorging zelf.

## Een ePost Global-pakket volgen met Peek

[Peek](/) herkent ePost Global meteen aan EPG en 10 tot 15 cijfers ("Detected carrier") en raadpleegt de tracker van ePost Global op basis van dat nummer alleen: postcode of account zijn niet nodig. Een trackinglink van de tracker van ePost Global of van PPX Track werkt ook: Peek haalt het nummer eruit, het eerste als de link er meerdere bevat. Heb je alleen het nummer van de partner, plak het dan toch: Peek volgt meer dan 5.500 vervoerders.

Peek toont de status, elke regel met bijbehorende plaats, het land van bestemming en de partner met zijn nummer wanneer ePost Global die geeft. De voortgangsbalk van de tracker, postcodes en luchtvrachtbriefnummers laat het weg. De tracker van ePost Global geeft geen verwachte bezorgdatum, gewicht of afleverbewijs, dus toont Peek die ook niet. De link op de pakketpagina, "Open the ePost Global website", opent het nummer in de tracker van ePost Global.

De tracker toont tijden zonder tijdzone. Peek leest `Parcel Received and Processing` en `Parcel Shipped` op de klok van de staat van het verwerkingscentrum wanneer de hele staat één tijd aanhoudt, de regels van GLS in Midden-Europese tijd en die van Royal Mail in Britse tijd, en andere regels op de klok van hun plaats of van het traject waarop het pakket zich bevond. Elke tijd wordt getoond in de tijdzone van jouw apparaat; op peektracker.com en in de iPhone- en Android-apps eindigt de geschiedenis met "Times are in your time zone:" en de naam ervan.

Wanneer ePost Global een partner noemt die Peek kent, vermeldt de pakketkaart dat ("Delivery with PostNL" bijvoorbeeld, of "Announced to PostNL, not received yet" zolang die partner alleen de aanmelding van het pakket heeft zonder eigen scan) en zet het nummer van de partner achter het EPG-nummer als ePost Global er een geeft. Peek vraagt dan ook die partner: op zijn nummer, of op het EPG-nummer als ePost Global geen ander geeft. Zonder genoemde partner vraagt Peek de post van het bestemmingsland voor een postnummer, zoals hierboven, en voor een ander nummer de ene vervoerder waar de vorm naar wijst. Peek vraagt alleen vervoerders waarvan het de eigen tracking leest. Zodra die vervoerder een scan toont die minstens zo recent is als de nieuwste van ePost Global, volgt Peek het pakket daar en bewaart het de geschiedenis van ePost Global. Anders blijft Peek bij de tracker van ePost Global en diens kopieën van de regels van de partner. Dat geldt ook voor een pakket dat het Europese netwerk van GLS bezorgt: ePost Global zegt niet welke nationale GLS-maatschappij het bezorgt.

Zolang je het pakket open hebt, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten, en tot elke 2 minuten vanaf 6:00 uur lokale tijd op de dag dat het pakket uit voor bezorging gaat, zolang de eigen tracker van ePost Global antwoordt (via trackingdiensten alleen elk uur, elke 3 uur na een stille dag en tot elke 15 minuten op die dag); anders elk uur. Op de bezorgdag controleert Peek na een paar uur zonder nieuws minder vaak. Neemt een andere vervoerder de bezorging over, dan volgt Peek het tempo van die vervoerder. Na twee dagen zonder nieuws (12 uur zolang het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Het kan je melden bij "Every scan", "Important steps" of "Delivery only". Peek kan niet namens jou contact opnemen met ePost Global of de winkel.

## Vragen over ePost Global-tracking

### Wat is PPX Track (RRD) en hoe ziet een EPG-nummer eruit?

PPX Track (en RR Donnelley / RRD International Logistics) zijn andere namen die de catalogus van Peek koppelt aan ePost Global. De trackingnummers zijn `EPG` gevolgd door 10 tot 15 cijfers, en Peek accepteert ook trackinglinks van epgtrack.com of PPX Track.

### Wat betekent "In transit to" bij ePost Global-tracking?

`In transit to … tracking #: …` (of `In transit via …`) verschijnt direct na `Parcel Shipped` en markeert de overdracht vanuit het Amerikaanse verwerkingscentrum van ePost Global aan de partner die je pakket verder vervoert, samen met het eigen trackingnummer van die partner.

### Waarom blijft mijn ePost Global-tracking hangen op "Data Received"?

`Data Received` (en `Shipment in Transit to the ePost Global Processing Center` een minuut later) betekent alleen dat de winkel de bestelgegevens heeft doorgegeven. ePost Global heeft het pakket pas fysiek bij `Parcel Received and Processing` — vraag de winkel wanneer de zending is verstuurd.

### Wie bezorgt pakketten van ePost Global in mijn land?

De lokale partner die op de overdrachtsregel van ePost Global staat genoemd: in de geschiedenissen die de code van Peek bevat, zitten onder meer OSM Worldwide, DAI Post (Nieuw-Zeeland), ECMS Express, het Europese netwerk van GLS, Royal Mail (VK), PostNL via Spring en La Poste (Frankrijk), plus nationale postdiensten van het land van bestemming voor internationale postnummers.

### Hoe neem ik contact op met ePost Global?

Vraag eerst de winkel: die heeft de bezorging geboekt. ePost Global geeft twee telefoonnummers, +1 866-784-8444 en +1 310-784-8485, maar geen ondersteuningsmailadres, en bij een pakket dat niet meer beweegt opent de link "Get help from ePost Global" in Peek de ondersteuningspagina van ePost Global.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 invoerrecht per artikel tot €150 sinds 1 juli 2026, €2 Europese afhandelingsvergoeding sinds 1 november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per artikel ongeacht de waarde, wat een artikel is
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – namen, het EPG-formaat, trackinglinks, de tracker, formuleringen en fasen, regels van partners, tijdzones, de partner en zijn nummer, land van bestemming, wat wordt weggelaten, hulppagina
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummervormen van Purolator en USPS, overdracht aan de partner of de post in jouw land
:::
