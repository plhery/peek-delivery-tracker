---
title: Spåra GOFO France: GFFR-nummer, statusar och hjälp
description: Spåra ett GOFO-paket i Frankrike: hur GFFR- och CIFR-nummer ser ut, vad GOFO:s franska statusar betyder och vem du kontaktar vid försening eller förlust.
slug: gofo-france-spara-paket
published: 2026-10-11
updated: 2026-11-20
---

GOFO France är den franska delen av GOFO, en pakettransportör med nätverk i flera länder, och levererar paket inom Frankrike. Peeks transportörslista känner även till den som CIRRO Parcel France. Dess spårningsnummer börjar med `GFFR` eller `CIFR`: spåra ett på GOFO:s franska spårningssida, på gofo.com, eller klistra in det i rutan ovan. Inget nummer ännu? Se [hur du hittar ett spårningsnummer](guide:find-tracking-number).

## GOFO spårningsnummer: så ser det ut

Det här är de former Peek sorterar under GOFO France, med versaler eller gemener:

| Form | Påhittat exempel |
| --- | --- |
| GFFR och 13 siffror | `GFFR1234567890123` |
| GFFR och 14 siffror | `GFFR48291736058418` |
| CIFR och 13 siffror | `CIFR1234567890123` |
| CIFR och 14 siffror | `CIFR12345678901234` |

En butiks egen referens kan fungera i stället för numret: `PK` och 20 siffror, ibland skrivna med bindestreck, som `PK-1234567890123456789-0` (påhittat). GOFO Frances spårning svarar på de referenserna också, och GOFO sparar dem vid sidan av sin egen `GFFR`- eller `CIFR`-fraktsedel.

GOFO:s övriga nätverk följer samma mönster, med sin egen landskod efter `GF` eller `CI`. `GFIT`- eller `CIIT`-nummer tillhör [GOFO Italy](carrier:gofo-it), `GFNL` eller `CINL` GOFO Netherlands och `GFES` eller `CIES` GOFO Spain. `GFUS` med 14 siffror, `GF` med bara 13 eller `CR` med 12 tillhör [GOFO Express](carrier:gofo) i USA, ett separat nätverk, och `GFCA` med 14 siffror tillhör [GOFO Canada](carrier:gofo-ca). Inget av dessa är ett GOFO France-nummer. Mer om hur man skiljer formaten åt: [format på spårningsnummer](guide:tracking-number-formats).

## GOFO spårningsstatusar: vad de franska orden betyder

Peek läser GOFO:s franska spårning, så skanningarna visas med GOFO:s franska formuleringar oavsett ditt språk. De vanligaste, i den ordning ett paket möter dem:

| GOFO skriver | Vad det betyder för dig |
| --- | --- |
| `Votre colis est en cours de préparation par l'expéditeur` | Butiken förbereder paketet; GOFO har inte fått det ännu. |
| `Expédition en transit vers GOFO` | På väg till GOFO, som ännu inte har tagit emot det. |
| `Arrivé au site de prise en charge` | På GOFO:s mottagningsställe: GOFO:s första egen skanning av det. |
| `Votre colis a été pris en charge au centre de tri` | Inskannat på en sorteringscentral hos GOFO. |
| `Colis en cours d'acheminement` | På väg mellan GOFO:s anläggningar. |
| `Votre colis est arrivé à l’agence régionale GOFO de destination` | Hos GOFO:s regionkontor för ditt område, som levererar det. |
| `Le chauffeur est en route pour la livraison` | Ute med chauffören. |
| `Échec de la livraison, motif : Le destinataire n'est pas chez lui` | Inte levererat: ingen var hemma. |
| `Livré` | Levererat. |

De två första raderna lurar många: tills `Arrivé au site de prise en charge` eller sorteringscentralens skanning visas har GOFO inte paketet, och Peek visar det som "Label created". En leverans visas som enbart `Livré` på alla språk: GOFO:s egen leveransrad kan innehålla mer, däribland uppgifter om mottagaren, vilket Peek utelämnar.

GOFO:s spårning delar också in paket i breda kategorier. `Alerte` är ett problem som GOFO har flaggat, vilket Peek visar som "Needs attention"; i sig betyder det inte att ett leveransförsök har gjorts. `Retourné` är ett paket på väg tillbaka till avsändaren, visat som "Returned to sender".

## GOFO-paket försenat, missat, försvunnet eller skadat

