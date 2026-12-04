---
title: Techlink izsekošana: ZHPHD numuri, statusi un palīdzība
description: Izseko Techlink (智禾) sūtījumu no Ķīnas: kā izskatās ZHPHD numurs, ko nozīmē skenējumi, kas piegādā un ko darīt, kad izsekošana apstājas.
slug: techlink-sutijuma-sekosana
published: 2026-12-01
updated: 2026-12-01
---

Techlink (智禾国际物流, Zhihe International Logistics) ir loģistikas uzņēmums Šeņdžeņā, kas tiešsaistes pārdevēju uzdevumā sūta sūtījumus no Ķīnas uz Eiropu un Ameriku. Tā numuri sākas ar ZHPHD un beidzas ar ML: ievadi savējo Techlink izsekošanas lapā www.techlinksz.cn/trajectory vai lodziņā augstāk. Veikals, kas nosūtīja tavu pasūtījumu, iedod numuru kopā ar nosūtīšanas datiem.

## Techlink izsekošanas numurs: kā tas izskatās

Techlink nepublicē numura formātu. Tā pavadzīmēm ir 19 rakstzīmes: ZHPHD, seši cipari, kas lasāmi kā datums (gads, mēnesis, diena), vēl seši cipari un ML. Ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, datums, seši cipari, ML: Techlink pavadzīme. |
| `ZHPHD261301000000ML` | 13. mēnesis nav datums: neatbilst Techlink formai. Pārbaudi, vai nav drukas kļūdas. |
| `RR482910576CN` | Divi burti, deviņi cipari un CN: [China Post](carrier:china-post) numurs, nevis Techlink. |

Mazajiem burtiem un atstarpēm nav nozīmes, kad ielīmē numuru lietotnē Peek. Ja tev ir citas formas numurs, skati [izsekošanas numuru formāti](guide:tracking-number-formats).

**Kur to atrast.** Techlink klienti ir pārdevēji. Sākumlapa norāda, ka tā mazo sūtījumu līnijas uz Eiropu un Ameriku apkalpo pārdevējus vietnēs Amazon, Walmart un „TK“, kā arī neatkarīgus internetveikalus. AliExpress, Temu vai Shein tajā nav minēti. Pārdevējs noformē sūtījumu un nodod numuru tālāk, parasti nosūtīšanas e-pastā vai tavā pasūtījuma lapā. Ja nevari to atrast, skati, [kā atrast savu izsekošanas numuru](guide:find-tracking-number).

## Techlink izsekošanas statusu skaidrojums

Techlink izsekošanas lapa pieņem līdz 40 numuriem vienlaikus — pa vienam rindā vai atdalītus ar komatiem. Lapa paliek ķīniešu valodā pat pēc izvēlnes pārslēgšanas uz angļu valodu. Katram numuram tā rāda jaunāko skenējumu, skenējumu skaitu (`条轨迹`, „skenējumi“) un izcelsmes un galamērķa valstis ķīniešu valodā. Noklikšķini uz tā rindas vai uz `展开全部` („izvērst visu“), lai redzētu katru skenējumu ar laiku un vietu.

Krāsaina zīme pirms katra numura apkopo jaunāko skenējumu: ▤ Techlink noliktavā, ➤ ceļā vai piegādē, zaļš ✓ piegādāts, sarkans ! problēma, piemēram, neveiksmīga piegāde, un ? nekas nav atrasts.

Techlink nepublicē savu skenējumu sarakstu. Katru no tiem tas ieraksta angļu un ķīniešu valodā ar laiku un vairumam ar valsti. Līdz šim tā izsekotājā redzētās rindas:

