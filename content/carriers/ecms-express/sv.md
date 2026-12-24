---
title: ECMS Express spårning: nummer, skanningar och leverans
description: Spåra ett paket från ECMS Express (易客满): hur 16-teckensnumren ser ut, vad varje skanning betyder, vem som levererar och hur du når ECMS.
slug: ecms-express-spara-paket
published: 2026-12-01
updated: 2026-12-25
---

ECMS Express (易客满, även ECMS Global) är ett internationellt expressföretag som fraktar paket åt nätbutiker. Om en butik skickade din beställning med ECMS har numret 16 tecken och börjar med EC, ES, AP eller AX: klistra in det i rutan ovan. ECMS fraktar paketet utomlands och genom tullen, och sedan levererar en lokal transportör det.

## ECMS Express spårningsnummer: hur det ser ut

ECMS nummer består av 16 tecken: EC, ES, AP eller AX, därefter tre till fem bokstäver och siffror för resten. Med påhittade tecken:

| Nummer | Vad det är |
| --- | --- |
| `ECLAX48291057364` | EC, tre bokstäver och elva siffror: ett ECMS-nummer. |
| `ECSZXA4829105736` | EC, fyra bokstäver och tio siffror: också ECMS. |
| `ECSZXAB482910573` | EC, fem bokstäver och nio siffror: också ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | Samma format som börjar med ES, AP eller AX. |
| `ECLAX4829105736` | Bara 15 tecken: inte ECMS format. Kontrollera om en siffra saknas. |

Ingen annan transportör i Peeks katalog använder dessa format. Mellanslag och gemener spelar ingen roll i Peek.

**Var du hittar det.** ECMS trycker numret på fraktsedeln på paketets etikett, och butiken skickar det vidare i sitt leveransmejl eller på din beställningssida. Om du inte hittar det, se [hur du hittar ett spårningsnummer](guide:find-tracking-number).

**En spårningslänk.** En länk till ECMS spårning som slutar med `?number=` och ett nummer fyller i numret och öppnar bildkontrollen. Andra ECMS-länkar har numret efter `orderNumber=` eller `trackingno=`. Du kan klistra in vilken som helst av dem i Peek: den hittar ECMS-numret i länken.

## ECMS Express spårningsstatusar förklarade

ECMS spårning ber dig först att klara en bildkontroll ("Security verification"). Sedan sammanfattar den paketet med en av åtta etiketter, från Shipment Information Received till Delivered eller Exception, och listar skanningarna med den nyaste först, inklusive datum, tid och plats. Peek visar varje skanning med orden från ECMS egen post. I den ordning ett paket får dem:

| ECMS skriver | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | Butiken har skickat paketets uppgifter till ECMS. ECMS har inte paketet ännu. | "Label created" |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS har fått de handlingar som tullen behöver, eller har kontrollerat mottagarens id. Fortfarande ingen skanning av själva paketet. | "Label created" |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | ECMS lager i början av resan har fått paketet: den första riktiga skanningen. | "Received by carrier" |
| `Parcel has arrived at export distribution warehouse` | På ECMS exportlager, samma dag som den första skanningen. | "In transit" |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | Paketet har lämnat det lagret. | "In transit" |
| `Flight departure`, `Flight arrival` | Flyget har lyft och sedan landat. | "In transit" |
| `Arriving notification received from terminal` | Flygplatsens fraktterminal meddelar att flygets last har kommit fram. | "In transit" |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | ECMS lager vid ankomstflygplatsen: paketet kommer in före importtullen och lämnar när tullhanteringen är klar. | "In transit" |
| `Shipment started customs clearance process.` | Tullen i mottagarlandet håller på att klarera det. | "At customs" |
| `Shipment completed customs clearance process.` | Importtullen har släppt igenom det. | "In transit" |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | På anläggningen i mottagarlandet, där det vägs och väntar på den lokala transportören. | "In transit" |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS lämnar över paketet till den lokala transportör som levererar det. Dess nummer kan börja synas nu. | "In transit" |
| `Return to origin` | Ett problem på mottagaranläggningen, inte alltid en retur: i historiken som finns i Peeks kod hämtade den lokala transportören paketet nästa dag och leveransen fortsatte. | "Needs attention" |
| `Local carrier has accepted package for final delivery` | Den lokala transportören har tagit emot paketet. | "In transit" |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | På väg genom den lokala transportörens nätverk, som ECMS förmedlar det. Den andra raden kan dyka upp igen senare dagar. | "In transit" |
| `Shipment is out for delivery.` | Ute på leveransrundan. | "Out for delivery" |
| `Available for pickup` | Den lokala transportören har paketet redo för dig att hämta. | "Ready for pickup" |
| `Shipment delivered to customer` | Levererat. | "Delivered" |

**På kinesiska.** Vissa historiker anger dessa steg på kinesiska, och Peek ger dem samma status som deras engelska motsvarigheter: `发货预报已收到，正在等待货物到达我们的始发站仓库` (uppgifter mottagna, väntar på paketet), `干线航班起飞` och `干线航班已到达` (flyg lyfte, landade), `货物已进入清关流程` (i tullen), `货物已清关放行` (tullklarerat), `货物已到达目的站仓库` (på mottagarlagret) och `货物出库前往配送中心安排最终派送` (på väg till den lokala transportören).

