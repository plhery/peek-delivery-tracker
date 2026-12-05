---
title: R+L Carriers volgen: PRO-nummers, statussen en claims
description: Volg een vrachtzending van R+L Carriers met PRO-nummer: formaat en controlecijfer, Shipment Delayed en Not Found, contact 800-543-5589 en claims.
slug: rl-carriers-pakket-volgen
published: 2026-12-04
updated: 2026-12-04
---

Volg een Amerikaanse vrachtzending van R+L Carriers (R&L Carriers) met zijn PRO-nummer: negen cijfers, of twee letters en zeven cijfers, eindigend op een controlecijfer (soms geschreven met een streepje of een voorafgaande `I`). Plak het PRO-nummer in het vak hierboven, of voer tot 25 PRO-nummers of afhaalverzoek-ID's in op de shipment tracing-pagina op rlcarriers.com. Als je vracht vertraagd, vermist of beschadigd is, begin dan bij de winkel of verzender die het heeft geboekt, of bel R+L Carriers op 800-543-5589.

## R+L Carriers-trackingnummer: het PRO-nummer

De tracer van R+L zoekt vracht op via het PRO-nummer. Peek kent deze vormen ervoor. Met verzonnen cijfers:

| Nummer (verzonnen) | Wat het is |
| --- | --- |
| `48291057-3` | Negen cijfers, waarvan het laatste een controlecijfer is, hier geschreven na een streepje. |
| `482910573` | Hetzelfde PRO-nummer zonder het streepje. |
| `RL482910-5` | Twee letters en zeven cijfers, het laatste een controlecijfer. Het kan ook zonder streepje worden geschreven. |
| `I482910573` | Een PRO zoals de tracer van R+L het schrijft, met een `I` ervoor. De `I` hoort niet bij het nummer: Peek neemt het PRO met of zonder aan. |

De tracer van R+L controleert het laatste cijfer, zodat een verkeerd ingetypt cijfer kan worden opgemerkt (zie hieronder). Peek verwijdert spaties en streepjes voordat het R+L vraagt. Zijn catalogus kent R+L Carriers ook als R&L Carriers, R and L Carriers en RL Carriers.

**Waar je het vindt.** In de verzendmail van de winkel of op je bestelpagina; bij vracht tussen bedrijven vraag je het bedrijf dat het verzond. Zie [hoe je je trackingnummer vindt](guide:find-tracking-number).

**Andere vervoerders met dezelfde vorm.** Alleen negen cijfers passen ook bij [TNT](carrier:tnt), TForce Freight en XPO, en een `I` gevolgd door negen cijfers past bij [Australia Post](carrier:australia-post). Als je e-mail een van hen noemt, volg het daar. Meer in [formaten van trackingnummers](guide:tracking-number-formats).

## Wat de trackingstatussen van R+L Carriers betekenen

De tracer van R+L vat de zending samen boven de geschiedenis en vermeldt daarna elke regel met een datum en tijd. Terminals worden bij plaats en staat genoemd. De regels dragen geen code: Peek leest hun bewoording. In de volgorde waarin een zending ze krijgt, waarbij de puntjes staan voor een plaats en staat of een terminal:

