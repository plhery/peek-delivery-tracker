---
title: BRT sporing: numre, statusser og missede leveringer
description: Spor en BRT-pakke i eller fra Italien: hvor du finder BRTcode eller forsendelsesnummer, BRT's engelske statusser, misset levering, bokse og kontakt.
slug: brt-spor-pakke
published: 2026-10-10
updated: 2026-11-20
---

BRT er en italiensk ekspreskurér, der ligesom DPD er en del af Geopost-koncernen. Spor en pakke med linket i BRT's SMS eller e-mail, med "Where is my shipment?" på [brt.it](https://www.brt.it/en/) eller ved at indsætte nummeret i feltet ovenfor. BRT sender det nummer, BRTcode, når den overtager pakken, hvis afsenderen gav dine kontaktoplysninger.

## BRT-sporingsnummer og hvor du finder det

Din BRTcode står i BRT's SMS og e-mails, på fragtbrevet og på den papirseddel, der lægges efter et mislykket forsøg. Ingen besked? Se [hvor du ellers finder et sporingsnummer](guide:find-tracking-number).

BRT's egne sider er uenige om længden, så gå efter formen:

| Form (opdigtet) | Hvad det er |
| --- | --- |
| `012345678912` | 12 cifre: forsendelsesnummeret på fragtbrevet. |
| `01234567891234` | 14 cifre: en BRTcode eller et forsendelsesnummer. |
| `012345678912345` | 15 cifre: et pakke-ID, som afsenderen sætter på pakken. |
| 19 cifre | En BRTcode, ifølge BRT's sporingsformular. |

BRT's 3-cifrede sikkerhedskode, der bruges til at ændre en levering, er ikke et sporingsnummer.

