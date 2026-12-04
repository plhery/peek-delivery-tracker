---
title: GEODIS Poland spårning: PL-nummer, statusar och leverans
description: Spåra en försändelse med GEODIS Poland (tidigare PEKAES) i Strefa Klienta: PL + 16 siffror, statusar, palleveranstider, reklamation och +48 22 460 26 26.
slug: geodis-polen-spara-paket
published: 2026-12-02
updated: 2026-12-02
---

GEODIS Poland (GEODIS Road Network med säte i Błonie, tidigare PEKAES tills GEODIS förvärvade bolaget 2021) är det polska pall- och paketnätverket inom SNCF-ägda GEODIS, som anger 24 till 48 timmar inom Polen som standard (pallar till privatadresser levereras måndag till fredag, 8:00 till 16:00). Vad du bör göra beror på vad avsändaren har gett dig:

- **Ett nummer med PL och 16 siffror, eller en länk till Strefa Klienta:** en försändelse med GEODIS Poland, paket eller pall. Klistra in numret eller länken i rutan ovan, eller sök på numret i GEODIS Polands egen spårning, [Strefa Klienta](https://strefaklienta.pekaes.geodis.pl/en/).
- **Ett annat GEODIS-nummer:** Peek läser en annan GEODIS-spårning, nämligen GEODIS France vars nummer börjar med 1G (nedan). Sökningen på geodis.com hittar flyg-, sjö- och last-mile-försändelser och hänvisar vägtransporter till Strefa Klienta.
- **Inget nummer:** det lämnas av butiken eller avsändaren, oftast i orderbekräftelsen eller leveransmejlet.

## GEODIS Poland spårningsnummer: format och var du hittar det

GEODIS arbetar enbart mot företag, så numret finns hos den som skickade varan med GEODIS, vanligtvis en butik eller tillverkare: saknar du det, fråga avsändaren. Hittar du det ändå inte? Se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

| Nummer (påhittat) | Vad det är |
| --- | --- |
| `PL4829105736491827` | PL och 16 siffror: ett försändelsenummer från GEODIS Poland, som spårningen kallar "Shipment No.". |
| `1G0000000000` | 1G och 10 versaler eller siffror: ett nummer från [GEODIS](carrier:geodis) i Frankrike, som spåras i GEODIS franska mottagarportal och inte på Strefa Klienta. |

På Strefa Klienta skriver du in numret i fältet "Enter Shipment No." och trycker på "Search". Om spårningen svarar `Shipment with such number does not exist` känner den inte igen numret: kontakta butiken eller avsändaren, precis som GEODIS rekommenderar när ett nummer inte fungerar. Ett svar på polska, `Proszę wprowadzić właściwy numer przesyłki.`, ber om ett giltigt försändelsenummer: kontrollera om du skrivit fel.

## Vad GEODIS Polands spårningsstatusar betyder

Strefa Klienta finns på polska och engelska. En sökning visar först en sammanfattning: status, leveransland, terminaler, datum, antal kollin samt leveransens postnummer och ort. Länken "Details" öppnar skanningarna, var och en med tidpunkt och terminalens ort. Den engelska sidans formuleringar i den ordning en försändelse normalt möter dem:

| Vad GEODIS anger | Vad det betyder för dig |
| --- | --- |
| `Received from the sender` | GEODIS har hämtat försändelsen hos avsändaren. |
| `Inbound Scan From Driver to Terminal` | En chaufför har lämnat in försändelsen på en terminal: uppsamlingsterminalen efter hämtning eller, efter `Outbound for Delivery`, utkörningsterminalen vid slutet av en runda. Om varken `Consignee Absent` eller `Failed delivery (SMS)` föregår den gjordes inget leveransförsök under den rundan: försändelsen väntar på nästa. |
| `Outbound Scan from (Collection) Terminal to Line-haul` | Den har lämnat den terminalen med lastbil på väg mot terminalen som täcker din adress. |
| `Inbound Scan from Line-haul to (Delivery) Terminal` | Den har anlänt till terminalen som ska leverera den. |
| `Awaiting Delivery` | Den väntar på den terminalen på en utkörningsrunda. |
| `Outbound for Delivery` | Den är ute på leveransbilen. |
| `Consignee Absent` | Chauffören hittade dig inte hemma. |
| `Failed delivery (SMS)` | Ett leveransförsök misslyckades, bekräftat via sms. |
| `Awaiting designation of new delivery date` | GEODIS väntar på att ett nytt leveransdatum ska fastställas. |
| `Awaiting Decision` | GEODIS väntar på instruktioner från avsändaren. |
| `Delivery Refusal` | Mottagaren har nekat försändelsen. |
| `Request for Return` | GEODIS har fått instruktion om retur: den är på väg tillbaka till avsändaren, men inte framme än. |
| `Delivered` | Levererad. `Delivered (SMS)` betyder detsamma, bekräftat via sms. |
| `Claim Received` | En reklamation har registrerats. Det är bara en notering; försändelsen rör sig inte. |

Några skanningar signalerar ett uppehåll: `Stopped at Hub` och `Stopped at Collection Terminal` (försändelsen hålls kvar på en sorteringscentral eller på den första terminalen), `Not Dispatched` (den missade sin planerade lastbil eller runda men finns kvar i nätverket) och `Failure`. En rad som börjar med `Pseudoscan` annullerar föregående leverans-, retur- och reklamationsskanningar. Den polska sidan visar samma steg på polska, till exempel `wydanie do dostawy` för ute för leverans och `doręczone` för levererad. Mer om stegen finns i [spårningsstatusar](guide:tracking-statuses).

## GEODIS-leverans i Polen: hemleverans, avisering och upphämtning

GEODIS allmänna villkor, gällande sedan 4 november 2024, styr hur leveranser går till. De binder uppdragsgivaren — det företag som bokade transporten (vanligtvis butiken) — och anger merparten av leveransreglerna för pallförsändelser (styckegods):

- **Missad leverans.** Om du inte är hemma lämnar chauffören besked om försöket. Efter ett andra misslyckat försök går försändelsen tillbaka till avsändaren; den returneras även om du nekar den eller om avsändaren angett fel adress. Se [missad leverans](guide:missed-delivery) och [returnerat till avsändaren](guide:returned-to-sender).
- **Pallar till privatadress.** GEODIS levererar dessa endast på vardagar, måndag till fredag, 8:00 till 16:00. Uppdragsgivaren måste ange ditt mobilnummer: GEODIS skickar leveransuppdateringar dit och bokar leveransen i förväg via telefon, sms eller e-post, och ringer senast den dag leverans är möjlig. Om GEODIS inte når dig inom två arbetsdagar kontaktas uppdragsgivaren och försändelsen skickas tillbaka till avsändaren.
- **Lossning.** Chauffören lossar en pall till privatadress i markplan, eller på närmaste säkra, hårdgjorda plats om lastbilen inte kan stanna säkert vid adressen. Inbärning ("wniesienie"), exakt klockslag och leverans före 10:00 eller 12:00 (endast vissa postnummer) är tilläggstjänster som uppdragsgivaren kan beställa.
- **Terminalhämtning.** När uppdragsgivaren ber att du hämtar försändelsen på en GEODIS-terminal ligger den kvar i 48 timmar, räknat i arbetsdagar från den instruktionen. Du hämtar måndag till fredag, 11:00 till 16:00; därefter returneras den till avsändaren.
- **Postförskott.** Du kan betala kontant, eller med kort, BLIK eller annan kontantfri metod som GEODIS godtar, upp till 10 000 PLN.
- **Kvittering.** Du signerar på chaufförens enhet eller på frakthandlingarna. Enligt GEODIS villkor får du inte kontrollera innehållet innan du skriver på, så syna emballaget och anteckna eventuella skador eller brister på handlingarna direkt.

## Försenad, skadad eller utebliven leverans från GEODIS Poland

**Inga uppdateringar.** Om skanningarna står stilla i flera dagar, se [spårning som inte uppdateras](guide:tracking-not-updating) och fråga butiken.

**Försenad.** Polens konsumentmyndighet UOKiK anger att säljaren måste leverera skyndsamt och inom 30 dagar från köpet om ni inte avtalat annat. Därefter kan du ge säljaren en extra tidsfrist, och om varorna ändå uteblir har du rätt att häva köpet.

**Skadade eller saknade varor.** Upprätta en skaderapport ("protokół szkody") tillsammans med chauffören vid leverans, på GEODIS blankett, undertecknad av er båda. Anmäl dolda skador eller saknat innehåll till GEODIS inom 7 dagar från mottagandet; den som reklamerar måste visa att skadan uppstod före leverans. Spara varorna för GEODIS besiktning och ta foton som visar datum och tid. GEODIS reklamationsblankett varnar för att en skaderapport i sig inte utgör en reklamation. Se [skadat paket](guide:damaged-parcel).

**Vem reklamerar.** Enligt GEODIS villkor lämnas reklamationer in av uppdragsgivaren eller någon som denne skriftligen gett fullmakt. De skickas skriftligen till reklamationsavdelningen i Błonie utan dröjsmål: inom 14 dagar från mottagandet vid skada eller brist, och inom 21 dagar från planerad leveransdag vid försening eller förlust. Som köpare vänder du dig till butiken: UOKiK klargör att säljaren ansvarar för paketet tills du tagit emot det, även när transportören orsakat skadan, så du reklamerar till säljaren som i sin tur reklamerar hos transportören.

## Kontakt och kundservice för GEODIS Poland

GEODIS kontaktvägar i Polen, avlästa 14 november 2026:

- **Kundservice (Dział Obsługi Klienta):** +48 22 460 26 26, enligt den polska sidan för Strefa Klienta. Inga öppettider anges.
- **Reklamationer per post:** Dział Reklamacji, ul. Spedycyjna 1, 05-870 Błonie. Blanketter för reklamation och skaderapport finns på Strefa Klienta.
- **Kontor och terminaler:** [GEODIS polska kontaktsida](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) listar 42 platser i Polen med adresser, däribland filialer för GEODIS Road Network.
- **Webbformulär:** formuläret på geodis.com gäller offerter och kräver företagsnamn: det är avsett för företag.

## Spåra ett GEODIS Poland-paket med Peek

PL och 16 siffror är inte ett format som tillhör enbart GEODIS (PL står för Polen), så Peek kan inte känna igen GEODIS Poland bara på numret. Klistra in det ändå: Peek följer över 4 500 transportörer. Appen frågar GEODIS Poland om numret är känt och visar "GEODIS Poland has this parcel." när så är fallet. Om GEODIS inte listar det ännu visar försändelsen "Probably GEODIS Poland" och "Waiting for GEODIS Poland’s first scan" medan Peek fortsätter fråga; om GEODIS fortfarande inte hittar numret efter en vecka föreslår Peek att du dubbelkollar numret med avsändaren eller väljer en annan transportör. För att ange transportör själv trycker du på "Change" på transportörsraden och väljer "GEODIS Poland" under "Fits this number", eller söker efter den; att skriva Pekaes hittar den också. Enbart "GEODIS" är GEODIS France. På ett paket du redan lagt till använder du "Change carrier". En länk till Strefa Klienta som innehåller numret kräver inget av detta: Peek tolkar den direkt som GEODIS Poland.

Peek läser av Strefa Klienta på engelska och visar statusen, varje skanning i GEODIS engelska lydelse med terminalens ort, leveranstid och destinationsland. Skanningar på polska terminaler läses i Warszawatid; en terminal utomlands behåller sin lokala klocka. Peek visar alla tider i din enhets tidszon; på peektracker.com och i iPhone- och Android-apparna avslutas historiken med "Times are in your time zone:" och zonens namn. När en `Pseudoscan`-rad annullerar tidigare skanningar tar Peek också bort dem, och `Claim Received` lämnar statusen oförändrad. GEODIS spårning ger inget beräknat leveransdatum, ingen vikt, inget tjänstenamn, inget mottagarnamn och inget leveransbevis. Peek utelämnar leveransens postnummer, antalet kollin, terminalkoder samt anmärkningar som kan ange vem som kvitterade. Medan försändelsen är på väg kan Peek låta rutten på din karta sluta i leveransorten; delade länkar visar den inte.

Medan du har försändelsen öppen, eller på leveransdagen med aviseringar påslagna, kontrollerar Peek upp till var 10:e minut, och upp till varannan minut från kl. 6:00 lokal tid den dag GEODIS skannar försändelsen som ute för leverans, så länge GEODIS egen spårning svarar (enbart via spårningstjänster en gång i timmen, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars en gång i timmen. Efter två dagar utan nyheter (12 timmar medan försändelsen fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek en gång i timmen, och var 6:e timme efter sju dagar utan nyheter i "Label created". När sändningens aviseringar är avstängda och ingen har öppnat Peek eller sändningens länk den senaste timmen, kontrollerar Peek den var 6:e timme, även när den är ute för leverans. Du kan få aviseringar vid varje skanning, vid viktiga steg eller enbart på leveransdagen. Peek kan inte boka leveransdatum, ordna upphämtning eller lämna in en reklamation: ring GEODIS eller kontakta butiken.

## Frågor om spårning med GEODIS Poland

### Är GEODIS Poland samma sak som PEKAES?

Ja. GEODIS köpte PEKAES 2021, och nätverket drivs nu av GEODIS Road Network. Dess spårning finns fortfarande kvar på strefaklienta.pekaes.geodis.pl.

### Hur lång tid tar det för GEODIS att leverera paket och pallar i Polen?

GEODIS anger 24 till 48 timmar inom Polen som standard, eller nästa dag före klockan 12 med express. Villkoren ger paket upp till 30 kg 48 timmar från upphämtning (exklusive helger och helgdagar) och pallar 2 arbetsdagar, båda "som regel".

### Levererar GEODIS på lördagar i Polen, och bär chauffören in min beställning?

GEODIS villkor nämner inga lördagsleveranser: pallar till privatadresser levereras måndag till fredag, 8:00 till 16:00 i markplan. Inbärning ("wniesienie") erbjuds endast för pallförsändelser när avsändaren beställt tjänsten (upp till 300 kg, 150 m från lossningsplatsen och upp till andra våningen utan hiss).

### Hur många leveransförsök gör GEODIS Poland, och hur länge ligger en försändelse kvar för terminalhämtning?

Efter ett andra misslyckat försök returneras försändelsen till avsändaren. När avsändaren begär terminalhämtning väntar försändelsen i 48 timmar (räknat i arbetsdagar) och kan hämtas måndag till fredag, 11:00 till 16:00.

### Vilket telefonnummer har GEODIS Polands kundservice och hur anmäler jag en skada?

Ring Dział Obsługi Klienta på +48 22 460 26 26. Vid synlig skada skriver du under en skaderapport ("protokół szkody") tillsammans med chauffören; anmäl dolda skador inom 7 dagar från mottagandet och kontakta butiken vid nätköp (uppdragsgivaren skickar skriftlig reklamation inom 14 dagar från mottagandet vid skada, eller inom 21 dagar från planerad leveransdag vid försening eller förlust).

:::sources
- [GEODIS Poland: Strefa Klienta, shipment tracking](https://strefaklienta.pekaes.geodis.pl/en/) – sökfält och knapp (läst 14 november 2026), svar när nummer saknas, blanketter för reklamation och skaderapport
- [GEODIS Poland: Strefa Klienta, Śledzenie przesyłek](https://strefaklienta.pekaes.geodis.pl/pl/) – kundservicenummer, allmänna villkor
- [GEODIS Road Network: Ogólny Regulamin Świadczenia Usług, from 4 November 2024](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GEODIS%20RN_Ogolny%20Regulamin%20Swiadczenia%20Uslug_od%2004.11.2024.pdf) – uppdragsgivare, leveransförsök, pallar till privatadresser, avisering, lossning, inbärning, terminalhämtning, postförskott, kvittering, leveranstider, reklamationer
- [GEODIS Road Network: Formularz zgłoszenia reklamacji](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GRN%20Formularz%20zgloszenia%20reklamacji.pdf) – reklamationsadress, skaderapport är inte en reklamation
- [GEODIS: Śledź swoją przesyłkę](https://geodis.com/pl-pl/sledz-swoja-przesylke) – var numret finns, flyg-, sjö- och last-mile-försändelser på geodis.com, vägtransport på egen spårning, nummer som inte fungerar
- [GEODIS: Twój obszar roboczy](https://geodis.com/pl-pl/twoj-obszar-roboczy) – Strefa Klienta som GEODIS spårning
- [GEODIS: Transport palet i paczek](https://geodis.com/pl-pl/uslugi-transportowe/transport-palet-i-paczek) – enbart företag, transporttider
- [GEODIS: Skontaktuj się z nami](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) – kontaktformulär, 42 platser
- [GEODIS: Historia](https://geodis.com/pl-pl/historia) – köpet av PEKAES 2021, SNCF
- [UOKiK: Odpowiedzialność za przesyłkę](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/odpowiedzialnosc-sprzedawcy-za-przesylke/) – säljarens ansvar till leverans
- [UOKiK: Wydanie towaru](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/wydanie-towaru/) – 30 dagar, extra tid, hävning
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformat, länkar till Strefa Klienta, statusformuleringar, runda som återvänder till terminal, GEODIS Frances nummer, vad Peek läser in
:::
