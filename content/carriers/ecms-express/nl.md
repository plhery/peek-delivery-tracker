---
title: ECMS Express tracking: nummers, scans en bezorging
description: Volg een ECMS Express-pakket (易客满): hoe de 16-tekennummers eruitzien, wat elke scan betekent, wie bezorgt en hoe je ECMS bereikt.
slug: ecms-express-pakket-volgen
published: 2026-12-01
updated: 2026-12-25
---

ECMS Express (易客满, ook ECMS Global) is een internationaal koeriersbedrijf dat pakketten verzendt voor webwinkels. Als een winkel je bestelling met ECMS heeft verstuurd, heeft je nummer 16 tekens en begint het met EC, ES, AP of AX: plak het in het vak hierboven. ECMS vervoert het pakket naar het buitenland en door de douane, waarna een lokale vervoerder het bezorgt.

## ECMS Express-trackingnummer: hoe het eruitziet

De nummers van ECMS bestaan uit 16 tekens: EC, ES, AP of AX, gevolgd door drie tot vijf letters en voor de rest cijfers. Met verzonnen tekens:

| Nummer | Wat het is |
| --- | --- |
| `ECLAX48291057364` | EC, drie letters en elf cijfers: een ECMS-nummer. |
| `ECSZXA4829105736` | EC, vier letters en tien cijfers: ook ECMS. |
| `ECSZXAB482910573` | EC, vijf letters en negen cijfers: ook ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | Dezelfde indelingen, beginnend met ES, AP of AX. |
| `ECLAX4829105736` | Slechts 15 tekens: niet de indeling van ECMS. Controleer of er een cijfer ontbreekt. |

Geen enkele andere vervoerder in de catalogus van Peek gebruikt deze indelingen. Spaties en kleine letters maken in Peek niet uit.

**Waar je het vindt.** ECMS drukt het nummer af op de vrachtbrief op het pakketlabel en de winkel geeft het door in de verzendmail of op je bestelpagina. Kun je het niet vinden, zie [hoe je een trackingnummer vindt](guide:find-tracking-number).

**Een trackinglink.** Een link naar de tracker van ECMS die eindigt op `?number=` gevolgd door een nummer vult dat nummer in en opent de afbeeldingscontrole. Andere ECMS-links bevatten het nummer na `orderNumber=` of `trackingno=`. Je kunt elk van deze links in Peek plakken: Peek haalt het ECMS-nummer eruit.

## ECMS Express-trackingstatussen uitgelegd

De tracker van ECMS vraagt je eerst een afbeeldingscontrole te doorlopen ("Security verification"). Daarna vat hij het pakket samen met een van acht labels, van Shipment Information Received tot Delivered of Exception, en toont hij de scans, nieuwste bovenaan, met datum, tijd en plaats. Peek toont elke scan in de bewoordingen van het ECMS-overzicht. In de volgorde waarin een pakket ze krijgt:

| ECMS meldt | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | De winkel heeft de gegevens van het pakket naar ECMS gestuurd. ECMS heeft het pakket nog niet. | "Label created" |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS heeft de papieren voor de douane ontvangen of het identiteitsbewijs van de ontvanger gecontroleerd. Nog steeds geen scan van het pakket zelf. | "Label created" |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | Het magazijn van ECMS aan het begin van de reis heeft het pakket: de eerste echte scan. | "Received by carrier" |
| `Parcel has arrived at export distribution warehouse` | In het exportdistributiemagazijn van ECMS, op dezelfde dag als die eerste scan. | "In transit" |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | Het pakket heeft dat magazijn verlaten. | "In transit" |
| `Flight departure`, `Flight arrival` | De vlucht is vertrokken en vervolgens geland. | "In transit" |
| `Arriving notification received from terminal` | De vrachtterminal van de luchthaven meldt dat de luchtvracht is aangekomen. | "In transit" |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | Het magazijn van ECMS op de aankomstluchthaven: het pakket komt er binnen vóór de invoerdouane en vertrekt zodra die klaar is. | "In transit" |
| `Shipment started customs clearance process.` | De douane in het land van bestemming is bezig met inklaren. | "At customs" |
| `Shipment completed customs clearance process.` | De invoerdouane heeft het pakket vrijgegeven. | "In transit" |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | Op de locatie in het bestemmingsland, waar het wordt gewogen en wacht op de lokale vervoerder. | "In transit" |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS draagt het pakket over aan de lokale vervoerder die het bezorgt. Vanaf nu kan het nummer van die vervoerder verschijnen. | "In transit" |
| `Return to origin` | Een probleem op de bestemming, niet altijd een retour: in de geschiedenis in de code van Peek nam de lokale vervoerder het pakket de volgende dag over en ging de bezorging gewoon door. | "Needs attention" |
| `Local carrier has accepted package for final delivery` | De lokale vervoerder heeft het pakket ontvangen. | "In transit" |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | Onderweg in het netwerk van de lokale vervoerder, zoals ECMS dat doorgeeft. De tweede melding kan op latere dagen terugkomen. | "In transit" |
| `Shipment is out for delivery.` | Onderweg met de bezorger. | "Out for delivery" |
| `Available for pickup` | De lokale vervoerder houdt het pakket klaar om op te halen. | "Ready for pickup" |
| `Shipment delivered to customer` | Bezorgd. | "Delivered" |

