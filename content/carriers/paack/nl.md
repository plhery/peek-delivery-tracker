---
title: Paack pakket volgen: bestelnummer, postcode en tijdvakken
description: Volg een Paack-pakket met je bestelnummer en postcode: bezorgtijdvakken, statusbetekenissen, PaackGo Points, Evri PK-nummers en de fusie met Colis Privé.
slug: paack-pakket-volgen
published: 2026-12-04
updated: 2026-12-04
---

Paack is een last-mile pakketvervoerder voor webwinkels. Samen met Colis Privé, dat vanaf januari 2027 geleidelijk de merknaam Paack overneemt, is het actief in Spanje, Portugal, Frankrijk, België en Luxemburg. Volg je pakket en bekijk de verwachte bezorgdag en het tijdvak door zowel het bestelnummer (of de streepjescode op het verzendlabel) als de bezorgpostcode in te vullen op de trackingpagina van Paack, of plak het nummer in het vak hierboven en kies Paack.

## Paack-trackingnummer: waar je het vindt

De trackingpagina van Paack vraagt om het bestelnummer, of het streepjescodenummer op het pakketlabel, samen met de bezorgpostcode. De meeste nummers van Paack zijn de eigen bestelnummers of labelbarcodes van de winkel, dus ze hebben geen vaste vorm: kijk in de bestel- en verzendberichten van de winkel of op het label. Geen nummer? Vraag het aan de winkel of bekijk [hoe je je trackingnummer vindt](guide:find-tracking-number).

Zonder vaste vorm kan een bestelnummer lijken op dat van een andere vervoerder (verzonnen voorbeelden):

| Bestelnummer | Waar het op lijkt |
| --- | --- |
| `123456789AB` | Letters en cijfers: geen specifieke vervoerder. |
| `12345678` | 8 cijfers: ook de vorm van Mondial Relay, [Colisweb](carrier:colisweb) en Heppner. |
| `123456789012` | 12 cijfers: ook die van [FedEx](carrier:fedex), MRW, BRT en anderen. |

Als de winkel zegt dat Paack je bestelling bezorgt, is het nummer van Paack, ongeacht de vorm.

Een verkeerd nummer of een verkeerde postcode geeft `Order not found. Incorrect order number or postal code.`

## Wat de trackingstatussen van Paack betekenen

De pagina van Paack vat het traject samen in vier stappen (bestelgegevens ontvangen, in het distributiecentrum van Paack, uit voor bezorging, bezorgd), en de geschiedenis voegt de tussenstappen toe. Peek toont elke stap in zijn eigen woorden:

| In Peek | Wat het voor jou betekent |
| --- | --- |
| `Shipment information received` | De winkel heeft de gegevens van je bestelling naar Paack gestuurd. Paack heeft het pakket nog niet. |
| `Shipment collected` | De eerste scan van het pakket door Paack, in het distributiecentrum. |
| `In transit` | Paack heeft het pakket; het is nog niet uit voor bezorging. |
| `Courier assigned` | Er is een koerier toegewezen voor de bezorging. Deze melding keert terug vóór elke nieuwe poging. |
| `Out for delivery` | Onderweg met de koerier, in het getoonde tijdvak. |
| `Delivery attempt failed`, `Delivery issue` | Deze keer niet bezorgd: de koerier kon niet bezorgen, of je PaackGo Point was gesloten, vol of weigerde het pakket. |
| `New delivery attempt scheduled` | Paack probeert het opnieuw, in het nieuwe getoonde tijdvak. Als Paack die poging op precies hetzelfde moment inplant als de mislukte poging, hoort zij bij die stap en toont Peek haar niet apart. |
| `Ready for pickup` | Ligt klaar bij het PaackGo Point; de pagina van Paack vermeldt de laatste dag om het op te halen. |
| `Delivered` | Bezorgd, of opgehaald bij het PaackGo Point. |
| `Returning to sender`, `Returned to sender` | Onderweg terug naar de winkel, of daar al terug: bijvoorbeeld niet op tijd opgehaald, geweigerd of onbetaald gebleven bij het PaackGo Point. |
| `Shipment exception` | Een probleem met het pakket, zoals schade of verlies bij het PaackGo Point: neem contact op met de winkel. |

