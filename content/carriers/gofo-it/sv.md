---
title: Spåra GOFO Italy: GFIT-nummer, statusar och klagomål
description: Spåra ett GOFO Italy-paket (CIRRO Parcel Italy): GFIT- och CIIT-nummer, italienska statusar, missade leveranser, EU:s 30-dagarsregel och AGCOM-klagomål.
slug: gofo-italy-spara-paket
published: 2026-12-03
updated: 2026-12-25
---

GOFO Italy (även listat som CIRRO Parcel Italy, drivet av GOFO Italia s.r.l.) är GOFO:s inrikes leveransnätverk i hela Italien. Spåra ett `GFIT`- eller `CIIT`-paket på GOFO Express italienska spårningssida på gofo.com, eller klistra in spårningsnumret i rutan ovan. Har du inget nummer än, se [hur du hittar ett spårningsnummer](guide:find-tracking-number).

## GOFO-spårningsnummer: så ser det ut

Det här är formaten som Peek placerar under GOFO Italy, oavsett stora eller små bokstäver:

| Format | Påhittat exempel |
| --- | --- |
| GFIT och 13 siffror | `GFIT4829105736284` |
| GFIT och 14 siffror | `GFIT48291057362848` |
| CIIT och 13 siffror | `CIIT4829105736284` |
| CIIT och 14 siffror | `CIIT48291057362841` |

GOFO:s övriga nätverk följer samma mönster med sin egen landskod efter `GF` eller `CI`. `GFFR`- och `CIFR`-nummer tillhör [GOFO France](carrier:gofo-fr), `GFNL` tillhör GOFO Netherlands och `GFES` GOFO Spain. `GFUS` med 14 siffror, `GF` med bara 13 eller `CR` med 12 tillhör [GOFO Express](carrier:gofo) i USA, ett separat nätverk, och `GFCA` med 14 siffror tillhör [GOFO Canada](carrier:gofo-ca). Ett nummer som börjar på `GFIT` men har 12 eller 15 siffror placerar Peek inte under GOFO Italy: kontrollera det för skrivfel. Mer om att skilja format åt: [format på spårningsnummer](guide:tracking-number-formats).

## GOFO-spårningsstatusar: vad de italienska orden betyder

Peek läser GOFO:s italienska spårning. De vanligaste skanningarna, i den ordning ett paket möter dem:

| GOFO:s ord | Vad det betyder för dig |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | Avsändaren förbereder paketet och överlämnar det snart till GOFO. |
| `Registrato presso il centro di trasferimento` | Inskannat på en GOFO-omlastningscentral. |
| `Il pacco ha lasciato il centro di smistamento` | Paketet har lämnat en GOFO-sorteringscentral. |
| `Arrivato alla struttura di destinazione regionale GOFO` | Framkommet till GOFO:s regionala anläggning för ditt område. |
| `Preparazione alla consegna` | Görs i ordning på depån innan kuriren kör ut. |
| `Il corriere è fuori per la consegna` | Ute med kuriren. |
| `Consegna fallita, tipo:Destinatario assente` | Ej levererat: ingen var hemma. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Ej levererat: adressen är felaktig. |
| `Il pacco è stato restituito al centro di smistamento` | Tillbaka på GOFO:s sorteringscentral efter en leverans som inte gick fram. |
| `Consegnato` | Levererat. |

Två rader brukar lura mottagare. Tills en skanning följer efter den första har GOFO inte paketet, och Peek visar det som "Label created". Och `Il pacco è stato restituito al centro di smistamento` betyder inte att paketet är på väg tillbaka till butiken: det är tillbaka på GOFO:s sorteringscentral, och Peek visar det som "Needs attention".

GOFO:s spårning delar också in paket i breda kategorier. `Avviso` är ett problem som GOFO flaggat, vilket Peek visar som "Needs attention"; i sig betyder det inte att ett leveransförsök gjorts. `Restituito` är ett paket på väg tillbaka till avsändaren, visat som "Sent back".

Om [YunExpress](carrier:yunexpress) lämnade över ditt paket till GOFO Italy kan YunExpress egen spårning vidarebefordra GOFO:s skanningar på engelska: `Preparing for delivery` på depån innan kuriren kör ut, och `Package departed from sorting center` intill det italienska `Il pacco ha lasciato il centro di smistamento`.

## GOFO-paket försenat, missat, försvunnet eller skadat

