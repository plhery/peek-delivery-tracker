---
title: Meiteshun izsekošana: AMTS numuri, skeni un palīdzība
description: Sekojiet Meiteshun Logistics (MTSCN / 美特顺) sūtījumam no Šeņdžeņas: AMTS…FS numuri, iepriekš ierakstīti soļi, vietējā piegāde un kontakti.
slug: meiteshun-sutijuma-sekosana
published: 2026-11-29
updated: 2026-11-29
---

Meiteshun Logistics (MTSCN, 深圳市美特顺物流有限公司) ir pārrobežu ekspeditors Šeņdžeņā, Ķīnā, kura pavadzīmes sastāv no `AMTS`, deviņiem cipariem un `FS`. Ielīmējiet savu `AMTS…FS` numuru lodziņā augstāk, lai izsekotu pasūtījumu un izfiltrētu iepriekš ierakstītos soļus: Meiteshun izsekošanas sistēma ieraksta visu sūtījuma laika joslu — ieskaitot `Delivered` — jau pasūtījuma izveides brīdī, tāpēc rinda `Delivered` tās lapā pati par sevi nepierāda, ka sūtījums ir pienācis.

## Meiteshun izsekošanas numurs: kā tas izskatās

Meiteshun pavadzīmes ir AMTS, deviņi cipari un FS. Ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `AMTS000000017FS` | AMTS, deviņi cipari un FS: Meiteshun pavadzīme. |
| `AMTS00000001FS` | Tikai astoņi cipari: neatbilst Meiteshun formātam. Pārbaudiet, vai netrūkst cipara. |
| `RR482910576CN` | Divi burti, deviņi cipari un CN: [China Post](carrier:china-post) numurs, nevis Meiteshun. |

Mazie burti un atstarpes nav svarīgi, ielīmējot numuru Peek.

**Kur to atrast.** Pārdevējs piesaka sūtījumu Meiteshun un nodod numuru jums. Ja nevarat to atrast, skatiet [kā atrast savu izsekošanas numuru](guide:find-tracking-number).

**Veikala atsauce.** Meiteshun izsekošanas sistēma atrod pasūtījumu arī pēc paša pārdevēja atsauces, ievadītas precīzi tā, kā tā tika norādīta ar visām defisēm, un pēc tam parāda AMTS numuru.

**Saite ar skaitļiem nosaukuma vietā.** Meiteshun izsekošanas sistēma darbojas uz plikas servera skaitliskās adreses parastā HTTP režīmā, nevis uz tīmekļa domēna. Saitei uz to šī skaitliskā adrese ir vietnes nosaukuma vietā, un tajā ir `trackIndex.htm`, `documentCode=` un jūsu numurs vai atsauce: varat to ielīmēt Peek tieši tādu, kāda tā ir.

## Meiteshun izsekošanas statusu skaidrojums

Katrs Meiteshun pasūtījums norit pēc viena scenārija, un lielākā daļa tā soļu tiek ierakstīti iepriekš (skatiet zemāk). Formulējumi tādā secībā, kādā scenārijs rit, kopā ar to, ko Peek rāda, kamēr katrs no tiem ir jaunākais:

| Meiteshun saka | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `The package has been collected and is ready to be sent to the distribution center` | Pirmais solis: Meiteshun savākšana Šeņdžeņā. | „Received by carrier“ |
| `item inbound in sorting center` | Šķirošanas centrā, ar vietu `ShenZhen`. | „In transit“ |
| `item outbound in sorting center` | Izbrauc no tā šķirošanas centra. | „In transit“ |
| `Arriving at the terminal` | Lidostas terminālī, ar vietu `Hong Kong`. | „In transit“ |
| `Leaving the terminal, the airline will take off` | Lidojums izlido no Honkongas. | „In transit“ |
| `Arriving at the destination country` | Nolaidies jūsu valstī, kas norādīta ar divu burtu kodu (`US` Amerikas Savienotajām Valstīm). | „In transit“ |
| `Customs clearanceisin progress` | Importa muitošana jūsu valstī. Trūkstošās atstarpes nāk no Meiteshun. | „At customs“ |
| `Customs clearance completed` | Izgājis muitu un atkal ceļā. | „In transit“ |
| `Arriving at the mail processing center` | Apstrādes centrā jūsu valstī. | „In transit“ |
| `Arrive at the sorting and distribution center` | Šķirošanas centrā netālu no jums, ar jūsu pilsētu vai reģionu. | „In transit“ |
| `package is on the way` | Solis pirms piegādes. Tas nenozīmē, ka sūtījums jau nodots kurjeram piegādei. | „In transit“ |
| `Delivered` | Scenārija pēdējais solis (skatiet zemāk). | „Delivered“, ja vien Peek soli neaiztur (skatiet zemāk) |

