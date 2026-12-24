---
title: YYpost-pakket volgen: YY…CN-nummers, statussen, hulp
description: Volg een YYpost-pakket (远邮) uit China: het YY…CN-nummer, wat de Engelse statussen betekenen, PostNL en bpost, douane en btw, en waar je terechtkunt.
slug: yypost-pakket-volgen
published: 2026-12-06
updated: 2026-12-25
---

YYpost (深圳市远邮国际物流有限公司, Shenzhen Yuanyou International Logistics) is een Chinees logistiek bedrijf uit Shenzhen dat pakketten van webshops naar het buitenland vervoert. Als belangrijkste bestemmingen noemt het onder meer Nederland, België, het Verenigd Koninkrijk, Frankrijk, Duitsland, Italië, Spanje, Portugal en de Noordse landen. Het werkt met eigen lijnen en met postnetwerken zoals PostNL, Australia Post, Singapore Post en China Post (ePacket, EMS en ETK). Plak het `YY…CN`-nummer van 13 tekens in het vak hierboven, of zoek het op de Chineestalige trackingpagina van YYpost, `www.yypostal.com/track.html`. Peek leest de tracker van YYpost rechtstreeks en volgt het pakket verder bij de bezorger als YYpost een nummer doorgeeft dat Peek herkent.

## YYpost-trackingnummer: hoe het eruitziet

Nummers die Peek als YYpost herkent, hebben het internationale postformaat (UPU S10): `YY`, negen cijfers en `CN`, de landcode van China. Het laatste van de negen cijfers is een controlecijfer. Met verzonnen cijfers:

:::anatomy YY 48291736 7 CN
- YY | Voorvoegsel van YYpost
- 48291736 | Volgnummer van acht cijfers
- 7 | Controlecijfer (UPU S10)
- CN | Land van herkomst: China
:::

| Nummer (verzonnen) | Wat het is |
| --- | --- |
| `YY482917367CN` | `YY`, acht cijfers, het controlecijfer en `CN`: het gewone YYpost-formaat. Peek herkent YYpost meteen. |
| `YY482917360CN` | Hetzelfde nummer met een fout controlecijfer (`0` in plaats van `7`). Peek koppelt het niet aan YYpost: controleer het op een typfout. |
| Een tweede nummer van de bezorger | Een nummer van de post of koerier die in het land van bestemming bezorgt, zoals [PostNL](carrier:postnl). Peek volgt het bij die bezorger (zie verderop). |

Spaties, streepjes en kleine letters maken in Peek niet uit.

**Waar je het vindt.** De verkoper of het platform stuurt het `YY…CN`-nummer in de verzendmail of zet het bij je bestelling zodra het label is gemaakt. Nog niet gekregen? Vraag het de verkoper.

## Statussen van YYpost uitgelegd

De tracker van YYpost toont Engelstalige regels: het magazijn in Shenzhen, de export, de vlucht, de inklaring in het land van bestemming en daarna de regels van de partner die het pakket verder vervoert, zoals [GOFO](carrier:gofo) in de Verenigde Staten, [EcoScooting](carrier:ecoscooting) in Spanje en Portugal of [iMile](carrier:imile). In de volgorde waarin ze meestal komen:

