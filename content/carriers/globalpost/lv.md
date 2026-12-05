---
title: GlobalPost izsekošana: GP numuri un kas piegādā
description: Izsekojiet GlobalPost (GP…US/GB vai SDC) paku: kāpēc Economy apstājas pēc muitas, vietējie partneri, piegādes laiki, pazudušas pakas un atbalsts.
slug: globalpost-sutijuma-sekosana
published: 2026-12-05
updated: 2026-12-05
---

Izsekojiet GlobalPost paku (daļa no Auctane, ko izmanto ShipStation un Stamps.com pārdevēji), ielīmējot tās `GP` numuru (`GP`, četri pakalpojuma burti, desmit cipari un `US` vai `GB` — vai vecāku etiķeti `SDC` + 15 cipari) augstāk redzamajā laukā vai vietnē goglobalpost.com/tracking. GlobalPost apstrādā pakas savos nosūtīšanas centros un nodod galīgo piegādi vietējam pastam vai kurjeram (norādīts sadaļā "Final Mile Tracking By" tā izsekotājā); GlobalPost Economy izsekošana parasti beidzas pēc importa muitas. Ja paka nav pienākusi 30 dienu laikā kopš nosūtīšanas, vispirms sazinieties ar pārdevēju.

## GlobalPost izsekošanas numurs: kā tas izskatās

Peek atpazīst pašreizējos GlobalPost numurus pēc to formas: GP, četri burti pakalpojumam, desmit cipari, pēc tam US vai GB valstij, no kuras paka nosūtīta. Ar izdomātiem burtiem un cipariem:

| Numurs (izdomāts) | Kas tas ir |
| --- | --- |
| `GPECON4829105736US` | GP, četri burti, desmit cipari un US: GlobalPost paka, nosūtīta no Amerikas Savienotajām Valstīm. |
| `GPSTND4829105736GB` | Tas pats ar galotni GB: nosūtīta no Apvienotās Karalistes. |
| `SDC482910573649182` | SDC un 15 cipari: vecāka GlobalPost etiķete. Peek nenosauc pārvadātāju pēc numura vien: izvēlieties GlobalPost ar "Change". |
| `GPECON482910573US` | Tikai deviņi cipari: Peek neatpazīst nevienu pārvadātāju. Pārbaudiet, vai netrūkst cipara. |
| `LZ482910576US` | ASV pasta sūtījuma numurs, nevis GlobalPost forma: Peek nosauc [USPS](carrier:usps). Ja tam izvēlaties GlobalPost, Peek paziņo, ka tas "doesn’t issue numbers like this one". |

Peek ignorē atstarpes, defises un mazos burtus.

**Kur to atrast.** Pārdevēja nosūtīšanas e-pastā vai jūsu pasūtījuma lapā. Ja nevarat to atrast, skatiet [kā atrast savu izsekošanas numuru](guide:find-tracking-number) un [izsekošanas numuru formāti](guide:tracking-number-formats).

**Otrs numurs.** Sadaļā "Final Mile Tracking By" GlobalPost izsekotājs var norādīt piegādes uzņēmuma paša numuru pakai un var atvērt paku arī pēc šī numura.

## GlobalPost izsekošanas statusu skaidrojums

GlobalPost izsekotājs uzskaita skenējumus no jaunākā, katru ar laiku, formulējumu un pārsvarā vietu, un partneru skenējumus izklāsta saviem vārdiem. Secībā, kādā paka tos sastop:

| GlobalPost norāda | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Label Created` | Pārdevējs ir izveidojis etiķeti. Vēl nekas nav izkustējies. | "Label created" |
| `Data Received` | GlobalPost ir saņēmis pakas datus no pārdevēja, bet pašas pakas vēl nav. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | Partneris to ir noskenējis: USPS ceļā uz GlobalPost vai jūsu valsts pasts. | "In transit" |
| `Arrived at GlobalPost Facility` | GlobalPost nosūtīšanas centrs ir saņēmis paku. USPS skenējumi ceļā uz turieni var būt pirms tam. | "Received by carrier" vai "In transit" pēc agrāka skenējuma ceļā |
| `Departed GlobalPost Facility` | Tā ir atstājusi to centru. | "In transit" |
| `Departed from Origin Country` | Tā ir atstājusi Amerikas Savienotās Valstis vai Apvienoto Karalisti. | "In transit" |
| `In Transit`, `In-Transit` | Ceļā. | "In transit" |
| `Arrived in Destination Country` | Tā ir sasniegusi jūsu valsti. | "In transit" |
| `In Customs` | Tā ir jūsu valsts muitā. | "At customs" |
| `Cleared Customs` | Muita to ir laidusi tālāk. | "In transit" |
| `Out for Delivery` | Šodienas piegādes maršrutā. | "Out for delivery" |
| `Attempted Delivery` | Piegādes uzņēmums mēģināja; neviens nevarēja to saņemt. | "Delivery attempted" |
| `Exception, No Action Required` | Problēma piegādē jūsu valstī, kurai jums nav jārīkojas. | "Needs attention" |
| `Delayed, No Action Required` | Kavējas; no jūsu puses nekas nav jādara. | "Needs attention" |
| `Delivered` | Piegādāta. | "Delivered" |

Rinda var beigties ar GlobalPost piezīmi, ka izsekošanas atjauninājumi var prasīt laiku: teksts pirms tās ir statuss. Jebkuru citu rindu Peek lasa pēc tās teksta ar noteikumiem, ko izmanto ikvienam pārvadātājam; nepazīstama rinda tiek parādīta tā, kā rakstīta.

**Atgriešanas.** GlobalPost izsekotājs rāda atgriešanu kā piegādi: atpakaļ nosūtīta paka arī beidzas ar `Delivered` nosūtītāja pilsētā. Kad tā pilsēta ir citā valstī nekā jūsējā, Peek rāda "Returned to sender".

## Kas piegādā GlobalPost pakas jūsu valstī

Economy un Standard pakas GlobalPost nodod pasta pārvadātājam, piemēram, USPS, ceļam uz ārzemēm. Tā lapās nav nosaukti piegādes partneri pa valstīm, bet izsekotājs to var parādīt kopā ar partnera numuru.

**Ko rāda izsekošana, ir atkarīgs no pakalpojuma**, kuru izvēlējās pārdevējs:

| Pakalpojums | Izsekošana | Muitas nodokļi un nodokļi | Laiks, ko GlobalPost norāda pārdevējam |
| --- | --- | --- | --- |
| Economy | līdz jūsu valstij, kamēr iziet muitu | maksājat jūs | 10 līdz 14 darba dienas |
| Standard | līdz jūsu durvīm | maksājat jūs | 6 līdz 10 darba dienas |
| Plus, Plus – Duties & Taxes Included | līdz jūsu durvīm | maksā pārdevējs | 5 līdz 8 darba dienas |
| Flat Rate (iepriekš Go) | līdz jūsu durvīm | pārdevēja cenā | 6 līdz 10 darba dienas |

No ASV Plus sasniedz vairāk nekā 30 valstis, tostarp Apvienoto Karalisti, Īriju, Kanādu un Austrāliju; Flat Rate aptver Kanādu, Austrāliju, Jaunzēlandi, Honkongu un Meksiku. Neesat pārliecināts, kurš tas ir? Jautājiet pārdevējam.

**Neveiksmīga piegāde un saņemšana.** Uzņēmums, kas piegādā jūsu valstī, veic mēģinājumus un glabā neizņemtu paku: jautājiet tam ar tā numuru. Skatiet [neveiksmīga piegāde](guide:missed-delivery), [neizņemtās pakas](guide:uncollected-parcel) un pastu lapas: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Muita.** Economy un Standard gadījumā muitas nodokļus un nodokļus maksājat jūs ("Delivered Duties Unpaid"). Īrijā un pārējā ES precēm, kas pirktas tiešsaistē ārpus ES, kopš 2026. gada 1. jūlija piemēro €3 muitas nodokli par produkta veidu pakām līdz €150 vērtībā, bet kopš 2026. gada 1. novembra — €2 Savienības apstrādes maksu par produkta veidu neatkarīgi no vērtības. ES PVN zonā jāmaksā arī importa PVN, ja vien tas netika iekasēts pirkuma brīdī caur IOSS. Ziemeļīrija muitas un preču PVN nolūkos skaitās ES teritorija, norāda Eiropas Komisija. GlobalPost pakalpojumu lapās nav teikts, kā tiek iekasēta €2 maksa: jautājiet pārdevējam, vai jūsu cena to ietvēra. Citur skatiet [muitā aizturētās pakas](guide:customs).

## GlobalPost paka neatjauninās, pazudusi vai atgriezta

**Vēl nekas.** Kamēr GlobalPost izsekotājā nav rindas šim numuram, Peek rāda "Waiting for GlobalPost" un turpina pārbaudīt. Ja pēc divām dienām GlobalPost joprojām nezina numuru un to neatrod arī neviens izsekošanas pakalpojums, Peek saka: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Ar `Label Created` vien paka, iespējams, vēl nav nonākusi līdz GlobalPost. Ja pēc dažām dienām nekas neparādās, jautājiet pārdevējam, vai tā tika nosūtīta.

**Dienām nav atjauninājumu.** GlobalPost norāda, ka atjauninājumi starptautiskiem sūtījumiem var prasīt laiku un ka laikapstākļi, svētki, streiki un muita var tos kavēt. Economy gadījumā izsekošana beidzas pēc muitas jūsu valstī. Kad vēl ceļā esošai pakai četras dienas nav jauna skenējuma, Peek to atzīmē ar pēdējā skenējuma dienu ("No tracking update since Mon 12 Oct") un piezīmi, ka pakas bieži apklust garos lidojumos, muitā vai nedēļas nogalē; pēc trim nedēļām bez jaunumiem piezīme iesaka tā vietā jautāt pārdevējam. Piezīme dod saiti uz GlobalPost atbalsta lapu ("Get help from GlobalPost") vai uz piegādes uzņēmuma palīdzības lapu, tiklīdz Peek seko pakai tur un šo lapu zina. Paka, kas joprojām rāda "Label created", nesaņem ne piezīmi, ne saiti: Peek saka "The sender hasn’t handed it to GlobalPost yet." Skatiet [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating).

**Nav pienākusi pēc 30 dienām.** GlobalPost lūdz sazināties ar pārdevēju, ja paka nav pienākusi 30 dienu laikā kopš nosūtīšanas datuma: pārdevējs var to pārbaudīt un 90 dienu laikā kopš nosūtīšanas iesniegt prasību GlobalPost. Prasības izskatīšana aizņem līdz trim nedēļām. Skatiet [pazudušas pakas](guide:lost-parcel).

**Piegādāta, bet nekas neatnāca.** Jautājiet izsekošanā nosauktajam piegādes uzņēmumam, tad pārdevējam. Skatiet [piegādāta, bet nesaņemta](guide:delivered-not-received).

**Nepiegādājama vai atgriezta.** GlobalPost nosauc ierastos cēloņus: nepareiza vai nepilnīga adrese, nesamaksāti muitas nodokļi vai nodokļi, nepamanīti muitas paziņojumi, aizliegtas preces vai paka, kuru nevar atmuitot valstī. Tad to apstrādā galamērķa valsts pasts: vairumā gadījumu tā atgriežas pie pārdevēja vai gaida vietējā pastā. GlobalPost nevar norādīt atgriešanas datumu un no pasta nesaņem tai jaunu izsekošanas numuru. Tā noteikumi neiekļauj nepiegādājamas pakas prasībās, tāpēc jautājiet pārdevējam par naudas atmaksu vai jaunu paku. Skatiet [atgriezta nosūtītājam](guide:returned-to-sender).

## GlobalPost klientu atbalsts un kontakti

GlobalPost klientu atbalsts atbild uz info@goglobalpost.com un pa tālruni (888) 899-1255, no pirmdienas līdz piektdienai no plkst. 6:00 līdz 18:00 pēc Klusā okeāna laika (Pacific time). Tā [saziņas forma](https://www.goglobalpost.com/contact-support/) pieņem arī saņēmējus: izvēlieties "Recipient" un ievadiet izsekošanas numuru. GlobalPost norāda, ka tā atbalsta komanda redz to pašu informāciju, ko izsekošanas lapa.

Par paku, kas nav pienākusi, GlobalPost vispirms novirza pie pārdevēja: pārdevējs pasūtīja piegādi un iesniedz jebkādu prasību. Paka no Ķīnas, kas nosūtīta ar China Post, nav GlobalPost sūtījums, norāda GlobalPost: jautājiet nosūtītājam.

## Izsekojiet GlobalPost paku ar Peek

[Peek](/) uzreiz nosauc GlobalPost pēc GP numura ("Detected carrier") un jautā GlobalPost izsekotājam pēc šī numura vien: pasta indekss vai konts nav vajadzīgs. Darbojas arī saite no GlobalPost izsekotāja. Vecākam SDC numuram izvēlieties GlobalPost ar "Change". Ja jums ir tikai piegādes uzņēmuma numurs, ielīmējiet to tik un tā: Peek seko vairāk nekā 5 500 pārvadātājiem.

Peek rāda statusu, katru skenējumu ar tā vietu, galamērķa valsti un piegādes uzņēmumu ar tā numuru, kad GlobalPost tos nosauc. Tas izlaiž progresa joslu, nosūtītāja un jūsu pilsētas, kā arī pasta indeksus. GlobalPost nesniedz paredzamo piegādes datumu, svaru vai piegādes apliecinājumu, tāpēc Peek neko no tā nerāda. "Open the GlobalPost website" atver numuru GlobalPost izsekotājā.

GlobalPost laikos nav norādīta laika josla: Peek katru skenējumu lasa pēc tā vietas vai pakas posma pulksteņa un parāda to jūsu ierīces laika joslā; vietnē peektracker.com un iPhone un Android lietotnēs vēsture beidzas ar "Times are in your time zone:" un tās nosaukumu.

Kad GlobalPost nosauc piegādes uzņēmumu, ko Peek pazīst ar šo nosaukumu, pakas kartītē parādās "Delivery with" ar šo uzņēmumu un aiz GP numura tiek parādīts tā numurs, un Peek jautā arī šim uzņēmumam. Kamēr tam uzņēmumam ir tikai iepriekšējs paziņojums par paku bez sava skenējuma, kartītē tā vietā rakstīts "Announced to …, not received yet". Ar numuru, bet bez Peek pazīstama uzņēmuma Peek jautā jūsu valsts pastam par pasta sūtījuma numuru vai tam vienam pārvadātājam, uz kuru norāda numura forma. Tiklīdz šim uzņēmumam ir skenējums, kas ir vismaz tikpat svaigs kā GlobalPost jaunākais, Peek seko pakai tur un saglabā GlobalPost vēsturi.

Kamēr paka ir atvērta vai tās piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz pat ik pēc 10 minūtēm un līdz pat ik pēc 2 minūtēm (ik pēc 5, kad GlobalPost izsekotājs jāatver pārlūkprogrammā) no plkst. 6:00 pēc vietējā laika dienā, kad paka tiek nodota piegādei, kamēr atbild paša GlobalPost izsekotājs (tikai caur izsekošanas pakalpojumiem — katru stundu, ik pēc 3 stundām pēc klusas dienas un līdz pat ik pēc 15 minūtēm tajā dienā); citādi, un pēc divām dienām bez jaunumiem (12 stundas, kamēr paka joprojām rāda "Label created" vai "Received by carrier"), tas pārbauda katru stundu, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem uz "Label created". Kad Peek seko pakai pie piegādes uzņēmuma, tas ievēro tā uzņēmuma tempu. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par "Every scan", "Important steps" vai "Delivery only". Peek nevar sazināties ar GlobalPost vai pārdevēju jūsu vietā.

## Jautājumi par GlobalPost izsekošanu

### Vai GlobalPost ir uzticams un kā izskatās GP izsekošanas numurs?

Jā: GlobalPost ir daļa no Auctane, sūta uz vairāk nekā 220 valstīm caur tādām platformām kā ShipStation un Stamps.com un norāda, ka ir piegādājis vairāk nekā 60 miljonus sūtījumu. Pašreizējiem numuriem ir 18 rakstzīmes — `GP`, četri burti pakalpojumam, desmit cipari un `US` vai `GB` — savukārt vecākas etiķetes sākas ar `SDC` un 15 cipariem.

### Kāpēc mana GlobalPost Economy izsekošana apstājās pēc muitas?

GlobalPost Economy izsekošana beidzas, tiklīdz paka ierodas jūsu valstī un iziet muitu, tāpēc paka tik un tā var pienākt bez turpmākiem atjauninājumiem. Standard, Plus un Flat Rate ietver izsekošanu no durvīm līdz durvīm; pārbaudiet "Final Mile Tracking By" GlobalPost izsekotājā, lai atrastu vietējā pārvadātāja numuru.

### Kas piegādā GlobalPost pakas manā valstī?

Vietējais pasta vai komerciālais pārvadātājs jūsu galamērķa valstī. GlobalPost izsekotājs var parādīt pārvadātāju un tā paša izsekošanas numuru sadaļā "Final Mile Tracking By", un Peek jautā arī šim pārvadātājam, kad to pazīst, vai jūsu valsts pastam par pasta sūtījuma numuru.

### Cik ilgu laiku aizņem GlobalPost piegāde?

GlobalPost norāda 5 līdz 6 dienas uz tuvām valstīm un līdz 20 dienām tālāk; pārdevējiem tas norāda 10 līdz 14 darba dienas Economy, 6 līdz 10 Standard un Flat Rate un 5 līdz 8 Plus (muitas nodokļi un nodokļi iekļauti) kopš brīža, kad nosūtīšanas centrs apstrādā paku.

### Kā sazināties ar GlobalPost vai ziņot par pazudušu paku?

Rakstiet uz `info@goglobalpost.com`, zvaniet `(888) 899-1255` (pirmdiena–piektdiena, 6:00–18:00 Pacific time) vai izmantojiet opciju "Recipient" lapā [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/). Ja jūsu paka nav pienākusi 30 dienu laikā kopš nosūtīšanas, GlobalPost lūdz saņēmējus vispirms sazināties ar pārdevēju, jo pārdevējs iesniedz prasību 90 dienu laikā.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, kā tas darbojas, izsekošana, kavējumi, piegādes laiki, atgriešanas, prasības, nav prasību par nepiegādājamām pakām
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – pakalpojumu salīdzinājums: izsekošana, muitas nodokļi, tranzīta laiki
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – e-pasts, tālrunis, darba laiks, forma, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – valstis, piegādātie sūtījumi
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – izsekotājs
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – nosūtīšanas centri, tranzīta laiks kā aptuvens novērtējums
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 muitas nodoklis par produkta veidu līdz €150, €2 Savienības apstrādes maksa, datumi
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 par produkta veidu neatkarīgi no vērtības
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – numuru formas, formulējumi, piegādes partneris, atgriešanas, pulksteņi
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – USPS numura forma, nodošana piegādes uzņēmumam
:::
