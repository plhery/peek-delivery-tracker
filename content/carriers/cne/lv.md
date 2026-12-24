---
title: CNE Express izsekošana: 3A5V numuri, statusi un kontakti
description: Izsekojiet CNE Express (递一物流) paku no Ķīnas: 3A5V… formāts, Arrived at destination un muitas statusi, vietējie partneri, piegādes laiki un kontakti.
slug: cne-express-sutijuma-sekosana
published: 2026-12-05
updated: 2026-12-25
---

Izsekojiet CNE Express (递一物流, CNE EXPRESS CO LTD, dibināts Šanhajā 2003. gadā) paku no Ķīnas, ielīmējot tās `3A5V` + 9 ciparu numuru augstāk esošajā laukā vai [CNE izsekošanas lapā angļu valodā](https://www.cne.com/en/track). CNE piegādā pārrobežu pasūtījumus eBay, Walmart, TikTok, Temu un SHEIN pārdevēju uzdevumā un nodod galīgo piegādi vietējiem partneriem, piemēram, USPS, Royal Mail, DHL, La Poste, Evri, GLS vai DPD — pārbaudiet `Last mile number` sadaļā `Shipment Information` CNE izsekotājā vai ļaujiet Peek automātiski sekot atpazītajām nodošanām.

## CNE Express izsekošanas numurs: kā tas izskatās

CNE nepublicē oficiālu numuru formātu. Forma, ko Peek atpazīst kā CNE, ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `3A5V482910573` | 3A5V un 9 cipari: CNE Express numurs. |
| `3A5V48291057` | Tikai 8 cipari: neatbilst CNE formai. Peek nenosauc CNE, un forma neatbilst nevienam pārvadātājam, tāpēc pēc pievienošanas Peek meklē numuru caur izsekošanas servisiem. Pārbaudiet, vai netrūkst cipara. |

Mazie burti, atstarpes un domuzīmes Peek neietekmē. CNE izsekotājs pieņem vairākus numurus vienlaikus, atdalītus ar atstarpēm vai komatiem.

**Kur to atrast.** Pārdevēja nosūtīšanas e-pastā vai jūsu pasūtījuma lapā. Ja nevarat to atrast, skatiet [kā atrast izsekošanas numuru](guide:find-tracking-number), kā arī ceļvežus par [Temu pasūtījumiem](guide:temu-orders) un [SHEIN pasūtījumiem](guide:shein-orders).

**Citi numuri.** Sadaļā `Shipment Information` CNE izsekotājs var rādīt arī pārdevēja `Order number` un `Last mile number`: piegādājošā pārvadātāja numuru jūsu pakai kopā ar tā tīmekļa vietni un tālruni.

**CNE pasta pakas.** CNE pārdod arī China Post pakalpojumus, piemēram, International E-packet un China Post Packet. Numuram China Post formātā skatiet [China Post](carrier:china-post).

## CNE Express izsekošanas statusu skaidrojums

CNE izsekotājs virs katras pakas rindiņām parāda kopējo statusu. Angļu valodā, kā tos apzīmē CNE:

| CNE statuss | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Shipping` | Ceļā. | jaunākās rindiņas statusu |
| `Customs inspection` | Aizturēts muitā (扣关 CNE ķīniešu lapā). | "At customs" |
| `Delivered` | Piegādāts. | "Delivered" |
| `Invalid address`, `Lost`, `Exception`, `Destroyed` | Nepareiza adrese, pazudusi vai iznīcināta paka vai cita problēma. | "Needs attention" |
| `Returned` | Nosūtīts atpakaļ pārdevējam. | "Returned to sender" |
| `Not delivered` | CNE ķīniešu lapā rakstīts 未发送, „nav nosūtīts“: paka vēl nav izbraukusi. | jaunākās rindiņas statusu |

Var parādīties arī `Time out` un `Unknown`: šādos gadījumos Peek vadās pēc rindiņām. Katrā rindiņā ir laiks, CNE formulējums un vieta. Rindiņas, ko saņēmēji redz, parastajā secībā:

| CNE norāda | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Parcel Infomation Received` | Pārdevējs nosūtīja CNE pakas datus (pareizrakstības kļūda ir CNE). CNE vēl nav saņēmis paku. | "Label created" |
| `Picked Up by Courier` | CNE savāca paku pie pārdevēja Ķīnā. | "Received by carrier" |
| `Arrived at CNE Facility`, `Inbound scan`, `Shipment Processed`, `Shipment Loaded` | CNE punktā: noskenēta, sašķirota, iekrauta. | "In transit" |
| `Departed CNE Facility`, `Departure Scan`, `Depart From Local Facility` | Izbrauca no punkta. | "In transit" |
| `Arrived Export Airport`, `Released From Export Customs` | Lidostā Ķīnā, pēc tam izgāja kontinentālās Ķīnas eksporta muitu. Nav jūsu valsts muita. | "In transit" |
| `Shipment Departed From Original Country` | Lidojums ir izlidojis no Ķīnas. | "In transit" |
| `Arrived At Transit Airport`, `Shipment Depart From Transit Airport` | Starpnosēšanās ceļā. | "In transit" |
| `Arrived at Import Airport`, `Arrived at destination` | Paka ir nolaidusies jūsu valstī. Šķirošana un muita vēl priekšā: tā vēl nav jūsu vietējā piegādes nodaļā. | "In transit" |
| `The shipment is picked up by customs broker` | Muitas brokeris to paņēma importa muitošanai. | "At customs" |
| `Released From Import Customs`, `Pickup from airport` | Izgāja importa muitu, pēc tam savākta no lidostas. | "In transit" |
| `Handled by local carrier` | CNE to nodeva pārvadātājam, kas piegādā jūsu valstī. Tālāk seko šī pārvadātāja pieņemšana. | "In transit" |
| `Arrived At The Delivery Company`, `Your shipment has arrived at sorting center`, `Your shipment is in process at sorting center`, `Parcel Unloaded From Container` | Pie piegādājošā pārvadātāja vai šķirošanas centrā pirms tā. | "In transit" |
| `Your shipment has been processed at sorting center and ready for shipping`, `Your shipment has departed from the transit origin`, `Your shipment has arrived at the transit destination` | Sašķirota jūsu valstī un nosūtīta uz piegādājošā pārvadātāja vietējo staciju pirms piegādes maršruta. Šis „transit“ ir pēdējais posms, nevis pietura ārzemēs. | "In transit" |
| `On Board with Courier` | Kurjera furgonā: nodota piegādei. | "Out for delivery" |
| `Your shipment delivery attempt failed [Recipient not at home]` | Kurjers nevienu nesastapa mājās. Piegāde tiks mēģināta vēlreiz. | "Delivery attempted", vai "Needs attention", kamēr CNE statuss ir `Exception` |
| `Sorting failed []` | Šķirošana neizdevās. Tukšās kvadrātiekavas ir CNE. | "Needs attention" |
| `It was returned to customer's address by CNE` | CNE nosūtīja to atpakaļ pārdevējam, savam klientam. | "Returned to sender" |

Pēc nodošanas CNE vēsturē parādās piegādājošā pārvadātāja rindiņas, bieži kā īsa etiķete ar skaidrojumu. Peek nolasa etiķeti, bet nepazīstamiem formulējumiem — statusu, ko CNE piešķir tai rindiņai. CNE izsekotājs rāda laikus bez laika joslas, un ne visi ir pēc viena pulksteņa (skatiet jautājumus zemāk).

## Kas piegādā CNE Express pakas

CNE uztur savas līnijas uz Eiropu, ASV, Kanādu, Austrāliju, Brazīliju un citām valstīm un piegādei ārzemēs izvēlas vietējos partnerus. Partneru lapā starp globālajiem loģistikas partneriem uzskaitīti USPS, Royal Mail, Austrian Post, Correos, Poste Italiane, GLS, La Poste, DHL, Evri, DPD un POST Luxembourg.

Peek atpazīst trīs kodus, ko CNE piešķir pēdējās jūdzes piegādātājiem: DHL Vācijā ([DHL Paket](carrier:dhl)), [Royal Mail](carrier:royal-mail) Apvienotajā Karalistē un [USPS](carrier:usps) ASV. Kad CNE nosauc vienu no tiem un sniedz tā paša numuru pakai, Peek pakas kartīte to paziņo (piemēram, "Delivery with USPS") un parāda numuru. Kamēr šim pārvadātājam ir tikai paziņojums par paku bez sava skenējuma, kartīte tā vietā rāda "Announced to …, not received yet". Bez šī numura Peek nenosauc piegādājošo pārvadātāju: tas izseko paku pēc sava numura, nevis CNE. Pie citiem kodiem, piemēram, US SPX, Peek nenosauc nevienu pārvadātāju.

CNE nepublicē noteikumus par piegādes mēģinājumiem, paziņojumiem vai saņemšanas punktiem: tie pieder piegādājošajam pārvadātājam. Skatiet tā lapu, piemēram, [Evri](carrier:evri), [La Poste / Colissimo](carrier:la-poste), [Correos](carrier:correos-spain), [Poste Italiane](carrier:poste-italiane), [Austrian Post](carrier:austrian-post) vai [POST Luxembourg](carrier:post-luxembourg), un [nokavēta piegāde](guide:missed-delivery).

**Muita ES.** Precēm, kas pirktas tiešsaistē ārpus ES, kopš 2026. gada 1. jūlija tiek piemērota 3 € muitas nodeva par vienību pakām ar vērtību līdz 150 €, un kopš 2026. gada 1. novembra — 2 € Savienības apstrādes maksa par vienību neatkarīgi no vērtības. Vienība ir preces ar vienādu tarifa klasifikāciju, aprakstu un, kur nepieciešams, izcelsmi. ES PVN zonā jāmaksā arī importa PVN, ja vien tas netika iekasēts pirkuma brīdī caur IOSS. 2026. gada 22. oktobrī CNE informēja pārdevējus, ka savos ES maršrutos no 26. oktobra iekasē no viņiem 2 € maksu iepriekš par katru tarifa kodu katrā pakā, papildus 3 € muitas nodevai, ko tāpat iekasē kopš jūlija, un veic muitošanu pēc pārdevēja deklarētajiem datiem. Paziņojumā nekas nav teikts par PVN vai summām, ko jums varētu prasīt piegādājošais pārvadātājs. Citur maksājamais ir atkarīgs no jūsu valsts: skatiet [muitā aizturētas pakas](guide:customs).

**Kavējumi.** Ziņas par maršrutu kavējumiem, piemēram, streikiem vai sliktiem laikapstākļiem ārzemēs, CNE publicē savā ziņu lapā ķīniešu valodā (新闻公告).

## CNE Express paka neatjaunojas, pazudusi vai atgriezta

CNE klienti ir pārdevēji, kas pasūtījuši piegādi: ja paka kavējas, pazudusi, bojāta vai atgriezta, vispirms sazinieties ar pārdevēju vai tirdzniecības platformu.

**Vēl nekā nav.** Ja CNE izsekotājs neko neatrod, CNE vēl nav ieraksta par šo numuru: Peek rāda "Waiting for CNE Express" un turpina pārbaudīt. Ja pēc divām dienām CNE joprojām nepazīst numuru un neviens izsekošanas serviss to neatrod, Peek par to informē un piebilst, ka sūtījums no ārvalstīm var parādīties tikai pēc vairākām dienām. `Not delivered` nozīmē, ka paka vēl nav izsūtīta (未发送 CNE ķīniešu lapā); Peek tad rāda jaunākās rindiņas statusu, piemēram, "Label created" ierakstam `Parcel Infomation Received`. Ja pēc dažām dienām nekas nemainās, pārbaudiet numuru pie pārdevēja.

**Dienām nav atjauninājumu.** Kad paka, kas joprojām ir ceļā, četras dienas nesaņem jaunu rindiņu, Peek atzīmē to ar pēdējās rindiņas dienu ("No tracking update since Mon 12 Oct") un atgādina, ka pakas bieži klusē garos lidojumos, muitā vai nedēļas nogalē; pēc trim nedēļām bez jaunumiem tas iesaka jautāt pārdevējam. Kamēr Peek seko pakai CNE izsekotājā, piezīme pievieno saiti "Get help from CNE Express" uz CNE kontaktu lapu. Paka, kas joprojām rāda "Label created", nesaņem ne piezīmi, ne saiti: Peek saka "The sender hasn’t handed it to CNE Express yet." Skatiet [kāpēc izsekošana pārstāj atjaunoties](guide:tracking-not-updating) un [paku izsekošana no Ķīnas](guide:tracking-from-china).

**Muitā.** `Customs inspection` (扣关, aizturēta muitā) vai `The shipment is picked up by customs broker` nozīmē, ka paka ir muitā. CNE to muito pēc pārdevēja deklarētajiem datiem, tāpēc vispirms jautājiet pārdevējam, ja tā tur paliek.

**Pazudusi, iznīcināta, nepareiza adrese vai atgriezta.** Ja parādās `Lost`, `Destroyed` vai `Invalid address`, uzreiz ziņojiet pārdevējam un lūdziet naudas atmaksu vai jaunu paku: pārdevējs pasūtīja CNE, un CNE kārto lietas ar viņu. `Returned` vai `It was returned to customer's address by CNE` nozīmē, ka paka atgriezās pie pārdevēja: lūdziet veikalam to nosūtīt vēlreiz vai atmaksāt naudu. Skatiet [pazudušas pakas](guide:lost-parcel) un [atgriezts sūtītājam](guide:returned-to-sender).

**Piegādāta, bet tās nav.** CNE izsekotājā rindiņa ar `View POD` satur piegādes apliecinājumu, piemēram, fotoattēlu: lai to parādītu, CNE prasa saņēmēja vārdu vai pasta indeksu. Pārbaudiet, kur paka varētu būt atstāta, pajautājiet kaimiņiem un tad ziņojiet pārdevējam. Skatiet [piegādāta, bet nav saņemta](guide:delivered-not-received).

## CNE Express klientu apkalpošana un kontakti

CNE [kontaktu lapā](https://www.cne.com/en/about/contact):

- **Karstā līnija**: 400-021-5600, Ķīnas apkalpošanas numurs, ko CNE sauc par National Service Hotline.
- **Galvenais birojs Šanhajā**: +86 21-5109 6677, 15/F, Block G, Lane 1777, Hualong Road, Qingpu District, Shanghai.
- **Darba laiks**: 08:30 līdz 18:00, no pirmdienas līdz svētdienai. CNE nenorāda laika joslu; tā šķirošanas centri strādā visu diennakti.
- **Tiešsaistes veidlapa**: konsultāciju veidlapa tajā pašā lapā. Izvēlieties veidu `Complaint` un norādiet tālruni, e-pastu, vārdu, izsekošanas numuru un ziņojumu.

CNE nenorāda klientu apkalpošanas e-pastu; pārējie biroji visā Ķīnā apkalpo pārdevējus. Par savu pasūtījumu vispirms jautājiet pārdevējam: CNE pasūtīja viņš, nevis jūs.

## Izsekojiet CNE Express paku ar Peek

[Peek](/) uzreiz nosauc CNE Express pēc 3A5V numura ("Detected carrier"). cne.com izsekošanas saite ar `?no=` piesaista paku CNE Express neatkarīgi no numura formāta; ja saitē ir vairāki numuri, Peek paņem pirmo. Ielīmējiet arī jebkuru citu CNE numuru: Peek seko vairāk nekā 5 500 pārvadātājiem. Kad numura forma atbilst vairākiem pārvadātājiem, Peek rāda "Checking tracking services…", kamēr vaicā; kad neatbilst nevienam, meklē numuru pēc pievienošanas. Ja Peek nenosauc CNE, pieskarieties "Change" un izvēlieties CNE Express sadaļā "All carriers" (meklējot CNE vai 递一物流, to arī atradīsiet), vai izmantojiet "Change carrier" jau pievienotai pakai.

Peek lasa CNE paša izsekošanu: statusu, katru rindiņu ar tās vietu, galamērķa valsti un piegādājošo pārvadātāju, kad CNE nosauc vienu no trim iepriekš minētajiem ar tā numuru. Ierakstu `Arrived at destination` un CNE rindiņu par nodošanu vietējam pārvadātājam tas lasa pēc Pekinas laika, pārējo rindiņu pulksteni nosaka pēc vietas vai pārvadājuma posma un visus laikus rāda jūsu ierīces laika joslā. Tas izlaiž pārdevēja pasūtījuma numuru, piegādājošā pārvadātāja tīmekļa vietni un tālruni, kā arī CNE piegādes apliecinājumu. CNE nesniedz paredzamo piegādes datumu vai svaru.

Kad CNE nosauc piegādājošo pārvadātāju un dod tā numuru, Peek jautā arī tam pārvadātājam: vienam no trim iepriekš minētajiem, jūsu valsts pastam ar pasta sūtījuma numuru (divi burti, deviņi cipari, divi burti) vai tam vienīgajam pārvadātājam, uz kuru norāda šī numura forma. Tiklīdz šis pārvadātājs parāda skenējumu, kas ir vismaz tikpat svaigs kā jaunākais pie CNE, Peek turpina sekot pakai tur un saglabā CNE vēsturi.

Kamēr paka ir atvērta vai tās piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz ik pēc 10 minūtēm un līdz ik pēc 2 minūtēm no plkst. 6:00 pēc jaunākā skenējuma pulksteņa (UTC, ja skenējums nenorāda laika joslu) dienā, kad CNE noskenē paku piegādei, kamēr CNE paša izsekotājs atbild (tikai caur izsekošanas servisiem — reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz ik pēc 15 minūtēm tajā dienā); citādi reizi stundā. Piegādes dienā Peek pēc dažām stundām bez jaunumiem pārbauda retāk. Kad piegādi pārņem cits pārvadātājs, Peek seko tā tempam. Pēc divām dienām bez jaunumiem (12 stundām, kamēr paka joprojām rāda "Label created" vai "Received by carrier") Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie "Label created". Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par "Every scan", "Important steps" vai "Delivery only". Tas nevar sazināties ar CNE vai pārdevēju jūsu vietā.

## Jautājumi par CNE Express izsekošanu

### Vai CNE Express (递一物流) ir uzticams?

Jā. CNE EXPRESS CO LTD (递一国际物流有限公司), dibināts 2003. gadā ar galveno biroju Šanhajā, pārvalda šķirošanas centrus Dzjasinā un Dunguaņā, kas, kā uzņēmums norāda, kopš 2020. gada spēj apstrādāt vairāk nekā 2 miljonus sūtījumu dienā, un piegādā Amazon, eBay, Walmart, TikTok, Temu un SHEIN pārdevēju uzdevumā.

### Kas piegādā CNE Express pakas un kur atrast pēdējās jūdzes numuru?

CNE galīgo piegādi nodod vietējam pasta vai kurjeru partnerim — partneru lapā minēti USPS, Royal Mail, DHL, La Poste, Correos, Poste Italiane, Austrian Post, GLS, DPD, Evri un POST Luxembourg. Meklējiet `Last mile number` sadaļā `Shipment Information` CNE izsekotājā (Peek automātiski seko nodošanām DHL Vācija, Royal Mail, USPS un derīgiem galamērķa pastiem).

### Ko nozīmē „Arrived at destination“ CNE Express izsekošanā?

Jūsu paka ir nolaidusies jūsu valstī, nevis vietējā piegādes nodaļā — pirms nodošanas vietējam pārvadātājam vēl gaidāma šķirošana un importa muita. CNE šo skenējumu reģistrē pēc Pekinas laika, bet vietējie pārvadātāji var izmantot vietējo laiku, tāpēc laika zīmogi var šķist sajaukti.

### Cik ilgi notiek piegāde ar CNE Express?

CNE pakalpojumu lapās norādīti orientējoši laiki: 3 līdz 8 darba dienas CNE Priority Express (uz ASV, Apvienoto Karalisti, Franciju un Vāciju) un 5 līdz 20 darba dienas CNE Standard Express; ņemiet vērā veikala norādīto piegādes termiņu.

### Kā sazināties ar CNE Express par iestrēgušu vai pazudušu paku?

Vispirms jautājiet pārdevējam, jo līgums ar CNE ir viņam. Lai sazinātos tieši ar CNE, zvaniet uz Ķīnas karsto līniju `400-021-5600` vai Šanhajas biroju `+86 21-5109 6677` (08:30 līdz 18:00, no pirmdienas līdz svētdienai, laika josla nav norādīta) vai aizpildiet konsultāciju veidlapu vietnē [cne.com/en/about/contact](https://www.cne.com/en/about/contact) ar veidu `Complaint`.

:::sources
- [CNE: Track your parcel](https://www.cne.com/en/track) – izsekotājs, statusu etiķetes, rindiņas, Shipment Information, View POD
- [CNE: 运单追踪 (izsekošana, ķīniešu val.)](https://www.cne.com/track) – 未发送 un 扣关 aiz angļu etiķetēm
- [CNE: Home](https://www.cne.com/en) – 2003, Šanhaja, vietējie partneri ārzemēs, galamērķi, platformas, karstā līnija
- [CNE: 首页 (sākumlapa, ķīniešu val.)](https://www.cne.com/) – 递一物流, 递一国际物流有限公司
- [CNE: About us](https://www.cne.com/en/about/intro) – šķirošanas centri, jauda virs 2 miljoniem sūtījumu dienā kopš 2020. gada, platformas
- [CNE: Partner](https://www.cne.com/en/about/partner) – globālie loģistikas partneri
- [CNE: Contact us](https://www.cne.com/en/about/contact) – karstā līnija, Šanhajas birojs, darba laiks, konsultāciju veidlapa
- [CNE: Postal Parcel](https://www.cne.com/en/solutions/economyParcel) – CNE pārdotie China Post pakalpojumi
- [CNE: CNE Priority Express](https://www.cne.com/en/solutions/product/36024) – 3 līdz 8 darba dienas, maršruti
- [CNE: CNE Standard Express](https://www.cne.com/en/solutions/product/36025) – 5 līdz 20 darba dienas
- [CNE: 新闻公告 (jaunumi un paziņojumi)](https://www.cne.com/news/notice) – kavējumu paziņojumi pa galamērķiem
- [CNE: 关于欧盟国家2026年11月税改通知 (paziņojums par ES nodokļu izmaiņām)](https://www.cne.com/news/article/rDe4ANa6KYOW) – no 26. oktobra iepriekš no pārdevējiem iekasēti 2 € papildus 3 € par paku un tarifa kodu; muitošana pēc pārdevēja deklarācijas
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € muitas nodeva kopš 2026. gada 1. jūlija, 2 € Savienības apstrādes maksa kopš 2026. gada 1. novembra
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € par vienību neatkarīgi no vērtības, vienības definīcija
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numura forma un saites, formulējumi un kodi (pēdējās jūdzes šķirošana, vietējā stacija un neveiksmīga piegāde), pēdējās jūdzes piegādātāji, laika joslas, nodošana, ko lasa Peek
:::
