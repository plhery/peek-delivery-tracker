---
title: TopYou sekimas: TYZR numeriai, skenavimai ir pristatymas
description: Sekite TopYou (通邮 / SZTY56) siuntą iš Kinijos: TYZR…YQ numeriai, skenavimų reikšmės, pristatantys vežėjai (USPS, GOFO, iMile, DPD) ir kontaktai Šendžene.
slug: topyou-siuntos-sekimas
published: 2026-11-29
updated: 2026-12-24
---

TopYou (通邮, Tongyou, 通邮集团 arba SZTY56 — 深圳市通邮物流科技（集团）股份有限公司, kuri nurodo esanti įkurta Šendžene 2016 m.) yra tarpvalstybinis ekspeditorius, valdantis tarptautines linijas iš Kinijos. Įklijuokite savo 17 simbolių `TYZR…YQ` važtaraštį į aukščiau esantį laukelį (arba didžiosiomis raidėmis svetainėje `track.szty56.com`), kad sektumėte jį iš Šendženo per eksportą, skrydį, muitinę ir perdavimą paskutinei myliai, pavyzdžiui, USPS JAV, GOFO Prancūzijoje ir Italijoje, iMile Vokietijoje arba DPD Austrijoje.

## TopYou sekimo numeris: kaip jis atrodo

TopYou važtaraščiai sudaryti iš TYZR, vienos raidės, dešimties skaitmenų ir YQ — iš viso 17 simbolių; kai kurie vietoje R turi kitą raidę. Su išgalvotais skaitmenimis:

| Numeris | Kas tai |
| --- | --- |
| `TYZRA0000000017YQ` | TYZR, raidė, dešimt skaitmenų ir YQ: TopYou važtaraštis. |
| `TYZRA000000017YQ` | Tik devyni skaitmenys: ne TopYou formatas. Patikrinkite, ar netrūksta skaitmens. |
| `JXCAB0000000017YQ` | Taip pat baigiasi YQ, kaip kitų Kinijos ekspeditorių važtaraščiai, bet prasideda JXC: [Juxi Express](carrier:juxi-express) numeris. |