| R+L zegt | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Picked Up in …` | R+L heeft de vracht bij de verzender opgehaald, in de plaats van de verzender. Peek toont de volledige tekst, maar neemt de plaats niet over als locatie van de regel. | "Received by carrier" |
| `Arrived at origin terminal` | Het heeft de R+L-terminal aan de kant van de verzender bereikt. | "In transit" |
| `Departed … in route to …` | Het is van de ene terminal vertrokken naar de volgende, of naar de bestemmingsterminal. | "In transit" |
| `Arrived at …` | Het heeft een terminal onderweg bereikt, genoemd bij zijn plaats. | "In transit" |
| `Arrived at destination terminal` | Het is op de terminal aan jouw kant, de laatste stop voor bezorging. | "In transit" |
| `Shipment Delayed` | Iets heeft het opgehouden. De samenvatting van R+L noemt de zending dan vertraagd en behoudt een verwachte bezorgdag. | "In transit" |
| `Delivered` | Bezorgd. | "Delivered" |

**De samenvatting.** Boven de regels noemt de tracer van R+L de zending onderweg, vertraagd of bezorgd. Wanneer die samenvatting verder is dan de regels, volgt Peek de samenvatting: een zending die als bezorgd wordt samengevat toont "Delivered", ook als de nieuwste regel dat niet zegt. Wanneer de tracer wel een samenvatting heeft maar nog geen regels, toont Peek alleen de status.

De code van Peek kent geen R+L-formulering voor uit voor bezorging, een gemiste bezorging, een probleem of een retour. Andere regels volgen de regels die Peek voor elke vervoerder gebruikt. Een regel die geen van hen herkent, verschijnt toch zoals geschreven en telt als nieuws dat de vracht beweegt ("In transit"); na een bezorging verandert hij niets. Meer in [trackingstatussen uitgelegd](guide:tracking-statuses).

## Hoe R+L Carriers bezorgt

Terwijl de vracht beweegt, geeft de tracer van R+L een verwachte bezorgdag, en Peek toont die totdat de zending is bezorgd. De tracer van R+L noemt geen andere vervoerder voor de bezorging en de code van Peek draagt de zending aan niemand over.

Deze pagina geeft geen bezorgtijden, bezorgafspraken, pogingen of regels voor het ophalen van vracht op een terminal. Vraag de winkel of het bedrijf dat de vracht boekte hoe en wanneer die bij je deur komt: zij beheren de boeking bij R+L.

## Zending van R+L Carriers niet gevonden, te laat, beschadigd of kwijt

**Niet gevonden.** Voor een PRO dat hij niet kent, antwoordt de tracer van R+L met `No records found for Number:` gevolgd door het PRO met een `I` ervoor. Peek toont dan "Waiting for R+L Carriers" voor een PRO onder R+L Carriers en vraagt later opnieuw. Controleer elk cijfer met de e-mail van de winkel. Als het nummer klopt, vraag de verzender dan of R+L de vracht heeft opgehaald.

**Een cijfer is fout.** Voor een PRO waarvan het controlecijfer niet klopt, antwoordt de tracer van R+L met het PRO gevolgd door `Pro number failed check digit validation.` Peek toont dan "Check the tracking number". Vergelijk het nummer cijfer voor cijfer met de e-mail van de winkel of de verzendpapieren.

**Vertraagd of werkt niet bij.** Na `Shipment Delayed` houdt Peek de zending op "In transit" met de verwachte dag van R+L. Na vier dagen zonder nieuwe regel krijgt een zending op "Received by carrier" of "In transit" een markering met de dag van de laatste regel ("No tracking update since Mon 12 Oct"). Vraag het de winkel of de verzender. Zie [tracking die niet bijwerkt](guide:tracking-not-updating).

**Beschadigd, incompleet of kwijt.** Vertel het eerst aan de winkel of afzender: zij boekten de vracht. Voor vracht die een transportbedrijf tussen Amerikaanse staten vervoert, legt de federale wet deze regels vast:

- De vervoerder is aansprakelijk voor het werkelijke verlies of de schade aan de vracht jegens degene die volgens het ontvangstbewijs of de vrachtbrief (bill of lading) recht op vergoeding heeft. Zijn aansprakelijkheid kan beperkt zijn tot een waarde die de verzender heeft opgegeven of schriftelijk met de vervoerder is overeengekomen.
- Een vervoerder mag niet minder dan 9 maanden geven om een claim in te dienen, en niet minder dan 2 jaar om naar de rechter te stappen, gerekend vanaf de dag waarop hij schriftelijk aangeeft enig deel van de claim af te wijzen. De vrachtbrief of het contract bepaalt de werkelijke termijn.
- Een claim is een schriftelijk verzoek, binnen die termijnen bij de vervoerder ingediend, dat de zending identificeert, de vervoerder aansprakelijk stelt en een bepaald of bepaalbaar geldbedrag vraagt. Een aantekening van schade of tekort op het afleverbewijs geldt op zichzelf niet als een claim.
- Wanneer de vervoerder ze nodig heeft, gaat de claim vergezeld van de vrachtbrief, bewijs van de vrachtkosten en de factuur. Voor een volledig collo of een zending die nooit aankwam, krijgt de vervoerder, als hij het verlies niet anders kan bevestigen, een gewaarmerkte schriftelijke verklaring van de geadresseerde (consignee) dat de vracht niet via een andere weg is aangekomen.
- De vervoerder bevestigt een claim schriftelijk binnen 30 dagen. Hij betaalt, wijst af of doet een vast schriftelijk aanbod binnen 120 dagen; lukt dat niet, dan schrijft hij op dat moment en daarna elke 60 dagen over de status van de claim.

Als tracking `Delivered` zegt en er is niets gekomen, zie [bezorgd maar niet ontvangen](guide:delivered-not-received). Meer in [beschadigde pakketten](guide:damaged-parcel) en [verloren pakketten](guide:lost-parcel).

## Klantenservice en contact van R+L Carriers

Zoals gelezen op de website van R+L Carriers op 17 november 2026:

- **Telefoon:** 800-543-5589, het nummer dat R+L bovenaan zijn pagina's geeft.
- **R+L Cares:** een formulier op de site van R+L voor een openstaand probleem, een vraag of feedback; R+L zegt dat het rechtstreeks naar de directie gaat.
- **Claims:** de site van R+L linkt naar Cargo Claims, zijn instructies voor het indienen van een vrachtclaim.

R+L vervoert de vracht voor degene die haar geboekt heeft, dus vraag die eerst: de winkel voor een online bestelling, het verzendende bedrijf voor vracht tussen bedrijven. Zij beheren de boeking en kunnen het met R+L opnemen.

## Volg een zending van R+L Carriers met Peek

De vorm van een negencijferig PRO zegt Peek niet dat het van R+L is: negen cijfers passen ook bij andere vervoerders. Plak het toch: Peek volgt meer dan 5.500 vervoerders. Voor twee letters en zeven cijfers vraagt Peek meteen R+L en toont "R+L Carriers has this parcel." wanneer R+L het PRO kent. Voor negen cijfers getypt met het streepje voor het controlecijfer zet Peek R+L tussen de vervoerders die passen en vraagt het samen met TNT, TForce Freight en XPO. Peek laat het streepje vallen zodra je het nummer toevoegt, en voor negen cijfers zonder streepje vraagt het TNT, TForce Freight en XPO wanneer het nummer hun controle doorstaat, maar niet R+L: druk op "Change" en zoek op naam naar R+L Carriers. Gebruik bij een al toegevoegde zending "Change carrier". Als een trackingdienst de vracht daarna ziet bewegen en R+L Carriers noemt, zet Peek de zending onder R+L en vraagt hij bij latere controles de tracer van R+L.

Met de `I` ervoor past het nummer bij R+L Carriers en Australia Post: Peek vraagt R+L, niet Australia Post, en zet de zending onder R+L wanneer R+L het PRO kent. Een link naar de shipment tracing-pagina van R+L met het PRO erin (`pro=`) werkt ook: Peek noemt meteen R+L ("Detected carrier").

Peek vraagt de tracer van R+L alleen op basis van het PRO: geen account of postcode. Het toont de status, elke regel (met de plaats en staat van de terminal wanneer de regel die noemt), de verwachte bezorgdag en het gewicht in je eigen eenheden (R+L geeft ponden). Het toont jou de naam van de ontvanger en, zolang de zending onderweg is, de plaats van de ontvanger op de kaart (een gedeelde link laat beide weg). Het laat het aantal colli, referenties, de verzender, de rest van het adres van de geadresseerde, het vrachtbriefnummer en documenten weg. De tracer van R+L geeft Peek geen afleverbewijs. "Open the R+L Carriers website", op de pagina van de zending, opent het PRO in de tracer van R+L.

Wanneer de tracer van R+L niet bereikbaar is of de zending niet kan lezen, vraagt Peek [trackingdiensten](guide:universal-tracker) en toont hun geschiedenis, in hun eigen woorden.

De regels van R+L hebben een datum en tijd, maar geen tijdzone. Peek leest elke regel op de klok van de plaats van zijn terminal, anders van de staat van de terminal (de voornaamste als een staat er meerdere heeft), anders van de regel ervoor of erna, anders op Eastern Time, en toont elk tijdstip in de tijdzone van jouw apparaat.

Peek controleert tot elke 10 minuten terwijl je de zending open hebt, of op de bezorgdag met meldingen aan, zolang de eigen tracker van R+L antwoordt (alleen via trackingdiensten elk uur, elke 3 uur na een stille dag en tot elke 15 minuten op de bezorgdag); anders, en zodra een zending twee dagen geen nieuwe regel heeft gehad (12 uur terwijl ze nog "Label created" of "Received by carrier" toont), controleert het elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor de zending uit en heeft niemand het afgelopen uur Peek of de link van de zending geopend, dan controleert Peek die elke 6 uur, ook als die uit voor bezorging is. Het kan je melden bij "Every scan", "Important steps" of "Delivery only". Peek kan geen contact opnemen met R+L, de winkel of de verzender voor jou, geen bezorging boeken en geen claim indienen.

## Vragen over R+L Carriers-tracking

### Wat is een R+L Carriers PRO-nummer en waar vind ik het?

Een PRO-nummer is het vracht-trackingnummer van R+L Carriers: negen cijfers, of twee letters en zeven cijfers, waarbij het laatste cijfer een controlecijfer is (soms getoond na een streepje, of met een voorafgaande `I` in de tracer van R+L). Je krijgt het uit de verzendmail van de winkel of van het bedrijf dat de vracht heeft geboekt.

### Waarom zegt R+L Carriers "No records found for Number" of dat het controlecijfer is mislukt?

`Pro number failed check digit validation.` betekent dat minstens één cijfer verkeerd is getypt: vergelijk elk cijfer met de verzendmail. `No records found for Number:` betekent dat de tracer van R+L nog geen gegevens heeft — controleer of de e-mail R+L Carriers noemt en vraag de verzender of R+L de vracht heeft opgehaald.

### Wat betekent "Shipment Delayed" bij R+L Carriers-tracking?

Iets heeft de vracht onderweg opgehouden en de regel geeft geen reden. De samenvatting van R+L merkt de zending als vertraagd aan met behoud van een verwachte bezorgdag, en Peek houdt haar op "In transit" — vraag de winkel of verzender om een update.

### Wat is het telefoonnummer van de klantenservice van R+L Carriers?

Bel 800-543-5589 (vermeld bovenaan de website van R+L Carriers), of dien het formulier R+L Cares in op rlcarriers.com voor onopgeloste problemen. Neem bij een online bestelling eerst contact op met de winkel of verzender, omdat zij de vrachtboeking beheren.

### Hoe lang heb ik om een vrachtclaim in te dienen bij R+L Carriers?

Voor interstatelijke vracht in de VS laat de federale wet (49 U.S.C. 14706 en 49 CFR Part 370) een vervoerder niet minder dan 9 maanden geven om een schriftelijke claim in te dienen, en niet minder dan 2 jaar om te procederen nadat hij enig deel ervan schriftelijk heeft afgewezen, en de vrachtbrief of het contract stelt de werkelijke termijn; vervoerders moeten een claim binnen 30 dagen bevestigen en binnen 120 dagen afhandelen of bijwerken. Begin bij degene die de vracht heeft geboekt en bekijk de pagina Cargo Claims van R+L.

:::sources
- [Universal Parcel Scraper: R+L Carriers](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/rl-carriers) – namen, PRO-vormen en de `I` ervoor, trackinglinks, formuleringen van de tracer en hun stappen, de samenvatting, antwoorden bij niet gevonden en controlecijfer, verwachte bezorgdag, gewicht, tijdzones, wat Peek weglaat
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vervoerders die de vormen delen, geen overdracht, trackingdiensten als terugval
- [R+L Carriers: Shipment Tracing](https://www.rlcarriers.com/freight/shipping/shipment-tracing) – PRO-nummer of afhaalverzoek-ID, tot 25 nummers, andere referenties met MyRLC (gelezen 17 november 2026)
- [R+L Carriers: R+L Cares](https://www.rlcarriers.com/contact/rl-cares) – het formulier voor problemen, vragen en feedback, verstuurd naar de directie van R+L; 800-543-5589 bovenaan de pagina; de link Cargo Claims naar instructies voor het indienen van een vrachtclaim (gelezen 17 november 2026)
- [GovInfo: 49 U.S.C. 14706, Liability of carriers under receipts and bills of lading](https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleIV-partB-chap147-sec14706.htm) – aansprakelijkheid jegens degene die recht heeft op grond van de vrachtbrief, beperkte waarde, 9 maanden voor een claim en 2 jaar voor een rechtszaak
- [GovInfo: 49 CFR Part 370, Investigation and voluntary disposition of loss and damage claims and processing salvage](https://www.govinfo.gov/content/pkg/CFR-2025-title49-vol5/xml/CFR-2025-title49-vol5-part370.xml) – wat een claim bevat, aantekeningen op afleverbewijzen, ondersteunende documenten, 30, 120 en 60 dagen
:::
