---
title: Spåra Vinted Go: statusar, paketskåp och kundtjänst
description: Spåra ett Vinted Go-paket (VGS eller 16 siffror): hämtning i paketskåp & ombud (7 kalenderdagar), engelska statusar, 25-dagarsregel och skåpssupport.
slug: vinted-go-spara-paket
published: 2026-10-11
updated: 2026-11-27
---

Spåra ett Vinted Go-paket genom att trycka på spårningsknappen i din beställningskonversation på Vinted eller klistra in ditt `VGS`- eller 16-siffriga spårningsnummer på [vintedgo.com/en/tracking](https://vintedgo.com/en/tracking) eller i rutan ovan. Vinted Go (Vinteds eget paketnätverk i Frankrike, Belgien, Nederländerna, Spanien, Portugal och Finland) levererar till paketskåp, paketombud och kvartersombud — och förvarar paket i 7 kalenderdagar när de är redo — medan alla ärenden om försvunna paket (efter 25 arbetsdagar) och återbetalningar sköts via Vinteds support.

## Var du hittar ditt Vinted Go-spårningsnummer

I din beställningskonversation på Vinted kan du följa länken till transportörens spårningssida eller kopiera spårningsnumret. Det kan ta upp till 48 timmar innan spårningen syns på Vinted efter att säljaren har skickat.

Vinted Go publicerar inget format för sina nummer. Det här är de former Peeks transportörslista känner till:

| Nummer (påhittat) | Vad det är |
| --- | --- |
| `1700000000000001` | Formen för ett Vinted Go-nummer: 16 siffror som börjar med 17 eller 18. [DHL eCommerce](carrier:dhl-ecommerce), TNT och [Evri](carrier:evri) använder också 16-siffriga nummer, Evri bara när sista siffran även klarar dess egen kontroll. |
| `1700000000000002` | 16 siffror vars sista siffra inte stämmer i kontrollen, så det har inte Vinted Go:s form. |
| `VGS00000000000000` | `VGS` och 13 eller 14 siffror: ett nummer som Vinted Go:s spårning svarar på, och bara Vinted Go:s. |
| `ABC0UW0000000000` | 16 tecken: 3 bokstäver, en siffra, `UW`, en siffra och sedan 9 bokstäver eller siffror. Vinted Go:s spårning svarar på de koderna också. |

Två saker är lätta att blanda ihop:

- **Spårningslänken.** Spårningsknappen leder till en sida som `vintedgo.com/en/tracking/1700000000000001`. Den länken är det säkraste tecknet på att paketet är Vinted Go:s.
- **Hämtningskoden.** Den är inte spårningsnumret: den kommer via e-post (och eventuellt SMS) när paketet är redo och börjar alltid med en versal.

Hittar du inte numret alls? Se [hur du hittar ditt spårningsnummer](guide:find-tracking-number). Skickat med en annan transportör? [Vinted-spårning](guide:vinted-orders) går igenom varje transportör Vinted använder.

## Vinted Go spårningsstatusar förklarade

Vinted Go:s engelska spårningssida visar senaste steget som rubrik med sin tid ovanför en tidslinje för varje steg; "Show details" öppnar skanningarna under varje steg. I den ordning ett paket möter dem:

| Vinted Go skriver | Vad det betyder för dig |
| --- | --- |
| `Shipment created` | Säljaren har skapat etiketten. Vinted Go har inte paketet ännu. |
| `Parcel was dropped off at the locker` | Säljaren har lämnat in det (eller `Parcel was dropped off at the parcel shop`). |
| `Shipped` | Steget för inlämningen: paketet är nu hos Vinted Go. |
| `In transit` | På väg genom sorteringscentraler mot ditt utlämningsställe. |
| `Parcel is on the way to <country>` | Det har lämnat Vinted Go:s nätverk och går vidare med ett annat, som Poste Italiane för Italien. |
| `Ready to collect at the locker` | Det väntar på dig (eller `Ready to collect at the parcel shop`). Din hämtningskod är på väg. |
| `Ready to collect` | Stegets namn för det momentet. Hämtningsfönstret på 7 dagar har startat. |
| `Parcel was collected by the recipient` | Du, eller någon med din kod, hämtade ut det. |
| `Delivered` | Utlämnat: klart. |
| `Missing from locker` | Paketet ligger inte i sitt fack. Rapportera det på Vinted. |
| `Returning to sender` | Det är på väg tillbaka till säljaren, till exempel för att ingen hämtade det inom 7 dagar. |

`Shipped` betyder bara att säljaren har lämnat ifrån sig paketet. `Delivered` kommer efter uthämtning, inte när paketet når paketskåpet: om din kod inte fungerar föreslår Vinted Go:s FAQ att du kontrollerar om spårningen redan säger `Ready to collect at the locker`.

Vinted Go:s sida rymmer även etiketter som `Out for delivery`, `Couldn’t be delivered` och `Parcel lost`, som bara syns om ett paket når det steget.

## Vinted Go-paketskåp och ombud: så hämtar du paketet

**Vart det går.** Vinted Go:s utlämningsställen är paketskåp, paketombud och kvartersställen. Dess startsida listar Frankrike, Belgien, Nederländerna, Spanien, Portugal och Finland. Vinted erbjuder alternativet bara när ett Vinted Go-skåp ligger nära både köpare och säljare. Om ditt valda ställe är stängt eller fullt kan Vinted Go ta paketet till ett annat i närheten och meddelar var när det är redo.

**När det har kommit.** Vinted Go mejlar dig när paketet är redo; Vinted uppdaterar beställningen och du kan få ett SMS. Villkoren lägger till en påminnelse 3 dagar efter att paketet anlänt.

**Så hämtar du det.** Vid ett paketskåp skannar eller knappar du in hämtningskoden för att öppna rätt fack. Hos ett ombud eller kvartersställe visar du hämtningskoden eller legitimation för personalen. Öppettider finns på Vinted Go:s karta.

**Hur länge det ligger kvar.** Du har 7 kalenderdagar. För ett paket i ett skåp eller ett paketcenter lägger Vinted Go:s villkor till en betald Pickup Extension: under de sista 24 timmarna av hämtningstiden kan du köpa 24 timmar till, mer än en gång, när Vinted Go visar att det är tillgängligt. Vinted Go kan inte stoppa paketet när det väl är på väg tillbaka. Ett outhämtat paket återvänder till säljarens inlämningsställe; Vinted avbryter då beställningen och återbetalar dig.

**Hemleverans.** I Frankrike erbjuder vissa utlämningsställen leverans med Uber-bud på en tid du bokar via en länk Vinted skickar. Där hemleverans finns tillåter Vinted Go:s villkor ett försök med bokad tid och två utan.

**Hur lång tid det tar.** Vinted Go:s villkor siktar på 3 till 6 arbetsdagar från inlämning till utlämningsstället.

## Vinted Go-spårningen uppdateras inte, paket försvunnet eller skadat

Du har kontakt med Vinted, inte Vinted Go: Vinteds kundtjänst hanterar försvunna och skadade paket och ber transportören utreda vid behov.

**Ingen uppdatering på flera dagar.** Vinted Go säger att det är normalt att tidslinjen står utan uppdatering några dagar medan paketet är på väg. Mer i [varför spårningen slutar uppdateras](guide:tracking-not-updating).

**Inte kommit fram.** Vinted Go ber dig vänta 25 arbetsdagar. Om det fortfarande inte har kommit, eller om beställningskonversationen säger att det troligen är försvunnet, rapportera ett problem från konversationen.

**Skadat, fel vara eller tomt fack.** Du har 2 dagar från uthämtningen på dig att rapportera det på Vinted; Vinteds hjälp ger 14 dagar för beställningar från Pro-säljare. Om paketet är skadat i ett paketskåp, ta ut det och fotografera det direkt: skåpet öppnas inte igen.

**Markerat levererat men inte mottaget.** Rapportera det på Vinted inom 2 dagar efter att det markerats som levererat. Se även [levererat men inte mottaget](guide:delivered-not-received).

## Vinted Go kontaktnummer och kundtjänst

Per den 25 oktober 2026 ger Vinted Go köpare varken e-postadress eller formulär, och telefonlinjen är till för hjälp vid ett paketskåp.

- **Beställningsproblem** (försenat, försvunnet, skadat, fel vara): Vinteds support, från beställningen på ditt Vinted-konto.
- **Problem vid ett paketskåp** i Frankrike, Belgien, Nederländerna eller Spanien: tryck på knappen "?" på skåpets hemskärm för att se Vinted Go:s supportnummer och öppettider. För Nederländerna och Belgien ger Vinted Go:s FAQ också numret: +31 20 793 2587, på engelska (och franska för Belgien).
- **Problem vid ett paketskåp i Portugal:** tryck på "Obter ajuda" på skåpet och skanna QR-koden med mobilen. Det öppnar en livechatt med Vinted Go:s support, varje dag kl. 7.00–22.00 lokal tid.

Vinted varnar för att nätfiske även kommer via SMS; dess franska hjälpsida ber dig vidarebefordra nätfiskemejl till phishing@vinted.com.

## Spåra ett Vinted Go-paket med Peek

[Peek](/) läser Vinted Go:s egen spårning, utan konto eller postnummer: varje skanning med sin tid i Vinted Go:s egna ord, som `Ready to collect at the locker`, orten för varje sorteringscentral och en egen rubrik ("Ready for pickup", "Delivered"). Den anger vilket paketskåp eller ombud paketet väntar i och sedan när och var du hämtade det, men inte kvartersställen. Adress, öppettider och sista hämtningsdag finns kvar på Vinted Go:s sida, och det finns ingen förväntad leveransdag. Ett paket på väg tillbaka till säljaren visar "Returned to sender".

Peek anger Vinted Go direkt för ett nummer som börjar med `VGS`. Skriver du in det 16-siffriga numret ensamt frågar Peek Vinted Go och DHL eCommerce (för vissa nummer även andra transportörer) om de känner till det, anger Vinted Go när det gör det och frågar TNT först när ingen av dem gör det; en `UW`-kod frågar den Vinted Go om. Annars trycker du på "Change" och väljer "Vinted Go", eller klistrar in spårningslänken från vintedgo.com, som anger Vinted Go direkt.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 10:e minut; annars, och när 48 timmar har gått utan ny skanning (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier"), varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". Den kan avisera dig om ändringar. När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Om Vinted Go lämnar över paketet till ett annat nätverk under en ny spårningskod kan Peek följa det där om Peek läser det nätverket direkt. När de sista 13 tecknen i en 16 tecken lång `UW`-kod är en paketkod från [Poste Italiane](carrier:poste-italiane) frågar Peek Poste Italianes spårning om dem och följer paketet där så snart Poste har den senaste skanningen. Den kan inte kontakta Vinted eller Vinted Go, eller anmäla ett problem åt dig.

## Frågor om Vinted Go-spårning

### Hur länge förvarar ett Vinted Go-skåp eller ombud mitt paket?

7 kalenderdagar från ankomst (`Ready to collect`). Outhämtade paket återvänder till säljarens inlämningsställe, och Vinted avbryter beställningen och återbetalar dig.

### Är Vinted Go seriöst?

Ja. Vinted Go är Vinteds eget fraktnätverk som drivs av Vinted Go, UAB i Vilnius, Litauen i Frankrike, Belgien, Nederländerna, Spanien, Portugal och Finland.

### Hur lång tid tar Vinted Go på sig att leverera?

Vinted Go:s villkor siktar på 3 till 6 arbetsdagar från inlämning till ditt utlämningsställe. Köpare ombeds vänta upp till 25 arbetsdagar innan ett paket rapporteras som försvunnet i Vinted; när det väl markerats som levererat eller uthämtat har du 2 dagar på dig att rapportera ett problem i beställningskonversationen.

### Har Vinted Go ett telefonnummer till kundtjänst?

Bara för hjälp vid ett paketskåp: +31 20 793 2587 i Nederländerna och Belgien, knappen "?" på skåpens skärmar i Frankrike, Belgien, Nederländerna och Spanien, eller QR-livechatt via "Obter ajuda" (7.00–22.00) i Portugal. Alla beställningsfrågor går via Vinteds support.

### Varför fungerar inte min Vinted Go-spårning?

Spårningen kan ta upp till 48 timmar att synas efter inlämning; kontrollera att du skrev in spårningsnumret och inte hämtningskoden (som börjar med en versal), och tänk på att Vinted Go slutar visa spårning sex månader efter att etiketten skapades.

:::sources
- [Vinted Go: Frequently Asked Questions](https://vintedgo.com/en/faq?country=fr&region=europe) – hämtningskod, 7 dagar, annat ställe i närheten, 25 arbetsdagar, 2 dagars anmälan, luckor i tidslinjen, skåpstelefon
- [Vinted Go: Frequently Asked Questions (Netherlands)](https://vintedgo.com/en/faq?country=nl&region=europe) – skåptelefonlinje för Nederländerna och Belgien
- [Vinted Go: Terms and Conditions for Delivery Services](https://vintedgo.com/en/terms-and-conditions?country=fr&region=europe) – företag, typer av ställen, försök vid hemleverans, 3 till 6 arbetsdagar, påminnelse, betald Pickup Extension, skada i skåp, ärenden via Vinted
- [Vinted Go: Shipping service, trusted by millions of Vinted users](https://vintedgo.com/en?country=fr&region=europe) – länder, start 2022
- [Vinted Go: Track your parcel](https://vintedgo.com/en/tracking) – spårningsformulär, webbplatsens språk, statusar, meddelande när inget hittas
- [Vinted: Comment suivre un colis ?](https://www.vinted.fr/help/100) – nummer i konversationen, 48 timmar, 25 arbetsdagar, levererat men inte mottaget
- [Vinted: Envoi avec Vinted Go](https://www.vinted.fr/help/1110) – rutter, Uber Direct-hemleverans, tillgänglighet
- [Vinted: Récupérer un colis](https://www.vinted.fr/help/1601) – outhämtat paket, beställning avbryts och återbetalas
- [Vinted: Comment utiliser les consignes Vinted Go ?](https://www.vinted.fr/help/1109) – telefonsupport för skåp, 2 och 14 dagar
- [Vinted: Hulp met een Vinted Go locker](https://www.vinted.nl/help/1109) – knappen "?" i Nederländerna
- [Vinted: Ayuda en las taquillas de Vinted Go](https://www.vinted.es/help/1109) – telefonsupport för skåp i Spanien
- [Vinted: Envio Vinted Go](https://www.vinted.pt/help/1110) – livechatt vid skåp i Portugal, 7.00–22.00
- [Vinted: Le colis n'est pas arrivé](https://www.vinted.fr/help/657) – paketet inte på utlämningsstället, Vinted kontaktar transportören
- [Vinted: Comment repérer et signaler les tentatives d'hameçonnage et d'escroquerie ?](https://www.vinted.fr/help/628) – nätfiske via SMS, phishing@vinted.com
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vad Peek läser från Vinted Go, sexmånadersgräns
:::