Tarpai ir mažosios raidės neturi reikšmės įklijuojant numerį į Peek. Pačios TopYou sekimo įrankis [track.szty56.com](https://track.szty56.com/) skiria didžiąsias ir mažąsias raides, todėl ten numerį veskite didžiosiomis raidėmis. Jei nerandate jo užsakymo duomenyse, žr. [kaip rasti sekimo numerį](guide:find-tracking-number).

**Antras numeris.** TopYou įraše taip pat gali būti pristatančio vežėjo nuosavas numeris, kurį rodo TopYou sekimo sistema.

**Kopijuokite numerį, ne nuorodą.** Peek nenuskaito jokių nuorodų iš TopYou sekimo sistemos: įklijuokite patį numerį.

## TopYou sekimo būsenų paaiškinimas

TopYou rašo skenavimus anglų kalba. Eilės tvarka, kuria siunta juos gauna:

| TopYou rašo | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Parcel Data Received` | Parduotuvė atsiuntė TopYou siuntos duomenis, bet TopYou dar neturi siuntos. | „Label created“ |
| `Arrived at the first mile sorting center` | TopYou sandėlis Kinijoje turi siuntą: pirmasis skenavimas TopYou rankose. | „Received by carrier“ |
| `Departed from the first mile sorting center` | Išvyko iš to sandėlio. | „In transit“ |
| `Arrived at airport of the original country` | Išvykimo oro uoste prieš skrydį. | „In transit“ |
| `Departed from Airport to destination country` | Skrydis į jūsų šalį išvyko. | „In transit“ |
| `Arrived at destination airport` | Nusileido jūsų šalyje. | „In transit“ |
| `Departed from customs of` | Jūsų šalies muitinė ją išleido. TopYou palieka šalį po „of“ tuščią, o Peek „of“ praleidžia. | „In transit“ |
| `At U.S. Postal Service facility, Accepted by U.S. Postal Service` | JAV: USPS perėmė siuntą iš TopYou po skrydžio. Tai nėra nauja siunta. | „In transit“ |

**Naujesni važtaraščiai.** Kai kuriuos tuos pačius žingsnius TopYou naujesniuose važtaraščiuose formuluoja kitaip:

| TopYou rašo | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Carrier received the shipment` | TopYou turi siuntą Kinijoje: jos pirmasis skenavimas. | „Received by carrier“ |
| `Shipment arrived at a carrier facility` | Keliauja toliau iš pirmojo TopYou sandėlio. Siunta nėra priimama iš naujo. | „In transit“ |
| `Shipment started the customs clearance process at origin` | Kinijos eksporto muitinis įforminimas, įprastas žingsnis prieš skrydį. Muitinė jos nesulaiko ir tai nėra jūsų šalies importo muitinė. | „In transit“ |
| `Shipment arrived in the destination country` | Pasiekė jūsų šalį. | „In transit“ |
| `Shipment started the customs clearance process at destination` | Ji yra jūsų šalies importo muitinėje. | „At customs“ |
| `Shipment completed the customs clearance process at destination` | Įforminta muitinėje ir pakeliui pas pristatantį vežėją. | „In transit“ |
| `Shipment is out for delivery` | Dar nėra pristatoma, kad ir ką sakytų žodžiai: Prancūzijoje ir Italijoje tai žymi perdavimą GOFO pirmajame jo rūšiavimo centre, likus dienoms iki GOFO vairuotojo išvykimo. | „In transit“ |

**Linijos, kurias pristato paštas.** Linijoje, kurią pristato jūsų šalies paštas, TopYou savo skenavimus iki jūsų šalies muitinės formuluoja dar kitaip:

| TopYou rašo | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Accepted by carrier` | TopYou turi siuntą Kinijoje: jos pirmasis skenavimas. | „Received by carrier“ |
| `Inbound in sorting center` | Po kelių minučių užregistruota pirmajame TopYou sandėlyje. Dar nejuda. | „Received by carrier“ |
| `Outbound in sorting center` | Išvyko iš to sandėlio. TopYou prideda `, Lastmile Number:` ir numerį, kuriuo ją pristato paštas; Peek šią pabaigą iš eilutės pašalina. | „In transit“ |
| `Received by line-haul`, `Hand over to airline` | Paimta pervežimui, tada perduota oro linijoms. | „In transit“ |
| `Airline arrived at transit country or district.`, `Airline departed from transit or district country.` | Sustojimas pakeliui į jūsų šalį. | „In transit“ |
| `Airline arrived at destination country`, `Arrive at destination country` | Pasiekė jūsų šalį. | „In transit“ |
| `Export clearance success` | Kinijos eksporto muitinė ją išleido. Ji nesulaikyta. | „In transit“ |
| `Import clearance success` | Jūsų šalies muitinė ją išleido paštui. Paštas vis tiek gali rodyti savo paties muitinės skenavimus. | „In transit“ |
| `Customs Clearance Completed Successfully` | Jūsų šalies muitinė ją išleido praėjus kelioms minutėms po perdavimo pristatančiam vežėjui, kuris dabar turi siuntą. | „In transit“ |

**Pristatančio vežėjo skenavimai.** Po perdavimo TopYou sekimo sistema gali tęsti pačio pristatančio vežėjo skenavimais: USPS skenavimais siuntai į Jungtines Valstijas, GOFO skenavimais Prancūzijoje ir Italijoje, tokiais kaip `Arrived at sorting center`, `The package left sorting center` ir `Package departed from sorting center` (viename iš GOFO rūšiavimo centrų arba išvykstant iš jo: „In transit“), `Arrived at GOFO Regional Destination Facility` (GOFO regioniniame depe: „In transit“) ir `The driver is out for delivery` (GOFO vairuotojas ją atveža: „Out for delivery“).

Vokietijoje iMile skenavimai ateina kaip iMile žingsnio pavadinimas, kablelis ir iMile sakinys: `In Transit, Your order has been shipped from 【iMile Köln DC Center】.` (išsiųsta toliau iš iMile centro: „In transit“), `Delivery, Your order has arrived at 【Dortmund01】` (iMile stotyje, iš kurios pristatoma: „In transit“), `Delivery, Your order has assigned delivery drvier.` (vairuotojas paskirtas, bet dar neišvyko; rašybos klaida yra iMile: „In transit“) ir `Delivery, Our delivery associate is out for delivery.` (iMile vairuotojas ją atveža: „Out for delivery“). Taigi eilutė, prasidedanti `Delivery`, nereiškia, kad vairuotojas išvyko. iMile eilutė, kuri nieko nepajudina, pavyzdžiui, atsargų skaičiavimas, palieka būseną nepakeistą. Atsiėmimo punkto pranešimas, prasidedantis `Arrived, The parcel has been delivered to 【】. Please collect your parcel promptly at 【】 using your pickup code.`, reiškia, kad siunta ten laukia jūsų atsiėmimo su atsiėmimo kodu: „Ready for pickup“.

Austrijoje DPD skenavimai pateikiami DPD anglų kalba: `In parcel delivery center` (DPD pristatymo depe: „In transit“), `In delivery` (DPD vairuotojas ją atveža: „Out for delivery“), `Unfortunately, consignee not present. Notification was left.` (nieko nebuvo ir DPD paliko pranešimą: „Delivery attempted“), `Parcel was handed over to Pickup parcel shop` ir `Takeover by Pickup parcel shop` (laukia jūsų DPD Pickup punkte: „Ready for pickup“) bei `Parcel was not picked up` (neatsiimta laiku, todėl DPD siunčia ją atgal siuntėjui: „Needs attention“).

Kai praeina dvi dienos be naujo skenavimo, TopYou savo vardu įrašo `Parcel in transit` („In transit“): tai TopYou pranešimas, ne naujas skenavimas, ir dar ne ženklas, kad siunta išvežta pristatyti jums.

## Kas pristato TopYou siuntas

**Jungtinės Valstijos.** USPS perima siuntą iš TopYou linijos po skrydžio, ir TopYou sekimo sistema gali tęsti jos skenavimais. Antrasis numeris TopYou įraše tada yra tas, pagal kurį ją seka [USPS](carrier:usps).

**Prancūzija ir Italija.** Pristatyti gali GOFO: [GOFO France](carrier:gofo-fr) arba [GOFO Italy](carrier:gofo-it). TopYou sekimo sistema rodo perdavimą kaip `Shipment is out for delivery`, tada — GOFO skenavimus.

**Vokietija.** Pristatyti gali [iMile](carrier:imile), ir TopYou sekimo sistema tada tęsia iMile skenavimais.

**Austrija.** Pristatyti gali [DPD Austria](carrier:dpd-at), ir TopYou sekimo sistema tada tęsia DPD skenavimais.

**Kitur.** TopYou įrašas gali pateikti pristatančio vežėjo numerį, bet ne jo pavadinimą, ir TopYou linijos pavadinimas, kuria keliauja jūsų siunta, to taip pat nepasako: linija gali turėti kito vežėjo pavadinimą. Pašto pristatomoje linijoje pašto numeris taip pat užbaigia eilutę `Outbound in sorting center` po `Lastmile Number:`. Todėl paklauskite pardavėjo, kuri bendrovė pristato jūsų užsakymą.

## TopYou siunta neatvyksta arba sekimas įstrigo

**Įstrigo ties `Shipment started the customs clearance process at destination`.** Siunta yra jūsų šalies muitinėje. Jei jūsų prašoma importo mokesčių, į kuriuos ES dabar įeina 2 € tvarkymo mokestis už produkto rūšį (taikomas nuo 2026 m. lapkričio 1 d.), žr. [muitinėje sulaikytos siuntos](guide:customs); jei ji ten lieka dienomis, praneškite pardavėjui. Daugiau skiltyje [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating).

**Nieko po `Departed from customs`, `Shipment completed the customs clearance process at destination`, `Customs Clearance Completed Successfully` arba `Import clearance success`.** Siuntą turėtų turėti pristatantis vežėjas. Ieškokite jo numerio TopYou sekimo sistemoje arba paklauskite pardavėjo, kuris vežėjas pristato ir kokiu numeriu. Kontekstas skiltyje [siuntos iš Kinijos sekimas](guide:tracking-from-china).

**Nerasta arba dar nėra skenavimų.** TopYou sekimo sistema atsako 查询不到 (nerasta) nežinomam numeriui ir prieš pirmąjį skenavimą gali atsakyti 暂无轨迹信息 (dar nėra sekimo informacijos). Peek tada rodo „Waiting for TopYou“ ir toliau tikrina; jei po dviejų dienų TopYou vis dar nežino numerio ir niekas kitas dėl jo neatsakė, Peek apie tai praneša ir priduria, kad siunta iš užsienio gali pasirodyti tik po kelių dienų. Peek iš TopYou atsakymo supranta, kada TopYou įrašo siuntą, bet dar jos neskenavo. Tada TopYou numerį žino: Peek toliau tikrina ir rodo „Waiting for TopYou“, be prašymo tikrinti numerį. Jei TopYou dieną ar ilgiau rodo tik `Parcel Data Received`, Peek sako „The sender hasn’t handed it to TopYou yet.“ Paklauskite parduotuvės, kada ji išsiųs. Patikrinkite numerį simbolis po simbolio pagal pardavėjo žinutę; jei po kelių dienų nieko neatsiranda, paklauskite pardavėjo, ar siunta tikrai buvo išsiųsta.

**Pristatyta, bet niekas neatėjo.** JAV siuntai, kurią pristato USPS: pasiteiraukite savo pašto skyriuje, tada praneškite pardavėjui. Daugiau skiltyje [pristatyta, bet negauta](guide:delivered-not-received).

**Dingusi arba grąžinta.** Siuntą pas TopYou užsakė pardavėjas, todėl grąžinimo ar naujos siuntos prašykite pardavėjo arba prekyvietės. Žr. [dingusios siuntos](guide:lost-parcel) ir [grąžinta siuntėjui](guide:returned-to-sender).

## TopYou kontaktinis numeris ir klientų aptarnavimas

2026 m. gruodžio 23 d. duomenimis TopYou svetainė [szty56.com](https://www.szty56.com/) nurodo telefono numerį Šendžene +86 755 8181 9898 (0755-81819898 Kinijoje), informacijos liniją +86 180 2584 4454, el. paštą `2543370662@qq.com` ir darbo valandas nuo 9:00 iki 18:00 darbo dienomis be laiko juostos. Ji nenurodo jokios tarnybos gavėjams: jos klientai yra parduotuvės, kurios su ja siunčia. Pardavėjas užsakė siuntą pas TopYou ir yra tas, kurio reikia klausti dėl jūsų užsakymo, o prekyvietės — jei pardavėjas neatsako.

## TopYou siuntos sekimas su Peek

[Peek](/) atpažįsta TopYou numerį pagal jo formą: TYZR, raidė, dešimt skaitmenų ir YQ, kurios nenaudoja joks kitas vežėjas jo kataloge. Kai vietoje R yra kita raidė, forma yra tik silpnas sutapimas: Peek rodo „Checking tracking services…“ ir klausia TopYou sekimo sistemos, ar ji žino numerį. Peek klausia TopYou sekimo sistemos tik šių dviejų formų numerių. Jei turite tik pristatančio vežėjo numerį, įklijuokite jį: Peek seka daugiau nei 5 500 vežėjų.

Peek nuskaito pačios TopYou sekimo sistemą ir rodo būseną, kiekvieną skenavimą TopYou arba jos persiunčiamo vežėjo žodžiais, paskirties šalį ir svorį TopYou įraše. Vieta, kuri yra tik šalis, pašalinama iš pačios TopYou skenavimų, kad oro uosto skenavimas Kinijoje neatrodytų esąs jūsų šalyje. Kai TopYou įrašas pažymi siuntą kaip pristatytą arba grąžintą, Peek rodo „Delivered“ arba „Returned to sender“, net jei paskutinio skenavimo žodžiai to nesako. Pačios TopYou skenavimai pateikiami Pekino laiku. Persiunčiamiems pristatančio vežėjo skenavimams TopYou sekimo sistema ne visada nurodo teisingą laiko juostą, todėl Peek apskaičiuoja jų laiką; visus juos rodo jūsų įrenginio laiko juostoje. Numatomos pristatymo datos nėra: TopYou jos nepateikia.

Kai TopYou įraše yra pristatančio vežėjo numeris, Peek išbando jį jūsų šalies pašte, jei tai galiojantis tarptautinis pašto siuntos numeris (dvi raidės, devyni skaitmenys su teisingu kontroliniu skaitmeniu, dvi raidės), arba kitu atveju pas tą vieną vežėją, kuriam ta forma tikrai priklauso, jei tik Peek nuskaito paties to vežėjo sekimo sistemą. Kai tik tas vežėjas parodo skenavimą, bent tokį pat naują kaip naujausias TopYou, Peek seka siuntą ten ir rodo abu numerius, išlaikydamas TopYou skenavimus istorijoje. Numeris, kurio Peek negali priskirti vienam vežėjui, pavyzdžiui, tik 20 skaitmenų, kuriuos naudoja USPS ir kiti, nebandomas: Peek lieka prie TopYou sekimo sistemos, kuri taip pat gali rodyti pristatančio vežėjo skenavimus.

Peek tikrina iki kas 10 minučių, kol turite siuntą atidarę, arba jos pristatymo dieną su įjungtais pranešimais (kitu atveju kas valandą), ir kas valandą, kai TopYou nutyla: po 12 valandų be naujo skenavimo, kol siunta dar rodo „Label created“ arba „Received by carrier“, arba po dviejų dienų bet kuriame kitame žingsnyje, o po septynių dienų be naujienų ties „Label created“ — kas 6 valandas. Kai siunta perduodama pristatymui, tikrina iki kas 2 minutes: tą dieną nuo 6 val. vietos laiku, kol atsako pačios TopYou sekimo sistema. Per sekimo tarnybas tikrina kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną, kai siunta perduodama pristatymui, kol turite siuntą atidarę arba įjungtus pranešimus. Kai pristatymą perima kitas vežėjas, Peek laikosi pristatančio vežėjo tempo. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis gali pranešti apie kiekvieną skenavimą, tik svarbius žingsnius arba „Delivery only“. „Important steps“ (pristatymas, atsiėmimas, muitinė, nepavykę bandymai ir grąžinimai) įspėja apie jūsų šalies muitinę (`Shipment started the customs clearance process at destination`), GOFO `The driver is out for delivery` ir iMile `Delivery, Our delivery associate is out for delivery.` bei pristatymą, bet ne apie eksporto muitinį įforminimą Kinijoje, skrydį, muitinės išleidimą ar `Shipment is out for delivery`. Peek negali už jus susisiekti su TopYou ar pardavėju.

## Klausimai apie TopYou sekimą

### Kas yra TopYou (通邮 / SZTY56)?

Tai 深圳市通邮物流科技（集团）股份有限公司, taip pat vadinama 通邮集团, Tongyou arba SZTY56, tarpvalstybinis ekspeditorius Šendžene, Kinijoje. Ji nurodo, kad buvo įkurta 2016 m., turi padalinius ir rūšiavimo centrus Šendžene, Guangdžou, Šanchajuje ir kituose Kinijos miestuose bei per dieną apdoroja daugiau nei 800 000 užsakymų.

### Kaip atrodo TopYou sekimo numeris ir kodėl jis nerandamas?

TopYou važtaraščiai turi 17 simbolių: `TYZR` (arba `TYZ` ir kita raidė), viena raidė, dešimt skaitmenų ir `YQ`. TopYou sekimo sistema svetainėje track.szty56.com skiria didžiąsias ir mažąsias raides ir atsako 查询不到, kai numeris nežinomas, arba 暂无轨迹信息 prieš pirmąjį skenavimą.

### Kodėl TopYou rodo mano šalį dar prieš siuntai išvykstant iš Kinijos?

Nes TopYou sekimo sistema rašo paskirties šalį šalia savo pačios skenavimų net išvykimo oro uoste. Vadovaukitės tekstu: `Arrived at airport of the original country` reiškia, kad siunta vis dar laukia savo skrydžio.

### Kas pristato TopYou siuntas JAV, Europoje ir kitur?

Jungtinėse Valstijose po skrydžio perima USPS. Prancūzijoje ir Italijoje tai gali būti GOFO, Vokietijoje — iMile, o Austrijoje — DPD. Kitur TopYou įrašas gali rodyti antrą sekimo numerį neįvardydamas vežėjo: paklauskite pardavėjo, kuri bendrovė pristato.

### Kaip susisiekti su TopYou dėl vėluojančios ar dingusios siuntos?

Pirmiausia klauskite pardavėjo arba prekyvietės, nes siuntą pas TopYou užsakė parduotuvė. TopYou svetainėje szty56.com nurodytas telefono numeris Šendžene (+86 755 8181 9898, darbo dienomis 9:00–18:00), bet nėra gavėjų palaikymo skyriaus.

:::sources
- [TopYou: 通邮集团 (home page)](https://www.szty56.com/) – telefonas, darbo valandos
- [TopYou: 关于我们 (about)](https://www.szty56.com/view?path=about/about) – įkurta 2016 m., padaliniai, užsakymai per dieną, paslaugos
- [TopYou: 轨迹查询 (tracking)](https://track.szty56.com/) – TopYou sekimo sistema
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 2 € Sąjungos tvarkymo mokestis nuo 2026 m. lapkričio 1 d.
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € už nuotoliniu būdu parduodamo produkto rūšį, nepriklausomai nuo jo vertės
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – įmonės pavadinimas ir kiti pavadinimai, TYZR numerio forma, didžiosios raidės TopYou sekimo sistemoje, jokių Peek skaitomų nuorodų, skenavimų formuluotės ir jų etapai, paskirties šalis šalia TopYou skenavimų, Pekino laikas ir persiunčiamų skenavimų laiko juostos, USPS perėmimas JAV, GOFO Prancūzijoje ir Italijoje, iMile Vokietijoje ir DPD Austrijoje, persiunčiami pristatančio vežėjo skenavimai ir atsiėmimo punkto pranešimas, antras numeris, Lastmile numeris pašto linijoje ir linijos pavadinimas, nežinomi numeriai ir numeriai be skenavimų, siuntos duomenys prieš TopYou ją gaunant, ką rodo Peek ir kaip perduoda siuntą
:::
