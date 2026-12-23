---
title: PostNL izsekošana: numuri, statusi un piegāde ārzemēs
description: PostNL izsekošana ārpus Nīderlandes: ko nozīmē NL un 3S numuri, ko rāda postnl.post statusi, kas piegādā Jūsu valstī un kam jautāt.
slug: postnl-sutijuma-sekosana
published: 2026-12-03
updated: 2026-12-24
---

PostNL ir Nīderlandes pasts. Tas sūta Nīderlandes veikalu pakas un vēstules uz ārzemēm, bet ar savas starptautiskās nodaļas Spring GDS starpniecību pārvadā pakas tiešsaistes pārdevējiem visā pasaulē. Abus var izsekot PostNL starptautiskajā vietnē [postnl.post](https://postnl.post/) vai augstāk esošajā lodziņā. Jūsu valstī sūtījumu piegādā vietējais pārvadātājs, bieži vien nacionālais pasts. Numurs ir veikala nosūtīšanas e-pastā vai Jūsu pasūtījuma lapā.

## PostNL izsekošanas numurs: kā tas izskatās

Saskaņā ar izstrādātāju dokumentāciju PostNL izmanto divu veidu svītrkodus. Ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `CW000000005NL` | Divi burti, 9 cipari, tad NL: PostNL starptautiskais pasta numurs. Sākums ar C ir paka uz valsti ārpus ES, piemēram, Apvienoto Karalisti, ASV, Kanādu vai Austrāliju. |
| `LA000000005NL` | L: sīkpaka vai vēstule ar izsekošanu. `LW` ir tas pats pakalpojums. |
| `RI000000005NL` | R: ierakstīta vēstule. `RF` ir tas pats pakalpojums. |
| `UL000000005NL` | U: neizsekojama sīkpaka. Nerēķinieties ar skenējumiem savā valstī. |
| `3SABCD000000000` | 3S, klientu kods no burtiem, tad cipari, kopā 15 rakstzīmes: PostNL pakas svītrkods. |
| `3SABCD0000000` | Tas pats svītrkods 13 rakstzīmju formā. PostNL to izmanto Parcel EU — savam paku pakalpojumam no Nīderlandes uz citām ES valstīm, piemēram, Īriju. |

Pēdējais no deviņiem cipariem NL numurā ir kontrolcipars, tāpēc viens nepareizs cipars parasti padara numuru nederīgu.

postnl.post pieņem līdz 150 numuriem vienlaikus. Vietne atbild uz NL numuriem un 15 rakstzīmju 3S svītrkodiem, bet 13 rakstzīmju kodus noraida ar ziņojumu „The shipment barcode was incorrect.“. Šādos gadījumos, piemēram, ar Parcel EU svītrkodu uz Īriju, palūdziet veikalam partnera numuru. Kad veikals pasūta Parcel EU etiķeti, PostNL piešķir tam ārvalstu partnera svītrkodu, kas piegādās paku, un šo svītrkodu var izsekot pie partnera. Kamēr paka atrodas Nīderlandē, tas vēl var mainīties.

## PostNL izsekošanas statusu skaidrojums

postnl.post rāda gaitas joslu `Pre-advised`, `Preparing`, `Departed`, `Transit`, `Arrived`, `Customs`, `Processing`, `Delivered`, bet zem tās — skenējumus angļu valodā. Lielākajā daļā skenējumu norādīta valsts, kurā tie notikuši. Rindas, kuras redzēsiet, aptuveni secībā:

| postnl.post rāda | Ko tas nozīmē Jums |
| --- | --- |
| `Pre-advised`, `Preparing` | Sūtītājs ir pieteicis sūtījumu un nosūtījis datus PostNL. PostNL vēl var nebūt saņēmis paku. |
| `Consignment received at the PostNL Acceptance Centre`, `The shipment is handed over in bulk final acceptance of the item to be confirmed` | PostNL ir pieņēmis sūtītāja kopējo kravu; Jūsu sūtījuma atsevišķais skenējums vēl var sekot. |
| `The item is received by PostNL` | PostNL ir noskenējis Jūsu sūtījumu. Tas var parādīties dienas pēc pieņemšanas centra ieraksta. |
| `Departed`, `Transit` | Ceļā starp valstīm, bieži ar lidmašīnu. |
| `Arrived` | Sasniedzis kādu valsti savā maršrutā, parasti Jūsu. |
| `Customs` | Muitā galamērķa valstī. |
| `The item has arrived at the domestic sorting centre`, `The item is at the local sorting centre` | Tiek šķirots valstī, kas norādīta pie skenējuma. |
| `The item is at the local delivery office` | Vietējā piegādes nodaļā, kas to piegādās. |
| `The item is out for delivery` | Ceļā pie Jums. |
| `Driver is en route to the pickup location` | Ceļā uz saņemšanas punktu, nevis līdz Jūsu durvīm. |
| `Pick-up point` | Gaida Jūs saņemšanas punktā. |
| `Unsuccesfull`, `Undelivered` | Piegādes mēģinājums neizdevās. Pareizrakstība ir paša PostNL. |
| `Undeliverable item, has been returned to shipper` | Tiek sūtīts atpakaļ sūtītājam. |
| `The item has been returned and arrived at PostNL` | Atgrieztais sūtījums ir nonācis PostNL. |
| `Delivered` | Piegādāts. |

`The shipment barcode was not found.` nozīmē, ka postnl.post vēl nekā nav ar šo numuru vai kāda rakstzīme ir nepareiza. „Destination: unknown“ rezultātu lapā nozīmē, ka neviens skenējums vēl nav norādījis galamērķi. Ja Peek norādāt 3S svītrkoda vai S10 numura (piemēram, NL numura) piegādes pasta indeksu, tas nolasa arī paša PostNL izsekošanas vietni, kuras rindas atšķiras: pakai, ko PostNL piegādā ārzemēs, — `Your parcel has crossed the border`, `Your parcel's at a sorting centre in the destination country`, `Your shipment is on its way to the recipient` (piegādē) un `We missed you; we’ll try again` (neizdevies piegādes mēģinājums).

## Kas piegādā PostNL pakas Jūsu valstī

PostNL vai Spring GDS nogādā paku līdz Jūsu valstij. Spring GDS norāda, ka „pārvalda starptautisko posmu, kamēr galīgo piegādi nodrošina vietējais partneris“, un ka pēc pakas nonākšanas Jūsu valstī „tā bieži tiek nodota Jūsu vietējam pasta dienestam (piem., USPS, Royal Mail, Correos)“.

- **Amerikas Savienotās Valstis**: [USPS](carrier:usps). Pieprasījums par sūtījumu no ārzemēm notiek caur sūtītāju, kurš vēršas savā pastā. Biznesa pakām uz kontinentālajām ASV un Puertoriko veikals paraksta papildvienošanos, kas ļauj PostNL nokārtot muitu un tā vārdā iepriekš samaksāt muitas nodokļus.
- **Apvienotā Karaliste**: [Royal Mail](carrier:royal-mail), viens no vietējiem pastiem, ko nosauc Spring GDS.
- **Īrija**: [An Post](carrier:an-post) pasta sūtījumiem. Parcel EU svītrkods tā vietā nonāk pie PostNL partnera Īrijā, kuru PostNL nenosauc.
- **Kanāda**: [Canada Post](carrier:canada-post). Ja tā rīks Track neko nerāda, Canada Post lūdz, lai sūtītājs uzsāk pārbaudi savas valsts pastā.
- **Austrālija**: [Australia Post](carrier:australia-post).

NL numurs atbilst Pasaules Pasta savienības (UPU) S10 standartam — numerācijai, ko pasta dienesti koplieto savstarpēji apmainītajiem sūtījumiem, tāpēc pēc pakas ierašanās varat to izmēģināt sava pasta vietnē. Neizsekojama `UL` sīkpaka tur var neko nerādīt.

Piegādes mēģinājumi, paziņojumi un glabāšanas ilgums atbilst Jūsu vietējā pārvadātāja noteikumiem; skatiet [neizdevusies piegāde](guide:missed-delivery) un [neizņemtas pakas](guide:uncollected-parcel). Muitas nodokļi un maksas aprakstītas sadaļā [pakas, kas aizturētas muitā](guide:customs).

## PostNL sūtījums neatjauninās, ir pazudis vai atgriezts

**Vēl nav skenējumu.** `Pre-advised` vai `Preparing` nozīmē, ka pārdevējs ir pieteicis sūtījumu, bet, iespējams, vēl nav to nodevis. Spring GDS iesaka pēc numura saņemšanas nogaidīt 24 līdz 48 stundas līdz pirmajam skenējumam.

**Iestrēdzis ceļā.** Pēc `Departed` vai `Transit` paka, kas ceļo ar lidmašīnu vai kuģi, nesaņem skenējumus līdz ierašanās brīdim, un muita bieži aiztur pakas uz vairākām dienām. Pēc tam izmēģiniet to pašu numuru savā nacionālajā pastā. Pēc četrām dienām bez jauna skenējuma statusā „Label created“, „Received by carrier“ vai „In transit“ Peek Jūsu sarakstā parāda pēdējā skenējuma dienu („No tracking update since Mon 12 Oct“), bet pakas lapā: „Parcels often go quiet on long flights, at customs or over a weekend.“, kopā ar saiti „Get help from PostNL“ uz PostNL klientu apkalpošanu. Pēc trim nedēļām bez skenējuma lapā tā vietā parādās: „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“ Vairāk sadaļā [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating). Paka, kurai ir tikai `Pre-advised` vai `Preparing`, nesaņem nevienu no abām piezīmēm: no nākamās dienas Peek raksta „The sender hasn’t handed it to PostNL yet.“

**Piegādāts, bet nav atrodams.** Spring GDS iesaka pārbaudīt pie kaimiņiem, drošās vietās, piemēram, uz lieveņa vai garāžā, kā arī reģistratūrā, ja tāda ir. Tas arī norāda, ka pārvadātāji reizēm atzīmē sūtījumu kā piegādātu līdz pat 24 stundām pirms tā faktiskās ierašanās. Pēc tam sazinieties ar pārdevēju. Skatiet [piegādāts, bet nav saņemts](guide:delivered-not-received).

**Pazudis vai bojāts.** Nekavējoties paziņojiet pārdevējam un nofotografējiet bojāto iepakojumu: pārdevējam fotoattēli ir vajadzīgi pretenzijas iesniegšanai Spring GDS. Skatiet [pazudusi paka](guide:lost-parcel).

**Atgriezts.** Lūdziet pārdevējam nosūtīt pasūtījumu vēlreiz vai atmaksāt naudu. Spring GDS kā biežus iemeslus min „Incorrect Address“ un „Unclaimed“ pēc glabāšanas termiņa beigām un uzsver, ka iesāktu atgriešanu nevar apturēt. Skatiet [atgriezts sūtītājam](guide:returned-to-sender).

## PostNL kontakti un klientu apkalpošana

Pēc 2026. gada 22. oktobra datiem:

- **postnl.post**: „Questions about your delivery outside The Netherlands? Please contact your webshop.“ Piegādēm Nīderlandes iekšienē vietne novirza uz PostNL klientu apkalpošanu.
- **Spring GDS**: datu privātuma un līgumu ar pārdevējiem dēļ nevar apspriest sūtījumus ar patērētājiem. Konts pieder pārdevējam, un tieši viņš uzsāk pārbaudes ar Spring GDS.
- **Jūsu vietējais pārvadātājs**: par neizdevušos piegādi vai jaunu piegādes datumu sazinieties tieši ar to; Spring GDS nevar noorganizēt vietējas atkārtotas piegādes.

Visos pārējos gadījumos ātrākais ceļš ir veikals vai platforma, kurā iepirkāties.

## Izsekojiet PostNL paku ar Peek

[Peek](/) uzreiz atpazīst NL numurus ar derīgu kontrolciparu un 3S svītrkodus ar četru burtu klientu kodu. 3S svītrkods ar trim burtiem nonāk pie [DHL eCommerce Netherlands](carrier:dhl-ecommerce-nl), lai gan arī paša PostNL vadlīnijās rādīti trīs burtu kodi. Ar īsāku klientu kodu Peek pēc formas nevar noteikt pārvadātāju (ar diviem burtiem tas pārbauda arī DHL eCommerce Netherlands): tik un tā ielīmējiet to — Peek seko vairāk nekā 5 500 pārvadātājiem. Pārbaudes laikā rādās „Checking tracking services…“; ja parādās nepareizs pārvadātājs, izvēlieties PostNL ar „Change“. Saites no postnl.post (`/track?barcodes=`) un mailingtechnology.com — Spring GDS izsekošanas rīka (`/tracking?tn=`) — tiek nolasītas kā PostNL. 3S svītrkodam vai S10 numuram veidlapa piedāvā arī neobligātu lauku „Delivery postcode“: „PostNL shows a parcel sent within the Netherlands only with the delivery postcode.“ Ar to — un valsti pasta indeksam ārpus Nīderlandes — Peek vispirms vaicā paša PostNL izsekošanas rīkam; bez tā tiek pārbaudīti citi avoti.

Peek lasa postnl.post, kā arī paša PostNL izsekošanu, ja ievadījāt pasta indeksu. Tas rāda statusu, vēsturi ar katra skenējuma valsti, piegādes laiku un galamērķa valsti. Skenējumu laiki tiek rādīti Jūsu ierīces laika joslā (vietnē peektracker.com un iPhone un Android lietotnēs vēsture beidzas ar „Times are in your time zone:“ un tās nosaukumu); valstīs ar vairākām laika joslām, piemēram, ASV, Kanādā un Austrālijā, Peek jāpieņem viena, tāpēc skenējums var atšķirties par dažām stundām. PostNL nenorāda sūtītāju. Paredzamo piegādes datumu vai laika logu norāda tikai paša PostNL izsekošana, ja ievadījāt pasta indeksu. NL numuram, tiklīdz PostNL nosauc galamērķi, Peek ar to pašu numuru pārbauda šīs valsts nacionālo pastu, piemēram, Royal Mail vai USPS, un pārslēdzas uz to, tiklīdz tas rāda jaunāku progresu. postnl.post uzskata 13 rakstzīmju 3S svītrkodus par nepareiziem, tāpēc tiem bez pasta indeksa Peek meklē paku caur [universāliem izsekošanas servisiem](guide:universal-tracker).

Kamēr sūtījums ir atvērts vai tā piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda PostNL līdz pat reizei 30 minūtēs, arī piegādes laikā; citādi, kā arī pēc divām dienām bez jaunumiem (12 stundām, kamēr paka vēl rāda „Label created“ vai „Received by carrier“), tas pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Manuāla atsvaidzināšana gaida tās pašas 30 minūtes. Kad piegādi pārņem cits pārvadātājs, Peek seko paku piegādājošā pārvadātāja ritmam. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Peek var Jums paziņot par katru skenējumu, svarīgiem soļiem vai tikai piegādes dienā. Tas nevar Jūsu vietā sazināties ar PostNL vai veikalu.

## Jautājumi par PostNL izsekošanu

### Kur ir mana PostNL paka?

Pēdējais skenējums norāda tās posmu un valsti, kurā tā atrodas. Tiklīdz skenējumā parādās Jūsu valsts, izmēģiniet to pašu numuru sava nacionālā pasta vietnē: tajā parasti ir detalizētāki vietējie skenējumi.

### Ko nozīmē „The shipment barcode was incorrect“?

postnl.post nepieņem šo svītrkodu. Parasti tas ir 13 rakstzīmju 3S svītrkods — PostNL Parcel EU formāts. Palūdziet veikalam piegādājošā partnera numuru un izsekojiet to pie partnera.

### Kas piegādā PostNL pakas ASV vai Apvienotajā Karalistē?

Parasti nacionālais pasts. Spring GDS, PostNL starptautiskā nodaļa, norāda, ka Jūsu valstī ienākoša paka bieži tiek nodota vietējam pasta dienestam, piemēram, USPS vai Royal Mail. Tiklīdz skenējumā parādās Jūsu valsts, izmēģiniet to pašu NL numuru šī pasta vietnē.

:::sources
- [PostNL: International Tracking](https://postnl.post/) – 150 numuri, gaitas josla, skenējumu formulējumi, atbildes „not found“ un „incorrect“, galamērķis, sazinieties ar savu interneta veikalu
- [PostNL Developer: Barcode guidelines](https://developer.postnl.nl/docs/#/http/api-v2/api-s-v2/send-track/barcode/guidelines) – 13 vai 15 rakstzīmju 3S svītrkodi, burtu klientu kods, S10 diapazons NL
- [PostNL Developer: Product codes International](https://developer.postnl.nl/docs/#/http/api-v2/reference-data/product-codes-international) – Parcel EU 13 rakstzīmju 3S un galamērķi, partnera svītrkods, Parcel Non-EU C un CW, LA/LW, RI/RF, UL, ASV papildvienošanās muitošanai un iepriekš samaksātiem muitas nodokļiem
- [Spring GDS: We are Spring GDS](https://www.spring-gds.com/about-us/) – PostNL grupas daļa, pārrobežu e-komercija
- [Spring GDS: Track and Trace](https://www.spring-gds.com/track/) – vietējais pasta dienests, vietējais partneris, numura formāts, pirmais skenējums, pauzes tranzītā un muitā, piegādāts, bet nav saņemts, pretenzijas, atgriešanas, atkārtotas piegādes, nav saziņas ar patērētājiem
- [Spring GDS: Contact us](https://www.spring-gds.com/contact-us/) – jautājumi par izsekošanu adresējami interneta veikalam
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – sūtītājs uzsāk pārbaudi savā pastā
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – sūtītājs ārpus ASV vēršas savā pastā
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – pasta dienestu kopīgā numerācija, kontrolcipars
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ko Peek lasa un rāda
:::
