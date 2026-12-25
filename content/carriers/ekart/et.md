---
title: Ekart jälgimine: koodid, staatused ja RTO selgitus
description: Jälgi Ekart Logisticsi pakki Indias: 14-kohalise ID vorming, mida tähendavad InscannedAtDH, undelivered_attempted ja RTO, ning kellega ühendust võtta.
slug: ekart-paki-jalgimine
published: 2026-12-05
updated: 2026-12-26
---

Jälgi Ekarti (eKart Logistics) pakki Indias, kleepides selle 14-kohalise jälgimis-ID (kolm tähte, `C`, `P` või `R` ning kümme numbrit — näiteks `FMPP…`) ülalolevasse kasti või aadressil ekartlogistics.in. Võta jälgimis-ID (mitte poe tellimuse number) müüja saatmisteatest. Kui jälgimine näitab `InscannedAtDH`, on su pakk enne väljasaatmist jaotuskeskuses; `ShipmentRtoConfirmed` või `Marked RTO` tähendab tagastamist müüjale — võta esmalt ühendust poe või kauplemisplatvormiga, kuna Ekart ei avalda saajatele telefoninumbrit.

## Ekarti jälgimis-ID: kuidas see välja näeb

Peeki kood tunneb Ekarti jälgimis-ID-d ära kujuna kolm tähte, seejärel `C`, `P` või `R`, seejärel kümme numbrit: kokku 14 märki. Väljamõeldud numbritega:

| Jälgimis-ID (väljamõeldud) | Mis see on |
| --- | --- |
| `FMPP4829105736` | Üks täherühmadest, mille Peek seob Ekartiga (loetletud allpool), seejärel `C`, `P` või `R` ja kümme numbrit. Peek nimetab Ekarti pelgalt kuju põhjal. |
| `ABCP4829105736` | Muud tähed ees, sama ülesehitus. See võib olla Ekarti oma, kuid Peek ei oska seda ainult kuju põhjal öelda, seega küsib Ekartilt (vt allpool). |

Täherühmad, mille Peek Ekartiga seob, on `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` ja `TEL`. Tühikud ja väiketähed ei loe, kui kleebid ID Peeki. Kaks erandit: selles vormingus `PB`-ga algav ID loetakse Briti kulleri [Parcelforce](carrier:parcelforce) omaks ja `HRBC`-ga algavat ei pakuta Ekartina, kuna see sobib AliExpressi kujuga. Kui sinu pakk tuli India poest, vajuta "Change" ja vali Ekart.

Kasuta jälgimis-ID-d, mitte poe tellimuse numbrit. Ei leia seda? Otsi poe teatest Ekarti jälgimislinki või vaata [kuidas leida jälgimisnumber](guide:find-tracking-number).

## Ekarti jälgimisstaatuste selgitus

Ekarti jälgimine esitab iga skannimise juures kuupäeva, kellaaja ja linna. Mõned read on tavalises inglise keeles, näiteks `Shipment Created`. Teised koosnevad koodist, sidekriipsust ja keskuse nimest, näiteks `InscannedAtDH` ja seejärel keskus. Read, mida Peeki kood Ekarti jälgimisest tunneb, ligikaudu paki liikumise järjekorras:

