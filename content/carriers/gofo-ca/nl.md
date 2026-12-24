---
title: GOFO Canada volgen: GFCA-nummers, statussen en vertragingen
description: Volg een GOFO-pakket in Canada: hoe een GFCA-nummer eruitziet, wat de scans van GOFO in Peek betekenen en wat je doet bij vertraging, gemiste bezorging of verlies.
slug: gofo-canada-pakket-volgen
published: 2026-12-04
updated: 2026-12-24
---

GOFO Canada is het Canadese netwerk van GOFO, een pakketvervoerder met netwerken in meerdere landen, en draait op hetzelfde volgsysteem als GOFO in de Verenigde Staten. GOFO zegt dat zijn Canadese netwerk live is in Toronto en Vancouver, met meer dekking onderweg. De nummers beginnen met `GFCA`: volg er een op de Canadese trackingpagina van GOFO, op gofo.com, of plak het in het vak hierboven. Nog geen nummer? Zie [hoe je een trackingnummer vindt](guide:find-tracking-number).

## GOFO Canada-trackingnummer: hoe het eruitziet

Peek zet een nummer onder GOFO Canada als het deze vorm heeft, in hoofdletters of niet, met of zonder spaties:

| Vorm (verzonnen) | Wat het is |
| --- | --- |
| `GFCA48291736405829` | GFCA gevolgd door 14 cijfers, het vrachtbriefnummer van GOFO Canada. Peek leest een letter O direct na GFCA als een nul |

GOFO geeft elk pakket ook een trackingnummer, dat óf de `GFCA`-vrachtbrief herhaalt óf de eigen referentie van de winkel is. Peek volgt alleen de `GFCA`-vrachtbrief, dus dat is het nummer om te plakken.

**Nummers die op elkaar lijken.** De andere netwerken van GOFO hebben hun eigen vormen. `GFUS` en 14 cijfers, `GF` en 13, `CR` en 12, of `MGP` en 13 horen bij [GOFO Express](carrier:gofo) in de VS; `GFFR`- en `CIFR`-nummers bij [GOFO France](carrier:gofo-fr); `GFIT`- en `CIIT`-nummers bij [GOFO Italy](carrier:gofo-it); `GFNL`- en `GFES`-nummers bij het Nederlandse en Spaanse netwerk van GOFO. Geen daarvan is een nummer van GOFO Canada. Meer over het onderscheiden van vormen: [formaten van trackingnummers](guide:tracking-number-formats).

## GOFO Canada-trackingstatussen uitgelegd

GOFO Canada gebruikt de scancodes van GOFO US en Peek leest ze met dezelfde indeling. Een Canadees pakket krijgt meestal deze scans, op volgorde:

| Scan van GOFO | Stap in Peek | Wat het voor jou betekent |
| --- | --- | --- |
| `Shipping Label Created` | Label created | De winkel heeft het label aangemaakt. GOFO heeft het pakket nog niet. |
| `Arrived at GOFO Regional Hub` | In transit | Het is aangekomen bij een van de regionale hubs van GOFO. |
| `Loaded on Vehicle` | In transit | Geladen voor de rit tussen vestigingen van GOFO, op weg naar een bezorgstation. |
| `Arrived at GOFO Delivery Station` | In transit | Op het GOFO-station dat het bezorgt. GOFO zegt dat bezorging doorgaans binnen 1–2 kalenderdagen volgt. |
| `Out for Delivery` | Out for delivery | Bij de bezorger. |
| `Delivered` | Delivered | Bezorgd. |

Omdat de codes gedeeld worden, verschijnt een regel die op Amerikaanse pakketten van GOFO voorkomt op dezelfde manier wanneer hij op een Canadees pakket opduikt. `Delivery Exception, Business Closed` is een mislukte poging, getoond als "Delivery attempted"; de reden na de komma varieert. `Label Cancelled` betekent dat het label na het aanmaken is geannuleerd en er geen pakket onder dat nummer komt; Peek toont het als "Needs attention".

GOFO zet zijn supporttelefoonnummer en e-mailadres in sommige scanregels; Peek laat die regel weg, net als de eigen trackingpagina van GOFO. Een bezorgscan verschijnt zoals GOFO hem schrijft: `Delivered`, met alles wat GOFO na de komma toevoegt.

## GOFO Canada-pakket te laat, gemist of vermist

