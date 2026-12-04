---
title: Cainiao izsekošana: numuri, statusi un kontakti
description: Izsekojiet Cainiao sūtījumu no AliExpress: kuri numuri pieder Cainiao, ko nozīmē katrs statuss, kur gaida neizņemts sūtījums un kam jautāt.
slug: cainiao-sutijuma-izsekosana
published: 2026-10-11
updated: 2026-11-17
---

Cainiao ir Alibaba loģistikas grupa: tā nosūta uz ārzemēm tādu platformu kā AliExpress pārdevēju sūtījumus, un tās izsekošanas vietne [global.cainiao.com](https://global.cainiao.com/) seko tikai Cainiao un AliExpress sūtījumiem. Ievadiet numuru tur vai augšējā lodziņā. Vietnē AliExpress numurs atrodams sadaļā My Orders: atrodiet pasūtījumu un noklikšķiniet uz Tracking.

## Cainiao izsekošanas numurs: kā tas izskatās

Neviena Cainiao lapa nenorāda LP, CNG, DOFR vai CNFR formas. Tās vietne pieņem tikai burtus un ciparus, un tās pašas piemērs ir pasta sūtījuma numurs: divi burti, deviņi cipari, tad HK. Formas ar izdomātiem cipariem:

| Numurs | Kam pieder |
| --- | --- |
| `LP12345678901234` | LP un 14 cipari: visticamāk Cainiao, lai gan ne droši. |
| `CNG12345678900000` | CNG un 14 cipari: Cainiao. |
| `DOFR1234567890123HD` | DOFR vai CNFR, 13 cipari, tad HD: Cainiao. |
| `RR000000005CN` | [Pasta sūtījuma numurs](guide:tracking-number-formats): Cainiao vietne izseko šo formu, taču tā dara arī pasts, šeit [China Post](carrier:china-post). |
| `YT1234567890123456` | Nav Cainiao, bet [YunExpress](carrier:yunexpress). |

Cainiao izsekošana atbild arī uz citām formām, piemēram, AP un 14 cipariem. Neviena Cainiao lapa nesaka, kur numurs parādās ārpus AliExpress, un neviena nepiemin īsziņas saņēmējiem: skatiet [kā atrast savu izsekošanas numuru](guide:find-tracking-number). Ja vietne nerāda izsekošanu, Cainiao lūdz pārbaudīt, vai tas patiešām ir Cainiao vai AliExpress numurs.

## Cainiao izsekošanas statusi: ko tie nozīmē

Galvenās rindas secībā, kādā sūtījums tās sastop:

| Cainiao raksta | Ko tas nozīmē jums |
| --- | --- |
| `Shipment information received by warehouse electronically` | Pārdevēja noliktavai ir pasūtījuma dati. |
| `Warehouse packaging complete` | Pārdevēja noliktava ir iepakojusi pasūtījumu; nevienam pārvadātājam tā vēl nav. |
| `Received by logistics company` | Pirmais pārvadātāja skenējums. |
| `Export customs clearance complete` | Eksporta muitošana ir pabeigta; sūtījums ir ceļā. |
| `Departed from departure country/region` | Pamet nosūtīšanas valsti. |
| `Import customs clearance started` | Muitā jūsu valstī ([kas tur notiek](guide:customs)). |
| `Received by local delivery company` | Nodots pārvadātājam, kas to piegādās, nevis jums. |
| `Out for delivery` | Piegādē: pēdējais posms. |
| `Delivery attempt unsuccessful.Unable to deliver to mailbox` | Mēģinājums neizdevās; iemesls seko aiz pirmā teikuma. |
| `Arrived at pick-up point. Package available for collection.` | Gaida jūs saņemšanas punktā. |
| `Package delivered` | Piegādāts jums vai esat to saņēmis. |

`Carrier update` ir Cainiao paziņojums: sūtījums ir tranzītā. `Accepted for transportation by postal service` ir pasta partneris, kas pārņem sūtījumu pēc nodošanas, nevis pirmais skenējums; `Delivery Carrier Accepted` nozīmē, ka tas ir vietējam pārvadātājam. Saņemšanas punkta rindu paraksta saņemšanas punkts, nevis jūs; `Package delivered` seko, kad to saņemat. `Processing delay at sorting center` ir aizkavēšanās, nevis kļūme. `Delivery failed` noslēdz piegādi pēc tās mēģinājumiem. `Shipment cancelled` nozīmē, ka pārdevēja paņemšanas pasūtījums slēgts pirms jebkādas paņemšanas: sūtījums ir atcelts un netiks piegādāts, un Peek rāda „Needs attention“. Par vietējā pārvadātāja paša statusiem skatiet [ko nozīmē izsekošanas statusi](guide:tracking-statuses).

## Neveiksmīgs Cainiao piegādes mēģinājums, saņemšanas punkti un pakomāti

Cainiao saka, ka vietēji piegādā deviņās valstīs un reģionos, tās nenosaucot, bet citur nosauc Spāniju, Franciju un Poliju, kur tai ir savi pakomāti. Apvienotajai Karalistei, Īrijai un ASV neviena Cainiao lapa nenosauc vietējo pārvadātāju un nedod noteikumus par piegādes mēģinājumiem. Pēc nodošanas izsekošanas lapas poga „View Contact Information“ rāda vietējā pārvadātāja datus, kad Cainiao tie ir.

Cainiao `Tracking notice` saka, ka ekonomiskā piegāde „neietver izsekošanu pēc tam, kad paka ir nodota galamērķa valsts vai reģiona pārvadātājam.“ Par šī pārvadātāja nosaukumu jautājiet pārdevējam vai skatiet [kas parasti piegādā sūtījumus no Ķīnas](guide:tracking-from-china) jūsu valstī.

Cainiao `Undelivered` aptver neviena nebūšanu mājās, adresi, kuru kurjers nespēja atrast, vai piegādi, kas pārcelta vai atlikta pēc jūsu lūguma; tas iesaka lūgt pārvadātājam atkārtotu piegādi vai izņemt sūtījumu. `Awaiting Collection` un `First Notification to recipient` arī nozīmē, ka tas jūs gaida. Izņemiet to uzreiz, iesaka Cainiao, „citādi tas var tikt atgriezts sūtītājam.“

Spānijā, kur Cainiao ir savs tīkls un tā norāda [Ecoscooting](carrier:ecoscooting) kontaktus kā savus, Ecoscooting BUJ saka, ka mēģina vēlreiz 3 darba dienu laikā pēc neveiksmīga mēģinājuma un glabā sūtījumus savos saņemšanas punktos vai pakomātos 14 dienas, nosūtot PIN e-pastā vai SMS.

## Cainiao izsekošana neatjaunojas vai sūtījums pazudis

**Vēl nav izsekošanas.** Cainiao BUJ saka, ka izsekošana parasti parādās 11 dienu laikā no nosūtīšanas; ja pēc 12 dienām nekas nav mainījies, varat sazināties ar pārdevēju. `Not Found` var nozīmēt arī nepareizu numuru vai to, ka pārvadātājs sūtījumu vēl nav ievadījis.

**Iestrēdzis pēc nonākšanas jūsu valstī.** Cainiao BUJ saka, ka galamērķa valsts parasti nav nosūtījusi atjauninājumus, un iesaka pajautāt vietējā pasta nodaļā. Nepareiza adrese vai tālruņa numurs arī var to aizturēt; muitā Cainiao saņēmējiem liek sazināties ar muitu. Par garām pauzēm skatiet [kāpēc izsekošana pārstāj atjaunoties](guide:tracking-not-updating).

**Ļoti kavējas vai pazudis.** Cainiao lūdz pagaidīt līdz vēlākajam solītajam piegādes datumam. Pēc tam AliExpress pasūtījumam dodieties uz Customer Service (sadaļā Help) vai Disputes&Reports vietnē AliExpress. Neviena Cainiao prasību veidlapa saņēmējiem netika atrasta: atmaksas notiek caur AliExpress vai pārdevēju.

**Piegādāts, bet sūtījuma nav.** Cainiao iesaka sazināties ar sūtītāju vai pārvadātāju. AliExpress sūtījumiem tā lapa var jautāt „Did you receive it?“ un dot saiti uz Help Center. Vairāk sadaļā [piegādāts, bet nav saņemts](guide:delivered-not-received).

**Atgriezts.** `Unclaimed` un `Storage term expired` nozīmē, ka neviens to laikus neizņēma, `Unsuccessful delivery` — neskaidru adresi vai tālruņa numuru. Jautājiet pārdevējam, kas notiek tālāk.

## Cainiao klientu apkalpošana un kontakttālrunis

Uz 2026. gada 9. oktobri Cainiao kontaktu lapā angļu valodā nav norādīts neviens tālruņa numurs. Tajā ir:

- **E-pasts**: cainiaoglobalcs@service.cainiao.com, kā „Customer Service“, nenorādot, kam tas paredzēts.
- **AliExpress pasūtījumi**: saite uz AliExpress klientu apkalpošanu, kuras Help Center piedāvā „Online Service“ ar atzīmi 24/7.

Ķīniešu vietnes numuri apkalpo Ķīnu un tirgotājus. Sāciet ar pārdevēju vai AliExpress, pēc tam ar izsekošanā norādīto pārvadātāju.

Spānijā Ecoscooting BUJ norāda +34 912 15 93 69, bezmaksas līniju +34 800 00 03 69 un customersupport@ecoscooting.com (darba dienās 9:00–18:00, brīvdienās 9:00–13:00); Cainiao España tirgotāju vietne norāda pirmo numuru, e-pastu un to pašu darba laiku. Portugālē Ecoscooting norāda +351 300 609 006.

## Izsekojiet Cainiao sūtījumu ar Peek

[Peek](/) šos sūtījumus rāda kā „AliExpress / Cainiao“. Tas uzreiz atpazīst DOFR, CNFR, CNG un AP numurus; LP numuriem un citām Cainiao atsaucēm, piemēram, CNUSUP, CNBR vai CNMEX, tas jautā Cainiao starp ticamākajiem pārvadātājiem. Atsevišķi ievadīti pasta sūtījumu numuri nonāk pie pasta, izņemot tos, kas beidzas ar TY, MI, XX vai GO, par kuriem tas jautā arī Cainiao. Citiem pasta sūtījumu numuriem ielīmējiet global.cainiao.com saiti ar `mailNoList=`, kas sasniedz Cainiao neatkarīgi no numura. Tas neatpazīst saites no track.cainiao.com vai AliExpress pasūtījumiem.

AliExpress reizēm dod jums paša piegādājošā pārvadātāja numuru, piemēram, SDA numuru sūtījumam uz Itāliju, kamēr sūtījums joprojām ir pie Cainiao. Daļai šo formu Peek jautā Cainiao līdzās šim pārvadātājam. Ja abi to pazīst, sūtījums paliek zem AliExpress / Cainiao, un piegādājošā pārvadātāja skenējumi pievienojas vēsturei, tiklīdz tas ziņo par sūtījumu.

Kamēr turat sūtījumu atvērtu vai tā piegādes dienā ar ieslēgtiem paziņojumiem, tas pārbauda līdz pat ik pēc 30 minūtēm, pat tad, kad sūtījums ir izbraucis piegādē (stundu pēc neveiksmīgas pārbaudes); citādi — reizi stundā. Manuāla atsvaidzināšana gaida tikpat ilgi. Tas atzīmē katru skenējumu kartē un var paziņot par katru skenējumu, tikai svarīgiem soļiem vai „Delivery only“. Kad piegādi pārņem cits pārvadātājs, Peek seko sūtījumu piegādājošā pārvadātāja tempam. Pēc divām dienām bez ziņām (12 stundām, kamēr sūtījums joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez ziņām pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas rāda statusu, vēsturi, skenējuma vietu kad Cainiao tādu norāda, paredzamo piegādi kā dienu diapazonu kad tas dots, piegādes laiku un vietējā pārvadātāja numuru kad Cainiao to publicē. Tas nevar sazināties ar Cainiao vai iesniegt prasību jūsu vietā.

## Jautājumi par Cainiao izsekošanu

### Kur ir mana Cainiao paka?

Jaunākā izsekošanas rinda rāda tās posmu, bet pilsētu tikai tad, kad skenējums tādu nosauc. Pēc `Received by local delivery company` tā ir pārvadātājam jūsu valstī; ja ekonomiskā izsekošana tur apstājas, jautājiet pārdevējam kuram.

### Vai Cainiao ir uzticams?

Cainiao ir Alibaba loģistikas grupa, dibināta 2013. gadā un bāzēta Handžou, Ķīnā. AliExpress novirza savus pircējus uz Cainiao izsekošanas vietni.

### Cik ilgi Cainiao piegādā?

Tas atkarīgs no piegādes veida. Cainiao solījumi pārdevējiem, nevis datums jūsu pasūtījumam: Premium aizņem 5 līdz 10 kalendārās dienas uz liela pieprasījuma valstīm, piemēram, Spāniju, Nīderlandi, Apvienoto Karalisti un Beļģiju; Standard 10 līdz 18 dienas uz galvenajām valstīm (ātrākais 7 pēc paņemšanas uz Apvienoto Karalisti, Franciju vai Vāciju); Economy 20 līdz 45.

### Cik ilgi Cainiao glabā pakas?

Cainiao nenorāda dienu skaitu un iesaka izņemt sūtījumu uzreiz. Spānijā Ecoscooting BUJ norāda 14 dienas tā saņemšanas punktos un pakomātos.

:::sources
- [Cainiao: Global Express Tracking](https://global.cainiao.com/) – tikai Cainiao un AliExpress, piemēra numurs
- [Cainiao: Guidance](https://global.cainiao.com/helpDoc.htm?slug=ofzig4) – burti un cipari
- [Cainiao: Logistics Status Explanation](https://global.cainiao.com/helpDoc.htm?slug=phdx0i) – statusi, saņemšanas termiņš
- [Cainiao: FAQ](https://global.cainiao.com/helpDoc.htm?slug=bp5fbp) – kavējumi, muita, atgriešanas, strīdi
- [Cainiao: tracking page language file](https://lang.alicdn.com/mcms/global-track/0.0.10/global-track.json) – ekonomiskās piegādes paziņojums, kontaktu poga
- [Cainiao: About Cainiao](https://www.cainiao.com/en/about-us-brief-introduction.html) – Alibaba, 2013, deviņas valstis
- [Cainiao: Overseas Local](https://www.cainiao.com/en/global-local-capabilities.html) – Spānija, Francija, Polija, pakomāti
- [Cainiao: Cross-border Express Delivery](https://www.cainiao.com/en/global-express.html) – piegādes laiki
- [Cainiao: Contact Cainiao](https://www.cainiao.com/en/about-us-contact-us.html) – e-pasts, AliExpress saite
- [Cainiao: 联系我们](https://www.cainiao.com/about-us-contact-us.html) – ķīniešu numuri
- [Cainiao España: Sobre Cainiao](https://es.cainiao.com/about-us.html) – savs tīkls Spānijā, kontakti
- [Ecoscooting: Delivery](https://ecoscooting.com/) – Spānijas un Portugāles līnijas, 3 dienas, 14 dienas
- [AliExpress: How to track my package?](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060063468&language=en) – My Orders, Online Service
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ko rāda Peek, `Shipment cancelled` slēgtam paņemšanas pasūtījumam
:::
