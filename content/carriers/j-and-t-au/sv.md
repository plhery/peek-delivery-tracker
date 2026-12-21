---
title: J&T Express Australia spårning: JTAU-nummer och statusar
description: Spåra ett J&T Express Australia-paket: hur ett JTAU-nummer ser ut, vad varje rad betyder och vad du gör vid försening eller utebliven leverans.
slug: jt-express-australia-spara-paket
published: 2026-12-04
updated: 2026-12-04
---

J&T Express Australia (J&T Express Australia Pty Ltd, Villawood NSW) är den australiska grenen av J&T Express, paketkoncernen bakom J&T i Sydostasien och Kina. Det levererar paket i Australien för e-handelsplattformar, varumärken och återförsäljare, inklusive beställningar från utlandet när de har passerat tullen. Om en butik skickade din beställning med J&T börjar spårningsnumret med `JTAU`: klistra in det i rutan ovan eller slå upp det på [J&T:s egen spårning](https://www.jtexpress.au/tracking). Butiken som skickade beställningen har numret, i sitt fraktmejl eller på din ordersida.

## J&T Express Australia-spårningsnummer: hur det ser ut

J&T kallar det spårningsnummer eller fraktsedelsnummer (waybill number). En australisk J&T-fraktsedel är `JTAU` följt av 12 siffror, totalt 16 tecken, och Peek känner inte till någon annan form för det. Med påhittade siffror:

| Nummer (påhittat) | Vad det är |
| --- | --- |
| `JTAU482910573649` | `JTAU` och 12 siffror: ett J&T Express Australia-paket. Peek anger J&T Express Australia direkt. |
| `JTAU48291057364` | En siffra för kort. Inte J&T Express Australias form, och Peek känner inte igen någon transportör: kontrollera om en siffra saknas. Om ingen transportör svarar för det säger peektracker.com "This starts like a J&T Express Australia tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." |
| `JTUK482910573649` | `JTUK` och 12 siffror: [J&T Express UK](carrier:j-and-t-uk), inte det australiska nätverket. |
| `JTDE482910573649` | `JTDE` och 12 siffror: [J&T Express Germany](carrier:j-and-t-de). |
| `JTE482910573649` | `JTE` och 12 siffror: [J&T Express Middle East](carrier:j-and-t-middle-east), i Saudiarabien, Förenade Arabemiraten och Kuwait. |
| `JT4829105736491` | `JT` och 13 siffror: J&T:s nätverk i Sydostasien och i Kina ([J&T Express China](carrier:j-and-t-cn)). |

J&T:s nätverk i andra länder har sina egna spårningssidor och egna nummer: bara `JTAU` hör till det australiska nätverket. Mellanslag, bindestreck och små bokstäver spelar ingen roll i Peek: `jtau 4829 1057 3649` läses likadant som första raden. Peeks katalog känner även till transportören som J&T Express (AU), J&T Express AU, J&T Australia och JT Express Australia.

**Var du hittar det.** I butikens fraktmejl, på ordersidan i butiken eller på marknadsplatsen, eller i något meddelande om leveransen. J&T får ditt namn, din adress och dina kontaktuppgifter från avsändaren eller marknadsplatsen där du beställde, så om du inte hittar numret, fråga butiken eller se [hur du hittar ett spårningsnummer](guide:find-tracking-number).

**Sökning.** J&T:s spårning säger `No tracking records yet` för ett nummer den inte känner till. Om Peek fortsätter visa "Waiting for J&T Express Australia", kontrollera alla 16 tecken mot butikens mejl och fråga sedan butiken.

## J&T Express Australia-spårningsstatusar förklarade

J&T:s spårning ger varje skanning som ett klockslag och en mening, utan depå eller ort. Peek frågar efter meningarna på engelska. Det här är de som Peeks kod har sett på riktiga J&T Express Australia-paket, i den ordning ett paket möter dem:

| J&T:s status | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `The parcel has been picked up from customs clearance.` | Ett paket från utlandet har passerat tullen och J&T har hämtat det hos tullombudet. J&T:s första skanning på ett importerat paket. | "Received by carrier" |
| `The parcel has been successfully picked up and is being prepared for transportation.` | J&T har paketet och förbereder det för vidare transport. | "Received by carrier" |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Det har nått ett J&T-center, redo för nästa sträcka. | "In transit" |
| `The parcel is dispatched from the transit center to the next destination` | Det har lämnat ett J&T-center på väg till nästa stopp. | "In transit" |
| `Your parcel is out for delivery.` | Det är på väg till dig för leverans. | "Out for delivery" |
| `The building was closed when we arrived. We'll try again.` | Budet fann byggnaden stängd, och J&T försöker igen. | "Delivery attempted" |
| `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` | Leveransen misslyckades eftersom adressen verkar felaktig, och J&T ber om en rättad adress. | "Delivery attempted" |
| `Your parcel has been delivered.` | Levererat. | "Delivered" |

`The parcel has been picked up from customs clearance.` låter som att tullen håller paketet, men betyder tvärtom: tullen är klar och J&T har paketet. Mer om paket från utlandet i [tull](guide:customs).

En mening som inte finns i tabellen följer de regler Peek använder för varje transportör; en som Peek inte känner igen visas som J&T skrev den och räknas som "In transit", om inte paketet redan är ute för leverans eller längre fram: då stannar statusen kvar som den var.

På J&T:s spårning slutar vissa meningar med J&T:s kundtjänstnummer eller en uppmaning att ringa det. Peek utelämnar det. Det tar också bort allt inom hakparenteser, telefonnummer samt namn på bud, förare och avsändare. Den som lade till paketet ser vem som skrev på, tog emot eller hämtade det; en delad länk visar leveransen som "Delivered", utan namnet. Eftersom skanningarna inte nämner någon plats kan varken J&T:s spårning eller Peek tala om vilken delstat eller depå paketet finns i.

## J&T Express Australia-leverans och leveransbevis

J&T rekryterar leveranspartners över hela Australien, företag som sköter dess sista milen-leveranser och upphämtningar. På de riktiga paketen bakom Peeks kod tar J&T:s bud ut paketet för leverans och levererar det sedan eller rapporterar varför leveransen misslyckades. Peeks kod visar ingen överlämning till någon annan transportör: J&T:s spårning följer paketet fram till din dörr.

**Paket från utländska linjer.** Linjer som fraktar paket från utlandet kan lämna över dem till J&T i Australien. [Yanwen](carrier:yanwen), ett kinesiskt logistikföretag, lämnar över sina paket i partier i ankomsthamnen, och Yanwens egen spårning bär sedan J&T:s meningar, vissa med J&T:s kundtjänstnummer efteråt. Om din beställning kom med ett Yanwen-nummer, fortsätt följa det numret: Peek visar J&T:s skanningar i historiken, utan det numret, och visar J&T:s upphämtning som "In transit", eftersom Yanwen haft paketet långt tidigare.

**Ute för leverans.** `Your parcel is out for delivery.` betyder att paketet är ute på utkörning. J&T:s spårning ger inget leveransfönster eller förväntad dag, så Peek kan inte heller visa något.

**Byggnaden stängd.** `The building was closed when we arrived. We'll try again.` betyder att J&T kommer tillbaka en annan gång. Där Peeks kod såg den på ett riktigt paket kom den direkt efter att paketet gick ut för leverans, och paketet lämnade sedan transitcentret igen. Om byggnaden ofta är stängd dagtid, fråga butiken om du kan använda en annan leveransadress.

**Adressproblem.** Efter `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.`, kontrollera adressen på din beställning. Saknas något, som ett lägenhetsnummer eller postnumret, säg till butiken direkt: den bokade leveransen med adressen du uppgav. Se [hur du ändrar en leveransadress](guide:change-delivery-address) och [missade leveranser](guide:missed-delivery).

**Försök, säkra platser och ombud.** J&T anger inte på sin webbplats hur många gånger det försöker, om det lämnar paket på en säker plats eller hur länge det behåller ett paket som inte kunde levereras. Bland de J&T Express Australia-rader Peeks kod känner till skickar ingen ett paket till ombud eller paketskåp. Fråga butiken eller titta i dina leveransmeddelanden.

**Leveransbevis.** J&T:s integritetsmeddelande beskriver vad som händer vid din dörr:

- Föraren registrerar varje leverans eller leveransförsök i J&T:s app. Posten kan innehålla foton på paketet där det lämnades, datum och tid, platsen för förarens enhet, en signatur där det behövs samt leveransanteckningar.
- J&T säger åt sina förare att fotografera paketet där de lämnar det och att i möjligaste mån hålla människor, registreringsskyltar och insidan av bostäder utanför bild.
- Du får leveransbeviset som en länk via sms eller annan elektronisk avisering. Vem som helst med länken kan öppna den, och den namnger inte föraren.
- Om du inte vill att ett foto ska tas säger J&T att du ska lämna leveransinstruktioner via dess integritetskontakt, dataprotection@jtexpress.au.

## J&T-paket rör sig inte, saknas eller levererat men inte mottaget

Butiken valde J&T, så vid en nätbeställning är butiken din första kontakt.

**Inga nya skanningar.** Ett paket som visar "Received by carrier" eller "In transit" utan någon ny rad på fyra dagar får en markering i Peek med dagen för sin senaste rad ("No tracking update since Mon 12 Oct") och en länk "Get help from J&T Express Australia". Om inget händer efter det, fråga butiken eller J&T:s kundtjänst (nedan), med ditt spårningsnummer. Mer om [spårning som inte uppdateras](guide:tracking-not-updating).

**Ingen spårning ännu.** Ett nummer som J&T:s spårning inte känner till ännu visas som "Waiting for J&T Express Australia". Butiker skapar ofta numret innan de lämnar över paketet. Om J&T fortfarande inte känner till numret två dagar senare och inget annat har svarat för det, meddelar Peek detta och tillägger att det kan dröja flera dagar innan ett paket från utlandet dyker upp. På ett Peek-konto kontrolleras numret därefter på nytt bara 3 och 7 dagar efter att det lades till, och efter 14 dagar kontrolleras det inte längre, såvida inte paketet uppdateras manuellt eller dess länk öppnas. Kontrollera numret med butiken och fråga om paketet verkligen skickats.

**Levererat men inte där.** Öppna leveransbevislänken i J&T:s sms och kontrollera platsen som fotot visar, därefter runt din dörr, med hushållet och med grannar. Fortfarande borta? Meddela butiken och J&T med ditt spårningsnummer: J&T:s integritetsmeddelande säger att det använder dessa uppgifter för att utreda saknade, skadade och fellevererade paket. Be butiken om återbetalning eller ett nytt paket. Se även [levererat men inte mottaget](guide:delivered-not-received).

**Förlorat eller skadat.** J&T:s webbplats anger ingen reklamationsprocess för mottagare. Butiken eller marknadsplatsen får leveransbeviset också, så be dem om återbetalning eller ersättning med ditt spårningsnummer. Se [förlorade paket](guide:lost-parcel) och [skadade paket](guide:damaged-parcel).

## J&T Express Australia kundtjänst och kontakt

Enligt [J&T:s kontaktsida](https://www.jtexpress.au/contact):

- **Telefon:** 13 18 18, öppettider 08:00 till 20:00. Sidan nämner inga veckodagar.
- **E-post:** service@jtexpress.au.

Sidans andra adresser är för företag (business@jtexpress.au) och blivande leveranspartners (partner@jtexpress.au). J&T:s integritetsmeddelande säger att dess callcenter och kundtjänstleverantörer ligger i Malaysia och Filippinerna.

Vid en nätbeställning, säg till butiken också: den bokade leveransen hos J&T. För en marknadsplatsbeställning, använd hjälpen på ordersidan. På ett paket som slutat röra sig öppnar Peeks länk "Get help from J&T Express Australia" J&T:s kontaktsida.

J&T kan sms:a dig en leveransbevislänk efter en leverans, så ett sms om ett J&T-paket är inte nödvändigtvis falskt. Om ett ber dig betala eller uppge dina uppgifter, kontrollera det mot [bluff-sms om leveranser](guide:delivery-scam-texts) innan du trycker på något.

## Spåra J&T Express Australia-paket med Peek

[Peek](/) anger J&T Express Australia direkt från ett `JTAU`-nummer ("Detected carrier"), skrivet med eller utan mellanslag, stora eller små bokstäver, och frågar J&T:s egen spårning med enbart numret: inget postnummer eller konto. En www.jtexpress.au/tracking-länk med `?q=` och numret fungerar också; med en annan typ av nummer i läser Peek det numret som om du hade klistrat in det ensamt. Om det du har inte är ett `JTAU`-nummer, klistra in det ändå: Peek följer mer än 5 500 transportörer. Ett `JT`-nummer med 13 siffror passar J&T:s nätverk i Sydostasien och i Kina: Peek frågar J&T Express China och spårningstjänster ("Checking tracking services…"). Att välja J&T Express Australia med "Change" för en annan form hjälper inte: Peek säger att det "doesn’t issue numbers like this one".

Peek visar statusen, varje skanning vid exakt tidpunkt och leveranstiden. J&T ger varje skanning som ett exakt ögonblick, så Peek visar det i din enhets tidszon; på peektracker.com och i iPhone- och Android-apparna avslutas historiken med "Times are in your time zone:" och dess namn. Skanningar kommer på J&T:s engelska. J&T ger ingen plats, förväntad leveransdag eller vikt, så Peek visar ingen karta. Peek visar inte J&T:s leveransbevis heller: öppna länken i J&T:s sms för fotot. J&T:s spårning kan också visa kontorsuppgifter; Peek utelämnar dem. Vid en mycket lång historik behåller det de 100 senaste skanningarna. "Open the J&T Express Australia website", på paketets sida, öppnar ditt nummer i J&T:s spårning.

Tills J&T skannar paketet fortsätter Peek att fråga och visar "Waiting for J&T Express Australia" (eller, om J&T fortfarande inte känner till numret två dagar senare, en uppmaning att kontrollera det). När J&T:s spårning inte kan nås eller inte känner till numret frågar Peek spårningstjänster och visar deras historik, med deras egna ord.

Medan paketet är öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 10:e minut och var 2:a från kl. 06.00 lokal tid den dag J&T skannar det som ute för leverans, medan J&T svarar (enbart via spårningstjänster: varje timme, var 3:e timme efter en tyst dag, upp till var 15:e minut den dagen); annars varje timme. Efter två tysta dagar (12 timmar vid "Received by carrier"), varje timme, och var 6:e timme efter sju dagar vid "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Aviseringar: "Every scan", "Important steps" eller "Delivery only". Peek kan inte kontakta J&T eller butiken, ändra adressen eller boka om leveransen.

## Frågor om J&T Express Australia-spårning

### Är J&T Express Australia seriöst?

Ja. Australian Business Register listar J&T EXPRESS AUSTRALIA PTY LTD som ett australiskt privat bolag med ett ABN (18 698 743 609) aktivt sedan 4 juni 2026 och huvudsaklig verksamhetsort i New South Wales; dess integritetsmeddelande anger säte i Villawood NSW. Det ingår i J&T Express, en paketkoncern noterad i Hongkong (01519.HK) som startade i Indonesien 2015. Dess spårningsnummer börjar med `JTAU`, och varje mening i statustabellen ovan har lästs på riktiga J&T Express Australia-paket.

### Vad betyder "picked up from customs clearance" i J&T-spårningen?

Tullen är klar. Paketet kom från utlandet, passerade tullen och J&T hämtade det hos tullombudet för att leverera det. Det är J&T:s första skanning på ett importerat paket, och Peek visar det som "Received by carrier", inte som en tullspärr.

### Varför hittas inte mitt J&T-spårningsnummer?

Kontrollera att det börjar med `JTAU` och har 12 siffror efteråt: nummer från J&T:s andra nätverk, som `JTUK` i Storbritannien, är inte australiska. Om numret stämmer har J&T kanske inte paketet än: spårningen säger `No tracking records yet` och Peek visar "Waiting for J&T Express Australia". Om J&T fortfarande inte känner till numret två dagar senare och inget annat har svarat för det ber Peek dig kontrollera det, välja en annan transportör eller radera paketet. Om J&T fortfarande saknar uppgifter efter flera dagar, fråga butiken.

### Hur kontaktar jag J&T Express Australia?

Ring 13 18 18 (öppettider 08:00 till 20:00) eller mejla service@jtexpress.au, enligt kontaktsidan. Vid en nätbeställning, säg till butiken också: den bokade leveransen.

### Tar J&T Express Australia foto vid leverans?

Ja. Integritetsmeddelandet säger att förare fotograferar paketet och var de lämnade det, och att du får leveransbeviset som en länk via sms eller annan elektronisk avisering.

:::sources
- [J&T Express Australia: Track & Trace](https://www.jtexpress.au/tracking) – spårning, spårnings- eller fraktsedelsnummer, `No tracking records yet`
- [J&T Express Australia: Contact Us](https://www.jtexpress.au/contact) – telefon 13 18 18, öppettider, adresserna service, business och partner; e-handelsplattformar, varumärken och återförsäljare
- [J&T Express Australia: Delivery Partners](https://www.jtexpress.au/career) – leveranspartners över hela Australien för sista milen-leverans och upphämtning
- [J&T Express Australia: About Us](https://www.jtexpress.au/about) – J&T Express-koncernen, 01519.HK, grundat i Indonesien 2015, Sydostasien och Kina
- [J&T Express Australia: Privacy Notice](https://www.jtexpress.au/privacy-policy) – företagsnamn och säte; mottagaruppgifter från avsändare och marknadsplatser; leveransbevis, foton och sms-länk; instruktioner mot foto och integritetskontakt; utredningar; leveransbevis till avsändare; supportleverantörer i Malaysia och Filippinerna
- [Universal Parcel Scraper: J&T Express Australia](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – namn, JTAU-formen, spårningslänkar, spårningens meningar lästa på riktiga paket och deras steg, tullhämtning, misslyckade leveranser, engelska meningar, exakta skanningstider, ingen plats, förväntad dag, vikt eller leveransbevis, kundtjänstrader, text inom hakparenteser, namn efter roll och telefonnummer utelämnade, vem som signerade behållet, kontorsuppgifter, 100 senaste skanningar, hjälpsida
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – andra J&T-nätverks former, ingen överlämning till annan transportör, spårningstjänster som reserv, Yanwens partiöverlämning till J&T och de J&T-skanningar dess spårning förmedlar
- [ABN Lookup: J&T Express Australia Pty Ltd](https://abr.business.gov.au/ABN/View?abn=18698743609) – aktivt ABN sedan 4 juni 2026, australiskt privat bolag, huvudsaklig verksamhetsort i NSW
:::
