---
title: Huaya Express sūtījuma sekošana: HYYT numuri un statusi
description: Izseko Huaya Express (华亚运通) sūtījumu no Guandžou: HYYT…GZ formāts, statusu nozīme, kāpēc sekošana apstājas pie nodošanas un kam jautāt.
slug: huaya-express-sutijuma-sekosana
published: 2026-11-29
updated: 2026-12-24
---

Huaya Express (华亚运通, `华亚运通国际货运代理有限公司`, Huaya Yuntong International Freight Forwarding) ir Guandžou ekspeditors, kas no Ķīnas sūta tiešsaistes pasūtījumus uz ārzemēm. Huaya nepublicē numura formātu; Peek zināmās pavadzīmes ir `HYYT`, divpadsmit cipari un `GZ`: ielīmē savējo augstāk esošajā laukā vai seko saitei `物流跟踪` (loģistikas izsekošana) vietnes `hyytgz.com` augšējā izvēlnē. Huaya izsekošana beidzas pie `It has been handed over to the service provider.` vai pēc dažām vietējā pārvadātāja skenēšanām (ASV dažkārt līdz pat `Delivered`), un tā nekad nenosauc ne šo pārvadātāju, ne tā numuru, izņemot līniju caur DHL Vācijā un līniju uz Meksiku, kur tā kopē DHL un J&T Express skenēšanas, kā arī Zviedrijas līniju, kas min Early Bird.

## Huaya Express izsekošanas numurs: kā tas izskatās

Huaya nepublicē numura formātu. Peek zināmais izkārtojums ir `HYYT`, divpadsmit cipari un `GZ`. Numuru piemēri, visi izdomāti:

| Numurs | Kas tas ir |
| --- | --- |
| `HYYT000000000017GZ` | `HYYT`, divpadsmit cipari, `GZ`: Huaya Express pavadzīmes forma. |
| `HYYT00000000017GZ` | Vienpadsmit cipari: viens pazuda kopējot. Nokopē to vēlreiz no pārdevēja ziņas. |
| `RR482910576CN` | Pasta numurs ar galotni `CN`: to izseko [China Post](carrier:china-post), nevis Huaya. |

Peek lasa numuru ar vai bez atstarpēm, lielajiem vai mazajiem burtiem.

**Kur atrast numuru.** Huaya strādā veikaliem: tā sākumlapa min Shopify veikalus, Vova, DHgate (敦煌) un Facebook pārdevējus. Tātad numurs nāk no veikala, kurā pasūtīji; ja tas nav pienācis, skati [kā atrast savu izsekošanas numuru](guide:find-tracking-number) (angļu valodā). Huaya izsekošana pieņem arī veikala pasūtījuma atsauci, ierakstītu tieši tā, kā veikals to uzrakstīja, ar visām defisēm.

**Izsekošanas saite ar IP adresi.** Huaya izsekošana neatrodas `hyytgz.com`, bet gan skaitliskā adresē pa vienkāršu HTTP. Ielīmē saiti uz to, kurā ir `trackIndex.htm`, `documentCode=` un tavs numurs, tieši Peek. Saite `物流跟踪` vietnes kājenē tā vietā atver 17TRACK — citu izsekošanas servisu.

## Huaya Express izsekošanas statusu skaidrojums

Huaya izsekošanai ir ķīniešu un angļu versija. Peek zināmās skenēšanas rindas ir angļu valodā, izņemot noliktavas pieņemšanu un dažas vēlākas rindas par lidostu, lidojumu, muitu un nodošanu, kas var būt ķīniešu valodā, kā arī vienu rindu no Zviedrijas zviedru valodā. Secībā, kādā sūtījums tās saņem:

| Huaya saka | Ko tas nozīmē tev |
| --- | --- |
| `Shipping Label Created` | Pastāv tā pārvadātāja etiķete, kas piegādās tavā valstī: tikai pasūtījuma dati, Huaya vēl nav sūtījuma. |
| `Shipment not yet received or processed` | Arī piegādājošā pārvadātāja rinda, nodota tālāk pirms sūtījums nonāk Huaya pieņemšanas punktā: arī šim pārvadātājam ir tikai pasūtījuma dati, un arī Huaya vēl nav sūtījuma. |
| `Package received & scanned at warehouse`, `到达收货点` | Huaya ir saņēmis sūtījumu savā Guandžou noliktavā: pirmā skenēšana tā rokās. Ķīniešu rinda nozīmē, ka tas ieradies pieņemšanas punktā. |
| `Package departed from the warehouse` | Tas pametis šo noliktavu. |
| `Customs export clearance completed` | Kontinentālā Ķīna pabeigusi eksporta muitošanu. Tavas valsts importa pārbaude sekos vēlāk. |
| `Package handed over to airline` | Nodots aviokompānijai starptautiskajam posmam. |
| `Shipment Announced` | Huaya paziņojis par sūtījumu pārvadātājam, kas piegādās tavā valstī. Tas pārvadātājs sūtījumu vēl nav saņēmis. |
| `Package in transit to destination country` | Ceļā uz tavu valsti. |
| `Package arrived at destination country` | Sasniedzis tavu valsti. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Tavas valsts muita to izlaidusi; vietējam pārvadātājam tas vēl jāpaņem. |
| `It has been handed over to the service provider.` | Vietējais pārvadātājs to paņēmis. Huaya nenosauc ne šo pārvadātāju, ne tā numuru, un rindas, ko Peek zina pēc šīs, ir ASV pārvadātāja skenēšanas: `Arrived at Origin Hub` tā pirmajā mezglā pie Čikāgas O'Hare lidostas, tad `Departed Origin Hub`, `Arrived at Destination Hub` (tev tuvākais mezgls), `Departed Destination Hub`, `Arrived At Warehouse`, tā noliktava pirms piegādes maršruta, `Out for Delivery`, pats maršruts („Out for delivery“ Peek), un `Delivered` tavā pilsētā („Delivered“ Peek). |
| `Din leverans ?r bokad med Early Bird.` | Zviedriski „Tava piegāde ir rezervēta pie Early Bird“: Zviedrijā sūtījumu piegādās [Early Bird](carrier:early-bird). Huaya izsekošana raksta `ä` vārdā `är` kā `?`. |

Huaya laiki tiek rādīti bez laika joslas: tas ir Pekinas laiks, izņemot kopētās DHL skenēšanas un ASV pārvadātāja skenēšanas kādā ASV pilsētā, kas saglabā skenēšanas vietas laiku, kā arī kopētās J&T Express skenēšanas līnijā uz Meksiku, kas ir Mehiko laikā. Ja izsekošanai par numuru nekā nav, tās kolonna `参考号` (atsauce) atkārto numuru, bet pārējā rinda paliek tukša.

## Kas piegādā Huaya Express sūtījumus

Huaya izsekošanas ierakstā nav norādīts ne piegādājošais uzņēmums, ne otrs numurs, izņemot DHL tā kopētajās skenēšanās līnijā caur Vāciju, J&T Express kopētajās skenēšanās līnijā uz Meksiku un Early Bird zviedru rindā. Arī tā tīmekļa vietne to nenoskaidro: tā lapas pārdevējiem ir pretrunā pašas sev. Apvienotās Karalistes līnijas lapa beidzas ar USPS, bet Austrālijas līnijas lapā sūtījums tiek aizlidots uz ASV priekš USPS. Pārvadātājs, kas piegādā tavu sūtījumu, ir tas, ko nosauc pārdevējs, tāpēc jautā pārdevējam par šo pārvadātāju un tā izsekošanas numuru. Importa maksājumi ir aprakstīti sadaļā [muitā aizturēti sūtījumi](guide:customs) (angļu valodā).

## Huaya Express sūtījums nepienāk vai sekošana stāv