| Techlink raksta | Ko tas nozīmē tev |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | Pārdevējs nosūtījis Techlink pasūtījuma datus. Paša sūtījuma Techlink rīcībā vēl nav. |
| `Parcel has been received and processed at original facility` (仓库入库) | Sūtījums pieņemts un apstrādāts Techlink noliktavā Ķīnā. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Tas ir iepakots starptautiskajai līnijai un drīz pametīs Ķīnu. |
| `Departed from the original facility` | Tas ir pametis Techlink noliktavu Ķīnā. |
| `Export customs declaration completed` | Kontinentālās Ķīnas eksporta deklarācija, ierakstīta pēc tam, kad sūtījums pameta noliktavu. Sūtījums nav aizturēts muitā. |
| `Parcel is in transit to origin airport` | Ceļā Ķīnā, no noliktavas uz izlidošanas lidostu. |
| `Depart from the original airport` | Reiss izlidojis no lidostas Ķīnā. |
| `Arrive at the destination airport` | Reiss nosēdies galamērķa valstī. Nākamā ir importa muitošana. |
| `Shipment Received at Facility` | Pēc lidojuma tas nonācis mezglā galamērķa valstī. |
| `Your shipment has arrived at sorting center` | Pēc lidojuma tas atrodas šķirošanas centrā galamērķa valstī. |
| `Your shipment has been processed at sorting center and ready for shipping` | Šis šķirošanas centrs to sašķirojis nākamajam posmam. |
| `Your shipment has departed from the transit origin` | Tas ir pametis šo šķirošanas centru nākamajam posmam. |
| `In transit, it is currently in transit to the next facility` | Tas ir ceļā starp divām noliktavām galamērķa valstī. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | Sūtījumam uz Austrāliju: pēc lidojuma to no Techlink pārņēmis J&T Express Australia. Var sekot J&T klientu apkalpošanas numurs. |
| `The parcel is dispatched from the transit center to the next destination` | J&T Express Australia skenējums: pametis tranzīta centru nākamajam posmam. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | J&T Express Australia skenējums: atrodas sadales centrā un tiek gatavots nākamajam posmam. |

Lietotnē Peek sūtījuma statuss ir „Label created“ pēc pirmās rindas, „Received by carrier“ pēc otrās un „In transit“ pēc jebkuras no pārējām.

Numuram, kuru lapa nepazīst, tā rāda `查询不到轨迹` („izsekošana nav atrasta“), `未知 → 未知` (nezināmas valstis) un `暂无最新轨迹` („vēl nav jaunākā skenējuma“).

## Kas piegādā Techlink sūtījumus

Techlink to nenosauc. Tā sākumlapa apraksta līnijas no durvīm līdz durvīm: gaisa kravas no Ķīnas, muitošanu caur 2023. gadā dibinātu savu uzņēmumu ārvalstīs un piegādi caur paša kontiem pie pārvadātājiem galamērķa valstī. Savā vietnē tas nenosauc nevienu no šiem pārvadātājiem, un arī izsekošanā pārvadātāja nosaukums neparādās. Tomēr Itālijā vēstures, ko nolasījis Peek, rāda sūtījumus, kas nonāk pie [iMile](carrier:imile): Techlink izsekošana pārsūta iMile rindas, kas sākas ar centra nosaukumu iekavās, piemēram, `【Milan center】Parcel shipped to【VEN 07】.` Austrālijā pēc lidojuma sūtījumus no Techlink pārņem [J&T Express Australia](carrier:j-and-t-au): tā skenējumi Techlink vēsturē rādās no `The parcel has been successfully picked up and is being prepared for transportation.` (skati tabulu augstāk). Savienotajās Valstīs Techlink pārsūta [YWE](carrier:ywe) skenējumus, kas tur piegādā daļu sūtījumu, piemēram, `Parcel departed from Facility.` un `Parcel received by local Facility.` (tā piegādes stacija), līdz pat `Parcel is out for delivery.` vai neveiksmīgai piegādei.

Tā izsekotāja ierakstos var būt piegādājošā pārvadātāja paša numurs, taču bez pārvadātāja nosaukuma, un Techlink lapā tam nav lauka. Līdzko zini, kurš pārvadātājs piegādā, tā izsekošanā redzams pārējais, un spēkā ir tā noteikumi par piegādes mēģinājumiem, paziņojumiem, izņemšanas punktiem un glabāšanas ilgumu. Techlink nepublicē nevienu no tiem.

Techlink eksprespārvadājumi no durvīm līdz durvīm pieejami ar samaksātiem muitas nodokļiem (DDP) vai bez samaksātiem nodokļiem (DDU). Tas, kuru variantu rezervēja pārdevējs, nosaka, vai importa maksājumi var attiekties uz tevi: skati [muitā aizturētie sūtījumi](guide:customs).

