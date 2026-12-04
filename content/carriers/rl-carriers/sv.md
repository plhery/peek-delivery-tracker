---
title: R+L Carriers spårning: PRO-nummer, statusar och reklamation
description: Spåra en fraktsändning med R+L Carriers via PRO-nummer: format och kontrollsiffra, Shipment Delayed och Not Found, 800-543-5589 samt reklamation.
slug: rl-carriers-spara-paket
published: 2026-12-04
updated: 2026-12-04
---

Spåra en amerikansk fraktsändning från R+L Carriers (R&L Carriers) med dess PRO-nummer: nio siffror, eller två bokstäver och sju siffror, som slutar med en kontrollsiffra (ibland skrivet med bindestreck eller ett inledande `I`). Klistra in PRO-numret i rutan ovan, eller ange upp till 25 PRO-nummer eller upphämtnings-ID:n på sidan för shipment tracing på rlcarriers.com. Om godset är försenat, saknas eller är skadat, börja med butiken eller avsändaren som bokade det, eller ring R+L Carriers på 800-543-5589.

## R+L Carriers spårningsnummer: PRO-numret

R+L:s spårning söker upp gods med dess PRO-nummer. Peek känner till dessa former för det. Med påhittade siffror:

| Nummer (påhittat) | Vad det är |
| --- | --- |
| `48291057-3` | Nio siffror, den sista en kontrollsiffra, här skriven efter ett bindestreck. |
| `482910573` | Samma PRO-nummer utan bindestrecket. |
| `RL482910-5` | Två bokstäver och sju siffror, den sista en kontrollsiffra. Det kan även skrivas utan bindestreck. |
| `I482910573` | Ett PRO-nummer så som R+L:s spårning skriver det, med ett `I` framför. `I` är inte en del av numret: Peek tar PRO-numret med eller utan det. |

R+L:s spårning kontrollerar den sista siffran, så en felskriven siffra kan fångas upp (se nedan). Peek tar bort mellanslag och bindestreck innan det frågar R+L. Dess katalog känner också till R+L Carriers som R&L Carriers, R and L Carriers och RL Carriers.

**Var du hittar det.** I butikens leveransmejl eller på din ordersida; för gods mellan företag, fråga företaget som skickade det. Se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

**Andra transportörer med samma form.** Enbart nio siffror passar även [TNT](carrier:tnt), TForce Freight och XPO, och ett `I` följt av nio siffror passar [Australia Post](carrier:australia-post). Om ditt mejl nämner någon av dem, spåra där. Mer i [format på spårningsnummer](guide:tracking-number-formats).

## Vad R+L Carriers spårningsstatusar betyder

R+L:s spårning sammanfattar sändningen ovanför historiken och listar sedan varje rad med datum och klockslag. Terminaler anges med ort och delstat. Raderna bär ingen kod: Peek läser deras lydelse. I den ordning en sändning möter dem, där punkterna står för ort och delstat eller en terminal:

