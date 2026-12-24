---
title: GOFO Canada spårning: GFCA-nummer, statusar och förseningar
description: Spåra ett GOFO-paket i Kanada: hur ett GFCA-nummer ser ut, vad GOFO:s skanningar betyder i Peek och vad du gör vid försening, missad leverans eller förlust.
slug: gofo-canada-spara-paket
published: 2026-12-04
updated: 2026-12-24
---

GOFO Canada är GOFO:s kanadensiska nätverk – en pakettransportör med nätverk i flera länder – och det använder samma spårningssystem som GOFO i USA. GOFO uppger att det kanadensiska nätverket är igång i Toronto och Vancouver, med mer täckning på väg. Numren börjar med `GFCA`: spåra ett på GOFO:s kanadensiska spårningssida, på gofo.com, eller klistra in det i rutan ovan. Inget nummer ännu? Se [hur du hittar ett spårningsnummer](guide:find-tracking-number).

## GOFO Canada-spårningsnummer: så ser det ut

Peek placerar ett nummer under GOFO Canada när det har denna form, med stora eller små bokstäver, med eller utan mellanslag:

| Form (påhittad) | Vad det är |
| --- | --- |
| `GFCA48291736405829` | GFCA följt av 14 siffror, GOFO Canadas fraktsedelsnummer. Peek läser ett O som skrivs direkt efter GFCA som en nolla |

GOFO ger också varje paket ett spårningsnummer, som antingen upprepar `GFCA`-fraktsedeln eller är butikens egen referens. Peek följer enbart `GFCA`-fraktsedeln, så det är numret du ska klistra in.

**Nummer som ser likadana ut.** GOFO:s andra nätverk har sina egna former. `GFUS` och 14 siffror, `GF` och 13, `CR` och 12, eller `MGP` och 13 hör till [GOFO Express](carrier:gofo) i USA; `GFFR`- och `CIFR`-nummer till [GOFO France](carrier:gofo-fr); `GFIT`- och `CIIT`-nummer till [GOFO Italy](carrier:gofo-it); `GFNL`- och `GFES`-nummer till GOFO:s nederländska och spanska nätverk. Inget av dem är ett nummer för GOFO Canada. Mer om att skilja format åt: [format på spårningsnummer](guide:tracking-number-formats).

## GOFO Canada-spårningsstatusar förklarade

GOFO Canada använder GOFO US:s skanningskoder, och Peek läser dem med samma mappning. Ett kanadensiskt paket möter vanligtvis dessa skanningar, i ordning:

| GOFO:s skanning | Peeks steg | Vad det betyder för dig |
| --- | --- | --- |
| `Shipping Label Created` | Label created | Butiken har skapat etiketten. GOFO har inte paketet än. |
| `Arrived at GOFO Regional Hub` | In transit | Det har nått ett av GOFO:s regionala nav. |
| `Loaded on Vehicle` | In transit | Lastat för transporten mellan GOFO:s anläggningar, på väg till en leveransstation. |
| `Arrived at GOFO Delivery Station` | In transit | På GOFO-stationen som levererar det. GOFO uppger att leverans vanligtvis sker inom 1–2 kalenderdagar. |
| `Out for Delivery` | Out for delivery | Hos föraren. |
| `Delivered` | Delivered | Levererat. |

Eftersom koderna delas visas en rad som förekommer på GOFO:s amerikanska paket på samma sätt om den dyker upp på ett kanadensiskt. `Delivery Exception, Business Closed` är ett misslyckat försök och visas som "Delivery attempted"; orsaken efter kommatecknet varierar. `Label Cancelled` betyder att etiketten makulerades efter att den skapats och inget paket är på väg under det numret; Peek visar det som "Needs attention".

GOFO lägger till sitt supporttelefonnummer och sin e-postadress i vissa skanningsrader; Peek tar bort den raden, precis som GOFO:s egen spårningssida gör. En leveransskanning visas som GOFO skriver den: `Delivered`, med allt som GOFO lägger till efter kommatecknet.

## GOFO Canada-paket försenat, missat eller borta