| Ekart ütleb | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | Müüja on Ekarti tellinud. Pakk ei ole veel Ekarti käes. | "Label created" |
| `OutForPickupEvent` | Ekarti korjering on teel müüja juurde. Pakk on endiselt müüja käes. | "Label created" |
| `NotPickedEvent` | Pealekorje ebaõnnestus: pakk on endiselt müüja käes. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart korjas paki müüja juurest peale. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` ja järgmine keskus | Liigub Ekarti võrgus keskuste vahel. | "In transit" |
| `Expected` | Sihtkeskusele on teatatud, et pakk on sinna teel. | "In transit" |
| `Received`, `Received at` ja keskus | Saabunud Ekarti keskusesse. | "In transit" |
| `InscannedAtFacility` | Sisse skannitud Ekarti keskuses. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | Sinu piirkonda teenindavas jaotuskeskuses (DH): järgmiseks tuleb kohaletoimetamine. | "In transit" |
| `Out For Delivery` | Täna kohaletoimetamisringil. | "Out for delivery" |
| `Delivered` | Sinule kohale toimetatud. Pärast RTO rida: tagasi müüjale toimetatud (allpool). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | Kohaletoimetamist prooviti, kuid see ebaõnnestus. Samal hetkel võib keskuse kõrvale ilmuda `undelivered_update`. | "Delivery attempted" |
| `undelivered_unattempted` | Tarnering lõppes ilma katseta. | "Delivery attempted" |
| `Unsuccessful` ja põhjus, nagu `Unsuccessful Unable to attempt delivery due to operational issues` või `Unsuccessful Undelivered. (Rescheduled to: …)` | Päeva tarnering lõppes kohaletoimetamiseta, sõnadega kirjeldatult. Kuupäev pärast `Rescheduled to:` on järgmise katse päev. Pealekorje kohta käivat `Unsuccessful` rida nii ei tõlgendata. | "Delivery attempted" |
| `PickupCancel` | Pealekorje tühistati enne, kui pakk Ekarti võrku jõudis. | "Needs attention" |
| `ShipmentRtoConfirmed` | Tagastamine müüjale (RTO) on kinnitatud: pakk läheb tagasi. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | Sõnadega, pärast tulemusteta tarneringe: pakk on märgitud müüjale tagastamiseks, põhjus kooloni järel. Hilisemad read kirjeldavad tagasiteed. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | Teel tagasi müüja juurde. | "Return in progress" |

**RTO.** Peek loeb sündmuse `ShipmentRtoConfirmed`, rea `Marked RTO` või iga rea, mille kood algab `Rto` või `Return`, müüjale tagastamise alguseks: see ja kõik järgmised read käivad tagasitee kohta. `InscannedAtDH` tähendab siis müüja keskust, mitte sinu oma, ning hilisem `Delivered` tähendab, et pakk jõudis müüjani: Peek näitab seda kui "Returned to sender", mitte "Delivered". Lähemalt juhendis [mida jälgimisstaatused tähendavad](guide:tracking-statuses).

## Kuidas Ekart Indias kohale toimetab

Peeki kood tunneb Ekartit ainult Indias. Ülaltoodud read näitavad teekonda: pealekorje müüjalt, Ekarti keskused, sinu lähedal asuv jaotuskeskus, seejärel tarnering. Peek ei anna Ekarti pakke üle ühelegi teisele vedajale.

Ekarti müüjatele mõeldud KKK järgi sõltub tarneaeg sihtnumbrist (pincode), kust pakk müüja juurest ära viiakse, ja pärast ebaõnnestunud tarnet proovib Ekart veel kolm korda. Müüja saab tarne kliendi palvel ümber planeerida, kuni pakk pole märgitud RTO-ks. Kui soovid teist päeva, küsi poelt, kes Ekarti tellis. Vaata [ebaõnnestunud tarne](guide:missed-delivery).

## Ekarti jälgimine ei uuene, RTO või kätte saamata

**Kinni staatuses `Shipment Created` või `Pickup Requested`.** Müüja on Ekarti tellinud, kuid ei ole pakki veel üle andnud. `NotPickedEvent` tähendab ebaõnnestunud pealekorjet. Küsi müüjalt, millal see teele pannakse.

**Päevi ilma uue skannimiseta.** Kui tellitud, peale korjatud või teel oleval pakil ei ole neli päeva uut skannimist, märgib Peek selle tollase skannimise päevaga: "No tracking update since Mon 12 Oct". Küsi poelt, mis seda kinni hoiab. Vaata [miks jälgimine enam ei uuene](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` või `Unsuccessful`.** Tarnet ei toimunud; `Rescheduled to:` annab päeva, mil Ekart plaanib uuesti proovida. Jälgimise järgmised read näitavad, kas pakk läheb uuesti välja või tagasi. Veendu, et poel on sinu õige aadress ja telefoninumber.