## Bezorgtijdvakken van Paack en PaackGo Points

**Het tijdvak.** De pagina van Paack toont de verwachte bezorgdag en het tijdvak, in de lokale tijd van het bezorgadres. Na een mislukte poging is het getoonde tijdvak dat van de nieuwe poging.

**PaackGo Points** zijn de afhaalpunten van Paack. Zodra je pakket daar is, toont de pagina van Paack de naam en het adres van het punt, je laatste dag om het op te halen, een afhaalcode en een QR-code. Haal je het niet op tijd op, dan gaat het terug naar de winkel.

## Paack-pakket te laat, niet bezorgd of beschadigd

Je hebt bij de winkel gekocht, niet bij Paack, dus terugbetalingen, retouren en annuleringen verlopen via de winkel:

- **Te laat of blijft hangen:** bekijk [waarom tracking stopt met bijwerken](guide:tracking-not-updating) en vraag het daarna aan de winkel.
- **Terug naar de winkel, of geen trackingnummer:** vraag het aan de winkel.
- **Verloren of beschadigd:** neem contact op met de winkel.
- **Bezorgd maar niet aanwezig:** vraag je huisgenoten en buren en daarna de winkel. Meer in [bezorgd maar niet ontvangen](guide:delivered-not-received).

## Een Paack-pakket volgen met Peek

[Peek](/) herkent Paack direct bij `PK` en 18 cijfers — het nummer op pakketten die Paack voor Evri International bezorgt — en volgt die zonder postcode. Ook bij een labelnummer van `5340` en 14 cijfers meer, of van `94501369` en 15 cijfers meer, dat op pakketten van Paack voorkomt, herkent Peek Paack direct. Bij een SHEIN-pakketnummer (`C` of `E`, een zescijferige datum met jaar, maand en dag, en nog 8 cijfers) zet "Change" Paack onder "Fits this number". De andere nummers van Paack hebben geen eigen vorm en Peek kan Paack niet vragen of het er een kent. Elk ander nummer met letters krijgt meestal geen vervoerder ("Peek looks it up when you track"); een nummer van alleen cijfers kan aan een andere vervoerder met die vorm worden voorgelegd. Tik op "Change" en kies Paack, of plak een link naar de trackingpagina van Paack met `tracking_number=` van mydeliveries.paack.app of paack.co/shipments/tracking.

Vul daarna "Delivery postcode" in. Het veld staat als optioneel gemarkeerd omdat een `PK`-nummer geen postcode nodig heeft, maar Paack toont andere bestellingen alleen mét postcode en een postcode in een link wordt niet gebruikt. Een `PK`-nummer zonder postcode wordt via Evri International gevolgd; mét postcode raadpleegt Peek eerst de eigen pagina van Paack en valt terug op Evri International als Paack het paar niet vindt of niet antwoordt. Als je eerder een postcode hebt opgegeven, stelt Peek die onder het veld voor ("Use …"), bij het toevoegen van het pakket en onder "Change carrier". Paack antwoordt alleen als beide overeenkomen, dus een verkeerd paar oogt als een onbekend nummer. De postcode gaat naar Paack en zo nodig naar trackingdiensten. Peek zet het nummer in hoofdletters en verwijdert spaties, punten en koppeltekens: verschijnt er niets, probeer dan ook de pagina van Paack met het nummer precies zoals het geschreven staat.

