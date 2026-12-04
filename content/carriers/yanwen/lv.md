---
title: Yanwen sūtījuma izsekošana: UL…YP formāts un piegāde
description: Izseko Yanwen paku (UL…YP, UK…YP, BYS vai YW numuri): ko nozīmē katrs statuss, kurš vietējais kurjers piegādā, termiņi un Yanwen kontakti.
slug: yanwen-sutijuma-izsekosana
published: 2026-10-11
updated: 2026-11-27
---

Izsekošanas numurs ar diviem burtiem (bieži `UL` vai `UK`), 9 cipariem un `YP` beigās — vai `BYS` plus 9 cipariem — pieder Yanwen, Ķīnas loģistikas uzņēmumam, kas dibināts Pekinā 1998. gadā un sūta tiešsaistes pasūtījumus uz ārzemēm, pēdējai jūdzei nododot tos vietējam pārvadātājam. Izseko savu sūtījumu Yanwen vietnē [track.yw56.com.cn](https://track.yw56.com.cn/en/index) vai augšējā lodziņā; numuru sniedz veikals vai tirdzniecības platforma tava pasūtījuma piegādes informācijā.

## Yanwen izsekošanas numurs: kā tas izskatās

Yanwen nepublicē parauga numuru un palīdzības lapu saņēmējiem. Formāti, kas sastopami Yanwen sūtījumiem, ar izdomātiem cipariem:

| Numurs | Kam pieder |
| --- | --- |
| `BYS123456789` | BYS un 9 cipari: Yanwen. |
| `UL000000005YP` | Divi burti, 9 cipari, tad YP: Yanwen. UL un UK ir bieži sākumi. |
| `YWABC123456789012` | YW, trīs burti un 12 cipari: ASV piegādāta sūtījuma pēdējās jūdzes numurs. |
| `RR000000005CN` | Tāda pati pasta stila forma ar galotni CN: [China Post](carrier:china-post), nevis Yanwen. |
| `YT1234567890123456` | Nevis Yanwen, bet [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Nevis Yanwen, bet [Cainiao](carrier:cainiao), AliExpress loģistikas atsauce. |

Yanwen pasta stila numurs vienmēr beidzas ar YP; jebkura cita galotne pieder citam pastam. Yanwen rezultātu lapā redzami divi numuri: „Tracking Number“, kas pieder Yanwen, un „Last Mile Tracking“, kas pieder pārvadātājam tavā valstī. Ja veikals iedeva šo vietējo numuru, Yanwen vietne atbild arī uz to. Ja nevari atrast nevienu numuru, jautā to veikalam.

Yanwen vietne vienlaikus pieņem līdz 100 numuriem, bet pašapkalpošanās izsekošana aptver tikai pēdējā gada pavadzīmes. Tā neizseko China Post produktus.

## Yanwen izsekošanas statusu skaidrojums

Yanwen izsekošanas vietne ir tikai angļu un ķīniešu valodā, un pašas Yanwen skenēšanas rindas abās versijās ir angļu valodā. Rindas, ko cilvēki redz, tādā secībā, kā sūtījums tās iziet:

| Yanwen raksta | Ko tas nozīmē tev |
| --- | --- |
| `Order processed by shipper` | Pārdevējs ir pieteicis sūtījumu. Yanwen paka vēl nav nodota. |
| `Yanwen Pickup Scan` | Yanwen paka ir saņemta Ķīnā. |
| `Yanwen facility - Outbound` | Tā ir atstājusi Yanwen šķirošanas centru. |
| `Tendered for Delivery` | Nodota ceļam uz ārzemēm, dažas minūtes pēc izbraukšanas no Yanwen šķirošanas centra un pirms eksporta muitas. Par spīti vārdiem, tā nav piegādes tūre. |
| `International shipment release - Export` | Eksporta muita Ķīnā ir pabeigta. |
| `Port of departure - Departure` | Nodota aviokompānijai un nosūtīta ar lidmašīnu. |
| `Port of destination - Arrival` | Ieradusies tavā valstī vai tās tuvumā. |
| `International shipment release - Import` | Importa muita to ir atbrīvojusi. |
| `Batch delivery to carrier` | Nodota vietējam pārvadātājam. Tālāk seko tā skenējumi. |
| `Parcel is out for delivery.` | Ceļā pie tevis (Yanwen paša pakalpojums ASV). |
| `<User not at home>` | Piegādes mēģinājums neizdevās, kā pārsūtījis vietējais pārvadātājs. |
| `Delivered.` | Piegādāta, viena vietējā pārvadātāja vārdiem. |

`Order Submited.` un `Waybill Generated` nozīmē to pašu, ko pirmā rinda: pastāv tikai etiķete, un sūtījums, iespējams, vēl nav atstājis pārdevēju. `Shipping Order Created.` ir partnera pasūtījuma paziņojums: Peek saglabā posmu, kāds sūtījumam jau bija. `Pick up by local carrier at destination port` nozīmē to pašu, ko `Batch delivery to carrier`. Pēc tam rindas pieder pašam vietējam pārvadātājam, reizēm ar valsts prefiksu vai noliktavas nosaukumu iekavās: piemēram, USPS `Out for Delivery` vai `Delivered, In/At Mailbox`. Viena vietējā pārvadātāja rindas pienāk ar lielajiem burtiem, bez tā nosaukuma: `ARRIVE TRANSITHUB` (tā tranzīta mezgls), `TASK ASSIGNED` (tā piegādes uzdevums) un `ORDER SORTED` (tā šķirošana), Peek sistēmā visas „In transit“. Itālijā `First parcel scan along Poste Italiane’s logistic network` ir pirmais Poste Italiane skenējums pēc Yanwen nodošanas, nevis jauna paņemšana („In transit“). USPS ieraksts `Shipping Label Created, USPS Awaiting Item` var parādīties, kamēr paka vēl ir Ķīnā: tas ir tikai USPS etiķetes ieraksts, tāpēc Peek saglabā sūtījuma iepriekšējo posmu un tam nerāda vietu. DHL ieraksts `The recipient has selected a Packstation as the new delivery address.` arī var pienākt, kamēr paka vēl ir Ķīnā: tas tikai fiksē, ka piegādei izvēlējies DHL Packstation, un Peek pret to izturas tāpat.

Daži sūtījumi pēc `Yanwen facility - Outbound` tiek nodoti China Post. Tad Yanwen pārsūta China Post skenējumus ķīniešu valodā, kas izskaidroti [China Post](carrier:china-post) lapā; `中国邮政已收取邮件` ir pati nodošana. `【…】退回，备注:安检退回` nozīmē, ka šķirošanas centrs nosūtīja sūtījumu atpakaļ drošības pārbaudē un to sakārto pirms tālākas nosūtīšanas: tā nav atgriešana pārdevējam. Peek to rāda kā „Needs attention“.

Virs skenējumiem Yanwen katru sūtījumu iedala kategorijā. `Info_Received` ir etiķetes posms. `In_Transportation` aptver visu no lidojuma līdz muitai un vietējam posmam. `End_of_Tracking` nozīmē, ka Yanwen pārtrauca sūtījuma izsekošanu: tas neko nesaka par sūtījuma atrašanās vietu un nav ne piegāde, ne nozaudēšana. `Not_Found` ar rindu `No information was found` nozīmē, ka Yanwen ar šo numuru nekā nav. Piegādāta sūtījuma rinda parāda, cik dienas tas aizņēma, piemēram, „Delivered（7d）“.

## Yanwen piegāde, saņemšana un neveiksmīga piegāde

Yanwen Eiropā pati nepiegādā: tā norāda, ka strādā „ar vietējiem pārvadātājiem, lai veiktu sūtījuma piegādi pēdējā jūdzē“. Kad tā nosauc šo pārvadātāju, rezultātu lapā parādās piezīmju lodziņš ar „Distributor“, „Distributor Website“ un „Contact Number“. Dažiem sūtījumiem šis lodziņš ir tukšs.

Tas, kurš piegādā, ir atkarīgs no valsts un veikala izvēlētā pakalpojuma. Yanwen pakalpojumu sarakstā, piemēram, minētas Apvienotās Karalistes līnijas ar [Royal Mail](carrier:royal-mail), Yodel, Hermes un [Evri](carrier:evri). ASV sūtījumus, kas izsekoti Yanwen vietnē, ir piegādājuši [USPS](carrier:usps), [UniUni](carrier:uniuni) vai YanwenExpress — ASV pēdējās jūdzes uzņēmums, kura vietne nenorāda, vai tas ir saistīts ar Yanwen (skat. [YWE](carrier:ywe)), bet Kanādā — Emile vai UniUni. Austrālijā Yanwen ierašanās ostā partijās nodod savus sūtījumus [J&T Express Australia](carrier:j-and-t-au); J&T skenējumi tad parādās Yanwen vēsturē, un Peek rāda J&T paņemšanu kā „In transit“.

Piegādes mēģinājumi, paziņojumu lapiņas, piegādes pārcelšana un sūtījuma glabāšanas laiks ir atkarīgi no vietējā pārvadātāja noteikumiem: Yanwen nevienu nepublicē. `Available_For_Pick_Up` nozīmē, ka sūtījums gaida saņemšanas punktā; `Undelivered` nozīmē, ka piegāde neizdevās. Izmanto „Last Mile Tracking“ numuru un kontaktinformāciju piezīmju lodziņā, lai lūgtu šim pārvadātājam jaunu piegādi.

Rezultātu lapā katrs skenējums rāda savu GMT nobīdi.

## Yanwen sūtījums neatjaunojas, pazudis vai atgriezts

**Vēl nav izsekošanas.** Kamēr sūtījums ir statusā `Info_Received`, pārdevējs ir izveidojis etiķeti, bet, iespējams, vēl nav to nodevis. Pajautā veikalam, kad tas tika nosūtīts.

**Iestrēdzis dienām ilgi.** Tiklīdz sūtījums ir pie vietējā pārvadātāja, pārbaudi vietējā pārvadātāja paša izsekošanu ar „Last Mile Tracking“ numuru. Vairāk sadaļā [kāpēc izsekošana pārstāj atjaunoties](guide:tracking-not-updating).

**Piegādāts, bet sūtījuma nav.** Piegādi veica vietējais pārvadātājs, tāpēc sāc ar to, pēc tam vērsies veikalā. Skat. [piegādāts, bet nav saņemts](guide:delivered-not-received).

**Pazudis, bojāts vai atgriezts.** Yanwen nepublicē pretenziju iesniegšanas kārtību, termiņu vai kompensāciju saņēmējiem. Tās vietnes ir paredzētas pārdevējiem, un līgums ar Yanwen ir veikalam vai tirdzniecības platformai, tāpēc lūdz tai naudas atmaksu vai jaunu sūtījumu. `Exception` un `Returned` ir Yanwen kategorijas šiem gadījumiem.

**Vecāki sūtījumi.** Pavadzīmes pēc gada pazūd no pašapkalpošanās izsekošanas; Yanwen paziņojumā teikts, ka darbinieks pa klientu apkalpošanas tālruni joprojām var tās sameklēt.

## Yanwen kontakttālrunis un klientu serviss

Yanwen norāda šādus kanālus:

- **Klientu apkalpošanas tālrunis**: 400-108-5656, no pirmdienas līdz sestdienai, no 9:00 līdz 18:00, saskaņā ar tās ķīniešu kontaktu lapu. 400 numurs ir Ķīnas servisa numurs; Yanwen nenorāda, vai tas darbojas no ārzemēm un kādas valodas tiek runātas.
- **E-pasts**: marketing@yw56.com.cn, vienīgā adrese tās angļu vietnē. Yanwen to nesauc par atbalsta adresi.
- **Citi kanāli**: tiešsaistes čats yw56.com.cn apakšējā labajā stūrī, klientu portāls un WeChat konts — viss ķīniešu valodā un paredzēts pārdevējiem.
- **Pēdējā jūdze ASV**: YanwenExpress klientu atbalsta lapā nav norādīts ne tālruņa numurs, ne e-pasta adrese.

Yanwen nepublicē kontaktus nevienai Eiropas valstij. Pasūtījuma jautājumos veikals vai tirdzniecības platforma ir ātrāka; pašai piegādei izmanto pārvadātāju un numuru no piezīmju lodziņa.

## Izseko Yanwen sūtījumu ar Peek

[Peek](/) uzreiz atpazīst BYS numurus, YP numurus un ASV YW numurus. YP numurs ar nepareizu kontrolciparu netiek atpazīts kā Yanwen: izvēlies Yanwen ar „Change“. Saite no track.yw56.com.cn ar `nums=` tiek lasīta kā Yanwen neatkarīgi no tajā esošā numura, tāpēc tā darbojas arī vietējam numuram.

Tā rāda statusu, vēsturi ar katra skenējuma pilsētu vai reģionu kartē, piegādes laiku, galamērķa valsti un vietējo pārvadātāju ar tā numuru („Delivery with“ tas pārvadātājs vai „Announced to …, not received yet“, kamēr šim pārvadātājam ir tikai sūtījuma pieteikums bez sava skenējuma). Kad Yanwen nosauc vietējo pārvadātāju no Peek saraksta un numurs tam atbilst, Peek pārbauda šo pārvadātāju un pārslēdzas uz to, tiklīdz tas rāda jaunāku progresu. Yanwen nesniedz paredzamo piegādes datumu; Peek nerāda saņemšanas punktu un izlaiž pasūtījuma atsauces, kontaktus un pasta indeksus.

Skenēšanas laiki tiek lasīti ar Yanwen GMT nobīdēm un rādīti tavas ierīces laika joslā, un atkārtotie skenējumi tiek noņemti. Pārsūtīts USPS solis `In Transit to Next Facility` ar pusnakts laiku rāda tikai savu dienu, jo USPS šos soļus datē tikai pēc dienas. `Delivered` un `Out for delivery` parādās Peek vārdiem; pārējās rindas tā, kā uzrakstītas, ieskaitot `Delivered.`. Kamēr sūtījums tev ir atvērts vai tā piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz katrām 10 minūtēm un līdz katrām 2 minūtēm no 6:00 pēc vietējā laika tajā dienā, kad sūtījums dodas uz piegādi, kamēr atbild pašas Yanwen izsekošana; citādi reizi stundā. Caur izsekošanas servisiem tā pārbauda reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz katrām 15 minūtēm piegādes dienā ar to pašu nosacījumu. Kad piegādi pārņem cits pārvadātājs, Peek seko tā pārvadātāja tempam. Tā var paziņot par katru skenējumu, tikai svarīgiem soļiem vai „Delivery only“. Pēc divām dienām bez jaunumiem (12 stundām, kamēr sūtījums joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tā nevar sazināties ar Yanwen vai veikalu tavā vietā.

## Jautājumi par Yanwen izsekošanu

### Ko nozīmē izsekošanas numurs, kas beidzas ar YP (piemēram, UL…YP)?

Divi burti (bieži `UL` vai `UK`), 9 cipari un `YP` ir Yanwen pasta stila izsekošanas formāts — `YP` apzīmē Yanwen, nevis kādas valsts pastu. Yanwen nodrošina ceļu no Ķīnas un nodod sūtījumu vietējam pārvadātājam tavā valstī, kas var piešķirt otru izsekošanas numuru pēdējai jūdzei.

### Kur ir mans Yanwen sūtījums?

Jaunākais skenējums rāda tā posmu un, kad tas reģistrēts, pilsētu vai reģionu. Tiklīdz parādās `Batch delivery to carrier`, sūtījums ir pie vietējā pārvadātāja tavā valstī: pārbaudi Yanwen rezultātu lapu vai Peek, lai uzzinātu šī pārvadātāja nosaukumu un pēdējās jūdzes izsekošanas numuru.

### Ko nozīmē Yanwen facility - Outbound?

Sūtījums ir atstājis Yanwen šķirošanas centru Ķīnā. Tālāk seko `Arrived at domestic terminal station`, eksporta muita (`International shipment release - Export`) un starptautiskais lidojums.

### Vai Yanwen ir uzticams?

Jā. Yanwen ir 1998. gadā Pekinā dibināts loģistikas uzņēmums, kas 2015. gadā kļuva par ieteicamo loģistikas pakalpojumu sniedzēju AliExpress un eBay un piegādā pārrobežu sūtījumus, pēdējo jūdzi veicot vietējiem pārvadātājiem.

### Cik ilgu laiku aizņem Yanwen piegāde?

Yanwen nepublicē piegādes termiņus saņēmējiem, tāpēc vadies pēc piegādes prognozes, ko veikals vai tirdzniecības platforma rāda tavam pasūtījumam. Pašapkalpošanās izsekošana aptver pēdējā gada pavadzīmes; par sūtījumiem no Ķīnas kopumā skat. [sūtījuma no Ķīnas izsekošana](guide:tracking-from-china).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – izsekošanas vietne, valodas, rezultātu kolonnas, kategorijas, piezīmju lodziņš, klientu apkalpošanas tālrunis
- [Yanwen: 燕文追踪 (izsekošana, ķīniešu val.)](https://track.yw56.com.cn/) – skenējumi angļu valodā, China Post paziņojums
- [Yanwen: YANWEN EXPRESS home page](https://www.yw56.com.cn/en/) – uzņēmums, 1998 Pekina, pēdējā jūdze ar vietējiem pārvadātājiem, klientu apkalpošanas tālrunis, e-pasts
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress un eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – klientu apkalpošanas tālrunis, e-pasts
- [Yanwen: 联系我们 (kontakti)](https://www.yw56.com.cn/webfile/联系我们/) – klientu apkalpošanas tālruņa darba laiks, produktu līnijas caur Royal Mail, Yodel, Hermes, Evri
- [Yanwen: 关于官方快件查询入口及服务的通告 (oficiālie izsekošanas kanāli)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 numuri, viena gada ierobežojums, meklēšana pa tālruni, čats, portāls, WeChat
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – pēdējās jūdzes piegāde ASV
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – nav tālruņa numura vai e-pasta adreses
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ko rāda Peek, J&T Express Australia skenējumi pēc partijas nodošanas, DHL Packstation paziņojums, vietējā pārvadātāja skenējumi ar lielajiem burtiem, pirmais Poste Italiane skenējums
:::
