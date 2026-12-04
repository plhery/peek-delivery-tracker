---
title: YWE (YanwenExpress) volgen: nummers, scans en contact
description: Volg een YWE (YanwenExpress)-pakket in de Verenigde Staten: hoe een YWE-nummer eruitziet, wat elke scan van hub tot deur betekent en wie je kunt vragen.
slug: ywe-pakket-volgen
published: 2026-12-04
updated: 2026-12-04
---

YWE (YanwenExpress, beheerd door Yanwen Express LLC) is een last-mile bezorgbedrijf in de Verenigde Staten: het brengt pakketten van zijn hubs naar je deur voor webwinkels, retailers en marktplaatsen. De nummers bestaan uit YWE en 14 cijfers: plak het jouwe in het vak hierboven, of in de eigen tracker van YWE op [yanwenexpress.com](https://www.yanwenexpress.com/tracking.html).

## YWE trackingnummer: hoe het eruitziet

De nummers van YWE zijn YWE en 14 cijfers, 17 tekens in totaal. Met verzonnen cijfers:

| Nummer | Wat het is |
| --- | --- |
| `YWE48291057364911` | YWE en 14 cijfers: een YWE-nummer. |
| `YWE4829105736491` | Slechts 13 cijfers: niet de indeling van YWE. Controleer op een ontbrekend cijfer; als geen enkele vervoerder ervoor antwoordt, zegt de pagina op peektracker.com "This starts like a YWE tracking number but is one character short, so it may be mistyped." |
| `YWLAX482910573649` | YW, drie letters en 12 cijfers: een nummer van [Yanwen](carrier:yanwen), geen YWE-nummer. |

Spaties en kleine letters maken niet uit wanneer je het nummer in Peek plakt.

**Waar je het vindt.** In de verzendmail van de winkel of op je bestelpagina. Kun je het niet vinden, zie [hoe je een trackingnummer vindt](guide:find-tracking-number).

**Een trackinglink.** Een link naar de tracker van YWE die eindigt op `?label=` en een nummer opent dat pakket. Je kunt de hele link in Peek plakken. De tracker van YWE accepteert tot 30 nummers tegelijk.

## Uitleg van YWE trackingstatussen

De tracker van YWE zet elke scan op een rij met datum en tijd, het verschil met GMT en de plaats en staat, nieuwste eerst. De scans zijn in het Engels. In de volgorde waarin een pakket ze krijgt:

| YWE zegt | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Shipping Order Created.` | De afzender heeft de bezorging bij YWE aangemeld. YWE heeft het pakket nog niet. | "Label created" |
| `Container picked up by YWE,LAX01 Awaiting Item.` | YWE heeft de container opgehaald waarmee je pakket invloog. Het pakket zelf is nog niet gescand. | "In transit" |
| `Container received` | De hub heeft de container ingenomen. | "In transit" |
| `Parcel received by in LAX01.` | De eerste eigen scan van het pakket bij de hub van YWE. `Parcel received by NJC01.`, zonder "in", is dezelfde scan bij een andere hub. | "In transit" |
| `Parcel departed from Facility.` | Het heeft de hub verlaten. | "In transit" |
| `Parcel received by transit facility.`, `In processing at transit facility.`, `Parcel departed from Transit Facility.`, `In transit to next facility.` | Bij een hub onderweg, vóór het station dat jouw gebied bedient. | "In transit" |
| `Parcel received by local  Facility.` | Bij het bezorgstation, het depot dat jouw gebied bezorgt. | "In transit" |
| `Parcel is out for delivery.` | Op de bezorgronde. | "Out for delivery" |
| `Parcel has been delivered.(Front door)` | Bezorgd. Tussen haakjes staat waar het pakket is achtergelaten. | "Delivered" |
| `Parcel delivery abnormal [Restricted Address].Parcel will be returned to the warehouse.` | De bezorging is mislukt om de reden tussen vierkante haken. Het pakket gaat terug naar het magazijn van YWE, niet naar de afzender. | "Delivery attempted" |
| `Parcel delivery failed [Wrong Address]. Parcel will be returned to the warehouse.` | Hetzelfde, geformuleerd als failed: terug naar het magazijn van YWE, vanwaar het pakket opnieuw op bezorging kan gaan. | "Delivery attempted" |
| `Return to sender` | Het pakket wordt teruggestuurd. Het heeft de afzender nog niet bereikt. | "Needs attention" |
| `Returned to sender, shipment has been received in sender warehouse.` | Terug bij de afzender. | "Returned to sender" |

**Codes, redenen en plaatsen.** `LAX01` en `NJC01` zijn hubcodes: scans bij andere hubs dragen daar hun eigen code. Op dezelfde manier is `[Restricted Address]` één reden voor een mislukte bezorging en `(Front door)` één plek waar een pakket wordt achtergelaten: andere scans geven andere redenen en plekken.

**Alert betekent niet altijd een probleem.** De tracker van YWE deelt pakketten op hun laatste scan in als Awaiting, Transit, Delivered, Alert en Returned. Hij plaatst `Parcel received by local  Facility.`, de ontvangst op het bezorgstation, onder Alert, ook al is het een normale stap. Peek toont het als "In transit".

**Andere formuleringen.** Een scan die niet in de tabel staat, verschijnt in Peek zoals YWE hem schreef, en Peek leest de fase waar mogelijk uit de woorden.

**Tijden.** Elke scan wordt geleverd met het verschil met GMT van de betreffende hub. Peek leest de tijden op die manier en toont ze allemaal in de tijdzone van je apparaat; op peektracker.com en in de iPhone- en Android-apps eindigt de geschiedenis met "Times are in your time zone:" en de naam ervan.

## Wie YWE-pakketten bezorgt

**Verenigde Staten.** YWE verzorgt de laatste mijl zelf, via wat de site "Delivery Service Partner networks nationwide" noemt: lokale bezorgteams die zich overal in de VS bij zijn netwerk aansluiten om pakketten voor hem te bezorgen of op te halen. In de code van Peek loopt een YWE-geschiedenis van de hub van YWE, of van het ophalen bij de afzender, tot je deur en noemt die geen andere vervoerder.

YWE zegt dat het in 2024 in Los Angeles is gestart en van plan is eind 2026 het grootste deel van de Verenigde Staten te dekken.

**Bezorgpogingen en afhalen.** YWE publiceert geen regels over het aantal pogingen, afwezigheidskaartjes of afhaalpunten. Na een mislukte poging zegt de scan dat het pakket teruggaat naar het magazijn van YWE. Om te vragen naar een nieuwe bezorging mail je YWE (hieronder) met het trackingnummer, je volledige adres en eventuele bezorginstructies. Zie [gemiste bezorging](guide:missed-delivery).

**VK, Ierland, Canada en Australië.** YWE noemt geen dienst buiten de Verenigde Staten. Als je een YWE-nummer kreeg voor een pakket naar een ander land, vraag de verkoper dan welke vervoerder het daar bezorgt.

**YWE en Yanwen.** [Yanwen](carrier:yanwen) is in Peek een aparte vervoerder met eigen nummers en tracker, en de site van YWE zegt niet of de twee met elkaar verbonden zijn. Wanneer de tracker van Yanwen YanwenExpress als distributeur van een pakket noemt en er een YWE-nummer voor geeft, toont Peek "Delivery with YWE" en vraagt ook de tracker van YWE op. Zolang YWE alleen de aanmelding van het pakket heeft, zonder eigen scan, toont Peek in plaats daarvan "Announced to YWE, not received yet". Zodra YWE een scan toont die minstens zo recent is als de nieuwste van Yanwen, volgt Peek het pakket op de tracker van YWE en bewaart de scans van Yanwen.

## YWE-pakket komt niet aan of tracking zit vast

**`NOT_FOUND`.** De tracker van YWE toont dit voor een nummer waarvoor hij geen scans heeft en noemt mogelijke oorzaken: het pakket is nog niet aangenomen of gescand, het nummer is fout, of het is zo lang geleden verzonden dat de tracking verdwenen is. Peek toont "Waiting for YWE" en blijft controleren. Controleer het nummer aan de hand van het bericht van de verkoper: YWE en 14 cijfers. Komt er na een paar dagen niets, vraag de verkoper dan of het pakket is verzonden.

**Vast op `Shipping Order Created.`** YWE heeft de gegevens van de bezorging, niet het pakket. YWE scant een pakket voor het eerst wanneer hij het bij de afzender ophaalt of in zijn Amerikaanse hub ontvangt, vraag de verkoper dus waar het pakket nu is en wanneer het is verzonden. Als het vanuit China is verzonden, zie [een pakket uit China volgen](guide:tracking-from-china).

**Vast op `Container picked up by YWE,LAX01 Awaiting Item.`** YWE heeft de container, maar heeft je pakket er nog niet uit gescand.

**`Parcel delivery abnormal` of `Parcel delivery failed`.** De bezorging mislukte om de reden tussen vierkante haken en het pakket gaat terug naar het magazijn van YWE. Mail YWE met het nummer, je volledige adres en eventuele bezorginstructies, en informeer de verkoper.

**`Return to sender`.** Het pakket is op de terugweg. Zodra `Returned to sender, shipment has been received in sender warehouse.` verschijnt, heeft de afzender het. Vraag de verkoper om een terugbetaling of een nieuw pakket. Zie [teruggestuurd naar afzender](guide:returned-to-sender).

**Bezorgd, maar niets ontvangen.** De haakjes in de bezorgscan, zoals `(Front door)`, geven aan waar het is achtergelaten. Bij een bezorgd pakket heeft de tracker van YWE een link "view receipt": voer je ZIP-code in als "Recipient's postal code" om de bezorgfoto's te zien, als die er zijn. Mail daarna YWE en informeer de verkoper. Zie [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Verloren.** Accounts bij YWE zijn alleen voor bedrijven, dus het bedrijf dat de bezorging boekte is klant van YWE, niet jij. Vraag de verkoper of de marktplaats om een terugbetaling of een nieuw pakket. De site van YWE vermeldt geen claimproces voor ontvangers. Zie [verloren pakketten](guide:lost-parcel), en meer in [waarom tracking stopt met bijwerken](guide:tracking-not-updating).

## YWE contactnummer en klantenservice

Zoals gelezen op 10 november 2026 vermeldt de Engelstalige site van YWE:

- **E-mail**: een adres in de voettekst van elke pagina. Door erop te klikken zie je wat je moet sturen: je vraag, het trackingnummer, en in de tekst van de mail je volledige adres, eventuele bezorginstructies, je telefoonnummer en e-mailadres, en waar je om vraagt.
- **Telefoon**: geen. De pagina Customer support zegt "Calling us for further enquiries", maar toont geen nummer en geen openingstijden.
- **FAQ's**: op de pagina Customer support, geschreven voor bezorgpartners in plaats van voor mensen die op een pakket wachten.

Voor je bestelling vraag je de verkoper. Voor de bezorging zelf mail je YWE.

## Een YWE-pakket volgen met Peek

[Peek](/) herkent een YWE-nummer aan zijn vorm, YWE en 14 cijfers, die geen enkele andere vervoerder in zijn catalogus gebruikt, en vraagt daarmee de tracker van YWE op. Een link naar de tracker van YWE werkt ook. Er is geen account, postcode of telefoonnummer nodig.

Peek toont de status, elke scan met plaats, staat en land, en het tijdstip van de bezorging. Dubbele scans worden weggelaten. Als een bezorgscan noemt wie het pakket aannam, blijft die naam voor jou in die scan staan; een gedeelde link toont de bezorging zonder de naam.

De tracker van YWE kan tijdens transport ook een verwachte bezorgdatum, een kaart met de positie van de chauffeur en de bezorgfoto's tonen. Peek laat die weg, evenals de straatregels van een scanlocatie. Het toont geen verwachte bezorgdatum.

De tracker van YWE noemt geen andere vervoerder, dus bij een pakket dat met zijn YWE-nummer is toegevoegd toont Peek geen "Delivery with"-regel en blijft tot de bezorging bij de tracker van YWE. Als de tracker van YWE niet bereikbaar is, vraagt Peek ondertussen trackingdiensten.

Zolang je het pakket open hebt, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten, en tot elke 2 minuten vanaf 6:00 uur lokale tijd op de dag dat het pakket uit voor bezorging gaat, zolang de eigen tracker van YWE antwoordt (alleen via trackingdiensten elk uur, elke 3 uur na een rustige dag en tot elke 15 minuten op die dag); anders elk uur. Na twee dagen zonder nieuws (12 uur zolang het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Het kan je melden bij elke scan, alleen belangrijke stappen (bezorging, afhaling, douane, gemiste pogingen en retouren) of "Delivery only". Het kan niet namens jou contact opnemen met YWE of de verkoper.

## Vragen over YWE-tracking

### Wat is YWE (YanwenExpress)?

Een last-mile bezorgbedrijf in de Verenigde Staten, beheerd door Yanwen Express LLC. Het bezorgt pakketten voor webwinkels, retailers en marktplaatsen via een netwerk van lokale bezorgteams en zegt in 2024 in Los Angeles te zijn begonnen.

### Is YWE hetzelfde als Yanwen?

Peek behandelt ze als twee vervoerders: Yanwen heeft eigen nummers en een eigen tracker, en de site van YWE zegt niet of de twee met elkaar verbonden zijn. Wanneer de tracker van Yanwen YanwenExpress als distributeur van een pakket noemt en er een YWE-nummer voor geeft, volgt Peek dat nummer ook op de tracker van YWE.

### Waar kan ik een YWE-pakket volgen?

In het vak hierboven, of op de tracker van YWE op yanwenexpress.com, die tot 30 nummers tegelijk accepteert. Gebruik het volledige nummer: YWE en 14 cijfers.

### Wat betekent "Container picked up by YWE"?

YWE heeft de container opgehaald waarmee je pakket invloog. De code na de komma, zoals LAX01, noemt de hub. De eigen scan van je pakket, `Parcel received by in LAX01.`, komt later. Peek toont "In transit" voor beide.

### Met wie neem ik contact op over een vermist YWE-pakket?

Eerst de verkoper: die boekte de bezorging bij YWE. YWE beantwoordt vragen per e-mail, op het adres in de voettekst van zijn site, met het trackingnummer. Het toont geen telefoonnummer.

:::sources
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – last-mile bezorging in de Verenigde Staten via Delivery Service Partner-netwerken, 30 nummers tegelijk, e-mail in de voettekst en wat te sturen
- [YanwenExpress: About us](https://www.yanwenexpress.com/about.html) – Los Angeles in 2024, grootste deel van de Verenigde Staten tegen eind 2026
- [YanwenExpress: Tracking](https://www.yanwenexpress.com/tracking.html) – scans met hun verschil met GMT, plaats en staat, de categorieën Awaiting, Transit, Delivered, Alert en Returned, NOT_FOUND en mogelijke oorzaken, het bezorgvenster, de kaart van de chauffeur, "view receipt" met de postcode van de ontvanger, 30 nummers
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – geen telefoonnummer of openingstijden getoond, FAQ's voor bezorgpartners
- [YanwenExpress: Join us](https://www.yanwenexpress.com/joinus.html) – bezorgteams in de hele Verenigde Staten die zich aansluiten bij het netwerk
- [YanwenExpress: Privacy Policy](https://customer-portal.yanwenexpress.com/agreement/Yanwen_privacy_policy) – Yanwen Express LLC, accounts alleen voor bedrijven
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – namen, vorm van YWE-nummers, de tracker en zijn link, scanformuleringen en hun fasen, hubcodes, redenen en plaatsen, de indeling onder Alert, verschillen met GMT, plaatsen en namen die Peek bewaart of weglaat, wat Peek weglaat, geen andere vervoerder in de geschiedenis van YWE, de overdracht van Yanwen wanneer die YanwenExpress noemt
:::
