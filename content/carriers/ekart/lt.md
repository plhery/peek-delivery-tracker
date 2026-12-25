---
title: Ekart sekimas: ID formatai, būsenos ir RTO paaiškinimas
description: Sekite Ekart Logistics siuntą Indijoje: 14 simbolių ID formatas, ką reiškia InscannedAtDH, undelivered_attempted ir RTO, ir į ką kreiptis.
slug: ekart-siuntos-sekimas
published: 2026-12-05
updated: 2026-12-26
---

Sekite Ekart (eKart Logistics) siuntą Indijoje įklijuodami jos 14 simbolių sekimo ID (trys raidės, `C`, `P` arba `R` ir dešimt skaitmenų — pavyzdžiui `FMPP…`) į laukelį viršuje arba ekartlogistics.in. Naudokite sekimo ID (ne parduotuvės užsakymo numerį) iš pardavėjo išsiuntimo pranešimo. Jei sekimas rodo `InscannedAtDH`, jūsų siunta yra pristatymo centre prieš išvežiojimą; `ShipmentRtoConfirmed` arba `Marked RTO` reiškia grąžinimą pardavėjui — pirmiausia susisiekite su parduotuve arba prekyviete, nes Ekart nenurodo telefono numerio gavėjams.

## Ekart sekimo ID: kaip jis atrodo

Peek kodas atpažįsta Ekart sekimo ID kaip tris raides, tada `C`, `P` arba `R`, tada dešimt skaitmenų: iš viso 14 simbolių. Su išgalvotais skaitmenimis:

| Sekimo ID (išgalvotas) | Kas tai |
| --- | --- |
| `FMPP4829105736` | Viena iš raidžių grupių, kurias Peek sieja su Ekart (išvardytos žemiau), tada `C`, `P` arba `R` ir dešimt skaitmenų. Peek įvardija Ekart vien pagal formą. |
| `ABCP4829105736` | Kitos raidės pradžioje, ta pati struktūra. Tai gali būti Ekart, bet Peek negali to nustatyti vien iš formos, todėl klausia Ekart (žr. žemiau). |

Raidžių grupės, kurias Peek sieja su Ekart, yra `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` ir `TEL`. Tarpai ir mažosios raidės nesvarbūs įklijuojant ID į Peek. Dvi išimtys: šios struktūros ID, prasidedantis `PB`, skaitomas kaip britų kurjerio [Parcelforce](carrier:parcelforce), o prasidedantis `HRBC` nesiūlomas kaip Ekart, nes atitinka AliExpress formą. Jei jūsų siunta iš Indijos parduotuvės, paspauskite "Change" ir pasirinkite Ekart.

Naudokite sekimo ID, o ne parduotuvės užsakymo numerį. Negalite rasti? Ieškokite Ekart sekimo nuorodos parduotuvės žinutėje arba žr. [kaip rasti sekimo numerį](guide:find-tracking-number).

## Ekart sekimo būsenų paaiškinimas

Ekart sekimo sistema kiekvienam nuskaitymui pateikia datą, laiką ir miestą. Kai kurios eilutės parašytos paprasta anglų kalba, pavyzdžiui `Shipment Created`. Kitos yra kodas su brūkšniu ir centro pavadinimu, pavyzdžiui `InscannedAtDH` ir tada centras. Eilutės, kurias Peek kodas žino iš Ekart sekimo sistemos, maždaug tokia tvarka, kokia siunta jas gauna:

| Ekart nurodo | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | Pardavėjas užsakė Ekart. Ekart dar neturi siuntos. | "Label created" |
| `OutForPickupEvent` | Ekart paėmimo maršrutas vyksta pas pardavėją. Siunta vis dar pas pardavėją. | "Label created" |
| `NotPickedEvent` | Paėmimas nepavyko: siunta vis dar pas pardavėją. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart paėmė siuntą iš pardavėjo. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` ir kitas centras | Keliauja Ekart tinklu tarp centrų. | "In transit" |
| `Expected` | Centras, į kurį keliauja siunta, informuotas, kad ji atvyksta. | "In transit" |
| `Received`, `Received at` ir centras | Atvyko į Ekart centrą. | "In transit" |
| `InscannedAtFacility` | Nuskenuota Ekart padalinyje. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | Jūsų rajoną aptarnaujančiame pristatymo centre (DH): toliau seks pristatymas. | "In transit" |
| `Out For Delivery` | Šiandien pristatymo maršrute. | "Out for delivery" |
| `Delivered` | Pristatyta jums. Po RTO eilutės: grąžinta pardavėjui (žemiau). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | Bandyta pristatyti, bet nepavyko. Tuo pačiu metu prie centro gali pasirodyti `undelivered_update`. | "Delivery attempted" |
| `undelivered_unattempted` | Pristatymo maršrutas baigėsi be bandymo. | "Delivery attempted" |
| `Unsuccessful` ir priežastis, pavyzdžiui `Unsuccessful Unable to attempt delivery due to operational issues` arba `Unsuccessful Undelivered. (Rescheduled to: …)` | Dienos pristatymo maršrutas baigėsi nepristačius, nurodyta žodžiais. Data po `Rescheduled to:` yra kito bandymo diena. Eilutė `Unsuccessful` dėl paėmimo taip neskaitoma. | "Delivery attempted" |
| `PickupCancel` | Paėmimas atšauktas siuntai dar nepatekus į Ekart tinklą. | "Needs attention" |
| `ShipmentRtoConfirmed` | Grąžinimas pardavėjui (RTO) patvirtintas: siunta keliauja atgal. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | Žodžiais, po nesėkmingų pristatymo maršrutų: siunta pažymėta grąžinti pardavėjui, o priežastis nurodyta po dvitaškio. Vėlesnės eilutės rodo kelionę atgal. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | Pakeliui atgal pas pardavėją. | "Return in progress" |

**RTO.** Peek traktuoja `ShipmentRtoConfirmed`, eilutę su `Marked RTO` arba bet kurią eilutę, kurios kodas prasideda `Rto` ar `Return`, kaip grąžinimo pardavėjui pradžią: ta ir kiekviena vėlesnė eilutė reiškia kelią atgal. `InscannedAtDH` tada reiškia pardavėjo centrą, ne jūsų, o vėlesnis `Delivered` reiškia, kad siunta pasiekė pardavėją: Peek rodo ją kaip "Returned to sender", o ne "Delivered". Daugiau žr. [ką reiškia sekimo būsenos](guide:tracking-statuses).

## Kaip Ekart pristato Indijoje

Peek kodas žino Ekart tik Indijoje. Eilutės aukščiau apibūdina maršrutą: paėmimas iš pardavėjo, Ekart centrai, pristatymo centras netoli jūsų, tada pristatymo maršrutas. Peek neperduoda Ekart siuntų jokiam kitam vežėjui.

Pagal Ekart DUK pardavėjams pristatymo laikas priklauso nuo pašto kodo (pincode), kuriuo siunta paimama iš pardavėjo, o nepavykus pristatyti Ekart bando dar tris kartus. Kliento prašymu pardavėjas gali perkelti pristatymą, kol siunta nepažymėta RTO. Jei norite kitos dienos, klauskite parduotuvės, kuri užsakė Ekart. [praleistas pristatymas](guide:missed-delivery).

## Ekart sekimas nesinaujina, RTO arba nepristatyta

**Užstrigo ties `Shipment Created` arba `Pickup Requested`.** Pardavėjas užsakė Ekart, bet dar neperdavė siuntos. `NotPickedEvent` reiškia nepavykusį paėmimą. Paklauskite pardavėjo, kada ji bus išsiųsta.

**Dienas nėra naujo nuskaitymo.** Kai užsakyta, paimta ar pakeliui esanti siunta keturias dienas negauna naujo nuskaitymo, Peek pažymi ją to nuskaitymo diena: "No tracking update since Mon 12 Oct". Paklauskite parduotuvės, kas ją sulaiko. Žr. [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` arba `Unsuccessful`.** Pristatymas neįvyko; `Rescheduled to:` nurodo dieną, kai Ekart planuoja bandyti vėl. Kitos sekimo eilutės parodys, ar siunta išvažiuoja dar kartą, ar grįžta atgal. Įsitikinkite, kad parduotuvė turi teisingą jūsų adresą ir telefono numerį.