Pasūtījumam vēl bez soļiem platforma viena pati ieraksta `货物电子信息已经收到`: „preču elektroniskā informācija ir saņemta“. Pārdevējs ir izveidojis pasūtījumu, bet sūtījumu vēl neviens nav noskenējis; Peek parāda rindu ķīniešu valodā zem „Label created“.

Soļa vieta ir sākumā pirms komata, un soļi jūsu valstī pēc teksta pievieno jūsu pilsētu vai reģionu un pasta indeksu. Katrs laiks ir pēc Pekinas pulksteņa, arī soļiem jūsu valstī: solis plkst. 21:00 Meiteshun izsekošanā ir pēcpusdiena Londonā un rīts Ņujorkā.

**Iepriekš ierakstīti soļi.** Meiteshun uztur savu izsekošanu uz Hualei (华磊) ekspeditoru platformas, ko izmanto arī citi Ķīnas ekspeditori, piemēram, [Pengyou](carrier:pengyou). Pie Meiteshun visi pasūtījuma soļi tiek ierakstīti tā izveides brīdī, katrs ar plānoto laiku — no savākšanas līdz `Delivered`. Tā ir prognoze, nevis jūsu sūtījuma skenējumi: tie norāda, kur sūtījumam bija plānots atrasties konkrētā datumā. Izsekošanas dienesti, kas kopē Meiteshun ierakstu, rāda tos pašus soļus.

## Kurš piegādā Meiteshun sūtījumus

Meiteshun soļi jūsu valstī nenosauc uzņēmumu, kas tajā piegādā. Pakalpojuma nosaukums ierakstos ir MTS全球小包, MTS global small parcel. Meiteshun izsekošanas lapā numurs zem 渠道转单号 (nodošanas numurs) vai zem 跟踪号码 (izsekošanas numurs), ja tas nav jūsu AMTS numurs, var būt piegādājošā uzņēmuma numurs: pievienojiet to Peek kā atsevišķu sūtījumu.

Peek neatrada Meiteshun piegādes termiņus nedz arī noteikumus par piegādes mēģinājumiem, saņemšanas punktiem vai glabāšanas laiku. Pajautājiet pārdevējam, kurš uzņēmums piegādā jūsu pasūtījumu, un palūdziet tā numuru: izšķiroša ir tā uzņēmuma izsekošana un noteikumi. Ja jums prasa importa maksājumus, kuros ES tagad ietilpst €2 apstrādes maksa par katru preces veidu neatkarīgi no sūtījuma vērtības (spēkā kopš 2026. gada 1. novembra), skatiet [muitā aizturēti sūtījumi](guide:customs).

## Meiteshun sūtījums nepienāk vai izsekošana stāv uz vietas

**„Delivered“, bet nekas neatnāca.** Šis solis var būt scenārija prognoze, nevis skenējums. Paziņojiet pārdevējam, ka sūtījums nav pienācis, un lūdziet piegādājošā uzņēmuma numuru. Vairāk sadaļā [piegādāts, bet nav saņemts](guide:delivered-not-received).

**Katrs solis laikā, bet sūtījuma nav.** Soļi tika ierakstīti pasūtījuma izveides brīdī, tāpēc tie rāda plānu, nevis sūtījuma atrašanās vietu. Vadīties vajag pēc veikala dotās piegādes prognozes un jautāt pārdevējam, tiklīdz tā beidzas.

**Iestrēdzis Šeņdžeņā Peek lietotnē.** Ja Peek rāda tikai pirmos soļus Šeņdžeņā, kamēr pārdevēja atsūtītā izsekošanas saite rāda vairāk, Peek skenējumos iztrūkstošie soļi tika ierakstīti iepriekš vai ir datēti pēc Peek pārbaudes brīža (skatiet zemāk). Iepriekš ierakstīts solis nekad netiek skaitīts kā skenējums: tas nemaina statusu vai paredzamo datumu un nesūta paziņojumu. Līdz sūtījuma piegādei vai atgriešanai Peek sāk izsekošanas vēsturi ar tekstu „Meiteshun Logistics’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ un aizturētos soļus rāda pelēkus zem „Show them“, katru ar „Predicted for“ un tā dienu, kamēr tā nav pienākusi, vai „Written in advance for“, kad tā pagājusi. Ja kāds no šiem soļiem ir piegāde, kuras laiks pienācis, un neviens skenējums nerāda, ka sūtījums piegādāts vai atgriezts, Peek zem statusa pievieno: „Meiteshun Logistics’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.“ Apskatiet Meiteshun izsekošanas lapā, vai tur norādīts jūsu valstī piegādājošais uzņēmums un tā izsekošanas numurs; ja nē, jautājiet pārdevējam. Vairāk sadaļās [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating) un [sūtījuma no Ķīnas izsekošana](guide:tracking-from-china).