**Hur lång tid tar det?** GOFO anger att ett paket vanligtvis levereras inom tre till fem arbetsdagar efter ankomst till Frankrike, och en till två arbetsdagar efter att spårningen visar "En cours de livraison" (GOFO:s term, inte en Peek-status); GOFO kan inte ge någon exakt leveranstid. Ett paket från utanför EU måste tullklareras först: tills det är registrerat på ett GOFO-lager rör sig spårningen kanske inte. Om tull, moms och hanteringsavgiften på 2 € per produktslag som gäller sedan den 1 november 2026, se [paket som fastnat i tullen](guide:customs).

**Rör sig inte.** Peek fortsätter fråga GOFO. Om fyra dagar går utan ny skanning innan paketet är ute för leverans meddelar Peeks paketsida det och länkar till GOFO Frances hjälpsida ("Get help from GOFO France"). Står det bara `Votre colis est en cours de préparation par l'expéditeur` eller `Expédition en transit vers GOFO` skriver sidan i stället från dagen efter "The sender hasn’t handed it to GOFO France yet." GOFO ber dig kontakta dem om inget ändras på mer än fem arbetsdagar i Frankrike eller EU. Se även [varför spårningen slutar uppdateras](guide:tracking-not-updating).

**Missad leverans.** Efter `Échec de la livraison, motif : Le destinataire n'est pas chez lui` visar Peek "Delivery attempted"; ett misslyckat försök med en annan orsak efter `motif :` visas som "Needs attention". GOFO gör upp till tre leveransförsök; om de misslyckas förvaras paketet på lagret i 14 dagar: kontakta dem inom den tiden för att boka en ny leverans, annars går paketet tillbaka till avsändaren. GOFO erbjuder inget utlämningsställe, inget byte av leveransdag och ingen retur på begäran: för att skicka tillbaka ett paket du inte längre vill ha går du via butiken. När du inte är hemma kan chauffören även lämna paketet i din brevlåda eller hos en granne: säg till GOFO i förväg om du inte vill det. För att ändra adress använder du formuläret som skickats från cs@fr.gofo.com innan paketet lämnas över till chauffören; om du inte fått det eller om länken har löpt ut, kontakta GOFO snabbt. Se [missad leverans](guide:missed-delivery) för vad du bör kontrollera.

**Försenat.** Enligt EU:s konsumentregler måste en butik leverera inom 30 dagar om ni inte kommit överens om en annan tid. Om den inte gör det ger du den en rimlig extra tidsfrist; om även den löper ut kan du häva köpet och få pengarna tillbaka.

**Markerat `Livré` men borta.** Titta först på leveransbeviset på GOFO:s spårningssida: där står det var paketet lämnades, ibland med ett foto (Peek visar det inte). Kontrollera din brevlåda, fråga grannar eller husets fastighetsskötare och anmäl det sedan snabbt till GOFO; foton av utsidan och entrén till ditt hus eller din byggnad kan påskynda utredningen men är inget krav. Butiken ansvarar för att leverera din beställning: det är butiken som ska kontakta transportören och bevisa att paketet levererats, och om den inte kan det ska den skicka varan på nytt eller återbetala dig. Mer i [levererat men inte mottaget](guide:delivered-not-received).

**Skadat.** Butiken ansvarar för alla skador från avsändning tills du tar emot paketet, även om skadan uppstod under transporten. Kontrollera paketet inför chauffören när du kan. Mer i [skadade paket](guide:damaged-parcel).

## GOFO France kundtjänst

GOFO Frances hjälpsida finns på den franska webbplatsen gofo.com, och Peek länkar till den som "Get help from GOFO France" när paketet finns hos GOFO och fyra dagar går utan ny skanning innan det är ute för leverans. Den 10 november 2026 angav den följande uppgifter för mottagare:

- **Telefon:** +33 9 70 70 90 65, måndag till fredag kl. 9.00–18.00, utom helgdagar;
- **E-post:** cs@fr.gofo.com.

Kontakta GOFO om själva leveransen: leveransbevis, nytt försök, adressen. Vid en försenad, försvunnen eller skadad beställning börjar du med butiken som skickade den, eftersom butiken ansvarar för leveransen. Ha ditt `GFFR`- eller `CIFR`-nummer och ditt ordernummer till hands.

## Spåra ett GOFO France-paket med Peek

