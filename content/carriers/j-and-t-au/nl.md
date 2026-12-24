---
title: J&T Express Australia volgen: JTAU-nummers en statussen
description: Volg een J&T Express Australia-pakket: hoe een JTAU-nummer eruitziet, wat elke regel betekent en wat je doet bij vertraging of verlies.
slug: jt-express-australia-pakket-volgen
published: 2026-12-04
updated: 2026-12-25
---

J&T Express Australia (J&T Express Australia Pty Ltd, Villawood NSW) is de Australische tak van J&T Express, de pakketgroep achter J&T in Zuidoost-Azië en China. Het bezorgt pakketten in Australië voor e-commerceplatforms, merken en winkeliers, inclusief bestellingen uit het buitenland zodra die door de douane zijn. Als een winkel je bestelling met J&T heeft verzonden, begint het trackingnummer met `JTAU`: plak het in het vak hierboven of zoek het op in [de eigen tracker van J&T](https://www.jtexpress.au/tracking). De winkel die je bestelling verstuurde heeft het nummer, in de verzendmail of op je bestelpagina.

## J&T Express Australia-trackingnummer: hoe het eruitziet

J&T noemt het het trackingnummer of vrachtbriefnummer (waybill number). Een Australische J&T-vrachtbrief is `JTAU` gevolgd door 12 cijfers, 16 tekens in totaal, en Peek kent geen andere vorm ervoor. Met verzonnen cijfers:

| Nummer (verzonnen) | Wat het is |
| --- | --- |
| `JTAU482910573649` | `JTAU` en 12 cijfers: een pakket van J&T Express Australia. Peek noemt meteen J&T Express Australia. |
| `JTAU48291057364` | Eén cijfer te kort. Niet de vorm van J&T Express Australia, en Peek herkent geen vervoerder: controleer op een ontbrekend cijfer. Als geen vervoerder ervoor antwoordt, zegt peektracker.com "This starts like a J&T Express Australia tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." |
| `JTUK482910573649` | `JTUK` en 12 cijfers: [J&T Express UK](carrier:j-and-t-uk), niet het Australische netwerk. |
| `JTDE482910573649` | `JTDE` en 12 cijfers: [J&T Express Germany](carrier:j-and-t-de). |
| `JTE482910573649` | `JTE` en 12 cijfers: [J&T Express Middle East](carrier:j-and-t-middle-east), in Saoedi-Arabië, de VAE en Koeweit. |
| `JT4829105736491` | `JT` en 13 cijfers: de netwerken van J&T in Zuidoost-Azië en in China ([J&T Express China](carrier:j-and-t-cn)). |

De netwerken van J&T in andere landen hebben hun eigen trackers en eigen nummers: alleen `JTAU` hoort bij het Australische netwerk. Spaties, streepjes en kleine letters maken in Peek niet uit: `jtau 4829 1057 3649` leest hetzelfde als de eerste regel. De catalogus van Peek kent de vervoerder ook als J&T Express (AU), J&T Express AU, J&T Australia en JT Express Australia.

**Waar je het vindt.** In de verzendmail van de winkel, op de bestelpagina van de winkel of marktplaats, of in een bericht over de bezorging. J&T krijgt je naam, adres en contactgegevens van de afzender of de marktplaats waarop je bestelde, dus als je het nummer niet kunt vinden, vraag het de winkel of zie [hoe je een trackingnummer vindt](guide:find-tracking-number).

**Zoeken.** De tracker van J&T zegt `No tracking records yet` voor een nummer dat hij niet kent. Als Peek "Waiting for J&T Express Australia" blijft tonen, controleer dan alle 16 tekens met de e-mail van de winkel en vraag het daarna de winkel.

## J&T Express Australia-trackingstatussen uitgelegd

De tracker van J&T geeft elke scan als een tijdstip en één zin, zonder depot of plaats. Peek vraagt de zinnen in het Engels op. Dit zijn de zinnen die de code van Peek op echte pakketten van J&T Express Australia heeft gezien, in de volgorde waarin een pakket ze krijgt:

| Status van J&T | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `The parcel has been picked up from customs clearance.` | Een pakket uit het buitenland is door de douane en J&T heeft het opgehaald bij de douane-expediteur. De eerste scan van J&T voor een geïmporteerd pakket. | "Received by carrier" |
| `The parcel has been successfully picked up and is being prepared for transportation.` | J&T heeft het pakket en maakt het klaar voor vervoer. | "Received by carrier" |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Het is aangekomen bij een J&T-centrum, klaar voor de volgende rit. | "In transit" |
| `The parcel is dispatched from the transit center to the next destination` | Het heeft een J&T-centrum verlaten voor de volgende stop. | "In transit" |
| `Your parcel is out for delivery.` | Het is onderweg naar jou voor bezorging. | "Out for delivery" |
| `The building was closed when we arrived. We'll try again.` | De koerier trof het gebouw gesloten aan en J&T probeert het opnieuw. | "Delivery attempted" |
| `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` | De bezorging mislukte omdat het adres onjuist lijkt, en J&T vraagt om een gecorrigeerd adres. | "Delivery attempted" |
| `Your parcel has been delivered.` | Bezorgd. | "Delivered" |

`The parcel has been picked up from customs clearance.` klinkt als een douaneblokkade, maar betekent het tegenovergestelde: de douane is klaar en J&T heeft het pakket. Meer over pakketten uit het buitenland in [douane](guide:customs).

Een zin die niet in deze tabel staat volgt de regels die Peek voor elke vervoerder gebruikt; een zin die Peek niet herkent verschijnt zoals J&T hem schreef en telt als "In transit", tenzij het pakket al uit voor bezorging of verder is: dan blijft de status zoals die was.

In de tracker van J&T eindigen sommige zinnen met het klantenservicenummer van J&T of een uitnodiging om te bellen. Peek laat dat weg. Het laat ook alles tussen vierkante haken, telefoonnummers en namen van koeriers, chauffeurs en afzenders weg. Wie het pakket heeft toegevoegd ziet wie ervoor tekende, het aannam of afhaalde; een gedeelde link toont de bezorging als "Delivered", zonder de naam. Omdat de scans geen plaats noemen, kunnen noch de tracker van J&T noch Peek je vertellen in welke staat of welk depot het pakket is.

## Bezorging en afleverbewijs van J&T Express Australia

J&T werft bezorgpartners in heel Australië, bedrijven die zijn laatste-mijlbezorging en ophaling uitvoeren. Op de echte pakketten achter de code van Peek neemt de koerier van J&T het pakket mee voor bezorging en bezorgt het vervolgens of meldt waarom de bezorging mislukte. De code van Peek toont geen overdracht aan een andere vervoerder: de tracker van J&T volgt het pakket tot aan je deur.

**Pakketten van buitenlandse lijnen.** Lijnen die pakketten uit het buitenland vervoeren kunnen ze in Australië aan J&T overdragen. [Yanwen](carrier:yanwen), een Chinees logistiek bedrijf, draagt zijn pakketten in partijen over in de haven van aankomst, en de eigen tracking van Yanwen bevat daarna de zinnen van J&T, soms met het klantenservicenummer van J&T erachteraan. Als je bestelling een Yanwen-nummer had, blijf dat nummer dan volgen: Peek toont de scans van J&T in zijn geschiedenis, zonder dat nummer, en toont de ophaling van J&T als "In transit", omdat Yanwen het pakket al veel eerder had.

**Uit voor bezorging.** `Your parcel is out for delivery.` betekent dat je pakket op een bezorgronde is. De tracker van J&T geeft geen bezorgvenster of verwachte dag, dus Peek kan er ook geen tonen.

**Gebouw gesloten.** `The building was closed when we arrived. We'll try again.` betekent dat J&T het pakket een andere keer brengt. Waar de code van Peek dit op een echt pakket zag, kwam het direct nadat het pakket uit voor bezorging ging en verliet het pakket het transitcentrum daarna opnieuw. Als het gebouw overdag vaak gesloten is, vraag de winkel dan of je een ander bezorgadres kunt gebruiken.

**Adresprobleem.** Controleer na `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` het adres op je bestelling. Ontbreekt er iets, zoals een appartementnummer of postcode, meld het de winkel dan meteen: die heeft de bezorging geboekt met het adres dat je opgaf. Zie [hoe je een bezorgadres wijzigt](guide:change-delivery-address) en [gemiste bezorgingen](guide:missed-delivery).

**Pogingen, veilige plekken en afhaalpunten.** J&T vermeldt op zijn website niet hoe vaak het probeert, of het pakketten op een veilige plek achterlaat of hoe lang het een niet-bezorgbaar pakket bewaart. Onder de regels van J&T Express Australia die de code van Peek kent, stuurt geen enkele een pakket naar een afhaalpunt of pakketkluis. Vraag het de winkel of kijk in je bezorgberichten.

**Afleverbewijs.** De privacyverklaring van J&T beschrijft wat er aan je deur gebeurt:

- De bezorger legt elke bezorging of bezorgpoging vast in de app van J&T. Het verslag kan foto's bevatten van het pakket waar het is achtergelaten, de datum en tijd, de locatie van het apparaat van de bezorger, een handtekening waar nodig en bezorgnotities.
- J&T draagt bezorgers op het pakket te fotograferen waar ze het achterlaten, en mensen, kentekens en de binnenkant van woningen waar mogelijk buiten beeld te houden.
- Je krijgt het afleverbewijs als link per sms of andere elektronische melding. Iedereen met de link kan die openen, en de naam van de bezorger staat er niet in.
- Als je niet wilt dat er een foto wordt gemaakt, zegt J&T bezorginstructies door te geven via zijn privacycontact, dataprotection@jtexpress.au.

## J&T-pakket beweegt niet, is kwijt of bezorgd maar niet ontvangen

De winkel koos voor J&T, dus bij een online bestelling is de winkel je eerste aanspreekpunt.

**Geen nieuwe scans.** Een pakket op "Received by carrier" of "In transit" zonder nieuwe regel gedurende vier dagen krijgt in Peek een markering met de dag van de laatste regel ("No tracking update since Mon 12 Oct") en een link "Get help from J&T Express Australia". Beweegt er daarna niets, vraag het dan met je trackingnummer aan de winkel of de klantenservice van J&T (hieronder). Meer over [tracking die niet bijwerkt](guide:tracking-not-updating).

**Nog geen tracking.** Een nummer dat de tracker van J&T nog niet kent verschijnt als "Waiting for J&T Express Australia". Winkels maken het nummer vaak aan voordat ze het pakket afgeven. Als J&T het nummer twee dagen later nog steeds niet kent en niets anders ervoor heeft geantwoord, meldt Peek dat, met de toevoeging dat een pakket uit het buitenland er dagen over kan doen om te verschijnen. In een Peek-account wordt het nummer daarna alleen nog 3 en 7 dagen na het toevoegen opnieuw gecontroleerd, en na 14 dagen niet meer, tenzij het pakket wordt ververst of de link ervan wordt geopend. Controleer het nummer bij de winkel en vraag of het pakket echt is verzonden.

**Bezorgd maar niet daar.** Open de afleverbewijslink in de sms van J&T en controleer de plek op de foto, daarna rond je deur, bij je huishouden en bij buren. Nog steeds weg? Meld het aan de winkel en J&T met je trackingnummer: de privacyverklaring van J&T zegt dat het deze gegevens gebruikt om vermiste, beschadigde en verkeerd bezorgde pakketten te onderzoeken. Vraag de winkel om terugbetaling of een nieuw pakket. Zie ook [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Kwijt of beschadigd.** De site van J&T biedt geen claimprocedure voor ontvangers. De winkel of marktplaats ontvangt het afleverbewijs ook, dus vraag die met je trackingnummer om terugbetaling of vervanging. Zie [verloren pakketten](guide:lost-parcel) en [beschadigde pakketten](guide:damaged-parcel).

## Klantenservice en contact van J&T Express Australia

Zoals vermeld op de [contactpagina van J&T](https://www.jtexpress.au/contact):

- **Telefoon:** 13 18 18, werktijden 08:00 tot 20:00. De pagina noemt geen dagen.
- **E-mail:** service@jtexpress.au.

Het andere adres op de pagina is voor bedrijven (business@jtexpress.au). De privacyverklaring van J&T zegt dat zijn callcenter en klantenservicepartners in Maleisië en de Filipijnen zitten.

Informeer bij een online bestelling ook de winkel: die heeft de bezorging bij J&T geboekt. Gebruik bij een bestelling via een marktplaats de hulp op de bestelpagina. Bij een pakket dat stilstaat opent de link "Get help from J&T Express Australia" in Peek de contactpagina van J&T.

J&T kan je na een bezorging een sms met een afleverbewijslink sturen, dus een sms over een J&T-pakket is niet per se nep. Vraagt er een om betaling of je gegevens, controleer hem dan aan de hand van [nep-sms'jes over bezorgingen](guide:delivery-scam-texts) voordat je ergens op tikt.

## J&T Express Australia-pakketten volgen met Peek

[Peek](/) noemt J&T Express Australia meteen bij een `JTAU`-nummer ("Detected carrier"), met of zonder spaties, in hoofdletters of niet, en vraagt de eigen tracker van J&T alleen met het nummer: geen postcode of account. Een www.jtexpress.au/tracking-link met `?q=` en het nummer werkt ook; zit er een ander soort nummer in, dan leest Peek dat nummer alsof je het los had geplakt. Als wat je hebt geen `JTAU`-nummer is, plak het dan toch: Peek volgt meer dan 5.500 vervoerders. Een `JT`-nummer met 13 cijfers past bij de netwerken van J&T in Zuidoost-Azië en China: Peek vraagt J&T Express China en trackingdiensten ("Checking tracking services…"). J&T Express Australia kiezen met "Change" voor een andere vorm helpt niet: Peek zegt dat het "doesn’t issue numbers like this one".

Peek toont de status, elke scan op zijn exacte tijdstip en de bezorgtijd. J&T geeft elke scan als een exact moment, dus Peek toont het in de tijdzone van jouw apparaat; op peektracker.com en in de iPhone- en Android-apps eindigt de geschiedenis met "Times are in your time zone:" en de naam ervan. Scans komen in het Engels van J&T. J&T geeft geen plaats, verwachte bezorgdag of gewicht, dus Peek toont geen kaart. Peek toont het afleverbewijs van J&T ook niet: open de link in de sms van J&T voor de foto. De tracker van J&T kan ook contactgegevens van kantoren tonen; Peek laat die weg. Bij een erg lange geschiedenis bewaart het de 100 nieuwste scans. "Open the J&T Express Australia website", op de pakketpagina, opent je nummer in de tracker van J&T.

Totdat J&T het pakket scant blijft Peek vragen en toont "Waiting for J&T Express Australia" (of, als J&T het nummer twee dagen later nog niet kent, de melding dat het nog onbekend is). Wanneer de tracker van J&T niet bereikbaar is of het nummer niet kent, vraagt Peek trackingdiensten en toont hun geschiedenis, in hun eigen woorden.

Terwijl het pakket open staat, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten, en elke 2 vanaf 6.00 uur lokale tijd op de dag waarop J&T het als uit voor bezorging scant, zolang J&T antwoordt (alleen via trackingdiensten: elk uur, elke 3 uur na een stille dag, tot elke 15 minuten die dag); anders elk uur. Op de bezorgdag controleert Peek na een paar uur zonder nieuws minder vaak. Na twee stille dagen (12 uur bij "Received by carrier"), elk uur, en elke 6 uur na zeven dagen bij "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Meldingen: "Every scan", "Important steps" of "Delivery only". Peek kan geen contact opnemen met J&T of de winkel, het adres wijzigen of bezorging opnieuw boeken.

## Vragen over J&T Express Australia-tracking

### Is J&T Express Australia betrouwbaar?

Ja. Het Australian Business Register vermeldt J&T EXPRESS AUSTRALIA PTY LTD als een Australische besloten vennootschap met een ABN (18 698 743 609) actief sinds 4 juni 2026 en als hoofdvestiging New South Wales; de privacyverklaring geeft een statutaire zetel in Villawood NSW. Het maakt deel uit van J&T Express, een in Hongkong beursgenoteerde pakketgroep (01519.HK) die in 2015 in Indonesië begon. Zijn trackingnummers beginnen met `JTAU`, en elke zin in de statustabel hierboven is gelezen op echte pakketten van J&T Express Australia.

### Wat betekent "picked up from customs clearance" bij J&T-tracking?

De douane is klaar. Het pakket kwam uit het buitenland, is ingeklaard en J&T heeft het bij de douane-expediteur opgehaald om het te bezorgen. Het is de eerste scan van J&T voor een geïmporteerd pakket, en Peek toont het als "Received by carrier", niet als een douaneblokkade.

### Waarom wordt mijn J&T-trackingnummer niet gevonden?

Controleer of het begint met `JTAU` en 12 cijfers erna heeft: nummers van andere J&T-netwerken, zoals `JTUK` in het VK, zijn niet Australisch. Klopt het nummer, dan heeft J&T het pakket mogelijk nog niet: zijn tracker zegt `No tracking records yet` en Peek toont "Waiting for J&T Express Australia". Als J&T het nummer twee dagen later nog steeds niet kent en niets anders ervoor heeft geantwoord, meldt Peek dat, met de toevoeging dat een pakket uit het buitenland er dagen over kan doen om te verschijnen. Heeft J&T na enkele dagen nog steeds geen gegevens, vraag het dan de winkel.

### Hoe neem ik contact op met J&T Express Australia?

Bel 13 18 18 (werktijden 08:00 tot 20:00) of mail naar service@jtexpress.au, zoals vermeld op de contactpagina. Informeer bij een online bestelling ook de winkel: die heeft de bezorging geboekt.

### Maakt J&T Express Australia een foto bij bezorging?

Ja. De privacyverklaring zegt dat bezorgers het pakket en de plek waar ze het achterlieten fotograferen, en dat je het afleverbewijs als link via sms of een andere elektronische melding krijgt.

:::sources
- [J&T Express Australia: Track & Trace](https://www.jtexpress.au/tracking) – tracker, tracking- of vrachtbriefnummer, `No tracking records yet`
- [J&T Express Australia: Contact Us](https://www.jtexpress.au/contact) – telefoon 13 18 18, werktijden, e-mailadressen service en business; e-commerceplatforms, merken en winkeliers
- [J&T Express Australia: Delivery Partners](https://www.jtexpress.au/career) – bezorgpartners in heel Australië voor laatste-mijlbezorging en ophaling
- [J&T Express Australia: About Us](https://www.jtexpress.au/about) – J&T Express-groep, 01519.HK, opgericht in Indonesië in 2015, Zuidoost-Azië en China
- [J&T Express Australia: Privacy Notice](https://www.jtexpress.au/privacy-policy) – bedrijfsnaam en statutaire zetel; ontvangergegevens van afzenders en marktplaatsen; afleverbewijs, foto's en sms-link; instructies zonder foto en privacycontact; onderzoeken; afleverbewijs aan afzenders; supportpartners in Maleisië en de Filipijnen
- [Universal Parcel Scraper: J&T Express Australia](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – namen, de JTAU-vorm, trackinglinks, zinnen van de tracker gelezen op echte pakketten en hun stappen, douane-ophaling, mislukte bezorgingen, Engelse zinnen, exacte scantijden, geen plaats, verwachte dag, gewicht of afleverbewijs, klantenserviceregels, tekst tussen vierkante haken, namen na een rol en telefoonnummers weggelaten, wie tekende behouden, contactgegevens van kantoren, 100 nieuwste scans, hulppagina
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vormen van andere J&T-netwerken, geen overdracht aan een andere vervoerder, trackingdiensten als terugval, partij-overdracht van Yanwen aan J&T en de J&T-scans die zijn tracking doorgeeft
- [ABN Lookup: J&T Express Australia Pty Ltd](https://abr.business.gov.au/ABN/View?abn=18698743609) – actief ABN sinds 4 juni 2026, Australische besloten vennootschap, hoofdvestiging in NSW
:::
