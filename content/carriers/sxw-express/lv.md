---
title: SXW Express izsekošana: SXW numuri, skenējumi un piegāde
description: Sekojiet SXW Express (Shengxingwang) sūtījumam no Šeņdžeņas: kā izskatās SXW numurs, kur ir SXW izsekotājs, ko nozīmē soļi un kam jautāt.
slug: sxw-express-sutijuma-izsekosana
published: 2026-11-29
updated: 2026-11-29
---

SXW Express ir nosaukums, ko Peek izmanto uzņēmumam Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司) — loģistikas uzņēmumam Šeņdžeņā, Ķīnā, kas nosūta preces uz ārzemēm uzņēmumiem un interneta pārdevējiem. Ja Ķīnas veikals nosūtīja jūsu pasūtījumu ar SXW, meklējiet numuru no SXW un divpadsmit cipariem — formu, ko Peek pazīst kā SXW — un ielīmējiet to laukā augstāk. Varat to pārbaudīt arī pats paša SXW izsekotājā, kas atveras no lauka „Express Tracking“ vietnē sxwexpress.cn. Peek nolasa to pašu izsekotāju jūsu vietā.

## SXW Express izsekošanas numurs: kā tas izskatās

SXW vietne nenorāda numura formātu. Forma, ko Peek pazīst kā SXW Express, ir SXW un divpadsmit cipari — kopā 15 rakstzīmes. Ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `SXW000000000017` | SXW un divpadsmit cipari: SXW Express izkārtojums. Peek uzreiz atpazīst SXW Express. |
| `SXW00000000017` | Tikai vienpadsmit cipari: nav SXW izkārtojums. Pārbaudiet, vai netrūkst cipara. |
| `GFUS00000000000017` | GFUS un četrpadsmit cipari: [GOFO Express](carrier:gofo) numurs. SXW ieraksts var norādīt tādu sūtījumam uz ASV (skatīt zemāk). |

Atstarpes, domuzīmes un mazie burti nav svarīgi, ielīmējot numuru Peek.

**Kur to atrast.** Pārdevējs piesaka sūtījumu pie SXW un nodod numuru tālāk. Ja nevarat to atrast, skatiet [kā atrast savu izsekošanas numuru](guide:find-tracking-number).

**Pārbaude SXW vietnē.** Vietnes sxwexpress.cn sākumlapā cilnē „Express Tracking“ ir lauks ar tekstu „Enter your tracking number here!“ un poga „Track“. Rezultāts atveras jaunā cilnē, SXW izsekotājā ķīniešu valodā. Tam izsekotājam ir arī lapa angļu valodā. Blakus laukam 17TRACK logotips ved uz 17TRACK, atsevišķu izsekošanas servisu: tas nav SXW izsekotājs.

## SXW Express izsekošanas statusu skaidrojums

Lielākā daļa soļu SXW izsekotājā ir angļu valodā; trīs ir ķīniešu valodā, un Peek tos rāda angļu valodā. Lūk, galvenie:

| SXW izsekotājs raksta | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Parcel Data Received` | Pārdevējs ir nosūtījis sūtījuma datus. Neviens vēl nav saņēmis pašu sūtījumu. | „Label created“ |
| `货物电子信息已经收到` → `The electronic cargo information has been received` | Nozīmē, ka saņemta elektroniskā kravas informācija: tas pats, tikai ierakstīts SXW izsekošanas sistēmā. | „Label created“ |
| `到达收货点` → `Arrived at the receiving point` | Nozīmē, ka sūtījums ieradies pieņemšanas punktā: tas ir pie SXW. Šis ir pirmais skenējums viņu rokās. | „Received by carrier“ |
| `Parcel picked up` | Sūtījums paņemts: pirmais skenējums nosūtīšanas līnijā, kas to pārvadā. | „Received by carrier“ |
| `货物离开操作中心` → `Goods leave the operation center` | Nozīmē, ka preces pametušas operāciju centru: paša SXW centru. | „In transit“ |
| `Parcel received at Shenzhen Sorting Centre.` | Šķirošanas centrs Šeņdžeņā ir saņēmis sūtījumu. | „In transit“ |
| `Parcel processed at Shenzhen Sorting Centre.` | Sašķirots tur. | „In transit“ |
| `Parcel departure in Shenzhen Sorting Centre.` | Iziet no šī šķirošanas centra. | „In transit“ |
| `Parcel departure in Transit Facility, Parcel Departure` | Sūtījums pametis tranzīta punktu un ir ceļā. | „In transit“ |
| `Customs declaration completed` | Eksporta deklarācija Ķīnā ir pabeigta pirms lidojuma. Tā ir Ķīnas, nevis jūsu valsts muita, un sūtījums nav aizturēts. | „In transit“ |
| `Parcel is leaving Airport, Parcel Leaving Port` | Lidojums izlido no lidostas Ķīnā pēc eksporta deklarācijas. | „In transit“ |

**Ķīniešu un angļu rindas.** Ķīniešu rindas nāk no paša SXW sistēmas, bet lielākā daļa angļu rindu — no nosūtīšanas līnijas, kas pārvadā sūtījumu. Tāpēc divas rindas var teikt gandrīz to pašu: `货物电子信息已经收到` un `Parcel Data Received` abas nozīmē, ka dati ir saņemti, bet `到达收货点` un `Parcel picked up` abas nozīmē, ka sūtījums tagad kādam ir.

**Citas rindas.** SXW izsekotājs var rādīt rindas, kuru nav šajā tabulā. Peek nolasa šādu rindu pēc tās vārdiem, kur iespējams, un rāda to tā, kā SXW izsekotājs to uzrakstīja.

**Laiki.** Peek Ķīnas laikus nolasa kā Pekinas laiku un rāda jūsu ierīces laika joslā; sākot no pirmās rindas, kuras vieta beidzas ar citas valsts kodu, tas saglabā tās valsts vietējo laiku. Ziemā solis plkst. 20:00 Pekinā ir 13:00 Parīzē vai Berlīnē, 12:00 Londonā un 7:00 Ņujorkā. Solis, kas Pekinas laikā datēts pēc brīža, kad Peek pārbauda, gaida līdz pienāk tā laiks.

## Kas piegādā SXW Express sūtījumus

SXW vietne saka, ka tā piedāvā „DDU/DDP door-to-door delivery“ un „local last-mile delivery“, un tās tīkls aptver Eiropu, Ameriku, Dienvidaustrumāziju, Tuvos Austrumus un Āfriku. Produktu sarakstā minētas UPS līnijas no Honkongas, „ARAMEX Special Line“, „Middle East and Europe small package“ un „US Express Mail Small Packet“. Nav norādīts, kurš uzņēmums piegādā sūtījumu jūsu valstī.

**Ko rāda Peek kods.** Sūtījumam uz ASV SXW ieraksts līdzās paša SXW numuram var norādīt [GOFO Express](carrier:gofo) numuru (GFUS un četrpadsmit cipari). Kad tas tā ir, Peek nosauc GOFO Express par piegādājošo uzņēmumu („Delivery with GOFO Express“) un rāda tā numuru un saiti uz GOFO izsekošanu. Vienīgais izņēmums ir ieraksts, kura nosūtīšanas kanāls nosauc citu uzņēmumu, piemēram, UPS: tad Peek nenosauc piegādājošo uzņēmumu. Kamēr GOFO uzrāda sūtījumu, bet vēl nav to noskenējis, rinda saka „Announced to GOFO Express, not received yet“. Tiklīdz paša GOFO izsekošana parāda skenējumu, kas ir vismaz tikpat svaigs kā SXW jaunākais vai jaunāks, Peek seko sūtījumam tur. Kad ieraksta nosūtīšanas kanāls nosauc [Swiss Post](carrier:swiss-post) ar derīgu Swiss Post numuru sūtījumam uz Šveici vai Lihtenšteinu, Peek nodod izsekošanu Swiss Post tādā pašā veidā.

**Piegādes mēģinājumi un izņemšana.** Tie seko piegādājošā uzņēmuma noteikumiem, un SXW vietne nekādus nenorāda. Jautājiet pārdevējam, kurš uzņēmums piegādā, un prasiet tā izsekošanas numuru, un skatiet [nokavēta piegāde](guide:missed-delivery).

**Muitas maksas ES.** Kopš 2026. gada 1. jūlija precēm, kas pirktas tiešsaistē ārpus ES sūtījumos vērtībā līdz 150 €, jāmaksā muitas nodoklis 3 € par katru preces veidu. Kopš 2026. gada 1. novembra neatkarīgi no vērtības jāmaksā arī Savienības apstrādes maksa 2 € par katru preces veidu. Vienība šeit nozīmē preces sūtījumā ar vienādu tarifa klasifikāciju un aprakstu, kā arī izcelsmi, ja tā jādeklarē, neatkarīgi no skaita. Par to, ko un kā maksājat Apvienotajā Karalistē, Īrijā, ASV, Kanādā un Austrālijā, skatiet [muitā aizturēti sūtījumi](guide:customs).

## SXW Express sūtījums nenāk vai izsekošana iestrēgusi

**Tikai `Parcel Data Received` vai `货物电子信息已经收到`.** Pārdevējs izveidoja sūtījumu, bet neviens to nav noskenējis. Ja pēc dažām dienām nekas neseko, jautājiet pārdevējam, vai tas tiešām ir nosūtīts.

**„Waiting for SXW Express“.** Peek vēl nav neviena soļa jūsu numuram: SXW izsekotājs to nepazīst, tam nav soļu vai tajā ir tikai uz priekšu ierakstīti soļi, un arī izsekošanas servisiem, kam Peek jautā, nekā nav. Peek turpina pārbaudīt. Kad SXW norāda sūtījumu vēl bez skenējuma vai satur tikai uz priekšu ierakstītus soļus, Peek turpina rādīt „Waiting for SXW Express“. Kad ne SXW izsekotājs, ne izsekošanas servisi numuru nepazīst, Peek vispirms rāda „Waiting for SXW Express“, bet pēc divām dienām — „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Salīdziniet numuru ar pārdevēja ziņu: SXW un divpadsmit cipari.

**`Customs declaration completed`.** Tā ir eksporta deklarācija Ķīnā pirms lidojuma, nevis jūsu valsts muita. Sūtījums nav aizturēts, tāpēc Peek rāda „In transit“. Ja vēlāk lūdz maksāt importa maksas, skatiet [muitā aizturēti sūtījumi](guide:customs).

**Dienām ilgi nav jauna soļa.** Ja Peek rāda GOFO Express numuru, pārbaudiet GOFO izsekošanu. Citādi vadieties pēc veikala piegādes aplēses un jautājiet pārdevējam, kad tā pagājusi. Vairāk skatiet [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating) un [sūtījuma izsekošana no Ķīnas](guide:tracking-from-china).

**Piegādāts, bet nekas neatnāca.** Jautājiet piegādājošajam uzņēmumam un pārdevējam. Vairāk skatiet [piegādāts, bet nav saņemts](guide:delivered-not-received).

**Pazudis vai atgriezts.** Pārdevējs pasūtīja sūtījumu pie SXW, tāpēc prasiet pārdevējam vai tirdzniecības vietnei naudas atmaksu vai jaunu sūtījumu. Skatiet [pazuduši sūtījumi](guide:lost-parcel) un [atgriezts nosūtītājam](guide:returned-to-sender).

## SXW Express kontakttālrunis un klientu atbalsts

SXW vietnē sxwexpress.cn nav norādīts tālruņa numurs, e-pasts vai ielas adrese. Tās lapai „Contact US“ ir tikai virsraksts un nekas cits, bet panelis „Online Support“ ir tukšs. Vietnes dalībnieka pieteikšanās ir SXW kontiem: jums nevajag kontu, lai izsekotu sūtījumu.

SXW klients ir pārdevējs, tāpēc par savu pasūtījumu vispirms jautājiet pārdevējam, un tirdzniecības vietnei, ja pārdevējs neatbild. Ja sūtījumu ASV piegādā GOFO Express, par pašu piegādi jautājiet GOFO.

## Sekojiet SXW Express sūtījumam ar Peek

[Peek](/) uzreiz nosauc SXW Express numuram no SXW un divpadsmit cipariem ar „Detected carrier“. Neviens cits pārvadātājs Peek katalogā neizmanto šo formu. Ja pārdevējs iedeva citas formas numuru, ielīmējiet to tik un tā: Peek seko vairāk nekā 4 500 pārvadātājiem. Lai manuāli piešķirtu numuru SXW, nospiediet „Change“ un meklējiet SXW Express (arī Shengxingwang vai 胜兴旺 to atrod), vai izmantojiet „Change carrier“ jau pievienotam sūtījumam.

Peek jautā paša SXW izsekotājam — tam, ko atver lauks vietnē sxwexpress.cn — bez konta, pasta indeksa vai tālruņa numura. Tas rāda statusu, katru soli ar tā vietu, kad izsekotājs tādu norāda, un galamērķa valsti. Tas izlaiž vārdus, adresi, pasta indeksus, svaru, vienību skaitu, klienta atsauci, maksājuma datus, parakstu un piegādes pierādījumu, ko ieraksts var saturēt. SXW izsekotājs nedod piegādes datumu, tāpēc Peek nerāda nevienu.

Peek aiztur jebkuru soli ar datumu pēc pārbaudes brīža un jebkuru soli, kas ierakstīts vairāk nekā 12 stundas pirms laika, ko tas rāda, vai vairāk nekā 6 stundas pirms tā tajā pašā sekundē ar tādu soli: uz priekšu ierakstīti soļi ir plāni, nevis skenējumi. Vēsture tad sākas ar „SXW Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ līdz sūtījums ir piegādāts vai atgriezts, un „Show them“ parāda šos soļus pelēkā krāsā, katru ar „Predicted for“ un tā dienu, kamēr tā nav pienākusi, vai „Written in advance for“, kad tā pagājusi. Šāds solis nekad neskaitās par skenējumu: tas nemaina statusu un nesūta paziņojumu. Ja kāds no šiem soļiem ir piegāde, kuras laiks pienācis, un neviens skenējums nerāda, ka sūtījums piegādāts vai atgriezts, Peek zem statusa pievieno: „SXW Express’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.“ Kad SXW izsekotājs nepazīst jūsu numuru vai nav sasniedzams, Peek tā vietā jautā izsekošanas servisiem un rāda to soļu kopiju to pašu vārdiem.

Izņemot iepriekš minētās nodošanas GOFO Express un Swiss Post, Peek paliek pie SXW izsekotāja. Ja pārdevējs iedod jums piegādājošā uzņēmuma numuru, pievienojiet to Peek kā atsevišķu sūtījumu.

Kamēr sūtījums jums ir atvērts vai tā piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz pat ik pēc 10 minūtēm, un līdz pat ik pēc 2 minūtēm no plkst. 6:00 pēc vietējā laika piegādes dienā, kamēr atbild paša SXW Express izsekošana (tikai caur izsekošanas servisiem — reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz pat reizei 15 minūtēs tajā dienā); citādi, un pēc divām dienām bez jaunumiem (12 stundām, kamēr sūtījums vēl rāda „Label created“ vai „Received by carrier“), reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par katru skenējumu, tikai svarīgiem soļiem vai tikai piegādi. „Important steps“ aptver muitu, problēmas, piegādes reisu, nokavētas piegādes, saņemšanu, piegādi un atgriešanas, tāpēc neviens no iepriekšējās tabulas soļiem tādu paziņojumu neizraisa, ieskaitot `Customs declaration completed`. „Delivery only“ aptver piegādes reisu un piegādi. Peek jūsu vietā nevar sazināties ar SXW Express vai pārdevēju.

## Jautājumi par SXW Express izsekošanu

### Kas ir SXW Express?

Nosaukums, ko Peek izmanto uzņēmumam Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司) vietnē sxwexpress.cn. Vietne apraksta to kā vienas pieturas pārrobežu loģistikas sniedzēju Šeņdžeņā: jūras un gaisa kravas, dzelzceļš uz Eiropu, starptautiskais ekspress un piegāde no durvīm līdz durvīm eksportētājiem un interneta pārdevējiem.

### Kur es pats varu izsekot SXW Express sūtījumu?

Sākumlapas laukā „Express Tracking“ vietnē sxwexpress.cn: ierakstiet numuru un nospiediet „Track“. SXW izsekotājs atveras ķīniešu valodā, un tam ir arī lapa angļu valodā. 17TRACK logotips blakus laukam ved uz atsevišķu izsekošanas servisu.

### Ko SXW izsekošanā nozīmē „Customs declaration completed“?

Ka eksporta deklarācija Ķīnā ir pabeigta pirms lidojuma. Peek to rāda kā „In transit“: tā ir Ķīnas, nevis jūsu valsts muita, un sūtījums nav aizturēts.

### Kas piegādā SXW Express sūtījumus manā valstī?

SXW vietne to nesaka. Sūtījumam uz ASV SXW ieraksts var norādīt GOFO Express numuru: Peek tad nosauc GOFO un seko sūtījumam tur, kad GOFO to noskenējis. Citādi jautājiet pārdevējam, kurš uzņēmums piegādā, un prasiet tā izsekošanas numuru.

### Ar ko sazināties par pazudušu SXW Express sūtījumu?

Ar pārdevēju, no kura pasūtījāt: viņš pieteica sūtījumu pie SXW. SXW vietnē nav norādīts tālruņa numurs vai e-pasts. Ja pārdevējs neatbild, atveriet strīdu tirdzniecības vietnē.

:::sources
- [SXW Express: Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (sākumlapa)](http://www.sxwexpress.cn/) – uzņēmuma nosaukums, lauks „Express Tracking“, kas atver SXW izsekotāju jaunā cilnē, blakus 17TRACK logotipa saite, dalībnieka pieteikšanās, produkti, īss apraksts ar „DDU/DDP door-to-door delivery“
- [SXW Express: About US](http://www.sxwexpress.cn/about.html) – bāzēts Šeņdžeņā, pārrobežu loģistika, jūra, gaiss, dzelzceļš un ekspress, DDP/DDU piegāde un „local last-mile delivery“, tīkls Eiropā, Amerikā, Dienvidaustrumāzijā, Tuvajos Austrumos un Āfrikā
- [SXW Express: Products](http://www.sxwexpress.cn/products/default.html) – produktu saraksts: UPS līnijas no Honkongas, ARAMEX Special Line, Middle East and Europe small package, US Express Mail Small Packet
- [SXW Express: Contact US](http://www.sxwexpress.cn/contact.html) – kontaktu lapa bez tālruņa numura, e-pasta vai adreses, tukšs „Online Support“ panelis
- [SXW Express: 会员登录 (dalībnieka pieteikšanās)](http://www.sxwexpress.cn:8082/) – uzņēmuma nosaukums ķīniešu valodā SXW izsekošanas sistēmā
- [SXW Express: trace (izsekotājs, angļu lapa)](http://www.sxwexpress.cn:8082/en/trackIndex.htm) – SXW izsekotājs angļu valodā; ķīniešu lapa atveras no sākumlapas lauka
- [Eiropas Komisija: ES muitas reforma](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € muitas nodoklis par preces veidu sūtījumiem līdz 150 € kopš 2026. gada 1. jūlija, 2 € Savienības apstrādes maksa kopš 2026. gada 1. novembra
- [Eiropas Komisija: Vadlīnijas par 3 € muitas nodokli un Savienības apstrādes maksu (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – apstrādes maksa par vienību neatkarīgi no vērtības, kas ir vienība
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nosaukumi, SXW numura forma, Peek nolasa paša SXW izsekotāju, soļu formulējumi un posmi, Pekinas pulkstenis, uz priekšu datēto vai ierakstīto soļu aizturēšana, izsekošanas servisi kā rezerve, GOFO Express numurs un nodošana ja vien kanāls nenosauc citu pārvadātāju, ko Peek rāda un ko izlaiž
:::