Intet fundet på brt.it? Nummeret kan være tastet forkert eller endnu ikke i BRT's netværk. BRT's [avancerede søgning](https://vas.brt.it/vas/sped_numspe_par.htm) dækker 12 måneder, eller 2 måneder for pakke-ID'er.

Fjorten cifre passer også til DPD i Tyskland, Schweiz og Storbritannien, og tolv passer til Mondial Relay, [Colis Privé](carrier:colis-prive) og andre, så tjek hvilken transportør butikkens e-mail eller SMS nævner. Mere i [formater for sporingsnumre](guide:tracking-number-formats).

## Hvad BRT's sporingsstatusser betyder

BRT's sporing på vas.brt.it åbner på italiensk med skift til engelsk; her er dens engelske formuleringer. Overskrifterne forbliver italienske: Data (dato), Ora (tid), Filiale (afdeling man kan spørge), Evento (hændelse). myBRT, hvortil feltet på brt.it fører, kan formulere dem anderledes.

| BRT's status | Hvad det betyder for dig |
| --- | --- |
| `SHIPPING INFO SENT TO BRT` | BRT har afsenderens oplysninger, ikke pakken endnu: en ["label oprettet"-status](guide:tracking-statuses). |
| `COLLECTED` | BRT har afhentet den hos afsenderen. |
| `DEPARTED` | Den har forladt en BRT-afdeling eller et knudepunkt. |
| `ARRIVED AT DEPOT` | Den er i afdelingen nævnt i kolonnen Filiale. |
| `FOR DELIVERY` | Den er ude med kuréren. |
| `NOTICE OF ATTEMPTED DELIVERY` | Ikke leveret: der var ingen hjemme, så kuréren lagde en seddel. |
| `UNKNOWN/INCOMPLETE CONSIGNEE` | Ikke leveret: modtageren eller adressen blev ikke fundet. |
| `TURMOIL` | En offentlig demonstration forsinker den lige nu. |
| `PATRONAL HOLIDAY` | Skytshelgenens helligdag på bestemmelsesstedet holder den tilbage for dagen, før den når depotet der leverer. Ingen levering forsøges. |
| `DELIVERED` | Leveret. |
| `ARRIVED AT BRT-fermopoint` | Venter på dig i en BRT-fermopoint-butik. |
| `COLLECTED AT BRT-fermopoint` | Afhentet hos fermopoint. |
| `ARRIVED AT BRT LOCKER` | Venter i en BRT-pakkeboks. |
| `COLLECTED AT BRT LOCKER` | Taget ud af pakkeboksen. |
| `To collect at the parcel shop` | I udlandet: transportøren der leverer har lagt den i en af sine pakkeshops. |
| `RETURNED TO SENDER` | På vej tilbage til afsenderen. |

`COLLECTED` alene er BRT's afhentning hos afsenderen, ikke din. I `UNKNOWN/INCOMPLETE CONSIGNEE` er modtageren (consignee) dig; BRT nævner ukendt modtager eller ufuldstændig adresse blandt sine årsager til opbevaring (nedenfor). Et `DELIVERED` efter `RETURNED TO SENDER` betyder, at pakken er tilbage hos afsenderen.

## BRT-pakke ikke leveret: missede forsøg, fermopoints og pakkebokse

Hvis du ikke er hjemme, efterlader BRT en besked via e-mail, SMS eller på papir, og det nye forsøg er normalt næste arbejdsdag. BRT's servicecharter tilføjer et andet forsøg og, hvis det mislykkes, et opkald fra afdelingen.

Med linket i BRT's besked, eller i myBRT-appen eller på mybrt.it med din BRTcode og postnummer eller PIN, kan du måske vælge en anden dag eller tidsluke, vælge en BRT-fermopoint eller afdelingen, frigive en pakke i opbevaring eller ændre adressen, hvis afsenderen tillader det.

**I opbevaring ("in giacenza").** Årsager omfatter fraværende eller ukendt modtager, forkert eller ufuldstændig adresse og nægtet modtagelse; sporingsdetaljen viser hvilken. Frigiv den fra BRT's besked eller sporingen. BRT beder afsenderen om instruktioner; uden skriftlige siger chartern, at pakken går tilbage 10 dage efter, at afsenderen fik besked, medmindre butikkens kontrakt fastsætter andre dage. Når afsenderen har givet instruktioner, viser sporingsdetaljen, om der opkræves opbevaringsgebyr, hos afsenderen eller hos dig; BRT offentliggør intet beløb.

**I en afdeling** henter du den personligt eller sender en anden med deres ID, en kopi af dit og BRT's fuldmagtsblanket.

**BRT-fermopoint**-butikker (kiosker, tobaksforretninger, papirhandlere med flere, nogle åbne i weekender) giver dig besked, når pakken ankommer, og opbevarer den i 10 dage.

**BRT-pakkebokse** (i butikker, indkøbscentre og på tankstationer; udendørs bokse åbne 24 timer) tager enkeltpakker op til 20 kg: scan QR-koden fra BRT's besked eller tast den 8-cifrede PIN. Ved defekt skærm eller tom låge bruger du formularen nederst i BRT's afhentningsmail.

## BRT-pakke forsinket, bortkommet eller beskadiget

BRT kalder sine leveringstider vejledende. Hvis sporingen holder op med at flytte sig, spørg butikken, som har kontrakten med BRT, eller den afdeling der nævnes i sporingen, eller vælg "The delivery is delayed" på BRT's [Support](https://services.brt.it/en/support)-side; se [sporing der ikke opdateres](guide:tracking-not-updating).

Ved tab eller skade: hvis du betalte transportomkostningerne, brug BRT's skadesformular med fotos; ellers giv afsenderen besked. Ved døren skal synlige skader noteres konkret på fragtbrevet (BRT siger, at generelle bemærkninger intet tæller), og skjulte skader anmeldes skriftligt inden for 8 kalenderdage efter modtagelse for pakker i Italien.

Modtagere kan også klage: vedhæft BRT's klageformular, en PDF på dens [Carta dei servizi-side](https://www.brt.it/it/carta-dei-servizi/), i formularen på services.brt.it/it/form-agcom. BRT svarer inden for 45 dage. Uden tilfredsstillende svar følger forlig via conciliazioni@brt.it med Casa del Consumatore, som du skal melde dig ind i (50 € om året, 25 € for tvister op til 50 €), og derefter tilsynsmyndigheden AGCOM. For en pakke [markeret leveret men ikke modtaget](guide:delivered-not-received) tjekker du først med naboer og familie og bruger derefter den tilsvarende anmeldelse på BRT's supportside; klagevejen kommer bagefter.

## BRT kontaktnummer og kundeservice

BRT's kanaler for modtagere den 5. november 2026:

- **Formularer** via BRT's [Support](https://services.brt.it/en/support)-side, der erstattede Contact us: vælg din sag (forsinket, beskadiget, leveret men ikke modtaget osv.) for at nå en anmeldelsesformular. Den viser intet telefonnummer.
- **Gratisnummer** 800 278 708, mandag til fredag kl. 8.30–18.30, ifølge BRT's italienske servicecharter. BRT siger ikke, om det virker fra udlandet.
- **E-mail** assistenzaclienti@brt.it, også ifølge chartern, med dit fornavn, efternavn, afhentnings- og leveringspostnumre samt BRTcode, ellers svarer BRT ikke.
- **Chat** på brt.it, eller din **afdeling**, via [afdelingssøgeren](https://services.brt.it/en/customer-service/search-for-a-branch).

Bologna-nummeret på BRT's dokumenter er dets kontor, ikke kundeservice.

> Den 16. april 2026 advarede BRT om falske SMS'er og e-mails i sit navn, for eksempel om missede leveringer. Tjek afsenderen, og klik ikke på links, og åbn ikke vedhæftede filer, hvis du er i tvivl.

## Spor BRT-pakker med Peek

[Peek](/) genkender BRT's 12-, 14- og 15-cifrede numre samt pakke-ID'er, der starter med `EOB`. For et `EOB`-ID og de fleste 15-cifrede numre er BRT den eneste transportør, den spørger, uanset dit land; for 12 cifre spørger den BRT sammen med andre transportører, der bruger formen. For 14 cifre spørger den BRT med det samme, side om side med DPD's netværk, hvis dit land er Italien (i iPhone- og Android-appsene den region telefonen er indstillet til; i en browser det land du tilføjer pakken fra); andre steder spørger den normalt DPD's netværk og andre transportører først, og BRT kun hvis ingen af dem kender nummeret. Links fra vas.brt.it med `brtCode=` virker også; 19-cifrede BRTcodes og mybrt.it-links gør ikke.

Peek viser BRT's engelske statusser, undtagen at en afhentning i pakkeboks eller fermopoint vises som "Delivered". Med Peek indstillet til italiensk ser du i stedet BRT's italienske formuleringer, og "Consegnata" for en levering; en pakke med en scanning, som Peek kun kender på engelsk, f.eks. en pakkeboks', forbliver på engelsk. Den placerer hver scannings sted på et kort, viser vægten og kan give besked, når status ændrer sig. Den udelader afsender, modtager, butiksreference, kolliantal og volumen. Den viser ingen oplysninger om afhentningssted. BRT giver ingen forventet dag, men for et 14-cifret nummer kan Peek vise leveringsestimatet fra DPD's sporing, som også læser BRT's numre, eller fra Chronoposts, hvis Chronopost bragte pakken til Italien. Estimatet forsvinder, når dets dag er forbi, eller tidligere hvis BRT leverer eller returnerer pakken, lægger den på et afhentningssted, gør et mislykket leveringsforsøg eller melder om et problem. BRT's scanningstider har ingen tidszone: Peek læser dem i italiensk tid, eller i et depots lokale tid i udlandet, og viser BRT's egen historik i BRT's rækkefølge.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, og op til hvert 2. minut på den dag pakken går ud til levering, fra kl. 6.00 lokal tid eller, når DPD's eller Chronoposts estimat giver et tidsvindue, fra en halv time før det åbner, mens BRT's eller DPD's egen sporing svarer (hvert 5. minut når DPD's sporing kræver en browser; kun gennem sporingstjenester hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag); ellers hver time. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering.

## Spørgsmål om BRT-sporing

### Hvor er min BRT-forsendelse?

BRT's seneste sporingslinje fortæller dig det: `ARRIVED AT DEPOT` navngiver afdelingen der har den, `FOR DELIVERY` betyder at den er ude med kuréren. Intet endnu? Den har muligvis ikke nået BRT.

### Er BRT det samme som DPD?

Ikke helt: begge er mærker i Geopost-koncernen. For en pakke, der forlader Italien via DPD's netværk, linker BRT's sporingsdetalje til DPD's sporing.

### Hvor lang tid er BRT om at levere?

Generelt 24 til 48 timer i Italien, siger BRT, plus 12 til 24 timer til Calabrien, Sicilien, Sardinien og steder over 800 km væk; 48 til 72 timer til de fleste europæiske lande.

### Hvor ligger den nærmeste BRT-pakkeshop?

BRT's [fermopoint-søgning](https://www.brt.it/en/brt-fermopoint/) finder de BRT-fermopoint-butikker, der er tættest på dig. Pakker over 20 kg kan ikke leveres til én.

:::sources
- [BRT: FAQ](https://www.brt.it/en/customer-service/faq/) – BRTcode, leveringer, opbevaring, tider, skader
- [BRT: Codes and Support](https://www.brt.it/en/customer-service/codes-and-support/) – hvor BRTcode fremgår
- [BRT: Home](https://www.brt.it/en/) – "Where is my shipment?"
- [BRT: Rintraccia spedizione](https://vas.brt.it/vas/sped_numspe_par.htm) – længder, søgevinduer
- [BRT: Shipment detail help](https://vas.brt.it/vas/aiuto/aiuto.hsm?urlaiuto=sped_det_show.htm&lang=en) – opbevaring, gebyrer, afdelinger, DPD
- [BRT: Privati](https://www.brt.it/it/privati/) – myBRT, fermopoint-finder
- [BRT: BRT-fermopoint](https://www.brt.it/en/brt-fermopoint/) – butikker, weekender, 10 dage
- [BRT: Locker](https://www.brt.it/en/network/locker/) – QR-kode, PIN, grænser
- [BRT: Branch pickup FAQ](https://www.brt.it/en/faq/can-i-pick-up-my-shipment-at-a-brt-branch/) – fuldmægtige
- [BRT: Support](https://services.brt.it/en/support) – anmeldelsesformularer, forsinkelser, leveret men ikke modtaget
- [BRT: Carta dei servizi PDF](https://www.brt.it/wp-content/uploads/sites/275/2026/11/261105-Carta-dei-Servizi.pdf) – forsøg, opbevaring, skader, kontakter, 45 dage
- [BRT: Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) – klager, forlig, AGCOM
- [BRT: Modulo di Reclamo](https://www.brt.it/wp-content/uploads/sites/275/2026/02/2.-Modulo-Reclamo.pdf) – modtagere kan indgive
- [BRT: Conciliation instructions](https://www.brt.it/wp-content/uploads/sites/275/2026/02/3.-Modulo-di-Conciliazione-con-istruzioni.pdf) – medlemsgebyr
- [BRT: Condizioni generali](https://www.brt.it/wp-content/uploads/sites/275/2026/01/CONDIZIONI-GENERALI-CONTRATTO-TARIFFARIO_IT_CON-LOGO_REV-31.pdf) – aftalte opbevaringsdage
- [BRT: Alert phishing](https://www.brt.it/en/news/2026/04/16/alert-phishing-sms-email/) – falske beskeder
- [DPD: Home](https://www.dpd.com/en/) – Geoposts mærker
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hvad Peek læser, DPD's og Chronoposts tidsvinduer
- [Peek: Routing](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – hvor ofte Peek tjekker: op til hvert 10. minut, mens pakken er åben eller på dens leveringsdag med notifikationer slået til, hvert 2. eller 5. på udbringning, en halv time før et tidsvindue, hver time gennem sporingstjenester (op til hvert 15. minut på udbringning), ellers hver time
:::
