---
title: GOFO Italy jälgimine: GFIT-numbrid, staatused ja kaebused
description: Jälgi GOFO Italy (CIRRO Parcel Italy) pakki: GFIT- ja CIIT-numbrid, itaalia staatuste tõlked, luhtunud tarned, EL-i 30 päeva reegel ja AGCOM-i kaebused.
slug: gofo-italy-paki-jalgimine
published: 2026-12-03
updated: 2026-12-03
---

GOFO Italy (märgitud ka kui CIRRO Parcel Italy, haldaja GOFO Italia s.r.l.) on GOFO riigisisene tarnevõrk üle kogu Itaalia. Jälgi `GFIT`- või `CIIT`-pakki GOFO Expressi itaaliakeelsel jälgimislehel aadressil gofo.com või kleebi jälgimisnumber ülalolevasse kasti. Kui sul veel numbrit pole, vaata, [kuidas jälgimisnumbrit leida](guide:find-tracking-number).

## GOFO jälgimisnumber: kuidas see välja näeb

Need on kujud, mille Peek liigitab GOFO Italy alla, nii suurte kui väikeste tähtedega:

| Kuju | Väljamõeldud näide |
| --- | --- |
| GFIT ja 13 numbrit | `GFIT4829105736284` |
| GFIT ja 14 numbrit | `GFIT48291057362848` |
| CIIT ja 13 numbrit | `CIIT4829105736284` |
| CIIT ja 14 numbrit | `CIIT48291057362841` |

GOFO teised võrgud järgivad sama mustrit oma riigikoodiga `GF` või `CI` järel. `GFFR`- ja `CIFR`-numbrid kuuluvad [GOFO France’ile](carrier:gofo-fr), `GFNL` GOFO Netherlandsile ja `GFES` GOFO Spainile. `GFUS` 14 numbriga, `GF` ainult 13-ga või `CR` 12-ga kuuluvad [GOFO Expressile](carrier:gofo) Ameerika Ühendriikides, mis on eraldi võrk, ning `GFCA` 14 numbriga [GOFO Canadale](carrier:gofo-ca). Numbrit, mis algab `GFIT`-iga, kuid millel on 12 või 15 numbrit, Peek GOFO Italy alla ei liigita: kontrolli seda trükivea suhtes. Rohkem kujude eristamisest: [jälgimisnumbrite formaadid](guide:tracking-number-formats).

## GOFO jälgimisstaatused: mida itaaliakeelsed sõnad tähendavad

Peek loeb GOFO itaaliakeelset jälgimist, seega ilmuvad skaneeringud GOFO itaalia sõnades olenemata sinu keelest. Tavapärased read selles järjekorras, nagu pakk neid läbib:

| GOFO sõnad | Mida see sinu jaoks tähendab |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | Saatja valmistab pakki ette ja annab selle peagi GOFO-le üle. |
| `Registrato presso il centro di trasferimento` | Sisse skaneeritud GOFO ümberlaadimiskeskuses. |
| `Il pacco ha lasciato il centro di smistamento` | Pakk lahkus GOFO sorteerimiskeskusest. |
| `Arrivato alla struttura di destinazione regionale GOFO` | Jõudis sinu piirkonna GOFO piirkondlikku keskusse. |
| `Preparazione alla consegna` | Valmistatakse depoos ette enne kulleri väljasõitu. |
| `Il corriere è fuori per la consegna` | Kulleriga kohaletoimetamisel. |
| `Consegna fallita, tipo:Destinatario assente` | Ei toimetatud kohale: kedagi polnud kodus. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Ei toimetatud kohale: aadress on vale. |
| `Il pacco è stato restituito al centro di smistamento` | Tagasi GOFO sorteerimiskeskuses pärast ebaõnnestunud tarnet. |
| `Consegnato` | Kohale toimetatud. |

Kaks rida ajavad inimesi tihti segadusse. Kuni esimesele reale ei järgne uut skaneeringut, ei ole pakk GOFO käes ja Peek näitab seda kui „Label created“. Ja `Il pacco è stato restituito al centro di smistamento` ei tähenda, et pakk läheb tagasi poodi: see on tagasi GOFO sorteerimiskeskuses ja Peek näitab seda kui „Needs attention“. Kohaletoimetamine ilmub igas keeles üksnes sõnana `Consegnato`: GOFO enda tarnerida võib öelda rohkem, sealhulgas andmeid saaja kohta, mille Peek jätab välja.

GOFO jälgimine jaotab pakke ka laiematesse kategooriatesse. `Avviso` on GOFO märgitud probleem, mida Peek näitab kui „Needs attention“; iseenesest ei tähenda see, et tarnet prooviti. `Restituito` on saatjale tagasi minev pakk, mida näidatakse kui „Returned to sender“.

Kui [YunExpress](carrier:yunexpress) andis sinu paki GOFO Italyle üle, võib YunExpressi enda jälgimine edastada GOFO skaneeringuid inglise keeles: `Preparing for delivery` depoos enne kulleri väljasõitu ja `Package departed from sorting center` itaaliakeelse `Il pacco ha lasciato il centro di smistamento` kõrval.