**Tider.** ECMS förser sina egna skanningar med klockslag och UTC-förskjutning från den station som gjorde dem, och Peek läser dem så. Den lokala transportörens skanningar som ECMS förmedlar har förskjutningen noll: Peek läser dem som UTC, om inte en skanning i det flödet då skulle hamna mer än tio minuter efter att ECMS registrerade den; då läser Peek flödets tider som lokal tid, daterade efter platsen. En flygrad (`Flight departure`, `Flight arrival`) med klockslaget exakt midnatt anger bara flygets dag och visas i Peek som den dagen utan klockslag. Se även [spåra ett paket från Kina](guide:tracking-from-china).

## Vem levererar paket från ECMS Express

För sista sträckan säger ECMS att företaget samarbetar "med pålitliga lokala transportörer". Spårningen kan namnge den transportören i en ruta kallad "Last Mile Delivery", som "LM Provider", med transportörens eget nummer under "LM Tracking No." och en länk "Track with …". I historikerna som finns i Peeks kod är den lokala transportören i USA [SpeedX](carrier:speedx), vars skanningar ECMS förmedlar som `Parcel in transit during last mile delivery`.

**Hur lång tid det tar.** ECMS säger att det beror på ursprung, destination och tjänst. Från USA anger tjänstesidan 3 till 6 arbetsdagar till Storbritannien, 3 till 11 till Kanada, 3 till 8 till Australien och 4 till 8 till Europeiska unionen.

**Leveransförsök och uthämtning** följer den lokala transportörens regler, så fråga den transportören: ECMS publicerar inga sådana för mottagare. Se [missad leverans](guide:missed-delivery).

## ECMS Express-paket kommer inte fram eller spårningen står stilla

**"We could not find a shipment for this tracking number."** ECMS spårning känner inte igen numret: ett skrivfel, eller så har butiken ännu inte skickat uppgifterna till ECMS. Peek visar "Waiting for ECMS Express" och fortsätter kontrollera. Kontrollera numret; om inget dyker upp efter några dagar, fråga säljaren om paketet verkligen har skickats. Om ECMS fortfarande inte känner igen numret efter två dagar och ingen spårningstjänst heller hittar det, meddelar Peek detta och tillägger att det kan dröja flera dagar innan ett paket från utlandet dyker upp.

**Fast på `Virtual Manifest has been received`.** ECMS har uppgifterna, men inte paketet. Fråga butiken när den lämnade över paketet.

**Fast i tullen.** Efter `Shipment started customs clearance process.` väntar paketet på tullen i ditt land. ECMS vanliga frågor anger att mottagaren vid DDU- eller DAP-försändelser kan behöva betala tull och skatt före leverans; vid DDP-försändelser betalar avsändaren dem vanligtvis i förväg. ECMS brittiska supportsida tillägger att ECMS inte levererar förrän tull och skatt är betalda och börjar skicka tillbaka paketet om betalningen inte har kommit in inom 30 dagar. Om du ombeds betala, se [paket som fastnat i tullen](guide:customs).

**Inget efter `Shipment is tendering to third party carrier for final delivery.`** Den lokala transportören har paketet, eller får det snart, och dess egen spårning kan ligga före ECMS. Hitta dess namn och nummer i ECMS ruta "Last Mile Delivery" och, om inte Peek redan följer paketet där, lägg till det numret i Peek också. Mer i [varför spårningen slutar uppdateras](guide:tracking-not-updating).

**Levererat, men inget kom.** Fråga den lokala transportören var paketet lämnades och meddela sedan säljaren. Se [levererat men inte mottaget](guide:delivered-not-received).

**Förlorat, skadat eller fel varor.** ECMS vanliga frågor hänvisar dig till butiken eller säljaren för en ersättningsvara eller återbetalning. Endast avsändaren kan reklamera hos ECMS, skriftligen inom 30 dagar från det att ECMS tog emot paketet, så kontakta butiken snabbt. Se [förlorade paket](guide:lost-parcel).

**Returnerat.** Skäl som ECMS anger är förbjudna eller begränsade varor, felaktiga eller ofullständiga fraktuppgifter, tullproblem, obetalda tullar och skatter samt en mottagare som inte kan slutföra tullstegen. Enbart raden `Return to origin` är inte bevis på en retur: om den lokala transportörens skanningar inte följer inom några dagar, fråga säljaren. Se [returnerat till avsändaren](guide:returned-to-sender).

**Avboka eller ändra beställningen.** Det kan ECMS inte göra: företaget är bara transportör. Fråga säljaren.

## ECMS Express kontaktnummer och kundtjänst

ECMS kontaktsida (Contact Us) listar dessa nummer för engelsktalande länder, utan någon tidszon för öppettiderna. Kanada och Irland har ingen egen post.

