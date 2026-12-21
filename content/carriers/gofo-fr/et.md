---
title: GOFO France jälgimine: GFFR-numbrid, staatused, abi
description: Jälgi GOFO pakki Prantsusmaal: kuidas näevad välja GFFR- ja CIFR-numbrid, mida tähendavad prantsuskeelsed staatused ning kelle poole mure korral pöörduda.
slug: gofo-france-paki-jalgimine
published: 2026-10-11
updated: 2026-11-20
---

GOFO France on mitmes riigis tegutseva pakivedaja GOFO Prantsusmaa võrgustik, mis tarnib pakke Prantsusmaa piires. Peeki vedajate nimekiri tunneb seda ka nimega CIRRO Parcel France. Selle jälgimisnumbrid algavad tähtedega `GFFR` või `CIFR`: jälgi numbrit GOFO Prantsuse jälgimislehel, aadressil gofo.com või kleebi see ülalolevasse kasti. Pole veel numbrit? Vaata [kuidas leida jälgimisnumber](guide:find-tracking-number).

## GOFO jälgimisnumber: kuidas see välja näeb

Need on kujud, mille Peek liigitab GOFO France'i alla, suurtähtedega või väiketähtedega:

| Kuju | Väljamõeldud näide |
| --- | --- |
| GFFR ja 13 numbrit | `GFFR1234567890123` |
| GFFR ja 14 numbrit | `GFFR48291736058418` |
| CIFR ja 13 numbrit | `CIFR1234567890123` |
| CIFR ja 14 numbrit | `CIFR12345678901234` |

Numbri asemel võib olla poe enda viide: `PK` ja 20 numbrit, vahel sidekriipsudega, nagu `PK-1234567890123456789-0` (väljamõeldud näide). GOFO France'i jälgimine vastab ka nendele viidetele ning GOFO hoiab neid oma `GFFR`- või `CIFR`-saatelehe kõrval.

GOFO teised võrgustikud järgivad sama mustrit oma riigikoodiga `GF` või `CI` järel. `GFIT`- või `CIIT`-numbrid kuuluvad ettevõttele [GOFO Italy](carrier:gofo-it), `GFNL` või `CINL` ettevõttele GOFO Netherlands ja `GFES` või `CIES` ettevõttele GOFO Spain. `GFUS` 14 numbriga, `GF` ainult 13 numbriga või `CR` 12 numbriga kuuluvad eraldi võrgustikule [GOFO Express](carrier:gofo) Ameerika Ühendriikides ning `GFCA` 14 numbriga ettevõttele [GOFO Canada](carrier:gofo-ca). Ükski neist ei ole GOFO France'i number. Rohkem kujude eristamisest: [jälgimisnumbrite vormingud](guide:tracking-number-formats).

## GOFO jälgimisstaatused: mida prantsuskeelsed tekstid tähendavad

Peek loeb GOFO Prantsusmaa jälgimist, nii et skaneeringud ilmuvad GOFO prantsuskeelsetes sõnades sõltumata sinu keelest. Tavapärased staatused järjekorras, nagu pakk neid kohtab:

| GOFO ütleb | Mida see sinu jaoks tähendab |
| --- | --- |
| `Votre colis est en cours de préparation par l'expéditeur` | Pood valmistab pakki ette; GOFO käes seda veel ei ole. |
| `Expédition en transit vers GOFO` | Teel GOFO poole, kes ei ole seda veel vastu võtnud. |
| `Arrivé au site de prise en charge` | GOFO vastuvõtupunktis: GOFO enda esimene skaneering. |
| `Votre colis a été pris en charge au centre de tri` | Sisse skaneeritud GOFO sorteerimiskeskuses. |
| `Colis en cours d'acheminement` | Liigub GOFO keskuste vahel. |
| `Votre colis est arrivé à l’agence régionale GOFO de destination` | Sinu piirkonna GOFO regionaalses esinduses, mis paki kohale toimetab. |
| `Le chauffeur est en route pour la livraison` | Kulleriga kohaletoimetamisel. |
| `Échec de la livraison, motif : Le destinataire n'est pas chez lui` | Ei toimetatud kohale: kedagi polnud kodus. |
| `Livré` | Kohale toimetatud. |