**Rör sig inte.** Om bara `Shipping Label Created` visas har GOFO inte paketet än: butiken måste fortfarande lämna in det, och från nästa dag säger Peek "The sender hasn’t handed it to GOFO Canada yet." Peek fortsätter fråga GOFO, och om fyra dagar går utan en ny skanning när GOFO väl har paketet, innan det är ute för leverans, talar paketets sida i Peek om det. Mer om [spårning som inte uppdateras](guide:tracking-not-updating).

**Missad leverans.** Ett misslyckat försök visas som "Delivery attempted", med GOFO:s orsak i skanningsraden. GOFO säger att ett paket som var ute för leverans vanligtvis får ett nytt försök inom 24 timmar; vid ett adressproblem, som ett saknat lägenhetsnummer, kan det gå tillbaka till det lokala lagret medan adressen kontrolleras. Vad som händer sedan avgörs av GOFO och butiken: se [missade leveranser](guide:missed-delivery) för vad du kan kontrollera. Om ett sms ber dig betala för att få ett GOFO-paket utkört igen, läs [bluff-sms om leveranser](guide:delivery-scam-texts) innan du klickar på något.

**Levererat men inte mottaget.** Peek visar när GOFO skannade paketet som levererat, med de uppgifter GOFO lägger till i sin leveransrad, men inte GOFO:s leveransfoto. GOFO:s egen spårningssida på gofo.com/ca/track visar leveransbeviset, i de flesta fall ett foto på var paketet lämnades; den frågar efter mottagarnamnet som användes för beställningen. Titta runt bostaden först: kring brevlådan eller vid ett gemensamt postfack, och kolla med en granne, någon du bor med eller byggnadens vaktmästare eller säkerhetspersonal. Är det fortfarande borta, anmäl det till GOFO (se kontakterna nedan), gärna med ett foto på utsidan av ditt hem eller din byggnad, och kontakta butiken med ditt ordernummer och `GFCA`-numret. Se [levererat men inte mottaget](guide:delivered-not-received).

**Försenat eller förlorat.** Fråga butiken som skickade det: den har din beställning och dess fraktuppgifter, och GOFO säger att avsändaren kan skicka in en förfrågan till GOFO åt dig. Se [förlorade paket](guide:lost-parcel) för vad du ska fråga. Om paketet är på väg tillbaka till butiken, se [returnerat till avsändaren](guide:returned-to-sender): GOFO säger att ett returnerat paket inte kan stoppas på vägen, så be butiken om en ersättningsvara eller en ny försändelse.

Beställt från Temu eller Shein? Se [Temu-beställningar](guide:temu-orders) och [Shein-beställningar](guide:shein-orders). För importavgifter, se [tull](guide:customs).

## GOFO Canada kundtjänst

Vid en försenad, saknad eller skadad beställning, börja med butiken som skickade den och ha ditt `GFCA`-nummer och ordernummer till hands. GOFO:s egna kanadensiska sidor finns på gofo.com.

