---
title: Ekart izsekošana: ID formāti, statusi un RTO skaidrojums
description: Izsekojiet Ekart Logistics paku Indijā: 14 rakstzīmju ID formāts, ko nozīmē InscannedAtDH, undelivered_attempted un RTO, un kontakti.
slug: ekart-sutijuma-sekosana
published: 2026-12-05
updated: 2026-12-26
---

Izsekojiet Ekart (eKart Logistics) paku Indijā, ielīmējot tās 14 rakstzīmju izsekošanas ID (trīs burti, `C`, `P` vai `R` un desmit cipari — piemēram, `FMPP…`) augstāk esošajā laukā vai ekartlogistics.in. Paņemiet izsekošanas ID (nevis veikala pasūtījuma numuru) no pārdevēja nosūtīšanas ziņojuma. Ja izsekošana rāda `InscannedAtDH`, jūsu paka ir piegādes centrā pirms izbraukšanas; `ShipmentRtoConfirmed` vai `Marked RTO` nozīmē atgriešanu pārdevējam — vispirms sazinieties ar veikalu vai tirdzniecības platformu, jo Ekart nenorāda tālruņa numuru saņēmējiem.

## Ekart izsekošanas ID: kā tas izskatās

Peek kods atpazīst Ekart izsekošanas ID kā trīs burtus, tad `C`, `P` vai `R`, tad desmit ciparus: kopā 14 rakstzīmes. Ar izdomātiem cipariem:

| Izsekošanas ID (izdomāts) | Kas tas ir |
| --- | --- |
| `FMPP4829105736` | Viena no burtu grupām, ko Peek saista ar Ekart (uzskaitītas zemāk), tad `C`, `P` vai `R` un desmit cipari. Peek nosauc Ekart pēc formas vien. |
| `ABCP4829105736` | Citi burti sākumā, tāda pati uzbūve. Tas var būt Ekart, bet Peek nevar to noteikt pēc formas vien, tāpēc jautā Ekart (skatiet zemāk). |

Burtu grupas, ko Peek saista ar Ekart, ir `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` un `TEL`. Atstarpes un mazie burti nav svarīgi, ielīmējot ID lietotnē Peek. Divi izņēmumi: šādas uzbūves ID, kas sākas ar `PB`, tiek lasīts kā Apvienotās Karalistes kurjera [Parcelforce](carrier:parcelforce), savukārt ID ar sākumu `HRBC` netiek piedāvāts kā Ekart, jo tas atbilst AliExpress formai. Ja jūsu paka nāk no Indijas veikala, nospiediet "Change" un izvēlieties Ekart.

Izmantojiet izsekošanas ID, nevis veikala pasūtījuma numuru. Nevarat to atrast? Meklējiet Ekart izsekošanas saiti veikala ziņojumā vai skatiet [kā atrast izsekošanas numuru](guide:find-tracking-number).

## Ekart izsekošanas statusu skaidrojums

Ekart izsekotājs katram skenējumam uzrāda datumu, laiku un pilsētu. Dažas rindiņas ir parastā angļu valodā, piemēram, `Shipment Created`. Citas ir kods, kam seko domuzīme un centra nosaukums, piemēram, `InscannedAtDH` un tad centrs. Rindiņas, ko Peek kods pazīst no Ekart izsekotāja, aptuveni tādā secībā, kādā paka tās saņem:

| Ekart norāda | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | Pārdevējs ir pasūtījis Ekart. Ekart vēl nav pakas. | "Label created" |
| `OutForPickupEvent` | Ekart savākšanas maršruts ir ceļā pie pārdevēja. Paka joprojām ir pie pārdevēja. | "Label created" |
| `NotPickedEvent` | Savākšana neizdevās: paka joprojām ir pie pārdevēja. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart savāca paku pie pārdevēja. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` un nākamais centrs | Pārvietojas pa Ekart tīklu starp centriem. | "In transit" |
| `Expected` | Centrs, uz kuru tā dodas, ir informēts par ierašanos. | "In transit" |
| `Received`, `Received at` un centrs | Ieradusies Ekart centrā. | "In transit" |
| `InscannedAtFacility` | Noskenēta Ekart punktā. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | Piegādes centrā (DH), kas apkalpo jūsu rajonu: tālāk seko piegāde. | "In transit" |
| `Out For Delivery` | Šodien piegādes maršrutā. | "Out for delivery" |
| `Delivered` | Piegādāta jums. Pēc RTO rindiņas: piegādāta atpakaļ pārdevējam (zemāk). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | Tika mēģināts piegādāt, bet neveiksmīgi. Tajā pašā brīdī līdzās centram var parādīties `undelivered_update`. | "Delivery attempted" |
| `undelivered_unattempted` | Piegādes maršruts beidzās bez mēģinājuma. | "Delivery attempted" |
| `Unsuccessful` un iemesls, piemēram, `Unsuccessful Unable to attempt delivery due to operational issues` vai `Unsuccessful Undelivered. (Rescheduled to: …)` | Dienas piegādes maršruts beidzās bez piegādes, izteikts vārdos. Datums aiz `Rescheduled to:` ir nākamā mēģinājuma diena. Rindiņa `Unsuccessful` par savākšanu tā netiek lasīta. | "Delivery attempted" |
| `PickupCancel` | Savākšana tika atcelta, pirms paka nonāca Ekart tīklā. | "Needs attention" |
| `ShipmentRtoConfirmed` | Atgriešana pārdevējam (RTO) ir apstiprināta: paka dodas atpakaļ. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | Vārdos, pēc piegādes maršrutiem bez piegādes: paka atzīmēta atgriešanai pārdevējam ar iemeslu aiz kola. Turpmākās rindiņas ir atpakaļceļš. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | Ceļā atpakaļ pie pārdevēja. | "Return in progress" |

**RTO.** Peek lasa `ShipmentRtoConfirmed`, rindiņu ar `Marked RTO` vai jebkuru rindiņu, kuras kods sākas ar `Rto` vai `Return`, kā atgriešanas pārdevējam sākumu: šī un katra nākamā rindiņa attiecas uz atpakaļceļu. `InscannedAtDH` tad nozīmē pārdevēja centru, nevis jūsu, un vēlāks `Delivered` nozīmē, ka paka sasniedza pārdevēju: Peek to rāda kā "Returned to sender", nevis "Delivered". Vairāk sadaļā [ko nozīmē izsekošanas statusi](guide:tracking-statuses).

## Kā Ekart piegādā Indijā

Peek kods pazīst Ekart tikai Indijā. Rindiņas augstāk iezīmē maršrutu: savākšana pie pārdevēja, Ekart centri, piegādes centrs jūsu tuvumā un tad piegādes maršruts. Peek nenodod Ekart pakas nevienam citam pārvadātājam.

Saskaņā ar Ekart BUJ pārdevējiem piegādes laiks ir atkarīgs no pasta indeksa (pincode), kurā paku saņem no pārdevēja, un pēc neveiksmīgas piegādes Ekart mēģina vēl trīs reizes. Pēc klienta lūguma pārdevējs var pārplānot piegādi, kamēr paka nav atzīmēta kā RTO. Ja vēlaties citu dienu, jautājiet veikalam, kas pasūtīja Ekart. Skatiet [nokavēta piegāde](guide:missed-delivery).

## Ekart izsekošana neatjaunojas, RTO vai nav piegādāta

**Iestrēgusi uz `Shipment Created` vai `Pickup Requested`.** Pārdevējs ir pasūtījis Ekart, bet vēl nav nodevis paku. `NotPickedEvent` nozīmē neveiksmīgu savākšanu. Jautājiet pārdevējam, kad tā tiks izsūtīta.

**Dienām nav jauna skenējuma.** Kad pasūtīta, savākta vai ceļā esoša paka četras dienas nesaņem jaunu skenējumu, Peek atzīmē to ar šī skenējuma dienu: "No tracking update since Mon 12 Oct". Jautājiet veikalam, kas to aizkavē. Skatiet [kāpēc izsekošana pārstāj atjaunoties](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` vai `Unsuccessful`.** Piegāde nenotika; `Rescheduled to:` norāda dienu, kad Ekart plāno mēģināt vēlreiz. Izsekotāja nākamās rindiņas parāda, vai paka izbrauc atkal vai dodas atpakaļ. Pārliecinieties, ka veikalam ir jūsu pareizā adrese un tālruņa numurs.