Kaks esimest rida ajavad sageli segadusse: kuni ei ilmu `Arrivé au site de prise en charge` või sorteerimiskeskuse skaneering, ei ole pakki GOFO käes ja Peek näitab seda olekus „Label created“. Kohaletoimetamine kuvatakse igas keeles üksnes kujul `Livré`: GOFO enda tarnerida võib sisaldada enamat, sealhulgas saaja andmeid, mille Peek jätab välja.

GOFO jälgimine jaotab pakid ka laiematesse kategooriatesse. `Alerte` on GOFO märgitud probleem, mida Peek näitab olekuna „Needs attention“; iseenesest ei tähenda see, et tarnekatse oleks tehtud. `Retourné` on saatjale tagasi minev pakk, mida kuvatakse olekuna „Returned to sender“.

## GOFO pakk hilineb, tarne luhtus, kadus või sai kahjustada

**Kui kaua see aega võtab?** GOFO sõnul toimetatakse pakk tavaliselt kohale kolme kuni viie tööpäeva jooksul pärast Prantsusmaale jõudmist ning ühe kuni kahe tööpäeva jooksul pärast seda, kui jälgimine näitab „En cours de livraison“ (GOFO enda väljend, mitte Peeki staatus); täpset tarneaega GOFO anda ei saa. Väljastpoolt EL-i saabuv pakk peab esmalt läbima tolli: kuni seda pole GOFO laos registreeritud, ei pruugi jälgimine liikuda. Tollimaksude, käibemaksu ja alates 1. novembrist 2026 kehtiva 2 € käitlemistasu kohta tooteliigi pealt vaata [tollis kinni peetud pakid](guide:customs).

**Ei liigu.** Peek küsib GOFO-lt edasi. Kui enne paki kohaletoimetamisele minekut möödub neli päeva uue skaneeringuta, annab Peeki pakileht sellest teada ja lingib GOFO France'i abilehele („Get help from GOFO France“). Kui näha on ainult `Votre colis est en cours de préparation par l'expéditeur` või `Expédition en transit vers GOFO`, kirjutab leht järgmisest päevast hoopis „The sender hasn’t handed it to GOFO France yet.“ GOFO palub ühendust võtta, kui Prantsusmaal või EL-is ei muutu midagi kauem kui viis tööpäeva. Vaata ka [miks jälgimine enam ei uuene](guide:tracking-not-updating).

**Luhtunud tarne.** Pärast `Échec de la livraison, motif : Le destinataire n'est pas chez lui` näitab Peek „Delivery attempted“; ebaõnnestunud katse mõne muu põhjusega sõna `motif :` järel kuvatakse olekuna „Needs attention“. GOFO teeb kuni kolm tarnekatset; kui need nurjuvad, hoiab ta pakki oma laos 14 päeva: võta selle aja jooksul ühendust uue tarne kokkuleppimiseks, muidu läheb pakk saatjale tagasi. GOFO ei paku väljastuspunkti, tarnekuupäeva muutmist ega tagastamist nõudmisel: kui sa pakki enam ei soovi, korralda tagastus poe kaudu. Kui sind pole kodus, võib kuller jätta paki ka sinu postkasti või naabri kätte: teavita GOFO-t ette, kui sa seda ei soovi. Aadressi muutmiseks kasuta enne paki kullerile üleandmist aadressilt cs@fr.gofo.com saadetud vormi; kui sa seda ei saanud või link on aegunud, võta kiiresti ühendust GOFO-ga. Mida kontrollida, vaata lehelt [luhtunud tarne](guide:missed-delivery).