| R+L säger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Picked Up in …` | R+L har hämtat godset hos avsändaren, i avsändarens ort. Peek visar hela lydelsen, men tar inte orten som radens plats. | "Received by carrier" |
| `Arrived at origin terminal` | Det har nått R+L-terminalen på avsändarens sida. | "In transit" |
| `Departed … in route to …` | Det har lämnat en terminal på väg till nästa, eller till destinationsterminalen. | "In transit" |
| `Arrived at …` | Det har nått en terminal längs vägen, angiven med ort. | "In transit" |
| `Arrived at destination terminal` | Det är på terminalen på din sida, sista stoppet före leverans. | "In transit" |
| `Shipment Delayed` | Något har hållit upp det. R+L:s sammanfattning kallar då sändningen försenad och behåller en förväntad leveransdag. | "In transit" |
| `Delivered` | Levererat. | "Delivered" |

**Sammanfattningen.** Ovanför raderna kallar R+L:s spårning sändningen på väg, försenad eller levererad. När den sammanfattningen ligger längre fram än raderna följer Peek sammanfattningen: en sändning sammanfattad som levererad visar "Delivered" även om den nyaste raden inte säger det. När spårningen har en sammanfattning men inga rader än, visar Peek enbart statusen.

Peeks kod känner inte till någon R+L-lydelse för ute för leverans, missad leverans, problem eller retur. Övriga rader följer de regler Peek använder för varje transportör. En rad som ingen av dem tolkar visas ändå som den är skriven och räknas som nyhet om att godset rör sig ("In transit"); efter en leverans ändrar den ingenting. Mer i [spårningsstatusar förklarade](guide:tracking-statuses).

## Hur R+L Carriers levererar

Medan godset är i rörelse ger R+L:s spårning en förväntad leveransdag, och Peek visar den tills sändningen är levererad. R+L:s spårning anger ingen annan transportör för leveransen och Peeks kod lämnar inte över sändningen till någon.

Den här sidan anger inga leveranstider, tidsbokningar, försök eller regler för att hämta gods på en terminal. Fråga butiken eller företaget som bokade frakten hur och när det kommer till din dörr: de har bokningen hos R+L.

## R+L Carriers-sändning ej hittad, sen, skadad eller förlorad

**Hittas inte.** För ett PRO-nummer den inte känner till svarar R+L:s spårning `No records found for Number:` följt av PRO-numret med ett `I` framför. Peek visar då "Waiting for R+L Carriers" för ett PRO-nummer under R+L Carriers och frågar igen senare. Kontrollera varje siffra mot butikens mejl. Om numret stämmer, fråga avsändaren om R+L har hämtat upp godset.

**En siffra är fel.** För ett PRO-nummer vars kontrollsiffra inte stämmer svarar R+L:s spårning med PRO-numret följt av `Pro number failed check digit validation.` Peek visar då "Check the tracking number". Jämför numret, siffra för siffra, med butikens mejl eller frakthandlingarna.

**Försenad eller uppdateras inte.** Efter `Shipment Delayed` håller Peek sändningen på "In transit" med R+L:s förväntade dag. Efter fyra dagar utan ny rad får en sändning med "Received by carrier" eller "In transit" en markering med dagen för sin senaste rad ("No tracking update since Mon 12 Oct"). Fråga butiken eller avsändaren. Se [spårning som inte uppdateras](guide:tracking-not-updating).

**Skadad, ofullständig eller förlorad.** Meddela butiken eller avsändaren först: de bokade frakten. För gods som ett åkeri transporterar mellan amerikanska delstater fastställer federal lag dessa regler:

- Transportören ansvarar för faktisk förlust eller skada på godset gentemot den som enligt kvittot eller fraktsedeln (bill of lading) har rätt till ersättning. Ansvaret kan vara begränsat till ett värde som avsändaren uppgett eller skriftligen avtalat med transportören.
- En transportör får inte ge kortare tid än 9 månader för att lämna in ett krav, eller kortare än 2 år för att gå till domstol, räknat från den dag den skriftligen avslår någon del av kravet. Fraktsedeln eller avtalet anger den faktiska tidsgränsen.
- Ett krav är en skriftlig begäran, inlämnad till transportören inom dessa tidsgränser, som identifierar sändningen, håller transportören ansvarig och begär ett angivet eller bestämbart belopp. En anteckning om skada eller brist på leveranskvittot räknas inte i sig som ett krav.
- När transportören behöver dem följer fraktsedeln, bevis på fraktkostnaderna och fakturan med kravet. För ett helt kolli eller en sändning som aldrig kom fram, om transportören inte kan bekräfta förlusten på annat sätt, får den en bestyrkt skriftlig försäkran från mottagaren (consignee) om att godset inte anlänt från någon annan källa.
- Transportören bekräftar ett krav skriftligen inom 30 dagar. Den betalar, avslår eller lämnar ett fast skriftligt erbjudande inom 120 dagar; om den inte kan det skriver den om kravets status då och därefter var 60:e dag.

Om spårningen säger `Delivered` och inget har kommit, se [levererat men inte mottaget](guide:delivered-not-received). Mer i [skadade paket](guide:damaged-parcel) och [förlorade paket](guide:lost-parcel).

## R+L Carriers kundtjänst och kontakt

Enligt R+L Carriers webbplats den 17 november 2026:

- **Telefon:** 800-543-5589, numret som R+L anger högst upp på sina sidor.
- **R+L Cares:** ett formulär på R+L:s webbplats för ett olöst ärende, en fråga eller synpunkter; R+L uppger att det går direkt till företagsledningen.
- **Krav:** R+L:s webbplats länkar till Cargo Claims, dess anvisningar för att lämna in en godsskadeanmälan.

R+L transporterar godset åt den som bokade det, så fråga dem först: butiken vid en nätbeställning, det avsändande företaget vid frakt mellan företag. De har bokningen och kan ta upp ärendet med R+L.

## Spåra en R+L Carriers-sändning med Peek

Formen på ett niosiffrigt PRO-nummer talar inte om för Peek att det är R+L:s: nio siffror passar andra transportörer också. Klistra in det ändå: Peek följer mer än 4 500 transportörer. För två bokstäver och sju siffror frågar Peek R+L direkt och visar "R+L Carriers has this parcel." när R+L känner till PRO-numret. För nio siffror inskrivna med bindestreck före kontrollsiffran listar Peek R+L bland de transportörer som passar och frågar det tillsammans med TNT, TForce Freight och XPO. Peek tar bort bindestrecket när du lägger till numret, och för nio siffror utan bindestreck frågar det TNT, TForce Freight och XPO när numret klarar deras kontroll, men inte R+L: tryck på "Change" och sök efter R+L Carriers på namn. På en sändning du redan har lagt till använder du "Change carrier". Om en spårningstjänst sedan visar att godset rör sig och nämner R+L Carriers placerar Peek sändningen under R+L och frågar R+L:s spårning vid senare kontroller.

Med `I` framför passar numret R+L Carriers och Australia Post: Peek frågar R+L, inte Australia Post, och placerar sändningen under R+L när R+L känner till PRO-numret. En länk till R+L:s sida för shipment tracing med PRO-numret i (`pro=`) fungerar också: Peek anger R+L direkt ("Detected carrier").

Peek frågar R+L:s spårning med enbart PRO-numret: inget konto eller postnummer. Det visar statusen, varje rad (med terminalens ort och delstat när raden nämner dem), den förväntade leveransdagen och vikten i dina egna enheter (R+L anger pund). Det visar dig mottagarens namn och, medan sändningen är på väg, mottagarens ort på kartan (en delad länk utelämnar båda). Det utelämnar antal kollin, referenser, avsändaren, resten av mottagarens adress, fraktsedelsnumret och dokument. R+L:s spårning ger Peek inget leveransbevis. "Open the R+L Carriers website", på sändningens sida, öppnar PRO-numret i R+L:s spårning.

När R+L:s spårning inte kan nås eller inte kan läsa sändningen frågar Peek [spårningstjänster](guide:universal-tracker) och visar deras historik, med deras egna ord.

R+L:s rader har datum och klockslag men ingen tidszon. Peek läser var och en efter klockan i terminalens ort, annars i terminalens delstat (den huvudsakliga där en delstat har fler än en), annars efter raden före eller efter, annars i Eastern Time, och visar varje tid i din enhets tidszon.

Peek kontrollerar upp till var 10:e minut medan du har sändningen öppen, eller på leveransdagen med aviseringar på, medan R+L:s egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut på leveransdagen); annars, och så snart en sändning inte haft någon ny rad på två dagar (12 timmar medan den fortfarande visar "Label created" eller "Received by carrier"), kontrollerar det varje timme, och var 6:e timme efter sju dagar utan nyheter vid "Label created". När sändningens aviseringar är avstängda och ingen har öppnat Peek eller sändningens länk den senaste timmen, kontrollerar Peek den var 6:e timme, även när den är ute för leverans. Det kan avisera dig om "Every scan", "Important steps" eller "Delivery only". Peek kan inte kontakta R+L, butiken eller avsändaren åt dig, boka en leverans eller lämna in ett krav.

## Frågor om R+L Carriers-spårning

### Vad är ett R+L Carriers PRO-nummer och var hittar jag det?

Ett PRO-nummer är R+L Carriers fraktspårningsnummer: nio siffror, eller två bokstäver och sju siffror, där den sista siffran är en kontrollsiffra (ibland visad efter ett bindestreck, eller med ett inledande `I` på R+L:s spårning). Du får det från butikens leveransmejl eller från företaget som bokade frakten.

### Varför säger R+L Carriers "No records found for Number" eller att kontrollsiffran misslyckades?

`Pro number failed check digit validation.` betyder att minst en siffra skrevs fel: jämför varje siffra med leveransmejlet. `No records found for Number:` betyder att R+L:s spårning inte har någon post ännu — kontrollera att mejlet nämner R+L Carriers och fråga avsändaren om R+L har hämtat upp godset.

### Vad betyder "Shipment Delayed" i R+L Carriers spårning?

Något har hållit upp godset på vägen, och raden anger ingen orsak. R+L:s sammanfattning markerar sändningen som försenad samtidigt som den behåller en förväntad leveransdag, och Peek håller den på "In transit" — fråga butiken eller avsändaren om en uppdatering.

### Vad är telefonnumret till R+L Carriers kundtjänst?

Ring 800-543-5589 (angivet högst upp på R+L Carriers webbplats), eller skicka in formuläret R+L Cares på rlcarriers.com för olösta ärenden. För en nätbeställning, kontakta butiken eller avsändaren först eftersom de har fraktbokningen.

### Hur länge har jag på mig att lämna in ett fraktkrav till R+L Carriers?

För mellanstatlig frakt i USA tillåter federal lag (49 U.S.C. 14706 och 49 CFR Part 370) inte en transportör att ge kortare än 9 månader för att lämna in ett skriftligt krav, eller kortare än 2 år för att stämma efter att den skriftligen avslagit någon del av det, och fraktsedeln eller avtalet anger den faktiska gränsen; transportörer måste bekräfta ett krav inom 30 dagar och lösa eller uppdatera det inom 120 dagar. Börja med den som bokade frakten och se R+L:s sida Cargo Claims.

:::sources
- [Universal Parcel Scraper: R+L Carriers](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/rl-carriers) – namn, PRO-former och `I` framför, spårningslänkar, spårningens lydelser och steg, sammanfattningen, svar vid ej hittat och kontrollsiffra, förväntad leveransdag, vikt, tidszoner, vad Peek utelämnar
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – transportörer som delar formerna, ingen överlämning, spårningstjänster som reserv
- [R+L Carriers: Shipment Tracing](https://www.rlcarriers.com/freight/shipping/shipment-tracing) – PRO-nummer eller upphämtnings-ID, upp till 25 nummer, andra referenser med MyRLC (läst 17 november 2026)
- [R+L Carriers: R+L Cares](https://www.rlcarriers.com/contact/rl-cares) – formuläret för problem, frågor och synpunkter, skickat till R+L:s företagsledning; 800-543-5589 högst upp på sidan; länken Cargo Claims till anvisningar för att lämna in en godsskadeanmälan (läst 17 november 2026)
- [GovInfo: 49 U.S.C. 14706, Liability of carriers under receipts and bills of lading](https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleIV-partB-chap147-sec14706.htm) – ansvar mot den berättigade enligt fraktsedeln, begränsat värde, 9 månader för krav och 2 år för stämning
- [GovInfo: 49 CFR Part 370, Investigation and voluntary disposition of loss and damage claims and processing salvage](https://www.govinfo.gov/content/pkg/CFR-2025-title49-vol5/xml/CFR-2025-title49-vol5-part370.xml) – vad ett krav innehåller, anteckningar på leveranskvitton, styrkande handlingar, 30, 120 och 60 dagar
:::