**Pēdējā rinda `It has been handed over to the service provider.`** Huaya izsekošana pēc tam var neko nepievienot: līdz šim redzētās vēlākās rindas ir ASV pārvadātāja skenēšanas no `Arrived at Origin Hub` līdz `Delivered`. Sūtījums tagad ceļo ar vietējā pārvadātāja numuru: jautā pārdevējam par pārvadātāju un šo numuru un seko tam tur. Papildinformācija sadaļā [sūtījuma izsekošana no Ķīnas](guide:tracking-from-china) (angļu valodā).

**Gaidīšana pēc importa muitas rindas.** Muita ir pabeigta, un sūtījums gaida, kad vietējais pārvadātājs to paņems. Ja paiet vairākas dienas bez nodošanas rindas, paziņo pārdevējam. Skati [kāpēc izsekošana pārstāj atjaunoties](guide:tracking-not-updating) (angļu valodā).

**Nav rezultāta.** Peek interpretē Huaya atbildi par nezināmu numuru (augstāk) tā, it kā Huaya uzskaitītu sūtījumu bez skenēšanas: tas turpina pārbaudīt un rāda „Waiting for Huaya Express“, bez lūguma pārbaudīt numuru. Tāpēc pats pārbaudi ievadīto pret pārdevēja ziņu: `HYYT`, divpadsmit cipari, `GZ`. Ja tas ir pareizs un Huaya joprojām nekā nav, palūdz pārdevējam apstiprināt, ka sūtījums patiešām noformēts pie Huaya.

**Kavējas, pazudis vai atgriezts.** Huaya pretenziju noteikumi ir rakstīti veikaliem, kas pie tā pasūta, nevis tev. Prasi pārdevējam jaunu sūtījumu vai naudas atmaksu, un, ja pārdevējs pārstāj atbildēt, atver strīdu tirdzniecības platformā, kurā pirki. Skati [pazudušie sūtījumi](guide:lost-parcel) (angļu valodā), [atgriezts sūtītājam](guide:returned-to-sender) (angļu valodā) un [piegādāts, bet nav saņemts](guide:delivered-not-received) (angļu valodā).

## Huaya Express kontakttālrunis un klientu apkalpošana

Ko norāda `hyytgz.com`, viss ķīniešu valodā:

- **Tālrunis**: `18039073131`, ko vietne sauc par uzņēmuma apkalpošanas tālruni (`公司服务热线`), `19927659392` un kontaktu lapā `15659593733` (arī WeChat). Tie ir Ķīnas mobilie numuri: zvanot ārpus kontinentālās Ķīnas, pievieno `+86`. Darba laiks un valodas nav norādītas.
- **E-pasts**: `2065332407@qq.com`, QQ Mail adrese, apzīmēta kā uzņēmuma e-pasts (`公司邮箱`).
- **Forma**: lapa `投诉建议` (sūdzības un ieteikumi) prasa tavu vārdu, mobilā tālruņa numuru, e-pasta adresi un ziņojumu.
- **Atrašanās vieta**: Guandžou Baijuņas rajons (`广州市白云区`), kā norādīts lapu kājenē.

Lapās `关于我们` (par mums) un `服务网点` (filiāles) nav nekā cita kā tikai virsraksts, un neviena lapa nav rakstīta saņēmējiem. Par visu saistībā ar pasūtījumu vispirms vērsies veikalā.

## Izseko Huaya Express sūtījumu ar Peek

Ielīmē `HYYT…GZ` numuru vai saiti uz Huaya izsekošanu ar to aiz `documentCode=`, un [Peek](/) uzreiz saglabā to zem Huaya Express: Peek katalogā šis izkārtojums pieder tikai Huaya. Veikala pasūtījuma atsauce neizskatās ne pēc kā īpaša, bet Peek seko vairāk nekā 5500 pārvadātājiem: ievadi atsauci un zem „Change“ izvēlies Huaya Express (to atrod arī `华亚运通` vai `GZHY`). Jau pievienotam sūtījumam izmanto „Change carrier“. Tad Peek rāda arī numuru, ar kuru Huaya izseko pasūtījumu. Tomēr Peek izņem defises, tāpēc atsauci ar defisēm meklē pašā Huaya izsekošanā.