## Techlink sūtījums nenāk vai izsekošana apstājusies

**Tikai `Parcel electronic information received`.** Pārdevējs ir pieteicis sūtījumu, bet tas vēl nav nonācis Techlink noliktavā. Ja vairākas dienas nekas neseko, pajautā pārdevējam, vai tas ir nosūtīts.

**Apstājies pēc `Arrive at the destination airport`.** Reiss ir nosēdies tavā valstī. Seko importa muita un nodošana vietējam pārvadātājam, kas var radīt vairākas dienas bez skenējuma. Pēc šīs rindas Techlink izsekotājs līdz šim rādījis tikai posmus galamērķa valsts iekšienē: mezglu, šķirošanas centru un ceļu tālāk no tā — piecas rindas tabulā augstāk, sākot ar `Shipment Received at Facility` — un dažiem sūtījumiem arī piegādājošā pārvadātāja pašus skenējumus tā vārdiem, līdz pat `Parcel is out for delivery.`, piegādei vai neveiksmīgai piegādei. Ja joprojām ir klusums, pajautā pārdevējam, kurš pārvadātājs piegādā tavā valstī, un lūdz tā numuru. Vairāk rakstos [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating) un [sūtījuma izsekošana no Ķīnas](guide:tracking-from-china).

**Nekas nav atrasts.** Pārbaudi numuru ar pārdevēju: ZHPHD numuram ir tieši 19 rakstzīmes. Sūtījums, ko pārdevējs tikko pieteicis, arī vēl var nerādīt neko.

**Pazudis, bojāts vai piegādāts, bet tā nav.** Techlink nepublicē pretenziju iesniegšanas kārtību saņēmējiem. Līgums ar Techlink ir pārdevējam, tāpēc prasi pārdevējam vai tirdzniecības platformai naudas atmaksu vai jaunu sūtījumu. Skati [pazudušie sūtījumi](guide:lost-parcel) un [piegādāts, bet nav saņemts](guide:delivered-not-received); Amazon pasūtījumam — [Amazon pasūtījumu izsekošana](guide:amazon-orders).

## Techlink kontakttālrunis un klientu apkalpošana

Techlink vietnē www.techlinksz.cn nav norādīts ne tālruņa numurs, ne e-pasta adrese, ne biroja adrese. Saite 联系我们 (sazināties ar mums) nekur neved, un vietnē nav tērzēšanas vai saziņas veidlapas.

Visos jautājumos par tavu pasūtījumu jautā pārdevējam. Par piegādes problēmu tavā valstī sazinies ar vietējo pārvadātāju, līdzko zini, kurš tas ir.

## Techlink sūtījuma izsekošana lietotnē Peek

[Peek](/) uzreiz atpazīst Techlink pēc ZHPHD numura: neviens cits pārvadātājs tā katalogā neizmanto šādu formu. Nav Techlink saites, ko ielīmēt, jo tā izsekošanas lapa neliek numuru adresē.

Peek nolasa paša Techlink izsekotāju — to pašu, ko izmanto tā izsekošanas lapa — un rāda statusu, katru skenējumu ar tā valsti un galamērķa valsti. Techlink angļu rindas rādās tā, kā tas tās uzraksta. Tā paša skenējumus Ķīnā un jebkuru skenējumu ārvalstīs, kas sākas ar centra nosaukumu iekavās (`【…】`), nolasa pēc Ķīnas laika; J&T Express Australia skenējumus sūtījumam uz Austrāliju pēc Sidnejas laika neatkarīgi no tā, kurā štatā atrodas noliktava; jebkuru citu skenējumu — pēc tā valsts pulksteņa. Peek rāda katru tavas ierīces laika joslā. Techlink nedod paredzamo piegādes datumu, svaru vai pakalpojuma nosaukumu, tāpēc Peek tos nerāda.

