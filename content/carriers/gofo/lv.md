---
title: GOFO Express izsekošana: statusi, foto un atbalsts
description: Izsekojiet GOFO Express sūtījumu ASV: kā izskatās izsekošanas numurs, ko nozīmē statusi, neveiksmīgas piegādes, piegādes foto un atbalsta kontakti.
slug: gofo-express-sutijuma-sekosana
published: 2026-11-29
updated: 2026-11-29
---

GOFO Express ir ASV paku pārvadātājs: tas savāc sūtījumus no nosūtītāja noliktavas un caur saviem mezgliem nogādā tos piegādes stacijā, kas apkalpo jūsu apgabalu. Ielīmējiet numuru lodziņā augstāk, lai izsekotu savējo; arī pašas GOFO vietnē ir izsekotājs. Numuru saņemat no veikala, kas nosūtīja pasūtījumu, parasti tā nosūtīšanas e-pastā vai pasūtījuma lapā. Tur tā nav? Skatiet [kā atrast izsekošanas numuru](guide:find-tracking-number).

## GOFO izsekošanas numurs: kā tas izskatās

GOFO ASV numuriem ir četras formas. Tie, kurus Peek sasaista ar GOFO, ar izdomātiem cipariem:

| Forma (izdomāta) | Kas tas ir |
| --- | --- |
| `GFUS12345678901234` | GFUS un 14 cipari: GOFO ASV pavadzīmes numurs. Burtu O, kas ierakstīts tieši aiz GFUS, Peek nolasa kā nulli |
| `GF1234567890123` | GF un 13 cipari: vecāka sērija, ko GOFO joprojām izseko |
| `CR123456789012` | CR un 12 cipari: vēl viena vecāka sērija |
| `MGP1234567890123` | MGP un 13 cipari: izsekošanas numurs, kas dažiem sūtījumiem ir līdzās to GFUS pavadzīmei |

Dažiem sūtījumiem ir gan GFUS pavadzīmes numurs, gan CR izsekošanas numurs, vai MGP izsekošanas numurs (MGP un 13 cipari), un jebkurš no tiem atrod to pašu paku. DHgate pakām, ko GOFO piegādā [DHLink](carrier:dhlink) vārdā, izsekošanas numurs ir paša DHLink numurs, `FC` un 13 cipari, un GOFO izsekotājs atrod paku arī pēc tā.

**Līdzīgi numuri.** GOFO pārvalda tīklus arī citās valstīs, katram ir savi numuri: `GFCA` numurs ar 14 cipariem pieder [GOFO Canada](carrier:gofo-ca), `GFFR` un `CIFR` numuri pieder [GOFO France](carrier:gofo-fr), `GFIT` un `CIIT` numuri pieder [GOFO Italy](carrier:gofo-it), `GFES` un `CIES` numuri pieder GOFO Spain, bet `GFNL` un `CINL` numuri pieder GOFO Netherlands. Peek tos uzreiz atpazīst un izseko attiecīgās valsts tīklā. `YT` numurs pieder [YunExpress](carrier:yunexpress), pat ja galīgo piegādi veic GOFO: GOFO ASV izsekotājs pieņem to pašu numuru, un YunExpress izsekošana rāda arī GOFO skenējumus.

## GOFO izsekošanas statusu skaidrojums

GOFO skenējumi ir angļu valodā. Šie ir tie, ar kuriem paka var saskarties, aptuveni secībā; ne katra paka iziet visus:

