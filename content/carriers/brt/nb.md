---
title: BRT sporing: numre, statuser og missede leveringer
description: Spor en BRT-pakke i eller fra Italia: hvor du finner BRTcode eller sendingsnummer, BRTs engelske statuser, misset levering, pakkebokser og kontakt.
slug: brt-sporing
published: 2026-10-10
updated: 2026-11-20
---

BRT er en italiensk ekspresskurér som i likhet med DPD er en del av Geopost-konsernet. Spor en pakke med lenken i BRTs SMS eller e-post, via «Where is my shipment?» på [brt.it](https://www.brt.it/en/) eller ved å lime inn nummeret i feltet over. BRT sender det nummeret, BRTcode, når den overtar pakken, dersom avsenderen oppga kontaktinformasjonen din.

## BRT-sporingsnummer og hvor du finner det

Din BRTcode står i BRTs SMS og e-poster, på fraktbrevet og på papirlappen som legges igjen etter et mislykket leveringsforsøk. Ingen melding? Se [hvor du ellers finner et sporingsnummer](guide:find-tracking-number).

BRTs egne sider er uenige om lengden, så gå etter formen:

| Form (oppdiktet) | Hva det er |
| --- | --- |
| `012345678912` | 12 sifre: sendingsnummeret på fraktbrevet. |
| `01234567891234` | 14 sifre: en BRTcode eller et sendingsnummer. |
| `012345678912345` | 15 sifre: en pakke-ID som avsenderen setter på pakken. |
| 19 sifre | En BRTcode, ifølge BRTs sporingsskjema. |

BRTs 3-sifrede sikkerhetskode, som brukes til å endre en levering, er ikke et sporingsnummer.

Ingenting funnet på brt.it? Nummeret kan være feilstavet eller ennå ikke i BRTs nettverk. BRTs [avanserte søk](https://vas.brt.it/vas/sped_numspe_par.htm) dekker 12 måneder, eller 2 måneder for pakke-ID-er.

Fjorten sifre passer også til DPD i Tyskland, Sveits og Storbritannia, og tolv passer til Mondial Relay, [Colis Privé](carrier:colis-prive) og andre, så sjekk hvilken transportør butikkens e-post eller SMS-en nevner. Mer i [formater på sporingsnumre](guide:tracking-number-formats).

## Hva BRTs sporingsstatuser betyr

BRTs sporing på vas.brt.it åpner på italiensk med bytte til engelsk; dette er de engelske formuleringene. Overskriftene forblir på italiensk: Data (dato), Ora (tid), Filiale (avdeling man kan spørre), Evento (hendelse). myBRT, dit feltet på brt.it fører, kan formulere dem annerledes.

| BRTs status | Hva det betyr for deg |
| --- | --- |
| `SHIPPING INFO SENT TO BRT` | BRT har avsenderens opplysninger, ikke pakken ennå: en [«etikett opprettet»-status](guide:tracking-statuses). |
| `COLLECTED` | BRT har hentet den hos avsenderen. |
| `DEPARTED` | Den har forlatt en BRT-avdeling eller et knutepunkt. |
| `ARRIVED AT DEPOT` | Den er på avdelingen som står i kolonnen Filiale. |
| `FOR DELIVERY` | Den er ute med budet. |
| `NOTICE OF ATTEMPTED DELIVERY` | Ikke levert: ingen var hjemme, så budet la igjen en lapp. |
| `UNKNOWN/INCOMPLETE CONSIGNEE` | Ikke levert: mottakeren eller adressen ble ikke funnet. |
| `TURMOIL` | En offentlig demonstrasjon holder den igjen foreløpig. |
| `PATRONAL HOLIDAY` | Skytshelgenens helligdag der den skal, holder den tilbake for dagen, før den når depotet som leverer. Ingen levering forsøkes. |
| `DELIVERED` | Levert. |
| `ARRIVED AT BRT-fermopoint` | Venter på deg i en BRT-fermopoint-butikk. |
| `COLLECTED AT BRT-fermopoint` | Hentet på fermopoint. |
| `ARRIVED AT BRT LOCKER` | Venter i en BRT-pakkeboks. |
| `COLLECTED AT BRT LOCKER` | Hentet ut av pakkeboksen. |
| `To collect at the parcel shop` | I utlandet: transportøren som leverer har lagt den i en av sine pakkebutikker. |
| `RETURNED TO SENDER` | På vei tilbake til avsenderen. |

`COLLECTED` alene er BRTs henting hos avsenderen, ikke din. I `UNKNOWN/INCOMPLETE CONSIGNEE` er mottakeren (consignee) deg; BRT lister ukjent mottaker eller ufullstendig adresse blant sine grunner for oppbevaring (nedenfor). En `DELIVERED` etter `RETURNED TO SENDER` betyr at pakken er tilbake hos avsenderen.

## BRT-pakke ikke levert: missede forsøk, fermopoints og pakkebokser

Hvis du ikke er hjemme, legger BRT igjen melding på e-post, SMS eller papir, og det nye forsøket er vanligvis neste virkedag. BRTs servicecharter legger til et andre forsøk og, hvis det mislykkes, en telefon fra avdelingen.

Med lenken i BRTs melding, eller i myBRT-appen eller på mybrt.it med din BRTcode og postnummer eller PIN, kan du kanskje velge en annen dag eller tidsluke, velge en BRT-fermopoint eller avdelingen, frigi en pakke i oppbevaring eller endre adressen dersom avsenderen tillater det.

**I oppbevaring («in giacenza»).** Årsaker inkluderer fraværende eller ukjent mottaker, feil eller ufullstendig adresse og nektet mottak; sporingsdetaljen viser hvilken. Frigi den fra BRTs melding eller sporingen. BRT ber avsenderen om instrukser; uten skriftlige instrukser sier charteret at pakken går tilbake 10 dager etter at avsenderen ble varslet, med mindre butikkens avtale fastsetter andre dager. Når avsenderen har gitt instrukser, viser sporingsdetaljen om lagerkostnader belastes avsenderen eller deg; BRT publiserer ikke noe beløp.

**På en avdeling** henter du den personlig eller sender noen med egen legitimasjon, en kopi av din og BRTs fullmaktsskjema.

**BRT-fermopoint**-butikker (kiosker, tobakksbutikker, papirhandler og andre, noen åpne i helger) gir deg beskjed når pakken kommer og oppbevarer den i 10 dager.

**BRT-pakkebokser** (i butikker, kjøpesentre og på bensinstasjoner; utendørs bokser åpne 24 timer) tar enkeltpakker opptil 20 kg: skann QR-koden fra BRTs melding eller tast den 8-sifrede PIN-koden. Ved defekt skjerm eller tom luke bruker du skjemaet nederst i e-posten fra BRT om henting.

## BRT-pakke forsinket, tapt eller skadet

BRT kaller leveringstidene sine veiledende. Hvis sporingen stopper opp, spør butikken, som har kontrakten med BRT, eller avdelingen som står i sporingen, eller velg «The delivery is delayed» på BRTs [Support](https://services.brt.it/en/support)-side; se [sporing som ikke oppdaterer seg](guide:tracking-not-updating).

Ved tap eller skade: hvis du betalte transportkostnadene, bruk BRTs skadeskjema med bilder; ellers gi avsenderen beskjed. Ved døren skal synlige skader noteres spesifikt på fraktbrevet (BRT sier generelle forbehold ikke teller), og skjulte skader meldes skriftlig innen 8 kalenderdager fra mottak for pakker i Italia.

Mottakere kan også klage: legg ved BRTs klageskjema, en PDF på [Carta dei servizi-siden](https://www.brt.it/it/carta-dei-servizi/), i skjemaet på services.brt.it/it/form-agcom. BRT svarer innen 45 dager. Uten tilfredsstillende svar følger mekling via conciliazioni@brt.it med Casa del Consumatore, som du må melde deg inn i (50 € i året, 25 € for tvister opptil 50 €), og deretter tilsynsmyndigheten AGCOM. For en pakke [merket levert men ikke mottatt](guide:delivered-not-received) sjekker du først med naboer og familie, og bruker deretter tilsvarende melding på BRTs støtteside; klageveien kommer etterpå.

## BRT kontaktnummer og kundeservice

BRTs kanaler for mottakere per 5. november 2026:

- **Skjemaer** via BRTs [Support](https://services.brt.it/en/support)-side, som erstattet Contact us: velg din sak (forsinket, skadet, levert men ikke mottatt osv.) for å nå et meldeskjema. Den viser ikke noe telefonnummer.
- **Gratisnummer** 800 278 708, mandag til fredag kl. 8.30–18.30, ifølge BRTs italienske servicecharter. BRT sier ikke om det fungerer fra utlandet.
- **E-post** assistenzaclienti@brt.it, også ifølge charteret, med fornavn, etternavn, hente- og leveringspostnumre samt BRTcode, ellers svarer ikke BRT.
- **Chat** på brt.it, eller din **avdeling**, via [avdelingssøket](https://services.brt.it/en/customer-service/search-for-a-branch).

Bologna-nummeret på BRTs dokumenter er kontoret deres, ikke kundeservice.

> Den 16. april 2026 advarte BRT om falske SMS-er og e-poster i sitt navn, for eksempel om missede leveringer. Sjekk avsenderen, og ikke klikk på lenker eller åpne vedlegg hvis du er i tvil.

## Spor BRT-pakker med Peek

[Peek](/) gjenkjenner BRTs 12-, 14- og 15-sifrede numre og pakke-ID-er som starter med `EOB`. For en `EOB`-ID og de fleste 15-sifrede numre er BRT den eneste transportøren Peek spør, uansett hvilket land du er i; for 12 sifre spør den BRT sammen med andre transportører som bruker formen. For 14 sifre spør den BRT med én gang, side om side med DPDs nettverk, hvis landet ditt er Italia (i iPhone- og Android-appene regionen telefonen er satt til; i en nettleser landet du legger til pakken fra); andre steder spør den vanligvis DPDs nettverk og andre transportører først, og BRT bare hvis ingen av dem kjenner nummeret. Lenker fra vas.brt.it med `brtCode=` fungerer også; 19-sifrede BRTcode og mybrt.it-lenker gjør det ikke.

Peek viser BRTs engelske statuser, unntatt at henting i pakkeboks eller fermopoint vises som «Delivered». Med Peek satt til italiensk ser du i stedet BRTs italienske formuleringer, og «Consegnata» for en levering; en pakke med en skanning Peek bare kjenner på engelsk, som en pakkeboks’, forblir på engelsk. Den plasserer hvert skanningssted på et kart, viser vekten og kan varsle deg når statusen endres. Den utelater avsender, mottaker, butikkreferanse, antall kolli og volum. Den viser ingen detaljer om hentested. BRT gir ingen forventet dag, men for et 14-sifret nummer kan Peek vise leveringsestimatet fra DPDs sporing, som også leser BRTs numre, eller fra Chronopost hvis Chronopost fraktet pakken til Italia. Estimatet forsvinner når dagen har passert, eller tidligere hvis BRT leverer eller returnerer pakken, legger den på et hentested, gjør et mislykket leveringsforsøk eller rapporterer et problem. BRTs skanningstider har ingen tidssone: Peek leser dem i italiensk tid, eller i et depots lokale tid i utlandet, og lister BRTs egen historikk i BRTs rekkefølge.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil annethvert minutt på dagen pakken går ut til levering, fra kl. 6.00 lokal tid eller, når DPDs eller Chronoposts estimat gir et tidsvindu, fra en halvtime før det åpner, mens BRTs eller DPDs egen sporing svarer (hvert 5. minutt når DPDs sporing krever nettleser; bare gjennom sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen); ellers hver time. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering.

## Spørsmål om BRT-sporing

### Hvor er BRT-sendingen min?

BRTs siste sporingslinje forteller deg det: `ARRIVED AT DEPOT` navngir avdelingen som har den, `FOR DELIVERY` betyr at den er ute med budet. Ingenting ennå? Den har kanskje ikke nådd BRT.

### Er BRT det samme som DPD?

Ikke helt: begge er merkevarer i Geopost-konsernet. For en pakke som forlater Italia på DPDs nettverk, lenker BRTs sporingsdetalj til DPDs sporing.

### Hvor lang tid bruker BRT på å levere?

Generelt 24 til 48 timer i Italia, sier BRT, pluss 12 til 24 timer for Calabria, Sicilia, Sardinia og steder over 800 km unna; 48 til 72 timer til de fleste europeiske land.

### Hvor er nærmeste BRT-pakkebutikk?

BRTs [fermopoint-søk](https://www.brt.it/en/brt-fermopoint/) finner BRT-fermopoint-butikkene nærmest deg. Pakker over 20 kg kan ikke leveres dit.

:::sources
- [BRT: FAQ](https://www.brt.it/en/customer-service/faq/) – BRTcode, leveringer, oppbevaring, tider, skader
- [BRT: Codes and Support](https://www.brt.it/en/customer-service/codes-and-support/) – hvor BRTcode står
- [BRT: Home](https://www.brt.it/en/) – «Where is my shipment?»
- [BRT: Rintraccia spedizione](https://vas.brt.it/vas/sped_numspe_par.htm) – lengder, søkevinduer
- [BRT: Shipment detail help](https://vas.brt.it/vas/aiuto/aiuto.hsm?urlaiuto=sped_det_show.htm&lang=en) – oppbevaring, kostnader, avdelinger, DPD
- [BRT: Privati](https://www.brt.it/it/privati/) – myBRT, fermopoint-finner
- [BRT: BRT-fermopoint](https://www.brt.it/en/brt-fermopoint/) – butikker, helger, 10 dager
- [BRT: Locker](https://www.brt.it/en/network/locker/) – QR-kode, PIN, grenser
- [BRT: Branch pickup FAQ](https://www.brt.it/en/faq/can-i-pick-up-my-shipment-at-a-brt-branch/) – fullmektiger
- [BRT: Support](https://services.brt.it/en/support) – meldeskjemaer, forsinkelser, levert men ikke mottatt
- [BRT: Carta dei servizi PDF](https://www.brt.it/wp-content/uploads/sites/275/2026/11/261105-Carta-dei-Servizi.pdf) – forsøk, oppbevaring, skader, kontakter, 45 dager
- [BRT: Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) – klager, mekling, AGCOM
- [BRT: Modulo di Reclamo](https://www.brt.it/wp-content/uploads/sites/275/2026/02/2.-Modulo-Reclamo.pdf) – mottakere kan sende inn
- [BRT: Conciliation instructions](https://www.brt.it/wp-content/uploads/sites/275/2026/02/3.-Modulo-di-Conciliazione-con-istruzioni.pdf) – medlemsavgift
- [BRT: Condizioni generali](https://www.brt.it/wp-content/uploads/sites/275/2026/01/CONDIZIONI-GENERALI-CONTRATTO-TARIFFARIO_IT_CON-LOGO_REV-31.pdf) – avtalte oppbevaringsdager
- [BRT: Alert phishing](https://www.brt.it/en/news/2026/04/16/alert-phishing-sms-email/) – falske meldinger
- [DPD: Home](https://www.dpd.com/en/) – Geoposts merkevarer
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hva Peek leser, DPDs og Chronoposts tidsvinduer
- [Peek: Routing](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – hvor ofte Peek sjekker: opptil hvert 10. minutt mens pakken er åpen eller på leveringsdagen med varsler på, hvert 2. eller 5. på utlevering, en halvtime før et tidsvindu, hver time gjennom sporingstjenester (opptil hvert 15. minutt på utlevering), ellers hver time
:::