Kad Techlink ierakstā ir piegādājošā pārvadātāja numurs, Peek apskata tā formu. Starptautisks pasta sūtījuma numurs (divi burti, deviņi cipari, divi burti) norāda uz galamērķa valsts pastu; numurs, ko Peek katalogā izmanto tikai viens pārvadātājs, norāda uz šo pārvadātāju. Kad Peek nolasa šī pārvadātāja paša izsekošanu, tas tam pajautā un pārslēdzas uz to, līdzko tas rāda progresu vismaz tikpat jaunu kā Techlink. Sūtījums saglabā savu ZHPHD numuru un rāda otru numuru līdzās tam. Pretējā gadījumā Peek paliek pie Techlink izsekotāja, kura līdz šim redzētās rindas beidzas pie `Arrive at the destination airport` vai dažus soļus vēlāk galamērķa valstī: rēķinies, ka vēsture beigsies tur.

Kamēr sūtījums ir atvērts vai tā piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz reizei 10 minūtēs, un dienā, kad tas dodas piegādē, no plkst. 6.00 pēc vietējā laika līdz reizei 2 minūtēs, kamēr atbild paša Techlink izsekotājs (tikai caur izsekošanas servisiem — reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz pat reizei 15 minūtēs tajā dienā); citādi reizi stundā. Pēc divām dienām bez ziņām (12 stundām, kamēr sūtījums joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez ziņām pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Paziņojumiem izvēlies „Every scan“, „Important steps“ vai „Delivery only“. Tas nevar sazināties ar Techlink vai pārdevēju tavā vietā.

## Jautājumi par Techlink izsekošanu

### Kas ir Techlink?

Techlink ir 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen) — uzņēmums, kas tiešsaistes pārdevēju uzdevumā sūta sūtījumus no Ķīnas ar mazo sūtījumu līnijām uz Eiropu un Ameriku. Tā vietne ir www.techlinksz.cn.

### Kas ir ZHPHD izsekošanas numurs?

Techlink pavadzīme: ZHPHD, seši cipari, kas lasāmi kā datums, vēl seši cipari un ML. Izseko to Techlink izsekošanas lapā vai lietotnē Peek, kas to atpazīst uzreiz.

### Kas piegādā Techlink sūtījumus?

Pārvadātājs tavā valstī, kuru Techlink nenosauc; Itālijā tā izsekošana pārsūtījusi iMile skenējumus, Savienotajās Valstīs — YWE, bet Austrālijā — J&T Express Australia, kas pārņem sūtījumus pēc lidojuma. Tā izsekotājā var būt šī pārvadātāja numurs bez nosaukuma, tāpēc pajautā pārdevējam, kurš pārvadātājs tas ir, vai ļauj Peek izsekot numuru, kad tā forma atklāj pārvadātāju.

### Kāpēc mana Techlink izsekošana ir apstājusies?

Līdz šim Techlink izsekotājā redzētie skenējumi beidzas, kad reiss nosēžas tavā valstī (`Arrive at the destination airport`), vai dažus soļus vēlāk — turienes mezglā vai šķirošanas centrā vai ceļā starp divām noliktavām (`In transit, it is currently in transit to the next facility`); dažiem sūtījumiem Techlink pārsūta arī piegādājošā pārvadātāja skenējumus līdz pat `Parcel is out for delivery.`, piegādei vai neveiksmīgai piegādei. Kas notiek pēc nodošanas, rādās vietējā pārvadātāja izsekošanā, tāpēc prasi pārdevējam šo pārvadātāju un tā numuru un sazinies ar pārdevēju, ja sūtījums kavējas.

:::sources
- [Techlink: 智禾官网 (sākumlapa)](http://www.techlinksz.cn/) – uzņēmuma nosaukums, mazo sūtījumu līnijas uz Eiropu un Ameriku, Amazon, Walmart, TK un neatkarīgie veikali, DDU un DDP no durvīm līdz durvīm, muitošana ārvalstīs un 2023. gada uzņēmums, piegādes konti galamērķī, kontaktu saite bez mērķa
- [Techlink: 轨迹跟踪 (izsekošana)](http://www.techlinksz.cn/trajectory) – līdz 40 numuriem, lapa ķīniešu valodā, valstis, statusa zīmes, atbilde nezināmam numuram
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ZHPHD numura forma, skenējumu teksti angļu un ķīniešu valodā, iMile rindas Itālijā, J&T Express Australia pārņemšana Austrālijā, YWE skenējumi Savienotajās Valstīs, izsekotāja atbildes un piegādājošā pārvadātāja numurs, ko rāda Peek
:::