**In het Chinees.** Sommige geschiedenissen geven deze stappen in het Chinees en Peek wijst ze dezelfde fase toe als hun Engelse tegenhangers: `发货预报已收到，正在等待货物到达我们的始发站仓库` (gegevens ontvangen, wachten op het pakket), `干线航班起飞` en `干线航班已到达` (vlucht vertrokken, geland), `货物已进入清关流程` (bij de douane), `货物已清关放行` (vrijgegeven), `货物已到达目的站仓库` (in het bestemmingsmagazijn) en `货物出库前往配送中心安排最终派送` (onderweg naar de lokale vervoerder).

**Tijden.** ECMS geeft zijn eigen scans de klok en UTC-offset van het station dat ze uitvoerde, en Peek leest ze zo in. Scans van de lokale vervoerder die ECMS doorgeeft hebben een offset van nul: Peek leest ze als UTC, tenzij een scan uit die feed dan meer dan tien minuten na het registratiemoment van ECMS zou vallen; in dat geval leest Peek de tijden van die feed als lokale tijd, gedateerd op basis van de plaats. Een vluchtregel (`Flight departure`, `Flight arrival`) op precies middernacht geeft alleen de dag van de vlucht aan en verschijnt in Peek als die dag zonder tijdstip. Zie ook [een pakket uit China volgen](guide:tracking-from-china).

## Wie ECMS Express-pakketten bezorgt

Voor het laatste stuk zegt ECMS samen te werken "met betrouwbare lokale vervoerders". De tracker kan die vervoerder vermelden in een vak "Last Mile Delivery", als "LM Provider", met het eigen nummer van die vervoerder onder "LM Tracking No." en een link "Track with …". In de geschiedenissen in de code van Peek is de lokale vervoerder in de Verenigde Staten [SpeedX](carrier:speedx), waarvan ECMS de scans doorgeeft als `Parcel in transit during last mile delivery`.

**Hoe lang het duurt.** ECMS zegt dat dit afhangt van de herkomst, de bestemming en de gekozen dienst. Vanuit de Verenigde Staten geeft de dienstenpagina 3 tot 6 werkdagen aan naar het VK, 3 tot 11 naar Canada, 3 tot 8 naar Australië en 4 tot 8 naar de Europese Unie.

**Bezorgpogingen en afhalen** volgen de regels van de lokale vervoerder, dus vraag het die vervoerder: ECMS publiceert er geen voor ontvangers. Zie [gemiste bezorging](guide:missed-delivery).

## ECMS Express-pakket komt niet aan of tracking staat stil

**"We could not find a shipment for this tracking number."** De tracker van ECMS kent het nummer niet: een typfout, of de winkel heeft de gegevens nog niet naar ECMS gestuurd. Peek toont "Waiting for ECMS Express" en blijft controleren. Controleer het nummer; komt er na een paar dagen nog niets, vraag de verkoper dan of het pakket echt is verzonden. Kent ECMS het nummer na twee dagen nog steeds niet en vindt geen enkele trackingdienst het, dan meldt Peek dat, met de toevoeging dat een pakket uit het buitenland er dagen over kan doen om te verschijnen.

**Blijft hangen op `Virtual Manifest has been received`.** ECMS heeft de gegevens, maar nog niet het pakket. Vraag de winkel wanneer het pakket is afgegeven.