**Nekas nav atrasts.** Numuram, ko tā nepazīst, Meiteshun izsekošanas sistēma parāda numuru kā atsauci ar visiem pārējiem laukiem tukšiem. Peek uztver šo atbildi kā neatrastu: tas rāda „Waiting for Meiteshun Logistics“ un pēc divām dienām „Check the tracking number“. Pārbaudiet numuru pie pārdevēja.

**Pazudis, bojāts vai atgriezts sūtījums.** Sūtījumu pie Meiteshun pieteica pārdevējs, tāpēc lūdziet naudas atmaksu vai jaunu sūtījumu pārdevējam vai tirdzniecības vietnei. Skatiet [pazuduši sūtījumi](guide:lost-parcel) un [atgriezts sūtītājam](guide:returned-to-sender).

## Meiteshun kontakttālrunis un klientu serviss

Par visu, kas attiecas uz pasūtījumu, vispirms jautājiet pārdevējam: sūtījumu Meiteshun pieteica tas. Ja pārdevējs neatbild, vērsieties tirdzniecības vietnē. Ja nepalīdz neviens no tiem, 17TRACK lapa par Meiteshun norāda e-pasta adresi szmeiteshun@163.com, tīmekļa vietni mtswl.com.cn un biroju Šeņdžeņas Longgang rajonā, bet bez tālruņa numura (nolasīts 2026. gada 10. novembrī): rakstiet, norādot savu AMTS numuru un pārdevēja nosaukumu.

## Izsekojiet Meiteshun sūtījumu ar Peek

[Peek](/) atpazīst Meiteshun numuru pēc tā formas: AMTS, deviņi cipari un FS, ko neizmanto neviens cits pārvadātājs tā katalogā. Var ielīmēt arī saiti uz Meiteshun izsekošanu ar `documentCode=` un numuru vai pārdevēja atsauci. 22 rakstzīmju atsaucei, kas sākas ar `N20` (datums, laiks un septiņi cipari), Peek jautā tieši Meiteshun un izvēlas to, kad Meiteshun to atpazīst. Citas pārdevēja atsauces Peek pēc formas nevar noteikt: ielīmējiet tās tik un tā, jo Peek seko vairāk nekā 5500 pārvadātājiem, tad spiediet „Change“ un izvēlieties Meiteshun Logistics (meklēšana pēc 美特顺 vai MTSCN arī to atrod), vai izmantojiet „Change carrier“ jau pievienotam sūtījumam. Tad Peek parāda arī pasūtījuma AMTS numuru. Tomēr Peek noņem defises — gan ierakstītas, gan saitē — tāpēc atsauci ar defisēm meklējiet pašas Meiteshun izsekošanā.

Peek nolasa pašas Meiteshun izsekošanu un rāda statusu, katru skenējumu ar tā vietu un galamērķa valsti. Skenējumi tiek rādīti tā, kā Meiteshun tos raksta: `Customs clearanceisin progress` tiek uzskatīts par muitu un `package is on the way` par ceļā, nevis par piegādē. Peek saglabā jūsu pilsētu no soļiem jūsu valstī un izlaiž pasta indeksu. Skenējumu laiki tiek lasīti pēc Pekinas laika un rādīti jūsu ierīces laika joslā. Peek izlaiž vārdus, adresi, svaru, maksas, parakstu un piegādes apliecinājumu, ko var saturēt Meiteshun ieraksts, un nerāda paredzamo piegādes datumu, jo Meiteshun to nedod.

Peek aiztur ikvienu soli, kas ierakstīts vairāk nekā divpadsmit stundas pirms tajā norādītā laika, kā arī jebkuru soli ar datumu pēc pārbaudes brīža Pekinas laikā. Tas vadās pēc saglabātajiem soļiem, nevis pēc ieraksta kopsavilkuma statusa. Kad viss pasūtījuma scenārijs tika ierakstīts tā izveides brīdī, Peek saglabā tikai soļus, kas datēti pirms tā brīža vai līdz sešām stundām pēc tā, tāpēc toreiz ierakstītais `Delivered` tiek aizturēts. Kad Peek nākas lasīt lapu `trackIndex.htm`, jo izsekošanas vaicājums numuram neatgriež soļus, tur tas aiztur katru `Delivered`: šī lapa nerāda, kad solis tika ierakstīts. Pasūtījumam, kuram visi soļi ir aizturēti, Peek vēl nav izsekošanas vēstures un tas rāda „Waiting for Meiteshun Logistics“ bez lūguma pārbaudīt numuru: Peek iepriekš ierakstītos soļus uzskata par zīmi, ka Meiteshun pasūtījums ir zināms, tāpat kā sūtījumu bez skenējuma, un turpina jautāt Meiteshun izsekošanai. Neatkarīgi no tā, vai Peek aiztur daļu soļu vai visus, tas noliek malā arī izsekošanas dienestu veidotās šo soļu kopijas.