Peek iegūst atjauninājumus no paša Huaya izsekošanas rīka: katru rindu Huaya vārdiem ar tās vietu, kad tāda ir, plus galamērķa valsti. Etiķetes rinda un `Shipment not yet received or processed` rādās kā „Label created“, noliktavas skenēšana kā „Received by carrier“, vēlākās rindas augstāk kā „In transit“, bet ASV pārvadātāja `Out for Delivery` un `Delivered` kā „Out for delivery“ un „Delivered“. Laiki tiek pārveidoti no Pekinas laika uz tavas ierīces laika joslu (kopētās DHL skenēšanas un ASV pārvadātāja skenēšanas ASV pilsētā no vietas laika, kur sūtījums skenēts, bet kopētās J&T Express skenēšanas no Mehiko laika); vietnē `peektracker.com` un iPhone un Android lietotnēs vēsture beidzas ar „Times are in your time zone:“ un tās nosaukumu. Ja Huaya izsekošana rāda rindu, kuras laiks Pekinā vēl nav pienācis, Peek līdz tam to atstāj ārpus skenēšanām. Peek arī aiztur rindu, par kuru ieraksts rāda, ka tā uzrakstīta vairāk nekā divpadsmit stundas pirms tajā norādītā laika, vai vairāk nekā sešas stundas pirms tā tajā pašā sekundē ar tādu rindu: tā ir prognoze, nevis skenēšana. Tad vēsture sākas ar „Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ līdz brīdim, kad sūtījums tiek piegādāts vai atgriezts, un „Show them“ uzskaita šīs rindas pelēkā krāsā, katru ar „Predicted for“ un tās dienu, kamēr tā nav pienākusi, vai „Written in advance for“, kad tā pagājusi; tās nekad neskaitās kā skenēšana, nemaina statusu un nesūta brīdinājumu. Ja kāda no šīm rindām ir piegāde, kuras laiks pienācis, un neviena skenēšana nerāda, ka sūtījums piegādāts vai atgriezts, Peek zem statusa pievieno: „Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express.“ Huaya nedod piegādes datumu, tāpēc Peek nerāda nevienu.

Huaya ieraksts nedod Peek ne piegādājošo uzņēmumu, ne numuru, kam sekot tālāk, tāpēc Peek paliek pie Huaya izsekošanas, kuras vēsture beidzas ar nodošanas rindu vai ar ASV pārvadātāja skenēšanām pēc tās, dažkārt līdz piegādei; tikai līnijā caur DHL Vācijā vai līnijā uz Meksiku tā turpinās ar DHL vai J&T Express skenēšanām, kuras Huaya kopē. Lai sekotu atlikušajai daļai, pievieno pārdevēja iedoto vietējā pārvadātāja numuru kā otru sūtījumu.

Peek abas muitas rindas uzskaita kā tranzītā, jo tās ziņo par muitošanu, nevis aizturēšanu, bet ķīniešu `航班落地，清关中` (nosēdies, muitošana procesā) kā „At customs“. Tāpēc no Huaya paša rindām „Important steps“ (piegāde, saņemšana, muita, nenotikuši mēģinājumi un atgriešana) tevi brīdina tikai par to vienu, bet „Delivery only“ klusē. Kopētās DHL un J&T Express skenēšanas un ASV pārvadātāja skenēšanas brīdina kā jebkura pārvadātāja gadījumā: piegādes maršruts un piegāde arī zem „Delivery only“.

## Jautājumi par Huaya Express izsekošanu

### Kas ir Huaya Express (华亚运通)?

