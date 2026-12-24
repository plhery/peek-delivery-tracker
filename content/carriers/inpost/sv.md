---
title: Spåra InPost: nummer, statusar och paketbox
description: Spåra ett InPost-paket i Storbritannien, Polen, Italien eller Portugal: JD/JJD/8YDR- och 24-siffriga nummer, Yodel by InPost, 3–5 dagars hämttid och support.
slug: inpost-spara-paket
published: 2026-10-11
updated: 2026-12-25
---

Spåra ett paket med InPost (eller Yodel by InPost) i Storbritannien, Polen, Italien eller Portugal genom att klistra in ditt spårningsnummer (`JD`/`JJD` + 16 siffror, `8YDR` + 9 siffror, 24 siffror eller 8 siffror) i rutan ovan eller på din lokala InPost-sida som [inpost.co.uk/tracking](https://inpost.co.uk/tracking). Få spårningsnumret från butiken eller säljaren — din hämtningskod till boxen (9 siffror i Storbritannien, 6-siffrig PIN i Portugal) öppnar bara boxen när paketet kommit fram (du har 3 dagar på dig att hämta i Storbritannien och cirka 3 i Italien).

## InPost spårningsnummer: format och var du hittar det

InPost Italien säger att numret finns i butikens ordermejl och i InPosts hämtningsmejl; InPost Portugal säger att du ska fråga avsändaren. Inget mejl? Se [hur du hittar ett spårningsnummer](guide:find-tracking-number).

| Nummer (påhittat) | Vad det är |
| --- | --- |
| `JD0000000000000000` | JD och 16 siffror: Storbritannien. |
| `JJD0000000000000000` | JJD och 16 siffror: Storbritannien. |
| `8YDR000000000` | 8YDR och 9 siffror: Storbritannien. |
| `00XXX0000000A000` | Två siffror, tre bokstäver, sju siffror, `A` och tre siffror: ett Yodel-etikettnummer, Storbritannien. |
| `012345678901234567890123` | 24 siffror: Polen och Italien. [bpost](carrier:bpost) och [Ciblex](carrier:ciblex) använder det också. |
| `12345678` | 8 siffror, som exemplet på inpost.pt:s spårningssida. Passar också [Mondial Relay](carrier:mondial-relay). |

InPost UK säger att deras nummer vanligtvis börjar med JD, JJD eller 8. JJD eller JD följt av 18 siffror är ett DHL-nummer. Hämtningskoden, PIN-koden, QR-koden och Polens "kod nadania" (i Allegro Lokalnies regler en 9-siffrig kod som InPost ger en säljare för att skicka ett paket utan att skriva ut etikett) fungerar inte för spårning. Om butikens mejl nämner en annan transportör [kan numret tillhöra den](guide:tracking-number-formats).

## InPosts spårningssteg: vad varje uppdatering betyder

InPost UK:s blogg från juli 2024 listar webbplatsens rubriker i ordning; de kan ha ändrats sedan dess.

| Vad InPost UK skriver | Vad det betyder för dig |
| --- | --- |
| `Sit tight, your parcel’s loading` | Packat av avsändaren; InPost har det inte än. |
| `We’re on it` | Inlämnat av avsändaren, väntar på att InPost ska hämta det. |
| `It’s on the road` | I InPosts nätverk. Kan upprepas. |
| `Not long now` | På din lokala utlämningscentral. |
| `It’s getting close` | InPost försöker leverera det i dag. |
| `Delivery day, yay!` | I paketboxen eller butiken: hämta det inom 3 dagar. |
| `Tick tock...` | En dag kvar att hämta det. |
| `Uh oh` | På väg tillbaka till avsändaren: inte hämtat, eller så kunde InPost inte få fram det till ombudet. |
| `It's back` | Tillbaka hos avsändaren. |

`Delivery day, yay!` betyder att paketet redan väntar och att dina 3 dagar har börjat, inte att en chaufför är på väg.

På engelska kallar InPosts spårningstjänst (den som Peek läser) andra steg `Sent through Parcel Locker/Parcel Point` (inlämnat av avsändaren i en paketbox eller hos ett ombud), `Collected by the Courier` (hämtat av InPosts kurir, inte av dig), `Handed over for delivery` (ute för leverans, till din dörr eller en box), `Failed delivery attempt` (kuriren kunde inte leverera det) och `Acceptance refusal` (vägrat).

## Hämtning i InPost-box: koder, tidsgränser och missade leveranser

**Din kod.** InPost UK mejlar dig en 9-siffrig hämtningskod, skickar den via sms till telefonnumret du gav butiken och visar den i InPost-appen. Vid boxen skannar du QR-koden eller knappar in ditt telefonnummer utan första 0:an och sedan koden. I Italien och Portugal innehåller aviseringen en hämtningskod eller PIN samt en QR-kod. Ingen kod? InPost UK:s app visar den under Tracking → Receiving, och Remote Opening öppnar boxen utan kod; i Italien fungerar appens "Apri a distanza" inom ungefär 70 meter från boxen.

| Var | Tid att hämta |
| --- | --- |
| Brittisk box eller butik | 3 dagar, med en påminnelse 24 timmar före slutet. Ingen förlängning. |
| Polen | Kontrollera appen InPost Mobile eller InPosts polska sida. InPosts kontovillkor listar förlängning av Paczkomat-hämtning bland tjänsterna. |
| Italien | Vanligtvis cirka 3 dagar; datumet står i InPosts mejl. Förlängs sällan. |
| Portugal | 5 kalenderdagar för inrikespaket, även om InPosts sidor också säger 8. |

Sedan går det tillbaka till avsändaren; InPost Italien tar inget betalt av dig för det, och i Storbritannien kommer en eventuell återbetalning från butiken. Hinner du inte? InPost UK och Italien föreslår att du delar din kod med någon som kan.

**Boxen full eller ur funktion.** InPost UK kan skicka paketet till en närliggande InPost Locker eller Shop och meddela dig var; InPost Portugal mejlar och sms:ar dig och ber dig vänta tills punkten öppnar igen eller välja en annan, och kan välja en nära ditt hem om du inte svarar. InPosts spårningstjänst kan visa `Stored Parcel - Temporary Parcel Locker`: paketet väntar i en närliggande box med samma kod och flyttas vidare till den du valde om det inte hämtas där i tid (`The storage period has expired`).

**Hemleverans i Storbritannien** går måndag till lördag kl. 7–21, med ett 2-timmarsintervall i appen så snart chauffören gett sig av. För att skicka ett berättigat paket till en box i stället trycker du på "Manage my parcel" och sedan "Deliver to Locker" i InPost-appen. Missade du den? Kontrollera först i spårningen efter en granne eller din säkra plats; annars lämnar InPost det i en närliggande InPost Locker om det finns en, eller försöker igen nästa arbetsdag.

**Ändra utlämningsställe utanför Storbritannien.** I Polen listar InPosts kontovillkor ändringar och omdirigeringar bland appens tjänster. InPost Portugal kan inte ändra platsen när paketet väl är i nätverket, även om spårningen eller appen InPost Iberia kan erbjuda det beroende på status. InPost Italiens FAQ pekar på en länk i deras mejl för att skicka en hemleverans till en box eller InPost Point, medan ett annat svar där säger att det inte går.

## InPost-spårningen uppdateras inte, paketet är försenat eller försvunnet

**Storbritannien.** Internationella paket kan ta upp till en vecka att nå InPost, och spårningen kan stå stilla tills dess. Ingen uppdatering på 72 timmar efter att InPost tog emot det? Kontakta Customer Care. Återbetalningar hanteras av återförsäljaren eller marknadsplatsen, enligt InPost. Se [varför spårningen slutar uppdateras](guide:tracking-not-updating).

**Polen.** UKE, den polska tillsynsmyndigheten, anger dessa allmänna regler för varje postoperatör, och InPost finns i dess register över postoperatörer. Avsändaren kan reklamera (reklamacja), och det kan du också när paketet nått dig eller avsändaren överlåter kravet. Reklamera inom 12 månader från inlämning och inom 7 dagar för dold skada; anmäl synlig skada när du tar emot paketet. Operatören svarar inom 30 dagar, annars räknas reklamationen som godkänd.

**Italien och Portugal.** InPost Italien tar emot ärenden om försvunna eller försenade paket per telefon och hänvisar dig till butiken vid skadat innehåll; villkoren anger AGCOM, Italiens kommunikationstillsynsmyndighet, för tvister. InPost Portugal tar emot en reklamation för försening när ett paket tar mer än 5 dagar från meddelandet om att det skickats, och en förlustreklamation efter 30 dagar.

## InPosts kundservice och telefonnummer

Enligt uppgifter den 24 december 2026:

- **Storbritannien:** 0330 335 0950 till ditt näts lokaltaxa, måndag till fredag 7–22, helger 8–20, eller "Leave a message" på [InPosts hjälpsida](https://inpost.co.uk/yodel-help).
- **Polen:** ett kontaktformulär, en AI-chattassistent i appen InPost Mobile, +48 722 444 000 eller +48 746 600 000, eller brev till InPost sp. z o.o., ul. Pana Tadeusza 4, 30-727 Kraków.
- **Italien:** +39 0238582894, måndag till lördag 8.00–20.00, eller [inpost.it/contatti-e-assistenza](https://inpost.it/contatti-e-assistenza).
- **Spanien och Portugal:** i Spanien 900 900 137 (gratis, bara från Spanien) eller +34 938 16 62 34 från alla länder, måndag till fredag 8.30–20.30 och lördag 9.00–13.00; i Portugal 211 245 624, vardagar 9.00–18.00.

## Spåra ett InPost-paket med Peek

[Peek](/) känner genast igen `8YDR`-nummer. För 24-siffriga nummer, `JJD`-, `JD`- och Yodel-etikettnummer frågar den InPost om den känner till dem (för 24 siffror även Austrian Post, med bpost först när de börjar med 3232 eller 3299, och Ciblex bara när ingen av dem känner till numret). Andra format, inklusive 8 siffror, läses inte som InPosts även om du väljer InPost manuellt; då frågas bara universella spårningstjänster. Länkar från inpost.pl:s spårningssida kan klistras in, och en länk från inpost.co.uk bara när den innehåller ett `8YDR`-nummer; länkar från inpost.it och inpost.pt läses inte, och enbart numret räcker.

I Spanien följer Peek InPost under posten [Mondial Relay](carrier:mondial-relay) (sök "InPost Spain") och läser `FV`-nummer (FV och 8 siffror) på inpost.es. För ett 8-, 10- eller 12-siffrigt spanskt nummer trycker du på "Change" och väljer Mondial Relay; Peek söker då på Mondial Relays franska webbplats, vilket inte är bekräftat att hitta InPost Spains paket.

Den läser InPosts tjänst på inposteasy.com; när den tjänsten bara känner till ett brittiskt nummer från när det skapades, eller inte alls, frågar Peek också InPost UK:s egen spårare på inpost.co.uk. Du ser status, de 20 senaste skanningarna med varje stad eller nav och land på en karta, leveranstiden och mottagarlandet; InPost ger inget beräknat datum. För ett 24-siffrigt paket som väntar i en Paczkomat eller hos ett ombud visas ställets namn och adress så snart InPosts polska spårning bekräftar dem, aldrig din kod. Peek frågar InPosts tjänst om dess engelska formuleringar, och ett paket som väntar hos ett italienskt ombud visar eventuellt inte "Ready for pickup". Skanningar utan tidszon utelämnas. Peek sparar inte mottagarens telefonnummer; mottagarens namn och adress och namnet som kvitterade leveransen, när InPost anger dem, visas bara för dig, inte för dem du delar länken med.

Peek följer inte ett InPost-paket vidare till en annan transportör. Medan du har paketet öppet, eller på leveransdagen med aviseringar påslagna, kontrollerar den upp till var 10:e minut, eller varannan minut (var 5:e minut när den måste öppna InPost UK:s spårare i en webbläsare) från kl. 6.00 lokal tid på den dag InPost skannar paketet ute för leverans, så länge InPosts egen spårare svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen), och kan avisera dig vid varje ändring. På leveransdagen kontrollerar Peek mer sällan efter några timmar utan nyheter. När en annan transportör tar över leveransen, som InPost gör för vissa paket från utlandet, följer Peek tempot hos den transportör som levererar paketet. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans.

## Frågor om InPost-spårning

### Är InPost samma sak som Yodel?

Ja i Storbritannien: InPost UK köpte Yodel i april 2025, och Yodel by InPost-paket spåras via InPosts webbplats och app. InPost startade i Polen (InPost sp. z o.o., Kraków), medan moderbolaget InPost S.A. är registrerat i Luxemburg.

### Hur ser ett InPost-spårningsnummer ut?

I Storbritannien börjar InPost-nummer oftast med `JD` eller `JJD` (följt av 16 siffror), `8YDR` (plus 9 siffror) eller följer ett Yodel-etikettformat. I Polen och Italien är de 24 siffror, och i Portugal 8 siffror — inget av dessa är din hämtningskod eller PIN till boxen.

### Var finns min InPost-hämtningskod eller 6-siffriga PIN?

InPost UK mejlar och sms:ar en 9-siffrig hämtningskod (finns även under Tracking → Receiving i InPost-appen, som också stödjer Remote Opening). InPost Portugal skickar en 6-siffrig PIN och QR-kod via mejl eller sms; i Italien kontrollerar du InPosts hämtningsmejl (appens "Apri a distanza" öppnar boxen inom cirka 70 meter), och i Polen kontrollerar du appen InPost Mobile.

### Hur lång tid tar InPost på sig att leverera och hur länge ligger paket i boxen?

InPost UK uppger för avsändare att leveransen tar upp till 3 arbetsdagar till box eller butik och 4 till en hemadress. Brittiska boxar och butiker behåller paketet i 3 dagar när `Delivery day, yay!` visas (ingen förlängning), Italien vanligtvis cirka 3 dagar och Portugal 5 kalenderdagar för inrikespaket (vissa sidor säger 8), innan det går tillbaka till avsändaren.

### Hur kontaktar jag InPosts kundservice?

Storbritannien: `0330 335 0950` (mån–fre 7–22, helger 8–20) eller "Leave a message" på [inpost.co.uk/yodel-help](https://inpost.co.uk/yodel-help). Polen: `+48 722 444 000` / `+48 746 600 000` eller AI-chatt i InPost Mobile. Italien: `+39 0238582894` (mån–lör 8.00–20.00) eller [inpost.it/contatti-e-assistenza](https://inpost.it/contatti-e-assistenza). Portugal: `211 245 624` (vardagar 9.00–18.00). I Storbritannien säger InPost att återbetalningar hanteras av återförsäljaren eller marknadsplatsen.

:::sources
- [InPost UK: Tracking a parcel page](https://inpost.co.uk/tracking) – 72 timmar, internationella paket, koder, Tracking → Receiving, Remote Opening, leveranstider (läst 9 november 2026)
- [InPost UK: Yodel by InPost help](https://inpost.co.uk/yodel-help) – Yodel, nummer, hämtning, full box, Deliver to Locker, leverans, nästa arbetsdag, återbetalningar, telefon (läst 9 november 2026)
- [InPost UK: Track to the Future](https://inpost.co.uk/blog/tracking-explained) – webbplatsuppdateringar och deras stavning (läst 9 november 2026)
- [InPost: Who we are](https://inpost.eu/who-we-are) – Polen, Luxemburg
- [InPost: Home](https://inpost.eu/) – länder
- [InPost: Regulamin Konta InPost](https://terms.inpost-group.com/pl/regulamin) – InPost Mobile, förlängning av Paczkomat-hämtning, ändringar och omdirigeringar, polskt kontaktformulär, AI-chatt, telefoner, adress, AGCOM (läst 9 november 2026)
- [UKE: Rejestr operatorów pocztowych, InPost Sp. z o.o.](https://bip.uke.gov.pl/rop/rejestr-operatorow-pocztowych/?p=2&page=1&rejestr=B-00562) – registrerad postoperatör, Kraków
- [UKE: Reklamacje usług pocztowych](https://cik.uke.gov.pl/uslugi-pocztowe/dochodzenie-roszczen/reklamacje/) – polska reklamationer: vem som lämnar in, 12 månader, 30 dagars svarstid, godkänd vid uteblivet svar
- [UKE: Reklamacje i odszkodowania](https://cik.uke.gov.pl/uslugi-pocztowe/pytania-i-odpowiedzi/reklamacje-i-odszkodowania-faq/2.html) – synlig skada vid leverans, 7 dagar för dold skada
- [Allegro: Regulamin Allegro, Załącznik 16A](https://policies.allegro.com/doc/f86a1a793dc4f5bc4b695b0ff0d54d974badab4169f5aaaddad89585c2c90690) – kod nadania på Allegro Lokalnie
- [InPost Italia: Contatti e assistenza](https://inpost.it/contatti-e-assistenza) – nummer, PIN, koder, Apri a distanza, omdirigeringslänk, telefon, problem (läst 9 november 2026)
- [InPost Italia: Giacenza](https://inpost.it/news-giacenza-come-funziona-con-inpost) – cirka 3 dagar, gratis retur (läst 9 november 2026)
- [InPost Italia: Pacco InPost, tempi di ritiro](https://inpost.it/news-ritiro-pacco-inpost-quanto-tempo-hai-disposizione-e-cosa-fare-se-il-termine-scade) – sällsynta förlängningar
- [InPost Portugal: Rastrear Encomenda](https://www.inpost.pt/seguimento-do-envio) – 8 tecken
- [InPost Portugal: Como recolher uma encomenda](https://www.inpost.pt/recebe-a-tua-encomenda/como-recolher) – PIN, id, 5 eller 8 dagar
- [InPost Portugal: Fala connosco](https://www.inpost.pt/fala-connosco) – avsändare, 5 dagar, utlämningsställe ur funktion, byte av ställe, reklamationer, telefon och tider (läst 9 november 2026)
- [InPost Easy: Parcel form](https://inposteasy.com/en) – tjänsten Peek läser
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vad Peek visar, 24-siffriga polska nummer, InPosts engelska formuleringar, tillfällig box, överlämningar
:::