Peek seko sūtījumam Meiteshun izsekošanā. Meiteshun ieraksti nekad nenosauc pārvadātāju, kas piegādā ārvalstīs, tāpēc Peek neveic nodošanu tālāk: pievienojiet no pārdevēja saņemto piegādājošā pārvadātāja numuru kā atsevišķu sūtījumu.

Kamēr sūtījums jums ir atvērts, vai tā piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz ik pēc 10 minūtēm un līdz ik pēc 2 minūtēm dienā, kad sūtījums nonāk piegādē (no plkst. 6:00 pēc vietējā laika vai, ja pārvadātājs norāda laika logu, pusstundu pirms tā sākuma), kamēr atbild pašas Meiteshun izsekošana — lai gan neviens zināms Meiteshun solis šo statusu nedod. Citādi tas pārbauda reizi stundā. Caur izsekošanas dienestiem pārbaude notiek reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz ik pēc 15 minūtēm piegādes dienā ar to pašu nosacījumu. Pēc divām dienām bez jaunumiem (vai pēc 12 stundām, kamēr sūtījums vēl rāda „Label created“ vai „Received by carrier“) tas pārbauda reizi stundā, ko pasūtījums ar izveides brīdī ierakstītu scenāriju drīz sasniedz, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par katru skenējumu, tikai svarīgiem soļiem vai „Delivery only“, un nevar jūsu vietā sazināties ar Meiteshun vai pārdevēju.

## Jautājumi par Meiteshun izsekošanu

### Kas ir Meiteshun Logistics (MTSCN / 美特顺)?

Tas ir 深圳市美特顺物流有限公司 (Shenzhen Meiteshun Logistics), kravu ekspeditors Šeņdžeņā, Ķīnā. Tā pavadzīmju numuri ir `AMTS`, deviņi cipari un `FS`, un ierakstos norādīts pakalpojuma nosaukums MTS全球小包.

### Vai AMTS…FS izsekošanas numurs pieder China Post?

Nē. `AMTS`, deviņi cipari un `FS` ir Meiteshun formāts (astoņi cipari nozīmē trūkstošu ciparu). Starptautiskie China Post numuri sastāv no diviem burtiem, deviņiem cipariem un `CN`.

### Kāpēc Meiteshun rāda „Delivered“, ja mans sūtījums nav pienācis?

Meiteshun Hualei izsekošanas sistēma pasūtījuma izveides brīdī ieraksta visu plānoto laika joslu, ieskaitot piegādi. Peek aiztur šos prognozētos soļus, lai tie neradītu viltus brīdinājumus; paziņojiet pārdevējam, ka sūtījums nav pienācis, un lūdziet vietējā pārvadātāja numuru.

### Kurš manā valstī piegādā Meiteshun (MTSCN) sūtījumus?

Meiteshun soļi nekad nenosauc vietējo piegādes uzņēmumu. Pārbaudiet Meiteshun izsekošanas lapā sadaļas 渠道转单号 (nodošanas numurs) vai 跟踪号码, vai tur nav otrs izsekošanas numurs, vai pajautājiet pārdevējam, kurš uzņēmums piegādā vietējā līmenī, un pievienojiet šo numuru Peek.

### Kā sazināties ar Meiteshun Logistics par pazudušu sūtījumu?

Sāciet ar pārdevēju (vai tirdzniecības vietni), jo sūtījumu pieteica pārdevējs. Ja neviens neatbild, 17TRACK norāda szmeiteshun@163.com un tīmekļa vietni mtswl.com.cn (Šeņdžeņas Longgang birojs, bez tālruņa numura); iekļaujiet savu `AMTS` numuru un pārdevēja nosaukumu.

:::sources
- [17TRACK: MTSCN tracking](https://www.17track.net/en/carriers/mtscn) – e-pasta adrese, tīmekļa vietne un Šeņdžeņas birojs norādīti Meiteshun, bez tālruņa
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 Savienības apstrādes maksa no 2026. gada 1. novembra
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 par attālināti pārdota produkta veidu neatkarīgi no vērtības, skaitīts par deklarācijas rindu (pa vienai uz katru produkta veidu) tāpat kā €3 muita
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – uzņēmuma nosaukums, Hualei platforma, AMTS numura forma, izsekošanas sistēma un tās saites, meklēšana pēc atsauces, scenārijs un tā formulējumi, vietas un Pekinas laiks, iepriekš ierakstīti soļi, atbilde nezināmam numuram, platformas ķīniešu rinda, pakalpojuma nosaukums, neviena piegādes uzņēmuma soļos, izsekošanas lapas nodošanas un izsekošanas numura kolonnas, ko Peek rāda, aiztur un izlaiž
:::