**Hilineb.** EL-i tarbijareeglite kohaselt peab pood tarnima 30 päeva jooksul, kui te ei leppinud kokku muus tähtajas. Kui ta seda ei tee, anna talle mõistlik lisatähtaeg; kui möödub ka see, saad tellimuse tühistada ja raha tagasi saada.

**Märgitud `Livré`, kuid pakki pole.** Vaata esmalt tarnetõendit GOFO jälgimislehel: seal on kirjas, kuhu pakk jäeti, vahel koos fotoga (Peek seda ei näita). Kontrolli postkasti, küsi naabritelt või maja haldurilt ja teata seejärel kiiresti GOFO-le; fotod sinu maja või hoone välisilmest ja sissepääsust võivad uurimist kiirendada, kuid ei ole kohustuslikud. Tellimuse kohaletoimetamise eest vastutab pood: poe ülesanne on võtta ühendust vedajaga ja tõendada paki kohaletoimetamist, ning kui ta seda ei suuda, saata kaup uuesti või maksta raha tagasi. Rohkem lehel [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Kahjustatud.** Pood vastutab mis tahes kahjustuse eest alates saatmisest kuni paki kättesaamiseni, isegi kui see tekkis veo käigus. Kui võimalik, kontrolli pakki kulleri juuresolekul. Rohkem lehel [kahjustatud pakid](guide:damaged-parcel).

## GOFO France'i klienditugi

GOFO France'i abileht asub tema Prantsuse saidil gofo.com ja Peek lingib sellele tekstiga „Get help from GOFO France“, kui pakk on juba GOFO käes ja enne kohaletoimetamisele minekut möödub neli päeva uue skaneeringuta. Seisuga 10. november 2026 andis see saajatele järgmised kontaktid:

- **Telefon:** +33 9 70 70 90 65, esmaspäevast reedeni kell 9.00–18.00, välja arvatud riigipühad;
- **E-post:** cs@fr.gofo.com.

Võta GOFO-ga ühendust kohaletoimetamise enda asjus: tarnetõend, uus katse, aadress. Hilinenud, kadunud või kahjustatud tellimuse korral alusta poest, kes selle saatis, sest tarne eest vastutab pood. Hoia käepärast oma `GFFR`- või `CIFR`-number ja tellimuse number.

## GOFO France'i paki jälgimine Peekiga

[Peek](/) tunneb `GFFR`- ja `CIFR`-numbrid ise ära. Võid kleepida ka lingi GOFO Prantsuse jälgimislehelt (aadressilt gofo.com või gofoexpress.fr, kus on `id=` ja number). Toimib ka `PK`-viide: Peek küsib selle kohta GOFO France'ilt ja nimetab vedaja kohe, kui GOFO numbrit tunneb.

Kuni hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, loeb Peek GOFO Prantsuse jälgimist kuni iga 10 minuti järel ja kuni iga 2 minuti järel alates kella 6.00 kohaliku aja järgi päeval, mil GOFO skaneerib paki kohaletoimetamisele, seni kuni GOFO enda jälgimine vastab (ainult jälgimisteenuste kaudu kord tunnis, pärast vaikset päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel); muul ajal kord tunnis. Pärast kahte uudisteta päeva (12 tundi, kuni pakk näitab veel „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See näitab staatust, ajalugu koos kohaga, mille GOFO iga skaneeringu juures annab, tarneaega ja neid kohti kaardil, ning saab sind teavitada igast skaneeringust, ainult olulistest sammudest või ainult tarnepäeval. Kui GOFO annab vaid depookoodi või riigi, ei näita skaneering asukohta. GOFO annab iga skaneeringu kohaliku kellaaja ja Peek teisendab selle sinu ajavööndisse; lehel peektracker.com ning iPhone'i ja Androidi rakendustes nimetab seda ajaloo all olev viimane rida („Times are in your time zone: …“). Kuni GOFO ei näita esimest skaneeringut, kuvab Peek „Waiting for GOFO France“ ja küsib edasi, selle asemel et numbrit kohe tundmatuks kuulutada. Kui GOFO ei tunne numbrit ka kaks päeva hiljem ja keegi teine pole selle kohta vastanud, annab Peek sellest teada ja lisab, et välismaalt saadetud pakk võib ilmuda alles mõne päeva pärast. Peeki kontol kontrollitakse numbrit seejärel uuesti ainult 3 ja 7 päeva pärast lisamist ning pärast 14 päeva enam mitte, kui just pakki ei värskendata või selle linki ei avata. Kui GOFO loetleb saadetise, kuid pole seda veel skaneerinud, tunneb ta numbrit: Peek jätkab kontrollimist ja näitab „Waiting for GOFO France“ ilma palveta numbrit kontrollida. Peek näitab GOFO oodatavat tarnekuupäeva seni, kuni pakk läheb kohaletoimetamisele või on kohale toimetatud, tagastatud või väljastuspunktis; kaalu see ei näita ning jätab välja tarnefotod ja GOFO teated. See ei saa sinu eest GOFO ega poega ühendust võtta.

## Küsimused GOFO jälgimise kohta

### Mida tähendab „Expédition en transit vers GOFO“?

Pakk on teel GOFO poole, kes ei ole seda veel vastu võtnud. Järgmisena tuleb GOFO enda esimene skaneering: `Arrivé au site de prise en charge` või `Votre colis a été pris en charge au centre de tri`. Seni näitab Peek pakki olekus „Label created“.

### Kas GOFO on usaldusväärne?

Jah. GOFO FRANCE on Prantsuse SAS-äriühing, mis on kantud INSEE Sirene registrisse numbriga Siren 978 559 839, tegutseb alates maist 2023 ning mille peakontor asub Marly-la-Ville'is (Val-d'Oise).

### Kas GOFO on sama mis CIRRO Parcel?

Prantsusmaal jälgimise seisukohalt jah: Peeki vedajate nimekirjas on GOFO France'i teine nimi CIRRO Parcel France. Jälgija, mis ütleb ainult „Cirro“, võib silmas pidada GOFO Prantsuse, Itaalia või Hollandi võrgustikku või Cirro enda piiriülest liini, mis annab pakid üle riiklikele postidele nende numbrite all.

### Mida saan teha, kui mu GOFO pakk on kadunud?

Võta ühendust poega. EL-i reeglite järgi vastutab pood tarne eest seni, kuni pakk sinuni jõuab, nii et kui ta ei suuda tarnet tõendada, peab ta kauba uuesti saatma või raha tagasi maksma. Rohkem lehel [kadunud pakid](guide:lost-parcel).

:::sources
- [GOFO France: Service client](https://www.gofo.com/fr/contact-us/) – telefon, e-post, tööajad; KKK (prantsuse keeles): tarneajad, „En cours de livraison“, täpne kellaaeg puudub, tollivormistus, jälgimine ei liigu, katsed, ladu, postkast või naaber, väljastuspunkt, kuupäeva muutmine või tagastus puudub, aadressivorm ja aegunud link, tarnetõend, fotod uurimiseks
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 2 € käitlemistasu alates 1. novembrist 2026
- [INSEE: Avis de situation au répertoire Sirene](https://avis-situation-sirene.insee.fr/) – GOFO FRANCE, Siren 978 559 839, SAS, tegutseb alates 26. maist 2023, peakontor Marly-la-Ville'is
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – tarne 30 päeva jooksul, lisatähtaeg, kahjustused kuni kättesaamiseni
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – pood tõendab tarne, paki kontrollimine kättesaamisel
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numbrite kujud, PK-viited, lingid, prantsuskeelsed skaneeringute sõnastused ja kategooriad, CIRRO Parcel France, mida Peek näitab ja välja jätab
:::