Je ziet de status, de geschiedenis en de verwachte dag en het tijdvak in de tijd van het bezorgadres (tijd van de Canarische Eilanden voor postcodes die beginnen met 35 of 38). De tijden in de geschiedenis worden in jouw tijdzone getoond: op peektracker.com en in de iPhone- en Android-apps noemt een regel eronder de zone ("Times are in your time zone: …"). Bij een PaackGo Point zou Peek de naam en het adres ervan moeten tonen (nog niet gezien op een echt pakket), nooit de afhaalcode, QR-code of uiterste datum: open daarvoor de pagina van Paack. Stappen verschijnen in de eigen woorden van Peek; een afhaling bij een PaackGo Point staat als "Delivered". Paack geeft geen plaats bij zijn scans en noemt geen andere vervoerder, dus Peek volgt er geen. Voor een `PK`-nummer komt de geschiedenis echter uit de tracker van Evri International, in diens bewoordingen en met plaatsen. De naam van de winkel wordt weggelaten en je adres wordt niet getoond; je naam staat onder "Recipient" op je eigen pakketpagina, nooit op een gedeelde link. Zolang je het pakket open hebt, of op de bezorgdag met meldingen aan, lopen controles tot elke 10 minuten, of elke 2 minuten op de dag dat Paack het pakket uit voor bezorging scant, vanaf 6:00 uur lokale tijd of, als Paack een tijdvak geeft, vanaf een half uur vóór het begin ervan, zolang de eigen tracker van Paack of Evri antwoordt (via trackingdiensten alleen elk uur, elke 3 uur na een stille dag en tot elke 15 minuten op die dag); anders elk uur. Peek kan je meldingen sturen voor elke scan, belangrijke stappen of alleen op de bezorgdag. Na twee dagen zonder nieuws (12 uur zolang het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is.

## Vragen over Paack-tracking

### Hoe bekijk ik mijn bezorgtijdvak bij Paack?

Vul je bestelnummer en bezorgpostcode in op de trackingpagina van Paack (of voeg ze allebei toe in Peek): Paack toont de verwachte bezorgdag en het lokale tijdvak, en werkt dit bij wanneer een nieuwe poging wordt ingepland.

### Waarom vraagt Paack om mijn postcode en waarom staat er "Order not found"?

Paack behandelt het bestelnummer en de bezorgpostcode als een paar — als een van beide onjuist is of bij een ander adres hoort, geeft Paack `Order not found` terug. Alleen nummers met `PK` + 18 cijfers (van Evri International) zijn in Peek zonder postcode te volgen.

### Wat betekent het wanneer Paack een bezorging opnieuw inplant?

Na een mislukte poging thuis (`Delivery attempt failed`) of een gesloten of vol PaackGo Point (`Delivery issue`) plant Paack een nieuwe bezorgpoging in en werkt het verwachte tijdvak op zijn trackingpagina bij.

### Hoe werkt ophalen bij een PaackGo Point?

Zodra je pakket de status `Ready for pickup` bereikt, vermeldt de trackingpagina van Paack de naam en het adres van het PaackGo Point, je laatste ophaaldag, een afhaalcode en een QR-code. Pakketten die na de uiterste datum blijven liggen, gaan terug naar de winkel.

### Wat is Paack en hoe hangt het samen met Colis Privé?

Paack is een last-mile pakketvervoerder voor e-commerce die zich in de zomer van 2026 heeft aangesloten bij Colis Privé om onder het ene merk Paack te opereren, dat vanaf januari 2027 geleidelijk wordt uitgerold in Frankrijk, België, Luxemburg, Spanje en Portugal. Tot die tijd lopen bezorging en tracking volgens Colis Privé gewoon door zoals altijd: volg je pakket bij de vervoerder die je winkel noemt.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 16 oktober 2026: samen sinds zomer 2026, één merk vanaf januari 2027, vijf landen, bezorging en tracking zoals gewoonlijk
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – bestelnummer of labelbarcode met postcode, melding niet gevonden, nummervormen, stappen en bewoordingen die Peek opslaat, bezorgtijdvak, PaackGo Points
:::
