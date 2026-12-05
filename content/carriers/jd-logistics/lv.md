---
title: JD Logistics izsekošana: JD numuri, statusi un kontakti
description: Izsekojiet JD Logistics (京东物流) paku: JD un VG numuru formas, JD soļu nozīme, kurš piegādā ASV un kā sazināties ar JD.
slug: jd-logistics-sutijuma-izsekosana
published: 2026-12-01
updated: 2026-12-01
---

JD Logistics (京东物流, Jingdong Logistics) ir JD.com loģistikas uzņēmums, kas pats kotējas Honkongas biržā. Ārvalstīs tas strādā ar zīmoliem JoyLogistics un JoyExpress: nosūta pārdevēju preces no savām noliktavām ASV, Apvienotajā Karalistē, Austrālijā un citās valstīs, kā arī pārvadā interneta pārdevēju pakas no Ķīnas. Izsekojiet paku [JD starptautiskajā izsekotājā](https://www.jingdonglogistics.com/Tracking) angļu valodā vai ielīmējiet numuru augšējā lodziņā. Numuru sniedz veikals, kas nosūtīja jūsu pasūtījumu.

## JD Logistics izsekošanas numurs: kā tas izskatās

Formas, kuras Peek atpazīst kā JD Logistics, un viena, kas tā nav, ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `JD4829105736491` | JD un 13 cipari: JD Logistics pavadzīme. |
| `JDA482910573649` | JD, burts un 12 cipari: arī JD Logistics. |
| `JDAP48291057364` | JD, divi burti un 11 cipari: arī JD Logistics. |
| `VG48291057364` | VG un 11 cipari: arī JD Logistics, taču šāda forma var būt arī La Poste numuriem, tāpēc Peek nenosauc JD uzreiz (zemāk). |
| `JD482910573649182736` | JD un 18 cipari: nav JD Logistics. Šo formu izmanto [DHL Paket](carrier:dhl). |

Mazie burti, atstarpes un defises lietotnē Peek nav svarīgi. JD starptautiskais izsekotājs vienlaikus pieņem līdz 100 numuriem, atdalītiem ar atstarpēm: nospiediet Enter vai „Track“.

**Kur to atrast.** To sniedz veikals, kas rezervēja JD, nosūtīšanas e-pastā vai jūsu pasūtījuma lapā. Ja nevarat to atrast, skatiet [kā atrast savu izsekošanas numuru](guide:find-tracking-number).

**Paka Ķīnas iekšienē.** Paka ceļā Ķīnas iekšienē, piemēram, uz ekspeditora noliktavu, tiek izsekota JD ķīniešu vietnē [jdl.com](https://www.jdl.com/orderSearch). Ierakstiet pavadzīmes vai pakas numuru sadaļā `运单查询` (pavadzīmes meklēšana) un nospiediet `立即查询` (meklēt tagad). Tā pieņem vairākus numurus, atdalītus ar komatiem, atstarpēm vai rindu pārtraukumiem.

## JD Logistics izsekošanas statusu skaidrojums

JD starptautiskā izsekošana parāda katru soli angļu valodā kopā ar vietu, kur tas notika. Šie ir soļi, kurus Peek ir redzējis JD vārdiem tajā secībā, kādā ar tiem saskaras paka no kādas no JD noliktavām ārvalstīs:

| JD rāda | Peek statuss | Ko tas nozīmē jums |
| --- | --- | --- |
| `Picking Completed.` | „Received by carrier“ | Jūsu pasūtījums tika nokomplektēts JD noliktavā, kurā jau atradās pārdevēja krājumi. |
| `Weighed at Warehouse.` | „Received by carrier“ | Nosvērta tajā pašā noliktavā pirms izsūtīšanas. |
| `Departed from Warehouse.` | „In transit“ | Tā ir atstājusi JD noliktavu. |
| `Handed over to Carrier` | „In transit“ | JD nodeva to pārvadātājam, kas piegādā jūsu apkaimē. |
| `Shipping Label Created` | bez izmaiņām | Tā pārvadātāja etiķete, kuru pārsūtīja JD. Pakas statuss paliek tāds pats. |
| `Arrived at GOFO Regional Hub` | „In transit“ | ASV: GOFO Express, pārvadātājs, kuru JD vēsture rāda tur piegādājam, noskenēja to savā mezglā. |

**Paka no Ķīnas** iziet citus soļus šādā secībā. Vispirms `Shipment Picked up` (paņemta no veikala), pēc tam `Arrived at Warehouse`, `Weighed at Warehouse` un `Consolidation Completed` JD noliktavā Ķīnā, kur tā tiek glabāta līdz izsūtīšanai: visi kā „Received by carrier“. Konsolidēta nozīmē sapakota kopā ar citām pakām lidojumam, nevis piegādāta. Pēc tam visi kā „In transit“: `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (eksporta atmuitošana pabeigta), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (JD rakstība: muitas aģentūra paņēma atmuitoto paku, nevis jūs) un `Handover to local carrier`. ASV zem JD kodiem seko GOFO soļi: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (iekrauta GOFO mezglā) un `Arrived at GOFO Delivery Station` („In transit“), pēc tam `Out for Delivery` („Out for delivery“).

**Vietējā pārvadātāja numurs.** JD izsekotājā rinda `Departed from Warehouse.` pakai no Ķīnas beidzas ar „Tracking no“ un numuru, kuru pakai piešķīra piegādes pārvadātājs jūsu pusē (ASV – GOFO numurs, kas sākas ar GFUS). Peek izlaiž šo numuru no rindas, bet vaicā ar to attiecīgā pārvadātāja izsekotājam, kad numura forma norāda pārvadātāju, kā GFUS un 14 cipari norāda GOFO. Tiklīdz GOFO parāda vismaz tikpat svaigu skenējumu kā JD jaunākais, Peek izseko paku tur, saglabā JD soļus vēsturē, un pie pakas redzams „Delivery with GOFO Express“. Numuru, kuru Peek nevar piesaistīt pārvadātājam, meklējiet vietējā pārvadātāja vietnē.

Pārējos JD soļus Peek nolasa pēc koda, ko JD piešķir katram: pasūtījums izveidots („Label created“); sākta atmuitošana („At customs“); atmuitošana pabeigta, izkraušana vai iekraušana šķirošanas centrā, izkraušana galamērķa vietā un paka, kas nosūtīta uz vai ieradusies ārvalstu šķirošanas centrā („In transit“); JD kurjers ceļā pie jums („Out for delivery“); parakstīts par saņemšanu („Delivered“). Katra rinda saglabā paša JD vārdus. JD piegādes rindā norādīts kurjera vārds un tālruņa numurs: Peek izlaiž abus.

**Rindas no JD ķīniešu izsekotāja.** Pakai Ķīnas iekšienē rindas ir ķīniešu valodā. Starp tām: `京东快件已取件` (paņemta no nosūtītāja), `已到达【…】` (ieradusies kvadrātiekavās nosauktajā vietā: šķirošanas centrā vai piegādes stacijā pirms kurjera brauciena), `正在派送中` (tiek piegādāta) un `已送达` (piegādāta).

## JD Logistics piegāde ASV, Apvienotajā Karalistē, Kanādā un Austrālijā

**Pakas no Ķīnas.** JD pakalpojums Cross-Border Parcels interneta pārdevējiem, kas sūta no Ķīnas, uzskaita ASV, Apvienoto Karalisti, Austrāliju, Kanādu, Meksiku un Krieviju. Pārdevēji izvēlas standarta, ekspres- vai ekonomisko sūtīšanu. JD nosūta pakas ar lidmašīnu, pēc tam nodod vietējiem partneriem pēdējai jūdzei, kas pēc JD teiktā vidēji ilgst 3 līdz 6 darba dienas. Šos partnerus uzņēmums nenosauc. ASV JD vēsture rāda, ka piegādā [GOFO Express](carrier:gofo), un GOFO soļi parādās paša JD izsekošanā.

**Pakas no JD noliktavas jūsu tuvumā.** JD pārvalda noliktavas arī ārvalstīs: cita starpā ASV (Ņūdžersijā, Losandželosā un Atlantā), Anglijā un Sidnejā. Pārdevējs, kas tur glabā krājumus, var nosūtīt jūsu pasūtījumu no jūsu valsts iekšienes: tad vēsturē vispirms redzami `Picking Completed.` un `Weighed at Warehouse.`. Paka no Ķīnas tā vietā sākas ar `Shipment Picked up`.

JD lapās nav teikts, cik piegādes mēģinājumu veic vietējais pārvadātājs vai kur gaida nepiegādāta paka: tas ir atkarīgs no pārvadātāja jūsu valstī. Skatiet [neizdevusies piegāde](guide:missed-delivery).

**Muita.** Paka no Ķīnas šķērso muitu jūsu valstī. JD noteikumi starptautiskajam eksprespārvadājumam no Ķīnas nosaka, ka atmuitošanā var rasties nodevas un nodokļi, ka tos maksā nosūtītājs vai saņēmējs un ka sūtīšanas maksa tos neietver. Pajautājiet veikalam, vai jūsu cena tos ietvēra. Vairāk sadaļā [muitā aizturētas pakas](guide:customs).

## JD Logistics paka neatjauninās, ir pazudusi vai atgriezta

**Vēl nekā.** Ja JD izsekotājs ar šo numuru neko neatrod, pārbaudiet to pie pārdevēja. Peek rāda „Waiting for JD Logistics“ un turpina pārbaudīt.

**Dienām bez atjauninājuma.** Kad pakai statusā „Label created“, „Received by carrier“ vai „In transit“ 4 dienas nav bijis jauna skenējuma, Peek norāda, ka pakas bieži klusē garos lidojumos, muitā vai nedēļas nogalē (pēc trim nedēļām bez skenējuma tā vietā iesaka jautāt pārdevējam), un pievieno saiti „Get help from JD Logistics“ uz JD kontaktu lapu (kad piegādi pārņēmis GOFO – „Get help from GOFO Express“ un GOFO klientu apkalpošanas lapu). Sūtījums, kas joprojām ir statusā „Label created“, nesaņem nevienu no šīm abām piezīmēm: Peek raksta „The sender hasn’t handed it to JD Logistics yet.“. Vairāk sadaļās [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating) un [paku izsekošana no Ķīnas](guide:tracking-from-china).

**Kavējas vai pazudusi.** JD rezervēja pārdevējs, tāpēc vispirms jautājiet pārdevējam. Starptautiskā ekspresa no Ķīnas noteikumos JD pavadzīmē norādīto paredzamo piegādes laiku sauc tikai par informatīvu: kavējuma gadījumā JD neatmaksā piegādi un nemaksā kompensāciju. Skatiet [pazudušas pakas](guide:lost-parcel).

**Atgriezta.** JD starptautiskā ekspresa no Ķīnas noteikumi nepiedāvā atgriešanas pakalpojumu, tiklīdz paka ir atstājusi kontinentālo Ķīnu. Lai atgrieztu pasūtījumu, pajautājiet veikalam, kā rīkoties. Skatiet [atgriezta nosūtītājam](guide:returned-to-sender).

**Piegādāta, bet nav tur.** Pajautājiet veikalam, pārbaudiet pie kaimiņiem un ēkas recepcijā, un skatiet [piegādāta, bet nav saņemta](guide:delivered-not-received).

## JD Logistics klientu apkalpošana un kontakti

JD starptautiskā [lapa Contact Us](https://www.jingdonglogistics.com/contact) sniedz klientu apkalpošanu pa valstīm ar darba laiku:

- **Amerikas Savienotās Valstis**: org.cs.us1@jd.com, no pirmdienas līdz piektdienai, 8:00 līdz 17:00.
- **Apvienotā Karaliste**: org.cs.eu1@jd.com, no pirmdienas līdz piektdienai, 9:00 līdz 18:00, tā pati klientu apkalpošana kā Vācijai, Nīderlandei un Francijai.
- **Austrālija**: +61 (02) 87239755 un org.cs.intl1@jd.com, no pirmdienas līdz piektdienai, 9:00 līdz 18:00.

JD nenorāda laika joslu šīm stundām, svētku dienās ir slēgts un nenorāda kontaktus Kanādai vai Īrijai. Ķīnā JD tālrunis ir 950616, JD angļu valodas lapā International Express rakstīts 0086 950616; [jdl.com lapā Contact Us](https://www.jdl.com/en/contactUs) ir arī poga „Online Consultation“. Par pašu pasūtījumu jautājiet veikalam: JD rezervēja pārdevējs, nevis jūs.

## Izsekojiet JD Logistics paku ar Peek

[Peek](/) uzreiz atpazīst JD Logistics pēc JD… formām augšējā tabulā. VG numurs atbilst arī La Poste formai: Peek pārbauda to pie La Poste un citos izsekošanas pakalpojumos, un, ja tie to neatrod, pieskarieties „Change“ un izvēlieties JD Logistics. jingdonglogistics.com izsekošanas saite ar `waybillCodes=` reģistrē paku zem JD Logistics neatkarīgi no tajā esošā numura; no jdl.com saites Peek paņem numuru tikai tad, ja tam ir viena no JD… formām. Ja jūsu JD numurs izskatās citādi, tik un tā ielīmējiet to: Peek izseko vairāk nekā 5500 pārvadātāju. Pēc tam pieskarieties „Change“ un izvēlieties JD Logistics zem „All carriers“ (meklēšana pēc Jingdong vai 京东物流 to arī atrod), vai izmantojiet „Change carrier“ jau pievienotai pakai.

Peek nolasa JD starptautisko izsekošanu: statusu, katru soli JD vārdiem ar tā pilsētu un valsti (angļu valodā, pat ja JD raksta valsti ķīniski) un piegādes laiku. Laiki tiek nolasīti pēc skenējumu veikušās vietas pulksteņa un rādīti jūsu ierīces laika joslā; vietnē peektracker.com un iPhone un Android lietotnēs rinda zem vēstures nosauc šo joslu. Peek nerāda paredzamo piegādes datumu JD pakām. Tas izlaiž saņēmēja datus un piegādes fotoattēlus, ko var saturēt JD izsekošana, kurjera vārdu un tālruņa numuru, kā arī vietējā pārvadātāja numuru izbraukšanas rindas beigās.

JD numuriem pakām Ķīnas iekšienē (JD un 13 cipari, kas sākas ar 0; JDJ, JDK, JDV vai JDX un 12 cipari; JDVA, JDVB, JDVC vai JDAZ un 11) Peek atver JD ķīniešu izsekotāju vietnē jdl.com starptautiskā vietā. JDW un 12 cipariem, vai JDAP un 11, tas nolasa tikai starptautisko izsekotāju; pārējiem JD numuriem vispirms starptautisko, pēc tam ķīniešu, kad pirmajā nekā nav. Peek parāda ķīniešu rindas ķīniešu valodā bez kurjera vārda, tālruņa numura vai parakstītāja vārda. JD ķīniešu izsekotājs bieži prasa pārbaudi, kuru Peek nevar iziet: tad Peek to attiecīgajam numuram atstāj mierā uz 6 stundām vai ilgāk, līdz vienai dienai, tāpēc, ja paka Ķīnas iekšienē lietotnē Peek neko nerāda, meklējiet to vietnē jdl.com. Tukša atbilde no JD nepierāda, ka numurs ir nepareizs: Peek turpina pārbaudīt.

Kamēr paka ir atvērta vai tās piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz pat reizei 10 minūtēs un līdz pat reizei 2 minūtēs (ik pēc 5, kad jāatver JD ķīniešu izsekotājs) no plkst. 6.00 pēc vietējā laika dienā, kad JD noskenē paku kā nodotu piegādei, kamēr atbild paša JD izsekotājs; citādi katru stundu. Tikai ar izsekošanas pakalpojumu starpniecību tā ir katra stunda, ik pēc 3 stundām pēc klusas dienas un līdz pat reizei 15 minūtēs dienā, kad paka ir nodota piegādei, kamēr tā ir atvērta vai paziņojumi ir ieslēgti. Kad piegādi pārņem cits pārvadātājs, Peek seko paku piegādājošā pārvadātāja ritmam. Pēc divām dienām bez jaunumiem (12 stundām, kamēr paka joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda katru stundu, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par „Every scan“, „Important steps“ vai „Delivery only“. Tas nevar sazināties ar JD vai veikalu jūsu vietā.

## Jautājumi par JD Logistics izsekošanu

### Vai JD Logistics ir uzticams?

Jā. JD.com sāka būvēt savu valsts mēroga loģistikas tīklu 2007. gadā, izveidoja JD Logistics kā uzņēmējdarbības grupu 2017. gadā un 2021. gada maijā kotēja to Honkongas biržā (akciju kods 2618). Uzņēmums norāda, ka 2026. gada 30. jūnijā tam bija vairāk nekā 1600 pašu noliktavu, kā arī 2000 trešo pušu pārvaldītu noliktavu 26 tirgos.

### Kā izsekot JD Logistics paku?

Vietnē jingdonglogistics.com/Tracking vai vietnē jdl.com pakai Ķīnas iekšienē. Vai ielīmējiet numuru augšējā lodziņā.

### Kurš piegādā JD Logistics pakas ASV?

JD nenosauc savus vietējos partnerus. ASV JD vēsture rāda, ka piegādā GOFO Express: pēc `Handed over to Carrier` vai `Handover to local carrier` paša JD izsekošanā seko tādi soļi kā `Arrived at GOFO Regional Hub` un `Arrived at GOFO Delivery Station`. Kad JD izbraukšanas rindā ir GOFO GFUS numurs, Peek izseko paku arī GOFO izsekotājā, tiklīdz GOFO to ir noskenējis.

### Kāpēc mana JD Logistics izsekošana neatjauninās?

JD zem šī numura vēl nekā nav, paka ir lidojumā vai muitā, vai vietējais pārvadātājs nav ziņojis. Pēc 4 dienām bez skenējuma jautājiet pārdevējam vai savas valsts JD klientu apkalpošanai. Pakai Ķīnas iekšienē pārbaudiet jdl.com.

### Kā sazināties ar JD Logistics?

Izmantojot lapu Contact Us vietnē jingdonglogistics.com, kurā sniegta klientu apkalpošana un darba laiks ASV, Apvienotajai Karalistei, Austrālijai un citām valstīm, bet ne Kanādai vai Īrijai. Ķīnā – izmantojot jdl.com lapu Contact Us. Par savu pasūtījumu vispirms jautājiet veikalam.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – angļu valodas izsekotājs, līdz 100 numuriem, atdalītiem ar atstarpēm, Enter vai „Track“
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – JD.com loģistikas uzņēmums, HKEX 2618, JoyLogistics un JoyExpress, noliktavas un tirgi 2026. gada 30. jūnijā
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – klientu apkalpošanas e-pasti, Austrālijas numurs, darba laiks un slēgtās dienas pa valstīm, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – apkalpotās valstis, sūtīšanas opcijas, lidojumi, pēdējās jūdzes partneri, 3 līdz 6 darba dienas
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – ASV noliktavas
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – noliktava Anglijā
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – noliktavas Sidnejā
- [JDL: 运单查询 (pavadzīmes meklēšana)](https://www.jdl.com/orderSearch) – ķīniešu izsekotājs, pavadzīmes vai pakas numurs, vairāki numuri
- [JDL: 服务细则 (pakalpojumu noteikumi)](https://www.jdl.com/serviceDetails) – starptautiskais ekspresis: nodevas un nodokļi, prognoze tikai uzziņai, nav atgriešanas pēc izvešanas uz ārzemēm
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – ekspresis no Ķīnas saņēmējiem ārvalstīs, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – tālrunis 950616, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007, 2017, kotēšana Honkongā 2021. gada maijā
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numuru formas un saites, JD soļu formulējumi un kodi, GOFO JD vēsturē, ko Peek nolasa un izlaiž, JD ķīniešu izsekotājs un kuri numuri to atver, nodošana GOFO
:::
