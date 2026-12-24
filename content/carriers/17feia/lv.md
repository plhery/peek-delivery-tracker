---
title: 17FEIA izsekošana: FEI…YQ numuri, statusi un piegāde
description: Izsekojiet 17FEIA (一起飞) paku no Ķīnas: 17 rakstzīmju FEI…YQ formāts, "Awaiting carrie scan" un muitas statusi, nodošana DPD/DHL/FedEx un atbalsts.
slug: 17feia-sutijuma-sekosana
published: 2026-12-05
updated: 2026-12-25
---

Izsekojiet 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) paku no Ķīnas, ielīmējot tās 17 rakstzīmju `FEI…YQ` numuru (`FEI`, divi burti, piemēram `SZ`, desmit cipari un `YQ`) augstāk redzamajā laukā vai vietnē www.17feia.com. 17FEIA nosūta pakas no savām noliktavām Šeņdžeņā vai Šanhajā, veic importa muitošanu un nodod piegādi vietējam partnerim — kad tā ierakstā norādīts DPD Germany, DHL vai FedEx ar partnera numuru, Peek seko nodošanai automātiski.

## 17FEIA izsekošanas numurs: kā tas izskatās

Peek atpazīst 17FEIA numurus kā FEI, divus burtus, desmit ciparus un YQ: kopā 17 rakstzīmes. Sūtījumiem no Šeņdžeņas divi burti aiz FEI ir SZ. Katrs tālāk redzamais piemērs ir izdomāts:

| Numurs | Kas tas ir |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, divi burti, desmit cipari un YQ: 17FEIA numurs. Peek nosauc 17FEIA pēc numura vien. |
| `FEISZ482910573YQ` | Tikai deviņi cipari: nav 17FEIA forma. Pārbaudiet, vai netrūkst cipara. |
| `FEISZ4829105736AB` | Divi citi burti, nevis YQ beigās. Peek nenosauc 17FEIA pēc numura vien, bet jautā 17FEIA izsekotājam, vai tam ir šī paka. |
| `HHWKG4829105736YQ` | YQ, bet priekšā HHW: [HuaHan Logistics](carrier:huahan) numurs. |

Peek lietotnē mazie burti, atstarpes un defises nav svarīgas.

**Kur to atrast.** Nosūtīšanas e-pastā, pasūtījuma lapā vai pārsūtīšanas starpnieka kontā, ja tādu izmantojāt. Citādi skatiet [kā atrast savu izsekošanas numuru](guide:find-tracking-number). Vēlāk 17FEIA ieraksts var nodot Peek arī piegādājošā pārvadātāja paša numuru.

## 17FEIA izsekošanas statusu skaidrojums

17FEIA ieraksts vairumam rindu pievieno īsu birku ķīniešu valodā un teksta rindu, jaunākās vispirms. Peek rāda tekstu angļu valodā un posmu nolasa no birkas. Pašas 17FEIA rindas secībā, kādā paka tās parasti sastop:

| 17FEIA norāda | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Item information received.` | 17FEIA ir pakas dati, bet pašas pakas vēl nav. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | Ceļā uz 17FEIA noliktavu, kur tā vēl nav. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | 17FEIA noliktava Šeņdžeņā vai Šanhajā ir saņēmusi paku. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | Noliktava gaida, līdz 17FEIA klients, kurš pasūtīja sūtījumu, apstiprinās pasūtījumu. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | Pasūtījums ir apstiprināts. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | Paka ir atstājusi noliktavu. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | Paka tiek deklarēta eksportam Ķīnā — ierasts solis pirms lidojuma. Muita to neaiztur, un tā nav jūsu valsts muita. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | Reiss ir izlidojis no Ķīnas. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Pietura pa ceļam, tad nākamais reiss. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Nolaidies vietā, kur paka iziet importa muitu. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | Muitas brokeris paņēma sūtījumu uz savu noliktavu muitošanai. Tā nav piegāde jums. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Importa muita to pārbauda. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | Pēc reisa nolaišanās muitošanas ostā importa muita inspicē sūtījumu un vēl nav to izlaidusi. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Importa muita to izlaida cauri. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Nodota piegādājošā pārvadātāja depo. Tālāk sekos šī pārvadātāja pirmais skenējums ("carrie" ir paša izsekotāja rakstība). | "In transit" |

**Divas rindas, kas neko nemaina.** `Estimated departure date:` ar datumu ir pirms lidojuma pierakstīts plāns, nevis skenējums: Peek to izlaiž. `Flight delayed.` (`航班延误`) nozīmē, ka reiss kavējas: Peek saglabā iepriekšējās rindas statusu.

**Progresa josla.** 17FEIA izsekošanas lapā redzama arī josla no 仓库收货 (saņemšana noliktavā) caur 飞机起飞 (lidmašīna pacēlās) un 飞机落地 (lidmašīna nolaidās) līdz 成功签收 (parakstīts par saņemšanu). Peek joslu nekopē, bet rindu ar birku 成功签收 rāda kā "Delivered".

**Piegādājošā pārvadātāja rindas.** Pēc nodošanas 17FEIA izsekotājs var pārsūtīt piegādājošā pārvadātāja skenējumus ar birku 运输途中 (ceļā), šī pārvadātāja vārdos un ar tā vietu, piemēram, DHL `The international shipment has been processed in the export parcel center`. Peek tos lasa pēc teksta: saņemšana paliek "In transit", savukārt nodošana piegādei vai piegāde virza statusu tālāk.

**Kāpēc laiki izskatās sajauktā secībā.** Noliktavas posmi Ķīnā ir pēc Pekinas laika (UTC+8) — ziemā 8 stundas priekšā Londonai un 13 priekšā Ņujorkai. Piegādājošā pārvadātāja skenējumi ir pēc vietējā laika. Lidojuma un muitas rindās vieta nav norādīta, un laika josla, ko tām piešķir 17FEIA, ne vienmēr ir īstā. Sekojiet rindu secībai.

## Kas piegādā 17FEIA pakas

Pēc importa muitas 17FEIA nodod paku pārvadātājam, kurš to nogādā jums. Vietnē [17feia.com](https://www.17feia.com/) 17FEIA reklamē piegādi, sākot no 7 dienām Eiropā, 6 dienām Apvienotajā Karalistē un 12 dienām ASV.

**Ko rāda Peek kods.** Peek zina trīs nosaukumus, ko 17FEIA dod saviem partneriem: DPD-DE apzīmē [DPD Germany](carrier:dpd-de), DE-DHL — [DHL](carrier:dhl) Vācijā un FEDEX-GROUND — [FedEx](carrier:fedex). Tas nolasa piecus galamērķus 17FEIA ierakstā: Vāciju, Franciju, Nīderlandi, Poliju un ASV. Viena vēsture Peek kodā rāda, kā DHL Vācijā pieņem uz Franciju sūtītu paku, lai nodotu to uzņēmumam, kas piegādā tur.

**Neveiksmīga piegāde.** Mēģinājumi un izņemšana notiek pēc piegādājošā pārvadātāja noteikumiem: jautājiet tam ar tā paša numuru. Skatiet [neveiksmīga piegāde](guide:missed-delivery).

**Muita ES.** Precēm, kas pirktas tiešsaistē ārpus ES, kopš 2026. gada 1. jūlija tiek piemērots €3 muitas nodoklis par preču pozīciju pakām līdz €150 vērtībai, bet kopš 2026. gada 1. novembra — €2 Savienības apstrādes maksa par preču pozīciju neatkarīgi no vērtības. Preču pozīcija ir preces ar vienādu tarifa klasifikāciju, aprakstu un, ja nepieciešams, izcelsmi. Peek nevarēja pārbaudīt, kā tās tiek iekasētas 17FEIA pakai: jautājiet pārdevējam vai savam starpniekam, vai jūsu cena tās ietvēra. Citur maksājamā summa atkarīga no jūsu valsts. Kamēr importa muita inspicē sūtījumu un vēl nav to izlaidusi, 17FEIA ierakstā rakstīts `Customs inspection in Progress, Release Pending.` Skatiet [muitā aizturētās pakas](guide:customs), bet pirms maksāšanas pēc SMS vai e-pasta — [krāpnieciskas piegādes SMS](guide:delivery-scam-texts).

## 17FEIA paka neatjauninās, pazudusi vai atgriezta

17FEIA strādā tam, kurš pasūtīja sūtījumu: pārdevējam vai pārsūtīšanas starpniekam, ko izmantojāt. Kavētas, pazudušas, bojātas vai atgrieztas pakas gadījumā vispirms sazinieties ar viņiem.

**Numurs nav atrasts.** Nezināmam numuram 17FEIA izsekotājs nerāda nekādu virzību. Paka rāda "Waiting for 17FEIA", un Peek turpina pārbaudīt. Ja pēc divām dienām 17FEIA joprojām nezina numuru un nekas cits uz to nav atbildējis, Peek par to informē un piebilst, ka sūtījums no ārvalstīm var parādīties tikai pēc vairākām dienām. Pārbaudiet numuru pēc nosūtīšanas ziņojuma: FEI, divi burti, desmit cipari, YQ.

**Iestrēgusi uz `The order has information pending customer confirmation.`** Ja izmantojāt starpnieku, pārbaudiet savu kontu vai ziņas tur. Citādi jautājiet pārdevējam.

**Klusums pēc lidojuma.** Pēc `Flight has departed.` dienām ilgi var nebūt nekā jauna. Pēc četrām dienām bez jaunas rindas Peek atzīmē paku ar tās rindas dienu ("No tracking update since Mon 12 Oct"). Skatiet [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating) un [paku izsekošana no Ķīnas](guide:tracking-from-china).

**Piegādāta, bet nekas neatnāca.** Pārbaudiet ap savu māju un pajautājiet kaimiņiem, tad piegādājošajam pārvadātājam un pārdevējam. Skatiet [piegādāta, bet nesaņemta](guide:delivered-not-received).

**Pazudusi vai atgriezta.** Lūdziet pārdevējam vai starpniekam naudas atmaksu vai jaunu paku. Skatiet [pazudušas pakas](guide:lost-parcel) un [atgriezta nosūtītājam](guide:returned-to-sender).

## 17FEIA kontakti un klientu atbalsts

Vietnē [17feia.com](https://www.17feia.com/) 17FEIA norāda (2026. gada 23. decembrī) tālruni `400-880-9976`, kas ir Ķīnas apkalpošanas numurs, e-pastu `info@17feia.com` un biroja adresi Šanhajā: `上海市闵行区中春路7001号明谷科技园G栋7层`. Par savu pasūtījumu jautājiet pārdevējam vai starpniekam, kurš pasūtīja sūtījumu: viņi ir 17FEIA klienti. Par piegādi jautājiet piegādājošajam pārvadātājam.

## Izsekojiet 17FEIA paku ar Peek

[Peek](/) uzreiz nosauc 17FEIA pēc FEI…YQ numura ("Detected carrier"): neviens cits Peek sekotais pārvadātājs neizmanto šo formu. Darbojas arī saite uz 17FEIA izsekošanas lapu ar numuru aiz `orderNumber=`. Pasta indekss vai konts nav vajadzīgs.

Jebkuru citu numuru, piemēram, piegādājošā pārvadātāja numuru, tik un tā ielīmējiet: Peek seko vairāk nekā 5 500 pārvadātājiem. Kad forma atbilst vairākiem pārvadātājiem, bet nevienam droši, Peek rāda "Checking tracking services…", kamēr aptaujā tos; kad neatbilst nevienam, Peek to sameklē, kad pievienojat paku. Lai izvēlētos pārvadātāju pats, pieskarieties "Change" un meklējiet 17FEIA, Feia vai 一起飞, vai izmantojiet "Change carrier" jau pievienotai pakai. Peek jautā 17FEIA tikai par numuriem, ko veido FEI, divi burti, desmit cipari un divi burti: citam numuram rinda paziņo, ka 17FEIA "doesn’t issue numbers like this one".

Peek rāda statusu, katru rindu 17FEIA angļu valodā ar tās vietu, kur tā dota, un galamērķa valsti. Noliktavas soļus tas lasa pēc Pekinas laika, bet piegādājošā pārvadātāja skenējumus — pēc to vietas vietējā laika, un rāda laikus jūsu ierīces laika joslā. Lidojuma un muitas rindas vietu nenosauc, tāpēc Peek ņem apkārtējo rindu pulksteni: Pekinas laiku, līdz kāda rinda pasaka, ka reiss ir ieradies, tad piegādājošā pārvadātāja pulksteni, ja 17FEIA pārsūta tā skenējumus, citādi jūsu valsts pulksteni. Šie laiki var atšķirties par dažām stundām. Peek izlaiž progresa joslu, izcelsmes valsti, pasta indeksus un svaru. 17FEIA nesniedz paredzamo piegādes datumu, pakalpojuma nosaukumu, nosūtītāja vai saņēmēja datus, nedz piegādes apliecinājumu.

Kad 17FEIA nosauc DPD Germany, DHL vai FedEx ar tā pārvadātāja formas numuru, pakas kartīte to pasaka (piemēram, "Delivery with DPD Germany") un aiz 17FEIA numura uzrāda šo numuru. Kamēr tam pārvadātājam ir tikai iepriekšējs paziņojums par paku bez sava skenējuma, kartītē tā vietā rakstīts "Announced to …, not received yet". Tiklīdz šis pārvadātājs parāda skenējumu, kas ir vismaz tikpat svaigs kā 17FEIA jaunākais, Peek seko pakai tur un saglabā 17FEIA vēsturi. Kad 17FEIA izsekotājs nav sasniedzams, Peek tā vietā jautā izsekošanas pakalpojumiem un rāda viņu vēsturi viņu vārdos.

Kamēr paka ir atvērta vai tās piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz pat ik pēc 10 minūtēm un līdz pat ik pēc 2 minūtēm no plkst. 6:00 pēc vietējā laika dienā, kad paka tiek nodota piegādei, kamēr atbild paša 17FEIA izsekotājs (tikai caur izsekošanas pakalpojumiem — katru stundu, ik pēc 3 stundām pēc klusas dienas un līdz pat ik pēc 15 minūtēm tajā dienā); citādi katru stundu. Piegādes dienā Peek pēc dažām stundām bez jaunumiem pārbauda retāk. Pēc divām dienām bez jaunumiem (12 stundas, kamēr paka joprojām rāda "Label created" vai "Received by carrier") Peek pārbauda katru stundu, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem uz "Label created". Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par "Every scan", "Important steps" vai "Delivery only"; "Important steps" ietver muitu muitošanas ostā, nevis eksporta deklarāciju Ķīnā. Peek nevar sazināties ar 17FEIA, pārdevēju vai jūsu starpnieku jūsu vietā.

## Jautājumi par 17FEIA izsekošanu

### Kas ir 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) ir Ķīnas pārrobežu loģistikas uzņēmums, kas pieņem pakas savās noliktavās Šeņdžeņā vai Šanhajā, nosūta tās uz ārzemēm ar lidmašīnu vai kravas automašīnu un pēc importa muitas nodod vietējam pārvadātājam. Tā pavadzīmes ir 17 rakstzīmes garas: `FEI`, divi burti, desmit cipari un `YQ`.

### Kur varu izsekot FEI…YQ numuru?

Ielīmējiet pilno 17 rakstzīmju `FEI…YQ` numuru (vai `17feia.com` saiti, kurā ir `orderNumber=`) augstāk redzamajā laukā lietotnē Peek, kas uzreiz atpazīst 17FEIA, vai meklējiet to tieši vietnē www.17feia.com.

### Ko 17FEIA izsekošanā nozīmē "Arrived at delivery hub，Awaiting carrie scan."?

Importa muita ir pabeigta, un 17FEIA ir nodevusi paku vietējā piegādes pārvadātāja depo ("carrie" ir 17FEIA rakstība), gaidot šī pārvadātāja pirmo skenējumu. Tiklīdz vietējais pārvadātājs to noskenēs, tā izsekotājs var atjaunināties ātrāk par 17FEIA.

### Kas piegādā 17FEIA pakas pēc muitas?

Vietējais pārvadātājs, kuram 17FEIA nodod paku pēc importa muitošanas. Peek kods atpazīst nodošanas DPD Germany (`DPD-DE`), DHL Vācijā (`DE-DHL`) un FedEx (`FEDEX-GROUND`), kad 17FEIA ierakstā iekļauts šis pārvadātājs un numurs; citādi jautājiet pārdevējam vai starpniekam.

### Ar ko sazināties, ja mana 17FEIA paka ir iestrēgusi vai pazudusi?

Sazinieties ar pārdevēju vai starpnieku, kurš pasūtīja sūtījumu: viņi ir 17FEIA klients (tās vietnē norādīts tālrunis `400-880-9976` un e-pasts `info@17feia.com`). Tiklīdz vietējais pārvadātājs ir noskenējis paku, par piegādi sazinieties ar šo pārvadātāju.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 muitas nodoklis par preču pozīciju līdz €150 kopš 2026. gada 1. jūlija, €2 Savienības apstrādes maksa kopš 2026. gada 1. novembra
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 par preču pozīciju neatkarīgi no vērtības, kas ir preču pozīcija
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nosaukumi, numura forma un izsūtīšana no Šeņdžeņas, izsekotājs un saite, birkas, rindas un posmi (ieskaitot muitas pārbaudi), progresa josla, noliktavas, pulksteņi, partneri, galamērķi, ko lasa Peek, nodošana
:::