[Peek](/) känner igen `GFFR`- och `CIFR`-nummer på egen hand. Du kan också klistra in en länk från GOFO:s franska spårningssida (på gofo.com eller gofoexpress.fr, med `id=` och numret). En `PK`-referens fungerar också: Peek frågar GOFO France om den och anger transportören så snart GOFO känner till numret.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, läser Peek GOFO:s franska spårning upp till var 10:e minut, och upp till varannan minut från kl. 6.00 lokal tid den dag GOFO skannar paketet som ute för leverans, medan GOFO:s egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars varje timme. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Den visar status, historiken med den plats GOFO anger för varje skanning, leveranstiden och platserna på en karta, och kan avisera dig vid varje skanning, bara vid viktiga steg eller bara på leveransdagen. Där GOFO bara anger en depåkod eller landet visar skanningen ingen plats. GOFO anger varje skannings lokala tid och Peek räknar om den till din tidszon; på peektracker.com och i iPhone- och Android-apparna namnger den sista raden under historiken den ("Times are in your time zone: …"). Tills GOFO visar en första skanning visar Peek "Waiting for GOFO France" och fortsätter fråga i stället för att genast kalla numret okänt. Om GOFO fortfarande inte känner till numret två dagar senare och inget annat har svarat på det, meddelar Peek detta och tillägger att det kan dröja flera dagar innan ett paket från utlandet dyker upp. På ett Peek-konto kontrolleras numret därefter på nytt bara 3 och 7 dagar efter att det lades till, och efter 14 dagar kontrolleras det inte längre, såvida inte paketet uppdateras manuellt eller dess länk öppnas. Om GOFO listar försändelsen men inte har skannat den ännu känner GOFO till numret: Peek fortsätter kontrollera och visar "Waiting for GOFO France", utan uppmaning att kontrollera numret. Peek visar GOFO:s beräknade leveransdatum tills paketet är ute för leverans, levererat, returnerat eller hos ett utlämningsställe; den visar ingen vikt och utelämnar leveransfoton och GOFO:s meddelanden. Den kan inte kontakta GOFO eller butiken åt dig.

## Frågor om GOFO-spårning

### Vad betyder "Expédition en transit vers GOFO"?

Paketet är på väg till GOFO, som ännu inte har tagit emot det. GOFO:s egen första skanning kommer härnäst: `Arrivé au site de prise en charge` eller `Votre colis a été pris en charge au centre de tri`. Till dess visar Peek paketet som "Label created".

### Är GOFO seriöst?

Ja. GOFO FRANCE är ett franskt SAS som finns i INSEE:s Sirene-register under Siren 978 559 839, verksamt sedan maj 2023, med huvudkontor i Marly-la-Ville (Val-d'Oise).

### Är GOFO samma sak som CIRRO Parcel?

I Frankrike är det för spårningsändamål ja: Peeks transportörslista ger GOFO France det andra namnet CIRRO Parcel France. En spårningstjänst som bara säger "Cirro" kan mena GOFO:s franska, italienska eller nederländska nätverk, eller Cirros egen gränsöverskridande linje som lämnar över paket till nationella postverk under deras nummer.

### Vad kan jag göra om mitt GOFO-paket är försvunnet?

Kontakta butiken. Enligt EU:s regler ansvarar den för leveransen tills paketet når dig, så om den inte kan bevisa leverans måste den skicka varan på nytt eller återbetala dig. Mer i [försvunna paket](guide:lost-parcel).

:::sources
- [GOFO France: Service client](https://www.gofo.com/fr/contact-us/) – telefon, e-post, öppettider; vanliga frågor (på franska): leveranstider, "En cours de livraison", ingen exakt tid, tullklarering, spårningen rör sig inte, leveransförsök, lager, brevlåda eller granne, inget utlämningsställe, datumändring eller retur, adressformulär och utgången länk, leveransbevis, foton för utredningen
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – hanteringsavgift på 2 € sedan den 1 november 2026
- [INSEE: Avis de situation au répertoire Sirene](https://avis-situation-sirene.insee.fr/) – GOFO FRANCE, Siren 978 559 839, SAS, verksamt sedan 26 maj 2023, huvudkontor i Marly-la-Ville
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – leverans inom 30 dagar, extra tidsfrist, skada fram till mottagande
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – butiken bevisar leverans, kontroll av paketet vid leverans
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformer, PK-referenser, länkar, franska skanningsformuleringar och kategorier, CIRRO Parcel France, vad Peek visar och utelämnar
:::
