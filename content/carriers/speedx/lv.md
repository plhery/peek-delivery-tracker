---
title: SpeedX izsekošana: statusi, piegādes mēģinājumi, kontakti
description: Izsekojiet SpeedX paku ASV: kā izskatās SPX izsekošanas numurs, ko nozīmē SpeedX statusi, piegādes mēģinājumi, fotoattēli un kā sasniegt atbalstu.
slug: speedx-sutijuma-sekosana
published: 2026-12-04
updated: 2026-12-04
---

SpeedX (Speed Xpress Inc., New Hyde Park, Ņujorka) ir pēdējās jūdzes piegādes uzņēmums, kas piegādā tiešsaistes pasūtījumus līdz durvīm Amerikas Savienotajās Valstīs. Izsekojiet paku vietnē [tracking.speedx.io](https://tracking.speedx.io/) vai ielīmējiet tās numuru lodziņā augstāk. Numurs nāk no veikala, kurā pasūtījāt: SpeedX izveido uzlīmi veikalam, tāpēc veikalam tas ir jau pirms SpeedX saņem paku.

## SpeedX izsekošanas numurs: formāts un kur to atrast

SpeedX norāda, ka visi tā numuri sākas ar `SPX`. Praksē tas ir SPX, trīs burti un pēc tam 12 vai 18 cipari. Formāti ar izdomātām rakstzīmēm:

| Formāts (izdomāts) | Kas tas ir |
| --- | --- |
| `SPXLGA482910573649` | SPX, 3 burti un 12 cipari (18 rakstzīmes) |
| `SPXLGA482910573649182736` | SPX, 3 burti un 18 cipari (24 rakstzīmes) |

Peek ignorē mazos burtus un atstarpes.

**Kur tas atrodas.** Meklējiet veikala nosūtīšanas e-pastā vai pasūtījuma lapā. Ja nevarat to atrast, SpeedX iesaka jautāt pārdevējam; [izsekošanas numura atrašana](guide:find-tracking-number) uzskaita citas vietas, kur meklēt. SpeedX var arī sūtīt SMS atjauninājumus, kad paka ir nodota piegādei — tiem var pieteikties tā vietnē.

**Līdzīgi numuri.** `SPX`, kam seko tikai cipari, neatbilst nevienam no abiem formātiem. Tāpat neatbilst `SPXPH` un cipari: tas ir SPX Express Filipīnās, cits uzņēmums. Ja `SPX…` numurā ir par vienu ciparu par daudz vai par maz, salīdziniet to ar veikala e-pastu. SpeedX numuri nekad nepārklājas ar [UniUni](carrier:uniuni), [GOFO](carrier:gofo) vai [USPS](carrier:usps) numuriem. Ja numurs joprojām netiek atrasts, SpeedX iesaka pārbaudīt pie tirgotāja: jūsu paka var būt pie cita pēdējās jūdzes uzņēmuma.

## Ko nozīmē SpeedX izsekošanas statusi

SpeedX izsekošanas lapa ir tikai angļu valodā. Šīs ir rindas, ar kurām paka parasti saskaras, pēc kārtas.

| SpeedX statuss | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Shipping Label Created` | Veikals izveidoja uzlīmi. SpeedX pakas vēl nav. | "Label created" |
| `Pickup Requested` | Veikals pasūtīja SpeedX paņemt paku. SpeedX tās vēl nav. | "Label created" |
| `Parcel Picked Up` | SpeedX vadītājs ir paņēmis paku no veikala. | "Received by carrier" |
| `Processing at Origin Facility` | Paka ir pie SpeedX un tiek šķirota pirmajā objektā. | "In transit" |
| `In transit to destination facility` | Ceļā starp SpeedX objektiem. | "In transit" |
| `Processing at Transit Facility` | Sašķirota starpposma objektā ceļā. | "In transit" |
| `Arrival at Destination Facility` | Sasniegusi objektu, kas apkalpo jūsu apgabalu. | "In transit" |
| `Processing at Designated Facility` | Tur sašķirota vadītāja maršrutam. | "In transit" |
| `Out for Delivery` | Tā ir pie vadītāja un šodien ceļā pie jums. | "Out for delivery" |
| `Attempted Delivery: No access` | Vadītājs nevarēja piekļūt jūsu durvīm: vārti, daudzdzīvokļu ēka, būvdarbi vai slikti laikapstākļi. | "Delivery attempted" |
| `Delivered` | Piegādāta. Lapa pievieno, kur tā atstāta, piemēram, pasta telpā, un fotoattēlu. | "Delivered" |
| `Waiting for collection from Parcelshop` | Pēc maršruta paka tika atstāta parcelshop punktā, kur tā gaida, lai jūs to izņemtu. | "Ready for pickup" |
| `Self picked up from Parcelshop` | Paka ir izņemta no parcelshop punkta. | "Delivered" |
| `Parcel Void` | SpeedX atzīmēja problēmu ar paku. Jautājiet veikalam. | "Needs attention" |
| `Exception- Parcel not found at the sort facility` | Paku nevarēja atrast šķirošanas objektā. Jautājiet veikalam. | "Needs attention" |
| `Parcel Disposal` | SpeedX ziņoja par problēmu un to nepaskaidro. Jautājiet veikalam, kas notiks tālāk. | "Needs attention" |

Kamēr izsekošana rāda tikai `Shipping Label Created`, SpeedX paku nav saņēmis: tā joprojām ir veikalā vai tā noliktavā.

Mēģinājumam var būt arī citi iemesli, piemēram, `Attempted Delivery:Building Closed/Weekend/Holiday` slēgtam uzņēmumam; Peek arī to rāda kā "Delivery attempted". Zem mēģinājuma SpeedX pievieno piezīmi par tālāko: `The package is undeliverable and schedule to redelivery` nozīmē, ka tā atkal dodas piegādē, `The package is undeliverable and return to facility` — ka atgriežas objektā. Peek rāda piezīmi aiz formulējuma.

Kad jaunākais notikums ir problēma (`Parcel Void`, `Parcel Disposal`, neatrasta paka), SpeedX to ievieto kategorijā, piemēram, `Last Mile Intercept` vai `Last Mile Undelivered`. SpeedX tos publiski nepaskaidro: jautājiet veikalam.

## SpeedX piegāde, piegādes mēģinājums un saņemšana

**Pakas no ārzemēm.** SpeedX piegādā arī pasūtījumus, kas nosūtīti no ārzemēm. Tā pārrobežu pakalpojums var tos pieņemt lielos ASV lidostu mezglos un atmuitot ASV muitā ar savu brokeru pakalpojumu pirms sašķirošanas piegādes tīklā. Par nodokļiem un to, kas tos maksā, skatiet [muitā aizturētas pakas](guide:customs).

**Nedēļas nogales.** SpeedX piegādā visur, kur darbojas, sestdienās no plkst. 8 līdz 20 pēc vietējā laika, bet dažos apgabalos arī svētdienās tajās pašās stundās. Tas nepiedāvā piegādes laika logus un nesūta ziņu, kad vadītājs ir tuvumā.

**Paraksts un foto.** Lielākajai daļai SpeedX paku paraksts nav vajadzīgs; precēm ar vecuma ierobežojumu, piemēram, alkoholam, var būt nepieciešams pieaugušais no 21 gada vecuma. Ja neviena nav mājās, vadītājs atstāj paku un uzņem fotoattēlu. Lai to apskatītu, izsekojiet paku vietnē speedx.io un ievadiet savu piegādes ZIP kodu.

**Norādījumi un adrese.** SpeedX pieņem piegādes norādījumus (vārtu kodus, kur atstāt paku, darba laiku, tālruņa numuru) caur Miles, savu čatbotu, ar jūsu izsekošanas numuru. Tos saņem arī vadītājs. Ar vadītāju nevar sarunāties tieši. SpeedX var mainīt ielas adresi vai dzīvokļa numuru, ja uzzina laikus; citas pilsētas, štata vai ZIP koda gadījumā vērsieties pie tirgotāja.

**Neizdevusies piegāde.** Ja tika reģistrēts mēģinājums un uzskatāt, ka tam nevajadzēja notikt, pārbaudiet adresi veikala vietnē, tad nosūtiet labojumus vai norādījumus čatā. SpeedX norāda, ka pēc tam paka būtu jāpiegādā atkārtoti 1 līdz 2 darba dienu laikā. SpeedX nepublicē, cik mēģinājumu tas veic un cik ilgi glabā paku.

**Saņemšana.** SpeedX saka, ka paku nevar izņemt tā objektos: tā ir jāpiegādā. Dažas pakas pēc maršruta tomēr nonāk parcelshop punktā: tad vēsturē redzams `Waiting for collection from Parcelshop`, un jūs izņemat paku tur.

## SpeedX paka nekustas, nav piegādāta vai ir pazudusi

**Nekustas.** SpeedX lūdz sazināties ar pārdevēju, ja statuss nav mainījies trīs darba dienas. Vairāk par [izsekošanu, kas neatjauninās](guide:tracking-not-updating).

**Piegādāta, bet tās nav.** Pats SpeedX saka, ka paka dažkārt tiek atzīmēta kā piegādāta, pirms tā patiešām ierodas, vai atstāta negaidītā vietā ap īpašumu. Pārbaudiet piegādes fotoattēlu, tad priekšējo un aizmugurējo lieveni, pasta telpu vai pastkasti, garāžu, mājas sānu un aizsegtas vietas, un pajautājiet citiem mājsaimniecībā vai ēkā. Paziņojiet SpeedX caur Miles, tad sazinieties ar tirgotāju par tālākajiem soļiem. Skatiet arī [piegādāts, bet nav saņemts](guide:delivered-not-received).

**Pazudusi, bojāta vai nepareiza adrese.** SpeedX nepieņem prasības no saņēmējiem. Sazinieties ar tirgotāju par prasību, naudas atmaksu vai aizvietošanu, norādot pasūtījuma numuru, izsekošanas numuru un visus ziņojumus; bojājuma gadījumā tirgotājs var lūgt fotoattēlus. SpeedX šim nolūkam nepublicē termiņu.

**Atgriešanas.** Kad paka ir piegādāta, atgriešana notiek caur veikalu, no kura pirkāt; SpeedX nepaņem sūtījumus no jūsu adreses. Ja tā vēl nav piegādāta, varat lūgt Miles apturēt piegādi, un SpeedX var atgriezt paku tirgotājam.

## SpeedX klientu apkalpošanas tālrunis un čats

SpeedX kanāli saņēmējiem ASV, kā norādīts tā [atbalsta lapā](https://speedx.io/customer-service-and-support/):

- **Čats:** Miles, SpeedX čatbots, katru dienu no plkst. 8 līdz 20 ET. Atveriet izsekošanu, ievadiet savu numuru, un čats parādīsies ekrāna apakšējā stūrī.
- **Tālrunis:** 1-949-667-6769, no pirmdienas līdz piektdienai no plkst. 9 līdz 21 EST un nedēļas nogalēs no plkst. 11 līdz 20 EST. Tajā pašā lapā arī teikts, ka SpeedX nav tālruņa numura un norādīts uz Miles, tāpēc rēķinieties ar pārsūtīšanu uz čatu.
- **E-pasts:** speedxops@speedx.io.

## SpeedX paku izsekošana ar Peek

[Peek](/) uzreiz nosauc SpeedX no jebkura formāta SPX numura vai no tracking.speedx.io saites, kurā ir numurs.

Tas lasa paša SpeedX izsekošanas lapu un rāda statusu un katru skenējumu ar tā pilsētu kartē laikā, kad SpeedX to reģistrēja, plus piegādes laiku un, kad SpeedX lapa to norāda, paredzamo piegādes dienu. Tas izlaiž piegādes fotoattēlu, tāpēc fotoattēlam apskatiet SpeedX lapu. Kamēr paka ir ceļā, maršruts jūsu pašu kartē var beigties jūsu pilsētā; kopīgotās saites to nerāda. Kad SpeedX pievieno piezīmi par to, kur paka tika atstāta, piegādes rinda to saglabā, kā uzrakstīts; kopīgotā saitē rāda tikai "Delivered". Citas rindas tiek rādītas tā, kā tās raksta SpeedX, tostarp `Out for Delivery`. Nav nodošanas citam pārvadātājam, kam būtu jāseko.

Kamēr paka ir atvērta vai tās piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz pat ik pēc 10 minūtēm, vai līdz pat ik pēc 2 minūtēm no plkst. 6:00 pēc vietējā laika dienā, kad SpeedX noskenē paku piegādei, kamēr atbild paša SpeedX izsekotājs (tikai caur izsekošanas servisiem — reizi stundā, ik pēc 3 stundām pēc mierīgas dienas un līdz pat ik pēc 15 minūtēm tajā dienā); citādi reizi stundā. Tas var paziņot, kad mainās statuss. Pēc divām dienām bez jaunumiem (12 stundas, kamēr paka joprojām rāda "Label created" vai "Received by carrier") Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie "Label created". Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Pēc četrām dienām bez jauna skenējuma, kamēr paka rāda "Label created", "Received by carrier" vai "In transit", Peek pasaka, ka tā pieklususi, un norāda saiti uz SpeedX atbalsta lapu ("Get help from SpeedX"). Paka, kas joprojām rāda "Label created", šādu piezīmi nesaņem: Peek raksta "The sender hasn’t handed it to SpeedX yet." Ja SpeedX lapa neatbild, citi izsekošanas avoti reti satur SpeedX pakas, tāpēc līdz tās atbildei var nebūt nekā jauna.

## Jautājumi par SpeedX izsekošanu

### Vai SpeedX izsekošana ir uzticama?

Jā. SpeedX ir Speed Xpress Inc. zīmols — 2022. gadā Ņujorkā dibināts pēdējās jūdzes piegādes uzņēmums, kas piegādā tiešsaistes veikalu pasūtījumus visā ASV. Atsauksmju autori cita starpā min pakas no Temu.

### Vai varu pats izņemt savu SpeedX paku?

Ne no SpeedX: tas neatļauj izņemšanu savos objektos, tāpēc tam paka jāpiegādā. Tomēr, ja izsekošanā redzams `Waiting for collection from Parcelshop`, paka pēc maršruta tika atstāta parcelshop punktā, un jūs to izņemat tur.

### Cik ilgu laiku aizņem SpeedX piegāde?

SpeedX nepublicē piegādes laiku saņēmējiem. Nosūtītājiem tas pārdod nākamās un otrās dienas piegādi, un jebkurš paredzamais datums nāk no veikala, par kuru SpeedX saka, ka tas var nebūt faktiskais datums.

### Kāpēc mans SpeedX izsekošanas numurs nedarbojas?

SpeedX izsekošanas lapa saka, ka nosūtītājs, iespējams, vēl nav nosūtījis pakas datus, vai numurs ir nepareizs. SpeedX iesaka pārbaudīt numuru pie tirgotāja, jo paka var būt pie cita piegādes uzņēmuma.

:::sources
- [SpeedX: Customer Service and Support](https://speedx.io/customer-service-and-support/) – SPX prefikss, glosārijs, SMS, nedēļas nogales, paraksts, fotoattēli, norādījumi, adreses maiņa, bez izņemšanas, kavēšanās, pakas atzīmētas piegādātas par agru, prasības, atgriešanas, tālrunis, e-pasts, čatbota darba laiks
- [SpeedX: Tracking](https://tracking.speedx.io/) – statusu formulējumi, piezīmes, kategorijas, nezināma numura ziņojums, tikai angļu valodā
- [SpeedX: Tech-Enabled Last Mile Delivery](https://speedx.io/) – pēdējās jūdzes piegādātājs, SpeedX veidotas uzlīmes, ASV ZIP kodu pārklājums, nākamās un 2. dienas pakalpojumi, piegādes pierādījuma fotoattēli
- [SpeedX: Cross-Border Shipping](https://speedx.io/cross-border-shipping/) – pakas no ārzemēm ASV lidostu mezglos, muitas brokeru pakalpojums, šķirošana SpeedX tīklā
- [SpeedX: About Us](https://speedx.io/about-us/) – dibināts 2022. gadā Ņujorkā, ASV pilsētas
- [SpeedX: Privacy Policy](https://speedx.io/privacy-policy/) – Speed Xpress Inc., New Hyde Park adrese
- [Trustpilot: SpeedX Reviews](https://www.trustpilot.com/review/speedx.io) – atsauksmes, kurās minētas Temu pakas
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ko Peek lasa no SpeedX, ko rāda katram statusam un kādus numurus atpazīst
:::