**`ShipmentRtoConfirmed` arba `Marked RTO: ORDER_REJECT`.** Siunta grįžta pardavėjui. Kai Ekart sekimas ten parodo `Delivered`, Peek rodo "Returned to sender". Paprašykite parduotuvės grąžinti pinigus arba išsiųsti dar kartą: žr. [grąžinta siuntėjui](guide:returned-to-sender).

**`PickupCancel`.** Paėmimas iš pardavėjo buvo atšauktas, todėl siunta niekada nepateko į Ekart tinklą. Paklauskite pardavėjo, ar jūsų užsakymas dar atvyks.

**Pristatyta, bet niekas neatvyko.** Patikrinkite su namiškiais, kaimynais ir pastato apsauga ar registratūra, tada praneškite parduotuvei. Žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Dingusi arba pažeista.** Klauskite pardavėjo arba prekyvietės, iš kurios pirkote: Ekart užsakė jie. Žr. [dingusios siuntos](guide:lost-parcel) ir [pažeistos siuntos](guide:damaged-parcel).

## Ekart klientų aptarnavimas ir kontaktai

Ekart svetainėje nenurodytas joks telefono numeris ar el. paštas gavėjams; jos DUK nukreipia pardavėjus į užklausą portale, į kurią atsakoma per 24 valandas. Dėl užsakymo pirmiausia kreipkitės į parduotuvę arba prekyvietę, kurioje pirkote: Ekart užsakė jie, o pinigų grąžinimą ar naują siuntą tvarko jie.

Prieš mokėdami bet ką, ko prašo SMS apie siuntą, perskaitykite [sukčių SMS apie pristatymus](guide:delivery-scam-texts).

## Sekite Ekart siuntą su Peek

Įklijuokite sekimo ID į [Peek](/). Su viena iš aukščiau nurodytų raidžių grupių, po kurios eina `C`, `P` arba `R`, Peek iškart nurodo Ekart ("Detected carrier"); "Change" pasirenka kitą vežėją. Su kitomis raidėmis pradžioje Peek rodo "Checking tracking services…" ir klausia Ekart sekimo, ar jis turi šį ID: kai tik pasirodo nuskaitymas, Peek praneša "Ekart has this parcel." ir seka ją ten. Jei Ekart sekimas kol kas nieko neturi, Peek klausia sekimo paslaugų; kad vis tiek gautumėte pačios Ekart eilutes, paspauskite "Change", kur Ekart yra skiltyje "Fits this number", ir pasirinkite jį.

Veikia ir Ekart sekimo nuorodos (ekartlogistics.com, tada shipmenttrack ir ID) įklijavimas: Peek paima ID ir nurodo Ekart nepriklausomai nuo raidžių. Jei pardavėjas atsiuntė shiprocket.co nuorodą, galite įklijuoti ją: tuomet Peek seka siuntą [Shiprocket](carrier:shiprocket) sekimo puslapyje, o ne Ekart. Ranka pasirinkus Ekart bet kam kitam nei keturios raidės ir dešimt skaitmenų, rodoma "doesn’t issue numbers like this one".

Priskirta prie Ekart, siunta rodo "Waiting for Ekart" iki pirmojo Ekart nuskaitymo. Praėjus dviem dienoms po to, kai Ekart pirmą kartą praneša nežinantis numerio, Peek tai parodo ir priduria, kad siunta iš užsienio gali pasirodyti tik po kelių dienų. Be vežėjo pridėta siunta rodo "No tracking history yet". Peek skaito pačios Ekart sekimą be paskyros ar telefono numerio: kiekvieną eilutę Ekart žodžiais su kodais, tiksliu laiku ir Ekart nurodytu miestu, naujausias pirmiausia ir be pasikartojimų. Laikai rodomi jūsų įrenginio laiko juosta; peektracker.com ir iPhone bei Android programėlėse istorija baigiasi užrašu "Times are in your time zone:" ir jos pavadinimu. Ji rodo Ekart numatomą pristatymo datą, kol siunta keliauja pas jus, ir ją pašalina, kai siunta pristatoma arba grįžta atgal.