**Rör sig inte.** Peek fortsätter att fråga GOFO. Om fyra dagar passerar utan ny skanning innan paketet är ute för leverans meddelar Peeks paketsida det och länkar till GOFO Italys hjälpsida ("Get help from GOFO Italy"). Om bara avsändarens förberedelserad visas säger sidan i stället, från nästa dag, "The sender hasn’t handed it to GOFO Italy yet." Se även [varför spårning slutar uppdateras](guide:tracking-not-updating).

**Missad leverans.** Efter `Consegna fallita, tipo:Destinatario assente` eller `Consegna fallita, tipo:L'indirizzo è errato` visar Peek "Delivery attempted", liksom vid ett misslyckat försök med någon annan orsak efter `tipo:`. Vad som händer sedan beror på GOFO: se [missade leveranser](guide:missed-delivery) för vad du kan kontrollera.

**Försenat.** Enligt EU:s konsumentregler måste en butik leverera inom 30 dagar om du inte avtalat en annan tid. Gör den inte det ger du den en extra, skälig tidsfrist; löper även den ut kan du häva köpet och få pengarna tillbaka.

**Markerat `Consegnato` men inte där.** Butiken ansvarar för att leverera din beställning: det är upp till butiken att kontakta transportören och bevisa att paketet levererades, och om den inte kan det, skicka varan på nytt eller återbetala dig. Vad du bör kontrollera runt hemmet först hittar du i [levererat men inte mottaget](guide:delivered-not-received).

**Skadat.** Butiken ansvarar för alla skador från avsändning tills du tar emot paketet, så kontrollera det inför kuriren när du kan. Är kartongen synligt skadad säger Italiens posttillsynsmyndighet AGCOM att du kan vägra ta emot det eller ta emot det med reservation. Mer i [skadade paket](guide:damaged-parcel).

## Hur du klagar på en leverans från GOFO Italy

Börja hos butiken som skickade paketet, eftersom den ansvarar för leveransen. För ett klagomål mot själva transportören anger AGCOM, Italiens kommunikationsmyndighet, en enda väg för postoperatörer, och paket upp till 31,5 kg räknas som post:

1. Skicka operatören ett skriftligt klagomål på formuläret från dess webbplats eller ett du begär via e-post. Operatören måste svara inom 45 dagar.
2. Om svaret inte gör dig nöjd, eller inget svar kommer inom 45 dagar, begär medling (conciliation) hos operatören. Den avslutas inom 60 dagar.
3. Misslyckas även det har du 90 dagar på dig att be AGCOM avgöra tvisten med dess Formulario CP. AGCOM beslutar inom 150 dagar och beslutet är bindande för båda parter.

AGCOM kan besluta om återbetalning eller ersättning enligt reglerna, men inte skadestånd; för det, och när som helst, kan du i stället vända dig till domstol. Om operatören inte svarar på ditt klagomål eller din begäran om medling, anmäl det på AGCOM:s Portale delle segnalazioni. AGCOM:s kontaktcenter svarar måndag till fredag, 10:00 till 14:00, på 800.185060 från fast telefon eller 081.750750 från mobil eller utlandet.

## GOFO Italys kundtjänst

