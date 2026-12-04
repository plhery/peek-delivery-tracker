---
title: 4PX izsekošana: numuri, statusi un kontakti
description: Izsekojiet 4PX paku no Ķīnas: kā izskatās 4PX numurs, ko nozīmē katrs statuss, kurš piegādā pēdējo posmu un kam jautāt, ja izsekošana apstājas.
slug: 4px-sutijuma-sekosana
published: 2026-12-03
updated: 2026-12-03
---

4PX (递四方速递, 4PX Express Co., Ltd.) ir pārrobežu loģistikas uzņēmums Šeņdžeņā, Ķīnā, kas sūta tiešsaistes pārdevēju pakas uz ārzemēm un nodod tās Jūsu valsts pārvadātājam pēdējās jūdzes piegādei. Numuru izsekojiet paša 4PX vietnē [track.4px.com](https://track.4px.com/) vai augstāk esošajā laukā. Numuru sniedz veikals vai tirdzniecības platforma, kurā iepirkāties, Jūsu pasūtījuma piegādes informācijā.

## 4PX izsekošanas numurs: kā tas izskatās

4PX nepublicē parauga numuru; tā vietne pieņem no 5 līdz 50 burtiem un cipariem. Biežākās formas ar izdomātiem cipariem:

| Numurs | Kam tas pieder |
| --- | --- |
| `4PX1234567890128CN` | 4PX, tad 13 cipari un CN: paša 4PX numurs. |
| `LP1234567890123CN` | LP, 13 cipari un CN: visticamāk, 4PX. |
| `LP12345678901234` | LP un 14 cipari, bez CN: [Cainiao](carrier:cainiao), AliExpress loģistikas atsauce. |
| `RR000000005GB` | [Pasta izsekošanas numurs](guide:tracking-number-formats), kas beidzas ar valsts kodu: šīs valsts pasts, šeit Royal Mail. |
| `YT1234567890123456` | Ne 4PX, bet [YunExpress](carrier:yunexpress). |

Peek pieņem arī mazos burtus un atstarpes. 4PX rezultātu lapā var parādīties divi numuri: „4PX Order No.“ un „Tracking No.“, kas pieder pārvadātājam, kurš piegādā Jūsu valstī. Veikals var iedot šo vietējo numuru 4PX numura vietā; 4PX vietne atbild arī uz daļu no tiem.

## 4PX izsekošanas statusu skaidrojums

4PX skenēšanas rindas parasti ir angļu valodā, un vietne var tās tulkot vienkāršotajā ķīniešu valodā vai rādīt oriģinālo tekstu. Rindas, ko saņēmēji redz, secībā, kādā paka ar tām sastopas:

| Ko raksta 4PX | Ko tas nozīmē Jums |
| --- | --- |
| `Parcel information received` | Pārdevējs ir izveidojis sūtījumu. 4PX pakas vēl nav. |
| `4px received shipment.` | 4PX ir saņēmis paku savā noliktavā. |
| `Shipment arrived at facility and measured.` | Izmērīta 4PX objektā. |
| `Hand over to airline.` | Nodota aviokompānijai lidojumam uz ārzemēm. |
| `Arrival to the destination airport` | Nosēdusies Jūsu valstī. |
| `Customs clearance agent received the shipment in destnation country.` | Muitā Jūsu valstī (drukas kļūda ir paša 4PX). |
| `Released from customs: customs cleared.` | Muitošana ir pabeigta; paka dodas tālāk. |
| `In transit, it's progressing through post network` | Paka ir vietējā pārvadātāja rīcībā. |
| `Out for delivery` | Pie kurjera, ceļā pie Jums. |
| `Delivery attempt unsuccessful` | Kurjeram neizdevās to piegādāt. |
| `Delivered, in/at mailbox` | Piegādāta Jūsu pastkastītē. |

`Shipping information received`, `Waybill generated`, `Shipping label created` un `Advance notice - package information received.` nozīmē to pašu, ko pirmā rinda. `Shipping label created, usps awaiting item` nozīmē, ka pastāv USPS etiķete un USPS vēl nav noskenējis paku; nobeigums „usps awaiting item“ var parādīties arī aiz vēlākām rindām.

Papildus skenējumiem 4PX katru paku iedala vienā kopsavilkuma kategorijā. `receive forecast` ir iepriekšējs paziņojums: 4PX ir pasūtījums, bet ne pati paka. `In Transit` aptver visu no noliktavas līdz pēdējai jūdzei. `Arrived for Pickup` nozīmē, ka paka gaida saņemšanas punktā. `Exception` aptver nesasniedzamu saņēmēju, nepareizu adresi, atteikumu, bojājumu, nozaudēšanu, laikā neizņemtu paku, kavēšanos, neveiksmīgu pirmo mēģinājumu vai muitas sarežģījumus. `Suspected return` nozīmē, ka piegādājošais pārvadātājs var to nosūtīt atpakaļ. `Trajectory stalled` nozīmē 15 dienas bez atjauninājumiem, bet `No Data Found` nozīmē, ka 4PX ar šo numuru neko neatrod: tas var būt ievadīts ar kļūdu vai vēl nav atjaunināts.

## 4PX piegāde, saņemšana un neveiksmīga piegāde

4PX pats nepiegādā līdz Jūsu durvīm. Tā vietnē norādīts, ka paka „tiek nodota galamērķa valsts piegādes uzņēmumam“, piemēram, [Royal Mail](carrier:royal-mail) Apvienotajā Karalistē vai [USPS](carrier:usps) ASV. Kad tas notiek, rezultātu lapas lodziņš „Terminal Service Provider“ sniedz šī uzņēmuma kontaktinformāciju un tīmekļa vietni.

Piegādes mēģinājumi, paziņojumu lapiņas, pārcelšana un glabāšanas ilgums ir tā pārvadātāja noteikumi, nevis 4PX: 4PX šādus noteikumus nepublicē. Tā piezīme pie `Arrived for Pickup` lūdz izņemt paku „pēc iespējas ātrāk, lai pakalpojuma sniedzējs to neatgrieztu“. Pēc `Delivery attempt unsuccessful` izmantojiet „Tracking No.“ un šī lodziņa kontaktinformāciju, lai vienotos ar vietējo pārvadātāju par atkārtotu piegādi vai saņemšanu.

## 4PX paka neatjauninās, nozaudēta vai atgriezta

**Izsekošanas vēl nav.** 4PX vietne ziņo: „Pašlaik nav nekādu ziņu par Jūsu paku. Lūdzu, pacietīgi uzgaidiet vai sazinieties ar tirgotāju, lai noskaidrotu piegādes statusu.“ `No Data Found` var nozīmēt arī kļūdaini ievadītu numuru.

**Iestrēgusi dienām ilgi.** Pēc 15 dienām bez skenējuma 4PX ierindo paku sadaļā `Trajectory stalled` un norāda, ka tā var būt nozaudēta vai aizkavējusies, vai pārvadātājs nav ievadījis savus skenējumus. Vispirms pārbaudiet vietējā pārvadātāja izsekošanu ar „Tracking No.“. Vairāk skatiet ceļvedī [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating).

**Piegādāta, bet nav saņemta.** 4PX piezīme sadaļā `Successful delivery` lūdz sazināties ar klientu apkalpošanu apstiprinājumam. Sāciet ar vietējo pārvadātāju, kas veica piegādi: skatiet [piegādāta, bet nav saņemta](guide:delivered-not-received).

**Atgriezta vai nozaudēta.** 4PX nepublicē pretenziju kārtību vai termiņu saņēmējiem, un tā vietnēs atgriešana un pretenzijas aprakstītas kā pakalpojumi pārdevējiem. Līgums ar 4PX ir veikalam vai platformai, tāpēc prasiet tai naudas atmaksu vai jaunu paku, bet vietējam pārvadātājam jautājiet par visu, kas notika piegādes brīdī.

## 4PX klientu apkalpošana un kontakttālrunis

Pārbaudīts 2026. gada 11. oktobrī: 4PX izsekošanas vietne sadaļā Help, Contact Us norāda vienu kontaktu visiem:

- **Tālrunis**: 0755-23508000, numurs Šeņdžeņā, Ķīnā (+86 755 2350 8000 no ārzemēm). Darba laiks un valodas nav norādītas.
- **E-pasts**: track@4px.com.
- **Adrese**: 4PX Express Co., Ltd., No.12 Building, FuYong e-cool, BaoAn District, ShenZhen, GuangDong, China.

4PX nenorāda saņēmēju kontaktus Apvienotajai Karalistei, Īrijai, ASV vai jebkurai citai valstij. Par visu saistībā ar pasūtījumu veikals reaģē ātrāk; galīgajai piegādei izmantojiet vietējo pārvadātāju no lodziņa „Terminal Service Provider“.

## Izsekojiet 4PX paku ar Peek

[Peek](/) nekavējoties atpazīst `4PX…CN` numuru. LP numuram, kas beidzas ar CN, lietotne parāda „Checking tracking services…“ un tad „4PX has this parcel.“, kad 4PX to pazīst; ja ne, izvēlieties pārvadātāju ar „Change“. Saite no track.4px.com ar `#/result/0/` un numuru tiek nolasīta kā 4PX neatkarīgi no tajā esošā numura, tāpēc tā der arī vietējam „Tracking No.“. Vairāku paku pasūtījumi nonāk universālos izsekošanas servisos.

Peek nolasa 4PX angļu valodā un rāda statusu, vēsturi ar katra skenējuma vietu kartē, piegādes laiku, galamērķa valsti un vietējo pārvadātāju ar tā numuru, kad šis pārvadātājs ir Peek sarakstā (piemēram, USPS). Tad paku var izsekot tur, tiklīdz parādās jaunāks progress. `Out for delivery`, `Delivery attempt unsuccessful` un rinda, kurā rakstīts tikai `In transit`, parādās paša Peek formulējumos; pārējās rindas — tā, kā tās raksta 4PX. 4PX nesniedz paredzamo piegādes datumu vai svaru.

Skenējumu laiki tiek lasīti 4PX laika joslās — skenējums bez joslas pēc attiecīgās vietas pulksteņa — un rādīti Jūsu ierīces laika joslā. Kamēr paka Jums ir atvērta vai piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz ik pēc 10 minūtēm, bet dienā, kad paka dodas piegādē, no plkst. 6:00 pēc vietējā laika līdz ik pēc 2 minūtēm, kamēr atbild paša 4PX izsekošana; citādi reizi stundā. Caur izsekošanas servisiem tas ir reizi stundā, pēc klusas dienas ik pēc 3 stundām un piegādes dienā ar to pašu nosacījumu līdz ik pēc 15 minūtēm. Kad piegādi pārņem cits pārvadātājs, Peek tālāk seko piegādājošā pārvadātāja ritmam. Tas var paziņot par katru skenējumu, tikai svarīgiem posmiem vai izvēli „Delivery only“. Pēc divām dienām bez ziņām (pēc 12 stundām, kamēr paka joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez ziņām pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas nevar Jūsu vietā sazināties ar 4PX vai veikalu.

## Jautājumi par 4PX izsekošanu

### Kur atrodas 4PX?

Šeņdžeņā, Ķīnā: tā izsekošanas vietne norāda 4PX Express Co., Ltd. rajonā BaoAn District, ShenZhen. 4PX norāda, ka uzņēmums dibināts 2004. gadā.

### Vai 4PX ir uzticams?

Jā, 4PX ir labi pazīstams Ķīnas loģistikas uzņēmums, kas uztur savu globālo izsekošanas vietni un kopā ar Cainiao — loģistikas parku Dunguaņā. Ja vietne rāda `No Data Found`, 4PX skaidro, ka numurs var būt kļūdains vai vēl nav atjaunināts: pārbaudiet to un pēc tam jautājiet veikalam.

### Ko nozīmē „Parcel information received“ 4PX pakai?

Pārdevējs ir izveidojis sūtījumu un nosūtījis tā datus, bet 4PX paku vēl nav saņēmis. Nākamais solis, piemēram, `4px received shipment.`, parādās, kad paka nonāk 4PX noliktavā.

### Cik ilgi notiek sūtīšana ar 4PX?

4PX nepublicē piegādes laikus saņēmējiem, tāpēc vadieties pēc aplēses, ko Jūsu pasūtījumam rāda veikals vai platforma. Ja 15 dienas nekas nekustas, 4PX uzskata paku par apstājušos.

:::sources
- [4PX: Global Order Tracking](https://track.4px.com/) – numuru noteikumi, kopsavilkuma kategorijas, tulkojums, lodziņš Terminal Service Provider
- [4PX: tracking site language file](https://track.4px.com/js/index.6aecf0a2c58f0d7c56a3.js) – birku paskaidrojumi, nodošana vietējam pārvadātājam, paziņojums bez ziņām
- [4PX: Contact Us](https://track.4px.com/#/help/contact) – tālrunis, e-pasts, adrese
- [4PX: Privacy Policy](https://track.4px.com/#/help/privacy) – 4PX Group, pretenzijas
- [4PX: For Perfect X-border](https://www.4px.com/view/index.html) – uzņēmums un pakalpojumi pārdevējiem
- [4PX: 退换货 (returns)](https://www.4px.com/view/return.html) – atgriešana kā pakalpojums pārdevējiem
- [4PX: 递四方成都至伦敦全货机航线成功首航](https://www.4px.com/view/newsCenterContentfive.html) – dibināts 2004. gadā
- [4PX: 菜鸟&递四方国际智慧物流园盛大开园](https://www.4px.com/view/newsCenterContentsix.html) – Cainiao un 4PX loģistikas parks
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ko rāda Peek
:::