Tas ir `华亚运通国际货运代理有限公司` (Huaya Yuntong International Freight Forwarding) — Guandžou ekspeditors, kas sūta sūtījumus Shopify veikalu, Vova, DHgate un Facebook pārdevēju vārdā. Tā vietne norāda, ka tas galvenokārt izmanto China Post, savas līnijas ar iekļautiem nodokļiem uz ASV un Eiropu, līnijas jutīgām precēm un četrus lielos eksprespasta uzņēmumus.

### Kā izskatās Huaya Express izsekošanas numurs?

Huaya nepublicē numura formātu; Peek zināmajām pavadzīmēm ir 18 rakstzīmes: `HYYT`, divpadsmit cipari un `GZ`. Ielīmē to augstāk esošajā laukā Peek (kas uzreiz atpazīst Huaya Express) vai atver Huaya izsekošanu caur augšējās izvēlnes saiti `物流跟踪` vietnē `hyytgz.com`.

### Kāpēc mana Huaya izsekošana apstājās pie „It has been handed over to the service provider.“?

Huaya posms beidzas, kad vietējais pārvadātājs tavā valstī paņem sūtījumu pēc importa muitas. Huaya nenosauc ne šo pārvadātāju, ne tā numuru, pat tad, kad nodod tālāk ASV pārvadātāja skenēšanas (dažkārt līdz `Delivered`); tikai līnija caur DHL Vācijā un līnija uz Meksiku, kuru DHL un J&T Express skenēšanas tas kopē, kā arī Zviedrijas līnija, kas min Early Bird, pasaka, kas piegādā. Jautā pārdevējam par pārvadātāju un tā numuru.

### Ar ko sazināties par pazudušu vai kavētu Huaya Express sūtījumu?

Sazinies ar veikalu vai platformu, kurā pirki: Huaya pretenziju noteikumi ir rakstīti sūtītājiem, un `hyytgz.com` norāda tikai Ķīnas mobilos numurus (`18039073131`, `19927659392`, `15659593733`), QQ Mail adresi (`2065332407@qq.com`) un sūdzību formu, visu ķīniešu valodā, bez lapas saņēmējiem.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (sākumlapa)](http://hyytgz.com/) – uzņēmuma nosaukums un logotips, apkalpotie veikali, galvenie pakalpojumi, saites 物流跟踪 (izsekošana ķīniešu un angļu valodā, 17TRACK), tālruņa līnija, uzņēmuma e-pasts, Baijuņas adrese
- [Huaya Express: 欧洲双清包税小包 (Eiropas un AK līnijas)](http://hyytgz.com/ywfw.php?id=21) – AK līnijas ar ASV tekstu, kas beidzas ar USPS; pretenziju noteikumi sūtītājiem
- [Huaya Express: 澳大利亚专线小包 (Austrālijas līnija)](http://hyytgz.com/ywfw.php?id=27) – Austrālijas līnija ar lidojumu uz ASV priekš USPS; pretenziju noteikumi sūtītājiem
- [Huaya Express: 投诉建议 (sūdzības un ieteikumi)](http://hyytgz.com/message.php) – formas lauki
- [Huaya Express: 关于我们 (par mums)](http://hyytgz.com/about.php) – bez satura
- [Huaya Express: 服务网点 (filiāles)](http://hyytgz.com/outlets.php) – bez satura
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – uzņēmuma angļu nosaukums, izsekošanas adrese un saites, HYYT forma, skenēšanu teksti un nozīmes (ASV pārvadātāja līdz `Delivered`, piegādājošā pārvadātāja rinda pirms pieņemšanas punkta), Pekinas laiks (vietējais laiks kopētajām DHL skenēšanām un ASV pārvadātāja skenēšanām ASV pilsētā, Mehiko laiks kopētajām J&T Express skenēšanām), rindas ar datumu pēc pārbaudes, atbilde nezināmam numuram, meklēšana pēc atsauces, piegādājošais pārvadātājs nav nosaukts, ko rāda Peek
:::