**`ShipmentRtoConfirmed` või `Marked RTO: ORDER_REJECT`.** Pakk läheb tagasi müüjale. Kui Ekarti jälgimine näitab seda seal staatuses `Delivered`, näitab Peek "Returned to sender". Palu poelt raha tagastust või uuesti saatmist: vaata [tagastatud saatjale](guide:returned-to-sender).

**`PickupCancel`.** Pealekorje müüja juurest tühistati, nii et pakk ei jõudnud kunagi Ekarti võrku. Küsi müüjalt, kas su tellimus on veel tulemas.

**Kohale toimetatud, aga midagi ei tulnud.** Küsi pereliikmetelt, naabritelt ja hoone turvateenistuselt või vastuvõtust ning teavita seejärel poodi. Vaata [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Kadunud või kahjustatud.** Küsi müüjalt või kauplemisplatvormilt, kust ostsid: nemad tellisid Ekarti. Vaata [kadunud pakid](guide:lost-parcel) ja [kahjustatud pakid](guide:damaged-parcel).

## Ekarti klienditeenindus ja kontakt

Ekarti veebileht ei avalda saajatele telefoninumbrit ega e-posti; selle KKK suunab müüjad portaali piletile, millele vastatakse 24 tunni jooksul. Tellimuse asjus pöördu esmalt poe või kauplemisplatvormi poole, kust ostsid: nemad tellisid Ekarti ning raha tagastus või asenduspakk tuleb neilt.

Enne kui maksad midagi pakiteemalise SMS-i põhjal, loe [petu-SMS-id tarne kohta](guide:delivery-scam-texts).

## Jälgi Ekarti pakki Peekiga

Kleebi jälgimis-ID [Peeki](/). Ühega ülaltoodud täherühmadest, millele järgneb `C`, `P` või `R`, nimetab Peek kohe Ekarti ("Detected carrier"); "Change" valib teise vedaja. Teiste algustähtedega näitab Peek "Checking tracking services…" ja küsib Ekarti jälgimiselt, kas ID on seal olemas: niipea kui sealt tuleb skannimine, ütleb Peek "Ekart has this parcel." ja jälgib pakki seal. Kui Ekarti jälgimises selle kohta veel midagi pole, küsib Peek hoopis jälgimisteenustelt; Ekarti enda ridade saamiseks vajuta "Change", kus Ekart on jaotises "Fits this number", ja vali see.

Töötab ka Ekarti jälgimislingi (ekartlogistics.com, seejärel shipmenttrack ja ID) kleepimine: Peek võtab sellest ID ja nimetab Ekarti tähtedest sõltumata. Kui müüja saatis hoopis shiprocket.co jälgimislingi, võid kleepida selle: Peek jälgib pakki siis [Shiprocket](carrier:shiprocket)i jälgimislehel, mitte Ekarti omal. Ekarti käsitsi valimine millelegi muule kui neli tähte ja kümme numbrit näitab "doesn’t issue numbers like this one".

Ekarti alla liigitatud pakk näitab "Waiting for Ekart" kuni Ekarti esimese skannimiseni. Kaks päeva pärast seda, kui Ekart esimest korda teatab, et ei tunne numbrit, annab Peek sellest teada ja lisab, et välismaalt saadetud pakk võib ilmuda alles mõne päeva pärast. Vedajata lisatud pakk näitab "No tracking history yet". Peek loeb Ekarti enda jälgimist ilma konto või telefoninumbrita: iga rida Ekarti sõnadega koos koodidega, täpse kellaaja ja Ekarti antud linnaga, uusimad ees ja kordusteta. Ajad kuvatakse sinu seadme ajavööndis; lehel peektracker.com ning iPhone'i ja Androidi äppides lõpeb ajalugu reaga "Times are in your time zone:" ja selle nimega. See näitab Ekarti eeldatavat tarnekuupäeva seni, kuni pakk on teel sinu poole, ja eemaldab selle kohaletoimetamisel või tagasipöördumisel.

Kui sul on pakk lahti või tarnepäeval teavitustega sees, kontrollib Peek kuni iga 10 minuti järel või iga 2 minuti järel alates kella 6:00 India aja järgi päeval, mil Ekart skannib paki kulleri kätte, kuni Ekarti enda jälgimine vastab (ainult jälgimisteenuste kaudu kord tunnis, pärast vaikset päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel, kui sul on pakk lahti või teavitused sees); muul ajal kord tunnis. Tarnepäeval kontrollib Peek pärast mõnda uudisteta tundi harvemini. Kahe uudisteta päeva järel (12 tunni järel, kuni pakk näitab endiselt "Label created" või "Received by carrier") kontrollib see kord tunnis, ja iga 6 tunni järel pärast seitset uudisteta päeva staatuses "Label created". Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Teavitused: "Every scan", "Important steps" või "Delivery only". Peek ei saa sinu eest Ekarti ega poega ühendust võtta.

## Küsimused Ekarti jälgimise kohta

### Kuidas ma oma Ekart Logisticsi pakki jälgin?

Kleebi 14-kohaline jälgimis-ID poe saatmiskirjast või SMS-ist Peeki ülalolevasse kasti või sisesta see aadressil ekartlogistics.in (või kleebi link `ekartlogistics.com/shipmenttrack/…` otse Peeki). Kasuta jälgimis-ID-d, mitte poe tellimuse numbrit.

### Kuidas näeb välja Ekarti jälgimis-ID?

Ekarti jälgimis-ID koosneb 14 märgist: kolm tähte, seejärel `C`, `P` või `R`, seejärel kümme numbrit — näiteks `FMPP4829105736` (väljamõeldud). Peek tunneb automaatselt ära 17 levinud eesliidet (sealhulgas `FMP`, `DEL`, `MYN`, `MYS`, `SHO` ja `SRT`) ning kontrollib teiste neljatäheliste eesliidete puhul Ekarti jälgimist.

### Mida tähendab InscannedAtDH Ekarti jälgimises?

`InscannedAtDH` (ja `PrimaryDHInscan`) tähendab, et pakk skanniti sisse Ekarti jaotuskeskuses (DH). Teel sinu poole on see kohalik keskus enne staatust `Out For Delivery`; pärast RTO skannimist on see müüja keskus.

### Mida tähendavad undelivered_attempted ja RTO Ekarti jälgimises?

`undelivered_attempted` või `Unsuccessful` tähendab, et tarnering lõppes kohaletoimetamiseta (kuupäev `Rescheduled to:` järel näitab järgmist katset). `ShipmentRtoConfirmed` või `Marked RTO: ORDER_REJECT` käivitab tagastamise saatjale (RTO): pakk läheb tagasi müüjale ja hilisem `Delivered` skannimine tähendab, et müüja sai selle tagasi.

### Mis on Ekarti klienditeeninduse number kadunud või hilinenud paki korral?

Ekarti veebileht ei avalda saajatele klienditeeninduse telefoninumbrit ega e-posti aadressi (selle KKK käsitleb müüjaportaali pileteid, millele vastatakse 24 tunni jooksul). Hilinemiste, RTO tagasimaksete või asenduste osas võta ühendust poe või kauplemisplatvormiga, kust tellisid.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – kolm korduskatset, ümberplaneerimine enne RTO-d, tugi müüjatele portaali piletiga, vastus 24 tunni jooksul
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – nimed, jälgimis-ID kujud ja kuidas Peek neid tuvastab, jälgimislingid, Ekarti jälgimine, skannimiste sõnastused ja koodid etappidega, RTO, eeldatav tarnekuupäev
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – Shiprocketi jälgimislingid
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Parcelforce'i PB ja AliExpressi HRBC kujud, tuvastamisel küsitavad vedajad, üleandmised
:::