GOFO Italys hjälpsida finns på dess italienska webbplats gofo.com, och Peek länkar till den som "Get help from GOFO Italy" när fyra dagar passerar utan ny skanning, sedan GOFO har tagit emot paketet och innan det är ute för leverans. Företaget bakom heter GOFO Italia s.r.l. och har sitt säte på Via Juan Manuel Fangio 11, 20045 Lainate (MI). [Kontaktsidan](https://www.gofo.com/it/contact-us) anger telefonnumret `+39 02 9994 9488`, måndag till fredag kl. 9–18, och e-postadressen `cs@it.gofo.com`. Ha ditt `GFIT`- eller `CIIT`-nummer och ordernummer till hands.

## Spåra ett GOFO Italy-paket med Peek

[Peek](/) känner igen `GFIT`- och `CIIT`-nummer på egen hand. Du kan även klistra in en länk från GOFO:s italienska spårningssida (på gofo.com eller gofoexpress.it, med `id=` och numret).

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, läser Peek GOFO:s italienska spårning upp till var 10:e minut, och upp till var 2:a minut från 06:00 lokal tid den dag GOFO skannar paketet som ute för leverans, så länge GOFO:s egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en dag utan nytt och upp till var 15:e minut den dagen); annars varje timme. På leveransdagen kontrollerar Peek mer sällan efter några timmar utan nyheter. Efter två dagar utan nytt (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nytt i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det visar status, historik med platsen GOFO anger för varje skanning, leveranstid och de platserna på en karta, och kan avisera vid varje skanning, bara viktiga steg eller bara på leveransdagen. Där GOFO bara anger en depåkod eller landet visar skanningen ingen plats. Tills GOFO listar en första skanning visar Peek "Waiting for GOFO Italy" och fortsätter att fråga i stället för att genast kalla numret okänt. Om GOFO fortfarande inte känner till numret två dagar senare och inget annat har svarat för det, meddelar Peek detta och tillägger att det kan dröja flera dagar innan ett paket från utlandet dyker upp. På ett Peek-konto kontrolleras numret därefter på nytt bara 3 och 7 dagar efter att det lades till, och efter 14 dagar kontrolleras det inte längre, såvida inte paketet uppdateras manuellt eller dess länk öppnas. Om GOFO listar försändelsen men inte skannat den än känner den till numret: Peek fortsätter kontrollera och visar "Waiting for GOFO Italy", utan uppmaning att kontrollera numret. Peek visar GOFO:s förväntade leveransdatum tills paketet är ute för leverans, levererat, returnerat eller hos ett utlämningsställe; det visar ingen vikt och utelämnar leveransfoton och GOFO:s meddelanden. Det kan inte kontakta GOFO eller butiken åt dig.

## Frågor om GOFO-spårning

### Hur spårar jag ett GOFO Italy-paket med ett GFIT- eller CIIT-nummer?

Klistra in ditt `GFIT`- eller `CIIT`-nummer (13 eller 14 siffror) i rutan ovan eller ange det på gofo.com. Peek visar leveranssteget samtidigt som GOFO:s italienska skanningsrader bevaras — till exempel betyder `Il corriere è fuori per la consegna` ute med kuriren.

### Är GOFO Express Italy samma sak som CIRRO Parcel Italy?

Ja, för spårning i Italien: Peeks transportörslista indexerar GOFO Italy under det alternativa namnet CIRRO Parcel Italy. En etikett som bara nämner "Cirro" kan även tillhöra GOFO:s franska eller nederländska nätverk.

### Vad betyder "Il pacco è stato restituito al centro di smistamento"?

Det betyder att paketet återvände till GOFO:s sorteringscentral efter ett misslyckat leveransförsök (som `Destinatario assente`), inte att det redan är på väg tillbaka till butiken. Peek markerar det som "Needs attention", medan `Restituito` betyder retur till avsändaren.

### Är GOFO Italy legitimt?

GOFO:s italienska bolag är GOFO Italia s.r.l., registrerat i Lainate (Milano). I Determina n. 12/26/DSP (2 september 2026) noterade posttillsynsmyndigheten AGCOM tre påstådda överträdelser som delgavs den 17 juni 2026; GOFO medgav och betalade reducerade sanktionsavgifter för anklagelserna om servicestadgan och tvistlösningsförfarandet, samtidigt som bolaget bestred tillståndspåståendet.

### Vad kan jag göra om mitt GOFO Italy-paket är försenat, skadat eller försvunnet?

Börja med butiken: enligt EU-regler måste den leverera inom 30 dagar om inget annat avtalats och bevisa leverans om ett paket märkt `Consegnato` aldrig kom fram. Mot själva transportören (för paket upp till 31,5 kg) skickar du ett skriftligt klagomål (45 dagars svarstid), därefter medling (60 dagar) och AGCOM:s Formulario CP (90 dagar), eller ringer AGCOM på 800.185060 / 081.750750. Mer i [försvunna paket](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., säte i Lainate, AGCOM:s förfarande 2026 och den reducerade sanktionsavgift som betalades (2 september 2026)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – klagomål inom 45 dagar, medling inom 60, Formulario CP inom 90, paket upp till 31,5 kg, skadade paket, kontaktcenter
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – leverans inom 30 dagar, extra tidsfrist, skada fram till mottagande
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – butiken bevisar leverans, kontrollera paketet vid leverans
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformat, länkar, italienska skanningsformuleringar och kategorier, YunExpress engelska vidarebefordringar, CIRRO Parcel Italy, vad Peek visar och utelämnar
:::