**Geen beweging.** Als alleen `Shipping Label Created` verschijnt, heeft GOFO het pakket nog niet: de winkel moet het nog afgeven, en vanaf de volgende dag zegt Peek "The sender hasn’t handed it to GOFO Canada yet." Peek blijft GOFO vragen, en als er vier dagen verstrijken zonder nieuwe scan zodra GOFO het pakket heeft, voordat het uit voor bezorging is, meldt de pakketpagina in Peek dat. Meer over [tracking die niet bijwerkt](guide:tracking-not-updating).

**Gemiste bezorging.** Een mislukte poging verschijnt als "Delivery attempted", met de reden van GOFO in de scanregel. GOFO zegt dat een pakket dat uit voor bezorging was doorgaans binnen 24 uur een nieuwe poging krijgt; bij een adresprobleem, zoals een ontbrekend appartementnummer, kan het teruggaan naar het lokale magazijn terwijl het adres wordt gecontroleerd. Wat er daarna gebeurt ligt bij GOFO en de winkel: zie [gemiste bezorgingen](guide:missed-delivery) voor wat je kunt controleren. Als een sms je vraagt te betalen om een GOFO-pakket opnieuw te laten bezorgen, lees dan [nep-sms'jes over bezorgingen](guide:delivery-scam-texts) voordat je ergens op klikt.

**Bezorgd maar niet ontvangen.** Peek toont wanneer GOFO het pakket als bezorgd heeft gescand, met de details die GOFO aan zijn bezorgregel toevoegt, maar niet de bezorgfoto van GOFO. De eigen trackingpagina van GOFO op gofo.com/ca/track toont het afleverbewijs, in de meeste gevallen een foto van waar het pakket is neergezet; er wordt gevraagd om de naam van de ontvanger die voor de bestelling is gebruikt. Kijk eerst rond je woning: bij je brievenbus of een gezamenlijke brievenbusruimte, en vraag het aan een buur, iemand met wie je samenwoont, of de conciërge of beveiliging van je gebouw. Is het nog steeds weg, meld het dan bij GOFO (zie de contactgegevens hieronder), met zo mogelijk een foto van de buitenkant van je woning of gebouw, en neem contact op met de winkel met je bestelnummer en het `GFCA`-nummer. Zie [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Vertraagd of kwijt.** Vraag het de winkel die het heeft verzonden: die heeft je bestelling en verzendgegevens, en GOFO zegt dat de afzender namens jou een onderzoek bij GOFO kan indienen. Zie [verloren pakketten](guide:lost-parcel) voor wat je moet vragen. Gaat het pakket terug naar de winkel, zie dan [teruggestuurd naar afzender](guide:returned-to-sender): GOFO zegt dat een geretourneerd pakket niet kan worden onderschept, dus vraag de winkel om een vervanging of een nieuwe zending.

Besteld bij Temu of Shein? Zie [Temu-bestellingen](guide:temu-orders) en [Shein-bestellingen](guide:shein-orders). Voor invoerrechten zie [douane](guide:customs).

## Klantenservice van GOFO Canada

Begin bij een te late, vermiste of beschadigde bestelling bij de winkel die deze heeft verzonden, en houd je `GFCA`-nummer en bestelnummer bij de hand. De eigen Canadese pagina's van GOFO staan op gofo.com.

Voor een bezorgprobleem of een trackingvraag vermeldt GOFO deze kanalen op zijn [Canadese klantenservicepagina](https://www.gofo.com/ca/customer-service):

- **E-mail:** tracking@mail.gofo.com voor tracking en complaints@mail.gofo.com voor klachten; in de FAQ noemt GOFO ook cs@mail.gofo.com
- **Telefoon (hotline voor ontvangers):** +1 (949) 688-6032, maandag tot en met vrijdag 9.00 tot 21.00 uur, zaterdag en zondag 11.00 tot 19.00 uur (GOFO vermeldt geen tijdzone).
- **WhatsApp:** +1 (787) 469-5811, maandag tot en met vrijdag 9.00 tot 21.00 uur, zaterdag en zondag 11.00 tot 20.00 uur, Eastern Time.
- **Online:** een aanvraagformulier, dat om het vrachtbriefnummer vraagt, en een chat, beide op dezelfde pagina.

## Volg een GOFO Canada-pakket met Peek

[Peek](/) herkent een nummer van GOFO Canada aan zijn vorm: `GFCA` en 14 cijfers, in hoofdletters of niet, met of zonder spaties. Een GOFO Canada-trackinglink van gofo.com met `searchID=` en het nummer erin werkt ook. Peek volgt alleen de `GFCA`-vrachtbrief, niet de referentie van de winkel.

Peek leest de eigen tracking van GOFO Canada: de status, elke scan met zijn tijdstip en de plaats en provincie die GOFO ervoor geeft, die plaatsen op een kaart, de bezorgtijd en het land van bestemming. Scans verschijnen zoals GOFO ze schrijft, zonder de supportregel. Peek toont de verwachte bezorgdatum van GOFO totdat het pakket uit voor bezorging is, bezorgd is, geretourneerd is of bij een afhaalpunt ligt, en laat de bezorgfoto's, coördinaten en het gewicht weg.

Terwijl je het pakket open hebt in Peek, of op de bezorgdag met meldingen aan, controleert Peek tot elke 30 minuten, ook als het uit voor bezorging is (enkel via trackingdiensten elk uur, en elke 3 uur na een stille dag, totdat het uit voor bezorging is). Anders controleert hij elk uur. Hij wacht een uur na een mislukte controle, en handmatig vernieuwen wacht even lang. Na 12 uur met alleen "Label created" of "Received by carrier", of twee dagen zonder nieuws, controleert hij elk uur, en elke 6 uur na zeven dagen op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is.

Wanneer de nieuwste scan vier dagen oud is en het pakket nog steeds op "Label created", "Received by carrier" of "In transit" staat, markeert Peek het met de dag van die scan, zoals "No tracking update since Mon 12 Oct". De pakketpagina zegt dan "Parcels often go quiet on long flights, at customs or over a weekend.", met een link "Get help from GOFO Canada" naar de Canadese klantenservicepagina van GOFO. Na drie weken zonder nieuwe scan staat er "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." Een pakket met alleen `Shipping Label Created` krijgt geen van beide meldingen: Peek zegt "The sender hasn’t handed it to GOFO Canada yet."

Peek kan je melden bij "Every scan", "Important steps" of "Delivery only". Hij kan geen herbezorging boeken of namens jou contact opnemen met GOFO of de winkel.

## Vragen over GOFO Canada-tracking

### Is GOFO Canada betrouwbaar?

Corporations Canada vermeldt GOFO EXPRESS CANADA INC. als een actieve federale onderneming, nummer 1807362-7, met zijn statutaire zetel in Mississauga, Ontario. Het viel in juli 2026 onder de Canada Business Corporations Act, voortgezet vanuit Ontario. GOFO heeft ook netwerken in de VS, Frankrijk, Italië, Nederland en Spanje, die Peek afzonderlijk volgt.

### Wat betekent "Loaded on Vehicle"?

GOFO heeft het pakket geladen voor de rit tussen twee van zijn vestigingen, voordat het het bezorgstation bereikt dat het bij jou aflevert. De volgende scan is meestal `Arrived at GOFO Delivery Station`, daarna `Out for Delivery`.

### Waarom werkt mijn GOFO-trackingnummer niet?

Controleer eerst de vorm: een nummer van GOFO Canada is `GFCA` en 14 cijfers. Een `GFUS`-, `GFFR`- of `GFIT`-nummer hoort bij het Amerikaanse, Franse of Italiaanse netwerk van GOFO, dat Peek onder zijn eigen naam volgt. Als een `GFCA`-nummer nog steeds niets oplevert, vergelijk het dan met de verzendmail van de winkel en vraag het daarna de winkel.

:::sources
- [Corporations Canada: GOFO EXPRESS CANADA INC.](https://ised-isde.canada.ca/cc/lgcy/fdrlCrpDtls.html?corpId=18073627) – actieve federale onderneming 1807362-7, voortgezet vanuit Ontario onder de CBCA op 2026-07-08, statutaire zetel in Mississauga
- [Universal Parcel Scraper: GOFO Canada](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gofo-ca) – nummervorm, links, scanformuleringen en stappen gedeeld met GOFO US, de supportregel, wat Peek behoudt en weglaat, MGP-nummers van GOFO US, hulplink van GOFO Canada
- [GOFO Canada: Customer Service](https://www.gofo.com/ca/customer-service) – e-mail, hotline en openingstijden voor ontvangers, WhatsApp, aanvraagformulier en chat; afleverbewijs, waar te kijken, nieuwe poging binnen 24 uur, 1–2 dagen vanaf een bezorgstation, vertragingen en verliezen via de afzender, retouren kunnen niet worden onderschept
- [GOFO Canada](https://www.gofo.com/ca) – live in Toronto en Vancouver, meer dekking onderweg
:::