Kol siuntą laikote atidarytą arba pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių arba kas 2 minutes nuo 6:00 Indijos laiku tą dieną, kai Ekart nuskaito siuntą pristatymui, kol atsako pačios Ekart sekimas (tik per sekimo paslaugas — kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną, kol ją laikote atidarytą arba įjungti pranešimai); kitu metu kas valandą. Pristatymo dieną po kelių valandų be naujienų Peek tikrina rečiau. Po dviejų dienų be naujienų (12 valandų, kol siunta vis dar rodo "Label created" arba "Received by carrier") tikrina kas valandą, o kas 6 valandas po septynių dienų be naujienų ties "Label created". Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Pranešimai: "Every scan", "Important steps" arba "Delivery only". Peek negali susisiekti su Ekart ar parduotuve už jus.

## Klausimai apie Ekart sekimą

### Kaip sekti savo Ekart Logistics siuntą?

Įklijuokite 14 simbolių sekimo ID iš parduotuvės išsiuntimo el. laiško ar SMS į laukelį viršuje Peek programoje arba įveskite jį ekartlogistics.in (arba įklijuokite `ekartlogistics.com/shipmenttrack/…` nuorodą tiesiai į Peek). Naudokite sekimo ID, o ne parduotuvės užsakymo numerį.

### Kaip atrodo Ekart sekimo ID?

Ekart sekimo ID sudaro 14 simbolių: trys raidės, tada `C`, `P` arba `R`, tada dešimt skaitmenų — pavyzdžiui `FMPP4829105736` (išgalvotas). Peek automatiškai atpažįsta 17 įprastų priešdėlių (įskaitant `FMP`, `DEL`, `MYN`, `MYS`, `SHO` ir `SRT`), o dėl kitų keturių raidžių priešdėlių tikrina Ekart sekimą.

### Ką reiškia InscannedAtDH Ekart sekime?

`InscannedAtDH` (ir `PrimaryDHInscan`) reiškia, kad siunta buvo nuskenuota Ekart pristatymo centre (DH). Pakeliui pas jus tai vietinis centras prieš `Out For Delivery`; po RTO nuskaitymo tai pardavėjo centras.

### Ką reiškia undelivered_attempted ir RTO Ekart sekime?

`undelivered_attempted` arba `Unsuccessful` reiškia, kad pristatymo maršrutas baigėsi nepristačius (data po `Rescheduled to:` rodo kitą bandymą). `ShipmentRtoConfirmed` arba `Marked RTO: ORDER_REJECT` pradeda grąžinimą siuntėjui (RTO): siunta grįžta pas pardavėją, o vėlesnis `Delivered` nuskaitymas reiškia, kad pardavėjas ją atgavo.

### Koks yra Ekart klientų aptarnavimo numeris dingusiai ar vėluojančiai siuntai?

Ekart svetainė neskelbia klientų aptarnavimo telefono numerio ar el. pašto gavėjams (jos DUK apima pardavėjų portalo užklausas, į kurias atsakoma per 24 valandas). Dėl vėlavimų, RTO pinigų grąžinimo ar pakeitimo susisiekite su parduotuve ar prekyviete, iš kurios užsakėte.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – trys pakartotiniai bandymai pristatyti, perkėlimas iki RTO, pagalba pardavėjams per užklausą portale, atsakoma per 24 valandas
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – pavadinimai, sekimo ID formos ir kaip Peek jas atpažįsta, sekimo nuorodos, Ekart sekimas, nuskaitymų formuluotės ir kodai su etapais, RTO, numatoma pristatymo data
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – Shiprocket sekimo nuorodos
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Parcelforce PB ir AliExpress HRBC formos, vežėjai, kurių klausiama atpažįstant, perdavimai
:::