| YYpost toont | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Has been put into storage` | Eerste fysieke scan: het pakket is binnen in het magazijn van YYpost in Shenzhen. | "Received by carrier" |
| `create, Shipment order created` | Het netwerk dat het pakket verder vervoert, heeft zijn zending aangemaakt, meestal als het pakket het magazijn al uit is. | "Label created" als het de enige regel is; anders houdt het pakket zijn fase |
| `Has left the warehouse`, `Export customs clearance completed` | Het magazijn uit en door de Chinese exportdouane. Dit is niet de Nederlandse of Belgische douane. | "In transit" |
| `Handover to airline`, `Flight departure`, `Flight arrival` | Overgedragen aan de luchtvaartmaatschappij, vertrokken en geland in het land van bestemming. | "In transit" |
| `Import clearance start`, `Waiting for import clearance` | De inklaring in het land van bestemming is begonnen, of het pakket wacht erop. | "At customs" |
| `Import customs clearance completed` | De inklaring is afgerond. | "In transit" |
| `Shipment been picked up by the destination partner` | De partner in het land van bestemming heeft het pakket opgehaald. | "In transit" |
| `Package departed from sorting center`, `Sorting center outbound, …` | Vertrokken uit een sorteercentrum van die partner. | "In transit" |
| `Loaded on Vehicle`, `Departed GOFO Regional Hub`, `Arrived at GOFO Delivery Station` en andere GOFO-regels | De laatste kilometers bij GOFO in de Verenigde Staten. | "In transit" |
| `Delivery, Your order has arrived at 【…】` | Bij een bezorgdepot van iMile. Het bericht van iMile over de geplande bezorgdag verandert de fase niet. | "In transit" |
| `Out of delivery` | Op bezorgrit bij de lokale vervoerder. Bij EcoScooting telt Peek de eerste zo'n regel als overname ("In transit") en de volgende als bezorgritten. | "Out for delivery" |
| `Delivery Exception, …` (bijvoorbeeld `Incorrect/Insufficient Address`), `Delivery Failed, …` | De bezorging is mislukt; de reden staat achter de komma. | "Delivery attempted" |
| `Address Corrected` | Het adres is verbeterd en het pakket gaat weer op weg. | "In transit" |
| `Delivered` | Bezorgd. | "Delivered" |

**Tijden.** YYpost schrijft de tijden op de klok van de plaats van de scan, zonder tijdzone erbij. Peek rekent ze om naar je eigen tijd.

## Levertijden en wie bezorgt in Nederland en België

YYpost geeft op zijn productpagina's referentietijden, geen garanties: **6 tot 12 dagen** voor een geregistreerd postpakketje naar de grote Europese landen, waaronder Nederland en België, en **7 tot 15 dagen** naar Zuid- en Noord-Amerika. Voor zijn Europese lijn noemt het **6 tot 8 werkdagen**.

**Wie bezorgt.** YYpost neemt het pakket in Shenzhen in, regelt de export en de vlucht, en geeft het in het land van bestemming door aan een post of koerier. Voor geregistreerde pakketjes werkt het met postnetwerken, onder meer PostNL. Voor de Europese lijn noemt YYpost de bezorgers op zijn site niet.

- **Nederland.** Geeft YYpost een nummer van PostNL door dat Peek herkent, dan vraagt Peek PostNL met dat nummer. Zonder zo'n nummer vraagt Peek PostNL met het `YY…CN`-nummer zelf, als je je postcode aan Peek hebt gegeven. Volgens de Douane maakt het transportbedrijf naast het internationale nummer een eigen Nederlands track & trace-nummer aan en geeft je bezorger dat aan je door: voeg het dan als apart pakket toe in Peek, of vraag de verkoper welke vervoerder bezorgt.
- **België.** Toont YYpost België als land van bestemming, dan vraagt Peek [bpost](carrier:bpost): met een nummer in internationaal postformaat dat YYpost doorgeeft, of zonder doorgegeven nummer met het `YY…CN`-nummer zelf. Met een PostNL-nummer van `3S` en vier letters volgt Peek het pakket bij PostNL; met elk ander nummer blijft het bij YYpost.

Peek neemt het pakket pas over bij PostNL of bpost als die een eigen scan tonen die minstens zo recent is als de laatste van YYpost. De stappen van YYpost blijven in de geschiedenis staan. Bezorgpogingen, berichten bij niet-thuis en hoe lang een pakket bij een afhaalpunt blijft, bepaalt de bezorger: zie de pagina's van [PostNL](carrier:postnl) en [bpost](carrier:bpost).

**Verkeerd adres.** Voor zijn Europese lijn zegt YYpost dat het geen retouren of tweede bezorgingen aanbiedt, behalve op afspraak met zijn klant, de verkoper. Klopt je adres niet, laat het de verkoper dan meteen weten.

## Douane en btw in Nederland en België

Een pakket van buiten de EU moet bij de Douane worden aangegeven, meestal door je pakketbezorger of de verkoper. Volgens de Douane betaalt het bedrijf dat de aangifte doet sinds 1 juli 2026 € 3 invoerrechten per productcategorie voor zendingen tot en met € 150, en sinds 1 november 2026 daarnaast een Europese afhandelingsvergoeding van € 2 per productcategorie, ook boven € 150. Over beide bedragen komt btw. Het bedrijf kan ze aan je doorberekenen. Daarnaast:

- **btw**, in Nederland meestal 21 % (9 % voor onder meer boeken en tijdschriften): soms betaal je die al bij het bestellen, anders brengt het post- of koeriersbedrijf hem in rekening. Volgens YYpost kan de verkoper de btw voor pakketjes tot € 150 vooraf aangeven en betalen via IOSS;
- **afhandelingskosten** van de pakketbezorger: een eigen vast bedrag per bezorger, dat de Douane niet bepaalt en dat iets anders is dan de Europese afhandelingsvergoeding.

De Nederlandse Douane stuurt je zelf geen rekening of betaalverzoek. Twijfel je over een betaalverzoek, neem dan contact op met de webshop of de bezorger via de gegevens op hun eigen website.

De € 3 en € 2 gelden in de hele EU, dus ook in België. Daar toont bpost de invoerkosten in Track & Trace en vraagt het nooit om te betalen via overschrijving. Meer in [pakketten bij de douane](guide:customs) (in het Engels).

## YYpost-pakket vast, niet gevonden of niet aangekomen

- **Niet gevonden.** Controleer de negen cijfers tussen `YY` en `CN`. Zolang de verkoper zijn gegevens niet aan YYpost heeft doorgegeven, kent de tracker het nummer niet. Staat het er na twee dagen nog niet, vraag de verkoper dan het nummer te bevestigen.
- **Dagenlang geen nieuws na `Handover to airline` of `Flight departure`.** Dat komt vaak voor tijdens de vlucht en vóór de inklaring.
- **Vast op `Import clearance start` of `Waiting for import clearance`.** Het pakket ligt bij de inklaring. Volgens de Douane betekent "customs" in een Nederlandse track & trace dat het pakket bij de inklaringsafdeling van de bezorger ligt, niet bij de Douane zelf; de afhandeling kan enkele weken duren. Reageer je niet op tijd of betaal je de kosten niet, dan stuurt de bezorger het pakket terug naar de afzender. YYpost vergoedt geen vertraging of inbeslagname die ontstaat doordat de ontvanger de documenten voor de inklaring niet aanlevert.
- **`Delivery Exception, …`.** De bezorger kon niet bezorgen. Laat de verkoper weten wat er misging. Volgt Peek het pakket al bij PostNL of bpost, neem dan contact op met die bezorger.
- **Bezorgd, maar je hebt niets.** Kijk in je brievenbus en bij de buren, en vraag het daarna aan de verkoper. Zie ook [bezorgd maar niet ontvangen](guide:delivered-not-received) (in het Engels).
- **Kwijt, beschadigd of teruggestuurd.** De verkoper is de klant van YYpost: dien je klacht in bij de verkoper of het platform, die zich op zijn beurt tot YYpost wendt. Wacht daar niet mee. Voor geregistreerde pakketjes neemt YYpost geen claim meer aan na 50 kalenderdagen vanaf de dag dat het pakket zijn magazijn binnenkwam. Raakt het zoek nadat PostNL het heeft opgehaald, dan kan de verkoper YYpost 20 dagen na die ophaalscan om een onderzoek vragen. YYpost vergoedt een verlies dan volgens de aangegeven waarde, tot RMB 100 per zending, en vergoedt geen ontbrekende inhoud of schade. Voor de Europese lijn kan de verkoper een claim indienen als de bezorger het pakket 30 kalenderdagen na de inname nog niet heeft opgehaald (tijd bij de douane niet meegerekend), en niet meer na 60 dagen. Raakt het zoek nadat de bezorger het heeft opgehaald, of raakt het onderweg beschadigd, dan vergoedt YYpost niets.

## Klantenservice en contact van YYpost

Peek vond op de site van YYpost geen telefoonnummer of e-mailadres dat het als dat van YYpost kon controleren, dus deze pagina noemt er geen. YYpost werkt voor de verkopers die bij het bedrijf verzenden: heb je online besteld, ga dan naar de verkoper of het platform.

## Een YYpost-pakket volgen met Peek

- **Een `YY…CN`-nummer:** plak de 13 tekens (bijvoorbeeld `YY482917367CN`, verzonnen) in [Peek](/), dat YYpost meteen herkent ("Detected carrier").
- **Een YYpost-link:** een link naar `yypostal.com/track.html?c=…` kiest ook YYpost.
- **Een ander nummer:** plak het gerust, Peek volgt meer dan 5.500 vervoerders. Wil je het bij YYpost volgen, tik dan bij het toevoegen op "Change" (of op "Change carrier" bij een pakket dat er al staat) en kies YYpost onder "All carriers"; zoeken op `Yuanyou` of `远邮` vindt het ook.

Peek toont de fase, tot 100 regels in het Engels van YYpost met hun plaats, en het land van bestemming. Het slaat de bestelreferentie van de verkoper en de links naar een afleverbewijs over. YYpost geeft geen verwachte bezorgdatum, gewicht of dienst, Peek dus ook niet. Met "Open the YYpost website" open je je pakket op de tracker van YYpost.

Zolang YYpost je nummer niet kent, toont Peek "Waiting for YYpost" en blijft het kijken. Kent YYpost het na twee dagen nog niet en vindt geen trackingdienst het, dan toont Peek "Check the tracking number" met de toelichting dat een pakket uit het buitenland er dagen over kan doen om te verschijnen.

Peek controleert het pakket hooguit elke 10 minuten als je het open hebt, of als je meldingen aan hebt en het die dag op bezorgrit is of verwacht wordt. Is het die dag op bezorgrit en antwoordt de tracker van YYpost zelf, dan wordt dat vanaf 06:00 op de klok van de vervoerder hooguit elke 2 minuten. Anders kijkt Peek elk uur. Op de bezorgdag controleert Peek na een paar uur zonder nieuws minder vaak. Volgt Peek het pakket bij PostNL, dan kijkt het daar hooguit elke 30 minuten, ook op de bezorgdag. Antwoorden alleen trackingdiensten, dan kijkt Peek elk uur, elke 3 uur zodra de laatste scan een dag oud is, en hooguit elke 15 minuten op de dag dat het pakket op bezorgrit is. Na twee dagen zonder nieuws (12 uur als het nog op "Label created" of "Received by carrier" staat) blijft het elk uur kijken, en na zeven dagen zonder nieuws op "Label created" elke 6 uur. Staan de meldingen voor het pakket uit en heeft niemand Peek of de link van het pakket het afgelopen uur geopend, dan kijkt Peek elke 6 uur, ook als het op bezorgrit is.

Staat een pakket op "Received by carrier" of "In transit" en komt er vier dagen geen nieuwe scan bij, dan markeert Peek de dag van de laatste ("No tracking update since Mon 12 Oct") met de opmerking "Parcels often go quiet on long flights, at customs or over a weekend." Na drie weken wordt dat "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." YYpost heeft geen hulppagina, dus Peek zet er geen link "Get help from YYpost" bij; volgt Peek het pakket al bij PostNL of bpost, dan linkt het de hulppagina van die bezorger ("Get help from PostNL" of "Get help from bpost"). Staat het pakket nog op "Label created", dan zegt Peek vanaf een dag na het label in plaats daarvan "The sender hasn’t handed it to YYpost yet."

Als meldingen kun je kiezen uit "Every scan", "Important steps" of "Delivery only". Peek volgt alleen de status van de zending: het kan je pakket niet omleiden en niet namens jou contact opnemen met YYpost of de verkoper.

## Veelgestelde vragen over YYpost-tracking

### Wat is YYpost (远邮)?

YYpost (Shenzhen Yuanyou International Logistics) is een Chinees logistiek bedrijf uit Shenzhen. Het vervoert pakketten van webshops naar Europa, de Verenigde Staten en andere landen, met eigen lijnen en via postnetwerken zoals PostNL en China Post.

### Wie bezorgt een YYpost-pakket in Nederland of België?

Een post of koerier waaraan YYpost het pakket na de vlucht doorgeeft, voor geregistreerde pakketjes onder meer PostNL. Met een PostNL-nummer van YYpost of je postcode kan Peek het pakket daar verder volgen; in België vraagt Peek bpost. Anders weet de verkoper wie bezorgt.

### Hoe lang duurt een YYpost-pakket naar Nederland?

YYpost noemt als referentie 6 tot 12 dagen voor een geregistreerd postpakketje naar onder meer Nederland en België, en 6 tot 8 werkdagen voor zijn Europese lijn. Het zijn richtlijnen, geen garanties.

### Hoe neem ik contact op met YYpost?

Via de verkoper of het platform waar je bestelde: die is de klant van YYpost en kan een onderzoek of claim indienen.

:::sources
- [YYpost: 首页 (home)](http://www.yypostal.com/) – bedrijfsnaam, belangrijkste bestemmingen waaronder Nederland en België, postnetwerken (PostNL, Australia Post, Singapore Post, China Post ePacket, EMS en ETK)
- [YYpost: 邮政挂号小包 (geregistreerd postpakketje)](http://www.yypostal.com/productandservice/registration/general) – postnetwerken, referentietijden 6 tot 12 dagen naar Europa en 7 tot 15 dagen naar Amerika, claims binnen 50 dagen, onderzoek 20 dagen na de ophaalscan van PostNL, vergoeding tot RMB 100, geen vergoeding bij ontbrekende documenten voor de inklaring
- [YYpost: 专线 (eigen lijnen)](http://www.yypostal.com/productandservice/special/aucommon) – Europese lijn met Nederland en België, 6 tot 8 werkdagen, btw via IOSS, geen retouren of tweede bezorging, claims na 30 en tot 60 dagen, Amerikaanse lijn
- [YYpost: 轨迹查询 (tracking)](http://www.yypostal.com/track.html) – trackingpagina van YYpost
- [YYpost: 联系我们 (contact)](http://www.yypostal.com/aboutus/relation) – geen eigen contactgegevens van YYpost
- [Douane: Extra kosten bij online bestellingen](https://www.douane.nl/onderwerpen/online-shoppen-en-pakketpost/shoppen-bij-een-buitenlandse-webwinkel/extra-kosten-bij-bestellen/) – € 3 invoerrechten en € 2 afhandelingsvergoeding per productcategorie, btw 21 % en 9 %, afhandelingskosten van de bezorger, geen betaalverzoek van de Douane
- [Douane: Waar is mijn pakket?](https://www.douane.nl/onderwerpen/online-shoppen-en-pakketpost/waar-is-mijn-pakket/) – Nederlands track & trace-nummer, "customs" is de inklaringsafdeling van de bezorger, enkele weken, terug naar de afzender
- [bpost: Hoe kan ik invoerkosten betalen?](https://www.bpost.be/nl/faq/hoe-kan-ik-de-invoerkosten-betalen) – invoerkosten in Track & Trace, nooit via overschrijving
- [Europese Commissie: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – € 3 sinds 1 juli 2026 en € 2 sinds 1 november 2026 in de hele EU
- [Universal Parcel Scraper: YYpost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/yypost) – herkenning van `YY…CN`, links, Engelse regels en hun fasen, partners (GOFO, iMile, EcoScooting), lokale klokken, nummer van de bezorger, wat Peek leest en overslaat
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – overdracht aan PostNL met zijn eigen nummer en aan bpost voor België
:::