**Blijft hangen bij de douane.** Na `Shipment started customs clearance process.` wacht het pakket op de douane in jouw land. De FAQ van ECMS zegt dat bij DDU- of DAP-zendingen de ontvanger mogelijk invoerrechten en belastingen moet betalen vóór bezorging; bij DDP-zendingen betaalt de afzender die meestal vooraf. De Britse supportpagina van ECMS voegt toe dat ECMS pas bezorgt als invoerrechten en belastingen zijn betaald, en het pakket gaat terugsturen als de betaling niet binnen 30 dagen binnen is. Wordt er om betaling gevraagd, zie [pakketten vast bij de douane](guide:customs).

**Niets na `Shipment is tendering to third party carrier for final delivery.`** De lokale vervoerder heeft het pakket of krijgt het binnenkort, en zijn eigen tracking loopt mogelijk voor op die van ECMS. Zoek de naam en het nummer op in het vak "Last Mile Delivery" van ECMS en voeg, tenzij Peek het pakket daar al volgt, ook dat nummer toe aan Peek. Meer in [waarom tracking stopt met updaten](guide:tracking-not-updating).

**Bezorgd, maar niets ontvangen.** Vraag de lokale vervoerder waar het pakket is achtergelaten en meld het daarna aan de verkoper. Zie [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Verloren, beschadigd of verkeerde artikelen.** De FAQ van ECMS verwijst je naar de winkel of verkoper voor vervanging of terugbetaling. Alleen de verzender kan een claim indienen bij ECMS, schriftelijk binnen 30 dagen nadat ECMS het pakket heeft aangenomen, dus neem snel contact op met de winkel. Zie [verloren pakketten](guide:lost-parcel).

**Geretourneerd.** Redenen die ECMS noemt zijn verboden of beperkte goederen, onjuiste of onvolledige verzendgegevens, douaneproblemen, onbetaalde invoerrechten en belastingen, en een ontvanger die de douanestappen niet kan afronden. De regel `Return to origin` alleen is nog geen bewijs van een retour: komen er binnen een paar dagen geen scans van de lokale vervoerder, vraag het dan aan de verkoper. Zie [teruggestuurd naar afzender](guide:returned-to-sender).

**Bestelling annuleren of wijzigen.** ECMS kan dat niet: het is alleen de vervoerder. Vraag het aan de verkoper.

## ECMS Express-telefoonnummer en klantenservice

Op de pagina Contact Us vermeldt ECMS deze nummers voor Engelstalige landen, zonder tijdzone bij de openingstijden. Canada en Ierland hebben geen eigen vermelding.

- **Verenigde Staten**: +1 626 956 5388, customerserviceus@ecmsglobal.com, maandag tot en met vrijdag, 09:00 tot 18:00.
- **Verenigd Koninkrijk**: 01753 528888, cs.uk@ecmsglobal.com, maandag tot en met vrijdag, 08:30 tot 17:00.
- **Australië**: +61 2 8317 6262, cs.au@ecmsglobal.com, maandag tot en met vrijdag 11:00 tot 20:00, zaterdag 11:00 tot 15:00.
- **Berichtenformulier**: "Shipment Support" als aanvraagtype, met een veld voor het trackingnummer. Elke regio heeft ook een e-mailadres.

## Een ECMS Express-pakket volgen met Peek

[Peek](/) herkent een ECMS-nummer aan de vorm en vraagt daarmee de tracker van ECMS op. Er is geen account, postcode of telefoonnummer nodig.

De afbeeldingscontrole van ECMS is een optel- of aftreksom met getallen van één cijfer. Peek leest die zelf uit en probeert het bij een mislukking nog één keer met een nieuwe afbeelding. Antwoordt ECMS dan nog niet, dan vraagt Peek intussen trackingdiensten op en toont het de geschiedenis die zij hebben, in hun eigen woorden.

Peek toont de status, elke scan met plaats, regio en land, en het land van bestemming, nieuwste bovenaan, met alle tijden in de tijdzone van je apparaat; op peektracker.com en in de iPhone- en Android-apps eindigt de geschiedenis met "Times are in your time zone:" en de naam ervan. Het laat het referentienummer van de winkel en eventuele betaallinks uit het ECMS-overzicht weg en toont geen gewicht of verwachte bezorgdatum.

Wanneer het ECMS-overzicht een lokale vervoerder noemt die Peek kent, toont Peek "Delivery with" die vervoerder, met het nummer ervan wanneer de ECMS-scans dat geven. Zolang die vervoerder alleen de vooraanmelding heeft zonder eigen scan, staat er in plaats daarvan "Announced to …, not received yet". Leest Peek de eigen tracker van die vervoerder, dan vraagt het ook die op, en zodra die een scan toont die minstens zo recent is als de laatste van ECMS, volgt Peek het pakket daar en blijven de ECMS-scans behouden. Voeg anders de "LM Tracking No." als apart pakket toe: Peek volgt meer dan 5.500 vervoerders.

Zolang je het pakket geopend hebt, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten, en vanaf 6:00 uur lokale tijd op de dag waarop het pakket uitgaat voor bezorging tot elke 2 minuten, zolang de eigen tracker van ECMS antwoordt; anders elk uur. Op de bezorgdag controleert Peek na een paar uur zonder nieuws minder vaak. Via alleen trackingdiensten is dat elk uur, elke 3 uur na een rustige dag en tot elke 15 minuten op de dag waarop het pakket uitgaat voor bezorging zolang je het open hebt of meldingen aan staan. Zodra Peek het pakket bij de lokale vervoerder volgt, neemt het het ritme van die vervoerder over. Na twee dagen zonder nieuws (12 uur zolang het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Je kunt meldingen krijgen voor "Every scan", "Important steps" of "Delivery only". "Important steps" dekt de douanestap van ECMS, `Return to origin`, de bezorgrit, `Available for pickup` en de bezorging, maar niet de vluchten of magazijnscans. Peek kan geen contact opnemen met ECMS of de verkoper namens jou.

## Vragen over ECMS Express-tracking

### Wat is ECMS Express (易客满)?

Een internationaal expres- en logistiekbedrijf, opgericht in 2013, met eigen vestigingen op het Chinese vasteland, in Hongkong, Singapore, de VS, het VK, Europa, Zuid-Korea en Japan. Op de Chinese site staat de bedrijfsnaam vermeld als 天津易客满国际物流有限公司.

### Waar kan ik een ECMS Express-pakket volgen?

In het vak hierboven, of op de pagina "Track Your Shipment" op ecmsglobal.com nadat je de afbeeldingscontrole hebt doorlopen.

### Wie bezorgt ECMS Express-pakketten in mijn land?

Een lokale vervoerder waarmee ECMS samenwerkt en die de ECMS-tracker kan noemen onder "LM Provider". In de geschiedenissen in de code van Peek is dat SpeedX in de VS; controleer voor andere landen dat vak of vraag het aan de verkoper.

### Wat betekent "Shipment is tendering to third party carrier for final delivery"?

ECMS draagt je pakket over aan de lokale vervoerder die het bezorgt; het nummer daarvan kan daarna verschijnen onder "LM Tracking No." op de ECMS-tracker. Peek toont "In transit".

### Met wie neem ik contact op bij een vermist ECMS Express-pakket?

Eerst met de verkoper: de FAQ van ECMS verwijst ontvangers naar de winkel voor terugbetaling of vervanging, en alleen de verzender kan een claim indienen bij ECMS. Voor de bezorging zelf vraag je het de lokale vervoerder; ECMS vermeldt telefoonnummers in de VS, het VK en Australië.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – expresvervoer voor webwinkels
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – opgericht in 2013
- [易客满: 关于我们 (over ons)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, eigen vestigingen, bedrijfsnaam
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – lokale vervoerders voor het laatste stuk, looptijden vanuit de Verenigde Staten
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – afbeeldingscontrole, samenvattende termen, scans, vak "Last Mile Delivery", melding niet gevonden, link
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – vrachtbrief, invoerrechten en belastingen, retouren, annuleren, verloren pakketten, claims door de verzender binnen 30 dagen
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – regionale telefoonnummers en openingstijden, berichtenformulier
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – bezorging pas na betaling van invoerrechten en belastingen, retour na 30 dagen zonder betaling
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – namen, nummerindelingen, links, afbeeldingscontrole en herpoging, scanformuleringen in het Engels en Chinees en hun fasen, tijden, plaatsen, de lokale vervoerder en zijn nummer, wat Peek weglaat, trackingdiensten
:::