**`ShipmentRtoConfirmed` vai `Marked RTO: ORDER_REJECT`.** Paka dodas atpakaļ pie pārdevēja. Tiklīdz Ekart izsekotājs to tur rāda kā `Delivered`, Peek rāda "Returned to sender". Lūdziet veikalam naudas atmaksu vai atkārtotu sūtīšanu: skatiet [atgriezts sūtītājam](guide:returned-to-sender).

**`PickupCancel`.** Savākšana pie pārdevēja tika atcelta, tāpēc paka nekad nenonāca Ekart tīklā. Jautājiet pārdevējam, vai jūsu pasūtījums joprojām nāks.

**Piegādāta, bet nekas nav atnācis.** Pārbaudiet pie mājsaimniecības locekļiem, kaimiņiem un ēkas apsardzes vai reģistratūras, tad ziņojiet veikalam. Skatiet [piegādāta, bet nav saņemta](guide:delivered-not-received).

**Pazudusi vai bojāta.** Jautājiet pārdevējam vai tirdzniecības platformai, kur pirkāt: Ekart pasūtīja viņi. Skatiet [pazudušas pakas](guide:lost-parcel) un [bojātas pakas](guide:damaged-parcel).

## Ekart klientu apkalpošana un kontakti

Ekart vietnē nav norādīts tālruņa numurs vai e-pasts saņēmējiem; tās BUJ novirza pārdevējus uz pieteikumu portālā, uz kuru atbild 24 stundu laikā. Par pasūtījumu vispirms jautājiet veikalam vai tirdzniecības platformai, kur pirkāt: viņi pasūtīja Ekart, un naudas atmaksa vai jauna paka nāk no viņiem.

Pirms maksājat kaut ko, ko prasa SMS par paku, izlasiet [krāpnieciskas piegādes SMS](guide:delivery-scam-texts).

## Izsekojiet Ekart paku ar Peek

Ielīmējiet izsekošanas ID lietotnē [Peek](/). Ar kādu no iepriekš minētajām burtu grupām, kam seko `C`, `P` vai `R`, Peek uzreiz nosauc Ekart ("Detected carrier"); "Change" izvēlas citu pārvadātāju. Ar citiem burtiem sākumā Peek rāda "Checking tracking services…" un jautā Ekart izsekotājam, vai tam ir šis ID: tiklīdz parādās skenējums, Peek paziņo "Ekart has this parcel." un seko tai tur. Ja Ekart izsekotājam pagaidām nekā nav, Peek tā vietā jautā izsekošanas servisiem; lai tomēr iegūtu Ekart paša rindiņas, nospiediet "Change", kur Ekart atrodas zem "Fits this number", un izvēlieties to.

Darbojas arī Ekart izsekošanas saites (ekartlogistics.com, tad shipmenttrack un ID) ielīmēšana: Peek paņem ID un nosauc Ekart neatkarīgi no burtiem. Ja pārdevējs tā vietā atsūtīja shiprocket.co saiti, varat ielīmēt to: Peek tad seko pakai [Shiprocket](carrier:shiprocket) izsekošanas lapā, nevis Ekart. Manuāli izvēloties Ekart jebkam citam, izņemot četrus burtus un desmit ciparus, tiek parādīts "doesn’t issue numbers like this one".

Piesaistīta Ekart, paka rāda "Waiting for Ekart" līdz Ekart pirmajam skenējumam. Divas dienas pēc tam, kad Ekart pirmoreiz paziņo, ka nepazīst numuru, Peek par to informē un piebilst, ka paka no ārvalstīm var parādīties tikai pēc vairākām dienām. Paka, kas pievienota bez pārvadātāja, rāda "No tracking history yet". Peek lasa Ekart paša izsekotāju bez konta vai tālruņa numura: katru rindiņu Ekart vārdiem ar kodiem, precīzu laiku un pilsētu no Ekart, jaunākās vispirms un bez atkārtojumiem. Laiki tiek rādīti jūsu ierīces laika joslā; vietnē peektracker.com un iPhone un Android lietotnēs vēsture noslēdzas ar "Times are in your time zone:" un tās nosaukumu. Tas rāda Ekart paredzamo piegādes datumu, kamēr paka ir ceļā pie jums, un noņem to, kad paka ir piegādāta vai dodas atpakaļ.