- **USA**: +1 626 956 5388, customerserviceus@ecmsglobal.com, måndag till fredag, 09:00 till 18:00.
- **Storbritannien**: 01753 528888, cs.uk@ecmsglobal.com, måndag till fredag, 08:30 till 17:00.
- **Australien**: +61 2 8317 6262, cs.au@ecmsglobal.com, måndag till fredag 11:00 till 20:00, lördag 11:00 till 15:00.
- **Meddelandeformulär**: "Shipment Support" som ärendetyp, med ett fält för spårningsnumret. Varje region har även en e-postadress.

## Spåra ett ECMS Express-paket med Peek

[Peek](/) känner igen ett ECMS-nummer på formen och frågar ECMS spårning med det. Inget konto, postnummer eller telefonnummer behövs.

ECMS bildkontroll är en addition eller subtraktion med ensiffriga tal. Peek läser av den själv och försöker, om det misslyckas, en gång till med en ny bild. När ECMS ändå inte svarar frågar Peek spårningstjänster under tiden och visar den historik de har, med deras egna ord.

Peek visar statusen, varje skanning med ort, region och land samt destinationslandet, med den nyaste först och alla tider i din enhets tidszon; på peektracker.com och i iPhone- och Android-apparna slutar historiken med "Times are in your time zone:" följt av dess namn. Peek utelämnar butikens referens och eventuella betalningslänkar i ECMS post och visar ingen vikt eller något beräknat leveransdatum.

När ECMS post anger en lokal transportör som Peek känner till visar Peek "Delivery with" den transportören, med dess nummer när ECMS skanningar innehåller ett. Så länge den transportören bara har förhandsanmälan av paketet utan någon egen skanning visas i stället "Announced to …, not received yet". Om Peek läser den transportörens egen spårning frågar den även där, och så snart transportören visar en skanning som är minst lika ny som ECMS senaste följer Peek paketet där och behåller ECMS skanningar. Annars lägger du till "LM Tracking No." som ett eget paket: Peek följer mer än 5 500 transportörer.

Medan du har paketet öppet, eller på dess leveransdag med aviseringar på, kontrollerar Peek upp till var 10:e minut, och upp till varannan minut från kl. 06.00 lokal tid den dag paketet går ut för leverans, så länge ECMS egen spårning svarar; annars en gång i timmen. På leveransdagen kontrollerar Peek mer sällan efter några timmar utan nyheter. Via enbart spårningstjänster är det varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut på dagen då paketet är ute för leverans medan du har det öppet eller aviseringar är på. När Peek väl följer paketet hos den lokala transportören följer den den transportörens takt. Efter två dagar utan nyheter (12 timmar så länge paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Peek kan avisera dig om "Every scan", "Important steps" eller "Delivery only". "Important steps" omfattar ECMS tullsteg, `Return to origin`, utkörningen, `Available for pickup` och leveransen, men inte flygningarna eller lagerskanningarna. Peek kan inte kontakta ECMS eller säljaren åt dig.

## Frågor om ECMS Express spårning

### Vad är ECMS Express (易客满)?

Ett internationellt express- och logistikföretag grundat 2013, med egna kontor på det kinesiska fastlandet, i Hongkong, Singapore, USA, Storbritannien, Europa, Sydkorea och Japan. Dess kinesiska webbplats anger företagsnamnet som 天津易客满国际物流有限公司.

### Var kan jag spåra ett ECMS Express-paket?

I rutan ovan, eller på ECMS sida "Track Your Shipment" på ecmsglobal.com när du har klarat bildkontrollen.

### Vem levererar ECMS Express-paket i mitt land?

En lokal transportör som ECMS samarbetar med, som ECMS spårning kan ange under "LM Provider". I historikerna som finns i Peeks kod är det SpeedX i USA; för andra länder, kontrollera den rutan eller fråga säljaren.

### Vad betyder "Shipment is tendering to third party carrier for final delivery"?

ECMS lämnar över ditt paket till den lokala transportör som levererar det, vars nummer därefter kan synas under "LM Tracking No." i ECMS spårning. Peek visar "In transit".

### Vem kontaktar jag om ett försvunnet ECMS Express-paket?

Säljaren först: ECMS vanliga frågor hänvisar mottagare till butiken för återbetalning och ersättning, och bara avsändaren kan reklamera hos ECMS. För själva leveransen frågar du den lokala transportören; ECMS listar telefonnummer i USA, Storbritannien och Australien.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – express för nätbutiker
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – grundat 2013
- [易客满: 关于我们 (om oss)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, egna kontor, företagsnamn
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – lokala transportörer för sista sträckan, leveranstider från USA
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – bildkontroll, sammanfattningsord, skanningar, rutan "Last Mile Delivery", meddelande om ej hittat, länk
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – fraktsedel, tullar och skatter, returer, avbokning, förlorade paket, reklamation från avsändaren inom 30 dagar
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – regionala telefonnummer och öppettider, meddelandeformulär
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – ingen leverans förrän tull och skatt är betalda, retur efter 30 dagar utan betalning
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – namn, nummerformat, länkar, bildkontroll och nytt försök, skanningstexter på engelska och kinesiska samt deras statusar, tider, platser, den lokala transportören och dess nummer, vad Peek utelämnar, spårningstjänster
:::
