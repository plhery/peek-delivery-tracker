---
title: Shouwu sekimas: SWECN…YQ numeriai, būsenos ir pristatymas
description: Sekite Shouwu International (守务国际) siuntą iš Kinijos: kaip atrodo SWECN…YQ numeris, ką reiškia būsenos ir kas pristato siuntą Europoje bei JAV.
slug: shouwu-siuntos-sekimas
published: 2026-11-29
updated: 2026-11-29
---

Shouwu International (守务国际, taip pat SWE) yra Šanchajaus logistikos bendrovė, siunčianti internetinių pardavėjų Kinijoje siuntas į Europą ir Jungtines Valstijas, kur jas pristato vietinis paštas arba kurjeris. Jei parduotuvė išsiuntė jūsų užsakymą per Shouwu, numeris prasideda SWECN ir baigiasi YQ: įklijuokite jį į laukelį viršuje arba Shouwu sekimo svetainėje adresu [admin.shshouwu.com](https://admin.shshouwu.com/track.html). Numerį parduotuvė pateikia su jūsų užsakymo išsiuntimo informacija.

## Shouwu sekimo numeris: kaip jis atrodo

Shouwu važtaraščiai sudaryti iš SWECN, dvylikos skaitmenų ir YQ — iš viso 19 simbolių. Su išgalvotais skaitmenimis:

| Numeris | Kas tai yra |
| --- | --- |
| `SWECN482910573649YQ` | SWECN, dvylika skaitmenų ir YQ: Shouwu važtaraštis. |
| `SWECN48291057364YQ` | Tik vienuolika skaitmenų: neatitinka Shouwu formato. Patikrinkite, ar nepraleistas skaitmuo. |
| `JSEAA4829105736YQ` | Taip pat baigiasi YQ, bet prasideda JSE: [JS Express](carrier:js-express) numeris. |

Kiti Kinijos ekspeditoriai taip pat baigia savo važtaraščius raidėmis YQ, su savomis pradžios raidėmis ir, Peek kataloge, dažniausiai dešimčia skaitmenų. SWECN ir dvylika skaitmenų išskiria Shouwu. Tarpai, brūkšneliai ir mažosios raidės Peek sistemoje neturi reikšmės.

**Kur jį rasti.** Jei jo nėra parduotuvės išsiuntimo el. laiške arba jūsų užsakymo puslapyje, žr. [kaip rasti savo sekimo numerį](guide:find-tracking-number).

**Vietoje jo galite gauti kurjerio numerį.** Shouwu leidžia pardavėjui pasirinkti, kurį numerį perduoti: paties Shouwu, kuris seka siuntą nuo pradžios iki galo, arba kurjerio, pristatančio jūsų šalyje, numerį. Todėl Shouwu siunta jus gali pasiekti su [Royal Mail](carrier:royal-mail), Yodel arba [Evri](carrier:evri) numeriu Jungtinėje Karalystėje, arba su [USPS](carrier:usps) numeriu JAV. Vis tiek įklijuokite jį: Peek stebi daugiau nei 4 500 vežėjų.

**Sekimo nuoroda.** Shouwu mygtukas „Copy Link“ sukuria nuorodą į jo sekimo sistemą su `?q=` ir numeriu. Ji atidaro tą siuntą, o į Peek galite įklijuoti visą nuorodą. Shouwu sekimo sistema vienu metu priima iki 40 numerių, po vieną eilutėje.

## Shouwu sekimo būsenų paaiškinimas

Shouwu sekimo sistema yra anglų kalba po kiniška antrašte. Kiekvienai siuntai ji pateikia būseną ir paskirties šalį, o tada kiekvieno skenavimo laiką ir tekstą, tačiau be vietos.

| Shouwu būsena | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Not Found` | Shouwu dar neturi įrašų pagal šį numerį: „We seem can't identify the number.“ | „Waiting for Shouwu International“ |
| `Preparing` | Shouwu ją aiškina kaip siuntą, perduotą jo sandėliui Kinijoje arba ten sveriamą ir užklijuojamą. Gali pasirodyti prieš pirmąjį skenavimą. | „Label created“, tada „Received by carrier“ po partnerio paėmimo arba skenavimo sandėlyje |
| `In Transit` | Viskas nuo perdavimo vežėjui iki muitinės ir kelionės jūsų šalyje. | „In transit“ arba naujausio skenavimo etapas, pvz., „At customs“; „Label created“, kol yra tik užsakymo duomenys ir `Carrier received the shipment` |
| `Undelivered` | Pristatymo bandymas nepavyko. | „Delivery attempted“, arba „Ready for pickup“ ar „Returned to sender“, jei tai nurodo naujausias skenavimas |
| `Delivered` | Pristatyta gavėjui. | „Delivered“ |

Shouwu savo būsenas vadina „auto-judged by the system“ ir „only for information reference use“. Daugiau pasako skenavimai:

| Shouwu sako | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | Pardavėjas užsakė siuntą. Shouwu jos dar neturi. | „Label created“ |
| `Carrier received the shipment` | Shouwu tai įrašo praėjus dviem valandoms po užsakymo duomenų, dienomis prieš pirmą skenavimą sandėlyje: siuntos dar niekas neturi. | „Label created“ |
| `Picked up by Shipping Partner` | Shouwu siuntimo partneris paėmė siuntą iš pardavėjo: pirmasis skenavimas po užsakymo duomenų. | „Received by carrier“ |
| `Arrival processing center` | Shouwu sandėlis Kinijoje priėmė siuntą. | „Received by carrier“ |
| `Package processing completed` | Sandėlis baigė apdorojimą prieš skrydį. | „Received by carrier“ |
| `Shipment started the customs clearance process at origin` | Prasidėjo eksporto muitinės formalumai Kinijoje — įprastas žingsnis prieš skrydį. Muitinė siuntos nesulaiko. | „In transit“ |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Išsiųsta iš persiuntimo sandėlio į oro uostą, kur vyksta Kinijos eksporto muitinės procedūros: ne jūsų šalies muitinė. | „In transit“ |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | Kinija išleido siuntą eksportui; niekas nesulaikyta. | „In transit“ |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | Išvykimo oro uoste po eksporto įforminimo, kraunama į lėktuvą. | „In transit“ |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | Šanchajaus oro uoste, tada išskridusi iš Kinijos. | „In transit“ |
| `The ship has already set sail` | Jūrų linijoje: laivas išplaukė iš Kinijos po eksporto įforminimo ir prieš pasiekdamas užsienio uostą. | „In transit“ |
| `Arrived at airport of Destination`, `Shipment arrived in the destination country` | Nusileido jūsų šalyje. | „In transit“ |
| `NOA received` | Agentas jūsų šalyje gavo oro linijų atvykimo pranešimą; toliau eina muitinė. | „In transit“ |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Jūsų šalies muitinė tikrina siuntą. | „At customs“ |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination`, `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Jūsų šalies muitinė ją praleido. | „In transit“ |
| `Scheduled For Delivery` | Shouwu eilutė po importo įforminimo, dienomis prieš kurjerio sandėlį ir reisą: pristatymas suplanuotas, bet dar nevyksta. | „In transit“ |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | Perduota kurjeriui, kuris pristato jūsų šalyje, o ne pristatyta jums („deliverey“ yra Shouwu rašyba). | „In transit“ |
| `Your consignment has been picked up` | Kurjeris paėmė ją iš Shouwu sandėlio užsienyje po muitinės: tai ne paėmimas iš pardavėjo (jis yra `Picked up by Shipping Partner` pradžioje) ir ne jūsų atsiėmimas. | „In transit“ |
| `Picked up` | JAV FedEx paėmė siuntą iš Shouwu sandėlio po importo įforminimo (eilutėje nurodytas miestas ir pašto kodas). Ne paėmimas iš pardavėjo (`Picked up by Shipping Partner`) ir ne jūsų atsiėmimas. | „In transit“ |
| `Arrived at FedEx location`, `Departed FedEx location` | Pačios FedEx skenavimai jos padaliniuose JAV po to, kai paėmė siuntą iš Shouwu sandėlio. | „In transit“ |
| `The shipment has been processed in the destination parcel center` | DHL ją surūšiavo jūsų adresą aptarnaujančiame siuntų centre prieš pristatymo reisą. | „In transit“ |
| `Mis routed` | Vokietijoje pristatantis kurjeris išsiuntė siuntą į netinkamą padalinį ir persiunčia toliau: tai vėlavimas, o ne sustojimas. Pristatymo reisas dar gali vykti tą pačią dieną. | „In transit“ |
| `Out for delivery` | Vietinio kurjerio pristatymo reise. | „Out for delivery“ |
| `Abnormal delivery` | Reisas nepristatė. Kurjerio priežastis nurodoma kaip atskiras skenavimas kampiniuose skliaustuose, pvz., `<Incorrect address.>`. | „Delivery attempted“ |
| `The recipient is unknown` | DHL reisas Vokietijoje tuo adresu nerado tokio gavėjo; siunta grąžinama. | „Delivery attempted“ |
| `Shipment will be returned to origin-Bad address` | DHL siunčia siuntą atgal, nes negalėjo rasti adreso: ji pakeliui atgal, dar ne pas siuntėją. Paklauskite pardavėjo. | „Needs attention“ |
| `Delivered by post man`, `This parcel has been delivered` | Vietinis paštas arba kurjeris ją pristatė. | „Delivered“, kai Shouwu būsena rodo `Delivered` |
| `Shipment sent directly from parcel center to business customer` | DHL pristatė ją iš savo siuntų centro tiesiai į įmonės adresą. Jei DHL siuntą buvo išsiuntusi atgal, ta pati eilutė reiškia, kad grąžinimas pasiekė siuntėją. | „Delivered“, arba „Returned to sender“ po grąžinimo |

Kai Italijoje pristato iMile, Shouwu istorija perduoda iMile eilutes su centru 【】 skliaustuose (jūsų istorijoje gali būti kitas centras nei Milan center ar ROM 10):

| Shouwu sako | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `【Milan center】Received.` | iMile centras priėmė siuntą. | „In transit“ |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | Išsiųsta į iMile pristatymo stotį, tada ten atvyko. | „In transit“ |
| `【ROM 10】Shipment out for delivery.` | iMile pristatymo reise. | „Out for delivery“ |
| `<User not at home>`, `【ROM 10】 Back To DS.` | Vairuotojas nerado jūsų namuose, todėl siunta grįžo į pristatymo stotį. | „Delivery attempted“ |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | Po dviejų nepavykusių reisų stotis siunčia ją atgal į iMile centrą. | „In transit“ |
| `Back to Sender for reason: wrong recipient address or address related problem` | Po nepavykusių reisų iMile siunčia siuntą atgal, čia dėl adreso (po dvitaškio gali būti kita priežastis): ji pakeliui atgal, dar ne pas siuntėją. Paklauskite pardavėjo. | „Needs attention“ |
| `【Milan Transit Center】Order Closed.` | iMile uždaro pristatymo užsakymą nepristačiusi; paklauskite pardavėjo. | „Needs attention“ |

**Kai pristato DPD.** Linijoje, kurioje pristato [DPD](carrier:dpd-de), Shouwu istorija tęsiasi DPD žodžiais, kurių kiekvienas baigiasi tašku: `In transit.`, tada `At parcel delivery centre.` — pristatantis DPD sandėlis prieš reisą ir vėl po praleisto reiso („In transit“) — bei `Out for delivery.` („Out for delivery“). `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` yra reisas, nepavykęs dėl neteisingo adreso: siunta grįžta į DPD sandėlį, ne pas siuntėją („Delivery attempted“).

**Eilutės kinų kalba.** Kai kurios siuntos taip pat gauna Shouwu kiniškai parašytas eilutes, kurias Peek rodo taip, kaip parašyta. `货物电子信息已经收到` (gauti elektroniniai prekių duomenys) ateina su užsakymo duomenimis: „Label created“. Tada visos „In transit“: `申报过港中` po partijos kodo (partija deklaruota keliui į Honkongą), `已到港，安排航班中` (išvykimo uoste, laukiama skrydžio), `预计23号的航班` (užsakytas skrydis, čia 23 d.; su `二程` priekyje antrajam etapui), `航班已飞` ir `二程航班已飞` (skrydis arba antrojo etapo skrydis išvyko) bei `已落地` (nusileido). `已落地，清关提货中` (nusileido, atliekamas įforminimas ir paėmimas iš oro linijų) yra „At customs“; `清关完成` (įforminta) ir `已交仓扫描` (nuskenuota pristatančio kurjerio sandėlyje) vėl yra „In transit“.

**Valandomis besiskiriantys laikai.** Shouwu sistema fiksuoja kiekvieno skenavimo vietos laiką tarsi Pekino laiką — taip pat ir skenavimams užsienyje — o jos sekimo sistema rodo jį jūsų laiko juostoje. Todėl skenavimas Jungtinėje Karalystėje ar JAV atrodo valandomis per anksti, o skrydis — valandomis trumpesnis. Vadovaukitės eilučių eiliškumu. Peek nustato kiekvieno skenavimo laikrodį pagal jo vietą arba etapą, kuriame buvo siunta, ir rodo juos jūsų įrenginio laiko juostoje; svetainėje peektracker.com bei iPhone ir Android programėlėse istorija baigiasi eilute „Times are in your time zone:“ ir jos pavadinimu.

## Kas pristato Shouwu siuntas

Shouwu teigia tiesiogiai dirbanti su USPS, Royal Mail, La Poste, DHL, DPD ir Hermes. Jos linijų puslapiai kinų kalba įvardija kurjerius pagal šalis:

- **Jungtinė Karalystė.** JK linijos apima visą Jungtinę Karalystę. Paskutinės mylios kurjeriai yra Royal Mail, Yodel ir Evri (ten parašyta ERVI); prekių su baterijomis linija daugiausia vyksta per Royal Mail.
- **Jungtinės Valstijos.** JAV linijos apima visą šalį, pristato daugiausia USPS; Peek skaitytose istorijose ten pristato ir [FedEx](carrier:fedex).
- **Europos Sąjunga.** Shouwu taip pat turi linijas į Vokietiją, kur priklausomai nuo linijos daugiausia pristato [DHL](carrier:dhl), [Hermes](carrier:hermes-de) arba [DPD](carrier:dpd-de), Prancūziją (daugiausia [Colissimo](carrier:la-poste)), Nyderlandus (daugiausia DHL), Švediją (daugiausia [Early Bird](carrier:early-bird)) ir Italiją (ekonominė linija per 10–12 darbo dienų, pristato UniUni ir [Poste Italiane](carrier:poste-italiane); Peek skaitytose istorijose ten su aukščiau pateiktomis eilutėmis pristato ir [iMile](carrier:imile)). Čia pardavėjas taip pat gali perduoti kurjerio numerį.
- **Airija, Kanada ir Australija.** Shouwu joms nenurodo jokios linijos ir neįvardija kurjerio. Paklauskite pardavėjo, kas pristato.

Shouwu sekimo sistema nepateikia kurjerio pavadinimo ar numerio, išskyrus tai, kas gali būti parašyta skenavimo tekste.

**Praleisti pristatymai.** Bandymai, pranešimai ir atsiėmimo punktai priklauso nuo kurjerio taisyklių. Prie `Undelivered` Shouwu sekimo sistema ragina nedelsiant susisiekti su vežėju dėl naujo pristatymo arba atsiimti siuntą iki vežėjo termino, antraip „might be returned to the sender“. Kiniškos Shouwu JK ir JAV linijų sąlygos nurodo, kad nepristatyta siunta negrąžinama į Kiniją ir pagal numatytuosius nustatymus sunaikinama. Bet kuriuo atveju greitai reaguokite į pranešimą. Žr. [praleistas pristatymas](guide:missed-delivery) ir [neatsiimtos siuntos](guide:uncollected-parcel).

## Shouwu siunta neatvyksta arba sekimas sustojo

**`Not Found`.** Shouwu nurodo keturias priežastis: ji dar nepriėmė siuntos, dar jos nenuskanavo, numeris neteisingas arba siunta buvo išsiųsta taip seniai, kad jos sekimo duomenys dingo. Pasak Shouwu, apdorojimas paprastai užtrunka kelias dienas. Peek rodo „Waiting for Shouwu International“ ir toliau tikrina. Jei po dviejų dienų Shouwu vis dar nežino numerio ir niekas kitas į jį neatsakė, Peek parodo „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Patikrinkite numerį simbolis po simbolio; jei po kelių dienų niekas neatsiranda, paklauskite pardavėjo.

**Užstrigo ties `Preparing`, `Shipment information received` arba `Carrier received the shipment`.** Shouwu dar neturi siuntos arba dar neišsiuntė jos iš sandėlio. Paklauskite pardavėjo, kada ji buvo perduota.

**Užstrigo muitinėje.** Po `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` arba `已落地，清关提货中` laukiama jūsų šalies muitinės. ES linijose internetu iš ne ES šalių įsigytoms prekėms dabar taikomas €3 muitas už produkto rūšį siuntose iki €150 vertės (nuo 2026 m. liepos 1 d.) ir €2 ES tvarkymo mokestis už produkto rūšį bet kokios vertės siuntoms (nuo 2026 m. lapkričio 1 d.); Shouwu linijų puslapiuose nenurodoma, kas juos moka. Jei prašoma importo mokesčių, žr. [muitinėje sulaikytos siuntos](guide:customs).

**Nieko po `Delivery to local courier`.** Siuntą turi kurjeris, bet Shouwu sekimo sistema nepateikia kurjerio numerio. Paprašykite pardavėjo kurjerio numerio ir įklijuokite jį į Peek. Daugiau žr. [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating) ir [siuntos iš Kinijos sekimas](guide:tracking-from-china).

**Pristatyta, bet nieko negavote.** Shouwu linijų sąlygos teigia, kad kai kurjerio svetainė rodo pristatymą, kurio niekada negavote, Shouwu padeda aiškintis, bet nieko neatlygina. Tad pirmiausia klauskite kurjerio, o paskui pardavėjo. JAV USPS priima Missing Mail paieškos prašymą iš siuntėjo arba gavėjo praėjus 7 dienoms nuo išsiuntimo. Žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Dingusi arba pažeista.** Shouwu klientas yra pardavėjas, ir pagal Shouwu linijų sąlygas jis turi pateikti pretenziją per 30 dienų nuo tada, kai Shouwu išsiuntė siuntą. Už siuntą be pristatymo skenavimo po to, kai ją priėmė Shouwu sandėlis, Shouwu moka deklaruotą vertę plius siuntimo mokestį, daugiausia 200 juanių už siuntą, ir nieko už sugadinimą transportuojant. Todėl paprašykite parduotuvės ar prekyvietės pinigų grąžinimo arba naujos siuntos ir nelaukite. Žr. [dingusios siuntos](guide:lost-parcel).

## Shouwu kontaktinis numeris ir klientų aptarnavimas

2026 m. spalio 30 d. duomenimis, Shouwu svetainė www.sedel.com yra kinų kalba ir skirta siuntas užsakantiems pardavėjams. Joje nurodyti Šanchajaus pagrindinio biuro ir penkių filialų mobiliojo ryšio numeriai, QQ pokalbių nuoroda ir WeChat kodai. Nėra el. pašto adreso, kontaktinės formos, pagalbos anglų kalba ir nieko skirto gavėjams. Sekimo svetainėje apskritai nėra jokių kontaktų.

Dėl savo užsakymo kreipkitės į pardavėją: siuntą per Shouwu užsakė jis ir jis teikia pretenzijas. Dėl paties pristatymo kreipkitės į kurjerį savo šalyje.

## Sekite Shouwu siuntą per Peek

[Peek](/) atpažįsta Shouwu numerį iš jo formos: SWECN, dvylika skaitmenų ir YQ, kurios nenaudoja joks kitas katalogo vežėjas, ir pagal jį tikrina Shouwu sekimo sistemą. Nereikia paskyros, pašto kodo ar telefono numerio.

Peek nustato siuntos etapą pagal Shouwu būseną, kaip aukščiau esančiose lentelėse, ir rodo paskirties šalį bei kiekvieną skenavimą su jo vieta, kurią Shouwu puslapis praleidžia. Vieta su skaitmeniu, pavyzdžiui, pašto kodas, praleidžiama. Shouwu nepateikia pristatymo prognozės, todėl Peek nerodo numatomos pristatymo datos.

Kadangi kurjeris neįvardijamas, Peek nerodo eilutės „Delivery with“ ir neperduoda siuntos kurjeriui, net jei istorija perduoda iMile eilutes. Jei turite kurjerio numerį, pridėkite jį prie Peek kaip atskirą siuntą.

Kol siunta jums atidaryta arba jos pristatymo dieną įjungus pranešimus, Peek tikrina iki kas 10 minučių, o nuo 6 val. vietos laiku tą dieną, kai siunta perduodama pristatymui — iki kas 2 minutes, kol atsako pačios Shouwu sekimo sistema; kitu atveju kas valandą. Per sekimo tarnybas tikrinama kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių pristatymo dieną tomis pačiomis sąlygomis. Po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis gali pranešti apie kiekvieną skenavimą, tik svarbius žingsnius (pristatymą, atsiėmimą, muitinę, nepavykusius bandymus ir grąžinimus) arba „Delivery only“. Už jus jis negali susisiekti su Shouwu ar pardavėju.

## Klausimai apie Shouwu sekimą

### Kas yra Shouwu International (守务国际)?

Šanchajaus logistikos bendrovė 上海守务国际物流有限公司, siunčianti tarptautinių internetinių pardavėjų siuntas. Ji teigia pradėjusi 2018 m. kaip oro krovinių ekspeditorė, o 2019 m. perėjusi prie el. prekybos linijų į Europą ir JAV.

### Kur galiu sekti Shouwu siuntą?

Laukelyje viršuje arba angliškoje Shouwu sekimo svetainėje adresu admin.shshouwu.com. Naudokite visą SWECN…YQ numerį.

### Kas pristato Shouwu siuntas Jungtinėje Karalystėje ir JAV?

Vietinis paštas arba kurjeris: Shouwu linijų puslapiuose nurodyti Royal Mail, Yodel ir Evri Jungtinėje Karalystėje bei daugiausia USPS JAV. Airijai, Kanadai ir Australijai nenurodomas nė vienas, todėl paklauskite pardavėjo.

### Kiek laiko užtrunka pristatymas per Shouwu?

Tai priklauso nuo pardavėjo pasirinktos linijos. Orientaciniai Shouwu terminai yra 5–8 darbo dienos JK standartinėje linijoje, 10–12 JK ekonominėje, 6–8 JAV standartinėje ir 8–12 JAV ekonominėje. ES šalyse tai 4–7 darbo dienos į Vokietiją ir Prancūziją, 4–8 į Nyderlandus ir Švediją bei 10–12 į Italiją.

### Su kuo susisiekti dėl dingusios Shouwu siuntos?

Su pardavėju, iš kurio užsakėte: jis užsakė siuntą per Shouwu ir gali pateikti pretenziją per 30 dienų nuo išsiuntimo. Shouwu neskelbia kontaktų gavėjams.

:::sources
- [Shouwu International: 守务国际包裹追踪 (siuntų sekimas)](https://admin.shshouwu.com/track.html) – angliška sekimo sistema, 40 numerių, būsenos ir jų paaiškinimai, skenavimai be vietų, „Copy Link“, „Not Found“
- [Shouwu International: 首页 (pagrindinis puslapis)](http://www.sedel.com/) – kontaktų sąrašas, QQ pokalbiai, įmonės pavadinimas
- [Shouwu International: 关于我们 (apie mus)](http://www.sedel.com/about-us.html) – 2018 ir 2019, tiesioginiai partneriai
- [Shouwu International: 主营线路 (pagrindinės linijos)](http://www.sedel.com/main-route.html) – linijos pagal šalis
- [Shouwu International: 英国标快 (UK standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=2) – Royal Mail, Yodel, ERVI, numerio pasirinkimas, 5–8 darbo dienos, jokio grąžinimo į Kiniją, pretenzijos
- [Shouwu International: 英国经济 (UK economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=3) – 10–12 darbo dienų
- [Shouwu International: 英国带电 (UK, baterijos)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=4) – daugiausia Royal Mail
- [Shouwu International: 美国标快 (US standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=1) – daugiausia USPS, 6–8 darbo dienos, jokio grąžinimo į Kiniją, pretenzijos
- [Shouwu International: 美国经济 (US economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=21) – 8–12 darbo dienų
- [Shouwu International: 德国标快 (Vokietija standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – daugiausia DHL, numerio pasirinkimas, 4–7 darbo dienos, pretenzijos
- [Shouwu International: 德国经济 (Vokietija economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – daugiausia Hermes, 4–7 darbo dienos
- [Shouwu International: 德国带电 (Vokietija, baterijos)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – daugiausia DPD, 4–7 darbo dienos
- [Shouwu International: 法国标快 (Prancūzija standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=20) – daugiausia Colissimo, 4–7 darbo dienos
- [Shouwu International: 荷兰标快 (Nyderlandai standard express)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=28) – daugiausia DHL, 4–8 darbo dienos
- [Shouwu International: 瑞典经济 (Švedija economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=29) – daugiausia EarlyBird, 4–8 darbo dienos
- [Shouwu International: 意大利经济 (Italija economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=27) – UniUni ir Poste Italiane, numerio pasirinkimas, 10–12 darbo dienų
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 muitas nuo 2026 m. liepos 1 d., €2 tvarkymo mokestis nuo 2026 m. lapkričio 1 d.
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – siuntėjai arba gavėjai, nuo 7 dienų
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numerio forma, sekimo sistema ir nuoroda, būsenos, skenavimo formuluotės ir etapai (eksporto ir paskirties muitinės, oro uosto pakrovimo ir perdavimo eilutės perskaitytos nuo lapkričio 9 d., partnerio paėmimas iš pardavėjo, FedEx paėmimas iš JAV sandėlio ir laivo išplaukimas iš Kinijos nuo lapkričio 14 d., pačios FedEx skenavimai ir DHL pristatymas įmonei nuo lapkričio 15 d.), Italijoje perduodamos iMile eilutės (taip pat grąžinimas siuntėjui), DPD eilutės, laikrodžiai, vietos, ką rodo Peek
:::