Kamēr paka ir atvērta vai tās piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz ik pēc 10 minūtēm vai ik pēc 2 minūtēm no plkst. 6:00 pēc Indijas laika dienā, kad Ekart noskenē paku piegādei, kamēr Ekart paša izsekotājs atbild (tikai caur izsekošanas servisiem — reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz ik pēc 15 minūtēm tajā dienā, kamēr paka ir atvērta vai paziņojumi ir ieslēgti); citādi reizi stundā. Piegādes dienā Peek pēc dažām stundām bez jaunumiem pārbauda retāk. Pēc divām dienām bez jaunumiem (12 stundām, kamēr paka joprojām rāda "Label created" vai "Received by carrier") pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie "Label created". Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Paziņojumi: "Every scan", "Important steps" vai "Delivery only". Peek nevar sazināties ar Ekart vai veikalu jūsu vietā.

## Jautājumi par Ekart izsekošanu

### Kā izsekot savu Ekart Logistics paku?

Ielīmējiet 14 rakstzīmju izsekošanas ID no veikala nosūtīšanas e-pasta vai SMS augstāk esošajā laukā lietotnē Peek vai ievadiet to ekartlogistics.in (vai ielīmējiet `ekartlogistics.com/shipmenttrack/…` saiti tieši Peek). Izmantojiet izsekošanas ID, nevis veikala pasūtījuma numuru.

### Kā izskatās Ekart izsekošanas ID?

Ekart izsekošanas ID ir 14 rakstzīmes: trīs burti, tad `C`, `P` vai `R`, tad desmit cipari — piemēram, `FMPP4829105736` (izdomāts). Peek automātiski atpazīst 17 izplatītus prefiksus (tostarp `FMP`, `DEL`, `MYN`, `MYS`, `SHO` un `SRT`) un pārbauda Ekart izsekotāju citiem četru burtu prefiksiem.

### Ko nozīmē InscannedAtDH Ekart izsekošanā?

`InscannedAtDH` (un `PrimaryDHInscan`) nozīmē, ka paka tika noskenēta Ekart piegādes centrā (DH). Ceļā pie jums tas ir vietējais centrs pirms `Out For Delivery`; pēc RTO skenējuma tas ir pārdevēja centrs.

### Ko nozīmē undelivered_attempted un RTO Ekart izsekošanā?

`undelivered_attempted` vai `Unsuccessful` nozīmē, ka piegādes maršruts beidzās bez piegādes (`Rescheduled to:` datums rāda nākamo mēģinājumu). `ShipmentRtoConfirmed` vai `Marked RTO: ORDER_REJECT` uzsāk Return to Origin (RTO): paka tiek atgriezta pārdevējam, un vēlāks `Delivered` skenējums nozīmē, ka pārdevējs to saņēma atpakaļ.

### Kāds ir Ekart klientu apkalpošanas numurs pazudušai vai kavētai pakai?

Ekart vietne nepublicē klientu apkalpošanas tālruņa numuru vai e-pastu saņēmējiem (tās BUJ aptver pārdevēju portāla pieteikumus, uz kuriem atbild 24 stundu laikā). Sazinieties ar veikalu vai tirdzniecības platformu, kur pasūtījāt, par kavējumiem, RTO atmaksām vai aizvietošanu.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – trīs atkārtoti piegādes mēģinājumi, pārplānošana pirms RTO, atbalsts pārdevējiem ar pieteikumu portālā, atbilde 24 stundu laikā
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – nosaukumi, izsekošanas ID formas un kā Peek tās atpazīst, izsekošanas saites, Ekart izsekotājs, skenējumu formulējumi un kodi ar posmiem, RTO, paredzamais piegādes datums
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – Shiprocket izsekošanas saites
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Parcelforce PB un AliExpress HRBC formas, pārvadātāji, kam jautā atpazīšanā, nodošanas
:::
