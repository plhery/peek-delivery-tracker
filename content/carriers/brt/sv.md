---
title: Spåra BRT: nummer, statusar och missade leveranser
description: Spåra ett BRT-paket i eller från Italien: var du hittar BRTcode eller sändningsnummer, BRT:s engelska statusar, missad leverans, skåp och kontakt.
slug: brt-spara-paket
published: 2026-10-10
updated: 2026-11-20
---

BRT är en italiensk expresskurir som ingår i Geopost-koncernen precis som DPD. Spåra ett paket med länken i BRT:s SMS eller e-post, via "Where is my shipment?" på [brt.it](https://www.brt.it/en/) eller genom att klistra in numret i rutan ovan. BRT skickar numret, BRTcode, när de tar emot paketet, om avsändaren gav dem dina kontaktuppgifter.

## BRT-spårningsnummer och var du hittar det

Din BRTcode står i BRT:s SMS och e-post, på fraktsedeln och på den pappersavi som lämnas efter ett misslyckat leveransförsök. Inget meddelande? Se [var annars du hittar ett spårningsnummer](guide:find-tracking-number).

BRT:s egna sidor anger olika längder, så gå efter formen:

| Form (påhittad) | Vad det är |
| --- | --- |
| `012345678912` | 12 siffror: sändningsnumret på fraktsedeln. |
| `01234567891234` | 14 siffror: en BRTcode eller ett sändningsnummer. |
| `012345678912345` | 15 siffror: ett paket-ID som avsändaren sätter på paketet. |
| 19 siffror | En BRTcode, enligt BRT:s spårningsformulär. |

BRT:s 3-siffriga säkerhetskod, som används för att ändra en leverans, är inget spårningsnummer.

Hittades inget på brt.it? Numret kan vara felskrivet eller ännu inte i BRT:s nätverk. BRT:s [avancerade sökning](https://vas.brt.it/vas/sped_numspe_par.htm) täcker 12 månader, eller 2 månader för paket-ID.

Fjorton siffror passar även DPD i Tyskland, Schweiz och Storbritannien, och tolv passar Mondial Relay, [Colis Privé](carrier:colis-prive) och andra, så kontrollera vilken transportör som nämns i butikens mejl eller i SMS:et. Mer i [format på spårningsnummer](guide:tracking-number-formats).

## Vad BRT:s spårningsstatusar betyder

BRT:s spårning på vas.brt.it öppnas på italienska med växel till engelska; det här är dess engelska formuleringar. Rubrikerna förblir italienska: Data (datum), Ora (tid), Filiale (kontor att fråga), Evento (händelse). myBRT, dit rutan på brt.it leder, kan formulera dem annorlunda.

| BRT:s status | Vad det betyder för dig |
| --- | --- |
| `SHIPPING INFO SENT TO BRT` | BRT har avsändarens uppgifter, inte paketet ännu: en ["etikett skapad"-status](guide:tracking-statuses). |
| `COLLECTED` | BRT har hämtat paketet hos avsändaren. |
| `DEPARTED` | Det har lämnat ett BRT-kontor eller en terminal. |
| `ARRIVED AT DEPOT` | Det finns på kontoret som anges i kolumnen Filiale. |
| `FOR DELIVERY` | Det är ute med kuriren. |
| `NOTICE OF ATTEMPTED DELIVERY` | Inte levererat: ingen var hemma, så kuriren lämnade en avi. |
| `UNKNOWN/INCOMPLETE CONSIGNEE` | Inte levererat: mottagaren eller adressen hittades inte. |
| `TURMOIL` | En allmän demonstration fördröjer det just nu. |
| `PATRONAL HOLIDAY` | Skyddshelgonets helgdag på destinationsorten håller kvar paketet under dagen, innan det når leveransdepån. Ingen leverans försöks. |
| `DELIVERED` | Levererat. |
| `ARRIVED AT BRT-fermopoint` | Väntar på dig i en BRT-fermopoint-butik. |
| `COLLECTED AT BRT-fermopoint` | Utlämnat från fermopoint. |
| `ARRIVED AT BRT LOCKER` | Väntar i ett BRT-paketskåp. |
| `COLLECTED AT BRT LOCKER` | Utplockat ur paketskåpet. |
| `To collect at the parcel shop` | Utomlands: transportören som levererar har lämnat det hos ett av sina paketombud. |
| `RETURNED TO SENDER` | På väg tillbaka till avsändaren. |

`COLLECTED` ensamt är BRT:s upphämtning hos avsändaren, inte din uthämtning. I `UNKNOWN/INCOMPLETE CONSIGNEE` är mottagaren (consignee) du; BRT räknar okänd mottagare eller ofullständig adress bland sina orsaker till förvaring (nedan). Ett `DELIVERED` efter `RETURNED TO SENDER` betyder att paketet är tillbaka hos avsändaren.

## BRT-paket inte levererat: missade försök, fermopoints och paketskåp

Om du inte är hemma lämnar BRT ett meddelande via e-post, SMS eller på papper, och det nya försöket görs vanligen nästa arbetsdag. BRT:s servicecharter lägger till ett andra försök och, om det misslyckas, ett samtal från kontoret.

Med länken i BRT:s meddelande, eller i myBRT-appen eller på mybrt.it med din BRTcode och ditt postnummer eller PIN-kod, kan du kanske välja en annan dag eller tidslucka, välja en BRT-fermopoint eller kontoret, frigöra ett paket i förvaring eller ändra adressen om avsändaren tillåter det.

**I förvaring ("in giacenza").** Orsaker är bland annat frånvarande eller okänd mottagare, felaktig eller ofullständig adress och avvisat gods; spårningsdetaljen visar vilken. Frigör det från BRT:s meddelande eller spårningen. BRT ber avsändaren om instruktioner; utan skriftliga sådana säger chartern att paketet går tillbaka 10 dagar efter att avsändaren underrättats, om inte butikens avtal anger annat antal dagar. När avsändaren har lämnat instruktioner visar spårningsdetaljen om lagringskostnader tas ut, av avsändaren eller av dig; BRT publicerar inget belopp.

**På ett kontor** hämtar du det personligen eller skickar någon med egen legitimation, en kopia av din legitimation och BRT:s fullmaktsblankett.

**BRT-fermopoint**-butiker (tidningskiosker, tobaksaffärer, pappershandlar med flera, vissa öppna på helger) meddelar dig när paketet kommer och förvarar det i 10 dagar.

**BRT-paketskåp** (i butiker, köpcentrum och på bensinstationer; utomhusskåp öppna dygnet runt) tar enskilda paket upp till 20 kg: skanna QR-koden i BRT:s meddelande eller knappa in den 8-siffriga PIN-koden. Vid trasig skärm eller tom lucka använder du formuläret längst ned i BRT:s hämtningsmejl.

## BRT-paket försenat, försvunnet eller skadat

BRT kallar sina leveranstider vägledande. Om spårningen stannar frågar du butiken, som har avtalet med BRT, eller kontoret som anges i spårningen, eller väljer "The delivery is delayed" på BRT:s [Support](https://services.brt.it/en/support)-sida; se [spårning som inte uppdateras](guide:tracking-not-updating).

Vid förlust eller skada: om du betalade transportkostnaden använder du BRT:s skadeformulär med foton; om inte, kontakta avsändaren. Vid dörren ska synliga skador antecknas specifikt på fraktsedeln (BRT säger att allmänna förbehåll inte gäller), och dolda skador ska anmälas skriftligen inom 8 kalenderdagar från mottagandet för paket inom Italien.

Mottagare kan också klaga: bifoga BRT:s klagomålsblankett, en PDF på sidan [Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/), i formuläret på services.brt.it/it/form-agcom. BRT svarar inom 45 dagar. Utan tillfredsställande svar följer förlikning via conciliazioni@brt.it med Casa del Consumatore, som du måste bli medlem i (50 € per år, 25 € för tvister upp till 50 €), och därefter tillsynsmyndigheten AGCOM. För ett paket som [markerats levererat men inte mottagits](guide:delivered-not-received) kontrollerar du först med grannar och familj och använder sedan motsvarande anmälan på BRT:s supportsida; klagomålsvägen kommer efter det.

## BRT kontaktnummer och kundtjänst

BRT:s kanaler för mottagare den 5 november 2026:

- **Formulär** via BRT:s [Support](https://services.brt.it/en/support)-sida, som ersatte Contact us: välj ditt ärende (försenat, skadat, levererat men inte mottaget och så vidare) för att nå ett anmälningsformulär. Den visar inget telefonnummer.
- **Gratisnummer** 800 278 708, måndag till fredag kl. 8.30–18.30, enligt BRT:s italienska servicecharter. BRT anger inte om det fungerar från utlandet.
- **E-post** assistenzaclienti@brt.it, också enligt chartern, med förnamn, efternamn, postnummer för avsändning och leverans samt BRTcode — annars svarar inte BRT.
- **Chatt** på brt.it, eller ditt **kontor**, via [kontorssökaren](https://services.brt.it/en/customer-service/search-for-a-branch).

Bolognanumret på BRT:s dokument är dess kontor, inte kundtjänst.

> Den 16 april 2026 varnade BRT för falska SMS och e-postmeddelanden i sitt namn, till exempel om missade leveranser. Kontrollera avsändaren och klicka inte på länkar och öppna inte bilagor om du är osäker.

## Spåra BRT-paket med Peek

[Peek](/) känner igen BRT:s 12-, 14- och 15-siffriga nummer samt dess paket-ID som börjar med `EOB`. För ett `EOB`-ID och de flesta 15-siffriga nummer är BRT den enda transportör Peek frågar, oavsett ditt land; för 12 siffror frågar den BRT tillsammans med andra transportörer som använder formen. För 14 siffror frågar den BRT direkt, bredvid DPD:s nätverk, om ditt land är Italien (i iPhone- och Android-apparna den region telefonen är inställd på; i en webbläsare det land du lägger till paketet från); annars frågar den normalt DPD:s nätverk och andra transportörer först, och BRT bara om ingen av dem känner till numret. Länkar från vas.brt.it med `brtCode=` fungerar också; 19-siffriga BRTcode och mybrt.it-länkar gör det inte.

Peek visar BRT:s engelska statusar, utom att hämtning i paketskåp eller fermopoint visas som "Delivered". Med Peek inställt på italienska ser du BRT:s italienska formuleringar i stället, och "Consegnata" vid leverans; ett paket med en skanning som Peek bara känner på engelska, till exempel ett skåps, förblir på engelska. Den sätter ut platsen för varje skanning på en karta, visar vikten och kan avisera dig när statusen ändras. Den utelämnar avsändare, mottagare, butiksreferens, antal kollin och volym. Den visar inga uppgifter om utlämningsställe. BRT ger ingen beräknad dag, men för ett 14-siffrigt nummer kan Peek visa leveransberäkningen från DPD:s spårning, som också läser BRT:s nummer, eller från Chronopost om Chronopost förde paketet till Italien. Beräkningen försvinner när dagen har passerat, eller tidigare om BRT levererar eller returnerar paketet, lämnar det hos ett ombud, gör ett misslyckat leveransförsök eller rapporterar ett problem. BRT:s skanningstider saknar tidszon: Peek läser dem i italiensk tid, eller i en depås lokala tid utomlands, och listar BRT:s egen historik i BRT:s ordning.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 10:e minut, och upp till varannan minut den dag paketet går ut för leverans, från kl. 6.00 lokal tid eller, när DPD:s eller Chronoposts beräkning anger en tidslucka, från en halvtimme innan den öppnar, medan BRT:s eller DPD:s egen spårning svarar (var 5:e minut när DPD:s spårning kräver en webbläsare; enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars varje timme. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans.

## Frågor om BRT-spårning

### Var är min BRT-sändning?

BRT:s senaste spårningsrad berättar det: `ARRIVED AT DEPOT` anger kontoret som har det, `FOR DELIVERY` betyder att det är ute med kuriren. Inget ännu? Det kanske inte har nått BRT.

### Är BRT samma sak som DPD?

Inte riktigt: båda är varumärken inom Geopost-koncernen. För ett paket som lämnar Italien via DPD:s nätverk länkar BRT:s spårningsdetalj till DPD:s spårning.

### Hur lång tid tar BRT på sig att leverera?

Normalt 24 till 48 timmar i Italien, enligt BRT, plus 12 till 24 timmar för Kalabrien, Sicilien, Sardinien och orter över 800 km bort; 48 till 72 timmar till de flesta europeiska länder.

### Var finns närmaste BRT-paketombud?

BRT:s [fermopoint-sökning](https://www.brt.it/en/brt-fermopoint/) hittar närmaste BRT-fermopoint-butiker. Paket över 20 kg kan inte skickas till en sådan butik.

:::sources
- [BRT: FAQ](https://www.brt.it/en/customer-service/faq/) – BRTcode, leveranser, förvaring, tider, skador
- [BRT: Codes and Support](https://www.brt.it/en/customer-service/codes-and-support/) – var BRTcode finns
- [BRT: Home](https://www.brt.it/en/) – "Where is my shipment?"
- [BRT: Rintraccia spedizione](https://vas.brt.it/vas/sped_numspe_par.htm) – längder, sökfönster
- [BRT: Shipment detail help](https://vas.brt.it/vas/aiuto/aiuto.hsm?urlaiuto=sped_det_show.htm&lang=en) – förvaring, avgifter, kontor, DPD
- [BRT: Privati](https://www.brt.it/it/privati/) – myBRT, fermopoint-sökare
- [BRT: BRT-fermopoint](https://www.brt.it/en/brt-fermopoint/) – butiker, helger, 10 dagar
- [BRT: Locker](https://www.brt.it/en/network/locker/) – QR-kod, PIN, gränser
- [BRT: Branch pickup FAQ](https://www.brt.it/en/faq/can-i-pick-up-my-shipment-at-a-brt-branch/) – ombud
- [BRT: Support](https://services.brt.it/en/support) – anmälningsformulär, förseningar, levererat men inte mottaget
- [BRT: Carta dei servizi PDF](https://www.brt.it/wp-content/uploads/sites/275/2026/11/261105-Carta-dei-Servizi.pdf) – försök, förvaring, skador, kontakter, 45 dagar
- [BRT: Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) – klagomål, förlikning, AGCOM
- [BRT: Modulo di Reclamo](https://www.brt.it/wp-content/uploads/sites/275/2026/02/2.-Modulo-Reclamo.pdf) – mottagare får lämna in
- [BRT: Conciliation instructions](https://www.brt.it/wp-content/uploads/sites/275/2026/02/3.-Modulo-di-Conciliazione-con-istruzioni.pdf) – medlemsavgift
- [BRT: Condizioni generali](https://www.brt.it/wp-content/uploads/sites/275/2026/01/CONDIZIONI-GENERALI-CONTRATTO-TARIFFARIO_IT_CON-LOGO_REV-31.pdf) – avtalade förvaringsdagar
- [BRT: Alert phishing](https://www.brt.it/en/news/2026/04/16/alert-phishing-sms-email/) – falska meddelanden
- [DPD: Home](https://www.dpd.com/en/) – Geoposts varumärken
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vad Peek läser, DPD:s och Chronoposts tidsluckor
- [Peek: Routing](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – hur ofta Peek kontrollerar: upp till var 10:e minut medan paketet är öppet eller på leveransdagen med aviseringar på, var 2:a eller 5:e på utkörning, en halvtimme före en tidslucka, varje timme via spårningstjänster (upp till var 15:e minut på utkörning), annars varje timme
:::
