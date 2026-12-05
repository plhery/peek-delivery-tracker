---
title: DHLink sūtījuma izsekošana: numuri, statusi, piegāde
description: Izsekojiet DHLink sūtījumu no DHgate pasūtījuma: kādus numurus DHLink pieņem, angļu statusu nozīme, kas piegādā jūsu valstī un kam jautāt.
slug: dhlink-sutijuma-izsekosana
published: 2026-10-22
updated: 2026-11-28
---

DHLink (驼飞侠) ir DHgate (敦煌网) pārrobežu loģistikas platforma. Dibināta 2014. gadā, tā nosūta DHgate pārdevēju un citu klientu pasūtījumus no Ķīnas vai no savām noliktavām ārzemēs un pēdējam posmam nodod tos pārvadātājam jūsu valstī. Izsekojiet numuru DHLink [izsekošanas lapā](https://www.dhlink.com/trackQuery?lang=en) vai augšējā lodziņā. Numuru ņemiet no sava DHgate pasūtījuma vai palūdziet to pārdevējam.

## DHLink izsekošanas numurs: kā tas izskatās

DHLink nepublicē numuru formātu. Tās izsekošanas sistēma vienlaikus pieņem līdz 40 numuriem un atpazīst to, ko sauc par Global Tracking No., Logistics Delivery No. un DHLink saņemšanas numuru (pickup number). Formas, kas redzamas uz DHLink sūtījumiem, ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `FC0000000000000` | FC un 13 cipari: paša DHLink numurs, „DHLink No.“ Dažās līnijās tas ir arī izsekošanas numurs. |
| `XZG000000000WL` | XZG, 9 cipari, WL: līnijas partnera numurs, kuru DHLink atrod kā izsekošanas numuru. |
| `YLUS0000000000` | YLUS un 10 cipari: ASV līnija, kuru piegādā GOFO. |
| `QH000000000000FS` | QH, 12 cipari, FS: vēl viena ASV līnija, kuru piegādā GOFO. |
| `EYT0000000000HZ` | EYT, 10 cipari, HZ: ASV līnija, kuru piegādā SwiftX. |
| `CYS00000000000` | CYS un 11 cipari: ASV līnija, kuru piegādā [UniUni](carrier:uniuni). |
| `JXCYI0000000000YQ` | JXC, YI, ZO, US vai ZI, 10 cipari, YQ: [Juxi Express](carrier:juxi-express) pavadzīmju forma, uz kuru DHLink izsekošanas sistēma arī atbild par daļu sūtījumu ASV līnijā. Peek katru JXC numuru atpazīst kā Juxi Express un jautā par to arī DHLink. |
| `RR000000005CN` | Divi burti, 9 cipari un CN: [China Post](carrier:china-post) numurs. Daļa DHLink sūtījumu ceļo ar China Post zem šāda numura. |
| `GFUS00000000000000` | Nav DHLink: [GOFO Express](carrier:gofo) numurs, dažu ASV līniju pēdējais posms. |

Rezultātā DHLink norāda „DHLink No.“ un „Tracking No.“, un, kad piegādā cits pārvadātājs, — „Last Leg No.“ šim pārvadātājam. Ja izsekošanas numurs atšķiras no DHLink numura, izmantojiet izsekošanas numuru: meklējot tikai pēc DHLink numura, šāds sūtījums var neparādīties. Bez `lang=en` adresē lapa atveras ķīniešu valodā.

## DHLink izsekošanas statusu skaidrojums

Rezultāts rāda statusu (`In transit`, `Delivered`), izcelsmes un galamērķa valsts kodus, līnijas kodu, progresa joslu ar `Original Leaving`, `Destination Arrived`, `Pending delivery` un `Delivered`, kā arī katru skenējumu ar tā laiku. Piegādāts sūtījums rāda arī „Signed for - Signed for time“. Rindas nāk no vairākām plūsmām, tāpēc viens un tas pats skenējums bieži parādās vairākas reizes. DHLink rindas angļu valodā secībā, kādā sūtījums tās iziet:

| DHLink raksta | Ko tas nozīmē jums |
| --- | --- |
| `Data Received; Data transferred and received by carrier` | Līnijā uz Dienvidaustrumeiropu: Pactic, platforma Ungārijā, caur kuru iet šī līnija, ir saņēmusi sūtījuma datus. Pirms DHLink noliktavas skenējuma Peek rāda „Label created“; kad rinda pēc lidojuma parādās vēlreiz, sūtījums paliek „In transit“. |
| `Arrive at the collection warehouse` | DHLink savākšanas noliktava Ķīnā ir saņēmusi sūtījumu. |
| `The collection warehouse has completed sorting` | Tas tur ir sašķirots. |
| `Package received & scanned at warehouse` | Reģistrēts DHLink noliktavā. |
| `Parcel handed over to carrier,waiting for transportation` | Savākšanas punktā tas ir saņemts un gaida transportēšanu. |
| `Package departed from the warehouse`, `The package has sent from the warehouse` | Tas ir izbraucis no noliktavas. |
| `Warehouse scanning bagging`, `Master airway bill number received`, `Leave the warehouse` | Dažās līnijās: līnijas noliktava Ķīnā ir salikusi sūtījumu maisā lidojumam, ir saņemts lidojuma galvenās gaisa pavadzīmes numurs un sūtījums ir izbraucis no noliktavas. Peek rāda „In transit“. |
| `Customs export clearance completed`, `Package handed over to airline` | Ķīnas eksporta muita to ir atbrīvojusi, un tad to pārņēma aviokompānija. |
| `Flight departure`, `The flight has taken off` | Izlidojis no Ķīnas. |
| `Shipment Departed From Original Country at …` | Tas pats: pametis Ķīnu. |
| `Departed from airport of origin` | Lidojums ir izlidojis no Ķīnas („In transit“ lietotnē Peek). |
| `The flight has arrived and the board is being dismantled` | Nolaidies; paletes tiek izjauktas. |
| `Dismantling the board` | Tas pats: palete tiek izjaukta ierašanās lidostā („In transit“ lietotnē Peek). |
| `Shipment has arriveved at destination Country at …` | Jūsu valstī. Pareizrakstības kļūda ir pašas DHLink. |
| `Arrived to … hub`, `Linehaul transit; Parcel has entered the linehaul network.` | Pēc lidojuma — partnera mezgls Eiropā, apzīmēts ar kodu daudzpunktes vietā, tad tā līnijpārvadājums tālāk. Līnijā uz Dienvidaustrumeiropu tās ir Pactic rindas no tā mezgla Ungārijā (kods HU). Peek rāda „In transit“. |
| `Customs clearance completed`, `Customs import clearance completed, awaiting pickup by local carrier` | Importa muita to ir atbrīvojusi; nākamais to paņems pārvadātājs jūsu valstī. |
| `UPS/USPS/Fedex` | Tuvojas nodošana ASV pārvadātājam. |
| `货物已交UPS/USPS/Fedex,The goods have been delivered to UPS/USPS/Fedex` | Nodots ASV pārvadātājam. Jums vēl nav piegādāts. |
| `Package picked up by last-mile carrier` | Pārvadātājs jūsu valstī to ir pārņēmis. |
| `Scheduled for Delivery` | Piegādē. |
| `Shipment has delivered at …` | Piegādāts. |

ASV līnijas pievieno mezglu skenējumus, piemēram, `Arrived at Origin Hub` un `Departed Destination Hub`; vienā no tām `Shipping Order Created.` ir līnijas pasūtījums stundu pirms tās noliktava saņem sūtījumu („Label created“ lietotnē Peek). Pēdējā posma pārvadātāja punkts pēc sūtījuma paņemšanas no DHLink noliktavas var ierakstīt `Parcel received by ABC01.`, ar savu kodu ABC01 vietā, bet dažas minūtes vēlāk `Parcel departed from Facility.`, abus kā „In transit“. Pēc nodošanas seko piegādātāja rindas, piemēram, GOFO `Arrived at GOFO Delivery Station` vai USPS `No Access to Delivery Location` (neveiksmīgs mēģinājums). UniUni rindas ir `Parcel received at UniUni sorting hub.`, `Parcel processed.` (tajā mezglā dažas minūtes pirms piegādes apļa) un `Parcel scanned and in transit.`, reizēm aiz mezgla pilsētas un štata — visas „In transit“ lietotnē Peek. China Post līnijās parādās arī China Post rindas, dažas tikai ķīniešu valodā: `中国邮政 已收取邮件` (China Post pieņēma sūtījumu), `送交出口海关` (iesniegts eksporta muitai), `已妥投` aiz valsts koda (piegādāts). Nezināmam numuram lapa rāda `There is no track for this waybill number`.

## Kas piegādā DHLink sūtījumus

DHLink vietne ir rakstīta pārdevējiem un nenosauc pēdējā posma partnerus pa valstīm. Tās izsekošanas sistēma parāda, kas piegādā. ASV līnijās viens skenējums norāda, ka sūtījums devies uz „UPS/USPS/Fedex“, nepasakot uz kuru; turpmākās rindas pieder šim pārvadātājam, piemēram, [USPS](carrier:usps). Dažas ASV līnijas beidzas pie [GOFO Express](carrier:gofo) vai SwiftX, kuru numurs redzams kā „Last Leg No.“ (paša GOFO izsekošana atrod tā piegādātos DHgate sūtījumus arī pēc to DHLink numura, FC un 13 cipariem); Šveicē šis numurs var piederēt [DPD Switzerland](carrier:dpd-ch). China Post pārvadātie sūtījumi līdz galam saglabā savu CN numuru: skatiet [China Post](carrier:china-post), kas tos piegādā jūsu valstī.

Kad zināt pārvadātāju un tā numuru, tā paša izsekošana sniedz vietējās detaļas, un piegādes mēģinājumiem, paziņojumiem un saņemšanai attiecas tā noteikumi: skatiet [nokavēta piegāde](guide:missed-delivery). Kopš 2026. gada 1. novembra ES iekasē 2 € apstrādes maksu par produkta veidu tiešsaistes pasūtījumiem no ārpuses; to maksā pārdevējs vai piegādes pārvadātājs, un tā var tikt pārcelta uz jums apmaksas brīdī vai pirms piegādes. Par muitu un citām maksām precēm no Ķīnas skatiet [muitā aizturēti sūtījumi](guide:customs).

## DHLink sūtījums neatjaunojas, pazudis vai atzīmēts kā piegādāts, bet sūtījuma nav

**Nav atrasts.** Pārbaudiet numuru savā DHgate pasūtījumā un izmēģiniet izsekošanas numuru DHLink numura vietā. Pēdējā posma numurs DHLink lapā neko neatrod: pārbaudiet to pie attiecīgā pārvadātāja. Ja ar „Change“ izvēlējāties DHLink numuram, kuru DHLink nepazīst, Peek rāda „Waiting for DHLink“ un turpina pārbaudīt. Ja DHLink arī pēc divām dienām numuru nepazīst un nekas cits par to nav atbildējis, Peek rāda „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“

**Iestrēdzis pēc lidojuma vai muitas.** Meklējiet „Last Leg No.“ un pārbaudiet to pie šī pārvadātāja, kura skenējumi var būt jaunāki par DHLink skenējumiem. Vairāk sadaļās [kāpēc izsekošana pārstāj atjaunoties](guide:tracking-not-updating) un [sūtījuma izsekošana no Ķīnas](guide:tracking-from-china).

**Piegādāts, bet sūtījuma nav, pazudis vai kavējas.** DHLink atmaksas un kompensācijas noteikumi problemātiskiem sūtījumiem ir rakstīti pārdevējiem: pārdevējs piesaka prasību DHLink, bet jūs kārtojat lietu ar pārdevēju vai DHgate. Tie izslēdz pircēja izraisīto: nokavētu piegādi, jo sūtījums netika izņemts vai parakstīts, vai neveiksmīgu muitošanu, jo pircējs laikus nepalīdzēja. Tāpēc izņemiet to, ātri atbildiet uz muitas pieprasījumiem un laikus paziņojiet pārdevējam: viņš var iesniegt prasību tikai 90 dienu laikā no sūtījuma pieteikšanas. Skatiet [piegādāts, bet nav saņemts](guide:delivered-not-received) un [pazuduši sūtījumi](guide:lost-parcel).

## DHLink kontakti un klientu apkalpošana

Uz 2026. gada 4. novembri DHLink kontaktu lapā norādīta viena klientu apkalpošanas adrese dhlinkservice@dhlink.com un platformas pieprasījuma veidlapa. Vietnē ir arī čata asistents „AI 小飞“. Kontaktu lapa ir ķīniešu valodā un nenorāda tālruņa numuru. Par savu pasūtījumu vispirms sazinieties ar pārdevēju caur DHgate; par piegādes problēmu jūsu valstī — ar piegādātāju.

## Izsekojiet DHLink sūtījumu ar Peek

[Peek](/) uzreiz atpazīst 10 ciparu `YLUS` numuru kā DHLink. Tā FC, XZG, QH, EYT un CYS numuri pēc formas vien ir tikai vājas atbilstības: ielīmējiet tos tik un tā — Peek seko vairāk nekā 5 500 pārvadātājiem. Tas rāda „Checking tracking services…“ un pēc tam „DHLink has this parcel.“, kad DHLink pazīst numuru; pretējā gadījumā izvēlieties DHLink ar „Change“. Peek uzreiz atpazīst `JXC` numuru (JXC, divi burti, 10 cipari un `YQ`) kā [Juxi Express](carrier:juxi-express), un, tā kā DHLink izsekošanas sistēma atbild daļai `JXCYI`, `JXCZO`, `JXCUS` un `JXCZI` sūtījumu, Peek pēc pievienošanas jautā arī DHLink par katru `JXC` numuru: kad DHLink pazīst numuru, Peek seko tam zem DHLink; citādi seko tam kā Juxi Express. China Post numurs (divi burti, 9 cipari, CN) nonāk pie China Post.

Peek lasa DHLink izsekošanas sistēmu. Tas rāda statusu, vēsturi ar katra skenējuma vietu un galamērķa valsti, un katru skenējumu uzrāda vienreiz. Skenējumi Ķīnā tiek lasīti Pekinas laikā, USPS skenējumi — attiecīgā ASV štata laikā, bet Pactic rindas līnijā caur Ungāriju — Budapeštas laikā; pārējie saglabā DHLink norādīto laiku. DHLink nenorāda piegādes laiku, svaru vai pakalpojuma nosaukumu, un Peek izlaiž pasta indeksus un pasūtījuma atsauces. Tā vienīgā piegādes prognoze ir pārsūtīts USPS skenējums „Out for Delivery, Expected Delivery …“, lasīts tā ASV štata laikā: kamēr šis skenējums ir jaunākais, Peek rāda tās dienas laika logu, ja skenējums tādu dod; skenējums tikai ar vēlāko laiku prognozi nepievieno, jo „Out for delivery“ jau nozīmē šodien. Kad „Last Leg No.“ ir GOFO numurs (GFUS un 14 cipari), SwiftX numurs (SWX un 18 cipari) vai DPD Switzerland numurs (14 cipari, kas sākas ar 060 vai 061), Peek rāda šo pārvadātāju un tā numuru, jautā tam un pārslēdzas uz to, tiklīdz tas rāda jaunāku progresu. Citi pēdējā posma numuri paliek DHLink vēsturē.

Kamēr DHLink izsekošanas sistēma atbild, Peek pārbauda līdz pat ik pēc 10 minūtēm, kad sūtījums ir ekrānā vai ir ieslēgti brīdinājumi, ja piegāde paredzēta šodien. No plkst. 6.00 pēc pārvadātāja pulksteņa dienā, kad sūtījums dodas piegādē, pārbaudes var notikt ik pēc 2 minūtēm, kad sūtījums ir ekrānā vai ieslēgti brīdinājumi. Ja pārvadātājs norāda piegādes laika logu, ātrākās pārbaudes sākas ne agrāk kā pusstundu pirms tā sākuma. Citādi pārbaudes notiek reizi stundā. Kad atbild tikai izsekošanas serviss, Peek pārbauda reizi stundā, ik pēc 3 stundām, tiklīdz jaunākais skenējums ir dienu vecs, un līdz pat ik pēc 15 minūtēm dienā, kad sūtījums dodas piegādē, kamēr tas jums ir atvērts vai ieslēgti paziņojumi. Tiklīdz tas seko sūtījumam pie piegādājošā pārvadātāja, Peek pārbauda šī pārvadātāja ritmā. Tas var paziņot par katru skenējumu, svarīgiem soļiem vai tikai piegādes dienā. Pārbaudēs pie paša pārvadātāja pēc divām dienām bez ziņām (12 stundām, kamēr sūtījums joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez ziņām pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas nevar sazināties ar DHLink, DHgate vai pārdevēju jūsu vietā.

## Jautājumi par DHLink izsekošanu

### Kas ir DHLink?

DHgate pārrobežu loģistikas platforma, kuru Pekinā vada 驼飞侠科技（北京）有限公司. Dibināta 2014. gadā, tā nosūta pasūtījumus no Ķīnas un no ārzemju noliktavām pa savām līnijām un ar partneru pārvadātājiem.

### Kas piegādā manu DHLink paku?

Pārvadātājs jūsu valstī. ASV līnijās DHLink nodod sūtījumus UPS, USPS vai FedEx, vai arī GOFO, SwiftX vai UniUni; Šveicē reizēm DPD. Meklējiet „Last Leg No.“ DHLink rezultātā.

### Ko nozīmē „The goods have been delivered to UPS/USPS/Fedex“?

DHLink ir nodevis sūtījumu ASV pārvadātājam. Jums tas vēl nav piegādāts: tālāk sekos šī pārvadātāja skenējumi.

:::sources
- [DHLink: Par mums (关于我们)](https://www.dhlink.com/about/introduce) – dibināta 2014. gadā, DHgate pārrobežu loģistikas platforma, DHgate un citiem klientiem
- [DHLink: Sākumlapa (首页)](https://www.dhlink.com/) – tiešā piegāde no Ķīnas, ārzemju noliktavas, saite uz DHgate pasūtījumu izsekošanu
- [DHLink: Izsekošana (轨迹查询)](https://www.dhlink.com/trackQuery?lang=en) – 40 numuri, pieņemtie numuri, rezultāta lauki, DHLink No., Tracking No., Last Leg No., progresa josla, „There is no track for this waybill number“
- [DHLink: Kontakti (联系我们)](https://www.dhlink.com/about/connect) – klientu apkalpošanas e-pasts, pieprasījuma veidlapa, čats
- [DHLink: Pakalpojumu līgums (服务协议)](https://www.dhlink.com/agreementPage/service) – operators 驼飞侠科技（北京）有限公司
- [DHgate Seller Help: DHLink物流异常件赔付规则 (DHLink kompensācijas noteikumi)](https://seller.dhgate.com/help/c7502/516002.html) – kompensācija pārdevējiem, loģistikas veidi, izņēmumi pircēja izraisītai kavētai piegādei un neveiksmīgai muitošanai, prasības 90 dienu laikā no loģistikas pasūtījuma
- [Revenue: Preses relīze par Savienības apstrādes maksu](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € par produkta veidu no 2026. gada 1. novembra precēm, kas pirktas ārpus ES, maksā pārdevējs vai piegādes uzņēmums, kas to var pārcelt apmaksas brīdī vai pirms piegādes
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numuru formas (YLUS atpazīts uzreiz; CYS UniUni ASV līnijā; JXC atpazīts kā Juxi Express un jautāts arī DHLink), skenējumu formulējumi (Pactic datu, mezgla un līnijpārvadājuma rindas; līnijas maisu pakošanas, gaisa pavadzīmes un lidojuma rindas; UniUni mezgla un tranzīta skenējumi; ASV līnijas pasūtījums; pēdējā posma punkta saņemšana un izbraukšana), pēdējā posma partneri, GOFO izsekošana pieņem DHLink FC numurus, ko lasa un rāda Peek
:::
