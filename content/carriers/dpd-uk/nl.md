---
title: DPD UK volgen: statussen, Pickup-shops en contact
description: Volg een DPD UK-pakket met je pakketnummer of niet-thuis-kaart: betekenis van statussen, 1-uurs Predict-tijdvakken, 6.000+ Pickup-shops en 0121 275 0500.
slug: dpd-uk-pakket-volgen
published: 2026-12-03
updated: 2026-12-25
---

DPD UK (onderdeel van Geopost en de La Poste-groep) bezorgt pakketten door heel het Verenigd Koninkrijk voor webwinkels. Volg je pakket op [de trackingpagina van DPD](https://track.dpd.co.uk/) met het pakketnummer (de geziene nummers hebben 14 cijfers, veel beginnen met `1550` of `1597`) of het nummer en de postcode op het "sorry we missed you"-kaartje, of plak het pakketnummer in het vak hierboven. Op de bezorgdag stuurt DPD Predict een tijdvak van één uur per sms en e-mail, waarmee je kunt omleiden naar een buur, een veilige plek of een van de meer dan 6.000 DPD Pickup-shops.

## Waar staat mijn DPD-trackingnummer?

De winkel die het pakket heeft verstuurd heeft het nummer. Je kunt ook op de link in de e-mail of sms van DPD tikken. Als de chauffeur een "sorry we missed you"-kaartje heeft achtergelaten, staat het nummer naast de barcode, en de trackingpagina van DPD accepteert ook dat kaartnummer. Kwijtgeraakt? Zie [hoe je je trackingnummer vindt](guide:find-tracking-number).

De eigen pagina's van DPD beschrijven het nummerformaat niet. De pakketnummers die bij DPD UK worden gezien hebben 14 cijfers, en veel beginnen met `1550` of `1597`; de pagina van DPD kan er nog een controleteken achter zetten.

| Nummer (verzonnen) | Wat het is |
| --- | --- |
| `15501234567890` | Een DPD UK-pakketnummer: 14 cijfers beginnend met `1550` (of `1597`). |
| `15501234567890Q` | Hetzelfde nummer met het controleteken van DPD aan het eind. |
| `19999999999980` | Willekeurige andere 14 cijfers: kan DPD UK, een ander DPD-land of een andere vervoerder zijn. |

Andere DPD-landen gebruiken ook 14 cijfers, net als [DHL eCommerce UK](carrier:dhl-ecommerce-uk), SEUR en BRT, dus de cijfers alleen bewijzen niet wie je pakket heeft. De berichten van DPD doen dat wel: de sms'jes komen tegenwoordig van "DPD UK" (of "DPD Local" of "DPDgroup UK"), met de naam van de winkel in de tekst. DPD Local is het zustermerk van DPD. In Ierland gaan pakketten met [DPD Ireland](carrier:dpd-ie), dat eigen nummers gebruikt.

## DPD-trackingstatussen uitgelegd

De tracking van DPD UK is alleen in het Engels. Dit zijn de regels die de meeste pakketten op volgorde tonen:

| DPD zegt | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `We've received your order details, but have not yet received your parcel` | De winkel heeft de bezorging aangemeld. DPD heeft het pakket nog niet. | "Label created" |
| `We've received your order details, and we're expecting your parcel shortly` | Het label is aangemeld en DPD verwacht dat de afzender het pakket afgeeft bij een DPD Pickup Shop. | "Label created" |
| `Your parcel has been dropped off at a DPD Pickup Shop` | Het pakket is afgegeven bij een DPD Pickup Shop. | "Received by carrier" |
| `We have your parcel and it's on its way to our depot`, `We have your parcel and it's on its way to you` | DPD heeft het opgehaald en brengt het naar een depot, of verder jouw kant op. | "In transit"; de depotregel toont "Received by carrier" wanneer er geen afgifte bij een Pickup Shop aan voorafging |
| `Your parcel has arrived at our depot`, `Your parcel is at our depot` | In een DPD-depot, bij de sortering. | "In transit" |
| `Your parcel is at our depot ready for delivery` | In het depot, klaar voor de bezorgrit. Later leest dezelfde regel `Your parcel is at our depot`. | "In transit" |
| `A notification has been sent to advise you when the delivery will take place` | DPD heeft je een sms of e-mail gestuurd met de bezorgdag of het tijdvak van één uur. | De vorige status blijft staan |
| `As requested, your parcel will now be delivered on Thu 05 November 2026 at 11:00` | Je koos een andere bezorgdag, soms met een tijdstip. Dag en uur variëren. | De vorige status blijft staan |
| `Your parcel will be with you today`, `Your parcel will be with you today between 14:18 and 15:18` | Vandaag onderweg voor bezorging, met het verwachte tijdvak als DPD dat geeft. De tijden variëren. | "Out for delivery" |
| `As requested, your parcel will now be left in your selected safe place` | Jij (of je DPD-appinstellingen) koos een veilige plek en de chauffeur legt het daar neer. | De vorige status blijft staan |
| `We missed you. Your driver won't be back today but we'll be back Wed 28 October with your parcel` | De chauffeur kon niet bezorgen en komt terug op de dag die DPD noemt; de dag varieert. De regel van DPD noemt ook de naam van de chauffeur, die Peek weglaat. | "Delivery attempted" |
| `Your parcel has been delivered` | Bezorgd. De kopregel voegt tijd en dag toe. | "Delivered" |
| `Your parcel is waiting for you at home (left in safe place)` | Bezorgd en achtergelaten op je veilige plek. | "Delivered" |
| `Your delivery has been cancelled` | De afzender heeft de bezorging geannuleerd. DPD vraagt je contact op te nemen met de genoemde winkel. | "Needs attention" |

`We have X-rayed your parcel as part of our normal security procedures` is een routinecontrole: je hoeft niets te doen ("In transit" in Peek). Bij een pakket dat DPD UK naar het buitenland stuurt, betekent `Your parcel has left our sortation facility and is on it's onwards journey` (spelling van DPD) dat het het Verenigd Koninkrijk heeft verlaten, en daarna toont het verloop de regels van de bezorgpartner: `The parcel is in transit to its final destination`, `The parcel is undergoing customs clearance` en `Duties and Taxes paid` ("At customs" in Peek), `The parcel has now cleared customs`, `The parcel has arrived at the delivery depot`, `The parcel is on the vehicle for delivery` ("Out for delivery") en `The parcel has been delivered` ("Delivered"). De regels zonder stap tussen haakjes worden getoond als "In transit".

## DPD-bezorgopties, Pickup-shops en gemiste bezorgingen

**Predict.** DPD stuurt een bezorgvak van één uur per sms en e-mail. Dat komt op de bezorgdag zodra de chauffeur de bus heeft geladen, meestal vóór 12:00 uur. Een live kaart verkleint het daarna tot een tijdvak van 15 minuten. Je kunt het tijdvak zelf niet wijzigen.

**De bezorging wijzigen.** De avond ervoor en op de dag zelf kun je via de sms, e-mail of DPD-app een andere dag, een buur, een veilige plek of een DPD Pickup Shop kiezen, of upgraden naar bezorging vóór 10:30 of vóór 12:00 uur, in de middag, of op zaterdag of zondag. Als de afzender om een handtekening vroeg, worden sommige van deze opties niet aangeboden. Om het naar [een ander adres](guide:change-delivery-address) te sturen, neem je contact op met de winkel.

**Niet thuis.** DPD probeert automatisch een buur. Volgens de voorwaarden is dat iemand die binnen 50 meter lopen woont of werkt. Je kunt vooraf een voorkeursbuur of veilige plek opgeven. Anders laat de chauffeur een kaartje achter en kun je met je referentienummer en postcode een nieuwe datum, een veilige plek, een buur of een Pickup Shop kiezen. De pagina's van DPD vermelden niet hoeveel pogingen het doet. Was je wel thuis en kwam de chauffeur niet, dan laat de trackingpagina van DPD zien waar de chauffeur het "sorry we missed you"-kaartje achterliet en kun je opnieuw bezorgen of ophalen kiezen; de chauffeur kan diezelfde dag niet terugkomen. Zegt de tracking bezorgd maar vind je het pakket niet? Kijk eerst op je veilige plek en bij de buren, omdat DPD automatisch een buur probeert, en zie daarna [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Pickup-shops.** DPD heeft meer dan 6.000 Pickup-shops, waaronder filialen van Sainsbury's, Post Office, Co-op, Morrisons, Argos en Matalan. Een pakket dat je daarheen omleidt ligt meestal de volgende dag klaar. Neem twee identiteitsbewijzen mee: een identiteitsbewijs met foto en iets met je adres, zoals een energierekening. De trackingpagina van DPD toont de datum waarvóór je het moet ophalen; DPD publiceert geen vast aantal dagen. De DPD-app biedt ook bezorging in een pakketkluis.

## DPD-pakket niet bezorgd, vertraagd of beschadigd

**Vertragingen.** De bezorgtijden van DPD zijn schattingen. Bij een vertraging in jouw regio kan de trackingpagina dat tonen met een nieuwe verwachte datum, en de [Service Disruption-pagina](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) van DPD controleert je postcode. Gebeurt er dagenlang niets, lees dan [waarom tracking niet meer bijwerkt](guide:tracking-not-updating) en vraag het de winkel.

**Kwijt of beschadigd.** De winkel heeft het contract met DPD en dient dus de claim in. Volgens de voorwaarden van DPD moet de afzender verlies of schade binnen 14 dagen na verzending melden en binnen een jaar claimen. Bewaar de verpakking en maak foto's. Bij een verloren pakket kan DPD je vragen een verklaring te ondertekenen dat het nooit is aangekomen.

**Niet bezorgd.** DPD mag een onbestelbaar pakket na minstens 5 kalenderdagen terugsturen.

**Invoerkosten.** Pakketten van buiten het Verenigd Koninkrijk kunnen btw of invoerrechten hebben, gefactureerd door het bezorgbedrijf. Volgens GOV.UK bewaart dat bedrijf het pakket normaal ongeveer 3 weken en stuurt het terug naar de afzender als er niet wordt betaald.

> DPD vraagt je nooit een "redelivery fee" te betalen via een link in een e-mail, sms of iMessage. Een bericht van een e-mailadres of willekeurig nummer in plaats van "DPD" is oplichting. Stuur verdachte sms'jes door naar 7726. DPD zegt dat het updates nu via WhatsApp stuurt, of per sms als je geen WhatsApp gebruikt, nooit via iMessage, en dat zijn links alleen zijn eigen sites dpd.co.uk, dpdlocal.co.uk en dpdgroup.co.uk gebruiken: gelijkende spellingen zijn oplichting. Meld verdachte e-mails bij report@phishing.gov.uk.

## DPD UK contactnummer en klantenservice

Zoals vermeld op dpd.co.uk op 14 november 2026:

- **Telefoon:** 0121 275 0500, maandag tot en met vrijdag 8:00 tot 18:30, zaterdag 8:00 tot 16:00, zondag 9:00 tot 15:00, behalve op feestdagen. DPD verwacht een wachttijd van 5 tot 10 minuten. Houd je pakketnummer en postcode bij de hand.
- **Chat:** op de [contactpagina](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp), die volgens DPD 24/7 draait; vul het referentienummer en de bezorgpostcode in om te starten.
- **DPD-app:** chat of bel via de knoppen onder de trackingkaart; DPD zegt dat een telefoontje vanuit de app vooraan in de wachtrij komt.
- **Post:** Customer Services, DPD UK, Roebuck Lane, Smethwick, B66 1BY.

## DPD UK-pakketten volgen met Peek

[Peek](/) herkent een 14-cijferig DPD-nummer, maar die vorm wordt gedeeld, dus vraagt Peek aan de vervoerders die deze vorm gebruiken of ze het nummer kennen: eerst DPD UK als het nummer begint met `1550` of `1597`, anders eerst de vervoerders die in jouw land bezorgen. Wanneer DPD UK het kent, zegt de vervoerdersregel DPD UK "has this parcel" en volgt Peek het daar. Zegt de regel "not found yet · Peek keeps checking" of noemt die een andere vervoerder, druk dan op "Change" en kies "DPD UK". Een link van track.dpd.co.uk of tracking.dpd.co.uk met `reference=` of `parcelNumber=` wijst meteen DPD UK aan. Bestel- en ophaalreferenties waarvoor een postcode nodig is worden niet gevolgd.

De scans van DPD UK bevatten geen tijdzone: Peek leest ze in Britse tijd, toont ze in jouw tijdzone en geeft de eigen geschiedenis van DPD weer. Op peektracker.com en in de iPhone- en Android-apps eindigt het verloop met "Times are in your time zone:" en de naam daarvan. Statussen behouden de Engelse formulering van DPD, en een geannuleerde bezorging verschijnt als "Needs attention". Peek kan je een melding sturen wanneer de status verandert.

DPD geeft geen plaats bij zijn scans, en Peek leest de verwachte dag of het Predict-tijdvak van DPD niet uit. Het laat jouw gegevens, referenties en bezorgfoto's weg. Peek toont de winkel die de bezorging boekte als "From …", zoals de pagina van DPD die noemt, behalve bij een pakket dat de afzender bij een Pickup Shop heeft afgegeven: het account dat dat label boekte heeft het niet verzonden (bij een retourlabel is het de winkel waar het pakket naar teruggaat). DPD hergebruikt nummers na enkele maanden, dus een oud nummer kan een nieuwer pakket tonen.

Zolang je het pakket open hebt staan, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten, of tot elke 2 minuten (elke 5 wanneer een controle de tracker van DPD UK in een browser opent) vanaf 6:00 Britse tijd op de dag waarop DPD meldt dat het pakket onderweg is voor bezorging, zolang de eigen tracker van DPD UK antwoordt; anders elk uur. Via trackingdiensten is het elk uur, elke 3 uur na een stille dag en tot elke 15 minuten op de dag dat het pakket onderweg is voor bezorging, onder dezelfde voorwaarde. Op de bezorgdag controleert Peek na een paar uur zonder nieuws minder vaak. Na twee dagen zonder nieuws (12 uur zolang het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. De meldingen kunnen elke scan dekken, alleen belangrijke stappen (bezorging, ophalen, douane, gemiste pogingen en retouren) of alleen de bezorgdag. Het kan de bezorging niet voor je wijzigen: gebruik daarvoor de trackingpagina of app van DPD.

## Vragen over DPD UK-tracking

### Hoe lang duurt een bezorging met DPD UK?

Dat hangt af van de dienst die de winkel heeft gekozen. DPD Next Day mikt op de volgende werkdag; de Kanaaleilanden, het eiland Man en de Scilly-eilanden duren standaard twee dagen.

### Hoe volg ik mijn DPD UK-chauffeur live?

Op de bezorgdag stuurt de Predict-sms of -e-mail van DPD je tijdvak van één uur, de naam van de chauffeur, je plek in de route en een live kaart die de schatting terugbrengt tot een tijdvak van 15 minuten.

### Hoe lang bewaart DPD een pakket bij een Pickup-shop of depot?

DPD UK publiceert geen vaste bewaartermijn voor Pickup-shops: de trackingpagina toont de datum waarvóór je het pakket moet ophalen. Als DPD een pakket niet kan bezorgen, mag het dit na minstens 5 kalenderdagen terugsturen naar de afzender.

### Wat is het telefoonnummer van de klantenservice van DPD UK?

Bel 0121 275 0500 (maandag tot en met vrijdag 8:00 tot 18:30, zaterdag 8:00 tot 16:00, zondag 9:00 tot 15:00, behalve op feestdagen), gebruik de 24/7-chat op de contactpagina van DPD met je referentienummer en postcode, of bel vanuit de DPD-app om vooraan in de wachtrij te komen.

### Hoort DPD bij Royal Mail?

Nee. DPD UK wordt gerund door DPDgroup UK Ltd en hoort bij Geopost, dat onderdeel is van de Franse [La Poste](carrier:la-poste)-groep.

:::sources
- [DPD UK: Help](https://www.dpd.co.uk/content/how-can-we-help/index.jsp) – pakketnummer, niet-thuis-kaartje, tijdvak van één uur, buur, veilige plek, Pickup-shops, legitimatie, gemiste bezorging, waar de chauffeur het kaartje achterliet, adreswijziging, bedrijf (gelezen 8 november 2026)
- [DPD UK: Contact Us](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp) – telefoon, openingstijden en verwachte wachttijd, chat, app-chat en bellen vanuit de app vooraan in de wachtrij (gelezen 14 november 2026)
- [DPD UK: Predict & Follow My Parcel](https://www.dpd.co.uk/content/products_services/predict_fmp.jsp) – tijdvak van één uur, vak van 15 minuten, naam chauffeur, bezorgopties, upgrades vóór 10:30 of 12:00, middag, zaterdag of zondag (gelezen 14 november 2026)
- [DPD UK: Follow My Parcel](https://track.dpd.co.uk/) – trackingvelden, uiterste ophaaldatum, vertragingen, invoerkosten, statusformuleringen
- [DPD UK: Cyber Security, phishing and smishing](https://www.dpd.co.uk/content/about_dpd/phishing.jsp) – sms-afzendernamen, waarschuwing tegen oplichting, 7726, updates via WhatsApp of sms, gebruikte domeinen in links, report@phishing.gov.uk (gelezen 3 december 2026)
- [DPD UK: DPD Pickup](https://www.dpd.co.uk/content/products_services/dpd_pickup.jsp) – onderweg omleiden naar een Pickup-punt
- [DPD UK: The DPD app](https://www.dpd.co.uk/dpdapp/) – bezorgopties in de app, pakketkluis
- [DPD UK: App FAQs](https://www.dpd.co.uk/lp/app/index.html) – pakketten van DPD UK en DPD Local, bellen en chatten in de app
- [DPD UK: Standard Terms & Conditions of Carriage](https://www.dpd.co.uk/pdf/dpd-stcc.pdf) – opdrachtgever en ontvanger, buur, schattingen, claimtermijnen (gelezen 8 november 2026)
- [DPD UK: Complaints Charter](https://www.dpd.co.uk/pdf/dpd-complaints-charter.pdf) – klachtenafhandelingstijden, chattijden, postadres
- [DPD UK: Return, Disposal and Destruction of Goods Policy](https://www.dpd.co.uk/return-disposal-of-goods-policy.jsp) – terugsturen na 5 kalenderdagen (gelezen 8 november 2026)
- [DPD UK: UK Delivery Services](https://www.dpd.co.uk/content/products_services/uk_delivery_services.jsp) – Next Day, 10:30 en 12:00, bezorgtijden naar eilanden
- [DPD UK: Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) – postcodecheck voor getroffen gebieden
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – rekening van het bezorgbedrijf, bewaard circa 3 weken (gelezen 8 november 2026)
- [Geopost: About us](https://www.geopost.com/en/about-us/) – onderdeel van La Poste Groupe
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – wat Peek uitleest: nummers beginnend met 1550 of 1597, herkenning, statusformuleringen en hun stappen, meldingen, de naam van de winkel (gelezen 8 november 2026)
:::