För leveransproblem eller spårningsfrågor listar GOFO dessa kanaler på sin [kanadensiska kundtjänstsida](https://www.gofo.com/ca/customer-service):

- **E-post:** tracking@mail.gofo.com för spårning och complaints@mail.gofo.com för klagomål; i sina FAQ-svar anger GOFO även cs@mail.gofo.com
- **Telefon (hjälplinje för mottagare):** +1 (949) 688-6032, måndag till fredag 09.00–21.00, lördag och söndag 11.00–19.00 (GOFO anger ingen tidszon).
- **WhatsApp:** +1 (787) 469-5811, måndag till fredag 09.00–21.00, lördag och söndag 11.00–20.00, Eastern Time.
- **Online:** ett formulär som frågar efter fraktsedelsnumret, och en chatt, båda på samma sida.

## Spåra ett GOFO Canada-paket med Peek

[Peek](/) känner igen ett GOFO Canada-nummer på formen: `GFCA` och 14 siffror, med stora eller små bokstäver, med eller utan mellanslag. En GOFO Canada-spårningslänk från gofo.com med `searchID=` och numret fungerar också. Peek följer bara `GFCA`-fraktsedeln, inte butikens referens.

Peek läser GOFO Canadas egen spårning: statusen, varje skanning med sin tid samt den ort och provins som GOFO anger för den, dessa platser på en karta, leveranstiden och destinationslandet. Skanningar visas som GOFO skriver dem, utan supportraden. Peek visar GOFO:s förväntade leveransdatum tills paketet är ute för leverans, levererat, returnerat eller hos ett ombud, och utelämnar leveransfoton, koordinater och vikt.

Medan du har paketet öppet i Peek, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 30:e minut, även när det är ute för leverans (enbart via spårningstjänster varje timme, och var 3:e timme efter en tyst dag, tills det är ute för leverans). Annars kontrollerar det varje timme. Det väntar en timme efter en misslyckad kontroll, och en manuell uppdatering väntar lika länge. Efter 12 timmar med bara "Label created" eller "Received by carrier", eller två dagar utan nyheter, kontrollerar det varje timme, och var 6:e timme efter sju dagar vid "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans.

När den senaste skanningen är fyra dagar gammal och paketet fortfarande står på "Label created", "Received by carrier" eller "In transit", markerar Peek det med den skanningens dag, som "No tracking update since Mon 12 Oct". Paketets sida säger då "Parcels often go quiet on long flights, at customs or over a weekend.", med en länk "Get help from GOFO Canada" till GOFO:s kanadensiska kundtjänstsida. Efter tre veckor utan ny skanning står det "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." Ett paket som bara visar `Shipping Label Created` får ingen av dessa notiser: Peek säger "The sender hasn’t handed it to GOFO Canada yet."

Peek kan avisera dig vid "Every scan", "Important steps" eller "Delivery only". Det kan inte boka en ny utkörning eller kontakta GOFO eller butiken åt dig.

## Frågor om GOFO Canada-spårning

### Är GOFO Canada seriöst?

Corporations Canada listar GOFO EXPRESS CANADA INC. som ett aktivt federalt bolag, nummer 1807362-7, med säte i Mississauga, Ontario. Det kom under Canada Business Corporations Act i juli 2026, fortsatt från Ontario. GOFO har även nätverk i USA, Frankrike, Italien, Nederländerna och Spanien, som Peek spårar separat.

### Vad betyder "Loaded on Vehicle"?

GOFO har lastat paketet för transporten mellan två av sina anläggningar, innan det når leveransstationen som kör ut det till dig. Nästa skanning är vanligtvis `Arrived at GOFO Delivery Station`, därefter `Out for Delivery`.

### Varför fungerar inte mitt GOFO-spårningsnummer?

Kontrollera formen först: ett GOFO Canada-nummer är `GFCA` och 14 siffror. Ett `GFUS`-, `GFFR`- eller `GFIT`-nummer hör till GOFO:s amerikanska, franska eller italienska nätverk, som Peek spårar under eget namn. Om ett `GFCA`-nummer ändå inte hittar något, kontrollera det mot butikens fraktmejl och fråga sedan butiken.

:::sources
- [Corporations Canada: GOFO EXPRESS CANADA INC.](https://ised-isde.canada.ca/cc/lgcy/fdrlCrpDtls.html?corpId=18073627) – aktivt federalt bolag 1807362-7, fortsatt från Ontario under CBCA 2026-07-08, säte i Mississauga
- [Universal Parcel Scraper: GOFO Canada](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gofo-ca) – nummerform, länkar, skanningsformuleringar och steg delade med GOFO US, supportraden, vad Peek behåller och utelämnar, GOFO US:s MGP-nummer, GOFO Canadas hjälplänk
- [GOFO Canada: Customer Service](https://www.gofo.com/ca/customer-service) – e-post, mottagarnas hjälplinje och öppettider, WhatsApp, formulär och chatt; leveransbevis, var man ska leta, nytt försök inom 24 timmar, 1–2 dagar från en leveransstation, förseningar och förluster via avsändaren, returer kan inte stoppas
- [GOFO Canada](https://www.gofo.com/ca) – igång i Toronto och Vancouver, mer täckning på väg
:::
