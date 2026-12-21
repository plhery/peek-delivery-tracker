---
title: JCEX sūtījuma izsekošana: JCZ numuri, statusi un piegāde
description: Sekojiet JCEX sūtījumam no Ķīnas: kā izskatās JCZ pavadzīmes numurs, ko nozīmē katrs statuss, kas piegādā jūsu valstī un pie kā vērsties.
slug: jcex-sutijuma-izsekosana
published: 2026-11-29
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) ir loģistikas uzņēmums Handžou, Ķīnā, kas nosūta tiešsaistes pārdevēju sūtījumus uz ārzemēm un pēdējam posmam nodod tos pārvadātājam jūsu valstī, piemēram, [USPS](carrier:usps) Amerikas Savienotajās Valstīs vai Colissimo Francijā. Sekojiet numuram JCEX izsekotājā, [track.jcex.com](https://track.jcex.com/), vai laukā augstāk. Veikals to norāda jūsu pasūtījuma nosūtīšanas datos.

## JCEX izsekošanas numurs: kā tas izskatās

JCEX nepublicē numura formātu. Tā pavadzīmju numuri sākas ar JCZ un beidzas ar DH vai IN. Ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 cipari un DH (vai IN, kā `JCZ1234567890IN`): JCEX pavadzīme. |
| `JCZ123456789DH` | Tikai 9 cipari: kļūdaini ievadīts numurs, nav JCEX forma. |

Mazie burti un atstarpes Peek sistēmā nav svarīgi. JCEX izsekotājs pieņem līdz 100 numuriem vienlaikus, atdalītiem ar komatiem.

**Kur to atrast.** Neviena JCEX lapa nesaka, kā numurs nonāk pie jums. Pārdevējs piesaka sūtījumu un dod numuru nosūtīšanas e-pastā vai pasūtījuma lapā. Ja nevarat to atrast, skatiet [kā atrast savu izsekošanas numuru](guide:find-tracking-number).

**Otrs numurs.** JCEX izsekotājs blakus pavadzīmei var parādīt otru numuru, `跟踪单号` (izsekošanas numurs), kad JCEX to aizpilda. Peek to nelasa: kad piegādi veic USPS vai Colissimo, to skenējumi tā vietā parādās JCEX vēsturē.

## JCEX izsekošanas statusu skaidrojums

JCEX izsekotājs ir tikai ķīniešu valodā, bet katras rindas teksts var būt angļu, ķīniešu vai abās valodās aiz UTC nobīdes, laika un vietas. Rindas, ko cilvēki redz, secībā, kādā sūtījums tās parasti iziet, ar to, ko rāda Peek, kamēr katra ir jaunākā:

| JCEX raksta | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Shipment order info received` | Pārdevējs nosūtīja pasūtījumu JCEX. JCEX sūtījuma vēl nav. | „Label created“ |
| `Arrive at the delivery point` | JCEX noliktava Ķīnā ir saņēmusi sūtījumu. Nevis jūsu vietējais piegādes punkts. | „In transit“ |
| `Item outbound in sorting center` | Izgāja no JCEX šķirošanas centra. | „In transit“ |
| `Departed from origin facility to airport` | Ceļā uz lidostu. | „In transit“ |
| `Flight dispatched（航班已飞）` | Lidojums ir izlidojis. | „In transit“ |
| `Flight arrived（航班已落地）` | Nolaidās galamērķa valstī. | „In transit“ |
| `Customs held（清关中）` | Importa muita. Ķīniešu daļa saka „tiek muitots“: ne vienmēr problēma. | „At customs“ |
| `Clearance processing complete（清关完成）` | Izgājis muitu. | „In transit“ |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Gaida kravas auto uz piegādājošo pārvadātāju. | „In transit“ |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Nodots piegādājošā pārvadātāja depo, nevis jums. | „In transit“ |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | Piegādājošajam pārvadātājam ir sūtījums. | „In transit“ |
| `out for delivery` | Piegādē. | „Out for delivery“ |
| `Delivered` | Piegādāts jums. | „Delivered“ |

`The order information has been sent` un `货物电子信息已经收到` nozīmē to pašu, ko pirmā rinda, `到达收货点(包裹已入库)` — ka JCEX savākšanas punkts reģistrēja sūtījumu. `under clearance` ir importa muita, bet `CUSTOMS CLEARANCE COMPLETE` — tās beigas. `InTransit_Arrival` un `InTransit_Departure` apzīmē centru Honkongā, bet `turck transferring（卡车运输中）` (JCEX rakstība) — sūtījumu kravas auto. Pēc nodošanas seko piegādājošā pārvadātāja paša rindas: USPS angļu valodā, piemēram, `Departed USPS Regional Facility`, `In Transit to Next Facility` un `ARRIVAL AT POST OFFICE` (visas „In transit“), Colissimo franču valodā. Colissimo rinda `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (vietējā piegādes centrā, tiek gatavots maršrutam) rādās kā „Out for delivery“, bet `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` kā „Delivery attempted“. `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` ir tikai piegādājošā pārvadātāja etiķete, pirms tas ir saņēmis sūtījumu: „Label created“.

Virs rindām JCEX izsekotājs katru sūtījumu iedala zem kopsavilkuma birkas, kas izskaidrota piezīmē: `收到信息` (gaida paņemšanu), `运输中` (ceļā), `到达待取` (gaida piegādes punktā), `派送途中` (piegādē), `投递失败` (neveiksmīgs piegādes mēģinājums), `可能异常` (iespējama problēma), `运输过久` (ilgi ceļā bez piegādes) vai `查询不到` (izsekošana nav atrasta).

Divas lietas mulsina cilvēkus. JCEX nodošanu piegādājošā pārvadātāja depo reģistrē kā piegādātu, tāpēc tā lapa var atzīmēt sūtījumu ar `已签收` (parakstīts), kamēr šim pārvadātājam tas vēl ir: lasiet jaunākās rindas. Un `Arrive at the delivery point` parādās sākumā, Ķīnā, nevis netālu no jums.

## Kas piegādā JCEX sūtījumus

JCEX jūsu valstī pats nepiegādā. Tā lapās teikts, ka mazos sūtījumus (līdz 2 kg, ar gaisa pastu) piegādā pasts, bet smagākus ekspressūtījumus — pasts vai komerckurjers. JCEX izsekotājā lasītajās vēsturēs USPS piegādāja Amerikas Savienotajās Valstīs, bet Colissimo, [La Poste](carrier:la-poste) paku dienests, — Francijā.

JCEX nepublicē noteikumus par piegādes mēģinājumiem, paziņojuma kartītēm, izņemšanas punktiem vai glabāšanas ilgumu: tie pieder piegādājošajam pārvadātājam, un tā rindas JCEX vēsturē pasaka, ko tas izdarīja. Vienā franču vēsturē Colissimo rakstīja, ka nevarēja piegādāt sūtījumu un nodos to piegādei atkal nākamajā dienā (izņemot svētdienas un svētku dienas). Peek nerāda tā pārvadātāja paša numuru, tāpēc palūdziet to pārdevējam, ja nepieciešams pārcelt piegādi.

## JCEX sūtījums nepienāk vai izsekošana iestrēgusi

**Kurš rīkojas.** JCEX klienti ir pārdevēji, kas ar to sūta. JCEX saņēmējiem nepublicē pretenziju ceļu, tāpēc par kavētu, pazudušu, bojātu vai atgrieztu sūtījumu sazinieties ar pārdevēju vai tirdzniecības vietni, kurā pirkāt.

**Vēl nav izsekošanas.** JCEX izsekotājs rāda `查询不到` bez rindām gan jaunai pavadzīmei, ko tas vēl nav noskenējis, gan nepazīstamam numuram; Peek tikmēr rāda „Waiting for JCEX“. Ja JCEX atbildē pavadzīme ir uzskaitīta, tas paliek līdz pirmajam skenējumam bez lūguma pārbaudīt numuru. Ja JCEX divas dienas vēlāk joprojām nepazīst numuru un nekas cits par to nav atbildējis, Peek par to informē un piebilst, ka sūtījums no ārvalstīm var parādīties tikai pēc vairākām dienām. Peek kontā numurs pēc tam tiek atkārtoti pārbaudīts tikai 3 un 7 dienas pēc pievienošanas, bet pēc 14 dienām vairs ne, ja vien sūtījumu neatsvaidzina vai neatver tā saiti. Jebkurā gadījumā, ja nekas nemainās, pārbaudiet numuru pie pārdevēja. Ja `Shipment order info received` dienu vēlāk joprojām ir vienīgā rinda, Peek norāda, ka pārdevējs vēl nav nodevis sūtījumu JCEX: jautājiet pārdevējam, kad tas notiks.

**Nav atjauninājumu.** JCEX nesaka, pēc cik ilga laika sūtījums skaitās `运输过久`. Ja nekas nekustas, jautājiet pārdevējam, kurš pasūtīja piegādi un var apvaicāties JCEX. Vairāk skatiet [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating) un [sūtījumu izsekošana no Ķīnas](guide:tracking-from-china); par muitas aizturējumiem vai importa maksām, kas ES tagad ietver apstrādes maksu 2 € par katru preces veidu (piemērojama kopš 2026. gada 1. novembra), skatiet [muitā aizturēti sūtījumi](guide:customs).

**Piegādāts, bet sūtījuma nav.** Pārbaudiet, vai piegādes rinda nāk no piegādājošā pārvadātāja, nevis JCEX nodošanas. Ja nāk, skatiet [piegādāts, bet nav saņemts](guide:delivered-not-received).

## JCEX kontakttālrunis un klientu atbalsts

Pēc 2026. gada 21. oktobra datiem JCEX norāda vienu kanālu kopumu, visus Ķīnā:

- **Tālruņa līnija**: 400-887-1083, Ķīnas apkalpošanas numurs, no 9:00 līdz 18:00 pēc Ķīnas laika, no pirmdienas līdz piektdienai. Slēgts brīvdienās un svētku dienās.
- **E-pasts**: cs@jcex.com.cn, ko vietnes kājene sauc par sūdzību adresi.
- **WeChat**: klientu atbalsta konts, norādīts vietnes kājenē ar to pašu darba laiku.
- **Galvenais birojs**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, Ķīna.

Kontaktu lapa uzskaita arī filiāles visā Ķīnā, kas apkalpo pārdevējus, bez kontaktiem saņēmējiem ārzemēs. Par pasūtījumu jautājiet pārdevējam; par galīgo piegādi — piegādājošajam pārvadātājam.

## Sekojiet JCEX sūtījumam ar Peek

[Peek](/) uzreiz atpazīst JCEX pēc `JCZ…DH` vai `JCZ…IN` numura, ko nedala neviens cits pārvadātājs tā katalogā. Var ielīmēt arī track.jcex.com saiti ar `?nums=` un numuru. Peek izseko tikai JCEX JCZ pavadzīmju numurus: pasūtījuma numuram palūdziet pārdevējam pavadzīmi.

Peek nolasa paša JCEX izsekošanu un rāda statusu, vēsturi ar katra skenējuma vietu kartē, piegādes laiku un galamērķa valsti. Tas rāda rindas angļu tekstu tur, kur JCEX tāds ir, un piegādājošā pārvadātāja rindas, kā tas tās uzrakstījis, izņemot precīzas atbilstības, piemēram, `Delivered`, kas parādās Peek paša vārdos. `Arrive at the delivery point` un nodošana depo skaitās ceļā, nevis gatavs saņemšanai vai piegādāts. Katra skenējuma laiks tiek nolasīts pēc pulksteņa, ko tam piešķir JCEX — Ķīnas vai jūsu valsts — un parādīts jūsu laika joslā. Rindas ar datumu pēc pieprasījuma un laika līnija, ko JCEX dažreiz ieraksta uz priekšu līdz nodošanai, nav skenējumi: Peek tās izlaiž no skenējumiem un rindu, ko JCEX atkārto, parāda vienreiz. Rinda, ko JCEX uzrakstījis uz priekšu, nekad neskaitās par skenējumu: tā nemaina statusu vai paredzamo datumu un nesūta paziņojumu. Vēsture tad sākas ar „JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ līdz sūtījums tiek piegādāts vai atgriezts, un „Show them“ parāda šīs rindas pelēkā krāsā, katru ar „Predicted for“ un tās dienu, kamēr tā nav pienākusi, vai „Written in advance for“, kad tā pagājusi. Ja kāda no šīm rindām ir piegāde, kuras laiks pienācis, un neviens skenējums nerāda, ka sūtījums piegādāts vai atgriezts, Peek zem statusa pievieno: „JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX.“

Tā kā JCEX nenosauc piegādājošo pārvadātāju un Peek nelasa otro numuru, Peek seko JCEX numuram līdz galam, nevis pārslēdzas uz USPS vai Colissimo, kuru skenējumi pienāk caur JCEX vēsturi. Tas nerāda paredzamo piegādes datumu, pakalpojumu vai piegādes pierādījumu priekš JCEX.

Kamēr turat sūtījumu atvērtu vai tā piegādes dienā ar ieslēgtiem paziņojumiem, tas pārbauda līdz pat ik pēc 10 minūtēm vai ik pēc 2 minūtēm no plkst. 6.00 pēc vietējā laika tajā dienā, kad sūtījums iziet piegādei, kamēr atbild paša JCEX izsekotājs (tikai caur izsekošanas servisiem — reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz pat ik pēc 15 minūtēm tajā dienā); citādi — reizi stundā. Tas var paziņot par katru skenējumu, tikai svarīgiem soļiem vai „Delivery only“. Pēc divām dienām bez jaunumiem (12 stundām, kamēr sūtījums joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Sazināties ar JCEX vai pārdevēju jūsu vietā tas nevar.

## Jautājumi par JCEX izsekošanu

### Vai JCEX ir uzticams?

Jā. JCEX ir zīmols uzņēmumam Jiacheng International Logistics, kas dibināts 2000. gadā Handžou, Ķīnā, un kurā kopš 2021. gada līdzdalība pieder Šanhajā kotētajam Huamao Logistics. Tas norāda, ka ir noteiktais loģistikas pakalpojumu sniedzējs tādām platformām kā Alibaba.com, Cainiao un DHgate.

### Ko JCEX sistēmā nozīmē „Arrive at the delivery point“?

Tas nozīmē, ka JCEX noliktava Ķīnā ir saņēmusi sūtījumu. Tas parādās vēstures sākumā, pirms lidojuma, un tam nav nekāda sakara ar piegādes punktu jūsu tuvumā.

### Kāpēc JCEX saka piegādāts, ja man nav mana sūtījuma?

JCEX nodošanu piegādājošā pārvadātāja depo reģistrē kā piegādātu: rinda `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` nozīmē, ka tas tagad ir vietējam pārvadātājam. Gaidiet tā pārvadātāja paša rindas, kas beidzas ar `Delivered`.

### Kas piegādā JCEX sūtījumus ASV?

JCEX izsekotājā lasītajās ASV vēsturēs piegādāja USPS. Tā rindas, piemēram, `ARRIVAL AT POST OFFICE` un `out for delivery`, parādās JCEX vēsturē.

### Cik ilgu laiku prasa piegāde ar JCEX?

Savā mazo sūtījumu līnijā JCEX pārdevējiem norāda 13 līdz 16 darba dienas uz Amerikas Savienotajām Valstīm, 8 līdz 11 uz Apvienoto Karalisti un 9 līdz 13 uz Eiropu. Vadīties vajadzētu pēc veikala aplēses jūsu pasūtījumam.

:::sources
- [JCEX: 全球轨迹查询平台 (izsekošana)](https://track.jcex.com/) – izsekošana tikai ķīniešu valodā, līdz 100 numuriem, kopsavilkuma birkas un piezīmes, skenējumu formulējumi, redzētie piegādājošie pārvadātāji, tukšs otrs numurs, nodošana reģistrēta kā piegādāta
- [JCEX: 联系我们 (kontakti)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – līnija, e-pasts, darba laiks, galvenais birojs, filiāles
- [JCEX: 佳成国际物流 (sākumlapa)](https://www.jcex.com/) – sūdzību e-pasts, WeChat klientu atbalsts, darba laiks, Huamao līdzdalība
- [JCEX: 佳成介绍 (par mums)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – dibināts 2000. gadā, pārrobežu e-komercijas pārdevēji, Huamao 2021
- [JCEX: Angļu vietne](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, apkalpotās platformas, sūdzību e-pasts
- [JCEX: 国际小包 (mazie sūtījumi)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – līdz 2 kg, ar gaisa pastu, piegādā pasts, piegādes laiki
- [JCEX: 国际快递与快运 (ekspress un kravas)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – piegādā pasts vai komerckurjeri
- [Eiropas Komisija: ES muitas reforma](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – Savienības apstrādes maksa 2 € kopš 2026. gada 1. novembra
- [Eiropas Komisija: Vadlīnijas par 3 EUR muitas nodokli un Savienības apstrādes maksu](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € par katru attālināti pārdotās preces veidu neatkarīgi no vērtības
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ko rāda Peek, numura forma, noliktavas un nodošanas rindas, skenējumu formulējumi, pārsūtītās USPS un Colissimo rindas, uz priekšu ierakstītās rindas
:::