| GOFO statuss | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Shipping Label Created` | Nosūtītājs ir izveidojis etiķeti. GOFO vēl nav pakas. | „Label created“ |
| `Pick Up Start` | GOFO ir devies savākt paku no nosūtītāja; tā vēl nav pie GOFO. | „Label created“ |
| `Pickup Exception, GOFO has not Received the Package from the Warehouse yet.` | GOFO vēl nav saņēmis paku no nosūtītāja noliktavas. | „Label created“ |
| `Pick Up Success` | GOFO ir paņēmis paku no nosūtītāja. | „Received by carrier“ |
| `Arrived at GOFO Regional Origin Hub` | Paka nonākusi pirmajā GOFO mezglā. | „Received by carrier“ |
| `Arrived at Sorting Center` | Nonākusi šķirošanas centrā pirms reģionālā mezgla. | „In transit“ |
| `Arrived at GOFO Regional Hub` | Nonākusi mezglā ceļā pie jums. | „In transit“ |
| `Processing at GOFO Facility` | Tiek šķirota GOFO objektā. | „In transit“ |
| `Departed GOFO Regional Hub` | Izbraukusi no tā mezgla. | „In transit“ |
| `Loaded on Vehicle` | Iekrauta transportlīdzeklī nākamajam posmam. | „In transit“ |
| `In Transit to Next Facility` | Ceļā starp GOFO objektiem. | „In transit“ |
| `Arrived at GOFO Delivery Station` | Vietējā stacijā, kas apkalpo jūsu apgabalu. GOFO norāda, ka piegāde parasti seko 1–2 kalendāro dienu laikā. | „In transit“ |
| `Departed GOFO Delivery Station` | Izbraukusi no stacijas. | „In transit“ |
| `Out for Delivery` | Šodien pie šofera. | „Out for delivery“ |
| `Delivered` | Šoferis paku piegādājis. | „Delivered“ |
| `Delivery Exception, Business Closed` | Šoferis nevarēja piegādāt, jo uzņēmums bija slēgts. | „Delivery attempted“ |
| `Incorrect/Insufficient Address, Additional Details Required for Delivery.` | Adrese ir nepareiza vai nepilnīga, reizēm atzīmēta dienu pēc neveiksmīgas piegādes: paka gaida, līdz kāds pievieno trūkstošos datus. | „Needs attention“ |
| `Label Cancelled` | Etiķete ir atcelta: ar šo numuru neviena paka nenāk. | „Needs attention“ |

GOFO piegādes skenējums pēc komata var pievienot detaļu, un tā izsekošanas lapa rāda arī paredzamo piegādes datumu.

## GOFO piegāde: fotoattēli un neveiksmīgas piegādes

**Piegādes fotoattēli.** Kad ievadāt pasūtījumā izmantoto saņēmēja vārdu, GOFO izsekošanas lapa rāda piegādes apliecinājumu, vairumā gadījumu ar fotoattēlu, kur paka atstāta. Peek fotoattēlus izlaiž.

**Neveiksmīga piegāde.** `Delivery Exception` nozīmē, ka šoferis mēģināja piegādāt, bet nevarēja. Iemesls seko pēc komata un atšķiras; `Business Closed` ir viens no tiem. Peek tad rāda paku kā „Delivery attempted“ un citē GOFO rindu sadaļā „What GOFO Express says“. GOFO norāda, ka parasti mēģina vēlreiz 24 stundu laikā. Adreses problēma, piemēram, trūkstošs dzīvokļa numurs, ko GOFO izsekošana var rādīt kā `Incorrect/Insufficient Address…` (skatiet tabulu augstāk), var nosūtīt paku atpakaļ uz vietējo noliktavu: paziņojiet veikalam, kas to nosūtīja. Pašiem izņemt paku no GOFO nevar.

## GOFO paka kavējas, nav saņemta vai nav pasūtīta

**Nekustas.** Ja redzams tikai `Shipping Label Created`, `Pick Up Start` vai `Pickup Exception…`, GOFO vēl nav pakas: pajautājiet veikalam, vai tas ir izsūtījis. Pēc vienas šādas dienas Peek paziņo, ka nosūtītājs paku vēl nav nodevis. Ja pirms pakas nonākšanas piegādē paiet četras dienas bez jauna skenējuma, Peek rāda piezīmi ar saiti „Get help from GOFO Express“ uz GOFO klientu apkalpošanas lapu. Vairāk par [izsekošanu, kas neatjauninās](guide:tracking-not-updating).

**Jūsu tiesības, ja pasūtījums kavējas.** Saskaņā ar FTC noteikumu Mail, Internet, or Telephone Order Merchandise Rule pārdevējam jānosūta prece norādītajā termiņā vai 30 dienu laikā pēc pasūtījuma, ja termiņš nav norādīts. Ja nosūtīšana kavējas, pārdevējam jums jāpaziņo un jāļauj izvēlēties: piekrist kavējumam vai atcelt pasūtījumu ar pilnu naudas atmaksu. Ja tas neizsūta, jums pienākas pilna naudas atmaksa, ne tikai dāvanu karte vai veikala kredīts. FTC pirmais solis: sazinieties ar pārdevēju.

**Piegādāts, bet nav saņemts.** Pārbaudiet piegādes fotoattēlu GOFO izsekošanas lapā, apskatieties ap pastkasti un pajautājiet kaimiņiem vai ēkas konsjeržam. Pēc tam ziņojiet GOFO, pastāstiet veikalam un skatiet [piegādāts, bet nav saņemts](guide:delivered-not-received). Ja pasūtījumu tā arī nesaņēmāt un uzņēmums neatgriež maksu, FTC iesaka apstrīdēt darījumu pie kartes izdevēja. Kredītkartei pretenzija jāiesniedz rakstiski 60 dienu laikā pēc pirmā konta izraksta ar šo maksu nosūtīšanas jums.

**Paka, ko jums nosūtīja, bet jūs nepasūtījāt.** Saskaņā ar ASV likumiem jums nav jāmaksā par preci, ko neesat pasūtījis, un tā nav jāsūta atpakaļ: FTC norāda, ka drīkstat to paturēt kā bezmaksas dāvanu.

**Pazudis.** Sazinieties ar veikalu: GOFO norāda, ka nosūtītājs var jūsu vietā atvērt pieprasījumu GOFO. Lūdziet veikalam arī naudas atmaksu vai jaunu sūtījumu; vairāk sadaļā [pazudis sūtījums](guide:lost-parcel).

**Atgriezts.** GOFO atgriež paku, kas bojāta pārvadāšanas laikā, vai ar nepareizu vai nepilnīgu adresi, vai adresi, ko nevar apkalpot, piemēram, militāru adresi. Kad tā jau ir atpakaļceļā, to vairs nevar apturēt: lūdziet veikalam jaunu sūtījumu. Vairāk sadaļā [atgriezts nosūtītājam](guide:returned-to-sender).

## GOFO Express klientu apkalpošana

Par visu, kas attiecas uz pašu pasūtījumu, sāciet ar veikalu, kas to nosūtīja. Par piegādi GOFO klientu apkalpošanas lapa — tā pati, ko atver Peek saite „Get help from GOFO Express“ — 2026. gada 4. novembrī norādīja šādus kontaktus (laiki ir pēc ASV Austrumu laika, Eastern):

- **Tālrunis, saņēmēju līnija:** +1 (949) 688-6032, no 9:00 līdz 21:00 no pirmdienas līdz piektdienai, no 11:00 līdz 19:00 sestdienās un svētdienās.
- **WhatsApp:** +1 (787) 469-5811, no 9:00 līdz 21:00 no pirmdienas līdz piektdienai, no 11:00 līdz 20:00 sestdienās un svētdienās.
- **E-pasts:** cs@mail.gofo.com, vai pieprasījuma veidlapa un čats tajā pašā lapā. Veidlapā prasa pavadzīmes numuru, tāpēc turiet savu GOFO numuru pa rokai.

## GOFO Express sūtījumu izsekošana ar Peek

[Peek](/) uzreiz nosauc GOFO Express pēc `GFUS` numura („Detected carrier“). Pēc `GF`, `CR` vai `MGP` numura tas pajautā GOFO, vai paka ir pie tā, un nosauc GOFO Express, kad tā ir. Atstarpes numurā nav svarīgas. Kamēr GOFO numuru nezina, Peek turpina pārbaudīt; sūtījums, kas ierakstīts zem GOFO Express (`GFUS` numurs vai sūtījums, kuram izvēlējāties GOFO), tikmēr rāda „Waiting for GOFO Express“. Ja GOFO arī pēc divām dienām nezina šāda sūtījuma numuru un nekas cits par to nav atbildējis, Peek par to informē un piebilst, ka sūtījums no ārvalstīm var parādīties tikai pēc vairākām dienām. Peek kontā numurs pēc tam tiek atkārtoti pārbaudīts tikai 3 un 7 dienas pēc pievienošanas, bet pēc 14 dienām vairs ne, ja vien sūtījumu neatsvaidzina vai neatver tā saiti. AliExpress / Cainiao daļu AliExpress sūtījumu izseko ar GOFO `GFUS` numuru: kad GOFO divas dienas rāda tikai etiķeti, Peek pajautā arī Cainiao par ceļu pirms GOFO. Varat arī izvēlēties GOFO Express ar pogu „Change“ vai ielīmēt GOFO ASV izsekošanas saiti ar `searchID=` un numuru tajā.

Kamēr turat paku atvērtu vai tās piegādes dienā ar ieslēgtiem paziņojumiem, Peek nolasa GOFO ASV izsekošanu līdz ik pēc 30 minūtēm, arī tad, kad paka ir piegādē; citādi — reizi stundā. Pēc neveiksmīgas pārbaudes tas gaida stundu, un manuāla atsvaidzināšana gaida tikpat ilgi. Pēc divām dienām bez jaunumiem (12 stundām, kamēr paka vēl rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas rāda statusu, katru skenējumu ar GOFO norādīto pilsētu un štatu, šīs vietas kartē, precīzu katra skenējuma laiku, piegādes laiku un galamērķi. Peek no katra skenējuma noņem rindu ar GOFO atbalsta kontaktiem un katru skenējumu rāda tā, kā to raksta GOFO, arī piegādi ar detaļu aiz komata. Peek rāda GOFO paredzamo piegādes dienu, līdz paka ir piegādē, piegādāta vai atgriezta, un izlaiž piegādes fotoattēlus, koordinātas un svaru, tāpēc fotoattēliem atveriet GOFO lapu. Peek var paziņot par katru skenējumu, tikai svarīgiem soļiem vai tikai piegādes dienā. Tas nevar jūsu vietā sazināties ar GOFO vai veikalu.

## Jautājumi par GOFO izsekošanu

### Vai GOFO Express ir uzticams?

Jā. GOFO Express ir ASV paku pārvadātājs ar savu izsekošanu, kas seko sūtījumiem no nosūtītāja noliktavas caur GOFO mezgliem līdz tā piegādes stacijām. GOFO norāda, ka tā ASV tīkls aptver vairāk nekā 12 000 pasta indeksu (ZIP codes), sasniedzot 75 % iedzīvotāju. GOFO pārvalda tīklus arī Kanādā, Francijā, Itālijā, Spānijā un Nīderlandē, katru ar saviem numuriem.

### Ko GOFO nozīmē Shipping Label Created?

Nosūtītājs ir izveidojis sūtīšanas etiķeti, un GOFO vēl nav pakas. Tad seko `Pick Up Start`, kad GOFO dodas to savākt, un `Pick Up Success`, kad paka jau ir pie tā.

### Kāpēc mans GOFO izsekošanas numurs nedarbojas?

Pārbaudiet, vai tas ir ASV GOFO numurs: GFUS, GF, CR vai MGP. `GFCA`, `GFFR`, `GFIT`, `GFES` un `GFNL` numuri pieder GOFO tīkliem citās valstīs, bet `YT` numuri — YunExpress. DHgate paku, ko piegādā GOFO, GOFO izsekotājā var meklēt arī ar DHLink `FC` numuru. Ja veikals numuru jums tikko iedeva, GOFO to vēl var nezināt: Peek turpina pārbaudīt. Ja GOFO to nezina arī pēc divām dienām un paka ir ierakstīta zem GOFO Express, Peek lūdz to pārbaudīt, izvēlēties citu pārvadātāju vai dzēst sūtījumu. Ja rāda `Label Cancelled`, ar šo numuru nekas nenāk, tāpēc lūdziet veikalam pareizo numuru.

### Kāpēc manam AliExpress pasūtījumam ir GOFO numurs?

Cainiao, kas izseko AliExpress pasūtījumus, daļu no tiem seko ar GOFO GFUS numuru, kad GOFO tos piegādā ASV. Pēc GFUS numura Peek jautā GOFO, bet kamēr GOFO rāda tikai etiķeti — arī Cainiao. Vairāk sadaļā [AliExpress pasūtījumi](guide:aliexpress-orders).

:::sources
- [GOFO: Customer Service](https://www.gofo.com/us/customer-service) – tālrunis, WhatsApp, e-pasts un darba laiks, veidlapa un čats, bez pašizņemšanas; BUJ: piegādes apliecinājums, atkārtota piegāde, adreses problēmas, 1–2 dienas no stacijas, nosūtītāja pieprasījums, atgriešana
- [GOFO: Home](https://www.gofo.com/us/) – vairāk nekā 12 000 pasta indeksu (ZIP codes), 75 % iedzīvotāju
- [FTC: What To Do if You're Billed for Things You Never Got, or You Get Unordered Products](https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products) – nosūtīšanas termiņi, kavējumi un atmaksas, karšu strīdi, nepasūtītas preces
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – GOFO numuru formas un tā tīkli citās valstīs, GFUS, CR un MGP numuri, DHLink FC numuri, YunExpress numuri, GOFO izsekotājs un palīdzības lapa, skenējumu teksti, to nozīme un ko par katru rāda Peek, ko rāda GOFO lapa un ko nolasa Peek, Cainiao
:::
