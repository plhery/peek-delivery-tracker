---
title: Canada Post pakket volgen: nummers, statussen en afhalen
description: Volg een Canada Post-pakket: 16-cijferige en CA-codes, betekenis van statussen, 15 dagen ophalen met afhaalbericht, 5 dagen pakketkluis, CBSA-douane en hulp.
slug: canada-post-pakket-volgen
published: 2026-11-29
updated: 2026-11-29
---

Canada Post is het federale staatsbedrijf van Canada dat de nationale postdienst verzorgt. Volg een pakket op de [Track-pagina](https://www.canadapost-postescanada.ca/track-reperage/en) van Canada Post of in de gratis app met je 16-cijferige trackingnummer, internationale postnummer dat eindigt op `CA` of 15-cijferige nummer van een Delivery Notice Card, of plak het nummer in het vak hierboven. Canada Post kan geen pakket opzoeken op naam of adres, dus kijk in de verzendmail van de afzender als je het nummer niet hebt. Eindigt het op `CA` en volg je het van buiten Canada, dan kan Peek met hetzelfde nummer ook bij de post van jouw land navraag doen.

## Canada Post-trackingnummer: hoe het eruitziet

Peek koppelt deze twee vormen aan Canada Post, hier met verzonnen cijfers:

| Nummer (verzonnen) | Wat het is |
| --- | --- |
| `4018 2930 5746 1826` | 16 cijfers; het laatste is een controlecijfer. [DHL eCommerce](carrier:dhl-ecommerce), [Correos Express](carrier:correos-express), [TNT](carrier:tnt) en [Evri](carrier:evri) gebruiken ook 16-cijferige nummers. |
| `RR482910576CA` | Een internationaal postnummer: 2 letters, 9 cijfers, `CA`. Het laatste cijfer vóór `CA` is een controlecijfer. |

Canada Post kan een pakket ook vinden met het 15-cijferige nummer van een afhaalbericht (Delivery Notice Card), of met een referentie die alleen uit cijfers bestaat (minstens 11). Kies daarvoor zelf Canada Post, zoals verderop uitgelegd.

[Purolator](carrier:purolator), een andere Canadese vervoerder, gebruikt eigen nummers: 12 cijfers, of 3 letters en 9 cijfers. Peek vraagt daarnaar niet uit zichzelf bij Canada Post. Kent Canada Post je nummer niet, controleer dan welke vervoerder de e-mail van de winkel noemt. Meer in [hoe je een trackingnummer vindt](guide:find-tracking-number) (in het Engels) en [trackingnummerformaten](guide:tracking-number-formats) (in het Engels).

## Wat de trackingstatussen van Canada Post betekenen

Peek leest de scans van Canada Post in het Engels. Hieronder staan de meldingen die je het vaakst ziet, woord voor woord en grofweg in volgorde, met de stap die Peek toont.

**In Canada**

| Canada Post zegt | Wat het voor jou betekent | In Peek |
| --- | --- | --- |
| `Electronic information submitted by shipper` | De afzender heeft een verzendlabel aangemaakt, maar Canada Post heeft het pakket nog niet. | "Label created" |
| `Item accepted at the Post Office` | Het pakket is afgegeven op een postkantoor. | "Received by carrier" |
| `Item picked up by Canada Post` | Canada Post heeft het pakket bij de afzender opgehaald. | "Received by carrier" |
| `Item processed` | Het pakket beweegt door het netwerk van Canada Post. Deze regel kan meerdere keren voorkomen. | "In transit" |
| `Item out for delivery` | Het pakket is vandaag onderweg naar jou. | "Out for delivery" |
| `Delivered to your community mailbox, parcel locker or apt./condo mailbox` | Bezorgd in je gezamenlijke brievenbus, pakketkluis of de brievenbus van je appartementengebouw. | "Delivered" |
| `Delivered to recipient's safe drop location` | Achtergelaten op je veilige bezorgplek. | "Delivered" |
| `Notice card left indicating where and when to pick up item` | Er is een bezorgpoging gedaan; het pakket gaat naar een postkantoor en op de kaart staat waar en wanneer je het kunt ophalen. | "Delivery attempted" |
| `Item available for pickup at Post Office` | Het pakket ligt voor je klaar op het postkantoor. | "Ready for pickup" |
| `Final Notice; Item will be returned to sender if not collected within 10 days` | Laatste herinnering: haal het binnen 10 dagen op, anders gaat het terug naar de afzender. | "Ready for pickup" |
| `Recipient not located at address provided. Item being returned to sender.` | De ontvanger is niet gevonden op het opgegeven adres; het pakket gaat retour. | "Needs attention" |
| `Item has been returned and is enroute to the Sender` | Het pakket is onderweg terug naar de afzender. | "In transit" |

`Delivered to your concierge or building manager` en `Delivered to mailroom` verschijnen ook als "Delivered". `Item re-routed due to processing error; Possible delay` en `Delivery may be delayed due to transportation delay` waarschuwen voor vertraging: "Needs attention". `Expected delivery date updated` geeft een nieuwe verwachte dag; het pakket zelf heeft zich niet verplaatst.

**Vanuit het buitenland naar Canada**

| Canada Post zegt | Wat het voor jou betekent | In Peek |
| --- | --- | --- |
| `International item mailed in originating country` | In het buitenland op de post gedaan; Canada Post volgt het onder het nummer van het verzendende postbedrijf. | "Received by carrier" |
| `International item has left originating country and is en route to Canada` | Onderweg naar Canada. | "In transit" |
| `Item has arrived in Canada and will be presented for review` | Aangekomen in Canada, wacht op de douane. | "At customs" |
| `Item was released by Customs and is now with Canada Post for processing` | De douane is klaar; Canada Post neemt het over. | "In transit" |

**Vanuit Canada naar een ander land:** `International item being forwarded to destination country` en `Item has arrived in foreign country` verschijnen als "In transit", en `Item presented to customs` als "At customs".

In de geschiedenis staat bij bezorgscans "Delivered"; de overige scans behouden de Engelse tekst van Canada Post.

## Gemiste bezorging, afhalen en douane in Canada

**Gemiste bezorging.** Een pakket waarvoor een handtekening nodig is of dat te groot is voor je brievenbus of pakketvak wordt aan de deur aangeboden. Doet niemand open, dan laat Canada Post een Delivery Notice Card achter of kan het pakket, wanneer geen handtekening vereist is, op een veilige plek worden achtergelaten. Na `Delivery Attempt Made / Rescheduled for delivery next business day` probeert Canada Post het normaal gesproken de volgende werkdag opnieuw. In een gebouw met een intercom telt aanbellen via de intercom als een bezorgpoging.

**Afhaalbericht (Notice card).** Wanneer een kaart is achtergelaten, toont Track "Notice left" en vervolgens het nabijgelegen postkantoor en een uiterste afhaaldatum ("Pick up by") zodra die bekend zijn. Na 5 kalenderdagen volgt een Final Notice Card; na in totaal 15 kalenderdagen gaat het pakket terug naar de afzender. Meer in [gemiste bezorging](guide:missed-delivery) (in het Engels) en [niet-opgehaald pakket](guide:uncollected-parcel) (in het Engels).

**Ophalen.** Neem een door de overheid uitgegeven identiteitsbewijs met foto mee (Track vraagt om een bewijs waarop het adres op het pakket staat) en de kaart, de bezorgmail of de afhaalbarcode uit de app. Iemand anders kan het ophalen met een eigen foto-ID en jouw kaart, door jou ondertekend met zijn of haar naam erop geschreven, of een machtigingsbrief.

**Pakketkluizen.** Canada Post laat de sleutel voor een pakketkluis in je brievenbus achter. Na 5 dagen in de kluis gaat het pakket naar het postkantoor en krijg je een afhaalbericht.

**Douane bij pakketten uit het buitenland.** Canada Post draagt alle internationale post bij aankomst over aan de Canada Border Services Agency (CBSA). Zolang de douane een pakket controleert, zegt Canada Post dat het niet kan ingrijpen of navraag kan doen.

**Invoerrechten en belastingen.** Goederen per post met een waarde van CAN$20 of minder zijn vrij van invoerrechten en belasting, en cadeaus van familie of vrienden uit het buitenland zijn vrij van GST tot CAN$60. Daarboven reken je op 5% GST, of HST waar jouw provincie die heft; British Columbia, Manitoba, Quebec en Saskatchewan tellen provinciale omzetbelasting mee, en invoerrechten hangen af van de goederen. Het bedrag staat op Form E14, het CBSA Postal Import Form dat op het pakket zit. Canada Post int dit bedrag inclusief $9,95 afhandelingskosten. Betaal met de knop "Pay" op Track of in de app (met creditcard, of Apple Pay of Google Pay in de app) voordat het pakket uitgaat voor bezorging; het tijdvak om online te betalen kan kort zijn, dus Canada Post raadt aan je aan te melden voor meldingen over verschuldigde heffingen. Anders betaal je met creditcard aan de deur, of op het postkantoor contant, met kaart, cheque of een Canada Post-postwissel.

**Niet eens met het bedrag?** Weiger het pakket en vraag om een herbeoordeling, of betaal en vraag een correctie aan op Form B2G, op de achterkant van de E14. Meer in [pakketten vast bij de douane](guide:customs) (in het Engels).

## Canada Post-pakket naar het buitenland: wie bezorgt het

**Wie bezorgt.** Bij een internationaal postnummer dat eindigt op `CA` met een geldig controlecijfer kan Peek met hetzelfde nummer ook het postbedrijf vragen van het land van waaruit je het pakket volgt: bijvoorbeeld [USPS](carrier:usps) in de Verenigde Staten, [Royal Mail](carrier:royal-mail) in het Verenigd Koninkrijk ([Parcelforce](carrier:parcelforce) voor nummers die beginnen met `E`), [An Post](carrier:an-post) in Ierland, [Australia Post](carrier:australia-post), [NZ Post](carrier:nz-post), [La Poste](carrier:la-poste) in Frankrijk en [DHL](carrier:dhl) in Duitsland.

Canada Post geeft geen bestemmingsland aan Peek door, dus jouw land bepaalt: in de iPhone- en Android-apps de regio waarop je telefoon staat ingesteld; in een browser het land van waaruit je het pakket toevoegde. Zodra jouw postbedrijf een scan toont die minstens zo nieuw is als de nieuwste scan van Canada Post, volgt Peek het pakket daar en bewaart het de geschiedenis van Canada Post. Nog één dag lang vraagt Peek ook bij Canada Post na, hoogstens eens per 55 minuten. Volg je vanuit Canada, of met een 16-cijferig nummer, dan blijft het pakket bij Canada Post. Voor douane in het land van bestemming, zie [pakketten vast bij de douane](guide:customs) (in het Engels).

## Canada Post-pakket vertraagd, kwijt, retour of niet aangekomen

**Geen nieuwe scans.** Na vier dagen zonder nieuwe scan in de fase "Label created", "Received by carrier" of "In transit" toont Peek de dag van de laatste scan in je lijst ("No tracking update since Mon 12 Oct") en meldt op de pakketpagina: "Parcels often go quiet on long flights, at customs or over a weekend." Na drie weken zonder scan staat er in plaats daarvan: "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." Een pakket dat nog op "Label created" staat, krijgt geen van beide meldingen: Peek zegt dan "The sender hasn’t handed it to Canada Post yet." Peek voegt een hulplink toe naar de vervoerder die het pakket heeft, zoals "Get help from Canada Post". Post bij de douane in Canada kan niet nauwkeurig worden gevolgd, zegt de CBSA. Meer in [tracking die niet bijwerkt](guide:tracking-not-updating) (in het Engels).

**Vertraagd of kwijt.** Canada Post zegt dat de meeste vertraagde pakketten binnen 5 werkdagen na de verwachte datum aankomen. Controleer daarna het adres en rondom je woning, en vraag vervolgens een onderzoek aan met een supportticket op de [pagina voor vermiste pakketten](https://www.canadapost-postescanada.ca/cpc/en/support/kb/claims/missing-packages.page) van Canada Post (log eerst in om het te volgen), binnen 90 dagen na verzending, of binnen 6 maanden voor een pakket naar de VS of het buitenland. De afzender kan dit ook aanvragen, en alleen de afzender kan worden uitbetaald: als het pakket niet binnen enkele dagen opduikt, sluit Canada Post jouw aanvraag en vraag je de afzender om een claim in te dienen. Heb je online gekocht, begin dan bij de winkel. Meer in [vermist pakket](guide:lost-parcel) (in het Engels).

**Bezorgd maar niet daar.** Volgens de Canada Post Corporation Act geldt post die op de gebruikelijke manier bij je woning of bedrijf, in je brievenbus of bij iemand die haar redelijkerwijs voor jou in ontvangst mag nemen is achtergelaten als bezorgd. Peek toont "Delivered", maar de eigen tracking van Canada Post noemt de plek, zoals `Delivered to mailroom`: kijk daar eerst. Controleer daarna de pakketkluis, beveiliging of conciërge en huisgenoten, en kijk op Track of er een handtekening is, voordat je een onderzoek aanvraagt. Heeft jouw eigen postbedrijf het bezorgd, bekijk dan de tracking van dat bedrijf. Meer in [bezorgd maar niet ontvangen](guide:delivered-not-received) (in het Engels).

**Retour.** Zodra een geretourneerd pakket de afzender bereikt, toont Peek "Returned to sender". Zie [retour naar afzender](guide:returned-to-sender) (in het Engels).

## Klantenservice en contact van Canada Post

- **Telefoon**: `1-866-607-6301` binnen Canada, `1-416-979-3033` van buiten Canada, TTY `1-800-267-2797`. Maandag tot en met vrijdag 7:00 tot 23:00 ET, weekenden 9:00 tot 21:00 ET.
- **Online**: chat, of meld een probleem met een supportticket, op de [supportpagina van Canada Post](https://www.canadapost-postescanada.ca/cpc/en/support.page).

Zodra een pakket uit Canada bij het postbedrijf van jouw land is, neem je over bezorging en afhalen contact op met dat postbedrijf; op de pagina's over [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post) en [Australia Post](carrier:australia-post) staat hoe. Peek kan geen contact opnemen met Canada Post of de winkel voor jou.

> Sms'jes waarin staat dat een pakket wordt vastgehouden wegens onbetaalde kosten, met een betaallink, komen niet van Canada Post. Echte sms'jes komen van `272727` of `55555` als je je hebt aangemeld, of van `613-734-1002` en `613-734-1004`, met links naar `canadapost-postescanada.ca`. Controleer kosten op Track; stuur spam-sms'jes door naar `7726`.

## Canada Post-pakketten volgen met Peek

[Peek](/) herkent Canada Post direct bij internationale postnummers die eindigen op `CA` met een geldig controlecijfer. Een 16-cijferig nummer met een geldig controlecijfer past bij meerdere vervoerders: Peek toont "Checking tracking services…", vraagt tegelijk bij Canada Post, DHL eCommerce, TNT, Correos Express en Evri na en kiest degene die het nummer kent. Voor het nummer van een afhaalbericht of een referentie tik je op "Change" en kies je Canada Post onder "All carriers" of via de zoekfunctie. Een Canada Post-trackinglink met `searchFor=` werkt ook; links met `#/search` werken alleen bij postnummers die eindigen op `CA`, dus plak een 16-cijferig nummer zelf.

Peek bevraagt Canada Post rechtstreeks, zonder browser. Je ziet de status, de geschiedenis met de plaats van elke scan (plaats en provincie in Canada), de verwachte bezorgdag, een tijdvak zodra het pakket in Canada onderweg is voor bezorging en Canada Post er een geeft, het bezorgtijdstip en, wanneer Canada Post die volledig toont, de naam van de afzender. Peek laat bezorgopties, adressen, handtekeningen en bezorgfoto's weg. Tijden worden getoond in de tijdzone van jouw apparaat; op `peektracker.com` en in de iPhone- en Android-apps eindigt de geschiedenis met "Times are in your time zone:" en de naam ervan.

Terwijl je het pakket open hebt staan, of op de bezorgdag met meldingen ingeschakeld, controleert Peek tot elke 10 minuten, en tot elke 2 minuten zodra Canada Post zelf meldt dat het pakket die dag uitgaat voor bezorging, vanaf 6:00 uur lokale tijd of, wanneer Canada Post een tijdvak geeft, vanaf een half uur vóór het begin daarvan; alleen via trackingdiensten elk uur, elke 3 uur na een stille dag en tot elke 15 minuten die dag; anders elk uur. Wanneer een andere vervoerder de bezorging overneemt, volgt Peek het tempo van de vervoerder die het pakket bezorgt. Na 12 uur zonder nieuwe scan bij "Label created" of "Received by carrier", of 48 uur bij een andere stap, controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Voor meldingen kies je "Every scan", "Important steps" of "Delivery only".

**Naar Canada.** Voor een pakket dat vanuit het buitenland is verstuurd met een internationaal postnummer vraagt Peek met hetzelfde nummer ook bij Canada Post zodra het verzendende postbedrijf Canada als bestemming noemt of, als het geen land noemt, wanneer je het pakket vanuit Canada volgt. Zodra Canada Post een scan toont die minstens zo nieuw is als de nieuwste scan van het verzendende postbedrijf, volgt Peek het pakket daar en bewaart de eerdere geschiedenis. Een nummer dat begint met `L` en eindigt op `CH` en dat Peek bij Swiss Post volgt, wordt nooit overgedragen aan Canada Post.

## Vragen over Canada Post-tracking

### Waarom werkt mijn Canada Post-tracking niet bij?

Lange vluchten, controles door de CBSA-douane en weekenden laten vaak pauzes tussen scans, en de CBSA zegt dat post bij de douane niet precies gevolgd kan worden. Canada Post geeft aan dat de meeste vertraagde pakketten binnen 5 werkdagen na de verwachte bezorgdatum aankomen; open daarna een supportticket op de pagina voor vermiste pakketten. Zie [tracking die niet bijwerkt](guide:tracking-not-updating) (in het Engels).

### Waarom kunnen Canada Post of Peek mijn trackingnummer niet vinden?

Canada Post geeft hetzelfde antwoord of een nummer nu onbekend, nog niet gescand, nog in het buitenland, ouder dan een jaar of zonder tracking is, dus Peek toont "Waiting for Canada Post" terwijl het wacht op de eerste scan. Geeft Canada Post twee dagen later nog steeds dat antwoord en heeft geen andere bron geantwoord, dan toont Peek "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Controleer elk cijfer: bij een 16-cijferig nummer is het laatste cijfer een controlecijfer, en bij een postnummer is dat het laatste cijfer vóór `CA`.

### Hoe lang bewaart Canada Post een pakket na een afhaalbericht of in een pakketkluis?

Canada Post bewaart een pakket in totaal 15 kalenderdagen op het postkantoor — met een Final Notice Card na 5 kalenderdagen — voordat het teruggaat naar de afzender. Pakketten in een pakketkluis blijven daar 5 dagen voordat ze naar het postkantoor gaan.

### Kan ik een Canada Post-pakket volgen met het nummer van de Delivery Notice Card?

Ja. Plak het 15-cijferige nummer van de Delivery Notice Card in Peek, tik op "Change" en kies Canada Post onder "All carriers", of vul het in op de Track-pagina van Canada Post.

### Hoe werken invoerrechten van Canada Post en de $9,95 afhandelingskosten?

Goederen per post uit het buitenland met een waarde van CAN$20 of minder zijn vrij van invoerrechten en belasting, en cadeaus van familie of vrienden uit het buitenland zijn vrij van GST tot CAN$60. Daarboven berekent de CBSA invoerrechten en GST/HST/PST op Form E14, en Canada Post int dat bedrag plus $9,95 afhandelingskosten online vóór bezorging, aan de deur of op het postkantoor.

:::sources
- [Canada Post: Track a package by tracking number](https://www.canadapost-postescanada.ca/track-reperage/en) – gratis app, "Notice left", afhaaldatum en legitimatie, waarom een nummer niet wordt gevonden
- [Canada Post: Tracking - How to use Track](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/how-to-use-track.page) – alleen de afzender heeft het nummer, niet zoeken op naam of adres, nummers van afhaalberichten
- [Canada Post: Tracking - Tracking statuses](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-statuses.page) – "Notice left", legitimatie bij afhalen, gemachtigden, nieuwe poging volgende dag, douane
- [Canada Post: Parcel Services shipping in Canada - Delivery options](https://www.canadapost-postescanada.ca/cpc/en/support/articles/parcel-services-shipping-in-canada/delivery-options.page) – bezorgpogingen aan de deur, intercom telt als poging, veilige plek, laatste herinnering na 5 dagen, bewaartermijn van 15 dagen
- [Canada Post Support: Why wasn't my parcel delivered to my parcel locker?](https://www.canadapost-postescanada.ca/cpc/en/support/kb/receiving/parcel-lockers/why-wasnt-my-parcel-delivered.page) – 5 dagen in de pakketkluis
- [Canada Post Support: How to pay duty and taxes](https://www.canadapost-postescanada.ca/cpc/en/support/kb/receiving/delivery-faq/how-to-pay-duty-and-taxes-online-canada-post.page) – $9,95 afhandelingskosten, hoe en wanneer betalen, Apple Pay en Google Pay in de app, meldingen over verschuldigde heffingen
- [Canada Post: Claims - Missing packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/claims/missing-packages.page) – 5 werkdagen, waar kijken, sleutel pakketkluis, onderzoeken, termijnen
- [Canada Post Support: Find answers, contact us or report a problem](https://www.canadapost-postescanada.ca/cpc/en/support.page) – telefoon, openingstijden, chat, tickets
- [Canada Post Support: Recognizing spam, fraudulent emails and text messages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/company-policies/privacy-security/what-do-to-if-you-get-suspicious-email.page) – valse betaal-sms'jes, echte afzenders, 7726
- [Canada Post: Responsible business practices](https://www.canadapost-postescanada.ca/cpc/en/our-company/corporate-sustainability/responsible-business-practices.page) – federaal staatsbedrijf (Crown corporation)
- [CBSA: Importing by mail](https://www.cbsa-asfc.gc.ca/import/personal-personnel/postal-postale-eng.html) – douane op post, vrijstelling van $20, Form E14, afhandelingskosten, geen precieze tracking
- [CBSA: Importing by mail or courier - Paying duty and/or taxes on imported goods](https://www.cbsa-asfc.gc.ca/import/postal-postale/dtytx-drttx-eng.html) – GST, HST en PST, grenzen van CAN$20 en CAN$60, invoerrechten
- [CBSA: Importing by mail or courier - Disputing duty and taxes](https://www.cbsa-asfc.gc.ca/import/postal-postale/dispute-contestation-eng.html) – herbeoordeling, Form B2G
- [Justice Laws Website: Canada Post Corporation Act](https://laws-lois.justice.gc.ca/eng/acts/C-10/page-1.html) – het bedrijf, wanneer post als bezorgd geldt
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformaten, teksten en bijbehorende stappen, wat Peek toont, overdrachten
:::
