---
title: Shouwu izsekošana: SWECN…YQ numuri, statusi un piegāde
description: Sekojiet Shouwu International (守务国际) sūtījumam no Ķīnas: kā izskatās SWECN…YQ numurs, ko nozīmē statusi un kurš piegādā sūtījumu.
slug: shouwu-sutijuma-sekosana
published: 2026-11-29
updated: 2026-11-29
---

Shouwu International (守务国际, arī SWE) ir Šanhajas loģistikas uzņēmums, kas sūta tiešsaistes pārdevēju Ķīnā pakas uz Eiropu un Amerikas Savienotajām Valstīm, kur tās piegādā vietējais pasts vai kurjers. Ja veikals nosūtīja jūsu pasūtījumu ar Shouwu, numurs sākas ar SWECN un beidzas ar YQ: ielīmējiet to lodziņā augstāk vai Shouwu izsekošanā vietnē [admin.shshouwu.com](https://admin.shshouwu.com/track.html). Numuru veikals sniedz kopā ar jūsu pasūtījuma nosūtīšanas datiem.

## Shouwu izsekošanas numurs: kā tas izskatās

Shouwu pavadzīmes sastāv no SWECN, divpadsmit cipariem un YQ — kopā 19 rakstzīmēm. Ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `SWECN482910573649YQ` | SWECN, divpadsmit cipari un YQ: Shouwu pavadzīme. |
| `SWECN48291057364YQ` | Tikai vienpadsmit cipari: neatbilst Shouwu formātam. Pārbaudiet, vai netrūkst cipara. |
| `JSEAA4829105736YQ` | Arī beidzas ar YQ, bet sākas ar JSE: [JS Express](carrier:js-express) numurs. |

Arī citi Ķīnas ekspeditori beidz savas pavadzīmes ar YQ, ar saviem sākuma burtiem un, Peek katalogā, pārsvarā desmit cipariem. SWECN un divpadsmit cipari raksturo Shouwu. Atstarpes, defises un mazie burti Peek neietekmē.

**Kur to atrast.** Ja tā nav veikala nosūtīšanas e-pastā vai jūsu pasūtījuma lapā, skatiet [kā atrast savu izsekošanas numuru](guide:find-tracking-number).

**Tā vietā varat saņemt kurjera numuru.** Shouwu ļauj pārdevējam izvēlēties, kuru numuru nodot tālāk: paša Shouwu numuru, kas seko sūtījumam no sākuma līdz beigām, vai tā kurjera numuru, kurš piegādā jūsu valstī. Tāpēc Shouwu sūtījums var nonākt pie jums ar [Royal Mail](carrier:royal-mail), Yodel vai [Evri](carrier:evri) numuru Apvienotajā Karalistē, vai ar [USPS](carrier:usps) numuru ASV. Ielīmējiet to tik un tā: Peek seko vairāk nekā 5500 pārvadātājiem.

**Izsekošanas saite.** Shouwu poga „Copy Link“ dod saiti uz tā izsekošanu ar `?q=` un numuru. Tā atver attiecīgo sūtījumu, un Peek varat ielīmēt visu saiti. Shouwu izsekošana pieņem līdz 40 numuriem vienlaikus, pa vienam rindā.

## Shouwu izsekošanas statusu skaidrojums

Shouwu izsekošana ir angļu valodā zem ķīniešu virsraksta. Tā parāda katram sūtījumam statusu un galamērķa valsti, un tad katra skenējuma laiku un tekstu, bet ne vietu.

| Shouwu statuss | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Not Found` | Shouwu zem šī numura vēl nekā nav: „We seem can't identify the number.“ | „Waiting for Shouwu International“ |
| `Preparing` | Shouwu to skaidro kā sūtījumu, kas nodots tā noliktavā Ķīnā vai tur tiek svērts un aizzīmogots. Var parādīties pirms pirmā skenējuma. | „Label created“, tad „Received by carrier“ pēc partnera savākšanas vai noliktavas skenējuma |
| `In Transit` | Viss no nodošanas pārvadātājam līdz muitai un ceļam jūsu valstī. | „In transit“ vai jaunākā skenējuma posms, piemēram, „At customs“; „Label created“, kamēr ir tikai pasūtījuma dati un `Carrier received the shipment` |
| `Undelivered` | Piegādes mēģinājums neizdevās. | „Delivery attempted“, vai „Ready for pickup“ vai „Returned to sender“, ja to saka jaunākais skenējums |
| `Delivered` | Piegādāts adresātam. | „Delivered“ |

Shouwu savus statusus sauc par „auto-judged by the system“ un „only for information reference use“. Skenējumi pasaka vairāk:

| Shouwu saka | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | Pārdevējs ir pieteicis sūtījumu. Shouwu tā vēl nav. | „Label created“ |
| `Carrier received the shipment` | Shouwu to ieraksta divas stundas pēc pasūtījuma datiem, dienas pirms pirmā noliktavas skenējuma: sūtījums vēl nav neviena rokās. | „Label created“ |
| `Picked up by Shipping Partner` | Shouwu piegādes partneris ir savācis sūtījumu no pārdevēja: pirmais skenējums pēc pasūtījuma datiem. | „Received by carrier“ |
| `Arrival processing center` | Shouwu noliktava Ķīnā ir pieņēmusi sūtījumu. | „Received by carrier“ |
| `Package processing completed` | Noliktava ir pabeigusi apstrādi pirms lidojuma. | „Received by carrier“ |
| `Shipment started the customs clearance process at origin` | Sākusies eksporta muitošana Ķīnā — ikdienišķs solis pirms lidojuma. Muita sūtījumu neaiztur. | „In transit“ |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Nosūtīts no pārkraušanas noliktavas uz lidostu, kur notiek Ķīnas eksporta muitošana: tā nav jūsu valsts muita. | „In transit“ |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | Ķīna ir ļāvusi to eksportēt; nekas nav aizturēts. | „In transit“ |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | Izlidošanas lidostā pēc eksporta muitošanas, tiek iekrauts reisā. | „In transit“ |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | Šanhajas lidostā, tad izlidojis no Ķīnas. | „In transit“ |
| `The ship has already set sail` | Jūras līnijā: kuģis ir atstājis Ķīnu pēc eksporta muitošanas un pirms ārvalstu ostas sasniegšanas. | „In transit“ |
| `Arrived at airport of Destination`, `Shipment arrived in the destination country` | Nolaidies jūsu valstī. | „In transit“ |
| `NOA received` | Aģents jūsu valstī ir saņēmis lidsabiedrības paziņojumu par ierašanos; tālāk seko muita. | „In transit“ |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Jūsu valsts muita to muito. | „At customs“ |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination`, `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Jūsu valsts muita to ir izlaidusi cauri. | „In transit“ |
| `Scheduled For Delivery` | Shouwu rinda pēc importa muitošanas, dienas pirms kurjera depo un maršruta: piegāde ir plānota, nevis uzsākta. | „In transit“ |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | Nodots kurjeram, kas piegādā jūsu valstī, nevis piegādāts jums („deliverey“ ir Shouwu rakstība). | „In transit“ |
| `Your consignment has been picked up` | Kurjers to ir paņēmis no Shouwu depo ārvalstīs pēc muitas: tā nav savākšana no pārdevēja (tā ir `Picked up by Shipping Partner` sākumā) un ne jūsu saņemšana. | „In transit“ |
| `Picked up` | ASV FedEx ir paņēmis sūtījumu no Shouwu depo pēc importa muitošanas (rindā norādīta pilsēta un pasta indekss). Tā nav savākšana no pārdevēja (`Picked up by Shipping Partner`) un ne jūsu saņemšana. | „In transit“ |
| `Arrived at FedEx location`, `Departed FedEx location` | Paša FedEx skenējumi tā centros ASV pēc sūtījuma paņemšanas no Shouwu depo. | „In transit“ |
| `The shipment has been processed in the destination parcel center` | DHL to ir sašķirojis paku centrā, kas apkalpo jūsu adresi, pirms piegādes maršruta. | „In transit“ |
| `Mis routed` | Kurjers, kas piegādā Vācijā, nosūtīja sūtījumu uz nepareizu centru un pārsūta to tālāk: aizkavēšanās, nevis apstāšanās. Piegādes maršruts joprojām var notikt tajā pašā dienā. | „In transit“ |
| `Out for delivery` | Vietējā kurjera piegādes maršrutā. | „Out for delivery“ |
| `Abnormal delivery` | Maršruts nespēja piegādāt. Kurjera iemesls seko kā atsevišķs skenējums stūra iekavās, piemēram, `<Incorrect address.>`. | „Delivery attempted“ |
| `The recipient is unknown` | DHL maršruts Vācijā adresē neatrada šādu saņēmēju; sūtījums dodas atpakaļ. | „Delivery attempted“ |
| `Shipment will be returned to origin-Bad address` | DHL sūta sūtījumu atpakaļ, jo nevarēja atrast adresi: tas ir atpakaļceļā, vēl ne pie nosūtītāja. Jautājiet pārdevējam. | „Needs attention“ |
| `Delivered by post man`, `This parcel has been delivered` | Vietējais pasts vai kurjers to ir piegādājis. | „Delivered“, tiklīdz Shouwu statuss rāda `Delivered` |
| `Shipment sent directly from parcel center to business customer` | DHL to piegādāja no sava paku centra tieši uz uzņēmuma adresi. Ja DHL sūtījumu bija nosūtījis atpakaļ, tā pati rinda nozīmē, ka atgriešana sasniegusi nosūtītāju. | „Delivered“, vai „Returned to sender“ pēc atgriešanas |

Kad Itālijā piegādā iMile, Shouwu vēsture pārraida iMile rindas ar centru 【】 iekavās (jūsu gadījumā var būt cits centrs nekā Milan center vai ROM 10):

| Shouwu saka | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `【Milan center】Received.` | iMile centrs ir saņēmis sūtījumu. | „In transit“ |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | Nosūtīts uz iMile piegādes staciju, tad tur ieradies. | „In transit“ |
| `【ROM 10】Shipment out for delivery.` | iMile piegādes maršrutā. | „Out for delivery“ |
| `<User not at home>`, `【ROM 10】 Back To DS.` | Vadītājs nesastapa jūs mājās, un sūtījums ir atpakaļ piegādes stacijā. | „Delivery attempted“ |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | Pēc diviem neveiksmīgiem maršrutiem stacija to sūta atpakaļ uz iMile centru. | „In transit“ |
| `Back to Sender for reason: wrong recipient address or address related problem` | Pēc neveiksmīgajiem maršrutiem iMile sūta sūtījumu atpakaļ, šeit adreses dēļ (aiz kola var būt cits iemesls): tas ir atpakaļceļā, vēl ne pie nosūtītāja. Jautājiet pārdevējam. | „Needs attention“ |
| `【Milan Transit Center】Order Closed.` | iMile slēdz piegādes pasūtījumu bez piegādes; jautājiet pārdevējam. | „Needs attention“ |

**Kad piegādā DPD.** Līnijā, kurā piegādā [DPD](carrier:dpd-de), Shouwu vēsture turpinās ar DPD formulējumiem, katrs beidzas ar punktu: `In transit.`, tad `At parcel delivery centre.` — DPD piegādes depo pirms maršruta un atkal pēc neveiksmīga mēģinājuma („In transit“) — un `Out for delivery.` („Out for delivery“). `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` ir maršruts, kas neizdevās nepareizas adreses dēļ: sūtījums atgriežas DPD depo, nevis pie nosūtītāja („Delivery attempted“).

**Rindas ķīniešu valodā.** Daži sūtījumi saņem arī rindas, ko Shouwu raksta ķīniešu valodā un ko Peek rāda tā, kā uzrakstīts. `货物电子信息已经收到` (saņemti preču elektroniskie dati) nāk ar pasūtījuma datiem: „Label created“. Tad visas „In transit“: `申报过港中` pēc partijas koda (partija deklarēta ceļam uz Honkongu), `已到港，安排航班中` (izlidošanas ostā, gaida reisu), `预计23号的航班` (rezervētais reiss, šeit 23. datumam; ar `二程` priekšā otrajam posmam), `航班已飞` un `二程航班已飞` (reiss vai otrā posma reiss ir izlidojis) un `已落地` (nolaidies). `已落地，清关提货中` (nolaidies, tiek muitots un paņemts no lidsabiedrības) ir „At customs“; `清关完成` (atmuitots) un `已交仓扫描` (ieskenēts piegādājošā kurjera depo) atkal ir „In transit“.

**Laiki nobīdīti par stundām.** Shouwu sistēma reģistrē katra skenējuma vietējo laiku tā, it kā tas būtu Pekinas laiks — arī skenējumiem ārzemēs — un tās izsekošana to rāda jūsu laika joslā. Tādēļ skenējums Apvienotajā Karalistē vai ASV izskatās par stundām par agru, bet lidojums par stundām īsāks. Vadīties vajag pēc rindu secības. Peek nosaka katra skenējuma pulksteni pēc tā vietas vai posma, kurā sūtījums atradās, un rāda tos jūsu ierīces laika joslā; vietnē peektracker.com un iPhone un Android lietotnēs vēsture noslēdzas ar „Times are in your time zone:“ un tās nosaukumu.

## Kurš piegādā Shouwu sūtījumus

Shouwu norāda, ka sadarbojas tieši ar USPS, Royal Mail, La Poste, DHL, DPD un Hermes. Tā līniju lapas ķīniešu valodā nosauc kurjerus pa valstīm:

- **Apvienotā Karaliste.** AK līnijas aptver visu Apvienoto Karalisti. Pēdējās jūdzes kurjeri ir Royal Mail, Yodel un Evri (tur rakstīts ERVI); līnija precēm ar baterijām iet galvenokārt ar Royal Mail.
- **Amerikas Savienotās Valstis.** ASV līnijas aptver visu valsti, piegādā galvenokārt USPS; vēsturēs, ko lasījis Peek, tur piegādā arī [FedEx](carrier:fedex).
- **Eiropas Savienība.** Shouwu ir arī līnijas uz Vāciju, ko atkarībā no līnijas piegādā galvenokārt [DHL](carrier:dhl), [Hermes](carrier:hermes-de) vai [DPD](carrier:dpd-de), Franciju (galvenokārt [Colissimo](carrier:la-poste)), Nīderlandi (galvenokārt DHL), Zviedriju (galvenokārt [Early Bird](carrier:early-bird)) un Itāliju (ekonomiskā līnija 10 līdz 12 darba dienas, piegādā UniUni un [Poste Italiane](carrier:poste-italiane); vēsturēs, ko lasījis Peek, tur ar iepriekš minētajām rindām piegādā arī [iMile](carrier:imile)). Arī šeit pārdevējs var nodot kurjera numuru.
- **Īrija, Kanāda un Austrālija.** Shouwu tām nenorāda līniju un nenosauc kurjeru. Jautājiet pārdevējam, kurš piegādā.

Shouwu izsekošana nedod kurjera nosaukumu vai numuru, izņemot to, ko var minēt kāda skenējuma teksts.

**Neveiksmīgas piegādes.** Mēģinājumi, paziņojumi un saņemšanas punkti seko kurjera noteikumiem. Zem `Undelivered` Shouwu izsekošana liek nekavējoties sazināties ar pārvadātāju jaunai piegādei vai saņemt sūtījumu pirms pārvadātāja termiņa, citādi „might be returned to the sender“. Shouwu AK un ASV līniju noteikumi ķīniešu valodā paredz, ka nepiegādājams sūtījums netiek sūtīts atpakaļ uz Ķīnu un pēc noklusējuma tiek iznīcināts. Jebkurā gadījumā ātri reaģējiet uz paziņojumu. Skatiet [neveiksmīga piegāde](guide:missed-delivery) un [neizņemti sūtījumi](guide:uncollected-parcel).

## Shouwu sūtījums nepienāk vai izsekošana ir iestrēgusi

**`Not Found`.** Shouwu min četrus iemeslus: tas vēl nav pieņēmis sūtījumu, vēl nav to noskenējis, numurs ir nepareizs vai sūtījums nosūtīts tik sen, ka tā izsekošana zudusi. Tas norāda, ka apstrāde parasti aizņem dažas dienas. Peek rāda „Waiting for Shouwu International“ un turpina pārbaudīt. Ja divas dienas vēlāk Shouwu joprojām nepazīst numuru un nekas cits uz to nav atbildējis, Peek parāda „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Pārbaudiet numuru rakstzīmi pa rakstzīmei; ja pēc dažām dienām nekā nav, jautājiet pārdevējam.

**Iestrēdzis pie `Preparing`, `Shipment information received` vai `Carrier received the shipment`.** Shouwu vēl nav sūtījuma vai tas vēl nav izsūtīts no noliktavas. Jautājiet pārdevējam, kad tas tika nodots.

**Iestrēdzis muitā.** Pēc `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` vai `已落地，清关提货中` tas gaida jūsu valsts muitu. ES līnijās precēm, kas pirktas tiešsaistē ārpus ES, tagad piemēro €3 muitu par preces veidu sūtījumos līdz €150 vērtībai (kopš 2026. gada 1. jūlija) un ES €2 apstrādes maksu par preces veidu jebkurai vērtībai (kopš 2026. gada 1. novembra); Shouwu līniju lapas nenorāda, kurš tās maksā. Ja jums prasa importa maksājumus, skatiet [muitā aizturēti sūtījumi](guide:customs).

**Nekā pēc `Delivery to local courier`.** Sūtījums ir pie kurjera, bet Shouwu izsekošana nedod kurjera numuru. Palūdziet pārdevējam kurjera numuru un ielīmējiet to Peek. Vairāk sadaļās [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating) un [sūtījuma no Ķīnas izsekošana](guide:tracking-from-china).

**Piegādāts, bet nekas neatnāca.** Shouwu līniju noteikumi paredz, ka tad, ja kurjera vietne rāda piegādi, kas nekad nepienāca, Shouwu palīdz to izmeklēt, bet nemaksā neko. Tāpēc vispirms jautājiet kurjeram, tad pārdevējam. ASV USPS pieņem Missing Mail meklēšanu no nosūtītāja vai saņēmēja sākot no 7 dienām pēc nosūtīšanas. Skatiet [piegādāts, bet nav saņemts](guide:delivered-not-received).

**Pazudis vai bojāts.** Shouwu klients ir pārdevējs, un saskaņā ar Shouwu līniju noteikumiem tam jāiesniedz pretenzija 30 dienu laikā no brīža, kad Shouwu izsūtīja sūtījumu. Par sūtījumu bez piegādes skenējuma pēc tam, kad to pieņēmusi Shouwu noliktava, Shouwu maksā deklarēto vērtību plus piegādes maksu, ne vairāk kā 200 juaņas par sūtījumu, un neko par bojājumiem pārvadājuma laikā. Tāpēc lūdziet veikalam vai tirdzniecības vietnei naudas atmaksu vai jaunu sūtījumu un negaidiet. Skatiet [pazuduši sūtījumi](guide:lost-parcel).

## Shouwu kontakttālrunis un klientu serviss

Kā nolasīts 2026. gada 30. oktobrī, Shouwu tīmekļa vietne www.sedel.com ir ķīniešu valodā un paredzēta pārdevējiem, kuri piesaka sūtījumus. Tajā norādīti mobilo tālruņu numuri Šanhajas galvenajam birojam un piecām filiālēm, QQ čata saite un WeChat kodi. Nav e-pasta adreses, saziņas veidlapas, saziņas angļu valodā un nekā saņēmējiem. Izsekošana nesniedz nekādus kontaktus.

Par savu pasūtījumu jautājiet pārdevējam: tas pieteica sūtījumu Shouwu un iesniedz pretenzijas. Par pašu piegādi jautājiet kurjeram savā valstī.

## Izsekojiet Shouwu sūtījumu ar Peek

[Peek](/) atpazīst Shouwu numuru pēc tā formas: SWECN, divpadsmit cipari un YQ, ko neizmanto neviens cits pārvadātājs tā katalogā, un ar to pārbauda Shouwu izsekošanu. Nav nepieciešams konts, pasta indekss vai tālruņa numurs.

Peek ņem sūtījuma posmu no Shouwu statusa, kā tabulās augstāk, un parāda galamērķa valsti un katru skenējumu ar tā vietu, ko Shouwu lapa izlaiž. Vieta, kas satur ciparu, piemēram, pasta indekss, tiek atmesta. Shouwu nedod piegādes prognozi, tāpēc Peek nerāda paredzamo piegādes datumu.

Bez nosaukta kurjera Peek nerāda rindu „Delivery with“ un nenodod sūtījumu kurjeram, pat ja vēsture pārraida iMile rindas. Ja jums ir kurjera numurs, pievienojiet to Peek kā atsevišķu sūtījumu.

Kamēr sūtījums jums ir atvērts vai tā piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz ik pēc 10 minūtēm un no plkst. 6:00 pēc vietējā laika dienā, kad sūtījums dodas piegādē — līdz ik pēc 2 minūtēm, kamēr atbild paša Shouwu izsekošana; citādi reizi stundā. Caur izsekošanas dienestiem pārbaude notiek reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz ik pēc 15 minūtēm piegādes dienā ar to pašu nosacījumu. Pēc divām dienām bez jaunumiem (12 stundām, kamēr sūtījums vēl rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par katru skenējumu, tikai svarīgiem soļiem (piegādi, saņemšanu, muitu, neveiksmīgiem mēģinājumiem un atgriešanām) vai „Delivery only“. Tas nevar jūsu vietā sazināties ar Shouwu vai pārdevēju.

## Jautājumi par Shouwu izsekošanu

### Kas ir Shouwu International (守务国际)?

Loģistikas uzņēmums Šanhajā, 上海守务国际物流有限公司, kas sūta pakas pārrobežu tiešsaistes pārdevējiem. Tas norāda, ka sācis 2018. gadā kā gaisa kravu ekspeditors un 2019. gadā pārgājis uz e-komercijas līnijām uz Eiropu un ASV.

### Kur varu izsekot Shouwu sūtījumu?

Lodziņā augstāk vai Shouwu angļu valodas izsekošanā vietnē admin.shshouwu.com. Izmantojiet pilno SWECN…YQ numuru.

### Kurš piegādā Shouwu sūtījumus Apvienotajā Karalistē un ASV?

Vietējais pasts vai kurjers: Shouwu līniju lapas nosauc Royal Mail, Yodel un Evri Apvienotajā Karalistē un galvenokārt USPS ASV. Īrijai, Kanādai un Austrālijai tas nenosauc nevienu, tāpēc jautājiet pārdevējam.

### Cik ilgu laiku Shouwu aizņem piegāde?

Tas atkarīgs no pārdevēja izvēlētās līnijas. Shouwu orientējošie termiņi ir 5 līdz 8 darba dienas AK standarta līnijā, 10 līdz 12 AK ekonomiskajā, 6 līdz 8 ASV standarta un 8 līdz 12 ASV ekonomiskajā līnijā. ES tie ir 4 līdz 7 darba dienas uz Vāciju un Franciju, 4 līdz 8 uz Nīderlandi un Zviedriju un 10 līdz 12 uz Itāliju.

### Ar ko sazināties par pazudušu Shouwu sūtījumu?

Ar pārdevēju, no kura pasūtījāt: tas pieteica sūtījumu Shouwu un var iesniegt pretenziju 30 dienu laikā no nosūtīšanas. Shouwu nepublicē kontaktus saņēmējiem.

:::sources
- [Shouwu International: 守务国际包裹追踪 (sūtījumu izsekošana)](https://admin.shshouwu.com/track.html) – izsekošana angļu valodā, 40 numuri, statusi un to skaidrojumi, skenējumi bez vietām, „Copy Link“, „Not Found“
- [Shouwu International: 首页 (sākumlapa)](http://www.sedel.com/) – kontaktu saraksts, QQ čats, uzņēmuma nosaukums
- [Shouwu International: 关于我们 (par mums)](http://www.sedel.com/about-us.html) – 2018 un 2019, tiešie partneri
- [Shouwu International: 主营线路 (galvenās līnijas)](http://www.sedel.com/main-route.html) – līnijas pa valstīm
- [Shouwu International: 英国标快 (UK standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=2) – Royal Mail, Yodel, ERVI, numura izvēle, 5 līdz 8 darba dienas, bez atgriešanas uz Ķīnu, pretenzijas
- [Shouwu International: 英国经济 (UK economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=3) – 10 līdz 12 darba dienas
- [Shouwu International: 英国带电 (UK, baterijas)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=4) – galvenokārt Royal Mail
- [Shouwu International: 美国标快 (US standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=1) – galvenokārt USPS, 6 līdz 8 darba dienas, bez atgriešanas uz Ķīnu, pretenzijas
- [Shouwu International: 美国经济 (US economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=21) – 8 līdz 12 darba dienas
- [Shouwu International: 德国标快 (Vācija standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – galvenokārt DHL, numura izvēle, 4 līdz 7 darba dienas, pretenzijas
- [Shouwu International: 德国经济 (Vācija economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – galvenokārt Hermes, 4 līdz 7 darba dienas
- [Shouwu International: 德国带电 (Vācija, baterijas)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – galvenokārt DPD, 4 līdz 7 darba dienas
- [Shouwu International: 法国标快 (Francija standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=20) – galvenokārt Colissimo, 4 līdz 7 darba dienas
- [Shouwu International: 荷兰标快 (Nīderlande standard express)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=28) – galvenokārt DHL, 4 līdz 8 darba dienas
- [Shouwu International: 瑞典经济 (Zviedrija economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=29) – galvenokārt EarlyBird, 4 līdz 8 darba dienas
- [Shouwu International: 意大利经济 (Itālija economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=27) – UniUni un Poste Italiane, numura izvēle, 10 līdz 12 darba dienas
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 muita no 2026. gada 1. jūlija, €2 apstrādes maksa no 2026. gada 1. novembra
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – nosūtītāji vai saņēmēji, no 7 dienām
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numura forma, izsekošana un saite, statusi, skenējumu formulējumi un posmi (eksporta un galamērķa muitošanas, lidostas iekraušanas un nodošanas rindas nolasītas kopš 9. novembra, partnera savākšana no pārdevēja, FedEx paņemšana no ASV depo un kuģa atiešana no Ķīnas kopš 14. novembra, paša FedEx skenējumi un DHL piegāde uzņēmumam kopš 15. novembra), Itālijā pārraidītās iMile rindas (arī atgriešana nosūtītājam), DPD rindas, pulksteņi, vietas, ko rāda Peek
:::