## GOFO pakk hilineb, luhtunud tarne, kadunud või kahjustatud

**Ei liigu.** Peek jätkab GOFO-lt küsimist. Kui neli päeva möödub ilma uue skaneeringuta enne paki kulleriga teele minekut, annab Peeki pakileht sellest teada ja lingib GOFO Italy abilehele („Get help from GOFO Italy“). Kui näha on ainult saatja ettevalmistusrida, ütleb leht järgmisest päevast alates hoopis „The sender hasn’t handed it to GOFO Italy yet.“. Vaata ka, [miks jälgimine ei uuene](guide:tracking-not-updating).

**Luhtunud kohaletoimetamine.** Pärast `Consegna fallita, tipo:Destinatario assente` või `Consegna fallita, tipo:L'indirizzo è errato` näitab Peek „Delivery attempted“, ja sama kehtib ebaõnnestunud katse puhul mis tahes muu põhjusega pärast `tipo:`. Mis edasi saab, sõltub GOFO-st: vaata [ebaõnnestunud tarned](guide:missed-delivery), mida kontrollida.

**Hilineb.** EL-i tarbijareeglite kohaselt peab pood tarnima 30 päeva jooksul, kui sa pole kokku leppinud teist tähtaega. Kui see nii ei tee, anna poele mõistlik lisatähtaeg; kui ka see möödub, saad tellimuse tühistada ja raha tagasi küsida.

