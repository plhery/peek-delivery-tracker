---
title: Straightship izsekošana: STRTD numuri, statusi un piegāde
description: Izsekojiet Straightship paku Kanādā (STRTD, STRCA, STSH): ko nozīmē ReadyForShipping un „delivered before 9:00pm“, muita un atbalsts.
slug: straightship-sutijuma-izsekosana
published: 2026-10-23
updated: 2026-11-27
---

Izsekojiet Straightship paku Kanādā, ielīmējot savu `STRTD`, `STRCA` vai `STSH` izsekošanas numuru lodziņā augstāk vai vietnē [straightship.com](https://www.straightship.com/new/). Uzņēmums atrodas Bērnabijā, Britu Kolumbijā, sadarbojas tostarp ar SHEIN un piegādā ar saviem šoferiem (tas apgalvo, ka tā vairāk nekā 85 piegādes centri aptver 95% Kanādas iedzīvotāju); ignorējiet novecojušu kopsavilkumu `ReadyForShipping` un sekojiet jaunākajai vēstures rindiņai (visi laiki ir UTC), vai sazinieties pa +1 (800) 452-3304 / SS@straightship.com pēc neveiksmīga piegādes mēģinājuma.

## Straightship izsekošanas numurs: kā tas izskatās

Straightship nepublicē numuru formātu. Numuri, kurus Peek pazīst, izskatās šādi (ar izdomātiem cipariem):

| Numurs | Kas tas ir |
| --- | --- |
| `STRTD482910573` | STRTD un 9 cipari. |
| `STRTD4829105736491827` | STRTD un 16 cipari (sastopami arī 17). |
| `STRCA4829105736498` | STRCA un 13 cipari. |
| `STSHYW48291057364` | STSH, divi burti un 11 cipari. |

Mazajiem burtiem un atstarpēm lietotnē Peek nav nozīmes. Uz numuru, kas nav tā sistēmā, Straightship izsekotājs atbild `No results found!`: pārbaudiet numuru veikala e-pastā. Vispār nevarat atrast numuru? Skatiet, [kā atrast savu izsekošanas numuru](guide:find-tracking-number), bet SHEIN pasūtījumam — [SHEIN pasūtījumu izsekošana](guide:shein-orders).

## Straightship izsekošanas statusu skaidrojums

Straightship izsekotājs ir angļu valodā. Tas parāda kopsavilkumu ar „Package Status“ virs vēstures, kurā norādīts katra skenējuma laiks, statuss un pilsēta. Rindiņas, ko saņēmēji parasti redz, aptuvenā secībā:

| Straightship raksta | Ko tas nozīmē jums |
| --- | --- |
| `Package information is created in the system` | Veikals izveidoja etiķeti. Straightship vēl nav pakas: tā joprojām ir pie pārdevēja vai ceļā no Āzijas. |
| `Package Received with Origin Scan warehouse` | Straightship pirmais skenējums Kanādā ar pilsētu un provinci. |
| `Package is received at a Straightship station` | Nonākusi vienā no Straightship noliktavām. Vecākās lapās rakstīts `Arrived at Facility`. |
| `Package arrived at transit station` | Tranzīta noliktavā, ceļā uz jūsu vietējo noliktavu. |
| `Package is in transit to a Straightship station` | Ceļā starp noliktavām, pirms tās, kas piegādā. |
| `Loading` | Tiek iekrauta noliktavā pirms piegādes maršruta. Var parādīties divreiz ar sekunžu starpību. |
| `Package will be delivered before 9:00pm` | Šodien ceļā uz piegādi. Piegāde vai piegādes mēģinājums sekos tajā pašā dienā. |
| `Attempted Delivery` | Šoferis mēģināja, bet nevarēja piegādāt. |
| `Shipment delayed` | Kavējas. Straightship izsekotājā iemeslu nenorāda. |
| `Delivered` | Piegādāta, norādot pilsētu un provinci. |
| `Package is being returned to shipper` | Ceļā atpakaļ pie pārdevēja. |

Divas neveiksmīga mēģinājuma rindiņas pasaka, ko darīt. `An attempt was made to deliver your package-consignee closed (please e-mail SS@straightship.com to make arrangement)` nozīmē, ka adrese bija slēgta; tā pati rindiņa ar `unable to leave package at safe location` vārdu `consignee closed` vietā nozīmē, ka šoferis neatrada drošu vietu pakas atstāšanai. Abas lūdz rakstīt e-pastu Straightship, lai vienotos par nākamo piegādi.

Trīs lietas bieži mulsina:

- **Kopsavilkums atpaliek.** „Package Status“ var palikt pie `ReadyForShipping` (vai `Ready For Shipping`), kamēr paka pārvietojas starp noliktavām. Lasiet vēsturi: svarīga ir tās jaunākā rindiņa. Vēlākas vērtības ir `Shipped`, `Delivered` un `ReturnedToSender`.
- **„In progress“ nenozīmē ceļā uz piegādi.** `Delivery is in progress` un `Your order is in Progress` parādās pēc nenotikušas piegādes, reizēm dienas vēlāk un pirms atgriešanas. Rakstiet Straightship, ja tās redzat.
- **Laiki ir UTC.** Zem vēstures izsekotājs norāda, ka katrs laiks ir Coordinated Universal Time. Vakara skenējums Kanādā tāpēc rāda nākamās dienas datumu.

Paka, kas tiek atgriezta, joprojām var tikt noskenēta noliktavā un atkal nosūtīta piegādei: `Package is being returned to shipper` ne vienmēr ir pēdējā rindiņa.

## Straightship piegāde Kanādā: kas to atved

Straightship izsekotājs paredzēts Kanādai: tā virsraksts ir „Canada B2C Shipment Tracking“. Straightship norāda, ka tā paša piegādes tīkls aptver 95% Kanādas iedzīvotāju ar vairāk nekā 85 piegādes centriem, un piegādes rindiņa sola piegādi līdz plkst. 21.00. Tas piegādā arī Ķīnas loģistikas uzņēmuma [JS Express](carrier:js-express) sūtījumus: JS Express izsekošana rāda Straightship skenējumus Kanādā, un, kad JS Express ierakstā ir `STRTD` vai `STRCA` numurs, Peek pārbauda arī Straightship.

Pakām, kuras tas ieved Kanādā no ASV, Straightship piedāvā dažādas pēdējās jūdzes pārvadātāju iespējas: savu tīklu, [Canada Post](carrier:canada-post) vai [UPS](carrier:ups), kā arī [Purolator](carrier:purolator) savā angļu lapā, bet FedEx ķīniešu lapā. Kurš tieši piegādā, atkarīgs no sūtījuma. Straightship norāda, ka šis pakalpojums piegādā 6 līdz 10 dienu laikā un atmuito 24 stundu laikā. Tā izsekotājs rāda tikai Straightship noliktavas un nenosauc citu pārvadātāju vai otru numuru.

Straightship nepublicē noteikumus par to, cik mēģinājumu tas veic, vai atstāj paziņojuma kartīti un cik ilgi glabā nepiegādātu paku noliktavā. Ko tas tomēr norāda:

- **Pēc neveiksmīga mēģinājuma** rakstiet uz SS@straightship.com ar savu izsekošanas numuru, kā lūdz izsekotāja rindiņa.
- **Lai mainītu adresi vai tālruņa numuru**, izmantojiet saziņas veidlapu un izvēlieties „Address and/or contact details update“.
- **Piegādes apstiprinājums**: izsekotājs rāda jaunāko statusu un piegādes fotoattēlu, kad tas ir pieejams („and POD image (Where available)“).

## Muita Straightship pakai no Āzijas

Straightship veic muitošanu uzņēmumiem, kuriem sūta, un tā ķīniešu pakalpojumu lapa norāda, ka tas var iekasēt nodokļus Kanādā (`DDU`). Ja jums lūdz maksāt par Straightship paku, vispirms pārbaudiet pie pārdevēja. SHEIN norāda, ka visi tā pasūtījumi uz Kanādu tiek piegādāti ar samaksātu muitu, bez muitas nodevām jums. Citi izsekotāji pirms pirmā skenējuma Kanādā var rādīt `Customs Released`; paša Straightship izsekotājs to nerāda. Pirms šī pirmā skenējuma vēsturē var parādīties arī `Customs Held For Examination`, kamēr muita pārbauda paku, vai `Customs Rejected`, kas ne vienmēr ir beigas: vienai Peek izsekotai pakai muita to pārbaudīja un divas dienas vēlāk atbrīvoja. Peek abas rindiņas rāda kā „At customs“; ja kāda saglabājas dienām ilgi, jautājiet pārdevējam.

Maksājamā summa atkarīga no vērtības un preču izcelsmes. Ar kurjeru nekas nav jāmaksā līdz 20 CAD no Ķīnas vai jebkuras valsts, izņemot ASV un Meksiku, bet virs tās — muita un nodokļi. No ASV vai Meksikas nekas nav jāmaksā līdz 40 CAD, tikai nodokļi līdz 150 CAD un muita un nodokļi virs tā.

Pakai ar kurjeru Kanādas Robežsardzes aģentūra (CBSA) ļauj kurjeram norēķināties par muitu un nodokļiem jūsu vārdā. CBSA norāda, ka kurjers sazināsies ar jums, lai nokārtotu maksājumu pirms piegādes, un aizturēs paku, līdz samaksāsiet, kā arī kurjera muitošanas maksas ir atsevišķas no muitas un nodokļiem un ārpus CBSA kontroles. CBSA nekad nesazinās ar jums pa tālruni, SMS vai e-pastu, prasot jūsu Social Insurance Number vai kartes numuru: tāds ziņojums ir krāpšana. Kas jums var būt jāmaksā, atbrīvojumi un atmaksas ir aprakstīti sadaļā [pakas, aizturētas muitā](guide:customs).

## Straightship paka nepienāk, pazudusi vai atgriezta

**Kas rīkojas.** Straightship klienti ir pārdevēji un platformas, kas sūta ar to, un tas nepublicē pretenziju ceļu saņēmējiem. Pēc atmaksas vai jaunas pakas vērsieties veikalā; SHEIN gadījumā skatiet [SHEIN pasūtījumu izsekošana](guide:shein-orders).

**Iestrēgusi pirms Kanādas.** `Package information is created in the system` bez nekā tālāk nozīmē, ka paka vēl nav nonākusi pie Straightship Kanādā. Tā joprojām var būt ceļā no Āzijas. Pajautājiet pārdevējam, kad tā tika nosūtīta; skatiet [pakas izsekošana no Ķīnas](guide:tracking-from-china).

**Nav atjauninājumu Kanādā.** Ja pēc noliktavas skenējuma vairākas dienas nekas nekustas vai rādās `Shipment delayed`, izmantojiet Straightship saziņas veidlapu ar „Delivery Status Enquiry“. Vairāk sadaļā [kāpēc izsekošana pārstāj atjaunoties](guide:tracking-not-updating).

**Atzīmēta kā piegādāta, bet tās nav.** Meklējiet piegādes fotoattēlu Straightship izsekotājā (tā ne vienmēr ir), tad pārbaudiet pie kaimiņiem, ēkas pasta telpā un drošās vietās pie durvīm. SHEIN piebilst, ka retos gadījumos paka parādās kā piegādāta līdz pat 48 stundām pirms ierašanās. Pēc tam veidlapā izmantojiet „Delivered Order Not Received“ un paziņojiet pārdevējam; SHEIN pasūtījumā sadaļā Mani pasūtījumi meklējiet pogu „Parcel Delivered, Not Received“, kas sāk atmaksas pieprasījumu. Skatiet [piegādāta, bet nav saņemta](guide:delivered-not-received).

**Atgriezta.** `Package is being returned to shipper` nozīmē, ka tā dodas atpakaļ pie pārdevēja. Lūdziet pārdevējam atmaksu vai atkārtotu nosūtīšanu; skatiet [atgriezta nosūtītājam](guide:returned-to-sender).

## Straightship tālruņa numurs un klientu apkalpošana

Uz 2026. gada 14. novembri Straightship norāda:

- **Tālrunis**: +1 (800) 452-3304, no pirmdienas līdz piektdienai 08:00–21:00 un sestdienā 08:00–16:00, Eastern time.
- **E-pasts**: SS@straightship.com, adrese, kas dota neveiksmīgo mēģinājumu rindiņās.
- **Saziņas veidlapa**: [saziņas lapā](https://www.straightship.com/new/contact.html), izsekošanas numurs ir obligāts. Straightship lūdz rēķināties ar 2 darba dienām atbildei.

Par pašu pasūtījumu, atmaksu vai atgriešanu sazinieties ar pārdevēju.

## Straightship pakas izsekošana ar Peek

[Peek](/) nekavējoties atpazīst Straightship pēc iepriekš minēto formu `STRTD` vai `STRCA` numura, kuru neizmanto neviens cits pārvadātājs tā katalogā. Pēc `STSH` numura uzreiz nevar, jo daži atbilst arī Colis Privé numuriem: Peek jautā Straightship, vai paka ir pie tā, un izvēlas to, kad tā ir. Ja Straightship neparādās, pieskarieties „Change“ un izvēlieties to sadaļā „Fits this number“. Var ielīmēt arī straightship.com izsekošanas saiti (`/track-your-shipment/tracking-id/` un numuru). Peek ar Straightship izseko tikai šīs formas: ja ar „Change“ izvēlaties Straightship citam numuram, Peek saka, ka tas „doesn’t issue numbers like this one“. Citas formas Straightship numuram izmantojiet paša Straightship izsekotāju.

Peek nolasa paša Straightship izsekotāju un rāda statusu, vēsturi ar katra skenējuma pilsētu un provinci, kā arī piegādes laiku. Izsekotāja laikus tā nolasa kā UTC, kā norādīts izsekotājā, un parāda jūsu ierīces laika joslā; vietnē peektracker.com un iPhone un Android lietotnēs vēsture beidzas ar „Times are in your time zone:“ un tās nosaukumu. `Package will be delivered before 9:00pm` skaitās ceļā uz piegādi, mēģinājumu rindiņas kā neveiksmīgi mēģinājumi, bet `Delivery is in progress` kā ceļā. Peek nerāda paredzamo piegādes datumu un izlaiž klienta atsauci un piegādes fotoattēlu: skatiet tos Straightship izsekotājā. Tā kā Straightship nenosauc citu pārvadātāju, Peek seko Straightship numuram līdz galam.

Kamēr paka jums ir atvērta, vai tās piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz pat reizei 10 minūtēs, vai ik pēc 2 minūtēm no plkst. 6:00 pēc Klusā okeāna laika dienā, kad Straightship noskenē paku piegādei, ieskaitot vakara piegādes, kamēr atbild paša Straightship izsekotājs (tikai caur izsekošanas pakalpojumiem reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz pat reizei 15 minūtēs tajā dienā); citādi reizi stundā. Pēc divām dienām bez jaunumiem (12 stundām, kamēr paka joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tā var paziņot ar „Every scan“, „Important steps“ vai „Delivery only“. Tā nevar jūsu vietā sazināties ar Straightship vai pārdevēju.

## Jautājumi par Straightship izsekošanu

### Kāpēc Straightship joprojām rāda ReadyForShipping?

Straightship kopsavilkums „Package Status“ var palikt uz `ReadyForShipping` (vai `Ready For Shipping`), pat kamēr paka virzās cauri noliktavām Kanādā. Vienmēr lasiet jaunāko skenējumu ar laika zīmogu vēsturē zem tā (laiki ir UTC).

### Ko nozīmē „Package will be delivered before 9:00pm“?

Jūsu paka šodien ir ceļā uz piegādi ar Straightship šoferi, un piegāde vai mēģinājums sekos tajā pašā dienā. Pēc neveiksmīga mēģinājuma (`consignee closed` vai `unable to leave package at safe location`) rakstiet uz SS@straightship.com ar savu izsekošanas numuru, lai vienotos par atkārtotu piegādi.

### Vai Straightship ir īsts uzņēmums?

Jā. Straightship Solutions Limited atrodas Bērnabijā, Britu Kolumbijā, norāda vairāk nekā 85 piegādes centrus, kas aptver 95% Kanādas iedzīvotāju, sadarbojas ar SHEIN, Canada Post, FedEx, COSCO un YTO, un piedāvā atbalstu pa +1 (800) 452-3304 (P.–Pk. 08:00–21:00, S. 08:00–16:00 ET).

### Cik ilgu laiku aizņem Straightship piegāde?

Straightship norāda 6 līdz 10 dienas (ar muitošanu 24 stundu laikā) savam ASV–Kanādas pakalpojumam un nepublicē noteiktu pārvadājuma laiku no Āzijas — sekojiet veikala pasūtījuma aplēsei, līdz parādās `Package will be delivered before 9:00pm`.

### Kas piegādā Straightship pakas?

Paša Straightship šoferi visā Kanādā, kā parādīts tā izsekotājā; sūtījumiem no ASV uz Kanādu Straightship kā pēdējās jūdzes iespējas norāda arī Canada Post, UPS un Purolator (vai FedEx savā ķīniešu pakalpojumu lapā).

:::sources
- [Straightship: Home](https://www.straightship.com/new/) – Āzija uz Ziemeļameriku, paša autoparks, izsekošanas lodziņš, POD foto, partneri, tālrunis, e-pasts, darba laiks (lasīts 2026. gada 14. novembrī)
- [Straightship: About](https://www.straightship.com/new/about.html) – no durvīm līdz durvīm no Āzijas uz Ziemeļameriku
- [Straightship: Services](https://www.straightship.com/new/services.html) – paša tīkls, kas aptver 95% Kanādas iedzīvotāju; ASV–Kanādas pakalpojums 6 līdz 10 dienās, muita 24 stundās, pēdējās jūdzes iespējas paša tīkls, Canada Post, Purolator vai UPS; muitošana
- [Straightship: 服务 (services, Chinese)](https://www.straightship.com/new/cn/services.html) – tas pats ASV–Kanādas pakalpojums ar paša tīklu, Canada Post, FedEx vai UPS pēdējai jūdzei
- [Straightship: Resources](https://www.straightship.com/new/resources.html) – vairāk nekā 85 piegādes centri, vairāk nekā 500 000 Amazon paku dienā, Walmart un Costco (lasīts 2026. gada 14. novembrī)
- [Straightship: Contact](https://www.straightship.com/new/contact.html) – saziņas iemesli, izsekošanas numurs obligāts, 2 darba dienas (lasīts 2026. gada 14. novembrī)
- [Straightship: Privacy Policy](https://www.straightship.com/new/privacy.html) – Straightship Solutions Limited, Bērnabija
- [CBSA: Importing casual goods by courier](https://www.cbsa-asfc.gc.ca/import/courier/lvs-efv/prsn-eng.html) – kurjeri nokārto muitu un nodokļus, muitošanas maksas ārpus CBSA kontroles
- [CBSA: Protect yourself against fraud](https://www.cbsa-asfc.gc.ca/security-securite/pyaf-pvcf-eng.html) – kurjers organizē samaksu pirms piegādes un aiztur paku, nekādu SIN vai kartes pieprasījumu
- [CBSA: Low-value shipment thresholds](https://www.cbsa-asfc.gc.ca/services/cusma-aceum/lvs-efv-eng.html) – ar kurjeru: 20 CAD no citām valstīm, 40 CAD un 150 CAD no ASV un Meksikas
- [SHEIN Canada: Are there any additional fees for customs?](https://ca.shein.com/faq/detail?id=2307) – pasūtījumi uz Kanādu piegādāti ar samaksātu muitu
- [SHEIN Canada: My order is marked as delivered, but I haven't received it](https://ca.shein.com/faq/detail?id=2362) – atzīmēts kā piegādāts līdz 48 stundām agrāk, Parcel Delivered, Not Received
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ko rāda Peek, numuru formas, skenējumu formulējumi, UTC piezīme, kopsavilkuma vērtības, `Customs Released` citos izsekotājos, pēc divām dienām atbrīvotas muitas aizturēšanas, nodošana no JS Express
:::
