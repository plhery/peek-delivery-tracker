---
title: Econt volgen: zendingsnummer, statussen en kantoren
description: Volg een Econt-pakket in Bulgarije: waar je het zendingsnummer vindt, wat de Engelse statussen van Econt betekenen, kantoren, Econtomats en contact.
slug: econt-pakket-volgen
published: 2026-12-03
updated: 2026-12-25
---

Econt Express is een Bulgaarse koerier, opgericht in 1993, die bezorgt aan de deur, bij eigen kantoren en bij Econtomat-pakketautomaten. Volg een pakket via "Track a shipment" op [econt.com](https://www.econt.com/en/services/track-shipment), via de link in de e-mail of sms van Econt, of door het zendingsnummer in het vak hierboven te plakken. Het nummer staat in het bericht van Econt of in de verzendmail van de winkel.

## Econt-trackingnummer: waar je het vindt

Econt noemt het het zendingsnummer (shipment number) of vrachtbriefnummer (waybill number). De e-mails en sms'jes van Econt bevatten een link die de tracking opent; sms is een optie waarvoor de afzender betaalt, dus niet elk pakket krijgt er een. Geen bericht? Vraag het aan de winkel, of zie [waar je nog meer een trackingnummer vindt](guide:find-tracking-number).

Econt publiceert geen vast formaat, maar de voorbeeld-vrachtbriefnummers in het XML-integratiehandboek hebben 13 cijfers, en Peek leest Econt-zendingsnummers eveneens als 13 cijfers, zoals het verzonnen `1048291057364`.

Dertien cijfers passen ook bij andere vervoerders, waaronder [DPD France](carrier:dpd-fr), het Oekraïense [Ukrposhta](carrier:ukrposhta) en het Roemeense [FAN Courier](carrier:fan-courier), dus controleer welke vervoerder de e-mail van de winkel of de sms noemt.

## Wat de trackingstatussen van Econt betekenen

econt.com opent in het Bulgaars, met een knop naar het Engels. Dit zijn de scanlabels van Econt in het Engels, zoals Peek ze leest, in de volgorde waarin een pakket ze tegenkomt.

| Status van Econt | Wat het voor jou betekent |
| --- | --- |
| `Awaiting delivery to Econt` | De afzender heeft [het label aangemaakt](guide:tracking-statuses), maar het pakket nog niet overgedragen. |
| `Submitted to courier` | Als eerste in de lijst: een koerier heeft het bij de afzender opgehaald. Later: het is onderweg voor bezorging. |
| `Arrival at an office` | Het heeft het ernaast genoemde Econt-kantoor of logistiek centrum bereikt, mogelijk jouw afhaalkantoor. |
| `Received by line-haul` | Het is onderweg op een hoofdroute tussen centra; de plaats toont de route van stad naar stad. |
| `Change delivery terms` | Iemand heeft de bezorging gewijzigd, bijvoorbeeld het kantoor. Het pakket is niet verplaatst. |
| `Shipment forwarding` | Het wordt doorgestuurd naar een andere locatie. |
| `Failed delivery` | De koerier kon niet bezorgen en nam het mee terug naar een kantoor. |
| `Delivered` | Bij jou bezorgd of opgehaald. |
| `Delivery return` | Het gaat terug naar de afzender. |
| `Shipment destruction` | Het pakket wordt vernietigd; Peek toont "Needs attention". Vraag het aan de winkel of aan Econt. |
| `Return receipt: Delivered` | Het ondertekende ontvangstbewijs heeft de afzender bereikt; het zegt niets nieuws over je pakket. |

`Submitted to courier` is de verwarrende melding: dezelfde woorden betekenen aan het begin een ophaling en aan het eind de laatste kilometer, dus lees wat eraan voorafging. `Failed delivery` geeft een reden tussen haakjes. Een regel met `Change delivery terms` noemt wat er gewijzigd is.

Op de Bulgaarse site staat in het overzicht `В офис` wanneer het pakket op een kantoor wacht (klaar voor afhalen zodra Econt het kantoor noemt waar het ligt) en `Доставена` wanneer het bezorgd is. `Information` is een melding zonder stap.

## Bezorging door Econt, kantoren en Econtomats

**Aan de deur** bezorgt Econt binnen een stad uiterlijk om 18:00 op de volgende werkdag op het adres; elders volgens een eigen schema. Een e-mail of sms vertelt waar het pakket is en welk kantoor of welke koerier het heeft. De afzender kan een tijdvak voor bezorging boeken, of tegen betaling zaterdagbezorging.

**Op een kantoor** is een pakket dat voor de volgende werkdag is verzonden vroeg in de ochtend aanwezig, zodra het kantoor opent. Econt rekent een opslagvergoeding per dag zodra een pakket langer dan zeven dagen heeft gewacht.

**Bij een Econtomat**, 24/7 open: kies "Receive a shipment", scan de QR-code of voer de twee pincodes in, betaal per kaart in de Econt-app als er nog iets openstaat en haal het pakket uit het geopende vak. Econtomats accepteren pakketten tot 61 x 44 x 37 cm.

**De bezorging wijzigen.** Econt zegt dat je de ontvanger, plaats en tijd van bezorging op elk moment kunt wijzigen: telefonisch, via de e-mailmelding of in je e-Econt-profiel. Opties zijn onder meer een ander kantoor, adres, andere stad of dag, of achterlaten bij een buur.

**De goederen controleren.** De prijslijst van Econt kent drie gratis opties die een afzender voor je kan toevoegen: Review, Review and Test, en Review, Test and Select.

## Econt-pakket vertraagd, kwijt of beschadigd

Econt geeft de volgende werkdag aan voor plaatsen met een Econt-kantoor, tot drie werkdagen voor plaatsen zonder kantoor en één tot twee werkdagen vanaf een Econtomat, afhankelijk van wanneer het pakket is verzonden. Dagenlang geen beweging? Zie [tracking die niet wordt bijgewerkt](guide:tracking-not-updating), en vraag daarna Econt of de winkel.

**Beschadigd, vermist of kwijt.** Dien een claim in via "I want to file a claim" op de klantenservicepagina van Econt en licht de winkel in.

## Contactnummer en klantenservice van Econt

De kanalen van Econt, op de [klantenservicepagina](https://www.econt.com/en/client-center):

- **Vanuit Bulgarije of Griekenland:** 0 7001 7300, tegen het tarief van een lokaal gesprek of volgens je belbundel.
- **Vanuit andere landen:** +359 88 565 43 21, volgens het tarief van je abonnement.
- **Chat** met "Ask Ena".
- **Kantoren** en hun openingstijden via de kantoorzoeker op dezelfde pagina.

## Een Econt-pakket volgen met Peek

[Peek](/) kan een Econt-pakket niet aan zijn 13 cijfers herkennen: het legt die voor aan andere vervoerders, zoals Ukrposhta, en vraagt Econt samen met hen wanneer je het nummer op de website toevoegt vanuit Bulgarije, of in de app op een telefoon waarvan de regio Bulgarije is. Vanaf elders vraagt Peek Econt als laatste, nadat de andere vervoerders en trackingdiensten het nummer niet vonden. Typ je het nummer in het vak op deze pagina, dan vraagt Peek Econt als eerste, waar je ook bent. Als geen enkele het kent, zie je "not found yet · Peek keeps checking": kies "Econt" via "Change". Of plak een econt.com-link met `/services/track-shipment/`, `/tracking/` of `/tracking/?num=` en het nummer, die Econt direct aanwijst.

Daarna toont het zijn eigen status, bepaald aan de hand van het overzicht van Econt wanneer dat uitsluitsel geeft, de geschiedenis met het kantoor van elke kantoorsscan op een kaart (een kantoor dat Econt in het Bulgaars noemt wordt als zijn stad getoond waar Peek die kan plaatsen), en de bezorgtijd. Zolang het pakket wacht, toont het de naam van het Econt-kantoor dat het bewaart. Peek toont geen verwachte bezorgdag of gewicht voor Econt-pakketten. Het aantal colli en de afzender- en orderreferenties worden weggelaten; de naam van de ontvanger is zichtbaar voor degene die het pakket toevoegde, als "Recipient", en een gedeelde pakketlink verbergt die.

Scans behouden de Engelse labels hierboven; een bezorging die Econt met een naam aftekent verschijnt als `Delivered: <name>` voor degene die het pakket toevoegde, en in de eigen woorden van Peek zonder naam of via een gedeelde link; regels met `Return receipt: …` veranderen niets. Tijden worden gelezen als Sofiatijd. Zolang je het pakket open hebt staan, of op de bezorgdag met meldingen aan, controleert het tot elke 10 minuten, of elke 2 minuten vanaf 06:00 Sofiatijd op de dag dat Econt het pakket als uit voor bezorging scant, zolang de eigen tracker van Econt antwoordt (alleen via trackingdiensten elk uur, elke 3 uur na een dag zonder nieuws en tot elke 15 minuten op die dag); anders elk uur. Op de bezorgdag controleert Peek na een paar uur zonder nieuws minder vaak. Het kan je meldingen sturen bij elke scan, belangrijke stappen of alleen op de bezorgdag. Na twee dagen zonder nieuws (12 uur zolang het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is.

## Vragen over Econt-tracking

### Kan ik Econt-tracking in het Engels bekijken?

In Peek wel: het toont de scans van Econt met de Engelse labels in de tabel hierboven. econt.com heeft ook een Engelse versie, met "Track a shipment".

### Hoe lang duurt een bezorging met Econt?

In Bulgarije de volgende werkdag waar de plaats een Econt-kantoor heeft, tot drie werkdagen waar dat niet het geval is en één tot twee werkdagen vanaf een Econtomat, afhankelijk van wanneer het pakket is verzonden, aldus Econt.

### Hoe volg ik een Econt-pakket via het vrachtbriefnummer?

Plak het nummer in het vak hierboven en kies "Econt" via "Change": Peek kan Econt niet alleen aan de cijfers herkennen. Of voer het in onder "Track a shipment" op econt.com.

:::sources
- [Econt: Track a shipment](https://www.econt.com/en/services/track-shipment) – "Track a shipment" op de Engelse site
- [Econt: Проследяване на пратка](https://www.econt.com/services/track-shipment) – Bulgaarse site en labels
- [Econt: About Econt Express](https://www.econt.com/en/econt-express) – opgericht 1993, Bulgarije
- [Econt: Customer service center](https://www.econt.com/en/client-center) – telefoonnummers en belkosten, Ask Ena, kantoren, "I want to file a claim"
- [Econt: Courier services](https://www.econt.com/en/services/courier-services) – volgende werkdag, bezorgtijden, tijdvakken, zaterdag, opslagvergoeding, wijzigingen, meldingen, controleopties
- [Econt: Econtomat](https://www.econt.com/en/services/econtomat) – 24/7, afmetingen, hoe af te halen
- [Econt: Имейл или SMS известяване](https://www.econt.com/developers/29-sms-izvestyavane.html) – trackinglink in meldingen
- [Econt: Instructions form](https://instruction.econt.com/5cZyLrYsBZH) – buur, doorsturen, kantoorkeuze
- [Econt: Integration of e-shops with the information system of Econt Express](https://www.econt.com/e-econt/doc_templates/XML_manual_engl.pdf) – 13-cijferige voorbeeld-vrachtbriefnummers
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – wat Peek leest
:::