**Märgitud `Consegnato`, aga pakki pole.** Tellimuse kohaletoimetamise eest vastutab pood: poe ülesanne on võtta ühendust vedajaga ja tõendada, et pakk toimetati kohale, ning kui ta seda ei suuda, saata ese uuesti või raha tagastada. Mida kõigepealt kodu ümbruses kontrollida, vaata lehelt [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Kahjustatud.** Pood vastutab igasuguse kahjustuse eest alates saatmisest kuni paki kättesaamiseni, seega kontrolli seda võimalusel kulleri ees. Kui kast on nähtavalt kahjustatud, ütleb Itaalia postiregulaator AGCOM, et võid sellest keelduda või võtta selle vastu märkusega. Rohkem lehel [kahjustatud pakid](guide:damaged-parcel).

## Kuidas esitada kaebus GOFO Italy tarne kohta

Alusta poest, kes paki saatis, kuna tarne eest vastutab tema. Vedaja enda vastu esitatava kaebuse jaoks kehtestab Itaalia sideregulaator AGCOM postioperaatoritele ühe menetluse ning kuni 31,5 kg pakid loetakse postipakkideks:

1. Saada operaatorile kirjalik kaebus tema veebilehe vormil või e-postiga küsitud vormil. Ta peab vastama 45 päeva jooksul.
2. Kui vastus sind ei rahulda või 45 päeva jooksul vastust ei tule, palu operaatorilt lepitust (conciliation). See lõpeb 60 päeva jooksul.
3. Kui ka see ebaõnnestub, on sul 90 päeva aega paluda AGCOM-il vaidlus lahendada vormiga Formulario CP. AGCOM teeb otsuse 150 päeva jooksul ja see otsus on siduv mõlemale poolele.

AGCOM saab määrata reeglites ettenähtud tagasimakseid või hüvitisi, kuid mitte kahjuhüvitist; selleks ja igal hetkel võid pöörduda hoopis kohtusse. Kui operaator ei vasta sinu kaebusele ega lepituspalvele, teata sellest AGCOM-i portaalis Portale delle segnalazioni. AGCOM-i kontaktikeskus vastab esmaspäevast reedeni kell 10:00 kuni 14:00 numbril 800.185060 lauatelefonilt või 081.750750 mobiiltelefonilt või välismaalt.

## GOFO Italy klienditeenindus

GOFO Italy abileht asub tema itaaliakeelsel saidil gofo.com ning Peek lingib sellele tekstiga „Get help from GOFO Italy“, kui neli päeva möödub ilma uue skaneeringuta pärast seda, kui pakk on GOFO käes, enne selle kulleriga väljumist. Selle taga oleva ettevõtte GOFO Italia s.r.l. registrijärgne asukoht on Via Juan Manuel Fangio 11, 20045 Lainate (MI). Hoia käepärast oma `GFIT`- või `CIIT`-number ja tellimuse number.

## GOFO Italy paki jälgimine Peekiga

[Peek](/) tunneb `GFIT`- ja `CIIT`-numbrid ise ära. Võid kleepida ka lingi GOFO itaaliakeelselt jälgimislehelt (saidilt gofo.com või gofoexpress.it, koos `id=` ja numbriga).

Kuni hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, loeb Peek GOFO itaaliakeelset jälgimist kuni iga 10 minuti järel ja kuni iga 2 minuti järel alates kella 6:00 kohaliku aja järgi päeval, mil GOFO skaneerib paki kohaletoimetamisele, seni kuni GOFO enda jälgimine vastab (ainult jälgimisteenuste kaudu kord tunnis, pärast uudisteta päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel); muul ajal kord tunnis. Pärast kaht uudisteta päeva (12 tundi, kuni pakk näitab veel „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See näitab staatust, ajalugu koos kohaga, mille GOFO iga skaneeringu juures nimetab, tarneaega ja neid kohti kaardil, ning saab sind teavitada igast skaneeringust, ainult olulistest sammudest või ainult tarnepäeval. Seal, kus GOFO annab ainult depookoodi või riigi, ei näita skaneering asukohta. Kuni GOFO ei näita esimest skaneeringut, kuvab Peek „Waiting for GOFO Italy“ ja jätkab küsimist, selle asemel et numbrit kohe tundmatuks nimetada. Kui GOFO ei tunne numbrit ka kaks päeva hiljem ja ükski teine allikas pole sellele vastanud, annab Peek sellest teada ja lisab, et välismaalt saadetud pakk võib ilmuda alles mõne päeva pärast. Peeki kontol kontrollitakse numbrit seejärel uuesti ainult 3 ja 7 päeva pärast lisamist ning pärast 14 päeva enam mitte, kui just pakki ei värskendata või selle linki ei avata. Kui GOFO loetleb saadetise, kuid pole seda veel skaneerinud, tunneb ta numbrit: Peek jätkab kontrollimist ja näitab „Waiting for GOFO Italy“, ilma palveta numbrit kontrollida. Peek näitab GOFO eeldatavat tarnekuupäeva seni, kuni pakk ei ole kohaletoimetamisel, kohale toimetatud, tagastatud või väljastuspunktis; kaalu see ei näita ning jätab välja tarnefotod ja GOFO teated. See ei saa sinu eest GOFO ega poega ühendust võtta.

## Küsimused GOFO jälgimise kohta

### Kuidas jälgida GOFO Italy pakki GFIT- või CIIT-numbriga?

Kleebi oma `GFIT`- või `CIIT`-number (13 või 14 numbrit) ülalolevasse kasti või sisesta see lehel gofo.com. Peek näitab tarneetappi, säilitades GOFO itaaliakeelsed skaneerimisread — näiteks `Il corriere è fuori per la consegna` tähendab kulleriga kohaletoimetamisel.

### Kas GOFO Express Italy on sama mis CIRRO Parcel Italy?

Jah, Itaalias jälgimise jaoks: Peeki vedajate loend indekseerib GOFO Italy alternatiivse nime CIRRO Parcel Italy all. Silt, millel on mainitud ainult „Cirro“, võib kuuluda ka GOFO Prantsusmaa või Hollandi võrgule.

### Mida tähendab „Il pacco è stato restituito al centro di smistamento“?

See tähendab, et pakk läks tagasi GOFO sorteerimiskeskusesse pärast ebaõnnestunud tarnekatset (näiteks `Destinatario assente`), mitte et see oleks juba poodi tagasi minemas. Peek märgib selle kui „Needs attention“, samas kui `Restituito` tähendab tagastamist saatjale.

### Kas GOFO Italy on päris ettevõte?

GOFO Itaalia ettevõte on GOFO Italia s.r.l., mis on registreeritud Lainates (Milano). Otsuses Determina n. 12/26/DSP (2. september 2026) registreeris postiregulaator AGCOM kolm 17. juunil 2026 teatatud väidetavat rikkumist; GOFO tunnistas ja tasus vähendatud trahvid teenusharta ja vaidlusmenetluse süüdistuste eest, vaidlustades samas tegevusloa süüdistuse.

### Mida saan teha, kui mu GOFO Italy pakk hilineb, on kahjustatud või kadunud?

Alusta poest: EL-i reeglite järgi peab ta tarnima 30 päeva jooksul, kui pole teisiti kokku lepitud, ja tõendama tarnet, kui `Consegnato` märkega pakk kunagi kohale ei jõudnud. Vedaja enda vastu (kuni 31,5 kg pakkide puhul) saada kirjalik kaebus (45 päeva vastamiseks), seejärel lepitus (60 päeva) ja AGCOM-i Formulario CP (90 päeva), või helista AGCOM-ile numbril 800.185060 / 081.750750. Rohkem lehel [kadunud pakid](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., asukoht Lainates, AGCOM-i 2026. aasta menetlus ja vähendatud summas makstud trahv (2. september 2026)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – kaebus 45 päeva jooksul, lepitus 60 päeva jooksul, Formulario CP 90 päeva jooksul, pakid kuni 31,5 kg, kahjustatud pakid, kontaktikeskus
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – tarne 30 päeva jooksul, lisatähtaeg, kahjustus kuni kättesaamiseni
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – pood tõendab tarnet, paki kontrollimine kättesaamisel
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numbrikujud, lingid, itaalia skaneerimissõnastused ja kategooriad, YunExpressi ingliskeelsed edastused, CIRRO Parcel Italy, mida Peek näitab ja mida välja jätab
:::
